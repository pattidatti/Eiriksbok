// Dyrene i naturen. Hvert dyr er én form der beina, hodet og vingene kan svinge om hvert sitt ledd.
// Svingingen regnes ut på skjermkortet, så en hel flokk er ett tegnekall.

import { synes } from './syn';
import * as T from 'three';
import { egneFarger, fro, hvitfarge, stoff, stoffhint } from './bygg';
import { EMNE } from './emner';
import { fg, myk, slange as fullSlange, toner, type MykBygg, type P3 } from './funnmodeller';

/** Hva en del svinger med: bein i takt, bein i motsatt takt, hode, venstre og høyre vinge, hale. */
const BEIN = 1,
    BEIN2 = 2,
    HODE = 3,
    VINGE = 4,
    VINGE2 = 5,
    HALE = 6,
    KLEDE = 7,
    SKJERF = 8;
export type Dyreslag =
    | 'hjort'
    | 'hind'
    | 'kanin'
    | 'geit'
    | 'sau'
    | 'hone'
    | 'and'
    | 'fugl'
    | 'orn'
    | 'sommerfugl'
    | 'krabbe'
    | 'fisk'
    | 'rev'
    | 'frosk'
    | 'ekorn'
    | 'pinnsvin'
    | 'stormfugl'
    | 'hval';

/** Lages den enkle utgaven nå? Den brukes på avstand, og alltid på svake maskiner. */
let grov = false;
const slange: typeof fullSlange = (b, p, r0, r1, f, n = 0, kant = 8) =>
    grov
        ? fullSlange(
              b,
              p,
              r0,
              r1,
              f,
              Math.max(2, Math.ceil(n * 0.5)),
              Math.max(4, Math.ceil(kant * 0.6))
          )
        : fullSlange(b, p, r0, r1, f, n, kant);
type Del = (ledd: number, om: P3, f: () => void) => void;
const form = (f: (b: MykBygg, del: Del) => void, skygge = 0.16) => {
    fro(5);
    const b = myk();
    if (grov) {
        const kule = b.kule.bind(b);
        b.kule = (r, c, x, y, z, rx, ry, rz, s) => kule(r, c, x, y, z, rx, ry, rz, s, 0);
    }
    const t = (b as unknown as { t: number[] }).t,
        l: number[] = [];
    const fyll = (ledd: number, om: P3) => {
        while (l.length < t.length * 4) l.push(om[0], om[1], om[2], ledd);
    };
    f(b, (ledd, om, g) => {
        fyll(0, [0, 0, 0]);
        g();
        fyll(ledd, om);
    });
    fyll(0, [0, 0, 0]);
    const g = b.geo(skygge);
    g.setAttribute('ledd', new T.Float32BufferAttribute(l, 4));
    return g;
};
const ball = (d = 2) =>
    grov
        ? d > 1
            ? new T.SphereGeometry(1, d > 2 ? 9 : 7, d > 2 ? 6 : 5)
            : new T.OctahedronGeometry(1, 1)
        : d > 2
          ? new T.SphereGeometry(1, 16, 10)
          : d > 1
            ? new T.SphereGeometry(1, 11, 8)
            : new T.IcosahedronGeometry(1, 1);
/** To farger: rygg og buk. */
const pels =
    (rygg: string, buk: string, der = -0.15) =>
    (_: number, __: number, ___: number, n: number) =>
        toner(buk, rygg, (n - der) * 2.2 + 0.4);
const oyne = (b: MykBygg, x: number, y: number, z: number, s: number, c = '#1d1417') => {
    for (const q of [-1, 1]) {
        b.kule(s, c, q * x, y, z, 0, 0, 0, [0.6, 1.1, 1], 1);
        b.kule(s * 0.34, '#ffffff', q * (x + s * 0.42), y + s * 0.42, z + s * 0.45, 0, 0, 0, 1, 0);
    }
};

/** En rund form dreid rundt en akse, med tykkelsen gitt fra ende til ende. */
const dreid = (r: number[], l: number) =>
    new T.LatheGeometry(
        r.map((q, i) => new T.Vector2(q, (i / (r.length - 1) - 0.5) * l)),
        grov ? 7 : 12
    );
/** Sadelkledet: ei stripe stoff over ryggen, med en lys kant. Det vises bare på dyret som er ditt. */
const kledet = (b: MykBygg, del: Del, y: number, z: number, rx: number, ry: number) =>
    del(KLEDE, [0, y, z], () => {
        for (const [l, k, f, a] of [
            [0.5, 1, '!#ffffff', 1.75],
            [0.58, 0.985, '#ffe9b8', 1.86],
        ] as const)
            b.legg(
                new T.CylinderGeometry(1, 1, l, grov ? 8 : 14, 1, true, Math.PI - a, a * 2),
                f,
                0,
                y,
                z,
                Math.PI / 2,
                0,
                0,
                [rx * k, 1, ry * k]
            );
        // En pute å sitte på.
        b.kule(
            1,
            '!#ffffff',
            0,
            y + ry * 0.93,
            z - 0.02,
            0,
            0,
            0,
            [0.2, 0.075, 0.23],
            grov ? 1 : 2
        );
    });
/** Skjerfet rundt halsen følger med når dyret snur på hodet. */
const skjerfet = (b: MykBygg, del: Del, om: P3, p: P3, r: number, vipp: number) =>
    del(SKJERF, om, () => {
        b.legg(
            new T.TorusGeometry(r, 0.06, grov ? 4 : 7, grov ? 8 : 14),
            '!#ffffff',
            ...p,
            vipp,
            0,
            0,
            [1, 1.05, 1.2]
        );
        b.kule(0.075, '!#ffffff', r * 0.75, p[1] - 0.05, p[2] + r * 0.75, 0, 0, 0, 1, 1);
        for (const [q, l] of [
            [0.1, 0.3],
            [0.32, 0.24],
        ])
            b.legg(
                new T.BoxGeometry(0.1, l, 0.03),
                '!#ffffff',
                r * 0.8 + q * 0.12,
                p[1] - 0.06 - l / 2,
                p[2] + r * 0.72 - q * 0.2,
                0.15,
                0.5,
                q
            );
    });
