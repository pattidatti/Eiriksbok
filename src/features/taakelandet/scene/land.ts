// Bakken og vannet. Nær eleven er bitene små og fine, langt borte store og grove,
// så fjellene kan ses fra byen uten at en Chromebook må tegne hele verden.

import * as T from 'three';
import {
    BYRADIUS,
    FINRUTE,
    elvVed,
    hoyde,
    landIPunkt,
    linjene,
    veiVed,
    type Naer,
} from '../regler/kart';
import { bland, jevn, klem, stoy } from '../regler/tall';
import { felles, kobleDis } from './bygg';

const N = 24,
    MINST = N * FINRUTE,
    STORST = MINST * 128,
    ROT = 2;
const c = (h: string) => {
    const f = new T.Color(h);
    return [f.r, f.g, f.b] as const;
};
const FARGE = {
    dal: [c('#8fbd4c'), c('#b5cc5c'), c('#6fa347')],
    skog: [c('#4c8a4b'), c('#6d9d4d'), c('#3b7450')],
    kyst: [c('#a7c266'), c('#c8cf7c'), c('#8bb06a')],
    fjell: [c('#8da569'), c('#a3ad7c'), c('#7d9a6a')],
    ild: [c('#7b4850'), c('#9a5548'), c('#54394c')],
    taake: [c('#8d7fb8'), c('#a797cb'), c('#6c5f97')],
    berg: c('#8e89a5'),
    berg2: c('#a9a3ba'),
    sno: c('#f7f4ff'),
    sand: c('#efdcA2'),
    vei: c('#d8b780'),
    by: c('#cbb793'),
    bunn: c('#3f6f7c'),
    glod: c('#ff7a3a'),
};
const w = new Float32Array(6),
    v: Naer = { d: 0, h: 0, bred: 0 },
    e: Naer = { d: 0, h: 0, bred: 0 };
const REKKE = ['dal', 'skog', 'kyst', 'fjell', 'ild', 'taake'] as const;
/** Fargen på bakken. Brukes av både terrenget, gresset og kartet. */
export function bakkefarge(x: number, z: number, h: number, bratt: number, ut: number[]) {
    landIPunkt(x, z, w);
    let r = 0,
        g = 0,
        b = 0,
        s = 0;
    const n = stoy(x / 46, z / 46) * 0.6 + stoy(x / 13, z / 13) * 0.4;
    for (let l = 0; l < 6; l++) {
        const k = w[l];
        if (k < 0.02) continue;
        const [a, lys, mork] = FARGE[REKKE[l]],
            t = Math.abs(n) * 1.15,
            q = n > 0 ? lys : mork;
        r += k * bland(a[0], q[0], t);
        g += k * bland(a[1], q[1], t);
        b += k * bland(a[2], q[2], t);
        s += k;
    }
    if (s > 0) {
        r /= s;
        g /= s;
        b /= s;
    } else [r, g, b] = FARGE.sand;
    const mot = (f: readonly [number, number, number], t: number) => {
        r = bland(r, f[0], t);
        g = bland(g, f[1], t);
        b = bland(b, f[2], t);
    };
    const hjem = 1 - 0.55 * klem(w[4] + w[5], 0, 1);
    mot(n > 0 ? FARGE.berg2 : FARGE.berg, jevn(bratt, 0.62, 1.05) * hjem);
    if (w[3] > 0.1) mot(FARGE.berg, jevn(h, 90, 230) * w[3] * 0.85);
    if (w[3] > 0.1) mot(FARGE.sno, jevn(h + n * 60 - bratt * 90, 215, 300) * jevn(w[3], 0.1, 0.4));
    if (w[4] > 0.5) mot(FARGE.glod, jevn(h, 560, 610) * jevn(-n, -0.2, 0.5) * 0.6);
    mot(FARGE.sand, jevn(-h, -3.4 - n, -1.2) * (1 - w[4] * 0.7));
    mot(FARGE.bunn, jevn(-h, 0.4, 6));
    elvVed(x, z, e);
    if (e.d < 14) mot(FARGE.sand, jevn(-e.d, -e.bred - 3.5 - n, -e.bred - 0.5) * 0.85);
    veiVed(x, z, v);
    if (v.d < 8) mot(FARGE.vei, jevn(-v.d, -3.9 - n * 1.3, -2) * 0.92);
    const by = Math.hypot(x, z);
    if (by < BYRADIUS + 10)
        mot(FARGE.by, jevn(-by, -BYRADIUS + 10 + n * 14, -BYRADIUS + 26 + n * 14) * 0.9);
    ut[0] = r;
    ut[1] = g;
    ut[2] = b;
}

