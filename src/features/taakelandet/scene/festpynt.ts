// Tingene som står rundt i de fire borgene, så rommene ser bebodd ut: kanoner og hengekøyer i skipet, frosne
// krigere i isen, malmvogner og ambolter i smia, og spindelvev og kokonger i tårnet. Alt står på bakken i
// nullpunktet og ser mot +z. De store står inntil veggene, så ingen går seg fast i dem.

import { fro, ny, tilf, type Bygg } from './bygg';
import { skalle, type P3 } from './festmodeller';
import { nett } from './festvev';
import { ball, dreid, ring, slange, stang, toy } from './former';

const JERN = ['#5c5a68', '#747283', '#46444f'],
    TRE = ['#a08466', '#8a6a4c', '#6f5540'],
    TAU = '#cdb084',
    GULL = ['#ffcf4a', '#e8a92e', '#ffe08a'],
    BEIN = '#efe3cb';

/* ---------- Vrakborgen ---------- */
/** Skipskanonen på vogna si. Munningen peker mot +z. */
export const kanon = () => {
    fro(401);
    const b = ny();
    b.fas(0.05)
        .boks(0.9, 0.35, 1.9, TRE[1], 0, 0.5, -0.3)
        .boks(0.2, 0.5, 1.5, TRE[2], -0.5, 0.85, -0.3)
        .boks(0.2, 0.5, 1.5, TRE[2], 0.5, 0.85, -0.3)
        .fas(0);
    for (const x of [-0.55, 0.55])
        for (const z of [0.35, -0.95]) {
            b.ror(0.3, 0.3, 0.18, 10, TRE[0], x, 0.3, z, 0, 0, Math.PI / 2);
            ball(b, 0.09, JERN[1], x * 1.2, 0.3, z, 0, 0, 0, 1, 0);
        }
    dreid(
        b,
        [
            [0, -1.35],
            [0.12, -1.3],
            [0.16, -1.15],
            [0.34, -1.05],
            [0.36, -0.6],
            [0.31, -0.5],
            [0.25, 0.9],
            [0.33, 1],
            [0.33, 1.2],
            [0.17, 1.2],
            [0.15, 0.7],
        ],
        12,
        (_, y) =>
            y < 0.95 && y > 0.8 ? '#1c1a22' : Math.abs(y + 0.55) < 0.1 ? '#b98b3e' : JERN[2],
        0,
        1.12,
        0,
        Math.PI / 2 - 0.08
    );
    for (let i = 0; i < 6; i++)
        ball(
            b,
            0.17,
            JERN[2],
            1.05 + (i % 3) * 0.33,
            0.16 + (i > 2 ? 0.27 : 0),
            -0.7 - (i > 2 ? 0.15 : 0),
            0,
            0,
            0,
            1,
            1
        );
    slange(
        b,
        [
            [-0.5, 0.8, -1],
            [-1.1, 0.1, -0.8],
            [-1, 0.06, 0.1],
            [-0.6, 0.06, -0.6],
        ],
        0.05,
        0.05,
        TAU,
        9,
        4
    );
    return b.geo(0.05);
};
/** Et rot av tau, tønner og et lite anker. */
export const tauverk = () => {
    fro(402);
    const b = ny(),
        tonne = (x: number, y: number, z: number, rx = 0) =>
            dreid(
                b,
                [
                    [0.38, 0],
                    [0.5, 0.5],
                    [0.38, 1],
                    [0, 0.98],
                ],
                10,
                (_, v) =>
                    Math.abs(v - 0.2) < 0.07 || Math.abs(v - 0.8) < 0.07 ? '#a85a35' : TRE[1],
                x,
                y,
                z,
                rx
            );
    tonne(-0.6, 0, -0.5);
    tonne(0.45, 0, -0.65);
    tonne(-0.05, 0.98, -0.6);
    for (let i = 0; i < 5; i++)
        ring(
            b,
            0.52 - (i % 2) * 0.05,
            0.09,
            i % 2 ? '#b99a6c' : TAU,
            6.283,
            12,
            0.9,
            0.09 + i * 0.15,
            0.4,
            Math.PI / 2
        );
    slange(
        b,
        [
            [0.9, 0.7, 0.9],
            [0.3, 0.1, 1.2],
            [-0.5, 0.06, 0.9],
            [-1.1, 0.06, 1.2],
        ],
        0.075,
        0.06,
        TAU,
        10,
        5
    );
    // Glasskuler fra et fiskegarn.
    for (const [x, z, f] of [
        [-1, 0.35, '#5fc7b0'],
        [-0.6, 0.6, '#7fb8d8'],
        [-1.15, 0.8, '#5fc7b0'],
    ] as const)
        ball(b, 0.2, f, x, 0.2, z, 0, 0, 0, 1, 1);
    return b.geo(0.05);
};
/** Et fiskegarn som henger på veggen, med glasskuler, og en sjøstjerne som sitter fast. Veggen er i z = 0. */
export const garn = () => {
    fro(403);
    const b = ny(),
        p = (i: number, j: number): P3 => [
            -1.7 + i * 0.57,
            4.4 - j * 0.62 - Math.sin((i / 6) * 3.14) * 0.5 * (1 - j * 0.1),
            0.15 + Math.sin(i * 1.3 + j) * 0.08,
        ];
    for (let j = 0; j < 5; j++)
        for (let i = 0; i < 6; i++) {
            stang(b, p(i, j), p(i + 1, j + 1), 0.03, 0.03, TAU, 3);
            stang(b, p(i + 1, j), p(i, j + 1), 0.03, 0.03, TAU, 3);
        }
    for (let i = 0; i < 7; i++) {
        const [x, y, z] = p(i, 0);
        ball(b, 0.2, i % 2 ? '#5fc7b0' : '#e0a94f', x, y, z + 0.1, 0, 0, 0, 1, 1);
    }
    for (let k = 0; k < 5; k++)
        stang(
            b,
            [0.4, 2.6, 0.3],
            [0.4 + Math.sin(k * 1.257) * 0.42, 2.6 + Math.cos(k * 1.257) * 0.42, 0.24],
            0.13,
            0.03,
            '#e07a55',
            5
        );
    return b.geo(0.05);
};
/** Ei hengekøye mellom to stolper, med teppe. */
export const hengekoye = () => {
    fro(404);
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [s * 1.7, -0.1, 0], [s * 1.75, 2.6, 0], 0.13, 0.1, TRE[2], 6);
        stang(b, [s * 1.7, 2, 0], [s * 1.15, 1.35, 0], 0.03, 0.03, TAU, 3);
    }
    const f =
        (d: number) =>
        (u: number, v: number): P3 => [
            (u - 0.5) * 2.4,
            1.35 - Math.sin(u * 3.14) * 0.55 - Math.sin(v * 3.14) * 0.28 + d,
            (v - 0.5) * 0.95,
        ];
    const stripe = (x: number) => (Math.floor(x * 3 + 20) % 2 ? '#d8cdb4' : '#b4574a');
    toy(b, 10, 5, f(0.02), stripe);
    toy(b, 10, 5, (u, v) => f(-0.02)(1 - u, v), stripe);
    ball(b, 0.3, '#e9e0cc', -0.75, 1.05, 0, 0, 0, 0.4, [1, 0.5, 1], 1);
    return b.geo(0.05);
};
/** Kapteinens skatt: mynter i haug, kopper og ei åpen kiste. */
export const gull = () => {
    fro(405);
    const b = ny();
    ball(b, 1.2, GULL[1], 0, -0.1, 0, 0, 0, 0, [1.3, 0.5, 1], 2);
    for (let i = 0; i < 34; i++) {
        const a = i * 2.4,
            r = Math.sqrt(i / 34) * 1.75;
        b.ror(
            0.13,
            0.13,
            0.05,
            7,
            GULL[i % 3],
            Math.sin(a) * r,
            Math.max(0.04, 0.5 * (1 - (r / 1.5) ** 2)),
            Math.cos(a) * r * 0.8,
            tilf() - 0.5,
            0,
            tilf() - 0.5
        );
    }
    for (const [x, z, h] of [
        [0.5, 0.3, 0.42],
        [-0.7, 0.1, 0.36],
    ])
        dreid(
            b,
            [
                [0.16, 0],
                [0.05, 0.08],
                [0.05, 0.28],
                [0.22, 0.4],
                [0.24, 0.62],
                [0.18, 0.6],
                [0, 0.42],
            ],
            9,
            GULL[0],
            x,
            h,
            z,
            0.2,
            0,
            0.3
        );
    for (const [x, z, f] of [
        [0, 0.6, '#ff5a6a'],
        [-0.4, 0.75, '#4fd0ff'],
        [0.95, -0.2, '#7de88a'],
    ] as const)
        ball(b, 0.14, f, x, 0.38, z, 0, x, 0, 1, 0);
    return b.geo(0.05);
};
/** Ei snor med vimpler på tvers av skipet. Én meter til hver side, og strekkes ut til bredden. */
export const vimpler = () => {
    fro(406);
    const b = ny(),
        F = ['#c8503f', '#e0a94f', '#3f8f8c', '#e9e0cc', '#7a4a78'],
        y = (x: number) => 8.2 - (1 - x * x) * 1.6;
    for (let i = 0; i < 12; i++)
        stang(
            b,
            [-1 + i / 6, y(-1 + i / 6), 0],
            [-1 + (i + 1) / 6, y(-1 + (i + 1) / 6), 0],
            0.012,
            0.012,
            TAU,
            3
        );
    for (let i = 0; i < 15; i++) {
        const x = -0.93 + i * 0.133;
        for (const s of [0, 1])
            toy(
                b,
                1,
                3,
                (u, v): P3 => [
                    x + ((s ? 1 - u : u) - 0.5) * 0.075 * (1 - v),
                    y(x) - v * (0.95 + (i % 3) * 0.12),
                    Math.sin(v * 3 + i) * 0.14 + (s ? 0.01 : -0.01),
                ],
                F[i % 5]
            );
    }
    return b.geo(0.05);
};

