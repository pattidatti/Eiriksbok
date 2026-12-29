// Byggesettet: modeller av enkle former, og materialet som alt i verden deler.

import * as T from 'three';
import { bland, klem, lagTilfeldig } from '../regler/tall';
import { bladark, stoyark } from './tegninger';
import { EMNE, emneT } from './emner';
import { barkark } from './stilark';
import { GRAD, S as STIL, stilfarge, tall, v3 } from './stil';

type Farge = string | ((x: number, y: number, z: number) => string);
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

/* ---------- hva hver del er laget av, i de røffe stilene ---------- */
/** Settes av den som bygger noe som ikke kan gjettes av fargen, for eksempel klær. */
export const stoffhint: { v: ((hex: string) => number) | null } = { v: null };
/** Gjetter stoffet av fargen: brunt er tre, grått er stein, lyst er puss, og sterke farger er tak eller tøy. */
export const emneAv = (h: string, form: string) => {
    const flat = form === 'BoxGeometry' || form === 'BufferGeometry';
    if (stoffhint.v) return stoffhint.v(h);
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
    /** Langs årene, på tvers av dem, og hva delen er laget av. Bare i de røffe stilene. */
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
        const stil = STIL.v,
            e0 = this.e.length;
        if (stil) leggEmne(q, geo.type, S, (((e0 / 9) * 0.377) % 7) + 0.03, this.e);
        // Runde former beholder normalene sine, så de blir myke. Bokser og kantete stein får harde flater.
        q.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S));
        const a = q.attributes.position,
            n = q.attributes.normal,
            // Én liten fargeforskjell per del, ikke per trekant. Da ser flatene malte ut.
            ulik = 0.95 + rnd() * 0.1;
        let tint = 0;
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
                tint = f[0] === '!' ? 1 : f === GLO ? -1 : f[0] === '*' ? -2 : 0;
                if (tint > 0 || tint === -2) f = f.slice(1);
                if (stil) {
                    const slag = tint < 0 ? 0 : emneAv(f, geo.type);
                    for (let k = 0; k < 3; k++) this.e[e0 + (i + k) * 3 + 2] = slag;
                    if (tint >= 0) f = stilfarge(f, tint > 0);
                }
                F.set(f);
                if (tint >= 0) F.multiplyScalar(ulik);
            }
            this.c.push(F.r, F.g, F.b);
            this.t.push(tint);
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
        if (STIL.v) b.setAttribute('emne', new T.Float32BufferAttribute(this.e, 3));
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

/** Vinduer og lykter med denne fargen lyser når det blir natt. */
export const GLO = '#ffd777';

/** Det alle materialer deler. Endres én gang per bilde, og hele verden følger med. */
export const felles = {
    tid: { value: 0 },
    natt: { value: 0 },
    /** Fra kameraet til eleven. Det som står imellom, løses opp. */
    jegSyn: { value: new T.Vector3(0, -1, 0) },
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
    lavtaake: { value: new T.Vector3(0, 0, 0.05) },
    lavfarge: { value: new T.Vector3(0.9, 0.9, 1) },
    /** Himmelen rett opp og ved horisonten, slik den vises. Vannet speiler dem. */
    himmelTopp: { value: new T.Vector3(0.3, 0.5, 0.9) },
    himmelDis: { value: new T.Vector3(0.8, 0.9, 1) },
    /** Så stort bildet er, i piksler. */
    flate: { value: new T.Vector2(1, 1) },
};

/** På lav kvalitet regnes dis og skyskygger ut per hjørne, ikke per piksel. Må settes før noe tegnes. */
export const kvalitet = { hoy: true };
// Disen: blir tettere med avstand, og varmere mot sola. Lav tåke legger seg i dalene.
// Erstatter tåka som følger med three. Skyskyggene ligger her fordi alle materialer har denne biten.
const DIS = `uniform float fogDensity; uniform vec3 solRetning; uniform sampler2D stoyT; uniform vec3 skyerU; uniform vec3 lavtaakeU;
 float skyen(vec3 syn) {
  return 1. - skyerU.z * smoothstep(.5, .66, texture2D(stoyT, (syn.xz + cameraPosition.xz) * .00115 + skyerU.xy).a);
 }
 vec3 disen(vec3 syn) {
  float disL = length(syn); vec3 disR = syn / max(disL, .001);
  float lavK = disR.y * lavtaakeU.z; lavK = abs(lavK) < .00002 ? .00002 : lavK;
  float lavM = lavtaakeU.x * exp(clamp(-(cameraPosition.y - lavtaakeU.y) * lavtaakeU.z, -20., 2.)) * (1. - exp(clamp(-disL * lavK, -20., 6.))) / lavK;
  return vec3(clamp((1. - exp(-lavM)) * smoothstep(4., 60., disL), 0., .92), 1. - exp(-pow(disL * fogDensity, 1.25)), pow(max(dot(disR, solRetning), 0.), 5.));
 }`;
