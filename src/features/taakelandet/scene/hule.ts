// Tegner hula. Veggene løses opp der de ville skjult eleven.

import * as ben from './benker';
import { Ildsted } from './ild';
import * as T from 'three';
import { gulvI, inne, romVed, type Hule, type Pynt, type Skatt } from '../regler/hule';
import { stoy } from '../regler/tall';
import { GLO, felles, fro, ny, stoff } from './bygg';
import { kobberstein } from './vekster';

const G = 0.75,
    TYKK = 4.2;
// Hver del av hula har sine farger: jord, blå stein, glødende rødt, og is nederst.
const SONE = [
    { gulv: '#9a8268', gulv2: '#7f6c5e', vegg: '#7d6c86', lys: '#ffd9a0' },
    { gulv: '#6d8596', gulv2: '#5a6f88', vegg: '#506a94', lys: '#a9d4ff' },
    { gulv: '#8c6272', gulv2: '#74506a', vegg: '#6c4872', lys: '#ffb0a0' },
    { gulv: '#b9e2f0', gulv2: '#93c8e2', vegg: '#5f93c4', lys: '#c9f0ff' },
];
const soneFor = (n: number) => (n % 100 < 5 ? 0 : n % 100 < 9 ? 1 : n < 12 || n > 99 ? 2 : 3);
const TAKET = new T.Color('#191322');

const krystall = () => {
    fro(8);
    const b = ny();
    for (let i = 0; i < 5; i++)
        b.legg(
            new T.OctahedronGeometry(0.3 - i * 0.03, 0),
            i % 2 ? '#8fe0ff' : '#c9f6ff',
            Math.cos(i * 2.4) * 0.34 * (i ? 1 : 0),
            0.55 - i * 0.06,
            Math.sin(i * 2.4) * 0.34 * (i ? 1 : 0),
            Math.sin(i * 2.4) * 0.45 * (i ? 1 : 0),
            0,
            -Math.cos(i * 2.4) * 0.45 * (i ? 1 : 0),
            [0.8, 2.3, 0.8]
        );
    return b.geo();
};
const PYNT: Record<Pynt['slag'], () => T.BufferGeometry> = {
    fakkel: () =>
        ny()
            .ror(0.06, 0.08, 1.7, 5, '#5a3823', 0, 0.85, 0)
            .ror(0.17, 0.09, 0.3, 6, '#4a4258', 0, 1.75, 0)
            .legg(new T.ConeGeometry(0.15, 0.5, 5), GLO, 0, 2.08, 0)
            .geo(),
    sopp: () => {
        fro(3);
        const b = ny();
        for (const [x, z, s] of [
            [0, 0, 1],
            [0.4, 0.2, 0.6],
            [-0.3, 0.32, 0.45],
        ])
            b.ror(0.09 * s, 0.13 * s, 0.6 * s, 6, '#efe3d6', x, 0.3 * s, z).legg(
                new T.SphereGeometry(0.36 * s, 8, 4, 0, 6.3, 0, 1.7),
                '#7fe0c0',
                x,
                0.52 * s,
                z
            );
        return b.geo();
    },
    stein: () => {
        fro(4);
        return ny()
            .stein(0.55, '#8a7f98', 0, 0.3, 0, 0.4)
            .stein(0.3, '#a097ae', 0.55, 0.16, 0.2, 1)
            .geo();
    },
    bein: () =>
        ny()
            .kule(0.2, '#efe6d4', 0, 0.18, 0, 0, 0, 0, 1, 1)
            .boks(0.05, 0.06, 0.05, '#2a2230', -0.07, 0.2, 0.18)
            .boks(0.05, 0.06, 0.05, '#2a2230', 0.07, 0.2, 0.18)
            .ror(0.035, 0.035, 0.7, 5, '#efe6d4', 0.35, 0.05, 0.1, 1.57, 0.6)
            .ror(0.035, 0.035, 0.6, 5, '#e0d4be', 0.15, 0.09, -0.28, 1.57, -0.7)
            .geo(),
    baal: ben.baal,
    stige: () => {
        const b = ny();
        for (const s of [-1, 1]) b.ror(0.05, 0.05, 9, 5, '#a87443', s * 0.32, 4.5, 0);
        for (let i = 0; i < 17; i++) b.boks(0.66, 0.06, 0.07, '#c08a58', 0, 0.35 + i * 0.52, 0);
        return b.geo();
    },
    soyle: () => {
        fro(6);
        const b = ny();
        for (let i = 0; i < 6; i++)
            b.stein(
                1.05 - Math.abs(i - 2.5) * -0.08,
                i % 2 ? '#7d7290' : '#6d6280',
                0,
                0.3 + i * 0.75,
                0,
                i,
                i * 2
            );
        return b.geo();
    },
    krystall,
};

