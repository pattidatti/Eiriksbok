// De store skapningene: huden er klumper som flyter i hverandre (gele.ts), og oppå sitter alt som har vokst
// fast i dem opp gjennom årene. Alle er bygd i full størrelse, i meter, med nesa mot +z.

import * as T from 'three';
import type { Kjempeslag } from '../regler/kjemper';
import { lagTilfeldig } from '../regler/tall';
import { GLO, fro } from './bygg';
import { forenkle } from './forenkle';
import { fg, myk, slange, stang, steinen, toner, type MykBygg, type P3 } from './funnmodeller';
import { gele, nyeDeler, skinngeo, stiv, type Klump } from './gele';

/** Beina i skjelettet. Rekkefølgen er den samme for alle som går på to. */
export const BEIN = {
    kropp: 0,
    bryst: 1,
    hode: 2,
    kjeve: 3,
    arm: [4, 6],
    hand: [5, 7],
    laar: [8, 11],
    legg: [9, 12],
    fot: [10, 13],
    hale: 14,
    skog: 15,
} as const;
export type Skjelett = {
    kropp: P3;
    bryst: P3;
    hode: P3;
    kjeve: P3;
    skulder: P3;
    albue: P3;
    haand: P3;
    hofte: P3;
    kne: P3;
    ankel: P3;
    hale: P3;
    skog: P3;
};
/** Hvileplassen til hvert bein. Venstre side er +x og kommer først. */
export const hvile = (s: Skjelett): P3[] => {
    const m = ([x, y, z]: P3): P3 => [-x, y, z];
    return [
        s.kropp,
        s.bryst,
        s.hode,
        s.kjeve,
        s.skulder,
        s.albue,
        m(s.skulder),
        m(s.albue),
        s.hofte,
        s.kne,
        s.ankel,
        m(s.hofte),
        m(s.kne),
        m(s.ankel),
        s.hale,
        s.skog,
    ];
};
const speil = (l: Klump[]): Klump[] =>
    l.map((q) => ({
        ...q,
        a: [-q.a[0], q.a[1], q.a[2]],
        b: q.b && [-q.b[0], q.b[1], q.b[2]],
        bein: q.bein + (q.bein < 8 ? 2 : 3),
    }));
const C = new T.Color();
const bulk = (x: number, y: number, z: number) =>
    Math.sin(x * 1.3 + z * 0.7) * Math.sin(y * 1.1 + x * 0.4) * Math.sin(z * 1.5 - y * 0.6);

/** Ei gran med hengende greiner, i lag på lag. */
const gran = (b: MykBygg, x: number, y: number, z: number, h: number, hell = 0, vei = 0) => {
    const n = Math.max(4, Math.round(h * 0.95)),
        hx = Math.sin(vei) * hell,
        hz = Math.cos(vei) * hell;
    b.ror(0.05 * h, 0.035 * h, h * 0.5, 5, '#5b3a28', x, y + h * 0.18, z, hz, 0, -hx);
    for (let i = 0; i < n; i++) {
        const u = i / n,
            r = h * 0.25 * (1 - u) ** 0.85 + 0.12,
            hy = h * (0.2 + u * 0.72);
        b.mal(
            new T.ConeGeometry(r, h * 0.27, 7),
            (_, __, ___, ny) => toner('#1f5a41', u > 0.6 ? '#4f9a5c' : '#357a4d', 0.35 + ny * 0.7),
            x + hx * hy,
            y + hy,
            z + hz * hy,
            hz,
            i * 1.1,
            -hx
        );
    }
};
const lauvtre = (b: MykBygg, x: number, y: number, z: number, h: number, f: [string, string]) => {
    slange(
        b,
        [
            [x, y - 0.6, z],
            [x + h * 0.05, y + h * 0.3, z],
            [x, y + h * 0.62, z + h * 0.04],
        ],
        h * 0.06,
        h * 0.03,
        '#6b4630',
        3,
        5
    );
    for (const [u, v, w, r] of [
        [0, 0.72, 0, 0.26],
        [0.17, 0.6, 0.08, 0.19],
        [-0.16, 0.62, -0.06, 0.2],
        [0.02, 0.6, -0.18, 0.18],
        [-0.03, 0.58, 0.19, 0.18],
        [0.05, 0.88, 0.02, 0.17],
    ])
        b.mal(
            new T.IcosahedronGeometry(r * h, 1),
            (_, __, ___, n) => toner(f[0], f[1], n * 0.55 + 0.4),
            x + u * h,
            y + v * h,
            z + w * h,
            u * 9,
            v * 7,
            0,
            [1, 0.85, 1]
        );
};

