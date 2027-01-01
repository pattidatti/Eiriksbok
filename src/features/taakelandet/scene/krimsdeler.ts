// Modellene i hula til Kong Krimskrams: portene, klokkene, statuene, tønnene og alt det stjålne skrotet.
// Tingene han har på seg, ligger også her, for de faller av ham underveis.

import * as T from 'three';
import { fro, ny, stoffhint, tilf } from './bygg';
import { EMNE } from './emner';
import { ball, dreid, lokk, ring, slange, stang, toy } from './former';

const TAU = Math.PI * 2,
    STEIN = ['#8f8799', '#7d768a', '#9d95a6', '#857d90'],
    JERN = '#4a4660',
    JERN2 = '#6b6780',
    TRE = '#96683e',
    TRE2 = '#6b472e',
    TRE3 = '#b07a49',
    GULL = '#f2c04e',
    GULL2 = '#c98a2a',
    ROD = '#b8322f',
    BEIN = '#f2e8d2';

/* ---------- portene ---------- */
/** Så høy er en port, og så høyt oppe er øyet lyset skal treffe. */
export const PORTHOYDE = 4.4,
    LYSHOYDE = 1.45;
/** `halv` er halve bredden. Forsiden er mot +z. */
export const port = (halv: number, slag: 'klokker' | 'bakhold' | 'speil' | 'lunta' | 'skjult') => {
    fro(halv * 91 + slag.length * 13);
    const b = ny(),
        skjult = slag === 'skjult',
        rader = 4,
        H = PORTHOYDE / rader;
    for (let j = 0; j < rader; j++) {
        const n = 3 + (j % 2),
            B = (halv * 2) / n;
        for (let i = 0; i < n; i++)
            b.fas(0.09).boks(
                B - 0.05,
                H - 0.05,
                0.72 + tilf() * (skjult ? 0.4 : 0.1),
                STEIN[Math.floor(tilf() * 4)],
                -halv + B * (i + 0.5),
                H * (j + 0.5),
                0,
                0,
                skjult ? (tilf() - 0.5) * 0.12 : 0
            );
    }
    b.fas(0);
    if (slag === 'speil' || skjult) {
        // Øyet som venter på lyset.
        const s = skjult ? 0.62 : 1;
        ring(b, 0.62 * s, 0.13 * s, skjult ? STEIN[1] : GULL2, TAU, 20, 0, LYSHOYDE, 0.42);
        ball(b, 0.48 * s, '#3b3552', 0, LYSHOYDE, 0.36, 0, 0, 0, [1, 1, 0.4], 2);
        ball(b, 0.2 * s, '*#7fd4ff', 0, LYSHOYDE, 0.5, 0, 0, 0, [1, 1, 0.5], 1);
        if (skjult) return b;
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU;
            stang(
                b,
                [Math.sin(a) * 0.85, LYSHOYDE + Math.cos(a) * 0.85, 0.4],
                [Math.sin(a) * 1.25, LYSHOYDE + Math.cos(a) * 1.25, 0.4],
                0.06,
                0.02,
                GULL2,
                4
            );
        }
    }
    for (const y of [0.35, PORTHOYDE - 0.45]) {
        b.boks(halv * 2, 0.24, 0.1, JERN, 0, y, 0.42);
        for (let i = 0; i < 6; i++)
            ball(b, 0.075, JERN2, -halv + (halv * 2 * (i + 0.5)) / 6, y, 0.48, 0, 0, 0, 1, 0);
    }
    if (slag === 'klokker' || slag === 'bakhold') {
        // Kongen har hogd sitt eget ansikt i porten. Det ligner ikke.
        const y = slag === 'klokker' ? 1.75 : 2.1;
        ball(b, 0.95, '#a59cae', 0, y, 0.3, 0, 0, 0, [1.1, 0.95, 0.35], 2);
        for (const s of [-1, 1]) {
            b.legg(
                new T.ConeGeometry(0.3, 1.25, 5),
                '#a59cae',
                s * 1.5,
                y + 0.18,
                0.3,
                0,
                0,
                s * -1.3,
                [1, 1, 0.4]
            );
            ball(b, 0.2, '#3b3552', s * 0.38, y + 0.14, 0.56, 0, 0, 0, [1, 1, 0.5], 1);
            ball(b, 0.09, '*#ffd23a', s * 0.36, y + 0.14, 0.65, 0, 0, 0, 1, 1);
        }
        ball(b, 0.17, '#8f8799', 0, y - 0.08, 0.68, 0, 0, 0, [0.9, 0.8, 1.2], 1);
        ring(b, 0.5, 0.07, '#3b3552', 2.2, 12, 0, y - 0.05, 0.58, 0, 0, Math.PI + 0.47);
        for (let i = 0; i < 4; i++)
            b.kjegle(
                0.07,
                0.17,
                4,
                BEIN,
                (i - 1.5) * 0.18,
                y - 0.45 + Math.abs(i - 1.5) * 0.06,
                0.62,
                i % 2 ? Math.PI : 0
            );
        dreid(
            b,
            [
                [0.62, 0],
                [0.66, 0.3],
            ],
            14,
            GULL,
            0,
            y + 0.72,
            0.3,
            0,
            0,
            0,
            [1, 1, 0.4]
        );
        for (let i = 0; i < 5; i++)
            b.kjegle(0.12, 0.34, 4, GULL, (i - 2) * 0.29, y + 1.16, 0.42 - Math.abs(i - 2) * 0.05);
    }
    if (slag === 'lunta') {
        // Sprukket stein, og planker noen har spikret foran.
        for (const [x, y, r] of [
            [0.2, 1.1, 0.12],
            [-0.3, 2.2, -0.1],
            [0.1, 3.2, 0.2],
        ])
            b.boks(halv * 1.75, 0.36, 0.12, [TRE, TRE3][+(y > 2)], x, y, 0.5, 0, 0, r);
        for (let i = 0; i < 6; i++)
            slange(
                b,
                [
                    [0, 1.7, 0.4],
                    [Math.sin(i) * 0.7, 1.7 + Math.cos(i) * 0.6, 0.43],
                    [Math.sin(i + 0.2) * 1.6, 1.7 + Math.cos(i + 0.2) * 1.5, 0.4],
                ],
                0.06,
                0.015,
                '#2c2638',
                4,
                4
            );
        for (const x of [-1, 0, 1]) ball(b, 0.06, JERN2, x, 2.2 + x * -0.1, 0.58, 0, 0, 0, 1, 0);
    }
    return b;
};

