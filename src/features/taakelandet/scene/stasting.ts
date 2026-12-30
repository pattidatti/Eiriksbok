// Sekkene, våpnene og det som følger etter deg.
// Sekken henger på ryggen (-z). Skaftet på våpnene går langs z med hånda i nullpunktet.

import * as T from 'three';
import { ny, tilf, type Bygg } from './bygg';
import { GROV, ball, dreid, lokk, ring, slange, stang, toy } from './former';
import { TAU, antall, blomst, bregne, fjaer, gran, mose, sopp, stein, type V3 } from './stasform';

const LAER = '#7a5136',
    LAER2 = '#5c3b28',
    GULL = '#f2c04e',
    GULL2 = '#c98a2a',
    JERN = '#6d7284',
    TRE = '#9a6a42',
    TRE2 = '#6b472e',
    TAUFARGE = '#d2b27a';

/* ---------- sekkene ---------- */
const reimer = (b: Bygg, f = LAER2) => {
    for (const s of [-1, 1])
        slange(
            b,
            [
                [s * 0.12, 0.56, -0.2],
                [s * 0.135, 0.665, -0.05],
                [s * 0.14, 0.6, 0.135],
                [s * 0.165, 0.42, 0.175],
                [s * 0.2, 0.26, 0.06],
                [s * 0.15, 0.2, -0.2],
            ],
            0.022,
            0.022,
            f,
            12,
            5
        );
    return b;
};
const kramsekk = () => {
    const b = reimer(ny());
    b.fas(0.05).boks(0.4, 0.46, 0.22, '#a8483a', 0, 0.36, -0.29, 0.05);
    b.fas(0.03).boks(0.42, 0.15, 0.245, '#7f342c', 0, 0.55, -0.29, 0.05);
    b.fas(0.01)
        .boks(0.14, 0.13, 0.03, '#5f86b8', -0.09, 0.3, -0.405, 0.05, 0, 0.12)
        .boks(0.12, 0.1, 0.03, '#e2b04a', 0.11, 0.22, -0.403, 0.05, 0, -0.2);
    b.fas(0.012);
    for (const s of [-1, 1]) b.boks(0.045, 0.2, 0.03, LAER2, s * 0.13, 0.47, -0.415, 0.05);
    b.fas(0);
    // Ramma av tre, med en stang på tvers som alt henger i.
    for (const s of [-1, 1])
        stang(b, [s * 0.21, 0.1, -0.39], [s * 0.235, 0.94, -0.44], 0.018, 0.016, TRE, 5);
    stang(b, [-0.36, 0.86, -0.435], [0.36, 0.86, -0.435], 0.016, 0.016, TRE, 5);
    // Teppet på toppen.
    dreid(
        b,
        [
            [0, -0.27],
            [0.085, -0.27],
            [0.1, -0.24],
            [0.1, 0.24],
            [0.085, 0.27],
            [0, 0.27],
        ],
        11,
        (x) =>
            ['#e8a83c', '#3f7fae', '#f3e2bd', '#c8503a', '#6d9a4a'][
                Math.abs(Math.floor(x * 17 + 20)) % 5
            ],
        0,
        0.72,
        -0.38,
        0,
        0,
        Math.PI / 2
    );
    for (const s of [-1, 1])
        ring(b, 0.104, 0.013, LAER2, TAU, 10, s * 0.15, 0.72, -0.38, 0, Math.PI / 2);
    // Stekepanna til høyre, kjelen til venstre, øsa og lykta.
    stang(b, [0.33, 0.86, -0.435], [0.335, 0.62, -0.44], 0.013, 0.016, JERN, 4);
    dreid(
        b,
        [
            [0, 0.0],
            [0.115, 0.0],
            [0.14, 0.035],
            [0.128, 0.037],
            [0.105, 0.014],
            [0, 0.014],
        ],
        14,
        (_, y) => (y > 9 ? JERN : '#4a4c5a'),
        0.335,
        0.5,
        -0.46,
        -Math.PI / 2 + 0.1
    );
    dreid(
        b,
        [
            [0, 0],
            [0.085, 0.005],
            [0.11, 0.05],
            [0.112, 0.12],
            [0.09, 0.165],
            [0.05, 0.175],
            [0, 0.178],
        ],
        12,
        '#c9783e',
        -0.34,
        0.55,
        -0.44
    );
    ring(b, 0.085, 0.009, '#8a4f2a', Math.PI, 9, -0.34, 0.72, -0.44);
    slange(
        b,
        [
            [-0.42, 0.62, -0.44],
            [-0.49, 0.64, -0.44],
            [-0.51, 0.7, -0.44],
        ],
        0.022,
        0.014,
        '#c9783e',
        5,
        5
    );
    ball(b, 0.02, GULL, -0.34, 0.74, -0.44, 0, 0, 0, 1, 1);
    stang(b, [0.02, 0.86, -0.45], [0.05, 0.56, -0.47], 0.01, 0.01, TRE, 4);
    ball(b, 0.045, TRE, 0.055, 0.535, -0.475, 0, 0, 0, [1, 1.2, 0.5], 1);
    // Ei kartrulle og en lang hvitløksflette.
    dreid(
        b,
        [
            [0, 0],
            [0.028, 0],
            [0.028, 0.34],
            [0, 0.34],
        ],
        7,
        '#f3e2bd',
        0.15,
        0.62,
        -0.42,
        0,
        0,
        -0.35
    );
    for (let i = 0; i < antall(4); i++)
        ball(
            b,
            0.03,
            i % 2 ? '#fff6ea' : '#efe0d0',
            -0.2 + (i % 2) * 0.03,
            0.8 - i * 0.055,
            -0.475,
            0,
            0,
            0,
            [1, 0.9, 0.9],
            1
        );
    return b;
};
const ekornsekk = () => {
    const b = reimer(ny()),
        BARK = ['#7a5a42', '#6b4c36', '#8a6a4e'];
    // Stubben, med riller i barken og årringer på toppen.
    dreid(
        b,
        [
            [0.16, 0.12],
            [0.2, 0.13],
            [0.205, 0.2],
            [0.185, 0.35],
            [0.19, 0.52],
            [0.2, 0.58],
            [0.18, 0.592],
        ],
        GROV.paa ? 12 : 18,
        (x, _, z) => BARK[Math.abs(Math.floor(Math.atan2(x, z + 0.32) * 5)) % 3],
        0,
        0,
        -0.32
    );
    dreid(
        b,
        [
            [0, 0.594],
            [0.05, 0.594],
            [0.1, 0.593],
            [0.15, 0.592],
            [0.182, 0.59],
        ],
        16,
        (x, _, z) => (Math.floor(Math.hypot(x, z + 0.32) * 34) % 2 ? '#e8c994' : '#d3ab72'),
        0,
        0,
        -0.32
    );
    dreid(
        b,
        [
            [0, 0.115],
            [0.17, 0.12],
        ],
        10,
        '#d3ab72',
        0,
        0,
        -0.32
    );
    // Ei rund, grønn dør med messinghåndtak og et lite vindu.
    dreid(
        b,
        [
            [0, 0.02],
            [0.092, 0.018],
            [0.1, 0],
            [0.1, -0.02],
        ],
        14,
        (x, y, z) =>
            (Math.hypot(x, y - 0.34) > 0.086
                ? '#e8c994'
                : Math.floor((x + 1) * 30) % 2
                  ? '#4f8a4c'
                  : '#437a44') + (z > 9 ? '' : ''),
        0,
        0.34,
        -0.505,
        -Math.PI / 2
    );
    ball(b, 0.013, GULL, 0.055, 0.335, -0.532, 0, 0, 0, 1, 1);
    ball(b, 0.024, '#ffd777', 0, 0.38, -0.522, 0, 0, 0, [1, 1, 0.4], 1);
    // Kvist med blader, og sopp som har festet seg.
    slange(
        b,
        [
            [0.17, 0.42, -0.36],
            [0.27, 0.5, -0.38],
            [0.31, 0.6, -0.37],
        ],
        0.022,
        0.01,
        BARK[1],
        5,
        5
    );
    for (let i = 0; i < 4; i++)
        fjaer(
            b,
            [0.27 + i * 0.013, 0.5 + i * 0.033, -0.375],
            [i % 2 ? 1 : 0.2, 0.8, i % 2 ? -0.3 : 0.5],
            [0, 0.4, -1],
            0.1,
            0.032,
            i % 2 ? '#7fb257' : '#5f9a44',
            '#9bd062'
        );
    for (const [x, y, z, r] of [
        [-0.2, 0.3, -0.34, 0.06],
        [-0.195, 0.235, -0.38, 0.045],
        [-0.18, 0.4, -0.4, 0.04],
    ])
        ball(b, r, '#f0d8a8', x, y, z, 0, 0, 0, [1, 0.35, 1.1], 1);
    for (let i = 0; i < antall(6); i++)
        mose(
            b,
            Math.sin(i * 1.1) * 0.18,
            0.145,
            -0.32 + Math.cos(i * 1.1) * 0.18,
            0.045,
            i % 2 ? '#86b14a' : '#6f9a3f'
        );
    // Nøttene ekornet har samlet.
    for (let i = 0; i < 4; i++) {
        const x = 0.07 + (i % 2) * 0.05,
            z = -0.27 - Math.floor(i / 2) * 0.05;
        ball(b, 0.028, '#b9813f', x, 0.612, z, 0, 0, 0, [0.9, 1.1, 0.9], 1);
        ball(b, 0.026, '#7a5230', x, 0.632, z, 0, 0, 0, [1, 0.5, 1], 0);
    }
    return b;
};
/** Ekornet på stubben. Det hopper litt når du løper. */
const ekorn = () => {
    const b = ny(),
        R = '#c8622c',
        L = '#fff0dc';
    ball(b, 0.07, R, 0, 0.07, 0, -0.2, 0, 0, [0.85, 1.15, 0.9], 2);
    ball(b, 0.05, L, 0, 0.065, 0.032, -0.1, 0, 0, [0.75, 1.1, 0.7], 1);
    ball(b, 0.055, R, 0, 0.17, 0.028, 0, 0, 0, [0.95, 0.9, 1.05], 2);
    ball(b, 0.03, L, 0, 0.155, 0.066, 0, 0, 0, [1, 0.8, 0.9], 1);
    ball(b, 0.011, '#3a2020', 0, 0.166, 0.092, 0, 0, 0, 1, 0);
    for (const s of [-1, 1]) {
        lokk(b, 0.018, 0.06, R, s * 0.032, 0.205, 0.015, -0.1, 0, s * -0.2);
        ball(b, 0.012, '#1c1418', s * 0.035, 0.18, 0.07, 0, 0, 0, 1, 1);
        ball(b, 0.032, R, s * 0.045, 0.02, 0.03, 0, 0, 0, [0.8, 0.8, 1.4], 1);
        slange(
            b,
            [
                [s * 0.05, 0.12, 0.03],
                [s * 0.05, 0.09, 0.075],
                [s * 0.015, 0.1, 0.085],
            ],
            0.014,
            0.011,
            R,
            4,
            4
        );
    }
    ball(b, 0.026, '#b9813f', 0, 0.108, 0.09, 0, 0, 0, [0.9, 1.1, 0.9], 1);
    // Halen er større enn ekornet.
    const k = new T.CatmullRomCurve3(
        [
            [0, 0.02, -0.05],
            [0, 0.06, -0.14],
            [0, 0.2, -0.15],
            [0, 0.31, -0.1],
            [0, 0.33, -0.18],
        ].map((v) => new T.Vector3(...(v as V3)))
    );
    for (let i = 0; i <= antall(9, 0.6); i++) {
        const t = i / antall(9, 0.6),
            q = k.getPoint(t);
        ball(
            b,
            0.03 + 0.04 * Math.sin(t * Math.PI * 0.85),
            i % 2 ? '#d9773a' : R,
            q.x,
            q.y,
            q.z,
            0,
            0,
            0,
            [0.9, 1.1, 1.1],
            1
        );
    }
    return b;
};
const mosesekk = () => {
    const b = reimer(ny(), '#6b5138'),
        G = ['#6f9a3f', '#86b14a', '#5d8538', '#97bd55'];
    ball(b, 0.24, '#6b7a3a', 0, 0.36, -0.31, 0, 0, 0, [0.92, 1.05, 0.72], 2);
    for (let i = 0; i < antall(34, 0.55); i++) {
        const h = 1 - ((i + 0.5) / 34) * 1.8,
            a = i * 2.4,
            q = Math.sqrt(Math.max(0, 1 - h * h)),
            z = Math.cos(a) * q;
        if (z > 0.5) continue;
        ball(
            b,
            0.062 + tilf() * 0.02,
            G[i % 4],
            Math.sin(a) * q * 0.2,
            0.36 + h * 0.235,
            -0.31 + z * 0.155,
            0,
            a,
            0,
            [1, 0.85, 0.9],
            1
        );
    }
    // Vidjer holder den sammen, med en pinne til knapp.
    for (const y of [0.29, 0.45])
        ring(b, 0.232, 0.012, '#7a5a3c', TAU, 16, 0, y, -0.31, Math.PI / 2, 0, 0, [1, 0.8, 1]);
    stang(b, [-0.04, 0.45, -0.5], [0.04, 0.46, -0.5], 0.014, 0.012, '#8a6a4e', 5);
    for (const [x, z, vx, vz, l] of [
        [-0.1, -0.33, -0.7, -0.4, 0.3],
        [0.08, -0.36, 0.6, -0.7, 0.32],
        [0.0, -0.28, -0.1, 0.0, 0.26],
        [0.13, -0.27, 1, 0.1, 0.26],
        [-0.02, -0.42, 0, -1, 0.28],
    ])
        bregne(b, [x, 0.58, z], [vx, 1.3, vz], l);
    sopp(b, -0.05, 0.585, -0.4, 0.13, '#e0a24a', '', -0.2, 0.1);
    sopp(b, 0.16, 0.5, -0.43, 0.1, '#d2402f', '#fff6e6', -0.7, -0.6);
    sopp(b, -0.19, 0.42, -0.42, 0.08, '#e0a24a', '', -0.6, 0.9);
    for (let i = 0; i < antall(7); i++) {
        const a = Math.PI + (i / 6 - 0.5) * 2.6,
            y = 0.24 + ((i * 0.37) % 1) * 0.3;
        blomst(
            b,
            [Math.sin(a) * 0.225, y, -0.31 + Math.cos(a) * 0.19],
            [Math.sin(a), 0.2, Math.cos(a)],
            0.03,
            5,
            i % 2 ? '#fff6fb' : '#bfa8ff'
        );
    }
    return b;
};

