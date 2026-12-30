// Hattene i samlingen. Nullpunktet er i halsen, og ansiktet ser mot +z. Håret slutter omtrent på 0,57.

import { draughatt, fimbulhorn, slaggkrone, vevkrone } from './festhatter';
import * as T from 'three';
import { fro, ny, tilf, type Bygg } from './bygg';
import { GROV, ball, dreid, lokk, ring, slange, stang, toy } from './former';
import {
    TAU,
    antall,
    blomst,
    bregne,
    fjaer,
    flater,
    gran,
    lav,
    mose,
    sopp,
    stein,
    type Farge,
    type V3,
} from './stasform';

const TRE = '#96683e',
    TRE2 = '#6b472e',
    LAER = '#7a5136',
    LAER2 = '#5c3b28',
    GULL = '#f2c04e',
    GULL2 = '#c98a2a',
    GULL3 = '#ffe59a',
    JERN = '#8d93a3',
    JERN2 = '#5d6274',
    BEIN = '#f2e8d2',
    BEIN2 = '#d6c6a6',
    LIN = '#f6e9c8';

/** Ei lue som dekker håret helt. Kanten er høyest foran, så øynene er fri. */
const kalott = (b: Bygg, f: Farge, kant = 0.36, hell = -0.22, r = 0.302) =>
    dreid(
        b,
        [
            [r * 0.985, kant - 0.29 - 0.03],
            [r * 1.01, kant - 0.29],
            [r * 0.96, 0.14],
            [r * 0.8, 0.215],
            [r * 0.45, 0.275],
            [0, 0.297],
        ],
        18,
        f,
        0,
        0.29,
        -0.012,
        hell
    );

const mollehatt = () => {
    const b = ny();
    // Bakken mølla står på, er bremmen.
    dreid(
        b,
        [
            [0.2, 0.36],
            [0.41, 0.375],
            [0.425, 0.4],
            [0.36, 0.445],
            [0.25, 0.5],
            [0.18, 0.52],
        ],
        18,
        (x, y, z) =>
            y < 0.385 ? '#7a5b3a' : Math.sin(Math.atan2(x, z) * 7) > 0.2 ? '#86b84e' : '#74a644',
        0,
        0,
        -0.01,
        -0.1
    );
    // Møllekroppen av stående bord, litt skeiv.
    dreid(
        b,
        [
            [0.232, 0.44],
            [0.205, 0.62],
            [0.172, 0.8],
            [0.158, 0.86],
            [0.12, 0.88],
        ],
        12,
        (x, y, z) =>
            y < 0.52
                ? '#b9b2c2'
                : Math.floor((Math.atan2(x, z) / TAU + 0.5) * 24) % 2
                  ? '#f3e3c2'
                  : '#e4cfa6',
        0,
        0,
        -0.01,
        0,
        0,
        0.05
    );
    ring(b, 0.176, 0.02, TRE, TAU, 14, -0.04, 0.835, -0.01, Math.PI / 2, 0.05);
    // Taket: rød spon som lener seg bakover.
    dreid(
        b,
        [
            [0.21, 0.845],
            [0.215, 0.865],
            [0.15, 0.97],
            [0.07, 1.06],
            [0, 1.1],
        ],
        12,
        (x, y, z) =>
            (Math.floor(y * 22) + Math.floor((Math.atan2(x, z) / TAU + 0.5) * 12)) % 2
                ? '#c94a38'
                : '#b03c30',
        -0.045,
        0,
        -0.015,
        -0.05
    );
    ball(b, 0.026, GULL, -0.045, 1.115, -0.07, 0, 0, 0, 1, 1);
    // Dør, vindu og litt gress.
    b.boks(0.085, 0.13, 0.03, TRE2, 0.0, 0.555, 0.205, -0.12);
    b.boks(0.062, 0.105, 0.03, '#4f86b0', 0.0, 0.55, 0.212, -0.12);
    b.boks(0.05, 0.05, 0.02, '#ffd777', 0.115, 0.66, 0.157, -0.1, 0.6);
    b.boks(0.05, 0.05, 0.02, '#ffd777', -0.14, 0.62, 0.15, -0.1, -0.7);
    stang(b, [-0.02, 0.76, 0.1], [-0.024, 0.765, 0.262], 0.026, 0.022, TRE2, 6);
    for (let i = 0; i < antall(9); i++) {
        const a = i * 2.4 + 0.5;
        blomst(
            b,
            [Math.sin(a) * 0.34, 0.455, Math.cos(a) * 0.34 - 0.03],
            [Math.sin(a) * 0.4, 1, Math.cos(a) * 0.4],
            0.032,
            5,
            ['#fff4f4', '#ff9fb0', '#ffe27a'][i % 3]
        );
    }
    return b;
};
/** Vingene står for seg selv, så de kan snurre. Navet er i nullpunktet. */
const mollevinger = () => {
    const b = ny();
    ball(b, 0.04, GULL, 0, 0, 0.015, 0, 0, 0, [1, 1, 0.8], 1);
    for (let i = 0; i < 4; i++) {
        const v = (i / 4) * TAU,
            c = Math.cos(v),
            s = Math.sin(v),
            p = (l: number, u: number, z = 0): V3 => [c * u + s * l, c * l - s * u, z];
        stang(b, p(0, 0), p(0.43, 0), 0.014, 0.009, TRE2, 4);
        // Seilet, spent på et stativ.
        const q = [p(0.1, 0.012), p(0.42, 0.012), p(0.41, 0.125, 0.02), p(0.11, 0.105, 0.02)];
        flater(
            b,
            [...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]],
            i % 2 ? '#e9604c' : '#fff3da'
        );
        for (const l of [0.13, 0.26, 0.4])
            stang(b, p(l, 0), p(l, 0.13, 0.022), 0.006, 0.005, TRE, 3);
        if (!GROV.paa) stang(b, p(0.1, 0.12, 0.022), p(0.42, 0.13, 0.022), 0.006, 0.006, TRE, 3);
    }
    return b;
};

const trollskog = () => {
    const b = ny();
    // Hodebunnen til trollet: klumpete jord med mose, og røtter som henger ned.
    kalott(
        b,
        (x, y, z) => (Math.sin(x * 31) + Math.sin(z * 27 + y * 20) > 0.5 ? '#5a7a36' : '#6d5a3c'),
        0.375,
        -0.2,
        0.318
    );
    for (let i = 0; i < antall(22, 0.6); i++) {
        const a = i * 2.4,
            q = Math.sqrt((i + 0.5) / 22),
            r = 0.27 * q;
        mose(
            b,
            Math.sin(a) * r,
            0.6 - q * q * 0.17 + Math.cos(a) * r * 0.18,
            Math.cos(a) * r - 0.05,
            0.085 + tilf() * 0.03,
            ['#6f9a3f', '#86b14a', '#5d8538', '#97bd55'][i % 4]
        );
    }
    // Skogen. Den høyeste grana står midt på, resten lener seg ut mot lyset.
    gran(b, -0.02, 0.63, -0.07, 0.52, [-0.02, 0, -0.03]);
    gran(b, 0.15, 0.58, 0.0, 0.36, [0.05, 0, 0.0]);
    gran(b, -0.17, 0.57, 0.02, 0.4, [-0.06, 0, 0.01]);
    gran(b, 0.07, 0.6, -0.2, 0.32, [0.02, 0, -0.06]);
    gran(b, -0.12, 0.58, -0.2, 0.27, [-0.04, 0, -0.05]);
    gran(b, 0.03, 0.61, 0.1, 0.24, [0.01, 0, 0.05]);
    if (!GROV.paa) gran(b, 0.21, 0.5, -0.13, 0.2, [0.06, 0, -0.03]);
    // Fluesopp i brynet, og en som lyser.
    sopp(b, -0.1, 0.565, 0.165, 0.15, '#d2402f', '#fff6e6', 0.35, 0.2);
    sopp(b, 0.14, 0.545, 0.15, 0.12, '#d2402f', '#fff6e6', 0.4, -0.3);
    sopp(b, -0.235, 0.5, -0.06, 0.13, '*#8fe6c8', '', 0, 0.7);
    sopp(b, 0.245, 0.48, 0.045, 0.1, '*#8fe6c8', '', 0.1, -0.7);
    stein(b, 0.1, 0.61, 0.045, 0.05);
    stein(b, -0.03, 0.57, 0.2, 0.038, '#b3adbd');
    for (const s of [-1, 1]) {
        bregne(b, [s * 0.2, 0.5, 0.12], [s * 0.9, 0.6, 0.5], 0.17);
        bregne(b, [s * 0.17, 0.5, -0.24], [s * 0.5, 0.5, -0.9], 0.2);
        // Røttene og lavet som henger ned langs kinnene.
        slange(
            b,
            [
                [s * 0.27, 0.42, 0.08],
                [s * 0.315, 0.33, 0.06],
                [s * 0.3, 0.22, 0.09],
                [s * 0.32, 0.13, 0.05],
            ],
            0.022,
            0.006,
            '#7a5a3c',
            6,
            5
        );
        slange(
            b,
            [
                [s * 0.27, 0.4, -0.1],
                [s * 0.325, 0.28, -0.12],
                [s * 0.3, 0.12, -0.1],
                [s * 0.33, 0.03, -0.14],
            ],
            0.026,
            0.006,
            '#6b4e34',
            6,
            5
        );
        lav(b, s * 0.29, 0.39, 0.02, 0.2, 0.09);
        lav(b, s * 0.24, 0.32, -0.2, 0.24, 0.12);
    }
    lav(b, 0, 0.3, -0.3, 0.26, 0.2, '#a9b98a', 5);
    return b;
};

const SJU = [
    ['#fff8f0', '#ffd35e'],
    ['#ff8fa6', '#ffe9a0'],
    ['#7f9ff0', '#fff2b0'],
    ['#ffd84d', '#d9862a'],
    ['#c78bff', '#ffe27a'],
    ['#ff6b57', '#402a2a'],
    ['#ffffff', '#ffcf4a'],
];
const krans = () => {
    const b = ny(),
        paa = (a: number, r = 0.275, y = 0): V3 => [
            Math.sin(a) * r,
            0.43 + y - Math.cos(a) * -0.045,
            Math.cos(a) * r - 0.02,
        ];
    // Flettet kvist med blader ut til alle kanter.
    for (const k of [0, 1]) {
        const p: V3[] = [];
        for (let i = 0; i <= 16; i++) {
            const a = (i / 16) * TAU;
            p.push(
                paa(
                    a,
                    0.275 + Math.sin(a * 5 + k * Math.PI) * 0.016,
                    Math.cos(a * 5 + k * Math.PI) * 0.016
                )
            );
        }
        slange(b, p, 0.022, 0.022, k ? '#5f8f3c' : '#79a848', 26, 5);
    }
    for (let i = 0; i < antall(34, 0.55); i++) {
        const a = i * 2.4 + tilf() * 0.4,
            q = paa(a, 0.28),
            o = i % 3 === 0 ? 1.1 : i % 3 === 1 ? 0.1 : -0.6;
        fjaer(
            b,
            q,
            [Math.sin(a) + Math.cos(a) * 0.9, o, Math.cos(a) - Math.sin(a) * 0.9],
            [Math.sin(a) * 0.4, 1, Math.cos(a) * 0.4],
            0.115,
            0.03,
            ['#6aa748', '#4f8a3e', '#8cc05a'][i % 3],
            '#9bd062'
        );
    }
    // Sju slags blomster.
    for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + 0.1,
            [f, m] = SJU[(i * 3) % 7],
            stor = i % 2 ? 0.062 : 0.086,
            p = paa(a, 0.3, i % 2 ? 0.035 : 0.012);
        blomst(b, p, [Math.sin(a), 0.75, Math.cos(a)], stor, i % 7 === 4 ? 5 : 7, f, m, f);
    }
    // To silkebånd bak.
    for (const s of [-1, 1])
        toy(
            b,
            2,
            6,
            (u, v) => [
                s * (0.05 + v * 0.05) + (u - 0.5) * 0.045,
                0.39 - v * 0.42,
                -0.31 - 0.05 * Math.sin(v * 4) + v * 0.02,
            ],
            s > 0 ? '#ff8fa6' : '#fff3da'
        );
    return b;
};
const sommerfugler = () => {
    const b = ny();
    for (const [x, y, z, f, r] of [
        [0.34, 0.1, 0.1, '#ffb648', 0.4],
        [-0.3, 0.2, -0.2, '#7fb6ff', 2.6],
    ] as [number, number, number, string, number][]) {
        const c = Math.cos(r),
            s = Math.sin(r);
        for (const k of [-1, 1]) {
            fjaer(
                b,
                [x, y, z],
                [c * k + s * 0.5, 0.75, -s * k + c * 0.5],
                [s, 0.6, c],
                0.085,
                0.034,
                f,
                '#3a2a2a',
                0,
                0
            );
            fjaer(
                b,
                [x, y, z],
                [c * k - s * 0.6, 0.35, -s * k - c * 0.6],
                [s, 0.8, c],
                0.06,
                0.026,
                f,
                f,
                0,
                0
            );
        }
        stang(
            b,
            [x - s * 0.03, y - 0.01, z - c * 0.03],
            [x + s * 0.035, y + 0.015, z + c * 0.035],
            0.008,
            0.006,
            '#3a2a2a',
            4
        );
    }
    return b;
};