/* ---------- klokkene ---------- */
export const KLOKKEFARGE = ['#ff6a5a', '#ffd24a', '#5fe08a', '#6ab8ff'];
/** Så høyt henger klokka. */
export const OPPHENG = 2.45;
export const klokkestativ = (n: number) => {
    const b = ny(),
        f = KLOKKEFARGE[n];
    for (const s of [-1, 1]) {
        stang(b, [s * 0.95, 0, 0.32], [s * 0.74, 2.6, 0], 0.09, 0.07, TRE2, 6);
        stang(b, [s * 0.95, 0, -0.32], [s * 0.74, 2.6, 0], 0.09, 0.07, TRE2, 6);
        stang(b, [s * 0.9, 0.7, 0.24], [s * 0.9, 0.7, -0.24], 0.05, 0.05, TRE, 5);
        ball(b, 0.12, f, s * 0.95, 2.6, 0, 0, 0, 0, 1, 1);
    }
    stang(b, [-1, 2.6, 0], [1, 2.6, 0], 0.1, 0.1, TRE, 7);
    // Ei stripe tøy i fargen til klokka.
    for (const s of [-1, 1]) b.boks(0.16, 0.5, 0.03, f, s * 0.42, 2.34, 0.1, 0.1, 0, s * 0.12);
    return b;
};
/** Klokka henger ned fra null. */
export const klokke = (f = GULL, s = 1, rand = GULL2) => {
    const b = ny(),
        for_ = stoffhint.v;
    // Gult er ikke halm og tre her.
    stoffhint.v = () => EMNE.slitt;
    ring(b, 0.09 * s, 0.03 * s, JERN, TAU, 9, 0, -0.06 * s, 0);
    dreid(
        b,
        [
            [0.52, -1],
            [0.55, -0.97],
            [0.46, -0.84],
            [0.36, -0.6],
            [0.31, -0.34],
            [0.2, -0.16],
            [0, -0.12],
        ].map(([a, y]): [number, number] => [a * s, y * s]),
        18,
        (_, y) => (y < -0.7 * s || (y > -0.45 * s && y < -0.3 * s) ? rand : f)
    );
    dreid(
        b,
        [
            [0.5 * s, -0.97 * s],
            [0.28 * s, -0.4 * s],
        ],
        14,
        '#4a3326'
    );
    stang(b, [0, -0.3 * s, 0], [0, -0.98 * s, 0], 0.03 * s, 0.03 * s, JERN, 5);
    ball(b, 0.11 * s, JERN2, 0, -1.03 * s, 0, 0, 0, 0, 1, 1);
    stoffhint.v = for_;
    return b;
};
/** Kolven: jernpinnen inni klokka, den som slår. Kongen har den om halsen. */
export const kolv = (s = 1) => {
    const b = ny();
    ring(b, 0.1 * s, 0.035 * s, JERN, TAU, 9, 0, -0.08 * s, 0);
    stang(b, [0, -0.15 * s, 0], [0, -0.9 * s, 0], 0.07 * s, 0.09 * s, JERN, 6);
    ball(b, 0.24 * s, JERN2, 0, -1.05 * s, 0, 0, 0, 0, 1, 1);
    return b;
};
/** Stativet over ilden: tre stokker, en jernring som klokka hviler i, og en ring av stein rundt. */
export const suppebaal = () => {
    fro(51);
    const b = ny();
    for (let i = 0; i < 11; i++) {
        const v = (i / 11) * TAU + tilf() * 0.2,
            r = 0.24 + tilf() * 0.1;
        b.stein(
            r,
            i % 3 ? '#6f6878' : '#57505f',
            Math.sin(v) * 1.12,
            r * 0.5,
            Math.cos(v) * 1.12,
            tilf() * 3,
            v,
            0,
            [1.15, 0.85, 1]
        );
    }
    for (let i = 0; i < 6; i++) {
        const v = (i / 6) * TAU + 0.3;
        stang(
            b,
            [Math.sin(v) * 0.85, 0.1, Math.cos(v) * 0.85],
            [Math.sin(v + 0.5) * 0.12, 0.34, Math.cos(v + 0.5) * 0.12],
            0.1,
            0.08,
            i % 2 ? '#4a2f20' : '#2b2024',
            6
        );
    }
    // Stokkene lener seg innover og holder jernringen.
    for (let i = 0; i < 3; i++) {
        const v = (i / 3) * TAU + 0.55,
            fot: [number, number, number] = [Math.sin(v) * 1.55, 0, Math.cos(v) * 1.55];
        stang(b, fot, [Math.sin(v) * 0.76, 1.95, Math.cos(v) * 0.76], 0.1, 0.075, TRE2, 6);
        ring(
            b,
            0.13,
            0.035,
            '#c9a86a',
            TAU,
            8,
            Math.sin(v) * 0.79,
            1.77,
            Math.cos(v) * 0.79,
            1.4,
            v
        );
    }
    ring(b, 0.71, 0.05, JERN, TAU, 20, 0, 1.75, 0, Math.PI / 2);
    return b;
};
/** Krakken en tuss står på for å nå opp i suppa. */
export const krakk = () => {
    fro(52);
    const b = ny();
    b.fas(0.04);
    b.boks(0.95, 0.1, 0.75, '#9a6a3d', 0, 0.72, 0, 0, 0, 0.03);
    for (const x of [-1, 1])
        for (const z of [-1, 1])
            stang(b, [x * 0.42, 0, z * 0.32], [x * 0.32, 0.7, z * 0.24], 0.06, 0.05, TRE2, 5);
    b.boks(0.7, 0.07, 0.06, TRE2, 0, 0.3, 0.28);
    return b;
};
/** Sleiva: et langt skaft og en skje som er for stor. Skjeen er i null. */
export const sleiv = () => {
    const b = ny();
    stang(b, [0, 0.05, 0], [0, 1.5, 0.55], 0.045, 0.055, '#b98a52', 6);
    ball(b, 0.17, '#a87742', 0, 0, 0, 0.3, 0, 0, [1, 0.5, 1.2], 1);
    return b;
};
/** Det som flyter i suppa: en støvel, et bein, ei gulrot og en sopp. */
export const suppemat = (nr: number) => {
    const b = ny();
    if (nr === 0) {
        b.ror(0.13, 0.15, 0.42, 7, '#6b4630', 0, 0.16, 0);
        ball(b, 0.15, '#6b4630', 0, -0.03, 0.14, 0, 0, 0, [0.95, 0.7, 1.5], 1);
        ring(b, 0.14, 0.03, '#d8b27a', TAU, 8, 0, 0.36, 0, Math.PI / 2);
    } else if (nr === 1) {
        stang(b, [-0.24, 0, 0], [0.24, 0.05, 0], 0.045, 0.045, BEIN, 5);
        for (const s of [-1, 1])
            for (const e of [-1, 1]) ball(b, 0.07, BEIN, s * 0.26, 0.02, e * 0.05, 0, 0, 0, 1, 1);
    } else if (nr === 2) {
        b.kjegle(0.09, 0.45, 7, '#ff8a3c', 0, 0, 0, 1.9);
        for (const s of [-1, 0, 1])
            b.kjegle(0.03, 0.2, 4, '#6fbf4a', s * 0.04, 0.09, -0.27, -1.2, s * 0.4);
    } else {
        b.ror(0.05, 0.06, 0.16, 6, '#f4e6cf', 0, 0, 0);
        ball(b, 0.15, '#d8433a', 0, 0.08, 0, 0, 0, 0, [1, 0.6, 1], 1);
        for (let i = 0; i < 4; i++)
            ball(
                b,
                0.03,
                '#fff4e0',
                Math.sin(i * 1.6) * 0.09,
                0.14,
                Math.cos(i * 1.6) * 0.09,
                0,
                0,
                0,
                1,
                0
            );
    }
    return b;
};
/** Lampa på porten. Den tennes når du har klart en runde. */
export const lampe = () => {
    const b = ny();
    ring(b, 0.24, 0.06, GULL2, TAU, 12, 0, 0, 0);
    ball(b, 0.2, '#5b536c', 0, 0, 0.02, 0, 0, 0, [1, 1, 0.6], 1);
    return b;
};
export const lampelys = () => {
    const b = ny();
    ball(b, 0.21, '*#ffe27a', 0, 0, 0.05, 0, 0, 0, [1, 1, 0.65], 1);
    return b;
};

