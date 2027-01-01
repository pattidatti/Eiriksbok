// Delene monstrene er satt sammen av. `monstre.ts` beveger dem. Alt ser mot +z.
// Farger med «!» får fargen til landet monsteret bor i, og «*» lyser i mørket.

import { sjefsdeler } from './sjefsdeler';
import { slektdeler } from './slektmodeller';
import * as T from 'three';
import { gryta, kappa, klokke } from './krimsdeler';
import { krimskrone } from './stashatter';
import { fro, ny, stoffhint, tilf, type Bygg } from './bygg';
import { EMNE } from './emner';
import { GROV, ball, dreid, ring, slange, stang } from './former';

type V3 = [number, number, number];
/** En spiss tust av pels, mose eller hår. Lener seg `ut` mot siden og `bak` bakover. */
const tust = (b: Bygg, p: V3, r: number, h: number, f: string, bak = -0.9, ut = 0, flat = 0.55) =>
    b.legg(new T.ConeGeometry(r, h, GROV.paa ? 3 : 5), f, ...p, bak, 0, ut, [1, 1, flat]);
/** Kong Krimskrams er en stor tusse. Dette har han på seg i tillegg. */
const krimskrams = (d: Record<string, Bygg>) => {
    d.kjkrone = krimskrone();
    d.kjgryte = gryta();
    d.kjkappe = kappa();
    d.kjklokke = klokke(undefined, 0.42);
};
const speil = (f: (s: 1 | -1) => void) => {
    f(-1);
    f(1);
};
const fin = (f: () => void) => {
    if (!GROV.paa) f();
};
const KVIT = '#fff6e6',
    /** Lysende øyne og runer. */
    IS = '*#8ff0ff';
const oye = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    r: number,
    f: string,
    skraa: number,
    pupill = '#2a1330'
) => {
    const s = Math.sign(x);
    ball(b, r, f, x, y, z, 0, s * 0.3, s * skraa, [1.25, 0.8, 0.6], 1);
    if (pupill)
        b.legg(
            new T.SphereGeometry(r * 0.42, 6, 4),
            pupill,
            x * 0.94,
            y - r * 0.05,
            z + r * 0.45,
            0,
            0,
            0,
            [0.6, 1.25, 0.5]
        );
};

/* ---------- skyggeulven ---------- */
const ulv = (d: Record<string, Bygg>) => {
    const P1 = '!#77799c',
        P2 = '!#48476c',
        P3 = '!#d3cde0',
        MAN = '!#3b395c',
        pels = (_: number, y: number) => (y > 0.14 ? P2 : y < -0.16 ? P3 : P1);
    const k = (d.ulvkropp = ny());
    ball(k, 0.37, pels, 0, 0.05, 0.27, 0, 0, 0, [0.92, 1.03, 1.05], 2);
    ball(k, 0.29, pels, 0, 0.0, -0.13, 0, 0, 0, [0.84, 0.88, 1.45], 1);
    ball(k, 0.3, pels, 0, 0.03, -0.47, 0, 0, 0, [0.88, 0.95, 0.95], 1);
    // Manken står opp rundt halsen, og en kam går bakover ryggen.
    for (let rad = 0; rad < 3; rad++)
        for (let i = 0; i < (GROV.paa ? 5 : 9); i++) {
            const a = ((i + 0.5 * (rad % 2)) / (GROV.paa ? 4 : 8) - 0.5) * 3.6;
            tust(
                k,
                [Math.sin(a) * 0.33, 0.12 + Math.cos(a) * 0.3, 0.42 - rad * 0.15],
                0.115,
                0.36 - rad * 0.04,
                rad === 1 ? P2 : MAN,
                -1.05,
                -a * 0.75
            );
        }
    for (let i = 0; i < 6; i++)
        tust(k, [0, 0.34 - i * 0.015, 0.02 - i * 0.13], 0.075, 0.24 - i * 0.012, MAN, -1.05);
    fin(() => {
        for (let i = 0; i < 4; i++) tust(k, [(i - 1.5) * 0.1, -0.22, 0.52], 0.07, 0.24, P3, 2.75);
        speil((s) => {
            for (let i = 0; i < 3; i++)
                tust(
                    k,
                    [s * 0.25, 0.02 - i * 0.05, -0.5 - i * 0.06],
                    0.07,
                    0.2,
                    i ? P1 : P2,
                    -1.5,
                    s * -0.4
                );
        });
    });
    const h = (d.ulvhode = ny());
    ball(h, 0.25, (_, y) => (y > 0.1 ? P2 : P1), 0, 0.03, 0.04, 0, 0, 0, [0.98, 0.92, 1.02], 2);
    slange(
        h,
        [
            [0, 0.02, 0.18],
            [0, -0.03, 0.36],
            [0, -0.045, 0.52],
        ],
        0.15,
        0.088,
        (_, y) => (y > 0.03 ? P2 : P1),
        5,
        8
    );
    ball(h, 0.09, P1, 0, -0.045, 0.52, 0, 0, 0, [1, 0.95, 0.7], 1);
    ball(h, 0.052, '#231a2e', 0, 0.01, 0.585, 0, 0, 0, [1.15, 0.8, 0.8], 1);
    speil((s) => {
        // Spisse ører med rosa inni, kinnskjegg, sinte bryn.
        h.legg(
            new T.ConeGeometry(0.115, 0.36, 4),
            P2,
            s * 0.155,
            0.34,
            -0.04,
            -0.12,
            0.3 * s,
            s * -0.24,
            [1, 1, 0.55]
        );
        h.legg(
            new T.ConeGeometry(0.065, 0.24, 4),
            '#a8607c',
            s * 0.15,
            0.32,
            0.0,
            -0.12,
            0.3 * s,
            s * -0.24,
            [1, 1, 0.4]
        );
        for (let i = 0; i < 3; i++)
            tust(
                h,
                [s * 0.225, -0.02 - i * 0.055, 0.06 - i * 0.05],
                0.075,
                0.23,
                i === 1 ? P3 : P1,
                -1.5,
                s * -0.95
            );
        oye(h, s * 0.115, 0.085, 0.245, 0.058, '*#ffc93c', 0.45);
        h.boks(0.15, 0.045, 0.09, MAN, s * 0.115, 0.145, 0.24, 0.1, 0, s * 0.42);
        for (let i = 0; i < 2; i++)
            h.legg(
                new T.ConeGeometry(0.022, 0.1 - i * 0.03, 4),
                KVIT,
                s * (0.062 + i * 0.012),
                -0.12,
                0.5 - i * 0.1,
                Math.PI
            );
    });
    const kj = (d.ulvkjeve = ny());
    slange(
        kj,
        [
            [0, 0, 0],
            [0, -0.03, 0.16],
            [0, -0.02, 0.36],
        ],
        0.085,
        0.055,
        P3,
        4,
        7
    );
    kj.boks(0.09, 0.03, 0.3, '#e06a80', 0, 0.035, 0.2);
    speil((s) => {
        for (let i = 0; i < 2; i++)
            kj.legg(new T.ConeGeometry(0.02, 0.085, 4), KVIT, s * 0.045, 0.065, 0.34 - i * 0.1);
    });
    const f = (d.ulvfram = ny());
    slange(
        f,
        [
            [0, 0.08, 0],
            [0, -0.18, 0.035],
            [0, -0.33, -0.01],
            [0, -0.46, 0.0],
        ],
        0.115,
        0.055,
        (_, y) => (y < -0.28 ? P2 : P1),
        6,
        7
    );
    const b = (d.ulvbak = ny());
    slange(
        b,
        [
            [0, 0.12, 0.02],
            [0, -0.08, 0.11],
            [0, -0.26, -0.09],
            [0, -0.45, -0.01],
        ],
        0.16,
        0.05,
        (_, y) => (y < -0.24 ? P2 : P1),
        7,
        7
    );
    for (const q of [f, b]) {
        ball(q, 0.078, P2, 0, -0.48, 0.05, 0, 0, 0, [1, 0.62, 1.35], 1);
        fin(() => {
            for (let i = 0; i < 3; i++)
                q.legg(
                    new T.ConeGeometry(0.014, 0.05, 3),
                    KVIT,
                    (i - 1) * 0.042,
                    -0.495,
                    0.155,
                    1.7
                );
        });
    }
    const v = (d.ulvhale = ny());
    dreid(
        v,
        [
            [0.05, -0.02],
            [0.08, 0.1],
            [0.145, 0.34],
            [0.125, 0.56],
            [0.05, 0.76],
            [0, 0.84],
        ],
        8,
        (_, _y, z) => (z < -0.56 ? P3 : z < -0.3 ? P2 : P1),
        0,
        0,
        0,
        -Math.PI / 2 + 0.1
    );
    for (let i = 0; i < 4; i++)
        tust(v, [0, 0.1, -0.26 - i * 0.13], 0.06, 0.2, i > 2 ? P3 : P2, -1.2);
};