const hjortedyr = (stor: boolean) =>
    form((b, del) => {
        const R = stor ? '#9a5f38' : '#b87c4a',
            B = '#f0d9b4',
            K = pels(R, B);
        // Kroppen i ett stykke: lår, mage og bringe som glir i hverandre.
        b.mal(
            dreid(
                [0.02, 0.2, 0.31, 0.352, 0.346, 0.328, 0.322, 0.334, 0.352, 0.33, 0.21, 0.02],
                1.5
            ),
            K,
            0,
            1.15,
            -0.01,
            Math.PI / 2,
            0,
            0,
            [0.95, 1, 1.06]
        );
        b.mal(ball(2), () => fg('#fbf0dc'), 0, 1.15, -0.64, 0, 0, 0, [0.21, 0.25, 0.14]);
        kledet(b, del, 1.15, -0.03, 0.335, 0.36);
        for (let i = 0; i < (stor ? 0 : 14); i++)
            for (const s of [-1, 1])
                b.kule(
                    0.035,
                    '#f6e3c2',
                    s * (0.27 + 0.03 * Math.sin(i * 5)),
                    1.28 + 0.09 * Math.sin(i * 2.7),
                    -0.5 + i * 0.066,
                    0,
                    0,
                    0,
                    [0.5, 1, 1],
                    0
                );
        del(HALE, [0, 1.32, -0.7], () => {
            b.mal(
                ball(1),
                (_, __, n) => toner('#fbf0dc', R, n * 2 + 0.6),
                0,
                1.24,
                -0.77,
                0.5,
                0,
                0,
                [0.07, 0.17, 0.07]
            );
        });
        for (const [x, z, k] of [
            [-0.18, 0.42, BEIN],
            [0.18, 0.42, BEIN2],
            [-0.19, -0.46, BEIN2],
            [0.19, -0.46, BEIN],
        ] as const)
            del(k, [x, 1.0, z], () => {
                const bak = z < 0 ? -1 : 1,
                    c = (_: number, y: number) => toner('#4c3128', R, y * 2.6);
                slange(
                    b,
                    [
                        [x, 1.16, z],
                        [x * 1.05, 0.78, z + 0.05 * bak],
                        [x, 0.46, z - (bak < 0 ? 0.09 : -0.01)],
                        [x, 0.05, z + 0.01],
                    ],
                    bak < 0 ? 0.2 : 0.16,
                    0.05,
                    c,
                    8,
                    7
                );
                b.ror(0.05, 0.075, 0.12, 7, '#2b1c1a', x, 0.05, z + 0.02);
            });
        del(HODE, [0, 1.25, 0.52], () => {
            slange(
                b,
                [
                    [0, 1.12, 0.36],
                    [0, 1.4, 0.62],
                    [0, 1.72, 0.76],
                ],
                stor ? 0.27 : 0.21,
                0.13,
                (x, y, z, n) => pels(stor ? '#7f4c2e' : R, B, -0.4)(x, y, z, n - (z - 0.6)),
                7,
                10
            );
            b.mal(ball(2), K, 0, 1.84, 0.82, 0, 0, 0, [0.165, 0.165, 0.2]);
            b.mal(ball(2), pels(R, B, 0), 0, 1.78, 1.04, 0.22, 0, 0, [0.1, 0.095, 0.2]);
            b.kule(0.05, '#2b1c1a', 0, 1.79, 1.23, 0, 0, 0, [1.1, 0.8, 0.7], 1);
            oyne(b, 0.135, 1.88, 0.93, 0.045);
            for (const s of [-1, 1]) {
                b.mal(
                    ball(1),
                    () => fg(R),
                    s * 0.25,
                    1.96,
                    0.74,
                    0,
                    0.3 * s,
                    -s * 0.62,
                    [0.17, 0.045, 0.085]
                );
                b.kule(
                    0.1,
                    '#f2c9b0',
                    s * 0.25,
                    1.965,
                    0.765,
                    0,
                    0.3 * s,
                    -s * 0.62,
                    [1.1, 0.35, 0.5],
                    1
                );
                if (!stor) continue;
                const H = '#e8d2ab';
                slange(
                    b,
                    [
                        [s * 0.08, 1.96, 0.74],
                        [s * 0.3, 2.24, 0.58],
                        [s * 0.46, 2.56, 0.6],
                        [s * 0.36, 2.84, 0.74],
                    ],
                    0.05,
                    0.018,
                    H,
                    9,
                    6
                );
                for (const [x, y, z, u, v, w] of [
                    [0.2, 2.12, 0.65, 0.24, 2.34, 0.88],
                    [0.4, 2.42, 0.58, 0.62, 2.62, 0.7],
                    [0.45, 2.6, 0.61, 0.6, 2.86, 0.52],
                ])
                    slange(
                        b,
                        [
                            [s * x, y, z],
                            [s * (x + u) * 0.51, (y + v) / 2 - 0.03, (z + w) / 2],
                            [s * u, v, w],
                        ],
                        0.034,
                        0.012,
                        H,
                        4,
                        5
                    );
            }
        });
        skjerfet(b, del, [0, 1.25, 0.52], [0, 1.45, 0.63], stor ? 0.178 : 0.158, 1.95);
    });
const kanin = () =>
    form((b, del) => {
        const R = '!#ffffff',
            r = pels('#c9a27a', '#f8ead4', -0.3);
        void R;
        b.mal(ball(3), r, 0, 0.23, -0.04, -0.1, 0, 0, [0.18, 0.19, 0.27]);
        b.mal(ball(2), r, 0, 0.24, -0.16, 0, 0, 0, [0.19, 0.2, 0.18]);
        b.kule(0.085, '#fffaf0', 0, 0.27, -0.35, 0, 0, 0, 1, 2);
        for (const s of [-1, 1]) {
            del(BEIN, [s * 0.13, 0.2, -0.14], () => {
                b.mal(ball(2), r, s * 0.14, 0.16, -0.12, 0, 0, 0, [0.075, 0.14, 0.14]);
                b.mal(
                    ball(1),
                    () => fg('#f3e0c6'),
                    s * 0.14,
                    0.035,
                    -0.04,
                    0,
                    0,
                    0,
                    [0.05, 0.04, 0.14]
                );
            });
            del(BEIN2, [s * 0.08, 0.2, 0.14], () => {
                b.mal(
                    ball(1),
                    () => fg('#f3e0c6'),
                    s * 0.08,
                    0.08,
                    0.16,
                    0.2,
                    0,
                    0,
                    [0.042, 0.11, 0.05]
                );
            });
        }
        del(HODE, [0, 0.3, 0.12], () => {
            b.mal(ball(2), r, 0, 0.41, 0.22, 0, 0, 0, [0.135, 0.13, 0.155]);
            b.kule(0.07, '#fbf0e0', 0, 0.37, 0.34, 0, 0, 0, [1.05, 0.7, 0.7], 1);
            b.kule(0.022, '#e58a92', 0, 0.4, 0.39, 0, 0, 0, [1.2, 0.8, 0.7], 1);
            oyne(b, 0.108, 0.44, 0.28, 0.036);
            for (const s of [-1, 1]) {
                b.mal(
                    ball(2),
                    () => fg('#c9a27a'),
                    s * 0.075,
                    0.67,
                    0.14,
                    -0.22,
                    0,
                    -s * 0.16,
                    [0.048, 0.2, 0.03]
                );
                b.mal(
                    ball(1),
                    () => fg('#f3b5a8'),
                    s * 0.077,
                    0.665,
                    0.163,
                    -0.22,
                    0,
                    -s * 0.16,
                    [0.026, 0.155, 0.014]
                );
            }
        });
    });