/* ---------- statuene med krystall ---------- */
export const sokkel = () => {
    const b = ny();
    b.fas(0.06);
    b.ror(0.95, 1.08, 0.3, 10, STEIN[1], 0, 0.15, 0);
    b.ror(0.78, 0.86, 0.16, 10, STEIN[2], 0, 0.38, 0);
    // Åtte merker: så mange veier kan den stå.
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        b.boks(0.1, 0.06, 0.22, GULL2, Math.sin(a) * 0.93, 0.31, Math.cos(a) * 0.93, 0, a);
    }
    return b;
};
/** Ser mot +z, og krystallen er i `LYSHOYDE`. */
export const statue = () => {
    const b = ny(),
        [A, B, C] = STEIN;
    dreid(
        b,
        [
            [0.5, 0.45],
            [0.42, 0.7],
            [0.36, 1.05],
            [0.24, 1.4],
        ],
        12,
        A
    );
    ball(b, 0.4, C, 0, 1.78, 0, 0, 0, 0, [1.1, 0.92, 1], 2);
    lokk(b, 0.34, 0.6, B, 0, 2, -0.08, -0.35);
    for (const s of [-1, 1]) {
        b.legg(
            new T.ConeGeometry(0.14, 0.66, 5),
            C,
            s * 0.62,
            1.85,
            -0.02,
            0,
            0,
            s * -1.3,
            [1, 1, 0.4]
        );
        ball(b, 0.09, '#3b3552', s * 0.16, 1.84, 0.35, 0, 0, 0, [1, 1, 0.5], 1);
        slange(
            b,
            [
                [s * 0.32, 1.25, 0],
                [s * 0.5, 1.1, 0.3],
                [s * 0.22, 1.3, 0.62],
            ],
            0.12,
            0.09,
            A,
            6,
            6
        );
        ball(b, 0.12, C, s * 0.2, 1.32, 0.64, 0, 0, 0, 1, 1);
    }
    ball(b, 0.09, B, 0, 1.72, 0.42, 0, 0, 0, [0.9, 0.8, 1.3], 1);
    b.legg(
        new T.OctahedronGeometry(0.27),
        '*#9fdcff',
        0,
        LYSHOYDE,
        0.72,
        0,
        0.4,
        0,
        [0.85, 1.25, 0.85]
    );
    ring(b, 0.27, 0.04, GULL, TAU, 12, 0, LYSHOYDE, 0.72);
    return b;
};

