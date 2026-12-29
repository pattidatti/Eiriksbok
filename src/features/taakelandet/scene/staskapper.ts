// Kappene og glidevingene i samlingen. Kappa henger fra nakken i nullpunktet, og ryggen er mot -z.
// Vingen holdes i bøylen i nullpunktet, med forkanten mot +z.

import * as T from 'three';
import { klem } from '../regler/tall';
import { ny, tilf, type Bygg } from './bygg';
import { GROV, ball, lokk, ring, slange, stang } from './former';
import { TAU, antall, blomst, bregne, fjaer, lav, mose, sopp, stein, type V3 } from './stasform';

const TRE = '#9a6a42',
    LAER2 = '#5c3b28',
    GULL = '#f2c04e',
    LIN = '#f6e9c8';

/** Et rutenett av tøy der fargen velges etter hvor i tøyet du er, 0 til 1 begge veier. */
const duk = (
    b: Bygg,
    nu: number,
    nv: number,
    form: (u: number, v: number) => V3,
    farge: (u: number, v: number) => string
) => {
    if (GROV.paa) {
        nu = Math.max(3, Math.round(nu * 0.5));
        nv = Math.max(2, Math.round(nv * 0.55));
    }
    const p: number[] = [],
        ix: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...form(i / nu, j / nv));
    for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
            const a = j * (nu + 1) + i,
                c = a + nu + 1;
            ix.push(a, c, a + 1, a + 1, c, c + 1);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    let k = 0;
    return b.legg(g, () => {
        const rute = Math.floor(k++ / 2);
        return farge(((rute % nu) + 0.5) / nu, (Math.floor(rute / nu) + 0.5) / nv);
    });
};

/* ---------- kappene ---------- */
type Kappesnitt = {
    nu?: number;
    nv?: number;
    l?: number;
    fold?: number;
    vid?: number;
    kant?: (u: number) => number;
};
/** Plassen til et punkt i kappa. Den er smal i nakken og vid nederst, og faller i folder. */
const snitt =
    ({ l = 1, fold = 0.028, vid = 1, kant }: Kappesnitt) =>
    (u: number, v: number): V3 => {
        const a = (u - 0.5) * (2.1 + 0.55 * v),
            r = 0.155 + 0.25 * vid * Math.pow(v, 0.85) + fold * v * Math.sin(u * 28),
            fald = kant ? kant(u) * klem((v - 0.8) * 5, 0, 1) : 0;
        return [-Math.sin(a) * r * 1.22, 0.02 - v * l + fald, 0.05 - Math.cos(a) * r];
    };
const kappen = (b: Bygg, k: Kappesnitt, farge: (u: number, v: number) => string) =>
    duk(b, k.nu ?? 20, k.nv ?? 9, snitt(k), farge);
const krage = (b: Bygg, f: string, tykk = 0.036, spenne = GULL) => {
    ring(b, 0.13, tykk, f, TAU, 14, 0, 0.0, 0.012, Math.PI / 2, 0, 0, [1.12, 0.97, 1]);
    return ball(b, 0.034, spenne, 0, -0.012, 0.142, 0, 0, 0, [1, 1, 0.6], 2);
};
/** Tykk pels rundt halsen. */
const pelskrage = (b: Bygg, f: string, f2: string, prikk = '') => {
    for (let i = 0; i < antall(18, 0.6); i++) {
        const a = (i / antall(18, 0.6)) * TAU,
            bak = Math.max(0, -Math.cos(a));
        ball(
            b,
            0.05 + bak * 0.028,
            i % 2 ? f : f2,
            Math.sin(a) * (0.15 + bak * 0.02),
            0.005 + bak * 0.02,
            Math.cos(a) * 0.13 + 0.01,
            0,
            a,
            0,
            [1, 1.1, 0.9],
            1
        );
        if (prikk && !GROV.paa && i % 2)
            ball(
                b,
                0.013,
                prikk,
                Math.sin(a) * (0.2 + bak * 0.045),
                0.0,
                Math.cos(a) * (0.18 + bak * 0.03) + 0.01,
                0,
                0,
                0,
                [1, 1.6, 1],
                0
            );
    }
};