/* ---------- tussen ---------- */
const tusse = (d: Record<string, Bygg>) => {
    const G1 = '!#86bb62',
        G2 = '!#5f9150',
        HETTE = '!#a8404e',
        HETTE2 = '!#8a3146',
        LAER = '!#8f5d3a';
    const k = (d.tussekropp = ny());
    // Filleskjørt med ujevn kant, vest, belte og en pung med tyvegods.
    dreid(
        k,
        [
            [0.37, -0.04],
            [0.36, 0.06],
            [0.31, 0.26],
            [0.29, 0.44],
            [0.2, 0.6],
        ],
        11,
        (_, y) => (y > 0.27 ? LAER : '!#6e4730'),
        0,
        0,
        0,
        0,
        0,
        0,
        [1, 1, 0.88]
    );
    for (let i = 0; i < (GROV.paa ? 7 : 11); i++) {
        const a = (i / (GROV.paa ? 7 : 11)) * 6.283;
        k.legg(
            new T.ConeGeometry(0.115, 0.22, 4),
            i % 2 ? '!#6e4730' : '!#7c5237',
            Math.sin(a) * 0.345,
            -0.1,
            Math.cos(a) * 0.31,
            Math.PI,
            a,
            0,
            [1, 1, 0.35]
        );
    }
    ring(k, 0.325, 0.045, '#4a2f22', Math.PI * 2, 12, 0, 0.23, 0, Math.PI / 2, 0, 0, [1, 0.9, 1]);
    k.boks(0.14, 0.12, 0.05, '#f0c04c', 0, 0.23, 0.31);
    ball(k, 0.1, '#c98d4e', 0.27, 0.13, 0.2, 0, 0, 0, [0.9, 1.15, 0.8], 1);
    fin(() => {
        ball(k, 0.03, '#ffd860', 0.27, 0.25, 0.22, 0, 0, 0, 1, 0);
        k.boks(0.13, 0.13, 0.02, '#c9a26b', -0.13, 0.41, 0.26, -0.15, -0.35, 0.2);
        slange(
            k,
            [
                [-0.22, 0.52, 0.14],
                [0.02, 0.4, 0.285],
                [0.27, 0.24, 0.27],
            ],
            0.03,
            0.03,
            '#4a2f22',
            5,
            4
        );
    });
    for (let i = 0; i < 8; i++)
        ball(
            k,
            0.105,
            i % 2 ? '!#cfc0a0' : '!#b9a685',
            Math.sin(i * 0.785) * 0.2,
            0.55,
            Math.cos(i * 0.785) * 0.18,
            0,
            i,
            0,
            [1.1, 0.8, 1.1],
            0
        );
    const h = (d.tussehode = ny());
    ball(h, 0.32, (_, y) => (y < 0.08 ? '!#9ccb74' : G1), 0, 0.18, 0, 0, 0, 0, [1.12, 0.92, 1], 2);
    // Hetta med lang, bøyd spiss gir formen du kjenner igjen på avstand.
    dreid(
        h,
        [
            [0.355, 0.24],
            [0.35, 0.34],
            [0.28, 0.48],
            [0.2, 0.58],
        ],
        11,
        HETTE,
        0,
        0,
        -0.03,
        -0.14,
        0,
        0,
        [1.05, 1, 1]
    );
    slange(
        h,
        [
            [0, 0.52, -0.08],
            [0, 0.74, -0.14],
            [0.03, 0.86, -0.32],
            [0.07, 0.78, -0.54],
        ],
        0.23,
        0.035,
        (_, _y, z) => (z < -0.3 ? HETTE2 : HETTE),
        8,
        8
    );
    ball(h, 0.065, '#ffd860', 0.075, 0.74, -0.57, 0, 0, 0, 1, 1);
    ring(
        h,
        0.36,
        0.042,
        HETTE2,
        Math.PI * 2,
        13,
        0,
        0.26,
        -0.015,
        Math.PI / 2 - 0.14,
        0,
        0,
        [1.05, 1, 1]
    );
    speil((s) => {
        h.legg(
            new T.ConeGeometry(0.13, 0.66, 5),
            G1,
            s * 0.55,
            0.23,
            -0.05,
            0,
            s * 0.2,
            s * -1.28,
            [1, 1, 0.38]
        );
        h.legg(
            new T.ConeGeometry(0.075, 0.46, 4),
            '#d98a86',
            s * 0.51,
            0.22,
            -0.018,
            0,
            s * 0.2,
            s * -1.28,
            [1, 1, 0.3]
        );
        oye(h, s * 0.14, 0.2, 0.265, 0.098, '*#ffe45c', 0.18);
        h.boks(0.19, 0.055, 0.08, G2, s * 0.145, 0.295, 0.285, 0.1, s * 0.25, s * 0.42);
        h.legg(new T.ConeGeometry(0.03, 0.1, 4), KVIT, s * 0.12, 0.065, 0.3, s > 0 ? 0 : 0.1);
        fin(() =>
            ring(h, 0.055, 0.015, '#f0c04c', Math.PI * 2, 8, s * 0.74, 0.205, -0.075, 0, 0.3)
        );
    });
    slange(
        h,
        [
            [0, 0.19, 0.28],
            [0, 0.18, 0.43],
            [0, 0.08, 0.52],
        ],
        0.075,
        0.05,
        G2,
        5,
        7
    );
    ball(h, 0.066, '!#74a55a', 0, 0.075, 0.52, 0, 0, 0, 1, 1);
    // Et bredt glis med ujevne tenner.
    ring(h, 0.17, 0.032, '#3a1a2e', 2.1, 9, 0, 0.17, 0.235, 0.35, 0, Math.PI + 0.52, [1.1, 1, 1]);
    fin(() => {
        for (let i = 0; i < 5; i++)
            h.legg(
                new T.ConeGeometry(0.018, 0.05, 4),
                KVIT,
                (i - 2) * 0.052,
                0.012 + Math.abs(i - 2) * 0.014,
                0.305 - Math.abs(i - 2) * 0.012,
                i % 2 ? Math.PI : 0
            );
        ball(h, 0.03, '!#74a55a', -0.2, 0.09, 0.245, 0, 0, 0, 1, 0);
    });
    const a = (d.tussearm = ny());
    ball(a, 0.095, LAER, 0, 0, 0, 0, 0, 0, 1, 1);
    slange(
        a,
        [
            [0, 0, 0],
            [0, -0.2, -0.03],
            [0, -0.38, 0.03],
        ],
        0.078,
        0.062,
        G1,
        5,
        7
    );
    ring(a, 0.068, 0.025, '#4a2f22', Math.PI * 2, 8, 0, -0.31, 0.0, Math.PI / 2);
    ball(a, 0.088, G2, 0, -0.42, 0.04, 0, 0, 0, [1, 1, 1.1], 1);
    fin(() => {
        for (let i = 0; i < 3; i++)
            stang(
                a,
                [(i - 1) * 0.05, -0.45, 0.08],
                [(i - 1) * 0.055, -0.5, 0.15],
                0.028,
                0.018,
                G2,
                4
            );
    });
    const f = (d.tussebein = ny());
    slange(
        f,
        [
            [0, 0.04, 0],
            [0, -0.12, 0.03],
            [0, -0.23, 0],
        ],
        0.09,
        0.065,
        G2,
        4,
        6
    );
    ball(f, 0.115, G1, 0, -0.27, 0.08, 0, 0, 0, [0.95, 0.55, 1.5], 1);
    fin(() => {
        for (let i = 0; i < 3; i++) ball(f, 0.04, G2, (i - 1) * 0.07, -0.285, 0.22, 0, 0, 0, 1, 0);
    });
    // Klubba: en rotknoll med jernband og pigger.
    const w = (d.tusseklubbe = ny());
    slange(
        w,
        [
            [0, 0, -0.16],
            [0, 0.015, 0.15],
            [0, -0.01, 0.44],
            [0, 0, 0.68],
        ],
        0.04,
        0.125,
        '!#9a6a3f',
        7,
        7
    );
    ball(w, 0.155, '!#8a5a35', 0, 0, 0.66, 0, 0, 0, [1, 1, 1.1], 1);
    ring(w, 0.118, 0.024, '#6b6780', Math.PI * 2, 8, 0, 0, 0.5);
    for (let i = 0; i < 6; i++) {
        const v = i * 1.047;
        w.legg(
            new T.ConeGeometry(0.036, 0.15, 4),
            '#e6e0f0',
            Math.sin(v) * 0.19,
            Math.cos(v) * 0.19,
            0.6 + (i % 2) * 0.13,
            0,
            0,
            -v
        );
    }
};