const reir = () => {
    const b = ny();
    dreid(
        b,
        [
            [0, 0.49],
            [0.2, 0.48],
            [0.27, 0.53],
            [0.29, 0.6],
            [0.25, 0.645],
            [0.2, 0.62],
            [0.14, 0.56],
            [0, 0.545],
        ],
        14,
        (x, y, z) => (Math.sin(Math.atan2(x, z) * 19 + y * 60) > 0 ? '#8a6540' : '#74522f')
    );
    // Kvister på kryss og tvers. Noen stikker langt ut.
    for (let i = 0; i < antall(46, 0.45); i++) {
        const a = i * 2.4 + tilf(),
            y = 0.5 + tilf() * 0.14,
            r = 0.235 + tilf() * 0.05 - Math.abs(y - 0.57) * 0.3,
            l = 0.16 + tilf() * 0.14,
            d = 1.35 + tilf() * 0.5;
        stang(
            b,
            [Math.sin(a) * r, y, Math.cos(a) * r],
            [
                Math.sin(a) * r + Math.sin(a + d) * l,
                y + (tilf() - 0.4) * 0.11,
                Math.cos(a) * r + Math.cos(a + d) * l,
            ],
            0.011,
            0.005,
            ['#8f6a42', '#b18a58', '#6b4a2e', '#c9a873'][i % 4],
            4
        );
    }
    for (let i = 0; i < antall(8); i++) {
        const a = i * 2.4 + 1;
        fjaer(
            b,
            [Math.sin(a) * 0.26, 0.56, Math.cos(a) * 0.26],
            [Math.sin(a), -0.1 + tilf() * 0.6, Math.cos(a)],
            [0, 1, 0.2],
            0.12,
            0.022,
            i % 2 ? '#f4efe4' : '#9db8cf'
        );
    }
    ball(b, 0.055, '#9fd6e8', 0.1, 0.6, -0.08, 0.4, 0, 0.3, [0.9, 1.15, 0.9], 1);
    ball(b, 0.012, '#6d93a6', 0.12, 0.64, -0.045, 0, 0, 0, 1, 0);
    return b;
};
/** Ungene strekker hals etter mat. */
const reirunger = () => {
    const b = ny();
    for (const [x, z, s, r] of [
        [-0.075, 0.05, 1, -0.3],
        [0.075, 0.06, 0.9, 0.35],
        [-0.01, -0.07, 1.12, 0.05],
    ] as [number, number, number, number][]) {
        const h = 0.13 * s,
            c = Math.cos(r),
            q = Math.sin(r);
        ball(b, 0.062 * s, '#b9a28c', x, 0.0, z, 0, 0, 0, [1, 1.1, 1], 1);
        stang(b, [x, 0.02, z], [x + q * 0.02, h, z + 0.02], 0.03 * s, 0.024 * s, '#c9b39c', 6);
        ball(b, 0.045 * s, '#b9a28c', x + q * 0.025, h + 0.02, z + 0.025, 0, 0, 0, 1, 1);
        // Åpent nebb.
        for (const k of [-1, 1])
            fjaer(
                b,
                [x + q * 0.05, h + 0.025, z + 0.03 + 0.03 * c],
                [q, 0.75 + k * 0.55, c * (k > 0 ? 0.35 : 1)],
                [0, k, 0.1],
                0.062 * s,
                0.028 * s,
                '#ffb13d',
                '#ff9226',
                0,
                0.3
            );
        ball(b, 0.018 * s, '#e8574a', x + q * 0.055, h + 0.04, z + 0.045, 0, 0, 0, 1, 0);
        for (const k of [-1, 1])
            ball(
                b,
                0.01 * s,
                '#201820',
                x + q * 0.03 + k * 0.035 * c,
                h + 0.035,
                z + 0.035,
                0,
                0,
                0,
                1,
                0
            );
        for (let i = 0; i < 3; i++)
            fjaer(
                b,
                [x + q * 0.02, h + 0.055, z + 0.005],
                [(i - 1) * 0.5, 1, -0.3],
                [0, 0, 1],
                0.04,
                0.008,
                '#fff4e0'
            );
    }
    return b;
};

const krone = () => {
    const b = ny(),
        N = 8,
        R = 0.272;
    // Bandet, bulket og brent mørkt nederst.
    dreid(
        b,
        [
            [R - 0.015, 0.4],
            [R + 0.012, 0.395],
            [R + 0.018, 0.42],
            [R, 0.428],
            [R + 0.004, 0.5],
            [R + 0.02, 0.51],
            [R + 0.014, 0.53],
            [R - 0.014, 0.53],
            [R - 0.014, 0.4],
        ],
        28,
        (x, y) =>
            y < 0.415
                ? GULL2
                : y > 0.505
                  ? GULL3
                  : Math.sin(x * 40 + y * 60) > 0.75
                    ? '#dca23a'
                    : GULL,
        0,
        0,
        -0.01,
        -0.12
    );
    const t = (a: number, r: number, y: number): V3 => {
        const x = Math.sin(a) * r,
            z = Math.cos(a) * r;
        return [x, y + z * 0.12, z - 0.06];
    };
    for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU,
            brukket = i === 3,
            h = brukket ? 0.6 : i % 2 ? 0.66 : 0.76,
            d = TAU / N / 2,
            ut = brukket ? 0.05 : 0.035;
        // Taggen: to skrå flater foran og to bak, med rygg på midten.
        const p0 = t(a - d * 0.92, R + 0.004, 0.52),
            p1 = t(a + d * 0.92, R + 0.004, 0.52),
            m = t(a, R + 0.03, 0.53),
            o = t(a + (brukket ? 0.05 : 0), R + ut, h),
            bak = t(a, R - 0.015, 0.53);
        flater(b, [...p0, ...m, ...o], GULL3);
        flater(b, [...m, ...p1, ...o], GULL);
        flater(b, [...p1, ...bak, ...o, ...bak, ...p0, ...o], GULL2);
        if (!brukket)
            ball(
                b,
                i % 2 ? 0.026 : 0.034,
                i % 2 ? GULL3 : BEIN,
                ...t(a, R + ut, h + 0.015),
                0,
                0,
                0,
                1,
                1
            );
        const f = ['#e0344a', '#3f8be0', '#3fbf7a', '#b05be0'][i % 4];
        // Steinene er slipt, og gløder svakt om natta.
        b.legg(
            new T.OctahedronGeometry(i % 2 ? 0.026 : 0.038),
            '*' + f,
            ...t(a, R + 0.016, 0.468),
            0,
            a,
            0,
            [0.9, 1.15, 0.6]
        );
        ring(b, i % 2 ? 0.029 : 0.04, 0.007, GULL2, TAU, 8, ...t(a, R + 0.012, 0.468), 0, a);
    }
    // Rødt fløyel inni, og en flik av et gammelt nett.
    ball(b, 0.252, '#8e2740', 0, 0.44, -0.02, 0, 0, 0, [1, 0.62, 1], 2);
    flater(
        b,
        [
            ...t(2.4, R, 0.53),
            ...t(2.95, R + 0.01, 0.6),
            ...t(3.2, R, 0.53),
            ...t(2.4, R, 0.53),
            ...t(2.36, R + 0.03, 0.72),
            ...t(2.95, R + 0.01, 0.6),
        ],
        '#e9e6f2'
    );
    return b;
};

const ravnelue = () => {
    const b = ny(),
        S = ['#23222e', '#2d2c3c', '#363549', '#1b1a24'];
    kalott(b, '#23222e', 0.36, -0.2, 0.305);
    // Fjærene ligger som takstein, bakover og ned.
    for (let lag = 0; lag < 5; lag++) {
        const n = antall(15 - lag * 2, 0.6),
            h = lag / 4.4,
            y = 0.37 + h * 0.2,
            r = 0.312 * Math.sqrt(Math.max(0.02, 1 - ((y - 0.29) / 0.32) ** 2));
        for (let i = 0; i < n; i++) {
            const a = ((i + (lag % 2) * 0.5) / n) * TAU,
                fram = Math.cos(a);
            if (fram > 0.62 && lag < 3) continue;
            const x = Math.sin(a) * r,
                z = Math.cos(a) * r - 0.03;
            fjaer(
                b,
                [x, y + z * -0.12 + 0.01, z],
                [Math.sin(a) * 0.75, -0.55 + h * 0.5, Math.cos(a) * 0.55 - 0.85],
                [Math.sin(a), 0.8 + h, Math.cos(a)],
                0.19 + (1 - h) * 0.07,
                0.05,
                S[(i + lag) % 4],
                i % 3 ? '#4b5a86' : '#5e4b86',
                0.1,
                0.35
            );
        }
    }
    // Nakken: lange fjær ned over ryggen.
    for (let i = 0; i < antall(9, 0.7); i++) {
        const a = Math.PI + (i / 8 - 0.5) * 2.2;
        fjaer(
            b,
            [Math.sin(a) * 0.27, 0.22, Math.cos(a) * 0.27],
            [Math.sin(a) * 0.35, -1, Math.cos(a) * 0.35],
            [Math.sin(a), 0.2, Math.cos(a)],
            0.25 + (i % 2) * 0.06,
            0.05,
            S[i % 4],
            '#4b5a86',
            -0.12,
            0.3
        );
    }
    // Nebbet stikker fram over panna.
    slange(
        b,
        [
            [0, 0.5, 0.2],
            [0, 0.515, 0.34],
            [0, 0.48, 0.46],
            [0, 0.405, 0.53],
        ],
        0.09,
        0.006,
        (_, y) => (y > 0.5 ? '#4a4656' : '#35323f'),
        8,
        8
    );
    slange(
        b,
        [
            [0, 0.45, 0.24],
            [0, 0.445, 0.36],
            [0, 0.42, 0.43],
        ],
        0.055,
        0.01,
        '#2a2732',
        5,
        6
    );
    for (const s of [-1, 1]) {
        ball(b, 0.042, '#1a1820', s * 0.125, 0.515, 0.2, 0, 0, 0, 1, 1);
        ball(b, 0.03, '*#ffcf4a', s * 0.137, 0.52, 0.222, 0, 0, 0, [1, 1, 0.7], 1);
        ball(b, 0.015, '#14121a', s * 0.143, 0.522, 0.242, 0, 0, 0, [1, 1, 0.6], 1);
    }
    // Topp som reiser seg.
    for (let i = 0; i < 5; i++)
        fjaer(
            b,
            [(i - 2) * 0.035, 0.585, 0.02 - Math.abs(i - 2) * 0.03],
            [(i - 2) * 0.22, 0.9, -0.8],
            [0, 0.6, 1],
            0.2 - Math.abs(i - 2) * 0.03,
            0.03,
            S[i % 2],
            '#4b5a86',
            0.2
        );
    return b;
};