const geit = () =>
    form((b, del) => {
        const H = '#f7f2ea',
            S = '#cfc6c4',
            K = pels(H, S, -0.5);
        b.mal(
            dreid([0.02, 0.2, 0.31, 0.35, 0.355, 0.35, 0.35, 0.36, 0.37, 0.34, 0.22, 0.02], 1.24),
            K,
            0,
            0.95,
            -0.03,
            Math.PI / 2,
            0,
            0,
            [0.95, 1, 1.04]
        );
        kledet(b, del, 0.95, -0.03, 0.36, 0.385);
        // Lang pels som henger under magen.
        for (let i = 0; i < 9; i++)
            for (const s of [-1, 1])
                b.kjegle(
                    0.09,
                    0.34,
                    5,
                    i % 2 ? '#e9e1da' : '#f7f2ea',
                    s * 0.23,
                    0.6 - 0.03 * (i % 3),
                    -0.42 + i * 0.1,
                    Math.PI,
                    0,
                    s * 0.12
                );
        del(HALE, [0, 1.1, -0.6], () => {
            b.mal(ball(1), () => fg(H), 0, 1.18, -0.66, -0.6, 0, 0, [0.06, 0.13, 0.06]);
        });
        for (const [x, z, k] of [
            [-0.18, 0.32, BEIN],
            [0.18, 0.32, BEIN2],
            [-0.18, -0.38, BEIN2],
            [0.18, -0.38, BEIN],
        ] as const)
            del(k, [x, 0.8, z], () => {
                slange(
                    b,
                    [
                        [x, 0.9, z],
                        [x, 0.48, z + 0.03],
                        [x, 0.06, z],
                    ],
                    0.17,
                    0.065,
                    (_, y) => toner('#d8cdc6', H, y * 2),
                    6,
                    7
                );
                b.ror(0.065, 0.085, 0.12, 7, '#3c3136', x, 0.05, z + 0.01);
            });
        del(HODE, [0, 1.12, 0.42], () => {
            slange(
                b,
                [
                    [0, 1, 0.3],
                    [0, 1.22, 0.5],
                    [0, 1.44, 0.6],
                ],
                0.25,
                0.14,
                K,
                6,
                9
            );
            b.mal(ball(2), K, 0, 1.52, 0.68, 0.4, 0, 0, [0.15, 0.15, 0.23]);
            b.kule(0.075, '#e9d3cb', 0, 1.43, 0.87, 0, 0, 0, [1, 0.85, 0.7], 1);
            b.kjegle(0.075, 0.26, 6, '#e9e1da', 0, 1.27, 0.8, Math.PI - 0.2);
            oyne(b, 0.12, 1.57, 0.74, 0.038);
            for (const s of [-1, 1]) {
                b.mal(
                    ball(1),
                    () => fg('#e9e1da'),
                    s * 0.22,
                    1.54,
                    0.58,
                    0,
                    0,
                    s * 0.35,
                    [0.14, 0.035, 0.06]
                );
                slange(
                    b,
                    [
                        [s * 0.07, 1.62, 0.6],
                        [s * 0.11, 1.86, 0.5],
                        [s * 0.17, 1.95, 0.27],
                        [s * 0.22, 1.86, 0.08],
                    ],
                    0.06,
                    0.014,
                    (_, y) => toner('#6f625f', '#a3948a', y * 3 - 5),
                    9,
                    7
                );
            }
        });
        skjerfet(b, del, [0, 1.12, 0.42], [0, 1.19, 0.47], 0.18, 1.95);
    });
const sau = () =>
    form((b, del) => {
        const ull = (_: number, y: number, __: number, n: number) =>
            toner('#d8c9b8', '#fffaf0', n * 0.9 + 0.35 + (y - 0.7) * 0.3);
        b.mal(ball(2), ull, 0, 0.7, 0, 0, 0, 0, [0.38, 0.36, 0.5]);
        for (let i = 0; i < 22; i++) {
            const a = i * 2.4,
                h = 1 - (i / 21) * 1.45,
                d = Math.sqrt(Math.max(0, 1 - h * h));
            b.mal(
                ball(1),
                ull,
                Math.sin(a) * d * 0.33,
                0.72 + h * 0.31,
                Math.cos(a) * d * 0.46,
                a,
                i,
                0,
                [0.17, 0.155, 0.17]
            );
        }
        del(HALE, [0, 0.85, -0.5], () => {
            b.mal(ball(1), ull, 0, 0.72, -0.55, 0, 0, 0, [0.08, 0.13, 0.08]);
        });
        for (const [x, z, k] of [
            [-0.17, 0.27, BEIN],
            [0.17, 0.27, BEIN2],
            [-0.17, -0.29, BEIN2],
            [0.17, -0.29, BEIN],
        ] as const)
            del(k, [x, 0.5, z], () => {
                b.ror(0.06, 0.05, 0.5, 7, '#4a3a3c', x, 0.25, z);
            });
        del(HODE, [0, 0.82, 0.4], () => {
            b.mal(ball(2), () => fg('#54434a'), 0, 0.88, 0.62, 0.45, 0, 0, [0.13, 0.13, 0.21]);
            for (const [x, y, z, s] of [
                [0, 1.03, 0.52, 0.14],
                [0.09, 1, 0.45, 0.12],
                [-0.09, 1, 0.45, 0.12],
            ])
                b.mal(ball(1), ull, x, y, z, 0, 0, 0, [s, s * 0.9, s]);
            for (const s of [-1, 1]) {
                b.kule(0.034, '#fffdf6', s * 0.105, 0.94, 0.69, 0, 0, 0, [0.7, 1.1, 1], 1);
                b.kule(0.02, '#1d1417', s * 0.12, 0.94, 0.71, 0, 0, 0, [0.7, 1.1, 1], 0);
                b.mal(
                    ball(1),
                    () => fg('#54434a'),
                    s * 0.2,
                    0.94,
                    0.52,
                    0,
                    0,
                    -s * 0.35,
                    [0.12, 0.03, 0.055]
                );
            }
        });
    });