/** Et punkt litt utenpå tøyet. Uten dette stikker foldene tvers gjennom stjernene. */
const utenpaa = (p: (u: number, v: number) => V3, u: number, v: number, o: number): V3 => {
    const a = new T.Vector3(...p(u + 0.02, v)).sub(new T.Vector3(...p(u - 0.02, v))),
        c = new T.Vector3(...p(u, v + 0.02)).sub(new T.Vector3(...p(u, v - 0.02))),
        q = new T.Vector3(...p(u, v)),
        n = a.cross(c).normalize();
    if (n.x * q.x + n.z * q.z < 0) n.negate();
    return q.addScaledVector(n, o).toArray();
};
const gullkappe = () => {
    const b = ny(),
        F = ['#f5bd32', '#e9a823', '#ffd254'];
    kappen(b, {}, (u, v) => {
        if (v > 0.9) return '#8e2740';
        if (v > 0.78 && v < 0.89) return Math.floor(u * 40) % 2 ? '#fff0b8' : '#b87a1e';
        // Broderte ruter i gull på gull.
        return (Math.floor(u * 10) + Math.floor(v * 9)) % 4 === 0
            ? '#fff0a0'
            : F[Math.floor(u * 20) % 3];
    });
    pelskrage(b, '#fffaf0', '#f3e6d2', '#2a2230');
    return ball(b, 0.04, '#e0344a', 0, -0.03, 0.165, 0, 0, 0, [1, 1, 0.6], 2);
};
const rimkappe = () => {
    const b = ny(),
        k: Kappesnitt = { kant: (u) => 0.035 * Math.sin(u * 40) };
    kappen(b, k, (u, v) => {
        const s = Math.sin(u * 28);
        if (v > 0.82) return s > 0 ? '#ffffff' : '#e2f6ff';
        return v > 0.55 ? (s > 0 ? '#c4ecfb' : '#a5dcf3') : s > 0 ? '#8fcdea' : '#73b6dd';
    });
    // Istapper i kanten og rimkrystaller i tøyet.
    const p = snitt(k);
    for (let i = 0; i < antall(17, 0.6); i++) {
        const u = (i + 0.5) / antall(17, 0.6),
            [x, y, z] = p(u, 0.99);
        lokk(
            b,
            0.018,
            0.09 + (i % 3) * 0.045,
            i % 2 ? '*#dff6ff' : '#f6fdff',
            x,
            y + 0.01,
            z,
            Math.PI
        );
    }
    for (let i = 0; i < antall(12); i++) {
        const [x, y, z] = utenpaa(
            p,
            0.1 + ((i * 0.618) % 1) * 0.8,
            0.25 + ((i * 0.37) % 1) * 0.5,
            0.014
        );
        for (let q = 0; q < 3; q++)
            b.legg(
                new T.BoxGeometry(0.007, 0.062, 0.007),
                '*#ffffff',
                x,
                y,
                z,
                0,
                Math.atan2(x, z),
                (q * Math.PI) / 3
            );
    }
    pelskrage(b, '#ffffff', '#dfeefa');
    return ball(b, 0.036, '*#8fe6ff', 0, -0.025, 0.165, 0, 0, 0, [1, 1, 0.6], 1);
};
const glokappe = () => {
    const b = ny(),
        k: Kappesnitt = {
            nv: 11,
            kant: (u) => 0.05 * Math.sin(u * 33) + 0.04 * Math.sin(u * 71 + 1),
        };
    kappen(b, k, (u, v) => {
        // Øverst er den svart som kull. Nederst brenner den ennå.
        const h = v + 0.1 * Math.sin(u * 19) + 0.05 * Math.sin(u * 47);
        return h > 0.93
            ? '*#ffe08a'
            : h > 0.8
              ? '*#ff9a3a'
              : h > 0.66
                ? '*#e8502a'
                : h > 0.52
                  ? '#a8301f'
                  : Math.sin(u * 28) > 0
                    ? '#4a2a2c'
                    : '#38202a';
    });
    const p = snitt(k);
    for (let i = 0; i < antall(10); i++) {
        const u = 0.08 + ((i * 0.618) % 1) * 0.84,
            a = p(u, 0.36),
            c = p(u + 0.03 * Math.sin(i * 5), 0.62);
        stang(
            b,
            [a[0] * 1.03, a[1], a[2] * 1.03 - 0.006],
            [c[0] * 1.03, c[1], c[2] * 1.03 - 0.006],
            0.004,
            0.009,
            '*#ff7a34',
            3
        );
    }
    // Krage av svarte skjell.
    for (let i = 0; i < antall(15, 0.7); i++) {
        const a = 0.75 + (i / (antall(15, 0.7) - 1)) * (TAU - 1.5);
        fjaer(
            b,
            [Math.sin(a) * 0.12, 0.0, Math.cos(a) * 0.11],
            [Math.sin(a), 0.75, Math.cos(a)],
            [Math.sin(a), -0.5, Math.cos(a)],
            0.13,
            0.045,
            i % 2 ? '#3a2630' : '#2c1c26',
            '#e8502a',
            0,
            0.2
        );
    }
    return krage(b, '#2c1c26', 0.03, '*#ffb04a');
};
const mosekappe = () => {
    const b = ny(),
        G = ['#5f8a38', '#6f9a3f', '#7fa845', '#547c34', '#8cb552'],
        k: Kappesnitt = {
            fold: 0.035,
            kant: (u) => 0.04 * Math.sin(u * 22) + 0.03 * Math.sin(u * 53),
        },
        p = snitt(k);
    kappen(
        b,
        k,
        (u, v) =>
            G[Math.abs(Math.floor(Math.sin(u * 17) * 2.2 + Math.cos(v * 13 + u * 6) * 2.2)) % 5]
    );
    // Tuer som stikker ut, bregner, sopp og blomster som har slått rot.
    for (let i = 0; i < antall(26, 0.5); i++) {
        const [x, y, z] = p(0.05 + ((i * 0.618) % 1) * 0.9, 0.06 + ((i * 0.381) % 1) * 0.86);
        ball(
            b,
            0.05 + tilf() * 0.026,
            G[i % 5],
            x * 1.02,
            y,
            z * 1.02,
            0,
            Math.atan2(x, z),
            0,
            [1.2, 0.9, 0.42],
            1
        );
    }
    for (const [u, v, l] of [
        [0.22, 0.3, 0.22],
        [0.78, 0.34, 0.24],
        [0.35, 0.7, 0.2],
        [0.68, 0.74, 0.22],
    ]) {
        const [x, y, z] = p(u, v);
        bregne(b, [x, y, z], [x * 1.6, 0.35, z * 1.4], l);
    }
    for (const [u, v, s] of [
        [0.14, 0.62, 0.11],
        [0.88, 0.58, 0.1],
        [0.84, 0.66, 0.075],
    ]) {
        const [x, y, z] = p(u, v);
        sopp(b, x, y, z, s, '#e0a24a', '', z > 0 ? 0.5 : -0.5, -Math.sign(x) * 0.8);
    }
    for (let i = 0; i < antall(9); i++) {
        const [x, y, z] = p(0.07 + ((i * 0.618 + 0.2) % 1) * 0.86, 0.2 + ((i * 0.27) % 1) * 0.7);
        blomst(b, [x * 1.05, y, z * 1.05], [x, 0.25, z], 0.027, 5, i % 3 ? '#fff6fb' : '#ffd9e8');
    }
    for (let i = 0; i < antall(9); i++) {
        const [x, y, z] = p((i + 0.5) / 9, 0.97);
        lav(b, x, y + 0.02, z, 0.15, 0.07, '#a9b98a', 3);
    }
    for (let i = 0; i < antall(12); i++) {
        const a = 0.6 + (i / 11) * (TAU - 1.2);
        mose(b, Math.sin(a) * 0.15, 0.01, Math.cos(a) * 0.13 + 0.01, 0.058, G[i % 5]);
    }
    return stein(b, 0, -0.02, 0.15, 0.036, '#b3adbd');
};
const slorkappe = () => {
    const b = ny(),
        k: Kappesnitt = { nu: 26, nv: 10, fold: 0.03, l: 1.02 },
        p = snitt(k);
    kappen(b, k, (u, v) => {
        // Striper av vann i ulik lengde, hvitere jo lenger ned det faller.
        const s = Math.sin(Math.floor(u * 26) * 12.9898) * 43758.5453,
            q = s - Math.floor(s),
            w = v + q * 0.5;
        return w > 1.02
            ? '#ffffff'
            : w > 0.78
              ? '#d8f3fb'
              : q > 0.62
                ? '#a9e0f0'
                : q > 0.3
                  ? '#6fc4de'
                  : '#4fabd0';
    });
    // Skum nederst, og dråper som spretter.
    for (let i = 0; i < antall(24, 0.5); i++) {
        const [x, y, z] = p((i + 0.5) / 24, 0.985);
        ball(
            b,
            0.03 + tilf() * 0.026,
            i % 3 ? '#ffffff' : '#d8f3fb',
            x * 1.02,
            y + tilf() * 0.035,
            z * 1.02,
            0,
            0,
            0,
            [1.1, 0.9, 1],
            1
        );
    }
    for (let i = 0; i < antall(10); i++) {
        const [x, y, z] = p(((i * 0.618) % 1) * 0.9 + 0.05, 0.93);
        ball(
            b,
            0.011 + tilf() * 0.008,
            '*#c8f2ff',
            x * 1.2,
            y + 0.04 + tilf() * 0.1,
            z * 1.2,
            0,
            0,
            0,
            [1, 1.3, 1],
            0
        );
    }
    // Steinene vannet renner over.
    for (let i = 0; i < antall(13, 0.7); i++) {
        const a = 0.55 + (i / (antall(13, 0.7) - 1)) * (TAU - 1.1);
        stein(
            b,
            Math.sin(a) * 0.15,
            0.005 + (i % 2) * 0.012,
            Math.cos(a) * 0.13 + 0.01,
            0.045 + (i % 3) * 0.007,
            i % 2 ? '#8d879f' : '#a49db4'
        );
        if (i % 3 === 1) mose(b, Math.sin(a) * 0.155, 0.045, Math.cos(a) * 0.135 + 0.01, 0.032);
    }
    return ball(b, 0.036, '*#a9eaff', 0, -0.022, 0.155, 0, 0, 0, [1, 1, 0.7], 2);
};
const fillerye = () => {
    const b = ny(),
        F = [
            '#c8503a',
            '#f3e2bd',
            '#3f7fae',
            '#e8a83c',
            '#6d9a4a',
            '#f3e2bd',
            '#8a4f8f',
            '#d9718a',
            '#2f4f7a',
            '#f0c65a',
            '#4f9a95',
            '#f3e2bd',
        ],
        k: Kappesnitt = { nu: 18, nv: 24, fold: 0.022 },
        p = snitt(k);
    kappen(b, k, (u, v) => {
        const r = Math.floor(v * 24),
            f = F[r % F.length];
        // Hver tredje stripe er vevd i to farger.
        return r % 3 === 2 && Math.floor(u * 18) % 2 ? F[(r + 4) % F.length] : f;
    });
    // Frynser.
    for (let i = 0; i < antall(28, 0.5); i++) {
        const [x, y, z] = p((i + 0.5) / 28, 1);
        stang(
            b,
            [x, y + 0.01, z],
            [x * 1.02 + (tilf() - 0.5) * 0.02, y - 0.075 - tilf() * 0.025, z * 1.02],
            0.008,
            0.006,
            i % 2 ? '#f3e2bd' : '#e2cda0',
            3
        );
    }
    krage(b, '#f3e2bd', 0.04, '#9a6a42');
    for (const s of [-1, 1])
        slange(
            b,
            [
                [s * 0.02, -0.01, 0.15],
                [s * 0.05, -0.1, 0.19],
                [s * 0.045, -0.2, 0.2],
            ],
            0.01,
            0.01,
            '#c8503a',
            5,
            4
        );
    return b;
};
const nattkappe = () => {
    const b = ny(),
        k: Kappesnitt = { nu: 22, nv: 11, l: 1.04, fold: 0.03 },
        p = snitt(k);
    kappen(b, k, (u, v) => {
        const h = v + 0.05 * Math.sin(u * 14);
        return h > 0.9
            ? '#7a4f9e'
            : h > 0.72
              ? '#4f3f8a'
              : h > 0.5
                ? '#33336e'
                : h > 0.25
                  ? '#252a58'
                  : '#1b2047';
    });
    const paa = (u: number, v: number) => utenpaa(p, u, v, 0.017);
    // Karlsvogna, og ellers stjerner i alle størrelser.
    const VOGN: [number, number][] = [
        [0.3, 0.3],
        [0.37, 0.35],
        [0.43, 0.42],
        [0.5, 0.48],
        [0.53, 0.6],
        [0.66, 0.58],
        [0.66, 0.45],
    ];
    VOGN.forEach(([u, v], i) => {
        const q = paa(u, v);
        b.legg(new T.OctahedronGeometry(0.02), '*#fff6d0', ...q, 0, 0, 0, [1, 1.3, 0.6]);
        const n = VOGN[i + 1] ?? VOGN[3];
        if (!GROV.paa) stang(b, q, paa(...n), 0.0025, 0.0025, '*#8f9ad8', 3);
    });
    for (let i = 0; i < antall(46, 0.35); i++) {
        const u = 0.03 + ((i * 0.618) % 1) * 0.94,
            v = 0.08 + ((i * 0.2857 + 0.13 * i * i) % 1) * 0.86;
        b.legg(
            new T.OctahedronGeometry(i % 7 === 0 ? 0.016 : 0.0075),
            i % 5 ? '*#ffffff' : '*#ffe9a0',
            ...paa(u, v),
            0,
            0,
            0,
            [1, i % 7 === 0 ? 1.5 : 1, 0.6]
        );
    }
    krage(b, '#4f3f8a', 0.04, '#c9c3e6');
    // Månen er spenna.
    ring(b, 0.036, 0.013, '*#fff3c0', 4, 10, 0, -0.03, 0.165, 0, 0, 0.6);
    return b;
};
const lauvkappe = () => {
    const b = ny(),
        F = ['#d9542a', '#e8842c', '#f2b13a', '#b83a26', '#c96a24', '#f0c65a'],
        k: Kappesnitt = { fold: 0.02, vid: 0.95, l: 0.94 },
        p = snitt(k);
    kappen(b, k, (u) => (Math.sin(u * 28) > 0 ? '#8f4424' : '#7a381f'));
    // Rad på rad med blader, som takstein. Den nederste raden henger fritt.
    const RADER = GROV.paa ? 5 : 8;
    for (let r = RADER - 1; r >= 0; r--) {
        const v = 0.04 + (r / RADER) * 0.9,
            n = antall(9 + r, 0.7);
        for (let i = 0; i < n; i++) {
            const u = (i + (r % 2 ? 0.25 : 0.75)) / n,
                [x, y, z] = p(klem(u, 0.02, 0.98), v),
                f = F[(i * 7 + r * 5) % 6];
            fjaer(
                b,
                [x * 1.015, y + 0.02, z * 1.015],
                [x * 0.55 + (tilf() - 0.5) * 0.3, -1, z * 0.55],
                [x, 0.35, z],
                0.2 + tilf() * 0.05,
                0.068,
                f,
                F[(i * 7 + r * 5 + 1) % 6],
                -0.16,
                0.28
            );
        }
    }
    for (let i = 0; i < antall(14, 0.7); i++) {
        const a = 0.5 + (i / (antall(14, 0.7) - 1)) * (TAU - 1);
        fjaer(
            b,
            [Math.sin(a) * 0.1, 0.02, Math.cos(a) * 0.1],
            [Math.sin(a), 0.3, Math.cos(a)],
            [0, 1, 0],
            0.15,
            0.052,
            F[i % 6],
            F[(i + 2) % 6],
            0.35
        );
    }
    // To nøtter og en kvist er spenna.
    for (const s of [-1, 1])
        ball(b, 0.028, '#a8703a', s * 0.03, -0.025, 0.15, 0, 0, 0, [1, 1.2, 1], 1);
    return stang(b, [-0.07, -0.0, 0.14], [0.07, 0.005, 0.14], 0.009, 0.007, '#6b4a2e', 4);
};

