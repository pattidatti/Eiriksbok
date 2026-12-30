// Det du ser i oppdragene på Skogkanten: trærne Vetle henger mellom, slepesporet, huset til Rusk og Rusk selv,
// lykta til Tiril og det som er i gryta. Reglene står i regler/skogfolk.ts.

import * as T from 'three';
import { bakke } from '../regler/kart';
import { jevn, klem, stoy } from '../regler/tall';
import { K } from './hus';
import { fro, kobleDis, ny, rent, stoff, tilf, undertak, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang, toy } from './former';
import { nett } from './festvev';
import { barnelykta, dorblad, fakkelen, gryteinnhold, stovelen } from './skogdeler';

type P3 = [number, number, number];
const SILKE = '#efeaf6',
    SILKE2 = '#d3cbe0',
    BARK = ['#6b5247', '#7a5f50', '#5b453d'],
    STOKK = ['#9a6b42', '#8a5d38', '#a8774a', '#7d5333'],
    HUD = '#9c7ab0',
    HUD2 = '#c9a6d2',
    GRAS = ['#6f9f45', '#8dbb55', '#5b8a3a'],
    TAU = Math.PI * 2;
const ferdig = (b: Bygg, skygge = 0.24) => undertak(b.geo(skygge), 1e3);

/* ---------- treet med vevet ---------- */
/** To døde trær som lener seg mot hverandre, med det store vevet spent ut mellom. */
const vevtraer = () => {
    fro(801);
    const b = ny();
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 4.4, -0.6, -0.5],
                [s * 4.1, 1.8, -0.4],
                [s * 4.5, 4, -0.6],
                [s * 3.7, 6.2, -0.4],
                [s * 1.6, 7.6, -0.3],
                [s * 0.1, 8, -0.4],
            ],
            0.72,
            0.13,
            BARK[0],
            16,
            10
        );
        for (let i = 0; i < 6; i++) {
            const a = i * 1.047 + 0.3;
            slange(
                b,
                [
                    [s * 4.3, 0.9, -0.5],
                    [s * 4.3 + Math.sin(a) * 0.9, 0.2, -0.5 + Math.cos(a) * 0.9],
                    [s * 4.3 + Math.sin(a) * 1.9, -0.3, -0.5 + Math.cos(a) * 1.9],
                ],
                0.3,
                0.06,
                BARK[i % 3],
                6,
                6
            );
        }
        for (const [y, ut, opp, z] of [
            [3.4, 2.3, 1.6, 0.9],
            [4.6, 2, 2.2, -1.2],
            [5.7, 2.6, 1.3, 0.3],
            [6.9, 1.2, 2.4, -0.7],
        ])
            slange(
                b,
                [
                    [s * (y > 6 ? 2.6 : 4.3), y, -0.5],
                    [s * (4.3 + ut * 0.5), y + opp * 0.3, -0.5 + z * 0.5],
                    [s * (4.3 + ut * 0.8), y + opp, -0.5 + z],
                ],
                0.2,
                0.03,
                BARK[1],
                7,
                6
            );
        // Silke i flak nedover greinene.
        for (let i = 0; i < 4; i++) {
            const x = s * (1.3 + i * 0.75),
                y = 7.6 - i * 0.55,
                langt = 0.7 + 0.5 * tilf();
            for (const d of [1, -1])
                toy(
                    b,
                    4,
                    4,
                    (u, v) => [
                        x + (d > 0 ? u - 0.5 : 0.5 - u) * 0.8,
                        y -
                            v * langt * (0.75 + 0.25 * Math.sin(u * 9 + i)) -
                            Math.sin(u * 3.14) * 0.15,
                        -0.35 + d * 0.012 + Math.sin(u * 5 + i) * 0.07,
                    ],
                    i % 2 ? SILKE : SILKE2
                );
        }
    }
    nett(b, 0, 4.4, -0.42, 3.3, 0.036);
    // Noen små bylter som har hengt der lenge.
    for (const [x, y, k] of [
        [-2.3, 5.9, 0.5],
        [2.6, 5.4, 0.65],
        [3, 3.3, 0.4],
    ]) {
        ball(b, 0.34 * k, SILKE2, x, y, 0, 0, 0, 0, [0.85, 1.6, 0.85], 1);
        stang(b, [x, y + 0.4 * k, 0], [x * 0.93, y + 1.5, -0.35], 0.018, 0.018, SILKE, 3);
    }
    return ferdig(b);
};
/** Bylten rundt Vetle, uten hodet. Nullpunktet er føttene hans. */
const bylt = () => {
    fro(802);
    const b = ny();
    dreid(
        b,
        [
            [0.02, -0.3],
            [0.24, -0.12],
            [0.42, 0.25],
            [0.5, 0.72],
            [0.46, 1],
            [0.24, 1.26],
        ],
        16,
        SILKE
    );
    for (let i = 0; i < 12; i++) {
        const y = -0.08 + i * 0.11,
            r = 0.27 + Math.sin(((i + 0.8) / 13) * Math.PI) * 0.24;
        ring(
            b,
            r,
            0.03,
            i % 2 ? SILKE2 : '#ffffff',
            TAU,
            14,
            0,
            y,
            0,
            1.4 + (i % 3) * 0.14,
            0,
            i * 0.3
        );
    }
    for (const s of [-1, 1])
        stang(b, [s * 0.3, 1.1, -0.1], [s * 0.9, 4.3, -0.5], 0.03, 0.02, SILKE, 4);
    return ferdig(b, 0.12);
};
/** En tykk, tvinnet tråd fra bylten og ned til bakken. `til` er enden, sett fra midten mellom trærne. */
const traad = (til: P3) => () => {
    const b = ny(),
        p = (u: number, v: number): P3 => [
            til[0] * u + Math.sin(u * 21 + v) * 0.05,
            2.7 + (til[1] - 2.7) * u - Math.sin(u * 3.14) * 0.35,
            til[2] * u + Math.cos(u * 21 + v) * 0.05,
        ];
    for (const v of [0, 2.1, 4.2])
        slange(
            b,
            [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map((u) => p(u, v)),
            0.04,
            0.05,
            v ? SILKE2 : '#ffffff',
            22,
            5
        );
    // Festet nede: en klump silke med tråder ut til sidene.
    ball(b, 0.34, SILKE, til[0], til[1] + 0.05, til[2], 0, 0, 0, [1.2, 0.6, 1.2], 1);
    for (let i = 0; i < 7; i++) {
        const a = i * 0.9;
        stang(
            b,
            [til[0], til[1] + 0.18, til[2]],
            [til[0] + Math.sin(a) * 0.95, til[1] - 0.05, til[2] + Math.cos(a) * 0.95],
            0.035,
            0.02,
            SILKE2,
            4
        );
    }
    return ferdig(b, 0.1);
};
/** Restene av vev som henger på Gunnhild. */
const vevrester = () => {
    fro(803);
    const b = ny();
    for (let i = 0; i < 7; i++) {
        const y = 0.28 + i * 0.09;
        ring(
            b,
            0.27 - Math.abs(i - 2) * 0.012,
            0.016,
            i % 2 ? SILKE : '#ffffff',
            TAU,
            12,
            0,
            y,
            0,
            1.3 + (i % 3) * 0.24,
            0,
            i * 0.7,
            [1, 0.85, 1]
        );
    }
    for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.4;
        toy(
            b,
            2,
            5,
            (u, v) => [
                Math.sin(a + (u - 0.5) * 0.7) * (0.25 + v * 0.2),
                0.66 - v * 0.62,
                Math.cos(a + (u - 0.5) * 0.7) * (0.25 + v * 0.2) - v * 0.12,
            ],
            i % 2 ? SILKE : SILKE2
        );
    }
    return ferdig(b, 0.05);
};