/* ---------- steinen, tønnene og kurven ---------- */
export const rullestein = (r: number) => {
    fro(911);
    const b = ny();
    b.legg(new T.IcosahedronGeometry(r, 1), '#8a8192');
    for (let i = 0; i < 16; i++) {
        const u = 1 - ((i + 0.5) / 16) * 2,
            a = i * 2.4,
            q = Math.sqrt(1 - u * u) * r * 0.86;
        b.stein(
            r * (0.24 + tilf() * 0.12),
            STEIN[i % 4],
            Math.sin(a) * q,
            u * r * 0.86,
            Math.cos(a) * q,
            a,
            u
        );
    }
    // Et ansikt noen har malt på, så du ser at den ruller.
    for (const s of [-1, 1])
        ball(b, 0.24, '#2c2638', s * 0.42, 0.35, r * 0.96, 0, 0, 0, [1, 1.3, 0.4], 1);
    ring(b, 0.52, 0.1, '#2c2638', 2.6, 10, 0, -0.05, r * 0.98, 0, 0, Math.PI + 0.27);
    return b;
};
export const tonne = (rod = true) => {
    const b = ny();
    dreid(
        b,
        [
            [0.4, 0],
            [0.5, 0.35],
            [0.52, 0.58],
            [0.5, 0.8],
            [0.4, 1.15],
            [0, 1.13],
        ],
        14,
        (x, _y, z) => (Math.sin(Math.atan2(x, z) * 14) > 0.75 ? TRE2 : rod ? ROD : TRE)
    );
    for (const [y, r] of [
        [0.2, 0.47],
        [0.95, 0.47],
    ])
        ring(b, r, 0.035, JERN, TAU, 16, 0, y, 0, Math.PI / 2);
    if (!rod) return b;
    // En flamme, så ingen er i tvil.
    lokk(b, 0.16, 0.4, '#ffd24a', 0, 0.5, 0.5, 0, 0, 0, [1, 1, 0.3]);
    lokk(b, 0.09, 0.22, '#fff2c0', 0, 0.5, 0.54, 0, 0, 0, [1, 1, 0.3]);
    slange(
        b,
        [
            [0, 1.12, 0],
            [0.05, 1.35, 0.05],
            [-0.06, 1.5, 0.1],
        ],
        0.03,
        0.02,
        '#d2b27a',
        5,
        4
    );
    return b;
};
export const kurv = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.5, 0],
            [0.68, 0.5],
            [0.72, 0.55],
            [0.62, 0.52],
            [0.45, 0.12],
        ],
        14,
        (x, y, z) =>
            (Math.floor(Math.atan2(x, z) * 5) + Math.floor(y * 9)) % 2 ? '#c99a5c' : '#a87844'
    );
    for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
            r = i ? 0.36 : 0,
            f = i % 2 ? '#ff7a2e' : '#3a3346';
        ball(b, 0.2, f, Math.sin(a) * r, 0.52, Math.cos(a) * r, 0, 0, 0, [1, 1.05, 1], 1);
        b.ror(0.07, 0.09, 0.14, 7, TRE3, Math.sin(a) * r, 0.76, Math.cos(a) * r);
    }
    return b;
};