const nokk = () => {
    const b = ny(),
        VANN = ['#26443f', '#2f5449', '#1f3a38'];
    // Et svart, blankt hode av vann og tjønngras. Det renner utover kantene.
    kalott(
        b,
        (x, y, z) =>
            VANN[Math.abs(Math.floor(Math.sin(x * 23) * 2 + Math.cos(z * 19) * 2 + y * 9)) % 3],
        0.385,
        -0.16,
        0.325
    );
    ball(b, 0.2, '#2a4b45', 0, 0.53, -0.02, 0, 0, 0, [1.15, 0.85, 1.05], 2);
    for (let i = 0; i < antall(20, 0.6); i++) {
        const a = 0.75 + (i / 19) * (TAU - 1.5),
            l = 0.24 + tilf() * 0.2 - Math.max(0, Math.cos(a)) * 0.13;
        fjaer(
            b,
            [Math.sin(a) * 0.29, 0.43, Math.cos(a) * 0.29 - 0.02],
            [Math.sin(a) * 0.32, -1, Math.cos(a) * 0.32],
            [Math.sin(a), 0.2, Math.cos(a)],
            l,
            0.034,
            ['#3b6b4a', '#2c5440', '#4f8050'][i % 3],
            '#6f9a58',
            -0.08,
            0.2
        );
    }
    // Vannliljeblader som brem, og ei åpen vannlilje.
    for (const [a, r, y, s] of [
        [0.7, 0.3, 0.46, 0.16],
        [-0.55, 0.31, 0.455, 0.13],
        [2.2, 0.33, 0.4, 0.17],
        [-1.9, 0.33, 0.42, 0.16],
        [3.5, 0.32, 0.38, 0.14],
    ] as [number, number, number, number][]) {
        const x = Math.sin(a) * r,
            z = Math.cos(a) * r,
            n = GROV.paa ? 7 : 12,
            p: number[] = [];
        for (let i = 0; i < n; i++) {
            const u = a + 0.25 + (i / n) * (TAU - 0.5),
                w = a + 0.25 + ((i + 1) / n) * (TAU - 0.5),
                k = (v: number): V3 => [
                    x + Math.sin(v) * s,
                    y + (Math.sin(v) * Math.sin(a) + Math.cos(v) * Math.cos(a)) * -0.03 + 0.012,
                    z + Math.cos(v) * s,
                ];
            p.push(x, y, z, ...k(u), ...k(w));
        }
        flater(b, p, (px, _, pz) =>
            Math.hypot(px - x, pz - z) > s * 0.62 ? '#7fb257' : '#67a04c'
        );
    }
    blomst(b, [0.23, 0.5, 0.17], [0.55, 1, 0.45], 0.115, 9, '#fff7fb', '#ffd35e', '#ffd9e6');
    blomst(b, [0.23, 0.515, 0.17], [0.55, 1, 0.45], 0.075, 7, '#ffffff', '#ffc53a', '#fff0f5');
    // Dunkjevler og siv bak.
    for (const [x, z, h, k] of [
        [-0.12, -0.16, 0.44, -0.07],
        [-0.02, -0.2, 0.55, 0.02],
        [0.1, -0.17, 0.38, 0.09],
    ] as [number, number, number, number][]) {
        stang(b, [x, 0.52, z], [x + k, 0.52 + h, z - 0.05], 0.011, 0.007, '#7f9a4a', 4);
        stang(
            b,
            [x + k * 0.72, 0.52 + h * 0.72, z - 0.036],
            [x + k * 0.93, 0.52 + h * 0.93, z - 0.046],
            0.027,
            0.027,
            '#6b432a',
            7
        );
    }
    for (let i = 0; i < antall(8); i++) {
        const x = -0.16 + i * 0.045;
        fjaer(
            b,
            [x, 0.52, -0.17 - (i % 2) * 0.04],
            [(x + 0.02) * 1.3, 1, -0.25],
            [0, 0.2, 1],
            0.32 + (i % 3) * 0.07,
            0.016,
            i % 2 ? '#6f9a4a' : '#8fb65a',
            '#a9c96a',
            0.18
        );
    }
    return b;
};
/** Nøkkens øyne. De blunker sakte, så de er en egen del. */
const nokkoyne = () => {
    const b = ny();
    for (const s of [-1, 1]) {
        ball(b, 0.082, '#17302e', s * 0.095, -0.004, -0.02, 0, 0, 0, [1.12, 1.1, 0.7], 2);
        ball(b, 0.066, '*#f2f6c9', s * 0.095, 0, 0.012, 0, 0, 0, [1, 1, 0.62], 2);
        ball(b, 0.024, '#0f1c1c', s * 0.09, -0.004, 0.048, 0, 0, 0, [1, 1.15, 0.5], 1);
    }
    return b;
};

const fluesopp = () => {
    const b = ny();
    // Hatten henger ut over skuldrene, med skiver under.
    dreid(
        b,
        [
            [0.24, 0.42],
            [0.47, 0.4],
            [0.5, 0.425],
            [0.49, 0.47],
            [0.42, 0.6],
            [0.29, 0.715],
            [0.14, 0.775],
            [0, 0.785],
        ],
        22,
        (x, y, z) =>
            y < 0.415
                ? Math.floor((Math.atan2(x, z) / TAU + 0.5) * 44) % 2
                    ? '#fff3dc'
                    : '#ead9b8'
                : y < 0.45
                  ? '#c23427'
                  : y > 0.7
                    ? '#e85643'
                    : '#d94435',
        0,
        0,
        -0.02,
        -0.1
    );
    dreid(
        b,
        [
            [0.285, 0.33],
            [0.3, 0.35],
            [0.27, 0.45],
            [0.22, 0.47],
        ],
        16,
        '#fff3dc',
        0,
        0,
        -0.015,
        -0.12
    );
    // Vortene: størst øverst, og ikke på rekke og rad.
    for (let i = 0; i < antall(19, 0.7); i++) {
        const u = (i + 0.4) / 19,
            a = i * 2.4 + 0.3,
            r = 0.46 * Math.sqrt(u),
            y = 0.785 - 0.36 * u * u - 0.02,
            z = Math.cos(a) * r;
        ball(
            b,
            0.052 - u * 0.018 + tilf() * 0.012,
            '#fff6e6',
            Math.sin(a) * r,
            y + z * 0.1,
            z - 0.085 + y * 0.0,
            Math.cos(a) * u * 1.0,
            0,
            -Math.sin(a) * u * 1.0,
            [1, 0.45, 1],
            1
        );
    }
    // En liten en vokser på den store.
    sopp(b, 0.26, 0.655, -0.17, 0.2, '#d94435', '#fff6e6', -0.35, -0.55);
    return b;
};

const kraakehatt = () => {
    const b = ny();
    const straa = (x: number, y: number, z: number) =>
        (Math.sin(Math.hypot(x, z) * 130) > 0 ? '#e6c36a' : '#d3a94e') + (y > 9 ? '' : '');
    dreid(
        b,
        [
            [0.27, 0.41],
            [0.36, 0.415],
            [0.47, 0.385],
            [0.475, 0.398],
            [0.36, 0.435],
            [0.275, 0.45],
        ],
        20,
        straa,
        0,
        0,
        -0.02,
        -0.1
    );
    dreid(
        b,
        [
            [0.3, 0.36],
            [0.302, 0.45],
            [0.27, 0.58],
            [0.22, 0.68],
            [0.13, 0.735],
            [0, 0.745],
        ],
        16,
        (x, y, z) =>
            Math.sin(y * 95 + Math.sin(Math.atan2(x, z) * 8)) > 0 ? '#e6c36a' : '#cfa348',
        0,
        0,
        -0.02,
        -0.14,
        0,
        0.06
    );
    ring(
        b,
        0.292,
        0.026,
        '#a8483a',
        TAU,
        18,
        0,
        0.475,
        -0.03,
        Math.PI / 2 - 0.12,
        0,
        0,
        [1, 1, 1.4]
    );
    // Løse strå i kanten, et hull og en lapp.
    for (let i = 0; i < antall(30, 0.5); i++) {
        const a = i * 2.4,
            r = 0.45;
        fjaer(
            b,
            [Math.sin(a) * r, 0.395 + Math.cos(a) * 0.045, Math.cos(a) * r - 0.06],
            [Math.sin(a + 0.5 * (tilf() - 0.5)), -0.25 + tilf() * 0.4, Math.cos(a)],
            [0, 1, 0],
            0.08 + tilf() * 0.07,
            0.009,
            i % 2 ? '#f0d488' : '#c9a044'
        );
    }
    b.fas(0.006).boks(0.12, 0.11, 0.02, '#5f86b8', -0.13, 0.575, 0.205, -0.35, -0.5, 0.1).fas(0);
    for (const [x, y] of [
        [-0.18, 0.62],
        [-0.08, 0.625],
        [-0.17, 0.52],
        [-0.075, 0.53],
    ])
        ball(b, 0.009, '#fff3da', x, y, 0.235 - (y - 0.55) * 0.35, 0, 0, 0, 1, 0);
    for (let i = 0; i < 5; i++)
        fjaer(
            b,
            [0.2 + i * 0.01, 0.6, 0.08],
            [0.8, 0.5 - i * 0.2, 0.3],
            [0, 1, 0],
            0.13,
            0.01,
            '#f0d488'
        );
    return b;
};
/** Kråka på hatten ser seg rundt, så den er en egen del. */
const kraaka = () => {
    const b = ny(),
        S = '#2c2b38',
        S2 = '#403f52';
    ball(b, 0.088, S, 0, 0.075, -0.01, -0.35, 0, 0, [0.92, 0.95, 1.4], 2);
    ball(b, 0.063, S, 0, 0.17, 0.075, 0, 0, 0, 1, 2);
    lokk(b, 0.026, 0.1, '#6b6a78', 0, 0.165, 0.125, Math.PI / 2 + 0.12, 0, 0, [0.85, 1, 1]);
    for (const s of [-1, 1]) {
        ball(b, 0.017, '#f6f0e0', s * 0.041, 0.186, 0.108, 0, 0, 0, 1, 1);
        ball(b, 0.009, '#15131c', s * 0.047, 0.187, 0.122, 0, 0, 0, 1, 0);
        for (let i = 0; i < 3; i++)
            fjaer(
                b,
                [s * (0.078 - i * 0.006), 0.115 - i * 0.022, 0.03],
                [s * 0.12, -0.25 - i * 0.1, -1],
                [s, 0.35, 0],
                0.18 - i * 0.02,
                0.034,
                i % 2 ? S2 : S,
                '#4b5a86',
                0.05
            );
        stang(b, [s * 0.03, 0.03, 0.02], [s * 0.035, -0.03, 0.03], 0.007, 0.006, '#6b6a78', 3);
    }
    for (let i = 0; i < 3; i++)
        fjaer(
            b,
            [(i - 1) * 0.02, 0.05, -0.1],
            [(i - 1) * 0.25, -0.15, -1],
            [0, 1, 0],
            0.14,
            0.03,
            S2,
            '#4b5a86'
        );
    fjaer(b, [0, 0.215, 0.05], [0.1, 0.6, -0.6], [0, 1, 0.4], 0.06, 0.013, S2);
    return b;
};

const RAUD = '#d9762f',
    RAUD2 = '#c0601f';
