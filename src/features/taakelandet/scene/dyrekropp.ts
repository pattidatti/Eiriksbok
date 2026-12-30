// Verktøyet ridedyrene formes med: en kropp strukket over snitt, som en båt over spantene sine. Det samme
// snittet brukes til pelsen, flekkene, dekkenet og gjorden, så alt sitter akkurat der det skal.

import * as T from 'three';
import { klem } from '../regler/tall';
import type { MykBygg, P3 } from './funnmodeller';

/** Et snitt: høyden og stedet framover, halve bredden og høyden, og hvor mye lavere buken henger. */
export type Snitt = [y: number, z: number, rx: number, ry: number, buk?: number];
/** Så fint formene deles opp. Lavere på svake maskiner. */
export const finhet = { v: 1 };

export class Kropp {
    readonly s: Snitt[];
    readonly x: number;
    constructor(s: Snitt[], x = 0) {
        this.s = s;
        this.x = x;
    }
    /** Snittet `u` av veien fra første til siste, 0-1. */
    snitt(u: number): Required<Snitt> {
        const n = this.s.length - 1,
            f = klem(u, 0, 1) * n,
            i = Math.min(n - 1, Math.floor(f)),
            t = f - i,
            v = (k: number, q: number) => this.s[klem(k, 0, n)][q] ?? 1,
            ut = [0, 0, 0, 0, 0] as Required<Snitt>;
        for (let q = 0; q < 5; q++) {
            const [a, b, c, d] = [v(i - 1, q), v(i, q), v(i + 1, q), v(i + 2, q)];
            ut[q] =
                0.5 *
                (2 * b +
                    (c - a) * t +
                    (2 * a - 5 * b + 4 * c - d) * t * t +
                    (3 * b - a - 3 * c + d) * t * t * t);
        }
        ut[2] = Math.max(0.002, ut[2]);
        ut[3] = Math.max(0.002, ut[3]);
        return ut;
    }
    /** Et punkt på overflaten. Vinkelen 0 er rett opp, og pluss er mot venstre side av dyret. */
    punkt(u: number, a: number, ut = 0): P3 {
        const [y, z, rx, ry, buk] = this.snitt(u),
            e = 0.012,
            p = this.snitt(u - e),
            q = this.snitt(u + e),
            dy = q[0] - p[0],
            dz = q[1] - p[1],
            l = Math.hypot(dy, dz) || 1,
            c = Math.cos(a),
            h = c * (c > 0 ? ry : ry * buk) + c * ut;
        return [this.x + Math.sin(a) * (rx + ut), y + (h * dz) / l, z - (h * dy) / l];
    }
    /** Hvor langt ut i kroppen stedet `z` er. Bare for kropper som ligger vannrett. */
    ved(z: number) {
        let a = 0,
            b = 1;
        for (let k = 0; k < 18; k++) {
            const m = (a + b) / 2;
            if (this.snitt(m)[1] < z) a = m;
            else b = m;
        }
        return (a + b) / 2;
    }
    /** Hele kroppen, lukket i begge ender. */
    geo(n: number, kant: number) {
        n = Math.max(3, Math.round(n * finhet.v));
        kant = Math.max(5, Math.round(kant * (0.35 + 0.65 * finhet.v)));
        const p: number[] = [],
            i: number[] = [];
        for (let k = 0; k <= n; k++)
            for (let q = 0; q < kant; q++) p.push(...this.punkt(k / n, (q / kant) * Math.PI * 2));
        for (let k = 0; k < n; k++)
            for (let q = 0; q < kant; q++) {
                const a = k * kant + q,
                    b = k * kant + ((q + 1) % kant);
                i.push(a, a + kant, b, b, a + kant, b + kant);
            }
        for (const [k, snu] of [
            [0, false],
            [n, true],
        ] as const) {
            const [y, z] = this.snitt(k / n),
                m = p.length / 3;
            p.push(this.x, y, z);
            for (let q = 0; q < kant; q++) {
                const a = k * kant + q,
                    b = k * kant + ((q + 1) % kant);
                i.push(m, ...(snu ? [b, a] : [a, b]));
            }
        }
        return ferdig(p, i);
    }
    /** Et stykke av overflaten, `ut` meter utenpå. `kutt` svarer med hvor langt ned det går på hvert sted. */
    flate(
        u0: number,
        u1: number,
        a0: number,
        a1: number,
        ut: number | ((u: number, v: number) => number),
        nu: number,
        na: number,
        kutt: (u: number) => number = () => 1
    ) {
        nu = Math.max(1, Math.round(nu * finhet.v));
        na = Math.max(2, Math.round(na * finhet.v));
        const p: number[] = [],
            i: number[] = [],
            m = (a0 + a1) / 2;
        for (let k = 0; k <= nu; k++) {
            const u = k / nu,
                l = kutt(u);
            for (let q = 0; q <= na; q++) {
                const v = q / na,
                    a = m + (a0 + (a1 - a0) * v - m) * l;
                p.push(
                    ...this.punkt(u0 + (u1 - u0) * u, a, typeof ut === 'number' ? ut : ut(u, v))
                );
            }
        }
        for (let k = 0; k < nu; k++)
            for (let q = 0; q < na; q++) {
                const a = k * (na + 1) + q;
                i.push(a, a + na + 1, a + 1, a + 1, a + na + 1, a + na + 2);
            }
        return ferdig(p, i, this.punkt((u0 + u1) / 2, m, 1), true);
    }
    /**
     * Et teppe over ryggen, `l` meter ned på hver side. Der kroppen buer innover igjen, henger det rett ned.
     * `folder` er hvor mye det bølger nederst.
     */
    teppe(
        u0: number,
        u1: number,
        l: number,
        ut: number,
        nu: number,
        na: number,
        folder = 0,
        kutt: (u: number) => number = () => 1
    ) {
        nu = Math.max(2, Math.round(nu * finhet.v));
        na = Math.max(4, 2 * Math.round((na * finhet.v) / 2));
        const p: number[] = [],
            i: number[] = [];
        for (let k = 0; k <= nu; k++) {
            const u = u0 + ((u1 - u0) * k) / nu,
                [, , rx, ry] = this.snitt(u),
                r = (rx + ry) / 2,
                L = l * kutt(k / nu),
                buet = Math.min(L, r * 1.42);
            for (let q = 0; q <= na; q++) {
                const t = (q / na) * 2 - 1,
                    s = Math.abs(t) * L,
                    a = Math.min(s, buet) / r,
                    ned = Math.max(0, s - buet),
                    v = this.punkt(u, Math.sign(t) * a, ut);
                v[0] +=
                    Math.sign(t) *
                    (ned * 0.12 + folder * (s / l) ** 2 * Math.sin((k / nu) * Math.PI * 7));
                v[1] -= ned;
                p.push(...v);
            }
        }
        for (let k = 0; k < nu; k++)
            for (let q = 0; q < na; q++) {
                const a = k * (na + 1) + q;
                i.push(a, a + na + 1, a + 1, a + 1, a + na + 1, a + na + 2);
            }
        const m = this.punkt((u0 + u1) / 2, 0, 1);
        return ferdig(p, i, m, true);
    }
    /** En flekk i pelsen med ujevn kant. */
    flekk(u: number, a: number, ru: number, ra: number, fro: number, ut = 0.004) {
        const n = 11,
            p: number[] = [...this.punkt(u, a, ut + 0.003)],
            i: number[] = [];
        for (const [k, r] of [
            [0, 0.6],
            [1, 1],
        ])
            for (let q = 0; q < n; q++) {
                const v = (q / n) * Math.PI * 2,
                    w =
                        r *
                        (0.82 + 0.16 * Math.sin(v * 2 + fro) + 0.13 * Math.sin(v * 3 + fro * 2.3));
                p.push(
                    ...this.punkt(
                        u + Math.cos(v) * ru * w,
                        a + Math.sin(v) * ra * w,
                        ut - k * 0.003
                    )
                );
            }
        for (let q = 0; q < n; q++) {
            const b = (q + 1) % n;
            i.push(0, 1 + q, 1 + b);
            i.push(1 + q, 1 + n + q, 1 + b, 1 + b, 1 + n + q, 1 + n + b);
        }
        return ferdig(p, i, this.punkt(u, a, 1));
    }
}
const U = new T.Vector3();
/**
 * Former av punkter og trekanter, med myke normaler. Forsiden skal peke mot `ut`. For et rutenett (`midt`) er det
 * trekanten midt i som avgjør, ellers den første.
 */
