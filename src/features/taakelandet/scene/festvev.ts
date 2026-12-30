// Spinnerborgen i Tåkelandet: døde trær og gamle steiner, spunnet inn i silke. Alt står på bakken i nullpunktet
// og ser mot +z.

import { TAARN, taarnhoyde } from '../regler/borgplan';
import { fro, ny, stoffhint, tilf, type Bygg } from './bygg';
import { EMNE } from './emner';
import { skalle, type P3 } from './festmodeller';
import { ball, dreid, ring, slange, stang, toy } from './former';

const TRE = ['#5a4d66', '#6b5b77', '#483d55'],
    SILKE = '#ded6ea',
    SILKE2 = '#bfb2d2',
    SKALL = ['#3a2c56', '#4d3b70'],
    LYS = '*#a45cff',
    STEIN = ['#7d7694', '#736c8a', '#877f9e'],
    HELLE = ['#7c738f', '#6d6580', '#756c88', '#665e79'];
/** En kokong som henger, med tråd over. */
const kokong = (b: Bygg, x: number, y: number, z: number, s: number, traad = 1) => {
    ball(b, 0.34 * s, SILKE, x, y, z, 0.1, x, 0, [0.85, 1.6, 0.85], 1);
    for (let i = -1; i < 2; i++)
        ring(b, 0.3 * s, 0.035 * s, SILKE2, 6.283, 8, x, y + i * 0.24 * s, z, 1.4, 0, i * 0.2);
    if (traad) stang(b, [x, y + 0.5 * s, z], [x, y + 0.5 * s + traad, z], 0.03, 0.03, SILKE, 3);
};
/** Silke spent ut mellom trærne, med ujevn kant nederst. */
const duk = (b: Bygg, x: number, y: number, z: number, br: number, h: number, f: string, i = 0) => {
    const form =
        (d: number) =>
        (u: number, v: number): P3 => [
            x + (u - 0.5) * br * (1 - 0.25 * Math.sin(v * 3.1)),
            y - Math.sin(u * 3.14) * 0.35 - v * h * (0.7 + 0.3 * Math.abs(Math.sin(u * 6 + i))),
            z + d + Math.sin(u * 5 + v * 4 + i) * 0.08,
        ];
    toy(b, 7, 5, form(0.02), f);
    toy(b, 7, 5, (u, v) => form(-0.02)(1 - u, v), f);
};
/** Et rundt spindelvev i xy-planet. */
export const nett = (b: Bygg, x: number, y: number, z: number, r: number, tykk = 0.05) => {
    const N = 10,
        p = (i: number, d: number): P3 => {
            const a = (i / N) * 6.283;
            return [x + Math.sin(a) * d * r, y + Math.cos(a) * d * r, z];
        };
    for (let i = 0; i < N; i++) {
        stang(b, p(i, 0), p(i, 1), tykk, tykk * 0.8, SILKE, 4);
        for (const d of [0.25, 0.45, 0.65, 0.86])
            stang(b, p(i, d), p(i + 1, d), tykk * 0.6, tykk * 0.6, SILKE2, 3);
    }
};
/** Rekkverket langs veien: vridde røtter med silke mellom, 5,2 meter langt. */
export const rekkverk = () => {
    fro(341);
    const b = ny();
    for (let i = 0; i < 6; i++) {
        const x = -2.5 + i;
        slange(
            b,
            [
                [x, -0.6, 0],
                [x + 0.15, 0.6, 0.12],
                [x - 0.1, 1.3, 0],
                [x + 0.2, 1.7 + (i % 3) * 0.45, 0.35],
            ],
            0.2,
            0.03,
            TRE[i % 3],
            6,
            5
        );
    }
    slange(
        b,
        [-2.7, -1.3, 0, 1.3, 2.7].map((x, i): P3 => [x, 1 + (i % 2) * 0.2, 0.05]),
        0.16,
        0.16,
        TRE[1],
        8,
        5
    );
    duk(b, -0.6, 1.2, 0.12, 2.6, 1.1, SILKE);
    duk(b, 1.5, 1.1, -0.1, 1.8, 0.9, SILKE2, 2);
    return b.geo(0.1);
};
/** En svær rot eller klo som vokser oppover tårnveggen, ti meter høy. */
export const klo = () => {
    fro(349);
    const b = ny();
    for (const [x, r] of [
        [0, 0.95],
        [1.5, 0.6],
        [-1.3, 0.7],
    ])
        slange(
            b,
            [
                [x * 1.9, -0.6, 2],
                [x * 1.4, 2.4, 0.9],
                [x * 0.8, 6, 0.35],
                [x * 0.9, 9.4, 0.5],
                [x * 1.3, 12.4 - Math.abs(x) * 1.4, 1.7],
            ],
            r,
            0.08,
            TRE[Math.abs(Math.round(x)) % 3],
            13,
            7
        );
    kokong(b, 0.9, 5.2, 1.5, 1.9, 2.4);
    kokong(b, -0.8, 7.4, 1.4, 1.3, 1.4);
    // Et spisst vindu med fiolett lys mellom røttene.
    dreid(
        b,
        [
            [0, -1.5],
            [0.62, -0.5],
            [0.55, 0.6],
            [0, 1.9],
        ],
        4,
        LYS,
        2.6,
        5.4,
        0.05,
        0,
        0,
        0,
        [1, 1, 0.35]
    );
    return b.geo(0.1);
};
/** Selve tårnet: tre høye trinn med vei som skrur seg oppover, og toppen der Vevmora bor. */
export const taarnet = () => {
    fro(350);
    // Alt her er stein, så teksturen skal ikke gjettes av formen.
    stoffhint.v = () => EMNE.stein;
    const b = ny(),
        N = 72,
        TAU = Math.PI * 2,
        { ute, midt, topp, stig, del } = TAARN,
        pol = (v: number, d: number, y: number): P3 => [Math.sin(v) * d, y, Math.cos(v) * d],
        stein = (v: number, y: number) => {
            const r = Math.floor(y / 1.5),
                k = Math.floor(((v * 14) / TAU) * 3 + (r % 2) * 0.5);
            return STEIN[(((k * 7 + r * 5) % 3) + 3) % 3];
        },
        /** En vegg rundt, fra høyden `ned` til `opp`. Litt bulkete, og bredest nederst. */
        vegg = (d: number, ned: (v: number) => number, opp: (v: number) => number) => {
            for (let i = 0; i < N; i++) {
                const a = (i / N) * TAU,
                    c = ((i + 1) / N) * TAU,
                    f = (u: number, t: number): P3 => {
                        const v = a + (c - a) * u,
                            m = v - 1e-4 * (u > 0.5 ? 1 : -1),
                            n0 = ned(m),
                            n1 = opp(m),
                            y = n0 + (n1 - n0) * t;
                        return pol(
                            v,
                            d + (1 - t) * 0.35 + (t < 0.98 ? Math.sin(v * 23 + y * 1.7) * 0.12 : 0),
                            y
                        );
                    };
                if (opp((a + c) / 2) - ned((a + c) / 2) < 0.15) continue;
                toy(
                    b,
                    1,
                    6,
                    (u, t) => f(u, 1 - t),
                    (x, y, z) => stein(Math.atan2(x, z) + Math.PI, y)
                );
            }
        },
        /** Veien: et bånd mellom to sirkler. */
        vei = (fra: number, til: number, h: (v: number) => number, start: number) => {
            for (let i = 0; i < N; i++) {
                const a = start + (i / N) * TAU + 1e-4,
                    c = start + ((i + 1) / N) * TAU - 1e-4;
                toy(
                    b,
                    1,
                    5,
                    (u, t) => pol(a + (c - a) * u, fra + (til - fra) * t, h(a + (c - a) * u)),
                    // Heller i samme farge over hele ruta. Farge per trekant så ut som skår på gulvet.
                    (x, _, z) => {
                        const r = Math.floor(((Math.hypot(x, z) - fra) / (til - fra)) * 5);
                        return HELLE[(i * 5 + r * 3 + ((i * r) % 3)) % 4];
                    }
                );
            }
        },
        h0 = (v: number) => taarnhoyde(v, 0),
        h1 = (v: number) => taarnhoyde(v, 1);
    vegg(ute, () => -1, h0);
    vegg(midt, h0, h1);
    vegg(topp, h1, () => stig * 2);
    vei(midt, ute, h0, 0);
    vei(topp, midt, h1, del);
    // Høye, spisse vinduer med fiolett lys, og silke som henger fra kanten over.
    for (const [d, n, h, y0] of [
        [midt, 13, h1, stig],
        [topp, 9, () => stig * 2, stig * 2],
    ] as [number, number, (v: number) => number, number][])
        for (let i = 0; i < n; i++) {
            const v = ((i + 0.35) / n) * TAU,
                under = d === midt ? h0(v) : h1(v),
                over = Math.min(y0, h(v));
            if (over - under < 5) continue;
            const y = under + (over - under) * 0.62,
                [x, , z] = pol(v, d + 0.45, 0);
            for (const [r, hy, f] of [
                [1.15, 2.1, TRE[2]],
                [0.8, 1.7, LYS],
            ] as [number, number, string][])
                dreid(
                    b,
                    [
                        [0, -hy],
                        [r, -hy * 0.55],
                        [r * 0.9, hy * 0.35],
                        [0, hy],
                    ],
                    4,
                    f,
                    x + (f === LYS ? Math.sin(v) * 0.14 : 0),
                    y,
                    z + (f === LYS ? Math.cos(v) * 0.14 : 0),
                    0,
                    v,
                    0,
                    [1, 1, 0.3]
                );
        }
    for (let i = 0; i < 22; i++) {
        const v = i * 2.4,
            d = i % 2 ? midt : topp,
            y = i % 2 ? h1(v) : stig * 2,
            l = 2.5 + tilf() * 3,
            br = 0.06 + tilf() * 0.06;
        toy(
            b,
            5,
            4,
            (u, t) =>
                pol(
                    v + (u - 0.5) * br * 2 * (1 - t * 0.5),
                    d + 0.55 + Math.sin(t * 3) * 0.3,
                    y + 0.6 - t * l * (0.6 + 0.4 * Math.sin(u * 3.14))
                ),
            i % 3 ? SILKE2 : SILKE
        );
    }
    // Endeveggene der den ene runden slutter over den andre.
    for (const [v, a, c, n, o] of [
        [0, midt, ute, 0, stig],
        [del, topp, midt, stig, stig * 2],
    ])
        for (const bak of [0, 1])
            toy(
                b,
                6,
                6,
                (u, t) => pol(v, a + (c - a) * (bak ? 1 - u : u), o + (n - o) * t),
                (x, y) => stein(x, y)
            );
    // Gulvet på toppen: et svært vev over stein.
    for (let r = 0; r < 6; r++)
        toy(
            b,
            36,
            1,
            (u, t) => pol(u * TAU, topp * ((r + t) / 6), stig * 2),
            (x, _, z) => stein(Math.atan2(x, z) * 0.8, Math.hypot(x, z))
        );
    for (let i = 0; i < 12; i++) {
        const v = (i / 12) * TAU;
        stang(
            b,
            pol(v, 1, stig * 2 + 0.03),
            pol(v, topp - 0.4, stig * 2 + 0.03),
            0.1,
            0.14,
            SILKE,
            4
        );
        for (const d of [4, 7.5, 11, 14.5])
            stang(
                b,
                pol(v, d, stig * 2 + 0.03),
                pol(v + TAU / 12, d, stig * 2 + 0.03),
                0.08,
                0.08,
                SILKE2,
                3
            );
    }
    stoffhint.v = null;
    return b.geo(0.05);
};
/** Porten: åtte krumme bein, som om noe svært sitter over deg og venter. */
export const port = (bjelke = true) => {
    fro(342);
    const b = ny();
    for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
            const z = -1.1 + i * 0.75,
                ut = 3.7 + i * 0.28,
                h = 7.9 - Math.abs(i - 1.2) * 0.9;
            slange(
                b,
                [
                    [s * ut, -0.4, z * 1.5],
                    [s * (ut + 0.5), 2.6, z * 1.3],
                    [s * (ut + 0.1), h * 0.8, z],
                    [s * (ut - 0.9), h, z * 0.6],
                    [s * 1.3, 7.1, z * 0.3],
                ].slice(0, bjelke ? 5 : 4) as P3[],
                0.17,
                0.34,
                (_, y) => (Math.floor(y * 1.4) % 3 ? SKALL[0] : SKALL[1]),
                11,
                6
            );
            for (let k = 0; k < 4; k++)
                stang(
                    b,
                    [s * (ut + 0.45), 1.4 + k * 0.9, z * 1.3],
                    [s * (ut + 0.85), 1.75 + k * 0.9, z * 1.3],
                    0.06,
                    0.01,
                    SKALL[1],
                    3
                );
        }
    for (const s of [-1, 1]) {
        kokong(b, s * 3.3, 3.6, 0.9, 1.2, 1.6);
        duk(b, s * 4.2, 5.6, 0.2, 1.8, 3.4, SILKE, s);
    }
    if (!bjelke) return b.geo(0.1);
    ball(b, 1.25, SKALL[0], 0, 7.4, -0.5, 0, 0, 0, [1.2, 0.8, 1.3], 2);
    ball(b, 0.85, SKALL[1], 0, 7, 0.9, 0, 0, 0, [1.05, 0.85, 1], 2);
    for (const s of [-1, 1]) {
        for (const [x, y, r] of [
            [0.24, 7.2, 0.17],
            [0.55, 7.35, 0.12],
            [0.4, 6.95, 0.1],
        ])
            ball(b, r, LYS, s * x, y, 1.65, 0, 0, 0, 1, 1);
        slange(
            b,
            [
                [s * 0.3, 6.7, 1.4],
                [s * 0.42, 6.2, 1.75],
                [s * 0.16, 5.75, 1.6],
            ],
            0.17,
            0.02,
            '#efe3cb',
            5,
            5
        );
        kokong(b, s * 1.7, 5, 0, 0.9, 1.4);
    }
    return b.geo(0.1);
};
/** En gammel runestein i silke, med lys i runene. */
export const runestein = () => {
    fro(343);
    const b = ny();
    dreid(
        b,
        [
            [1.6, -0.4],
            [1.35, 2],
            [1.15, 6],
            [0.8, 8.4],
            [0, 9.4],
        ],
        5,
        (x, y) => STEIN[Math.abs(Math.floor(y * 0.9 + x)) % 3],
        0,
        0,
        0,
        0,
        0.63,
        0.05
    );
    for (let i = 0; i < 4; i++) {
        const y = 2.6 + i * 1.35;
        stang(
            b,
            [-0.2 - y * 0.05, y, 1.2 - y * 0.05],
            [-0.2 - y * 0.05, y + 0.9, 1.15 - y * 0.05],
            0.08,
            0.08,
            LYS,
            4
        );
        stang(
            b,
            [-0.2 - y * 0.05, y + (i % 2 ? 0.8 : 0.3), 1.2 - y * 0.05],
            [0.3 - y * 0.05, y + 0.5, 1.17 - y * 0.05],
            0.07,
            0.06,
            LYS,
            4
        );
    }
    for (let i = 0; i < 4; i++)
        ring(
            b,
            1.35 - i * 0.1,
            0.09,
            i % 2 ? SILKE : SILKE2,
            6.283,
            9,
            -i * 0.05,
            1.3 + i * 1.7,
            0,
            1.4,
            0,
            i * 0.35
        );
    for (let i = 0; i < 6; i++) {
        const a = i * 1.05;
        stang(
            b,
            [Math.sin(a) * 3, 0, Math.cos(a) * 3],
            [Math.sin(a) * 0.7, 7 - (i % 3), Math.cos(a) * 0.7],
            0.05,
            0.05,
            SILKE,
            3
        );
    }
    kokong(b, 1.6, 3.4, 0.9, 1.4, 1.4);
    kokong(b, -1.5, 4.4, 0.8, 1, 1);
    return b.geo(0.1);
};
/** Eggene: en haug i silke som lyser innenfra. */
export const egg = () => {
    fro(344);
    const b = ny();
    for (let i = 0; i < 13; i++) {
        const a = i * 2.4,
            r = Math.sqrt(i / 13) * 1.55;
        ball(
            b,
            0.62 - i * 0.012,
            i % 4 === 1 ? LYS : i % 2 ? SILKE : '#cbbfe0',
            Math.sin(a) * r,
            0.4 + (1.6 - r) * 0.85,
            Math.cos(a) * r,
            0,
            a,
            0,
            [0.9, 1.2, 0.9],
            1
        );
    }
    for (let i = 0; i < 8; i++) {
        const a = i * 0.785;
        slange(
            b,
            [
                [Math.sin(a) * 2.4, 0, Math.cos(a) * 2.4],
                [Math.sin(a) * 1.5, 1.2, Math.cos(a) * 1.5],
                [Math.sin(a) * 0.3, 2.7, Math.cos(a) * 0.3],
            ],
            0.09,
            0.05,
            SILKE2,
            5,
            4
        );
    }
    skalle(b, 1.9, 0.3, 1.3, 0.8);
    return b.geo(0.1);
};
/** Søylene: vridde stammer med silke rundt og et fiolett lys som henger. */
export const soyle = () => {
    fro(345);
    const b = ny();
    for (let i = 0; i < 3; i++) {
        const f = i * 2.09;
        slange(
            b,
            [0, 1, 2, 3, 4, 5].map((n): P3 => [
                Math.sin(f + n * 0.9) * 0.36,
                n - 0.3,
                Math.cos(f + n * 0.9) * 0.36,
            ]),
            0.32,
            0.18,
            TRE[i],
            11,
            6
        );
        slange(
            b,
            [
                [Math.sin(f) * 0.3, 4.6, Math.cos(f) * 0.3],
                [Math.sin(f) * 1, 5.4, Math.cos(f) * 1],
                [Math.sin(f) * 1.5, 5.2, Math.cos(f) * 1.5],
            ],
            0.15,
            0.03,
            TRE[i],
            5,
            5
        );
    }
    for (let i = 0; i < 5; i++)
        ring(
            b,
            0.62,
            0.08,
            i % 2 ? SILKE : SILKE2,
            6.283,
            10,
            0,
            0.8 + i * 0.7,
            0,
            1.45,
            0,
            (i % 3) * 0.2
        );
    stang(b, [0, 5, 0.9], [0, 4.1, 0.95], 0.03, 0.03, SILKE, 3);
    ball(b, 0.3, LYS, 0, 3.85, 0.95, 0, 0, 0, [0.9, 1.2, 0.9], 1);
    return b.geo(0.1);
};
/** Redet: et svært vev som står på høykant, spent mellom to døde trær. */
export const trone = () => {
    fro(346);
    const b = ny();
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 3, -0.4, -1.4],
                [s * 3.5, 2.6, -1.4],
                [s * 3, 5.4, -1.3],
                [s * 1.6, 7.1, -1],
            ],
            0.5,
            0.1,
            TRE[0],
            10,
            7
        );
        kokong(b, s * 2.4, 4.4, -0.8, 1.4, 1.5);
        kokong(b, s * 1.9, 1.1, 0.4, 1.1, 0);
    }
    nett(b, 0, 3.6, -1.3, 3, 0.07);
    dreid(
        b,
        [
            [2.2, -0.2],
            [2.3, 0.7],
            [1.8, 0.95],
            [1.2, 0.45],
            [0, 0.35],
        ],
        13,
        (x, y, z) => (Math.sin(Math.atan2(x, z) * 9 + y * 5) > 0 ? SILKE : SILKE2)
    );
    for (let i = 0; i < 7; i++)
        ball(
            b,
            0.34,
            i % 3 ? SILKE : LYS,
            Math.sin(i * 0.9) * 0.9,
            0.7,
            Math.cos(i * 0.9) * 0.7,
            0,
            0,
            0,
            [0.9, 1.2, 0.9],
            1
        );
    skalle(b, 0, 7.3, -1, 1.9);
    return b.geo(0.1);
};
/** En tråd langs bakken: én meter lang mot +z. Strekkes ut til hele banen. */
export const streng = () => {
    fro(347);
    const b = ny();
    for (const x of [-0.75, 0, 0.75])
        stang(
            b,
            [x, 0.25 + Math.abs(x) * 0.2, 0],
            [x * 0.9, 0.35, 1],
            0.09,
            0.09,
            x ? SILKE : LYS,
            4
        );
    for (let i = 0; i < 9; i++)
        stang(b, [-0.75, 0.38, i / 9], [0.7, 0.35, (i + 0.7) / 9], 0.05, 0.05, SILKE2, 3);
    return b.geo(0.02);
};
/** Skyggene som griper opp av bakken når mørket kommer. */
export const skygge = () => {
    fro(348);
    const b = ny();
    for (let i = 0; i < 5; i++) {
        const a = i * 1.257,
            h = 1.7 + tilf() * 1.1;
        slange(
            b,
            [
                [Math.sin(a) * 0.7, -0.4, Math.cos(a) * 0.7],
                [Math.sin(a) * 1.05, h * 0.5, Math.cos(a) * 1.05],
                [Math.sin(a) * 0.8, h * 0.95, Math.cos(a) * 0.8],
                [Math.sin(a) * 0.25, h, Math.cos(a) * 0.25],
            ],
            0.2,
            0.01,
            i % 2 ? '#2a1f42' : '#3b2b5c',
            7,
            5
        );
    }
    ball(b, 0.16, LYS, 0, 0.9, 0, 0, 0, 0, 1, 1);
    return b.geo(0.05);
};