const hone = () =>
    form((b, del) => {
        const c = (_: number, y: number, __: number, n: number) =>
            toner('#d98d4a', '#fff3dc', n * 0.6 + 0.6 + (y - 0.3));
        b.mal(ball(2), c, 0, 0.32, 0, -0.2, 0, 0, [0.17, 0.17, 0.23]);
        for (let i = -2; i < 3; i++)
            b.mal(
                ball(1),
                () => fg(i % 2 ? '#b5623f' : '#e8a45c'),
                i * 0.045,
                0.48 - Math.abs(i) * 0.02,
                -0.24,
                -0.65,
                i * 0.2,
                0,
                [0.03, 0.16, 0.06]
            );
        for (const s of [-1, 1]) {
            del(s < 0 ? BEIN : BEIN2, [s * 0.06, 0.2, 0], () => {
                b.ror(0.014, 0.014, 0.2, 4, '#f2a93a', s * 0.06, 0.1, 0);
                for (const q of [-1, 0, 1])
                    b.boks(
                        0.014,
                        0.014,
                        0.08,
                        '#f2a93a',
                        s * 0.06 + q * 0.025,
                        0.01,
                        0.035,
                        0,
                        q * 0.6
                    );
            });
            del(s < 0 ? VINGE : VINGE2, [s * 0.14, 0.38, 0.03], () => {
                b.mal(
                    ball(1),
                    () => fg('#e8a45c'),
                    s * 0.17,
                    0.33,
                    -0.03,
                    -0.3,
                    0,
                    s * 0.12,
                    [0.035, 0.1, 0.16]
                );
            });
        }
        del(HODE, [0, 0.36, 0.12], () => {
            slange(
                b,
                [
                    [0, 0.34, 0.12],
                    [0, 0.48, 0.2],
                    [0, 0.56, 0.21],
                ],
                0.11,
                0.075,
                '#fff3dc',
                5,
                8
            );
            b.mal(ball(2), () => fg('#fff3dc'), 0, 0.6, 0.22, 0, 0, 0, [0.078, 0.08, 0.085]);
            b.kjegle(0.03, 0.09, 5, '#f2a93a', 0, 0.595, 0.33, Math.PI / 2);
            b.kule(0.03, '#d9473f', 0, 0.54, 0.29, 0, 0, 0, [0.6, 1.1, 0.6], 0);
            for (let i = 0; i < 3; i++)
                b.kule(
                    0.032,
                    '#d9473f',
                    0,
                    0.69 - i * 0.008,
                    0.25 - i * 0.04,
                    0,
                    0,
                    0,
                    [0.5, 1, 1],
                    0
                );
            oyne(b, 0.066, 0.62, 0.25, 0.016);
        });
    });
const and = () =>
    form((b, del) => {
        const c = (_: number, y: number, z: number, n: number) =>
            z > 0.18
                ? toner('#7a4a36', '#a8683f', n + 0.5)
                : toner('#e9e0d4', '#a99a90', (y - 0.02) * 6);
        b.mal(ball(3), c, 0, 0.08, 0, 0, 0, 0, [0.19, 0.15, 0.32]);
        b.mal(ball(1), () => fg('#fbf6ee'), 0, 0.16, -0.31, -0.6, 0, 0, [0.07, 0.05, 0.12]);
        for (const s of [-1, 1])
            del(s < 0 ? VINGE : VINGE2, [s * 0.13, 0.16, 0], () => {
                b.mal(
                    ball(1),
                    (_, __, z) => fg(z < -0.12 ? '#4f7fc4' : '#8d8078'),
                    s * 0.17,
                    0.13,
                    -0.04,
                    0,
                    0,
                    s * 0.1,
                    [0.045, 0.08, 0.2]
                );
            });
        del(HODE, [0, 0.14, 0.2], () => {
            slange(
                b,
                [
                    [0, 0.1, 0.18],
                    [0, 0.26, 0.27],
                    [0, 0.35, 0.26],
                ],
                0.1,
                0.07,
                '#2f7a56',
                5,
                8
            );
            b.legg(
                new T.TorusGeometry(0.085, 0.016, 5, 12).rotateX(1.2),
                '#fffaf0',
                0,
                0.215,
                0.255
            );
            b.mal(
                ball(2),
                (_, __, ___, n) => toner('#256648', '#3f9a6c', n + 0.4),
                0,
                0.4,
                0.29,
                0,
                0,
                0,
                [0.085, 0.085, 0.105]
            );
            b.mal(ball(1), () => fg('#f2b33a'), 0, 0.38, 0.42, 0.1, 0, 0, [0.05, 0.02, 0.08]);
            oyne(b, 0.074, 0.425, 0.33, 0.017);
        });
    });
/** En liten fugl med tverr hale. «!» er fargen til flokken. */
const fugl = () =>
    form((b, del) => {
        b.kule(0.1, '!#ffffff', 0, 0.12, 0, -0.35, 0, 0, [0.8, 0.8, 1.5], 2);
        b.kule(0.075, '#fdf3e4', 0, 0.095, 0.05, -0.35, 0, 0, [0.8, 0.8, 1.2], 1);
        for (const s of [-1, 1]) {
            b.boks(0.035, 0.012, 0.17, '!#d8d8d8', s * 0.03, 0.15, -0.2, -0.1, s * 0.22);
            b.ror(0.007, 0.007, 0.08, 3, '#e8a05a', s * 0.03, 0.03, 0.01);
            // Vingene er foldet ut. Når fuglen sitter, svinges de ned langs kroppen.
            del(s < 0 ? VINGE : VINGE2, [s * 0.05, 0.16, 0], () => {
                b.kule(
                    0.1,
                    '!#e6e6e6',
                    s * 0.17,
                    0.165,
                    -0.01,
                    0,
                    -s * 0.12,
                    0,
                    [1.35, 0.13, 0.75],
                    1
                );
                b.kule(
                    0.1,
                    '!#b9b9b9',
                    s * 0.33,
                    0.165,
                    -0.05,
                    0,
                    -s * 0.42,
                    0,
                    [1.25, 0.1, 0.45],
                    1
                );
            });
        }
        del(HODE, [0, 0.17, 0.08], () => {
            b.kule(0.068, '!#ffffff', 0, 0.225, 0.13, 0, 0, 0, 1, 2);
            b.kjegle(0.02, 0.06, 4, '#f2a93a', 0, 0.22, 0.215, Math.PI / 2);
            oyne(b, 0.054, 0.24, 0.16, 0.014);
        });
    }, 0.05);
const orn = () =>
    form((b, del) => {
        const br = (_: number, __: number, z: number, n: number) =>
            toner('#4a3026', '#8a5d3c', n * 0.5 + 0.4 + z * 0.3);
        b.mal(ball(2), br, 0, 0, 0, 0, 0, 0, [0.19, 0.17, 0.52]);
        b.mal(ball(2), () => fg('#fbf6ee'), 0, 0.05, 0.55, 0, 0, 0, [0.13, 0.13, 0.17]);
        b.kjegle(0.055, 0.17, 6, '#f2b33a', 0, 0.02, 0.76, Math.PI / 2 + 0.3);
        for (let i = -2; i < 3; i++)
            b.boks(
                0.13,
                0.025,
                0.46,
                i % 2 ? '#fbf6ee' : '#e9ddcb',
                i * 0.085,
                0,
                -0.66,
                0,
                i * -0.17
            );
        for (const s of [-1, 1])
            del(s < 0 ? VINGE : VINGE2, [s * 0.12, 0.05, 0.1], () => {
                b.mal(ball(2), br, s * 0.62, 0.07, 0.1, 0, 0, s * 0.06, [0.56, 0.055, 0.27]);
                b.mal(ball(2), br, s * 1.25, 0.1, 0.04, 0, s * 0.18, 0, [0.42, 0.04, 0.22]);
                for (let i = 0; i < 5; i++) {
                    const a = s * (0.5 + i * 0.27);
                    b.boks(
                        0.09,
                        0.02,
                        0.6,
                        i % 2 ? '#3c2620' : '#5a3b2c',
                        s * (1.62 - i * 0.05),
                        0.1,
                        0.02 - i * 0.1,
                        0,
                        a + (s > 0 ? 1 : -1) * 0.62
                    );
                }
                for (let i = 0; i < 6; i++)
                    b.boks(
                        0.16,
                        0.02,
                        0.34,
                        i % 2 ? '#3c2620' : '#5a3b2c',
                        s * (0.28 + i * 0.17),
                        0.06,
                        -0.2
                    );
            });
    }, 0);