/** Det tussene i leirene har med seg: skjold, horn og stein. */
const tusseutstyr = (d: Record<string, Bygg>) => {
    const s = (d.tusseskjold = ny());
    // Tre planker i en rund ramme, med jernbule og et rødt merke.
    s.legg(new T.CylinderGeometry(0.5, 0.5, 0.06, 14), '#b98048', 0, 0, 0, Math.PI / 2, 0, 0);
    ring(s, 0.5, 0.055, '#a39fba', Math.PI * 2, 16, 0, 0, 0);
    ball(s, 0.15, '#c9c5d8', 0, 0, 0.05, 0, 0, 0, [1, 1, 0.7], 1);
    for (const v of [0.6, 2.7, 4.8])
        stang(
            s,
            [Math.sin(v) * 0.13, Math.cos(v) * 0.13, 0.045],
            [Math.sin(v) * 0.42, Math.cos(v) * 0.42, 0.045],
            0.075,
            0.045,
            '#d8433b',
            4
        );
    const h = (d.tussehorn = ny());
    slange(
        h,
        [
            [0, 0, 0],
            [0, -0.04, 0.2],
            [0, 0.06, 0.42],
            [0, 0.26, 0.55],
        ],
        0.03,
        0.13,
        '#e6d9b8',
        8,
        8
    );
    ring(h, 0.07, 0.022, '#c4402f', Math.PI * 2, 8, 0, -0.02, 0.24);
    const k = (d.tussestein = ny());
    ball(k, 0.19, '#8a839b', 0, 0, 0, 0.4, 0.7, 0, [1.15, 0.9, 1], 1);
};

/** Det Barkekallen har som andre troll ikke har: krone av greiner, skjegg av mose og plater av bark. */
const barkekallen = (d: Record<string, Bygg>) => {
    const k = (d.barkekrone = ny());
    for (let i = 0; i < 7; i++) {
        const u = (i - 3) / 3,
            h = 1.55 - Math.abs(u) * 0.45 + (i % 2) * 0.2;
        slange(
            k,
            [
                [u * 0.42, 0.3, -0.05],
                [u * 0.62, 0.3 + h * 0.4, -0.12],
                [u * 0.95, 0.3 + h * 0.75, -0.05],
                [u * 1.05, 0.3 + h, 0.08],
            ],
            0.1,
            0.02,
            i % 2 ? '#7a5a3c' : '#5e4530',
            6,
            5
        );
        for (let n = 0; n < 2; n++)
            ball(
                k,
                0.13,
                ['#d9742c', '#e8b03c', '#8fb84a'][(i + n) % 3],
                u * (0.8 + n * 0.22),
                0.3 + h * (0.6 + n * 0.32),
                0.02,
                0,
                i,
                0.4,
                [1.4, 0.5, 1],
                1
            );
    }
    for (let i = 0; i < 9; i++) {
        const u = (i - 4) / 4;
        tust(
            k,
            [u * 0.42, -0.42 - (1 - u * u) * 0.12, 0.4 - Math.abs(u) * 0.2],
            0.13,
            0.75 - Math.abs(u) * 0.25,
            i % 2 ? '#6f9a3f' : '#92b955',
            Math.PI - 0.2
        );
    }
    const r = (d.barkerygg = ny());
    for (const s of [-1, 1])
        for (let i = 0; i < 4; i++)
            r.legg(
                new T.ConeGeometry(0.34 - i * 0.04, 0.95, 5),
                i % 2 ? '#6a4c33' : '#84613f',
                s * (0.72 + i * 0.12),
                0.95 - i * 0.12,
                -0.35 + i * 0.22,
                -0.3 + i * 0.12,
                0,
                -s * (0.5 + i * 0.16),
                [1, 1, 0.5]
            );
    for (let i = 0; i < 7; i++)
        ball(
            r,
            0.2,
            i % 2 ? '#6f9a3f' : '#92b955',
            Math.sin(i * 0.9) * 0.8,
            0.85 + Math.cos(i * 2) * 0.1,
            -0.35 + Math.cos(i * 0.9) * 0.3,
            0,
            i,
            0,
            [1.3, 0.6, 1.1],
            1
        );
};