const revelue = () => {
    const b = ny();
    kalott(
        b,
        (x, y, z) => (Math.sin(x * 60 + y * 35) + Math.sin(z * 55) > 0.6 ? RAUD2 : RAUD),
        0.35,
        -0.2,
        0.318
    );
    // Pelskanten rundt ansiktet.
    for (let i = 0; i < antall(20, 0.7); i++) {
        const a = (i / 20) * TAU;
        ball(
            b,
            0.055,
            i % 2 ? '#fff0dc' : '#f3dcc0',
            Math.sin(a) * 0.292,
            0.375 + Math.cos(a) * 0.07,
            Math.cos(a) * 0.288 - 0.02,
            0,
            a,
            0,
            [1.15, 0.85, 0.8],
            1
        );
    }
    // Fjeset til reven ligger på panna og sover.
    ball(b, 0.11, RAUD, 0, 0.565, 0.17, 0.5, 0, 0, [1.25, 0.72, 1], 2);
    lokk(b, 0.062, 0.17, RAUD, 0, 0.55, 0.21, Math.PI / 2 + 0.25, 0, 0, [1, 1, 0.75]);
    ball(b, 0.024, '#2a1c1c', 0, 0.512, 0.385, 0, 0, 0, [1.1, 0.85, 0.9], 1);
    for (const s of [-1, 1]) {
        ball(b, 0.05, '#fff0dc', s * 0.055, 0.522, 0.25, 0.3, s * 0.3, 0, [0.9, 0.7, 1.3], 1);
        ring(
            b,
            0.026,
            0.006,
            '#2a1c1c',
            Math.PI,
            7,
            s * 0.075,
            0.594,
            0.258,
            0.5,
            s * 0.25,
            Math.PI
        );
        // Ørene.
        dreid(
            b,
            [
                [0.075, 0],
                [0.07, 0.05],
                [0.035, 0.14],
                [0, 0.2],
            ],
            5,
            (_, y) => (y > 0.72 ? '#33222a' : RAUD),
            s * 0.17,
            0.585,
            0.015,
            -0.1,
            s * -0.3,
            s * -0.32,
            [1, 1, 0.55]
        );
        dreid(
            b,
            [
                [0.045, 0],
                [0.04, 0.05],
                [0, 0.13],
            ],
            4,
            '#fbd9b8',
            s * 0.172,
            0.6,
            0.045,
            -0.1,
            s * -0.3,
            s * -0.32,
            [1, 1, 0.4]
        );
    }
    return b;
};
/** Halen henger bak og svinger. Roten er i nullpunktet. */
const revehale = () => {
    const b = ny();
    const p: V3[] = [
            [0, 0, 0],
            [0, -0.05, -0.09],
            [0, -0.2, -0.13],
            [0, -0.38, -0.11],
            [0, -0.55, -0.05],
        ],
        k = new T.CatmullRomCurve3(p.map((v) => new T.Vector3(...v)));
    const n = antall(9, 0.7);
    for (let i = 0; i <= n; i++) {
        const t = i / n,
            q = k.getPoint(t),
            r = 0.045 + 0.062 * Math.sin(Math.pow(t, 0.85) * Math.PI * 0.92);
        ball(
            b,
            r,
            t > 0.78 ? '#fff0dc' : i % 2 ? RAUD : RAUD2,
            q.x,
            q.y,
            q.z,
            t * 1.2,
            0,
            0,
            [1, 1.25, 1],
            1
        );
    }
    for (let i = 0; i < antall(14, 0.4); i++) {
        const t = 0.2 + (i / 14) * 0.75,
            q = k.getPoint(t),
            a = i * 2.4;
        fjaer(
            b,
            [q.x + Math.sin(a) * 0.07, q.y, q.z + Math.cos(a) * 0.07],
            [Math.sin(a) * 0.5, -1, Math.cos(a) * 0.5],
            [Math.sin(a), 0, Math.cos(a)],
            0.1,
            0.03,
            t > 0.75 ? '#ffffff' : RAUD2
        );
    }
    return b;
};

/** Tre av de ni steinene. Delen brukes tre ganger, dreid og løftet litt ulikt. */
const sostre = () => {
    const b = ny();
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU,
            x = Math.sin(a) * 0.43,
            z = Math.cos(a) * 0.43,
            h = [0.23, 0.18, 0.27][i];
        // En reist stein i miniatyr: kantete, smalest øverst, med mose på den ene sida.
        const g = new T.CylinderGeometry(0.032, 0.056, h, 6, 2);
        const p = g.attributes.position;
        for (let k = 0; k < p.count; k++)
            p.setXYZ(
                k,
                p.getX(k) * (1 + 0.16 * Math.sin(k * 7.1)),
                p.getY(k),
                p.getZ(k) * (0.66 + 0.1 * Math.sin(k * 3.7))
            );
        g.computeVertexNormals();
        b.legg(
            g,
            (_, y) => (y > h * 0.32 ? '#c9c3d6' : '#a39cb5'),
            x,
            0,
            z,
            0.06 * (i - 1),
            a,
            0.1 * (i - 1)
        );
        ball(b, 0.036, '#86b14a', x, h * 0.48, z, 0, a, 0, [1, 0.45, 0.8], 1);
        // Runa som lyser.
        const ux = Math.sin(a),
            uz = Math.cos(a),
            q = (u: number, v: number): V3 => [x + ux * 0.042 + uz * u, v, z + uz * 0.042 - ux * u];
        stang(b, q(0, -0.05), q(0, 0.05), 0.006, 0.006, '*#8fe6ff', 3);
        stang(b, q(0, 0.04 - i * 0.02), q(0.02, 0.01 - i * 0.02), 0.006, 0.006, '*#8fe6ff', 3);
        if (i) stang(b, q(0, 0), q(i === 1 ? -0.02 : 0.02, -0.025), 0.006, 0.006, '*#8fe6ff', 3);
    }
    return b;
};

const bjellelue = () => {
    const b = ny(),
        R1 = '#d2402f',
        R2 = '#b8332a';
    kalott(b, (_, y) => (Math.sin(y * 150) > 0 ? R1 : R2), 0.37, -0.22, 0.31);
    // Toppen er lang, og faller over til den ene sida.
    slange(
        b,
        [
            [0, 0.5, -0.04],
            [0.02, 0.68, -0.08],
            [0.1, 0.84, -0.13],
            [0.22, 0.87, -0.17],
            [0.3, 0.78, -0.18],
        ],
        0.235,
        0.045,
        (x, y) => (Math.sin((x + y) * 80) > 0 ? R1 : R2),
        14,
        12
    );
    // Strikket brett med stjerner.
    ring(
        b,
        0.297,
        0.05,
        '#fff3da',
        TAU,
        22,
        0,
        0.395,
        0.015,
        Math.PI / 2 - 0.22,
        0,
        0,
        [1, 1, 1.35]
    );
    for (let i = 0; i < 11; i++) {
        const a = ((i + 0.5) / 11) * TAU,
            z = Math.cos(a) * 0.34;
        b.legg(
            new T.OctahedronGeometry(0.026),
            R1,
            Math.sin(a) * 0.34,
            0.395 + z * 0.22,
            z + 0.012,
            0,
            a,
            0,
            [1, 1, 0.5]
        );
    }
    // Små bjeller rundt kanten.
    for (let i = 0; i < antall(8, 0.6); i++) {
        const a = (i / 8) * TAU + 0.4,
            z = Math.cos(a) * 0.32;
        bjelle(b, Math.sin(a) * 0.32, 0.325 + z * 0.22, z + 0.012, 0.027);
    }
    return b;
};
const bjelle = (b: Bygg, x: number, y: number, z: number, r: number) => {
    ball(b, r, GULL, x, y, z, 0, 0, 0, 1, r > 0.04 ? 2 : 1);
    ring(b, r * 0.99, r * 0.14, GULL2, TAU, 9, x, y - r * 0.05, z, Math.PI / 2);
    ball(b, r * 0.24, '#5a3a1c', x, y - r * 0.55, z + r * 0.72, 0, 0, 0, 1, 0);
    return ball(b, r * 0.3, GULL3, x - r * 0.35, y + r * 0.45, z + r * 0.6, 0, 0, 0, 1, 0);
};
const storbjelle = () => {
    const b = ny();
    stang(b, [0, 0.02, 0], [0, -0.04, 0], 0.012, 0.012, '#fff3da', 4);
    ball(b, 0.055, '#fff3da', 0, -0.03, 0, 0, 0, 0, [1, 0.7, 1], 1);
    return bjelle(b, 0, -0.12, 0, 0.075);
};

const lyskrone = () => {
    const b = ny(),
        paa = (a: number, r: number, y: number): V3 => [
            Math.sin(a) * r,
            y + Math.cos(a) * 0.035,
            Math.cos(a) * r - 0.02,
        ];
    ring(b, 0.278, 0.018, GULL, TAU, 26, 0, 0.44, -0.02, Math.PI / 2 - 0.12);
    for (let i = 0; i < antall(44, 0.5); i++) {
        const a = i * 2.4;
        fjaer(
            b,
            paa(a, 0.28, 0.45),
            [
                Math.sin(a) + Math.cos(a) * 1.2,
                -0.2 + (i % 3) * 0.5,
                Math.cos(a) - Math.sin(a) * 1.2,
            ],
            [Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5],
            0.09,
            0.027,
            ['#2f6b3a', '#3f8045', '#54964c'][i % 3],
            '#6fb05a'
        );
    }
    // Tyttebær.
    for (let i = 0; i < antall(18, 0.6); i++) {
        const a = i * 1.05 + 0.3;
        ball(
            b,
            0.021,
            i % 3 ? '#d8283a' : '#ee4a52',
            ...paa(a, 0.315, 0.455 + (i % 2) * 0.02),
            0,
            0,
            0,
            1,
            1
        );
    }
    for (let i = 0; i < 4; i++) {
        const [x, y, z] = paa(i * (TAU / 4) + TAU / 8, 0.265, 0.45);
        dreid(
            b,
            [
                [0.05, 0],
                [0.062, 0.02],
                [0.05, 0.03],
                [0.03, 0.03],
            ],
            9,
            GULL,
            x,
            y,
            z
        );
        stang(b, [x, y + 0.02, z], [x, y + 0.21, z], 0.031, 0.029, '#fffaf0', 9);
        // Voksen som har rent.
        for (let k = 0; k < 3; k++)
            stang(
                b,
                [x + Math.sin(k * 2.1 + i) * 0.03, y + 0.205, z + Math.cos(k * 2.1 + i) * 0.03],
                [
                    x + Math.sin(k * 2.1 + i) * 0.034,
                    y + 0.1 + k * 0.025,
                    z + Math.cos(k * 2.1 + i) * 0.034,
                ],
                0.007,
                0.011,
                '#fff3dc',
                4
            );
        stang(b, [x, y + 0.2, z], [x, y + 0.232, z], 0.004, 0.004, '#3a2a20', 3);
    }
    return b;
};
/** Flammene for seg, så de kan flakke. Nullpunktet er nederst i flammene. */
const flammer = () => {
    const b = ny();
    for (let i = 0; i < 4; i++) {
        const a = i * (TAU / 4) + TAU / 8,
            x = Math.sin(a) * 0.265,
            z = Math.cos(a) * 0.265,
            y = Math.cos(a) * 0.035;
        lokk(b, 0.034, 0.12, '*#ff9a3c', x, y + 0.016, z);
        lokk(b, 0.021, 0.08, '*#ffe9a0', x, y + 0.014, z + 0.012);
    }
    return b;
};

const sydvest = () => {
    const b = ny(),
        G = '#f2bd2c',
        G2 = '#d99a1c';
    kalott(
        b,
        (x, y, z) =>
            Math.abs(x) < 0.012 || Math.abs(Math.sin(Math.atan2(x, z) * 3)) < 0.05
                ? G2
                : y < 0.4
                  ? '#e8b024'
                  : G,
        0.4,
        -0.2,
        0.312
    );
    // Bremmen: kort foran, og lang bak så regnet renner av.
    const g = new T.RingGeometry(0.285, 0.36, 30, 3),
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
            z = p.getY(i),
            r = Math.hypot(x, z),
            u = (r - 0.285) / 0.075,
            bak = Math.max(0, -z / r),
            l = 0.285 + u * (0.085 + 0.2 * bak * bak);
        p.setXYZ(
            i,
            (x / r) * l,
            0.4 + (z / r) * 0.065 - u * (0.03 + 0.17 * bak) + (z > 0 ? u * 0.03 : 0),
            (z / r) * l - 0.015
        );
    }
    g.computeVertexNormals();
    b.legg(g, (x, _, z) => (Math.hypot(x, z + 0.015) > 0.35 && z > -0.2 ? G2 : G));
    // Tang som ble hengende, og snora under haka.
    for (let i = 0; i < antall(5); i++)
        fjaer(
            b,
            [-0.2 + i * 0.02, 0.5 - i * 0.02, -0.12 - i * 0.03],
            [-0.7, -0.5, -0.3 - i * 0.1],
            [-0.4, 1, 0],
            0.26 - i * 0.02,
            0.022,
            i % 2 ? '#5f7a3a' : '#7a8f3c',
            '#93a84a',
            0.4
        );
    for (const s of [-1, 1])
        slange(
            b,
            [
                [s * 0.285, 0.39, 0.03],
                [s * 0.275, 0.2, 0.05],
                [s * 0.18, 0.04, 0.11],
                [0, -0.005, 0.14],
            ],
            0.011,
            0.011,
            '#fff3da',
            7,
            4
        );
    return b;
};
const krabbe = () => {
    const b = ny(),
        R = '#e2553a',
        R2 = '#c43f2c';
    ball(b, 0.1, R, 0, 0.05, 0, 0, 0, 0, [1.25, 0.6, 0.95], 2);
    ball(b, 0.094, '#ffd9b0', 0, 0.032, 0.004, 0, 0, 0, [1.2, 0.45, 0.92], 1);
    for (let i = 0; i < 5; i++)
        ball(
            b,
            0.012,
            '#f58a63',
            (i - 2) * 0.035,
            0.105 - Math.abs(i - 2) * 0.007,
            -0.01 + (i % 2) * 0.025,
            0,
            0,
            0,
            1,
            0
        );
    for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++)
            slange(
                b,
                [
                    [s * 0.1, 0.04, (i - 1) * 0.045],
                    [s * 0.165, 0.085, (i - 1) * 0.075],
                    [s * 0.2, -0.02, (i - 1) * 0.095],
                ],
                0.013,
                0.006,
                R2,
                4,
                4
            );
        stang(b, [s * 0.035, 0.08, 0.06], [s * 0.042, 0.135, 0.075], 0.008, 0.008, R2, 4);
        ball(b, 0.022, '#fff8ea', s * 0.042, 0.145, 0.077, 0, 0, 0, 1, 1);
        ball(b, 0.011, '#1c1418', s * 0.042, 0.147, 0.096, 0, 0, 0, 1, 0);
    }
    return b;
};
/** Klørne vinker, hver for seg. */
const klo = () => {
    const b = ny(),
        R = '#e2553a';
    slange(
        b,
        [
            [0, 0, 0],
            [0.06, 0.02, 0.03],
            [0.075, 0.08, 0.045],
        ],
        0.018,
        0.016,
        '#c43f2c',
        5,
        5
    );
    ball(b, 0.045, R, 0.075, 0.115, 0.05, 0, 0, 0, [0.85, 1.05, 0.6], 1);
    lokk(b, 0.026, 0.085, R, 0.052, 0.14, 0.05, 0, 0, 0.12, [1, 1, 0.7]);
    lokk(b, 0.022, 0.075, '#f58a63', 0.102, 0.135, 0.05, 0, 0, -0.35, [1, 1, 0.7]);
    return b;
};