/** På svake maskiner får bildet de siste fargene mens det tegnes. Ellers gjøres det til slutt (etter.ts). */
export const gradIStoff = () => !!STIL.v && !kvalitet.hoy && !STIL.v.etter.filter;
export const settKvalitet = (hoy: boolean) => {
    kvalitet.hoy = hoy;
    const C = T.ShaderChunk;
    C.fog_pars_vertex = `#ifdef USE_FOG\n varying vec3 vSyn;\n${hoy ? '' : ` varying vec4 vDis;\n ${DIS}`}\n#endif`;
    C.fog_vertex = `#ifdef USE_FOG\n vSyn = mvPosition.xyz * mat3(viewMatrix);\n${hoy ? '' : ' vDis = vec4(disen(vSyn), skyen(vSyn));'}\n#endif`;
    C.fog_pars_fragment = `#ifdef USE_FOG
 ${gradIStoff() ? `uniform vec2 flateU; ${GRAD()}` : ''}
 uniform vec3 fogColor; varying vec3 vSyn; uniform vec3 disSol; uniform vec3 lavfargeU;
 ${hoy ? `${DIS}\n float skyskygge() { return skyen(vSyn); }` : 'uniform vec3 solRetning; uniform sampler2D stoyT; varying vec4 vDis;\n float skyskygge() { return vDis.w; }'}
#endif`;
    C.fog_fragment = `#ifdef USE_FOG
 vec3 disV = ${hoy ? 'disen(vSyn)' : 'vDis.xyz'};
 gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(lavfargeU, disSol, disV.z * .6), disV.x);
 gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, disSol, disV.z * .75), disV.y);
 ${gradIStoff() ? 'gl_FragColor.rgb = grad(gl_FragColor.rgb, gl_FragCoord.xy / flateU);' : ''}
#endif`;
};
settKvalitet(true);
T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace(
    'getDirectionalLightInfo( directionalLight, directLight );',
    `getDirectionalLightInfo( directionalLight, directLight );
 #ifdef USE_FOG
 directLight.color *= skyskygge();
 #endif`
);

type Skyggelegger = Parameters<T.Material['onBeforeCompile']>[0];
/** Støybildet alle materialer slår opp i. På svake maskiner leses det på den billigste måten. */
export const hentStoy = () => {
    if (felles.stoy.value) return;
    const t = stoyark();
    t.anisotropy = kvalitet.hoy ? 2 : 1;
    t.minFilter = kvalitet.hoy ? T.LinearMipmapLinearFilter : T.LinearMipmapNearestFilter;
    felles.stoy.value = t;
};
export const kobleDis = (s: Skyggelegger) => {
    hentStoy();
    s.uniforms.solRetning = felles.solRetning;
    s.uniforms.disSol = felles.disSol;
    s.uniforms.stoyT = felles.stoy;
    s.uniforms.skyerU = felles.skyer;
    s.uniforms.lavtaakeU = felles.lavtaake;
    s.uniforms.lavfargeU = felles.lavfarge;
    s.uniforms.flateU = felles.flate;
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
    s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', GJENNOM);
};