/* ---------- vingene ---------- */
/** Halve vingespennet, som på den vanlige vingen. */
const V = 1.95;
/** Bøylen, stagene og ryggen. Likt på alle, så hendene alltid treffer. */
const stativ = (b: Bygg, f = TRE, f2 = LIN) => {
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [0, 0.5, 0.64],
                [s * V * 0.5, 0.4, 0.45],
                [s * V, 0.07, 0.06],
            ],
            0.032,
            0.014,
            f,
            8,
            6
        );
        stang(b, [s * 0.3, 0.02, 0.06], [s * 0.42, 0.44, 0.3], 0.017, 0.017, f, 5);
        stang(b, [s * 0.3, 0.02, 0.06], [s * 0.36, 0.44, -0.3], 0.017, 0.017, f, 5);
        stang(b, [s * 0.3, 0.02, 0.06], [s * V * 0.7, 0.29, 0.2], 0.007, 0.007, f2, 3);
    }
    slange(
        b,
        [
            [0, 0.5, 0.66],
            [0, 0.6, 0.1],
            [0, 0.5, -0.56],
        ],
        0.026,
        0.018,
        f,
        8,
        6
    );
    return stang(b, [-0.34, 0.02, 0.06], [0.34, 0.02, 0.06], 0.022, 0.022, LAER2);
};
/** Høyden på seilet der ute, og forkanten. */
const hoyden = (a: number) => 0.5 - 0.42 * a * a,
    foran = (a: number) => 0.62 * (1 - 0.55 * a * a) - 0.25 * a;
