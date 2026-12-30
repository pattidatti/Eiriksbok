// Slaggverket i Ildlandet: en smie av basalt og jern der smeltet stein renner i sprekkene. Alt står på bakken i
// nullpunktet og ser mot +z.

import { KJERNE, LAVA, RAMPE } from '../regler/borgplan';
import { klem } from '../regler/tall';
import { fro, ny, tilf, type Bygg } from './bygg';
import { skalle } from './festmodeller';
import { ball, dreid, ring, slange, stang } from './former';

const BASALT = ['#7d6a68', '#8f7a72', '#6b5b5f', '#9d8679'],
    GLO = '*#ff4f0c',
    LYS = '*#ff9420',
    JERN = ['#5c5a68', '#747283', '#46444f'],
    RUST = '#8f4a2c';
const soylen = (b: Bygg, x: number, z: number, r: number, h: number, i: number, rx = 0, rz = 0) =>
    dreid(
        b,
        [
            [r, -0.4],
            [r, h],
            [r * 0.82, h + 0.12],
            [0, h + 0.1],
        ],
        6,
        BASALT[i % 4],
        x,
        0,
        z,
        rx,
        i * 0.4,
        rz
    );
const sprekk = (b: Bygg, x: number, z: number, h: number, i = 0) =>
    slange(
        b,
        [
            [x, 0.1, z],
            [x + 0.16, h * 0.35, z + 0.03],
            [x - 0.1 - (i % 2) * 0.1, h * 0.65, z],
            [x + 0.08, h, z - 0.03],
        ],
        0.1,
        0.03,
        GLO,
        5,
        4
    );
