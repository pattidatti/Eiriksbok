// Det sjefene i festningene har på seg, som ikke finnes på noen andre av samme dyr. Delene festes på hodet og
// kroppen til dyret (monstre.ts), så nullpunktet her er det samme som der.

import { ny, type Bygg } from './bygg';
import { ankeret } from './festvrak';
import { ball, dreid, ring, slange, stang } from './former';
import { noste } from './husdeler';
import type { Sjef } from '../regler/kryp';

/** `kropp` og `hode` legges oppå dyret, og `vaapen` i stedet for det han ellers holder. */
export const SJEFSDELER: Record<
    Sjef,
    { kropp: string; hode?: string; vaapen?: string; farge: [number, number, number] }
> = {
    barke: { kropp: 'barkerygg', hode: 'barkekrone', farge: [0.86, 0.74, 0.42] },
    draug: { kropp: 'draugfrakk', hode: 'draughatt', vaapen: 'draugjern', farge: [0.62, 1.05, 1] },
    fimbul: { kropp: 'fimbulmanke', hode: 'fimbulhorn', farge: [1.15, 1.3, 1.55] },
    slagg: {
        kropp: 'slaggpipe',
        hode: 'slaggmaske',
        vaapen: 'slaggslegge',
        farge: [0.72, 0.5, 0.46],
    },
    vev: { kropp: 'vevkaape', farge: [0.62, 0.5, 0.95] },
    brud: {
        kropp: 'brudefrakk',
        hode: 'gyllenkrone',
        vaapen: 'felebue',
        farge: [1.25, 1.08, 1.02],
    },
    // Samme frakk som kapteinen, men lysere og uten den store hatten.
    anders: {
        kropp: 'draugfrakk',
        hode: 'andershaar',
        vaapen: 'draugjern',
        farge: [0.78, 1.12, 1.3],
    },
    noste: { kropp: 'nostekaape', farge: [1.15, 0.72, 0.66] },
    gneist: {
        kropp: 'gneistkappe',
        hode: 'gneisthaar',
        vaapen: 'brannstokk',
        farge: [1.25, 0.82, 0.62],
    },
};
const speil = (f: (s: number) => void) => [-1, 1].forEach(f);
const TANG = ['#3f8a66', '#2f6b52', '#5aa877'],
    GULL = '#e8b84a',
    JERN = ['#6a6877', '#4c4a56', '#85838f'],
    IS = ['#a9dcf2', '#7dbce0', '#d6f2fb'],
    GLO = '*#ff7a24',
    RIM = '*#8fe8ff',
    FIOL = '*#c08cff';

