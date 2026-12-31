// Delene til historien ved Elva: krukkene med bølger på, kurven av siv, flåtene til tussene, båten Lomvi og vraket.
// Reglene står i regler/elvfolk.ts, og det som skjer i hendelser/elva.ts og hendelser/jon.ts.

import type * as T from 'three';
import { skrog } from './baser/deler';
import { fro, ny, stoffhint, tilf, undertak, type Bygg } from './bygg';
import { EMNE } from './emner';
import { ball, dreid, ring, slange, stang, toy } from './former';

const TRE = ['#a87443', '#b98350', '#96643a', '#c4945f'],
    GRAATT = ['#8d8a86', '#7b7874', '#9f9b95'],
    LEIRE = '#c9704a',
    LYS = '#e9a878',
    BLAA = '#2f7fa3',
    HVIT = '#f4ead6',
    SIV = ['#9fae52', '#b6bd62', '#86984a'],
    DUN = '#7a4a2c',
    TANG = ['#3f8a66', '#2f6b52'],
    TAU = Math.PI * 2;
/** Brent leire og siv er ikke tre, selv om det er brunt. */
const GLATT = new Set([
    LEIRE,
    LYS,
    '#a9583a',
    ...SIV,
    ...['#b86240', '#d98a5e', '#e0b654', '#d3a646', '#ecc66c', '#c39638', '#94702f'],
]);
export const medLeire = <A extends unknown[]>(lag: (...a: A) => T.BufferGeometry) => {
    return (...a: A) => {
        const for_ = stoffhint.v;
        stoffhint.v = (h) => (GLATT.has(h.replace(/^[!*]/, '')) ? EMNE.slitt : -1);
        try {
            return lag(...a);
        } finally {
            stoffhint.v = for_;
        }
    };
};
const ferdig = (b: Bygg, skygge = 0.22) => undertak(b.geo(skygge), 1e3);

/* ---------- krukkene ---------- */
/** Krukka til Jon: rød leire med et blått bånd av bølger, og kork. Bunnen er i y = 0. */
export const krukka = (b: Bygg, x = 0, y = 0, z = 0, lapp = false) => {
    const u = ny();
    dreid(
        u,
        [
            [0, 0],
            [0.2, 0.01],
            [0.33, 0.16],
            [0.37, 0.34],
            [0.31, 0.52],
            [0.17, 0.64],
            [0.16, 0.72],
            [0.22, 0.77],
            [0.17, 0.79],
        ],
        18,
        (_, v) => (v > 0.7 ? LYS : v < 0.12 ? '#a9583a' : LEIRE)
    );
    // Bølgene: slik kjenner Eilif igjen det sønnen har laget.
    for (const [h, r, c] of [
        [0.34, 0.385, HVIT],
        [0.43, 0.362, BLAA],
    ] as const) {
        const n = 26,
            p = Array.from({ length: n + 1 }, (_, i): [number, number, number] => {
                const a = (i / n) * TAU;
                return [Math.sin(a) * r, h + Math.sin(a * 7) * 0.035, Math.cos(a) * r];
            });
        slange(u, p, 0.022, 0.022, c, 52, 4);
    }
    dreid(
        u,
        [
            [0.15, 0.76],
            [0.14, 0.86],
            [0, 0.88],
        ],
        10,
        '#c9a26b'
    );
    if (lapp) {
        u.boks(0.22, 0.26, 0.03, '#fff6df', 0.05, 0.98, 0.02, 0.1, 0.4, 0.2);
        for (let i = 0; i < 3; i++)
            u.boks(0.14, 0.015, 0.034, '#6a5a72', 0.05, 0.92 + i * 0.05, 0.022, 0.1, 0.4, 0.2);
    }

    b.del(u, x, y, z, 0);
};
/** Kurven: fire krukker pakket i siv, med ei hank over. */
export const kurven = (b: Bygg) => {
    for (const [x, z] of [
        [-0.2, -0.1],
        [0.2, -0.12],
        [0, 0.18],
    ])
        dreid(
            b,
            [
                [0.16, 0.2],
                [0.19, 0.42],
                [0.1, 0.56],
                [0.1, 0.62],
                [0.13, 0.65],
                [0, 0.66],
            ],
            12,
            (_, v) => (v > 0.62 ? '#c9a26b' : v > 0.38 && v < 0.45 ? BLAA : LEIRE),
            x,
            0,
            z
        );
    dreid(
        b,
        [
            [0, 0],
            [0.36, 0.01],
            [0.44, 0.2],
            [0.48, 0.4],
        ],
        18,
        (x, y) => SIV[Math.abs(Math.round(x * 13) + Math.round(y * 14)) % 3]
    );
    ring(b, 0.48, 0.045, SIV[1], TAU, 20, 0, 0.4, 0, Math.PI / 2);
    ring(b, 0.45, 0.035, DUN, TAU, 20, 0, 0.22, 0, Math.PI / 2);
    slange(
        b,
        [
            [-0.47, 0.4, 0],
            [-0.36, 0.82, 0],
            [0, 0.98, 0],
            [0.36, 0.82, 0],
            [0.47, 0.4, 0],
        ],
        0.04,
        0.04,
        SIV[2],
        16,
        6
    );
    // Strå som stikker opp mellom krukkene.
    for (let i = 0; i < 14; i++) {
        const a = i * 2.4;
        stang(
            b,
            [Math.sin(a) * 0.3, 0.36, Math.cos(a) * 0.3],
            [Math.sin(a) * 0.46, 0.55 + (i % 3) * 0.05, Math.cos(a) * 0.46],
            0.018,
            0.006,
            SIV[i % 3],
            3
        );
    }
};

