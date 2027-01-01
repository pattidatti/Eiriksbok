// Byggesettet: modeller av enkle former, og materialet som alt i verden deler.

import { delteHjorner } from './hjorner';
import * as T from 'three';
import { bland, klem, lagTilfeldig } from '../regler/tall';
import { kobleBaklys, kobleKroker, kobleRikt, rikereBiter } from './grafikkbiter';
import { lettereBiter, solskygge } from './lettelys';
import type { Finvalg } from '../bildevalg';
import { Sil, syn, synes, type Gruppe } from './syn';
import { bladark, stoyark } from './tegninger';
import { EMNE, eier, emneT } from './emner';
import { GRAD, STIL, stilfarge, tall, v3 } from './stil';

export type Farge = string | ((x: number, y: number, z: number) => string);
type Skala = number | [number, number, number];

const F = new T.Color(),
    M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    P = new T.Vector3(),
    S = new T.Vector3();

/** En boks med skrå kanter som fanger lyset. */
const rundboks = (w: number, h: number, d: number, k: number) => {
    const g = new T.BoxGeometry(w, h, d, 3, 3, 3),
        p = g.attributes.position,
        n = g.attributes.normal;
    const v = (a: number, l: number) => {
        // Tre ruter per side: de to midterste linjene flyttes ut til kanten.
        const u = a / l;
        return Math.abs(u) > 0.4 ? Math.sign(u) * l * 0.5 : Math.sign(u) * (l * 0.5 - k);
    };
    for (let i = 0; i < p.count; i++) {
        const x = v(p.getX(i), w),
            y = v(p.getY(i), h),
            z = v(p.getZ(i), d),
            ix = Math.sign(x) * (w / 2 - k),
            iy = Math.sign(y) * (h / 2 - k),
            iz = Math.sign(z) * (d / 2 - k),
            ux = Math.abs(x) > w / 2 - k * 0.5 ? Math.sign(x) : 0,
            uy = Math.abs(y) > h / 2 - k * 0.5 ? Math.sign(y) : 0,
            uz = Math.abs(z) > d / 2 - k * 0.5 ? Math.sign(z) : 0,
            l = Math.hypot(ux, uy, uz) || 1;
        p.setXYZ(
            i,
            ux ? ix + (ux / l) * k : x,
            uy ? iy + (uy / l) * k : y,
            uz ? iz + (uz / l) * k : z
        );
        n.setXYZ(i, ux / l, uy / l, uz / l);
    }
    return g;
};

/* ---------- hva hver del er laget av ---------- */
/** Settes av den som bygger noe som ikke kan gjettes av fargen, for eksempel klær. Svarer den -1, gjettes det. */
export const stoffhint: { v: ((hex: string) => number) | null } = { v: null };
/** Gjetter stoffet av fargen: brunt er tre, grått er stein, lyst er puss, og sterke farger er tak eller tøy. */
export const emneAv = (h: string, form: string) => {
    const flat = form === 'BoxGeometry' || form === 'BufferGeometry';
    const hint = stoffhint.v?.(h) ?? -1;
    if (hint >= 0) return hint;
    F.set(h);
    const { h: tone, s, l } = F.getHSL(HSL, T.SRGBColorSpace);
    if (l > 0.8 && s < 0.75) return EMNE.puss;
    if (form === 'BufferGeometry' && l > 0.36 && s > 0.17) return EMNE.spon;
    if (s < 0.17) return l < 0.32 ? EMNE.slitt : EMNE.stein;
    if (tone > 0.03 && tone < 0.125 && l < 0.62) return EMNE.tre;
    if (tone > 0.62 && tone < 0.8 && s < 0.24) return EMNE.stein;
    if (tone > 0.2 && tone < 0.45) return flat ? EMNE.spon : EMNE.slitt;
    return flat ? EMNE.spon : EMNE.toy;
};
/**
 * Alt som ligger under tak og vender opp, holder seg tørt: der gror det ikke mose. Merket er et lite tillegg til
 * nummeret på det tingen er laget av, og skyggeleggeren runder det bort når den slår opp i teksturen.
 */
export const undertak = (g: T.BufferGeometry, topp: number) => {
    const { position: p, normal: n, emne: e } = g.attributes;
    for (let i = 0; i < p.count; i += 3)
        if (n.getY(i) > 0.4 && Math.max(p.getY(i), p.getY(i + 1), p.getY(i + 2)) < topp)
            for (let k = 0; k < 3; k++) e.setZ(i + k, e.getZ(i + k) + 0.25);
    return g;
};
const HSL = { h: 0, s: 0, l: 0 };
/** Hvor teksturen ligger på hver trekant, i meter langs og på tvers av årene. */
const leggEmne = (
    q: T.BufferGeometry,
    slag: string,
    sk: T.Vector3,
    forskyv: number,
    ut: number[]
) => {
    const p = q.attributes.position,
        n = q.attributes.normal,
        kvad = slag === 'BufferGeometry',
        rund = /Cylinder|Cone|Lathe|Capsule/.test(slag);
    q.computeBoundingBox();
    const b = q.boundingBox!,
        l = [(b.max.x - b.min.x) * sk.x, (b.max.y - b.min.y) * sk.y, (b.max.z - b.min.z) * sk.z],
        lengst = l.indexOf(Math.max(...l)),
        radius = Math.max(l[0], l[2]) / 2,
        v = [0, 0, 0];
    for (let i = 0; i < p.count; i += 3) {
        // Den aksen trekanten vender mot, tas bort.
        const nx = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2)) / sk.x,
            ny_ = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / sk.y,
            nz = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2)) / sk.z,
            bort = nx > ny_ && nx > nz ? 0 : ny_ > nz ? 1 : 2,
            a = kvad && bort !== 0 ? 0 : bort === lengst ? (bort + 1) % 3 : lengst,
            c = 3 - bort - a;
        let a0 = 0;
        for (let k = 0; k < 3; k++) {
            v[0] = p.getX(i + k) * sk.x;
            v[1] = p.getY(i + k) * sk.y;
            v[2] = p.getZ(i + k) * sk.z;
            if (rund && bort !== 1) {
                let w = Math.atan2(v[0], v[2]);
                if (!k) a0 = w;
                else if (w - a0 > Math.PI) w -= Math.PI * 2;
                else if (a0 - w > Math.PI) w += Math.PI * 2;
                ut.push(v[1] + forskyv, w * radius + forskyv * 0.61, 0);
            } else ut.push(v[a] + forskyv, v[c] + (l[c] < 0.24 ? 0 : forskyv * 0.61), 0);
        }
    }
};

let rnd = lagTilfeldig(11);
/** Samme modell hver gang, uansett hvor mange som er bygd før. */
export const fro = (n: number) => (rnd = lagTilfeldig(n));
export const tilf = () => rnd();

/** Setter sammen former til én modell. En farge som begynner med «!», kan farges om per ting. Med «*» lyser den om natta. */
export class Bygg {
    private p: number[] = [];
    private n: number[] = [];
    private c: number[] = [];
    private t: number[] = [];
    /** Hvilket malt lag hver farge hører til, i stilene som har malte detaljer. */
    lagFor: ((farge: string) => number) | null = null;
    /** Laget til hvert hjørne, i samme rekkefølge som hjørnene. */
    readonly lag: number[] = [];
    /** Langs årene, på tvers av dem, og hva delen er laget av. */
    private e: number[] = [];

