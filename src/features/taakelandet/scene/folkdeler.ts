// Delene folk er satt sammen av. Hver del har nullpunktet i leddet den henger i,
// og «!» i fargen betyr at den farges for hver enkelt: hud, hår, kjole eller bukse.

import * as T from 'three';
import { klem } from '../regler/tall';
import { fro, ny, stoffhint, type Bygg } from './bygg';
import { EMNE } from './emner';
import { GLATT, GROV, ball, dreid, kapsel, lokk, ring, slange, stang, toy } from './former';

const LAER = '#7a5136',
    LAER2 = '#5c3b28',
    GULL = '#f2c04e',
    LIN = '#f6e9c8',
    TREV = '#9a6a42';

/* ---------- kropp og lemmer ---------- */
const laar = () =>
    dreid(
        ny(),
        [
            [0, -0.3],
            [0.066, -0.29],
            [0.078, -0.18],
            [0.092, -0.04],
            [0.08, 0.04],
            [0, 0.07],
        ],
        7,
        '!#ffffff'
    );
const legg = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.066, -0.225],
            [0.068, -0.19],
            [0.082, -0.1],
            [0.085, -0.03],
            [0.05, 0.05],
        ],
        8,
        (_, y) => (y < -0.19 ? '#b8894f' : LAER)
    );
    // Brettekanten på støvelen.
    dreid(
        b,
        [
            [0.086, -0.095],
            [0.102, -0.085],
            [0.1, -0.04],
            [0.07, -0.035],
        ],
        8,
        '#c79a6a'
    );
    ball(b, 0.078, LAER, 0, -0.27, 0.042, 0, 0, 0, [0.92, 0.84, 1.55], 1);
    return ball(b, 0.08, LAER2, 0, -0.318, 0.044, 0, 0, 0, [0.97, 0.34, 1.6], 1);
};
const overarm = () =>
    dreid(
        ny(),
        [
            [0, -0.25],
            [0.06, -0.235],
            [0.068, -0.13],
            [0.084, -0.01],
            [0.072, 0.055],
            [0, 0.085],
        ],
        7,
        '!#ffffff'
    );
const underarm = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.056, -0.12],
            [0.064, -0.03],
            [0.05, 0.03],
            [0, 0.055],
        ],
        7,
        '!#ffffff'
    );
    dreid(
        b,
        [
            [0.049, -0.212],
            [0.053, -0.175],
            [0.055, -0.155],
            [0.062, -0.11],
            [0.066, -0.095],
            [0.055, -0.085],
        ],
        7,
        (_, y) => (y < -0.155 && y > -0.175 ? GULL : LAER)
    );
    return b;
};
const haand = () => {
    const b = ball(ny(), 0.056, '!#ffffff', 0, -0.038, 0.004, 0, 0, 0, [0.82, 1.1, 1.05], 1);
    ball(b, 0.043, '!#f6ecec', 0, -0.078, 0.022, 0, 0, 0, [0.95, 0.9, 1.05], 0);
    return ball(b, 0.026, '!#ffffff', 0, -0.03, 0.062, 0.7, 0, 0, [0.95, 1.5, 0.95], 0);
};
/** Kjolen: smal i livet, vid nederst, med folder i skjørtet. */
const kjole: [number, number][] = [
    [0.16, -0.11],
    [0.29, -0.14],
    [0.297, -0.105],
    [0.294, -0.09],
    [0.268, 0.02],
    [0.228, 0.14],
    [0.196, 0.235],
    [0.204, 0.33],
    [0.226, 0.45],
    [0.226, 0.54],
    [0.19, 0.61],
    [0.11, 0.655],
    [0.07, 0.67],
];
const skjort = (g: T.BufferGeometry, n: number, dyp: number) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const y = p.getY(i),
            k = Math.max(0, Math.min(1, (0.16 - y) / 0.28)),
            a = Math.atan2(p.getX(i), p.getZ(i)),
            m = 1 + dyp * k * Math.sin(a * n);
        p.setXYZ(i, p.getX(i) * m, y, p.getZ(i) * m);
    }
    return g;
};
const dreibenk = (profil: [number, number][], n: number, foldes = 0) =>
    skjort(
        new T.LatheGeometry(
            profil.map(([a, y]) => new T.Vector2(a, y)),
            n
        ),
        6,
        foldes
    );