/* ---------- Frostgapet ---------- */
const IS = ['#a9d8ee', '#86bfe0', '#c9ecf8', '#6ea9d2'],
    SNO = '#f2f8ff',
    KLAR = '*#4fd8ff';
/** En kriger som frøs fast. Isen dekker beina og ryggen, og sverdet er løftet ennå. */
export const frossen = () => {
    fro(411);
    const b = ny(),
        HUD = '#8fa9c4',
        DRAKT = '#54688c';
    ball(b, 0.62, DRAKT, 0, 1.75, 0, 0, 0, 0, [0.85, 1.1, 0.6], 2);
    ball(b, 0.36, HUD, 0, 2.65, 0.06, 0, 0, 0, 1, 2);
    dreid(
        b,
        [
            [0.42, 0],
            [0.38, 0.22],
            [0.2, 0.42],
            [0, 0.5],
        ],
        10,
        JERN[1],
        0,
        2.72,
        0.04
    );
    for (const s of [-1, 1]) stang(b, [s * 0.36, 2.9, 0], [s * 0.62, 3.35, 0], 0.1, 0.02, BEIN, 6);
    ball(b, 0.3, '#c9d9e8', 0, 2.42, 0.24, 0.3, 0, 0, [0.9, 1.2, 0.6], 1);
    stang(b, [0.45, 2.05, 0.1], [0.95, 2.65, 0.3], 0.17, 0.13, DRAKT, 7);
    stang(b, [0.95, 2.65, 0.3], [1, 3.15, 0.45], 0.13, 0.1, HUD, 7);
    b.boks(0.14, 1.7, 0.05, '#dbe9f5', 1.05, 4.1, 0.6, 0.15, 0, -0.06).boks(
        0.5,
        0.1,
        0.12,
        '#b98b3e',
        1.02,
        3.28,
        0.47
    );
    b.ror(0.62, 0.62, 0.12, 12, '#7a5a48', -0.7, 1.75, 0.42, Math.PI / 2, 0, 0);
    ball(b, 0.18, JERN[1], -0.7, 1.75, 0.5, 0, 0, 0, [1, 1, 0.6], 1);
    // Isen som vokser opp rundt.
    for (let i = 0; i < 11; i++) {
        const a = 0.7 + (i / 10) * 4.9,
            h = i > 2 && i < 8 ? 2.6 + tilf() * 1.6 : 1.1 + tilf() * 0.7;
        dreid(
            b,
            [
                [0.4, 0],
                [0.46, h * 0.3],
                [0.3, h * 0.75],
                [0, h],
            ],
            6,
            IS[i % 4],
            Math.sin(a) * 0.85,
            -0.2,
            Math.cos(a) * 0.75,
            Math.cos(a) * 0.12,
            a,
            -Math.sin(a) * 0.12
        );
    }
    ball(b, 1.1, IS[2], 0, 0.1, 0.1, 0, 0, 0, [1.15, 0.75, 1], 2);
    return b.geo(0.06);
};
/** En søyle av is fra gulv til tak, smalest på midten. Seks meter høy. */
export const issoyle = () => {
    fro(412);
    const b = ny();
    dreid(
        b,
        [
            [1.7, -0.3],
            [1.15, 0.7],
            [0.72, 2],
            [0.62, 3.1],
            [0.78, 4.3],
            [1.3, 5.5],
            [2.1, 6.4],
        ],
        9,
        (x, y, z) => IS[Math.abs(Math.floor(y * 0.9 + Math.atan2(x, z) * 1.4)) % 4]
    );
    for (let i = 0; i < 6; i++) {
        const a = i * 1.05,
            h = 0.9 + tilf() * 1.3;
        dreid(
            b,
            [
                [0.32, 0],
                [0.34, h * 0.3],
                [0, h],
            ],
            6,
            i === 2 ? KLAR : IS[i % 4],
            Math.sin(a) * 1.45,
            -0.15,
            Math.cos(a) * 1.45,
            Math.cos(a) * 0.25,
            0,
            -Math.sin(a) * 0.25
        );
        stang(
            b,
            [Math.sin(a) * 1.35, 5.8, Math.cos(a) * 1.35],
            [Math.sin(a) * 1.3, 4.6 - tilf(), Math.cos(a) * 1.3],
            0.24,
            0.01,
            IS[(i + 1) % 4],
            6
        );
    }
    return b.geo(0.05);
};
/** Restene av noe stort som ble spist: ribbein, lårbein og skaller i snøen. */
export const beinhaug = () => {
    fro(413);
    const b = ny();
    ball(b, 1.2, SNO, 0, -0.1, 0, 0, 0, 0, [1.5, 0.3, 1.1], 2);
    slange(
        b,
        [
            [-1.6, 0.25, 0],
            [-0.4, 0.5, 0.05],
            [0.9, 0.42, 0],
            [1.7, 0.15, 0.1],
        ],
        0.16,
        0.08,
        BEIN,
        9,
        5
    );
    for (let i = 0; i < 5; i++)
        for (const s of [-1, 1]) {
            const x = -1.1 + i * 0.48,
                h = 1.35 - Math.abs(i - 1.5) * 0.22;
            slange(
                b,
                [
                    [x, 0.45, s * 0.1],
                    [x + 0.05, h, s * 0.55],
                    [x + 0.1, h * 0.7, s * 0.95],
                    [x + 0.12, 0, s * 0.9],
                ],
                0.085,
                0.03,
                BEIN,
                7,
                5
            );
        }
    skalle(b, 2, 0.35, 0.5, 1.5, true);
    for (const [x, z, r] of [
        [-0.9, 1.35, 0.5],
        [0.4, -1.4, 1.9],
        [1.2, 1.4, 2.6],
    ]) {
        const c = Math.cos(r) * 0.4,
            s = Math.sin(r) * 0.4;
        stang(b, [x - c, 0.14, z - s], [x + c, 0.16, z + s], 0.07, 0.07, BEIN, 5);
        for (const k of [-1, 1]) ball(b, 0.12, BEIN, x + c * k, 0.15, z + s * k, 0, 0, 0, 1, 0);
    }
    return b.geo(0.05);
};
/** Snø som har lagt seg inn mot veggen. */
export const fonn = () => {
    fro(414);
    const b = ny();
    ball(b, 1.7, SNO, 0, -0.25, 0, 0, 0, 0, [1.5, 0.55, 0.85], 2);
    ball(b, 1, SNO, 1.6, -0.2, 0.3, 0, 0, 0, [1.4, 0.5, 0.9], 2);
    ball(b, 0.9, SNO, -1.7, -0.15, 0.2, 0, 0, 0, [1.3, 0.45, 0.9], 2);
    return b.geo(0.04);
};