/* ---------- skrotet ---------- */
const TOY = ['#c7512f', '#3f7bc0', '#5f9a44', '#e2b23a', '#8a5bd0'];
/** En haug med stjålne ting. Ulik for hvert tall. */
export const skrot = (nr: number) => {
    fro(400 + nr * 17);
    const b = ny(),
        r = () => tilf(),
        f = <V>(l: V[]) => l[Math.floor(r() * l.length)];
    ball(b, 1.25, '#7a5a3a', 0, 0.1, 0, 0, 0, 0, [1.1, 0.42, 1], 2);
    // Mynter i kantene.
    for (let i = 0; i < 26; i++) {
        const a = r() * TAU,
            d = 0.5 + r() * 1.05;
        b.ror(
            0.08,
            0.08,
            0.025,
            7,
            i % 3 ? GULL : GULL2,
            Math.sin(a) * d,
            Math.max(0.03, 0.55 - d * 0.38),
            Math.cos(a) * d,
            r() * 0.9,
            r() * 3
        );
    }
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4 + nr,
            d = i ? 0.35 + r() * 0.65 : 0,
            x = Math.sin(a) * d,
            z = Math.cos(a) * d,
            y = 0.5 - d * 0.28,
            v = r() * TAU;
        switch ((i + nr * 3) % 9) {
            case 0: // stol
                b.boks(0.5, 0.07, 0.5, TRE3, x, y + 0.45, z, 0.3, v, 0.25);
                b.boks(
                    0.5,
                    0.6,
                    0.06,
                    TRE,
                    x + Math.sin(v) * -0.24,
                    y + 0.76,
                    z + Math.cos(v) * -0.24,
                    0.3,
                    v,
                    0.25
                );
                for (const s of [-1, 1])
                    stang(
                        b,
                        [x + s * 0.2, y - 0.1, z + 0.15],
                        [x + s * 0.2, y + 0.42, z + 0.1],
                        0.03,
                        0.03,
                        TRE2,
                        5
                    );
                break;
            case 1: // hjul
                ring(b, 0.5, 0.06, TRE2, TAU, 16, x, y + 0.42, z, 0.35, v);
                for (let k = 0; k < 4; k++)
                    b.boks(0.05, 0.96, 0.05, TRE3, x, y + 0.42, z, 0.35, v, (k * Math.PI) / 4);
                break;
            case 2: // kasse med tøy
                b.boks(0.72, 0.45, 0.5, TRE, x, y + 0.2, z, 0.1, v);
                ball(b, 0.3, f(TOY), x, y + 0.45, z, 0, v, 0, [1.1, 0.5, 0.8], 1);
                break;
            case 3: // støvel
                b.ror(0.12, 0.13, 0.42, 8, '#5c3b28', x, y + 0.42, z, 0.3, v);
                ball(
                    b,
                    0.15,
                    '#5c3b28',
                    x + Math.sin(v) * 0.14,
                    y + 0.2,
                    z + Math.cos(v) * 0.14,
                    0,
                    v,
                    0,
                    [0.85, 0.7, 1.5],
                    1
                );
                break;
            case 4: // bilde i ramme
                b.boks(0.7, 0.86, 0.06, GULL2, x, y + 0.5, z, -0.35, v);
                b.boks(
                    0.54,
                    0.7,
                    0.08,
                    f(['#7fae6a', '#8ab4d8', '#d8a0a0']),
                    x,
                    y + 0.5,
                    z,
                    -0.35,
                    v
                );
                break;
            case 5: // vase
                dreid(
                    b,
                    [
                        [0.1, 0],
                        [0.22, 0.2],
                        [0.12, 0.42],
                        [0.16, 0.52],
                    ],
                    11,
                    f(TOY),
                    x,
                    y + 0.1,
                    z,
                    r() * 0.5,
                    v
                );
                break;
            case 6: // lykt
                b.boks(0.22, 0.3, 0.22, '*#ffd98a', x, y + 0.32, z, 0, v);
                b.boks(0.28, 0.05, 0.28, JERN, x, y + 0.16, z, 0, v);
                b.kjegle(0.22, 0.18, 4, JERN, x, y + 0.56, z, 0, v + 0.78);
                break;
            case 7: // begre og skjeer
                dreid(
                    b,
                    [
                        [0.12, 0],
                        [0.04, 0.06],
                        [0.04, 0.18],
                        [0.14, 0.26],
                        [0.15, 0.42],
                    ],
                    10,
                    GULL,
                    x,
                    y + 0.15,
                    z,
                    0.3,
                    v
                );
                for (let k = 0; k < 3; k++)
                    stang(
                        b,
                        [x, y + 0.1, z],
                        [x + Math.sin(k * 2 + v) * 0.35, y + 0.55, z + Math.cos(k * 2 + v) * 0.35],
                        0.025,
                        0.02,
                        '#c3cbdc',
                        4
                    );
                break;
            default: // tønne
                b.del(tonne(false), x, y - 0.15, z, v, 0.72);
        }
    }
    return b;
};
/** Tronen er en lenestol oppå alt det andre. */
export const trone = () => {
    const b = ny();
    b.del(skrot(3), -1.3, 0, 0, 0.4, 1.15).del(skrot(4), 1.3, 0, -0.1, 2, 1.15);
    b.fas(0.1);
    b.boks(2.1, 0.9, 1.7, TRE2, 0, 0.45, 0);
    b.boks(1.7, 0.4, 1.35, ROD, 0, 1.08, 0.08);
    b.boks(1.95, 2.4, 0.4, '#8e2740', 0, 2.1, -0.68, -0.08);
    for (const s of [-1, 1]) {
        b.boks(0.34, 0.75, 1.4, '#8e2740', s * 1, 1.35, 0.05);
        ball(b, 0.24, GULL, s * 1, 1.75, 0.75, 0, 0, 0, 1, 1);
        // Vognhjul på hver side av ryggen.
        ring(b, 0.72, 0.08, TRE, TAU, 18, s * 1.25, 2.95, -0.78, 0, 0, 0);
        for (let k = 0; k < 4; k++)
            b.boks(0.07, 1.4, 0.07, TRE3, s * 1.25, 2.95, -0.78, 0, 0, (k * Math.PI) / 4);
    }
    b.fas(0);
    for (let i = 0; i < 5; i++)
        b.kjegle(0.17, 0.6, 5, GULL, (i - 2) * 0.42, 3.55 - Math.abs(i - 2) * 0.09, -0.78);
    for (let i = 0; i < 9; i++)
        ball(
            b,
            0.07,
            GULL,
            ((i % 3) - 1) * 0.5,
            1.7 + Math.floor(i / 3) * 0.55,
            -0.44,
            0,
            0,
            0,
            1,
            0
        );
    return b;
};

