// Passet: et steinhus mot vinden. Den store fjellstua har tak nesten ned til bakken, med tykk snø på. Smia og ovnen
// ligger i hvelv av stein, banken er et lite tårn, og klokka i klokketårnet viser vei når det snør.

import { GLO, fro, ny, tilf, type Bygg } from '../bygg';
import { ball, dreid, ring, slange, stang, toy } from '../former';
import { K, dor, lanterne, vindu, type V3 } from '../hus';
import { GRAA, STOKK, Tegner, antall, en, skraatak, stein, utenMose, type Modell } from './deler';

const SNO = '#eef4fa',
    TRE = '#6f4a31',
    MORK = '#4a3527',
    JERN = '#4b4a58',
    IS = '#bfe0f0';
/** Et bratt tak med tykk snø, og istapper langs kanten. */
const snotak = (
    b: Bygg,
    o: { l: number; b: number; h: number; y: number; x?: number; z?: number; ry?: number }
) =>
    skraatak(
        b,
        {
            ...o,
            lag: [
                [0.2, TRE, 0],
                [0.4, SNO, 0.18],
            ],
        },
        (d, p) => {
            for (const s of [-1, 1]) {
                // Bjelkene i gavlen krysser hverandre over mønet.
                for (const e of [-1, 1]) {
                    const c = p(e * (o.l / 2 + 0.08), 1.06, s),
                        a = p(e * (o.l / 2 + 0.08), -0.12, s);
                    stang(
                        d,
                        [c[0], c[1] - 0.4, c[2]],
                        [a[0], a[1] - 0.3, a[2] - s * 0.5],
                        0.17,
                        0.14,
                        MORK,
                        5
                    );
                }
                for (let i = 0; i < antall(Math.round(o.l * 1.6), 0); i++) {
                    const q = p((tilf() - 0.5) * (o.l - 0.5), 1, s),
                        h = 0.2 + tilf() * 0.5;
                    d.kjegle(
                        0.05 + tilf() * 0.03,
                        h,
                        4,
                        IS,
                        q[0],
                        q[1] - 0.5 - h / 2,
                        q[2] - s * 0.1,
                        Math.PI
                    );
                }
            }
        }
    );
const fonn = (b: Bygg, x: number, z: number, r: number, l = 1.4) =>
    ball(b, r, SNO, x, 0, z, 0, x + z, 0, [l, 0.42, 1], 1);