const HOSTMYK: Record<string, string> = {
    nord: 'mix(vec3(1.15, .85, .45), f, .42) * .85',
    riker: 'mix(vec3(1.3, .95, .4), f, .5)',
    olje: 'mix(vec3(1.3, .8, .35), f, .75)',
    blekk: 'mix(vec3(1.05, .95, .8), f, .3)',
};
/** Høstfarger: noen lunder er gule og røde, og et og annet tre ellers. `p` er der treet står. */
export const HOST = `
vec4 host(vec2 p) {
 float a = fract(sin(dot(floor(p * 4.), vec2(12.9898, 78.233))) * 43758.5453), b = fract(a * 57.31);
 float lund = sin(p.x * .0061 + 1.3) * sin(p.y * .0073 + .4) + .35 * sin(p.x * .017 + p.y * .021) + ${tall(STIL.v?.host ?? 0)};
 float m = step(1. - smoothstep(.62, .95, lund) * .85 - .035, b);
 vec3 f = a < .45 ? vec3(1.75, .98, .1) : a < .78 ? vec3(1.85, .62, .07) : vec3(1.6, .3, .1);
 return vec4(${STIL.v ? (HOSTMYK[STIL.v.id.split('-')[0]] ?? 'f') : 'f'}, m);
}
`;
const PRIKK = 'fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))';

/** Fargene som settes per ting, gjort om på samme måte som `stilfarge`. */
const STILFARGE = () => {
    const f = STIL.v!.farge,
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
const kobleSlitt = (s: Skyggelegger, slag: Slag) => {
    const o = STIL.v!.slitt,
        hoy = kvalitet.hoy,
        plante = slag === 'plante' || slag === 'lov' || slag === 'smaa';
    if (!emneT.value) return;
    s.uniforms.emneT = emneT;
    s.uniforms.vaatU = felles.vaat;
    s.vertexShader =
        `${plante ? '' : 'attribute vec3 emne; varying vec2 vEm; flat varying float vEmN;'} varying float vStilT;\n` +
        s.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
 vStilT = tint; ${plante ? '' : 'vEm = emne.xy; vEmN = emne.z;'}`
        );
    s.fragmentShader =
        `precision highp sampler2DArray; uniform sampler2DArray emneT; uniform float vaatU; varying float vStilT;
 ${plante ? '' : 'varying vec2 vEm; flat varying float vEmN;'} vec4 emS = vec4(.6, .5, .5, .5); float emGl = 0.;\n` +
        s.fragmentShader.replace(
            '#include <color_fragment>',
            plante
                ? `#include <color_fragment>
 { vec3 vv = vSyn + cameraPosition; diffuseColor.rgb *= .8 + .4 * texture2D(stoyT, vec2(vv.x + vv.z, vv.y) * .13).r; }`
                : `#include <color_fragment>
 if (vStilT > -.5) {
  float emSk = vEmN < 1.5 ? .5 : vEmN < 2.5 ? .55 : vEmN < 3.5 ? .4 : vEmN < 4.5 ? 1.5 : vEmN < 5.5 ? 1.8 : .5;
  emS = texture(emneT, vec3(vEm * emSk, vEmN));
  float langtE = smoothstep(90., 25., length(vSyn));
  vec3 vv = vSyn + cameraPosition;
  float opp = dot(normalize(vNormal), viewMatrix[1].xyz);
  vec4 fl = texture2D(stoyT, abs(opp) > .7 ? vv.xz * .11 : vec2((vv.x + vv.z) * .16, vv.y * .034));
  diffuseColor.rgb *= mix(1., .28 + emS.r * 1.32, ${tall(o.korn)});
  // Skitt og vann som har rent.
  float skitt = smoothstep(.42, .85, fl.r * .75 + fl.g * .25 + (1. - emS.g) * .22) * ${tall(o.skitt)};
  diffuseColor.rgb *= mix(vec3(1.), vec3(.5, .46, .4), skitt);
  if (vEmN < 3.5 || vEmN > 5.5) {
   float mo = smoothstep(.35, .95, opp) * .8 + smoothstep(.2, .7, -emS.g + .55) * .3;
   mo = smoothstep(.5, .78, mo * .62 + (fl.a * .55 + fl.r * .45) * .62) * ${tall(o.mose)};
   diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(o.mosefarge)} * (.45 + emS.r * 1.1), mo);
   emGl = (1. - mo) * (vEmN > 1.5 && vEmN < 2.5 ? 1. : vEmN < .5 ? .8 : .35);
  } else emGl = vEmN > 4.5 ? .7 : .08;
  emGl *= (.3 + emS.g) * (1. + vaatU * 1.5) * langtE; diffuseColor.rgb *= 1. - .22 * vaatU;
 }`
        );
    if (plante || !hoy) return;
    s.fragmentShader = s.fragmentShader
        .replace(
            '#include <normal_fragment_begin>',
            `#include <normal_fragment_begin>
 if (vStilT > -.5) {
  vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vEm), s1 = dFdy(vEm);
  vec3 p1 = cross(q1, normal), p0 = cross(normal, q0), tT = p1 * s0.x + p0 * s1.x, bT = p1 * s0.y + p0 * s1.y;
  float dT = max(dot(tT, tT), dot(bT, bT)), kT = dT == 0. ? 0. : inversesqrt(dT); vec2 nT = (emS.ba * 2. - 1.) * smoothstep(60., 12., length(vSyn));
  normal = normalize(normal + (tT * nT.x + bT * nT.y) * kT * ${tall(1.05 * o.korn)});
 }`
        )
        .replace(
            '#include <envmap_fragment>',
            `{
  vec3 hv = normalize(normalize((viewMatrix * vec4(solRetning, 0.)).xyz) + normalize(vViewPosition));
  float gl = pow(max(dot(normal, hv), 0.), 26.) * emGl * ${tall(o.glans)};
  outgoingLight += disSol * disSol * gl * min(1.4, reflectedLight.directDiffuse.g / max(diffuseColor.g, .02) * .55);
 }
 #include <envmap_fragment>`
        );
};

