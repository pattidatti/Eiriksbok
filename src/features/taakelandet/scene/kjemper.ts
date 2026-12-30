// De store: tegner dem, flytter føttene deres og lar landet merke at de går der.
// Hvor de er, regnes ut av klokka i verden (regler/kjemper.ts). Alt annet skjer bare hos deg:
// ristingen, trærne som svaier, fuglene som letter, og hva de gjør med akkurat deg.
//
// Trenger noen en kjempe på et bestemt sted (spill.villmark.kjemper):
//   gaaRute(slag, punkter, { snill })   går denne ruta nå, bare for denne spilleren
//   gaaForbi(slag, x, z, d, { snill })  går forbi dette stedet, d meter unna, og kommer utenfra
// Begge svarer med en Forbigang: `d` er hvor langt unna den er, `forbi` blir sann når den har passert og er
// på vei bort, og `ferdig` når den er borte. De svarer null hvis det ikke går an å komme fram.
// Rett over dem i villmark.ts: `forsteNatt()` er den store som går forbi leiren den første natta.

import * as T from 'three';
import {
    KJEMPER,
    STAAR,
    URKALLEN,
    foten,
    gaatt,
    forbiVei,
    lyssveip,
    paaRunden,
    strekning,
    type Kjempe,
    type Kjempeslag,
    type Kjempested,
} from '../regler/kjemper';
import { bakke, vannflate } from '../regler/kart';
import { bland, jevn, klem, vinkel } from '../regler/tall';
import { nykommer } from '../regler/rolig';
import { gjor, maksLiv } from '../regler/spiller';
import type { Spill } from '../spill';
import { villyd } from '../villyd';
import { felles, helt, kobleDis, stoff } from './bygg';
import type { Kjempebestilling, Kjempelevering } from './kjempearbeider';
import {
    BEIN,
    KJEMPEMODELL,
    ORMLEDD,
    ORMSTEG,
    RISE,
    RISELYKT,
    TROLL,
    kjempeform,
    type Kjempeutgave,
    type Skjelett,
} from './kjempemodeller';
import { Myk } from './myk';
import { skjelettprove } from './forhaand';
import { erTre } from './natur';
import { synes } from './syn';

const V = new T.Vector3(),
    W = new T.Vector3(),
    A = new T.Vector3(),
    B = new T.Vector3(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    M = new T.Matrix4(),
    OPP = new T.Vector3(0, 1, 0);

/** Sekunder i verden. Likt for alle som spiller. `skyv` brukes bare når vi prøver spillet. */
export const verdenstid = { skyv: 0, naa: () => Date.now() / 1000 + verdenstid.skyv };

/* ---------- formene ---------- */
/** Lenger unna enn dette har kjempene den minste formen. */
const FJERNT = 190;
class Kjempelager {
    private former = new Map<string, T.BufferGeometry | 'venter'>();
    private w: Worker | null = null;
    constructor() {
        try {
            const w = new Worker(new URL('./kjempearbeider.ts', import.meta.url), {
                type: 'module',
            });
            w.onerror = () => {
                this.w = null;
                for (const [k, v] of this.former) if (v === 'venter') this.former.delete(k);
            };
            w.onmessage = (e: MessageEvent<Kjempelevering>) => {
                const { slag, utgave, geo, si } = e.data,
                    g = new T.BufferGeometry();
                for (const q of geo) g.setAttribute(q.navn, new T.BufferAttribute(q.l, q.n));
                g.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
                this.former.set(`${slag}${utgave}`, g);
            };
            this.w = w;
        } catch {
            this.w = null;
        }
    }
    hent(slag: Kjempeslag, utgave: Kjempeutgave) {
        const navn = `${slag}${utgave}`,
            har = this.former.get(navn);
        if (har) return har === 'venter' ? null : har;
        if (this.w) {
            this.former.set(navn, 'venter');
            this.w.postMessage({ slag, utgave } satisfies Kjempebestilling);
            return null;
        }
        const g = kjempeform(slag, utgave);
        this.former.set(navn, g);
        return g;
    }
    dispose() {
        this.w?.terminate();
        for (const g of this.former.values()) if (g !== 'venter') g.dispose();
    }
}

/** Kroppen av tåke: lyser i kantene, og løser seg opp nederst der beina møter disen. */
const taakestoff = (forst: boolean) => {
    const m = new T.MeshBasicMaterial({
        vertexColors: true,
        // Også den første, usynlige runden må komme etter bakken, ellers blir det hull i den.
        transparent: true,
        colorWrite: !forst,
    });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.tidU = felles.tid;
        s.uniforms.visU = m.userData.vis;
        s.vertexShader =
            'attribute float tint; varying vec3 vN2; varying vec3 vP2; varying float vT2;\n' +
            s.vertexShader
                .replace(
                    '#include <begin_vertex>',
                    '#include <begin_vertex>\n vP2 = position; vT2 = tint;'
                )
                .replace(
                    '#include <project_vertex>',
                    '#include <project_vertex>\n vN2 = normalize(transformedNormal);'
                );
        s.fragmentShader =
            'uniform float tidU; uniform float visU; varying vec3 vN2; varying vec3 vP2; varying float vT2;\n' +
            s.fragmentShader.replace(
                '#include <map_fragment>',
                `float kantH = pow(1. - abs(dot(normalize(vN2), normalize(vec3(0., 0., 1.)))), 1.6);
 float taakeH = texture2D(stoyT, vP2.xy * .06 + vec2(tidU * .02, -tidU * .035)).r;
 float altH = vT2 < -.5 ? 1. : (.2 + .8 * kantH) * smoothstep(-1.5, 7., vP2.y + (taakeH - .5) * 7.) * (.62 + .6 * taakeH);
 diffuseColor.rgb *= vT2 < -.5 ? vec3(1.6, 1.7, 1.4) : mix(vec3(.5, .78, .95), vec3(1.15, 1.35, 1.3), kantH);
 diffuseColor.a = clamp(altH * visU, 0., 1.);
 if (diffuseColor.a < .03) discard;`
            );
        // Lyser av seg selv, så nattemørket tar den ikke.
    };
    m.customProgramCacheKey = () => `taake-hjort${forst}`;
    return m;
};

export type Forbigang = {
    q: Kjempekropp;
    /** Ruta den går, og hvor langt den skal. */
    vei: Kjempe;
    punkter: [number, number][];
    fra: number;
    til: number;
    start: number;
    /** Den lar deg være i fred. Risen stopper lyset på deg, og går videre. */
    snill: boolean;
    /** Hvor mye større enn vanlig den er. */
    stor: number;
    d: number;
    naermest: number;
    forbi: boolean;
    ferdig: boolean;
};
type Fot = { x: number; y: number; z: number; vei: number; loft: number; nr: number; tipp: number };
const nyFot = (): Fot => ({ x: 0, y: 0, z: 0, vei: 0, loft: 0, nr: -1, tipp: 0 });