    legg(
        geo: T.BufferGeometry,
        farge: Farge,
        x = 0,
        y = 0,
        z = 0,
        rx = 0,
        ry = 0,
        rz = 0,
        s: Skala = 1
    ) {
        const q = geo.index ? geo.toNonIndexed() : geo.clone();
        if (Array.isArray(s)) S.set(...s);
        else S.set(s, s, s);
        const e0 = this.e.length;
        leggEmne(q, geo.type, S, (((e0 / 9) * 0.377) % 7) + 0.03, this.e);
        // Runde former beholder normalene sine, så de blir myke. Bokser og kantete stein får harde flater.
        q.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S));
        const a = q.attributes.position,
            n = q.attributes.normal,
            // Én liten fargeforskjell per del, ikke per trekant. Da ser flatene malte ut.
            ulik = 0.95 + rnd() * 0.1;
        let tint = 0,
            lag = 0;
        for (let i = 0; i < a.count; i++) {
            this.p.push(a.getX(i), a.getY(i), a.getZ(i));
            this.n.push(n.getX(i), n.getY(i), n.getZ(i));
            if (i % 3 === 0) {
                let f =
                    typeof farge === 'function'
                        ? // Midt i trekanten, så striper og kanter blir rette.
                          farge(
                              (a.getX(i) + a.getX(i + 1) + a.getX(i + 2)) / 3,
                              (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3,
                              (a.getZ(i) + a.getZ(i + 1) + a.getZ(i + 2)) / 3
                          )
                        : farge;
                if (this.lagFor) lag = this.lagFor(f);
                const merke = MERKE[f[0]] ?? 0;
                tint = f === GLO ? -1 : merke;
                if (merke) f = f.slice(1);
                const slag = tint < 0 ? 0 : emneAv(f, geo.type);
                for (let k = 0; k < 3; k++) this.e[e0 + (i + k) * 3 + 2] = slag;
                // Metallet beholder fargen sin. Kobber, jern, glo og stjerne skal kjennes på avstand.
                if (tint >= 0 && tint !== BLANK && tint !== STJERNE) f = stilfarge(f, tint > 0);
                F.set(f);
                if (tint >= 0) F.multiplyScalar(ulik);
            }
            this.c.push(F.r, F.g, F.b);
            this.t.push(tint);
            if (this.lagFor) this.lag.push(lag);
        }
        geo.dispose();
        return this;
    }
    /** Legger inn en ferdig del med vilkårlig plassering. Fargene og lyset i den følger med. */
    ferdig(b: Bygg, m: T.Matrix4) {
        const v = new T.Vector3(),
            n = new T.Matrix3().getNormalMatrix(m);
        for (let i = 0; i < b.p.length; i += 3) {
            v.fromArray(b.p, i).applyMatrix4(m);
            this.p.push(v.x, v.y, v.z);
            v.fromArray(b.n, i).applyMatrix3(n).normalize();
            this.n.push(v.x, v.y, v.z);
        }
        for (const c of b.c) this.c.push(c);
        for (const t of b.t) this.t.push(t);
        for (const e of b.e) this.e.push(e);
        return this;
    }
    /** Avrundede kanter på boksene som kommer etter denne, i meter. 0 gir skarpe kanter. */
    fas(n: number) {
        this.kant = n;
        return this;
    }
    private kant = 0;
    boks(w: number, h: number, d: number, f: Farge, ...r: Plass) {
        const k = Math.min(this.kant, Math.min(w, h, d) * 0.45);
        return this.legg(k > 0.004 ? rundboks(w, h, d, k) : new T.BoxGeometry(w, h, d), f, ...r);
    }
    ror(a: number, b: number, h: number, n: number, f: Farge, ...r: Plass) {
        return this.legg(new T.CylinderGeometry(a, b, h, n > 5 ? n + 2 : n), f, ...r);
    }
    kjegle(r: number, h: number, n: number, f: Farge, ...q: Plass) {
        return this.legg(new T.ConeGeometry(r, h, n), f, ...q);
    }
    kule(r: number, f: Farge, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: Skala = 1, d = 1) {
        return this.legg(new T.IcosahedronGeometry(r, d), f, x, y, z, rx, ry, rz, s);
    }
    stein(r: number, f: Farge, ...q: Plass) {
        return this.legg(new T.DodecahedronGeometry(r), f, ...q);
    }
    /** Gavl: trekantet form med lengde l og bredde b. */
    gavl(l: number, b: number, h: number, f: Farge, x = 0, y = 0, z = 0, ry = 0) {
        const s = new T.Shape();
        s.moveTo(-b / 2, 0);
        s.lineTo(0, h);
        s.lineTo(b / 2, 0);
        const e = new T.ExtrudeGeometry(s, { depth: l, bevelEnabled: false });
        e.translate(0, 0, -l / 2);
        e.rotateY(Math.PI / 2);
        return this.legg(e, f, x, y, z, 0, ry);
    }
    /** Et tomt bygg til, for en del som skal flyttes inn etterpå. */
    lik() {
        return new Bygg();
    }
    /** Så mange punkter er lagt inn til nå. */
    get punkter() {
        return this.t.length;
    }
    /** Legger inn en ferdig modell, flyttet og dreid. */
    del(b: Bygg, x = 0, y = 0, z = 0, ry = 0, s = 1) {
        const co = Math.cos(ry) * s,
            si = Math.sin(ry) * s;
        for (let i = 0; i < b.p.length; i += 3) {
            const [a, h, d, u, v, w] = [
                b.p[i],
                b.p[i + 1],
                b.p[i + 2],
                b.n[i],
                b.n[i + 1],
                b.n[i + 2],
            ];
            this.p.push(x + a * co + d * si, y + h * s, z - a * si + d * co);
            this.n.push((u * co + w * si) / s, v, (w * co - u * si) / s);
        }
        for (const c of b.c) this.c.push(c);
        for (const t of b.t) this.t.push(t);
        for (const e of b.e) this.e.push(e);
        return this;
    }
    /** Ferdig modell. `skygge` er hvor mørkt det blir nederst og under kanter, som om lyset ikke når helt ned. */
    geo(skygge = 0.3) {
        const b = new T.BufferGeometry();
        let lav = 1e9,
            hoy = -1e9;
        for (let i = 1; i < this.p.length; i += 3) {
            lav = Math.min(lav, this.p[i]);
            hoy = Math.max(hoy, this.p[i]);
        }
        const opp = Math.min(2.2, (hoy - lav) * 0.7) || 1;
        for (let i = 0; i < this.t.length; i++) {
            if (this.t[i] < 0) continue;
            const k = klem((this.p[i * 3 + 1] - lav) / opp, 0, 1),
                m =
                    (1 - skygge * (1 - k) * (1 - k)) *
                    (1 - skygge * 0.55 * Math.max(0, -this.n[i * 3 + 1]));
            this.c[i * 3] *= m;
            this.c[i * 3 + 1] *= m * (0.985 + 0.015 * m);
            this.c[i * 3 + 2] *= bland(1, m, 0.88);
        }
        b.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
        b.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
        b.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
        b.setAttribute('tint', new T.Float32BufferAttribute(this.t, 1));
        b.setAttribute('emne', new T.Float32BufferAttribute(this.e, 3));
        return b;
    }
}
export type Plass = [
    x?: number,
    y?: number,
    z?: number,
    rx?: number,
    ry?: number,
    rz?: number,
    s?: Skala,
];
export const ny = () => new Bygg();

/** «~» foran fargen er tynt tøy som lyset slipper gjennom. Bare stoffet til samlingen bruker det. */
export const TYNT = 0.01;
/**
 * «%» er blankt metall, «$» er stjernemetall som glitrer, og «&» gløder hele døgnet. Bare stoffet til
 * samlingen og utstyret bruker dem.
 */
export const BLANK = 0.02,
    STJERNE = 0.03,
    GLOR = -3;
const MERKE: Record<string, number> = {
    '!': 1,
    '*': -2,
    '~': TYNT,
    '%': BLANK,
    $: STJERNE,
    '&': GLOR,
};
/** Vinduer og lykter med denne fargen lyser når det blir natt. */
export const GLO = '#ffd777';

