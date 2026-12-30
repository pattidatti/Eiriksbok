// Alt som vokser og ligger i landet: trær, busker, gress, blomster, stein og malm.
// Kronene er små bladkort som alltid vender mot kameraet, med lys som om krona var en kule.

import * as T from 'three';
import { bland, jevn, klem, stoy } from '../regler/tall';
import { fro, GLO, ny, tilf, type Bygg } from './bygg';
import { STIL, stilblanding, stilfarge } from './stil';
import { CE, HVITT, iArket, type Celle } from './tegninger';

const F = new T.Color(),
    F2 = new T.Color();
export type P3 = [number, number, number];
/** Farge etter høyden, vinkelen rundt stammen (0-6,28) og hvor langt oppe på røret, 0-1. */
export type Barkfarge = (y: number, a: number, t: number) => string | T.Color;

/** En modell med stammer (fra byggesettet) og bladkort i samme tegnekall. */
class Vekstbygg {
    private p: number[] = [];
    private n: number[] = [];
    private c: number[] = [];
    private t: number[] = [];
    private uv: number[] = [];
    private k: number[] = [];
    private ix: number[] = [];

    /** Stammer, greiner og annet fast. */
    fast(b: Bygg, skygge = 0.3) {
        const g = b.geo(skygge),
            a = g.attributes,
            fra = this.p.length / 3;
        for (let i = 0; i < a.position.count; i++) {
            this.p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i));
            this.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
            this.c.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i));
            this.t.push(a.tint.getX(i));
            this.uv.push(...HVITT);
            this.k.push(0, 0);
            this.ix.push(fra + i);
        }
        return this;
    }
    /** Ett bladkort. `s` er halve bredden, `vri` dreier det, `t` er hva slags farge (2 kan få høstfarge). */
    kort(
        p: P3,
        n: P3,
        s: number,
        f: T.Color,
        celle: Celle,
        vri = 0,
        t = 0,
        smal = 1,
        ferdig = false
    ) {
        // Hvite kort får fargen sin av hver enkelt vekst.
        F.copy(f);
        if (!ferdig && t !== 1) stilblanding(F);
        const i = this.p.length / 3,
            c = Math.cos(vri),
            q = Math.sin(vri);
        for (const [a, b] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
        ]) {
            const x = a * s * smal,
                y = b * s;
            this.p.push(...p);
            this.n.push(...n);
            this.c.push(F.r, F.g, F.b);
            this.t.push(t);
            this.uv.push(...iArket(celle, (a + 1) / 2, (b + 1) / 2));
            this.k.push(x * c - y * q, x * q + y * c);
        }
        this.ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
        return this;
    }
    /**
     * Et glatt, bøyd rør gjennom punktene, med bark på: stammer, greiner og røtter. `r` er tykkelsen
     * i hvert punkt, `n` hvor mange sider, og `buk` gjør røret tykkere noen steder, som nede ved røttene.
     */
    ror(
        p: P3[],
        r: number[],
        n: number,
        f: string | Barkfarge,
        o: {
            ledd?: number;
            celle?: Celle | null;
            buk?: (y: number, a: number, t: number) => number;
            t?: number;
        } = {}
    ) {
        const { ledd = p.length * 2, celle = CE.bark, buk, t: slag = 0 } = o,
            k = new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q))),
            fra = this.p.length / 3,
            N = new T.Vector3(),
            B = new T.Vector3(),
            V = new T.Vector3(),
            tang = k.getTangent(0),
            forrige = tang.clone(),
            q = new T.Quaternion();
        N.set(1, 0, 0);
        if (Math.abs(tang.x) > 0.8) N.set(0, 0, 1);
        N.addScaledVector(tang, -N.dot(tang)).normalize();
        for (let i = 0; i <= ledd; i++) {
            const t = i / ledd,
                c = k.getPoint(t);
            tang.copy(k.getTangent(t));
            N.applyQuaternion(q.setFromUnitVectors(forrige, tang));
            forrige.copy(tang);
            B.crossVectors(tang, N);
            const u = t * (r.length - 1),
                j = Math.min(r.length - 2, Math.floor(u)),
                rad = r[j] + (r[j + 1] - r[j]) * (u - j);
            for (let s = 0; s <= n; s++) {
                const a = ((s % n) / n) * 6.283,
                    m = rad * (buk ? buk(c.y, a, t) : 1);
                V.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
                this.p.push(c.x + V.x * m, c.y + V.y * m, c.z + V.z * m);
                this.n.push(V.x, V.y, V.z);
                stilblanding(F.set(typeof f === 'function' ? f(c.y, a, t) : f));
                this.c.push(F.r, F.g, F.b);
                this.t.push(slag);
                this.uv.push(
                    ...(celle === null
                        ? HVITT
                        : iArket(celle, s % 2 ? 0.95 : 0.05, i % 2 ? 0.96 : 0.04))
                );
                this.k.push(0, 0);
            }
        }
        for (let i = 0; i < ledd; i++)
            for (let s = 0; s < n; s++) {
                const a = fra + i * (n + 1) + s,
                    b = a + n + 1;
                this.ix.push(a, a + 1, b, a + 1, b + 1, b);
            }
        return this;
    }
    /**
     * En bøyd flate med et blad fra arket: granens greiner, bregner og hengende mose. `p` er midtlinja,
     * `bred` halve bredden i hvert punkt, og `side` hvilken vei bredden går.
     */
    blad(
        p: P3[],
        bred: number[],
        side: P3,
        nor: P3,
        celle: Celle,
        f0: string | T.Color,
        f1: string | T.Color,
        o: { t?: number; staaende?: boolean; ferdig?: boolean } = {}
    ) {
        const fra = this.p.length / 3,
            m = p.length - 1;
        p.forEach((c, i) => {
            const u = i / m;
            for (const s of [-1, 1]) {
                this.p.push(
                    c[0] + side[0] * bred[i] * s,
                    c[1] + side[1] * bred[i] * s,
                    c[2] + side[2] * bred[i] * s
                );
                this.n.push(...nor);
                F.set(f0).lerp(F2.set(f1), u);
                if (!o.ferdig && o.t !== 1) stilblanding(F);
                this.c.push(F.r, F.g, F.b);
                this.t.push(o.t ?? 0);
                // Bregner står i arket med rota ned, greiner med rota til venstre.
                this.uv.push(
                    ...(o.staaende ? iArket(celle, (s + 1) / 2, u) : iArket(celle, u, (s + 1) / 2))
                );
                this.k.push(0, 0);
            }
        });
        for (let i = 0; i < m; i++) {
            const a = fra + i * 2;
            this.ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
        return this;
    }
    /** En ring med hengende granbar: smal øverst, vid nederst. */
    skjort(
        y: number,
        h: number,
        r0: number,
        r1: number,
        n: number,
        vri: number,
        inn: string,
        ut: string,
        t = 0,
        [mx, mz]: [number, number] = [0, 0]
    ) {
        const fra = this.p.length / 3;
        for (let i = 0; i <= n; i++) {
            const a = (i / n) * 6.283 + vri,
                sleng = i === n ? 0 : (tilf() - 0.5) * 0.16,
                c = Math.cos(a),
                s = Math.sin(a),
                r = r1 * (1 + (i % n === 0 ? 0 : sleng)),
                ned = y + (i % n === 0 ? 0 : sleng * h * 0.8);
            for (const [rr, yy, f, ny_] of [
                [r0, y + h, inn, 0.95],
                [r, ned, ut, 0.55],
            ] as const) {
                this.p.push(mx + c * rr, yy, mz + s * rr);
                const l = Math.hypot(1, ny_);
                this.n.push(c / l, ny_ / l, s / l);
                F.set(stilfarge(f));
                this.c.push(F.r, F.g, F.b);
                this.t.push(t);
                this.uv.push(...iArket(2, i % 2 ? 1 : 0, yy === y + h ? 1 : 0));
                this.k.push(0, 0);
            }
        }
        for (let i = 0; i < n; i++) {
            const a = fra + i * 2;
            this.ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
        return this;
    }
    geo() {
        const g = new T.BufferGeometry(),
            f = (l: number[], n: number) => new T.Float32BufferAttribute(l, n);
        g.setAttribute('position', f(this.p, 3));
        g.setAttribute('normal', f(this.n, 3));
        g.setAttribute('color', f(this.c, 3));
        g.setAttribute('tint', f(this.t, 1));
        g.setAttribute('uv', f(this.uv, 2));
        g.setAttribute('kort', f(this.k, 2));
        g.setIndex(this.ix);
        return g;
    }
}
export type Vekstmodell = Vekstbygg;
export const nyv = () => new Vekstbygg();
/** En grein eller stamme mellom to punkter. */
export const grein = (
    b: Bygg,
    a: P3,
    c: P3,
    r0: number,
    r1: number,
    n: number,
    f: string | ((x: number, y: number, z: number) => string),
    h = 1
) => {
    const A = new T.Vector3(...a),
        d = new T.Vector3(...c).sub(A),
        l = d.length(),
        g = new T.CylinderGeometry(r1, r0, l, n, h, true);
    g.translate(0, l / 2, 0);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
    g.translate(...a);
    return b.legg(g, f);
};
export type Dott = [x: number, y: number, z: number, r: number];
export type Farger = [mork: string, mellom: string, lys: string];
/** Fyller dotter med bladkort. Mørkt inni og under, lyst øverst, så krona får form. */
export const krone = (
    v: Vekstbygg,
    dotter: Dott[],
    /** Hvor mange kort hver dott får, eventuelt etter hvor stor den er. */
    per: number | ((r: number) => number),
    f: Farger,
    /** `stor` er størrelsen på kortet målt i dotten, `kort` er den samme i meter. */
    o: {
        celle?: Celle;
        stor?: number;
        kort?: number;
        t?: number;
        flat?: number;
        glatt?: number;
    } = {}
) => {
    const { celle = 0, stor = 0.72, kort, t = 2, flat = 0.85, glatt = 0.35 } = o,
        mid = dotter.reduce((a, d) => [a[0] + d[0], a[1] + d[1], a[2] + d[2]] as P3, [
            0, 0, 0,
        ] as P3),
        m = mid.map((q) => q / dotter.length) as P3,
        topp = Math.max(...dotter.map((d) => d[1] + d[3] * flat)),
        bunn = Math.min(...dotter.map((d) => d[1] - d[3] * flat));
    for (const [dx, dy, dz, r] of dotter) {
        const n = typeof per === 'number' ? per : per(r);
        for (let i = 0; i < n; i++) {
            const u = 1 - (2 * (i + 0.5)) / n,
                a = i * 2.39996 + tilf() * 0.7,
                q = Math.sqrt(1 - u * u),
                inn = 0.62 + tilf() * 0.24,
                ux = Math.cos(a) * q,
                uz = Math.sin(a) * q,
                x = dx + ux * r * inn,
                y = dy + u * r * inn * flat,
                z = dz + uz * r * inn;
            // Kort som ligger dypt inne i en annen dott, ses aldri.
            if (
                dotter.some(
                    (d) =>
                        d[3] !== r &&
                        Math.hypot(d[0] - x, (d[1] - y) / flat, d[2] - z) < d[3] * 0.42
                )
            )
                continue;
            const kx = x - m[0],
                ky = y - m[1] + 0.35,
                kz = z - m[2],
                kl = Math.hypot(kx, ky, kz) || 1,
                nx = ux * (1 - glatt) + (kx / kl) * glatt,
                ny_ = u * (1 - glatt) + (ky / kl) * glatt + 0.12,
                nz = uz * (1 - glatt) + (kz / kl) * glatt,
                nl = Math.hypot(nx, ny_, nz) || 1,
                h = klem((y - bunn) / (topp - bunn), 0, 1),
                k = klem(0.08 + h * 0.55 + u * 0.24 + (tilf() - 0.5) * 0.22, 0, 1);
            F.set(stilfarge(f[k < 0.5 ? 0 : 1], t === 1)).lerp(
                F2.set(stilfarge(f[k < 0.5 ? 1 : 2], t === 1)),
                k < 0.5 ? k * 2 : k * 2 - 1
            );
            v.kort(
                [x, y, z],
                [nx / nl, ny_ / nl, nz / nl],
                (kort ?? r * stor) * (0.82 + tilf() * 0.36),
                F,
                celle,
                tilf() * 6.283,
                t,
                1,
                true
            );
        }
    }
    return v;
};

/* ---------- trær ---------- */
const BARK = '#7a5a45',
    BARK2 = '#5d4336',
    { eik: EIK, ask: ASK, bjork: BJ, furu: FURU } = STIL.lauv;
/** Røttene bøyer av fra stammen, blir smalere utover og går ned i jorda, også der det skråner. */
const rotter = (b: Bygg, r: number, n: number, f: string) => {
    for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + tilf(),
            ut = (d: number, y: number): P3 => [Math.cos(a) * r * d, y, Math.sin(a) * r * d];
        grein(b, ut(1.32, r * 0.42), ut(0.42, r * 2.5), r * 0.36, r * 0.36, 4, f);
        grein(b, ut(3, -0.3), ut(1.22, r * 0.56), r * 0.12, r * 0.36, 3, f);
    }
};
/** Tre utgaver av løvtreet: rund eik, høy ask og bred gammel eik. */
export const lauvtre = (n: number) => {
    fro(500 + n);
    const b = ny(),
        v = nyv();
    if (n === 0) {
        grein(b, [0, -0.1, 0], [0.12, 1.5, 0.05], 0.3, 0.21, 7, BARK2);
        grein(b, [0.12, 1.45, 0.05], [0, 3.2, 0], 0.21, 0.12, 6, BARK);
        grein(b, [0.1, 1.9, 0], [1.15, 3, 0.3], 0.12, 0.06, 5, BARK);
        grein(b, [0.05, 2.1, 0], [-1, 3.1, -0.4], 0.12, 0.05, 5, BARK);
        rotter(b, 0.26, 4, BARK2);
        krone(
            v,
            [
                [0, 4.25, 0, 1.5],
                [1.25, 3.4, 0.35, 1.08],
                [-1.1, 3.5, -0.4, 1.12],
                [0.1, 3.3, -1.05, 0.98],
                [-0.1, 3.25, 1.1, 0.98],
            ],
            11,
            EIK
        );
    } else if (n === 1) {
        grein(b, [0, -0.1, 0], [-0.08, 2, 0], 0.25, 0.17, 7, BARK2);
        grein(b, [-0.08, 1.95, 0], [0.05, 4.4, 0], 0.17, 0.07, 6, BARK);
        grein(b, [-0.05, 2.4, 0], [0.8, 3.5, 0.2], 0.09, 0.04, 4, BARK);
        rotter(b, 0.21, 4, BARK2);
        krone(
            v,
            [
                [0, 3.1, 0, 1.22],
                [0.35, 4.2, 0.2, 1.18],
                [-0.35, 4.35, -0.25, 1.1],
                [0.05, 5.5, 0, 1.05],
                [0.75, 3.3, -0.4, 0.85],
                [-0.8, 3.25, 0.35, 0.85],
            ],
            9,
            ASK
        );
    } else {
        grein(b, [0, -0.1, 0], [0.1, 1.15, 0.1], 0.44, 0.34, 8, BARK2);
        for (const [x, y, z] of [
            [1.5, 2.7, 0.3],
            [-1.35, 2.8, 0.5],
            [0.2, 3.1, -1.35],
            [0.1, 3.4, 0.6],
        ] as P3[])
            grein(b, [0.1, 1.05, 0.1], [x, y, z], 0.21, 0.07, 6, BARK);
        rotter(b, 0.4, 6, BARK2);
        krone(
            v,
            [
                [0, 4, 0, 1.45],
                [1.65, 3.25, 0.3, 1.18],
                [-1.5, 3.35, 0.55, 1.2],
                [0.25, 3.4, -1.5, 1.15],
                [0.35, 3.1, 1.55, 1.02],
                [-0.9, 4, -0.8, 0.95],
            ],
            10,
            EIK,
            { flat: 0.72 }
        );
    }
    return v.fast(b, 0.42).geo();
};
export const bjork = (n: number) => {
    fro(520 + n);
    const b = ny(),
        v = nyv(),
        sk = n ? -0.35 : 0.3,
        nev = (_: number, y: number) =>
            Math.sin(y * 13.7 + n) + Math.sin(y * 5.3) > 1.12 || y < 0.32 ? '#4a4048' : '#f3eee9';
    grein(b, [0, -0.1, 0], [sk * 0.5, 2.1, 0], 0.155, 0.115, 6, nev, 9);
    grein(b, [sk * 0.5, 2.05, 0], [sk, 4.7, 0.05], 0.115, 0.04, 5, nev, 10);
    grein(b, [sk * 0.6, 2.5, 0], [sk * 0.6 + 0.75, 3.7, 0.2], 0.05, 0.02, 3, '#d8cdc8');
    grein(b, [sk * 0.7, 2.8, 0], [sk * 0.7 - 0.7, 3.9, -0.2], 0.05, 0.02, 3, '#d8cdc8');
    krone(
        v,
        [
            [sk, 5, 0, 0.72],
            [sk + 0.35, 4.2, 0.2, 0.78],
            [sk - 0.4, 4.05, -0.2, 0.78],
            [sk * 0.7 + 0.5, 3.3, 0.1, 0.62],
            [sk * 0.6 - 0.5, 3.15, 0.15, 0.6],
        ],
        8,
        BJ,
        { celle: 1, stor: 0.86 }
    );
    // Hengende kvister under krona.
    for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + tilf(),
            d = 0.55 + tilf() * 0.45;
        F.set(BJ[1]).lerp(F2.set(BJ[2]), tilf() * 0.5);
        v.kort(
            [sk * 0.7 + Math.cos(a) * d, 2.65 + tilf() * 0.7, Math.sin(a) * d],
            [Math.cos(a) * 0.8, 0.5, Math.sin(a) * 0.8],
            0.55,
            F,
            1,
            0,
            2,
            0.45
        );
    }
    return v.fast(b, 0.2).geo();
};
/** Kystfuru: skjev rød stamme som vinden har bøyd, og krona som flate skyer øverst. */
const FURUKRONE: Dott[][] = [
    [
        [1.15, 5.05, 0, 1.75],
        [2.6, 4.45, 0.5, 1.15],
        [-0.6, 4.3, -0.55, 1.2],
        [1.35, 4.15, -1.45, 0.95],
    ],
    [
        [-0.85, 6.05, 0.1, 1.6],
        [-2.2, 5.1, -0.5, 1.1],
        [0.75, 4.9, 0.55, 1.2],
        [-0.6, 3.9, 1.1, 0.8],
    ],
];
export const furu = (n: number) => {
    fro(530 + n);
    const b = ny(),
        v = nyv(),
        bark = (_: number, y: number) => (y < 1 ? '#6d4a3d' : y < 2.2 ? '#94583d' : '#c0764a'),
        s = n ? -1 : 1,
        H = n ? 5.4 : 4.4;
    grein(b, [0, -0.1, 0], [0.5 * s, 1.5, 0.05], 0.27, 0.2, 7, bark, 2);
    grein(b, [0.5 * s, 1.45, 0.05], [0.72 * s, H * 0.68, 0], 0.2, 0.14, 6, bark, 2);
    grein(b, [0.72 * s, H * 0.67, 0], [0.95 * s, H, 0], 0.14, 0.07, 5, bark);
    for (const [x, y, z] of FURUKRONE[n].slice(1))
        grein(b, [0.7 * s, y * 0.66, 0], [x * 0.9, y - 0.2, z * 0.9], 0.085, 0.04, 4, bark);
    rotter(b, 0.23, 4, '#6d4a3d');
    krone(v, FURUKRONE[n], 11, FURU, { celle: 1, flat: 0.26, stor: 0.66, glatt: 0.6 });
    return v.fast(b, 0.3).geo();
};
export const mellomFuru = (n: number) => {
    fro(630 + n);
    const b = ny(),
        v = nyv(),
        s = n ? -1 : 1;
    grein(b, [0, -0.1, 0], [0.5 * s, 1.5, 0], 0.27, 0.2, 4, '#7d5040');
    grein(b, [0.5 * s, 1.45, 0], [0.9 * s, n ? 5.4 : 4.4, 0], 0.2, 0.08, 4, '#b06c45');
    krone(v, FURUKRONE[n].slice(0, 3), 6, FURU, { celle: 1, flat: 0.26, stor: 0.86, glatt: 0.6 });
    return v.fast(b, 0.3).geo();
};
export const gran = (n: number) => {
    fro(540 + n);
    const b = ny(),
        v = nyv(),
        H = n === 1 ? 7.6 : 6.6,
        B = n === 1 ? 1.45 : 1.85,
        lag = n === 1 ? 9 : 8,
        sno = n === 2; // Oppe i fjellet ligger snøen på greinene.
    grein(b, [0, -0.1, 0], [0, H * 0.75, 0], 0.24, 0.05, 6, '#5e4233');
    rotter(b, 0.18, 3, '#53392d');
    for (let i = 0; i < lag; i++) {
        const t = i / (lag - 1),
            y = bland(0.85, H - 1.05, Math.pow(t, 0.88)),
            r = bland(B, 0.24, Math.pow(t, 0.92)) * (0.93 + tilf() * 0.14),
            h = bland(1.7, 1.15, t);
        F.set('#17443a').lerp(F2.set('#2f6b4a'), t);
        const inn = '#' + F.getHexString();
        F.set(sno ? '#8fb3bd' : '#337750').lerp(
            F2.set(sno ? '#f6f9ff' : '#8ec07a'),
            sno ? 0.35 + t : t * 0.8
        );
        v.skjort(y, h, r * 0.08, r, i < 3 ? 10 : 8, tilf() * 6, inn, '#' + F.getHexString());
    }
    return v.fast(b, 0.3).geo();
};
export const dodtre = (n: number) => {
    fro(560 + n);
    const b = ny(),
        sk = n ? 0.5 : -0.35;
    // Forkullet stamme med glør i sprekkene.
    const kull = (x: number, y: number, z: number) =>
            stoy(x * 5 + z * 4, y * 2.1 + n * 9) > 0.1 ? '#45343a' : '#35262c',
        // Midten og tykkelsen på stammen i høyden `y`.
        stamme = (y: number): [number, number, number] =>
            y < 1.7
                ? [jevn(y, -0.1, 1.7) * sk * 0.4, jevn(y, -0.1, 1.7) * 0.1, 0.32 - y * 0.058]
                : [
                      sk * (0.4 + 0.6 * jevn(y, 1.7, 3.4)),
                      0.1 - 0.2 * jevn(y, 1.7, 3.4),
                      0.22 - 0.13 * jevn(y, 1.7, 3.4),
                  ];
    // Smale sprekker som slynger seg oppover, med glør innerst.
    for (let i = 0; i < 7; i++) {
        const y0 = 0.1 + ((i * 0.618) % 1) * 1.9,
            l = 0.6 + tilf() * 0.8,
            a0 = i * 2.1 + n;
        for (const [bred, ut, farge] of [
            [0.062, 0.99, '*#e2501c'],
            [0.026, 1.03, '*#ffb95c'],
        ] as const) {
            const p: number[] = [],
                rad = (k: number, side: number) => {
                    const y = y0 + (k / 6) * l,
                        [x, z, r] = stamme(y),
                        a =
                            a0 +
                            Math.sin(k * 2.3 + i * 1.7) * 0.28 +
                            (side * bred * Math.sin((k / 6) * Math.PI)) / r;
                    return [x + Math.sin(a) * r * ut, y, z + Math.cos(a) * r * ut];
                };
            for (let k = 0; k < 6; k++)
                p.push(
                    ...rad(k, -1),
                    ...rad(k, 1),
                    ...rad(k + 1, 1),
                    ...rad(k, -1),
                    ...rad(k + 1, 1),
                    ...rad(k + 1, -1)
                );
            const g = new T.BufferGeometry();
            g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
            g.computeVertexNormals();
            b.legg(g, farge);
        }
    }
    grein(b, [0, -0.1, 0], [sk * 0.4, 1.7, 0.1], 0.32, 0.22, 7, kull, 5);
    grein(b, [sk * 0.4, 1.65, 0.1], [sk, 3.4, -0.1], 0.22, 0.09, 6, kull, 5);
    grein(b, [sk, 3.35, -0.1], [sk * 1.9, 4.5, 0.1], 0.09, 0.02, 4, '#46343a');
    rotter(b, 0.28, 5, '#33252b');
    for (let i = 0; i < 6; i++) {
        const y = 1.6 + i * 0.42,
            a = i * 2.2 + n,
            l = 1.25 - i * 0.12,
            x0 = sk * jevn(y, 0, 3.4),
            m: P3 = [x0 + Math.cos(a) * l * 0.6, y + 0.35, Math.sin(a) * l * 0.6];
        grein(b, [x0, y, 0], m, 0.085, 0.05, 4, '#40303a');
        grein(
            b,
            m,
            [x0 + Math.cos(a + 0.4) * l * 1.15, y + 1.05, Math.sin(a + 0.4) * l * 1.15],
            0.05,
            0.012,
            3,
            '#4a3840'
        );
    }
    return nyv().fast(b, 0.35).geo();
};
export const taaketre = (n: number) => {
    fro(580 + n);
    const b = ny(),
        v = nyv(),
        T1: Farger = n ? ['#4c3d8c', '#8f6fd0', '#f0b6e6'] : ['#35407f', '#6f7ad6', '#a9e6f2'],
        s = n ? 1 : -1;
    // En vridd stamme som deler seg, som om den har vokst mot noe den ikke fant.
    grein(b, [0, -0.1, 0], [0.42 * s, 1.1, 0.15], 0.36, 0.26, 7, '#40325e');
    grein(b, [0.42 * s, 1.05, 0.15], [-0.12 * s, 2.3, -0.1], 0.26, 0.18, 6, '#4a3a6c');
    grein(b, [-0.12 * s, 2.25, -0.1], [0.3 * s, 3.7, 0.1], 0.18, 0.08, 5, '#544378');
    grein(b, [0, 2, 0], [-1.35 * s, 3, 0.4], 0.12, 0.04, 5, '#4a3a6c');
    grein(b, [0, 2.4, 0], [1.3 * s, 3.3, -0.5], 0.11, 0.04, 5, '#4a3a6c');
    rotter(b, 0.33, 6, '#382c52');
    krone(
        v,
        [
            [0.3 * s, 4.25, 0.1, 1.35],
            [-1.4 * s, 3.35, 0.4, 0.98],
            [1.35 * s, 3.65, -0.5, 1.02],
        ],
        12,
        T1,
        { celle: 3, flat: 0.55, t: 0, stor: 0.78 }
    );
    // Lysende tråder og knopper som henger ned.
    for (let i = 0; i < 10; i++) {
        const a = i * 0.9,
            d = 0.7 + tilf() * 0.9,
            x = Math.cos(a) * d + 0.1 * s,
            z = Math.sin(a) * d,
            y = 2.5 + tilf() * 0.7;
        F.set(T1[2]);
        v.kort([x, y, z], [Math.cos(a), 0.3, Math.sin(a)], 0.62, F, 3, 0, -2, 0.22);
        if (i % 2) b.kule(0.07, n ? '*#ffc4f0' : '*#a8fff4', x, y - 0.55, z, 0, 0, 0, 1, 0);
    }
    return v.fast(b, 0.4).geo();
};
/* ---------- de samme trærne litt lenger unna ---------- */
export const mellomTre = (slag: 'lauv' | 'bjork' | 'taake', n: number) => {
    fro(600 + n);
    const b = ny(),
        v = nyv();
    if (slag === 'lauv') {
        grein(b, [0, -0.1, 0], [0, 3, 0], n === 2 ? 0.42 : 0.28, 0.14, 4, BARK);
        const d: Dott[][] = [
            [
                [0, 4.1, 0, 1.55],
                [1.1, 3.4, 0.3, 1.1],
                [-1.05, 3.45, -0.3, 1.15],
            ],
            [
                [0, 3.3, 0, 1.3],
                [0, 4.3, 0, 1.25],
                [0, 5.4, 0, 1.1],
            ],
            [
                [0, 3.95, 0, 1.45],
                [1.55, 3.3, 0.3, 1.25],
                [-1.45, 3.4, 0.3, 1.3],
            ],
        ];
        krone(v, d[n], 6, n === 1 ? ASK : EIK, { stor: 0.98, flat: n === 2 ? 0.72 : 0.85 });
    } else if (slag === 'bjork') {
        const sk = n ? -0.35 : 0.3;
        grein(b, [0, -0.1, 0], [sk, 4.4, 0], 0.15, 0.05, 4, '#e9e2de');
        krone(
            v,
            [
                [sk, 4.7, 0, 0.85],
                [sk, 3.7, 0, 1.02],
            ],
            6,
            BJ,
            { celle: 1, stor: 1.08 }
        );
    } else {
        const s = n ? 1 : -1;
        grein(b, [0, -0.1, 0], [0.1 * s, 3.6, 0], 0.33, 0.12, 4, '#4a3a6c');
        krone(
            v,
            [
                [0.3 * s, 4.2, 0.1, 1.4],
                [-1.35 * s, 3.35, 0.4, 1.02],
                [1.35 * s, 3.65, -0.5, 1.05],
            ],
            5,
            n ? ['#4c3d8c', '#8f6fd0', '#f0b6e6'] : ['#35407f', '#6f7ad6', '#a9e6f2'],
            { celle: 3, flat: 0.55, t: 0, stor: 1.05 }
        );
    }
    return v.fast(b, 0.42).geo();
};
export const mellomGran = (n: number) => {
    fro(620 + n);
    const v = nyv(),
        b = ny(),
        H = n === 1 ? 7.6 : 6.6,
        B = n === 1 ? 1.5 : 1.9,
        sno = n === 2;
    grein(b, [0, -0.1, 0], [0, 2, 0], 0.22, 0.16, 4, '#5e4233');
    for (let i = 0; i < 4; i++) {
        const t = i / 3;
        F.set('#17443a').lerp(F2.set('#2f6b4a'), t);
        const inn = '#' + F.getHexString();
        F.set(sno ? '#8fb3bd' : '#337750').lerp(
            F2.set(sno ? '#f6f9ff' : '#8ec07a'),
            sno ? 0.35 + t : t * 0.8
        );
        v.skjort(
            bland(0.9, H - 1.7, t),
            bland(2.6, 1.75, t),
            0.08,
            bland(B, 0.55, t),
            6,
            i,
            inn,
            '#' + F.getHexString()
        );
    }
    return v.fast(b, 0.3).geo();
};