/** «!» er fargen på vingene. Den lyser av seg selv om natta når `glod` er på. */
const sommerfugl = () =>
    form((b, del) => {
        b.kule(0.018, '#3a2a30', 0, 0, 0, 0, 0, 0, [1, 1, 3.6], 1);
        for (const s of [-1, 1]) {
            b.boks(0.005, 0.005, 0.07, '#3a2a30', s * 0.018, 0.02, 0.08, -0.6, s * 0.4);
            del(s < 0 ? VINGE : VINGE2, [0, 0, 0], () => {
                b.kule(0.1, '!#ffffff', s * 0.105, 0, 0.045, 0, s * -0.5, 0, [1.05, 0.05, 0.75], 1);
                b.kule(0.08, '!#e2e2e2', s * 0.08, 0, -0.065, 0, s * 0.5, 0, [1, 0.05, 0.8], 1);
                b.kule(0.034, '#fff6e0', s * 0.14, 0.004, 0.06, 0, 0, 0, [1, 0.12, 1], 1);
                b.kule(0.024, '#3a2a30', s * 0.175, 0.002, 0.07, 0, 0, 0, [1, 0.2, 1], 0);
            });
        }
    }, 0);
const krabbe = () =>
    form((b, del) => {
        const c = (_: number, y: number, __: number, n: number) =>
            toner('#f7c9a0', '#e2553f', n * 1.4 + 0.6 + y);
        b.mal(ball(2), c, 0, 0.17, 0, 0, 0, 0, [0.25, 0.12, 0.18]);
        for (const s of [-1, 1]) {
            b.ror(0.012, 0.012, 0.1, 4, '#c9402f', s * 0.07, 0.3, 0.1);
            b.kule(0.035, '#fffdf6', s * 0.07, 0.36, 0.1, 0, 0, 0, 1, 1).kule(
                0.02,
                '#1d1417',
                s * 0.07,
                0.365,
                0.128,
                0,
                0,
                0,
                1,
                1
            );
            for (let i = 0; i < 3; i++)
                del(i % 2 ? BEIN : BEIN2, [s * 0.2, 0.15, -0.1 + i * 0.07], () => {
                    const z = -0.12 + i * 0.09;
                    slange(
                        b,
                        [
                            [s * 0.18, 0.16, z],
                            [s * 0.34, 0.24, z * 1.4],
                            [s * 0.42, 0, z * 1.8],
                        ],
                        0.03,
                        0.012,
                        '#d14a36',
                        5,
                        5
                    );
                });
            del(s < 0 ? VINGE : VINGE2, [s * 0.2, 0.17, 0.12], () => {
                slange(
                    b,
                    [
                        [s * 0.2, 0.17, 0.12],
                        [s * 0.34, 0.2, 0.2],
                        [s * 0.32, 0.26, 0.32],
                    ],
                    0.035,
                    0.03,
                    '#d14a36',
                    5,
                    6
                );
                b.mal(ball(1), c, s * 0.3, 0.3, 0.38, 0.4, 0, 0, [0.075, 0.06, 0.1]);
                b.kjegle(0.04, 0.13, 5, '#e2553f', s * 0.265, 0.35, 0.48, 1.2, s * 0.2).kjegle(
                    0.03,
                    0.11,
                    5,
                    '#f07a5c',
                    s * 0.34,
                    0.32,
                    0.48,
                    1.4,
                    -s * 0.2
                );
            });
        }
    });
const fisk = () =>
    form((b, del) => {
        b.mal(
            ball(2),
            (_, y) => toner('#fdf6e6', '#5f93b8', y * 6 + 0.5),
            0,
            0,
            0,
            0,
            0,
            0,
            [0.07, 0.12, 0.27]
        );
        b.kule(0.05, '#f29a5a', 0, -0.03, 0.1, 0, 0, 0, [1.3, 0.8, 1.4], 1);
        b.boks(0.015, 0.1, 0.14, '#4f7fa0', 0, 0.13, -0.02, -0.4);
        oyne(b, 0.05, 0.03, 0.18, 0.022);
        del(HALE, [0, 0, -0.22], () => {
            for (const s of [-1, 1])
                b.boks(0.015, 0.07, 0.19, '#4f7fa0', 0, s * 0.055, -0.32, s * 0.55);
        });
    });

/** Den store fuglen som en sjelden gang flyr over landet. Vingene er brede, og halen er lange bånd. */
/** Reven som viser vei. Halen har en lys tupp, så du ser den i høyt gress. */
const rev = () =>
    form((b, del) => {
        const R = '#d9692c',
            H = '#fff4e2',
            M = '#33222a',
            K = pels(R, H, -0.45);
        // Kroppen i ett stykke: bringe, smal midje og lår.
        b.mal(
            dreid([0.02, 0.1, 0.148, 0.158, 0.143, 0.132, 0.14, 0.162, 0.168, 0.135, 0.03], 0.86),
            K,
            0,
            0.47,
            -0.02,
            Math.PI / 2,
            0,
            0,
            [1, 1, 1.1]
        );
        b.mal(ball(2), () => fg(H), 0, 0.46, 0.3, -0.35, 0, 0, [0.12, 0.155, 0.11]);
        for (const [x, z, k] of [
            [-0.08, 0.22, BEIN],
            [0.08, 0.22, BEIN2],
            [-0.085, -0.27, BEIN2],
            [0.085, -0.27, BEIN],
        ] as const)
            del(k, [x, 0.42, z], () => {
                slange(
                    b,
                    [
                        [x, 0.46, z],
                        [x * 1.05, 0.26, z + (z < 0 ? -0.05 : 0.02)],
                        [x, 0.04, z],
                    ],
                    0.075,
                    0.035,
                    (_, y) => toner(M, R, (y - 0.2) * 6),
                    6,
                    6
                );
                b.mal(ball(1), () => fg(M), x, 0.03, z + 0.025, 0, 0, 0, [0.042, 0.032, 0.062]);
            });
        del(HALE, [0, 0.5, -0.36], () => {
            // Halen: smal ved rota, tykk i midten, og med hvit tupp.
            b.mal(
                dreid([0.03, 0.05, 0.075, 0.105, 0.128, 0.135, 0.125, 0.1, 0.06, 0.01], 0.78),
                (_, __, z, n) => (z < -0.86 ? fg(H) : toner('#f0a25e', R, (n + 0.7) * 1.4)),
                0,
                0.56,
                -0.7,
                -Math.PI / 2 + 0.2,
                0,
                0
            );
        });
        del(HODE, [0, 0.56, 0.28], () => {
            slange(
                b,
                [
                    [0, 0.5, 0.22],
                    [0, 0.62, 0.32],
                    [0, 0.7, 0.38],
                ],
                0.12,
                0.1,
                K,
                4,
                8
            );
            b.mal(ball(2), K, 0, 0.74, 0.42, 0, 0, 0, [0.145, 0.125, 0.14]);
            for (const s of [-1, 1]) {
                b.mal(
                    ball(2),
                    () => fg(H),
                    s * 0.085,
                    0.69,
                    0.46,
                    0,
                    s * 0.5,
                    0,
                    [0.075, 0.07, 0.11]
                );
                b.mal(
                    new T.ConeGeometry(0.075, 0.2, 5, 2),
                    (_, y) => toner(R, M, (y - 0.9) * 12),
                    s * 0.095,
                    0.9,
                    0.38,
                    -0.1,
                    0,
                    -s * 0.2,
                    [1, 1, 0.55]
                );
                b.kjegle(0.045, 0.12, 5, '#f7d9c4', s * 0.093, 0.875, 0.415, -0.1, 0, -s * 0.2);
            }
            b.mal(ball(2), pels(R, H, 0.15), 0, 0.7, 0.57, 0.15, 0, 0, [0.06, 0.052, 0.13]);
            b.kule(0.03, M, 0, 0.72, 0.7, 0, 0, 0, [1.15, 0.85, 0.8], 1);
            oyne(b, 0.088, 0.775, 0.525, 0.028);
        });
    });
