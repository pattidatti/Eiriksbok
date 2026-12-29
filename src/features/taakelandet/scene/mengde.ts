// Mange kropper i ett tegnekall. Alle leddene til en figur ligger i samme form, og skjermkortet flytter hvert
// av dem med tallene i en tekstur. Slik koster hele torget like mange kall som én elev.

import * as T from 'three';
import { folkestoff } from './bygg';
import { formen } from './stashjelp';
import { ETTER_OYET } from './frisikt';

/** Leddene, i rekkefølgen de ligger i teksturen. De som finnes på begge sider, har to plasser. */
const LEDD = ['laar', 'legg', 'overarm', 'underarm', 'haand', 'kropp', 'hode', 'oyne'] as const;
type Ledd = (typeof LEDD)[number];
const TO: readonly string[] = ['laar', 'legg', 'overarm', 'underarm', 'haand'],
    PLASS = {} as Record<Ledd, number>;
let ANTALL = 0;
for (const k of LEDD) {
    PLASS[k] = ANTALL;
    ANTALL += TO.includes(k) ? 2 : 1;
}
/** Kroppen under en brynje synes ikke, men på Enkel er det den som kaster skyggen. */
const SKYGGEKROPP = ANTALL++,
    /** Fire punkter i teksturen for hvert ledd: tre rader av plassen, og fargen. */
    BREDDE = ANTALL * 4;
/** Hvor detaljert en kropp er: 1 er den grove, 2 er enkel, og 3 er den minste. */
export type Niva = 1 | 2 | 3;
/** Så mange er det plass til. Figur.ts passer på at bare de nærmeste får de to første. */
const MAKS: Record<Niva, number> = { 1: 12, 2: 32, 3: 96 };
/** Bare disse kaster skygge. Resten synes ikke i skyggen likevel. */
const SKYGGE: Ledd[] = ['laar', 'legg', 'overarm', 'underarm', 'kropp', 'hode'];
/** Alle leddene på ett nivå, eller null så lenge tråden ikke er ferdig med dem. */
const formene = (n: Niva, hvilke: readonly Ledd[] = LEDD) => {
    const l = hvilke.map((k) => [k, formen(`folk:${k}`, n)] as const);
    return l.every(([, g]) => g) ? (l as (readonly [Ledd, T.BufferGeometry])[]) : null;
};
/** Hele kroppen på ett nivå, og bak den det som kaster skyggen. */
const kroppen = (n: Niva) => {
    const alle = formene(n),
        skygger = formene(3, SKYGGE);
    if (!alle || !skygger) return null;
    const g = new T.InstancedBufferGeometry(),
        biter: [T.BufferGeometry, number][] = [],
        ta = (k: Ledd, form: T.BufferGeometry, plass = PLASS[k]) => {
            biter.push([form, plass]);
            if (TO.includes(k)) biter.push([form, plass + 1]);
        };
    for (const [k, form] of alle) ta(k, form);
    const hjorner = () => biter.reduce((a, [q]) => a + q.attributes.position.count, 0),
        synlig = hjorner();
    for (const [k, form] of skygger) ta(k, form, k === 'kropp' ? SKYGGEKROPP : PLASS[k]);
    const antall = hjorner(),
        bein = new Float32Array(antall);
    for (const [navn, w] of [
        ['position', 3],
        ['normal', 3],
        ['color', 3],
        ['tint', 1],
    ] as const) {
        const l = new Float32Array(antall * w);
        let i = 0;
        for (const [q] of biter) {
            l.set(q.attributes[navn].array, i);
            i += q.attributes[navn].array.length;
        }
        g.setAttribute(navn, new T.BufferAttribute(l, w));
    }
    let i = 0;
    for (const [q, plass] of biter) {
        bein.fill(plass, i, i + q.attributes.position.count);
        i += q.attributes.position.count;
    }
    g.setAttribute('bein', new T.BufferAttribute(bein, 1));
    g.setDrawRange(0, synlig);
    g.instanceCount = 0;
    return { g, synlig, skygge: antall - synlig };
};

const HODE = `attribute float bein; uniform highp sampler2D beinT;
vec4 beinet(int k) { return texelFetch(beinT, ivec2(int(bein + .5) * 4 + k, gl_InstanceID), 0); }
`,
    FLYTT = `#include <begin_vertex>
 vec4 iKroppen = vec4(transformed, 1.);
 transformed = vec3(dot(beinet(0), iKroppen), dot(beinet(1), iKroppen), dot(beinet(2), iKroppen));`;
const stoffet = (t: { value: T.Texture }) => {
    const m = folkestoff({}, 0),
        vanlig = m.onBeforeCompile,
        nokkel = m.customProgramCacheKey;
    m.onBeforeCompile = (s, r) => {
        vanlig.call(m, s, r);
        s.uniforms.beinT = t;
        s.vertexShader =
            HODE +
            s.vertexShader
                .replace(
                    'vColor *= color;',
                    'vColor *= color; vColor.xyz *= mix(vec3(1.), beinet(3).rgb, clamp(tint, 0., 1.));'
                )
                .replace(
                    '#include <beginnormal_vertex>',
                    `#include <beginnormal_vertex>
 objectNormal = vec3(dot(beinet(0).xyz, objectNormal), dot(beinet(1).xyz, objectNormal), dot(beinet(2).xyz, objectNormal));`
                )
                .replace('#include <begin_vertex>', FLYTT);
    };
    m.customProgramCacheKey = () => 'mengde-' + nokkel.call(m);
    return m;
};
const skyggestoffet = (t: { value: T.Texture }) => {
    const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    m.onBeforeCompile = (s) => {
        s.uniforms.beinT = t;
        s.vertexShader = HODE + s.vertexShader.replace('#include <begin_vertex>', FLYTT);
    };
    m.customProgramCacheKey = () => 'taake-mengdeskygge';
    return m;
};

