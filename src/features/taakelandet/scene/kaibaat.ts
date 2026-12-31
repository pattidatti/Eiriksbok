// Skipene ved Svartkaia: tunge, svarte lasteskip og små robåter. De er laget av få, store former, fordi mange av dem
// ligger der samtidig. Baugen er mot +z, og vannlinja er på 0.

import { ny, type Bygg } from './bygg';
import { slange, stang, toy } from './former';
import type { V3 } from './hus';

const MORK = '#3b2e2a',
    BORD = ['#4b3a33', '#5b463b', '#4f3d35'],
    INNE = '#6b5546',
    LIST = '#8a6a4c',
    TAU = '#a3916f',
    SEIL = '#8d8478',
    JERN = '%#24232b';

/** Skroget: tre bordganger på hver side, buet opp i begge ender. `l` og `b` er hele lengden og bredden. */
const skrog = (b: Bygg, l: number, br: number, dyp: number, opp: number, spring: number) => {
    const bredde = (s: number) =>
            (br / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.6)), 0.7),
        ripe = (s: number) => opp + spring * Math.pow(Math.abs(s), 2.2),
        punkt = (side: number, s: number, v: number, inn: number): V3 => [
            side * Math.max(0.06, bredde(s) * (0.35 + 0.65 * Math.pow(v, 0.6)) - inn),
            -dyp + (ripe(s) + dyp) * v,
            s * (l / 2) * (0.88 + 0.12 * v),
        ];
    for (const side of [1, -1])
        for (let k = 0; k < 3; k++) {
            toy(b, 9, 1, (u, v) => punkt(side, (u * 2 - 1) * side, (k + v) / 3, 0), BORD[k]);
            // Innsiden ser du bare over dekket.
            if (k === 2)
                toy(b, 9, 1, (u, v) => punkt(side, (1 - u * 2) * side, (k + v) / 3, 0.12), INNE);
        }
    // Dekket, og en lys list langs ripa.
    toy(
        b,
        2,
        9,
        (u, v) => {
            const s = 0.94 - v * 1.88;
            return [
                (u * 2 - 1) * Math.max(0.05, bredde(s) * 0.86 - 0.1),
                -dyp + (ripe(s) + dyp) * 0.68,
                (s * l) / 2,
            ];
        },
        INNE
    );
    for (const side of [1, -1])
        slange(
            b,
            [-1, -0.7, -0.3, 0.3, 0.7, 1].map((s): V3 => {
                const [x, y, z] = punkt(side, s, 1, 0);
                return [x, y + 0.03, z];
            }),
            0.018 * l * 0.5 + 0.03,
            0.018 * l * 0.5 + 0.03,
            LIST,
            9,
            4
        );
    // Stevnene, der bordgangene møtes.
    for (const s of [-1, 1])
        slange(
            b,
            [0, 0.5, 1, 1.25].map((v): V3 => [
                0,
                -dyp + (ripe(1) + dyp) * v,
                s * (l / 2) * (0.88 + 0.12 * v),
            ]),
            0.05 + l * 0.009,
            0.05 + l * 0.007,
            MORK,
            4,
            4
        );
    return { bredde, ripe };
};

/** En liten robåt med to tofter og årer. */
export const robaat = () => {
    const b = ny();
    skrog(b, 5.2, 1.7, 0.35, 0.5, 0.45);
    for (const z of [-0.9, 0.7]) b.boks(1.35, 0.07, 0.3, LIST, 0, 0.36, z);
    for (const s of [-1, 1])
        stang(b, [s * 0.35, 0.42, -1.7], [s * 0.45, 0.5, 1.5], 0.04, 0.04, LIST, 4);
    b.ror(0.24, 0.2, 0.3, 6, MORK, 0.1, 0.32, -1.6);
    return b.geo(0.24);
};