/* ---------- huset til Rusk ---------- */
const huset = () => {
    fro(804);
    const b = ny(),
        n = K.fin ? 17 : 11;
    // Veggene er skjeve stokker på høykant. Ingen av dem er like lange.
    for (let i = 0; i < n; i++) {
        const a = 0.52 + ((i + 0.5) / n) * (TAU - 1.04),
            h = 2.2 + tilf() * 0.75,
            r = 0.36 + tilf() * 0.07,
            v = (tilf() - 0.5) * 0.24;
        stang(
            b,
            [Math.sin(a) * 2.25, -0.3, Math.cos(a) * 2.25],
            [Math.sin(a + v * 0.4) * 2.1, h, Math.cos(a + v * 0.4) * 2.1],
            r,
            r * 0.88,
            STOKK[i % 4],
            9
        );
        ball(
            b,
            r * 0.86,
            '#dcb27c',
            Math.sin(a + v * 0.4) * 2.1,
            h,
            Math.cos(a + v * 0.4) * 2.1,
            0,
            0,
            0,
            [1, 0.25, 1],
            1
        );
    }
    dreid(
        b,
        [
            [2, -0.2],
            [2, 2.4],
            [0, 2.5],
        ],
        14,
        '#2b2028'
    );
    b.boks(1.7, 2.2, 0.1, '#1d151c', 0, 1.1, 1.98);
    for (const s of [-1, 1])
        stang(b, [s * 0.98, -0.2, 2.1], [s * 0.94, 2.45, 2.02], 0.2, 0.18, STOKK[3], 8);
    // Taket: store never og blader i lag, med toppen litt på snei.
    for (const [r, y, h, f] of [
        [3.15, 2.25, 1.1, '#5f7d3c'],
        [2.55, 2.85, 1.15, '#7a9a48'],
        [1.75, 3.5, 1.35, '#8fb052'],
    ] as const) {
        const m = K.fin ? 13 : 8;
        dreid(
            b,
            [
                [r * 0.94, y],
                [r * 0.5, y + h * 0.72],
                [0, y + h],
            ],
            m,
            '#4e6a34'
        );
        for (let i = 0; i < m; i++) {
            const a = (i / m) * TAU + r,
                d = tilf() * 0.25;
            for (const s of [1, -1])
                toy(
                    b,
                    3,
                    4,
                    (u, v) => {
                        const q =
                                a +
                                (s > 0 ? u - 0.5 : 0.5 - u) *
                                    ((TAU / m) * 1.5) *
                                    Math.sin(0.35 + v * 2.5),
                            k = r * (0.34 + v * 0.74) + d * v;
                        return [
                            Math.sin(q) * k,
                            y +
                                h * (0.86 - v * 0.95) -
                                v * v * 0.16 +
                                s * 0.012 +
                                Math.cos((u - 0.5) * 3) * 0.05,
                            Math.cos(q) * k,
                        ];
                    },
                    i % 3 ? f : '#a3a24a'
                );
        }
    }
    // Den stjålne stokken: helt rett, fint kvistet, og altfor lang. Den ligger tvers over døra.
    stang(b, [-2.1, 2.62, 2.35], [3.9, 2.72, 2.2], 0.36, 0.32, '#a8774a', 11);
    for (const [x, y, z, s, r] of [
        [-2.11, 2.62, 2.35, -1, 0.34],
        [3.91, 2.72, 2.2, 1, 0.3],
    ])
        dreid(
            b,
            [
                [r, 0],
                [0, 0.03],
            ],
            12,
            '#e6bf88',
            x,
            y,
            z,
            0,
            0,
            (-s * Math.PI) / 2
        );
    // Merket til hoggerne sitter fortsatt på: en rød ring.
    ring(b, 0.37, 0.05, '#c8432f', TAU, 14, 3.1, 2.7, 2.22, 0, Math.PI / 2);
    // Pipa er en hul grein, og på taket gror det sopp.
    slange(
        b,
        [
            [-1.1, 3.1, -0.8],
            [-1.3, 4.1, -0.9],
            [-0.95, 4.9, -0.7],
            [-1.2, 5.4, -0.8],
        ],
        0.32,
        0.22,
        BARK[1],
        9,
        8
    );
    for (const [x, y, z, k] of [
        [1.7, 3.15, 1.35, 1],
        [2.15, 2.8, 1, 0.7],
        [-1.9, 2.95, 1.25, 0.8],
    ]) {
        stang(b, [x, y - 0.25, z], [x, y + 0.2 * k, z], 0.09 * k, 0.07 * k, '#fff1dc', 6);
        dreid(
            b,
            [
                [0.1 * k, -0.02],
                [0.32 * k, 0.02],
                [0.22 * k, 0.17 * k],
                [0, 0.24 * k],
            ],
            10,
            '#d8503c',
            x,
            y + 0.18 * k,
            z
        );
    }
    // Vedkubber, flis og en krakk av en stubbe.
    for (let i = 0; i < 9; i++)
        b.boks(0.34, 0.05, 0.14, '#e2c391', -2.4 + tilf() * 1.8, 0.05, 3 + tilf() * 1.6, 0, i, 0);
    stang(b, [-2.6, -0.1, 3.2], [-2.6, 0.62, 3.2], 0.5, 0.46, STOKK[1], 10);
    dreid(
        b,
        [
            [0.46, 0],
            [0, 0.02],
        ],
        12,
        '#e2bd86',
        -2.6,
        0.62,
        3.2
    );
    return ferdig(b);
};
/** Kroppen til Rusk, med bein og hale. Han er en trollunge, nesten to meter høy. */
const kropp = () => {
    fro(805);
    const b = ny();
    ball(b, 0.56, HUD, 0, 0.86, 0, 0, 0, 0, [1, 1.12, 0.92], 2);
    ball(b, 0.44, HUD2, 0, 0.82, 0.17, 0, 0, 0, [0.95, 1.05, 0.9], 2);
    for (const s of [-1, 1]) {
        stang(b, [s * 0.27, 0.5, 0], [s * 0.32, 0.12, 0.03], 0.2, 0.17, HUD, 9);
        ball(b, 0.24, HUD, s * 0.34, 0.1, 0.14, 0, s * 0.2, 0, [0.85, 0.5, 1.35], 2);
        for (let i = 0; i < 3; i++)
            ball(b, 0.075, HUD2, s * 0.34 + (i - 1) * 0.12, 0.07, 0.42, 0, 0, 0, 1, 1);
    }
    // Skjørt av blader.
    for (let i = 0; i < 15; i++) {
        const a = (i / 15) * TAU;
        for (const s of [1, -1])
            toy(
                b,
                2,
                4,
                (u, v) => {
                    const q = a + (s > 0 ? u - 0.5 : 0.5 - u) * 0.62 * Math.sin(0.5 + v * 2.4),
                        r = 0.53 + v * 0.15;
                    return [
                        Math.sin(q) * r,
                        0.72 - v * (0.42 + (i % 3) * 0.05),
                        Math.cos(q) * r * 0.95 + s * 0.006,
                    ];
                },
                GRAS[i % 3]
            );
    }
    ring(b, 0.53, 0.045, '#7a5136', TAU, 18, 0, 0.73, 0, 1.57, 0, 0, [1, 0.95, 1]);
    slange(
        b,
        [
            [0, 0.55, -0.42],
            [0.12, 0.3, -0.85],
            [0.4, 0.35, -1.15],
            [0.5, 0.7, -1.3],
        ],
        0.1,
        0.045,
        HUD,
        12,
        7
    );
    for (let i = 0; i < 7; i++)
        slange(
            b,
            [
                [0.5, 0.68, -1.3],
                [0.5 + Math.sin(i * 0.9) * 0.12, 0.88, -1.3 + Math.cos(i * 0.9) * 0.12],
                [0.5 + Math.sin(i * 0.9) * 0.2, 1, -1.3 + Math.cos(i * 0.9) * 0.2],
            ],
            0.045,
            0.008,
            GRAS[i % 3],
            5,
            5
        );
    return ferdig(b, 0.2);
};
/** Hodet, med nullpunktet i halsen. */
const hode = () => {
    fro(806);
    const b = ny();
    ball(b, 0.52, HUD, 0, 0.4, 0, 0, 0, 0, [1.12, 0.92, 0.95], 2);
    ball(b, 0.33, HUD2, 0, 0.22, 0.27, 0, 0, 0, [1.25, 0.72, 0.8], 2);
    ball(b, 0.19, '#d88fa8', 0, 0.37, 0.56, 0, 0, 0, [1.15, 0.95, 1], 2);
    for (const s of [-1, 1]) {
        ball(b, 0.165, '#fffaf0', s * 0.24, 0.55, 0.38, 0, 0, 0, [1, 1.08, 0.7], 2);
        ball(b, 0.085, '#e0a020', s * 0.23, 0.55, 0.475, 0, 0, 0, [1, 1, 0.5], 1);
        ball(b, 0.052, '#1c1420', s * 0.225, 0.55, 0.515, 0, 0, 0, [1, 1, 0.5], 1);
        ball(b, 0.02, '#ffffff', s * 0.225 + 0.03, 0.585, 0.54, 0, 0, 0, 1, 0);
        slange(
            b,
            [
                [s * 0.1, 0.75, 0.42],
                [s * 0.25, 0.8, 0.41],
                [s * 0.4, 0.73, 0.34],
            ],
            0.045,
            0.025,
            GRAS[2],
            5,
            5
        );
        // Ørene er store og peker litt ned.
        for (const d of [1, -1])
            toy(
                b,
                4,
                4,
                (u, v) => {
                    const w = Math.sin(v * 2.9 + 0.2) * 0.2;
                    return [
                        s * (0.5 + v * 0.62),
                        0.46 - v * v * 0.14 + (d * s > 0 ? u - 0.5 : 0.5 - u) * 2 * w,
                        0.02 - v * 0.14 - Math.cos((u - 0.5) * 3) * 0.05 + d * 0.012,
                    ];
                },
                d > 0 ? HUD2 : HUD
            );
    }
    slange(
        b,
        [
            [-0.23, 0.17, 0.5],
            [0, 0.1, 0.56],
            [0.25, 0.19, 0.49],
        ],
        0.022,
        0.022,
        '#5b3a52',
        8,
        5
    );
    b.kjegle(0.05, 0.13, 6, '#fff6de', 0.12, 0.18, 0.55);
    // Håret er gress, og det gror en blomst i det.
    for (let i = 0; i < (K.fin ? 26 : 14); i++) {
        const a = i * 2.4,
            r = 0.05 + (i / 26) * 0.34,
            x = Math.sin(a) * r,
            z = Math.cos(a) * r - 0.07;
        slange(
            b,
            [
                [x, 0.8, z],
                [x * 1.5, 1.04 + tilf() * 0.12, z * 1.5],
                [x * 2.4, 1.1 + tilf() * 0.2, z * 2.2],
            ],
            0.055,
            0.008,
            GRAS[i % 3],
            5,
            4
        );
    }
    stang(b, [0.12, 0.85, 0.12], [0.2, 1.28, 0.16], 0.016, 0.014, GRAS[2], 4);
    for (let i = 0; i < 6; i++)
        ball(
            b,
            0.055,
            '#fff4f8',
            0.2 + Math.sin(i * 1.05) * 0.075,
            1.29,
            0.17 + Math.cos(i * 1.05) * 0.075,
            0,
            0,
            0,
            [1, 0.6, 1],
            1
        );
    ball(b, 0.045, '#ffcf4a', 0.2, 1.31, 0.17, 0, 0, 0, 1, 1);
    return ferdig(b, 0.12);
};
/** En arm som henger ned fra skulderen. */
const arm = () => {
    const b = ny();
    slange(
        b,
        [
            [0, 0, 0],
            [0.04, -0.3, 0.03],
            [0.02, -0.62, 0.09],
        ],
        0.13,
        0.11,
        HUD,
        7,
        8
    );
    ball(b, 0.16, HUD, 0.02, -0.7, 0.11, 0, 0, 0, [0.9, 1, 1.05], 2);
    for (let i = 0; i < 3; i++)
        ball(b, 0.06, HUD2, 0.02 + (i - 1) * 0.09, -0.83, 0.16, 0, 0, 0, [0.9, 1.4, 0.9], 1);
    return ferdig(b, 0.1);
};
/** Stolpen til lykta: en bøyd grein med lykta og støvelen ytterst. */
const lyktestolpe = () => {
    const b = ny(),
        q = ny();
    slange(
        b,
        [
            [0, -0.5, 0],
            [0.05, 1.2, 0],
            [-0.05, 2.4, 0],
            [0.35, 3.05, 0],
            [0.95, 3, 0],
        ],
        0.14,
        0.05,
        BARK[1],
        14,
        8
    );
    for (let i = 0; i < 5; i++)
        ball(
            b,
            0.2,
            '#8f8a96',
            Math.sin(i * 1.26) * 0.28,
            0.02,
            Math.cos(i * 1.26) * 0.28,
            i,
            i,
            0,
            [1.1, 0.7, 1],
            1
        );
    barnelykta(q, 0);
    b.del(q, 0.9, 1.75, 0, 0.6, 1.35);
    return ferdig(b);
};
/** Det som er i den store gryta: ingenting, eller mat til alle. */
const gryta = (full: boolean) => () => {
    fro(807);
    const b = ny();
    if (full) gryteinnhold(b, 0.47, 1.19);
    else
        toy(
            b,
            14,
            2,
            (u, v) => [Math.sin(u * TAU) * 0.46 * v, 1.2 + v * 0.015, Math.cos(u * TAU) * 0.46 * v],
            '#241e28'
        );
    return ferdig(b, 0);
};
const enkelt = (f: (b: Bygg) => void) => () => {
    const b = ny();
    f(b);
    return ferdig(b, 0.12);
};