/** Det alle materialer deler. Endres én gang per bilde, og hele verden følger med. */
export const felles = {
    tid: { value: 0 },
    natt: { value: 0 },
    /** Fra kameraet til eleven. Det som står imellom, viker eller får et hull i seg. */
    jegSyn: { value: new T.Vector3(0, -1, 0) },
    /** Der kameraet i spillet er. Små bilder av ting tegnes av et annet kamera, og der er det ingen hull. */
    kam: { value: new T.Vector3(0, -1e4, 0) },
    /** Hvor stort hullet i en vegg er når den står mellom deg og kameraet. Åpner seg når du går inn. */
    skjaer: { value: 1.2 },
    /** 1 når eleven er inne i et hus. Da skjules møblene i etasjen over. */
    inne: { value: 0 },
    /** Der eleven står. Gresset bøyer seg unna. */
    jeg: { value: new T.Vector3(0, -99, 0) },
    /** Retningen mot sola, og fargen på disen rundt den. */
    solRetning: { value: new T.Vector3(0, 1, 0) },
    disSol: { value: new T.Vector3(1, 0.9, 0.7) },
    vind: { value: 1 },
    stoy: { value: null as T.Texture | null },
    /** Skyggene fra skyene: hvor langt de har drevet (xy) og hvor mørke de er (z). */
    skyer: { value: new T.Vector3() },
    /** Himmellyset som legger seg langs kantene på alt. */
    kantlys: { value: new T.Color('#8fb4ff') },
    /** Hvor våt bakken er etter regn, 0-1. */
    vaat: { value: 0 },
    /** Tåke som ligger lavt: tetthet, høyden den er tettest i, og hvor fort den blir tynn oppover. */
    /** Den lave tåka: tetthet, høyde, hvor fort den blir tynn. Den siste er disen som gir dybde. */
    lavtaake: { value: new T.Vector4(0, 0, 0.05, 0) },
    lavfarge: { value: new T.Vector3(0.9, 0.9, 1) },
    /** Himmelen rett opp og ved horisonten, slik den vises. Vannet speiler dem. */
    himmelTopp: { value: new T.Vector3(0.3, 0.5, 0.9) },
    himmelDis: { value: new T.Vector3(0.8, 0.9, 1) },
    /** Så stort bildet er, i piksler. */
    flate: { value: new T.Vector2(1, 1) },
    /** Hvor gyllent lyset er (x), og hvor mye uvær det er (y). */
    grad: { value: new T.Vector2() },
};

/** På lav kvalitet regnes dis og skyskygger ut per hjørne, ikke per piksel. Må settes før noe tegnes. */
export const kvalitet = {
    hoy: true,
    /** 0 enkel, 1 vanlig, 2 høy, 3 ultra. Ultra+ er 3 her, og 4 i de tre under. */
    niva: 1,
    /** Hvor langt unna skogen er fin, hvor skarpe skyggene er, og hvor tett lyset i lufta regnes ut. */
    natur: 1,
    skygge: 1,
    luft: 1,
};
// Disen: blir tettere med avstand, og varmere mot sola. Lav tåke legger seg i dalene.
// Erstatter tåka som følger med three. Skyskyggene ligger her fordi alle materialer har denne biten.
const DIS = `uniform float fogDensity; uniform vec3 solRetning; uniform sampler2D stoyT; uniform vec3 skyerU; uniform vec4 lavtaakeU;
 float skyen(vec3 syn) {
  return 1. - skyerU.z * smoothstep(.5, .66, texture2D(stoyT, (syn.xz + cameraPosition.xz) * .00115 + skyerU.xy).a);
 }
 vec3 disen(vec3 syn) {
  float disL = length(syn); vec3 disR = syn / max(disL, .001);
  float lavK = disR.y * lavtaakeU.z; lavK = abs(lavK) < .00002 ? .00002 : lavK;
  float lavM = lavtaakeU.x * exp(clamp(-(cameraPosition.y - lavtaakeU.y) * lavtaakeU.z, -20., 2.)) * (1. - exp(clamp(-disL * lavK, -20., 6.))) / lavK;
  // Dybden: det langt borte får fargen til lufta. Nærme ting, fiender og veier holdes klare. Uten dis (ikoner og bilder) er den av.
  float dybde = lavtaakeU.w * smoothstep(28., 230., disL) * min(1., fogDensity * 1e5);
  return vec3(clamp((1. - exp(-lavM)) * smoothstep(4., 60., disL), 0., .92), 1. - exp(-pow(disL * fogDensity, 1.25)) * (1. - dybde), pow(max(dot(disR, solRetning), 0.), 5.));
 }`;
/** Rett til skjermen får bildet de siste fargene mens det tegnes. Ellers gjøres det til slutt, én gang per piksel. */
export const gradIStoff = () => kvalitet.niva < 1;
/** Bitene til three slik de var. De settes tilbake når spillet lukkes, ellers ødelegger vi andre 3D-sider. */
const FOER: Partial<typeof T.ShaderChunk> = {};
for (const k of [
    'fog_pars_vertex',
    'fog_vertex',
    'fog_pars_fragment',
    'fog_fragment',
    'lights_fragment_begin',
    'shadowmap_vertex',
    'shadowmap_pars_fragment',
    'tonemapping_pars_fragment',
    'tonemapping_fragment',
    'colorspace_fragment',
] as const)
    FOER[k] = T.ShaderChunk[k];
/** Setter tilbake bitene til three. */
export const slippKvalitet = () => void Object.assign(T.ShaderChunk, FOER);
/** `valg`: 0 enkel, 1 vanlig, 2 høy, 3 ultra, 4 ultra+. `kvalitet.hoy` er alt fra 1 og opp. */
export const settKvalitet = (valg: number, fint?: Pick<Finvalg, 'natur' | 'skygge' | 'luft'>) => {
    slippKvalitet();
    const niva = Math.min(valg, 3),
        eller = (v = -1, minst: number) => (v < 0 || valg < minst ? valg : v);
    kvalitet.niva = niva;
    kvalitet.hoy = niva > 0;
    kvalitet.natur = eller(fint?.natur, 1);
    kvalitet.skygge = eller(fint?.skygge, 2);
    kvalitet.luft = eller(fint?.luft, 2);
    const C = T.ShaderChunk;
    // Et blad er så lite at disen er lik over hele. Der regnes den ut i hjørnene, også på de fineste bildene.
    C.fog_pars_vertex = `#ifdef USE_FOG\n varying vec3 vSyn;\n #ifdef LETTDIS\n varying vec4 vDis;\n ${DIS}\n #endif\n#endif`;
    C.fog_vertex = `#ifdef USE_FOG\n vSyn = mvPosition.xyz * mat3(viewMatrix);\n #ifdef LETTDIS\n vDis = vec4(disen(vSyn), skyen(vSyn));\n #endif\n#endif`;
    C.fog_pars_fragment = `#ifdef USE_FOG
 ${gradIStoff() ? `uniform vec2 flateU; ${GRAD()}` : ''}
 uniform vec3 fogColor; varying vec3 vSyn; uniform vec3 disSol; uniform vec3 lavfargeU;
 #ifdef LETTDIS
 uniform vec3 solRetning; uniform sampler2D stoyT; varying vec4 vDis;
 float skyskygge() { return vDis.w; }
 #else
 ${DIS}
 float skyskygge() { return skyen(vSyn); }
 #endif
#endif`;
    C.fog_fragment = `#ifdef USE_FOG
 #ifdef LETTDIS
 vec3 disV = vDis.xyz;
 #else
 vec3 disV = disen(vSyn);
 #endif
 gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(lavfargeU, disSol, disV.z * .6), disV.x);
 gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, disSol, disV.z * .75), disV.y);
 ${gradIStoff() ? 'gl_FragColor.rgb = grad(gl_FragColor.rgb, gl_FragCoord.xy / flateU);' : ''}
#endif`;
    C.lights_fragment_begin = C.lights_fragment_begin.replace(
        'getDirectionalLightInfo( directionalLight, directLight );',
        `getDirectionalLightInfo( directionalLight, directLight );
 #ifdef USE_FOG
 directLight.color *= skyskygge();
 #endif`
    );
    lettereBiter(niva);
    if (niva > 1) rikereBiter(kvalitet.skygge);
};