/** Et stort lasteskip med kastell i begge ender. Seilet er heist, eller rullet sammen under råa. */
export const lasteskip = (heist: boolean) => {
    const b = ny(),
        L = 16,
        { bredde, ripe } = skrog(b, L, 5.6, 1.3, 1.9, 1.3);
    // Ribber utenpå skroget.
    for (const s of [-0.62, -0.32, 0, 0.32, 0.62])
        for (const v of [-1, 1])
            b.boks(
                0.16,
                1.9,
                0.24,
                MORK,
                v * (bredde(s) * 0.96 + 0.05),
                ripe(s) - 0.9,
                (s * L) / 2,
                0,
                0,
                v * -0.16
            );
    // Kastellene: et gulv på stolper med brystning rundt.
    for (const [z, w, d, h] of [
        [-6.3, 4, 3.6, 3.7],
        [6.4, 2.8, 2.6, 3.5],
    ]) {
        b.boks(w, 0.22, d, BORD[1], 0, h, z);
        for (const x of [-1, 1]) {
            b.boks(0.18, 0.8, d, BORD[0], (x * w) / 2, h + 0.4, z);
            for (const q of [-1, 1])
                b.boks(0.2, 2, 0.2, MORK, x * (w / 2 - 0.15), h - 0.9, z + q * (d / 2 - 0.15));
            for (const q of [-0.36, 0, 0.36])
                b.boks(0.22, 0.4, d * 0.18, MORK, (x * w) / 2, h + 0.98, z + q * d);
        }
        b.boks(w, 0.8, 0.18, BORD[0], 0, h + 0.4, z + (Math.sign(z) * d) / 2);
    }
    // Lykta akter.
    b.boks(0.1, 1.5, 0.1, MORK, 0, 4.6, -8);
    b.boks(0.42, 0.55, 0.42, '*#f0b254', 0, 5.5, -8);
    b.kjegle(0.42, 0.35, 4, JERN, 0, 5.95, -8);
    // Masta med utkikkstønne, råa og seilet.
    b.ror(0.16, 0.27, 12.5, 6, MORK, 0, 7, 0.4);
    b.ror(0.62, 0.45, 0.9, 6, BORD[1], 0, 12, 0.4);
    b.boks(8.6, 0.24, 0.24, MORK, 0, 10.6, 0.75);
    if (heist)
        for (const v of [1, -1])
            toy(
                b,
                5,
                5,
                (u, t) => {
                    const x = (u - 0.5) * v;
                    // Nedre kant er revet opp. Seilet har vært med en stund.
                    const flenge = t > 0.99 ? 0.5 * Math.abs(Math.sin(u * v * 11)) : 0;
                    return [
                        x * (8.2 - t * 1.1),
                        10.5 - t * 6.3 + flenge,
                        0.85 +
                            1.35 *
                                Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.05)) *
                                (1 - 1.7 * x * x) +
                            v * 0.015,
                    ];
                },
                (x) => (Math.abs(x) < 0.85 ? '#5c4a48' : SEIL)
            );
    else {
        for (const [x, w] of [
            [-2.9, 2.6],
            [0, 3],
            [2.9, 2.6],
        ])
            b.ror(0.34, 0.34, w, 6, SEIL, x, 10.25, 0.85, 0, 0, Math.PI / 2);
        for (const x of [-1.5, 1.5]) b.boks(0.12, 0.8, 0.8, TAU, x, 10.25, 0.85);
    }
    // Vant og stag.
    for (const x of [-1, 1])
        for (const z of [-1.6, 0.4, 2.2])
            stang(b, [x * 2.6, 2.1, z], [x * 0.1, 11.4, 0.4], 0.035, 0.035, TAU, 4);
    stang(b, [0, 3.4, 7.8], [0, 12.4, 0.4], 0.035, 0.035, TAU, 4);
    stang(b, [0, 3.4, -7.6], [0, 12.4, 0.4], 0.035, 0.035, TAU, 4);
    // Lasten på dekk.
    b.boks(1.3, 1, 1.3, '#7d5a3c', -0.8, 1.9, -2.4, 0, 0.2);
    b.boks(1, 0.8, 1, '#8a6546', 0.7, 1.8, -2.2, 0, -0.3);
    b.ror(0.42, 0.42, 1, 7, BORD[1], 0.9, 1.9, 2.5);
    return b.geo(0.24);
};