/* ---------- det kongen har på seg ---------- */
/** Den største gryta til Oda, opp ned. Den står på hodet, og null er i halsen til en tusse. */
export const gryta = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.44, 0.34],
            [0.47, 0.32],
            [0.46, 0.4],
            [0.45, 0.62],
            [0.36, 0.84],
            [0.2, 0.92],
            [0, 0.93],
        ],
        18,
        (_, y) => (y < 0.4 ? '#6b6780' : '#3f3b52'),
        0,
        0,
        -0.03,
        -0.1
    );
    for (const s of [-1, 1]) {
        ring(b, 0.1, 0.028, '#6b6780', TAU, 10, s * 0.5, 0.5, -0.03, 0, Math.PI / 2);
        // Bulkene
        ball(b, 0.09, '#56526b', s * 0.25, 0.7, 0.26, 0, 0, 0, [1, 1, 0.4], 1);
    }
    for (let i = 0; i < 3; i++) {
        const a = i * 2.09;
        stang(
            b,
            [Math.sin(a) * 0.24, 0.86, Math.cos(a) * 0.24],
            [Math.sin(a) * 0.29, 1.02, Math.cos(a) * 0.29],
            0.04,
            0.03,
            '#3f3b52',
            5
        );
    }
    return b;
};
/** Kongekappa til Signe. Null er midt i kroppen til en tusse. */
export const kappa = () => {
    const b = ny();
    toy(
        b,
        10,
        6,
        (u, v) => {
            const a = (u - 0.5) * 3.7 + Math.PI,
                fold = Math.sin(u * 28) * 0.03 * v,
                r = 0.27 + v * 0.27 + fold;
            return [Math.sin(a) * r * 1.1, 0.6 - v * 0.92, Math.cos(a) * r - v * 0.12];
        },
        (_, y) => (y < -0.2 ? '#f6efe2' : ROD)
    );
    toy(
        b,
        10,
        6,
        (u, v) => {
            const a = (0.5 - u) * 3.7 + Math.PI,
                r = 0.255 + v * 0.265;
            return [Math.sin(a) * r * 1.1, 0.59 - v * 0.9, Math.cos(a) * r - v * 0.12];
        },
        '#7a2230'
    );
    for (let i = 0; i < 13; i++) {
        const a = (i / 12 - 0.5) * 4.6 + Math.PI;
        ball(
            b,
            0.1,
            i % 3 ? '#fbf6ea' : '#efe4cf',
            Math.sin(a) * 0.31,
            0.57,
            Math.cos(a) * 0.28,
            0,
            0,
            0,
            1,
            1
        );
        if (i % 3 === 1)
            ball(
                b,
                0.025,
                '#2c2638',
                Math.sin(a) * 0.4,
                0.6,
                Math.cos(a) * 0.37,
                0,
                0,
                0,
                [1, 1.8, 1],
                0
            );
    }
    ball(b, 0.06, GULL, 0, 0.48, 0.3, 0, 0, 0, [1, 1, 0.5], 1);
    return b;
};