/** Tynn duk: sola skinner gjennom den, så fargene lyser når du ser dem nedenfra. */
const tynt = (f: string) => (f[0] === '*' ? f : `~${f}`);
/** Et helt seil. `bak` sier hvor langt bakover det går der ute, og `u` går fra -1 til 1. */
const seil = (
    b: Bygg,
    nu: number,
    nv: number,
    bak: (x: number) => number,
    farge: (x: number, v: number) => string,
    bolge = 0.045
) =>
    duk(
        b,
        nu,
        nv,
        (u, v) => {
            const x = (u - 0.5) * 2,
                a = Math.abs(x);
            return [
                x * V * (1 - 0.06 * v),
                hoyden(a) +
                    0.12 * Math.sin(v * Math.PI) * (1 - a * 0.6) +
                    bolge * Math.cos(u * Math.PI * 12) * v * 0.9,
                foran(a) - v * bak(x),
            ];
        },
        (u, v) => tynt(farge((u - 0.5) * 2, v))
    );
const vanligBak = (x: number) => 1.12 * (1 - 0.55 * x * x) + 0.12;

const skyvinge = () => {
    const b = ny();
    seil(
        b,
        22,
        7,
        (x) => vanligBak(x) + 0.09 * Math.sin(x * 17),
        (x, v) =>
            v < 0.16
                ? '#ffffff'
                : v > 0.8
                  ? '#ffffff'
                  : Math.sin(x * 9 + v * 5) > 0.35
                    ? '#a9d8f7'
                    : v > 0.5
                      ? '#d4ecfb'
                      : '#bfe2fa'
    );
    // Skyer i forkanten og bak, som om den er laget av dem.
    for (let i = 0; i < antall(20, 0.6); i++) {
        const x = (i / (antall(20, 0.6) - 1) - 0.5) * 1.92,
            a = Math.abs(x),
            r = 0.15 - a * 0.06 + (i % 3) * 0.018;
        ball(
            b,
            r,
            i % 2 ? '#ffffff' : '#f2f8ff',
            x * V,
            hoyden(a) + 0.02,
            foran(a) - 0.02,
            0,
            0,
            0,
            [1.25, 0.7, 1],
            1
        );
    }
    for (let i = 0; i < antall(26, 0.55); i++) {
        const x = (i / (antall(26, 0.55) - 1) - 0.5) * 1.86,
            a = Math.abs(x);
        ball(
            b,
            0.12 + (i % 4) * 0.018 - a * 0.03,
            i % 3 ? '#ffffff' : '#e4f1fd',
            x * V * 0.95,
            hoyden(a) + 0.01,
            foran(a) - vanligBak(x) + (i % 2) * 0.05,
            0,
            0,
            0,
            [1.2, 0.6, 1],
            1
        );
    }
    // Ei lita sol titter fram.
    ball(b, 0.13, '*#ffdf7a', 0.62, 0.52, 0.16, 0, 0, 0, [1, 0.5, 1], 2);
    for (let i = 0; i < antall(9); i++) {
        const w = (i / 9) * TAU;
        fjaer(
            b,
            [0.62 + Math.sin(w) * 0.14, 0.515, 0.16 + Math.cos(w) * 0.14],
            [Math.sin(w), 0, Math.cos(w)],
            [0, 1, 0],
            0.09,
            0.022,
            '#ffcf4a'
        );
    }
    return stativ(b, '#dfe8f2', '#ffffff');
};
const ornevinge = () => {
    const b = ny(),
        B = ['#6b4a30', '#7d5838', '#5a3d28'];
    for (const s of [-1, 1]) {
        // Svingfjærene: ytterst peker de utover som fingre, innerst rett bakover.
        const n = antall(19, 0.7);
        for (let i = 0; i < n; i++) {
            const t = i / (n - 1),
                a = 0.06 + t * 0.9,
                ut = Math.pow(t, 2.2) * 1.45,
                l = 1.02 - Math.abs(t - 0.62) * 0.35 - (t > 0.9 ? 0.12 : 0);
            fjaer(
                b,
                [s * a * V, hoyden(a) - 0.012 + (i % 2) * 0.008, foran(a) - 0.12],
                [s * Math.sin(ut) * 0.95, -0.02 + 0.08 * t, -Math.cos(ut) - 0.25],
                [0, 1, 0],
                l,
                0.098,
                B[i % 3],
                i % 2 ? '#3a2a22' : '#33241d',
                -0.06,
                0.1
            );
        }
        // To rader dekkfjær over, lysere jo nærmere forkanten.
        for (const [rad, l, f, f2, dz] of [
            [17, 0.55, '#8f6a44', '#a98055', 0.02],
            [15, 0.34, '#b98f5e', '#e8d2a6', 0.07],
        ] as [number, number, string, string, number][]) {
            const m = antall(rad, 0.6);
            for (let i = 0; i < m; i++) {
                const t = i / (m - 1),
                    a = 0.04 + t * 0.9,
                    ut = Math.pow(t, 2.2) * 1.2;
                fjaer(
                    b,
                    [s * a * V, hoyden(a) + dz, foran(a) - 0.03],
                    [s * Math.sin(ut), 0.03, -Math.cos(ut)],
                    [0, 1, 0],
                    l * (1 - t * 0.2),
                    0.092,
                    f,
                    f2,
                    0.1,
                    0.16
                );
            }
        }
    }
    // Stjerten, og hodet til ørna i forkant.
    for (let i = 0; i < antall(7, 0.7); i++) {
        const v = (i / (antall(7, 0.7) - 1) - 0.5) * 0.9;
        fjaer(
            b,
            [Math.sin(v) * 0.08, 0.5, -0.42],
            [Math.sin(v), 0, -Math.cos(v)],
            [0, 1, 0],
            0.52,
            0.085,
            '#fff6e6',
            '#efe0c4',
            0.08,
            0.1
        );
    }
    ball(b, 0.13, '#fff6e6', 0, 0.55, 0.7, 0, 0, 0, [0.9, 0.85, 1.2], 2);
    slange(
        b,
        [
            [0, 0.56, 0.8],
            [0, 0.565, 0.9],
            [0, 0.52, 0.97],
            [0, 0.47, 0.97],
        ],
        0.055,
        0.008,
        '#f2b13a',
        7,
        6
    );
    for (const s of [-1, 1]) {
        ball(b, 0.022, '#2a1c1c', s * 0.092, 0.585, 0.78, 0, 0, 0, 1, 1);
        fjaer(b, [s * 0.05, 0.625, 0.82], [s * 0.6, 0.0, -0.8], [0, 1, 0], 0.11, 0.022, '#d8c49a');
    }
    return stativ(b);
};
/** En vingelapp på sommerfugl eller nattsvermer: vifte fra roten, med årer og kant. */
const lapp = (
    b: Bygg,
    s: number,
    fra: number,
    til: number,
    rad: (u: number) => number,
    y0: number,
    farge: (u: number, v: number) => string,
    nu = 16,
    nv = 9
) =>
    duk(
        b,
        nu,
        nv,
        (u, v) => {
            const a = fra + (til - fra) * u,
                r = 0.05 + rad(u) * v,
                x = Math.sin(a) * r,
                q = Math.min(1, Math.abs(x) / V);
            return [s * x, y0 - 0.38 * q * q + 0.05 * Math.sin(v * Math.PI), 0.1 + Math.cos(a) * r];
        },
        (u, v) => tynt(farge(u, v))
    );