/* ---------- våpnene ---------- */
const grep = (b: Bygg, r = 0.034, f = LAER2) => {
    for (let i = 0; i < antall(5); i++)
        ring(b, r, 0.01, i % 2 ? f : LAER, TAU, 7, 0, 0, -0.09 + i * 0.045);
    return b;
};
const tannstikker = () => {
    const b = ny();
    // Ei hel gran med greinstumper. Rota er spisset, for den har vært brukt.
    slange(
        b,
        [
            [0, 0, -0.34],
            [0, 0.0, -0.2],
            [0.012, 0.01, 0.2],
            [0, 0, 0.7],
        ],
        0.036,
        0.026,
        (_, __, z) => (Math.sin(z * 60) > 0.55 ? '#6b4a34' : '#84604a'),
        10,
        7
    );
    dreid(
        b,
        [
            [0, -0.14],
            [0.02, -0.07],
            [0.037, 0],
        ],
        7,
        '#f0d8a8',
        0,
        0,
        -0.33,
        Math.PI / 2
    );
    for (let i = 0; i < antall(8, 0.7); i++) {
        const a = i * 2.4,
            z = 0.12 + i * 0.062;
        stang(
            b,
            [0, 0, z],
            [Math.sin(a) * 0.1, Math.cos(a) * 0.1, z + 0.045],
            0.011,
            0.005,
            '#6b4a34',
            4
        );
        if (i > 2)
            fjaer(
                b,
                [Math.sin(a) * 0.08, Math.cos(a) * 0.08, z + 0.035],
                [Math.sin(a), Math.cos(a), 0.7],
                [0, 0, 1],
                0.09,
                0.026,
                '#4d8a4c',
                '#5d9a55'
            );
    }
    // Baret øverst: lag på lag, bygd liggende.
    const lag = GROV.paa ? 4 : 6,
        n = GROV.paa ? 6 : 9;
    for (let i = 0; i < lag; i++) {
        const z = 0.56 + i * 0.115,
            r = 0.27 * (1 - (i / lag) * 0.8);
        for (let k = 0; k < n; k++) {
            const a = (k / n) * TAU + i * 0.9;
            fjaer(
                b,
                [Math.sin(a) * 0.01, Math.cos(a) * 0.01, z + 0.05],
                [Math.sin(a), Math.cos(a), -0.32],
                [0, 0, 1],
                r,
                r * 0.3,
                (k + i) % 2 ? '#38703f' : '#2f5f3a',
                '#5d9a55',
                0.15,
                0.2
            );
        }
        b.legg(new T.ConeGeometry(r * 0.5, 0.17, 7), '#2f5f3a', 0, 0, z + 0.06, Math.PI / 2);
    }
    lokk(b, 0.018, 0.12, '#7fb257', 0, 0, 1.22, Math.PI / 2);
    // Ei kongle og litt trollskjegg henger igjen.
    ball(b, 0.03, '#a8703a', 0.13, -0.12, 0.66, 0.4, 0, 0, [0.8, 0.8, 1.8], 1);
    for (let i = 0; i < 4; i++)
        fjaer(b, [-0.05 + i * 0.03, -0.1, 0.52], [0, -1, -0.2], [0, 0, 1], 0.15, 0.012, '#d9d2c4');
    return grep(b, 0.042);
};
const trollkolle = () => {
    const b = ny();
    slange(
        b,
        [
            [0, 0, -0.2],
            [0, 0.015, 0.12],
            [0.01, -0.01, 0.42],
            [0, 0, 0.62],
        ],
        0.034,
        0.075,
        (x, y, z) => (Math.sin(z * 40 + Math.atan2(y, x) * 3) > 0.4 ? '#6b4a34' : '#80593c'),
        9,
        8
    );
    // Hodet er ei rot med ei stein som har grodd fast.
    ball(b, 0.165, '#7a5438', 0, 0, 0.74, 0, 0, 0, [1, 1.05, 1.2], 2);
    for (let i = 0; i < antall(9, 0.7); i++) {
        const a = i * 2.4,
            h = 0.62 + (i / 9) * 0.27;
        ball(
            b,
            0.058 + tilf() * 0.026,
            i % 2 ? '#8a6244' : '#6b4a34',
            Math.sin(a) * 0.14,
            Math.cos(a) * 0.145,
            h,
            0,
            0,
            0,
            1,
            1
        );
    }
    stein(b, 0.03, 0.1, 0.82, 0.105, '#a29bb3', [1, 1, 1]);
    stein(b, -0.09, -0.07, 0.84, 0.08, '#8d86a0', [1, 1, 1]);
    // To jernband og lange spiker.
    for (const [z, r] of [
        [0.6, 0.128],
        [0.71, 0.178],
    ])
        ring(b, r, 0.018, JERN, TAU, 14, 0, 0, z, 0, 0, 0, [1, 1.04, 1.5]);
    for (let i = 0; i < antall(7, 0.7); i++) {
        const a = (i / antall(7, 0.7)) * TAU + 0.3;
        lokk(
            b,
            0.022,
            0.12,
            '#b9bfce',
            Math.sin(a) * 0.165,
            Math.cos(a) * 0.17,
            0.71 + (i % 2) * 0.08,
            0,
            0,
            0,
            0.001
        );
        stang(
            b,
            [Math.sin(a) * 0.15, Math.cos(a) * 0.155, 0.71 + (i % 2) * 0.08],
            [Math.sin(a) * 0.28, Math.cos(a) * 0.285, 0.72 + (i % 2) * 0.09],
            0.022,
            0.002,
            '#b9bfce',
            5
        );
    }
    mose(b, 0.0, 0.17, 0.68, 0.05);
    ring(b, 0.03, 0.008, TAUFARGE, TAU, 8, 0, -0.03, -0.21, Math.PI / 2);
    return grep(b, 0.044);
};
const dryppstein = () => {
    const b = ny();
    // Stein som har rent: ring på ring, og en blank dråpe ytterst.
    const p: [number, number][] = [];
    for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        p.push([
            0.026 +
                0.105 *
                    Math.pow(Math.sin(Math.min(1, t * 1.45 + 0.12) * Math.PI * 0.62), 2) *
                    (1 - t * 0.75) +
                (i % 2) * 0.01,
            0.1 + t * 0.84,
        ]);
    }
    p.push([0, 0.98]);
    dreid(
        b,
        p,
        11,
        (_, __, z) =>
            Math.floor(z * 14) % 3 === 0
                ? '#d9cfe0'
                : Math.floor(z * 14) % 3 === 1
                  ? '#b9aecb'
                  : '#cabfd6',
        0,
        0,
        0,
        Math.PI / 2
    );
    stang(b, [0, 0, -0.17], [0, 0, 0.14], 0.03, 0.034, '#8d86a0', 8);
    for (let i = 0; i < antall(5, 0.7); i++) {
        const a = i * 1.26;
        stang(
            b,
            [Math.sin(a) * 0.075, Math.cos(a) * 0.075, 0.24],
            [Math.sin(a) * 0.115, Math.cos(a) * 0.115, 0.46 + (i % 3) * 0.08],
            0.032,
            0.004,
            i % 2 ? '#d9cfe0' : '#b9aecb',
            5
        );
    }
    ball(b, 0.024, '*#a9eaff', 0, 0, 0.99, 0, 0, 0, [1, 1, 1.4], 1);
    for (const [x, y, z] of [
        [0.09, 0.03, 0.42],
        [-0.07, 0.06, 0.52],
        [0.02, -0.085, 0.6],
    ])
        ball(b, 0.014, '*#a9eaff', x, y, z, 0, 0, 0, [1, 1, 1.5], 0);
    return grep(b, 0.04);
};
const rubinkolle = () => {
    const b = ny();
    slange(
        b,
        [
            [0, 0, -0.18],
            [0, 0.01, 0.2],
            [0, 0, 0.62],
        ],
        0.03,
        0.034,
        '#4a3040',
        6,
        7
    );
    for (const z of [0.16, 0.5]) ring(b, 0.044, 0.012, GULL, TAU, 10, 0, 0, z);
    slange(
        b,
        [
            [0.034, 0, 0.17],
            [0, 0.036, 0.26],
            [-0.036, 0, 0.35],
            [0, -0.036, 0.43],
            [0.036, 0, 0.49],
        ],
        0.008,
        0.008,
        GULL,
        12,
        4
    );
    // Klør av gull holder en klynge av rubiner.
    dreid(
        b,
        [
            [0.034, 0],
            [0.08, 0.05],
            [0.095, 0.09],
            [0.075, 0.1],
        ],
        10,
        GULL2,
        0,
        0,
        0.53,
        Math.PI / 2
    );
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        slange(
            b,
            [
                [Math.sin(a) * 0.08, Math.cos(a) * 0.08, 0.6],
                [Math.sin(a) * 0.15, Math.cos(a) * 0.15, 0.68],
                [Math.sin(a) * 0.11, Math.cos(a) * 0.11, 0.8],
            ],
            0.018,
            0.005,
            GULL,
            6,
            5
        );
    }
    const g = (r: number, h: number, a: number, ut: number, f: string) => {
        const v = new T.Vector3(Math.sin(a) * ut, Math.cos(a) * ut, 1).normalize(),
            e = new T.Euler().setFromQuaternion(
                new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v),
                'YXZ'
            );
        b.legg(
            new T.CylinderGeometry(r * 0.85, r * 0.6, h, 6).translate(0, h / 2, 0),
            f,
            0,
            0,
            0.6,
            e.x,
            e.y,
            e.z
        );
        b.legg(
            new T.ConeGeometry(r * 0.85, r * 1.5, 6).translate(0, h + r * 0.75, 0),
            '*#ff8a96',
            0,
            0,
            0.6,
            e.x,
            e.y,
            e.z
        );
    };
    g(0.075, 0.26, 0, 0, '*#e0344a');
    for (let i = 0; i < antall(8, 0.75); i++)
        g(
            0.044 + (i % 3) * 0.007,
            0.15 + (i % 2) * 0.05,
            i * 2.4,
            i % 2 ? 0.75 : 0.45,
            ['*#c8243c', '*#e0344a', '*#b01c3a'][i % 3]
        );
    ball(b, 0.036, '*#e0344a', 0, 0, -0.2, 0, 0, 0, 1, 1);
    return grep(b, 0.038, '#6b2a3a');
};
const istapp = () => {
    const b = ny();
    // Bladet er en istapp med kanter. Den er tykk ved hånda og spiss ytterst.
    const lag = (
        r: number,
        l: number,
        x: number,
        y: number,
        z: number,
        f: string,
        topp: string
    ) => {
        const g = new T.ConeGeometry(r, l, 5, 5).translate(0, l / 2, 0),
            p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const h = p.getY(i) / l,
                m = 1 + 0.16 * Math.sin(h * 22);
            p.setXYZ(i, p.getX(i) * m, p.getY(i), p.getZ(i) * m * 0.62);
        }
        g.computeVertexNormals();
        b.legg(g, (_, __, q) => (q > z + l * 0.72 ? topp : f), x, y, z, Math.PI / 2);
    };
    lag(0.085, 0.92, 0, 0, 0.12, '#bfe9f8', '*#f2fdff');
    lag(0.05, 0.5, 0.055, 0.02, 0.13, '#9fd8f0', '*#dff6ff');
    lag(0.045, 0.38, -0.06, -0.015, 0.13, '#d8f3fd', '*#f2fdff');
    for (let i = 0; i < antall(5); i++)
        ball(b, 0.011, '#ffffff', (tilf() - 0.5) * 0.06, 0.036, 0.25 + i * 0.1, 0, 0, 0, 1, 0);
    // Parerplata er snø som har frosset, og små tapper henger ned fra den.
    for (let i = 0; i < antall(7, 0.8); i++)
        ball(
            b,
            0.046 - Math.abs(i - 3) * 0.004,
            i % 2 ? '#ffffff' : '#e2f3fd',
            (i - 3) * 0.048,
            0,
            0.1 - Math.abs(i - 3) * 0.008,
            0,
            0,
            0,
            [1, 0.9, 0.9],
            1
        );
    for (let i = 0; i < antall(5); i++)
        stang(
            b,
            [(i - 2) * 0.06, -0.02, 0.1],
            [(i - 2) * 0.062, -0.09 - (i % 2) * 0.03, 0.1],
            0.012,
            0.002,
            '#dff6ff',
            4
        );
    stang(b, [0, 0, -0.16], [0, 0, 0.1], 0.027, 0.027, '#4f6f9a', 7);
    ball(b, 0.036, '*#bff0ff', 0, 0, -0.18, 0, 0, 0, 1, 1);
    return grep(b, 0.034, '#3a5378');
};
const hvalribbein = () => {
    const b = ny();
    // En buet rygg av bein, brei på midten, med risset mønster.
    const n = GROV.paa ? 7 : 12,
        midt = (t: number): V3 => [0, 0.2 * Math.sin(t * Math.PI * 0.62) - 0.02, 0.1 + t * 0.95],
        br = (t: number) => 0.055 + 0.035 * Math.sin(t * Math.PI * 0.8) - 0.075 * Math.pow(t, 5),
        egg: number[] = [],
        side: number[] = [];
    for (let i = 0; i < n; i++) {
        const a = i / n,
            c = (i + 1) / n,
            [, y0, z0] = midt(a),
            [, y1, z1] = midt(c),
            q = (y: number, z: number, u: number, w: number): V3 => [w, y + u, z];
        for (const s of [-1, 1]) {
            const p0 = q(y0, z0, br(a), s * 0.016),
                p1 = q(y1, z1, br(c), s * 0.016 * (1 - c * 0.5)),
                m0 = q(y0, z0, 0, s * 0.026),
                m1 = q(y1, z1, 0, s * 0.026 * (1 - c * 0.4)),
                e0 = q(y0, z0, -br(a), 0),
                e1 = q(y1, z1, -br(c), 0);
            const flate = (a0: V3, b0: V3, c0: V3, d0: V3) =>
                s > 0
                    ? [...a0, ...b0, ...c0, ...a0, ...c0, ...d0]
                    : [...a0, ...c0, ...b0, ...a0, ...d0, ...c0];
            side.push(...flate(p0, p1, m1, m0));
            egg.push(...flate(m0, m1, e1, e0));
            if (s > 0)
                side.push(
                    ...p0,
                    ...q(y0, z0, br(a), -0.016),
                    ...p1,
                    ...p1,
                    ...q(y0, z0, br(a), -0.016),
                    ...q(y1, z1, br(c), -0.016 * (1 - c * 0.5))
                );
        }
    }
    const g = (p: number[]) => {
        const k = new T.BufferGeometry();
        k.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        k.computeVertexNormals();
        return k;
    };
    b.legg(g(side), (_, __, z) => (Math.sin(z * 30) > 0.8 ? '#d9cbac' : '#eee2ca'));
    b.legg(g(egg), '#fffaf0');
    // Bølger risset inn og fylt med tjære.
    for (let i = 1; i < antall(8, 0.6); i++) {
        const [, y, z] = midt(i / 8.6);
        for (const s of [-1, 1])
            ring(
                b,
                0.022,
                0.0045,
                '#3f6f8a',
                Math.PI * 1.25,
                7,
                s * 0.0255,
                y + 0.02,
                z,
                0,
                Math.PI / 2,
                0.4
            );
    }
    stang(b, [0, 0, -0.17], [0, 0, 0.13], 0.028, 0.032, '#d9cbac', 7);
    for (let i = 0; i < antall(8); i++)
        ring(b, 0.036, 0.011, i % 3 ? TAUFARGE : '#3f6f8a', TAU, 8, 0, 0, -0.12 + i * 0.03);
    // En snor med skjell og ei perle.
    slange(
        b,
        [
            [0, 0, -0.17],
            [0.03, -0.07, -0.2],
            [0.02, -0.15, -0.18],
        ],
        0.006,
        0.006,
        TAUFARGE,
        5,
        3
    );
    ball(b, 0.024, '#ff9f8a', 0.02, -0.165, -0.18, 0, 0, 0, [1, 1, 0.5], 1);
    return ball(b, 0.016, '*#e6fbff', 0.03, -0.075, -0.2, 0, 0, 0, 1, 1);
};