/* ---------- frakken til Herr Menneske ---------- */
/** Tre tusser i én frakk. Hodet øverst er en ekte tusse, resten er dette. */
export const FRAKK = 1.32;
export const frakk = () => {
    const b = ny(),
        F = '#6d6a55',
        F2 = '#5a5746';
    dreid(
        b,
        [
            [0.5, 0.16],
            [0.52, 0.2],
            [0.47, 0.6],
            [0.49, 0.85],
            [0.42, 1.15],
            [0.44, 1.4],
            [0.33, 1.72],
            [0.16, 1.86],
        ],
        16,
        (x, _, z) => (z > 0 && Math.abs(x) < 0.05 ? F2 : F)
    );
    for (let i = 0; i < 5; i++)
        ball(b, 0.045, GULL2, 0.1, 0.45 + i * 0.27, 0.49 - i * 0.02, 0, 0, 0, [1, 1, 0.5], 1);
    // Kragen er brettet opp.
    toy(
        b,
        9,
        2,
        (u, v) => {
            const a = (u - 0.5) * 4.6 + Math.PI,
                r = 0.23 + v * 0.13;
            return [Math.sin(a) * r, 1.72 + v * 0.24, Math.cos(a) * r];
        },
        F2
    );
    // Skjerfet er rødt, og det skal du huske.
    ring(b, 0.27, 0.075, '#a8404e', TAU, 14, 0, 1.76, 0, Math.PI / 2);
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 0.32, 1.55, 0],
                [s * 0.52, 1.2, 0.08],
                [s * 0.46, 0.86, 0.22],
            ],
            0.15,
            0.13,
            F,
            6,
            8
        );
        ball(b, 0.1, '#6fa552', s * 0.45, 0.78, 0.25, 0, 0, 0, [0.9, 1.2, 0.9], 1);
    }
    // Seks grønne føtter.
    for (let i = 0; i < 6; i++) {
        const x = ((i % 3) - 1) * 0.3,
            z = i < 3 ? 0.36 : -0.14;
        ball(b, 0.13, i % 2 ? '#86bb62' : '#74a55a', x, 0.07, z, 0, 0, 0, [0.85, 0.55, 1.4], 1);
        for (let k = 0; k < 3; k++)
            ball(b, 0.04, '#5f9150', x + (k - 1) * 0.07, 0.05, z + 0.17, 0, 0, 0, 1, 0);
    }
    return b;
};
/** Hatt og løsbart, som sitter på hodet til den øverste. Null er i halsen. */
export const forkledning = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.56, 0.42],
            [0.57, 0.45],
            [0.36, 0.5],
            [0.35, 0.86],
            [0.3, 0.96],
            [0, 0.95],
        ],
        18,
        (_, y) => (y > 0.5 && y < 0.6 ? '#a8404e' : '#4b4038'),
        0,
        0,
        -0.02,
        -0.08
    );
    for (const s of [-1, 1])
        slange(
            b,
            [
                [0, 0.05, 0.52],
                [s * 0.14, 0.08, 0.5],
                [s * 0.28, 0, 0.42],
                [s * 0.36, 0.1, 0.36],
            ],
            0.07,
            0.015,
            '#3b2a20',
            7,
            6
        );
    return b;
};

