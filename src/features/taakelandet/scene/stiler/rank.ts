// «Rank»: høye, smale skikkelser med lang kjortel, og lite hode med malt ansikt.

import { GULL, LAER2, LIN } from './felles2';
import { loft, paaKropp, skall, type Maal, type Snitt } from './felles';
import { lagStil, type Deler, type Drakter } from './lagstil';
import type { Bygg } from '../bygg';
import { ring, slange, toy } from '../former';

const maal: Maal = {
    hofte: 1.0,
    hofteX: 0.07,
    laar: 0.49,
    kropp: 0.98,
    skX: 0.165,
    skY: 0.47,
    over: 0.34,
    under: 0.33,
    ut: 0.02,
    hodeY: 0.62,
    hodeZ: 0.01,
    oyeY: 0.145,
    kappeY: 0.52,
    kappeZ: -0.04,
    ryggY: 0.6,
    ryggZ: -0.18,
    vaapen: 1.1,
    steg: 0.55,
};
export const HODE: Snitt[] = [
    [0.0, 0.03, 0.03, 0.02],
    [0.035, 0.072, 0.078, 0.012],
    [0.11, 0.104, 0.112, 0.004],
    [0.2, 0.112, 0.122, -0.004],
    [0.28, 0.08, 0.088, -0.01],
    [0.31, 0.03, 0.034, -0.012],
];
export const KROPP: Snitt[] = [
    [-0.02, 0.14, 0.115],
    [0.12, 0.118, 0.096],
    [0.36, 0.158, 0.112],
    [0.47, 0.15, 0.1],
    [0.55, 0.066, 0.06],
];
/** Skjørtet, og kroppen over det. Klær som går helt ned, følger begge. */
const SKJORT: Snitt[] = [
    [-0.66, 0.275, 0.25],
    [-0.45, 0.232, 0.205],
    [-0.2, 0.175, 0.15],
    [0.0, 0.142, 0.117],
];
const HELE: Snitt[] = [...SKJORT, ...KROPP.slice(1)];
const N = 14;
const haar = (b: Bygg, foran = 0.215, skjev = 0) =>
    skall(b, HODE, '!#ffffff', {
        ut: 0.022,
        foran,
        side: 0.12,
        bak: 0.02,
        topp: 0.345,
        n: N,
        rader: 5,
        z: -0.008,
        skjev,
    });