/* ---------- Slaggverket ---------- */
const BASALT = ['#7d6a68', '#8f7a72', '#6b5b5f'],
    GLO = '*#ff4f0c',
    LYSGUL = '*#ff9420';
const klump = (b: Bygg, x: number, y: number, z: number, r: number, f: string) =>
    ball(b, r, f, x, y, z, x * 3, z * 5, 0, [1.1, 0.85, 1], 0);
/** Ei vogn full av glødende malm, på et stykke skinne langs +x. */
export const malmvogn = () => {
    fro(421);
    const b = ny();
    for (const z of [-0.6, 0.6]) b.boks(9, 0.12, 0.14, JERN[1], 0, 0.16, z);
    for (let i = 0; i < 11; i++)
        b.boks(0.28, 0.1, 1.9, TRE[2], -4.3 + i * 0.86, 0.06, 0, 0, (tilf() - 0.5) * 0.14);
    b.fas(0.05)
        .boks(2.3, 0.2, 1.4, JERN[2], 0, 0.6, 0)
        .boks(2.3, 0.85, 0.12, '#8f4a2c', 0, 1.1, 0.72, -0.18)
        .boks(2.3, 0.85, 0.12, '#8f4a2c', 0, 1.1, -0.72, 0.18)
        .boks(0.12, 0.85, 1.5, '#8f4a2c', 1.15, 1.1, 0, 0, 0, -0.14)
        .boks(0.12, 0.85, 1.5, '#8f4a2c', -1.15, 1.1, 0, 0, 0, 0.14)
        .fas(0);
    for (const x of [-0.7, 0.7])
        for (const z of [-0.62, 0.62]) b.ror(0.34, 0.34, 0.14, 12, JERN[0], x, 0.5, z, Math.PI / 2);
    for (let i = 0; i < 20; i++)
        klump(
            b,
            -0.95 + tilf() * 1.9,
            1.35 + tilf() * 0.35,
            -0.6 + tilf() * 1.2,
            0.2 + tilf() * 0.12,
            i % 3 ? BASALT[i % 2] : i % 2 ? GLO : LYSGUL
        );
    return b.geo(0.05);
};
/** Ambolten på stubben, med et sverd som ennå gløder, og hammeren ved siden av. */
export const ambolt = () => {
    fro(422);
    const b = ny();
    dreid(
        b,
        [
            [0.55, -0.1],
            [0.48, 0.6],
            [0, 0.62],
        ],
        10,
        TRE[1]
    );
    b.fas(0.05)
        .boks(0.5, 0.18, 0.38, JERN[2], 0, 0.7, 0)
        .boks(0.3, 0.2, 0.26, JERN[2], 0, 0.88, 0)
        .boks(1, 0.24, 0.42, JERN[0], 0, 1.08, 0)
        .fas(0);
    stang(b, [0.45, 1.08, 0], [0.95, 1.14, 0], 0.17, 0.02, JERN[0], 7);
    b.boks(1.5, 0.05, 0.13, LYSGUL, -0.15, 1.23, 0.02, 0, 0.25).boks(
        0.5,
        0.07,
        0.1,
        TRE[2],
        -1,
        1.23,
        0.24,
        0,
        0.25
    );
    stang(b, [0.75, 0, 0.5], [0.55, 1, 0.3], 0.05, 0.05, TRE[0], 5);
    b.boks(0.5, 0.26, 0.26, JERN[1], 0.8, 0.14, 0.52, 0, 0.4);
    // Et kar med vann til å herde i.
    dreid(
        b,
        [
            [0.42, 0],
            [0.52, 0.7],
            [0.45, 0.7],
            [0, 0.6],
        ],
        11,
        (x, y, z) =>
            y > 0.55 && Math.hypot(x, z) < 0.45
                ? '#5b8fae'
                : Math.abs(y - 0.4) < 0.08
                  ? JERN[1]
                  : TRE[1],
        -0.95,
        0,
        -0.75
    );
    return b.geo(0.05);
};
/** Våpen i stativ: økser, sverd og et par skjold. Veggen er bak. */
export const stativ = () => {
    fro(423);
    const b = ny();
    for (const s of [-1, 1]) stang(b, [s * 1.5, 0, 0.1], [s * 1.5, 2, -0.2], 0.1, 0.09, TRE[2], 6);
    for (const y of [0.7, 1.7]) b.boks(3.2, 0.14, 0.18, TRE[1], 0, y, 0.02 - y * 0.08);
    for (let i = 0; i < 5; i++) {
        const x = -1.2 + i * 0.6;
        stang(b, [x, 0.05, 0.35], [x, 2.5, -0.12], 0.05, 0.05, i % 2 ? TRE[0] : JERN[0], 5);
        if (i % 2) {
            b.boks(0.62, 0.5, 0.07, JERN[1], x + 0.22, 2.3, -0.06, -0.18);
            b.boks(0.1, 0.62, 0.05, '#dfe3ea', x + 0.54, 2.3, -0.05, -0.18);
        } else {
            b.boks(0.17, 1.5, 0.05, '#c9cdd8', x, 1.75, 0.05, -0.18).boks(
                0.55,
                0.1,
                0.12,
                '#b98b3e',
                x,
                0.95,
                0.2,
                -0.18
            );
        }
    }
    for (const s of [-1, 1]) {
        b.ror(
            0.62,
            0.62,
            0.1,
            14,
            s < 0 ? '#a8422f' : JERN[0],
            s * 2.1,
            0.62,
            0.15,
            Math.PI / 2 - 0.25
        );
        ball(b, 0.18, '#b98b3e', s * 2.1, 0.64, 0.24, 0, 0, 0, [1, 1, 0.6], 1);
    }
    return b.geo(0.05);
};
/** En haug med kull som gløder inni, og ei skuffe. */
export const kull = () => {
    fro(424);
    const b = ny();
    ball(b, 1.2, '#3a3038', 0, -0.1, 0, 0, 0, 0, [1.35, 0.7, 1.1], 2);
    for (let i = 0; i < 26; i++) {
        const a = i * 2.4,
            r = Math.sqrt(i / 26) * 1.6;
        klump(
            b,
            Math.sin(a) * r,
            Math.max(0.08, 0.75 - r * r * 0.28),
            Math.cos(a) * r * 0.85,
            0.22 + tilf() * 0.12,
            i % 5 === 1 ? GLO : i % 7 === 3 ? LYSGUL : ['#2f2830', '#413640', '#524650'][i % 3]
        );
    }
    stang(b, [0.9, 0.4, 0.7], [1.6, 1.9, 0.9], 0.05, 0.05, TRE[0], 5);
    b.boks(0.5, 0.6, 0.08, JERN[1], 0.8, 0.3, 0.68, 0.2, 0.3, 0.4);
    return b.geo(0.05);
};
/** Banneret til Slaggkongen, som henger fra en jernstang: en hammer over ei flamme. Veggen er i z = 0. */
export const banner = () => {
    fro(425);
    const b = ny(),
        d = (y: number) => 0.32 + Math.sin(y * 1.1) * 0.07;
    stang(b, [-1.25, 4.3, 0.3], [1.25, 4.3, 0.3], 0.08, 0.08, JERN[1], 6);
    for (const s of [-1, 1]) {
        stang(b, [s * 1, 4.3, 0.3], [s * 1, 4.5, 0], 0.06, 0.06, JERN[0], 5);
        ball(b, 0.14, '#b98b3e', s * 1.28, 4.3, 0.3, 0, 0, 0, 1, 1);
    }
    toy(
        b,
        8,
        9,
        (u, v): P3 => {
            const y = 4.25 - v * (3.7 - Math.abs(u - 0.5) * 1.5);
            return [(u - 0.5) * 2, y, d(y)];
        },
        (x) => (Math.abs(x) > 0.78 ? '#e0a94f' : '#a02f24')
    );
    b.boks(0.75, 0.36, 0.06, '#f0dcb0', 0, 3.3, d(3.3) + 0.05).boks(
        0.13,
        1.1,
        0.05,
        '#f0dcb0',
        0,
        2.7,
        d(2.7) + 0.05
    );
    for (const [x, h] of [
        [-0.28, 0.5],
        [0, 0.75],
        [0.28, 0.5],
    ])
        dreid(
            b,
            [
                [0, 0],
                [0.16, h * 0.35],
                [0, h],
            ],
            5,
            LYSGUL,
            x,
            1.35,
            d(1.6) + 0.04,
            0,
            0,
            0,
            [1, 1, 0.25]
        );
    return b.geo(0.04);
};
/** Heisekrana med digelen som heller smeltet jern. Armen peker mot +z. */
export const kran = () => {
    fro(426);
    const b = ny();
    b.fas(0.06)
        .boks(1.5, 0.5, 1.5, BASALT[0], 0, 0.1, 0)
        .boks(0.45, 6, 0.45, TRE[2], 0, 3, 0)
        .boks(0.36, 0.4, 5, TRE[1], 0, 5.7, 1.6)
        .fas(0);
    stang(b, [0, 3.8, 0.1], [0, 5.5, 2], 0.14, 0.14, TRE[1], 6);
    for (const y of [1.4, 3.4, 5.2]) b.boks(0.56, 0.2, 0.56, JERN[0], 0, y, 0);
    ring(b, 0.3, 0.09, JERN[1], 6.283, 12, 0, 5.4, 3.7, 0, Math.PI / 2);
    for (let i = 0; i < 6; i++)
        ring(
            b,
            0.15,
            0.045,
            JERN[1],
            6.283,
            7,
            0,
            5 - i * 0.3,
            3.7,
            0,
            i % 2 ? Math.PI / 2 : 0,
            0,
            [0.75, 1.2, 1]
        );
    dreid(
        b,
        [
            [0.35, 2.2],
            [0.75, 2.45],
            [0.8, 3.25],
            [0.66, 3.25],
            [0, 3.1],
        ],
        11,
        (x, y, z) => (Math.hypot(x, z) < 0.68 && y > 3.05 ? LYSGUL : JERN[0]),
        0,
        0,
        3.7
    );
    ring(b, 0.8, 0.07, JERN[1], 6.283, 12, 0, 3.2, 3.7, Math.PI / 2);
    return b.geo(0.05);
};
/** Tuten lavaen renner ut av: et digert jernhode i muren. Veggen er i z = 0. */
export const tut = () => {
    fro(427);
    const b = ny();
    b.fas(0.08)
        .boks(5.4, 0.8, 1.3, JERN[0], 0, 5.3, 0.4)
        .boks(0.8, 5, 1.2, BASALT[0], -2.7, 2.5, 0.35)
        .boks(0.8, 5, 1.2, BASALT[1], 2.7, 2.5, 0.35)
        .fas(0);
    skalle(b, 0, 6.3, 0.7, 4.4, true);
    for (const s of [-1, 1])
        for (const y of [1.2, 3, 4.6]) ball(b, 0.16, JERN[1], s * 2.7, y, 0.98, 0, 0, 0, 1, 0);
    return b.geo(0.06);
};