const sommerfugl = () => {
    const b = ny();
    const fram = (u: number, v: number) => {
        const k = v + 0.05 * Math.sin(u * 40);
        if (k > 0.86) return Math.floor(u * 16) % 3 === 1 && v < 0.98 ? '#fff6e6' : '#2b2030';
        if (Math.floor(u * 16) % 4 === 3 || u < 0.07) return '#3a2a3a';
        return v > 0.62 ? '#ee7a2e' : v > 0.36 ? '#f59a3a' : '#ffc45a';
    };
    const bak = (u: number, v: number) => {
        if (v > 0.88) return '#2b2030';
        // Blå flekker på rekke innenfor kanten.
        if (v > 0.66 && v < 0.88) return Math.floor(u * 16) % 3 === 1 ? '*#5aa8f0' : '#3a2a3a';
        return Math.floor(u * 16) % 5 === 4 ? '#3a2a3a' : v > 0.4 ? '#f59a3a' : '#ffd277';
    };
    for (const s of [-1, 1]) {
        lapp(
            b,
            s,
            0.38,
            1.78,
            (u) => 1.95 * (0.72 + 0.3 * Math.sin(Math.min(1, u * 1.35 + 0.25) * Math.PI * 0.72)),
            0.52,
            fram
        );
        lapp(
            b,
            s,
            1.72,
            3.05,
            (u) =>
                1.12 * (0.8 + 0.25 * Math.sin(u * 5.2 + 0.4)) + (u > 0.55 && u < 0.75 ? 0.24 : 0),
            0.49,
            bak
        );
        // Følehornene.
        slange(
            b,
            [
                [s * 0.03, 0.55, 0.72],
                [s * 0.13, 0.66, 0.95],
                [s * 0.3, 0.7, 1.1],
            ],
            0.012,
            0.007,
            '#2b2030',
            6,
            4
        );
        ball(b, 0.028, '#ffc45a', s * 0.3, 0.7, 1.1, 0, 0, 0, 1, 1);
    }
    // Kroppen ligger langs ryggen på vingen.
    for (let i = 0; i < 6; i++)
        ball(
            b,
            0.075 - Math.abs(i - 1.5) * 0.009,
            i % 2 ? '#4a3648' : '#5c4458',
            0,
            0.55 - i * 0.012,
            0.52 - i * 0.16,
            0,
            0,
            0,
            [0.9, 0.8, 1.35],
            1
        );
    ball(b, 0.075, '#4a3648', 0, 0.56, 0.7, 0, 0, 0, 1, 2);
    return stativ(b, '#4a3648', '#ffc45a');
};
/** Runer av rette streker, i ei rute på 1 gang 1. */
const RUNER: [number, number, number, number][][] = [
    [
        [0, 0, 0, 1],
        [0, 1, 0.5, 0.7],
        [0, 0.65, 0.5, 0.35],
    ],
    [
        [0, 0, 0, 1],
        [0, 1, 0.5, 0.72],
        [0.5, 0.72, 0, 0.5],
        [0, 0.5, 0.5, 0],
    ],
    [
        [0, 0, 0, 1],
        [0.5, 0, 0.5, 1],
        [0, 0.65, 0.5, 0.35],
    ],
    [
        [0.25, 0, 0.25, 1],
        [0, 0.72, 0.25, 1],
        [0.25, 1, 0.5, 0.72],
    ],
    [
        [0.25, 0, 0.25, 1],
        [0.25, 0.55, 0, 1],
        [0.25, 0.55, 0.5, 1],
    ],
    [
        [0, 0, 0, 1],
        [0, 0.85, 0.5, 0.5],
        [0.5, 0.5, 0, 0.15],
    ],
    [
        [0, 0.2, 0.25, 0.8],
        [0.25, 0.8, 0.5, 0.2],
        [0, 0.2, 0.5, 0.2],
    ],
];
const runevinge = () => {
    const b = ny();
    const bak = (x: number) => vanligBak(x) + (Math.abs(Math.sin(x * 9.4)) - 0.4) * 0.17;
    seil(
        b,
        24,
        7,
        bak,
        (x, v) =>
            v < 0.12
                ? '#54497e'
                : v > 0.88
                  ? '#2b2547'
                  : Math.floor((x + 1) * 12) % 2
                    ? '#3a3260'
                    : '#443a6e',
        0.03
    );
    const paa = (x: number, v: number, o: number): V3 => {
        const a = Math.abs(x);
        return [
            x * V * (1 - 0.06 * v),
            hoyden(a) + 0.12 * Math.sin(v * Math.PI) * (1 - a * 0.6) + o,
            foran(a) - v * bak(x),
        ];
    };
    const N = 7;
    for (const s of [-1, 1])
        for (let i = 0; i < N; i++) {
            const x0 = s * (0.12 + i * 0.118),
                r = RUNER[(i * 2 + (s > 0 ? 0 : 3)) % 7],
                f = i % 3 === 1 ? '*#c8a8ff' : '*#7fe8ff',
                hoy = 0.52 - i * 0.02,
                bred = 0.17,
                tykk = 0.02;
            for (const [u0, v0, u1, v1] of r)
                // Både over og under seilet, så den synes nedenfra også.
                for (const o of [0.045, -0.04])
                    stang(
                        b,
                        paa(x0 + s * u0 * bred, 0.84 - v0 * hoy, o),
                        paa(x0 + s * u1 * bred, 0.84 - v1 * hoy, o),
                        tykk,
                        tykk,
                        f,
                        3
                    );
        }
    // En ring midt på.
    ring(b, 0.17, 0.014, '*#7fe8ff', TAU, 20, 0, 0.64, 0.14, Math.PI / 2 + 0.1);
    for (const s of [-1, 1]) lokk(b, 0.045, 0.2, '*#c8a8ff', s * V, 0.08, 0.02, -1.9, s * 0.4);
    return stativ(b, '#5a5470', '#c8a8ff');
};
const svermer = () => {
    const b = ny();
    const oye = (u: number, v: number, cu: number, cv: number, r: number) => {
        const d = Math.hypot((u - cu) * 1.5, v - cv) / r;
        return d < 0.3
            ? '*#f3ffd8'
            : d < 0.55
              ? '#231a2c'
              : d < 0.82
                ? '#e8b04a'
                : d < 1.05
                  ? '#7a3f5c'
                  : '';
    };
    for (const s of [-1, 1]) {
        lapp(
            b,
            s,
            0.36,
            1.82,
            (u) => 1.92 * (0.76 + 0.26 * Math.sin(Math.min(1, u * 1.2 + 0.2) * Math.PI * 0.8)),
            0.52,
            (u, v) =>
                oye(u, v, 0.52, 0.6, 0.26) ||
                (v > 0.92
                    ? '#f1dcc8'
                    : v > 0.82
                      ? '#6d4a5e'
                      : v > 0.74
                        ? '#c79a94'
                        : v < 0.24
                          ? '#8f6a74'
                          : Math.sin(u * 26 + v * 9) > 0.4
                            ? '#a8808a'
                            : '#b7919a'),
            18,
            12
        );
        lapp(
            b,
            s,
            1.76,
            3.02,
            (u) => 1.14 * (0.88 + 0.14 * Math.sin(u * 6)),
            0.49,
            (u, v) =>
                oye(u, v, 0.5, 0.58, 0.3) ||
                (v > 0.9 ? '#f1dcc8' : v > 0.78 ? '#7a5468' : '#c9a3a4'),
            14,
            10
        );
        // Følehorn som fjær.
        const p: V3[] = [
            [s * 0.04, 0.56, 0.72],
            [s * 0.18, 0.66, 0.98],
            [s * 0.42, 0.66, 1.12],
        ];
        slange(b, p, 0.012, 0.006, '#8f6a74', 6, 4);
        for (let i = 1; i <= antall(8); i++) {
            const t = i / 8,
                q: V3 = [
                    s * (0.04 + 0.38 * t * (0.6 + 0.4 * t)),
                    0.56 + 0.13 * Math.sin(t * 1.9),
                    0.72 + 0.42 * t * (1.25 - 0.3 * t),
                ];
            for (const k of [-1, 1])
                fjaer(
                    b,
                    q,
                    [s * 0.6 + k * 0.7, 0, 0.7 - k * 0.6 * s * s],
                    [0, 1, 0],
                    0.11 * (1.1 - t * 0.5),
                    0.012,
                    '#f1dcc8'
                );
        }
    }
    // Lodden kropp.
    for (let i = 0; i < antall(26, 0.5); i++) {
        const t = ((i * 0.618) % 1) * 0.95,
            a = i * 2.4;
        fjaer(
            b,
            [Math.sin(a) * 0.05, 0.55 + Math.cos(a) * 0.04, 0.66 - t * 1.0],
            [Math.sin(a) * 0.7, 0.35, -0.8],
            [0, 1, 0.3],
            0.15,
            0.032,
            i % 2 ? '#f1dcc8' : '#d9b9a8'
        );
    }
    ball(b, 0.1, '#f1dcc8', 0, 0.55, 0.6, 0, 0, 0, [1, 0.85, 1.2], 2);
    ball(b, 0.09, '#d9b9a8', 0, 0.53, 0.2, 0, 0, 0, [0.9, 0.8, 2.6], 2);
    for (const s of [-1, 1]) ball(b, 0.032, '#231a2c', s * 0.07, 0.575, 0.7, 0, 0, 0, 1, 1);
    return stativ(b, '#6d4a5e', '#f1dcc8');
};
const svartseil = () => {
    const b = ny(),
        bak = (x: number) =>
            vanligBak(x) +
            0.1 * Math.sin(x * 23) +
            (Math.abs(x) > 0.62 ? 0.12 * Math.sin(x * 47) : 0);
    seil(b, 26, 8, bak, (x, v) =>
        v < 0.1
            ? '#4a4452'
            : x > 0.42 && x < 0.62 && v > 0.42 && v < 0.75
              ? '#7a3a36'
              : x < -0.55 && x > -0.72 && v > 0.2 && v < 0.5
                ? '#5a5a6a'
                : Math.floor((x + 1) * 6.5) % 2
                  ? '#2c2833'
                  : '#35303d'
    );
    const paa = (x: number, v: number, o = 0.05): V3 => {
        const a = Math.abs(x);
        return [
            x * V * (1 - 0.06 * v),
            hoyden(a) + 0.12 * Math.sin(v * Math.PI) * (1 - a * 0.6) + o,
            foran(a) - v * bak(x),
        ];
    };
    // Et lukket øye, malt i hvitt: ingen har sett noe.
    for (const o of GROV.paa ? [0.05] : [0.05, -0.045]) {
        for (let i = 0; i < 10; i++) {
            const t = (k: number): V3 => {
                const x = -0.3 + k * 0.06;
                return paa(x, 0.6 + 0.19 * (1 - (x / 0.3) ** 2), o);
            };
            stang(b, t(i), t(i + 1), 0.028, 0.028, '#f3ecdc', 4);
        }
        for (let i = 0; i < 5; i++) {
            const x = -0.2 + i * 0.1,
                v = 0.6 + 0.19 * (1 - (x / 0.3) ** 2);
            stang(
                b,
                paa(x, v + 0.02, o),
                paa(x * 1.35, v + 0.15 - Math.abs(x) * 0.15, o),
                0.024,
                0.012,
                '#f3ecdc',
                4
            );
        }
    }
    // Store sting rundt lappene, og tau som henger.
    for (const [x0, x1, v0, v1] of [
        [0.42, 0.62, 0.42, 0.75],
        [-0.72, -0.55, 0.2, 0.5],
    ])
        for (let i = 0; i < antall(5, 0.6); i++) {
            const t = (i + 0.5) / 5;
            for (const v of [v0, v1])
                stang(
                    b,
                    paa(x0 + (x1 - x0) * t, v - 0.03, 0.045),
                    paa(x0 + (x1 - x0) * t, v + 0.03, 0.045),
                    0.007,
                    0.007,
                    '#d2b27a',
                    3
                );
        }
    for (const s of [-1, 1]) {
        for (const a of [0.35, 0.78]) {
            const p = paa(s * a, 1, 0);
            slange(
                b,
                [p, [p[0], p[1] - 0.14, p[2] - 0.05], [p[0] + s * 0.03, p[1] - 0.3, p[2] - 0.02]],
                0.012,
                0.012,
                '#d2b27a',
                5,
                4
            );
            ball(b, 0.024, '#d2b27a', p[0] + s * 0.03, p[1] - 0.31, p[2] - 0.02, 0, 0, 0, 1, 1);
        }
        lokk(b, 0.05, 0.24, '#7a3a36', s * V, 0.08, 0.02, -1.9, s * 0.4);
    }
    return stativ(b, '#5a4a3e', '#d2b27a');
};
const nordlys = () => {
    const b = ny();
    // Lyset henger i folder som et forheng, grønt foran og fiolett ytterst bak.
    const F = [
        '*#eafff2',
        '*#a9ffd0',
        '*#5df2a8',
        '*#3fdcb4',
        '*#3fb8d8',
        '*#5f8fe8',
        '*#8f6fe8',
        '*#c06fe0',
    ];
    seil(
        b,
        34,
        9,
        (x) => vanligBak(x) + 0.13 * Math.sin(x * 13 + 1),
        (x, v) => {
            const stripe = Math.sin(x * 21 + Math.sin(x * 7) * 2) * 0.09;
            return F[Math.floor(klem(v * 0.92 + stripe + 0.04, 0, 0.99) * 8)];
        },
        0.075
    );
    // Slør som henger ned bak.
    for (let i = 0; i < antall(15, 0.6); i++) {
        const x = (i / (antall(15, 0.6) - 1) - 0.5) * 1.8,
            a = Math.abs(x);
        fjaer(
            b,
            [x * V * 0.94, hoyden(a), foran(a) - vanligBak(x) + 0.05],
            [x * 0.3, -0.35, -1],
            [0, 1, 0],
            0.26 + (i % 3) * 0.12,
            0.075,
            i % 2 ? '*#8f6fe8' : '*#5df2a8',
            i % 2 ? '*#e08fe8' : '*#b8ffe0',
            0.25,
            0.1
        );
    }
    for (let i = 0; i < antall(22, 0.5); i++) {
        const x = ((i * 0.618) % 1) * 1.8 - 0.9,
            a = Math.abs(x),
            v = 0.15 + ((i * 0.37) % 1) * 0.7;
        b.legg(
            new T.OctahedronGeometry(0.018 + (i % 3) * 0.008),
            '*#ffffff',
            x * V,
            hoyden(a) + 0.12 * Math.sin(v * Math.PI) + 0.07,
            foran(a) - v * vanligBak(x),
            0,
            i,
            0,
            [1, 0.5, 1]
        );
    }
    for (const s of [-1, 1]) ball(b, 0.05, '*#eafff2', s * V, 0.07, 0.06, 0, 0, 0, 1, 1);
    return stativ(b, '#e6f2ee', '#ffffff');
};