/* ---------- vannet ---------- */
const vannstoff = (elv: boolean) => {
    const m = new T.MeshLambertMaterial({
        color: '#ffffff',
        transparent: true,
        flatShading: true,
        depthWrite: false,
    });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.tidU = felles.tid;
        s.vertexShader =
            'attribute float dyp; varying float vDyp; varying vec2 vXZ; uniform float tidU;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 vDyp = dyp; vec4 vPos = modelMatrix * vec4(position, 1.); vXZ = vPos.xz;
 ${elv ? '' : 'float bolge = min(1., dyp * .25); transformed.y += bolge * (.16 * sin(vXZ.x * .21 + tidU * 1.1) + .13 * sin(vXZ.y * .27 - tidU * .9 + vXZ.x * .06));'}`
            );
        s.fragmentShader =
            'varying float vDyp; varying vec2 vXZ; uniform float tidU;\n' +
            s.fragmentShader.replace(
                '#include <color_fragment>',
                `float strand = vDyp + .22 * sin(vXZ.x * .9 + tidU * 1.3) * sin(vXZ.y * .8 - tidU);
 vec3 vannF = mix(vec3(.16, .62, .66), vec3(.03, .2, .38), smoothstep(.3, 9., vDyp));
 float skum = smoothstep(.62, .3, strand) + ${elv ? 'smoothstep(.86, 1., sin(vXZ.y * .5 + sin(vXZ.x * .7) * 1.4 + tidU * 2.4)) * .35' : 'smoothstep(.965, 1., sin(strand * 3.4 - tidU * 1.1)) * smoothstep(3.4, .8, vDyp) * .8'};
 diffuseColor.rgb = mix(vannF, vec3(.95, 1., 1.), clamp(skum, 0., 1.));
 diffuseColor.a = mix(.62, .93, smoothstep(.1, 3., vDyp)) + skum * .3;`
            );
    };
    m.customProgramCacheKey = () => 'taake-vann' + elv;
    return m;
};

/* ---------- bitene ---------- */
const delt = (() => {
    const i: number[] = [],
        n = N + 1,
        kant: number[] = [];
    for (let z = 0; z < N; z++)
        for (let x = 0; x < N; x++) {
            const a = z * n + x;
            // Samme diagonal som bakke() i kart.ts, ellers ville føttene sunket ned.
            i.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
        }
    const vann = i.slice();
    for (let k = 0; k <= N; k++) kant.push(k);
    for (let k = 1; k <= N; k++) kant.push(k * n + N);
    for (let k = N - 1; k >= 0; k--) kant.push(N * n + k);
    for (let k = N - 1; k >= 0; k--) kant.push(k * n);
    const start = n * n;
    for (let k = 0; k < kant.length - 1; k++)
        i.push(kant[k], kant[k + 1], start + k, kant[k + 1], start + k + 1, start + k);
    return {
        index: new T.Uint16BufferAttribute(i, 1),
        vann: new T.Uint16BufferAttribute(vann, 1),
        kant,
    };
})();

type Bit = { mesh: T.Mesh; vann: T.Mesh | null; brukt: number };
export class Terreng {
    private biter = new Map<string, Bit>();
    private ko: { x: number; z: number; s: number; d: number }[] = [];
    private synlige = new Set<Bit>();
    private bakkeStoff: T.MeshLambertMaterial;
    private vannStoff = vannstoff(false);
    private elv: T.Mesh;
    private nr = 0;
    private gruppe = new T.Group();

    constructor(til: T.Object3D) {
        this.bakkeStoff = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
        this.bakkeStoff.onBeforeCompile = (s) => {
            kobleDis(s);
            s.vertexShader =
                'varying vec3 vVerden;\n' +
                s.vertexShader.replace(
                    '#include <begin_vertex>',
                    '#include <begin_vertex>\n vVerden = (modelMatrix * vec4(position, 1.)).xyz;'
                );
            // Litt liv i flatene på nært hold, og brostein på torget.
            s.fragmentShader =
                `varying vec3 vVerden;
 float ht(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
 float vs(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(ht(i), ht(i+vec2(1,0)), f.x), mix(ht(i+vec2(0,1)), ht(i+vec2(1,1)), f.x), f.y); }
 ` +
                s.fragmentShader.replace(
                    '#include <color_fragment>',
                    `#include <color_fragment>
 float langt = smoothstep(90., 20., length(vSyn));
 diffuseColor.rgb *= 1. + langt * ((vs(vVerden.xz * .8) - .5) * .13 + (vs(vVerden.xz * 3.7) - .5) * .09);
 float rad = length(vVerden.xz);
 if (rad < 26.) {
  float ring = floor(rad / .82), ant = max(6., floor(ring * 5.2)), vk = atan(vVerden.z, vVerden.x) / 6.28318 + .5 + ht(vec2(ring, 3.));
  vec2 celle = vec2(fract(rad / .82), fract(vk * ant)); float hh = ht(vec2(ring, mod(floor(vk * ant), ant)));
  vec2 fuge = min(celle, 1. - celle) * vec2(.82, 6.28318 * rad / ant);
  float kantS = smoothstep(.02, .075, min(fuge.x, fuge.y));
  vec3 st = mix(vec3(.55, .51, .56), vec3(.78, .71, .68), hh) * mix(.6, 1., kantS);
  float m = smoothstep(26., 22., rad + vs(vVerden.xz * .9) * 5.) * step(.05, hh);
  diffuseColor.rgb = mix(diffuseColor.rgb, st, m * mix(.55, 1., langt));
 }`
                );
        };
        this.bakkeStoff.customProgramCacheKey = () => 'taake-bakke';
        this.elv = this.lagElv();
        this.gruppe.add(this.elv);
        til.add(this.gruppe);
    }
    private lagElv() {
        const { elva } = linjene(),
            p: number[] = [],
            d: number[] = [],
            ix: number[] = [],
            n = elva.x.length;
        for (let i = 0; i < n; i++) {
            const a = Math.max(0, i - 1),
                b = Math.min(n - 1, i + 1),
                dx = elva.x[b] - elva.x[a],
                dz = elva.z[b] - elva.z[a],
                l = Math.hypot(dx, dz) || 1,
                bred = elva.bred[i] + 1.6;
            for (let k = 0; k < 5; k++) {
                const t = (k / 2 - 1) * bred;
                p.push(elva.x[i] - (dz / l) * t, elva.h[i] - 0.35, elva.z[i] + (dx / l) * t);
                d.push([0.15, 1.2, 1.7, 1.2, 0.15][k]);
                if (i < n - 1 && k < 4) {
                    const q = i * 5 + k;
                    ix.push(q, q + 1, q + 5, q + 1, q + 6, q + 5);
                }
            }
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('dyp', new T.Float32BufferAttribute(d, 1));
        g.setIndex(ix);
        const m = new T.Mesh(g, vannstoff(true));
        (m.material as T.Material).side = T.DoubleSide;
        m.frustumCulled = false;
        m.renderOrder = 1;
        return m;
    }
    private lag(x: number, z: number, s: number): Bit {
        const n = N + 1,
            d = s / N,
            antall = n * n + delt.kant.length,
            p = new Float32Array(antall * 3),
            f = new Uint8Array(antall * 3),
            hs = new Float32Array(n * n),
            ut = [0, 0, 0],
            tilS = new T.Color();
        let lav = 1e9;
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const h = hoyde(x + i * d, z + j * d);
                hs[j * n + i] = h;
                if (h < lav) lav = h;
            }
        const skjort = 2 + s * 0.05;
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const k = j * n + i,
                    h = hs[k],
                    dx =
                        (hs[j * n + Math.min(N, i + 1)] - hs[j * n + Math.max(0, i - 1)]) /
                        (d * (i > 0 && i < N ? 2 : 1)),
                    dz =
                        (hs[Math.min(N, j + 1) * n + i] - hs[Math.max(0, j - 1) * n + i]) /
                        (d * (j > 0 && j < N ? 2 : 1));
                p[k * 3] = i * d;
                p[k * 3 + 1] = h;
                p[k * 3 + 2] = j * d;
                bakkefarge(x + i * d, z + j * d, h, Math.hypot(dx, dz), ut);
                tilS.setRGB(ut[0], ut[1], ut[2]);
                f[k * 3] = klem(tilS.r, 0, 1) * 255;
                f[k * 3 + 1] = klem(tilS.g, 0, 1) * 255;
                f[k * 3 + 2] = klem(tilS.b, 0, 1) * 255;
            }
        delt.kant.forEach((k, i) => {
            const q = n * n + i;
            p[q * 3] = p[k * 3];
            p[q * 3 + 1] = p[k * 3 + 1] - skjort;
            p[q * 3 + 2] = p[k * 3 + 2];
            f.copyWithin(q * 3, k * 3, k * 3 + 3);
        });
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(p, 3));
        g.setAttribute('color', new T.BufferAttribute(f, 3, true));
        g.setIndex(delt.index);
        g.computeBoundingSphere();
        const mesh = new T.Mesh(g, this.bakkeStoff);
        mesh.position.set(x, 0, z);
        mesh.receiveShadow = s <= MINST * 2;
        mesh.visible = false;
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        this.gruppe.add(mesh);
        let vann: T.Mesh | null = null;
        if (lav < 0.8) {
            const vp = new Float32Array(n * n * 3),
                dyp = new Float32Array(n * n);
            for (let k = 0; k < n * n; k++) {
                vp[k * 3] = p[k * 3];
                vp[k * 3 + 2] = p[k * 3 + 2];
                dyp[k] = -hs[k];
            }
            const vg = new T.BufferGeometry();
            vg.setAttribute('position', new T.BufferAttribute(vp, 3));
            vg.setAttribute('dyp', new T.BufferAttribute(dyp, 1));
            vg.setIndex(delt.vann);
            vg.computeBoundingSphere();
            vann = new T.Mesh(vg, this.vannStoff);
            vann.position.set(x, 0, z);
            vann.visible = false;
            vann.matrixAutoUpdate = false;
            vann.updateMatrix();
            vann.renderOrder = 1;
            this.gruppe.add(vann);
        }
        return { mesh, vann, brukt: this.nr };
    }
    private besok(
        x: number,
        z: number,
        s: number,
        cx: number,
        cz: number,
        faktor: number
    ): boolean {
        const k = `${x},${z},${s}`,
            dx = Math.max(x - cx, 0, cx - x - s),
            dz = Math.max(z - cz, 0, cz - z - s),
            avst = Math.hypot(dx, dz),
            egen = this.biter.get(k);
        if (s > MINST && avst < s * faktor) {
            const h = s / 2,
                barn = [
                    [x, z],
                    [x + h, z],
                    [x, z + h],
                    [x + h, z + h],
                ];
            let klare = true;
            for (const [a, b] of barn)
                if (!this.biter.has(`${a},${b},${h}`)) {
                    klare = false;
                    this.ko.push({ x: a, z: b, s: h, d: avst / s });
                }
            if (klare) {
                for (const [a, b] of barn) this.besok(a, b, h, cx, cz, faktor);
                if (egen) egen.brukt = this.nr;
                return true;
            }
        }
        if (!egen) {
            this.ko.push({ x, z, s, d: -1 });
            return false;
        }
        egen.brukt = this.nr;
        this.synlige.add(egen);
        return true;
    }
    /** Velger hvilke biter som vises, og bygger nye så lenge tida rekker. Svarer med hvor mange som manglet. */
    oppdater(cx: number, cz: number, ms: number, faktor: number) {
        this.nr++;
        this.ko.length = 0;
        for (const b of this.synlige) {
            b.mesh.visible = false;
            if (b.vann) b.vann.visible = false;
        }
        this.synlige.clear();
        for (let j = -ROT / 2; j < ROT / 2; j++)
            for (let i = -ROT / 2; i < ROT / 2; i++)
                this.besok(i * STORST, j * STORST, STORST, cx, cz, faktor);
        for (const b of this.synlige) {
            b.mesh.visible = true;
            if (b.vann) b.vann.visible = true;
        }
        const t = performance.now();
        this.ko.sort((a, b) => a.d - b.d);
        let bygd = 0;
        for (const { x, z, s } of this.ko) {
            if (bygd && performance.now() - t > ms) break;
            const k = `${x},${z},${s}`;
            if (this.biter.has(k)) continue;
            this.biter.set(k, this.lag(x, z, s));
            bygd++;
        }
        if (this.biter.size > 520)
            for (const [k, b] of this.biter)
                if (this.nr - b.brukt > 240) {
                    this.gruppe.remove(b.mesh);
                    b.mesh.geometry.dispose();
                    if (b.vann) {
                        this.gruppe.remove(b.vann);
                        b.vann.geometry.dispose();
                    }
                    this.biter.delete(k);
                }
        // Ikke trekk fra dem vi bygde nå: under hver av dem kan det ligge finere biter.
        return this.ko.length;
    }
    dispose() {
        for (const b of this.biter.values()) {
            b.mesh.geometry.dispose();
            b.vann?.geometry.dispose();
        }
        this.elv.geometry.dispose();
        this.bakkeStoff.dispose();
        this.vannStoff.dispose();
    }
}