type Slag = 'fast' | 'plante' | 'smaa' | 'gress' | 'vegg' | 'mobel' | 'lov';
/**
 * Lambert der «!»-delene tar fargen til hver enkelt ting. Planter svaier og varierer i farge.
 * «lov» er bladklynger: små flater som alltid vender mot kameraet, med lys som om krona var en kule.
 */
export function stoff(o: T.MeshLambertMaterialParameters = {}, slag: Slag = 'fast') {
    const m = new T.MeshLambertMaterial({ vertexColors: true, ...o });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.nattU = felles.natt;
        s.uniforms.tidU = felles.tid;
        s.uniforms.vindU = felles.vind;
        s.uniforms.jegU = felles.jeg;
        const levende = slag === 'plante' || slag === 'lov' || slag === 'smaa';
        s.vertexShader =
            'attribute float tint; uniform float nattU; uniform float tidU; uniform float vindU; uniform vec3 jegU;\n' +
            (levende ? HOST : '') +
            (STIL.v ? STILFARGE() : '') +
            s.vertexShader.replace(
                '#include <color_vertex>',
                `vColor = vec3(1.0); vColor *= color;
 if (tint < -1.5) vColor *= 1. + nattU * 2.6;
 else if (tint < -.5) vColor *= vec3(1.) + nattU * vec3(3.6, 2.7, 1.2);
 #ifdef USE_INSTANCING_COLOR
 vColor.xyz *= mix(vec3(1.0), ${STIL.v && slag !== 'gress' ? 'stilI(instanceColor.xyz)' : 'instanceColor.xyz'}, clamp(tint, 0., 1.));
 ${levende ? '' : 'if (tint > 1.5) vColor.xyz *= 1. + nattU * 3.4;'}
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
 float svai = max(0., transformed.y - .8) * .02 * vindU;
 float kast = sin(tidU * 1.4 + rot.x * .11 + rot.y * .07) + .5 * sin(tidU * 3.1 + rot.x * .5 + rot.y * .37);
 transformed.x += svai * kast; transformed.z += svai * kast * .6;
 ${
     slag === 'lov'
         ? `#ifdef GRESSUT
 transformed *= smoothstep(GRESSUT, GRESSUT * .75, length(rot - cameraPosition.xz));
 #endif`
         : ''
 }
 ${
     slag === 'smaa'
         ? `transformed *= smoothstep(GRESSUT, GRESSUT * .7, length(rot - cameraPosition.xz));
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
                .replace('#include <project_vertex>', KORT);
        }
        if (levende || slag === 'gress') {
            kobleGjennomlys(s);
            s.fragmentShader = s.fragmentShader.replace(
                '#include <normal_fragment_begin>',
                'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'
            );
        }
        // Det som kommer mellom kameraet og eleven, løses opp.
        if (slag === 'vegg' || slag === 'mobel' || levende) {
            s.uniforms.jegSyn = felles.jegSyn;
            s.uniforms.inneU = felles.inne;
            s.fragmentShader =
                'uniform vec3 jegSyn; uniform float inneU;\n' +
                s.fragmentShader.replace(
                    '#include <clipping_planes_fragment>',
                    `#include <clipping_planes_fragment>
 float langs = dot(vSyn, jegSyn) / dot(jegSyn, jegSyn);
 float ved = length(vSyn - jegSyn * langs) + max(0., langs - .9) * 30.;
 float prikk = ${PRIKK};
 ${levende ? '' : '// Golvet du står på, blir liggende.\n if (vSyn.y - jegSyn.y < -.85 && jegSyn.y < 1.) ved = 9.;'}
 if (ved < 4.2 && prikk > smoothstep(${levende ? '.9, 2.1' : slag === 'mobel' ? '.3, 1.2' : '2.2, 4.2'}, ved)) discard;
 ${slag === 'mobel' ? 'if (vSyn.y - jegSyn.y > 1.7 + (1. - inneU) * 40.) discard;' : ''}
 ${levende ? 'float naert = length(vSyn); if (naert < 3.4 && prikk > smoothstep(1.4, 3.4, naert)) discard;' : ''}`
                );
        }
        if (slag === 'fast')
            s.fragmentShader = s.fragmentShader.replace(
                '#include <clipping_planes_fragment>',
                `#include <clipping_planes_fragment>
 float naert = length(vSyn);
 if (naert < 2.6 && ${PRIKK} > smoothstep(1.1, 2.6, naert)) discard;`
            );
        if (STIL.v && slag !== 'gress') kobleSlitt(s, slag);
        if (slag !== 'gress') kobleKant(s, STIL.v ? 0.45 : levende ? 0.75 : 1);
    };
    if (slag === 'gress' || slag === 'smaa') rekkevidde(m, 46);
    m.userData.lov = slag === 'lov';
    m.customProgramCacheKey = () => 'taake-' + slag + (STIL.v?.id ?? '');
    return m;
}
/** Hvor langt unna gress og småvekster er krympet helt bort. */
export const rekkevidde = (m: T.Material, meter: number) => {
    (m as unknown as { defines: Record<string, string> }).defines = { GRESSUT: `${meter}.` };
    return m;
};
/** Stoffet til alt med bladkort. Med `myk` får bladene glatte kanter der skjermen kan det. */
export const bladstoff = (myk = false) =>
    stoff(
        {
            map: STIL.v ? barkark() : bladark(),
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
    m.onBeforeCompile = kobleDis;
    m.customProgramCacheKey = () => 'taake-rent';
    return m;
}

/** Mange like ting i ett tegnekall. Plassene settes på nytt hver gang noe endrer seg. */
export class Mange {
    readonly m: T.InstancedMesh;
    readonly maks: number;
    constructor(
        til: T.Object3D,
        geo: T.BufferGeometry,
        maks: number,
        mat: T.Material,
        skygge = true
    ) {
        this.maks = maks;
        this.m = new T.InstancedMesh(geo, mat, maks);
        this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        this.m.castShadow = skygge;
        if (skygge && mat.userData.lov) this.m.customDepthMaterial = lovskygge();
        this.m.receiveShadow = skygge;
        this.m.frustumCulled = false;
        this.m.count = 0;
        til.add(this.m);
    }
    /** Begynn et nytt bilde. */
    tom() {
        this.m.count = 0;
    }
    legg(x: number, y: number, z: number, r = 0, s: Skala = 1, rx = 0, rz = 0, farge?: T.Color) {
        if (this.m.count >= this.maks) return;
        if (Array.isArray(s)) S.set(...s);
        else S.setScalar(s);
        this.m.setMatrixAt(
            this.m.count,
            M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, r, rz, 'YXZ')), S)
        );
        if (farge) this.m.setColorAt(this.m.count, farge);
        this.m.count++;
    }
    /** Én ferdig utregnet plass fra ei liste: ting nummer `i`. */
    en(a: Float32Array, i: number) {
        const ut = this.m.instanceMatrix.array as Float32Array,
            o = this.m.count * 16,
            f = i * 16;
        for (let k = 0; k < 16; k++) ut[o + k] = a[f + k];
        this.m.count++;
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
    ferdig() {
        this.m.visible = this.m.count > 0;
        if (!this.m.count) return;
        this.m.instanceMatrix.clearUpdateRanges();
        this.m.instanceMatrix.addUpdateRange(0, this.m.count * 16);
        this.m.instanceMatrix.needsUpdate = true;
        if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
    }
}