/* ---------- stein og malm ---------- */
/** Fargen i et punkt, ut fra plassen og hvor mye flata vender opp. */
type Maling = (x: number, y: number, z: number, ny: number) => T.Color;
/** En hogd stein: en kule skåret av noen plan, så den får flater med myke kanter. */
export const berg = (
    b: Bygg,
    r: number,
    [x, y, z]: P3,
    [sx, sy, sz]: P3,
    f: string | Maling,
    detalj = 2,
    kutt = 9
) => {
    const g = new T.IcosahedronGeometry(1, detalj),
        p = g.attributes.position,
        n = g.attributes.normal,
        plan = Array.from({ length: kutt }, (_, i) => {
            const u = i === 0 ? 0.92 : 1 - 2 * tilf(),
                a = tilf() * 6.283,
                q = Math.sqrt(1 - u * u);
            return [Math.cos(a) * q, u, Math.sin(a) * q, 0.6 + tilf() * 0.24];
        }),
        V = new T.Vector3(),
        N = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
        V.fromBufferAttribute(p, i).normalize();
        N.copy(V);
        for (const [a, c, d, l] of plan) {
            const k = V.x * a + V.y * c + V.z * d - l;
            if (k <= 0) continue;
            V.x -= a * k;
            V.y -= c * k;
            V.z -= d * k;
            N.set(a, c, d);
        }
        p.setXYZ(i, V.x * r * sx + x, V.y * r * sy + y, V.z * r * sz + z);
        N.set(N.x / sx, N.y / sy, N.z / sz).normalize();
        n.setXYZ(i, N.x, N.y, N.z);
    }
    if (typeof f === 'string') return b.legg(g, f);
    // Hvert hjørne får sin egen farge, så mose og skygger glir over i hverandre.
    const l = b as unknown as { p: number[]; n: number[]; c: number[] },
        fra = l.c.length;
    b.legg(g, '#ffffff');
    for (let i = fra; i < l.c.length; i += 3) {
        const c = stilblanding(F.copy(f(l.p[i], l.p[i + 1], l.p[i + 2], l.n[i + 1])));
        l.c[i] *= c.r;
        l.c[i + 1] *= c.g;
        l.c[i + 2] *= c.b;
    }
    return b;
};
const GRAA = '#a5a0b0',
    MOSE = '#7d9a4c';
