// Trollungen som var en haug: kroppen med ryggen du går på, hodet, armene og beina, hånda som klør, og alt som
// har vokst fast på den i 300 år. Bygd i samme mål som banen i regler/haug.ts, med nesa mot +z.
// Ute i landet brukes de samme formene, bare mindre.

import * as T from 'three';
import { HODE, OREHULL, hodeflate, profilen, ryggflate } from '../regler/haug';
import { bland, jevn, klem, stoy } from '../regler/tall';

import { fg, myk, slange, toner, type MykBygg, type P3 } from './funnmodeller';
import { gele, nyeDeler, skinngeo, type Klump } from './gele';

const C = new T.Color();
/** Ingen mose fra den vanlige overflaten. Her er det fargene våre som bestemmer hvor det gror. */
export const bar = (g: T.BufferGeometry) => {
    const n = g.attributes.position.count,
        e = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) e[i * 3 + 2] = 4;
    g.setAttribute('emne', new T.BufferAttribute(e, 3));
    return g;
};
/** Huden er lilla og grå, og oppå ligger mosen, graset og lauvet fra 300 år. */
export const skinn = (x: number, y: number, z: number, ny: number, gras = 0, grov = false) => {
    // På skrå og i flere størrelser, ellers ser du rutene i støyen på de store flatene.
    const a = x * 0.61 + z * 0.83 + y * 0.37,
        b = z * 0.55 - y * 0.79 + x * 0.29;
    C.copy(
        toner(
            '#8d6a9c',
            '#cfa2cf',
            0.5 + stoy(a / 11, b / 9) * 0.8 + stoy(b / 4.3 + 5, a / 5.7) * 0.4
        )
    );
    // Spetter, som på en frosk.
    const flekk = jevn(stoy(a / 2.9 + 9, b / 2.5), 0.2, 0.34);
    // Få punkter tåler ikke små spetter. Da blir de til striper.
    if (!grov) C.lerp(fg('#6f4f86'), flekk * 0.55);
    const mose = klem((ny - 0.42 + stoy(x / 4 + 3, z / 4) * 0.7) * 2.8, 0, 1) * gras;
    return C.lerp(
        toner('#5b8a3a', '#a3c455', 0.5 + stoy(x / 3.2, z / 3.2 + 7) * 0.8 + stoy(x, z) * 0.3),
        mose
    );
};
/** En flate av rader med punkter. Hver rad har like mange, og den siste er den samme som den første når `rundt`. */
const vev = (rader: P3[][], farge: (x: number, y: number, z: number, ny: number) => T.Color) => {
    const n = rader[0].length,
        p = new Float32Array(rader.length * n * 3);
    rader.forEach((r, i) => r.forEach((q, j) => p.set(q, (i * n + j) * 3)));
    const ix: number[] = [];
    for (let i = 0; i < rader.length - 1; i++)
        for (let j = 0; j < n - 1; j++) {
            const a = i * n + j,
                b = a + n;
            ix.push(a, b, a + 1, a + 1, b, b + 1);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    const nm = g.attributes.normal,
        c = new Float32Array(p.length);
    for (let i = 0; i < nm.count; i++) {
        const f = farge(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], nm.getY(i));
        c.set([f.r, f.g, f.b], i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setAttribute('tint', new T.BufferAttribute(new Float32Array(nm.count), 1));
    bar(g);
    g.computeBoundingSphere();
    return g;
};
/** Stien av nedtråkket jord fra tunet og bakover, og jorda rundt huset. */
const sti = (x: number, z: number) => {
    const midt = Math.sin(z / 7) * 2.1,
        vei = z > -47 && z < 30 ? 1 - jevn(Math.abs(x - midt), 0.9, 2) : 0,
        tun = 1 - jevn(Math.hypot(x - 1.5, z + 0.5), 3.6, 6.4);
    return Math.max(vei * 0.75, tun);
};
/** Kroppen. Toppen er nøyaktig det du går på. */
export const kropp = (fin = true) => {
    const rader: P3[][] = [],
        steg = fin ? 1.1 : 1.75,
        n = fin ? 34 : 24,
        under = fin ? 9 : 7;
    for (let z = -60; z <= 38.01; z += steg) {
        const { bred, topp } = profilen(z),
            rad: P3[] = [];
        for (let i = 0; i <= n; i++) {
            const u = i / n - 0.5,
                // Tettere ut mot kantene, der det bærer utfor.
                // På den enkle er det aller tettest der, for det er siden du ser nedenfra.
                x = fin
                    ? bred * (u * 2 * 0.62 + Math.sin(u * Math.PI) * 0.38)
                    : bred * Math.sign(u) * (1 - (1 - Math.abs(u) * 2) ** 2.4);
            rad.push([x, ryggflate(klem(x, -bred * 0.9995, bred * 0.9995), z), z]);
        }
        const y0 = topp - 23,
            dyp = 11 * jevn(z, -62, -36) * (1 - 0.4 * jevn(z, 20, 38));
        for (let i = 1; i <= under; i++) {
            const a = (i / under) * Math.PI;
            rad.push([bred * Math.cos(a), y0 - dyp * Math.sin(a), z]);
        }
        rad[rad.length - 1] = [...rad[0]];
        rader.push(rad);
    }
    // Rumpa er rund.
    const { topp } = profilen(-60);
    rader.unshift(rader[0].map(() => [0, topp - 12, -62.5]));
    return vev(rader, (x, y, z, ny) => {
        skinn(fin ? x : x * 0.6, fin ? y : y * 0.6, fin ? z : z * 0.6, ny, 1, !fin);
        const jord = sti(x, z) * jevn(ny, 0.75, 0.95) * (y > -4 ? 1 : 0);
        if (jord > 0.01)
            C.lerp(TONE.copy(toner('#8a6a48', '#b8935f', 0.5 + stoy(x, z))), jord * 0.85);
        // Buken er lysere.
        return ny < 0 ? C.lerp(fg('#d3b9b4'), klem(-ny, 0, 1) * 0.7) : C;
    });
};
const TONE = new T.Color();
/** Hodet, uten ører og nese. */
export const hodet = (fin = true) => {
    const rader: P3[][] = [],
        n = fin ? 40 : 28,
        ringer = fin ? 16 : 11;
    for (let i = 0; i <= ringer; i++) {
        const r = HODE.r * Math.sin(((i / ringer) * Math.PI) / 2) * 0.9995,
            rad: P3[] = [];
        for (let j = 0; j <= n; j++) {
            const a = (j / n) * Math.PI * 2,
                x = HODE.x + Math.sin(a) * r,
                z = HODE.z + Math.cos(a) * r;
            rad.push([x, hodeflate(x, z), z]);
        }
        rader.push(rad);
    }
    for (let i = 1; i <= (fin ? 9 : 5); i++) {
        const a = ((i / (fin ? 9 : 5)) * Math.PI) / 2,
            r = HODE.r * Math.cos(a),
            y = HODE.topp - 20 - 15 * Math.sin(a),
            rad: P3[] = [];
        for (let j = 0; j <= n; j++) {
            const v = (j / n) * Math.PI * 2,
                // Haka stikker litt fram.
                fram = Math.max(0, Math.cos(v)) * 2.4 * Math.sin(a * 2);
            rad.push([HODE.x + Math.sin(v) * r, y, HODE.z + Math.cos(v) * r + fram]);
        }
        rader.push(rad);
    }
    return vev(rader, (x, y, z, ny) => {
        skinn(x, y, z, ny, 0.72, !fin);
        // Myk og rosa rundt øret.
        const o = Math.hypot(x - OREHULL.x, z - OREHULL.z);
        return C.lerp(fg('#d08f92'), (1 - jevn(o, 1.6, 4.4)) * (y > 0 ? 0.9 : 0));
    });
};
/** Nakken, som bærer det tunge hodet. */
export const nakken = () => {
    const g = new T.SphereGeometry(1, 26, 16);
    g.scale(14.5, 14, 19).translate(0, -13.5, 39);
    const p = g.attributes.position,
        n = g.attributes.normal,
        c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
        const f = skinn(p.getX(i), p.getY(i), p.getZ(i), n.getY(i), 0.7);
        c.set([f.r, f.g, f.b], i * 3);
    }
    g.deleteAttribute('uv');
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setAttribute('tint', new T.BufferAttribute(new Float32Array(p.count), 1));
    return bar(g);
};
/** Ansiktet: nese, bryn, lukkede øyne og munnen. */
export const ansikt = (vaaken = false) => {
    const d = nyeDeler(),
        k: Klump[] = [{ a: [0, 3.4, 73], b: [0, -1.6, 78], ra: 3.4, rb: 4.8, bein: 0, f: 1 }];
    for (const s of [-1, 1]) {
        k.push(
            // Nesevingene.
            { a: [s * 3.8, -3.2, 76.6], ra: 2.3, bein: 0, f: 1 },
            // Brynet, og lokket som henger tungt.
            vaaken
                ? { a: [s * 4.4, 8.2, 71], b: [s * 11, 6.2, 67.6], ra: 1.4, rb: 1.1, bein: 0 }
                : { a: [s * 4, 5.8, 72.4], b: [s * 11.5, 5, 68.6], ra: 1.9, rb: 1.5, bein: 0 },
            // Runde kinn.
            { a: [s * 9.6, -7.6, 70.6], ra: 4.6, bein: 0, f: 2 }
        );
        if (!vaaken)
            k.push({ a: [s * 7.4, 0.9, 71.6], ra: 3.5, bein: 0, s: [1.1, 0.95, 0.75], f: 3 });
    }
    // Underleppa.
    k.push({ a: [-5.5, -12.6, 71.6], b: [5.5, -12.6, 71.6], ra: 2, bein: 0, f: 2 });
    gele(
        {
            klumper: k,
            celle: 0.75,
            myk: 0.9,
            farger: 4,
            farge: (x, y, z, ny, a) => {
                skinn(x, y, z, ny, 0.25);
                C.lerp(fg('#d9868c'), a[1] * 0.75);
                C.lerp(fg('#cf9aa0'), a[2] * 0.6);
                return C.lerp(fg('#8f7898'), a[3] * 0.7);
            },
        },
        d
    );
    return bar(skinngeo(d));
};
/** Det harde i ansiktet: tanna, øyevippene og neseborene. */
export const ansiktsting = (vaaken = false) => {
    const b = myk();
    b.kjegle(1.1, 3.6, 7, '#f3e6c4', 3.4, -9.6, 73.6, 0.1, 0, -0.1);
    for (const s of [-1, 1]) {
        b.kule(1.05, '#4a3040', s * 1.9, -4.6, 80.6, 0.5, 0, 0, [1, 0.8, 0.5], 1);
        if (vaaken) {
            b.kule(3.4, '#fff6e0', s * 7.4, 0.7, 71.2, 0, 0, 0, [1, 1.05, 0.7], 2);
            b.kule(1.9, '#5a8a3c', s * 7, 0.7, 73.1, 0, 0, 0, [1, 1, 0.4], 2);
            b.kule(1.1, '#1c1418', s * 6.9, 0.7, 73.7, 0, 0, 0, [1, 1, 0.4], 2);
            b.kule(0.45, '#ffffff', s * 6.9 + 0.6, 1.5, 74, 0, 0, 0, 1, 1);
        } else
            for (let i = 0; i < 6; i++) {
                const u = i / 5 - 0.5;
                slange(
                    b,
                    [
                        [s * 7.4 + u * 6, -1.3 - Math.cos(u * 3) * 0.8, 74 - Math.abs(u) * 1.6],
                        [s * 7.4 + u * 7, -2.6 - Math.cos(u * 3) * 0.7, 75.2 - Math.abs(u) * 1.4],
                    ],
                    0.2,
                    0.05,
                    '#40303e',
                    3,
                    5
                );
            }
    }
    return b.geo(0.1);
};
/** Ørene: store, rosa inni, og flagrer når den går. Midten er festet, så de kan svinge. `s` er sida. */
export const oret = (s: 1 | -1) => {
    const d = nyeDeler();
    gele(
        {
            klumper: [
                { a: [0, 0, 0], b: [s * 4.6, 3.6, -1], ra: 2.6, rb: 3.9, bein: 0, s: [1, 1, 0.42] },
                {
                    a: [s * 5, 4, -1],
                    b: [s * 9.4, 9.8, -2.4],
                    ra: 3.7,
                    rb: 0.9,
                    bein: 0,
                    s: [1, 1, 0.42],
                },
                {
                    a: [s * 4.6, 3.4, 0.9],
                    b: [s * 7.8, 7.4, -0.3],
                    ra: 2.2,
                    rb: 1,
                    bein: 0,
                    f: 1,
                    s: [1, 1, 0.4],
                },
            ],
            celle: 0.6,
            myk: 0.7,
            farger: 2,
            farge: (x, y, z, ny, a) => skinn(x, y, z, ny, 0.3).lerp(fg('#dc8f94'), a[1]),
        },
        d
    );
    return bar(skinngeo(d));
};
/** En arm fra skulderen og ned til hånda i bakken. Venstre er +x. */
export const armen = () => {
    const d = nyeDeler(),
        f = (a: P3, b: P3, ra: number, rb: number, g = 0): Klump => ({
            a,
            b,
            ra,
            rb,
            bein: 0,
            f: g,
        });
    gele(
        {
            klumper: [
                f([0, 0, 0], [9, -9, 8], 7.4, 5),
                f([9, -9, 8], [6, -23, 17], 5, 4),
                f([6, -23, 17], [5.6, -26, 21], 4.6, 4.2, 1),
                ...[-1.3, -0.4, 0.5, 1.4].map((q) =>
                    f(
                        [5.6 + q * 2.4, -26.6, 23],
                        [5.4 + q * 3.4, -28, 28.6 - Math.abs(q)],
                        1.9,
                        1.3,
                        1
                    )
                ),
            ],
            celle: 1.05,
            myk: 1.4,
            farger: 2,
            farge: (x, y, z, ny, a) =>
                skinn(x + 40, y, z, ny, y > -9 ? 0.8 : 0.25).lerp(fg('#6c5b78'), a[1] * 0.4),
        },
        d
    );
    return bar(skinngeo(d));
};
/** Et bein som krabber: kneet i bakken og foten bakover. */
export const beinet = () => {
    const d = nyeDeler(),
        f = (a: P3, b: P3, ra: number, rb: number, g = 0): Klump => ({
            a,
            b,
            ra,
            rb,
            bein: 0,
            f: g,
        });
    gele(
        {
            klumper: [
                f([0, 0, 0], [6, -17, 7], 8.4, 5.4),
                f([6, -17, 7], [5, -21, -12], 5.2, 4),
                f([5, -21, -12], [5, -22, -17], 4.2, 3.6, 1),
                ...[-1, 0, 1].map((q) =>
                    f([5 + q * 2.6, -21, -18], [5 + q * 3.2, -21.6, -22], 1.8, 1.3, 1)
                ),
            ],
            celle: 1.15,
            myk: 1.4,
            farger: 2,
            farge: (x, y, z, ny, a) =>
                skinn(x - 40, y, z, ny, y > -9 ? 0.7 : 0.2).lerp(fg('#d99a94'), a[1] * 0.45),
        },
        d
    );
    return bar(skinngeo(d));
};
/** Hånda som klør. Håndflata er ned, fingrene peker mot +z, og underarmen går bakover og opp. */
export const haanda = () => {
    const d = nyeDeler(),
        f = (a: P3, b: P3, ra: number, rb: number, g = 0): Klump => ({
            a,
            b,
            ra,
            rb,
            bein: 0,
            f: g,
        });
    gele(
        {
            klumper: [
                {
                    a: [-1.4, 1.7, -0.6],
                    b: [1.4, 1.7, -0.6],
                    ra: 2.5,
                    rb: 2.5,
                    bein: 0,
                    s: [1, 0.6, 1.15],
                },
                f([0, 2, -2.6], [0, 7, -11], 2, 2.7),
                f([0, 7, -11], [0, 17, -22], 2.7, 3.6),
                ...[-1.5, -0.5, 0.5, 1.5].flatMap((q) => [
                    f([q * 1.75, 1.7, 1.6], [q * 2.05, 2, 3.8 - Math.abs(q) * 0.3], 1, 0.9),
                    f(
                        [q * 2.05, 2, 3.8 - Math.abs(q) * 0.3],
                        [q * 2.15, 0.7, 5.6 - Math.abs(q) * 0.5],
                        0.9,
                        0.72,
                        1
                    ),
                ]),
                f([2.9, 1.5, -1.2], [4.9, 1.1, 1], 1, 0.75, 1),
            ],
            celle: 0.42,
            myk: 0.55,
            farger: 2,
            farge: (x, y, z, ny, a) =>
                skinn(x * 2, y * 2, z * 2, ny, 0.35).lerp(fg('#d99a94'), a[1] * 0.4),
        },
        d
    );
    return bar(skinngeo(d));
};
export const neglene = () => {
    const b = myk();
    for (const q of [-1.5, -0.5, 0.5, 1.5])
        b.kule(
            0.5,
            '#efe0c0',
            q * 2.17,
            0.75,
            6.05 - Math.abs(q) * 0.5,
            0.5,
            0,
            0,
            [1, 0.5, 1.1],
            1
        );
    b.kule(0.45, '#efe0c0', 5.3, 1.05, 1.4, 0.3, 0.8, 0, [1, 0.5, 1.1], 1);
    return b.geo(0);
};
/** En tust med hår som vokser rett ut av ryggen. */
export const haartust = (fin = true) => {
    const b = myk(),
        n = fin ? 6 : 4;
    for (let i = 0; i < n; i++) {
        const a = i * 2.4,
            r = 0.1 + (i % 3) * 0.09,
            h = 0.75 + ((i * 7) % 5) * 0.13,
            ux = Math.sin(a),
            uz = Math.cos(a);
        slange(
            b,
            [
                [ux * r, -0.1, uz * r],
                [ux * (r + 0.1), h * 0.55, uz * (r + 0.1)],
                [ux * (r + 0.42), h, uz * (r + 0.42) - 0.12],
            ],
            0.07,
            0.015,
            (_, y) => toner('#a04a2a', '#ffa85a', y / h),
            3,
            4
        );
    }
    return b.geo(0);
};
/** De store hårtoppene på hodet, som små palmer. */
export const haartopp = () => {
    const b = myk();
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
            u = 0.5 + (i % 3) * 0.28;
        slange(
            b,
            [
                [Math.sin(a) * 0.2, -0.2, Math.cos(a) * 0.2],
                [Math.sin(a) * 0.35, 1.5, Math.cos(a) * 0.35],
                [Math.sin(a) * u * 1.2, 2.7 - (i % 3) * 0.2, Math.cos(a) * u * 1.2],
                [Math.sin(a) * u * 2.1, 2.3 - (i % 3) * 0.3, Math.cos(a) * u * 2.1],
            ],
            0.17,
            0.03,
            (_, y) => toner('#94442a', '#ffb060', y / 2.9),
            7,
            5
        );
    }
    return b.geo(0.1);
};
/** Ei flette av trollhår, tykk som en stamme. Den henger mellom to punkter i veven. */
export const flette = (l: number) => {
    const b: MykBygg = myk(),
        n = Math.round(l * 2.2);
    for (let i = 0; i < n; i++) {
        const u = i / (n - 1),
            s = i % 2 ? 1 : -1;
        b.mal(
            new T.SphereGeometry(0.42, 7, 5),
            (x, y, z, ny) =>
                toner('#a04a2a', '#ffa85a', 0.45 + ny * 0.4 + Math.sin(x * 9 + y * 7 + z) * 0.12),
            s * 0.17,
            bland(0, l, u),
            0,
            0,
            0,
            s * 0.6,
            [0.95, 1.05, 0.95]
        );
    }
    return b.geo(0.1);
};