const deler: Deler = {
    laar: (b) =>
        loft(
            b,
            [
                [-0.5, 0.042, 0.046],
                [0.04, 0.066, 0.07],
            ],
            8,
            '!#ffffff'
        ),
    legg: (b) => {
        loft(
            b,
            [
                [-0.47, 0.034, 0.038],
                [-0.27, 0.047, 0.053, -0.006],
                [-0.26, 0.047, 0.053, -0.006],
                [-0.18, 0.05, 0.056, -0.008],
                [0.03, 0.042, 0.046],
            ],
            8,
            // Øverst er leggen dekket av kjortelen, og har fargen til den.
            (_, y) => (y > -0.265 ? '!#ffffff' : LAER2)
        );
        return loft(
            b,
            [
                [-0.51, 0.044, 0.115, 0.055],
                [-0.47, 0.042, 0.1, 0.045],
                [-0.42, 0.036, 0.042],
            ],
            8,
            LAER2
        );
    },
    overarm: (b) =>
        loft(
            b,
            [
                [-0.35, 0.034, 0.036],
                [-0.1, 0.044, 0.046],
                [0.03, 0.055, 0.058],
                [0.06, 0.03, 0.03],
            ],
            8,
            '!#ffffff'
        ),
    // Ermet vider seg ut mot hånda.
    underarm: (b) => {
        loft(
            b,
            [
                [-0.3, 0.07, 0.086, -0.02],
                [-0.15, 0.046, 0.05, -0.006],
                [0.03, 0.034, 0.036],
            ],
            10,
            '!#ffffff'
        );
        return loft(
            b,
            [
                [-0.315, 0.074, 0.09, -0.021],
                [-0.285, 0.07, 0.085, -0.019],
            ],
            10,
            GULL
        );
    },
    fjern: (b) => {
        loft(
            b,
            [
                [0, 0.1, 0.12],
                [0.4, 0.08, 0.08],
            ],
            5,
            '#4d3a30'
        );
        loft(
            b,
            [
                [0.32, 0.275, 0.25],
                [0.78, 0.175, 0.15],
                [1.1, 0.12, 0.1],
                [1.34, 0.16, 0.112],
                [1.53, 0.07, 0.065],
            ],
            7,
            '!#ffffff'
        );
        for (const s of [-1, 1])
            loft(
                b,
                [
                    [0.78, 0.06, 0.08],
                    [1.45, 0.045, 0.05],
                ],
                4,
                '!#ececec',
                {},
                s * 0.2
            );
        loft(b, [HODE[0], HODE[2], HODE[4], HODE[5]], 6, '#d9a47c', {}, 0, maal.kropp + maal.hodeY);
        return skall(
            b,
            HODE,
            '#6b4630',
            { ut: 0.022, foran: 0.215, side: 0.12, bak: 0.02, topp: 0.345, n: 6 },
            0,
            maal.kropp + maal.hodeY
        );
    },
    haand: (b) =>
        loft(
            b,
            [
                [-0.13, 0.012, 0.02, 0.014],
                [-0.06, 0.024, 0.038, 0.006],
                [0.02, 0.02, 0.024],
            ],
            7,
            '!#ffffff'
        ),
    // Skjørtet svinger med beina.
    skjort: (b) => {
        const s: Snitt[] = [
            [-0.66, 0.275, 0.25],
            [-0.45, 0.232, 0.205],
            [-0.2, 0.175, 0.15],
            [0.0, 0.138, 0.113],
            [0.04, 0.12, 0.1],
        ];
        loft(b, s, N, '!#ffffff');
        loft(
            b,
            [
                [-0.67, 0.284, 0.259],
                [-0.62, 0.272, 0.247],
            ],
            N,
            (_, y) => (y < -0.669 ? '#33262a' : GULL)
        );
        return loft(
            b,
            [
                [-0.6, 0.27, 0.245],
                [-0.585, 0.267, 0.242],
            ],
            N,
            GULL
        );
    },
    kropp: (b) => {
        loft(b, KROPP, N, '!#ffffff');
        loft(
            b,
            [
                [0.09, 0.132, 0.11],
                [0.15, 0.13, 0.108],
            ],
            N,
            LAER2
        );
        slange(
            b,
            [
                [0.03, 0.12, 0.112],
                [0.05, 0, 0.13],
                [0.045, -0.2, 0.17],
            ],
            0.014,
            0.008,
            LAER2,
            5,
            5
        );
        // Høyt skjerf som skjuler haka.
        loft(
            b,
            [
                [0.49, 0.125, 0.11],
                [0.56, 0.135, 0.122],
                [0.63, 0.115, 0.11],
                [0.66, 0.085, 0.08],
            ],
            N,
            LIN
        );
        return loft(
            b,
            [
                [0.6, 0.128, 0.12],
                [0.625, 0.122, 0.116],
            ],
            N,
            GULL
        );
    },
    vest2: (b) => {
        loft(
            b,
            KROPP.map(([y, x, z]) => [y, x + 0.016, z + 0.016] as Snitt).slice(1, 4),
            N,
            '#c3ccdd'
        );
        ring(b, 0.142, 0.012, GULL, Math.PI * 2, 14, 0, 0.16, 0, Math.PI / 2, 0, 0, [1, 0.83, 1]);
        // Spisse skulderblader.
        for (const s of [-1, 1])
            for (let i = 0; i < 2; i++)
                loft(
                    b,
                    [
                        [-0.03, 0.05, 0.075],
                        [0.03, 0.075, 0.085],
                        [0.2 - i * 0.05, 0.004, 0.01],
                    ],
                    8,
                    i ? '#9aa5bd' : '#d8dfec',
                    {},
                    s * (0.15 + i * 0.015),
                    0.5 - i * 0.05,
                    0,
                    0,
                    0,
                    s * -1.25
                );
    },
    hode: (b) => {
        loft(
            b,
            [
                [-0.1, 0.038, 0.04],
                [0.06, 0.036, 0.038],
            ],
            8,
            '!#e2d2d2'
        );
        loft(b, HODE, N, '!#fffefe');
        // Smal neserygg. Resten av ansiktet er malt.
        loft(
            b,
            [
                [0.094, 0.009, 0.01, 0.11],
                [0.106, 0.0135, 0.02, 0.113],
                [0.15, 0.0045, 0.006, 0.112],
            ],
            5,
            '!#f6e2db'
        );
        for (const s of [-1, 1])
            loft(
                b,
                [
                    [0.1, 0.008, 0.02],
                    [0.135, 0.015, 0.027],
                    [0.168, 0.008, 0.018],
                ],
                6,
                '!#f3dcd7',
                {},
                s * 0.11,
                0,
                -0.004
            );
    },
    oyne: (b) => {
        for (const s of [-1, 1]) {
            loft(
                b,
                [
                    [-0.013, 0.013, 0.007],
                    [0, 0.0205, 0.0095],
                    [0.012, 0.014, 0.007],
                ],
                8,
                '#fffaf2',
                {},
                s * 0.043,
                0,
                0.1035,
                0,
                s * 0.36
            );
            loft(
                b,
                [
                    [-0.0125, 0.007, 0.008],
                    [0, 0.0115, 0.0105],
                    [0.0125, 0.008, 0.008],
                ],
                8,
                '#4a3a34',
                {},
                s * 0.041,
                0,
                0.1085,
                0,
                s * 0.34
            );
        }
    },
    kort: (b) => {
        haar(b, 0.225);
        loft(
            b,
            [
                [0.2, 0.09, 0.03, 0.09],
                [0.29, 0.1, 0.08, 0.04],
                [0.37, 0.05, 0.05, 0.0],
            ],
            9,
            '!#ece0e0',
            {},
            0.02,
            0,
            0,
            0,
            0,
            -0.15
        );
    },
    skjegg: (b) => {
        haar(b, 0.23);
        // Langt og smalt, helt ned på brystet.
        loft(
            b,
            [
                [-0.36, 0.006, 0.006, 0.17],
                [-0.2, 0.045, 0.03, 0.155],
                [-0.03, 0.078, 0.055, 0.105],
                [0.05, 0.092, 0.08, 0.05],
                [0.09, 0.102, 0.075, 0.035],
                [0.13, 0.108, 0.03, 0],
            ],
            10,
            '!#ffffff'
        );
    },
    fletter: (b) => {
        haar(b, 0.225, 0.07);
        for (const s of [-1, 1]) {
            slange(
                b,
                [
                    [s * 0.1, 0.13, 0.03],
                    [s * 0.125, 0.0, 0.075],
                    [s * 0.115, -0.2, 0.125],
                    [s * 0.1, -0.42, 0.12],
                ],
                0.032,
                0.018,
                '!#ffffff',
                8,
                6
            );
            ring(b, 0.022, 0.012, GULL, Math.PI * 2, 8, s * 0.1, -0.41, 0.12, Math.PI / 2);
        }
    },
    hale: (b) => {
        haar(b);
        slange(
            b,
            [
                [0, 0.3, -0.08],
                [0, 0.34, -0.17],
                [0, 0.18, -0.23],
                [0, -0.1, -0.2],
                [0, -0.36, -0.16],
            ],
            0.05,
            0.008,
            '!#ffffff',
            10,
            8
        );
        ring(b, 0.03, 0.014, GULL, Math.PI * 2, 9, 0, 0.32, -0.115, 0.4);
    },
    krolle: (b) => {
        haar(b);
        // En rund sky av krøller, tettest på toppen og bak.
        loft(
            b,
            [
                [0.1, 0.12, 0.09, -0.055],
                [0.17, 0.165, 0.14, -0.045],
                [0.26, 0.18, 0.16, -0.035],
                [0.35, 0.155, 0.14, -0.03],
                [0.41, 0.1, 0.09, -0.025],
                [0.435, 0.035, 0.03, -0.025],
            ],
            N,
            '!#ffffff'
        );
        for (let i = 0; i < 24; i++) {
            const a = i * 2.4,
                h = 0.41 - i * 0.0125,
                r = Math.sqrt(Math.max(0, 1 - ((h - 0.25) / 0.19) ** 2));
            if (Math.cos(a) * r > 0.4 && h < 0.3) continue;
            b.stein(
                0.074,
                i % 3 ? '!#ffffff' : '!#e9dede',
                Math.sin(a) * r * 0.142,
                h - 0.012,
                Math.cos(a) * r * 0.122 - 0.035,
                a,
                a
            );
        }
    },
    // Spiss topplue som knekker bakover.
    lue: (b) => {
        skall(b, HODE, '#7b4e2d', {
            ut: 0.012,
            foran: 0.23,
            side: 0.1,
            bak: 0.02,
            topp: 0.32,
            n: N,
        });
        loft(
            b,
            [
                [0.19, 0.134, 0.144, -0.004],
                [0.225, 0.132, 0.142, -0.006],
            ],
            N,
            GULL
        );
        loft(
            b,
            [
                [0.21, 0.126, 0.136, -0.005],
                [0.36, 0.085, 0.09, -0.03],
                [0.52, 0.045, 0.045, -0.09],
                [0.62, 0.006, 0.006, -0.18],
            ],
            N,
            '!#ffffff'
        );
    },
    kappe: (b) =>
        toy(
            b,
            12,
            7,
            (u, v) => {
                const a = (u - 0.5) * (2.1 + 0.3 * v),
                    r = 0.115 + 0.2 * v ** 0.9 + 0.02 * v * Math.cos(u * Math.PI * 9);
                return [
                    -Math.sin(a) * r * 1.25,
                    0.03 - v * 1.32 - 0.1 * v * Math.cos((u - 0.5) * 3),
                    0.04 - Math.cos(a) * r,
                ];
            },
            '!#ffffff'
        ),
    ryggsekk: (b) => {
        loft(
            b,
            [
                [0.02, 0.09, 0.06],
                [0.2, 0.125, 0.085],
                [0.42, 0.1, 0.07],
            ],
            10,
            '!#ffffff',
            {},
            0,
            0,
            -0.18
        );
        loft(
            b,
            [
                [-0.17, 0.045, 0.045],
                [0.17, 0.045, 0.045],
            ],
            10,
            '#e0c98c',
            {},
            0,
            0.47,
            -0.17,
            0,
            0,
            Math.PI / 2
        );
        toy(
            b,
            1,
            8,
            (u, v) => {
                const [x, y, z] = paaKropp(KROPP, 0.75 - v * 1.7, 0.5 - v * 0.38, 0.016);
                return [x, y + (u - 0.5) * 0.05, z];
            },
            LAER2
        );
    },
};
const forkle = (b: Bygg, f: string, kant: string) => {
    // Et langt, smalt stoffstykke foran.
    const s: Snitt[] = [
        [-0.62, 0.272, 0.247],
        [-0.45, 0.232, 0.205],
        [-0.2, 0.175, 0.15],
        [0.0, 0.142, 0.117],
        ...KROPP.slice(1),
    ];
    const del = (y0: number, y1: number, a: number, a1: number, farge: string, ut: number) =>
        toy(
            b,
            6,
            6,
            (u, v) => paaKropp(s, (u - 0.5) * (a + (a1 - a) * v), y0 + (y1 - y0) * v, ut),
            farge
        );
    del(0.4, 0.12, 0.9, 1.4, f, 0.02);
    del(0.12, -0.36, 1.4, 1.3, f, 0.02);
    del(-0.36, -0.42, 1.3, 1.28, kant, 0.021);
    del(0.145, 0.095, 6.3, 6.3, kant, 0.024);
};
const drakter: Drakter = {
    marked: {
        bryst: (b) => forkle(b, LIN, '#e07a5a'),
        hode: (b) => {
            // Hette som ender i en lang spiss.
            skall(b, HODE, '#d9483b', {
                ut: 0.045,
                foran: 0.245,
                side: 0.02,
                bak: -0.05,
                topp: 0.36,
                n: N,
                rader: 6,
                z: -0.014,
            });
            slange(
                b,
                [
                    [0, 0.31, -0.06],
                    [0, 0.34, -0.16],
                    [0, 0.2, -0.25],
                    [0, 0.02, -0.25],
                ],
                0.07,
                0.01,
                '#d9483b',
                8,
                8
            );
        },
        venstre: (b) => {
            loft(
                b,
                [
                    [-0.13, 0.08, 0.08],
                    [0, 0.13, 0.13],
                ],
                N,
                '#c8924f',
                {},
                0,
                0,
                0.06
            );
            ring(b, 0.13, 0.012, '#a8733e', Math.PI * 2, 14, 0, 0, 0.06, Math.PI / 2);
            ring(b, 0.13, 0.01, '#a8733e', Math.PI, 12, 0, 0, 0.06);
            b.kule(0.05, '#d9483b', 0.05, 0.02, 0.1, 0, 0, 0, 1, 2);
            b.kule(0.05, '#e6b03c', -0.05, 0.02, 0.09, 0, 0, 0, 1, 2);
        },
    },
};
export const rank = lagStil({
    maal,
    hodemaal: [0.45, 0.53, 0.485],
    kropp: HELE,
    livet: 0.125,
    bunn: -0.4,
    deler,
    drakter,
    knekk: 0.9,
    skjort: true,
});