const draug = (d: Record<string, Bygg>) => {
    const h = (d.draughatt = ny());
    // En høy, brettet kapteinshatt med skalle foran og tang der skjegget skulle vært.
    dreid(
        h,
        [
            [0.42, 0.3],
            [0.43, 0.42],
            [0.4, 0.74],
            [0.3, 0.9],
            [0, 0.95],
        ],
        12,
        '#26384c'
    );
    for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + Math.PI;
        slange(
            h,
            [-1, -0.5, 0, 0.5, 1].map((u): [number, number, number] => [
                Math.sin(a + u * 0.95) * (0.58 - Math.abs(u) * -0.14),
                0.4 + (1 - u * u) * 0.34,
                Math.cos(a + u * 0.95) * (0.58 - Math.abs(u) * -0.14),
            ]),
            0.11,
            0.11,
            '#1f2f40',
            8,
            6
        );
        slange(
            h,
            [-1, -0.5, 0, 0.5, 1].map((u): [number, number, number] => [
                Math.sin(a + u * 0.95) * (0.6 - Math.abs(u) * -0.14),
                0.51 + (1 - u * u) * 0.34,
                Math.cos(a + u * 0.95) * (0.6 - Math.abs(u) * -0.14),
            ]),
            0.035,
            0.035,
            GULL,
            8,
            4
        );
    }
    ball(h, 0.13, '#efe3cb', 0, 0.68, 0.5, 0, 0, 0, [1, 0.95, 0.7], 1);
    ball(h, 0.08, '#efe3cb', 0, 0.57, 0.53, 0, 0, 0, 1, 1);
    speil((s) => {
        ball(h, 0.036, '#2c1c30', s * 0.05, 0.69, 0.59, 0, 0, 0, 1, 0);
        stang(h, [s * -0.17, 0.5, 0.54], [s * 0.17, 0.62, 0.54], 0.025, 0.025, '#efe3cb', 4);
    });
    for (let i = 0; i < 11; i++) {
        const u = (i - 5) / 5,
            l = 0.62 - Math.abs(u) * 0.22 + (i % 2) * 0.1;
        slange(
            h,
            [
                [u * 0.3, 0.06, 0.26 - Math.abs(u) * 0.12],
                [u * 0.34, -l * 0.5, 0.4 - Math.abs(u) * 0.12],
                [u * 0.26 + 0.03, -l, 0.32],
            ],
            0.06,
            0.012,
            TANG[i % 3],
            5,
            4
        );
    }
    const k = (d.draugfrakk = ny());
    dreid(
        k,
        [
            [0.5, -0.22],
            [0.44, 0.05],
            [0.37, 0.3],
            [0.35, 0.52],
            [0.24, 0.62],
        ],
        12,
        (x, y, z) =>
            z > 0.24 && Math.abs(x) < 0.13 ? '#c9b98f' : y < -0.12 ? '#1f2f40' : '#2f4d68',
        0,
        0,
        0,
        0,
        0,
        0,
        [1, 1, 0.92]
    );
    ring(k, 0.4, 0.05, '#5b3a28', Math.PI * 2, 14, 0, 0.16, 0, Math.PI / 2, 0, 0, [1, 0.95, 1]);
    k.boks(0.17, 0.14, 0.06, GULL, 0, 0.16, 0.39);
    speil((s) => {
        ball(k, 0.15, GULL, s * 0.33, 0.55, 0, 0, 0, 0, [1.2, 0.5, 1.1], 1);
        for (let i = 0; i < 5; i++)
            stang(
                k,
                [s * (0.27 + i * 0.045), 0.53, 0.12 - i * 0.05],
                [s * (0.31 + i * 0.045), 0.4, 0.13 - i * 0.05],
                0.022,
                0.015,
                GULL,
                4
            );
        for (let i = 0; i < 3; i++)
            ball(k, 0.035, GULL, s * 0.16, 0.05 + i * 0.16, 0.38 - i * 0.015, 0, 0, 0, 1, 0);
        for (let i = 0; i < 3; i++)
            slange(
                k,
                [
                    [s * (0.2 + i * 0.1), 0.5, -0.3],
                    [s * (0.24 + i * 0.1), 0.2, -0.42],
                    [s * (0.2 + i * 0.1), -0.2, -0.44],
                ],
                0.045,
                0.01,
                TANG[i],
                4,
                4
            );
    });
    // Ankeret ligger fram langs +z, som klubba han ellers ville hatt.
    ankeret((d.draugjern = ny()), 0.72);
};
const fimbul = (d: Record<string, Bygg>) => {
    const h = (d.fimbulhorn = ny());
    speil((s) => {
        slange(
            h,
            [
                [s * 0.13, 0.2, 0.02],
                [s * 0.34, 0.42, -0.12],
                [s * 0.4, 0.72, -0.05],
                [s * 0.28, 0.92, 0.14],
            ],
            0.075,
            0.012,
            IS[0],
            8,
            6
        );
        slange(
            h,
            [
                [s * 0.09, -0.1, 0.48],
                [s * 0.12, -0.25, 0.53],
                [s * 0.1, -0.36, 0.49],
            ],
            0.036,
            0.005,
            '#ffffff',
            4,
            5
        );
        ball(h, 0.062, RIM, s * 0.118, 0.095, 0.285, 0, 0, s * 0.4, [1.4, 0.7, 0.7], 1);
        for (let i = 0; i < 4; i++)
            stang(
                h,
                [s * (0.17 + i * 0.02), -0.05 - i * 0.03, 0.2 - i * 0.09],
                [s * (0.26 + i * 0.04), -0.24 - i * 0.05, 0.2 - i * 0.12],
                0.05,
                0.004,
                i % 2 ? IS[2] : '#ffffff',
                4
            );
    });
    for (let i = 0; i < 5; i++)
        stang(
            h,
            [(i - 2) * 0.055, 0.2, 0.12 - Math.abs(i - 2) * 0.03],
            [(i - 2) * 0.1, 0.46 - Math.abs(i - 2) * 0.06, 0.02],
            0.045,
            0.004,
            i === 2 ? RIM : IS[i % 3],
            5
        );
    const k = (d.fimbulmanke = ny());
    // En kam av is langs ryggen, størst over skuldrene.
    for (let i = 0; i < 9; i++) {
        const z = 0.42 - i * 0.14,
            h = 0.62 - i * 0.045;
        stang(
            k,
            [0, 0.28 - i * 0.012, z],
            [0, 0.28 + h * 0.8, z - 0.2],
            0.085,
            0.006,
            i % 3 === 1 ? RIM : IS[i % 3],
            5
        );
        speil(
            (s) =>
                void stang(
                    k,
                    [s * 0.16, 0.23 - i * 0.012, z - 0.05],
                    [s * (0.36 - i * 0.012), 0.2 + h * 0.62, z - 0.22],
                    0.066,
                    0.005,
                    IS[(i + 1) % 3],
                    5
                )
        );
    }
    speil((s) => {
        for (let i = 0; i < 5; i++)
            stang(
                k,
                [s * 0.27, -0.1, 0.38 - i * 0.2],
                [s * 0.29, -0.36 - (i % 2) * 0.1, 0.36 - i * 0.2],
                0.045,
                0.004,
                i % 2 ? '#ffffff' : IS[2],
                4
            );
        // En avkuttet lenke: noen har prøvd å binde ham.
        ring(k, 0.075, 0.02, JERN[1], Math.PI * 2, 7, s * 0.3, -0.05, 0.42, 0, s);
    });
    ring(k, 0.4, 0.045, JERN[0], Math.PI * 2, 14, 0, 0.06, 0.42, 0.15, 0, 0, [0.95, 1.02, 1]);
};
const slagg = (d: Record<string, Bygg>) => {
    const h = (d.slaggmaske = ny());
    // Masken: en jernkjele med smale sprekker det gløder i, og ei krone av brukne verktøy.
    dreid(
        h,
        [
            [0.62, 0.02],
            [0.61, 0.38],
            [0.5, 0.62],
            [0.22, 0.76],
            [0, 0.78],
        ],
        12,
        (x, _y, z) => (Math.floor(Math.atan2(x, z) * 2 + 9) % 3 ? JERN[1] : JERN[0]),
        0,
        0,
        0.02
    );
    h.fas(0.04)
        .boks(1, 0.24, 0.16, JERN[0], 0, 0.44, 0.58, 0.15)
        .boks(0.17, 0.5, 0.16, JERN[2], 0, 0.18, 0.74, 0.1)
        .fas(0);
    speil((s) => {
        h.boks(0.32, 0.09, 0.08, GLO, s * 0.26, 0.28, 0.62, 0, s * 0.3, s * -0.22);
        slange(
            h,
            [
                [s * 0.5, 0.45, 0.05],
                [s * 0.95, 0.6, 0.1],
                [s * 1.15, 1, 0.25],
                [s * 1, 1.35, 0.35],
            ],
            0.14,
            0.02,
            JERN[2],
            8,
            6
        );
        for (let i = 0; i < 3; i++)
            stang(
                h,
                [s * (0.12 + i * 0.13), -0.2, 0.62 - i * 0.07],
                [s * (0.12 + i * 0.14), -0.5 + i * 0.05, 0.62 - i * 0.08],
                0.06,
                0.05,
                JERN[i],
                5
            );
    });
    for (let i = 0; i < 7; i++) {
        const a = ((i - 3) / 3) * 1.9 + Math.PI;
        stang(
            h,
            [Math.sin(a) * 0.4, 0.6, Math.cos(a) * 0.4],
            [Math.sin(a) * 0.62, 1.15 + (i % 2) * 0.25, Math.cos(a) * 0.62],
            0.08,
            0.02,
            i % 2 ? JERN[0] : '#8f4a2c',
            5
        );
    }
    const k = (d.slaggpipe = ny());
    // To piper på ryggen, forkle av jernplater og glo i sprekkene over magen.
    speil((s) => {
        stang(k, [s * 0.5, 0.35, -0.75], [s * 0.72, 1.85, -1.05], 0.25, 0.2, JERN[1], 9);
        ring(k, 0.22, 0.05, JERN[2], Math.PI * 2, 9, s * 0.72, 1.85, -1.05, Math.PI / 2 - 0.2);
        ball(k, 0.18, GLO, s * 0.72, 1.86, -1.05, 0, 0, 0, [1, 0.5, 1], 1);
        ball(k, 0.42, JERN[0], s * 0.92, 0.72, 0, 0, 0, s * -0.5, [1.05, 0.55, 1.15], 1);
        for (let i = 0; i < 3; i++)
            stang(
                k,
                [s * (0.8 + i * 0.13), 0.9 - i * 0.05, 0.1],
                [s * (0.95 + i * 0.22), 1.35 - i * 0.12, 0.15],
                0.09,
                0.01,
                JERN[2],
                5
            );
    });
    for (let i = 0; i < 5; i++) {
        const u = (i - 2) / 2;
        k.fas(0.03)
            .boks(
                0.38,
                0.75,
                0.08,
                JERN[i % 2],
                u * 0.72,
                -0.62,
                0.92 - Math.abs(u) * 0.28,
                -0.12,
                u * 0.6
            )
            .fas(0);
    }
    for (let i = 0; i < 4; i++)
        slange(
            k,
            [
                [-0.55 + i * 0.36, 0.42, 0.78],
                [-0.46 + i * 0.32, 0.12, 0.98 - Math.abs(i - 1.5) * 0.05],
                [-0.58 + i * 0.38, -0.2, 0.97 - Math.abs(i - 1.5) * 0.07],
            ],
            0.05,
            0.02,
            GLO,
            5,
            4
        );
    const w = (d.slaggslegge = ny());
    stang(w, [0, 0, -0.5], [0, 0, 1.7], 0.12, 0.14, JERN[1], 8);
    w.fas(0.09).boks(1.5, 0.85, 0.85, JERN[0], 0, 0, 1.75).fas(0);
    speil((s) => {
        w.fas(0.05)
            .boks(0.16, 0.98, 0.98, JERN[2], s * 0.72, 0, 1.75)
            .fas(0);
        for (let i = 0; i < 3; i++)
            slange(
                w,
                [
                    [s * 0.1 + i * 0.12, 0.43, 1.45 + i * 0.12],
                    [s * 0.3, 0.45, 1.75],
                    [s * 0.5, 0.43, 1.6 + i * 0.2],
                ],
                0.04,
                0.02,
                GLO,
                4,
                4
            );
    });
};
const vev = (d: Record<string, Bygg>) => {
    const k = (d.vevkaape = ny());
    // Krona står over øynene.
    for (let i = 0; i < 7; i++) {
        const u = (i - 3) / 3;
        slange(
            k,
            [
                [u * 0.22, 0.2, 0.3 - Math.abs(u) * 0.08],
                [u * 0.34, 0.42, 0.26 - Math.abs(u) * 0.1],
                [u * 0.44, 0.78 - Math.abs(u) * 0.22, 0.32 - Math.abs(u) * 0.12],
            ],
            0.045,
            0.006,
            i % 2 ? '#e9e0f5' : '#cdbfe2',
            5,
            5
        );
        if (i % 2 === 1)
            ball(k, 0.05, FIOL, u * 0.33, 0.38, 0.32 - Math.abs(u) * 0.08, 0, 0, 0, 1, 1);
    }
    // Kappa av silke ligger over bakkroppen, med egg langs kanten.
    for (let i = 0; i < 9; i++) {
        const u = (i - 4) / 4,
            a = u * 1.35;
        slange(
            k,
            [
                [Math.sin(a) * 0.3, 0.24 + Math.cos(a) * 0.12, -0.1],
                [Math.sin(a) * 0.63, 0.24 + Math.cos(a) * 0.62, -0.55],
                [Math.sin(a) * 0.66, 0.2 + Math.cos(a) * 0.58, -0.95],
                [Math.sin(a) * 0.62, 0.05 + Math.cos(a) * 0.3, -1.42 - (i % 2) * 0.16],
            ],
            0.075,
            0.03,
            i % 2 ? '#e2d8f0' : '#c6b8dc',
            8,
            4
        );
        if (i % 2 === 0)
            ball(
                k,
                0.13,
                i % 4 ? '#efe8f8' : FIOL,
                Math.sin(a) * 0.64,
                0.12 + Math.cos(a) * 0.34,
                -1.36,
                0,
                0,
                0,
                [0.9, 1.2, 0.9],
                1
            );
    }
    for (const z of [-0.45, -0.8, -1.12])
        ring(k, 0.66 - Math.abs(z + 0.65) * 0.25, 0.03, '#d8cce9', Math.PI, 12, 0, 0.2, z, 0.1);
};
/** Brudgommen: rød kjole med sølv, gullhår, høy krone og en felebue så lang som et spyd. */
const brud = (d: Record<string, Bygg>) => {
    const SOLV = '#e6e4ef',
        ROD = '#a3263a',
        HAAR = ['#ffd45e', '#f0b63a', '#ffe48c'],
        h = (d.gyllenkrone = ny());
    for (let i = 0; i < 22; i++) {
        // Langt, gyllent hår bakover og ned over skuldrene.
        const a = (i / 21 - 0.5) * 4.3 + Math.PI,
            x = Math.sin(a),
            z = Math.cos(a),
            l = 0.5 + (i % 3) * 0.09;
        slange(
            h,
            [
                [x * 0.2, 0.42, z * 0.2],
                [x * 0.42, 0.22, z * 0.42],
                [x * 0.46, -0.1, z * 0.46 - 0.03],
                [x * 0.42, -l, z * 0.5 - 0.05],
            ],
            0.085,
            0.02,
            HAAR[i % 3],
            8,
            5
        );
    }
    ball(h, 0.4, HAAR[1], 0, 0.2, -0.05, 0, 0, 0, [1.02, 0.78, 1], 2);
    dreid(
        h,
        [
            [0.36, 0.34],
            [0.38, 0.36],
            [0.37, 0.48],
            [0.35, 0.5],
            [0.34, 0.36],
        ],
        18,
        GULL
    );
    for (let i = 0; i < 9; i++) {
        const a = i * 0.698,
            x = Math.sin(a) * 0.36,
            z = Math.cos(a) * 0.36,
            t = i ? 0.72 : 0.9;
        stang(h, [x, 0.46, z], [x * 1.18, t, z * 1.18], 0.05, 0.012, GULL, 5);
        ball(
            h,
            i ? 0.04 : 0.06,
            i ? SOLV : '*#ff6a7c',
            x * 1.18,
            t + 0.02,
            z * 1.18,
            0,
            0,
            0,
            1,
            1
        );
        // Sølv som dingler, slik det skal i et bryllup.
        ball(h, 0.035, SOLV, x * 1.08, 0.34, z * 1.08, 0, 0, 0, [1, 1.5, 0.4], 1);
    }
    const k = (d.brudefrakk = ny());
    dreid(
        k,
        [
            [0.56, -0.26],
            [0.46, 0.02],
            [0.35, 0.28],
            [0.36, 0.5],
            [0.22, 0.63],
        ],
        16,
        (x, y, z) => (y < -0.16 ? '#f0c050' : z > 0.2 && Math.abs(x) < 0.12 ? '#f7efe0' : ROD)
    );
    ring(k, 0.37, 0.05, GULL, Math.PI * 2, 18, 0, 0.18, 0, Math.PI / 2);
    speil((s) => {
        for (let i = 0; i < 4; i++)
            ball(k, 0.034, SOLV, s * 0.15, i * 0.14, 0.4 - i * 0.03, 0, 0, 0, 1, 1);
        ball(k, 0.16, GULL, s * 0.33, 0.54, 0, 0, 0, 0, [1.1, 0.5, 1.05], 2);
    });
    // Den store sølja på brystet.
    ball(k, 0.1, SOLV, 0, 0.46, 0.31, 0.3, 0, 0, [1, 1, 0.3], 2);
    for (let i = 0; i < 7; i++) {
        const a = i * 0.898;
        ball(k, 0.026, GULL, Math.sin(a) * 0.11, 0.46 + Math.cos(a) * 0.11, 0.33, 0, 0, 0, 1, 1);
    }
    // Og halen, som er helt ekte.
    slange(
        k,
        [
            [0, -0.05, -0.34],
            [0.1, -0.28, -0.72],
            [-0.12, -0.3, -1.05],
            [0.04, 0.02, -1.3],
        ],
        0.075,
        0.045,
        '#e2a24a',
        14,
        7
    );
    for (let i = 0; i < 9; i++) {
        const a = i * 0.698;
        slange(
            k,
            [
                [0.03, 0, -1.29],
                [0.04 + Math.sin(a) * 0.11, 0.16, -1.4 + Math.cos(a) * 0.09],
                [0.05 + Math.sin(a) * 0.05, 0.4, -1.44],
            ],
            0.05,
            0.01,
            HAAR[i % 3],
            6,
            5
        );
    }
    const f = (d.felebue = ny());
    slange(
        f,
        [
            [0, 0, -0.42],
            [0, 0.09, 0.3],
            [0, 0.12, 1],
            [0, 0.02, 1.66],
        ],
        0.045,
        0.022,
        '#7c3f22',
        14,
        7
    );
    for (const x of [-0.018, 0, 0.018])
        stang(f, [x, -0.08, -0.3], [x, -0.04, 1.62], 0.012, 0.012, '#fff3d2', 4);
    f.boks(0.07, 0.13, 0.12, '#2f2330', 0, -0.03, -0.32);
    ball(f, 0.05, GULL, 0, 0, -0.44, 0, 0, 0, 1, 2);
    ball(f, 0.045, GULL, 0, 0, 1.67, 0, 0, 0, [1, 1, 1.5], 2);
};
/** Gneisten: en diger tusse i ei svidd kappe, med hår som brenner. Han har stjålet en stokk fra en varde. */
const gneist = (d: Record<string, Bygg>) => {
    const SVIDD = ['#3a2a2c', '#4d3431', '#2c2126'],
        k = (d.gneistkappe = ny());
    dreid(
        k,
        [
            [0.52, -0.2],
            [0.45, 0.06],
            [0.36, 0.3],
            [0.35, 0.5],
            [0.23, 0.63],
        ],
        13,
        (x, y, z) =>
            y < -0.1
                ? GLO
                : z > 0.2 && Math.abs(x) < 0.13
                  ? '#c9582e'
                  : SVIDD[Math.abs(Math.floor((x + z) * 9)) % 3]
    );
    // Kanten er brent opp i taggete fliker.
    for (let i = 0; i < 13; i++) {
        const a = i * 0.483;
        k.kjegle(
            0.11,
            0.26,
            4,
            SVIDD[i % 3],
            Math.sin(a) * 0.5,
            -0.27,
            Math.cos(a) * 0.5,
            Math.PI,
            a
        );
    }
    speil((s) => {
        ball(k, 0.19, JERN[1], s * 0.35, 0.52, 0, 0, 0, 0, [1.2, 0.6, 1.1], 1);
        k.kjegle(0.07, 0.3, 5, JERN[2], s * 0.46, 0.66, 0, 0, 0, -s * 0.5);
    });
    // Et kjede av jernbiter fra vardekurvene han har ødelagt.
    for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.3;
        ball(
            k,
            0.045,
            i % 2 ? GULL : JERN[2],
            Math.sin(a) * 0.34,
            0.42 - Math.cos(a) * 0.07,
            Math.cos(a) * 0.36,
            0,
            0,
            0,
            1,
            1
        );
    }
    const h = (d.gneisthaar = ny());
    // Flammer i tre ringer der hetta er: mørkest ytterst og nesten hvite i midten.
    for (const [n, r, hoy, farge] of [
        [8, 0.3, 0.42, '*#ff5a1c'],
        [6, 0.2, 0.62, GLO],
        [4, 0.09, 0.8, '*#ffd45a'],
    ] as const)
        for (let i = 0; i < n; i++) {
            const a = (i / n) * 6.283 + r * 3;
            slange(
                h,
                [
                    [Math.sin(a) * r, 0.3, Math.cos(a) * r - 0.03],
                    [Math.sin(a) * r * 1.35, 0.3 + hoy * 0.5, Math.cos(a) * r * 1.35 - 0.06],
                    [Math.sin(a + 0.7) * r * 0.8, 0.3 + hoy, Math.cos(a + 0.7) * r * 0.8 - 0.16],
                ],
                0.1,
                0.01,
                farge,
                5,
                5
            );
        }
    ring(h, 0.35, 0.06, JERN[1], Math.PI * 2, 14, 0, 0.29, -0.02, Math.PI / 2 - 0.12);
    speil((s) =>
        slange(
            h,
            [
                [s * 0.1, 0.27, 0.32],
                [s * 0.2, 0.33, 0.31],
                [s * 0.31, 0.32, 0.22],
            ],
            0.05,
            0.02,
            '*#ffb347',
            5,
            4
        )
    );
    const w = (d.brannstokk = ny());
    slange(
        w,
        [
            [0, 0, -0.4],
            [0.03, 0.02, 0.3],
            [-0.02, 0, 0.95],
            [0, 0.03, 1.5],
        ],
        0.075,
        0.17,
        (_x, _y, z) => (z > 0.95 ? '#2b2022' : '#7d5333'),
        9,
        8
    );
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        slange(
            w,
            [
                [Math.sin(a) * 0.15, Math.cos(a) * 0.15, 0.95 + (i % 2) * 0.1],
                [Math.sin(a + 0.4) * 0.18, Math.cos(a + 0.4) * 0.18, 1.25],
                [Math.sin(a) * 0.15, Math.cos(a) * 0.15, 1.55],
            ],
            0.03,
            0.015,
            GLO,
            4,
            4
        );
    }
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
            r = 0.07 + (i % 3) * 0.05;
        slange(
            w,
            [
                [Math.sin(a) * r, Math.cos(a) * r, 1.4],
                [Math.sin(a) * r * 1.9, Math.cos(a) * r * 1.9 + 0.1, 1.7],
                [Math.sin(a) * r * 0.7, Math.cos(a) * r * 0.7 + 0.26, 2 + (i % 2) * 0.16],
            ],
            0.09,
            0.01,
            ['*#ff5a1c', GLO, '*#ffd45a'][i % 3],
            5,
            5
        );
    }
};
/** Halsbåndet til Gammelulven, festet på kroppen til ulven. */
const ulvebaand = (d: Record<string, Bygg>) => {
    const b = (d.ulvebaand = ny());
    ring(b, 0.36, 0.055, '#b8402f', Math.PI * 2, 16, 0, 0.12, 0.5, -0.35, 0, 0, [1, 1.05, 1.3]);
    ball(b, 0.1, '#ffb066', 0, -0.27, 0.66, 0.2, 0, 0, [1, 1, 0.35], 2);
};