/* ---------- mesterkappene ---------- */
/** Kappene du får når du er ferdig med alle prøvene hos en mester. De har samme snitt og bred gullkant, så alle
 * kjenner dem igjen på lang avstand, og hvert fag har sin farge og sitt merke brodert på ryggen. */
type Broderi = (
    /** En snor av gull langs punktene. `x` er til høyre og `y` opp, i meter fra midten av merket. */
    snor: (l: [number, number][], tykk?: number, f?: string) => void,
    /** En perle på et sted i merket. */
    perle: (x: number, y: number, r: number, f: string) => void
) => void;
const mesterkappe = (farge: string, dyp: string, lys: string, merke: Broderi) => () => {
    const b = ny(),
        k: Kappesnitt = {
            nu: 22,
            nv: 17,
            l: 1.02,
            vid: 1.04,
            fold: 0.02,
            // Bølgene i kanten nederst.
            kant: (u) => Math.abs(Math.sin(u * Math.PI * 5.5)) * 0.045,
        },
        p = snitt(k),
        paa = (x: number, y: number, ut = 0.019) => utenpaa(p, 0.5 - x * 1.34, 0.4 - y / 1.02, ut);
    kappen(b, k, (u, v) => {
        const side = Math.min(u, 1 - u);
        if (side < 0.05 || v > 0.94) return GULL;
        // Tenner av den lyse fargen over gullkanten.
        if (v > 0.8 && v < 0.94) return (Math.floor(u * 22) + Math.floor(v * 17)) % 2 ? lys : dyp;
        if (side < 0.1) return dyp;
        return v < 0.1 ? dyp : farge;
    });
    // Skiva merket er brodert på.
    const SKIVE = 14;
    for (let i = 0; i < SKIVE; i++) {
        const a = (i / SKIVE) * TAU,
            c = ((i + 1) / SKIVE) * TAU,
            r = 0.185;
        stang(
            b,
            paa(Math.sin(a) * r, Math.cos(a) * r),
            paa(Math.sin(c) * r, Math.cos(c) * r),
            0.011,
            0.011,
            GULL,
            5
        );
    }
    merke(
        (l, tykk = 0.012, f = '#ffe08a') => {
            for (let i = 1; i < l.length; i++)
                stang(b, paa(...l[i - 1]), paa(...l[i]), tykk, tykk, f, 6);
        },
        (x, y, r, f) => ball(b, r, f, ...paa(x, y, 0.026), 0, 0, 0, 1, 1)
    );
    krage(b, GULL, 0.046, lys);
    for (const s of [-1, 1]) ball(b, 0.03, GULL, s * 0.13, 0.015, 0.075, 0, 0, 0, [1, 1, 0.7], 1);
    return b;
};
const smedkappe = mesterkappe('#a8402c', '#3a2c33', '#f08a3c', (snor, perle) => {
    // Hammeren slår, og gnistene spretter.
    snor(
        [
            [-0.09, -0.12],
            [0.035, 0.04],
        ],
        0.013,
        '#b07a49'
    );
    snor(
        [
            [-0.02, 0.095],
            [0.095, 0.0],
        ],
        0.031
    );
    for (const [x, y, r] of [
        [0.11, -0.07, 0.012],
        [0.07, -0.11, 0.009],
        [0.13, -0.02, 0.008],
        [0.02, -0.1, 0.008],
    ])
        perle(x, y, r, '*#ffb347');
});
const snekkerkappe = mesterkappe('#3f7a4a', '#254a36', '#9ccf6a', (snor) => {
    // Ei gran med tre rader greiner.
    snor(
        [
            [0, -0.14],
            [0, 0.13],
        ],
        0.012,
        '#b07a49'
    );
    for (const [y, w] of [
        [-0.09, 0.105],
        [-0.02, 0.08],
        [0.05, 0.052],
    ])
        for (const s of [-1, 1])
            snor(
                [
                    [0, y + 0.07],
                    [s * w * 0.55, y + 0.02],
                    [s * w, y],
                ],
                0.013
            );
});
const kokkekappe = mesterkappe('#c98a2c', '#7a3a24', '#f6e9c8', (snor) => {
    // Gryta og dampen over den.
    snor(
        [
            [-0.105, 0.0],
            [-0.095, -0.08],
            [-0.045, -0.125],
            [0.045, -0.125],
            [0.095, -0.08],
            [0.105, 0.0],
            [-0.105, 0.0],
        ],
        0.014,
        '#fff2c4'
    );
    for (const x of [-0.05, 0, 0.05])
        snor(
            [
                [x, 0.035],
                [x + 0.018, 0.065],
                [x - 0.012, 0.095],
                [x + 0.006, 0.13],
            ],
            0.008,
            '#ffffff'
        );
});
const krukkekappe = mesterkappe('#2f7f8f', '#1f4a5c', '#8fd8d0', (snor, perle) => {
    snor(
        [
            [-0.045, 0.04],
            [-0.035, 0.015],
            [-0.085, -0.045],
            [-0.05, -0.125],
            [0.05, -0.125],
            [0.085, -0.045],
            [0.035, 0.015],
            [0.045, 0.04],
            [-0.045, 0.04],
        ],
        0.012
    );
    // Flammen som står opp av krukka.
    for (const [x, y, r] of [
        [0, 0.075, 0.03],
        [0.008, 0.108, 0.02],
        [-0.004, 0.134, 0.011],
    ])
        perle(x, y, r, '*#ff9a3c');
});
const handelskappe = mesterkappe('#8a3f78', '#4f2850', '#e8b8d8', (snor, perle) => {
    // Vekta til handelsfolket, med en mynt i hver skål.
    snor([
        [0, -0.13],
        [0, 0.12],
    ]);
    snor([
        [-0.05, -0.13],
        [0.05, -0.13],
    ]);
    snor([
        [-0.105, 0.08],
        [0, 0.105],
        [0.105, 0.08],
    ]);
    for (const s of [-1, 1]) {
        snor(
            [
                [s * 0.105, 0.08],
                [s * 0.14, -0.02],
                [s * 0.07, -0.02],
                [s * 0.105, 0.08],
            ],
            0.006
        );
        perle(s * 0.105, 0.0, 0.021, '#ffcf4a');
    }
});
const vaktkappe = mesterkappe('#2f4f8f', '#1c2a52', '#c3cbdc', (snor, perle) => {
    snor(
        [
            [0, 0.125],
            [0.1, 0.09],
            [0.09, -0.03],
            [0, -0.135],
            [-0.09, -0.03],
            [-0.1, 0.09],
            [0, 0.125],
        ],
        0.014,
        '#dfe6f4'
    );
    snor([
        [0, 0.085],
        [0, -0.085],
    ]);
    snor([
        [-0.06, 0.03],
        [0.06, 0.03],
    ]);
    perle(0, 0.03, 0.022, '#ffcf4a');
});