const FA = new T.Color(),
    FB = new T.Color();
/** Fra `a` til `b`, der `t` er 0-1. */
const mellom = (a: string | T.Color, b: string, t: number) =>
    FA.set(a).lerp(FB.set(b), Math.max(0, Math.min(1, t)));
/** Stein med mose på toppen, ujevn i kanten og lysest øverst. */
export const mosete =
    (graa: string, mork: string, hoyde: number): Maling =>
    (x, y, z, ny) => {
        const s = stoy(x * 1.9 + 3, z * 1.9),
            m = (y / hoyde - 0.7 - s * 0.3) * 4.5 + (ny - 0.5) * 0.9;
        mellom(mork, graa, 0.5 + stoy(x * 1.3, y * 2.4 + z) * 1.4 + ny * 0.25);
        return m > 0 ? mellom(FA, s > 0.05 ? MOSE : '#8fae58', m) : FA;
    };
export const stein = (d = 2) => {
    fro(11);
    const b = ny();
    berg(b, 1.05, [0, 0.42, 0], [1.25, 0.86, 1], mosete(GRAA, '#928da0', 1.1), d);
    berg(b, 0.55, [1.05, 0.22, 0.42], [1.1, 0.8, 1], mosete('#b4aebc', '#9a94a6', 0.62), d - 1, 7);
    berg(b, 0.36, [-0.98, 0.16, 0.55], [1, 0.8, 1.1], '#aba6b6', d - 1, 6);
    if (d > 1) berg(b, 0.2, [0.45, 0.08, 1.05], [1.2, 0.8, 1], '#b9b4c2', 0, 4);
    return b.geo(0.38);
};
/** Berg med årer: samme kropp, ulik farge og ulike krystaller. */
const malm = (
    n: number,
    a: string,
    b2: string,
    aarer: string[],
    antall: number,
    spiss: number,
    d: number
) => {
    fro(n);
    const b = ny(),
        f: Maling = (x, y, z) => mellom(b2, a, 0.5 + stoy(x * 1.4 + n, y * 2.2 + z) * 1.8);
    berg(b, 1, [0, 0.42, 0], [1.2, 0.95, 1], f, d);
    berg(b, 0.55, [0.92, 0.26, 0.35], [1, 0.9, 1], f, d - 1, 7);
    berg(b, 0.42, [-0.9, 0.2, 0.42], [1, 0.9, 1], f, d - 1, 6);
    for (let i = 0; i < antall; i++) {
        const v = (i / antall) * 6.283 + tilf() * 0.5,
            u = 0.12 + tilf() * 0.8,
            q = Math.sqrt(1 - u * u),
            // Stor nok til at du ser fra ti meters hold hva slags malm det er.
            s = 0.25 + tilf() * 0.13,
            [x, y, z] = [Math.cos(v) * q * 1.02, 0.4 + u * 0.72, Math.sin(v) * q * 0.82];
        for (let k = 0; k < (d > 1 ? 3 : 1); k++) {
            const g = new T.OctahedronGeometry(s * (1 - k * 0.22), 0);
            g.scale(0.62, spiss, 0.62);
            g.applyQuaternion(
                new T.Quaternion().setFromUnitVectors(
                    new T.Vector3(0, 1, 0),
                    new T.Vector3(
                        Math.cos(v) * q + (tilf() - 0.5) * 0.7,
                        u + 0.2,
                        Math.sin(v) * q + (tilf() - 0.5) * 0.7
                    ).normalize()
                )
            );
            b.legg(
                g,
                aarer[(i + k) % aarer.length],
                x + (tilf() - 0.5) * s * 1.6,
                y,
                z + (tilf() - 0.5) * s * 1.6
            );
        }
    }
    return b.geo(0.3);
};
export const kobberstein = (d = 2) =>
    malm(12, '#a497ad', '#8f829c', ['#ff9a4a', '#f07a34', '#5fdcb8'], 11, 1.05, d);