const drake = () => {
    const b = ny();
    kalott(b, LAER2, 0.34, -0.18, 0.303);
    // Skallen: flat panne, snuten fram som en skjerm, og hull der øynene var.
    ball(b, 0.3, BEIN, 0, 0.47, -0.06, 0.1, 0, 0, [1.06, 0.56, 1.08], 2);
    ball(b, 0.2, BEIN, 0, 0.5, 0.2, 0.18, 0, 0, [0.98, 0.42, 1.25], 2);
    ball(b, 0.13, '#e8dcc0', 0, 0.47, 0.42, 0.3, 0, 0, [1.05, 0.5, 1], 2);
    // Ryggen over snuten.
    slange(
        b,
        [
            [0, 0.63, -0.12],
            [0, 0.61, 0.1],
            [0, 0.565, 0.28],
            [0, 0.53, 0.45],
        ],
        0.034,
        0.02,
        BEIN2,
        8,
        5
    );
    for (const s of [-1, 1]) {
        ball(b, 0.068, '#2a1c1e', s * 0.175, 0.53, 0.175, 0, s * 0.5, 0, [0.7, 0.72, 1.05], 1);
        ball(b, 0.027, '*#ff7a3a', s * 0.196, 0.53, 0.195, 0, 0, 0, 1, 1);
        slange(
            b,
            [
                [s * 0.1, 0.6, 0.24],
                [s * 0.2, 0.612, 0.17],
                [s * 0.255, 0.565, 0.06],
            ],
            0.028,
            0.02,
            BEIN2,
            6,
            5
        );
        ball(b, 0.024, '#2a1c1e', s * 0.052, 0.52, 0.5, 0, s * 0.4, 0, [0.7, 0.7, 1.1], 1);
        // Tennene henger ned foran panna.
        for (let i = 0; i < antall(6, 0.7); i++) {
            const t = i / 5;
            lokk(
                b,
                0.022 - t * 0.003,
                i === 5 ? 0.1 : 0.065 + (i % 2) * 0.02,
                '#fffaf0',
                s * (0.2 - t * 0.1 - (i === 5 ? 0.02 : 0)),
                0.435 + t * 0.005,
                0.2 + t * 0.285,
                Math.PI,
                0,
                s * 0.1
            );
        }
        // Hornene: store, vridde, med ringer.
        slange(
            b,
            [
                [s * 0.16, 0.6, -0.14],
                [s * 0.27, 0.72, -0.27],
                [s * 0.36, 0.76, -0.45],
                [s * 0.39, 0.9, -0.58],
            ],
            0.062,
            0.008,
            (_, y, z) => (Math.sin((y - z) * 75) > 0.3 ? '#8a7458' : '#6e5a44'),
            14,
            7
        );
        slange(
            b,
            [
                [s * 0.25, 0.5, -0.12],
                [s * 0.36, 0.5, -0.24],
                [s * 0.4, 0.44, -0.38],
            ],
            0.038,
            0.006,
            '#7d684e',
            8,
            6
        );
        slange(
            b,
            [
                [s * 0.26, 0.42, 0.02],
                [s * 0.35, 0.37, -0.06],
                [s * 0.38, 0.29, -0.16],
            ],
            0.028,
            0.005,
            '#7d684e',
            6,
            5
        );
        // Lærreim.
        slange(
            b,
            [
                [s * 0.275, 0.4, 0.03],
                [s * 0.27, 0.2, 0.05],
                [s * 0.18, 0.04, 0.11],
                [0, 0.0, 0.14],
            ],
            0.013,
            0.013,
            LAER,
            7,
            4
        );
    }
    // Sprekker i panna.
    for (const [x0, z0, x1, z1] of [
        [0.05, 0.05, 0.12, -0.08],
        [0.12, -0.08, 0.1, -0.16],
        [-0.08, 0.0, -0.13, -0.12],
    ])
        stang(
            b,
            [x0, 0.632 - Math.abs(x0) * 0.15, z0],
            [x1, 0.625 - Math.abs(x1) * 0.15, z1],
            0.005,
            0.003,
            '#8a7458',
            3
        );
    return b;
};

const balje = () => {
    const b = ny(),
        N = 14;
    ring(b, 0.27, 0.035, '#e8d9f2', TAU, 18, 0, 0.42, -0.01, Math.PI / 2 - 0.1);
    // Stavene.
    dreid(
        b,
        [
            [0, 0.46],
            [0.25, 0.46],
            [0.275, 0.47],
            [0.33, 0.7],
            [0.335, 0.72],
            [0.305, 0.72],
            [0.3, 0.68],
            [0, 0.66],
        ],
        N * 2,
        (x, y, z) =>
            y > 0.705
                ? '#c9986a'
                : Math.floor((Math.atan2(x, z) / TAU + 0.5) * N * 1) % 2
                  ? '#b07d4e'
                  : '#9a6a40',
        0,
        0,
        -0.01
    );
    for (const [y, r] of [
        [0.505, 0.29],
        [0.645, 0.322],
    ])
        ring(b, r, 0.013, JERN2, TAU, 22, 0, y, -0.01, Math.PI / 2, 0, 0, [1, 1, 1.8]);
    for (const s of [-1, 1]) {
        b.boks(0.05, 0.13, 0.075, '#a87648', s * 0.325, 0.74, -0.01, 0, 0, s * -0.1);
        ball(b, 0.02, '#3a2a20', s * 0.35, 0.76, -0.01, 0, 0, 0, [0.4, 1, 1], 1);
    }
    // Skummet bugner over kanten.
    for (let i = 0; i < antall(24, 0.6); i++) {
        const a = i * 2.4,
            r = 0.27 * Math.sqrt((i + 0.5) / 24);
        ball(
            b,
            0.055 + tilf() * 0.04,
            i % 4 ? '#fbfdff' : '#e2f1fb',
            Math.sin(a) * r,
            0.705 + (0.27 - r) * 0.25 + tilf() * 0.02,
            Math.cos(a) * r - 0.01,
            0,
            0,
            0,
            [1, 0.85, 1],
            1
        );
    }
    for (const [x, y, z, r] of [
        [0.3, 0.67, 0.16, 0.055],
        [0.315, 0.61, 0.13, 0.036],
        [-0.2, 0.68, 0.27, 0.05],
        [-0.215, 0.62, 0.262, 0.03],
    ])
        ball(b, r, '#fbfdff', x, y, z, 0, 0, 0, 1, 1);
    // En skurebørste stikker opp.
    b.boks(0.04, 0.24, 0.025, TRE, -0.13, 0.83, -0.12, 0.25, 0.3, 0.35);
    b.boks(0.075, 0.1, 0.03, TRE, -0.177, 0.945, -0.092, 0.25, 0.3, 0.35);
    for (let i = 0; i < 6; i++)
        stang(
            b,
            [-0.2 + (i % 2) * 0.035, 0.915 + Math.floor(i / 2) * 0.03, -0.075],
            [-0.205 + (i % 2) * 0.035, 0.91 + Math.floor(i / 2) * 0.03, -0.03],
            0.01,
            0.012,
            LIN,
            3
        );
    return b;
};
/** Treanda som dupper i balja. */
const treand = () => {
    const b = ny(),
        A_ = '#f0c04a';
    ball(b, 0.075, A_, 0, 0.045, 0, 0, 0, 0, [0.85, 0.75, 1.25], 2);
    ball(b, 0.05, A_, 0, 0.135, 0.055, 0, 0, 0, 1, 2);
    lokk(b, 0.026, 0.05, '#ee7a34', 0, 0.128, 0.1, Math.PI / 2, 0, 0, [1.2, 1, 0.5]);
    fjaer(b, [0, 0.06, -0.07], [0, 0.7, -0.8], [0, 1, 0.6], 0.06, 0.03, '#dba832');
    for (const s of [-1, 1]) {
        ball(b, 0.008, '#241a1a', s * 0.03, 0.15, 0.092, 0, 0, 0, 1, 0);
        ball(b, 0.045, '#dba832', s * 0.055, 0.055, -0.01, 0, 0, 0, [0.4, 0.7, 1.15], 1);
    }
    return b;
};

const krystallkrone = () => {
    const b = ny();
    const spiss = (
        x: number,
        y: number,
        z: number,
        r: number,
        h: number,
        rx: number,
        rz: number,
        f: string,
        k = ''
    ) => {
        b.legg(
            new T.CylinderGeometry(r * 0.78, r, h, 6, 1, false).translate(0, h / 2, 0),
            f,
            x,
            y,
            z,
            rx,
            0,
            rz
        );
        const e = new T.Vector3(0, h, 0).applyEuler(new T.Euler(rx, 0, rz, 'YXZ'));
        b.legg(
            new T.ConeGeometry(r * 0.78, r * 1.7, 6).translate(0, r * 0.85, 0),
            k || '*#e9fbff',
            x + e.x,
            y + e.y,
            z + e.z,
            rx,
            0,
            rz
        );
    };
    // Steinen de gror i, knudrete.
    for (let i = 0; i < antall(15, 0.8); i++) {
        const a = (i / antall(15, 0.8)) * TAU;
        stein(
            b,
            Math.sin(a) * 0.277,
            0.44 + Math.cos(a) * 0.03,
            Math.cos(a) * 0.277 - 0.02,
            0.05 + (i % 3) * 0.006,
            i % 2 ? '#5b5570' : '#6c6684',
            [1, 0.8, 0.8]
        );
    }
    const F = ['*#6fd8f2', '*#8fb4ff', '*#b69cff', '*#7ff0dc'];
    for (let i = 0; i < antall(17, 0.7); i++) {
        const a = i * 2.4 + 0.2,
            foran = Math.cos(a),
            r = 0.27,
            h = i % 4 === 0 ? 0.3 : 0.1 + ((i * 7) % 5) * 0.028,
            ut = 0.2 + ((i * 3) % 4) * 0.09;
        spiss(
            Math.sin(a) * r,
            0.445 + foran * 0.03,
            Math.cos(a) * r - 0.02,
            i % 4 === 0 ? 0.036 : 0.026,
            h,
            foran * ut,
            -Math.sin(a) * ut,
            F[i % 4]
        );
    }
    spiss(0, 0.475, 0.265, 0.042, 0.27, 0.1, 0, '*#6fd8f2');
    spiss(-0.075, 0.465, 0.262, 0.03, 0.16, 0.14, 0.16, '*#8fb4ff');
    spiss(0.075, 0.465, 0.262, 0.03, 0.18, 0.14, -0.16, '*#b69cff');
    return b;
};