/** Én stor skapning med skjelett, to utgaver av huden og føttene den går på. */
export class Kjempekropp {
    readonly k: Kjempe;
    readonly sted: Kjempested & { y: number; s: number } = { x: 0, y: 0, z: 0, r: 0, s: 0 };
    readonly rot = new T.Group();
    readonly bein: T.Bone[] = [];
    readonly fot: Fot[] = [];
    /** Der lykta, øynene eller geviret lyser. */
    readonly lys = new T.Vector3();
    vis = 0;
    /** Går den en egen vei akkurat nå, bare for denne spilleren? */
    egen: Forbigang | null = null;
    /** Hvor mye den ser på deg, og hvor mye hodet er dreid. */
    vri = 0;
    sint = 0;
    stonn = 12;
    private hvile: T.Vector3[];
    private skjelett: T.Skeleton;
    private hud: (T.SkinnedMesh | null)[] = [null, null, null];
    private forst: T.SkinnedMesh | null = null;
    private stoffet: T.Material;
    private forstoff: T.Material | null = null;
    private boks = 9;
    private grunn: number | null = null;
    private bred = 0;
    private gamle = new Map<number, { x: number; y: number; z: number; r: number }>();
    constructor(k: Kjempe, til: T.Object3D) {
        this.k = k;
        const h = (this.hvile = KJEMPEMODELL[k.slag].hvile.map((p) => new T.Vector3(...p)));
        for (let i = 0; i < h.length; i++) {
            const b = new T.Bone();
            b.matrixAutoUpdate = false;
            this.bein.push(b);
            this.rot.add(b);
        }
        this.skjelett = new T.Skeleton(
            this.bein,
            h.map((p) => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z))
        );
        for (let i = 0; i < (k.slag === 'hjort' ? 4 : k.slag === 'orm' ? 0 : 2); i++)
            this.fot.push(nyFot());
        if (k.slag === 'hjort') {
            const vis = { value: 0 };
            this.stoffet = taakestoff(false);
            this.forstoff = taakestoff(true);
            this.stoffet.userData.vis = this.forstoff.userData.vis = vis;
        } else
            this.stoffet = helt(
                stoff(k.id === 'troll2' ? { color: '#ffe3cf' } : {}, 'fast', 1, true)
            );
        this.boks = k.slag === 'orm' ? 60 : k.hoy * 0.75;
        this.rot.visible = false;
        til.add(this.rot);
    }
    prover() {
        return [this.stoffet, this.forstoff].flatMap((m) =>
            m ? skjelettprove(m, this.k.slag !== 'hjort') : []
        );
    }
    /** Setter på huden som passer til avstanden. Svarer nei til den er ferdig laget. */
    private kle(lager: Kjempelager, i: Kjempeutgave) {
        if (!this.hud[i]) {
            const g = lager.hent(this.k.slag, i);
            if (g) {
                const lag = (mat: T.Material) => {
                    const m = new T.SkinnedMesh(g, mat);
                    // Kula rundt hele kjempen, også når den strekker seg. Uten den tegnes skyggen selv om
                    // den er flere hundre meter unna.
                    m.boundingSphere = new T.Sphere(
                        new T.Vector3(0, this.k.hoy * 0.5, 0),
                        this.boks
                    );
                    m.bind(this.skjelett, new T.Matrix4());
                    m.visible = false;
                    this.rot.add(m);
                    return m;
                };
                const m = (this.hud[i] = lag(this.stoffet));
                m.castShadow = m.receiveShadow = this.k.slag !== 'hjort';
                if (this.forstoff && !this.forst) {
                    this.forst = lag(this.forstoff);
                    this.forst.renderOrder = 1;
                }
                if (this.forstoff) m.renderOrder = 2;
            }
        }
        // Finnes ikke den rette ennå, holder en av de andre.
        const na = this.hud[i] ?? this.hud.find((m) => m);
        for (const m of this.hud) if (m) m.visible = m === na;
        if (this.forst && na) {
            this.forst.geometry = na.geometry;
            this.forst.visible = true;
        }
        return !!na;
    }
    /** Runden den går nå. En ekstra stor har også lengre steg og et annet navn. */
    get vei() {
        return this.egen?.vei ?? this.k;
    }
    get stor() {
        return this.egen?.stor ?? 1;
    }
    /** Bytter mellom sin egen runde og en vei bare denne spilleren ser. */
    bytt(e: Forbigang | null) {
        this.egen = e;
        this.grunn = null;
        this.gamle.clear();
        for (const f of this.fot) f.nr = -1;
    }
    /** Hvor den er nå. Billig, og gjøres for alle hele tida. */
    flytt(tid: number, naa: number) {
        const e = this.egen,
            s = e ? e.vei.rute.lengde + e.fra + (naa - e.start) * e.vei.fart : gaatt(this.k, tid),
            p = paaRunden(this.vei, s);
        this.sted.x = p.x;
        this.sted.z = p.z;
        this.sted.r = p.r;
        this.sted.s = s;
        return p;
    }
    /** Stedet `d` meter bak den, på samme runde. */
    bak(d: number) {
        return paaRunden(this.vei, this.sted.s - d);
    }
    get fart() {
        return this.vei.fart;
    }
    /** Et spor den satte for `n` steg siden med foten på den ene siden. Regnes ut fra runden, så det
     * ligger der også når du kommer etterpå. */
    sporet(side: number, n: number) {
        const nr = this.fot[side].nr - n,
            id = nr * 2 + side;
        let q = this.gamle.get(id);
        if (!q) {
            if (this.gamle.size > 120) this.gamle.clear();
            const p = paaRunden(this.vei, (nr - side * 0.5 + STAAR / 2) * this.vei.steg * 2),
                ut = side ? -this.bred : this.bred,
                x = p.x + Math.cos(p.r) * ut,
                z = p.z - Math.sin(p.r) * ut;
            q = { x, y: bakke(x, z) + 0.07, z, r: p.r };
            this.gamle.set(id, q);
        }
        return q;
    }
    /** Føttene, og høyden på kroppen. Gir nummeret på føtter som nettopp traff bakken. */
    trinn(dt: number, bred: number, langs: number): Fot[] {
        const { k, sted, stor } = this;
        this.bred = bred *= stor;
        langs *= stor;
        const ned: Fot[] = [];
        let sum = 0;
        this.fot.forEach((f, i) => {
            const side = this.fot.length === 4 ? [0, 1, 1.5, 0.5][i] : i,
                q = foten(sted.s, this.vei.steg, side),
                framme = this.fot.length === 4 ? (i < 2 ? langs : -langs) : 0,
                // Hvert spor ligger på runden, litt ut til siden.
                p = paaRunden(this.vei, q.s + framme),
                ut = i % 2 ? -bred : bred,
                x = p.x + Math.cos(p.r) * ut,
                z = p.z - Math.sin(p.r) * ut,
                b = bakke(x, z);
            f.x = x;
            f.z = z;
            f.vei = p.r;
            f.loft = q.loft;
            f.tipp = q.t > 0 ? Math.sin(q.t * Math.PI * 2 - 0.4) * -0.5 * (1 - q.t * 0.4) : 0;
            f.y = b + q.loft * (k.slag === 'hjort' ? 1.5 : 2.1) * stor;
            sum += b;
            if (f.nr >= 0 && q.nr !== f.nr) ned.push(f);
            f.nr = q.nr;
        });
        const g = sum / Math.max(1, this.fot.length);
        this.grunn =
            this.grunn === null || Math.abs(this.grunn - g) > 12
                ? g
                : bland(this.grunn, g, Math.min(1, dt * 1.4));
        sted.y = this.grunn;
        return ned;
    }
    private sett(i: number, x: number, y: number, z: number, q: T.Quaternion) {
        this.bein[i].matrix.compose(P.set(x, y, z), q, V.set(1, 1, 1));
    }
    /** Et bein på et annet: `i` følger `far`, og er selv dreid `rx`, `ry`, `rz`. */
    private paa(i: number, far: number, rx = 0, ry = 0, rz = 0) {
        const h = this.hvile,
            m = this.bein[i].matrix;
        m.makeRotationFromEuler(E.set(rx, ry, rz, 'YXZ'));
        m.setPosition(h[i].x - h[far].x, h[i].y - h[far].y, h[i].z - h[far].z);
        m.premultiply(this.bein[far].matrix);
    }
    /** Lår og legg som bøyer seg så foten kommer dit den skal. `kne` er veien kneet peker. */
    private laarOgLegg(i: number, far: number, f: Fot, kne: number, vipp: number) {
        const h = this.hvile,
            { sted, stor } = this,
            c = Math.cos(sted.r),
            s = Math.sin(sted.r),
            dx = (f.x - sted.x) / stor,
            dz = (f.z - sted.z) / stor,
            hofte = A.copy(h[i]).sub(h[far]).applyMatrix4(this.bein[far].matrix),
            // Ankelen der foten skal være, sett fra kroppen.
            ankel = B.set(dx * c - dz * s, (f.y - sted.y) / stor + h[i + 2].y, dx * s + dz * c),
            l1 = h[i].distanceTo(h[i + 1]),
            l2 = h[i + 1].distanceTo(h[i + 2]),
            mot = W.copy(ankel).sub(hofte),
            d = Math.min(mot.length(), (l1 + l2) * 0.995);
        mot.normalize();
        ankel.copy(hofte).addScaledVector(mot, d);
        const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
            hh = Math.sqrt(Math.max(0, l1 * l1 - a * a)),
            // Kneet peker fram, eller bak for hjortens bakbein.
            ut = V.set(0, 0, kne)
                .addScaledVector(mot, -kne * mot.z)
                .normalize(),
            kx = hofte.x + mot.x * a + ut.x * hh,
            ky = hofte.y + mot.y * a + ut.y * hh,
            kz = hofte.z + mot.z * a + ut.z * hh;
        const rett = (
            nr: number,
            fra: T.Vector3,
            til: T.Vector3,
            x: number,
            y: number,
            z: number
        ) => {
            Q.setFromUnitVectors(M1.copy(til).sub(fra).normalize(), M2.set(x, y, z).normalize());
            return nr;
        };
        rett(i, h[i], h[i + 1], kx - hofte.x, ky - hofte.y, kz - hofte.z);
        this.sett(i, hofte.x, hofte.y, hofte.z, Q);
        rett(i + 1, h[i + 1], h[i + 2], ankel.x - kx, ankel.y - ky, ankel.z - kz);
        this.sett(i + 1, kx, ky, kz, Q);
        Q.setFromEuler(E.set(vipp, f.vei - sted.r, 0, 'YXZ'));
        this.sett(i + 2, ankel.x, ankel.y, ankel.z, Q);
    }
    /** Hvor i steget den er, 0-1. */
    private get fase() {
        return ((this.sted.s / (this.vei.steg * 2)) % 1) * Math.PI * 2;
    }
    private gaaende(S: Skjelett, t: number, lykt: boolean) {
        const f = this.fase,
            // Midt mellom to skritt er kroppen høyest, og tyngden ligger over foten som står.
            midt = STAAR * Math.PI,
            opp = Math.cos((f - midt) * 2),
            side = Math.cos(f - midt),
            tung = lykt ? 0.55 : 1,
            pust = Math.sin(t * 0.8) * 0.02,
            B_ = BEIN;
        Q.setFromEuler(E.set(0.06 * tung + opp * 0.02, side * -0.05, side * -0.055 * tung, 'YXZ'));
        this.sett(
            B_.kropp,
            S.kropp[0] + side * 0.75 * tung,
            S.kropp[1] - (lykt ? 0.7 : 0.75) + opp * 0.3,
            S.kropp[2],
            Q
        );
        this.paa(B_.bryst, B_.kropp, 0.05 + pust, side * 0.1, side * 0.075 * tung);
        this.paa(
            B_.hode,
            B_.bryst,
            -0.06 + Math.sin(t * 0.37) * 0.05 + opp * 0.03 - this.sint * 0.1,
            this.vri - side * 0.05,
            side * -0.05
        );
        this.paa(B_.kjeve, B_.hode, 0.05 + 0.05 * Math.sin(t * 0.8) + this.sint * 0.45);
        for (const i of [0, 1]) {
            const v = i ? side : -side;
            if (lykt && i) {
                // Armen med lykta holdes høyt, og feier fram og tilbake.
                this.paa(B_.arm[1], B_.bryst, -0.95, lyssveip(t) * 0.5, -0.12);
                this.paa(B_.hand[1], B_.arm[1], 0.95 - 0.05 * side - 0.06, 0, 0.12 + side * 0.03);
                continue;
            }
            this.paa(
                B_.arm[i],
                B_.bryst,
                v * 0.34 * tung - 0.04,
                0,
                (i ? 1 : -1) * (lykt ? -0.05 : 0.2 - pust)
            );
            this.paa(B_.hand[i], B_.arm[i], -0.16 - Math.max(0, -v) * 0.3, 0, (i ? 1 : -1) * 0.07);
        }
        this.paa(
            B_.hale,
            B_.kropp,
            0.06 * opp + (lykt ? 0.05 : 0),
            Math.sin(f - 0.6) * 0.3 * tung,
            0
        );
        this.paa(B_.skog, B_.bryst, Math.sin(f * 2 - 0.8) * 0.012, 0, Math.sin(f - 0.9) * 0.014);
        this.fot.forEach((q, i) => this.laarOgLegg(B_.laar[i], B_.kropp, q, 1, q.tipp));
        if (lykt)
            this.lys
                .set(...RISELYKT)
                .add(
                    V.set(-RISE.haand[0], RISE.haand[1], RISE.haand[2]).sub(this.hvile[B_.hand[1]])
                )
                .applyMatrix4(this.bein[B_.hand[1]].matrix);
        else this.lys.set(1.62, 0.6, 1).applyMatrix4(this.bein[B_.skog].matrix);
    }
    private firbeint(t: number) {
        const f = this.fase,
            opp = Math.cos(f * 2 + 0.6);
        Q.setFromEuler(E.set(Math.sin(f * 2) * 0.022, 0, Math.cos(f) * 0.03, 'YXZ'));
        this.sett(0, Math.cos(f) * 0.12, this.hvile[0].y - 0.55 + opp * 0.14, this.hvile[0].z, Q);
        this.paa(
            1,
            0,
            0.05 + Math.sin(f * 2 + 0.9) * 0.06 + Math.sin(t * 0.31) * 0.05,
            this.vri * 0.5,
            0
        );
        this.paa(2, 1, Math.sin(f * 2 + 2) * 0.05 - 0.03, this.vri * 0.5, Math.sin(t * 0.5) * 0.04);
        this.paa(15, 0, Math.sin(t * 1.4) * 0.2, Math.sin(t * 2.1) * 0.35, 0);
        this.fot.forEach((q, i) =>
            this.laarOgLegg(3 + i * 3, 0, q, i < 2 ? 0.55 : -1, q.tipp * 1.4)
        );
        this.lys.set(0, 3, 0).applyMatrix4(this.bein[2].matrix);
    }
    /** Ormen er en buet rekke ledd som følger etter hverandre på runden. */
    private bukt(t: number) {
        const { sted } = this,
            c = Math.cos(sted.r),
            s = Math.sin(sted.r),
            // Av og til reiser den hodet og ser seg rundt.
            reis = jevn(Math.sin(t * 0.13), -0.35, 0.35),
            punkt = (i: number, ut: T.Vector3) => {
                const p = paaRunden(this.vei, sted.s - i * ORMSTEG * 0.86),
                    dx = p.x - sted.x,
                    dz = p.z - sted.z,
                    hals = klem(1 - i / 4.5, 0, 1) * reis,
                    v = i * 0.92 - t * 1.05;
                return ut.set(
                    dx * c - dz * s + Math.cos(v * 0.5) * 0.7 * Math.min(1, i / 4),
                    -0.95 +
                        Math.sin(v) * 2.7 * Math.min(1, i / 3) * (1 - (i / ORMLEDD) ** 3 * 0.7) +
                        8.2 * hals ** 0.8 +
                        (1 - reis) * Math.max(0, 1.6 - i * 0.5),
                    dx * s + dz * c - 4.4 * Math.sin(hals * Math.PI) * 0.45
                );
            };
        for (let i = 0; i < ORMLEDD; i++) {
            const her = punkt(i, A),
                neste = punkt(i ? i - 1 : 0, B),
                bak = punkt(i + 1, W),
                mot = V.copy(i ? neste : her)
                    .sub(i ? her : bak)
                    .normalize();
            if (!i) {
                // Hodet holder seg vannrett selv om halsen reiser seg.
                mot.y *= 0.12;
                mot.applyAxisAngle(OPP, this.vri).normalize();
            }
            M.lookAt(mot, V.set(0, 0, 0), OPP);
            Q.setFromRotationMatrix(M);
            this.sett(i, her.x, her.y, her.z, Q);
        }
        this.lys.set(0, 1, 1).applyMatrix4(this.bein[0].matrix);
    }
    /** Hvor mye av den som er i lufta over vann, brukes til skum: gir punktene der kroppen bryter flata. */
    *bryter(): Generator<{ x: number; z: number }> {
        for (let i = 1; i < ORMLEDD; i++) {
            const a = this.bein[i - 1].matrix.elements[13],
                b = this.bein[i].matrix.elements[13];
            if (a > 0 === b > 0) continue;
            P.setFromMatrixPosition(this.bein[i].matrix).applyMatrix4(this.rot.matrixWorld);
            yield { x: P.x, z: P.z };
        }
    }
    tegn(lager: Kjempelager, tid: number, utgave: Kjempeutgave) {
        const { k, sted, rot, stor } = this;
        rot.visible = false;
        if (this.vis <= 0.01) return false;
        if (k.slag === 'orm') sted.y = vannflate(sted.x, sted.z);
        if (!synes(sted.x, sted.y + k.hoy * 0.5 * stor, sted.z, this.boks * stor, 12)) return false;
        if (!this.kle(lager, utgave)) return false;
        rot.visible = true;
        rot.position.set(sted.x, sted.y - (k.slag === 'hjort' ? 0 : (1 - this.vis) * 6), sted.z);
        rot.rotation.y = sted.r;
        rot.scale.setScalar(stor);
        if (k.slag === 'orm') this.bukt(tid);
        else if (k.slag === 'hjort') this.firbeint(tid);
        else this.gaaende(k.slag === 'rise' ? RISE : TROLL, tid, k.slag === 'rise');
        if (this.forstoff) this.stoffet.userData.vis.value = this.vis;
        for (const b of this.bein) b.matrixWorldNeedsUpdate = true;
        rot.updateMatrixWorld(true);
        this.lys.applyMatrix4(rot.matrixWorld);
        return true;
    }
    dispose() {
        this.skjelett.dispose();
        this.stoffet.dispose();
        this.forstoff?.dispose();
        this.rot.removeFromParent();
    }
}
const M1 = new T.Vector3(),
    M2 = new T.Vector3();