/* ---------- på vannet ---------- */
/** Flåten til tussene: stokker surret sammen, en skjev mast med et fillete seil, og krukker de har tatt. */
const flaate = () => {
    fro(801);
    const b = ny();
    for (let i = 0; i < 7; i++) {
        const l = 3.5 + tilf() * 0.6;
        stang(
            b,
            [-1.35 + i * 0.45, 0.06, -l / 2],
            [-1.35 + i * 0.45, 0.06, l / 2],
            0.22,
            0.2,
            TRE[i % 3],
            8
        );
    }
    for (const z of [-1.2, 1.2])
        stang(b, [-1.65, 0.3, z], [1.65, 0.3, z + 0.1], 0.1, 0.1, TRE[2], 6);
    stang(b, [0, 0.2, -0.3], [0.25, 3.1, -0.5], 0.1, 0.07, TRE[0], 7);
    stang(b, [-0.8, 2.75, -0.5], [1.25, 2.9, -0.5], 0.06, 0.05, TRE[2], 6);
    toy(
        b,
        10,
        8,
        (u, v) => [
            -0.72 + u * 1.85,
            2.72 + u * 0.14 - v * (1.55 + Math.sin(u * 19) * 0.16),
            -0.46 + Math.sin(v * 2.8) * 0.3 * (0.6 + Math.sin(u * 3.1) * 0.4),
        ],
        (x, y) => ((Math.floor(x * 3) + Math.floor(y * 3)) % 2 ? '#8a4a5e' : '#6d3a52')
    );
    // Et par tomme tusseøyne malt på seilet.
    for (const s of [-1, 1])
        ball(b, 0.13, '#f3d06a', 0.2 + s * 0.28, 2.15, -0.14, 0, 0, 0, [1, 1.2, 0.3], 1);
    krukka(b, -0.85, 0.28, 0.7);
    krukka(b, 0.7, 0.28, 0.95);
    return ferdig(b);
};
/** Lomvi, båten til Signy: blå, med mast og rødt seil rullet sammen. Vannlinja er i y = 0. */
const lomvi = () => {
    fro(802);
    const b = ny(),
        sk = ny();
    skrog(sk, 7, 2.5, 1.1, (_, y) => (y > -0.18 ? HVIT : y > -0.7 ? BLAA : '#8a3b32'), TRE[0]);
    b.del(sk, 0, 0.78, 0);
    for (const z of [-1.6, 0, 1.5]) b.boks(2.1, 0.09, 0.42, TRE[1], 0, 0.58, z);
    stang(b, [0, 0.1, 0.5], [0, 5, 0.42], 0.11, 0.07, TRE[0], 8);
    stang(b, [0, 1.75, 0.35], [0, 1.95, -2.9], 0.07, 0.06, TRE[2], 6);
    for (let i = 0; i < 9; i++)
        ball(
            b,
            0.2,
            i % 2 ? '#b8402f' : '#a23626',
            0,
            1.98 + i * 0.012,
            0.1 - i * 0.34,
            0,
            0,
            0,
            [0.9, 0.9, 1.15],
            1
        );
    for (const s of [-1, 1])
        slange(
            b,
            [
                [0, 4.8, 0.42],
                [s * 0.6, 2.9, 0.46],
                [s * 1.12, 0.95, 0.5],
            ],
            0.016,
            0.016,
            '#e8d9b8',
            8,
            3
        );
    toy(
        b,
        6,
        3,
        (u, v) => [Math.sin(u * 7) * 0.09, 4.95 - v * 0.32 * (1 - u * 0.8), 0.4 - u * 0.95],
        '#ffd15a'
    );
    ring(b, 0.27, 0.075, HVIT, TAU, 14, 1.12, 0.75, -1.2, 0, Math.PI / 2);
    slange(
        b,
        [
            [0.2, 0.62, -1.6],
            [0.5, 0.72, -1.4],
            [0.15, 0.76, -1.2],
            [-0.25, 0.7, -1.5],
        ],
        0.05,
        0.05,
        '#d9bd8a',
        14,
        5
    );
    return ferdig(b);
};
/** Vraket: et halvt skrog som ligger på siden, med ribbeina i været og tang over alt. */
const vrak = () => {
    fro(803);
    const b = ny();
    stang(b, [0, 0.1, -4], [0, 0.3, 4], 0.17, 0.15, GRAATT[1], 7);
    for (let i = 0; i < 9; i++) {
        const z = -3.4 + i * 0.85,
            w = 1.75 * Math.sqrt(1 - ((i - 4) / 5.2) ** 2);
        for (const s of [-1, 1]) {
            const h = s < 0 ? 2.1 : i % 3 === 1 ? 0.7 : 1.35;
            slange(
                b,
                [
                    [0, 0.12, z],
                    [s * w * 0.75, 0.3, z],
                    [s * w, 0.3 + h * 0.5, z],
                    [s * w * 0.95, 0.3 + h, z + 0.05],
                ],
                0.1,
                0.06,
                GRAATT[i % 3],
                9,
                5
            );
        }
    }
    for (let r = 0; r < 4; r++)
        for (let i = 0; i < 3; i++) {
            if (r === 3 && i === 1) continue;
            const y = 0.55 + r * 0.44;
            b.boks(
                0.07,
                0.36,
                2.2 + tilf() * 0.3,
                GRAATT[(r + i) % 3],
                -1.5 - r * 0.07,
                y,
                -2.4 + i * 2.35,
                (tilf() - 0.5) * 0.08,
                0,
                0.1
            );
        }
    // Stevnen med et utskåret hode som har mistet nesa.
    slange(
        b,
        [
            [0, 0.3, 4],
            [0, 1.3, 4.7],
            [0, 2.7, 4.9],
        ],
        0.18,
        0.13,
        GRAATT[1],
        10,
        7
    );
    ball(b, 0.3, GRAATT[2], 0, 2.95, 5, 0, 0, 0, [0.85, 1.1, 1], 1);
    for (let i = 0; i < 12; i++) {
        const z = -3.4 + tilf() * 6.8,
            s = tilf() > 0.4 ? -1 : 1,
            x = s * (1.3 + tilf() * 0.3),
            y = s < 0 ? 1.4 + tilf() * 0.8 : 0.9;
        slange(
            b,
            [
                [x, y, z],
                [x + s * 0.12, y * 0.6, z + 0.1],
                [x + s * 0.05, 0.15, z + 0.2],
            ],
            0.06,
            0.02,
            TANG[i % 2],
            7,
            4
        );
    }
    return ferdig(b);
};
/** En lykt på stolpe, som Berta setter ved vraket. Lyset er i y = 2,05. */
const lykta = () => {
    const b = ny();
    stang(b, [0, -0.3, 0], [0, 2.4, 0], 0.08, 0.06, TRE[2], 6);
    stang(b, [0, 2.35, 0], [0.5, 2.45, 0], 0.05, 0.05, TRE[2], 5);
    b.boks(0.3, 0.06, 0.3, '#4a4652', 0.45, 2.3, 0)
        .boks(0.24, 0.34, 0.24, '*#ffe39a', 0.45, 2.08, 0)
        .boks(0.3, 0.06, 0.3, '#4a4652', 0.45, 1.88, 0);
    return ferdig(b);
};