const lenke = (b: Bygg, x: number, y0: number, y1: number, z: number) => {
    for (let y = y0, i = 0; y > y1; y -= 0.3, i++)
        ring(
            b,
            0.15,
            0.045,
            JERN[1],
            Math.PI * 2,
            7,
            x,
            y,
            z,
            0,
            i % 2 ? Math.PI / 2 : 0,
            0,
            [0.75, 1.2, 1]
        );
};
/** Rader av store steinblokker, som en ordentlig borgmur. */
const blokker = (b: Bygg, br: number, h: number, d: number, y0 = 0, z = 0) => {
    const R = 1.25,
        n = Math.round(h / R);
    for (let r = 0; r < n; r++) {
        const k = Math.round(br / 1.9),
            w = br / k;
        for (let i = 0; i <= k; i++) {
            const a = Math.max(-br / 2, -br / 2 + (i - (r % 2) * 0.5) * w),
                c = Math.min(br / 2, -br / 2 + (i + 1 - (r % 2) * 0.5) * w);
            if (c - a < 0.2) continue;
            b.boks(
                c - a - 0.03,
                h / n - 0.04,
                d + tilf() * 0.16,
                BASALT[Math.floor(tilf() * 4)],
                (a + c) / 2,
                y0 + ((r + 0.5) * h) / n,
                z
            );
        }
    }
};
/** Ringmuren: 4,25 meter lang og sju og en halv høy, med tinder på toppen. */
export const ringmur = () => {
    fro(331);
    const b = ny();
    blokker(b, 4.25, 6.2, 1.3, -0.4);
    b.fas(0.07);
    b.boks(4.25, 0.35, 1.9, JERN[0], 0, 5.95, 0);
    for (const x of [-1.42, 0, 1.42])
        b.boks(0.85, 1.25, 0.55, BASALT[(x > 0 ? 1 : 0) + 1], x, 6.7, 0.6);
    b.fas(0);
    sprekk(b, 1.1, 0.74, 3.4, 1);
    for (const x of [-1.7, 1.7]) stang(b, [x, 5.7, 0.8], [x, 5.2, 1.5], 0.12, 0.01, JERN[1], 5);
    return b.geo(0.06);
};
/** Muren i kjernetårnet: dobbelt så høy, med støttepilar og et smalt vindu som gløder. */
export const kjernemur = () => {
    fro(339);
    const b = ny();
    blokker(b, 4.35, 13.6, 1.3, -0.4);
    b.fas(0.07);
    b.boks(0.9, 11.5, 0.8, BASALT[2], -2, 5.2, 0.85).boks(1.1, 0.5, 1, JERN[0], -2, 11, 0.85);
    b.boks(4.35, 0.4, 2.1, JERN[0], 0, 13.3, 0);
    for (const x of [-1.45, 0, 1.45]) b.boks(0.9, 1.5, 0.6, BASALT[1], x, 14.2, 0.65);
    b.fas(0);
    for (const z of [-0.74, 0.74]) {
        b.boks(0.62, 2.8, 0.12, LYS, 0.5, 8.4, z);
        b.boks(1, 0.25, 0.3, JERN[1], 0.5, 9.9, z)
            .boks(1, 0.25, 0.3, JERN[1], 0.5, 6.9, z)
            .boks(0.1, 2.8, 0.22, JERN[2], 0.5, 8.4, z);
    }
    sprekk(b, 1.5, 0.76, 5, 0);
    return b.geo(0.06);
};
/** Hjørnetårnet: firkantet, tretten meter høyt, med spisst jerntak og vinduer som gløder. */
export const hjorne = () => {
    fro(340);
    const b = ny(),
        B = 6.6;
    for (let r = 0; r < 9; r++)
        for (let s = 0; s < 4; s++)
            for (let i = 0; i < 3; i++) {
                const w = B / 3,
                    x = -B / 2 + (i + 0.5) * w,
                    v = (s * Math.PI) / 2,
                    d = B / 2 - 0.45;
                b.boks(
                    w - 0.04,
                    1.32,
                    1,
                    BASALT[Math.floor(tilf() * 4)],
                    Math.cos(v) * x + Math.sin(v) * d,
                    0.2 + r * 1.36,
                    -Math.sin(v) * x + Math.cos(v) * d,
                    0,
                    v
                );
            }
    b.fas(0.09).boks(B + 1, 0.5, B + 1, JERN[0], 0, 12.3, 0);
    for (let i = 0; i < 12; i++) {
        const s = Math.floor(i / 3) * (Math.PI / 2),
            x = ((i % 3) - 1) * 2.9;
        b.boks(
            1.3,
            1.6,
            0.7,
            BASALT[i % 4],
            Math.cos(s) * x + Math.sin(s) * 3.4,
            13.2,
            -Math.sin(s) * x + Math.cos(s) * 3.4,
            0,
            s
        );
    }
    b.fas(0);
    dreid(
        b,
        [
            [3.5, 12.6],
            [3, 14.6],
            [0.5, 19],
            [0, 20.4],
        ],
        4,
        (_, y) => (y > 18.6 ? GLO : Math.floor(y * 1.4) % 3 ? '#6e3a2c' : RUST),
        0,
        0,
        0,
        0,
        Math.PI / 4
    );
    for (let s = 0; s < 4; s++) {
        const v = (s * Math.PI) / 2;
        for (const y of [4.6, 9.2]) {
            b.boks(0.8, 2, 0.14, LYS, Math.sin(v) * 3.36, y, Math.cos(v) * 3.36, 0, v);
            b.boks(1.2, 0.3, 0.4, JERN[1], Math.sin(v) * 3.36, y + 1.1, Math.cos(v) * 3.36, 0, v);
            b.boks(0.12, 2, 0.24, JERN[2], Math.sin(v) * 3.36, y, Math.cos(v) * 3.36, 0, v);
        }
    }
    return b.geo(0.06);
};
/** Vollgrava, brua over den, rampa og gulvet i kjernetårnet. */
export const gulvet = () => {
    fro(341);
    const b = ny(),
        L = LAVA;
    // Selve lavaen ligger i lava.ts. Her er bare de tunge skorpene som flyter oppå.
    for (let i = 0; i < 26; i++) {
        const x = -32.5 + tilf() * 65,
            z = L.fra + 0.9 + tilf() * (L.til - L.fra - 1.8);
        ball(
            b,
            0.5 + tilf() * 0.7,
            i % 4 ? '#3a2529' : BASALT[i % 3],
            x,
            0.12,
            z,
            0,
            i,
            0,
            [1.3, 0.16, 0.8],
            1
        );
    }
    for (const [z, s] of [
        [L.fra, -1],
        [L.til, 1],
    ])
        for (let x = -33; x < 34; x += 2)
            if (Math.abs(x - L.bru) > L.halv)
                b.boks(1.94, 1, 0.7, BASALT[Math.floor(tilf() * 4)], x, 0.35, z + s * 0.05);
    // Brua: en bue av stein med lave kanter og lykter.
    for (let i = 0; i < 9; i++) {
        const z = L.fra - 0.6 + (i / 8) * (L.til - L.fra + 1.2),
            y = 0.55 * Math.sin(klem((z - L.fra) / (L.til - L.fra), 0, 1) * Math.PI);
        b.boks(L.halv * 2, 0.5, 0.95, BASALT[i % 4], L.bru, y - 0.24, z);
        for (const s of [-1, 1])
            b.boks(0.5, 1.1, 0.95, BASALT[(i + 2) % 4], L.bru + s * L.halv, y + 0.4, z);
    }
    for (const s of [-1, 1])
        for (const z of [L.fra - 0.4, L.til + 0.4]) {
            b.boks(0.9, 2.2, 0.9, BASALT[2], L.bru + s * L.halv, 0.9, z);
            const x = L.bru + s * L.halv;
            dreid(
                b,
                [
                    [0.3, 1.95],
                    [0.55, 2.5],
                    [0.5, 2.5],
                    [0, 2.35],
                ],
                8,
                (_, y) => (y > 2.36 && y < 2.5 ? GLO : JERN[0]),
                x,
                0,
                z
            );
            for (let k = 0; k < 6; k++)
                stang(
                    b,
                    [x + Math.sin(k * 1.05) * 0.52, 2.45, z + Math.cos(k * 1.05) * 0.52],
                    [x + Math.sin(k * 1.05) * 0.62, 2.95, z + Math.cos(k * 1.05) * 0.62],
                    0.05,
                    0.02,
                    JERN[1],
                    4
                );
            ball(b, 0.36, LYS, x, 2.52, z, 0, 0, 0, [1, 0.6, 1], 1);
        }
    // Rampa opp til døra.
    const R = RAMPE,
        n = 12;
    for (let i = 0; i < n; i++) {
        const x = R.x0 + ((i + 0.5) / n) * (R.x1 - R.x0),
            y = (KJERNE.h * (x - R.x0)) / (R.x1 - R.x0);
        b.boks(
            (R.x1 - R.x0) / n + 0.02,
            0.4,
            R.halv * 2,
            BASALT[i % 4],
            x,
            y - 0.18,
            R.z,
            0,
            0,
            KJERNE.h / (R.x1 - R.x0)
        );
        for (const s of [-1, 1])
            b.boks(
                (R.x1 - R.x0) / n,
                y + 1.3,
                0.6,
                BASALT[(i + 1) % 4],
                x,
                y / 2 + 0.25,
                R.z + s * R.halv
            );
    }
    // Gulvet i tårnet: store heller, og glør i sprekkene mellom dem.
    const K = KJERNE;
    b.boks(30.2, 0.3, 30.2, '#5a2a22', K.x + 0.2, K.h - 0.24, K.z - 0.2);
    for (let i = 0; i < 10; i++)
        for (let j = 0; j < 10; j++)
            b.boks(
                2.9,
                0.24,
                2.9,
                BASALT[Math.floor(tilf() * 4)],
                K.x - 13.5 + i * 3,
                K.h - 0.1 + tilf() * 0.03,
                K.z - 13.5 + j * 3
            );
    return b.geo(0.05);
};
/** Porten: to smelteovner med åpne gap, og en jernbjelke med lenker mellom. */
export const port = (bjelke = true) => {
    fro(332);
    const b = ny();
    for (const s of [-1, 1]) {
        dreid(
            b,
            [
                [1.35, -0.4],
                [1.25, 2],
                [0.95, 4.4],
                [0.7, 6.6],
                [0.85, 7],
                [0.6, 6.95],
                [0, 6.7],
            ],
            9,
            (x, y) =>
                y > 6.6 ? GLO : BASALT[Math.abs(Math.floor(y * 1.7) + Math.floor(x * 2)) % 4],
            s * 4.1
        );
        for (const y of [1.1, 3.3, 5.4])
            ring(b, 1.34 - y * 0.1, 0.11, JERN[0], Math.PI * 2, 12, s * 4.1, y, 0, Math.PI / 2);
        // Ovnsåpningen, med gitter foran gløden.
        ball(b, 0.62, LYS, s * 4.1, 2.2, 0.85, 0, 0, 0, [0.85, 1.05, 0.6], 1);
        ring(b, 0.62, 0.14, JERN[1], Math.PI * 2, 10, s * 4.1, 2.2, 1.1, 0, 0, 0, [0.9, 1.1, 1]);
        for (const x of [-0.25, 0, 0.25])
            stang(b, [s * 4.1 + x, 1.6, 1.25], [s * 4.1 + x, 2.8, 1.2], 0.05, 0.05, JERN[2], 4);
        for (let i = 0; i < 4; i++)
            stang(
                b,
                [s * 3.2, 1.4 + i * 1.2, 0.2],
                [s * 2.8, 1.8 + i * 1.2, 0.5],
                0.12,
                0.01,
                JERN[1],
                5
            );
        for (const z of [0.9, 1.4])
            ball(
                b,
                0.35,
                z > 1 ? GLO : BASALT[1],
                s * (3.4 + z * 0.9),
                0.1,
                z + 0.4,
                0,
                z,
                0,
                1,
                0
            );
    }
    if (!bjelke) return b.geo(0.08);
    b.boks(7.4, 0.55, 0.5, JERN[0], 0, 6, 0)
        .boks(7.2, 0.14, 0.7, JERN[1], 0, 6.32, 0)
        .boks(7.2, 0.14, 0.7, JERN[1], 0, 5.7, 0);
    skalle(b, 0, 6.6, 0.5, 2.7, true);
    for (const x of [-1.9, -0.8, 0.8, 1.9]) {
        lenke(b, x, 5.6, 4.5 - (Math.abs(x) > 1 ? 0.4 : 0), 0);
        ball(
            b,
            0.2,
            Math.abs(x) > 1 ? GLO : JERN[1],
            x,
            4.3 - (Math.abs(x) > 1 ? 0.4 : 0),
            0,
            0,
            0,
            0,
            1,
            1
        );
    }
    return b.geo(0.08);
};
/** En pipe av svart stein som gløder øverst. */
export const pipe = () => {
    fro(333);
    const b = ny();
    dreid(
        b,
        [
            [1.9, -0.4],
            [1.55, 1.4],
            [1.05, 5],
            [0.85, 8.6],
            [1.15, 9],
            [1.1, 9.5],
            [0.75, 9.4],
            [0, 9],
        ],
        10,
        (x, y, z) =>
            y > 9.2
                ? LYS
                : Math.sin(y * 2.3 + Math.atan2(x, z) * 3) > 0.86
                  ? GLO
                  : BASALT[Math.abs(Math.floor(y * 2) + Math.floor(Math.atan2(x, z) * 2)) % 4]
    );
    for (const y of [2.4, 4.8, 7.2])
        ring(b, 1.62 - y * 0.095, 0.12, JERN[0], Math.PI * 2, 12, 0, y, 0, Math.PI / 2);
    for (let i = 0; i < 8; i++) {
        const a = i * 0.785;
        stang(
            b,
            [Math.sin(a) * 1.05, 8.9, Math.cos(a) * 1.05],
            [Math.sin(a) * 1.7, 9.9, Math.cos(a) * 1.7],
            0.13,
            0.01,
            JERN[1],
            5
        );
        soylen(b, Math.sin(a) * 1.85, Math.cos(a) * 1.85, 0.4, 0.6 + (i % 3) * 0.6, i);
    }
    return b.geo(0.08);
};
/** Huset: en jernkuppel med nagler, ambolt og malm utenfor. */
export const telt = () => {
    fro(334);
    const b = ny();
    dreid(
        b,
        [
            [1.95, -0.2],
            [1.95, 0.9],
            [1.5, 2],
            [0.7, 2.7],
            [0.38, 2.8],
            [0.38, 3.6],
            [0.25, 3.55],
            [0, 3.4],
        ],
        10,
        (x, y, z) => (y > 3.42 ? GLO : Math.floor(Math.atan2(x, z) * 1.6) % 2 ? JERN[0] : RUST)
    );
    b.boks(1.3, 1.6, 0.3, BASALT[2], 0, 0.75, 1.72).boks(0.95, 1.3, 0.2, LYS, 0, 0.65, 1.84);
    for (const s of [-1, 1]) b.boks(0.22, 1.8, 0.4, JERN[1], s * 0.62, 0.8, 1.85);
    for (let i = 0; i < 12; i++) {
        const a = 0.6 + i * 0.46;
        ball(b, 0.08, JERN[1], Math.sin(a) * 1.96, 0.85, Math.cos(a) * 1.96, 0, 0, 0, 1, 0);
    }
    b.boks(0.5, 0.45, 0.35, JERN[2], 1.9, 0.2, 1.7).boks(0.95, 0.28, 0.42, JERN[1], 1.9, 0.56, 1.7);
    for (let i = 0; i < 7; i++)
        ball(
            b,
            0.22 + tilf() * 0.12,
            i % 3 ? '#6d5a52' : GLO,
            -1.9 + tilf() * 0.8,
            0.12 + (i % 3) * 0.2,
            1.5 + tilf() * 0.6,
            0,
            i,
            0,
            1,
            0
        );
    return b.geo(0.07);
};
/** Søylene: basalt med en digel øverst, der smeltet jern renner over kanten. */
export const soyle = () => {
    fro(335);
    const b = ny();
    for (let i = 0; i < 6; i++)
        soylen(
            b,
            Math.sin(i * 1.05) * 0.36,
            Math.cos(i * 1.05) * 0.36,
            0.34,
            2.6 + ((i * 1.3) % 1.5),
            i
        );
    dreid(
        b,
        [
            [0.4, 3.9],
            [0.95, 4.3],
            [1.02, 5.1],
            [0.85, 5.1],
            [0, 4.95],
        ],
        10,
        (x, y, z) => (Math.hypot(x, z) < 0.86 && y > 4.9 ? LYS : JERN[0])
    );
    ring(b, 1.02, 0.09, JERN[1], Math.PI * 2, 12, 0, 5.1, 0, Math.PI / 2);
    slange(
        b,
        [
            [0.2, 5.1, 0.85],
            [0.22, 4.7, 1.08],
            [0.15, 3.2, 0.9],
            [0.2, 1.2, 0.86],
            [0.1, 0, 0.95],
        ],
        0.17,
        0.13,
        GLO,
        9,
        5
    );
    ball(b, 0.5, GLO, 0.1, 0, 1.05, 0, 0, 0, [1.3, 0.25, 1], 1);
    return b.geo(0.07);
};
/** Ovnen: en ambolt å sitte på, foran et gap av glo med ribber av jern. */
export const trone = () => {
    fro(336);
    const b = ny();
    for (let i = 0; i < 11; i++) {
        const u = (i - 5) / 5;
        soylen(
            b,
            u * 2.9,
            -1.5 + Math.abs(u) * 0.7,
            0.44,
            5.8 - Math.abs(u) * 2.6 + (i % 2) * 0.4,
            i
        );
    }
    ball(b, 1.55, LYS, 0, 2.5, -1.15, 0, 0, 0, [1, 1.2, 0.28], 2);
    ring(b, 1.6, 0.24, JERN[0], Math.PI * 2, 18, 0, 2.5, -0.85, 0, 0, 0, [1, 1.2, 1]);
    for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        stang(
            b,
            [Math.sin(a) * 1.6, 2.5 + Math.cos(a) * 1.9, -0.8],
            [Math.sin(a) * 1.15, 2.5 + Math.cos(a) * 1.35, -0.45],
            0.17,
            0.02,
            JERN[1],
            5
        );
    }
    b.fas(0.08)
        .boks(1.3, 0.9, 1, JERN[2], 0, 0.4, 0.1)
        .boks(2.9, 0.6, 1.3, JERN[0], 0, 1.1, 0.1)
        .boks(1, 0.4, 0.8, JERN[1], 1.7, 1.2, 0.1)
        .fas(0);
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 1.3, 0.05, -0.6],
                [s * 2, 0.08, 0.3],
                [s * 1.7, 0.05, 1.2],
            ],
            0.24,
            0.1,
            GLO,
            6,
            4
        );
        lenke(b, s * 2.3, 4.2, 1.6, -0.3);
    }
    skalle(b, 0, 5.8, -0.9, 2.5, true);
    return b.geo(0.07);
};
/** Slaggen som faller fra lufta. Midten er i nullpunktet. */
export const glostein = () => {
    fro(337);
    const b = ny();
    ball(
        b,
        0.85,
        (x, y, z) => (Math.sin(x * 7 + z * 5) + Math.sin(y * 8) > 0.5 ? LYS : '#4a2c2a'),
        0,
        0,
        0,
        0,
        0,
        0,
        [1.1, 0.9, 1],
        2
    );
    for (let i = 0; i < 7; i++)
        ball(
            b,
            0.32,
            i % 2 ? GLO : BASALT[i % 4],
            Math.sin(i * 0.9) * 0.68,
            Math.sin(i * 2.1) * 0.5,
            Math.cos(i * 0.9) * 0.68,
            i,
            0,
            0,
            1,
            0
        );
    return b.geo(0.05);
};
/** Glo som spruter opp av en sprekk. */
export const glotunge = () => {
    fro(338);
    const b = ny();
    for (let i = 0; i < 6; i++) {
        const a = i * 1.05,
            h = 1 + tilf() * 1.3;
        slange(
            b,
            [
                [Math.sin(a) * 0.5, -0.3, Math.cos(a) * 0.9],
                [Math.sin(a) * 0.6, h * 0.5, Math.cos(a) * 0.8],
                [Math.sin(a) * 0.3, h, Math.cos(a) * 0.6],
            ],
            0.24,
            0.01,
            i % 2 ? GLO : LYS,
            5,
            5
        );
        ball(
            b,
            0.32,
            BASALT[i % 4],
            Math.sin(a) * 1.05,
            0.05,
            Math.cos(a) * 1.05,
            0,
            i,
            0,
            [1.2, 0.8, 1],
            0
        );
    }
    return b.geo(0.05);
};