export class Hulescene {
    readonly rot = new T.Group();
    readonly fakler: T.Vector3[] = [];
    private mat = stoff();
    private vegg = stoff({}, 'vegg');
    private lyst = stoff({ emissive: '#3aa0c8', emissiveIntensity: 0.5 });
    private skatt = new Map<string, T.Mesh>();
    private h: Hule;
    constructor(h: Hule) {
        this.h = h;
        this.byggFjell();
        const M = new T.Matrix4(),
            Q = new T.Quaternion(),
            O = new T.Vector3(0, 1, 0);
        for (const slag of Object.keys(PYNT) as Pynt['slag'][]) {
            const l = h.pynt.filter((p) => p.slag === slag);
            if (!l.length) continue;
            const m = new T.InstancedMesh(
                PYNT[slag](),
                slag === 'sopp'
                    ? stoff({ emissive: '#2f7f6a', emissiveIntensity: 0.4 })
                    : slag === 'soyle' || slag === 'stige'
                      ? this.vegg
                      : this.mat,
                l.length
            );
            l.forEach((p, i) => {
                const y = gulvI(h, p.x, p.z);
                m.setMatrixAt(
                    i,
                    M.compose(
                        new T.Vector3(p.x, y, p.z),
                        Q.setFromAxisAngle(O, p.r),
                        new T.Vector3(p.s, p.s, p.s)
                    )
                );
                if (slag === 'fakkel') this.fakler.push(new T.Vector3(p.x, y + 2.3, p.z));
                if (slag === 'baal') this.fakler.push(new Ildsted(p.x, y + 1.2, p.z, 1, 1.05));
            });
            m.castShadow = m.receiveShadow = true;
            m.computeBoundingSphere();
            this.rot.add(m);
        }
        const geo = { kiste: ben.kiste(), krystall: krystall(), malm: kobberstein() };
        for (const s of h.skatter) {
            const m = new T.Mesh(geo[s.slag], s.slag === 'krystall' ? this.lyst : this.mat);
            m.position.set(s.x, gulvI(h, s.x, s.z), s.z);
            m.rotation.y = s.r;
            m.castShadow = m.receiveShadow = true;
            this.rot.add(m);
            this.skatt.set(s.id, m);
        }
    }
    private byggFjell() {
        const h = this.h,
            gulv = new Bygg3(),
            vegg = new Bygg3(),
            C = SONE.map((s) => ({
                a: new T.Color(s.gulv),
                b: new T.Color(s.gulv2),
                v: new T.Color(s.vegg),
            })),
            c = new T.Color(),
            nz = h.felt!.length / h.nx;
        const topp = (x: number, z: number): V3 => {
            const e = 0.4,
                gx = inne(h, x + e, z) - inne(h, x - e, z),
                gz = inne(h, x, z + e) - inne(h, x, z - e),
                g = Math.hypot(gx, gz) || 1;
            return [
                x + (gx / g) * 0.55,
                gulvI(h, x, z) + 3.1 + stoy(x * 0.35, z * 0.35) * 0.9,
                z + (gz / g) * 0.55,
            ];
        };
        for (let j = 0; j < nz - 1; j++)
            for (let i = 0; i < h.nx - 1; i++) {
                const f = h.felt!,
                    k = j * h.nx + i,
                    v = [f[k], f[k + h.nx], f[k + h.nx + 1], f[k + 1]];
                if (Math.min(...v) > TYKK) continue;
                const x = h.x0 + i * G,
                    z = h.z0 + j * G,
                    p: [number, number][] = [
                        [x, z],
                        [x, z + G],
                        [x + G, z + G],
                        [x + G, z],
                    ],
                    inn: [number, number][] = [],
                    ut: [number, number, boolean][] = [],
                    snitt: [number, number][] = [];
                for (let a = 0; a < 4; a++) {
                    const b = (a + 1) % 4;
                    if (v[a] < 0) inn.push(p[a]);
                    else ut.push([...p[a], false]);
                    if (v[a] < 0 !== v[b] < 0) {
                        const t = v[a] / (v[a] - v[b]),
                            q: [number, number] = [
                                p[a][0] + (p[b][0] - p[a][0]) * t,
                                p[a][1] + (p[b][1] - p[a][1]) * t,
                            ];
                        inn.push(q);
                        ut.push([...q, true]);
                        snitt.push(q);
                    }
                }
                const rom = romVed(h, x, z),
                    s = C[soneFor(rom.i)];
                if (inn.length > 2) {
                    c.copy(s.a).lerp(
                        s.b,
                        Math.min(
                            1,
                            Math.max(
                                0,
                                0.5 + stoy(x * 0.22, z * 0.22) + (i % 2 === j % 2 ? 0.08 : -0.08)
                            )
                        )
                    );
                    // Mørkere inn mot veggen.
                    c.multiplyScalar(0.72 + 0.28 * Math.min(1, -(v[0] + v[2]) * 0.5));
                    const l = inn.map(([a, b]): V3 => [a, gulvI(h, a, b), b]);
                    for (let a = 1; a < l.length - 1; a++) gulv.tri(l[0], l[a], l[a + 1], c);
                }
                if (ut.length > 2) {
                    const l = ut.map(([a, b, kant]): V3 =>
                        kant
                            ? topp(a, b)
                            : [a, gulvI(h, a, b) + 3.1 + stoy(a * 0.35, b * 0.35) * 0.9, b]
                    );
                    for (let a = 1; a < l.length - 1; a++) vegg.tri(l[0], l[a], l[a + 1], TAKET);
                }
                if (snitt.length === 2) {
                    let [a, b] = snitt;
                    // Veggen skal vende inn mot rommet.
                    const e = 0.2,
                        nx = b[1] - a[1],
                        nzv = -(b[0] - a[0]);
                    if (
                        inne(h, (a[0] + b[0]) / 2 + nx * e, (a[1] + b[1]) / 2 + nzv * e) >
                        inne(h, (a[0] + b[0]) / 2 - nx * e, (a[1] + b[1]) / 2 - nzv * e)
                    )
                        [a, b] = [b, a];
                    const ya = gulvI(h, ...a),
                        yb = gulvI(h, ...b),
                        ta = topp(...a),
                        tb = topp(...b),
                        ma: V3 = [
                            a[0] + (ta[0] - a[0]) * 0.75,
                            ya + 1.5,
                            a[1] + (ta[2] - a[1]) * 0.75,
                        ],
                        mb: V3 = [
                            b[0] + (tb[0] - b[0]) * 0.75,
                            yb + 1.5,
                            b[1] + (tb[2] - b[1]) * 0.75,
                        ],
                        ba: V3 = [a[0], ya - 0.1, a[1]],
                        bb: V3 = [b[0], yb - 0.1, b[1]],
                        lyst = 0.85 + 0.3 * stoy(a[0] * 0.8, a[1] * 0.8);
                    c.copy(s.v).multiplyScalar(lyst * 0.85);
                    vegg.tri(ba, ma, bb, c);
                    vegg.tri(bb, ma, mb, c);
                    c.copy(s.v).multiplyScalar(lyst * 1.12);
                    vegg.tri(ma, ta, mb, c);
                    vegg.tri(mb, ta, tb, c);
                }
            }
        for (const [b, m] of [
            [gulv, this.mat],
            [vegg, this.vegg],
        ] as const) {
            const o = new T.Mesh(b.geo(), m);
            o.receiveShadow = true;
            this.rot.add(o);
        }
    }
    lys(rom: number) {
        return SONE[soneFor(rom)].lys;
    }
    fjern(s: Skatt) {
        const m = this.skatt.get(s.id);
        if (!m) return;
        if (s.slag === 'kiste') m.scale.set(1, 0.55, 1);
        else m.visible = false;
    }
    ryst(s: Skatt, n: number) {
        const m = this.skatt.get(s.id);
        if (m) m.rotation.z = Math.sin(felles.tid.value * 60) * 0.12 * n;
    }
    dispose() {
        const sett = new Set<T.BufferGeometry | T.Material>([this.mat, this.vegg, this.lyst]);
        this.rot.traverse((o) => {
            const m = o as T.Mesh;
            if (m.isMesh) {
                sett.add(m.geometry);
                sett.add(m.material as T.Material);
            }
        });
        for (const s of sett) s.dispose();
        this.rot.removeFromParent();
    }
}
type V3 = [number, number, number];
class Bygg3 {
    private p: number[] = [];
    private c: number[] = [];
    tri(a: V3, b: V3, c: V3, f: T.Color) {
        this.p.push(...a, ...b, ...c);
        for (let i = 0; i < 3; i++) this.c.push(f.r, f.g, f.b);
    }
    geo() {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
        g.setAttribute(
            'tint',
            new T.Float32BufferAttribute(new Float32Array(this.p.length / 3), 1)
        );
        g.computeVertexNormals();
        return g;
    }
}