/** Lyset på bakken under lykta. Den følger bakken, så den får ingen rett kant der den går ned i den. */
class Lysflekk {
    readonly n: T.Mesh;
    private g: T.BufferGeometry;
    private flat: Float32Array;
    constructor() {
        this.g = new T.RingGeometry(0.001, 1, 28, 6);
        this.flat = Float32Array.from(this.g.attributes.position.array);
        this.n = new T.Mesh(
            this.g,
            new T.ShaderMaterial({
                transparent: true,
                depthWrite: false,
                side: T.DoubleSide,
                blending: T.AdditiveBlending,
                polygonOffset: true,
                polygonOffsetFactor: -4,
                polygonOffsetUnits: -4,
                uniforms: { farge: { value: new T.Color() }, styrke: { value: 0 } },
                vertexShader: `varying vec2 vU; void main(){ vU = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
                fragmentShader: `uniform vec3 farge; uniform float styrke; varying vec2 vU; void main(){ float r = length(vU); float a = smoothstep(1., .55, r) * (.55 + .45 * (1. - r)) * styrke; gl_FragColor = vec4(farge * a, a); }`,
            })
        );
        this.n.frustumCulled = false;
        this.n.renderOrder = 2;
    }
    legg(x: number, z: number, s: number, f: T.Color, styrke: number) {
        const p = this.g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const a = x + this.flat[i * 3] * s,
                b = z + this.flat[i * 3 + 1] * s;
            p.setXYZ(i, a, bakke(a, b) + 0.12, b);
        }
        p.needsUpdate = true;
        const u = (this.n.material as T.ShaderMaterial).uniforms;
        u.farge.value.copy(f);
        u.styrke.value = styrke;
        this.n.visible = styrke > 0.02;
    }
    dispose() {
        this.g.dispose();
        (this.n.material as T.Material).dispose();
        this.n.removeFromParent();
    }
}

/** Lyskjegla fra lykta til risen. */
const kjegle = () => {
    const g = new T.ConeGeometry(1, 1, 28, 1, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2),
        m = new T.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
            blending: T.AdditiveBlending,
            uniforms: { farge: { value: new T.Color() }, styrke: { value: 0 } },
            vertexShader: `varying float vL; varying vec3 vN2; varying vec3 vP2;
 void main(){ vL = position.z; vec4 p = modelViewMatrix * vec4(position, 1.); vP2 = p.xyz; vN2 = normalMatrix * normal; gl_Position = projectionMatrix * p; }`,
            fragmentShader: `uniform vec3 farge; uniform float styrke; varying float vL; varying vec3 vN2; varying vec3 vP2;
 void main(){ float k = abs(dot(normalize(vN2), normalize(vP2))); float a = pow(1. - vL, 1.5) * smoothstep(0., .75, k) * styrke * smoothstep(1., 9., length(vP2)); gl_FragColor = vec4(farge * a, a); }`,
        }),
        n = new T.Mesh(g, m);
    n.frustumCulled = false;
    n.renderOrder = 4;
    n.visible = false;
    return { n, m };
};

const VARM = new T.Color('#ffc66a'),
    SINT = new T.Color('#ff5a3c'),
    TAAKE = new T.Color('#cfeaf4'),
    GRONN = new T.Color('#b8ffd9');
/** Så langt når lyset til risen, og så brei er flekken på bakken. */
/** Det som står under navnet første gang du møter en av dem. */
const UNDER: Record<string, string> = {
    troll1: 'Han tror du er en maur. Pass deg for føttene',
    troll2: 'Når hun nyser, raser det stein i fjellet',
    hjort: 'Følg sporene dens. De lyser',
    rise: 'Gjem deg for lyset',
    orm: 'Hver kveld teller fiskerne båtene sine',
};
const LYSLENGDE = 40,
    LYSBREDDE = 0.24;

export class Kjemper {
    readonly liste: Kjempekropp[];
    private s: Spill;
    private lager = new Kjempelager();
    private taake: Myk;
    private glo: Myk;
    private lys = kjegle();
    private flekk = new Lysflekk();
    private rop: { x: number; z: number; t: number } | null = null;
    /** Hvor lenge lyset har hvilt på deg, 0-1. */
    sett = 0;
    /** Hvor mye lyset til den snille risen hviler på deg, og hvor lenge det har gjort det. */
    private hviler = 0;
    private holdt = 0;
    private ventRop = 0;
    private blomst: { x: number; y: number; z: number; t: number }[] = [];
    private hjortEl = 0;
    private motte = new Set<string>();
    constructor(s: Spill) {
        this.s = s;
        this.liste = KJEMPER.map((k) => new Kjempekropp(k, s.ute));
        this.taake = new Myk(s.ute, 60, { kant: 0 });
        this.glo = new Myk(s.ute, 40, { lys: true, kant: 0.1 });
        s.ute.add(this.lys.n, this.flekk.n);
    }
    /** Det skjermkortet må kunne for å tegne dem, enda ingen har vist seg. */
    prover() {
        return this.liste.flatMap((q) => q.prover());
    }
    /** Kan du se den akkurat nå, og hvor langt unna er den? */
    avstand(q: Kjempekropp) {
        return Math.hypot(q.sted.x - this.s.jeg.x, q.sted.z - this.s.jeg.z);
    }
    /** Den nærmeste kjempa som er framme, eller null. */
    naermest(slag?: Kjempeslag) {
        let best: Kjempekropp | null = null,
            d = 1e9;
        for (const q of this.liste) {
            const a = this.avstand(q);
            if (q.vis < 0.3 || (slag && q.k.slag !== slag) || a > d) continue;
            best = q;
            d = a;
        }
        return best && { q: best, d };
    }
    /** Går denne ruta nå, bare for denne spilleren. Den som er lengst unna, tar turen. */
    gaaRute(
        slag: Kjempeslag,
        punkter: [number, number][],
        { snill = false, straks = false, stor = 1, fart = 0, navn = '', id = '' } = {}
    ): Forbigang | null {
        const q = this.liste
            .filter((k) => k.k.slag === slag && !k.egen && (!id || k.k.id === id))
            .sort((a, b) => this.avstand(b) - this.avstand(a))[0];
        if (!q) return null;
        const { rute, fra, til } = strekning(punkter),
            e: Forbigang = {
                q,
                vei: {
                    ...q.k,
                    id: navn || q.k.id,
                    navn: navn || q.k.navn,
                    hoy: q.k.hoy * stor,
                    steg: q.k.steg * stor,
                    fart: fart || q.k.fart * Math.sqrt(stor),
                    rute,
                },
                punkter,
                fra,
                til,
                start: this.s.naa,
                snill,
                stor,
                d: 1e9,
                naermest: 1e9,
                forbi: false,
                ferdig: false,
            };
        q.bytt(e);
        // Står den allerede i synsfeltet når den begynner, er den der fra første bilde.
        q.vis = straks ? 1 : 0.4;
        q.stonn = 6;
        return e;
    }
    /** Går forbi dette stedet, `d` meter unna. */
    gaaForbi(slag: Kjempeslag, x: number, z: number, d = 30, valg: { snill?: boolean } = {}) {
        const tomter = this.s.samfunn.alleTeiger.filter((t) => Math.hypot(t.x - x, t.z - z) < 260),
            // Bor du tett på byen eller et tjern, går den litt lenger ute.
            vei = [0, 7, 17, 26, 42, 57].reduce<[number, number][] | null>(
                (a, ut) => a ?? forbiVei(x, z, d + ut, this.s.kamera.vend, tomter),
                null
            );
        return vei && this.gaaRute(slag, vei, valg);
    }
    private folg(q: Kjempekropp, d: number) {
        const e = q.egen!,
            gaatt = q.sted.s - e.vei.rute.lengde;
        // Han stønner idet han oppdager deg.
        if (e.naermest > 60 * e.stor && d <= 60 * e.stor) q.stonn = Math.min(q.stonn, 0.5);
        this.vindenRundt(q, d);
        e.d = d;
        e.naermest = Math.min(e.naermest, d);
        e.forbi ||= d > e.naermest + 22 && gaatt > (e.fra + e.til) / 2;
        // Den slutter der du ikke ser den. Ser du etter den helt til veis ende, synker den ned i tåka.
        const borte = !q.rot.visible || d > 300;
        if (gaatt < e.til || (!borte && gaatt < e.til + 50 && q.vis > 0)) return gaatt < e.til + 40;
        e.forbi = e.ferdig = true;
        q.bytt(null);
        q.flytt(verdenstid.naa(), this.s.naa);
        q.vis = 0;
        return true;
    }
    /** Svever du mot kroppen på en så stor en, skyver lufta foran ham deg opp og til siden. */
    private vindenRundt(q: Kjempekropp, d: number) {
        const { jeg: j, kropp } = this.s,
            { hoy } = q.vei,
            rad = hoy * 0.42;
        if (kropp.modus !== 'sveve' || d > rad || j.y > q.sted.y + hoy * 1.05) return;
        const k = (1 - d / rad) * 0.9;
        kropp.v.x += ((j.x - q.sted.x) / (d || 1)) * k * 2.4;
        kropp.v.z += ((j.z - q.sted.z) / (d || 1)) * k * 2.4;
        kropp.vy = Math.max(kropp.vy, bland(kropp.vy, 5, k));
    }
    /** Er noen av dem så nær dette stedet at ingenting annet bør skje der? */
    opptar(x: number, z: number, d: number) {
        return this.liste.some(
            (q) => q.vis > 0.3 && Math.hypot(q.sted.x - x, q.sted.z - z) < d + q.k.hoy * 0.5
        );
    }
    steg(dt: number) {
        const { s } = this,
            j = s.jeg,
            tid = verdenstid.naa(),
            natt = felles.natt.value;
        for (const q of this.liste) {
            const { k } = q;
            q.flytt(tid, s.naa);
            const d = this.avstand(q),
                framme =
                    !s.hule &&
                    (q.egen
                        ? this.folg(q, d)
                        : k.slag === 'rise'
                          ? natt > 0.55
                          : k.slag === 'hjort'
                            ? natt > 0.3 || s.himmel.regn > 0.4
                            : true);
            q.vis = klem(q.vis + (framme ? dt * 0.35 : -dt * 0.35), 0, 1);
            if (s.hule) q.vis = 0;
            if (q.vis <= 0 || d > 560) {
                q.trinn(dt, 0, 0);
                continue;
            }
            const ned =
                k.slag === 'orm'
                    ? []
                    : q.trinn(dt, k.slag === 'troll' ? 3.1 : k.slag === 'rise' ? 1.25 : 1.1, 2.9);
            for (const f of ned) this.trinn(q, f, d);
            this.serPaaDeg(q, dt, d);
            if (k.slag === 'troll') this.trollet(q, dt, d);
            else if (k.slag === 'hjort') this.hjorten(q, dt, d);
            else if (k.slag === 'orm') this.ormen(q, dt, d);
            else this.risen(q, dt, d, tid);
            if (d < k.hoy * 4 + 20 && j.y - q.sted.y < 40 * q.stor) this.mott(q);
        }
        if (this.rop) this.nedslag(dt);
        const tatt = this.blomst.filter((b) => {
            b.t -= dt;
            if (Math.hypot(b.x - j.x, b.z - j.z) > 1.6) return false;
            b.t = 0;
            s.sp.liv = Math.min(s.sp.liv + 12, maksLiv(s.sp));
            s.effekter.sprut(b.x, b.y + 0.4, b.z, 14, ['#b8ffd9', '#ffffff'], {
                fart: 2.2,
                opp: 4,
                s: 0.12,
                g: 2,
                liv: 1.2,
                glo: true,
            });
            return true;
        });
        if (tatt.length) {
            villyd(s, 'klang', j.x, j.z, 0.35, 40);
        }
        this.blomst = this.blomst.filter((b) => b.t > 0);
    }
    /** Første gang du er i nærheten, får du vite hva den heter. */
    private mott(q: Kjempekropp) {
        const { s } = this,
            { id, navn } = q.vei,
            husk = `kjempe_sett:${id}`;
        if (
            this.motte.has(id) ||
            s.tavle.s.vindu ||
            s.borghild.opptatt ||
            (nykommer(s.sp) && !q.egen?.snill)
        )
            return;
        this.motte.add(id);
        if (gjor(s.sp, husk) > 1) return;
        s.tavle.nyttSted(
            navn,
            navn === URKALLEN.navn
                ? 'Eldre enn fjellet. Det sier han i hvert fall selv'
                : q.egen?.snill
                  ? 'Sitt stille, så går han forbi'
                  : UNDER[q.k.id]
        );
    }
    private serPaaDeg(q: Kjempekropp, dt: number, d: number) {
        const j = this.s.jeg,
            v = vinkel(q.sted.r, Math.atan2(j.x - q.sted.x, j.z - q.sted.z)),
            ser = d < 75 * q.stor && Math.abs(v) < 1.9 ? klem(v, -0.85, 0.85) : 0,
            vil =
                q.k.slag === 'rise' && this.sett < 0.15
                    ? lyssveip(verdenstid.naa()) * 0.5
                    : ser + Math.sin(this.s.naa * 0.21 + q.k.hoy) * 0.12;
        q.vri += (vil - q.vri) * Math.min(1, dt * 1.6);
    }
    /** En fot treffer bakken. */
    private trinn(q: Kjempekropp, f: Fot, d: number) {
        const { s } = this,
            j = s.jeg,
            a = Math.hypot(f.x - j.x, f.z - j.z),
            tung = q.k.slag === 'troll' ? 1 : q.k.slag === 'rise' ? 0.6 : 0.16,
            y = bakke(f.x, f.z);
        if (q.k.slag === 'hjort') {
            // Der hjorten setter klovene, spretter det blomster av lys.
            if (d < 90 && f.nr % 2 === 0 && this.blomst.length < 22)
                this.blomst.push({ x: f.x, y, z: f.z, t: 26 });
            return;
        }
        if (d > 330) return;
        villyd(s, 'trinn', f.x, f.z, tung * 0.95, 260);
        const naer = klem(1 - a / (120 * q.stor ** 0.6), 0, 1) ** 2;
        if (naer > 0.004) s.kamera.stot(0.17 * naer * tung * (s.kropp.modus === 'gaa' ? 1 : 0.3));
        if (a > 190) return;
        s.effekter.sprut(
            f.x,
            y + 0.3,
            f.z,
            Math.round(16 * tung),
            ['#cbb68f', '#a9cf6a', '#8a7a62'],
            {
                fart: 6.5 * tung,
                opp: 4.5,
                s: 0.36,
                spred: 3.4 * q.stor,
                liv: 0.9,
                g: 13,
            }
        );
        // Dyrene løper før den tråkker på dem.
        if (tung > 0.3 && f.nr % 2) s.funn.dyr.skremAlle(f.x, f.z, 30);
        // Trærne skjelver, og fuglene som satt der, letter.
        let n = 0;
        for (const t of s.natur.naert(f.x, f.z, 15)) {
            if (!erTre(t.slag) || ++n > 9) continue;
            s.natur.ryst(t);
            if (n === 3 && Math.random() < 0.34 && felles.natt.value < 0.75)
                this.letter(t.x, t.y + 5 * t.s, t.z, 5 + Math.floor(Math.random() * 6));
        }
        // Småstein på bakken hopper rundt deg.
        if (a < 46 && s.kropp.modus === 'gaa')
            s.effekter.sprut(j.x, j.y + 0.05, j.z, 5, ['#a9a4ba', '#cbb68f'], {
                fart: 0.5,
                opp: 2.4,
                s: 0.09,
                spred: 7,
                liv: 0.5,
            });
        if (a < 5.6 * q.stor && !s.hule && j.y < y + 4) {
            // Den så deg ikke. Du blir slengt unna, og kommer fra det med noen skrammer.
            s.skadet((q.k.slag === 'troll' ? 16 : 11) * (q.egen ? 0.4 : 1), f.x, f.z, 11);
            s.kropp.vy = Math.max(s.kropp.vy, 9);
        } else if (a < 13 && j.y < y + 2) {
            const k = (1 - a / 13) * 5;
            s.kropp.dytt(((j.x - f.x) / (a || 1)) * k, ((j.z - f.z) / (a || 1)) * k);
        }
    }
    /** Fotsporene bak de to som går på to bein. Eleven kan følge dem. */
    spor(legg: (x: number, y: number, z: number, r: number, s: number) => void) {
        for (const q of this.liste) {
            if (q.k.slag !== 'troll' && q.k.slag !== 'rise') continue;
            if (this.avstand(q) > 210 || q.fot[0].nr < 0) continue;
            for (let n = 0; n < 17; n++)
                for (const side of [0, 1]) {
                    const p = q.sporet(side, n);
                    if (Math.hypot(p.x - this.s.jeg.x, p.z - this.s.jeg.z) < 90)
                        legg(
                            p.x,
                            p.y,
                            p.z,
                            p.r,
                            (q.k.slag === 'troll' ? 3.1 : 2.1) * q.stor * (1 - n / 30)
                        );
                }
        }
    }
    /** Fugler som letter fra trærne. Settes av den som har dyrene. */
    letter: (x: number, y: number, z: number, n: number) => void = () => {};
    private trollet(q: Kjempekropp, dt: number, d: number) {
        q.sint = Math.max(0, q.sint - dt * 0.5);
        if ((q.stonn -= dt) > 0 || d > (q.egen ? 330 : 240)) return;
        q.stonn = 17 + Math.random() * 22;
        if (villyd(this.s, 'stonn', q.sted.x, q.sted.z, 0.9, q.egen ? 340 : 230)) q.sint = 0.8;
    }
    private hjorten(q: Kjempekropp, dt: number, d: number) {
        const { s } = this;
        if ((q.stonn -= dt) < 0 && d < 130) {
            q.stonn = 9 + Math.random() * 8;
            villyd(s, 'klang', q.sted.x, q.sted.z, 0.5, 130);
        }
        // Monstrene holder seg unna lyset, og du får krefter av å gå ved siden av den.
        for (const k of s.fiender.liste)
            if (
                k.t !== 'dod' &&
                !s.nett?.styrt &&
                Math.hypot(k.x - q.sted.x, k.z - q.sted.z) < 30 &&
                k.t !== 'hjem'
            )
                k.t = 'hjem';
        if (d > 22 || s.nede > 0) return void (this.hjortEl = 0);
        this.hjortEl += dt;
        s.sp.liv = Math.min(s.sp.liv + dt * 5, maksLiv(s.sp));
        s.kropp.pust = 1e9;
        if (this.hjortEl < 12 || this.hjortEl - dt >= 12) return;
        const dag = Math.floor(Date.now() / 864e5);
        if (s.sp.gjort.hjortedag === dag) return;
        s.sp.gjort.hjortedag = dag;
        s.faLysfro(s.jeg.x, s.jeg.y + 1.4, s.jeg.z);
    }
    private ormen(q: Kjempekropp, dt: number, d: number) {
        const { s } = this;
        if (d < 260 && (q.stonn -= dt) < 0) {
            q.stonn = 14 + Math.random() * 16;
            villyd(s, 'hval', q.sted.x, q.sted.z, 0.7, 260);
        }
        if (d > 150 || !q.rot.visible) return;
        for (const p of q.bryter()) {
            if (Math.random() > dt * 9) continue;
            s.effekter.sprut(p.x, vannflate(p.x, p.z) + 0.1, p.z, 3, ['#ffffff', '#cfeef4'], {
                fart: 2.4,
                opp: 3.2,
                s: 0.3,
                spred: 1.8,
                liv: 0.7,
            });
        }
    }

    /* ---------- risen med lykta ---------- */
    /** Er du gjemt? Bak en stamme, i røyk, i et hus eller høyt over ham. */
    private gjemt(x: number, z: number) {
        const { s } = this,
            j = s.jeg;
        if (s.himmel.iHus || (s.stoffer.rute(j.x, j.z)?.royk ?? 0) > 0) return true;
        const dx = x - j.x,
            dz = z - j.z,
            l = Math.hypot(dx, dz) || 1;
        for (const t of s.natur.naert(j.x, j.z, 7)) {
            const tre = erTre(t.slag);
            if (!tre && !(t.slag === 'stein' && t.s > 1)) continue;
            const a = ((t.x - j.x) * dx + (t.z - j.z) * dz) / l,
                b = Math.abs((t.x - j.x) * dz - (t.z - j.z) * dx) / l;
            if (a > 0.2 && a < 6.5 && b < (tre ? 0.75 * t.s + 0.35 : 1)) return true;
        }
        return false;
    }
    /** Retningen lyset peker, og punktet på bakken det treffer. */
    private straale(q: Kjempekropp, tid: number) {
        const j = this.s.jeg,
            sveip = q.sted.r + lyssveip(tid) * 0.95,
            // Den snille lar lyset hvile på deg en stund før han går videre.
            v =
                sveip +
                vinkel(sveip, Math.atan2(j.x - q.lys.x, j.z - q.lys.z)) * jevn(this.hviler, 0, 1),
            langt = bland(LYSLENGDE * 0.78, Math.hypot(j.x - q.lys.x, j.z - q.lys.z), this.hviler),
            x = q.lys.x + Math.sin(v) * langt,
            z = q.lys.z + Math.cos(v) * langt;
        return { v, x, z, y: bakke(x, z) };
    }
    private risen(q: Kjempekropp, dt: number, d: number, tid: number) {
        const { s } = this,
            j = s.jeg;
        q.sint += ((this.rop ? 1 : 0) - q.sint) * Math.min(1, dt * 5);
        if ((q.stonn -= dt) < 0 && d < 110) {
            q.stonn = 7 + Math.random() * 6;
            villyd(s, 'snufs', q.sted.x, q.sted.z, 0.7, 110);
        }
        this.ventRop -= dt;
        if (q.egen?.snill) {
            this.sett = Math.max(0, this.sett - dt);
            const ser = d < 48 && q.egen.start + 200 > s.naa && this.holdt < 6;
            this.hviler = klem(this.hviler + (ser ? dt : -dt) * 0.55, 0, 1);
            if (!this.holdt && ser) villyd(s, 'snufs', q.sted.x, q.sted.z, 1, 110);
            if (this.hviler > 0.6) this.holdt += dt;
            return;
        }
        this.hviler = this.holdt = 0;
        const { v } = this.straale(q, tid),
            a = Math.hypot(j.x - q.lys.x, j.z - q.lys.z),
            i =
                a < LYSLENGDE + 3 &&
                q.vis > 0.8 &&
                (a < 5 ||
                    Math.abs(vinkel(v, Math.atan2(j.x - q.lys.x, j.z - q.lys.z))) <
                        LYSBREDDE + 0.05),
            sett = i && s.nede <= 0 && !this.gjemt(q.lys.x, q.lys.z);
        const for_ = this.sett;
        this.sett = klem(this.sett + (sett ? dt / 1.1 : -dt / 2.2), 0, 1);
        if (for_ < 0.2 && this.sett >= 0.2) {
            s.tall.vis('!', j.x, j.y + 2.4, j.z, 'utrop', 1.5, 0.8);
            villyd(s, 'knurr', q.sted.x, q.sted.z, 0.7, 90);
        }
        if (this.sett < 1 || this.rop || this.ventRop > 0) return;
        // Han slenger glør fra lykta etter deg. Ringen på bakken viser hvor de lander.
        this.sett = 0.5;
        this.ventRop = 3.4;
        this.rop = {
            x: j.x + s.kropp.v.x * 0.45,
            z: j.z + s.kropp.v.z * 0.45,
            t: 1.25,
        };
        villyd(s, 'skrik', q.sted.x, q.sted.z, 1, 160);
        s.kamera.stot(0.12);
    }
    private nedslag(dt: number) {
        const r = this.rop!,
            { s } = this,
            j = s.jeg;
        if ((r.t -= dt) > 0) return;
        this.rop = null;
        const y = bakke(r.x, r.z);
        s.effekter.sprut(r.x, y + 0.4, r.z, 30, ['#ff8a3c', '#ffcf4a', '#ff5a3c'], {
            fart: 9,
            opp: 7,
            s: 0.26,
            liv: 0.9,
            glo: true,
        });
        s.smellring.vis(r.x, y + 0.12, r.z, 4.4);
        s.stoffer.ild(r.x, r.z, 1.6);
        villyd(s, 'trinn', r.x, r.z, 0.7, 120);
        s.kamera.stot(0.2);
        if (Math.hypot(j.x - r.x, j.z - r.z) < 4.2 && j.y < y + 4) s.skadet(13, r.x, r.z, 7);
    }

    /* ---------- tegning ---------- */
    tegn() {
        const { s } = this,
            t = felles.tid.value,
            tid = verdenstid.naa(),
            natt = felles.natt.value;
        this.taake.tom();
        this.glo.tom();
        this.lys.n.visible = this.flekk.n.visible = false;
        for (const q of this.liste) {
            const d = this.avstand(q);
            const utgave = d > FJERNT * q.stor ? 2 : !s.hoy || d > 105 * q.stor ? 1 : 0;
            if (d > (s.hoy ? 620 : 380) || !q.tegn(this.lager, tid, utgave)) continue;
            if (q.k.slag === 'hjort') this.hjorteskjaer(q, t, natt);
            else if (q.k.slag === 'rise') this.lyskjegle(q, tid, natt);
            else if (q.k.slag === 'troll' && natt > 0.1) {
                // Lyset i hytta på ryggen.
                this.glo.legg(q.lys.x, q.lys.y, q.lys.z, 2.6, VARM, 0.4 * natt, { glo: 1 });
            }
        }
        for (const b of this.blomst) {
            const v = jevn(b.t, 0, 3) * jevn(26 - b.t, 0, 0.8),
                u = Math.sin(t * 2 + b.x) * 0.12;
            this.glo.legg(b.x, b.y + 0.42 + u, b.z, 0.9 * v, GRONN, 0.55 * v, { glo: 1 });
            this.glo.legg(b.x, b.y + 0.42 + u, b.z, 0.2 * v, TAAKE, v, { glo: 1 });
        }
        if (this.rop) {
            const { x, z, t: r } = this.rop,
                y = bakke(x, z),
                u = 1 - r / 1.25;
            // Gløden faller i en bue mot ringen.
            const q = this.liste.find((k) => k.k.slag === 'rise')!,
                h = Math.sin(u * Math.PI) * 5;
            this.glo.legg(
                bland(q.lys.x, x, u),
                bland(q.lys.y, y + 0.5, u) + h,
                bland(q.lys.z, z, u),
                1.3,
                SINT,
                1,
                { glo: 1 }
            );
            this.glo.legg(x, y + 0.3, z, 4.4 * (0.5 + u * 0.5), SINT, 0.25 + 0.3 * u, { glo: 1 });
        }
        this.taake.ferdig();
        this.glo.ferdig();
    }
    private hjorteskjaer(q: Kjempekropp, t: number, natt: number) {
        const { x, y, z, r } = q.sted,
            v = q.vis * (0.35 + 0.65 * natt);
        for (let i = 0; i < 14; i++) {
            const u = (t * 0.07 + i * 0.0714) % 1,
                a = i * 2.4;
            this.taake.legg(
                x + Math.sin(a) * 4 - Math.sin(r) * (u * 11 - 4),
                y + 0.8 + (i % 4) * 0.7 + u * 1.2,
                z + Math.cos(a) * 3 - Math.cos(r) * (u * 11 - 4),
                2.4 + u * 3,
                TAAKE,
                0.15 * v * Math.sin(u * Math.PI),
                { glo: 0.6, r: a + t * 0.05 }
            );
        }
        this.glo.legg(q.lys.x, q.lys.y, q.lys.z, 10, TAAKE, 0.13 * v, { glo: 1 });
    }
    private lyskjegle(q: Kjempekropp, tid: number, natt: number) {
        const { n, m } = this.lys,
            c = V.copy(VARM_).lerp(SINT_, Math.max(this.sett, q.sint)),
            { x, y, z } = this.straale(q, tid),
            v = natt * q.vis;
        n.visible = v > 0.02;
        n.position.copy(q.lys);
        n.lookAt(x, y, z);
        const l = Math.hypot(x - q.lys.x, y - q.lys.y, z - q.lys.z) * 1.12;
        n.scale.set(l * LYSBREDDE, l * LYSBREDDE, l);
        m.uniforms.farge.value.setRGB(c.x, c.y, c.z);
        m.uniforms.styrke.value = 0.6 * v;
        const f = new T.Color(c.x, c.y, c.z);
        this.glo.legg(q.lys.x, q.lys.y, q.lys.z, 5.5, f, 0.5 * v, { glo: 1 });
        this.glo.legg(q.lys.x, q.lys.y, q.lys.z, 1.6, f, 0.9 * v, { glo: 1 });
        this.flekk.legg(x, z, l * LYSBREDDE * 1.15, f, 0.5 * v);
    }
    dispose() {
        for (const q of this.liste) q.dispose();
        this.lager.dispose();
        this.taake.dispose();
        this.glo.dispose();
        this.flekk.dispose();
        this.lys.m.dispose();
        this.lys.n.geometry.dispose();
    }
}
const VARM_ = new T.Vector3(1, 0.76, 0.4),
    SINT_ = new T.Vector3(1, 0.3, 0.18);