export const SKOGMODELLER = {
    vevtraer,
    bylt,
    vevrester,
    huset,
    kropp,
    hode,
    arm,
    lyktestolpe,
    tom: gryta(false),
    full: gryta(true),
    dor: enkelt(dorblad),
    fakkel: enkelt(fakkelen),
    stovel: enkelt((b) => stovelen(b, 0, 0, 0, 0.6)),
};
export const traadmodell = traad;

/* ---------- spor på bakken ---------- */
type Punkt = { x: number; z: number };
/** En myk kurve gjennom punktene, med et punkt for omtrent hver `d` meter. */
export const kurven = (p: Punkt[], d: number): (Punkt & { r: number })[] => {
    const k = new T.CatmullRomCurve3(p.map((q) => new T.Vector3(q.x, 0, q.z))),
        n = Math.max(2, Math.round(k.getLength() / d)),
        v = new T.Vector3();
    return Array.from({ length: n + 1 }, (_, i) => {
        k.getPointAt(i / n, v);
        const { x, z } = v;
        k.getTangentAt(i / n, v);
        return { x, z, r: Math.atan2(v.x, v.z) };
    });
};
const jordstoff = (o: T.MeshLambertMaterialParameters) => {
    const m = new T.MeshLambertMaterial(o);
    m.onBeforeCompile = kobleDis;
    m.customProgramCacheKey = () => 'taake-jord';
    return m;
};
/** Mørk jord med myke kanter, lagt rett på bakken. */
export class Bakkespor {
    readonly m: T.Mesh;
    private p: number[] = [];
    private c: number[] = [];
    private ix: number[] = [];
    private rgb: T.Color;
    private midt: Punkt;
    constructor(
        til: T.Object3D,
        farge: string,
        midt: Punkt,
        tegn: (s: Bakkespor) => void,
        /** Store flater må få lys og skygge som bakken rundt. Ellers lyser de i skumringen. */
        medLys = false
    ) {
        this.rgb = new T.Color(farge);
        this.midt = midt;
        tegn(this);
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(this.c, 4));
        g.setIndex(this.ix);
        g.computeVertexNormals();
        const o = {
            vertexColors: true,
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: -4,
            polygonOffsetUnits: -14,
        };
        this.m = new T.Mesh(g, medLys ? jordstoff({ ...o, side: T.FrontSide }) : rent(o));
        this.m.position.set(midt.x, 0, midt.z);
        this.m.renderOrder = 2;
        this.m.receiveShadow = true;
        til.add(this.m);
    }
    private punkt(x: number, z: number, a: number, h = 0.045) {
        this.p.push(x - this.midt.x, bakke(x, z) + h, z - this.midt.z);
        this.c.push(this.rgb.r, this.rgb.g, this.rgb.b, a);
        return this.p.length / 3 - 1;
    }
    /** En renne der noe tungt er dratt. */
    renne(p: Punkt[], bred: number, styrke: number) {
        const l = kurven(p, 0.7),
            TVERS = [-1, -0.62, -0.2, 0.2, 0.62, 1],
            STYRKE = [0, 0.75, 1, 0.8, 1, 0];
        l.forEach(({ x, z, r }, i) => {
            const ende = klem(Math.min(i, l.length - 1 - i) / 3, 0, 1),
                b = bred * (0.88 + 0.2 * Math.sin(i * 1.7) * Math.sin(i * 0.61));
            TVERS.forEach((t, k) => {
                const n = this.punkt(
                    x + Math.cos(r) * t * b,
                    z - Math.sin(r) * t * b,
                    STYRKE[k] * styrke * ende
                );
                if (i && k) this.ix.push(n - 7, n - 1, n - 6, n - 6, n - 1, n);
            });
        });
    }
    /** En myk flekk som er `l` lang og `b` bred, dreid `r`. */
    flekk(x: number, z: number, r: number, b: number, l: number, styrke: number) {
        const m = this.punkt(x, z, styrke, 0.05),
            N = 9;
        for (let i = 0; i < N; i++) {
            const a = (i / N) * TAU,
                u = Math.sin(a) * b,
                v = Math.cos(a) * l;
            this.punkt(
                x + Math.cos(r) * u + Math.sin(r) * v,
                z - Math.sin(r) * u + Math.cos(r) * v,
                styrke * 0.55,
                0.05
            );
            this.ix.push(m, m + 1 + i, m + 1 + ((i + 1) % N));
        }
    }
    /** En stor, myk flekk av aske eller sot. Den blir borte ut mot kanten, og følger bakken. */
    flate(x: number, z: number, r: number, styrke: number) {
        const RINGER = [0, 0.45, 0.75, 1],
            N = 18,
            forst = this.p.length / 3;
        RINGER.forEach((u, i) => {
            for (let k = 0; k < N; k++) {
                const a = (k / N) * TAU,
                    d = r * u * (0.82 + 0.18 * Math.sin(k * 2.3) * Math.sin(k * 0.9));
                this.punkt(
                    x + Math.sin(a) * d,
                    z + Math.cos(a) * d,
                    styrke * [1, 0.85, 0.5, 0][i],
                    0.06
                );
                if (!i) continue;
                const q = forst + i * N + k,
                    n = forst + i * N + ((k + 1) % N);
                this.ix.push(q - N, q, n - N, n - N, q, n);
            }
        });
    }
    /** En plass uten gress: bar på midten, og med en ujevn kant der gresset kommer inn igjen. */
    plass(x: number, z: number, b: number, l: number, styrke: number) {
        const N = 56,
            R = 12;
        for (let i = 0; i <= R; i++)
            for (let k = 0; k < N; k++) {
                const a = (k / N) * TAU,
                    u = i / R,
                    X = x + Math.sin(a) * b * u,
                    Z = z + Math.cos(a) * l * u,
                    // Flekker av gress inne på plassen, og bukter langs kanten.
                    kant = u + stoy(X / 3.1, Z / 3.1) * 0.24 + stoy(X / 1.1 + 9, Z / 1.1) * 0.1,
                    n = this.punkt(X, Z, i === R ? 0 : styrke * (1 - jevn(kant, 0.35, 0.92)));
                if (!i) continue;
                const neste = k === N - 1 ? n - N + 1 : n + 1;
                this.ix.push(n - N, n, neste, n - N, neste, neste - N);
            }
    }
    /** Et avtrykk av en fot som er `s` meter lang. Uten sko ser du tærne. */
    fot(x: number, z: number, r: number, s: number, bar: boolean, styrke: number) {
        const ved = (a: number, f: number): [number, number] => [
            x + Math.cos(r) * a * s + Math.sin(r) * f * s,
            z - Math.sin(r) * a * s + Math.cos(r) * f * s,
        ];
        this.flekk(...ved(0, 0.14), r, 0.2 * s, 0.26 * s, styrke);
        this.flekk(...ved(0, -0.3), r, 0.16 * s, 0.18 * s, styrke);
        if (bar)
            for (let i = 0; i < 5; i++)
                this.flekk(
                    ...ved((i - 2) * 0.105, 0.5 - Math.abs(i - 1.4) * 0.05),
                    r,
                    0.055 * s,
                    0.075 * s,
                    styrke
                );
    }
    dispose() {
        this.m.geometry.dispose();
        (this.m.material as T.Material).dispose();
        this.m.removeFromParent();
    }
}

