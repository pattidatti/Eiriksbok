// Det du får til hjemmet når samlingen vokser. Vender mot +z og står på bakken i y = 0.

import { fro, ny } from './bygg';
import { ball, dreid, lokk, ring, slange, stang } from './former';
import { TAU, antall, blomst, bregne, gran, mose, sopp, stein, type V3 } from './stasform';

const GRAA = '#9a92a4',
    GRAA2 = '#7f778c',
    LYSGRAA = '#b9b1c0',
    GULL = '#f2c04e',
    BARK = '#7a5a40',
    BARK2 = '#5d4330';

/** Et lite troll som sover under mosen. En liten Snorkehaug til hagen din. */
const snorkestein = () => {
    fro(701);
    const b = ny();
    ball(b, 0.86, GRAA, 0, 0.42, -0.1, 0, 0.4, 0, [1.06, 0.98, 0.92], 2);
    ball(b, 0.5, GRAA2, 0.52, 0.2, -0.42, 0, 1, 0, [1, 0.9, 1], 1);
    ball(b, 0.46, GRAA2, -0.56, 0.18, -0.34, 0, 2, 0, [1, 0.8, 1], 1);
    // Nesa er størst, som på alle troll.
    ball(b, 0.27, '#b98f88', 0, 0.52, 0.78, 0, 0.3, 0, [0.95, 0.92, 1.15], 2);
    for (const s of [-1, 1]) {
        ball(b, 0.12, '#b08580', s * 0.21, 0.44, 0.76, 0, 0, 0, 1, 1);
        ball(b, 0.05, '#2b1f30', s * 0.1, 0.33, 0.98, 0, 0, 0, [1, 0.7, 1], 1);
        // Tunge øyelokk som er falt igjen.
        ball(b, 0.2, '#a79aa6', s * 0.33, 0.8, 0.56, 0.2, 0, 0, [1.1, 0.8, 0.7], 2);
        slange(
            b,
            [
                [s * 0.14, 0.75, 0.72],
                [s * 0.34, 0.68, 0.73],
                [s * 0.53, 0.76, 0.59],
            ],
            0.02,
            0.014,
            '#3b2c3c',
            6,
            4
        );
        for (let i = 0; i < 4; i++)
            mose(b, s * (0.16 + i * 0.13), 1.02 - i * i * 0.012, 0.52 - i * 0.05, 0.11, '#5d8a33');
        // Ørene, spisse og litt skeive.
        ball(
            b,
            0.26,
            '#a89ca8',
            s * 0.95,
            0.72,
            -0.05,
            0.1,
            s * 0.5,
            s * -0.5,
            [1.25, 0.6, 0.3],
            1
        );
        lokk(b, 0.055, 0.2, '#f3e6c4', s * 0.23, 0.13, 0.84, 0.1, 0, s * 0.1);
    }
    // Munnen er en dyp fure.
    slange(
        b,
        [
            [-0.42, 0.24, 0.66],
            [-0.15, 0.15, 0.82],
            [0.15, 0.15, 0.82],
            [0.42, 0.25, 0.66],
        ],
        0.035,
        0.03,
        '#3b2c3c',
        8,
        5
    );
    for (let i = 0; i < antall(15, 0.6); i++) {
        const a = i * 2.4,
            r = 0.16 + (i / 15) * 0.52;
        mose(
            b,
            Math.sin(a) * r,
            1.24 - r * r * 0.62,
            -0.16 + Math.cos(a) * r * 0.8,
            0.2,
            i % 2 ? '#6f9a3f' : '#83b04a'
        );
    }
    gran(b, -0.12, 1.3, -0.22, 0.85, [0.05, 0, 0]);
    gran(b, 0.2, 1.24, -0.36, 0.6);
    sopp(b, 0.42, 1.06, -0.05, 0.24);
    sopp(b, -0.5, 1, -0.08, 0.18);
    bregne(b, [0.78, 0.05, 0.42], [0.5, 1, 0.6], 0.5);
    bregne(b, [-0.8, 0.05, 0.36], [-0.5, 1, 0.5], 0.46);
    blomst(b, [0.6, 0.62, 0.42], [0.5, 0.6, 0.7], 0.09, 5, '#fff3da');
    return b;
};
/** Et krokete tre med ei lykt i hver grein. */
const lyktetre = () => {
    fro(702);
    const b = ny(),
        lykt = (x: number, y: number, z: number, s: number, f: string) => {
            stang(b, [x, y + 0.42 * s, z], [x, y + 0.16 * s, z], 0.012, 0.012, '#3f3a48', 4);
            dreid(
                b,
                [
                    [0.15 * s, 0.1 * s],
                    [0.06 * s, 0.17 * s],
                    [0, 0.19 * s],
                ],
                6,
                '#565b6d',
                x,
                y,
                z
            );
            dreid(
                b,
                [
                    [0, -0.14 * s],
                    [0.09 * s, -0.13 * s],
                    [0.115 * s, -0.02 * s],
                    [0.1 * s, 0.1 * s],
                ],
                6,
                f,
                x,
                y,
                z
            );
            ring(b, 0.115 * s, 0.014, GULL, TAU, 8, x, y - 0.02 * s, z, Math.PI / 2);
        };
    slange(
        b,
        [
            [0, -0.1, 0],
            [0.1, 0.7, 0.04],
            [-0.12, 1.5, -0.02],
            [0.06, 2.3, 0.02],
            [-0.02, 3, 0],
        ],
        0.2,
        0.07,
        BARK,
        12,
        8
    );
    for (let i = 0; i < 5; i++) {
        const a = i * 1.257 + 0.3;
        slange(
            b,
            [
                [0, 0.32, 0],
                [Math.sin(a) * 0.26, 0.12, Math.cos(a) * 0.26],
                [Math.sin(a) * 0.52, -0.06, Math.cos(a) * 0.52],
            ],
            0.09,
            0.03,
            BARK2,
            5,
            5
        );
    }
    const F = ['*#ffc24d', '*#ff9f5a', '*#8fe6c8', '*#ffb3d0', '*#9fc4ff', '*#ffd97a', '*#c8a8ff'];
    for (let i = 0; i < 7; i++) {
        const a = i * 2.4 + 0.4,
            y = 1.35 + i * 0.25,
            l = 0.95 - i * 0.075,
            ut: V3 = [Math.sin(a) * l, y + 0.36, Math.cos(a) * l];
        slange(
            b,
            [
                [Math.sin(a) * 0.05, y, Math.cos(a) * 0.05],
                [Math.sin(a) * l * 0.55, y + 0.34, Math.cos(a) * l * 0.55],
                ut,
            ],
            0.05,
            0.018,
            BARK,
            6,
            5
        );
        lykt(ut[0], ut[1] - 0.44, ut[2], 1.05 - (i % 3) * 0.14, F[i]);
        // Noen få blader ytterst, så det er tydelig at treet lever.
        for (let k = 0; k < antall(4, 0.5); k++)
            mose(
                b,
                ut[0] * (0.75 + k * 0.1) + Math.sin(k * 2.4) * 0.1,
                ut[1] + 0.06 + (k % 2) * 0.07,
                ut[2] * (0.75 + k * 0.1) + Math.cos(k * 2.4) * 0.1,
                0.11,
                k % 2 ? '#7fae46' : '#94c056'
            );
    }
    for (let i = 0; i < antall(8, 0.6); i++) {
        const a = i * 2.4;
        mose(
            b,
            Math.sin(a) * 0.2,
            3.02 + (i % 3) * 0.1,
            Math.cos(a) * 0.2,
            0.2,
            i % 2 ? '#7fae46' : '#94c056'
        );
    }
    stein(b, 0.36, 0.05, 0.3, 0.16);
    stein(b, -0.4, 0.05, 0.16, 0.13);
    sopp(b, 0.24, 0, 0.44, 0.2);
    return b;
};
/** Trollkongen i stein, med ei krone som er av ordentlig gull. */
const trollkonge = () => {
    fro(703);
    const b = ny();
    dreid(
        b,
        [
            [0.92, 0],
            [0.92, 0.16],
            [0.82, 0.2],
            [0.78, 0.44],
            [0.86, 0.5],
            [0.86, 0.6],
            [0, 0.6],
        ],
        8,
        (_, y) => (y > 0.49 ? LYSGRAA : y > 0.18 && y < 0.46 ? GRAA2 : GRAA)
    );
    // Plata med navnet hans, slitt helt blank.
    ball(b, 0.2, GULL, 0, 0.32, 0.78, 0, 0, 0, [1.3, 0.5, 0.16], 1);
    // Han sitter, med hendene på knærne.
    ball(b, 0.5, GRAA, 0, 1.12, -0.12, 0, 0, 0, [1, 1.05, 0.85], 2);
    for (const s of [-1, 1]) {
        stang(b, [s * 0.26, 0.84, 0.05], [s * 0.32, 0.92, 0.5], 0.17, 0.15, GRAA, 8);
        stang(b, [s * 0.32, 0.92, 0.5], [s * 0.32, 0.64, 0.56], 0.14, 0.12, GRAA, 8);
        ball(b, 0.17, GRAA2, s * 0.32, 0.67, 0.64, 0, 0, 0, [0.9, 0.55, 1.3], 1);
        stang(b, [s * 0.46, 1.42, -0.08], [s * 0.58, 1.12, 0.2], 0.13, 0.11, GRAA, 7);
        stang(b, [s * 0.58, 1.12, 0.2], [s * 0.36, 1.06, 0.48], 0.11, 0.09, GRAA, 7);
        ball(b, 0.12, LYSGRAA, s * 0.34, 1.07, 0.52, 0, 0, 0, [1, 0.8, 1.1], 1);
        ball(b, 0.17, GRAA2, s * 0.44, 1.46, -0.1, 0, 0, 0, 1, 1);
        // Øyne av gult glass som skinner om natta.
        ball(b, 0.05, '*#ffd257', s * 0.14, 1.86, 0.24, 0, 0, 0, [1, 0.8, 0.7], 1);
        ball(b, 0.12, GRAA2, s * 0.15, 1.95, 0.22, 0.3, 0, s * -0.25, [1.2, 0.42, 0.7], 1);
        ball(b, 0.2, LYSGRAA, s * 0.43, 1.8, -0.06, 0, s * 0.4, s * 0.45, [1.5, 0.55, 0.3], 1);
        lokk(b, 0.03, 0.13, '#f3e6c4', s * 0.12, 1.6, 0.28, 0.1, 0, s * 0.08);
    }
    ball(b, 0.34, GRAA, 0, 1.78, 0, 0, 0, 0, [1, 0.96, 0.92], 2);
    ball(b, 0.13, LYSGRAA, 0, 1.76, 0.36, 0.1, 0, 0, [0.9, 1.15, 1.15], 2);
    // Skjegget er mose som har grodd i steinen.
    for (let i = 0; i < antall(12, 0.6); i++)
        mose(
            b,
            Math.sin(i * 2.4) * (0.2 - i * 0.008),
            1.52 - i * 0.035,
            0.26 + Math.cos(i * 1.9) * 0.05,
            0.1,
            i % 2 ? '#6f9a3f' : '#83b04a'
        );
    ring(b, 0.255, 0.045, GULL, TAU, 16, 0, 2.05, -0.02, Math.PI / 2);
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        lokk(b, 0.05, 0.2, GULL, Math.sin(a) * 0.255, 2.07, -0.02 + Math.cos(a) * 0.255);
        if (i % 2 === 0)
            ball(
                b,
                0.032,
                i % 4 ? '*#6fd8ff' : '*#ff5a6e',
                Math.sin(a) * 0.3,
                2.05,
                -0.02 + Math.cos(a) * 0.3
            );
    }
    for (const [x, y, z, r] of [
        [-0.42, 1.6, -0.12, 0.13],
        [0.1, 1.58, -0.42, 0.16],
        [0.66, 0.62, 0.2, 0.12],
        [-0.6, 0.62, -0.3, 0.15],
    ])
        mose(b, x, y, z, r);
    blomst(b, [-0.42, 1.68, -0.02], [-0.3, 1, 0.5], 0.08, 5, '#fff3da');
    bregne(b, [0.7, 0.1, 0.56], [0.5, 1, 0.5], 0.5);
    return b;
};
export const BYGGDELER = { snorkestein, lyktetre, trollkonge };