/** Undersiden får bare lys fra bakken, og det er grønt. Derfor er fargene der lysere og varmere. */
const varmUnder = (c: T.Color) => ((c.r *= 2), (c.g *= 1.45), (c.b *= 1.75), c);
const stormfugl = () =>
    form((b, del) => {
        const kropp = (_: number, __: number, z: number, n: number) =>
                n < -0.1
                    ? varmUnder(toner('#fffaf0', '#ffe9b8', -n))
                    : toner('#1f6f8c', '#48b7b4', n * 0.6 + 0.2 + z * 0.3),
            FJ = ['#1f6f8c', '#2f93a3', '#48b7b4', '#8fd9c4'];
        b.mal(ball(3), kropp, 0, 0, 0, 0, 0, 0, [0.2, 0.19, 0.56]);
        b.mal(ball(2), kropp, 0, 0.04, 0.42, 0, 0, 0, [0.15, 0.15, 0.26]);
        slange(
            b,
            [
                [0, 0.05, 0.5],
                [0, 0.15, 0.72],
                [0, 0.17, 0.9],
            ],
            0.12,
            0.08,
            (x, y, z, n) => kropp(x, y, z, n),
            6,
            9
        );
        b.mal(ball(2), kropp, 0, 0.19, 0.95, 0, 0, 0, [0.095, 0.095, 0.13]);
        b.kjegle(0.045, 0.24, 7, '#f2b33a', 0, 0.16, 1.13, Math.PI / 2 + 0.25);
        oyne(b, 0.078, 0.22, 1, 0.02, '#2a1a30');
        for (let i = 0; i < 4; i++)
            slange(
                b,
                [
                    [0, 0.24, 0.95 - i * 0.03],
                    [0, 0.36 + i * 0.015, 0.84 - i * 0.06],
                    [0, 0.4 + i * 0.01, 0.68 - i * 0.09],
                ],
                0.022,
                0.008,
                i % 2 ? '#ffd257' : '#ff9b54',
                6,
                4
            );
        del(HALE, [0, 0, -0.45], () => {
            for (let i = -2; i <= 2; i++) {
                const l = 1.5 - Math.abs(i) * 0.24;
                slange(
                    b,
                    [
                        [i * 0.05, 0, -0.42],
                        [i * 0.13, 0.03, -0.42 - l * 0.5],
                        [i * 0.24, -0.02, -0.42 - l],
                    ],
                    0.055,
                    0.03,
                    (_, __, z) => toner('#ffd257', FJ[1], (z + 0.5 + l) * 0.9),
                    9,
                    5
                );
                b.kule(
                    0.085,
                    '#ffd257',
                    i * 0.245,
                    -0.02,
                    -0.46 - l,
                    0,
                    0,
                    0,
                    [1, 0.25, 1.35],
                    1
                ).kule(0.048, '!#ffffff', i * 0.245, 0.0, -0.46 - l, 0, 0, 0, [1, 0.5, 1.3], 1);
            }
        });
        for (const s of [-1, 1])
            del(s < 0 ? VINGE : VINGE2, [s * 0.13, 0.05, 0.1], () => {
                b.mal(ball(2), kropp, s * 0.55, 0.07, 0.12, 0, 0, s * 0.05, [0.52, 0.06, 0.24]);
                b.mal(ball(2), kropp, s * 1.2, 0.11, 0.1, 0, s * 0.16, 0, [0.46, 0.045, 0.17]);
                // Tre lag med fjær, lengst ytterst.
                for (let l = 0; l < 3; l++)
                    for (let i = 0; i < 12; i++) {
                        const u = i / 11,
                            a = s * (0.05 + u * u * 1.05),
                            L = (0.62 + 0.3 * u) * (1 - l * 0.28),
                            x = s * (0.2 + u * 1.42);
                        b.mal(
                            ball(1),
                            (_, __, z, n) =>
                                n < 0
                                    ? varmUnder(toner('#ffe9b0', '#a8ecdf', (z + 0.55) * 2))
                                    : toner(
                                          l === 0 && u > 0.35 ? '#ffe9b0' : FJ[l + 1],
                                          FJ[l],
                                          (z + 0.55) * 2
                                      ),
                            x + Math.sin(a) * L * 0.5,
                            0.07 + 0.04 * u + l * 0.012,
                            0.06 - u * 0.02 - Math.cos(a) * L * 0.5,
                            0,
                            -a,
                            0,
                            [0.075, 0.014, L * 0.55]
                        );
                    }
                for (let i = 0; i < 4; i++)
                    b.kule(
                        0.035,
                        '!#ffffff',
                        s * (0.5 + i * 0.27),
                        0.125 + i * 0.006,
                        0.14 - i * 0.02,
                        0,
                        0,
                        0,
                        [1, 0.4, 1],
                        1
                    );
            });
    }, 0);