const OVAL: [number, number, number] = [1, 1, 0.78];
const kropp = () => {
    const b = ny();
    b.legg(
        dreibenk(kjole, 14, 0.05),
        (_, y) => (y < -0.115 ? LIN : y < -0.095 ? GULL : '!#ffffff'),
        0,
        0,
        0,
        0,
        0,
        0,
        OVAL
    );
    // Bånd langs kanten, belte med spenne, pung og snøring i halsen.
    ring(b, 0.2, 0.026, LAER2, Math.PI * 2, 13, 0, 0.225, 0, Math.PI / 2, 0, 0, [1, 0.8, 1.5]);
    if (GROV.paa) return b;
    ring(b, 0.034, 0.011, GULL, Math.PI * 2, 9, 0, 0.225, 0.176, 0, 0, 0, [1.1, 1, 1]);
    ball(b, 0.062, LAER, -0.17, 0.165, 0.09, 0, 0.5, 0.1, [0.95, 1.15, 0.6], 2);
    ball(b, 0.04, LAER2, -0.172, 0.205, 0.105, 0, 0.5, 0.1, [1.35, 0.6, 0.75], 1);
    ring(b, 0.082, 0.026, LIN, Math.PI * 2, 12, 0, 0.652, 0.004, Math.PI / 2, 0, 0, [1, 0.95, 1]);
    b.boks(0.05, 0.16, 0.02, LIN, 0, 0.55, 0.162, -0.13);
    for (let i = 0; i < 3; i++)
        for (const s of [-1, 1])
            b.boks(0.068, 0.012, 0.012, LAER2, 0, 0.505 + i * 0.045, 0.174, -0.12, 0, s * 0.5);
    return b;
};
/** Skinnvest med pelskrage. */
const vest1 = () => {
    const b = ny();
    b.legg(
        dreibenk(
            [
                [0.27, 0.0],
                [0.292, 0.005],
                [0.283, 0.06],
                [0.243, 0.15],
                [0.214, 0.235],
                [0.222, 0.33],
                [0.246, 0.45],
                [0.246, 0.54],
                [0.205, 0.615],
                [0.12, 0.655],
            ],
            13,
            0.03
        ),
        (_, y) => (y < 0.05 ? '#5a3c2a' : '#96653f'),
        0,
        0,
        0,
        0,
        0,
        0,
        OVAL
    );
    ring(
        b,
        0.212,
        0.028,
        '#4d3223',
        Math.PI * 2,
        16,
        0,
        0.228,
        0,
        Math.PI / 2,
        0,
        0,
        [1, 0.8, 1.5]
    );
    ring(b, 0.036, 0.012, GULL, Math.PI * 2, 9, 0, 0.228, 0.19);
    for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + 0.28;
        ball(
            b,
            0.07,
            i % 2 ? '#d9cdc0' : '#c2b3a6',
            Math.sin(a) * 0.15,
            0.62 + Math.cos(a) * -0.02,
            Math.cos(a) * 0.115,
            a,
            a,
            0,
            [1, 0.8, 1],
            1
        );
    }
    for (const s of [-1, 1])
        ball(b, 0.1, '#6f4930', s * 0.235, 0.575, 0, 0, 0, s * -0.5, [1.05, 0.62, 1.1], 2);
    return b;
};
/** Radene i ringbrynja, nedenfra. */
const RADER = [-0.02, 0.03, 0.08, 0.14, 0.19, 0.235, 0.28, 0.335, 0.39, 0.445, 0.495, 0.545, 9];
/** Ringbrynje med skulderplater. */
const vest2 = () => {
    const b = ny();
    b.legg(
        dreibenk(
            [
                [0.292, -0.045],
                [0.297, -0.02],
                [0.283, 0.03],
                [0.265, 0.08],
                [0.244, 0.14],
                [0.227, 0.19],
                [0.216, 0.235],
                [0.219, 0.28],
                [0.227, 0.335],
                [0.238, 0.39],
                [0.249, 0.445],
                [0.253, 0.495],
                [0.247, 0.545],
                [0.206, 0.615],
                [0.105, 0.665],
            ],
            13,
            0.04
        ),
        (_, y) => (RADER.findIndex((q) => y < q) % 2 ? '#a7b1c6' : '#bbc5d8'),
        0,
        0,
        0,
        0,
        0,
        0,
        OVAL
    );
    ring(b, 0.292, 0.014, GULL, Math.PI * 2, 14, 0, -0.035, 0, Math.PI / 2, 0, 0, [1, 0.79, 1]);
    ring(b, 0.216, 0.03, '#4d3223', Math.PI * 2, 13, 0, 0.228, 0, Math.PI / 2, 0, 0, [1, 0.8, 1.5]);
    ball(b, 0.05, GULL, 0, 0.23, 0.186, 0, 0, 0, [1, 1, 0.4], 2);
    ring(b, 0.1, 0.03, '#8f98ad', Math.PI * 2, 12, 0, 0.655, 0.004, Math.PI / 2);
    for (const s of [-1, 1]) {
        ball(b, 0.118, '#cfd7e6', s * 0.24, 0.572, 0, 0, 0, s * -0.5, [1.05, 0.72, 1.12], 2);
        ball(b, 0.1, '#aab4c8', s * 0.272, 0.515, 0, 0, 0, s * -0.75, [1.05, 0.6, 1.1], 2);
        ball(b, 0.028, GULL, s * 0.25, 0.65, 0, 0, 0, 0, 1, 1);
    }
    return b;
};