/** Håret til Anders: langt og vått, med tang i, og en vannlilje bak øret. */
const andershaar = (d: Record<string, Bygg>) => {
    const b = (d.andershaar = ny());
    for (let i = 0; i < 13; i++) {
        const a = -2.5 + (i / 12) * 5 + Math.PI,
            l = 0.34 + ((i * 7) % 5) * 0.05;
        slange(
            b,
            [
                [Math.sin(a) * 0.1, 0.36, Math.cos(a) * 0.1],
                [Math.sin(a) * 0.3, 0.26, Math.cos(a) * 0.28],
                [Math.sin(a) * 0.36, 0.02, Math.cos(a) * 0.33],
                [Math.sin(a) * 0.33, 0.06 - l, Math.cos(a) * 0.3],
            ],
            0.075,
            0.02,
            i % 4 === 1 ? TANG[2] : i % 2 ? '#8fb8c4' : '#a9ced6',
            8,
            5
        );
    }
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ball(
            b,
            0.075,
            '#fff4fb',
            0.33 + Math.sin(a) * 0.07,
            0.24,
            0.12 + Math.cos(a) * 0.07,
            0.3,
            a,
            0,
            [1, 0.45, 1],
            1
        );
    }
    ball(b, 0.045, '#ffd76a', 0.34, 0.28, 0.12, 0, 0, 0, 1, 1);
};