/* ---------- bergtrollet ---------- */
export const TROLL: Skjelett = {
    kropp: [0, 8.4, -0.4],
    bryst: [0, 11, -0.2],
    hode: [0, 14.6, 4.4],
    kjeve: [0, 12.9, 5.6],
    skulder: [5.3, 14.6, 1.6],
    albue: [8.3, 9.9, 1],
    haand: [8.9, 5, 2.6],
    hofte: [2.5, 8.2, -0.2],
    kne: [2.9, 4.9, 0.8],
    ankel: [2.9, 1.5, -0.2],
    hale: [0, 7.6, -3.6],
    skog: [0, 16, -1.4],
};
const troll = (grov: boolean) => {
    const B = BEIN,
        S = TROLL,
        d = nyeDeler(),
        side: Klump[] = [
            // Arm: tung skulder, tykk underarm og en hånd som en steinblokk.
            { a: [4.4, 14.4, 1], b: S.skulder, ra: 2.7, rb: 2.5, bein: B.arm[0] },
            { a: S.skulder, b: S.albue, ra: 2, rb: 1.35, bein: B.arm[0] },
            { a: S.albue, b: S.haand, ra: 1.5, rb: 1.75, bein: B.hand[0] },
            { a: S.haand, b: [8.8, 3.6, 3.2], ra: 1.75, rb: 1.5, bein: B.hand[0], f: 1 },
            ...[-0.95, -0.1, 0.75].map((q): Klump => ({
                a: [8.7 + q * 0.5, 3.3, 3.6 + q],
                b: [8.4 + q * 0.4, 1.6, 3.8 + q * 1.15],
                ra: 0.62,
                rb: 0.42,
                bein: B.hand[0],
                f: 1,
            })),
            { a: [7.9, 4, 3.2], b: [7.2, 2.6, 3.7], ra: 0.6, rb: 0.42, bein: B.hand[0], f: 1 },
            // Bein: korte og brede, med føtter som rotvelter.
            { a: S.hofte, b: S.kne, ra: 2.35, rb: 1.75, bein: B.laar[0] },
            { a: S.kne, b: S.ankel, ra: 1.75, rb: 1.6, bein: B.legg[0] },
            { a: S.ankel, b: [3, 0.95, 2.1], ra: 1.5, rb: 1.05, bein: B.fot[0], f: 1 },
            ...[-0.95, 0, 0.95].map((q): Klump => ({
                a: [3 + q, 0.8, 2.2],
                b: [3.1 + q * 1.5, 0.55, 3.7 - Math.abs(q) * 0.4],
                ra: 0.72,
                rb: 0.5,
                bein: B.fot[0],
                f: 1,
            })),
        ],
        kropp: Klump[] = [
            { a: [0, 8, -0.4], ra: 3.7, bein: B.kropp, s: [1.15, 0.95, 1] },
            { a: [0, 9.3, 1.3], ra: 3.7, bein: B.kropp, s: [1.12, 1, 1], f: 2 },
            { a: [0, 12.8, -0.4], ra: 4.5, bein: B.bryst, s: [1.2, 0.95, 1] },
            // Ryggen er en ås.
            { a: [0, 15.2, -2], ra: 4.1, bein: B.bryst, s: [1.3, 0.85, 1.1] },
            { a: [0.6, 17, -2.6], ra: 2.8, bein: B.bryst, s: [1.35, 0.7, 1.15] },
            { a: [0, 13.6, 2.2], b: [0, 14.4, 4], ra: 2.7, rb: 2.2, bein: B.bryst },
            // Hodet henger lavt foran skuldrene.
            { a: [0, 14.9, 4.8], ra: 2.35, bein: B.hode, s: [1.08, 0.95, 1.05] },
            { a: [0, 16, 6], b: [0, 15.9, 5.4], ra: 1.05, bein: B.hode, s: [2.2, 0.55, 1] },
            { a: [0, 14.6, 6.6], b: [0, 13.1, 8.3], ra: 0.72, rb: 1.02, bein: B.hode, f: 3 },
            { a: [0, 13.9, 5.8], ra: 1.5, bein: B.hode, s: [1.25, 0.8, 1] },
            {
                a: [0, 12.6, 5.6],
                b: [0, 12.2, 6.9],
                ra: 1.45,
                rb: 1.05,
                bein: B.kjeve,
                s: [1.4, 0.8, 1],
            },
            { a: S.hale, b: [0.4, 5, -5.6], ra: 1, rb: 0.5, bein: B.hale },
            { a: [0.4, 5, -5.6], b: [1.6, 3.4, -6.8], ra: 0.5, rb: 0.32, bein: B.hale },
        ];
    for (const s of [1, -1]) {
        kropp.push(
            {
                a: [s * 2.1, 15, 4.2],
                b: [s * 4.3, 15.9, 3.4],
                ra: 0.62,
                rb: 0.3,
                bein: B.hode,
                s: [1, 1, 0.8],
            },
            { a: [s * 1.5, 14.1, 6], ra: 0.95, bein: B.hode }
        );
    }
    gele(
        {
            klumper: [...kropp, ...side, ...speil(side)],
            celle: grov ? 0.78 : 0.4,
            myk: 0.85,
            farger: 4,
            ujevn: (x, y, z) => 0.16 * bulk(x, y, z) + 0.06 * bulk(x * 2.3 + 4, y * 2.6, z * 2.2),
            farge: (x, y, z, n, a) => {
                // Fjellgrå hud, lysere mage, mørke never og rød nese. Mose der regnet samler seg.
                C.copy(toner('#6f6a7c', '#98919f', 0.5 + 0.5 * bulk(x * 1.7, y * 1.4, z * 1.6)));
                C.lerp(fg('#575262'), a[1] * 0.55);
                C.lerp(fg('#b3a596'), a[2] * 0.6);
                C.lerp(fg('#c58478'), a[3] * 0.65);
                const mose = (n - 0.28 + 0.34 * bulk(x * 1.9, y * 0.9, z * 1.7)) * 2.4 - a[3] * 1.5;
                return C.lerp(
                    toner('#4f7d36', '#93b84a', 0.5 + 0.5 * Math.sin(x * 2.1 + z * 1.7)),
                    Math.max(0, Math.min(1, mose * (y > 11 ? 1 : 0.55)))
                );
            },
        },
        d
    );
    fro(611);
    const del = (bein: number, f: (b: MykBygg) => void) => {
        const b = myk();
        f(b);
        stiv(b.geo(0.12), bein, d);
    };
    del(B.hode, (b) => {
        for (const s of [-1, 1]) {
            // Små, gule øyne langt inne under pannebrasken. De lyser om natta.
            b.kule(0.62, '#241a22', s * 1.62, 15.05, 6.62, 0, 0, 0, [1, 0.8, 0.6], 1);
            b.kule(0.46, GLO, s * 1.66, 15.02, 6.92, 0, 0, 0, [1, 0.78, 0.6], 2);
            b.kule(0.16, '#1d1417', s * 1.62, 15, 7.24, 0, 0, 0, [0.7, 1.5, 0.5], 1);
            // Hår og skjegg av røtter og lav.
            for (let i = 0; i < (grov ? 4 : 9); i++) {
                const u = i / 8;
                slange(
                    b,
                    [
                        [s * (1.6 + u * 0.9), 16.2 - u * 0.8, 5 - u * 2.2],
                        [s * (2.7 + u * 0.5), 15 - u, 4.8 - u * 2.4],
                        [s * (2.7 + Math.sin(i * 3) * 0.3), 12.6 - (i % 3) * 0.7, 4.7 - u * 2.4],
                    ],
                    0.26,
                    0.07,
                    i % 2 ? '#7a8f4a' : '#5e7a3c',
                    5,
                    5
                );
            }
        }
        steinen(b, 4, 0.7, 17, 4.6, [1.1, 0.7, 0.9], '#8f889a', 0.8);
        // Et lite tre på nesa.
        slange(
            b,
            [
                [0.15, 13.9, 8.3],
                [0.25, 14.7, 8.5],
                [0.05, 15.2, 8.4],
            ],
            0.1,
            0.04,
            '#6b4630',
            3,
            5
        );
        for (const [x, y, z] of [
            [0.05, 15.4, 8.4],
            [0.3, 15.2, 8.6],
            [-0.2, 15.2, 8.3],
        ] as P3[])
            b.mal(
                new T.IcosahedronGeometry(0.3, 1),
                (_, __, ___, n) => toner('#5f9440', '#b8d65c', n * 0.5 + 0.5),
                x,
                y,
                z
            );
    });
    del(B.kjeve, (b) => {
        // To støttenner som stikker opp, og skjegget.
        for (const s of [-1, 1])
            b.kjegle(0.26, 1.15, 6, '#efe3c4', s * 1.2, 13.1, 7.7, 0.12, 0, -s * 0.16);
        for (let i = 0; i < (grov ? 5 : 13); i++) {
            const u = i / 12 - 0.5;
            slange(
                b,
                [
                    [u * 2.6, 12.2, 6.8 - Math.abs(u) * 1.6],
                    [u * 3, 10.8, 7.1 - Math.abs(u) * 1.6],
                    [
                        u * 2.6 + Math.sin(i * 4) * 0.3,
                        8.9 - (i % 4) * 0.55 + Math.abs(u) * 2,
                        6.7 - Math.abs(u),
                    ],
                ],
                0.34,
                0.06,
                ['#7a8f4a', '#5e7a3c', '#93a65a'][i % 3],
                5,
                5
            );
        }
    });
    del(B.skog, (b) => {
        const r = lagTilfeldig(48),
            n = grov ? 10 : 21;
        // Skogen på ryggen: høye graner bak, lauvtrær foran, og steiner imellom.
        for (let i = 0; i < n; i++) {
            const a = i * 2.4,
                q = Math.sqrt((i + 0.6) / n) * 4.4,
                x = Math.sin(a) * q * 1.15,
                z = -2.4 + Math.cos(a) * q * 0.85,
                y = 18.9 - (x * x) / 9 - ((z + 2.4) * (z + 2.4)) / 8;
            // Her står hytta.
            if (Math.hypot(x - 1.2, z + 1.3) < 1.9) continue;
            if (i % 5 === 3)
                lauvtre(
                    b,
                    x,
                    y - 0.3,
                    z,
                    3 + r() * 1.6,
                    i % 2 ? ['#b8622c', '#f0b440'] : ['#3f7d3c', '#a4cc54']
                );
            else gran(b, x, y - 0.5, z, 3.4 + r() * 3.4 * (1 - q / 7), 0.05 + q * 0.03, a);
        }
        for (let i = 0; i < 9; i++) {
            const a = i * 0.7 + 0.4;
            steinen(
                b,
                20 + i,
                Math.sin(a) * 5,
                16.2 - (i % 3) * 0.7,
                -2.2 + Math.cos(a) * 3.9,
                [0.7 + (i % 3) * 0.4, 0.6, 0.8],
                '#8f889a',
                0.8,
                a
            );
        }
        // Ei lita, gammel hytte med lys i vinduet. Noen bor der.
        b.fas(0.05);
        b.boks(1.9, 1.35, 1.6, '#8a5d3c', 1.2, 19.1, -1.3, 0, 0.35);
        for (let i = 0; i < 4; i++)
            b.boks(1.98, 0.09, 1.68, '#6f4830', 1.2, 18.6 + i * 0.33, -1.3, 0, 0.35);
        b.fas(0);
        b.gavl(2.3, 2.1, 1.05, '#6d9a46', 1.2, 19.74, -1.3, 0.35);
        b.boks(0.42, 0.42, 0.06, GLO, 1.62, 19.2, -0.42, 0, 0.35);
        b.boks(0.5, 0.9, 0.06, '#4a2d22', 0.92, 18.95, -0.2, 0, 0.35);
        b.boks(0.36, 1.1, 0.36, '#9d95a6', 1.85, 20.6, -1.7, 0, 0.35);
        // Et rekkverk der den som bor der, kan sitte.
        stang(b, [0.1, 18.4, 0.6], [2.2, 18.3, 0.1], 0.06, 0.06, 4, '#6f4830');
    });
    del(B.hale, (b) => {
        for (let i = 0; i < 7; i++)
            slange(
                b,
                [
                    [1.5, 3.6, -6.7],
                    [2 + Math.sin(i * 2) * 0.5, 2.7, -7.3 + Math.cos(i * 2) * 0.4],
                    [2.4 + Math.sin(i * 2) * 0.8, 1.5, -7.6 + Math.cos(i * 2) * 0.7],
                ],
                0.25,
                0.04,
                i % 2 ? '#4f3a2c' : '#6b4a34',
                4,
                4
            );
    });
    for (const [q, s] of [
        [0, 1],
        [1, -1],
    ]) {
        del(B.arm[q], (b) => {
            // Steinplater på skulderen, og et par graner som henger skjevt.
            steinen(b, 31 + q, s * 6.2, 16.4, 1.2, [1.9, 1, 1.7], '#8f889a', 0.9, q);
            steinen(b, 33 + q, s * 7.2, 15, 1.4, [1.1, 0.8, 1.3], '#7f788c', 0.7, q);
            gran(b, s * 6.1, 17, 0.6, 3.2 + q, 0.16, s * 1.5);
            if (!grov) gran(b, s * 5.4, 16.9, 2, 2.1, 0.1, s);
        });
        del(B.hand[q], (b) => {
            for (let i = 0; i < 3; i++)
                b.kjegle(
                    0.24,
                    0.6,
                    5,
                    '#3f3a46',
                    s * (8.35 + (i - 1) * 0.4),
                    1.25,
                    3.8 + (i - 1),
                    Math.PI,
                    0,
                    0
                );
        });
    }
    return skinngeo(d);
};