/* ---------- Rusk ---------- */
export class Ruskdukke {
    readonly rot = new T.Group();
    private hodet: T.Mesh;
    private armer: T.Mesh[];
    private fase = 0;
    r = 0;
    constructor(til: T.Object3D, ny: (g: T.BufferGeometry) => T.Mesh) {
        const kroppen = ny(kropp()),
            a = arm();
        this.hodet = ny(hode());
        this.hodet.position.set(0, 1.28, 0.06);
        this.armer = [ny(a), ny(a)];
        this.armer.forEach((q, i) => q.position.set(i ? 0.5 : -0.5, 1.18, 0));
        this.rot.add(kroppen, this.hodet, ...this.armer);
        til.add(this.rot);
    }
    /** `glad` er 1 mens han hopper av glede, og `peker` løfter den ene armen. */
    steg(dt: number, mot: number, snakker: boolean, glad: number, peker: boolean) {
        this.fase += dt * (snakker || glad ? 7 : 2);
        const { rot, hodet, armer, fase: f } = this,
            v = Math.atan2(Math.sin(mot - this.r), Math.cos(mot - this.r)),
            mykt = Math.min(1, dt * 8);
        this.r += v * Math.min(1, dt * 4);
        rot.rotation.y = this.r;
        const pust = Math.sin(f) * (snakker ? 0.025 : 0.014);
        rot.scale.set(1 - pust * 0.6, 1 + pust, 1 - pust * 0.6);
        hodet.rotation.set(
            Math.sin(f * 0.9) * (snakker ? 0.09 : 0.03),
            klem(v, -0.7, 0.7) * 0.6,
            Math.sin(f * 0.43) * 0.08
        );
        const opp = glad ? -2.5 + Math.sin(f * 2.2) * 0.35 : 0;
        armer.forEach((a, i) => {
            const s = i ? 1 : -1,
                x = glad
                    ? opp
                    : i && peker
                      ? -1.5
                      : snakker
                        ? -0.45 + Math.sin(f + i * 2) * 0.35
                        : Math.sin(f * 0.5 + i) * 0.05;
            a.rotation.x += (x - a.rotation.x) * mykt;
            a.rotation.z = s * (glad ? 0.5 : 0.24);
        });
        return glad ? Math.abs(Math.sin(f)) * 0.32 : 0;
    }
}
export const skogstoff = () => stoff();