type Skyggelegger = Parameters<T.Material['onBeforeCompile']>[0];
/** Støybildet alle materialer slår opp i. På svake maskiner leses det på den billigste måten. */
export const hentStoy = () => {
    if (felles.stoy.value) return;
    const t = stoyark();
    // Støyen er myke flekker. Opp til Høy ser den lik ut uten skråfiltrering, og hvert oppslag koster halvparten.
    t.anisotropy = kvalitet.niva > 2 ? 2 : 1;
    t.minFilter = kvalitet.hoy ? T.LinearMipmapLinearFilter : T.LinearMipmapNearestFilter;
    felles.stoy.value = t;
};
/** Disen regnes ut i hjørnene, og skyggen leses med færre oppslag. Til små ting, og til alt på svake maskiner. */
export const lettDis = (s: Skyggelegger) => {
    if (s.vertexShader.includes('LETTDIS')) return;
    s.vertexShader = '#define LETTDIS\n' + s.vertexShader;
    s.fragmentShader = '#define LETTDIS\n#define LETTSKYGGE\n' + s.fragmentShader;
};
export const kobleDis = (s: Skyggelegger) => {
    hentStoy();
    if (!kvalitet.hoy) lettDis(s);
    s.uniforms.solRetning = felles.solRetning;
    s.uniforms.disSol = felles.disSol;
    s.uniforms.stoyT = felles.stoy;
    s.uniforms.skyerU = felles.skyer;
    s.uniforms.lavtaakeU = felles.lavtaake;
    s.uniforms.lavfargeU = felles.lavfarge;
    s.uniforms.flateU = felles.flate;
    s.uniforms.gradU = felles.grad;
    if (kvalitet.niva > 1) kobleRikt(s);
    else s.uniforms.solskyggeT = solskygge;
};
/** Mykt himmellys langs kantene, mest på det som vender opp. Gjør at ting skiller seg fra bakgrunnen. */
export const kobleKant = (s: Skyggelegger, styrke = 1) => {
    s.uniforms.kantU = felles.kantlys;
    s.fragmentShader =
        'uniform vec3 kantU;\n' +
        s.fragmentShader.replace(
            '#include <envmap_fragment>',
            `float kantR = 1. - abs(dot(normal, normalize(vViewPosition)));
 kantR = kantR * kantR * kantR * (.55 + .45 * dot(normal, viewMatrix[1].xyz));
 outgoingLight += kantU * kantR * ${styrke.toFixed(2)} * (diffuseColor.rgb + .06);`
        );
};
/** Lyset går litt gjennom blader og gress, så skyggesiden aldri blir svart. */
const GJENNOM = T.ShaderChunk.lights_lambert_pars_fragment.replace(
    'saturate( dot( geometryNormal, directLight.direction ) )',
    'saturate( ( dot( geometryNormal, directLight.direction ) + .42 ) / 1.42 )'
);
export const kobleGjennomlys = (s: Skyggelegger) => {
    // Lyset når lenger rundt på et blad, så skyggen må også det.
    s.fragmentShader =
        '#define SOLKANT -.42\n' +
        s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', GJENNOM);
};

/** Høstfarger: noen lunder er gule og røde, og et og annet tre ellers. `p` er der treet står. */
export const HOST = `
vec4 host(vec2 p) {
 float a = fract(sin(dot(floor(p * 4.), vec2(12.9898, 78.233))) * 43758.5453), b = fract(a * 57.31);
 float lund = sin(p.x * .0061 + 1.3) * sin(p.y * .0073 + .4) + .35 * sin(p.x * .017 + p.y * .021);
 float m = step(1. - smoothstep(.62, .95, lund) * .85 - .035, b);
 vec3 f = a < .45 ? vec3(1.75, .98, .1) : a < .78 ? vec3(1.85, .62, .07) : vec3(1.6, .3, .1);
 return vec4(mix(vec3(1.15, .85, .45), f, .42) * .85, m);
}
`;
// Ting som kommer i veien for blikket, blir aldri prikkete. Bregner og småbusker synker ned i bakken,
// bladene krymper, og stammer og vegger får et rent snitt med mørk kant, som et dukkehus.
const SYNK = `
 float synk(vec3 rot) {
  vec3 fra = rot + vec3(0., .5, 0.) - cameraPosition; float langs = clamp(dot(fra, jegSyn) / dot(jegSyn, jegSyn), 0., .86);
  return smoothstep(1.2, 5.2, length(fra)) * smoothstep(.5, 1.5, length(fra - jegSyn * langs));
 }
`;
const VIK = `
 float viker(vec3 p) {
  vec3 fra = p - cameraPosition; float langs = clamp(dot(fra, jegSyn) / dot(jegSyn, jegSyn), 0., .92);
  return smoothstep(.6, mix(3.2, 2., langs), length(fra - jegSyn * langs));
 }
`;
/** Hullet er stort nær linsa og smalt nær deg. Ellers åpnet også det du sto ved siden av, seg. */
const SMALNER = 'mix(1., .32, smoothstep(.45, .96, langs))';
/** Et rent snitt der `avst` er mindre enn `r`. Kanten bukter seg litt, så den ser skåret ut for hånd. */
const snitt = (avst: string, r: string, bukt: number) => `
 float snittD = ${avst} - ${r};
 if (snittD < 1.4) {
  vec3 snittP = vSyn + cameraPosition;
  snittD += (texture2D(stoyT, vec2(snittP.x + snittP.y * .6, snittP.z - snittP.y * .8) * .11).r - .5) * ${bukt.toFixed(2)};
  if (snittD < 0.) discard;
 }`;
const SNITTKANT =
    '#include <color_fragment>\n diffuseColor.rgb *= mix(vec3(.4, .33, .4), vec3(1.), smoothstep(.02, .13, snittD));';

/** Fargene som settes per ting, gjort om på samme måte som `stilfarge`. */
const STILFARGE = () => {
    const f = STIL.farge,
        L = (h: string) => v3(F.set(h).toArray() as [number, number, number]);
    return `vec3 stilI(vec3 c) {
 if (c.r > 1.5) return c;
 vec3 q = sqrt(c); float l = dot(q, vec3(.3, .59, .11)), d = max(q.r, max(q.g, q.b)) - min(q.r, min(q.g, q.b));
 float li = clamp((min(q.r, q.b) - q.g) * 5., 0., .75);
 q = l + (q - l) * (1. - li) * min(${tall(f.mett)}, ${tall(f.tak)} / max(d, .01));
 q = pow(max(q, 0.), vec3(${tall(f.gamma)})) * ${tall(f.styrke)};
 return mix(q * q, mix(${L(f.mork)}, ${L(f.lys)}, l * l), ${tall(f.mye)});
}
`;
};
/**
 * Slitasje: årer i treet, sprekker i steinen, skitt som har rent nedover og mose på det som vender opp.
 * Gode maskiner får også ujevnheter som lyset legger seg i, og et glimt av sola der det er vått eller blankt.
 */