export const KAPPEDELER = {
    gullkappe,
    rimkappe,
    glokappe,
    mosekappe,
    slorkappe,
    fillerye,
    nattkappe,
    lauvkappe,
    smedkappe,
    snekkerkappe,
    kokkekappe,
    krukkekappe,
    handelskappe,
    vaktkappe,
    skyvinge,
    ornevinge,
    sommerfugl,
    runevinge,
    svermer,
    svartseil,
    nordlys,
};
/** Så mange av dem er kapper. Resten er vinger. */
export const KAPPETALL = 14;
const henger = (_: number, y: number) => klem((-y - 0.12) / 0.8, 0, 1.15),
    bakkant = (_: number, __: number, z: number) => klem((0.15 - z) / 0.8, 0, 1) * 0.8;
/** Hvor løst hvert punkt henger. Det som ikke står her, er stivt. */
export const SLAKK: Partial<Record<string, (x: number, y: number, z: number) => number>> = {
    ...Object.fromEntries(
        Object.keys(KAPPEDELER)
            .slice(0, KAPPETALL)
            .map((k) => [k, henger])
    ),
    ...Object.fromEntries(
        Object.keys(KAPPEDELER)
            .slice(KAPPETALL)
            .map((k) => [k, bakkant])
    ),
    slorkappe: (x, y, z) => henger(x, y) * 1.4 * (z < 1 ? 1 : 1),
    krans: (_, y, z) => (z < -0.24 && y < 0.38 ? (0.38 - y) * 2.6 : 0),
    trollskog: (_, y) => (y > 0.75 ? (y - 0.75) * 0.7 : y < 0.35 ? 0.35 : 0),
    gevir: (_, y) => (y < 0.4 ? 0 : 0),
    nokk: (_, y, z) => (y > 0.7 ? (y - 0.7) * 0.8 : y < 0.3 && z < 0.2 ? 0.2 : 0),
};
