// «Brikke»: dreide trebrikker, som i et brettspill. Ingen armer og bein, bare hender og støvler som følger med.

import { GULL, LAER, LAER2, LIN } from './felles2';
import { loft, paaKropp, skall, type Maal, type Snitt } from './felles';
import { lagStil, type Deler, type Drakter } from './lagstil';
import type { Bygg } from '../bygg';
import { ball, dreid, ring, toy } from '../former';

const maal: Maal = {
    hofte: 0.34,
    hofteX: 0.13,
    laar: 0.14,
    kropp: 0.24,
    skX: 0.33,
    skY: 0.71,
    over: 0.2,
    under: 0.2,
    ut: 0.12,
    hodeY: 0.86,
    hodeZ: 0,
    oyeY: 0.26,
    kappeY: 0.82,
    kappeZ: -0.03,
    ryggY: 0.75,
    ryggZ: -0.36,
    vaapen: 0.92,
    steg: 1,
};
const R = 0.25;
const HODE: Snitt[] = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 8) * Math.PI;
    return [0.25 - Math.cos(a) * R, Math.sin(a) * R + 0.001, Math.sin(a) * R + 0.001];
});
/** Omrisset på dreiebenken: rund fot, slank midje og en krage hodet står i. */
const PROFIL: [number, number][] = [
    [0, 0],
    [0.27, 0.0],
    [0.315, 0.03],
    [0.32, 0.09],
    [0.3, 0.2],
    [0.262, 0.4],
    [0.222, 0.6],
    [0.19, 0.76],
    [0.2, 0.82],
    [0.16, 0.86],
    [0, 0.87],
];
const KROPP: Snitt[] = PROFIL.slice(3).map(([r, y]) => [y, r + 0.001, r + 0.001]);
const N = 22;
const haar = (b: Bygg, foran = 0.35, skjev = 0) =>
    skall(b, HODE, '!#ffffff', {
        ut: 0.024,
        foran,
        side: 0.22,
        bak: 0.08,
        topp: 0.535,
        n: N,
        rader: 6,
        skjev,
    });