const kobleSlitt = (s: Skyggelegger, slag: Slag, mye: number, egen: boolean) => {
    const o = STIL.slitt,
        hoy = kvalitet.hoy,
        // Ultra og Ultra+: dypere knudrer og mer glans.
        ultra = kvalitet.niva > 2,
        plante = slag === 'plante' || slag === 'lov' || slag === 'smaa';
    if (!emneT.value) return;
    s.uniforms.emneT = emneT;
    s.uniforms.vaatU = felles.vaat;
    s.uniforms.nattF = felles.natt;
    // 1 på det som går omkring, og 2 på kjempene.
    s.uniforms.lokalU = { value: egen ? 2 : mye < 1 ? 1 : 0 };
    s.vertexShader =
        `${plante ? '' : 'attribute vec3 emne; varying vec2 vEm; flat varying float vEmN; varying vec3 vLok, vLokN;'} varying float vStilT;\n` +
        s.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
 vStilT = tint; ${
     plante
         ? ''
         : `vEm = emne.xy; vEmN = emne.z; vLok = position; vLokN = normal;
 #ifdef USE_INSTANCING
 vLok *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
 #endif`
 }`
        );
    s.fragmentShader =
        `precision highp sampler2DArray; uniform sampler2DArray emneT; uniform float vaatU;${ultra ? ' uniform float nattF;' : ''} varying float vStilT;
 ${plante ? '' : 'varying vec2 vEm; flat varying float vEmN; varying vec3 vLok, vLokN; uniform float lokalU, folkU, renU;'} vec4 emS = vec4(.6, .5, .5, .5); float emGl = 0., isM = 0.;\n` +
        s.fragmentShader.replace(
            '#include <color_fragment>',
            plante
                ? `#include <color_fragment>
 { vec3 vv = vSyn + cameraPosition; diffuseColor.rgb *= .8 + .4 * texture2D(stoyT, vec2(vv.x + vv.z, vv.y) * .13).r; }`
                : `#include <color_fragment>
 vec3 renF = diffuseColor.rgb;
 if (vStilT > -.5) {
  float emSk = vEmN < 1.5 ? .5 : vEmN < 2.5 ? .55 : vEmN < 3.5 ? .4 : vEmN < 4.5 ? 1.5 : vEmN < 5.5 ? 1.8 : .5;
  if (lokalU > 1.5) {
   // Kjempene er myke former uten egne teksturplasser. Der legges berget på fra den sida flata vender mot.
   vec3 ln = abs(vLokN); vec2 lu = ln.y > max(ln.x, ln.z) ? vLok.xz : ln.x > ln.z ? vLok.zy : vLok.xy;
   emS = mix(vec4(.6, .5, .5, .5), texture(emneT, vec3(lu * .16, 10.)), .8);
  } else emS = texture(emneT, vec3(vEm * emSk, vEmN));
  float langtE = smoothstep(90., 25., length(vSyn));
  // Det som rører på seg, har skitten med seg. Ellers ville den glidd over kroppen.
  vec3 vv = lokalU > .5 ? vLok : vSyn + cameraPosition;
  float opp = dot(normalize(vNormal), viewMatrix[1].xyz);
  vec4 fl = texture2D(stoyT, abs(opp) > .7 ? vv.xz * .11 : vec2((vv.x + vv.z) * .16, vv.y * (lokalU > 1.5 ? .12 : .034)));
  diffuseColor.rgb *= mix(1., .28 + emS.r * 1.32, ${tall(o.korn * (0.5 + 0.5 * mye))});
  // Skitt og vann som har rent.
  float skitt = smoothstep(.42, .85, fl.r * .75 + fl.g * .25 + (1. - emS.g) * .22) * ${tall(o.skitt)} * (1. - .6 * folkU);
  diffuseColor.rgb *= mix(vec3(1.), vec3(.5, .46, .4), skitt);
  if (vEmN < 3.5 || vEmN > 5.5) {
   float mo = smoothstep(.35, .95, opp) * .8 + smoothstep(.2, .7, -emS.g + .55) * .3;
   mo = step(fract(vEmN + .05), .2) * smoothstep(.5, .78, mo * .62 + (fl.a * .55 + fl.r * .45) * .62) * ${tall(o.mose)} * (1. - max(folkU, min(renU, 1.)));
   diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(o.mosefarge)} * (.45 + emS.r * 1.1), mo);
   emGl = (1. - mo) * (vEmN > 1.5 && vEmN < 2.5 ? 1. : vEmN < .5 ? .8 : .35);
  } else emGl = vEmN > 4.5 ? .7 : .08;
  if (renU > 1.5) {
   // Isen har ingen flekker: den er lagvis og klar, dypere blå nederst, med tynne hvite sprekker.
   float er = smoothstep(.06, .16, (renF.b - renF.r) / max(renF.b, .01));
   // Snøen er ren. Pusset ga den grå flekker.
   if (abs(vEmN - 3.) < .5) { diffuseColor.rgb = renF * mix(vec3(1.22, 1.3, 1.42), vec3(1.), er); emS = vec4(.6, .5, .5, .5); }
   vec4 i1 = texture2D(stoyT, vec2(vv.x + vv.z, vv.y * 2.6) * .021), i2 = texture2D(stoyT, vec2(vv.x - vv.z + vv.y, vv.y * .8 + vv.x * .4) * .045);
   float lag = smoothstep(.3, .7, i1.r * .7 + i2.g * .3), ripe = smoothstep(.022, .0, abs(i2.r - .5)) * langtE;
   vec3 isF = renF * mix(vec3(.6, .8, .98), vec3(1.22, 1.14, 1.06), lag) + vec3(.3, .36, .4) * ripe * .3;
   diffuseColor.rgb = mix(diffuseColor.rgb, isF, er); emGl = mix(emGl, 1.7, er); emS = mix(emS, vec4(.6, .6, .5, .5), er); isM = er;
  }
  emGl *= (.3 + emS.g) * (1. + vaatU * 1.5) * langtE; diffuseColor.rgb *= 1. - .22 * vaatU;
 }`
        );
    if (plante) return;
    // I festningene lyser glo og lykter av seg selv også om dagen, og litt av lyset går gjennom isen.
    s.fragmentShader = s.fragmentShader.replace(
        '#include <envmap_fragment>',
        `if (renU > .5) {
  if (vStilT < -.5) outgoingLight = max(outgoingLight, min(diffuseColor.rgb * ${kvalitet.niva > 1 ? '1.3' : '1.1'}, max(diffuseColor.rgb, vec3(1.6))));
  float kantI = 1. - abs(dot(normal, normalize(vViewPosition)));
  outgoingLight += isM * (diffuseColor.rgb * vec3(.1, .17, .24) + vec3(.16, .26, .32) * kantI * kantI * kantI);
 }
 #include <envmap_fragment>`
    );
    if (!hoy) return;
    s.fragmentShader = s.fragmentShader
        .replace(
            '#include <normal_fragment_begin>',
            `#include <normal_fragment_begin>
 if (vStilT > -.5) {
  vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vEm), s1 = dFdy(vEm);
  vec3 p1 = cross(q1, normal), p0 = cross(normal, q0), tT = p1 * s0.x + p0 * s1.x, bT = p1 * s0.y + p0 * s1.y;
  float dT = max(dot(tT, tT), dot(bT, bT)), kT = dT == 0. ? 0. : inversesqrt(dT); vec2 nT = (emS.ba * 2. - 1.) * smoothstep(60., 12., length(vSyn));
  normal = normalize(normal + (tT * nT.x + bT * nT.y) * kT * ${tall((ultra ? 1.75 : 1.05) * o.korn * (0.5 + 0.5 * mye))});
 }`
        )
        .replace(
            '#include <envmap_fragment>',
            `{
  vec3 hv = normalize(normalize((viewMatrix * vec4(solRetning, 0.)).xyz) + normalize(vViewPosition));
  float gl = pow(max(dot(normal, hv), 0.), 26.) * emGl * ${tall(o.glans)};
  outgoingLight += disSol * disSol * gl * min(1.4, reflectedLight.directDiffuse.g / max(diffuseColor.g, .02) * .55);
  ${
      ultra
          ? `float iSol = min(1., reflectedLight.directDiffuse.g / max(diffuseColor.g, .02) * .8);
  // Et lite, skarpt glimt på toppen av knudrene, og himmelen speilet i det som ses på skrå: stein, is og vått.
  float skarp = pow(max(dot(normal, hv), 0.), 90.) * emGl * (1. + isM * 2.) * 1.6;
  float skraa = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 4.);
  outgoingLight += disSol * disSol * skarp * iSol;
  outgoingLight += vec3(.5, .62, .8) * skraa * emGl * (.12 + .2 * vaatU + .25 * isM) * (.35 + .65 * iSol) * (1. - nattF * .75);`
          : ''
  }
 }
 #include <envmap_fragment>`
        );
};

/** Så nær linsa må noe være før det skjæres bort, i meter. */
const VANLIG_NAERT = { value: 1.1 },
    FOLK_NAERT = { value: 0.8 },
    /** Så langt foran deg begynner hullet, i meter. Folk har armer, skjold og sekk som ikke skal skjæres av. */
    VANLIG_VERN = { value: 0.5 },
    FOLK_VERN = { value: 1 },
    HELT = { value: 1e4 };
type Slag = 'fast' | 'plante' | 'smaa' | 'gress' | 'vegg' | 'mobel' | 'lov';
/**
 * Lambert der «!»-delene tar fargen til hver enkelt ting. Planter svaier og varierer i farge.
 * «lov» er bladklynger: små flater som alltid vender mot kameraet, med lys som om krona var en kule.
 * `struktur` er hvor mye av årene i tre og kornene i stein som skal med på Høy og Ultra.
 */