/** Hvalen. Halen slår opp og ned, og luffene står ut til siden. */
const hval = () =>
    form((b, del) => {
        const hud = (x: number, _y: number, z: number, n: number) =>
            n < -0.12 + 0.1 * Math.sin(z * 2)
                ? toner('#e9f1f2', '#b9ccd6', 0.5 + 0.5 * Math.sin(x * 16))
                : toner('#33506e', '#5d86a4', n * 0.7 + 0.15 + 0.12 * Math.sin(z * 3 + x * 5));
        slange(
            b,
            [
                [0, 0, 2.7],
                [0, 0.05, 2.2],
                [0, 0.06, 1.2],
                [0, 0.02, 0],
                [0, 0, -1.2],
                [0, 0.03, -2.1],
            ],
            0.5,
            0.5,
            hud,
            4,
            6
        );
        b.mal(ball(3), hud, 0, 0, 0.75, 0, 0, 0, [0.86, 0.8, 2.5]);
        b.mal(ball(3), hud, 0, 0.06, -1.3, 0, 0, 0, [0.52, 0.52, 1.7]);
        b.kjegle(0.16, 0.42, 7, '#41627f', 0, 0.62, -1.15, -0.6);
        oyne(b, 0.72, -0.05, 2.1, 0.07);
        for (const s of [-1, 1])
            del(s < 0 ? VINGE : VINGE2, [s * 0.7, -0.2, 1.2], () => {
                b.mal(
                    ball(2),
                    hud,
                    s * 1.4,
                    -0.32,
                    0.85,
                    0,
                    s * 0.45,
                    -s * 0.12,
                    [0.85, 0.08, 0.26]
                );
            });
        del(HODE, [0, 0.05, -2], () => {
            b.mal(ball(2), hud, 0, 0.05, -2.75, 0, 0, 0, [0.24, 0.24, 0.95]);
            for (const s of [-1, 1])
                b.mal(ball(2), hud, s * 0.62, 0.06, -3.6, 0, s * 0.55, 0, [0.72, 0.07, 0.34]);
        });
    }, 0);

const frosk = () =>
    form((b, del) => {
        const h = pels('#5fae3c', '#e9f2b0', -0.1);
        b.mal(ball(3), h, 0, 0.17, -0.02, -0.42, 0, 0, [0.17, 0.13, 0.25]);
        b.mal(ball(2), h, 0, 0.27, 0.15, -0.1, 0, 0, [0.165, 0.09, 0.14]);
        // Mørke flekker på ryggen, og en bred munn.
        for (const [x, y, z] of [
            [0.07, 0.265, -0.06],
            [-0.09, 0.23, -0.12],
            [0.01, 0.2, -0.2],
        ])
            b.kule(0.035, '#3c7a2c', x, y, z, 0, 0, 0, [1, 0.4, 1.2], 1);
        b.kule(1, '#3a6a28', 0, 0.245, 0.2, 0, 0, 0, [0.14, 0.012, 0.095], 1);
        for (const s of [-1, 1]) {
            b.kule(0.055, '#7cc94a', s * 0.09, 0.35, 0.14, 0, 0, 0, 1, 1);
            b.kule(0.036, '#f4d24a', s * 0.105, 0.362, 0.165, 0, 0, 0, 1, 1);
            b.kule(0.02, '#1d1417', s * 0.118, 0.366, 0.186, 0, 0, 0, 1, 1);
            del(BEIN, [s * 0.12, 0.13, -0.14], () => {
                b.mal(ball(2), h, s * 0.17, 0.1, -0.08, 0.3, s * 0.4, 0, [0.06, 0.075, 0.17]);
                b.mal(ball(1), h, s * 0.2, 0.025, -0.04, 0, s * 0.5, 0, [0.055, 0.02, 0.15]);
            });
            del(BEIN2, [s * 0.12, 0.16, 0.12], () => {
                slange(
                    b,
                    [
                        [s * 0.12, 0.17, 0.11],
                        [s * 0.17, 0.09, 0.15],
                        [s * 0.17, 0.02, 0.19],
                    ],
                    0.035,
                    0.022,
                    '#6cb843',
                    4,
                    6
                );
            });
        }
    });
const ekorn = () =>
    form((b, del) => {
        const h = pels('#c2602c', '#fff1da', -0.25);
        b.mal(ball(3), h, 0, 0.17, -0.02, -0.55, 0, 0, [0.115, 0.13, 0.19]);
        for (const s of [-1, 1]) {
            del(BEIN, [s * 0.08, 0.14, -0.1], () => {
                b.mal(ball(2), h, s * 0.095, 0.1, -0.09, 0, 0, 0, [0.05, 0.09, 0.09]);
                b.kule(0.03, '#8a3f1e', s * 0.095, 0.02, -0.03, 0, 0, 0, [1, 0.6, 2.1], 1);
            });
            del(BEIN2, [s * 0.06, 0.2, 0.1], () => {
                b.kule(0.028, '#c2602c', s * 0.06, 0.17, 0.14, 0.7, 0, 0, [1, 2.2, 1], 1);
                b.kule(0.022, '#8a3f1e', s * 0.035, 0.16, 0.19, 0, 0, 0, 1, 1);
            });
        }
        del(HODE, [0, 0.27, 0.08], () => {
            b.mal(ball(2), h, 0, 0.34, 0.13, 0, 0, 0, [0.088, 0.085, 0.105]);
            b.kule(0.05, '#fff1da', 0, 0.315, 0.205, 0, 0, 0, [1, 0.75, 0.9], 1);
            b.kule(0.016, '#3a1c18', 0, 0.335, 0.25, 0, 0, 0, 1, 1);
            oyne(b, 0.07, 0.365, 0.18, 0.026);
            for (const s of [-1, 1]) {
                b.kjegle(0.032, 0.12, 5, '#b2522a', s * 0.052, 0.45, 0.1, 0, 0, -s * 0.2);
                b.kjegle(0.014, 0.07, 4, '#5a2a1c', s * 0.062, 0.52, 0.1, 0, 0, -s * 0.2);
            }
        });
        // Halen er like stor som resten av dyret.
        del(HALE, [0, 0.12, -0.16], () => {
            // En dusk som bøyer seg bakover, opp og ut igjen.
            const g = dreid(
                    [0.02, 0.05, 0.08, 0.1, 0.113, 0.118, 0.114, 0.1, 0.07, 0.03, 0.004],
                    0.66
                ),
                p = g.attributes.position;
            for (let i = 0; i < p.count; i++) {
                const u = p.getY(i) / 0.66 + 0.5;
                p.setXYZ(
                    i,
                    p.getX(i) * 0.8,
                    0.1 + u * 0.6 - 0.09 * Math.max(0, u - 0.8),
                    p.getZ(i) -
                        0.17 -
                        Math.sin(Math.min(1, u * 1.5) * 1.57) * 0.13 -
                        Math.max(0, u - 0.62) * 0.36
                );
            }
            g.computeVertexNormals();
            b.mal(
                g,
                (_, y, z) => toner('#b8562a', '#f0a060', (y - 0.15) * 1.7 - (z + 0.3) * 2.5),
                0,
                0,
                0
            );
        });
    });
