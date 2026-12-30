// Gjør skjermkortet klart mens boka er åpen. Hvert program det må lage, er et hakk på en skolemaskin.
// Uten dette kommer de ett og ett: i det første spranget, den første kampen og den første hula.

import * as T from 'three';
import { hvitfarge } from './bygg';

/** Det three vet om programmene sine, men ikke skriver i typene. */
type Program = { isReady(): boolean };
type Innmat = { properties: { get(o: object): { programs?: Map<string, Program> } } };
type Synlig = T.Object3D & {
    material?: T.Material | T.Material[];
    geometry?: T.BufferGeometry;
    isInstancedMesh?: boolean;
};

/** Tre hjørner på samme sted: en trekant som tegnes, men aldri synes. `farger` er tall per farge. */
const ingenting = (farger: number) => {
    const g = new T.BufferGeometry();
    for (const [navn, n] of [
        ['position', 3],
        ['normal', 3],
        ['uv', 2],
        ['color', farger],
    ] as const)
        g.setAttribute(navn, new T.Float32BufferAttribute(new Float32Array(3 * n), n));
    return g;
};
const INGENTING = ingenting(3),
    // Bakken har gjennomsiktighet i fargene sine. Det er et annet program.
    MED_ALFA = ingenting(4);

/** En ting som er med for materialets skyld. `mange` er til det som tegnes i mange like. */
export const prove = (m: T.Material, mange = true, skygge?: T.Material | true, g = INGENTING) => {
    const o = mange ? hvitfarge(new T.InstancedMesh(g, m, 1)) : new T.Mesh(g, m);
    o.frustumCulled = false;
    o.castShadow = !!skygge;
    if (skygge && skygge !== true) o.customDepthMaterial = skygge;
    return o;
};
/** En ting med skjelett, slik kjempene er. */
export const skjelettprove = (m: T.Material, skygge = true) => {
    const g = ingenting(3);
    for (const navn of ['skinIndex', 'skinWeight'])
        g.setAttribute(navn, new T.Float32BufferAttribute(new Float32Array(12), 4));
    const o = new T.SkinnedMesh(g, m);
    o.bind(new T.Skeleton([new T.Bone()]), new T.Matrix4());
    o.frustumCulled = false;
    o.castShadow = skygge;
    return o;
};
/** Bare disse tingene, og ingen lys. `compile` går gjennom alt den får. */
class Utvalg extends T.Object3D {
    private liste: T.Object3D[];
    constructor(liste: T.Object3D[]) {
        super();
        this.liste = liste;
    }
    traverse(f: (o: T.Object3D) => void) {
        this.liste.forEach(f);
    }
    traverseVisible() {}
}
const SKYGGESIDE = {
    [T.FrontSide]: T.BackSide,
    [T.BackSide]: T.FrontSide,
    [T.DoubleSide]: T.DoubleSide,
};
/** Slipper nettleseren til: den tegner siden og svarer på trykk før vi går videre. */
export const pust = () =>
    new Promise<void>((ut) => {
        // Ligger fanen i bakgrunnen, tegnes ingenting. Da venter vi ikke.
        const t = setTimeout(ut, 120);
        requestAnimationFrame(() => {
            clearTimeout(t);
            setTimeout(ut);
        });
    });
/** Så lenge venter vi på skjermkortet før vi tegner likevel, i millisekunder. */
const TAALMODIG = 5000;

/** Løses når skjermkortet er ferdig med alle programmene det har fått til nå. */
export const naarKlare = (g: T.WebGLRenderer, framdrift?: (del: number) => void) => {
    const l = [...(g.info.programs ?? [])] as unknown as Program[],
        fra = performance.now();
    return new Promise<void>((ut) => {
        const se = () => {
            const ferdige = l.reduce((n, p) => n + +p.isReady(), 0);
            framdrift?.(l.length ? ferdige / l.length : 1);
            if (performance.now() - fra > TAALMODIG || ferdige === l.length) ut();
            else setTimeout(se, 12);
        };
        se();
    });
};
export class Forhaand {
    private readonly g: T.WebGLRenderer;
    private readonly scene: T.Scene;
    private readonly kamera: T.Camera;
    private readonly maal: () => T.WebGLRenderTarget | null;
    private readonly skyggemaal = new T.WebGLRenderTarget(1, 1);
    /** Materialene her holder på programmene. Slippes de, må skjermkortet lage dem en gang til. */
    private prover: T.Object3D[] = [];
    private ko: T.Object3D[] = [];
    /** Former som skal over til skjermkortet før de synes. */
    private former: Synlig[] = [];
    private framme: T.Object3D[] = [];
    private borte = false;
    /** Alt er laget og prøvd. */
    klart = false;