export function stoff(
    o: T.MeshLambertMaterialParameters = {},
    slag: Slag = 'fast',
    struktur = 1,
    /** Kjempene: store, myke former som får bergtekstur. */
    egen = false
) {
    const m = new T.MeshLambertMaterial({ vertexColors: true, ...o });
    m.onBeforeCompile = (s, tegner) => {
        const fremmed = !!eier.tegner && !!tegner && tegner !== eier.tegner;
        kobleDis(s);
        if (fremmed) s.uniforms.gradU = { value: new T.Vector2(-1, 0) };
        s.uniforms.nattU = felles.natt;
        s.uniforms.folkU = { value: m.userData.folk ? 1 : 0 };
        // Is, lava og silke gror det ingenting på: 1. Er det 2, er alt som er blått, blank is.
        s.uniforms.renU = { value: Number(m.userData.ren ?? 0) };
        s.uniforms.tidU = felles.tid;
        s.uniforms.vindU = felles.vind;
        s.uniforms.jegU = felles.jeg;
        if (slag === 'lov' || slag === 'smaa' || slag === 'gress') lettDis(s);
        const levende = slag === 'plante' || slag === 'lov' || slag === 'smaa',
            // Vinduer og lykter lyser sterkere enn hvitt på Høy og Ultra, så de gløder om natta.
            lyser = kvalitet.niva > 1;
        if (levende) s.uniforms.jegSyn = felles.jegSyn;
        s.vertexShader =
            (levende ? `uniform vec3 jegSyn;${SYNK}${VIK}` : '') +
            'attribute float tint; uniform float folkU; uniform float nattU; uniform float tidU; uniform float vindU; uniform vec3 jegU;\n' +
            (levende ? HOST : '') +
            STILFARGE() +
            s.vertexShader.replace(
                '#include <color_vertex>',
                `vColor = vec3(1.0); vColor *= color;
 if (tint < -1.5) vColor *= 1. + nattU * ${lyser ? '5.' : '2.6'};
 else if (tint < -.5) vColor *= vec3(1.) + nattU * vec3(${lyser ? '9.5, 6.6, 2.7' : '3.6, 2.7, 1.2'});
 #ifdef USE_INSTANCING_COLOR
 vColor.xyz *= mix(vec3(1.0), ${slag !== 'gress' ? `mix(stilI(instanceColor.xyz), instanceColor.xyz, .38 * folkU)` : 'instanceColor.xyz'}, clamp(tint, 0., 1.));
 ${levende ? '' : 'if (tint > 1.5) vColor.xyz *= 1. + nattU * ' + (lyser ? '6.' : '3.4') + ';'}
 #endif
 ${
     levende
         ? `vec2 staar = instanceMatrix[3].xz;
 float ulik = fract(sin(dot(staar, vec2(12.9898, 78.233))) * 43758.5453);
 if (tint > -.5) vColor.xyz *= mix(vec3(.84, .9, .88), vec3(1.12, 1.07, .95), ulik);
 if (tint > 1.5) { vec4 ho = host(staar); vColor.xyz = mix(vColor.xyz, dot(vColor.xyz, vec3(.3, .6, .1)) * ho.rgb * 1.55, ho.a); }`
         : ''
 }`
            );
        if (levende)
            s.vertexShader = s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 vec2 rot = instanceMatrix[3].xz;
 float svai = .35 * (1. - exp(-max(0., transformed.y - .8) * .05)) * vindU;${slag === 'lov' ? ' if (dot(kort, kort) < .000001) svai *= .35;' : ''}
 float kast = sin(tidU * 1.4 + rot.x * .11 + rot.y * .07) + .5 * sin(tidU * 3.1 + rot.x * .5 + rot.y * .37);
 transformed.x += svai * kast; transformed.z += svai * kast * .6;
 ${
     slag === 'lov'
         ? `#ifdef GRESSUT
 transformed *= smoothstep(GRESSUT, GRESSUT * .75, length(rot - cameraPosition.xz)) * synk(instanceMatrix[3].xyz);
 #else
 float vikF = viker((instanceMatrix * vec4(transformed, 1.)).xyz);
 #endif`
         : ''
 }
 ${
     slag === 'smaa'
         ? `transformed *= smoothstep(GRESSUT, GRESSUT * .7, length(rot - cameraPosition.xz)) * synk(instanceMatrix[3].xyz);
 transformed.xz += max(0., transformed.y) * .09 * vindU * vec2(kast, kast * .7);
 vec3 dytt = instanceMatrix[3].xyz - jegU; float vik = smoothstep(1.2, .2, length(dytt.xz)) * step(abs(dytt.y), 1.6);
 transformed.y *= 1. - vik * .6;`
         : ''
 }`
            );
        if (slag === 'gress')
            // Vindkast går som bølger over enga, og gresset viker for eleven.
            s.vertexShader = s.vertexShader
                .replace(
                    '#include <begin_vertex>',
                    `#include <begin_vertex>
 vec3 rot = instanceMatrix[3].xyz;
 float bolge = sin(rot.x * .085 + rot.z * .05 - tidU * 1.5) + .6 * sin(rot.x * .031 - rot.z * .06 - tidU * .9);
 float kast = .35 + .5 * smoothstep(-.2, 1.5, bolge) + .16 * sin(tidU * 5. + rot.x * 1.7 + rot.z * 2.3);
 float ut = length(rot.xz - cameraPosition.xz);
 transformed *= smoothstep(GRESSUT, GRESSUT * .62, ut);
 #ifdef GRESSINN
 transformed *= smoothstep(GRESSINN * .62, GRESSINN * 1.25, ut);
 #endif
 float hoyG = max(0., transformed.y);
 vec3 dytt = rot - jegU; float dd = length(dytt.xz);
 float vik = smoothstep(1.35, .25, dd) * step(abs(dytt.y), 1.6);
 vec3 vindR = vec3(.8, 0., .6) * kast * hoyG * .62 * vindU + vec3(dytt.x, 0., dytt.z) / max(dd, .05) * vik * hoyG * 1.5;`
                )
                .replace(
                    '#include <project_vertex>',
                    `vec4 iV = instanceMatrix * vec4(transformed, 1.);
 iV.xyz += vindR; iV.y -= (kast * .12 + vik * .75) * hoyG;
 vec4 mvPosition = viewMatrix * iV;
 gl_Position = projectionMatrix * mvPosition;
 vColor.rgb *= mix(vec3(.86, .9, .9), vec3(1.42, 1.34, 1.08), clamp(hoyG * 2.6, 0., 1.)) * (1. + hoyG * smoothstep(.55, 1.5, bolge) * .6);`
                );
        if (slag === 'lov') {
            s.vertexShader = s.vertexShader
                .replace('attribute float tint;', 'attribute float tint; attribute vec2 kort;')
                .replace(
                    '#include <defaultnormal_vertex>',
                    `#include <defaultnormal_vertex>
 transformedNormal = normalize(normalize(transformedNormal) + vec3(kort, 0.) * .55);`
                )
                .replace(
                    '#include <project_vertex>',
                    KORT.replace('kortS *= ', 'kortS *= synk(instanceMatrix[3].xyz) * ').replace(
                        ' #endif\n #endif',
                        ' #else\n kortS *= vikF;\n #endif\n #endif'
                    )
                );
        }
        if (levende || slag === 'gress') {
            kobleGjennomlys(s);
            s.fragmentShader = s.fragmentShader.replace(
                '#include <normal_fragment_begin>',
                'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'
            );
        }
        // Det som kommer mellom kameraet og eleven, får et hull i seg.
        if (slag === 'plante' || slag === 'lov')
            s.fragmentShader =
                'uniform vec3 jegSyn;\n' +
                s.fragmentShader
                    .replace(
                        '#include <clipping_planes_fragment>',
                        `#include <clipping_planes_fragment>
 float langs = dot(vSyn, jegSyn) / dot(jegSyn, jegSyn);
 float ved = length(vSyn - jegSyn * langs) + max(0., langs - .88) * 30.;
 ${snitt('ved', '.95', 0.5)}`
                    )
                    // Løv har ingen snittflate. Med mørk kant ble det en svart ring rundt deg i trekrona.
                    .replace(
                        '#include <color_fragment>',
                        slag === 'lov' ? '#include <color_fragment>' : SNITTKANT
                    );
        if (slag === 'vegg' || slag === 'mobel') {
            s.uniforms.jegSyn = felles.jegSyn;
            s.uniforms.inneU = felles.inne;
            s.uniforms.skjaerU = felles.skjaer;
            s.fragmentShader =
                'uniform vec3 jegSyn; uniform float inneU; uniform float skjaerU;\n' +
                s.fragmentShader
                    .replace(
                        '#include <clipping_planes_fragment>',
                        `#include <clipping_planes_fragment>
 float langs = dot(vSyn, jegSyn) / dot(jegSyn, jegSyn);
 float ved = length(vSyn - jegSyn * langs) + max(0., langs - .9) * 30.;
 // Golvet du står på, blir liggende.
 if (vSyn.y - jegSyn.y < -.85 && jegSyn.y < 1.) ved = 9.;
 ${slag === 'mobel' ? 'if (vSyn.y - jegSyn.y > 1.7 + (1. - inneU) * 40.) discard;' : ''}
 ${slag === 'mobel' ? snitt('min(ved - .7, length(vSyn) - 1.1)', '0.', 0.3) : snitt('ved', `skjaerU * ${SMALNER}`, 0.4)}`
                    )
                    .replace('#include <color_fragment>', SNITTKANT);
        }
        // Helt inntil linsa: et rent snitt der også, så du aldri ser verden gjennom et såld.
        if (slag === 'fast') {
            s.uniforms.naertU = m.userData.naert ?? VANLIG_NAERT;
            s.uniforms.vernU = m.userData.vern ?? VANLIG_VERN;
            s.uniforms.jegSyn = felles.jegSyn;
            s.uniforms.kamU = felles.kam;
            // Det samme gjelder tak, stolper, piper og folk som står mellom kameraet og deg: der blir det et rundt
            // vindu inn til deg. Golvet og alt som er lavere enn knærne dine, blir liggende.
            // Vinduet er like stort på skjermen uansett hvor nær linsa det er, så folk ikke blir delt i to.
            s.fragmentShader = (
                'uniform float naertU; uniform float vernU; uniform vec3 jegSyn; uniform vec3 kamU;\n' +
                s.fragmentShader
            )
                .replace(
                    '#include <clipping_planes_fragment>',
                    `#include <clipping_planes_fragment>
 float langt = length(jegSyn), langs = dot(vSyn, jegSyn) / (langt * langt);
 float ved = length(vSyn - jegSyn * langs) - (.08 + .8 * langs) + max(0., vernU - langt * (1. - langs)) * 5.;
 if (langs < 0. || vSyn.y - jegSyn.y < -.6 || distance(kamU, cameraPosition) > .6) ved = 9.;
 // Folk skjæres ikke i to. De blir prikkete og gjennomsiktige der de dekker deg.
 if (vernU > .8) {
  if (fract(52.9829 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584)))) < smoothstep(.4, -.15, ved) * .88) discard;
  ved = 9.;
 }
 ${snitt('min(length(vSyn) - naertU, ved)', '0.', 0.25)}`
                )
                .replace('#include <color_fragment>', SNITTKANT);
        }
        if (slag !== 'gress') {
            if (!fremmed) kobleSlitt(s, slag, struktur, egen);
            kobleKant(s, 0.45);
        }
        if (kvalitet.niva > 1) {
            if (levende || slag === 'gress') {
                kobleBaklys(s, slag === 'gress' ? 0.8 : 1);
                // Med glatte bladkanter styrer den fjerde kanalen kanten, så den må være i fred.
                if (!m.alphaToCoverage) kobleKroker(s, slag === 'gress' ? 0.3 : 0.55);
            }
        }
    };
    if (slag === 'gress' || slag === 'smaa') rekkevidde(m, 46);
    m.userData.lov = slag === 'lov';
    // Ujevnhetene finnes bare på gode maskiner. Ellers deler alle ett program, for hvert nytt
    // program er et hakk på en svak maskin.
    m.customProgramCacheKey = () => 'taake-' + slag + (kvalitet.hoy ? struktur : '');
    return m;
}
/** Til dem som står mellom deg og kameraet. Du ser tvers gjennom midten, men kanten står igjen som et omriss. */
export const klarstoff = () => {
    const m = helt(stoff({ transparent: true }, 'fast', 0.6)),
        vanlig = m.onBeforeCompile,
        nokkel = m.customProgramCacheKey;
    m.onBeforeCompile = (s, g) => {
        vanlig.call(m, s, g);
        s.vertexShader =
            'attribute float klar; varying float vKlar;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\n vKlar = klar;'
            );
        s.fragmentShader =
            'varying float vKlar;\n' +
            s.fragmentShader.replace(
                '#include <opaque_fragment>',
                `float kantK = 1. - abs(dot(normal, normalize(vViewPosition)));
 diffuseColor.a = mix(vKlar, 1., kantK * kantK * kantK * .5);