const fyrhatt = () => {
    const b = ny();
    // Skjæret det står på, med skum rundt.
    dreid(
        b,
        [
            [0.25, 0.37],
            [0.35, 0.375],
            [0.37, 0.41],
            [0.3, 0.47],
            [0.2, 0.54],
            [0.15, 0.55],
        ],
        11,
        (x, y, z) => (Math.sin(x * 40 + z * 31) > 0.2 ? '#7d768c' : '#928ba2') + (y > 9 ? '' : ''),
        0,
        0,
        -0.01,
        -0.08
    );
    for (let i = 0; i < antall(14, 0.6); i++) {
        const a = (i / 14) * TAU + 0.2;
        ball(
            b,
            0.04 + (i % 3) * 0.008,
            i % 3 ? '#f4fbff' : '#a9dcea',
            Math.sin(a) * 0.36,
            0.385 + Math.cos(a) * 0.03,
            Math.cos(a) * 0.36 - 0.01,
            0,
            0,
            0,
            [1.2, 0.6, 1],
            1
        );
    }
    // Tårnet med røde band.
    dreid(
        b,
        [
            [0.165, 0.5],
            [0.155, 0.56],
            [0.146, 0.62],
            [0.137, 0.68],
            [0.129, 0.74],
            [0.12, 0.8],
            [0.112, 0.86],
            [0.105, 0.92],
        ],
        14,
        (_, y) => (Math.floor((y - 0.5) / 0.06) % 2 ? '#d2402f' : '#fffaf0'),
        0,
        0,
        -0.01
    );
    dreid(
        b,
        [
            [0.1, 0.91],
            [0.155, 0.93],
            [0.16, 0.945],
            [0.1, 0.95],
        ],
        14,
        '#4a4660',
        0,
        0,
        -0.01
    );
    // Rekkverk.
    if (!GROV.paa) {
        ring(b, 0.15, 0.005, '#4a4660', TAU, 16, 0, 0.995, -0.01, Math.PI / 2);
        for (let i = 0; i < 9; i++)
            stang(
                b,
                [Math.sin(i * 0.698) * 0.15, 0.945, Math.cos(i * 0.698) * 0.15 - 0.01],
                [Math.sin(i * 0.698) * 0.15, 0.995, Math.cos(i * 0.698) * 0.15 - 0.01],
                0.004,
                0.004,
                '#4a4660',
                3
            );
    }
    // Lyset og taket.
    dreid(
        b,
        [
            [0.078, 0.945],
            [0.082, 0.96],
            [0.082, 1.03],
            [0.076, 1.045],
        ],
        8,
        '*#ffc858',
        0,
        0,
        -0.01
    );
    for (let i = 0; i < 4; i++)
        stang(
            b,
            [Math.sin(i * 1.571) * 0.086, 0.945, Math.cos(i * 1.571) * 0.086 - 0.01],
            [Math.sin(i * 1.571) * 0.086, 1.045, Math.cos(i * 1.571) * 0.086 - 0.01],
            0.007,
            0.007,
            '#4a4660',
            3
        );
    dreid(
        b,
        [
            [0.12, 1.04],
            [0.122, 1.055],
            [0.07, 1.11],
            [0.02, 1.145],
            [0, 1.15],
        ],
        12,
        '#c23a2c',
        0,
        0,
        -0.01
    );
    ball(b, 0.018, GULL, 0, 1.165, -0.01, 0, 0, 0, 1, 1);
    // Dør, trapp og ei måke som sover på skjæret.
    b.boks(0.06, 0.09, 0.02, '#3f6f9a', 0, 0.575, 0.147, -0.12);
    for (let i = 0; i < 3; i++)
        b.boks(0.09 + i * 0.02, 0.02, 0.035, '#c9c3d6', 0, 0.52 - i * 0.022, 0.175 + i * 0.032);
    b.boks(0.034, 0.045, 0.02, '#ffd777', 0.09, 0.72, 0.09, -0.1, 0.75);
    ball(b, 0.042, '#fffdf8', -0.2, 0.52, 0.13, 0, 0.6, 0, [0.8, 0.75, 1.3], 1);
    ball(b, 0.027, '#fffdf8', -0.172, 0.56, 0.172, 0, 0, 0, 1, 1);
    lokk(b, 0.01, 0.035, '#f2a53a', -0.156, 0.556, 0.196, Math.PI / 2, 0.6);
    return b;
};

const ulvehette = () => {
    const b = ny(),
        G = '#7f8494',
        G2 = '#6a6e80',
        G3 = '#a9adba';
    kalott(
        b,
        (x, y, z) => (Math.sin(x * 47 + y * 29) + Math.sin(z * 51) > 0.7 ? G2 : G),
        0.35,
        -0.2,
        0.32
    );
    // Snuten ligger over panna, med tenner i kanten.
    ball(b, 0.17, G, 0, 0.55, 0.13, 0.25, 0, 0, [1.12, 0.66, 1.05], 2);
    dreid(
        b,
        [
            [0.105, 0],
            [0.098, 0.1],
            [0.075, 0.2],
            [0.05, 0.235],
            [0, 0.245],
        ],
        9,
        (_, y) => (y > 0.53 ? G2 : G3),
        0,
        0.51,
        0.2,
        Math.PI / 2 + 0.18,
        0,
        0,
        [1, 1, 0.72]
    );
    ball(b, 0.032, '#241e28', 0, 0.505, 0.445, 0, 0, 0, [1.15, 0.8, 0.8], 1);
    for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++)
            lokk(
                b,
                0.013,
                i === 3 ? 0.06 : 0.036,
                '#fffaf0',
                s * (0.092 - i * 0.014),
                0.452 - i * 0.004,
                0.27 + i * 0.042,
                Math.PI
            );
        ball(
            b,
            0.035,
            '#2c2834',
            s * 0.105,
            0.592,
            0.23,
            0.2,
            s * 0.4,
            s * 0.4,
            [1.2, 0.62, 0.5],
            1
        );
        ball(b, 0.018, '*#ffd34a', s * 0.107, 0.594, 0.247, 0, 0, 0, [1.2, 0.8, 0.5], 1);
        dreid(
            b,
            [
                [0.07, 0],
                [0.066, 0.05],
                [0.035, 0.13],
                [0, 0.19],
            ],
            5,
            (_, y) => (y > 0.7 ? '#4a4856' : G),
            s * 0.175,
            0.57,
            0.0,
            -0.12,
            s * -0.25,
            s * -0.28,
            [1, 1, 0.55]
        );
        dreid(
            b,
            [
                [0.042, 0],
                [0.038, 0.05],
                [0, 0.12],
            ],
            4,
            '#c9a9a4',
            s * 0.176,
            0.585,
            0.03,
            -0.12,
            s * -0.25,
            s * -0.28,
            [1, 1, 0.4]
        );
        // Kinnpelsen rammer inn ansiktet.
        for (let i = 0; i < antall(5, 0.7); i++)
            fjaer(
                b,
                [s * 0.265, 0.4 - i * 0.055, 0.12 - i * 0.012],
                [s * 0.45, -0.9, 0.25],
                [s, 0.2, 0.5],
                0.14,
                0.045,
                i % 2 ? G3 : '#c9ccd6',
                '#e4e6ec',
                -0.1
            );
    }
    // Pelsen ned over nakken og skuldrene, i tjafser.
    for (let lag = 0; lag < 3; lag++)
        for (let i = 0; i < antall(11, 0.7); i++) {
            const a = Math.PI + (i / (antall(11, 0.7) - 1) - 0.5) * (2.7 + lag * 0.2),
                r = 0.285 + lag * 0.012;
            fjaer(
                b,
                [Math.sin(a) * r, 0.4 - lag * 0.13, Math.cos(a) * r - 0.01],
                [Math.sin(a) * 0.5, -1, Math.cos(a) * 0.5],
                [Math.sin(a), 0.2, Math.cos(a)],
                0.2 + tilf() * 0.05,
                0.06,
                [G2, G, G3][lag],
                lag === 2 ? '#c9ccd6' : G3,
                -0.12,
                0.25
            );
        }
    for (let i = 0; i < antall(7); i++)
        fjaer(
            b,
            [i % 2 ? 0.025 : -0.025, 0.63 - i * 0.02, 0.03 - i * 0.05],
            [0, 0.55, -1],
            [0, 1, 0.4],
            0.13,
            0.03,
            '#565a6c',
            G2
        );
    return b;
};

const tussehette = () => {
    const b = ny(),
        B = '#6d6a5a',
        B2 = '#5b594c';
    kalott(
        b,
        (x, y, z) => (Math.sin(y * 70 + Math.sin(Math.atan2(x, z) * 5)) > 0.55 ? B2 : B),
        0.355,
        -0.2,
        0.314
    );
    // Spissen er bøyd bakover og bundet med hyssing.
    slange(
        b,
        [
            [0, 0.48, -0.06],
            [0, 0.66, -0.12],
            [0.01, 0.8, -0.22],
            [0.03, 0.83, -0.35],
            [0.045, 0.76, -0.44],
        ],
        0.22,
        0.022,
        (_, y, z) => (Math.sin((y - z) * 60) > 0.6 ? B2 : B),
        13,
        10
    );
    ring(b, 0.112, 0.014, '#d2b27a', TAU, 12, 0.01, 0.755, -0.18, 1.0);
    ring(b, 0.108, 0.012, '#c49f64', TAU, 12, 0.01, 0.775, -0.195, 1.0);
    for (let i = 0; i < 4; i++)
        fjaer(
            b,
            [0.045, 0.75, -0.445],
            [(i - 1.5) * 0.3, -0.8, -0.3],
            [0, 0.3, -1],
            0.12,
            0.018,
            i % 2 ? '#8a7a5a' : '#a3926c'
        );
    // Rødt fôr i kanten, lapper og store sting.
    ring(
        b,
        0.302,
        0.028,
        '#a8483a',
        TAU,
        20,
        0,
        0.375,
        0.008,
        Math.PI / 2 - 0.2,
        0,
        0,
        [1, 1, 1.2]
    );
    b.fas(0.008).boks(0.13, 0.12, 0.02, '#8a7f4e', 0.16, 0.545, 0.17, -0.55, 0.75, 0.2).fas(0);
    for (let i = 0; i < 5; i++)
        stang(
            b,
            [0.09 + i * 0.03, 0.488 + i * 0.004, 0.262 - i * 0.02],
            [0.095 + i * 0.03, 0.46 + i * 0.004, 0.272 - i * 0.02],
            0.005,
            0.005,
            '#d2b27a',
            3
        );
    ball(b, 0.03, '#d2b27a', -0.1, 0.5, 0.22, 0, 0, 0, [1, 1, 0.5], 1);
    // Mose og en liten snegle.
    mose(b, -0.2, 0.52, -0.05, 0.06);
    mose(b, -0.16, 0.56, -0.1, 0.05, '#86b14a');
    ball(b, 0.035, '#c98a4e', -0.19, 0.575, -0.03, 0, 0, 0, [0.6, 1, 1], 1);
    ball(b, 0.018, '#e8cda0', -0.19, 0.555, 0.01, 0, 0, 0, [0.7, 0.6, 1.9], 1);
    return b;
};
/** Ørene til haugtussen rykker når de hører noe. Roten er i nullpunktet, og øret peker mot +x. */
const tusseore = () => {
    const b = ny(),
        H = '#8f9a72';
    const o = (s: number, f: string, f2: string, dz: number) =>
        toy(
            b,
            4,
            7,
            (u, v) => {
                const br = Math.sin(Math.min(1, v * 1.15 + 0.12) * Math.PI) * 0.095 * s + 0.004,
                    x = v * 0.4 * s;
                return [
                    x,
                    0.03 + v * v * 0.09 + (u - 0.5) * 2 * br,
                    dz - Math.abs(u - 0.5) * 0.07 * (1 - v) + Math.sin(u * Math.PI) * -0.02,
                ];
            },
            (_, y) => (y > 0.13 ? f2 : f)
        );
    o(1, H, '#7d8862', 0);
    o(0.72, '#d9a08a', '#c78a74', 0.018);
    ring(b, 0.02, 0.005, GULL, TAU, 8, 0.2, -0.045, 0.02);
    for (let i = 0; i < 3; i++)
        fjaer(b, [0.39, 0.12, 0], [1, 0.4 + (i - 1) * 0.5, 0], [0, 0, 1], 0.07, 0.008, '#4f5540');
    return b;
};