/* ---------- edderkoppen ---------- */
const edderkopp = (d: Record<string, Bygg>) => {
    const E1 = '!#41345c',
        E2 = '!#6a5092',
        E3 = '!#8c6cb8';
    const k = (d.eddkropp = ny());
    ball(k, 0.36, (_, y) => (y > 0.1 ? E2 : E1), 0, 0, 0.12, 0, 0, 0, [1.02, 0.76, 1.1], 2);
    ball(
        k,
        0.62,
        (x, y, z) =>
            y > 0.42
                ? E3
                : Math.sin(z * 11 + Math.abs(x) * 5) > 0.45 && y > -0.05
                  ? E3
                  : y > -0.12
                    ? E2
                    : E1,
        0,
        0.2,
        -0.64,
        0.22,
        0,
        0,
        [0.95, 0.9, 1.12],
        2
    );
    ball(k, 0.17, E1, 0, 0.05, -0.2, 0, 0, 0, 1, 1);
    // Lysende flekker på ryggen og børster langs sidene.
    for (const [x, z, r] of [
        [0, -0.36, 0.1],
        [-0.17, -0.55, 0.085],
        [0.17, -0.55, 0.085],
        [-0.12, -0.8, 0.07],
        [0.12, -0.8, 0.07],
        [0, -1, 0.055],
    ]) {
        const y =
            0.2 + 0.56 * Math.sqrt(Math.max(0.05, 1 - (x / 0.59) ** 2 - ((z + 0.64) / 0.7) ** 2));
        ball(
            k,
            r,
            '*#b3282a',
            x,
            y - 0.02,
            z,
            0.22 + (z + 0.6) * -0.9,
            0,
            -x * 1.6,
            [1, 0.35, 1.2],
            1
        );
    }
    for (let i = 0; i < (GROV.paa ? 8 : 18); i++) {
        const v = i * 2.4,
            u = 0.25 + ((i * 0.37) % 1) * 0.9,
            sx = Math.sin(u) * Math.sin(v),
            sz = Math.sin(u) * Math.cos(v),
            sy = Math.cos(u);
        k.legg(
            new T.ConeGeometry(0.022, 0.24, 3),
            E1,
            sx * 0.62,
            0.2 + sy * 0.58,
            -0.64 + sz * 0.7,
            sz * 1.1 - 0.35,
            0,
            -sx * 1.1
        );
    }
    slange(
        k,
        [
            [0, 0.12, -1.25],
            [0, 0.1, -1.4],
            [0, 0.2, -1.5],
        ],
        0.09,
        0.02,
        E1,
        4,
        5
    );
    speil((s) => {
        ball(k, 0.105, '*#ff4d5e', s * 0.115, 0.1, 0.45, 0, 0, 0, 1, 1);
        ball(k, 0.03, '#ffffff', s * 0.1, 0.145, 0.54, 0, 0, 0, 1, 0);
        ball(k, 0.058, '*#ff7a6a', s * 0.24, 0.16, 0.36, 0, 0, 0, 1, 1);
        ball(k, 0.045, '*#ff7a6a', s * 0.085, 0.235, 0.36, 0, 0, 0, 1, 1);
        // Giftkrokene.
        ball(k, 0.095, E2, s * 0.1, -0.1, 0.46, 0, 0, 0, [1, 1.25, 1], 1);
        slange(
            k,
            [
                [s * 0.1, -0.16, 0.5],
                [s * 0.13, -0.31, 0.55],
                [s * 0.06, -0.43, 0.49],
            ],
            0.05,
            0.008,
            '#fff0d4',
            5,
            5
        );
        fin(() =>
            slange(
                k,
                [
                    [s * 0.2, -0.05, 0.4],
                    [s * 0.3, 0.02, 0.62],
                    [s * 0.24, -0.16, 0.74],
                ],
                0.045,
                0.02,
                E2,
                6,
                5
            )
        );
    });
    // Høye knær gjør at den kjennes igjen med en gang.
    const f = (d.eddbein = ny());
    slange(
        f,
        [
            [0, 0, 0],
            [0.2, 0.3, 0],
            [0.42, 0.47, 0],
        ],
        0.062,
        0.072,
        E2,
        5,
        6
    );
    ball(f, 0.09, E3, 0.44, 0.48, 0, 0, 0, 0, 1, 1);
    slange(
        f,
        [
            [0.44, 0.48, 0],
            [0.72, 0.28, 0],
            [0.86, -0.12, 0],
            [0.98, -0.5, 0],
        ],
        0.066,
        0.016,
        (x) => (x > 0.66 && x < 0.82 ? E3 : E1),
        7,
        6
    );
    fin(() => {
        for (let i = 0; i < 3; i++)
            f.legg(
                new T.ConeGeometry(0.014, 0.13, 3),
                E1,
                0.6 + i * 0.1,
                0.42 - i * 0.12,
                0,
                0,
                0,
                -0.7 - i * 0.2
            );
    });
};

/* ---------- glosoa: en stor, svart purke med glødende øyne og en kam av kniver på ryggen ---------- */
const gloso = (d: Record<string, Bygg>) => {
    const S1 = '!#7d6670',
        S2 = '!#5a4859',
        S3 = '!#a98a88',
        TRYNE = '!#c98a86',
        GLO = '*#ff7a24',
        hud = (_: number, y: number) => (y > 0.2 ? S2 : y < -0.24 ? S3 : S1);
    const k = (d.glosokropp = ny());
    // Tung foran og smal bak, som et villsvin.
    ball(k, 0.5, hud, 0, 0.06, 0.3, 0, 0, 0, [0.88, 1.02, 1], 2);
    ball(k, 0.44, hud, 0, 0, -0.2, 0, 0, 0, [0.9, 0.92, 1.2], 2);
    ball(k, 0.36, hud, 0, -0.02, -0.58, 0, 0, 0, [0.9, 0.94, 0.9], 1);
    // Kammen: blanke kniver med glør nederst. Den ser du på lang avstand.
    for (let i = 0; i < 7; i++) {
        const z = 0.52 - i * 0.18,
            h = 0.5 - Math.abs(i - 1.6) * 0.055,
            y = 0.5 - Math.max(0, i - 1) * 0.035;
        k.legg(
            new T.ConeGeometry(0.1, h, 4),
            i % 2 ? '#e4dcef' : '#b9b0cc',
            0,
            y + h * 0.36,
            z,
            -0.42,
            0.785,
            0,
            [0.42, 1, 1]
        );
        ball(k, 0.085, GLO, 0, y + 0.02, z + 0.02, 0, 0, 0, [0.8, 0.6, 1], 0);
    }
    for (let i = 0; i < (GROV.paa ? 6 : 14); i++) {
        const s = i % 2 ? 1 : -1;
        tust(
            k,
            [s * (0.3 + (i % 3) * 0.05), 0.24 - (i % 4) * 0.1, 0.5 - i * 0.075],
            0.075,
            0.26,
            i % 3 ? S2 : S1,
            -1.5,
            s * -0.55
        );
    }
    slange(
        k,
        [
            [0, 0.1, -0.86],
            [0.06, 0.18, -0.98],
            [-0.05, 0.26, -1],
            [0.02, 0.32, -1.08],
        ],
        0.035,
        0.02,
        S1,
        7,
        5
    );
    ball(k, 0.05, S2, 0.02, 0.33, -1.09, 0, 0, 0, 1, 0);
    const h = (d.glosohode = ny());
    ball(h, 0.32, (_, y) => (y > 0.08 ? S2 : S1), 0, 0.02, 0.02, 0, 0, 0, [0.95, 0.95, 1.1], 2);
    slange(
        h,
        [
            [0, -0.02, 0.18],
            [0, -0.09, 0.42],
            [0, -0.12, 0.6],
        ],
        0.21,
        0.135,
        (_, y) => (y > -0.02 ? S2 : S1),
        5,
        8
    );
    h.legg(
        new T.CylinderGeometry(0.15, 0.14, 0.08, 10),
        TRYNE,
        0,
        -0.12,
        0.63,
        Math.PI / 2,
        0,
        0,
        [1.1, 1, 0.9]
    );
    ball(h, 0.12, S3, 0, -0.24, 0.42, 0, 0, 0, [0.95, 0.5, 1.5], 1);
    speil((s) => {
        ball(h, 0.036, '#2a1330', s * 0.06, -0.12, 0.67, 0, 0, 0, [0.8, 1.2, 0.5], 0);
        // Store hoggtenner som krummer seg opp.
        slange(
            h,
            [
                [s * 0.13, -0.2, 0.46],
                [s * 0.25, -0.17, 0.56],
                [s * 0.27, 0.0, 0.6],
                [s * 0.21, 0.1, 0.55],
            ],
            0.045,
            0.008,
            KVIT,
            6,
            5
        );
        oye(h, s * 0.17, 0.12, 0.25, 0.07, '*#ff8a2a', 0.5, '#fff2c4');
        h.boks(0.17, 0.05, 0.1, S2, s * 0.17, 0.19, 0.25, 0.1, 0, s * 0.45);
        // Ørene henger framover.
        h.legg(
            new T.ConeGeometry(0.13, 0.34, 4),
            S2,
            s * 0.25,
            0.3,
            0.03,
            0.55,
            0.3 * s,
            s * -0.6,
            [1, 1, 0.4]
        );
        h.legg(
            new T.ConeGeometry(0.075, 0.22, 4),
            '#a8607c',
            s * 0.25,
            0.29,
            0.065,
            0.55,
            0.3 * s,
            s * -0.6,
            [1, 1, 0.3]
        );
    });
    const f = (d.glosobein = ny());
    slange(
        f,
        [
            [0, 0.1, 0],
            [0, -0.14, 0.03],
            [0, -0.36, 0],
        ],
        0.15,
        0.07,
        (_, y) => (y < -0.2 ? S2 : S1),
        5,
        7
    );
    speil((s) => ball(f, 0.062, '#2b2430', s * 0.035, -0.41, 0.03, 0, 0, 0, [0.75, 0.9, 1.4], 1));
};

