// Tjernene og fossene. Vannflata følger bunnen, og fossen følger stupet den faller utfor.

import * as T from 'three';
import { FASTEFORMER, formerNaer, fossAv, tjernVed, type Form, type Foss } from '../regler/former';
import { hoyde } from '../regler/kart';
import { bland, klem, lagTilfeldig } from '../regler/tall';
import { felles, kobleDis, kvalitet } from './bygg';
import { dybdeverdier, mykKant } from './grafikkbiter';

const fosstoff = () => {
    const m = new T.MeshLambertMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        forceSinglePass: true,
    });
    m.onBeforeCompile = (s) => {
        kobleDis(s);
        s.uniforms.tidU = felles.tid;
        s.vertexShader =
            'attribute vec4 fall; varying vec4 vFall;\n' +
            s.vertexShader
                .replace('#include <begin_vertex>', '#include <begin_vertex>\n vFall = fall;')
                .replace(
                    '#include <project_vertex>',
                    // Langt borte er berget grovere enn fossen. Da trekkes fossen litt fram, så den ikke forsvinner inni.
                    `#include <project_vertex>
 float fram = .05 * smoothstep(180., 900., length(mvPosition.xyz));
 vec4 naermere = projectionMatrix * vec4(mvPosition.xyz * (1. - fram), 1.);
 gl_Position.z = naermere.z / naermere.w * gl_Position.w;`
                );
        s.fragmentShader =
            'varying vec4 vFall; uniform float tidU;\n' +
            s.fragmentShader
                .replace(
                    '#include <color_fragment>',
                    // x: meter til siden, y: meter ned, z: hvor langt ned (0-1), w: målestokk.
                    `vec2 fu = vFall.xy * vFall.w; float ne = tidU * .3;
 float a1 = texture2D(stoyT, vec2(fu.x * .085, fu.y * .011 - ne * 1.15)).r, a2 = texture2D(stoyT, vec2(fu.x * .2 + .4, fu.y * .02 - ne * 1.9)).g, a3 = texture2D(stoyT, vec2(fu.x * .035 + .7, fu.y * .007 - ne * .8)).a;
 float str = a1 * .55 + a2 * .3 + a3 * .3;
 diffuseColor.rgb = mix(vec3(.3, .66, .84), vec3(.97, 1., 1.), smoothstep(.3, .56, str + vFall.z * .1));
 float side = abs(vNormal.z * 0. + vKant);
 diffuseColor.a = smoothstep(1., .62, side + (a1 - .5) * .7) * mix(.82, 1., smoothstep(.4, .6, str)) * smoothstep(-.03, .02, vFall.z);`
                )
                .replace(
                    '#include <normal_fragment_begin>',
                    'vec3 normal = normalize(viewMatrix[1].xyz); vec3 nonPerturbedNormal = normal;'
                );
        s.vertexShader = s.vertexShader
            .replace(
                'varying vec4 vFall;',
                'varying vec4 vFall; attribute float kant; varying float vKant;'
            )
            .replace(' vFall = fall;', ' vFall = fall; vKant = kant;');
        s.fragmentShader =
            'varying float vKant;\n' + s.fragmentShader.replace('vNormal.z * 0. + vKant', 'vKant');
    };
    m.customProgramCacheKey = () => 'taake-foss';
    return m;
};