export const jernstein = (d = 2) =>
    malm(41, '#8b8399', '#777088', ['#c9553a', '#e8eff8', '#a8452f'], 11, 1, d);
export const varmestein = (d = 2) =>
    malm(42, '#4a2a30', '#382028', ['*#ff8a3c', '*#ffc24a', '*#ff5a2a'], 10, 1.3, d);
export const stjernemalm = (d = 2) =>
    malm(43, '#3f3560', '#332a52', ['*#9ffff0', '*#b8a4ff', '*#ffffff'], 9, 2.1, d);
export const edelsteinsaare = (d = 2) =>
    malm(44, '#6a6478', '#565064', ['*#ff5d8a', '*#58e08a', '*#5fb8ff'], 11, 1.05, d);
/** Steinen etter at malmen er hakket ut: den samme kroppen, men grå, lav og full av mørke hull. */
export const tomstein = (d = 2) => {
    fro(12);
    const b = ny();
    berg(b, 0.98, [0, 0.3, 0], [1.2, 0.74, 1], mosete('#8f8a99', '#7b7686', 1.4), d);
    berg(b, 0.55, [0.92, 0.2, 0.35], [1, 0.78, 1], '#827d8d', d - 1, 7);
    berg(b, 0.42, [-0.9, 0.16, 0.42], [1, 0.8, 1], '#827d8d', d - 1, 6);
    for (let i = 0; i < 6; i++) {
        const v = i * 1.05 + 0.3,
            u = 0.35 + (i % 3) * 0.22,
            q = Math.sqrt(1 - u * u);
        berg(
            b,
            0.2,
            [Math.cos(v) * q * 1.04, 0.3 + u * 0.66, Math.sin(v) * q * 0.88],
            [1, 0.8, 1],
            '#4b4656',
            0,
            i
        );
    }
    // Biter som falt av.
    for (let i = 0; i < (d > 1 ? 5 : 2); i++)
        berg(
            b,
            0.12 + tilf() * 0.08,
            [Math.cos(i * 1.4) * 1.35, 0.05, Math.sin(i * 1.4) * 1.2],
            [1.2, 0.8, 1],
            '#a19cab',
            0,
            i + 3
        );
    return b.geo(0.38);
};
export const leire = () => {
    fro(13);
    const b = ny().ror(1.25, 1.55, 0.14, 11, '#a9573c', 0, 0.04, 0);
    for (let i = 0; i < 7; i++)
        berg(
            b,
            0.3 + tilf() * 0.24,
            [Math.cos(i * 0.95) * 0.68, 0.16, Math.sin(i * 0.95) * 0.68],
            [1.15, 0.72, 1],
            i % 2 ? '#cf7450' : '#de9068',
            1,
            5
        );
    berg(b, 0.52, [0, 0.28, 0], [1.1, 0.85, 1], '#d9835c', 1, 5);
    return b.geo(0.25);
};
export const iskrystall = () => {
    fro(44);
    const b = ny();
    berg(b, 0.85, [0, 0.1, 0], [1.3, 0.5, 1.1], '#b5cfe6', 1, 6);
    for (let i = 0; i < 9; i++) {
        const v = i * 0.95,
            h = 0.7 + tilf() * 1.1,
            l = i === 0 ? 0 : 0.45,
            g = new T.CylinderGeometry(0.14, 0.2, h, 6, 1, true),
            k = new T.ConeGeometry(0.14, 0.3, 6, 1, true);
        k.translate(0, h / 2 + 0.15, 0);
        for (const q of [g, k]) {
            q.translate(0, h / 2, 0);
            q.applyQuaternion(
                new T.Quaternion().setFromUnitVectors(
                    new T.Vector3(0, 1, 0),
                    new T.Vector3(Math.cos(v) * l, 1, Math.sin(v) * l).normalize()
                )
            );
            b.legg(
                q,
                q === k ? '*#e8fbff' : i % 2 ? '*#8fdcff' : '*#b9eaff',
                Math.cos(v) * l * 0.7,
                0.1,
                Math.sin(v) * l * 0.7
            );
        }
    }
    return b.geo(0.1);
};