/* ---------- sporene i byen ---------- */
/** Sot på bakken med tre par små, bare føtter. */
export const fotspor = () => {
    const b = ny(),
        S = '#2f2a30';
    fro(77);
    for (let i = 0; i < 12; i++) {
        const s = i % 2 ? 1 : -1,
            rad = Math.floor(i / 2) % 3,
            z = i * 0.27 - 1.5,
            x = (rad - 1) * 0.42 + s * 0.1;
        b.legg(
            new T.CircleGeometry(0.095, 9).rotateX(-Math.PI / 2),
            S,
            x,
            0.02,
            z,
            0,
            0,
            0,
            [0.8, 1, 1.5]
        );
        for (let k = 0; k < 3; k++)
            b.legg(
                new T.CircleGeometry(0.036, 6).rotateX(-Math.PI / 2),
                S,
                x + (k - 1) * 0.05,
                0.021,
                z + 0.15
            );
    }
    b.legg(
        new T.CircleGeometry(0.62, 13).rotateX(-Math.PI / 2),
        '#3d363c',
        0,
        0.012,
        -1.75,
        0,
        0,
        0,
        [1.2, 1, 0.8]
    );
    return b;
};
/** Kroken der kappa hang. Det henger igjen en fille og en tott med grønt hår. */
export const kroken = () => {
    const b = ny();
    stang(b, [0, 0, 0], [0, 2.1, 0], 0.07, 0.05, TRE2, 6);
    b.boks(0.7, 0.08, 0.08, TRE, 0, 2, 0);
    b.ror(0.3, 0.36, 0.1, 9, TRE, 0, 0.05, 0);
    slange(
        b,
        [
            [0.28, 1.98, 0.05],
            [0.28, 1.85, 0.16],
            [0.28, 1.92, 0.22],
        ],
        0.025,
        0.02,
        JERN,
        5,
        4
    );
    toy(
        b,
        3,
        4,
        (u, v) => [
            0.17 + u * (0.24 - v * 0.14) + v * 0.03,
            1.94 - v * 0.62,
            0.2 + Math.sin(u * 5 + v * 3) * 0.03,
        ],
        ROD
    );
    toy(
        b,
        3,
        4,
        (u, v) => [
            0.17 + (1 - u) * (0.24 - v * 0.14) + v * 0.03,
            1.94 - v * 0.62,
            0.19 + Math.sin((1 - u) * 5 + v * 3) * 0.03,
        ],
        '#8a2630'
    );
    for (let i = 0; i < 6; i++)
        stang(
            b,
            [0.3, 1.88, 0.2],
            [0.3 + (i - 2.5) * 0.045, 1.66 - (i % 2) * 0.05, 0.28],
            0.018,
            0.004,
            '#7fc04e',
            4
        );
    return b;
};