/* ---------- Spinnerborgen ---------- */
const SILKE = ['#ded6ea', '#bfb2d2'],
    FIOL = '*#a45cff',
    ROT = ['#5a4d66', '#6b5b77', '#483d55'];
const kokong = (b: Bygg, x: number, y: number, z: number, s: number) => {
    ball(b, 0.34 * s, SILKE[0], x, y, z, 0.1, x, 0, [0.85, 1.6, 0.85], 1);
    for (let i = -1; i < 2; i++)
        ring(b, 0.3 * s, 0.035 * s, SILKE[1], 6.283, 8, x, y + i * 0.24 * s, z, 1.4, 0, i * 0.2);
};
/** Et svært vev på veggen, med noe som sitter fast. Veggen er i z = 0. */
export const veggvev = () => {
    fro(431);
    const b = ny();
    nett(b, 0, 0, 0.35, 2.7, 0.045);
    for (let i = 0; i < 5; i++) {
        const a = i * 1.257 + 0.3;
        stang(
            b,
            [Math.sin(a) * 2.7, Math.cos(a) * 2.7, 0.35],
            [Math.sin(a) * 3.5, Math.cos(a) * 3.5, 0],
            0.05,
            0.03,
            SILKE[0],
            4
        );
    }
    kokong(b, 0.9, -0.5, 0.5, 1.7);
    kokong(b, -0.8, 0.8, 0.45, 1.1);
    // Ei lita edderkopp med lysende øyne.
    ball(b, 0.3, '#3a2c56', -0.6, -1, 0.5, 0, 0, 0, [1, 1.2, 0.8], 1);
    ball(b, 0.17, '#4d3b70', -0.6, -0.62, 0.55, 0, 0, 0, 1, 1);
    for (const s of [-1, 1]) {
        ball(b, 0.05, FIOL, -0.6 + s * 0.07, -0.52, 0.68, 0, 0, 0, 1, 0);
        for (let i = 0; i < 4; i++)
            slange(
                b,
                [
                    [-0.6 + s * 0.15, -0.8, 0.5],
                    [-0.6 + s * 0.6, -0.5 - i * 0.22, 0.75],
                    [-0.6 + s * 0.85, -0.45 - i * 0.4, 0.38],
                ],
                0.04,
                0.02,
                '#3a2c56',
                4,
                4
            );
    }
    return b.geo(0.04);
};
/** Tråder spent over veien, fra veggen (z = 0) og åtte meter ut og ned, med kokonger under. */
export const spenn = () => {
    fro(432);
    const b = ny(),
        p = (u: number, t: number): P3 => [
            u * (1.6 + t * 1.2),
            7 - t * 3.6 - Math.sin(t * 3.14) * 0.9 + Math.abs(u) * 0.5,
            t * 8,
        ];
    for (let i = 0; i < 5; i++) {
        const u = (i - 2) / 2;
        for (let k = 0; k < 6; k++)
            stang(b, p(u, k / 6), p(u, (k + 1) / 6), 0.055, 0.055, SILKE[0], 4);
    }
    for (let k = 1; k < 9; k++)
        for (let i = 0; i < 4; i++) {
            const t = k / 9;
            stang(b, p((i - 2) / 2, t), p((i - 1) / 2, t), 0.035, 0.035, SILKE[1], 3);
        }
    for (const [u, t, l, s] of [
        [-0.5, 0.25, 0.7, 1.5],
        [0.5, 0.4, 0.3, 1.1],
        [0, 0.55, 0.1, 0.9],
    ]) {
        const [x, y, z] = p(u, t);
        stang(b, [x, y, z], [x, y - l, z], 0.03, 0.03, SILKE[0], 3);
        kokong(b, x, y - l - 0.5 * s, z, s);
    }
    return b.geo(0.04);
};
/** Ei krokete rot med ei lykt av silke som lyser fiolett. */
export const silkelykt = () => {
    fro(433);
    const b = ny();
    slange(
        b,
        [
            [0, -0.3, 0],
            [0.12, 1.4, -0.1],
            [-0.05, 2.9, 0],
            [0.1, 3.6, 0.5],
            [0.1, 3.5, 1.05],
        ],
        0.2,
        0.05,
        ROT[1],
        11,
        6
    );
    for (let i = 0; i < 4; i++)
        slange(
            b,
            [
                [0, 0.2, 0],
                [Math.sin(i * 1.6) * 0.45, 0.1, Math.cos(i * 1.6) * 0.45],
                [Math.sin(i * 1.6) * 0.8, -0.1, Math.cos(i * 1.6) * 0.8],
            ],
            0.1,
            0.03,
            ROT[i % 3],
            4,
            5
        );
    stang(b, [0.1, 3.5, 1.05], [0.1, 3.1, 1.05], 0.025, 0.025, SILKE[0], 3);
    ball(b, 0.33, FIOL, 0.1, 2.72, 1.05, 0, 0, 0, [0.85, 1.25, 0.85], 1);
    for (const y of [2.5, 2.75, 3])
        ring(b, 0.29 - Math.abs(y - 2.72) * 0.2, 0.03, SILKE[1], 6.283, 9, 0.1, y, 1.05, 1.45);
    return b.geo(0.05);
};
/** Reir langs veggfoten: egg i en seng av silke. */
export const smaaegg = () => {
    fro(434);
    const b = ny();
    ball(b, 0.9, SILKE[1], 0, -0.1, 0, 0, 0, 0, [1.4, 0.35, 0.9], 2);
    for (let i = 0; i < 8; i++) {
        const a = i * 2.4,
            r = Math.sqrt(i / 8) * 0.95;
        ball(
            b,
            0.3 - i * 0.012,
            i === 2 || i === 5 ? FIOL : i % 2 ? SILKE[0] : '#cbbfe0',
            Math.sin(a) * r,
            0.32 + (0.9 - r) * 0.25,
            Math.cos(a) * r * 0.65,
            0,
            a,
            0,
            [0.9, 1.25, 0.9],
            1
        );
    }
    return b.geo(0.05);
};