/* ---------- det som følger etter deg ---------- */
const holme = () => {
    const b = ny();
    // Stein under, spiss og kantete. Røtter henger ned, og gresset bugner over kanten.
    const g = new T.ConeGeometry(0.2, 0.3, 9, 3).rotateX(Math.PI).translate(0, -0.15, 0),
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getX(i), p.getZ(i)),
            m = 1 + 0.18 * Math.sin(a * 3 + p.getY(i) * 20);
        p.setXYZ(i, p.getX(i) * m, p.getY(i), p.getZ(i) * m);
    }
    g.computeVertexNormals();
    b.legg(g, (_, y) => (y > -0.06 ? '#8a6244' : Math.sin(y * 60) > 0 ? '#8d86a0' : '#a29bb3'));
    dreid(
        b,
        [
            [0.18, -0.03],
            [0.225, -0.01],
            [0.23, 0.012],
            [0.17, 0.035],
            [0.08, 0.055],
            [0, 0.06],
        ],
        13,
        (x, y, z) => (y < 0 ? '#5d8538' : Math.sin(x * 50 + z * 37) > 0.3 ? '#8cc05a' : '#79b04a')
    );
    gran(b, -0.06, 0.05, -0.05, 0.33);
    gran(b, 0.05, 0.05, -0.1, 0.2);
    gran(b, -0.13, 0.035, 0.03, 0.15);
    // Et tjern med en foss som renner over kanten.
    ball(b, 0.075, '#6fc4de', 0.09, 0.04, 0.05, 0, 0, 0, [1.1, 0.18, 0.9], 1);
    toy(
        b,
        3,
        7,
        (u, v) => {
            const s = v < 0.25 ? v / 0.25 : 1;
            return [
                0.09 + (u - 0.5) * 0.055 + s * 0.03,
                0.05 - Math.max(0, v - 0.25) * 0.48 - s * 0.012,
                0.1 + s * 0.115 + Math.max(0, v - 0.25) * 0.05,
            ];
        },
        (x, y) => (Math.sin(x * 260) > 0.2 || y < -0.2 ? '#ffffff' : '#a9e0f0')
    );
    for (let i = 0; i < 4; i++)
        ball(
            b,
            0.02 + tilf() * 0.012,
            '#f4fbff',
            0.12 + (i - 1.5) * 0.022,
            -0.31 - (i % 2) * 0.02,
            0.25,
            0,
            0,
            0,
            1,
            1
        );
    // Et lite hus med lys i.
    b.boks(0.062, 0.05, 0.05, '#b8402f', 0.02, 0.08, 0.06, 0, 0.3);
    b.gavl(0.075, 0.066, 0.035, '#5a4030', 0.02, 0.105, 0.06, 0.3);
    b.boks(0.018, 0.018, 0.01, '#ffd777', 0.027, 0.085, 0.085, 0, 0.3);
    for (let i = 0; i < antall(5); i++) {
        const a = i * 1.3 + 0.4;
        slange(
            b,
            [
                [Math.sin(a) * 0.17, -0.04, Math.cos(a) * 0.17],
                [Math.sin(a) * 0.19, -0.12, Math.cos(a) * 0.19],
                [Math.sin(a) * 0.15, -0.21 - (i % 2) * 0.05, Math.cos(a) * 0.15],
            ],
            0.01,
            0.003,
            '#6b4a34',
            4,
            4
        );
    }
    return b;
};
const lykt = () => {
    const b = ny();
    dreid(
        b,
        [
            [0, -0.16],
            [0.1, -0.16],
            [0.115, -0.135],
            [0.09, -0.115],
            [0.085, -0.11],
        ],
        6,
        JERN
    );
    dreid(
        b,
        [
            [0.07, -0.12],
            [0.086, -0.075],
            [0.087, -0.02],
            [0.086, 0.04],
            [0.07, 0.09],
        ],
        6,
        // Flammen bor nederst i glasset, så det er lysest der.
        (_, y) => (y < -0.1 ? '*#ff9a2c' : y < 0.02 ? '*#ffc24d' : '*#f08a26')
    );
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        stang(
            b,
            [Math.sin(a) * 0.092, -0.12, Math.cos(a) * 0.092],
            [Math.sin(a) * 0.092, 0.095, Math.cos(a) * 0.092],
            0.009,
            0.009,
            JERN,
            4
        );
    }
    dreid(
        b,
        [
            [0.125, 0.085],
            [0.13, 0.1],
            [0.08, 0.145],
            [0.035, 0.175],
            [0.03, 0.2],
            [0, 0.205],
        ],
        6,
        '#565b6d'
    );
    ring(b, 0.045, 0.009, GULL, TAU, 12, 0, 0.245, 0);
    // Hjerter skåret i jernet: noen har vært glad i den.
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.52;
        for (const s of [-1, 1])
            ball(
                b,
                0.015,
                GULL,
                Math.sin(a) * 0.107 + Math.cos(a) * s * 0.01,
                0.122,
                Math.cos(a) * 0.107 - Math.sin(a) * s * 0.01,
                0,
                0,
                0,
                1,
                0
            );
    }
    for (let i = 0; i < antall(5, 0.6); i++)
        ring(
            b,
            0.018,
            0.005,
            '#8d93a3',
            TAU,
            7,
            0,
            -0.18 - i * 0.026,
            0,
            0,
            i % 2 ? Math.PI / 2 : 0
        );
    return b;
};
const blaalys = () => {
    const b = ny();
    lokk(b, 0.13, 0.34, '*#3f7ff0', 0, -0.06, 0, 0, 0, 0.06);
    lokk(b, 0.1, 0.25, '*#7fc4ff', 0, -0.055, 0.03);
    lokk(b, 0.066, 0.15, '*#e6f8ff', 0, -0.05, 0.062);
    for (const [x, z, h, r] of [
        [0.085, -0.03, 0.17, -0.4],
        [-0.09, -0.02, 0.2, 0.42],
        [0.02, -0.09, 0.22, -0.1],
    ])
        lokk(b, 0.05, h, '*#4f94f5', x, -0.05, z, 0, 0, r);
    // Fjeset er lite og litt lurt.
    for (const s of [-1, 1])
        ball(b, 0.017, '#14204a', s * 0.036, 0.01, 0.123, 0, 0, s * 0.3, [1, 1.5, 0.6], 1);
    ring(b, 0.02, 0.005, '#14204a', Math.PI * 0.8, 6, 0.006, -0.022, 0.126, 0, 0, Math.PI + 0.45);
    return b;
};
const skyunge = () => {
    const b = ny();
    for (const [x, y, z, r, f] of [
        [0, 0, 0, 0.15, '#ffffff'],
        [0.14, -0.02, -0.01, 0.105, '#f4f9ff'],
        [-0.14, -0.015, 0, 0.115, '#fbfdff'],
        [0.06, 0.09, -0.02, 0.115, '#ffffff'],
        [-0.07, 0.085, -0.03, 0.1, '#ffffff'],
        [0.23, -0.045, -0.01, 0.062, '#eaf2fc'],
        [-0.235, -0.05, -0.01, 0.068, '#eef5fd'],
        [0, 0.02, -0.1, 0.12, '#eaf2fc'],
    ] as [number, number, number, number, string][])
        ball(b, r, f, x, y, z, 0, 0, 0, [1, 0.86, 0.9], 2);
    for (const s of [-1, 1]) {
        ball(b, 0.017, '#33364f', s * 0.05, 0.015, 0.133, 0, 0, 0, [1, 1.35, 0.6], 1);
        ball(b, 0.006, '#ffffff', s * 0.05 + 0.006, 0.027, 0.143, 0, 0, 0, 1, 0);
        ball(b, 0.024, '#ffb3bf', s * 0.092, -0.025, 0.118, 0, s * 0.5, 0, [1.1, 0.7, 0.4], 1);
        stang(b, [s * 0.034, 0.054, 0.136], [s * 0.066, 0.045, 0.132], 0.005, 0.005, '#33364f', 3);
    }
    ball(b, 0.012, '#33364f', 0, -0.02, 0.139, 0, 0, 0, [1.2, 0.7, 0.5], 1);
    return b;
};
/** Dråpene under skyen. De faller om igjen og om igjen. */
const skydraape = () => lokk(ny(), 0.013, 0.042, '*#8fd6f5', 0, 0, 0);
const frosk = () => {
    const b = ny(),
        G = '#6fae3f',
        G2 = '#5a9434',
        L = '#e8f0b8';
    ball(b, 0.12, G, 0, 0.1, -0.02, -0.35, 0, 0, [1.02, 0.78, 1.12], 2);
    ball(b, 0.1, L, 0, 0.082, 0.028, -0.3, 0, 0, [0.95, 0.75, 1.0], 2);
    ball(b, 0.09, G, 0, 0.165, 0.055, 0, 0, 0, [1.2, 0.7, 0.95], 2);
    ring(
        b,
        0.072,
        0.006,
        '#3f6a28',
        Math.PI * 0.9,
        10,
        0,
        0.17,
        0.078,
        Math.PI / 2 - 0.05,
        0,
        0.16
    );
    for (let i = 0; i < 6; i++)
        ball(
            b,
            0.018,
            G2,
            Math.sin(i * 2.4) * 0.07,
            0.17 - i * 0.004,
            -0.06 - (i % 3) * 0.03,
            0,
            0,
            0,
            [1, 0.6, 1],
            0
        );
    for (const s of [-1, 1]) {
        ball(b, 0.038, G, s * 0.06, 0.215, 0.05, 0, 0, 0, 1, 1);
        ball(b, 0.029, '#fff8dc', s * 0.066, 0.221, 0.068, 0, 0, 0, [1, 1, 0.8], 1);
        ball(b, 0.015, '#1c1a18', s * 0.068, 0.221, 0.087, 0, 0, 0, [1.4, 0.9, 0.6], 1);
        ball(b, 0.055, G2, s * 0.115, 0.055, -0.045, 0.3, s * 0.4, 0, [0.62, 0.8, 1.4], 1);
        for (let i = -1; i < 2; i++)
            stang(
                b,
                [s * 0.12, 0.012, 0.01],
                [s * 0.14 + i * 0.026, 0.008, 0.085 - Math.abs(i) * 0.012],
                0.014,
                0.01,
                G,
                4
            );
        slange(
            b,
            [
                [s * 0.075, 0.085, 0.07],
                [s * 0.092, 0.04, 0.095],
                [s * 0.085, 0.01, 0.115],
            ],
            0.02,
            0.014,
            G,
            4,
            5
        );
        for (let i = -1; i < 2; i++)
            stang(
                b,
                [s * 0.085, 0.01, 0.115],
                [s * 0.085 + i * 0.02, 0.007, 0.15],
                0.008,
                0.008,
                G,
                3
            );
    }
    // Krona sitter litt på skeive.
    dreid(
        b,
        [
            [0.042, 0],
            [0.046, 0.022],
            [0.04, 0.022],
            [0.036, 0],
        ],
        10,
        GULL,
        0.012,
        0.236,
        0.03,
        0.05,
        0,
        -0.18
    );
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        b.legg(
            new T.ConeGeometry(0.016, 0.036, 4),
            GULL,
            0.016 + Math.sin(a) * 0.042,
            0.273 - Math.sin(a) * 0.008,
            0.032 + Math.cos(a) * 0.042,
            0,
            a,
            -0.18
        );
    }
    return ball(b, 0.01, '*#e0344a', 0.014, 0.25, 0.076, 0, 0, 0, 1, 0);
};
const ravnunge = () => {
    const b = ny(),
        S = ['#34323f', '#403d4e', '#2a2833'];
    ball(b, 0.1, S[0], 0, 0, 0, 0, 0, 0, [1, 1.02, 1.05], 2);
    ball(b, 0.078, S[1], 0, 0.115, 0.042, 0, 0, 0, 1, 2);
    // Dun til alle kanter.
    for (let i = 0; i < antall(34, 0.45); i++) {
        const h = 1 - ((i + 0.5) / 34) * 1.9,
            a = i * 2.4,
            q = Math.sqrt(Math.max(0, 1 - h * h)),
            x = Math.sin(a) * q,
            z = Math.cos(a) * q;
        if (z > 0.75) continue;
        fjaer(
            b,
            [x * 0.085, h * 0.088, z * 0.09],
            [x, h - 0.35, z - 0.2],
            [x, h + 0.4, z],
            0.055,
            0.017,
            S[i % 3],
            '#56526a'
        );
    }
    for (let i = 0; i < 5; i++)
        fjaer(
            b,
            [(i - 2) * 0.014, 0.18, 0.03],
            [(i - 2) * 0.35, 1, -0.3],
            [0, 0, 1],
            0.05 + (i % 2) * 0.02,
            0.008,
            '#56526a'
        );
    // Nebbet er for stort, og gapet er rødt.
    lokk(b, 0.038, 0.105, '#5c5a68', 0, 0.118, 0.1, Math.PI / 2 - 0.12, 0, 0, [0.95, 1, 0.7]);
    lokk(b, 0.032, 0.08, '#4a4856', 0, 0.088, 0.098, Math.PI / 2 + 0.22, 0, 0, [0.9, 1, 0.5]);
    ball(b, 0.022, '#e8574a', 0, 0.1, 0.115, 0, 0, 0, [1, 0.45, 1.2], 1);
    for (const s of [-1, 1]) {
        ball(b, 0.021, '#dff0f8', s * 0.046, 0.142, 0.095, 0, 0, 0, 1, 1);
        ball(b, 0.012, '#1a1820', s * 0.05, 0.143, 0.11, 0, 0, 0, 1, 1);
        slange(
            b,
            [
                [s * 0.035, -0.085, 0.01],
                [s * 0.04, -0.13, -0.01],
                [s * 0.04, -0.14, 0.03],
            ],
            0.008,
            0.006,
            '#6b6a78',
            4,
            3
        );
    }
    for (let i = 0; i < 3; i++)
        fjaer(
            b,
            [(i - 1) * 0.02, -0.03, -0.09],
            [(i - 1) * 0.3, -0.1, -1],
            [0, 1, 0],
            0.1,
            0.022,
            S[i % 3]
        );
    return b;
};
/** En vinge til ravnungen. Roten er i nullpunktet, og den peker mot +x. */
const ravneving = () => {
    const b = ny();
    for (let i = 0; i < antall(6, 0.7); i++) {
        const t = i / 5;
        fjaer(
            b,
            [0.02 + t * 0.1, 0.01, 0.015 - t * 0.02],
            [0.35 + t * 1.1, 0, -1 + t * 0.85],
            [0, 1, 0],
            0.15 + t * 0.03,
            0.03,
            i % 2 ? '#34323f' : '#403d4e',
            '#4b5a86',
            0.05
        );
    }
    slange(
        b,
        [
            [0, 0, 0],
            [0.08, 0.012, 0.02],
            [0.15, 0, 0],
        ],
        0.022,
        0.012,
        '#34323f',
        5,
        5
    );
    return b;
};
const ORM = '#4fa8a0',
    ORM2 = '#3f8f90';