/* ---------- på land ---------- */
/** En tett klynge siv med brune dunkjevler. `kuttet` er det som står igjen når du har tatt det. */
const siv = (kuttet: boolean) => () => {
    fro(804);
    const b = ny();
    for (let i = 0; i < 46; i++) {
        const a = tilf() * TAU,
            d = Math.sqrt(tilf()) * 1.5,
            x = Math.sin(a) * d,
            z = Math.cos(a) * d,
            h = kuttet ? 0.25 + tilf() * 0.2 : 1.6 + tilf() * 1.1,
            l = (tilf() - 0.5) * 0.5;
        stang(
            b,
            [x, -0.2, z],
            [x + l * (kuttet ? 0.1 : 1), h, z + l * 0.3],
            0.035,
            kuttet ? 0.035 : 0.012,
            SIV[i % 3],
            4
        );
        if (!kuttet && i % 4 === 0)
            ball(b, 0.09, DUN, x + l * 0.92, h * 0.95, z + l * 0.28, 0, 0, 0, [1, 3, 1], 1);
    }
    return ferdig(b, 0.3);
};
/** Et stativ der tussene i leiren har stilt ut krukka som et trofé. */
const trofe = () => {
    const b = ny();
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        stang(
            b,
            [Math.sin(a) * 0.75, -0.1, Math.cos(a) * 0.75],
            [Math.sin(a + 3) * 0.2, 1.35, Math.cos(a + 3) * 0.2],
            0.07,
            0.05,
            TRE[i],
            6
        );
    }
    b.boks(0.75, 0.09, 0.75, TRE[1], 0, 1.05, 0);
    for (const s of [-1, 1])
        slange(
            b,
            [
                [s * 0.35, 1.05, 0],
                [s * 0.7, 1.3, 0],
                [s * 0.72, 1.75, 0],
            ],
            0.07,
            0.015,
            '#efe4cc',
            8,
            5
        );
    return ferdig(b);
};
const krukkealene = (lapp: boolean) => () => {
    const b = ny();
    krukka(b, 0, 0, 0, lapp);
    return ferdig(b, 0.12);
};
const RAA = {
    krukke: krukkealene(false),
    lappkrukke: krukkealene(true),
    flaate,
    lomvi,
    vrak,
    lykt: lykta,
    siv: siv(false),
    kutt: siv(true),
    trofe,
    kurv: () => {
        const b = ny();
        kurven(b);
        return ferdig(b);
    },
};
export const ELVMODELLER = Object.fromEntries(
    Object.entries(RAA).map(([k, lag]) => [k, medLeire(lag)])
) as typeof RAA;