/** Alle kroppene på ett nivå. */
class Flokk {
    readonly m: T.Mesh<T.InstancedBufferGeometry, T.MeshLambertMaterial>;
    private maks: number;
    private l: Float32Array<ArrayBuffer>;
    private t: T.DataTexture;
    private n = 0;
    /** Hvilke ledd som er lagt på figuren som tegnes nå, så det andre låret havner på den andre siden. */
    private lagt = 0;
    constructor(
        til: T.Object3D,
        niva: Niva,
        { g, synlig, skygge: antall }: NonNullable<ReturnType<typeof kroppen>>,
        skygge: boolean
    ) {
        this.maks = MAKS[niva];
        this.l = new Float32Array(BREDDE * this.maks * 4);
        this.t = new T.DataTexture(this.l, BREDDE, this.maks, T.RGBAFormat, T.FloatType);
        const u = { value: this.t as T.Texture };
        this.m = new T.Mesh(g, stoffet(u));
        this.m.frustumCulled = false;
        this.m.renderOrder = ETTER_OYET;
        this.m.receiveShadow = true;
        this.m.castShadow = skygge;
        this.m.customDepthMaterial = skyggestoffet(u);
        this.m.onBeforeShadow = () => g.setDrawRange(synlig, antall);
        this.m.onAfterShadow = () => g.setDrawRange(0, synlig);
        til.add(this.m);
    }
    tom() {
        this.n = 0;
    }
    /** En ny figur. Ledd som ikke blir lagt, er så små at de ikke synes. */
    ny() {
        if (this.n >= this.maks) return false;
        this.l.fill(0, this.n * BREDDE * 4, (this.n + 1) * BREDDE * 4);
        this.n++;
        this.lagt = 0;
        return true;
    }
    legg(k: Ledd, m: T.Matrix4, c: T.Color) {
        let p = PLASS[k];
        if (this.lagt & (1 << p)) p++;
        this.lagt |= 1 << p;
        this.skriv(p, m, c);
    }
    skygge(m: T.Matrix4) {
        this.skriv(SKYGGEKROPP, m, HVIT);
    }
    private skriv(p: number, { elements: e }: T.Matrix4, c: T.Color) {
        const { l } = this;
        let i = ((this.n - 1) * BREDDE + p * 4) * 4;
        for (let r = 0; r < 3; r++) {
            l[i++] = e[r];
            l[i++] = e[r + 4];
            l[i++] = e[r + 8];
            l[i++] = e[r + 12];
        }
        l[i++] = c.r;
        l[i++] = c.g;
        l[i] = c.b;
    }
    ferdig() {
        this.m.geometry.instanceCount = this.n;
        this.m.visible = this.n > 0;
        if (this.n) this.t.needsUpdate = true;
    }
    dispose() {
        this.m.removeFromParent();
        this.m.geometry.dispose();
        this.m.material.dispose();
        this.m.customDepthMaterial!.dispose();
        this.t.dispose();
    }
}
const HVIT = new T.Color(1, 1, 1);

export class Mengde {
    private flokker = new Map<Niva, Flokk>();
    private naa: Flokk | null = null;
    private til: T.Object3D;
    private hoy: boolean;
    constructor(til: T.Object3D, hoy: boolean) {
        this.til = til;
        this.hoy = hoy;
    }
    /** Gjør klar en figur til på dette nivået. Er det fullt, eller er formen ikke bygd ennå, svarer den nei. */
    ny(niva: Niva) {
        let f = this.flokker.get(niva);
        if (!f) {
            const form = kroppen(niva);
            if (!form) return false;
            // Under 60 piksler er skyggen noen få prikker. På Enkel får bare de nærmeste en.
            f = new Flokk(this.til, niva, form, this.hoy || niva < 3);
            this.flokker.set(niva, f);
        }
        this.naa = f;
        return f.ny();
    }
    /** Er dette leddet en del av den ene formen? */
    har(k: string): k is Ledd {
        return k in PLASS;
    }
    legg(k: Ledd, m: T.Matrix4, c: T.Color) {
        this.naa!.legg(k, m, c);
        if (k === 'kropp') this.naa!.skygge(m);
    }
    /** Bare skyggen av kroppen, til dem som har brynje over. */
    skygge(m: T.Matrix4) {
        this.naa!.skygge(m);
    }
    tom() {
        for (const f of this.flokker.values()) f.tom();
    }
    ferdig() {
        for (const f of this.flokker.values()) f.ferdig();
    }
    dispose() {
        for (const f of this.flokker.values()) f.dispose();
    }
}
/** Ber tråden bygge alt, så det er klart før den første eleven kommer gående. */
export const bestillMengden = () => {
    for (const n of [1, 2, 3] as const) formene(n);
};
/** Stoffene, så skjermkortet kan lage programmene før de trengs. */
export const mengdestoffer = (): [T.Material, T.Material] => {
    const u = { value: new T.DataTexture(new Float32Array(4), 1, 1, T.RGBAFormat, T.FloatType) };
    return [stoffet(u), skyggestoffet(u)];
};