const stue = () => {
    fro(761);
    const b = ny(),
        l = 14,
        br = 7;
    stein(b, l, 2.6, br, 0, 0, 0);
    // Gavlene er av tre, med store vinduer som lyser ut i snøen.
    b.gavl(l - 0.3, br, 5.4, '#8a5d38', 0, 2.5, 0);
    for (const s of [-1, 1]) {
        for (const [y, w] of [
            [3.6, 1.3],
            [5.2, 0.8],
        ])
            vindu(b, s * (l / 2 - 0.12), y, 0, (s * Math.PI) / 2, w, 1, { skodder: false });
        fonn(b, s * (l / 2 + 0.6), -1.5, 1.3);
    }
    snotak(b, { l: l + 1.6, b: br + 2.8, h: 6.6, y: 1.9 });
    // Inngangen: en høy gavl fram, med gevir og to lykter.
    stein(b, 1, 2.8, 2.4, -2.3, 0, br / 2 + 1.1);
    stein(b, 1, 2.8, 2.4, 2.3, 0, br / 2 + 1.1);
    b.gavl(2.6, 5, 3.6, '#8a5d38', 0, 2.7, br / 2 + 0.9, Math.PI / 2);
    snotak(b, { l: 4.4, b: 6.4, h: 4.6, y: 2.3, z: br / 2 + 0.9, ry: Math.PI / 2 });
    vindu(b, 0, 4.2, br / 2 + 2.26, 0, 1.2, 1.1, { skodder: false });
    dor(b, 0, 0.15, br / 2 + 0.12, 0, 1.8, 2.1, '#7a3a2c');
    b.boks(3.6, 0.3, 3, GRAA[2], 0, 0.02, br / 2 + 1.6);
    for (const s of [-1, 1]) {
        lanterne(b, s * 2.3, 2.3, br / 2 + 2.35, 0);
        for (const x of [4, 5.7])
            vindu(b, s * x, 1.45, br / 2 + 0.06, 0, 0.8, 0.95, { skodder: false });
        slange(
            b,
            [
                [0, 5.6, br / 2 + 2.45],
                [s * 0.8, 5.8, br / 2 + 2.6],
                [s * 1, 6.7, br / 2 + 2.5],
            ],
            0.1,
            0.03,
            '#efe3cb',
            6,
            5
        );
    }
    // Ski og staver mot veggen.
    for (const [x, f] of [
        [-6.6, '#b8463a'],
        [-6.25, '#b8463a'],
        [6.5, '#3f6fa8'],
        [6.85, '#3f6fa8'],
    ] as const)
        b.boks(0.14, 2.3, 0.05, f, x, 1.15, br / 2 + 0.35, -0.1);
    for (const [x, h] of [
        [-3.8, 3.4],
        [4.4, 2.8],
    ]) {
        stein(b, 1.3, h + 2.6, 1.3, x, 5.2, -1.2);
        b.boks(1.6, 0.24, 1.6, GRAA[3], x, 7.8 + h, -1.2);
        ball(b, 0.8, SNO, x, 7.95 + h, -1.2, 0, 0, 0, [1, 0.25, 1], 1);
    }
    return utenMose(b, 0.22);
};
/** Et hvelv av stein, åpent foran, med snø over. */
const hvelv = () => {
    fro(762);
    const b = ny(),
        n = 11,
        R = 3.15;
    for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * Math.PI,
            x = Math.cos(a) * R,
            y = Math.sin(a) * R * 1.12 + 0.35;
        for (let k = 0; k < antall(4, 1); k++)
            b.fas(0.07)
                .boks(
                    0.62,
                    0.92,
                    K.fin ? 1.22 : 4.8,
                    en(GRAA),
                    x,
                    y,
                    K.fin ? -1.9 + k * 1.22 : 0,
                    0,
                    0,
                    a - 0.02
                )
                .fas(0);
        // Kilesteinene rundt åpningen er lysere.
        b.fas(0.06)
            .boks(
                0.75,
                0.86,
                0.5,
                i === 5 ? '#c9c4d0' : i % 2 ? '#a7a2b0' : '#96919f',
                x * 1.03,
                y * 1.02,
                2.5,
                0,
                0,
                a
            )
            .fas(0);
    }
    b.boks(6.4, 3.7, 0.5, GRAA[1], 0, 1.85, -2.5);
    for (const s of [-1, 1]) {
        stein(b, 0.8, 0.9, 5, s * R, -0.1, 0);
        lanterne(b, s * 2.8, 2.7, 2.7, 0);
        fonn(b, s * 4.2, 0.4, 1.2, 1.1);
    }
    // Snøen ligger som et tykt lag over det øverste av hvelvet.
    for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.2 + i * 0.1);
        b.fas(0.16)
            .boks(
                0.5 - Math.abs(i - 3) * 0.08,
                1.3,
                4.9,
                SNO,
                Math.cos(a) * (R + 0.5),
                Math.sin(a) * (R + 0.5) * 1.12 + 0.35,
                -0.15,
                0,
                0,
                a
            )
            .fas(0);
    }
    stein(b, 1, 2.6, 1, -1.4, 3.6, -1.7);
    b.boks(1.25, 0.2, 1.25, GRAA[3], -1.4, 6.2, -1.7);
    return utenMose(b, 0.2);
};
const taarn = () => {
    fro(763);
    const b = ny();
    stein(b, 5, 0.7, 5, 0, -0.2, 0);
    stein(b, 4.3, 5.4, 4.3, 0, 0, 0);
    for (const s of [-1, 1])
        for (const x of [-1.6, 0, 1.6])
            b.boks(0.5, 0.7, 0.4, GRAA[3], x, 5.3, s * 2.25).boks(
                0.4,
                0.7,
                0.5,
                GRAA[3],
                s * 2.25,
                5.3,
                x
            );
    b.boks(5, 0.3, 5, TRE, 0, 5.75, 0);
    dreid(
        b,
        [
            [3.9, 0],
            [2.5, 1.5],
            [0.4, 3.3],
            [0, 3.5],
        ],
        4,
        TRE,
        0,
        5.8,
        0,
        0,
        Math.PI / 4
    );
    dreid(
        b,
        [
            [3.75, 0.2],
            [2.55, 1.75],
            [0.5, 3.6],
            [0, 3.85],
        ],
        4,
        SNO,
        0,
        5.85,
        0,
        0,
        Math.PI / 4
    );
    ball(b, 0.24, '#ffcf5a', 0, 9.8, 0);
    // Jerndøra med nagler.
    b.boks(2, 2.6, 0.3, GRAA[3], 0, 1.3, 2.2).boks(1.5, 2.2, 0.2, JERN, 0, 1.15, 2.36);
    for (const y of [0.5, 1.2, 1.9]) {
        b.boks(1.44, 0.14, 0.08, '#6a6878', 0, y, 2.48);
        if (K.fin)
            for (const x of [-0.6, -0.2, 0.2, 0.6])
                ball(b, 0.05, '#a9a7b4', x, y, 2.54, 0, 0, 0, 1, 0);
    }
    ring(b, 0.17, 0.045, '#ffcf5a', 6.29, 10, 0.45, 1.5, 2.55);
    for (const s of [-1, 1]) {
        vindu(b, s * 1.1, 3.9, 2.2, 0, 0.36, 0.95, { skodder: false });
        vindu(b, s * 2.2, 3.4, 0, (s * Math.PI) / 2, 0.36, 0.95, { skodder: false });
        lanterne(b, s * 1.45, 2.5, 2.2, 0);
        fonn(b, s * 2.8, 1, 1);
    }
    return utenMose(b, 0.22);
};
/** Klokketårnet: fire stolper på en steinfot, en stor klokke og ei ildskål øverst. */
const klokke = () => {
    fro(764);
    const b = ny();
    stein(b, 3.6, 2.2, 3.6, 0, 0, 0);
    ball(b, 1.9, SNO, 0, 2.15, 0, 0, 0, 0, [1, 0.16, 1], 1);
    for (const x of [-1, 1])
        for (const z of [-1, 1])
            stang(
                b,
                [x * 1.4, 2, z * 1.4],
                [x * 0.95, 8.2, z * 0.95],
                0.2,
                0.16,
                TRE,
                antall(7, 4)
            );
    for (const y of [4.1, 7.2])
        for (const s of [-1, 1]) {
            const w = y > 5 ? 1.05 : 1.25;
            stang(b, [-w - 0.3, y, s * w], [w + 0.3, y, s * w], 0.12, 0.12, MORK, 5);
            stang(b, [s * w, y, -w - 0.3], [s * w, y, w + 0.3], 0.12, 0.12, MORK, 5);
        }
    dreid(
        b,
        [
            [0.98, 0],
            [0.8, 0.3],
            [0.6, 1.2],
            [0.3, 1.5],
            [0, 1.55],
        ],
        antall(14, 8),
        '#b98b3e',
        0,
        5.1,
        0
    );
    dreid(
        b,
        [
            [0.9, 0.02],
            [0, 0.7],
        ],
        antall(14, 8),
        '#5a4526',
        0,
        5.1,
        0
    );
    ball(b, 0.2, JERN, 0, 5, 0);
    stang(b, [0, 6.6, 0], [0, 7.3, 0], 0.09, 0.09, JERN, 5);
    slange(
        b,
        [
            [0, 5, 0],
            [0.3, 3.6, 0.6],
            [0.2, 2.4, 1.3],
        ],
        0.04,
        0.04,
        '#cdb084',
        5,
        4
    );
    snotak(b, { l: 3.6, b: 3.8, h: 2.4, y: 8 });
    for (const s of [-1, 1]) {
        lanterne(b, s * 1.5, 1.7, 1.75, 0);
        fonn(b, s * 2.2, -0.8, 1.1);
    }
    return utenMose(b, 0.22);
};
/** Boden: en stor slede med skinn, og ei presenning med snø på over. */
const slede = () => {
    fro(765);
    const b = ny();
    for (const z of [-0.75, 0.75])
        slange(
            b,
            [
                [-2.7, 0.15, z],
                [1.8, 0.15, z],
                [2.7, 0.35, z],
                [3, 1, z],
            ],
            0.12,
            0.1,
            MORK,
            9,
            5
        );
    for (const x of [-2, 0, 2]) b.boks(0.16, 0.6, 1.7, TRE, x, 0.42, 0);
    b.boks(4.8, 0.14, 1.9, STOKK[2], 0, 0.78, 0);
    // Varene ligger framme på sleden: skinn, sekker og ruller.
    const F = ['#a9764a', '#d8cdb8', '#6b4a34', '#b8a07a'];
    for (let i = 0; i < antall(8, 4); i++) {
        const x = -2 + (i * 4) / antall(7, 3);
        if (i % 3 === 2) ball(b, 0.38, '#c9a86a', x, 1.1, 0.25, 0, i, 0, [1, 0.9, 0.9], 1);
        else
            b.ror(0.24, 0.24, 1.1, antall(9, 5), F[i % 4], x, 1.1, 0.3, Math.PI / 2, 0.2 * (i % 2));
    }
    for (const x of [-2.4, 2.4]) {
        stang(b, [x, 0.5, -0.95], [x, 3.7, -0.95], 0.1, 0.08, TRE, 5);
        stang(b, [x, 0.5, 0.95], [x, 2.9, 1.5], 0.09, 0.07, TRE, 5);
    }
    const duk =
        (d: number, f: string) =>
        (u: number, v: number): V3 => [
            -2.8 + (d > 0 ? u : 1 - u) * 5.6,
            3.75 - v * 0.75 - Math.sin(u * Math.PI) * 0.28 + (f === SNO ? 0.13 : d * 0.02),
            -1.2 + v * 2.95,
        ];
    toy(b, 8, 4, duk(-1, ''), '#b8463a');
    toy(b, 8, 4, duk(1, ''), '#b8463a');
    ball(b, 1, SNO, 0, 3.05, 0.1, 0.25, 0, 0, [2, 0.22, 0.95], 1);
    toy(
        b,
        6,
        3,
        (u, v) => [-2.8 + u * 5.6, 3 - v * 0.4 * (0.6 + 0.4 * Math.abs(Math.sin(u * 12.6))), 1.76],
        '#efe0bd'
    );
    lanterne(b, 2.4, 2.6, 1.45, 0);
    return utenMose(b, 0.22);
};
/** Hyttene: bare tak, helt ned i snøen. */
const hytte = () => {
    fro(766);
    const b = ny();
    b.gavl(4.6, 4.4, 5, '#8a5d38', 0, 0, 0, Math.PI / 2);
    if (K.fin)
        for (let i = 0; i < 9; i++) {
            const x = -1.8 + i * 0.45;
            b.boks(
                0.06,
                5 * (1 - Math.abs(x) / 2.2),
                0.05,
                MORK,
                x,
                2.5 * (1 - Math.abs(x) / 2.2),
                2.32
            );
        }
    snotak(b, { l: 5.8, b: 5.6, h: 6, y: -0.3, ry: Math.PI / 2 });
    dor(b, 0, 0.1, 2.34, 0, 1.05, 1.8, '#3f6a78');
    vindu(b, 0, 3.2, 2.34, 0, 0.7, 0.75, { skodder: false });
    b.boks(0.6, 2.4, 0.6, GRAA[1], 0.9, 4.9, -0.8);
    ball(b, 0.42, SNO, 0.9, 6.1, -0.8, 0, 0, 0, [1, 0.35, 1], 1);
    lanterne(b, 0.95, 2, 2.34, 0);
    for (const s of [-1, 1]) fonn(b, s * 3, 0.5, 1.2);
    return utenMose(b, 0.22);
};
const varde = () => {
    fro(767);
    const b = ny();
    for (let i = 0; i < 7; i++)
        b.stein(
            0.75 - i * 0.075,
            GRAA[i % 4],
            (tilf() - 0.5) * 0.2,
            0.25 + i * 0.46,
            (tilf() - 0.5) * 0.2,
            tilf() * 3,
            i,
            0,
            [1.2, 0.55, 1.1]
        );
    ball(b, 0.35, SNO, 0, 3.25, 0, 0, 0, 0, [1.2, 0.45, 1.1], 1);
    stang(b, [0.3, 2.6, 0], [0.9, 2.9, 0], 0.04, 0.04, JERN, 4);
    b.boks(0.24, 0.34, 0.24, GLO, 0.9, 2.6, 0).boks(0.32, 0.06, 0.32, JERN, 0.9, 2.8, 0);
    return utenMose(b, 0.24);
};
const snomur = () => {
    fro(768);
    const b = ny();
    stein(b, 4.1, 1.5, 0.9, 0, -0.2, 0);
    for (const x of [-1.3, 0.1, 1.4]) ball(b, 0.8, SNO, x, 1.28, 0, 0, x, 0, [1.25, 0.32, 0.8], 1);
    fonn(b, 0.4, 0.7, 1);
    return utenMose(b, 0.22);
};
const HVELV: Pick<Modell, 'vegger' | 'lykter' | 'pipe'> = {
    vegger: [
        [0, -2.5, 3.3, 0.3, 4.4],
        [-3.2, 0, 0.45, 2.7, 2.6],
        [3.2, 0, 0.45, 2.7, 2.6],
    ],
    lykter: [
        [2.8, 2.7, 3.1],
        [-2.8, 2.7, 3.1],
    ],
    pipe: [-1.4, 6.6, -1.7],
};
export const modeller: Record<string, Modell> = {
    pass_stue: {
        lag: stue,
        vegger: [
            [0, 0, 7.05, 3.55, 5],
            [-2.3, 4.6, 0.5, 1.2, 3],
            [2.3, 4.6, 0.5, 1.2, 3],
        ],
        lykter: [
            [2.3, 2.3, 6.3],
            [-2.3, 2.3, 6.3],
        ],
        pipe: [-3.8, 11.8, -1.2],
        tak: { l: 15.6, b: 9.8, h: 7, y: 2.2 },
    },
    pass_hvelv: { lag: hvelv, ...HVELV },
    pass_taarn: {
        lag: taarn,
        vegger: [[0, 0, 2.4, 2.4, 7]],
        lykter: [
            [1.45, 2.5, 2.7],
            [-1.45, 2.5, 2.7],
        ],
    },
    pass_klokke: {
        lag: klokke,
        vegger: [
            [0, 0, 1.85, 1.85, 2.2],
            [0, 0, 1.2, 1.2, 8],
        ],
        lykter: [
            [1.5, 1.7, 2.2],
            [-1.5, 1.7, 2.2],
        ],
    },
    pass_slede: { lag: slede, vegger: [[0.1, 0, 2.8, 0.95, 1.2]], lykter: [[2.4, 2.6, 1.9]] },
    pass_hytte: {
        lag: hytte,
        vegger: [[0, 0, 2.3, 2.4, 3.5]],
        lykter: [[0.95, 2, 2.8]],
        pipe: [0.9, 6.4, -0.8],
        tak: { l: 5.8, b: 5.8, h: 6.1, y: 0, snudd: true },
    },
    pass_varde: { lag: varde, vegger: [[0, 0, 0.7, 0.7, 3.2]] },
    pass_mur: { lag: snomur, vegger: [[0, 0, 2.05, 0.5, 1.5]] },
};
export const tegn = (t: Tegner) => {
    t.baal(0, 0, [2.6, -2.5, 1.1]);
    t.bygg('pass_stue', -4.5, -17.5, 0.12);
    const smie = t.bygg('pass_hvelv', 18, -2.5, -1.57),
        ovn = t.bygg('pass_hvelv', 16.5, 6.5, -1.95);
    t.bruk('smie', ...smie(-0.4, -1.1), -1.57, { fram: 2.3, skilt: ['tak', 0.4, 4, 4.4] });
    t.bruk('ovn', ...ovn(-0.4, -1.1), -1.95, {
        fram: 2.6,
        folk: [2, 0.5],
        skilt: ['tak', 0.4, 4, 4.4],
    });
    t.bygg('pass_taarn', -13.5, 13.5);
    t.bruk('bank', -11.7, 11.7, t.mot(-13.5, 13.5), {
        innebygd: true,
        fram: 2,
        folk: [2.1, 0.6],
        skilt: ['stolpe', -2.5, 0.2, 3.3, 1],
    });
    const mr = 1.75;
    t.bygg('pass_slede', -15, 3.2, mr);
    t.bruk('marked', -15, 3.2, mr, { fram: 2.5, folk: [0, -1.5], skilt: ['mast', 0, 0, 5] });
    t.bruk('gryte', 3.6, -10, t.mot(3.6, -10), {
        folk: [1.5, 0.2],
        skilt: ['stolpe', -1.9, -1.5, 3.3, 1],
    });
    t.sett('langbord', 5.6, -13.6, -0.3);
    t.folk('sitte', 5.9, -14.4, -0.3);
    t.bruk('arbeidsbenk', -13.2, -9.7, 0.93, {
        folk: [-2.1, 0.3],
        skilt: ['stolpe', 2.2, -0.3, 3.3, -1],
    });
    t.bruk('tavle', 5.5, 12, t.mot(5.5, 12), { folk: [2.4, 0.4], skilt: ['mast', 0, 0, 4.7] });
    t.bruk('skyss', 13, 16, -2.4, { folk: [2.7, 0.8], skilt: ['stolpe', -3, 0, 3.3, -1] });
    t.bygg('pass_klokke', 4.5, 21, 3.4);
    for (const [x, z, r] of (
        [
            [24, 12, -2],
            [-22, 11, 2],
            [20, -10.5, -1],
            [-21, -14, 0.9],
            [-13, 22.5, 2.6],
            [22, 20.5, -2.3],
            [-23, 19, 2.2],
            [11, -23, -0.5],
        ] as const
    ).slice(0, 3 + t.hus * 2))
        t.bygg('pass_hytte', x, z, r);
    for (const a of t.veier)
        for (const d of [29, 40])
            t.bygg(
                'pass_varde',
                Math.sin(a) * d - Math.cos(a) * 3.8,
                Math.cos(a) * d + Math.sin(a) * 3.8,
                a
            );
    for (const [m, x, z, r] of [
        ['ved', -13.6, -14.6, 0.2],
        ['ved', 3.8, -20.6, 1.6],
        ['tonne', -11.8, 5.6, 0],
        ['sekker', -18, 6.2, 0.3],
        ['kasse', 19.8, 2, 0.2],
    ] as const)
        t.sett(m, x, z, r);
    for (const [x, z] of [
        [-7, 9.5],
        [10.5, 1.8],
        [-8.7, -7.8],
    ])
        t.lykt(x, z);
    t.flagg(-6, 5.2, ['#7f8fc0', '#ffffff']);
    t.gjerde('pass_mur', 30.5, 4.1, 4.6);
};