/* ---------- draugen: bein, tang og et rustent sverd ---------- */
const dauing = (d: Record<string, Bygg>) => {
    const B1 = '!#dfe3cf',
        B2 = '!#b4bda6',
        FILLE = ['!#47685f', '!#385349', '!#5d7f70'],
        TANG = ['#3f8a66', '#2f6b52', '#5aa877'],
        RUST = '#9a5b3a';
    const k = (d.dauingkropp = ny());
    // Ryggrad, ribbein og hofte. Du ser tvers gjennom ham.
    slange(
        k,
        [
            [0, -0.02, 0],
            [0, 0.3, -0.05],
            [0, 0.66, 0],
        ],
        0.07,
        0.06,
        B2,
        6,
        6
    );
    ball(k, 0.2, B1, 0, 0, 0, 0, 0, 0, [1.15, 0.6, 0.75], 1);
    for (let i = 0; i < 4; i++)
        speil((s) =>
            slange(
                k,
                [
                    [0, 0.28 + i * 0.11, -0.05],
                    [s * (0.23 + (i === 1 || i === 2 ? 0.03 : 0)), 0.27 + i * 0.11, 0.02],
                    [s * 0.1, 0.21 + i * 0.11, 0.2],
                ],
                0.034,
                0.024,
                i % 2 ? B1 : B2,
                6,
                5
            )
        );
    speil((s) =>
        slange(
            k,
            [
                [0, 0.68, 0.06],
                [s * 0.18, 0.7, 0.04],
                [s * 0.32, 0.64, 0],
            ],
            0.04,
            0.045,
            B1,
            4,
            5
        )
    );
    // Restene av en sjømannstrøye over den ene skulderen, og et lys der hjertet var.
    for (let i = 0; i < 8; i++) {
        const a = -2.7 + i * 0.5;
        k.legg(
            new T.ConeGeometry(0.13, 0.62 - (i % 3) * 0.12, 4),
            FILLE[i % 3],
            Math.sin(a) * 0.21,
            -0.13,
            Math.cos(a) * 0.17,
            Math.PI,
            a,
            0,
            [1, 1, 0.32]
        );
    }
    ball(k, 0.2, FILLE[0], -0.27, 0.62, 0, 0, 0, 0.4, [1.2, 0.75, 1.1], 1);
    slange(
        k,
        [
            [-0.3, 0.66, 0.1],
            [0, 0.42, 0.25],
            [0.26, 0.1, 0.17],
        ],
        0.07,
        0.05,
        FILLE[1],
        6,
        5
    );
    ball(k, 0.085, '*#7dffd0', 0, 0.42, 0.04, 0, 0, 0, 1, 1);
    fin(() => {
        for (let i = 0; i < 4; i++)
            slange(
                k,
                [
                    [-0.34 + i * 0.05, 0.64, 0.1 - i * 0.06],
                    [-0.4 + i * 0.05, 0.38, 0.14 - i * 0.08],
                    [-0.34 + i * 0.05, 0.12 - (i % 2) * 0.1, 0.1 - i * 0.06],
                ],
                0.035,
                0.012,
                TANG[i % 3],
                5,
                4
            );
    });
    const h = (d.dauinghode = ny());
    ball(h, 0.25, B1, 0, 0.2, 0, 0, 0, 0, [0.95, 1, 1.05], 2);
    ball(h, 0.15, B1, 0, 0.05, 0.12, 0, 0, 0, [1, 0.8, 0.9], 1);
    speil((s) => {
        ball(h, 0.082, '#1d2a2c', s * 0.1, 0.19, 0.19, 0, 0, 0, [1, 1.05, 0.7], 1);
        ball(h, 0.04, '*#7dffd0', s * 0.1, 0.185, 0.235, 0, 0, 0, 1, 1);
    });
    h.legg(new T.ConeGeometry(0.035, 0.07, 3), '#1d2a2c', 0, 0.1, 0.25, 0, 0, 0, [1, 1, 0.4]);
    // Kjeven henger på halv åtte.
    ring(h, 0.115, 0.035, B2, 3.3, 8, 0.015, -0.045, 0.08, 1.75, 0.1, 3.1);
    fin(() => {
        for (let i = 0; i < 5; i++)
            h.boks(0.032, 0.05, 0.02, KVIT, (i - 2) * 0.042, 0.005, 0.24 - Math.abs(i - 2) * 0.012);
    });
    // En gammel hjelm med tang som henger ned som hår.
    dreid(
        h,
        [
            [0.27, 0.27],
            [0.26, 0.36],
            [0.19, 0.47],
            [0.06, 0.54],
            [0, 0.55],
        ],
        10,
        RUST
    );
    ring(h, 0.27, 0.03, '#6f4634', Math.PI * 2, 12, 0, 0.28, 0, Math.PI / 2);
    h.boks(0.05, 0.18, 0.03, '#6f4634', 0, 0.21, 0.285, -0.08);
    for (let i = 0; i < 7; i++) {
        const a = 1.5 + i * 0.55;
        slange(
            h,
            [
                [Math.sin(a) * 0.25, 0.27, Math.cos(a) * 0.25],
                [Math.sin(a) * 0.33, 0.06, Math.cos(a) * 0.32],
                [Math.sin(a) * 0.28, -0.22 - (i % 3) * 0.08, Math.cos(a) * 0.28],
            ],
            0.05,
            0.014,
            TANG[i % 3],
            5,
            4
        );
    }
    const a = (d.dauingarm = ny());
    ball(a, 0.07, B1, 0, 0, 0, 0, 0, 0, 1, 1);
    stang(a, [0, 0, 0], [0, -0.28, -0.03], 0.045, 0.036, B1, 6);
    ball(a, 0.052, B2, 0, -0.29, -0.03, 0, 0, 0, 1, 1);
    speil((s) => stang(a, [s * 0.022, -0.29, -0.03], [s * 0.022, -0.54, 0.05], 0.022, 0.02, B2, 4));
    ball(a, 0.065, B1, 0, -0.57, 0.06, 0, 0, 0, [1, 0.9, 1], 1);
    a.legg(new T.ConeGeometry(0.11, 0.3, 5), FILLE[2], 0, -0.13, -0.01, 0, 0, 0, [1, 1, 0.8]);
    const f = (d.dauingbein = ny());
    stang(f, [0, 0.03, 0], [0, -0.3, 0.05], 0.055, 0.042, B1, 6);
    ball(f, 0.06, B2, 0, -0.31, 0.05, 0, 0, 0, 1, 1);
    stang(f, [0, -0.32, 0.05], [0, -0.62, 0], 0.04, 0.034, B2, 6);
    ball(f, 0.09, B1, 0, -0.65, 0.06, 0, 0, 0, [0.8, 0.5, 1.5], 1);
    const w = (d.dauingsverd = ny());
    stang(w, [0, 0, -0.16], [0, 0, 0.08], 0.03, 0.03, '#4a2f22', 5);
    w.boks(0.24, 0.05, 0.05, RUST, 0, 0, 0.1);
    w.boks(0.1, 0.025, 0.62, '#a9a3a8', 0, 0, 0.43);
    w.legg(
        new T.ConeGeometry(0.052, 0.16, 4),
        '#a9a3a8',
        0,
        0,
        0.81,
        Math.PI / 2,
        0,
        0,
        [1, 1, 0.3]
    );
    for (const [x, z] of [
        [0.045, 0.3],
        [-0.045, 0.52],
        [0.04, 0.66],
    ])
        ball(w, 0.038, RUST, x, 0, z, 0, 0, 0, [1, 0.6, 1.3], 0);
};