/* ---------- annet å hente ---------- */
export const silkesekk = () => {
    fro(45);
    const b = ny();
    grein(b, [0, -0.1, 0], [0.1, 1.6, 0], 0.24, 0.17, 6, '#5d4236');
    grein(b, [0.1, 1.55, 0], [-0.25, 2.8, 0.1], 0.17, 0.05, 5, '#6b4a3a');
    grein(b, [0.08, 1.7, 0], [1.05, 2.45, 0.1], 0.1, 0.04, 5, '#6b4a3a');
    grein(b, [0, 2, 0], [-0.8, 2.6, -0.4], 0.08, 0.03, 4, '#6b4a3a');
    rotter(b, 0.2, 4, '#50382e');
    for (const [x, y, z, s] of [
        [0.75, 1.5, 0.05, 0.42],
        [0.32, 1.15, 0.34, 0.3],
        [-0.34, 1.75, -0.14, 0.36],
        [-0.6, 1.9, -0.3, 0.2],
    ])
        b.kule(s, '*#f3ecff', x, y, z, 0, 0, 0, [0.78, 1.25, 0.78], 2).ror(
            0.012,
            0.03,
            0.8,
            3,
            '#ffffff',
            x,
            y + s + 0.25,
            z
        );
    for (let i = 0; i < 9; i++)
        grein(
            b,
            [Math.cos(i) * 0.95, 0.02, Math.sin(i) * 0.95],
            [0.1 + Math.cos(i * 2) * 0.15, 1.2 + tilf() * 1.2, Math.sin(i * 2) * 0.15],
            0.012,
            0.012,
            3,
            '#f4efff'
        );
    return nyv().fast(b, 0.25).geo();
};
export const drivtonne = () =>
    ny()
        .fas(0.03)
        .ror(0.36, 0.42, 0.55, 11, '#9a7350', 0.24, 0.41, -0.1, 0, 0.4, 1.5)
        .ror(0.42, 0.36, 0.55, 11, '#8d6846', -0.26, 0.37, 0.1, 0, 0.4, 1.5)
        .ror(0.435, 0.435, 0.08, 11, '#6a6478', 0.02, 0.39, 0, 0, 0.4, 1.5)
        .ror(0.385, 0.385, 0.07, 11, '#6a6478', 0.45, 0.42, -0.18, 0, 0.4, 1.5)
        .ror(0.385, 0.385, 0.07, 11, '#6a6478', -0.46, 0.36, 0.19, 0, 0.4, 1.5)
        .kule(0.1, GLO, 0.56, 0.44, -0.22, 0, 0, 0, 1, 1)
        .kule(0.36, '#e6d0a6', 0.6, 0, 0.4, 0, 0, 0, [1.5, 0.3, 1], 1)
        .kule(0.18, '#5f9a63', -0.6, 0.06, 0.34, 0, 0, 0, [1.9, 0.35, 1], 1)
        .geo();