/** Duken som faller: følger den bratteste linja ned stupet, litt utenfor berget. */
const fossduk = (f: Foss) => {
    const cx = Math.cos(f.ut),
        cz = Math.sin(f.ut),
        STEG = 1.2,
        h: number[] = [];
    for (let u = 0; u <= f.langt; u += STEG) h.push(hoyde(f.x - cx * u, f.z - cz * u));
    let topp = -1e9;
    for (const q of h) topp = Math.max(topp, q);
    const fallH = topp - f.y;
    if (fallH < 3) return null;
    topp -= Math.min(1.2, fallH * 0.1);
    const rader = Math.round(klem(fallH / 1.6, 12, 40)),
        stor = fallH > 60,
        us: number[] = [];
    // Der berget først når opp i hver høyde.
    for (let r = 0; r <= rader; r++) {
        const y = bland(topp, f.y + 0.5, r / rader);
        let k = h.findIndex((q) => q >= y);
        if (k < 0) k = h.length - 1;
        us.push(k * STEG);
    }
    for (let n = 0; n < 2; n++)
        for (let r = 1; r < rader; r++)
            us[r] = Math.min(us[r], (us[r - 1] + us[r] + us[r + 1]) / 3);
    const p: number[] = [],
        fa: number[] = [],
        ka: number[] = [],
        no: number[] = [],
        ix: number[] = [],
        KOL = 6,
        ut = stor ? 3.4 : 1.5,
        rad = (u: number, y: number, t: number, ned: number) => {
            const b = f.bred * (0.78 + 0.34 * t);
            for (let k = 0; k <= KOL; k++) {
                const v = (k / KOL) * 2 - 1,
                    uu = u - (t < 0 ? 0 : (ut + ut * 0.8 * t) * (0.55 + 0.45 * (1 - v * v)));
                p.push(f.x - cx * uu - cz * v * b, y, f.z - cz * uu + cx * v * b);
                fa.push(v * b, ned, Math.max(t, 0), stor ? 0.3 : 1);
                ka.push(v);
                no.push(cx * 0.8 - cz * v * 0.4, 0.5, cz * 0.8 + cx * v * 0.4);
            }
        };
    rad(us[0] + 7, topp + 0.55, -0.1, -7);
    rad(us[0] + 2.4, topp + 0.45, -0.02, -2.5);
    for (let r = 0; r <= rader; r++) {
        const t = r / rader;
        rad(us[r], bland(topp + 0.25, f.y - 0.1, t), t, t * fallH);
    }
    const n = KOL + 1;
    for (let r = 0; r < rader + 2; r++)
        for (let k = 0; k < KOL; k++) {
            const a = r * n + k;
            ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(no, 3));
    g.setAttribute('fall', new T.Float32BufferAttribute(fa, 4));
    g.setAttribute('kant', new T.Float32BufferAttribute(ka, 1));
    g.setIndex(ix);
    g.computeBoundingSphere();
    const bunn = us[rader] - ut * 1.6;
    return { g, hoy: fallH, x: f.x - cx * bunn, z: f.z - cz * bunn };
};

const N = 18;
/** Vannflata i et tjern, bare der det er vann. */
const flate = (f: Form) => {
    const v = f.vann,
        side = v.r * 1.34 + 1,
        d = (side * 2) / N,
        n = N + 1,
        p: number[] = [],
        dyp: number[] = [],
        inni: boolean[] = [],
        tj = { d: 0, y: 0 },
        ix: number[] = [];
    for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
            const x = i * d - side,
                z = j * d - side;
            p.push(x, 0, z);
            dyp.push(v.y - hoyde(v.x + x, v.z + z));
            // Bak strandkanten kan landet falle bort. Der skal det ikke ligge vann i lufta.
            inni.push(tjernVed(v.x + x, v.z + z, tj).d < 1.5);
        }
    for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
            const a = j * n + i;
            if (
                [a, a + 1, a + n, a + n + 1].some((q) => inni[q]) &&
                Math.max(dyp[a], dyp[a + 1], dyp[a + n], dyp[a + n + 1]) > -0.1
            )
                ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute(
        'normal',
        new T.Float32BufferAttribute(
            p.map((_, i) => (i % 3 === 1 ? 1 : 0)),
            3
        )
    );
    g.setAttribute('dyp', new T.Float32BufferAttribute(dyp, 1));
    g.setIndex(ix);
    g.computeBoundingSphere();
    return g;
};

const DUGG = 160;
type Aktiv = { f: Form; flate: T.Mesh; duk: T.Mesh | null; dugg: number[] };

export class Fosser {
    private til: T.Object3D;
    private vannStoff: T.Material;
    private stoff = fosstoff();
    private aktive = new Map<Form, Aktiv>();
    private x = 1e9;
    private z = 1e9;
    private mangler = true;
    private dugg: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>;
    private rekke: number;