/** Nøstemor: hun bærer garnet sitt på ryggen, har strikkepinner i håret og briller til fire av øynene. */
const nostemor = (d: Record<string, Bygg>) => {
    const k = (d.nostekaape = ny());
    noste(k, 0.62, 0, 0.42, -0.85);
    noste(k, 0.27, 0.42, 0.62, -0.32, '#e8b04a');
    noste(k, 0.24, -0.44, 0.58, -0.36, '#7a5a9c');
    // Pinnene står gjennom det store nøstet.
    speil((s) => {
        stang(k, [s * 0.75, 1.32, -0.55], [-s * 0.42, 0.1, -1.1], 0.035, 0.02, '#e6bf88', 6);
        ball(k, 0.075, GULL, s * 0.75, 1.32, -0.55, 0, 0, 0, 1, 1);
        ring(k, 0.125, 0.022, GULL, Math.PI * 2, 14, s * 0.15, 0.13, 0.47);
    });
    stang(k, [-0.05, 0.13, 0.48], [0.05, 0.13, 0.48], 0.018, 0.018, GULL, 5);
    // En hårknute av silke, og en tråd som henger etter henne.
    ball(k, 0.17, '#efeaf6', 0, 0.42, 0.12, 0, 0, 0, [1.2, 0.8, 1], 2);
    slange(
        k,
        [
            [0.1, 0.3, -1.4],
            [0.25, -0.15, -1.75],
            [-0.1, -0.35, -2.1],
            [0.2, -0.42, -2.5],
        ],
        0.045,
        0.03,
        '#c8432f',
        9,
        4
    );
};

export const sjefsdeler = (d: Record<string, Bygg>) => {
    draug(d);
    fimbul(d);
    slagg(d);
    vev(d);
    brud(d);
    gneist(d);
    andershaar(d);
    ulvebaand(d);
    nostemor(d);
};