/** Urtene du kan plukke lyser svakt om natta, så de skiller seg ut fra alt det andre grønne. */
export const urt = () => {
    fro(14);
    const v = nyv(),
        b = ny();
    for (let i = 0; i < 9; i++) {
        const a = i * 0.7,
            l = 0.34 + (i % 3) * 0.09;
        F.set(i % 2 ? '#3f9a62' : '#74c983');
        v.kort(
            [Math.cos(a) * l * 0.5, 0.2 + (i % 3) * 0.07, Math.sin(a) * l * 0.5],
            [Math.cos(a) * 0.6, 0.8, Math.sin(a) * 0.6],
            0.24,
            F,
            1,
            a,
            0
        );
    }
    for (let i = 0; i < 5; i++) {
        const a = i * 1.35 + 0.4,
            x = Math.cos(a) * 0.17,
            z = Math.sin(a) * 0.17,
            h = 0.58 + (i % 3) * 0.13;
        grein(b, [x * 0.4, 0, z * 0.4], [x, h, z], 0.018, 0.012, 3, '#5fae72');
        for (let k = 0; k < 4; k++)
            b.kule(
                0.062 - k * 0.009,
                k > 1 ? '*#f1d8ff' : '*#c08cff',
                x + (tilf() - 0.5) * 0.07,
                h - 0.12 + k * 0.075,
                z + (tilf() - 0.5) * 0.07,
                0,
                0,
                0,
                1,
                0
            );
    }
    return v.fast(b, 0.1).geo();
};
/** Hakket øksa lager: lyst trevirke med en mørk sprekk i midten. Åpner mot +z. */
export const hogghakk = () =>
    ny()
        .legg(new T.OctahedronGeometry(1), '#f4d7a2', 0, 0, 0)
        .boks(1.5, 0.16, 0.3, '#b98650', 0, 0, 0.8)
        .geo();
/* ---------- busker og undervegetasjon ---------- */
export const busk = (n = 0) => {
    fro(10 + n * 40);
    const v = nyv(),
        b = ny(),
        f: Farger = n === 1 ? ['#2f6336', '#5f9a44', '#a9cc62'] : ['#336f33', '#7db248', '#c6de6c'];
    krone(
        v,
        [
            [0, 0.5, 0, 0.62],
            [0.55, 0.36, 0.2, 0.44],
            [-0.5, 0.36, -0.12, 0.46],
        ],
        8,
        f,
        { stor: 0.86, t: n ? 0 : 2 }
    );
    if (n === 1)
        for (let i = 0; i < 9; i++) {
            const a = i * 2.4,
                d = 0.45 + tilf() * 0.35;
            b.kule(
                0.055,
                i % 3 ? '#e0483f' : '#ff7a6a',
                Math.cos(a) * d,
                0.45 + tilf() * 0.5,
                Math.sin(a) * d,
                0,
                0,
                0,
                1,
                0
            );
        }
    b.ror(0.05, 0.07, 0.4, 4, BARK2, 0, 0.12, 0);
    return v.fast(b, 0.1).geo();
};
/** Bregne: buede blader ut fra midten. */
export const bregne = (hoy = true, mork = '#2a6136', lys = '#7fb552') => {
    const p: number[] = [],
        n: number[] = [],
        c: number[] = [],
        t: number[] = [];
    fro(71);
    const blader = hoy ? 7 : 6;
    for (let i = 0; i < blader; i++) {
        const a = (i / blader) * 6.283 + tilf() * 0.4,
            l = 0.5 + tilf() * 0.26,
            h = 0.34 + tilf() * 0.18,
            ca = Math.cos(a),
            sa = Math.sin(a),
            ledd = hoy ? 3 : 2,
            pt = (k: number, s: number): P3 => {
                const q = k / ledd,
                    b = 0.13 * Math.sin(Math.min(1, q * 1.25 + 0.12) * Math.PI) * s,
                    r = l * q,
                    y = h * Math.sin(q * 2.35) - 0.02;
                return [ca * r - sa * b, y - Math.abs(b) * 0.35, sa * r + ca * b];
            };
        for (let k = 0; k < ledd; k++)
            for (const s of [-1, 1]) {
                const q = [pt(k, 0), pt(k + 1, 0), pt(k + 1, s), pt(k, s)],
                    ytre = k / ledd;
                for (const j of [0, 1, 2, 0, 2, 3]) {
                    p.push(...q[j]);
                    n.push(ca * 0.35, 0.93, sa * 0.35);
                    F.set(stilfarge(mork)).lerp(
                        F2.set(stilfarge(lys)),
                        klem(ytre + (j === 2 || j === 1 ? 0.25 : 0) + (s > 0 ? 0.1 : 0), 0, 1)
                    );
                    c.push(F.r, F.g, F.b);
                    t.push(0);
                }
            }
    }
    return flateGeo(p, n, c, t);
};
const flateGeo = (p: number[], n: number[], c: number[], t: number[]) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setAttribute('tint', new T.Float32BufferAttribute(t, 1));
    return g;
};
/** Strå som bøyer seg. Brukes til gress, siv og lyng. */
export const straa = (o: {
    n: number;
    h: [number, number];
    b: number;
    ut: number;
    heng: number;
    rot: string;
    topp: string;
    tint: number;
    ledd?: number;
    fro: number;
}) => {
    fro(o.fro);
    const p: number[] = [],
        n: number[] = [],
        c: number[] = [],
        t: number[] = [],
        A = new T.Color(o.tint ? o.rot : stilfarge(o.rot)),
        B = new T.Color(o.tint ? o.topp : stilfarge(o.topp)),
        ledd = o.ledd ?? 1;
    for (let i = 0; i < o.n; i++) {
        const a = i * 2.39996 + tilf() * 0.8,
            d = Math.sqrt((i + 0.5) / o.n) * o.ut,
            x = Math.cos(a * 1.7) * d,
            z = Math.sin(a * 1.7) * d,
            h = bland(o.h[0], o.h[1], tilf()),
            ux = Math.cos(a) * o.b,
            uz = Math.sin(a) * o.b,
            hx = -Math.sin(a) * o.heng * h,
            hz = Math.cos(a) * o.heng * h;
        for (let k = 0; k < ledd; k++) {
            const q0 = k / ledd,
                q1 = (k + 1) / ledd,
                y0 = q0 * h - (k ? 0 : 0.06),
                y1 = q1 * h,
                b0 = 1 - q0,
                b1 = 1 - q1,
                P = (q: number, y: number, b: number, s: number): P3 => [
                    x + hx * q * q + ux * b * s,
                    y,
                    z + hz * q * q + uz * b * s,
                ],
                tri: [P3, number][] = [
                    [P(q0, y0, b0, -1), q0],
                    [P(q0, y0, b0, 1), q0],
                    [P(q1, y1, b1, 1), q1],
                ];
            if (b1 > 0.01)
                tri.push([P(q0, y0, b0, -1), q0], [P(q1, y1, b1, 1), q1], [P(q1, y1, b1, -1), q1]);
            for (const [v, q] of tri) {
                p.push(...v);
                n.push(0, 1, 0);
                F.copy(A).lerp(B, q);
                c.push(F.r, F.g, F.b);
                t.push(o.tint);
            }
        }
    }
    return flateGeo(p, n, c, t);
};
/** Gresset er nesten hvitt og får fargen til bakken det står på. Lysere i toppen. */
export const gress = (hoy = true) =>
    straa({
        n: hoy ? 9 : 6,
        h: [0.2, 0.46],
        b: hoy ? 0.026 : 0.034,
        ut: 0.34,
        heng: 0.62,
        rot: '#8f938c',
        topp: '#ffffff',
        tint: 1,
        ledd: 2,
        fro: 61,
    });