/* ---------- hodet ---------- */
const hode = () => {
    const b = ny(),
        g = new T.SphereGeometry(
            0.262,
            GROV.paa ? 9 : GLATT.paa ? 40 : 14,
            GROV.paa ? 7 : GLATT.paa ? 28 : 10
        ),
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const u = p.getY(i) / 0.262,
            ned = Math.max(0, -u),
            foran = Math.max(0, p.getZ(i) / 0.262);
        // Smalere kjeve, liten hake og runde kinn.
        p.setXYZ(
            i,
            p.getX(i) *
                (1 - 0.2 * ned * ned) *
                (1 + 0.05 * Math.exp(-((u + 0.22) ** 2) * 18) * foran),
            p.getY(i) * (u < 0 ? 0.98 : 1.02),
            p.getZ(i) * (0.95 - 0.1 * ned * ned) + 0.03 * ned * foran
        );
    }
    g.computeVertexNormals();
    dreid(
        b,
        [
            [0.07, -0.06],
            [0.062, 0.02],
            [0.075, 0.08],
        ],
        8,
        '!#e9dede'
    );
    b.legg(g, '!#ffffff', 0, 0.27, 0);
    for (const s of [-1, 1]) {
        ball(b, 0.056, '!#f7e6e2', s * 0.252, 0.255, -0.015, 0, s * 0.35, 0, [0.5, 1, 0.75], 1);
        ball(b, 0.064, '!#ffcfbf', s * 0.142, 0.188, 0.172, 0, s * 0.62, 0, [1, 0.72, 0.34], 2);
    }
    ball(b, 0.034, '!#ffd2c2', 0, 0.226, 0.248, 0, 0, 0, [0.95, 0.85, 0.9], 2);
    // Smilet.
    slange(
        b,
        [
            [-0.052, 0.157, 0.232],
            [-0.026, 0.139, 0.241],
            [0.026, 0.139, 0.241],
            [0.052, 0.157, 0.232],
        ],
        0.0085,
        0.0085,
        '#7d3330',
        8,
        4
    );
    return b;
};
/** Øynene står for seg selv, så de kan blunke. Nullpunktet er midt i øyet. */
const oyne = () => {
    const b = ny(),
        d = GROV.paa ? 1 : 2;
    for (const s of [-1, 1]) {
        ball(b, 0.05, '#fffaf2', s * 0.098, 0, 0.214, 0, s * 0.36, 0, [0.98, 1.16, 0.42], d);
        ball(
            b,
            0.038,
            (_, y) => (y < -0.012 ? '#6b452f' : '#251a22'),
            s * 0.093,
            -0.001,
            0.229,
            0,
            s * 0.3,
            0,
            [0.92, 1.24, 0.45],
            d
        );
        ball(b, 0.0125, '#ffffff', s * 0.093 - 0.014, 0.019, 0.246, 0, 0, 0, [1, 1.1, 0.6], 1);
        if (GROV.paa) continue;
        ball(b, 0.0065, '#ffffff', s * 0.093 + 0.012, -0.018, 0.245, 0, 0, 0, 1, 0);
        // Mørk strek over øyet: vippene.
        slange(
            b,
            [
                [s * 0.046, 0.036, 0.236],
                [s * 0.09, 0.061, 0.232],
                [s * 0.145, 0.034, 0.203],
            ],
            0.0085,
            0.007,
            '#2a1c22',
            5,
            4
        );
    }
    return b;
};
const bryn = (b: Bygg, vipp = 0.165) => {
    for (const s of [-1, 1])
        ball(
            b,
            0.036,
            '!#a89a9a',
            s * 0.1,
            0.368,
            0.222,
            -0.1,
            s * 0.38,
            s * -vipp,
            [1.35, 0.3, 0.45],
            1
        );
    return b;
};
/** Hetta av hår som all frisyrene bygger på. */
const hette = (b: Bygg, ned = 1.6, vipp = -0.52) =>
    b.legg(
        new T.SphereGeometry(
            0.284,
            GROV.paa ? 9 : GLATT.paa ? 28 : 14,
            GROV.paa ? 5 : GLATT.paa ? 14 : 7,
            0,
            Math.PI * 2,
            0,
            ned
        ),
        '!#ffffff',
        0,
        0.29,
        -0.022,
        vipp,
        0,
        0,
        [1.01, 1, 1]
    );