#include <opaque_fragment>`
            );
    };
    m.customProgramCacheKey = () => 'klar-' + nokkel.call(m);
    return m;
};
/** Et lyst omriss rundt en figur: den samme formen, litt tykkere, sett bakfra og litt lenger inn i bildet. */
/** Folk er myke: ryggen, anklene og håret bøyer seg inni delen, uten flere tegnekall. */
export const LEDDBIT = {
    hode: `attribute vec2 myk; attribute vec3 ledd;
mat3 bend(vec3 v) {
 vec3 s = sin(v), c = cos(v);
 return mat3(c.y, 0., -s.y, 0., 1., 0., s.y, 0., c.y) * mat3(1., 0., 0., 0., c.x, s.x, 0., -s.x, c.x) * mat3(c.z, s.z, 0., -s.z, c.z, 0., 0., 0., 1.);
}
`,
    normal: `#include <beginnormal_vertex>
 mat3 leddM = bend(ledd * myk.x);
 objectNormal = leddM * objectNormal;`,
    punkt: `#include <begin_vertex>
 transformed = leddM * (transformed - vec3(0., myk.y, 0.)) + vec3(0., myk.y, 0.);`,
};
export const omrisstoff = (tykk: { value: number }) => {
    const m = new T.MeshBasicMaterial({ color: '#ffe7ad', side: T.BackSide, fog: false });
    m.onBeforeCompile = (s) => {
        s.uniforms.tykkU = tykk;
        s.vertexShader =
            'uniform float tykkU;\n' +
            LEDDBIT.hode +
            s.vertexShader
                .replace(
                    '#include <begin_vertex>',
                    `${LEDDBIT.punkt.replace('leddM', 'bend(ledd * myk.x)')}\n transformed += normalize(normal) * tykkU;`
                )
                .replace(
                    '#include <project_vertex>',
                    `#include <project_vertex>
 vec4 innU = projectionMatrix * (mvPosition - vec4(0., 0., .45, 0.));
 gl_Position.z = innU.z / innU.w * gl_Position.w;`
                );
    };
    m.customProgramCacheKey = () => 'taake-omriss';
    return m;
};
/** Hvor langt unna gress og småvekster er krympet helt bort. Med `fra` vokser de først fram der. */
export const rekkevidde = (m: T.Material, meter: number, fra = 0) => {
    (m as unknown as { defines: Record<string, string> }).defines = {
        GRESSUT: `${meter}.`,
        ...(fra ? { GRESSINN: `${fra}.` } : {}),
    };
    return m;
};
/** Folk skjæres først bort helt inntil linsa. Ellers så du gjennom nakken og inn i ansiktet. */
export const folkestoff = (o: T.MeshLambertMaterialParameters = {}, struktur = 0.35) => {
    const m = stoff(o, 'fast', struktur);
    // Eleven skal kjenne igjen fargene sine, så folk er reinere enn resten av verden.
    m.userData.folk = true;
    m.userData.naert = FOLK_NAERT;
    m.userData.vern = FOLK_VERN;
    return m;
};
/** Dyr du rir på, båten du står i, og monstre du slåss mot, får aldri et vindu i seg. */
export const helt = <M extends T.Material>(m: M) => {
    m.userData.vern = HELT;
    return m;
};
/** Stoffet til alt med bladkort. Med `myk` får bladene glatte kanter der skjermen kan det. */
export const bladstoff = (myk = false) =>
    stoff(
        {
            map: bladark(),
            alphaTest: 0.42,
            alphaToCoverage: myk,
            side: T.DoubleSide,
        },
        'lov'
    );