/** Bregnene i Tåkelandet er fiolette. */
export const taakebregne = (hoy = true) => bregne(hoy, '#3d3a86', '#b48ae0');
/** Lenger unna: færre og bredere strå. */
export const gressUte = () =>
    straa({
        n: 4,
        h: [0.3, 0.5],
        b: 0.058,
        ut: 0.36,
        heng: 0.5,
        rot: '#8f938c',
        topp: '#ffffff',
        tint: 1,
        fro: 66,
    });
export const siv = () => {
    const g = straa({
        n: 9,
        h: [0.9, 1.5],
        b: 0.03,
        ut: 0.32,
        heng: 0.22,
        rot: '#4f7a3c',
        topp: '#b7cf6a',
        tint: 0,
        ledd: 2,
        fro: 62,
    });
    fro(63);
    const b = ny();
    for (let i = 0; i < 3; i++) {
        const a = i * 2.1,
            x = Math.cos(a) * 0.16,
            z = Math.sin(a) * 0.16,
            h = 1.15 + i * 0.13;
        b.ror(0.012, 0.014, h, 3, '#7f9a4c', x, h / 2, z).ror(
            0.04,
            0.04,
            0.24,
            5,
            '#7a4a2c',
            x,
            h,
            z
        );
    }
    return slaaSammen(g, b.geo(0));
};
const slaaSammen = (a: T.BufferGeometry, b: T.BufferGeometry) => {
    const g = new T.BufferGeometry();
    for (const [k, n] of [
        ['position', 3],
        ['normal', 3],
        ['color', 3],
        ['tint', 1],
    ] as const)
        g.setAttribute(
            k,
            new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], n)
        );
    return g;
};
export const lyng = () => {
    const g = straa({
        n: 10,
        h: [0.2, 0.42],
        b: 0.035,
        ut: 0.26,
        heng: 0.3,
        rot: '#4d6b45',
        topp: '#c884c4',
        tint: 0,
        fro: 64,
    });
    return g;
};
export const kveke = () =>
    straa({
        n: 8,
        h: [0.3, 0.75],
        b: 0.03,
        ut: 0.28,
        heng: 0.35,
        rot: '#8f7a4e',
        topp: '#f0dc9a',
        tint: 0,
        fro: 65,
    });