/* ---------- trollet ---------- */
const troll = (d: Record<string, Bygg>) => {
    const T1 = '!#7f938b',
        T2 = '!#5d6f72',
        T3 = '!#a3b3a6',
        MOSE = '!#7ea548',
        MOSE2 = '!#97bd58',
        PELS = '!#80573a';
    const k = (d.trollkropp = ny());
    ball(k, 1.0, T1, 0, 0.12, 0.02, 0, 0, 0, [1.08, 1, 0.95], 2);
    ball(k, 0.78, T3, 0, 0.1, 0.46, 0.1, 0, 0, [1.04, 0.98, 0.8], 2);
    // Pukkelen er en hel liten skog: mose, steiner, sopp og et grantre.
    ball(
        k,
        0.72,
        (_, y) => (y > 0.85 ? MOSE2 : MOSE),
        0,
        0.68,
        -0.42,
        0,
        0,
        0,
        [1.18, 0.86, 0.95],
        2
    );
    for (let i = 0; i < (GROV.paa ? 5 : 12); i++) {
        const a = i * 0.9 - 2.4;
        ball(
            k,
            0.17 + (i % 3) * 0.045,
            i % 2 ? MOSE : MOSE2,
            Math.sin(a) * 0.86,
            0.72 + Math.cos(a * 1.7) * 0.2,
            -0.25 + Math.cos(a) * 0.3,
            0,
            a,
            0,
            [1.25, 0.65, 1.1],
            0
        );
    }
    k.legg(new T.DodecahedronGeometry(0.27, 0), '#9a94ae', -0.6, 1.08, -0.52, 0.4, 1)
        .legg(new T.DodecahedronGeometry(0.17, 0), '#857e9b', 0.42, 1.2, -0.7, 1, 0.3)
        .legg(new T.DodecahedronGeometry(0.2, 0), '#8f88a5', -0.2, 1.14, -0.95, 0.2, 0.7);
    stang(k, [0.1, 1.2, -0.42], [0.06, 1.62, -0.46], 0.07, 0.05, '#7a5236', 5);
    for (let i = 0; i < 3; i++)
        k.legg(
            new T.ConeGeometry(0.38 - i * 0.1, 0.46, GROV.paa ? 5 : 8),
            i % 2 ? '#4c8a4e' : '#3f7a48',
            0.07 - i * 0.015,
            1.68 + i * 0.27,
            -0.45,
            0,
            i,
            0.05
        );
    for (const [x, y, z, s] of [
        [0.55, 1.12, -0.16, 1],
        [0.76, 0.98, -0.34, 0.65],
        [-0.42, 1.2, -0.1, 0.7],
    ]) {
        stang(k, [x, y - 0.12, z], [x + 0.03, y + 0.14 * s, z], 0.055 * s, 0.045 * s, '#fff1dc', 6);
        dreid(
            k,
            [
                [0.03, -0.02],
                [0.17, -0.02],
                [0.15, 0.06],
                [0.08, 0.13],
                [0, 0.15],
            ],
            8,
            '#e0523f',
            x + 0.03,
            y + 0.13 * s,
            z,
            0,
            0,
            -0.15,
            s
        );
        fin(() => {
            for (let i = 0; i < 3; i++)
                ball(
                    k,
                    0.024 * s,
                    '#ffffff',
                    x + 0.03 + Math.sin(i * 2.1) * 0.09 * s,
                    y + 0.22 * s,
                    z + Math.cos(i * 2.1) * 0.09 * s,
                    0,
                    0,
                    0,
                    1,
                    0
                );
        });
    }
    // Skinnskjørt, taubelte med et kranium, og en rem over brystet.
    dreid(
        k,
        [
            [0.9, -0.85],
            [0.99, -0.6],
            [0.98, -0.36],
            [0.86, -0.3],
        ],
        12,
        PELS,
        0,
        0,
        0,
        0,
        0,
        0,
        [1.04, 1, 0.96]
    );
    for (let i = 0; i < (GROV.paa ? 8 : 13); i++) {
        const a = (i / (GROV.paa ? 8 : 13)) * 6.283;
        k.legg(
            new T.ConeGeometry(0.24, 0.46, 4),
            i % 2 ? PELS : '!#6b452d',
            Math.sin(a) * 0.92,
            -0.92,
            Math.cos(a) * 0.86,
            Math.PI,
            a,
            0,
            [1, 1, 0.4]
        );
    }
    ring(
        k,
        0.985,
        0.07,
        '#d2b27a',
        Math.PI * 2,
        18,
        0,
        -0.35,
        0,
        Math.PI / 2,
        0,
        0,
        [1.04, 0.97, 1]
    );
    ball(k, 0.17, '#f2e8d2', 0, -0.36, 1.0, 0, 0, 0, [1, 0.95, 0.85], 1);
    speil((s) => {
        ball(k, 0.045, '#2a1a30', s * 0.065, -0.35, 1.13, 0, 0, 0, 1, 0);
        k.legg(new T.ConeGeometry(0.06, 0.24, 5), '#f2e8d2', s * 0.2, -0.27, 0.99, 0, 0, s * -1.1);
    });
    ring(k, 1.08, 0.07, '#5a3a24', Math.PI * 2, 20, 0, 0.16, 0.06, 0.15, 0, 0.75, [0.72, 1.12, 1]);
    const h = (d.trollhode = ny());
    ball(h, 0.5, (_, y) => (y > 0.46 ? MOSE : T1), 0, 0.18, 0.04, 0, 0, 0, [1.06, 0.92, 1], 2);
    ball(h, 0.42, T1, 0, -0.1, 0.2, 0, 0, 0, [1.12, 0.72, 0.98], 1);
    ball(h, 0.3, T3, 0, -0.17, 0.42, 0, 0, 0, [1.25, 0.6, 0.72], 1);
    // Hengende potetnese.
    slange(
        h,
        [
            [0, 0.26, 0.44],
            [0, 0.2, 0.68],
            [0, 0.0, 0.78],
        ],
        0.13,
        0.17,
        T3,
        5,
        8
    );
    ball(h, 0.185, '!#b39c94', 0, -0.02, 0.77, 0, 0, 0, [1.12, 0.95, 1], 1);
    ring(h, 0.27, 0.04, '#38222e', 1.7, 9, 0, 0.13, 0.4, 0.5, 0, Math.PI + 0.72, [1.15, 1, 1]);
    h.fas(0.05).boks(0.86, 0.17, 0.26, T2, 0, 0.4, 0.4, 0.24).fas(0);
    speil((s) => {
        oye(h, s * 0.215, 0.27, 0.475, 0.1, '*#ffc23c', 0.2);
        slange(
            h,
            [
                [s * 0.23, -0.17, 0.5],
                [s * 0.3, -0.02, 0.64],
                [s * 0.27, 0.13, 0.66],
            ],
            0.062,
            0.012,
            KVIT,
            5,
            6
        );
        h.legg(
            new T.ConeGeometry(0.17, 0.62, 5),
            T1,
            s * 0.7,
            0.2,
            -0.04,
            0,
            s * 0.25,
            s * -1.3,
            [1, 1, 0.42]
        );
        h.legg(
            new T.ConeGeometry(0.09, 0.4, 4),
            '#c98f8a',
            s * 0.66,
            0.19,
            0.005,
            0,
            s * 0.25,
            s * -1.3,
            [1, 1, 0.34]
        );
        tust(h, [s * 0.24, 0.5, 0.5], 0.09, 0.26, MOSE, 0.9, s * -0.7);
    });
    ring(h, 0.085, 0.022, '#f0c04c', Math.PI * 2, 9, 0.86, 0.13, -0.05, 0, 0.4);
    for (let i = 0; i < 7; i++)
        tust(
            h,
            [(i - 3) * 0.12, 0.58 - Math.abs(i - 3) * 0.045, -0.02 - (i % 2) * 0.12],
            0.1,
            0.34,
            i % 2 ? MOSE : MOSE2,
            -0.5,
            -(i - 3) * 0.16
        );
    const a = (d.trollarm = ny());
    ball(a, 0.37, (_, y) => (y > 0.18 ? MOSE : T1), 0, 0, 0, 0, 0, 0, 1, 1);
    slange(
        a,
        [
            [0, 0, 0],
            [0.04, -0.55, -0.04],
            [0, -1.2, 0.04],
        ],
        0.28,
        0.25,
        (_, y) => (y < -0.95 ? T2 : T1),
        6,
        9
    );
    for (const y of [-0.92, -1.08])
        ring(a, 0.265, 0.045, '#d2b27a', Math.PI * 2, 10, 0, y, 0.01, Math.PI / 2);
    ball(a, 0.31, T2, 0, -1.38, 0.05, 0, 0, 0, [1.05, 0.95, 1.05], 1);
    fin(() => {
        for (let i = 0; i < 4; i++)
            ball(a, 0.1, T1, (i - 1.5) * 0.14, -1.42, 0.31, 0, 0, 0, [1, 1.2, 1], 1);
    });
    const f = (d.trollbein = ny());
    slange(
        f,
        [
            [0, 0.05, 0],
            [0, -0.25, 0.04],
            [0, -0.52, 0],
        ],
        0.34,
        0.29,
        T1,
        4,
        9
    );
    ball(f, 0.36, T2, 0, -0.56, 0.16, 0, 0, 0, [0.95, 0.48, 1.35], 1);
    for (let i = 0; i < 3; i++)
        ball(f, 0.12, T3, (i - 1) * 0.19, -0.6, 0.57, 0, 0, 0, [1, 0.8, 1], 1);
    // Kølla er en trestamme revet opp med rota.
    const w = (d.trollkolle = ny());
    slange(
        w,
        [
            [0, 0, -0.4],
            [0.02, 0.03, 0.4],
            [-0.02, -0.02, 1.1],
            [0, 0, 1.75],
        ],
        0.12,
        0.33,
        (_, _y, z) => (Math.floor(z * 5) % 3 ? '!#7c5237' : '!#684330'),
        9,
        9
    );
    ball(w, 0.37, '!#5d3c29', 0, 0, 1.78, 0, 0, 0, [1, 1, 0.8], 1);
    for (let i = 0; i < 7; i++) {
        const v = i * 0.9,
            z = 1.2 + (i % 3) * 0.28;
        w.legg(
            new T.ConeGeometry(0.085, 0.42, 5),
            i % 2 ? '!#684330' : '#cfc8de',
            Math.sin(v) * 0.42,
            Math.cos(v) * 0.42,
            z,
            0,
            0,
            -v
        );
    }
    ring(w, 0.27, 0.045, '#6b6780', Math.PI * 2, 10, 0, 0, 1.02);
    ball(w, 0.13, MOSE2, 0.12, 0.26, 0.8, 0, 0, 0, [1, 0.5, 1.8], 0);
};