const hjelm = () => {
    const b = ny();
    kalott(b, (_, y) => (y > 0.5 ? JERN : '#7c8292'), 0.385, -0.12, 0.312);
    // Banda over issen og rundt panna, med nagler.
    ring(b, 0.306, 0.02, JERN2, TAU, 24, 0, 0.408, -0.005, Math.PI / 2 - 0.12, 0, 0, [1, 1, 1.9]);
    for (const r of [0, Math.PI / 2])
        ring(b, 0.302, 0.017, JERN2, Math.PI, 16, 0, 0.3, -0.015, 0, r, 0, [1, 1, 1.7]);
    dreid(
        b,
        [
            [0.05, 0.585],
            [0.045, 0.61],
            [0.012, 0.64],
            [0, 0.655],
        ],
        8,
        JERN2,
        0,
        0,
        -0.025
    );
    for (let i = 0; i < antall(12, 0.6); i++) {
        const a = (i / antall(12, 0.6)) * TAU + 0.26,
            z = Math.cos(a) * 0.325;
        ball(b, 0.013, '#c9cedb', Math.sin(a) * 0.325, 0.408 + z * 0.12, z - 0.005, 0, 0, 0, 1, 0);
    }
    // Brillevernet fra den eneste vikinghjelmen vi har funnet hel. Her er det gull på.
    for (const s of [-1, 1]) {
        ring(
            b,
            0.078,
            0.017,
            GULL2,
            TAU,
            14,
            s * 0.1,
            0.292,
            0.278,
            0,
            s * 0.3,
            0,
            [1.05, 0.95, 1]
        );
        slange(
            b,
            [
                [s * 0.01, 0.38, 0.305],
                [s * 0.1, 0.4, 0.29],
                [s * 0.19, 0.37, 0.245],
            ],
            0.024,
            0.016,
            GULL2,
            6,
            5
        );
    }
    lokk(b, 0.026, 0.13, GULL2, 0, 0.32, 0.302, Math.PI, 0, 0, [1, 1, 0.6]);
    // Ringbrynja bak: rader av små ringer.
    toy(
        b,
        14,
        7,
        (u, v) => {
            const a = Math.PI + (u - 0.5) * 3.7,
                r = 0.302 + v * 0.03;
            return [
                Math.sin(a) * r,
                0.385 - v * 0.27 + Math.cos(a) * 0.045,
                Math.cos(a) * r - 0.01,
            ];
        },
        (x, y, z) =>
            (Math.floor(y * 40) + Math.floor(Math.atan2(x, -z) * 13)) % 2 ? '#777d8e' : '#5b6072'
    );
    return b;
};

const gevir = () => {
    const b = ny();
    ring(
        b,
        0.282,
        0.03,
        '#6b5138',
        TAU,
        20,
        0,
        0.425,
        -0.01,
        Math.PI / 2 - 0.12,
        0,
        0,
        [1, 1, 1.3]
    );
    for (let i = 0; i < antall(16, 0.6); i++) {
        const a = (i / antall(16, 0.6)) * TAU;
        mose(
            b,
            Math.sin(a) * 0.285,
            0.435 + Math.cos(a) * 0.035,
            Math.cos(a) * 0.285 - 0.01,
            0.046 + (i % 3) * 0.008,
            ['#6f9a3f', '#86b14a', '#a8c46a'][i % 3]
        );
    }
    const H = (_: number, y: number) => (y > 0.92 ? '#efe2c6' : y > 0.7 ? '#cdb48c' : '#a98a62');
    for (const s of [-1, 1]) {
        const p = (x: number, y: number, z: number): V3 => [s * x, y, z];
        // Hovedstanga, og takkene som går fram og opp.
        slange(
            b,
            [
                p(0.16, 0.47, -0.02),
                p(0.3, 0.62, -0.08),
                p(0.46, 0.78, -0.12),
                p(0.5, 0.98, -0.05),
                p(0.43, 1.16, 0.02),
            ],
            0.042,
            0.01,
            H,
            14,
            7
        );
        slange(
            b,
            [p(0.22, 0.53, -0.04), p(0.27, 0.58, 0.1), p(0.26, 0.7, 0.2)],
            0.026,
            0.006,
            H,
            7,
            6
        );
        slange(
            b,
            [p(0.34, 0.66, -0.09), p(0.42, 0.7, 0.03), p(0.42, 0.83, 0.12)],
            0.024,
            0.006,
            H,
            7,
            6
        );
        slange(
            b,
            [p(0.455, 0.78, -0.12), p(0.58, 0.86, -0.14), p(0.64, 1.0, -0.1)],
            0.025,
            0.006,
            H,
            7,
            6
        );
        slange(
            b,
            [p(0.5, 0.95, -0.06), p(0.6, 1.05, -0.02), p(0.6, 1.16, 0.05)],
            0.02,
            0.005,
            H,
            6,
            5
        );
        slange(
            b,
            [p(0.48, 1.03, -0.03), p(0.38, 1.1, -0.1), p(0.36, 1.21, -0.12)],
            0.018,
            0.005,
            H,
            6,
            5
        );
        // Lav som henger fra takkene, og små lys som sitter der.
        for (const [x, y, z, l] of [
            [0.4, 0.73, -0.11, 0.2],
            [0.57, 0.86, -0.14, 0.24],
            [0.47, 0.88, -0.09, 0.16],
            [0.26, 0.61, 0.12, 0.12],
        ])
            lav(b, s * x, y, z, l, 0.07, '#9fb59a', 3);
        for (const [x, y, z, r] of [
            [0.26, 0.715, 0.205, 0.02],
            [0.42, 0.845, 0.125, 0.022],
            [0.645, 1.015, -0.1, 0.024],
            [0.43, 1.175, 0.025, 0.026],
            [0.605, 1.175, 0.055, 0.018],
            [0.36, 1.225, -0.12, 0.018],
        ])
            ball(b, r, '*#b8ffd9', s * x, y, z, 0, 0, 0, 1, 1);
    }
    for (let i = 0; i < 5; i++)
        blomst(
            b,
            [(i - 2) * 0.09, 0.485 - Math.abs(i - 2) * 0.012, 0.275 - Math.abs(i - 2) * 0.03],
            [(i - 2) * 0.3, 0.6, 1],
            0.036,
            5,
            '*#d8fff0',
            '#ffe9a0'
        );
    return b;
};

const snohetta = () => {
    const b = ny();
    // Fjellet: et lavt grønt fjellbelte, grå vegger og snø øverst. Kantete, som hogd ut.
    const profil: [number, number][] = [
            [0.25, 0.375],
            [0.4, 0.38],
            [0.39, 0.43],
            [0.33, 0.52],
            [0.255, 0.65],
            [0.17, 0.78],
            [0.085, 0.9],
            [0.015, 0.99],
        ],
        g = new T.LatheGeometry(
            profil.map(([r, y]) => new T.Vector2(r, y)),
            GROV.paa ? 9 : 14
        ),
        p = g.attributes.position;
    const n = profil.length;
    for (let i = 0; i < p.count; i++) {
        const k = i % n,
            s = Math.floor(i / n) % (GROV.paa ? 9 : 14),
            u =
                k > 1 && k < n - 1
                    ? 1 + 0.2 * Math.sin(s * 2.3 + k * 1.1) + 0.12 * Math.sin(s * 5.1 + k * 2.7)
                    : 1,
            topp = k > 4 ? (k - 4) * 0.018 : 0;
        p.setXYZ(
            i,
            p.getX(i) * u + topp,
            p.getY(i) + (k > 1 && k < 6 ? 0.03 * Math.sin(s * 3.7) : 0),
            p.getZ(i) * u - 0.015
        );
    }
    const f = g.toNonIndexed();
    f.computeVertexNormals();
    b.legg(f, (x, y, z) => {
        const kant =
            0.7 + 0.055 * Math.sin(Math.atan2(x, z) * 5) + 0.03 * Math.sin(Math.atan2(x, z) * 11);
        return y > kant
            ? Math.sin(x * 50 + y * 20) > 0.4
                ? '#e4eefa'
                : '#ffffff'
            : y < 0.47
              ? '#7f9a55'
              : Math.sin(y * 45 + x * 18) > 0.2
                ? '#8b86a0'
                : '#767189';
    });
    // En nabotopp.
    b.legg(
        new T.ConeGeometry(0.15, 0.33, 6).translate(0, 0.165, 0),
        (_, y) => (y > 0.68 ? '#ffffff' : '#7f7a94'),
        -0.2,
        0.47,
        -0.13,
        0.1,
        0.4,
        0.14
    );
    // Snøfonner i rennene.
    for (let i = 0; i < antall(5); i++) {
        const a = i * 1.35 + 0.5;
        ball(
            b,
            0.055,
            '#f3f8ff',
            Math.sin(a) * 0.29,
            0.56 - (i % 2) * 0.05,
            Math.cos(a) * 0.29 - 0.02,
            0,
            a,
            0,
            [0.6, 1.3, 0.5],
            1
        );
    }
    for (const [a, r, h] of [
        [0.55, 0.36, 0.17],
        [0.8, 0.37, 0.13],
        [-1.2, 0.36, 0.16],
        [-1.5, 0.37, 0.12],
        [2.3, 0.36, 0.18],
        [2.6, 0.365, 0.14],
        [-2.5, 0.36, 0.15],
    ].slice(0, antall(7, 0.6)))
        gran(b, Math.sin(a) * r, 0.42 + Math.cos(a) * 0.0, Math.cos(a) * r - 0.015, h);
    // Hytta: rød, med hvit karm, lys i vinduet og torv på taket.
    const X = -0.12,
        Z = 0.335,
        Y = 0.47;
    b.boks(0.13, 0.085, 0.1, '#b8402f', X, Y, Z, 0, -0.3);
    b.gavl(0.15, 0.13, 0.06, '#6f8f42', X, Y + 0.042, Z, -0.3);
    b.boks(0.034, 0.034, 0.012, '#fffaf0', X - 0.045, Y + 0.004, Z + 0.043, 0, -0.3);
    b.boks(0.024, 0.024, 0.016, '#ffd777', X - 0.045, Y + 0.004, Z + 0.043, 0, -0.3);
    b.boks(0.03, 0.055, 0.012, '#fffaf0', X + 0.012, Y - 0.012, Z + 0.058, 0, -0.3);
    b.boks(0.026, 0.06, 0.026, '#9a93a6', X + 0.03, Y + 0.105, Z - 0.02, 0, -0.3);
    return b;
};
/** Skyene driver sakte rundt fjellet. */
const skykrans = () => {
    const b = ny();
    for (const [a, s, y] of [
        [0.4, 1, 0],
        [2.3, 1.25, 0.05],
        [4.4, 0.9, -0.03],
    ])
        for (let i = 0; i < 4; i++) {
            const v = a + (i - 1.5) * 0.17;
            ball(
                b,
                (0.055 - Math.abs(i - 1.5) * 0.012) * s,
                i % 2 ? '#ffffff' : '#eaf1fb',
                Math.sin(v) * 0.37,
                y + (i % 2) * 0.02,
                Math.cos(v) * 0.37,
                0,
                v,
                0,
                [1.25, 0.75, 0.8],
                1
            );
        }
    return b;
};