    constructor(til: T.Object3D, vannStoff: T.Material, hoy: boolean) {
        this.til = til;
        this.vannStoff = vannStoff;
        this.rekke = hoy ? 640 : 420;
        this.dugg = this.lagDugg();
        til.add(this.dugg);
    }
    /** Vanndamp ved foten av fossene: myke skyer som stiger og løser seg opp. */
    private lagDugg() {
        const g = new T.InstancedBufferGeometry();
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)
        );
        g.setIndex([0, 1, 2, 0, 2, 3]);
        g.setAttribute('plass', new T.InstancedBufferAttribute(new Float32Array(DUGG * 4), 4));
        g.instanceCount = 0;
        const m = new T.Mesh(
            g,
            new T.ShaderMaterial({
                transparent: true,
                depthWrite: false,
                uniforms: {
                    tid: felles.tid,
                    stoyT: felles.stoy,
                    lys: felles.lavfarge,
                    dis: felles.himmelDis,
                    natt: felles.natt,
                    ...(kvalitet.niva > 1 && dybdeverdier()),
                },
                vertexShader: `attribute vec4 plass; uniform float tid; varying vec2 vU; varying float vA; varying float vF; varying float vL; varying vec2 vDyp;
 void main(){
  vF = fract(sin(dot(plass.xz, vec2(12.9898, 78.233))) * 43758.5453);
  float t = fract(tid * mix(.16, .05, smoothstep(4., 20., plass.w)) + vF * 7.);
  vec4 v = viewMatrix * vec4(plass.xyz + vec3(sin(vF * 40.) * t, t * 1.1, cos(vF * 40.) * t) * plass.w * .7, 1.);
  v.xy += position.xy * plass.w * (.45 + .75 * t);
  vU = position.xy; vA = sin(t * 3.1416); vL = length(v.xyz); vDyp = vec2(-v.z, plass.w);
  gl_Position = projectionMatrix * v;
 }`,
                fragmentShader: `varying vec2 vU; varying float vA; varying float vF; varying float vL; varying vec2 vDyp; uniform sampler2D stoyT; uniform vec3 lys, dis; uniform float tid, natt;
 ${mykKant(kvalitet.niva)}
 void main(){
  float r = length(vU), n = texture2D(stoyT, vU * .13 + vF + vec2(0., tid * .01)).r;
  float a = smoothstep(1., .15, r + (n - .5) * .7) * vA * .5 * smoothstep(1.5, 9., vL) * mykKant(vDyp.x, vDyp.y * .9);
  if (a < .01) discard;
  gl_FragColor = vec4(mix(mix(vec3(1.), lys, .3 + natt * .6), dis, clamp(vL / 5000., 0., .7)), a);
 }`,
            })
        );
        m.frustumCulled = false;
        m.renderOrder = 3;
        return m;
    }
    private lag(f: Form): Aktiv {
        const v = f.vann,
            m = new T.Mesh(flate(f), this.vannStoff);
        m.position.set(v.x, v.y, v.z);
        m.renderOrder = 1;
        const foss = fossAv(f),
            d = foss && fossduk(foss),
            dugg: number[] = [];
        let duk: T.Mesh | null = null;
        if (foss && d) {
            duk = new T.Mesh(d.g, this.stoff);
            duk.renderOrder = 2;
            const r = lagTilfeldig(Math.abs(Math.round(v.x * 7 + v.z)) + 1),
                stor = d.hoy > 60,
                n = stor ? 16 : 7;
            for (let i = 0; i < n; i++) {
                const s = stor ? 9 + r() * 13 : 1.7 + r() * 1.8,
                    a = r() * 6.283,
                    q = r() * foss.bred * 1.1;
                dugg.push(d.x + Math.cos(a) * q, v.y + s * 0.25, d.z + Math.sin(a) * q, s);
            }
        }
        for (const q of [m, duk])
            if (q) {
                q.matrixAutoUpdate = false;
                q.updateMatrix();
                this.til.add(q);
            }
        return { f, flate: m, duk, dugg };
    }
    oppdater(cx: number, cz: number) {
        if (!this.mangler && Math.abs(cx - this.x) + Math.abs(cz - this.z) < 24) return;
        this.x = cx;
        this.z = cz;
        this.mangler = false;
        const naer = new Set(
            [...FASTEFORMER, ...formerNaer(cx, cz, this.rekke)].filter((f) => f.vann.r)
        );
        let bygd = 0;
        for (const f of naer) {
            if (this.aktive.has(f)) continue;
            // Én om gangen, så bildet ikke hakker.
            if (bygd++) {
                this.mangler = true;
                break;
            }
            this.aktive.set(f, this.lag(f));
        }
        const p = this.dugg.geometry.attributes.plass as T.InstancedBufferAttribute;
        let n = 0;
        for (const [f, a] of this.aktive) {
            const d = Math.hypot(f.x - cx, f.z - cz);
            if (!naer.has(f) && d > this.rekke + 80) {
                for (const q of [a.flate, a.duk])
                    if (q) {
                        this.til.remove(q);
                        q.geometry.dispose();
                    }
                this.aktive.delete(f);
                continue;
            }
            for (let i = 0; i < a.dugg.length && n < DUGG; i += 4)
                p.setXYZW(n++, a.dugg[i], a.dugg[i + 1], a.dugg[i + 2], a.dugg[i + 3]);
        }
        p.needsUpdate = true;
        this.dugg.geometry.instanceCount = n;
        this.dugg.visible = n > 0;
    }
    dispose() {
        for (const a of this.aktive.values()) {
            a.flate.geometry.dispose();
            a.duk?.geometry.dispose();
        }
        this.dugg.geometry.dispose();
        this.dugg.material.dispose();
        this.stoff.dispose();
    }
}