/** Hårtuster nederst i nakken, så håret ikke slutter som en hjelm. */
const nakke = (b: Bygg, n = 7, l = 0.12, r = 0.075) => {
    for (let i = 0; i < n; i++) {
        const a = Math.PI + (i / (n - 1) - 0.5) * 2.7;
        lokk(
            b,
            r,
            l * (1 + 0.25 * Math.sin(i * 2.7)),
            i % 2 ? '!#ffffff' : '!#ece4e4',
            Math.sin(a) * 0.236,
            0.2 + 0.075 * (1 + Math.cos(a)),
            Math.cos(a) * 0.236 - 0.01,
            Math.PI + 0.16 * Math.cos(a),
            0,
            0.22 * Math.sin(a),
            [1, 1, 0.8]
        );
    }
    return b;
};
/** Pannelugg: lokker fra den ene siden til den andre. */
const lugg = (b: Bygg, n: number, y = 0.455, r = 0.075, bak = 0) => {
    for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n - 0.5) * 2.5,
            s = Math.sin(a),
            c = Math.cos(a);
        ball(
            b,
            r * (1 + 0.18 * Math.sin(i * 2.4)),
            i % 2 ? '!#ffffff' : '!#ebe3e3',
            s * 0.222,
            y - 0.045 * s * s + 0.012 * Math.sin(i * 1.9),
            c * 0.2 - bak,
            0.5,
            a,
            0.35 * Math.sin(i * 2.1) - 0.25,
            [0.95, 1.05, 0.5],
            1
        );
    }
    return b;
};
const kort = () => {
    const b = bryn(ny());
    hette(b);
    nakke(b);
    lugg(b, 7);
    // Bustete topp: tykke lokker som ligger bakover.
    for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
            d = 0.025 + i * 0.0195;
        lokk(
            b,
            0.075,
            0.17,
            i % 3 ? '!#ffffff' : '!#ece4e4',
            Math.sin(a) * d,
            0.525 - d * d * 1.9,
            Math.cos(a) * d - 0.05,
            Math.cos(a) * 1.15 - 0.75,
            0,
            -Math.sin(a) * 1.3,
            [1, 1, 0.8]
        );
    }
    for (const s of [-1, 1])
        ball(b, 0.055, '!#f2eaea', s * 0.243, 0.31, 0.055, 0, 0, 0, [0.45, 1.3, 0.8], 1);
    return b;
};
const skjegg = () => {
    const b = bryn(ny(), 0.15);
    hette(b);
    nakke(b);
    lugg(b, 6, 0.475, 0.07);
    for (const s of [-1, 1]) {
        ball(b, 0.06, '!#f2eaea', s * 0.236, 0.24, 0.07, 0, 0, 0, [0.5, 1.7, 0.95], 1);
        // Barten.
        ball(
            b,
            0.05,
            '!#ffffff',
            s * 0.048,
            0.178,
            0.244,
            0.1,
            s * 0.25,
            s * 0.42,
            [1.35, 0.52, 0.55],
            2
        );
    }
    for (let i = 0; i < 7; i++) {
        const a = (i / 6 - 0.5) * 2.1;
        lokk(
            b,
            0.085,
            0.24 - Math.abs(a) * 0.07,
            i % 2 ? '!#ffffff' : '!#ece4e4',
            Math.sin(a) * 0.165,
            0.12 + Math.abs(a) * 0.03,
            Math.cos(a) * 0.155,
            Math.PI - 0.28,
            -a,
            0,
            [1, 1, 0.8]
        );
    }
    lokk(b, 0.1, 0.33, '!#ffffff', 0, 0.09, 0.165, Math.PI - 0.12, 0, 0, [1, 1, 0.8]);
    ring(b, 0.045, 0.014, GULL, Math.PI * 2, 8, 0, -0.105, 0.19, Math.PI / 2);
    return b;
};
const flette = (b: Bygg, s: number) => {
    for (let i = 0; i < 5; i++)
        ball(
            b,
            0.068 - i * 0.006,
            i % 2 ? '!#ffffff' : '!#e8dfdf',
            s * (0.238 + 0.014 * Math.sin(i * 1.3)),
            0.17 - i * 0.082,
            0.07 + i * 0.016,
            0,
            0,
            s * (i % 2 ? 0.5 : -0.5),
            [0.95, 0.92, 0.9],
            1
        );
    ring(b, 0.036, 0.016, '#e0523f', Math.PI * 2, 8, s * 0.24, -0.2, 0.14, Math.PI / 2 - 0.2);
    lokk(b, 0.04, 0.1, '!#ffffff', s * 0.24, -0.215, 0.145, Math.PI - 0.1);
};
const fletter = () => {
    const b = bryn(ny());
    hette(b, 1.62, -0.5);
    nakke(b, 6, 0.07);
    // Midtskill: håret buer ut til hver side.
    for (const s of [-1, 1])
        for (let i = 0; i < 4; i++)
            ball(
                b,
                0.088,
                i % 2 ? '!#ffffff' : '!#ece4e4',
                s * (0.055 + i * 0.058),
                0.492 - i * i * 0.021,
                0.19 - i * i * 0.012,
                0.45,
                s * i * 0.35,
                s * -0.85,
                [0.75, 1.1, 0.45],
                1
            );
    flette(b, 1);
    flette(b, -1);
    return b;
};
const hale = () => {
    const b = bryn(ny());
    hette(b);
    nakke(b, 6, 0.07);
    lugg(b, 6, 0.462, 0.08);
    ring(b, 0.05, 0.022, '#3fa7a0', Math.PI * 2, 9, 0, 0.475, -0.285, 0.5);
    slange(
        b,
        [
            [0, 0.48, -0.27],
            [0, 0.5, -0.38],
            [0, 0.36, -0.46],
            [0, 0.16, -0.43],
            [0, 0, -0.38],
        ],
        0.082,
        0.02,
        '!#ffffff',
        9,
        8
    );
    slange(
        b,
        [
            [0.03, 0.47, -0.28],
            [0.05, 0.47, -0.37],
            [0.06, 0.32, -0.43],
            [0.04, 0.14, -0.4],
        ],
        0.06,
        0.014,
        '!#e6dddd',
        7,
        6
    );
    for (const s of [-1, 1])
        lokk(b, 0.036, 0.2, '!#ffffff', s * 0.236, 0.33, 0.1, Math.PI, 0, s * -0.08);
    return b;
};
const krolle = () => {
    const b = bryn(ny());
    hette(b, 1.5, -0.55);
    for (let i = 0; i < 26; i++) {
        const u = (i + 0.5) / 26,
            h = 1 - u * 1.25,
            a = i * 2.39996,
            r = Math.sqrt(Math.max(0, 1 - h * h));
        const z = Math.cos(a) * r;
        // Ansiktet skal være fritt.
        if (z > 0.35 && h < 0.45) continue;
        ball(
            b,
            0.098,
            i % 3 ? '!#ffffff' : '!#e8dfdf',
            Math.sin(a) * r * 0.272,
            0.31 + h * 0.262,
            z * 0.268 - 0.03,
            0,
            0,
            0,
            1,
            1
        );
    }
    return b;
};
const lue = () => {
    const b = bryn(ny());
    // Strikket lue med dusk, og håret som stikker ut under.
    for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 1.35 + Math.PI * 0.325;
        ball(
            b,
            0.062,
            i % 2 ? '#8a5a35' : '#7b4e2d',
            Math.sin(a) * 0.236,
            0.27,
            Math.cos(a) * 0.236 - 0.01,
            0,
            a,
            0,
            [1, 1.25, 0.55],
            1
        );
    }
    dreid(
        b,
        [
            [0.285, 0.36],
            [0.288, 0.44],
            [0.245, 0.555],
            [0.15, 0.645],
            [0.05, 0.7],
            [0, 0.71],
        ],
        14,
        '!#ffffff',
        0,
        0.02,
        -0.02,
        -0.2
    );
    ring(
        b,
        0.272,
        0.042,
        '#f3e7cb',
        Math.PI * 2,
        16,
        0,
        0.41,
        0.045,
        Math.PI / 2 - 0.2,
        0,
        0,
        [1, 1, 1.25]
    );
    return ball(b, 0.062, '#f3e7cb', 0, 0.75, -0.17, 0, 0, 0, 1, 1);
};
const maske = () => {
    // Hvit fuglemaske med rød stripe, som i Tåkelandet.
    const b = ny(),
        g = new T.SphereGeometry(0.284, 14, 8, 0, Math.PI, 0.9, 1.35);
    b.legg(
        g,
        (_, y) => (y > 0.33 && y < 0.37 ? '#c8503a' : '#f6f0ff'),
        0,
        0.27,
        0,
        0.02,
        0,
        0,
        [1, 1, 1]
    );
    for (const s of [-1, 1]) {
        ball(
            b,
            0.056,
            '#1b1230',
            s * 0.1,
            0.285,
            0.248,
            0,
            s * 0.35,
            s * 0.25,
            [1.15, 0.72, 0.4],
            2
        );
        ball(b, 0.014, '#9fe8ff', s * 0.1, 0.287, 0.272, 0, 0, 0, 1, 1);
        slange(
            b,
            [
                [s * 0.2, 0.38, 0.17],
                [s * 0.27, 0.48, 0.12],
                [s * 0.3, 0.6, 0.02],
            ],
            0.03,
            0.006,
            '#c8503a',
            5,
            5
        );
    }
    return dreid(
        b,
        [
            [0.062, 0],
            [0.045, 0.08],
            [0.018, 0.16],
            [0, 0.19],
        ],
        7,
        '#e2b04a',
        0,
        0.225,
        0.255,
        1.95
    );
};
/** Kappa henger fra skuldrene i folder. */
const kappe = () => {
    const b = toy(
        ny(),
        12,
        6,
        (u, v) => {
            const a = (u - 0.5) * (1.9 + 0.5 * v),
                r = 0.15 + 0.19 * Math.pow(v, 0.8) + 0.024 * v * Math.sin(u * 25),
                fald = v > 0.99 ? 0.03 * Math.sin(u * 25) : 0;
            return [-Math.sin(a) * r * 1.2, 0.02 - v * 0.96 + fald, 0.05 - Math.cos(a) * r];
        },
        (_, y) => (y < -0.83 ? '!#d8cccc' : '!#ffffff')
    );
    ring(
        b,
        0.125,
        0.034,
        '!#e6dada',
        Math.PI * 2,
        12,
        0,
        0.0,
        0.012,
        Math.PI / 2,
        0,
        0,
        [1.1, 0.95, 1]
    );
    return ball(b, 0.03, GULL, 0, -0.01, 0.135, 0, 0, 0, [1, 1, 0.6], 2);
};
const ryggsekk = () => {
    const b = ny().fas(GROV.paa ? 0 : 0.05);
    b.boks(0.36, 0.4, 0.2, '!#ffffff', 0, 0.36, -0.285, 0.06);
    b.fas(GROV.paa ? 0 : 0.03).boks(0.385, 0.17, 0.225, LAER, 0, 0.505, -0.285, 0.06);
    b.boks(0.19, 0.15, 0.08, '!#efe2d4', 0, 0.255, -0.405, 0.06);
    b.fas(GROV.paa ? 0 : 0.012)
        .boks(0.05, 0.17, 0.03, LAER2, 0.09, 0.42, -0.405, 0.06)
        .boks(0.05, 0.17, 0.03, LAER2, -0.09, 0.42, -0.405, 0.06);
    for (const s of [-1, 1]) {
        ball(b, 0.018, GULL, s * 0.09, 0.355, -0.415, 0, 0, 0, 1, 1);
        // Reimene over skuldrene og ned under armen.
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
            0.021,
            0.021,
            LAER2,
            12,
            5
        );
        // Sideveske.
        ball(b, 0.065, '!#e6d6c4', s * 0.2, 0.27, -0.285, 0, 0, 0, [0.7, 1.15, 1.1], 1);
    }
    // Soverullen på toppen.
    dreid(
        b,
        [
            [0, -0.23],
            [0.07, -0.23],
            [0.085, -0.2],
            [0.085, 0.2],
            [0.07, 0.23],
            [0, 0.23],
        ],
        10,
        '#e0c98c',
        0,
        0.645,
        -0.3,
        0,
        0,
        Math.PI / 2
    );
    for (const s of [-1, 1])
        ring(b, 0.088, 0.014, LAER2, Math.PI * 2, 10, s * 0.12, 0.645, -0.3, 0, Math.PI / 2);
    return b;
};