const pinnsvin = () =>
    form((b, del) => {
        const f = '#d8b48c';
        b.mal(
            ball(3),
            (_, y) => toner('#8a6a4c', '#5a4030', (y - 0.1) * 4),
            0,
            0.17,
            -0.03,
            0,
            0,
            0,
            [0.19, 0.17, 0.25]
        );
        const n = grov ? 26 : 74;
        for (let i = 0; i < n; i++) {
            // Pigger i et jevnt mønster over ryggen.
            const y = 0.98 - (i / n) * 0.95,
                r = Math.sqrt(1 - y * y),
                a = i * 2.39996,
                x = Math.cos(a) * r,
                z = Math.sin(a) * r;
            if (z > 0.72) continue;
            b.kjegle(
                grov ? 0.045 : 0.024,
                0.13,
                4,
                i % 3 ? '#4a3428' : '#e8d2a8',
                x * 0.2,
                0.17 + y * 0.18,
                -0.03 + z * 0.26,
                z * 1.3 - 0.35 * (1 - Math.abs(z)),
                0,
                -x * 1.3
            );
        }
        for (const s of [-1, 1]) {
            del(BEIN, [s * 0.09, 0.09, 0.09], () =>
                b.kule(0.035, f, s * 0.1, 0.035, 0.1, 0, 0, 0, [1, 1, 1.4], 1)
            );
            del(BEIN2, [s * 0.1, 0.09, -0.12], () =>
                b.kule(0.038, f, s * 0.11, 0.035, -0.12, 0, 0, 0, [1, 1, 1.4], 1)
            );
        }
        del(HODE, [0, 0.16, 0.13], () => {
            b.kule(0.095, f, 0, 0.14, 0.2, 0, 0, 0, [1, 0.95, 1.1], 2);
            b.legg(new T.ConeGeometry(0.055, 0.14, 8), f, 0, 0.125, 0.31, Math.PI / 2, 0, 0);
            b.kule(0.026, '#2a1a1c', 0, 0.128, 0.385, 0, 0, 0, 1, 1);
            oyne(b, 0.066, 0.17, 0.265, 0.02);
            for (const s of [-1, 1])
                b.kule(0.03, '#b88a68', s * 0.08, 0.215, 0.17, 0, 0, 0, [1, 1, 0.5], 1);
        });
    });

const LAGE: Record<Dyreslag, () => T.BufferGeometry> = {
    hjort: () => hjortedyr(true),
    hind: () => hjortedyr(false),
    kanin,
    geit,
    sau,
    hone,
    and,
    fugl,
    orn,
    sommerfugl,
    krabbe,
    fisk,
    rev,
    frosk,
    ekorn,
    pinnsvin,
    stormfugl,
    hval,
};

/** Formen til ett dyr. `enkel` er den som brukes på avstand og på svake maskiner. */
export const dyreform = (slag: Dyreslag, enkel: boolean) => {
    grov = enkel;
    stoffhint.v = () => EMNE.bark;
    const g = LAGE[slag]();
    stoffhint.v = null;
    grov = false;
    return g;
};
const klare = new Map<string, T.BufferGeometry>();
/** Legger inn en form som er laget i en annen tråd. Den brukes av den første flokken som trenger den. */
export const leggInnDyr = (slag: Dyreslag, enkel: boolean, g: T.BufferGeometry) =>
    klare.set(`${slag}${enkel}`, g);
const hentForm = (slag: Dyreslag, enkel: boolean) => {
    const g = klare.get(`${slag}${enkel}`);
    klare.delete(`${slag}${enkel}`);
    return g ?? dyreform(slag, enkel);
};

/** Materialet som lar delene svinge om leddene sine. Tallene per dyr: bein, nikk, vri på hodet, vinger. */
export const dyrestoff = () => {
    const m = stoff({}, 'fast', 0.3),
        f = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
        f.call(m, s, r);
        s.vertexShader =
            `attribute vec4 ledd; attribute vec4 liv;
vec3 omX(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
vec3 omY(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, c * v.z - s * v.x); }
vec3 omZ(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z); }
vec3 sving(vec3 v) {
 float k = ledd.w;
 if (k < .5) return v;
 if (k < 1.5) return omX(v, liv.x);
 if (k < 2.5) return omX(v, -liv.x);
 if (k < 3.5) return omY(omX(v, liv.y), liv.z);
 if (k < 4.5) return omZ(v, -liv.w);
 if (k < 5.5) return omZ(v, liv.w);
 if (k < 6.5) return omY(v, liv.x * .5);
 if (k < 7.5) return v * liv.w;
 return omY(omX(v * liv.w, liv.y), liv.z);
}
` +
            s.vertexShader
                .replace(
                    '#include <beginnormal_vertex>',
                    '#include <beginnormal_vertex>\n objectNormal = sving(objectNormal);'
                )
                .replace(
                    '#include <begin_vertex>',
                    '#include <begin_vertex>\n transformed = ledd.xyz + sving(transformed - ledd.xyz);'
                );
    };
    m.customProgramCacheKey = () => 'taake-dyr2';
    return m;
};
/** Mange dyr av samme slag i ett tegnekall. */
export class Flokk {
    readonly m: T.InstancedMesh;
    private liv: T.InstancedBufferAttribute;
    private maks: number;
    private M = new T.Matrix4();
    private Q = new T.Quaternion();
    private E = new T.Euler();
    private P = new T.Vector3();
    private S = new T.Vector3();
    constructor(
        til: T.Object3D,
        slag: Dyreslag,
        maks: number,
        mat: T.Material,
        skygge: boolean,
        enkel = false
    ) {
        const g = hentForm(slag, enkel);
        this.maks = maks;
        this.liv = new T.InstancedBufferAttribute(new Float32Array(maks * 4), 4);
        this.liv.setUsage(T.DynamicDrawUsage);
        g.setAttribute('liv', this.liv);
        this.m = hvitfarge(new T.InstancedMesh(g, mat, maks));
        this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        this.m.frustumCulled = false;
        this.m.castShadow = this.m.receiveShadow = skygge;
        this.m.count = 0;
        til.add(this.m);
    }
    tom() {
        this.m.count = 0;
    }
    legg(
        p: { x: number; y: number; z: number; r: number; s: number },
        liv: readonly [bein: number, nikk: number, vri: number, vinge: number],
        vipp = 0,
        krenk = 0,
        farge?: T.Color
    ) {
        const i = this.m.count;
        if (i >= this.maks || !synes(p.x, p.y + p.s, p.z, 1.6 * p.s, this.m.castShadow ? 3 : 0))
            return;
        this.M.compose(
            this.P.set(p.x, p.y, p.z),
            this.Q.setFromEuler(this.E.set(vipp, p.r, krenk, 'YXZ')),
            this.S.setScalar(p.s)
        );
        this.m.setMatrixAt(i, this.M);
        this.liv.setXYZW(i, ...liv);
        if (farge) farge.toArray(egneFarger(this.m), i * 3);
        this.m.count++;
    }
    ferdig() {
        this.m.instanceMatrix.needsUpdate = this.liv.needsUpdate = true;
        if (this.m.instanceColor!.itemSize === 3) this.m.instanceColor!.needsUpdate = true;
        this.m.visible = this.m.count > 0;
    }
    dispose() {
        this.m.geometry.dispose();
        this.m.dispose();
    }
}