/* ---------- risen med lykta ---------- */
export const RISE: Skjelett = {
    kropp: [0, 8.6, 0],
    bryst: [0, 11, 0],
    hode: [0, 14.6, 1.5],
    kjeve: [0, 14, 2.3],
    skulder: [2.1, 13.4, 0.4],
    albue: [3.2, 9.8, 0.2],
    haand: [3.1, 6.2, 1.2],
    hofte: [1, 8.3, 0],
    kne: [1.2, 4.7, 0.5],
    ankel: [1.2, 1, -0.1],
    hale: [0, 9, -1],
    skog: [0, 14.4, -0.6],
};
const rise = (grov: boolean) => {
    const B = BEIN,
        S = RISE,
        d = nyeDeler(),
        side: Klump[] = [
            { a: [1.5, 13.4, 0.2], b: S.skulder, ra: 1.25, rb: 1.05, bein: B.arm[0], f: 1 },
            { a: S.skulder, b: S.albue, ra: 0.95, rb: 0.72, bein: B.arm[0], f: 1 },
            // Ermet er vidt nederst, og ut av det stikker ei lang, bleik hånd.
            { a: S.albue, b: [3.15, 7.2, 0.9], ra: 0.75, rb: 1.05, bein: B.hand[0], f: 1 },
            { a: [3.15, 7.2, 0.9], b: S.haand, ra: 0.5, rb: 0.42, bein: B.hand[0] },
            ...[-0.42, -0.14, 0.14, 0.42].map((q): Klump => ({
                a: [3.1 + q * 0.4, 6.1, 1.3 + q],
                b: [3.05 + q * 0.5, 4.6 + Math.abs(q), 1.75 + q * 1.4],
                ra: 0.2,
                rb: 0.13,
                bein: B.hand[0],
            })),
            { a: S.hofte, b: S.kne, ra: 1, rb: 0.72, bein: B.laar[0], f: 1 },
            { a: S.kne, b: S.ankel, ra: 0.62, rb: 0.5, bein: B.legg[0] },
            { a: S.ankel, b: [1.3, 0.55, 1.9], ra: 0.62, rb: 0.42, bein: B.fot[0] },
            { a: [1.3, 0.55, 1.4], b: [1.8, 0.4, 2.7], ra: 0.4, rb: 0.24, bein: B.fot[0] },
        ],
        kropp: Klump[] = [
            // Kappa: vid nederst, smal over brystet, med krum rygg.
            { a: [0, 8.2, -0.1], ra: 2.1, bein: B.kropp, s: [1.05, 0.9, 1], f: 1 },
            { a: [0, 6.4, -0.6], ra: 2, bein: B.hale, s: [1.2, 1, 1], f: 1 },
            { a: [0, 10.2, 0], ra: 1.9, bein: B.kropp, s: [1.05, 1.1, 0.9], f: 1 },
            { a: [0, 12.6, -0.3], ra: 2.15, bein: B.bryst, s: [1.15, 0.95, 0.95], f: 1 },
            { a: [0, 13.9, -0.7], ra: 1.6, bein: B.bryst, s: [1.2, 0.8, 1], f: 1 },
            { a: [0, 13.6, 0.7], b: [0, 14.4, 1.4], ra: 1.05, rb: 0.9, bein: B.bryst },
            // Hetta, og det lange ansiktet inni den.
            { a: [0, 15.2, 1.1], b: [0, 16.4, 0.1], ra: 1.55, rb: 0.85, bein: B.hode, f: 1 },
            { a: [0, 16.4, 0.1], b: [0, 16.6, -1.6], ra: 0.8, rb: 0.28, bein: B.hode, f: 1 },
            { a: [0, 15, 1.9], ra: 1.02, bein: B.hode, s: [0.95, 1.15, 0.9] },
            { a: [0, 14.8, 2.6], b: [0, 14, 3.5], ra: 0.34, rb: 0.26, bein: B.hode },
            { a: [0, 13.9, 2], ra: 0.7, bein: B.kjeve, s: [0.95, 1.1, 0.9] },
        ];
    gele(
        {
            klumper: [...kropp, ...side, ...speil(side)],
            celle: grov ? 0.52 : 0.27,
            myk: 0.42,
            farger: 2,
            // Kappa er full av revner og folder.
            ujevn: (x, y, z) =>
                (y > 4.6 && y < 13 ? 0.13 * Math.sin(Math.atan2(x, z) * 13 + y * 0.6) : 0) +
                0.05 * bulk(x * 2, y * 2, z * 2),
            farge: (x, y, z, n, a) => {
                const kappe = Math.max(0, Math.min(1, a[1] * 1.6 - 0.2));
                C.copy(toner('#7f8f86', '#b9c4ae', 0.5 + 0.5 * bulk(x * 2.4, y * 2, z * 2)));
                return C.lerp(
                    toner('#1d2a38', '#3d5560', 0.25 + 0.3 * bulk(x, y * 0.7, z) + n * 0.4),
                    kappe
                );
            },
        },
        d
    );
    fro(77);
    const del = (bein: number, f: (b: MykBygg) => void) => {
        const b = myk();
        f(b);
        stiv(b.geo(0.12), bein, d);
    };
    del(B.hode, (b) => {
        for (const s of [-1, 1]) {
            b.kule(0.3, '#151b22', s * 0.42, 15.35, 2.62, 0, 0, 0, [1, 1.2, 0.6], 1);
            b.kule(0.17, GLO, s * 0.42, 15.35, 2.82, 0, 0, 0, [1, 1.2, 0.6], 1);
        }
        b.kule(0.3, '#c98a7c', 0, 13.95, 3.62, 0, 0, 0, [0.9, 0.9, 1], 1);
    });
    del(B.kjeve, (b) => {
        for (let i = 0; i < (grov ? 4 : 8); i++) {
            const u = i / 7 - 0.5;
            slange(
                b,
                [
                    [u * 1.1, 13.4, 2.4 - Math.abs(u)],
                    [u * 1.3, 11.6, 2.7 - Math.abs(u)],
                    [u * 1 + Math.sin(i * 4) * 0.2, 9.4 + Math.abs(u) * 2.4, 2.3],
                ],
                0.2,
                0.04,
                i % 2 ? '#cdd4c4' : '#a7b3a4',
                5,
                5
            );
        }
    });
    // Filler nederst på kappa.
    del(B.hale, (b) => {
        for (let i = 0; i < (grov ? 8 : 16); i++) {
            const a = (i / (grov ? 8 : 16)) * 6.283,
                x = Math.sin(a) * 2.1,
                z = -0.6 + Math.cos(a) * 1.75;
            b.legg(
                new T.ConeGeometry(0.5, 2.2 + (i % 3) * 0.7, 4),
                i % 2 ? '#1d2a38' : '#2b3c49',
                x,
                4.9 - (i % 3) * 0.3,
                z,
                Math.PI,
                a,
                0,
                [1, 1, 0.35]
            );
        }
    });
    // Staven med lykta. Den holder han i høyre hånd.
    del(B.hand[1], (b) => {
        const x = -3.1,
            z = 1.5;
        slange(
            b,
            [
                [x, 0.2, z],
                [x + 0.1, 5, z + 0.1],
                [x - 0.1, 10, z],
                [x, 14.2, z],
            ],
            0.2,
            0.17,
            '#4f3626',
            10,
            6
        );
        slange(
            b,
            [
                [x, 14.2, z],
                [x, 15.6, z + 0.6],
                [x, 15.8, z + 2],
                [x, 15, z + 2.7],
            ],
            0.17,
            0.08,
            '#4f3626',
            8,
            6
        );
        b.ror(0.03, 0.03, 0.9, 4, '#2c2a36', x, 14.6, z + 2.7);
        const ly = 13.2;
        b.ror(0.25, 0.78, 0.5, 6, '#2c2a36', x, ly + 0.95, z + 2.7);
        b.ror(0.7, 0.55, 0.22, 6, '#2c2a36', x, ly - 0.82, z + 2.7);
        for (let i = 0; i < 6; i++) {
            const [u, v] = [Math.sin(i * 1.047) * 0.62, Math.cos(i * 1.047) * 0.62];
            b.ror(0.05, 0.05, 1.6, 4, '#2c2a36', x + u, ly, z + 2.7 + v);
        }
        b.kule(0.52, GLO, x, ly, z + 2.7, 0, 0, 0, [1, 1.3, 1], 2);
    });
    del(B.skog, (b) => {
        // Et knippe med lykter og gamle ting på ryggen.
        for (const [x, y, z, r] of [
            [0.7, 13.2, -2.3, 0.9],
            [-0.6, 12.6, -2.4, 1.05],
            [0.1, 11.6, -2.3, 0.9],
        ])
            b.mal(
                new T.IcosahedronGeometry(r, 1),
                (_, __, ___, n) => toner('#4a3527', '#8a6847', n * 0.5 + 0.5),
                x,
                y,
                z,
                0,
                0,
                0,
                [1, 0.95, 0.8]
            );
        for (const [x, y] of [
            [1.3, 12.2],
            [-1.4, 11.6],
            [-0.2, 10.4],
        ]) {
            b.ror(0.02, 0.02, 0.8, 3, '#2c2a36', x, y + 0.5, -2.6);
            b.kule(0.2, GLO, x, y, -2.6, 0, 0, 0, [1, 1.3, 1], 1);
        }
    });
    return skinngeo(d);
};
/** Der lyset sitter, målt fra hvileplassen til høyre hånd. */
export const RISELYKT: P3 = [0, 13.2 - RISE.haand[1], 4.2 - RISE.haand[2]];