/** Vannliljer: flate blader med et hakk, og én blomst. */
export const vannlilje = () => {
    fro(74);
    const p: number[] = [],
        n: number[] = [],
        c: number[] = [],
        t: number[] = [],
        tri = (a: P3, b: P3, d: P3, f: string, tint = 0) => {
            F.set(stilfarge(f));
            for (const u of [a, b, d]) {
                p.push(...u);
                n.push(0, 1, 0);
                c.push(F.r, F.g, F.b);
                t.push(tint);
            }
        };
    for (const [x, z, r, f] of [
        [0, 0, 0.42, '#5fa84a'],
        [0.72, 0.3, 0.32, '#77b953'],
        [-0.4, 0.66, 0.36, '#4d9447'],
        [0.25, -0.7, 0.26, '#8cc45a'],
    ] as [number, number, number, string][]) {
        const a0 = tilf() * 6;
        for (let i = 0; i < 7; i++) {
            const a = a0 + 0.25 + (i / 7) * 5.8,
                b = a0 + 0.25 + ((i + 1) / 7) * 5.8;
            tri(
                [x, 0.02, z],
                [x + Math.cos(b) * r, 0.045, z + Math.sin(b) * r],
                [x + Math.cos(a) * r, 0.045, z + Math.sin(a) * r],
                f
            );
        }
    }
    for (const [m, r, h, f] of [
        [7, 0.2, 0.1, '#ffd9ec'],
        [5, 0.12, 0.17, '#fff3f8'],
    ] as [number, number, number, string][])
        for (let i = 0; i < m; i++) {
            const a = (i / m) * 6.283 + h * 9,
                w = 0.32;
            tri(
                [0.05, 0.06, 0.05],
                [
                    0.05 + Math.cos(a - w) * r * 0.75,
                    0.06 + h * 0.7,
                    0.05 + Math.sin(a - w) * r * 0.75,
                ],
                [0.05 + Math.cos(a) * r, 0.06 + h, 0.05 + Math.sin(a) * r],
                f
            );
            tri(
                [0.05, 0.06, 0.05],
                [0.05 + Math.cos(a) * r, 0.06 + h, 0.05 + Math.sin(a) * r],
                [
                    0.05 + Math.cos(a + w) * r * 0.75,
                    0.06 + h * 0.7,
                    0.05 + Math.sin(a + w) * r * 0.75,
                ],
                f
            );
        }
    return flateGeo(p, n, c, t);
};
/** Klatreplante som henger ned langs en bergvegg: tett øverst, tynne skudd nederst. */
export const ranke = (hoy = true) => {
    fro(73);
    const v = nyv(),
        b = ny(),
        n = hoy ? 8 : 5;
    for (let i = 0; i < 3; i++) {
        const x0 = (i - 1) * 0.5 + (tilf() - 0.5) * 0.3,
            lang = 1.7 + tilf() * 2.1,
            ledd = (q: number): P3 => [
                x0 * (1 - q * 0.25) + Math.sin(q * 4 + i * 2) * 0.12,
                0.35 - q * lang,
                0.08,
            ];
        grein(b, ledd(0), ledd(0.95), 0.018, 0.008, 3, '#56683a');
        for (let k = 0; k < n; k++) {
            const q = (k + tilf() * 0.5) / n,
                [x, y] = ledd(q);
            F.set('#2f6636').lerp(F2.set('#93bd58'), klem(q * 0.55 + tilf() * 0.4, 0, 1));
            v.kort(
                [x + (tilf() - 0.5) * 0.3 * (1 - q), y, 0.14 + tilf() * 0.1],
                [(tilf() - 0.5) * 0.5, 0.45, 0.8],
                (0.36 - q * 0.2) * (hoy ? 1 : 1.35),
                F,
                1,
                tilf() * 6.283,
                0
            );
        }
    }
    return v.fast(b, 0.1).geo();
};
/** Blomst med kronblader. Fargen kommer fra enga den står i. */
export const blomst = (hoy = true) => {
    fro(16);
    const b = ny();
    for (const [x, z, h, s] of [
        [0, 0, 0.46, 1],
        [0.17, 0.1, 0.34, 0.8],
        [-0.13, 0.15, 0.38, 0.85],
    ]) {
        b.legg(
            new T.PlaneGeometry(0.03, h),
            '#5f9a44',
            x * 0.75,
            h / 2,
            z * 0.75,
            z * 0.5,
            x * 9,
            -x * 0.5
        );
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * 6.283;
            if (!hoy) {
                // Ett kronblad er én trekant på svake maskiner.
                const g = new T.BufferGeometry(),
                    l = 0.15 * s,
                    v = 0.48;
                g.setAttribute(
                    'position',
                    new T.Float32BufferAttribute(
                        [
                            [0, 0, 0],
                            [Math.cos(a + v) * l, 0.045, Math.sin(a + v) * l],
                            [Math.cos(a - v) * l, 0.045, Math.sin(a - v) * l],
                        ].flat(),
                        3
                    )
                );
                g.computeVertexNormals();
                b.legg(g, '!#ffffff', x, h, z);
                continue;
            }
            const g = new T.PlaneGeometry(1, 1),
                q = g.attributes.position;
            // Et kronblad er en firkant på skrå: smalt innerst og bredt ytterst.
            q.setXYZ(0, 0.01, 0, 0);
            q.setXYZ(1, 0.09 * s, 0.055 * s, 0);
            q.setXYZ(2, 0.09 * s, -0.055 * s, 0);
            q.setXYZ(3, 0.16 * s, 0, 0);
            g.rotateX(-Math.PI / 2);
            g.rotateZ(0.32);
            g.rotateY(a);
            b.legg(g, '!#ffffff', x, h, z);
        }
        b.legg(new T.ConeGeometry(0.036 * s, 0.03, 4, 1, true), '#ffd75e', x, h + 0.02, z);
    }
    return b.geo(0);
};
/** Et kålhode i åkeren: brede blader rundt et lyst hode. */
export const kaal = (hoy = true) => {
    fro(31);
    return krone(nyv(), [[0, 0.2, 0, 0.27]], hoy ? 13 : 8, ['#2f6e3e', '#6cab50', '#c4dc8c'], {
        stor: hoy ? 0.78 : 0.95,
        t: 0,
        flat: 0.75,
    }).geo();
};
/** En flekk med blomster sett langveisfra: bare kronblader som ligger flatt og fanger øyet. */
export const blomsterflekk = (n: number) => {
    fro(161);
    const b = ny();
    for (let i = 0; i < n; i++) {
        const a = i * 2.4 + tilf(),
            d = 0.5 + Math.sqrt(i / n) * 1.9,
            s = 0.17 + tilf() * 0.12;
        b.legg(
            // På spissen og på skrå, ellers ser de ut som papirlapper.
            new T.PlaneGeometry(s, s).rotateZ(0.785).rotateX(-0.75 - tilf() * 0.5),
            '!#ffffff',
            Math.cos(a) * d,
            0.4 + tilf() * 0.12,
            Math.sin(a) * d,
            0,
            a
        );
    }
    return b.geo(0);
};
export const sopp = () => {
    fro(17);
    const b = ny();
    for (const [x, z, h, r, f] of [
        [0, 0, 0.26, 0.17, '#d8483c'],
        [0.2, 0.09, 0.16, 0.11, '#e2604c'],
        [-0.13, 0.16, 0.12, 0.08, '#d8483c'],
    ] as [number, number, number, number, string][]) {
        b.ror(0.03, 0.045, h, 4, '#f4ead8', x, h / 2, z);
        b.legg(
            new T.SphereGeometry(r, 8, 3, 0, 6.3, 0, 1.65),
            f,
            x,
            h - r * 0.25,
            z,
            0,
            0,
            0,
            [1, 0.82, 1]
        );
        for (let i = 0; i < (x ? 0 : 4); i++)
            b.legg(
                new T.OctahedronGeometry(r * 0.17, 0),
                '#fff6e6',
                x + Math.cos(i * 1.6) * r * 0.6,
                h + r * 0.36,
                z + Math.sin(i * 1.6) * r * 0.6,
                0,
                0,
                0,
                [1, 0.5, 1]
            );
    }
    return b.geo(0.2);
};
/** Glødende sopp i Tåkelandet. */
export const lyssopp = () => {
    fro(18);
    const b = ny();
    for (const [x, z, h, r] of [
        [0, 0, 0.5, 0.24],
        [0.28, 0.1, 0.32, 0.16],
        [-0.2, 0.2, 0.22, 0.12],
        [0.05, -0.28, 0.17, 0.09],
    ]) {
        b.legg(new T.CylinderGeometry(0.03, 0.05, h, 4, 1, true), '#cfc2ee', x, h / 2, z);
        b.legg(
            new T.SphereGeometry(r, r > 0.2 ? 8 : 6, r > 0.2 ? 3 : 2, 0, 6.3, 0, 1.6),
            '*#7fe6e0',
            x,
            h - r * 0.2,
            z,
            0,
            0,
            0,
            [1, 0.72, 1]
        );
    }
    return b.geo(0.15);
};
export const stokk = () => {
    fro(19);
    const b = ny();
    b.legg(
        new T.CylinderGeometry(0.24, 0.29, 3.1, 9, 4),
        (x, y, z) =>
            y > 0.34 + stoy(x * 2, z * 3) * 0.12
                ? MOSE
                : stoy(x * 4, y * 5) > 0
                  ? '#6b4c39'
                  : '#5b4031',
        0,
        0.2,
        0,
        0,
        0,
        1.55
    );
    b.ror(0.235, 0.235, 0.02, 9, '#d3a873', 1.56, 0.24, 0, 0, 0, 1.55);
    grein(b, [-0.5, 0.35, 0], [-0.8, 0.85, 0.35], 0.07, 0.03, 4, '#5b4031');
    for (let i = 0; i < 4; i++)
        b.legg(
            new T.SphereGeometry(0.1, 6, 4, 0, 6.3, 0, 1.6),
            '#e9a86a',
            0.2 + i * 0.22,
            0.36 + (i % 2) * 0.05,
            0.2,
            0.7,
            0,
            0,
            [1, 0.5, 1]
        );
    return b.geo(0.4);
};
export const smaastein = () => {
    fro(20);
    const b = ny();
    for (let i = 0; i < 5; i++)
        berg(
            b,
            0.09 + tilf() * 0.14,
            [Math.cos(i * 1.9) * 0.42, 0.04, Math.sin(i * 1.9) * 0.42],
            [1.2, 0.7, 1],
            i % 2 ? '#a9a4b2' : '#8f8a9c',
            0,
            4
        );
    return b.geo(0.3);
};
/** Aske og glør i Ildlandet. */
export const glor = () => {
    fro(21);
    const b = ny();
    for (let i = 0; i < 4; i++)
        berg(
            b,
            0.14 + tilf() * 0.2,
            [Math.cos(i * 1.9) * 0.4, 0.04, Math.sin(i * 1.9) * 0.4],
            [1.1, 0.9, 1],
            i % 2 ? '#3a262c' : '#4a3036',
            0,
            5
        );
    for (let i = 0; i < 5; i++)
        b.kule(
            0.05,
            '*#ff7a2a',
            Math.cos(i * 1.3 + 1) * 0.3,
            0.06,
            Math.sin(i * 1.3 + 1) * 0.3,
            0,
            0,
            0,
            [1.4, 0.5, 1],
            0
        );
    return b.geo(0.2);
};
export const skjell = () => {
    fro(22);
    const b = ny();
    b.legg(
        new T.SphereGeometry(0.12, 7, 4, 0, 6.3, 0, 1.5),
        '#ffd9c4',
        0,
        0,
        0,
        0.3,
        0,
        0,
        [1, 0.6, 1.1]
    );
    b.legg(
        new T.SphereGeometry(0.08, 7, 4, 0, 6.3, 0, 1.5),
        '#fff1e6',
        0.28,
        0,
        0.12,
        0,
        0,
        0.4,
        [1, 0.6, 1.2]
    );
    b.kule(0.3, '#5d8a4e', -0.3, 0, 0.1, 0, 0.6, 0, [1.7, 0.12, 0.6], 1);
    b.kule(0.2, '#7a9a4e', -0.12, 0.01, 0.3, 0, -0.5, 0, [1.7, 0.12, 0.5], 1);
    return b.geo(0.1);
};