/** Hodet til ormungen, med store øyne og finner som ører. */
const ormhode = () => {
    const b = ny();
    ball(b, 0.1, ORM, 0, 0.01, 0, 0, 0, 0, [0.95, 0.9, 1.05], 2);
    ball(b, 0.072, ORM, 0, -0.012, 0.085, 0, 0, 0, [1, 0.72, 1.05], 2);
    ball(b, 0.062, '#e8f0c8', 0, -0.038, 0.07, 0, 0, 0, [1, 0.6, 1.2], 1);
    for (const s of [-1, 1]) {
        ball(b, 0.036, '#fffef0', s * 0.056, 0.052, 0.062, 0, 0, 0, [0.9, 1.05, 0.8], 2);
        ball(b, 0.021, '#1a2a38', s * 0.061, 0.052, 0.085, 0, 0, 0, [1, 1.2, 0.6], 1);
        ball(b, 0.007, '#ffffff', s * 0.055, 0.064, 0.097, 0, 0, 0, 1, 0);
        ball(b, 0.009, '#2a5f64', s * 0.02, 0.008, 0.158, 0, 0, 0, 1, 0);
        for (let i = 0; i < 3; i++)
            fjaer(
                b,
                [s * 0.085, 0.03 - i * 0.018, -0.02],
                [s, 0.65 - i * 0.55, -0.6],
                [0, 0.3, 1],
                0.13 - i * 0.015,
                0.034,
                '#ff9f7a',
                '#ffd0a8',
                0.1
            );
        slange(
            b,
            [
                [s * 0.03, 0.09, 0],
                [s * 0.05, 0.15, -0.02],
                [s * 0.04, 0.19, -0.06],
            ],
            0.013,
            0.007,
            '#ffd0a8',
            5,
            4
        );
    }
    for (let i = 0; i < 4; i++)
        fjaer(
            b,
            [0, 0.09 - i * 0.004, 0.02 - i * 0.035],
            [0, 1, -0.6],
            [1, 0, 0],
            0.07,
            0.022,
            '#ff9f7a',
            '#ffd0a8',
            0,
            0
        );
    return b;
};
const ormledd = () => {
    const b = ny();
    ball(b, 0.082, ORM, 0, 0, 0, 0, 0, 0, [0.95, 0.95, 1.12], 2);
    ball(b, 0.07, '#e8f0c8', 0, -0.026, 0, 0, 0, 0, [0.9, 0.85, 1.12], 1);
    ball(b, 0.03, ORM2, 0, 0.062, 0.02, 0, 0, 0, [1.4, 0.6, 1.2], 1);
    for (let i = 0; i < 2; i++)
        fjaer(
            b,
            [0, 0.07, 0.03 - i * 0.05],
            [0, 1, -0.7],
            [1, 0, 0],
            0.075,
            0.026,
            '#ff9f7a',
            '#ffd0a8',
            0,
            0
        );
    return b;
};
const ormhale = () => {
    const b = ny();
    lokk(b, 0.066, 0.2, ORM, 0, 0, 0.02, -Math.PI / 2);
    for (const s of [-1, 1])
        fjaer(
            b,
            [0, 0, -0.16],
            [s * 0.7, 0, -1],
            [0, 1, 0],
            0.13,
            0.042,
            '#ff9f7a',
            '#ffd0a8',
            0,
            0.1
        );
    return b;
};
/** Luren: ropene kommer ut av den når du får dem. */
const lur = () => {
    const b = ny();
    slange(
        b,
        [
            [0, 0, -0.42],
            [0, 0.02, 0],
            [0, 0.06, 0.34],
        ],
        0.022,
        0.055,
        (_, __, z) =>
            Math.floor(z * 34) % 4 === 0
                ? '#6b4a34'
                : Math.floor(z * 34) % 2
                  ? '#f3e6cc'
                  : '#e6d3ae',
        14,
        8
    );
    dreid(
        b,
        [
            [0.055, 0],
            [0.09, 0.06],
            [0.125, 0.09],
            [0.115, 0.095],
            [0.05, 0.03],
        ],
        12,
        '#e6d3ae',
        0,
        0.06,
        0.33,
        Math.PI / 2 - 0.1
    );
    for (const z of [-0.3, 0.05, 0.27])
        ring(b, 0.045 + (z + 0.3) * 0.03, 0.012, TRE2, TAU, 9, 0, 0.02 + (z > 0 ? z * 0.1 : 0), z);
    ball(b, 0.028, GULL, 0, 0, -0.43, 0, 0, 0, 1, 1);
    slange(
        b,
        [
            [0, 0.0, -0.28],
            [0, -0.17, -0.12],
            [0, -0.13, 0.12],
            [0, 0.0, 0.26],
        ],
        0.01,
        0.01,
        '#c8503a',
        8,
        4
    );
    for (let i = 0; i < 4; i++)
        stang(
            b,
            [0, -0.15, -0.08 + i * 0.03],
            [0, -0.23, -0.09 + i * 0.035],
            0.007,
            0.005,
            '#c8503a',
            3
        );
    return ring(b, 0.12, 0.01, TRE, TAU, 14, 0, 0.069, 0.42, 0.1);
};

export const TINGDELER = {
    kramsekk,
    ekornsekk,
    ekorn,
    mosesekk,
    tannstikker,
    trollkolle,
    dryppstein,
    rubinkolle,
    istapp,
    hvalribbein,
    holme,
    lykt,
    blaalys,
    skyunge,
    skydraape,
    frosk,
    ravnunge,
    ravneving,
    ormhode,
    ormledd,
    ormhale,
    lur,
};