    /** `maal` er det verden tegnes til. Null er rett på skjermen. */
    constructor(
        g: T.WebGLRenderer,
        scene: T.Scene,
        kamera: T.Camera,
        maal: () => T.WebGLRenderTarget | null
    ) {
        this.g = g;
        this.scene = scene;
        this.kamera = kamera;
        this.maal = maal;
    }
    /**
     * Setter i gang programmene til alt som finnes nå, noen få om gangen. Skjermkortet lager dem mens landet
     * bygges, så de to ventetidene ikke kommer etter hverandre.
     */
    *begynn() {
        const l: Synlig[] = [],
            sett = new Set<string>();
        this.scene.traverse((o) => {
            const { material: m, isInstancedMesh: mange } = o as Synlig;
            if (!m || Array.isArray(m)) return;
            const k = `${m.uuid} ${!!mange} ${o.castShadow}`;
            if (sett.has(k)) return;
            sett.add(k);
            l.push(o as Synlig);
        });
        const alle = l.length;
        while (l.length) {
            this.rest = l.length / alle;
            yield this.lag(l.splice(0, 12));
        }
        this.rest = 0;
    }
    private rest = 1;
    /** Hvor stor del av programmene som ikke er satt i gang ennå, 0-1. */
    igjen() {
        return this.rest;
    }
    /** Lager programmene til det som er i bildet nå, uten å stoppe siden mens skjermkortet jobber. */
    synlig(framdrift?: (del: number) => void) {
        const l: T.Object3D[] = [];
        this.scene.traverseVisible((o) => void l.push(o));
        this.lag(l);
        return naarKlare(this.g, framdrift);
    }
    /** Resten av det som finnes i verden, og `mer`, som ikke er bygd ennå. */
    async resten(mer: T.Object3D[]) {
        const l: T.Object3D[] = [...mer];
        this.scene.traverse((o) => void l.push(o));
        this.prover = mer;
        this.lag(l);
        await naarKlare(this.g);
        if (this.borte) return;
        // Et program er ikke helt klart før det er brukt én gang. Hvert av dem tegner én usynlig trekant.
        const sett = new Set<string>(),
            nr = new Map<Program, number>();
        for (const o of l as Synlig[]) {
            const m = o.material;
            if (!m || Array.isArray(m) || !(o as unknown as T.Mesh).isMesh) continue;
            const q = o as unknown as T.InstancedMesh & T.SkinnedMesh & T.BatchedMesh;
            if (q.isSkinnedMesh || q.isBatchedMesh) continue;
            for (const p of (this.g as unknown as Innmat).properties.get(m).programs?.values() ??
                []) {
                if (!nr.has(p)) nr.set(p, nr.size);
                const n = `${nr.get(p)} ${!!q.isInstancedMesh} ${q.castShadow}`;
                if (sett.has(n)) continue;
                sett.add(n);
                this.ko.push(
                    prove(
                        m,
                        !!q.isInstancedMesh,
                        q.castShadow ? (q.customDepthMaterial ?? true) : undefined,
                        q.geometry.attributes.color?.itemSize === 4 ? MED_ALFA : INGENTING
                    )
                );
            }
        }
    }
    /** Kalles rett før hvert bilde. Noen få prøver er med i hvert, til alle er brukt. */
    steg() {
        for (const o of this.framme) {
            o.removeFromParent();
            (o as Synlig).geometry?.setDrawRange(0, Infinity);
        }
        if (!this.framme.length && !this.ko.length && !this.former.length) return;
        this.klart = !this.ko.length;
        this.framme = this.ko.splice(0, 3);
        let byte = 0;
        while (this.former.length && byte < 260_000) {
            const { geometry: g, material: m, isInstancedMesh: mange } = this.former.shift()!,
                o = prove(m as T.Material, !!mange, undefined, g!);
            for (const k in g!.attributes) byte += g!.attributes[k].array.byteLength;
            // Ingen trekanter: formen lastes opp, men ingenting tegnes.
            g!.setDrawRange(0, 0);
            this.framme.push(o);
        }
        for (const o of this.framme) this.scene.add(o);
    }
    /** Alle formene under `rot`. De største tas alene. */
    lastOpp(rot: T.Object3D) {
        const sett = new Set<T.BufferGeometry>();
        rot.traverse((o) => {
            const { geometry: g } = o as Synlig;
            if (!g || sett.has(g)) return;
            sett.add(g);
            this.former.push(o as Synlig);
        });
    }
    private lag(l: T.Object3D[]) {
        const { g, scene, kamera } = this,
            for_ = g.getRenderTarget(),
            taake = scene.fog;
        g.setRenderTarget(this.maal());
        g.compile(new Utvalg(l), kamera, scene);
        // Skyggene tegnes med egne programmer, uten tåke, og til et eget bilde.
        scene.fog = null;
        g.setRenderTarget(this.skyggemaal);
        g.compile(new Utvalg(this.skygger(l as Synlig[])), kamera, scene);
        scene.fog = taake;
        g.setRenderTarget(for_);
    }
    private vanlig = new Map<T.Side, T.MeshDepthMaterial>();
    private skygger(l: Synlig[]) {
        const ut: T.Object3D[] = [];
        for (const o of l) {
            const m = o.material;
            if (!o.castShadow || !m || Array.isArray(m)) continue;
            const side = SKYGGESIDE[m.side];
            let d = o.customDepthMaterial as T.MeshDepthMaterial | undefined;
            if (d) {
                const q = m as T.MeshLambertMaterial;
                Object.assign(d, {
                    side,
                    map: q.map,
                    alphaTest: q.alphaToCoverage ? 0.5 : q.alphaTest,
                });
            } else if (!(d = this.vanlig.get(side))) {
                d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side });
                this.vanlig.set(side, d);
            }
            // Bare materialet er byttet. Resten av tingen er den samme, for den bestemmer også programmet.
            const s = Object.create(o) as Synlig;
            s.material = d;
            ut.push(s);
        }
        return ut;
    }
    dispose() {
        this.borte = true;
        this.ko.length = 0;
        this.steg();
        this.skyggemaal.dispose();
        for (const o of this.prover as Synlig[]) (o.material as T.Material).dispose();
        for (const m of this.vanlig.values()) m.dispose();
    }
}