/* ---------- tåkehjorten ---------- */
/** 0 kropp, 1 hals, 2 hode, så lår, legg og klov for hvert bein (venstre foran, høyre foran, venstre bak, høyre bak), 15 hale. */
export const HJORT: P3[] = (() => {
    const for_: P3[] = [
            [1.05, 7.2, 2.7],
            [1.1, 3.9, 2.9],
            [1.1, 0.7, 2.7],
        ],
        bak: P3[] = [
            [1.15, 7.4, -3.1],
            [1.2, 3.7, -4.3],
            [1.2, 0.7, -3.5],
        ],
        m = (l: P3[]) => l.map(([x, y, z]): P3 => [-x, y, z]);
    return [
        [0, 7.6, -0.4],
        [0, 8.6, 3.1],
        [0, 12.2, 5.3],
        ...for_,
        ...m(for_),
        ...bak,
        ...m(bak),
        [0, 8.3, -4.6],
    ];
})();
const hjort = (grov: boolean) => {
    const d = nyeDeler(),
        H = HJORT,
        k: Klump[] = [
            { a: [0, 8, 2.2], b: [0, 7.9, 0.2], ra: 1.75, rb: 1.6, bein: 0, s: [0.86, 1, 1] },
            { a: [0, 7.9, 0.2], b: [0, 8.1, -2.9], ra: 1.55, rb: 1.65, bein: 0, s: [0.86, 1, 1] },
            { a: H[1], b: [0, 10.9, 4.5], ra: 1.35, rb: 0.82, bein: 1 },
            { a: [0, 7.9, 3.5], b: [0, 9.6, 4.6], ra: 1.1, rb: 0.8, bein: 1 },
            { a: [0, 10.9, 4.5], b: H[2], ra: 0.8, rb: 0.78, bein: 1 },
            { a: H[2], b: [0, 11.8, 6.1], ra: 0.86, rb: 0.62, bein: 2 },
            { a: [0, 11.8, 6.1], b: [0, 11.2, 7.5], ra: 0.58, rb: 0.36, bein: 2 },
            { a: H[15], b: [0, 7.5, -5.4], ra: 0.42, rb: 0.24, bein: 15 },
        ];
    for (let b = 0; b < 4; b++) {
        const i = 3 + b * 3,
            bak = b > 1;
        k.push(
            { a: H[i], b: H[i + 1], ra: bak ? 1.25 : 0.9, rb: 0.38, bein: i },
            { a: H[i + 1], b: H[i + 2], ra: 0.37, rb: 0.28, bein: i + 1 },
            {
                a: H[i + 2],
                b: [H[i + 2][0], 0.3, H[i + 2][2] + 0.25],
                ra: 0.3,
                rb: 0.36,
                bein: i + 2,
            }
        );
    }
    for (const s of [-1, 1])
        k.push({
            a: [s * 0.65, 12.7, 5],
            b: [s * 1.75, 13, 4.6],
            ra: 0.3,
            rb: 0.14,
            bein: 2,
            s: [1, 1, 0.6],
        });
    gele(
        {
            klumper: k,
            celle: grov ? 0.46 : 0.24,
            myk: 0.34,
            farger: 1,
            farge: (_x, y, _z, n) => toner('#7fa6b8', '#eefcff', 0.25 + n * 0.3 + y * 0.035),
        },
        d
    );
    const b = myk();
    for (const s of [-1, 1]) {
        b.kule(0.17, '*#d9fff2', s * 0.62, 12.25, 6.15, 0, 0, 0, 1, 1);
        // Geviret er et helt tre.
        const stamme: P3[] = [
            [s * 0.4, 12.9, 5.1],
            [s * 1.5, 14.6, 4.3],
            [s * 2.9, 16.2, 4],
            [s * 3.2, 18.2, 4.8],
        ];
        slange(b, stamme, 0.24, 0.07, '#dff4f2', 9, 6);
        const grein: [P3, P3, P3][] = [
            [
                [s * 0.9, 13.7, 4.7],
                [s * 1, 14.4, 5.9],
                [s * 0.8, 15.7, 6.5],
            ],
            [
                [s * 1.7, 14.9, 4.25],
                [s * 1.6, 16.2, 5.1],
                [s * 1.3, 17.6, 5.4],
            ],
            [
                [s * 2.3, 15.6, 4.1],
                [s * 3.6, 16.1, 3.3],
                [s * 4.5, 17.3, 3],
            ],
            [
                [s * 2.9, 16.3, 4],
                [s * 2.5, 17.6, 3.4],
                [s * 2.3, 18.8, 3.6],
            ],
            [
                [s * 3.1, 17, 4.3],
                [s * 4.1, 17.6, 4.8],
                [s * 4.5, 18.7, 5.2],
            ],
        ];
        for (const g of grein) slange(b, g, 0.13, 0.04, '#eefcff', 6, 5);
        for (const g of grein)
            for (const [q, u] of [
                [2, 0.12],
                [1, 0.08],
            ])
                b.kule(u, '*#d9ffd0', g[q][0], g[q][1] + 0.1, g[q][2], 0, 0, 0, 1, 1);
    }
    stiv(b.geo(0.1), 2, d);
    return skinngeo(d);
};