/* ---------- Haugkallen ---------- */
const kjempe = (d: Record<string, Bygg>) => {
    const H1 = '!#8b9ab4',
        H2 = '!#66738f',
        H3 = '!#b2bfd2',
        STEIN = ['#8f8aa6', '#a29db8', '#7d7794'],
        GULL = '#f3c350',
        SKJEGG = ['#f4f6ff', '#dbe4f6', '#c6d4ee'],
        KAPPE = '!#7a2f4e';
    /** En stående stein med en lysende rune. */
    const bauta = (
        b: Bygg,
        x: number,
        y: number,
        z: number,
        h: number,
        rx: number,
        ry: number,
        rz: number,
        i: number
    ) => {
        const q = ny().fas(0.07);
        q.boks(0.36, h, 0.2, STEIN[i % 3], 0, h / 2 - 0.2, 0).fas(0);
        for (const s of [1, -1]) {
            q.boks(0.045, h * 0.42, 0.02, IS, 0, h * 0.42, s * 0.105);
            q.boks(0.17, 0.045, 0.02, IS, 0.05, h * 0.5, s * 0.105, 0, 0, i % 2 ? 0.7 : -0.7).boks(
                0.15,
                0.045,
                0.02,
                IS,
                -0.04,
                h * 0.34,
                s * 0.105,
                0,
                0,
                i % 3 ? -0.7 : 0.7
            );
        }
        const M = new T.Matrix4().compose(
            new T.Vector3(x, y, z),
            new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
            new T.Vector3(1, 1, 1)
        );
        b.ferdig(q, M);
    };
    const k = (d.kjkropp = ny());
    ball(k, 1.02, H1, 0, 0.12, 0.02, 0, 0, 0, [1.12, 1, 0.95], 2);
    ball(k, 0.8, H3, 0, 0.12, 0.47, 0.1, 0, 0, [1.06, 0.98, 0.78], 2);
    // Gravhaugen han bærer på ryggen: gress, bautasteiner og snø på toppen.
    ball(
        k,
        0.92,
        (_, y) => (y > 1.2 ? '#eef4ff' : y > 0.75 ? '#86b05a' : '#6c964c'),
        0,
        0.72,
        -0.5,
        0,
        0,
        0,
        [1.28, 0.86, 0.92],
        2
    );
    for (let i = 0; i < (GROV.paa ? 8 : 16); i++) {
        const a = i * 2.4,
            u = 0.75 + (i % 4) * 0.12;
        tust(
            k,
            [
                Math.sin(a) * 1.15 * Math.sin(u),
                0.7 + Math.cos(u) * 0.86,
                -0.5 + Math.cos(a) * 0.8 * Math.sin(u),
            ],
            0.09,
            0.3,
            i % 2 ? '#9cc766' : '#79a552',
            Math.cos(a) * 0.5,
            -Math.sin(a) * 0.7
        );
    }
    bauta(k, 0, 1.42, -0.62, 1.05, -0.14, 0, 0.03, 0);
    bauta(k, -0.55, 1.26, -0.6, 0.82, -0.16, 0.25, 0.3, 1);
    bauta(k, 0.55, 1.26, -0.6, 0.86, -0.16, -0.25, -0.3, 2);
    bauta(k, -0.95, 0.92, -0.52, 0.62, -0.1, 0.5, 0.62, 3);
    bauta(k, 0.95, 0.92, -0.52, 0.62, -0.1, -0.5, -0.62, 4);
    // Skulderplater av stein med gullkant og istapper.
    speil((s) => {
        k.fas(0.1)
            .boks(0.86, 0.34, 0.92, STEIN[1], s * 1.0, 0.92, 0.05, 0.05, 0, s * -0.34)
            .boks(0.68, 0.28, 0.74, STEIN[0], s * 1.05, 1.13, 0.03, 0.05, 0, s * -0.34)
            .fas(0);
        k.boks(0.9, 0.07, 0.96, GULL, s * 0.98, 0.76, 0.05, 0.05, 0, s * -0.34);
        for (let i = 0; i < 4; i++)
            k.legg(
                new T.ConeGeometry(0.06, 0.34 - (i % 2) * 0.1, 5),
                i % 2 ? '#d8f6ff' : '#a9e6fb',
                s * (0.82 + i * 0.16),
                0.62 - i * 0.055,
                0.5 - (i % 2) * 0.08,
                Math.PI
            );
        ball(k, 0.12, IS, s * 1.05, 1.02, 0.42, 0, 0, 0, [1, 1, 0.5], 1);
    });
    // Skjørt av ringbrynje og skinn, belte med en stor lysende stein.
    dreid(
        k,
        [
            [1.0, -0.92],
            [1.06, -0.6],
            [1.02, -0.34],
            [0.9, -0.28],
        ],
        14,
        '!#4b4766',
        0,
        0,
        0,
        0,
        0,
        0,
        [1.04, 1, 0.95]
    );
    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283;
        k.legg(
            new T.ConeGeometry(0.28, 0.5, 4),
            i % 2 ? KAPPE : '!#5d2440',
            Math.sin(a) * 0.98,
            -1.0,
            Math.cos(a) * 0.9,
            Math.PI,
            a,
            0,
            [1, 1, 0.38]
        );
    }
    ring(k, 1.04, 0.085, GULL, Math.PI * 2, 20, 0, -0.34, 0, Math.PI / 2, 0, 0, [1.04, 0.96, 1.3]);
    dreid(
        k,
        [
            [0.27, -0.05],
            [0.29, 0.03],
            [0.22, 0.09],
            [0, 0.07],
        ],
        12,
        GULL,
        0,
        -0.33,
        1.0,
        Math.PI / 2
    );
    k.legg(new T.OctahedronGeometry(0.16, 0), IS, 0, -0.33, 1.12, 0, 0, 0, [1, 1.1, 0.6]);
    // Pelskrage.
    for (let i = 0; i < (GROV.paa ? 8 : 14); i++) {
        const a = (i / (GROV.paa ? 8 : 14)) * 6.283;
        ball(
            k,
            0.24,
            i % 2 ? '#f1eefa' : '#d9d5ea',
            Math.sin(a) * 0.68,
            0.86 + Math.cos(a) * -0.1,
            Math.cos(a) * 0.52 + 0.16,
            0,
            a,
            0,
            [1.1, 0.75, 1],
            0
        );
    }
    const h = (d.kjhode = ny());
    ball(h, 0.5, H1, 0, 0.18, 0.04, 0, 0, 0, [1.05, 0.95, 1], 2);
    slange(
        h,
        [
            [0, 0.27, 0.46],
            [0, 0.18, 0.66],
            [0, 0.03, 0.72],
        ],
        0.1,
        0.13,
        H3,
        5,
        8
    );
    h.fas(0.05).boks(0.88, 0.16, 0.24, H2, 0, 0.41, 0.42, 0.26).fas(0);
    speil((s) => {
        oye(h, s * 0.21, 0.27, 0.47, 0.11, IS, 0.25, '');
        // Buskete bryn og bart.
        slange(
            h,
            [
                [s * 0.08, 0.42, 0.55],
                [s * 0.3, 0.5, 0.52],
                [s * 0.52, 0.4, 0.34],
            ],
            0.09,
            0.02,
            SKJEGG[0],
            5,
            5
        );
        slange(
            h,
            [
                [s * 0.05, -0.02, 0.62],
                [s * 0.3, -0.08, 0.58],
                [s * 0.46, -0.36, 0.5],
            ],
            0.11,
            0.03,
            SKJEGG[0],
            6,
            6
        );
        ball(h, 0.13, H1, s * 0.52, 0.18, -0.02, 0, 0, 0, [0.5, 1.2, 1], 1);
    });
    // Skjegget: fem tykke fletter med gullringer.
    ball(h, 0.42, SKJEGG[1], 0, -0.16, 0.24, 0, 0, 0, [1.12, 0.72, 0.9], 1);
    for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.17,
            l = 1.25 - Math.abs(i - 2) * 0.24;
        slange(
            h,
            [
                [x, -0.2, 0.46],
                [x * 1.25, -0.2 - l * 0.5, 0.62],
                [x * 1.1, -0.2 - l, 0.5],
            ],
            0.17,
            0.055,
            SKJEGG[i % 3],
            7,
            6
        );
        ring(h, 0.1, 0.034, GULL, Math.PI * 2, 8, x * 1.16, -0.2 - l * 0.78, 0.56, Math.PI / 2);
    }
    // Krona: et gullband med høye iskrystaller.
    dreid(
        h,
        [
            [0.5, 0.44],
            [0.54, 0.5],
            [0.52, 0.62],
            [0.46, 0.62],
        ],
        14,
        GULL,
        0,
        0,
        0.02
    );
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283,
            l = i % 2 ? 0.42 : 0.74;
        h.legg(
            new T.OctahedronGeometry(0.115, 0),
            i % 2 ? '#c9f6ff' : IS,
            Math.sin(a) * 0.5,
            0.6 + l * 0.42,
            Math.cos(a) * 0.48 + 0.02,
            Math.cos(a) * 0.2,
            a,
            -Math.sin(a) * 0.2,
            [0.95, l * 5, 0.95]
        );
    }
    const a = (d.kjarm = ny());
    ball(a, 0.38, H1, 0, 0, 0, 0, 0, 0, 1, 1);
    slange(
        a,
        [
            [0, 0, 0],
            [0.05, -0.55, -0.04],
            [0, -1.2, 0.04],
        ],
        0.3,
        0.27,
        (_, y) => (y < -0.7 ? H2 : H1),
        6,
        9
    );
    dreid(
        a,
        [
            [0.33, -1.2],
            [0.36, -1.12],
            [0.35, -0.8],
            [0.38, -0.72],
            [0.28, -0.7],
        ],
        11,
        STEIN[0]
    );
    ring(a, 0.37, 0.04, GULL, Math.PI * 2, 12, 0, -0.74, 0, Math.PI / 2);
    speil((s) =>
        a
            .boks(0.02, 0.24, 0.05, IS, s * 0.36, -0.95, 0.02)
            .boks(0.02, 0.05, 0.17, IS, s * 0.36, -0.92, 0.05, 0.7)
    );
    ball(a, 0.33, H2, 0, -1.4, 0.05, 0, 0, 0, [1.05, 0.95, 1.05], 1);
    for (let i = 0; i < 4; i++)
        ball(a, 0.105, H1, (i - 1.5) * 0.145, -1.44, 0.33, 0, 0, 0, [1, 1.2, 1], 1);
    const f = (d.kjbein = ny());
    slange(
        f,
        [
            [0, 0.05, 0],
            [0, -0.25, 0.04],
            [0, -0.52, 0],
        ],
        0.36,
        0.33,
        H2,
        4,
        9
    );
    ball(f, 0.4, '!#4f3a4a', 0, -0.52, 0.14, 0, 0, 0, [0.98, 0.56, 1.35], 1);
    for (let i = 0; i < 7; i++)
        ball(
            f,
            0.15,
            '#e6e2f2',
            Math.sin(i * 0.9) * 0.32,
            -0.28,
            Math.cos(i * 0.9) * 0.3 + 0.02,
            0,
            i,
            0,
            [1, 0.8, 1],
            0
        );
    // Hammeren: en hel bautastein på et skaft av jern.
    const w = (d.kjhammer = ny());
    slange(
        w,
        [
            [0, 0, -0.55],
            [0, 0, 0.6],
            [0, 0, 1.7],
        ],
        0.1,
        0.12,
        '#5d4636',
        5,
        8
    );
    for (let i = 0; i < 4; i++) ring(w, 0.125, 0.03, GULL, Math.PI * 2, 8, 0, 0, -0.4 + i * 0.36);
    w.fas(0.12)
        .boks(0.68, 1.35, 0.66, STEIN[1], 0, 0, 1.75)
        .boks(0.78, 0.34, 0.76, STEIN[0], 0, 0.62, 1.75)
        .boks(0.78, 0.34, 0.76, STEIN[0], 0, -0.62, 1.75)
        .fas(0);
    w.boks(0.74, 0.1, 0.72, GULL, 0, 0.38, 1.75).boks(0.74, 0.1, 0.72, GULL, 0, -0.38, 1.75);
    speil((s) => {
        w.boks(0.02, 0.5, 0.07, IS, s * 0.35, 0, 1.75)
            .boks(0.02, 0.07, 0.3, IS, s * 0.35, 0.1, 1.8, 0.75)
            .boks(0.02, 0.07, 0.3, IS, s * 0.35, -0.08, 1.7, -0.75);
        for (let i = 0; i < 3; i++)
            w.legg(
                new T.OctahedronGeometry(0.15, 0),
                i % 2 ? '#c9f6ff' : '#8fe6ff',
                (i - 1) * 0.2,
                s * 0.86,
                1.75 + (tilf() - 0.5) * 0.3,
                tilf() * 0.4,
                i,
                (i - 1) * -0.3 * s,
                [0.8, 2.1, 0.8]
            );
    });
};

/** Alle delene, ferdige til å tegnes. `grov` gir enklere former til svake maskiner. */
export const monsterdeler = (grov = false) => {
    fro(77);
    // Pels og læraktig hud, ikke vevd tøy.
    stoffhint.v = () => EMNE.skinn;
    const d: Record<string, Bygg> = {};
    GROV.paa = grov;
    for (const lag of [
        ulv,
        tusse,
        tusseutstyr,
        barkekallen,
        sjefsdeler,
        edderkopp,
        gloso,
        dauing,
        troll,
        kjempe,
        krimskrams,
        ...slektdeler,
    ])
        lag(d);
    GROV.paa = false;
    stoffhint.v = null;
    return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.geo()]));
};