/* ---------- redskap og våpen. Skaftet går langs z, hånda er i nullpunktet ---------- */
const skaft = (b: Bygg, l: number, r = 0.027) => {
    slange(
        b,
        [
            [0, 0, -0.16],
            [0, 0.012, 0.1],
            [0, -0.01, l * 0.6],
            [0, 0, l],
        ],
        r * 1.15,
        r,
        TREV,
        6,
        6
    );
    for (let i = 0; i < 4; i++)
        ring(b, r * 1.2, 0.008, LAER2, Math.PI * 2, 7, 0, 0.004, -0.06 + i * 0.04);
    return b;
};
const blad = (
    b: Bygg,
    punkter: [number, number][],
    tykk: number,
    f: string,
    ...r: Parameters<Bygg['boks']> extends [number, number, number, unknown, ...infer R] ? R : never
) => {
    const s = new T.Shape();
    punkter.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const g = new T.ExtrudeGeometry(s, {
        depth: tykk * 0.3,
        bevelEnabled: true,
        bevelThickness: tykk * 0.5,
        bevelSize: tykk * 0.5,
        bevelSegments: 1,
    });
    g.translate(0, 0, -tykk * 0.15);
    g.rotateY(-Math.PI / 2);
    return b.legg(g, f, ...r);
};
const oksSten = () => {
    const b = skaft(ny(), 0.72, 0.03);
    ball(b, 0.1, '!#ffffff', 0, -0.07, 0.62, 0.2, 0, 0, [0.42, 1.75, 0.85], 0);
    for (let i = 0; i < 3; i++)
        ring(
            b,
            0.05,
            0.012,
            '#d8bf8c',
            Math.PI * 2,
            8,
            0,
            0.0,
            0.585 + i * 0.032,
            0,
            0,
            0,
            [0.9, 1.15, 1]
        );
    return b;
};
const oks = () => {
    const b = skaft(ny(), 0.78);
    blad(
        b,
        [
            [0.52, 0.06],
            [0.7, 0.06],
            [0.7, -0.05],
            [0.8, -0.24],
            [0.68, -0.3],
            [0.56, -0.3],
            [0.44, -0.24],
            [0.54, -0.06],
        ],
        0.04,
        '!#ffffff'
    );
    blad(
        b,
        [
            [0.8, -0.24],
            [0.68, -0.32],
            [0.56, -0.32],
            [0.44, -0.24],
            [0.56, -0.265],
            [0.68, -0.265],
        ],
        0.02,
        '#f6f8ff'
    );
    ball(b, 0.05, '!#d8d8d8', 0, 0.05, 0.61, 0, 0, 0, [0.7, 0.8, 1.2], 1);
    return ring(b, 0.036, 0.012, GULL, Math.PI * 2, 8, 0, 0, 0.5);
};
const hakkeSten = () => {
    const b = skaft(ny(), 0.72, 0.03);
    lokk(b, 0.062, 0.34, '!#ffffff', 0, 0.02, 0.63, Math.PI - 0.22, 0, 0, [0.7, 1, 0.9]);
    lokk(b, 0.06, 0.2, '!#e2e2e2', 0, 0.0, 0.63, 0.15, 0, 0, [0.7, 1, 0.9]);
    for (let i = 0; i < 3; i++)
        ring(b, 0.052, 0.012, '#d8bf8c', Math.PI * 2, 8, 0, 0, 0.6 + i * 0.03);
    return b;
};
const hakke = () => {
    const b = skaft(ny(), 0.78);
    slange(
        b,
        [
            [0, 0.34, 0.56],
            [0, 0.17, 0.66],
            [0, 0, 0.7],
            [0, -0.17, 0.66],
            [0, -0.36, 0.55],
        ],
        0.03,
        0.03,
        (_, y) => (Math.abs(y) > 0.27 ? '#f6f8ff' : '!#ffffff'),
        10,
        6
    );
    ball(b, 0.056, '!#d8d8d8', 0, 0, 0.69, 0, 0, 0, [0.85, 1.1, 1], 1);
    lokk(b, 0.03, 0.12, '#f6f8ff', 0, -0.33, 0.57, Math.PI + 0.5);
    lokk(b, 0.03, 0.12, '#f6f8ff', 0, 0.31, 0.575, -0.5);
    return ring(b, 0.036, 0.012, GULL, Math.PI * 2, 8, 0, 0, 0.6);
};
const sverdet = (stjerne: boolean) => {
    const b = ny();
    stang(b, [0, 0, -0.1], [0, 0, 0.1], 0.026, 0.026, LAER2);
    for (let i = 0; i < 4; i++)
        ring(b, 0.028, 0.008, '#a98052', Math.PI * 2, 7, 0, 0, -0.07 + i * 0.045);
    ball(b, 0.042, stjerne ? '#b8a4ff' : GULL, 0, 0, -0.13, 0, 0, 0, 1, stjerne ? 0 : 1);
    slange(
        b,
        [
            [0, 0.17, 0.165],
            [0, 0.09, 0.115],
            [0, -0.09, 0.115],
            [0, -0.17, 0.165],
        ],
        0.026,
        0.026,
        GULL,
        8,
        6
    );
    ball(
        b,
        0.034,
        stjerne ? '#9ffff0' : '#e0523f',
        0,
        0,
        0.12,
        0,
        0,
        0,
        [1.2, 1, 1],
        stjerne ? 0 : 1
    );
    if (stjerne) {
        blad(
            b,
            [
                [0.13, 0.05],
                [0.4, 0.075],
                [0.62, 0.055],
                [0.95, 0.085],
                [1.2, 0],
                [0.95, -0.085],
                [0.62, -0.055],
                [0.4, -0.075],
                [0.13, -0.05],
            ],
            0.028,
            '!#ffffff'
        );
        blad(
            b,
            [
                [0.16, 0.018],
                [1.02, 0.012],
                [1.02, -0.012],
                [0.16, -0.018],
            ],
            0.036,
            '#f2feff'
        );
    } else {
        blad(
            b,
            [
                [0.13, 0.05],
                [0.88, 0.044],
                [1.04, 0],
                [0.88, -0.044],
                [0.13, -0.05],
            ],
            0.028,
            '!#ffffff'
        );
        blad(
            b,
            [
                [0.16, 0.012],
                [0.8, 0.008],
                [0.8, -0.008],
                [0.16, -0.012],
            ],
            0.036,
            '!#c4c4c4'
        );
    }
    return b;
};
const klubbe = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.025, -0.14],
            [0.036, -0.1],
            [0.03, 0.1],
            [0.06, 0.4],
            [0.105, 0.6],
            [0.11, 0.7],
            [0.07, 0.78],
            [0, 0.8],
        ],
        8,
        '#8a5c38',
        0,
        0,
        0,
        Math.PI / 2
    );
    for (let i = 0; i < 3; i++)
        ring(b, 0.036, 0.011, LAER2, Math.PI * 2, 7, 0, 0, -0.06 + i * 0.045);
    ring(b, 0.082, 0.02, '#8d95a8', Math.PI * 2, 10, 0, 0, 0.47);
    for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.3,
            z = 0.58 + (i % 2) * 0.1;
        ball(b, 0.03, '#e6ddd0', Math.sin(a) * 0.102, Math.cos(a) * 0.102, z, 0, 0, 0, 1, 0);
    }
    return b;
};
const fiskestang = () => {
    const b = ny();
    slange(
        b,
        [
            [0, 0, -0.2],
            [0, 0, 0.3],
            [0, 0.01, 1.1],
            [0, 0.05, 1.9],
        ],
        0.026,
        0.007,
        '#c79a5e',
        10,
        5
    );
    dreid(
        b,
        [
            [0.034, -0.1],
            [0.038, 0.02],
            [0.03, 0.12],
        ],
        7,
        LAER2,
        0,
        0,
        0,
        Math.PI / 2
    );
    ring(b, 0.045, 0.02, '#8d95a8', Math.PI * 2, 9, 0, -0.06, 0.17, 0, Math.PI / 2);
    return b;
};
const hammer = () => {
    const b = skaft(ny(), 0.5, 0.026).fas(GROV.paa ? 0 : 0.02);
    b.boks(0.1, 0.24, 0.12, '#7d8498', 0, 0, 0.5).boks(
        0.115,
        0.05,
        0.135,
        '#a4adc2',
        0,
        -0.115,
        0.5
    );
    return ring(b, 0.036, 0.012, GULL, Math.PI * 2, 8, 0, 0, 0.42);
};
const kost = () => {
    const b = ny();
    stang(b, [0, 0, -0.55], [0, 0, 0.85], 0.02, 0.02, TREV, 6);
    dreid(
        b,
        [
            [0.03, -0.02],
            [0.05, 0.06],
            [0.085, 0.2],
            [0.12, 0.38],
            [0, 0.4],
        ],
        8,
        '#d9b96a',
        0,
        0,
        0.72,
        Math.PI / 2
    );
    return ring(b, 0.052, 0.016, '#c8503a', Math.PI * 2, 9, 0, 0, 0.8);
};
/** Glidevingen: seil av tøy over et ribbet stativ. Hendene holder i bøylen under. */
const vinge = () => {
    const b = ny();
    const V = 1.95;
    toy(
        b,
        18,
        6,
        (u, v) => {
            const x = (u - 0.5) * 2,
                a = Math.abs(x),
                kant = 1 - 0.55 * a * a,
                bolge = 0.045 * Math.cos(u * Math.PI * 12) * (v * 0.9),
                bakkant = 0.09 * Math.abs(Math.sin(u * Math.PI * 6)) * v;
            return [
                x * V * (1 - 0.06 * v),
                0.5 - 0.42 * a * a + 0.12 * Math.sin(v * Math.PI) * (1 - a * 0.6) + bolge,
                0.62 * kant - 0.25 * a - v * (1.12 * kant + 0.12) + bakkant,
            ];
        },
        (x, _, z) => {
            const felt = Math.floor(
                (Math.abs(x) / V / (1 - 0.06 * klem((0.6 - z) / 1.2, 0, 1))) * 9
            );
            return [
                LIN,
                '!#ffffff',
                '!#ffffff',
                '#ffcf4a',
                '!#ffffff',
                '!#ffffff',
                LIN,
                '!#d8d8d8',
                '!#d8d8d8',
            ][Math.min(8, felt)];
        }
    );
    // Forkanten, ribbene og bøylen.
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [0, 0.5, 0.64],
                [s * V * 0.5, 0.4, 0.45],
                [s * V, 0.07, 0.06],
            ],
            0.032,
            0.014,
            TREV,
            8,
            6
        );
        for (const a of [0.3, 0.6, 0.88]) {
            const kant = 1 - 0.55 * a * a;
            slange(
                b,
                [
                    [s * a * V, 0.485 - 0.42 * a * a, 0.6 * kant - 0.25 * a],
                    [s * a * V * 0.98, 0.56 - 0.42 * a * a, 0.6 * kant - 0.25 * a - 0.5 * kant],
                    [s * a * V * 0.95, 0.47 - 0.42 * a * a, 0.6 * kant - 0.25 * a - 1.05 * kant],
                ],
                0.016,
                0.01,
                TREV,
                6,
                4
            );
        }
        stang(b, [s * 0.3, 0.02, 0.06], [s * 0.42, 0.44, 0.3], 0.017, 0.017, TREV, 5);
        stang(b, [s * 0.3, 0.02, 0.06], [s * 0.36, 0.44, -0.3], 0.017, 0.017, TREV, 5);
        stang(b, [s * 0.3, 0.02, 0.06], [s * V * 0.7, 0.29, 0.2], 0.007, 0.007, LIN, 3);
        lokk(b, 0.05, 0.22, '#e0523f', s * V, 0.08, 0.02, -1.9, s * 0.4);
    }
    slange(
        b,
        [
            [0, 0.5, 0.66],
            [0, 0.6, 0.1],
            [0, 0.5, -0.56],
        ],
        0.026,
        0.018,
        TREV,
        8,
        6
    );
    return stang(b, [-0.34, 0.02, 0.06], [0.34, 0.02, 0.06], 0.022, 0.022, LAER2);
};
/** Et enkelt lite menneske til lang avstand. */
const fjern = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.12, 0],
            [0.13, 0.42],
            [0.28, 0.4],
            [0.2, 0.74],
            [0.24, 1.08],
            [0.08, 1.2],
        ],
        6,
        (_, y) => (y < 0.36 ? '#5a4030' : '!#ffffff')
    );
    for (const s of [-1, 1]) kapsel(b, 0.06, 0.34, '!#f0f0f0', s * 0.28, 0.9, 0, 0, 0, s * 0.22);
    ball(b, 0.26, '#e8b996', 0, 1.46, 0.03, 0, 0, 0, 1, 1);
    return ball(b, 0.285, '#7a4b2c', 0, 1.52, -0.05, 0, 0, 0, 1, 1);
};