const ferdig = (p: number[], i: number[], ut?: P3, midt = false) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    if (ut) {
        const v = (k: number) => new T.Vector3().fromArray(p, k * 3);
        let f = 0,
            naer = 1e9;
        if (midt)
            for (let k = 0; k < i.length; k += 3) {
                const d = v(i[k]).distanceTo(U.set(...ut));
                if (d < naer) [naer, f] = [d, k];
            }
        const a = v(i[f]),
            n = v(i[f + 1])
                .sub(a)
                .cross(v(i[f + 2]).sub(a));
        if (n.dot(U.set(...ut).sub(a)) < 0) i.reverse();
    }
    g.setIndex(i);
    g.computeVertexNormals();
    return g;
};
/* ---------- leddene ---------- */
/** Foran venstre og høyre, bak venstre og høyre, hode og hals, og hale. */
export const LEDD = { kropp: 0, fv: 1, fh: 2, bv: 3, bh: 4, hode: 5, hale: 6 } as const;
/**
 * `del` legger alt som bygges i `f`, på ett ledd. `vekt` sier hvor mye hvert punkt følger med: for beina er det
 * hvor mye det hører til under kneet, og `kne` er stedet kneet bøyer seg.
 */
export type Del = (
    ledd: number,
    om: P3,
    f: () => void,
    vekt?: (x: number, y: number, z: number) => number,
    kne?: [y: number, z: number]
) => void;
/** Bygger en form med ledd. Punktene i `kne` er høyden og stedet for kneet, og vekten. */
export const leddform = (b: MykBygg, bygg: (del: Del) => void, skygge = 0.16) => {
    const { t, p } = b as unknown as { t: number[]; p: number[] },
        l: number[] = [],
        k: number[] = [];
    const fyll = (
        ledd: number,
        om: P3,
        vekt?: (x: number, y: number, z: number) => number,
        kne: [number, number] = [0, 0]
    ) => {
        for (let i = l.length / 4; i < t.length; i++) {
            l.push(om[0], om[1], om[2], ledd);
            k.push(kne[0], kne[1], vekt ? vekt(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]) : 1);
        }
    };
    const MIDT: P3 = [0, 1, 0];
    bygg((ledd, om, f, vekt, kne) => {
        fyll(0, MIDT);
        f();
        fyll(ledd, om, vekt, kne);
    });
    fyll(0, MIDT);
    const g = b.geo(skygge);
    g.setAttribute('ledd', new T.Float32BufferAttribute(l, 4));
    g.setAttribute('kne', new T.Float32BufferAttribute(k, 3));
    return g;
};
/** Leddene regnes ut på skjermkortet. Tallene per dyr: hofter, knær, og hode opp, hode til siden, hale og rygg. */
export const LEDDKODE = `attribute vec4 ledd; attribute vec3 kne; attribute vec4 bein; attribute vec4 knaer; attribute vec4 liv;
vec3 omX(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
vec3 omY(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, c * v.z - s * v.x); }
/** \`fast\` er 1 for punkter og 0 for normaler. */
vec3 sving(vec3 v, float fast, float zr) {
 float k = ledd.w;
 if (k > .5 && k < 4.5) {
  int i = int(k - .5);
  vec3 kn = vec3(v.x, kne.x, kne.y) * fast;
  v = kn + omX(v - kn, knaer[i] * kne.z);
  v = ledd.xyz * fast + omX(v - ledd.xyz * fast, bein[i]);
 } else if (k > 4.5 && k < 5.5) v = ledd.xyz * fast + omY(omX(v - ledd.xyz * fast, liv.x * kne.z), liv.y * kne.z);
 else if (k > 5.5) v = ledd.xyz * fast + omY(omX(v - ledd.xyz * fast, abs(liv.z) * -.35 * kne.z), liv.z * kne.z);
 float z = k < .5 ? zr : ledd.z;
 vec3 m = vec3(0., 1., 0.) * fast;
 return m + omX(v - m, liv.w * clamp(z * 1.6, -1., 1.));
}
`;