const deler: Deler = {
    laar: () => {},
    legg: (b) => {
        loft(
            b,
            [
                [-0.2, 0.1, 0.16, 0.035],
                [-0.15, 0.108, 0.168, 0.035],
                [-0.08, 0.09, 0.12, 0.02],
                [-0.03, 0.05, 0.06, 0],
            ],
            14,
            LAER
        );
    },
    overarm: () => {},
    underarm: () => {},
    haand: (b) => {
        ball(b, 0.085, '!#ffffff', 0, -0.02, 0.01, 0, 0, 0, 1, 2);
        return ring(b, 0.062, 0.022, LAER2, Math.PI * 2, 14, 0, 0.052, 0.0, Math.PI / 2);
    },
    kropp: (b) => {
        dreid(b, PROFIL, N, '!#ffffff');
        // Malte ringer, slik brikker ofte har.
        dreid(
            b,
            [
                [0.322, 0.07],
                [0.324, 0.11],
            ],
            N,
            LIN
        );
        dreid(
            b,
            [
                [0.322, 0.13],
                [0.32, 0.145],
            ],
            N,
            LIN
        );
        dreid(
            b,
            [
                [0.268, 0.37],
                [0.264, 0.41],
                [0.26, 0.43],
            ],
            N,
            LAER2
        );
        return dreid(
            b,
            [
                [0.19, 0.775],
                [0.215, 0.81],
                [0.19, 0.845],
            ],
            N,
            LIN
        );
    },
    vest2: (b) => {
        dreid(
            b,
            [
                [0.266, 0.41],
                [0.246, 0.52],
                [0.232, 0.6],
                [0.204, 0.75],
            ],
            N,
            '#c3ccdd'
        );
        for (const y of [0.42, 0.52, 0.62, 0.72])
            ring(
                b,
                0.27 - (y - 0.41) * 0.2,
                0.012,
                '#8f98ad',
                Math.PI * 2,
                N,
                0,
                y,
                0,
                Math.PI / 2
            );
        dreid(
            b,
            [
                [0.255, 0.68],
                [0.262, 0.7],
                [0.245, 0.77],
                [0.2, 0.83],
            ],
            N,
            '#dbe2ee'
        );
        ring(b, 0.258, 0.013, GULL, Math.PI * 2, N, 0, 0.69, 0, Math.PI / 2);
    },
    hode: (b) => {
        ball(b, R, '!#ffffff', 0, 0.25, 0, 0, 0, 0, 1, 2);
        loft(b, HODE, N, '!#ffffff');
        for (const s of [-1, 1])
            ball(b, 0.036, '!#f0a898', s * 0.15, 0.19, 0.187, 0, s * 0.68, 0, [1, 0.8, 0.2], 1);
    },
    oyne: (b) => {
        for (const s of [-1, 1])
            ball(b, 0.026, '#2a2030', s * 0.082, 0, 0.232, 0, s * 0.34, 0, [0.85, 1.6, 0.4], 2);
    },
    kort: (b) => {
        haar(b, 0.37);
        dreid(
            b,
            [
                [0.12, 0],
                [0.13, 0.03],
                [0.09, 0.09],
                [0, 0.11],
            ],
            14,
            '!#ffffff',
            0.03,
            0.48,
            0.04,
            0.3,
            0,
            -0.25
        );
    },
    skjegg: (b) => {
        haar(b, 0.39);
        // Skjegget er noen få kuler, som om de er dreid og limt på.
        for (const [x, y, z, r] of [
            [0, 0.03, 0.2, 0.105],
            [0.1, 0.075, 0.185, 0.085],
            [-0.1, 0.075, 0.185, 0.085],
            [0.19, 0.14, 0.13, 0.07],
            [-0.19, 0.14, 0.13, 0.07],
            [0, -0.08, 0.2, 0.07],
        ])
            ball(b, r, '!#ffffff', x, y, z, 0, 0, 0, 1, 2);
        for (const s of [-1, 1])
            ball(b, 0.055, '!#f0e6e6', s * 0.05, 0.155, 0.235, 0, 0, s * 0.35, [1.3, 0.6, 0.6], 2);
    },
    fletter: (b) => {
        haar(b, 0.375, 0.07);
        for (const s of [-1, 1])
            for (let i = 0; i < 3; i++)
                ball(
                    b,
                    0.066 - i * 0.008,
                    i % 2 ? '!#e2d6d6' : '!#ffffff',
                    s * (0.262 + i * 0.006),
                    0.15 - i * 0.1,
                    0.05 + i * 0.012,
                    0,
                    0,
                    0,
                    1,
                    2
                );
    },
    hale: (b) => {
        haar(b);
        ball(b, 0.095, '!#ffffff', 0, 0.5, -0.17, 0, 0, 0, 1, 2);
        ring(b, 0.07, 0.02, '#3fa7a0', Math.PI * 2, 14, 0, 0.455, -0.14, 0.9);
    },
    krolle: (b) => {
        haar(b);
        for (let i = 0; i < 12; i++) {
            const a = i * 2.4,
                h = 0.5 - i * 0.02,
                r = 0.05 + i * 0.018;
            if (Math.cos(a) > 0.3 && h < 0.4) continue;
            ball(
                b,
                0.085,
                i % 2 ? '!#ffffff' : '!#e6dada',
                Math.sin(a) * r,
                h,
                Math.cos(a) * r,
                0,
                0,
                0,
                1,
                1
            );
        }
    },
    lue: (b) => {
        skall(b, HODE, '#7b4e2d', {
            ut: 0.014,
            foran: 0.4,
            side: 0.2,
            bak: 0.08,
            topp: 0.48,
            n: N,
        });
        dreid(
            b,
            [
                [0.258, 0.335],
                [0.275, 0.36],
                [0.262, 0.4],
            ],
            N,
            LIN
        );
        dreid(
            b,
            [
                [0.25, 0.38],
                [0.2, 0.5],
                [0.06, 0.62],
                [0, 0.63],
            ],
            N,
            '!#ffffff'
        );
        ball(b, 0.055, LIN, 0, 0.65, 0, 0, 0, 0, 1, 2);
    },
    kappe: (b) =>
        toy(
            b,
            16,
            6,
            (u, v) => {
                const a = (u - 0.5) * 2.9,
                    r = 0.215 + 0.15 * v;
                return [-Math.sin(a) * r, 0.01 - v * 0.7, 0.03 - Math.cos(a) * r];
            },
            (_, y) => (y < -0.58 ? '!#cfc2c2' : '!#ffffff')
        ),
    ryggsekk: (b) => {
        dreid(
            b,
            [
                [0, 0],
                [0.13, 0],
                [0.16, 0.05],
                [0.16, 0.25],
                [0.12, 0.32],
                [0, 0.33],
            ],
            16,
            '!#ffffff',
            0,
            0.36,
            -0.33
        );
        dreid(
            b,
            [
                [0.166, 0.22],
                [0.155, 0.28],
                [0.11, 0.35],
                [0, 0.36],
            ],
            16,
            LAER,
            0,
            0.36,
            -0.33
        );
        ring(b, 0.245, 0.02, LAER2, Math.PI * 2, 20, 0, 0.55, 0, Math.PI / 2, 0.35);
    },
};
const forkle = (b: Bygg, f: string, kant: string) => {
    toy(
        b,
        12,
        8,
        (u, v) => paaKropp(KROPP, (u - 0.5) * (1.1 + v * 0.8), 0.68 - v * 0.52, 0.012),
        f
    );
    toy(b, 12, 1, (u, v) => paaKropp(KROPP, (u - 0.5) * 1.9, 0.18 - v * 0.04, 0.014), kant);
    ring(b, 0.272, 0.02, kant, Math.PI * 2, N, 0, 0.4, 0, Math.PI / 2);
};
const drakter: Drakter = {
    smed: { bryst: (b) => forkle(b, '#b98552', '#5c3523') },
    marked: {
        bryst: (b) => forkle(b, LIN, '#e07a5a'),
        hode: (b) => {
            skall(b, HODE, '#d9483b', {
                ut: 0.044,
                foran: 0.4,
                side: 0.16,
                bak: 0.05,
                topp: 0.55,
                n: N,
                rader: 6,
            });
            for (let i = 0; i < 12; i++) {
                const a = i * 2.4 + 0.4,
                    h = 0.52 - i * 0.012,
                    r = 0.294 * Math.sqrt(1 - ((h - 0.25) / 0.3) ** 2);
                ball(b, 0.019, LIN, Math.sin(a) * r, h, Math.cos(a) * r, 0, 0, 0, 1, 1);
            }
        },
        venstre: (b) => {
            dreid(
                b,
                [
                    [0, -0.14],
                    [0.13, -0.14],
                    [0.18, -0.01],
                    [0.195, 0],
                    [0.16, 0],
                ],
                16,
                '#c8924f',
                0,
                0,
                0.07
            );
            for (const [x, z, f] of [
                [0.07, 0.12, '#d9483b'],
                [-0.06, 0.13, '#e6b03c'],
                [0.01, 0.01, '#8fbf4f'],
            ] as const)
                ball(b, 0.07, f, x, 0.03, z, 0, 0, 0, 1, 2);
        },
    },
};
export const brikke = lagStil('brikke', maal, deler, drakter, 0.75);