const DELER = {
    laar,
    legg,
    overarm,
    underarm,
    haand,
    kropp,
    vest1,
    vest2,
    hode,
    oyne,
    kort,
    skjegg,
    fletter,
    hale,
    krolle,
    lue,
    maske,
    kappe,
    ryggsekk,
    oks0: oksSten,
    oks,
    hakke0: hakkeSten,
    hakke,
    sverd: () => sverdet(false),
    sverd3: () => sverdet(true),
    klubbe,
    hammer,
    kost,
    stang: fiskestang,
    vinge,
    fjern,
};
export type Figurdel = keyof typeof DELER;
/** Hva delene er laget av i de røffe stilene: hud uten mønster, skinn i brunt, og ellers vevd tøy. */
const medHint = <X>(k: string, f: () => X): X => {
    const hud = ['hode', 'haand', 'oyne'].includes(k),
        haar = ['skjegg', 'fletter', 'kort', 'hale', 'krolle'].includes(k),
        redskap = /oks|hakke|sverd|klubbe|hammer|stang|kost/.test(k);
    stoffhint.v = redskap
        ? null
        : (h) => {
              if (hud) return EMNE.slitt;
              if (haar) return EMNE.bark;
              const { h: t, s } = new T.Color(h).getHSL({ h: 0, s: 0, l: 0 });
              return s > 0.12 && t > 0.02 && t < 0.13 ? EMNE.skinn : EMNE.toy;
          };
    const g = f();
    stoffhint.v = null;
    return g;
};
const SKYGGE: Partial<Record<Figurdel, number>> = {
    kropp: 0.22,
    vest1: 0.22,
    vest2: 0.22,
    oyne: 0,
    vinge: 0.1,
    hode: 0.1,
    maske: 0.1,
    fjern: 0.25,
};
const ferdige: (Record<Figurdel, T.BufferGeometry> | undefined)[] = [];
/** En ekstra glatt utgave av én del, til bildene i vinduene. */
export const glattdel = (k: Figurdel) => {
    fro(41);
    return medHint(k, () => DELER[k]().geo(SKYGGE[k] ?? 0.12));
};
/** Alle delene, bygd én gang. Den grove utgaven har en tredel av trekantene. */
export const figurdeler = (grov = false) => {
    const nr = grov ? 1 : 0;
    if (ferdige[nr]) return ferdige[nr];
    fro(41);
    GROV.paa = grov;
    const d = Object.fromEntries(
        Object.entries(DELER).map(([k, f]) => [
            k,
            medHint(k, () => f().geo(SKYGGE[k as Figurdel] ?? 0.12)),
        ])
    ) as Record<Figurdel, T.BufferGeometry>;
    GROV.paa = false;
    return (ferdige[nr] = d);
};
