// Byggesettet: modeller av enkle former, og materialet som alt i verden deler.

import * as T from 'three';
import { bland, klem, lagTilfeldig } from '../regler/tall';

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

let rnd = lagTilfeldig(11);
/** Samme modell hver gang, uansett hvor mange som er bygd før. */
export const fro = (n: number) => (rnd = lagTilfeldig(n));
export const tilf = () => rnd();

/** Setter sammen former til én modell. En farge som begynner med «!», kan farges om per ting. */
export class Bygg {
    private p: number[] = [];
    private n: number[] = [];
    private c: number[] = [];
    private t: number[] = [];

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
                tint = f[0] === '!' ? 1 : f === GLO ? -1 : 0;
                if (tint > 0) f = f.slice(1);
                F.set(f);
                if (tint >= 0) F.multiplyScalar(ulik);
            }
            this.c.push(F.r, F.g, F.b);
            this.t.push(tint);
        }
        geo.dispose();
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
    /** Retningen mot sola, og fargen på disen rundt den. */
    solRetning: { value: new T.Vector3(0, 1, 0) },
    disSol: { value: new T.Vector3(1, 0.9, 0.7) },
    vind: { value: 1 },
};

// Disen: blir tettere med avstand, og varmere mot sola. Erstatter tåka som følger med three.
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vSyn;\n#endif';
T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vSyn = mvPosition.xyz * mat3(viewMatrix);\n#endif';
T.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
 uniform vec3 fogColor; uniform float fogDensity; varying vec3 vSyn;
 uniform vec3 solRetning; uniform vec3 disSol;
#endif`;
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
 float disL = length(vSyn); vec3 disR = vSyn / max(disL, .001);
 float disM = 1. - exp(-pow(disL * fogDensity, 1.25));
 float disS = pow(max(dot(disR, solRetning), 0.), 5.);
 gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, disSol, disS * .75), disM);
#endif`;

type Skyggelegger = Parameters<T.Material['onBeforeCompile']>[0];
export const kobleDis = (s: Skyggelegger) => {
    s.uniforms.solRetning = felles.solRetning;
    s.uniforms.disSol = felles.disSol;
};

type Slag = 'fast' | 'plante' | 'gress' | 'vegg';
/** Lambert der «!»-delene tar fargen til hver enkelt ting. Planter svaier og varierer i farge. */
export function stoff(o: T.MeshLambertMaterialParameters = {}, slag: Slag = 'fast') {
    const m = new T.MeshLambertMaterial({ vertexColors: true, ...o });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.nattU = felles.natt;
        s.uniforms.tidU = felles.tid;
        s.uniforms.vindU = felles.vind;
        s.vertexShader =
            'attribute float tint; uniform float nattU; uniform float tidU; uniform float vindU;\n' +
            s.vertexShader.replace(
                '#include <color_vertex>',
                `vColor = vec3(1.0); vColor *= color;
 if (tint < -.5) vColor *= vec3(1.) + nattU * vec3(3.6, 2.7, 1.2);
 #ifdef USE_INSTANCING_COLOR
 vColor.xyz *= mix(vec3(1.0), instanceColor.xyz, max(tint, 0.));
 #endif
 ${
     slag === 'plante'
         ? `float ulik = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
 vColor.xyz *= mix(vec3(.82, .86, .84), vec3(1.14, 1.08, .92), ulik);`
         : ''
 }`
            );
        if (slag === 'plante' || slag === 'gress')
            s.vertexShader = s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 vec2 rot = instanceMatrix[3].xz;
 float svai = ${slag === 'gress' ? 'transformed.y * .42' : 'max(0., transformed.y - .8) * .022'} * vindU;
 float kast = sin(tidU * 1.7 + rot.x * .11 + rot.y * .07) + .5 * sin(tidU * 3.9 + rot.x * .5 + rot.y * .37);
 transformed.x += svai * kast; transformed.z += svai * kast * .6;`
            );
        // Gresset lyses som bakken det står på. Trær som kommer mellom kameraet og eleven, løses opp.
        if (slag === 'gress')
            s.fragmentShader = s.fragmentShader.replace(
                '#include <normal_fragment_begin>',
                'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'
            );
        if (slag === 'vegg') {
            s.uniforms.jegSyn = felles.jegSyn;
            s.fragmentShader =
                'uniform vec3 jegSyn;\n' +
                s.fragmentShader.replace(
                    '#include <clipping_planes_fragment>',
                    `#include <clipping_planes_fragment>
 float langs = dot(vSyn, jegSyn) / dot(jegSyn, jegSyn);
 float ved = length(vSyn - jegSyn * langs) + max(0., langs - .9) * 30.;
 if (ved < 4.2 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) > smoothstep(2.2, 4.2, ved) * .9 + .02) discard;`
                );
        }
        if (slag === 'fast')
            s.fragmentShader = s.fragmentShader.replace(
                '#include <clipping_planes_fragment>',
                `#include <clipping_planes_fragment>
 float naert = length(vSyn);
 if (naert < 2.6 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) > smoothstep(1.1, 2.6, naert)) discard;`
            );
        if (slag === 'plante')
            s.fragmentShader = s.fragmentShader.replace(
                '#include <clipping_planes_fragment>',
                `#include <clipping_planes_fragment>
 float naert = length(vSyn);
 if (naert < 6. && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) > smoothstep(2.6, 6., naert)) discard;`
            );
    };
    m.customProgramCacheKey = () => 'taake-' + slag;
    return m;
}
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
    private readonly maks: number;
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
        this.m.instanceMatrix.clearUpdateRanges();
        this.m.instanceMatrix.addUpdateRange(0, this.m.count * 16);
        this.m.instanceMatrix.needsUpdate = true;
        if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
    }
}