/** Krona til Kong Krimskrams: alt han har stjålet, bøyd i ring og bundet med rød tråd. */
export const krimskrone = () => {
    const b = ny(),
        R = 0.285;
    // Bandet er en gammel tønnering.
    ring(b, R, 0.03, JERN2, TAU, 26, 0, 0.43, -0.01, Math.PI / 2 - 0.12, 0, 0, [1, 1, 1.9]);
    ring(b, R + 0.012, 0.012, GULL2, TAU, 26, 0, 0.475, -0.015, Math.PI / 2 - 0.12);
    ring(b, R + 0.012, 0.012, GULL2, TAU, 26, 0, 0.385, -0.005, Math.PI / 2 - 0.12);
    const N = 9;
    for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU,
            x = Math.sin(a),
            z = Math.cos(a),
            y = 0.44 + z * 0.034,
            s = R + 0.022,
            h = [0.3, 0.2, 0.25, 0.18, 0.27, 0.27, 0.18, 0.25, 0.2][i];
        if (i % 3 === 1) {
            // Gaffel
            stang(
                b,
                [x * s, y, z * s],
                [x * (s + 0.03), y + h, z * (s + 0.03)],
                0.014,
                0.012,
                JERN,
                5
            );
            for (const k of [-1, 0, 1])
                stang(
                    b,
                    [x * (s + 0.03) + z * k * 0.026, y + h, z * (s + 0.03) - x * k * 0.026],
                    [x * (s + 0.045) + z * k * 0.03, y + h + 0.09, z * (s + 0.045) - x * k * 0.03],
                    0.009,
                    0.004,
                    '#c3cbdc',
                    4
                );
        } else {
            // Skje
            const f = i % 2 ? '#c3cbdc' : GULL;
            stang(
                b,
                [x * s, y, z * s],
                [x * (s + 0.035), y + h, z * (s + 0.035)],
                0.013,
                0.012,
                f,
                5
            );
            ball(
                b,
                0.05,
                f,
                x * (s + 0.045),
                y + h + 0.05,
                z * (s + 0.045),
                0,
                a,
                0,
                [0.85, 1.25, 0.4],
                1
            );
        }
        // Mellom skjeene: knapper og glassbiter, sydd fast med rød tråd.
        const c = ((i + 0.5) / N) * TAU,
            f = ['#e0344a', '#3f8be0', '#ffd45a', '#3fbf7a'][i % 4];
        ball(
            b,
            0.033,
            i % 2 ? '*' + f : f,
            Math.sin(c) * (R + 0.026),
            0.43 + Math.cos(c) * 0.034,
            Math.cos(c) * (R + 0.026) - 0.01,
            0,
            c,
            0,
            [1, 1, 0.45],
            1
        );
    }
    // Den store nøkkelen foran, som ingen vet hva åpner.
    ring(b, 0.05, 0.014, GULL3, TAU, 12, 0, 0.55, R + 0.06);
    stang(b, [0, 0.5, R + 0.06], [0, 0.36, R + 0.066], 0.014, 0.014, GULL, 5);
    b.boks(0.045, 0.02, 0.016, GULL, 0.026, 0.385, R + 0.066);
    b.boks(0.035, 0.02, 0.016, GULL, 0.022, 0.42, R + 0.066);
    return b;
};
/** Ungen som ble med på kjøpet. Den titter opp av krona. */
const krimsunge = () => {
    const b = ny(),
        G = '#86b266',
        G2 = '#74a055';
    ball(b, 0.13, G, 0, 0.06, 0, 0, 0, 0, [1.08, 0.92, 1], 2);
    for (const s of [-1, 1]) {
        stang(b, [s * 0.1, 0.07, 0], [s * 0.27, 0.13, -0.03], 0.05, 0.006, G2, 5);
        ball(b, 0.036, '#fff6d8', s * 0.05, 0.085, 0.108, 0, 0, 0, 1, 1);
        ball(b, 0.017, '#2a2230', s * 0.05, 0.085, 0.14, 0, 0, 0, 1, 1);
        // Fingrene holder i kanten.
        ball(b, 0.028, G2, s * 0.13, -0.02, 0.15, 0, 0, 0, 1, 0);
    }
    ball(b, 0.024, G2, 0, 0.05, 0.135, 0, 0, 0, [0.9, 0.8, 1.2], 1);
    for (let i = 0; i < 3; i++)
        stang(b, [0, 0.16, 0], [(i - 1) * 0.05, 0.25, -0.02], 0.012, 0.003, '#c7512f', 4);
    return b;
};

/** Krona til Barkekallen: et band av bark, greiner med høstlauv og rav som gløder. */
const barkekrone = () => {
    const b = ny();
    ring(
        b,
        0.285,
        0.042,
        '#6b4e34',
        TAU,
        20,
        0,
        0.42,
        -0.01,
        Math.PI / 2 - 0.12,
        0,
        0,
        [1, 1, 1.5]
    );
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
            s = Math.sin(a),
            c = Math.cos(a),
            // Høyest bak, så ansiktet er fritt.
            h = 0.24 + (1 - c) * 0.1 + (i % 2) * 0.05;
        slange(
            b,
            [
                [s * 0.28, 0.42, c * 0.28],
                [s * 0.33, 0.42 + h * 0.5, c * 0.33],
                [s * 0.36 + 0.03, 0.42 + h, c * 0.36],
            ],
            0.03,
            0.006,
            i % 2 ? '#84613f' : '#5e4530',
            6,
            5
        );
        for (let n = 0; n < 2; n++)
            ball(
                b,
                0.042,
                ['#d9742c', '#e8b03c', '#8fb84a'][(i + n) % 3],
                s * (0.33 + n * 0.03),
                0.42 + h * (0.55 + n * 0.35),
                c * (0.33 + n * 0.03),
                0,
                a,
                0.5,
                [1.4, 0.45, 1],
                1
            );
    }
    for (const x of [-0.13, 0, 0.13])
        ball(b, x ? 0.026 : 0.038, '*#ffb03a', x, 0.43, 0.315 - Math.abs(x) * 0.25, 0, 0, 0, 1, 1);
    return b;
};
/** Huset til Borghild, så lite at det får plass på hodet, med litt av haugen under. */
const hushatt = () => {
    const b = ny(),
        G = '#7fae45',
        G2 = '#5f8f38',
        Y = 0.62;
    ball(b, 0.35, G, 0, 0.4, -0.02, 0, 0, 0, [1.08, 0.62, 1.08], 2);
    ring(b, 0.33, 0.045, G2, TAU, 20, 0, 0.42, -0.01, Math.PI / 2 - 0.1);
    // Håret til trollungen stikker fram her og der.
    for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + 0.35,
            s = Math.sin(a),
            c = Math.cos(a);
        stang(
            b,
            [s * 0.32, 0.44, c * 0.32],
            [s * 0.42, 0.54, c * 0.42],
            0.018,
            0.004,
            '#c7643a',
            4
        );
    }
    b.boks(0.34, 0.2, 0.27, '#f6e8cf', 0, Y + 0.09, -0.02);
    for (const x of [-0.175, 0.175])
        for (const z of [-0.155, 0.115]) b.boks(0.03, 0.22, 0.03, '#7c5033', x, Y + 0.1, z);
    for (const s of [-1, 1]) {
        b.boks(0.42, 0.035, 0.25, '#b8433a', 0, Y + 0.265, -0.02 + s * 0.095, s * 0.72);
        b.boks(0.09, 0.09, 0.012, '*#ffd98a', s * 0.105, Y + 0.11, 0.12);
    }
    b.boks(0.075, 0.14, 0.014, '#6b8fc4', 0, Y + 0.07, 0.12);
    b.boks(0.07, 0.17, 0.07, '#a79fae', 0.1, Y + 0.36, -0.07);
    b.boks(0.09, 0.03, 0.09, '#8d8496', 0.1, Y + 0.45, -0.07);
    // Den lille stien, og et gjerde.
    for (let i = 0; i < 5; i++)
        b.boks(0.018, 0.07, 0.014, '#e8d3a8', -0.24 + i * 0.05, Y - 0.03, 0.2);
    return b;
};
/** Brudekrona til Astrid: høy, av sølv og gull, med blader som dingler. */
const brudekrone = () => {
    const b = ny(),
        GULLET = '#f2c04e',
        SOLVET = '#e6e4ef';
    ring(b, 0.27, 0.035, GULLET, TAU, 24, 0, 0.44, -0.01, Math.PI / 2);
    ring(b, 0.285, 0.022, SOLVET, TAU, 24, 0, 0.52, -0.01, Math.PI / 2);
    for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU,
            s = Math.sin(a),
            c = Math.cos(a),
            stor = i % 2 ? 0 : 1;
        stang(
            b,
            [s * 0.275, 0.45, c * 0.275 - 0.01],
            [s * 0.34, 0.66 + stor * 0.1, c * 0.34 - 0.01],
            0.036,
            0.012,
            stor ? GULLET : SOLVET,
            5
        );
        ball(
            b,
            stor ? 0.036 : 0.026,
            stor ? '#d8263c' : GULLET,
            s * 0.345,
            0.68 + stor * 0.1,
            c * 0.345 - 0.01,
            0,
            0,
            0,
            1,
            1
        );
        // De små bladene henger fritt nederst.
        ball(b, 0.03, SOLVET, s * 0.31, 0.385, c * 0.31 - 0.01, 0, a, 0, [0.9, 1.5, 0.35], 1);
        b.boks(
            0.075,
            0.075,
            0.02,
            i % 2 ? GULLET : SOLVET,
            s * 0.29,
            0.48,
            c * 0.29 - 0.01,
            0,
            a,
            0.785
        );
    }
    return b;
};
/** Hjelmen med hornene til Store Bukken Bruse. De ruller seg nesten helt rundt. */
const bukkehorn = () => {
    const b = ny(),
        STAAL = '#8f93a8',
        BRONSE = '#d9a24a';
    ball(b, 0.33, STAAL, 0, 0.36, -0.01, 0, 0, 0, [1.04, 0.86, 1.06], 2);
    ring(b, 0.325, 0.04, BRONSE, TAU, 22, 0, 0.36, -0.01, Math.PI / 2);
    // Ragg langs kanten og en kam på toppen.
    for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        ball(
            b,
            0.06,
            i % 2 ? '#453f55' : '#5b5468',
            Math.sin(a) * 0.335,
            0.315,
            Math.cos(a) * 0.335 - 0.01,
            0,
            a,
            0,
            [1, 1.2, 0.6],
            1
        );
    }
    for (let i = 0; i < 6; i++)
        ball(
            b,
            0.055,
            i % 2 ? '#d9d2e6' : '#8f86a6',
            0,
            0.655 - Math.abs(i - 2) * 0.022,
            0.16 - i * 0.075,
            0,
            0,
            0,
            [0.7, 1.3, 1],
            1
        );
    for (const s of [-1, 1]) {
        ring(b, 0.115, 0.035, BRONSE, TAU, 12, s * 0.26, 0.47, 0, 0, Math.PI / 2 - s * 0.3, 0);
        slange(
            b,
            [
                [s * 0.24, 0.46, 0],
                [s * 0.42, 0.66, -0.06],
                [s * 0.6, 0.62, -0.2],
                [s * 0.68, 0.4, -0.18],
                [s * 0.62, 0.24, 0.02],
                [s * 0.58, 0.28, 0.2],
                [s * 0.68, 0.4, 0.26],
            ],
            0.1,
            0.014,
            (x, y, z) => (Math.sin(z * 60 + y * 46 + Math.abs(x) * 24) > 0 ? '#f0dcae' : '#c7a468'),
            24,
            8
        );
    }
    ball(b, 0.05, '*#ffd15a', 0, 0.42, 0.33, 0, 0, 0, 1, 1);
    return b;
};
/** Røyken fra pipa. */
const hattroyk = () => {
    const b = ny();
    ball(b, 0.05, '#f2eef6', 0, 0, 0, 0, 0, 0, 1, 1);
    return b;
};
export const HATTDELER = {
    hushatt,
    brudekrone,
    bukkehorn,
    hattroyk,
    krimskrone,
    krimsunge,
    mollehatt,
    mollevinger,
    trollskog,
    krans,
    sommerfugler,
    reir,
    reirunger,
    krone,
    ravnelue,
    nokk,
    nokkoyne,
    fluesopp,
    kraakehatt,
    kraaka,
    revelue,
    revehale,
    sostre,
    bjellelue,
    storbjelle,
    lyskrone,
    flammer,
    sydvest,
    krabbe,
    klo,
    drake,
    balje,
    treand,
    krystallkrone,
    fyrhatt,
    ulvehette,
    tussehette,
    tusseore,
    hjelm,
    gevir,
    snohetta,
    skykrans,
    barkekrone,
    draughatt,
    fimbulhorn,
    slaggkrone,
    vevkrone,
};
export const froTil = (k: string) =>
    fro(k.length * 131 + k.charCodeAt(0) * 7 + k.charCodeAt(k.length - 1));