/** Vender bladkortene mot kameraet, eller mot sola når skyggen tegnes. */
const KORT = `vec4 mvPosition = vec4(transformed, 1.);
 float kortS = 1.;
 #ifdef USE_INSTANCING
 mvPosition = instanceMatrix * mvPosition; kortS = length(instanceMatrix[1].xyz);
 #ifdef GRESSUT
 kortS *= smoothstep(GRESSUT, GRESSUT * .75, length(instanceMatrix[3].xz - cameraPosition.xz));
 #endif
 #endif
 mvPosition = modelViewMatrix * mvPosition;
 mvPosition.xy += kort * kortS * (1. + .045 * sin(tidU * 2.6 + position.x * 5. + position.y * 3. + position.z * 4.) * vindU);
 gl_Position = projectionMatrix * mvPosition;`;
/** Skyggen under bladkort trenger sin egen utgave, ellers blir den bare av midtpunktene. */
export const lovskygge = () => {
    const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    m.onBeforeCompile = (s) => {
        s.uniforms.tidU = felles.tid;
        s.uniforms.vindU = felles.vind;
        s.vertexShader =
            'attribute vec2 kort; uniform float tidU; uniform float vindU;\n' +
            s.vertexShader.replace('#include <project_vertex>', KORT);
    };
    m.customProgramCacheKey = () => 'taake-lovskygge';
    return m;
};
/** Selvlysende eller gjennomsiktig ting uten lys på seg, men med samme dis. */
export function rent(o: T.MeshBasicMaterialParameters = {}) {
    const m = new T.MeshBasicMaterial(o);
    // Flate ting ser like ut om de tegnes i én omgang eller to. Én omgang er ett program og ett kall.
    m.forceSinglePass = true;
    m.onBeforeCompile = kobleDis;
    m.customProgramCacheKey = () => 'taake-rent';
    return m;
}

/**
 * Hvit farge til ting som ikke har sin egen. Uten den trenger de et eget program, ett til i skyggen, og
 * hvert av dem er et hakk første gang det brukes.
 */
export const hvitfarge = (m: T.InstancedMesh) => {
    const hvit = new Uint8Array(m.instanceMatrix.count * 4).fill(255);
    m.instanceColor = new T.InstancedBufferAttribute(hvit, 4, true);
    return m;
};
/** Fargene til hver ting, klare til å skrives i. Er alt hvitt, får tingene hver sin farge nå. */
export const egneFarger = (m: T.InstancedMesh) => {
    if (m.instanceColor?.itemSize !== 3) {
        m.instanceColor = null;
        m.setColorAt(0, HVITT);
    }
    return m.instanceColor!.array as Float32Array;
};
const HVITT = new T.Color(1, 1, 1),
    /** Skyggene uten lag rekker 46 meter til hver side av deg. */
    SKYGGEVIDDE = 75;
/** Mange like ting i ett tegnekall. Plassene settes på nytt hver gang noe endrer seg. */
export class Mange {
    readonly m: T.InstancedMesh;
    readonly maks: number;
    private sil: Sil | null = null;
    /** Radien rundt tingen, når den legges ut på nytt i hvert bilde og bare skal med hvis den synes. */
    private radius = 0;
    private luft = 0;
    /** Skal den kaste skygge, og er noen av tingene så nær at skyggen kommer med i bildet? */
    private skygge: boolean;
    private naer = false;
    constructor(
        til: T.Object3D,
        geo: T.BufferGeometry,
        maks: number,
        mat: T.Material,
        skygge = true
    ) {
        this.maks = maks;
        this.skygge = skygge;
        this.m = hvitfarge(new T.InstancedMesh(delteHjorner(geo), mat, maks));
        this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        this.m.castShadow = skygge;
        if (skygge && mat.userData.lov) this.m.customDepthMaterial = lovskygge();
        this.m.receiveShadow = skygge;
        this.m.frustumCulled = false;
        this.m.count = 0;
        til.add(this.m);
    }
    /** Til ting som legges ut på nytt i hvert eneste bilde: de som ikke kan synes, hoppes over. */
    hvert() {
        const g = this.m.geometry;
        g.computeBoundingSphere();
        const { center, radius } = g.boundingSphere!;
        this.radius = center.length() + radius;
        this.luft = this.m.castShadow ? 4 : 0;
        return this;
    }
    /** Til ting som blir liggende der de er lagt: de som ikke kan synes, tas ut før bildet tegnes. */
    faste(langt?: number) {
        this.sil = new Sil(this.m, langt);
        return this;
    }
    /** Begynn et nytt bilde. */
    tom() {
        this.m.count = 0;
        this.naer = false;
    }
    /** Svarer med om tingen kom med. */
    legg(x: number, y: number, z: number, r = 0, s: Skala = 1, rx = 0, rz = 0, farge?: T.Color) {
        if (this.m.count >= this.maks) return false;
        if (Array.isArray(s)) S.set(...s);
        else S.setScalar(s);
        if (this.radius && !synes(x, y, z, this.radius * Math.max(S.x, S.y, S.z), this.luft))
            return false;
        this.naer ||= (x - syn.x) ** 2 + (z - syn.z) ** 2 < SKYGGEVIDDE ** 2;
        this.m.setMatrixAt(
            this.m.count,
            M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, r, rz, 'YXZ')), S)
        );
        if (farge) farge.toArray(egneFarger(this.m), this.m.count * 3);
        this.m.count++;
        return true;
    }
    /** Én ferdig utregnet plass fra ei liste: ting nummer `i`. `skift` er når den byttet modell (skift.ts). */
    en(a: Float32Array, i: number, skift = 0) {
        const ut = this.m.instanceMatrix.array as Float32Array,
            o = this.m.count * 16,
            f = i * 16;
        for (let k = 0; k < 16; k++) ut[o + k] = a[f + k];
        ut[o + 3] = skift;
        this.m.count++;
    }
    /** Tingen som ble lagt sist, byttet modell da (skift.ts). Over null er på vei inn, under null på vei ut. */
    skift(tid: number) {
        if (this.m.count)
            (this.m.instanceMatrix.array as Float32Array)[this.m.count * 16 - 13] = tid;
    }
    /** Ferdig utregnede plasser rett inn, 16 tall per ting. */
    leggMange(a: Float32Array) {
        const n = Math.min(a.length / 16, this.maks - this.m.count);
        if (n <= 0) return;
        (this.m.instanceMatrix.array as Float32Array).set(
            n * 16 === a.length ? a : a.subarray(0, n * 16),
            this.m.count * 16
        );
        this.m.count += n;
    }
    /** `grupper` er ting som ligger samlet, som et gressrute. Da velges hele gruppa på en gang. */
    ferdig(grupper?: Gruppe[]) {
        this.m.visible = this.m.count > 0;
        // Uten lagene fra Høy er det bare skygge nær deg. En ulv langt borte trenger ikke tegnes to ganger.
        if (this.radius) this.m.castShadow = this.skygge && (this.naer || kvalitet.niva > 1);
        if (!this.m.count) return this.sil?.husk(grupper);
        this.m.instanceMatrix.clearUpdateRanges();
        this.m.instanceMatrix.addUpdateRange(0, this.m.count * 16);
        this.m.instanceMatrix.needsUpdate = true;
        if (this.m.instanceColor!.itemSize === 3) this.m.instanceColor!.needsUpdate = true;
        this.sil?.husk(grupper);
    }
}