/* ---------- sjøormen ---------- */
/** Leddene i ormen, fra hodet og bakover, og avstanden mellom dem. */
export const ORMLEDD = 20;
export const ORMSTEG = 2.6;
export const ORM: P3[] = Array.from({ length: ORMLEDD }, (_, i) => [0, 0, -i * ORMSTEG]);
const orm = (grov: boolean) => {
    const d = nyeDeler(),
        k: Klump[] = [],
        tykk = (i: number) =>
            i < 5 ? 0.85 + i * 0.13 : 1.45 * Math.max(0.12, 1 - ((i - 5) / (ORMLEDD - 4)) ** 1.6);
    for (let i = 0; i < ORMLEDD - 1; i++)
        k.push({ a: ORM[i], b: ORM[i + 1], ra: tykk(i), rb: tykk(i + 1), bein: i });
    // Hodet stikker fram foran det første leddet.
    k.push(
        { a: [0, 0.25, 0.4], ra: 1.25, bein: 0, s: [1, 0.9, 1.2] },
        { a: [0, 0.1, 1.4], b: [0, -0.15, 3.3], ra: 0.95, rb: 0.6, bein: 0, s: [1.15, 0.72, 1] },
        { a: [0, -0.55, 1], b: [0, -0.75, 2.8], ra: 0.6, rb: 0.42, bein: 0, s: [1.2, 0.7, 1], f: 1 }
    );
    gele(
        {
            klumper: k,
            celle: grov ? 0.5 : 0.26,
            myk: 0.36,
            farger: 2,
            ujevn: (x, y, z) =>
                0.05 * Math.sin(z * 4.2) * Math.max(0, y + 0.4) + 0.04 * bulk(x * 3, y * 3, z * 3),
            farge: (x, y, z, n) => {
                C.copy(toner('#1f5f66', '#57b0a0', 0.4 + n * 0.45 + 0.15 * Math.sin(z * 2.1 + x)));
                return C.lerp(fg('#e4dfae'), Math.max(0, Math.min(1, -y * 1.6 - 0.25)));
            },
        },
        d
    );
    const b = myk();
    for (const s of [-1, 1]) {
        b.kule(0.26, GLO, s * 0.84, 0.62, 1.15, 0, 0, 0, [0.6, 1, 1], 2);
        b.kule(0.1, '#1b1a24', s * 0.98, 0.62, 1.25, 0, 0, 0, [0.5, 1.6, 0.7], 1);
        slange(
            b,
            [
                [s * 0.5, 0.9, 0.2],
                [s * 0.9, 1.9, -0.6],
                [s * 0.8, 2.7, -1.8],
            ],
            0.2,
            0.05,
            '#e9d9a8',
            6,
            6
        );
        // Finner som ører.
        for (let i = 0; i < 4; i++)
            b.legg(
                new T.ConeGeometry(0.22, 1.7 - i * 0.25, 4),
                i % 2 ? '#e07a4c' : '#f0a55c',
                s * (1.4 + i * 0.05),
                0.2 + 0.5 - i * 0.42,
                -0.5 - i * 0.12,
                -1,
                0,
                -s * (1.1 + i * 0.25),
                [1, 1, 0.3]
            );
    }
    stiv(b.geo(0.1), 0, d);
    for (let i = 1; i < ORMLEDD - 1; i++) {
        const q = myk(),
            r = tykk(i),
            h = 0.7 + 0.8 * Math.sin((i / ORMLEDD) * 3.1);
        for (const u of [0, 0.5])
            q.legg(
                new T.ConeGeometry(0.42, h * 1.4, 4),
                (i + u * 2) % 2 ? '#e07a4c' : '#f0a55c',
                0,
                r + h * 0.45,
                -(i + u) * ORMSTEG,
                -0.5,
                0,
                0,
                [0.3, 1, 1.4]
            );
        stiv(q.geo(0.1), i, d);
    }
    return skinngeo(d);
};

export type Kjempemodell = { geo: (grov: boolean) => T.BufferGeometry; hvile: P3[] };
export const KJEMPEMODELL: Record<Kjempeslag, Kjempemodell> = {
    troll: { geo: troll, hvile: hvile(TROLL) },
    rise: { geo: rise, hvile: hvile(RISE) },
    hjort: { geo: hjort, hvile: HJORT },
    orm: { geo: orm, hvile: ORM },
};

/** 0 er den fine, 1 den grove, og 2 er den du ser på flere hundre meters hold. */
export type Kjempeutgave = 0 | 1 | 2;
/** Så mange trekanter er nok når hele kjempen er like høy som en tommel på skjermen. */
const FJERN = 1800;
export const kjempeform = (slag: Kjempeslag, utgave: Kjempeutgave) => {
    const g = KJEMPEMODELL[slag].geo(utgave > 0);
    return utgave < 2 ? g : forenkle(g, FJERN);
};
