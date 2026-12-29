// Leirene til monstrene langs veiene, og det elevene setter ut på teigen: telt, gjerde, åker og skilt.

import * as T from 'three';
import { fro, GLO, ny, tilf, type Bygg } from './bygg';
import { ball, dreid, slange, stang, toy } from './former';
import { K } from './hus';

const TRE = '#a87443',
    TRE2 = '#74492c',
    TRE3 = '#5a3823',
    MORK = ['#5b3d44', '#6b4849', '#4d3440'],
    HOGD = '#c39a72',
    STEIN = '#aaa3b8',
    STEIN2 = '#8a839b',
    BEIN = '#efe3cb',
    TAU = '#cdb084',
    GUL = '#ffcf5a';
type P3 = [number, number, number];
const d = () => (K.fin ? 2 : 1);
/** Tøy og skinn du kan se fra begge sider. */
const duk = (
    b: Bygg,
    nu: number,
    nv: number,
    form: (u: number, v: number) => P3,
    f: Parameters<typeof toy>[4]
) => {
    toy(b, nu, nv, form, f);
    toy(b, nu, nv, (u, v) => form(1 - u, v), f);
};

/* ---------- leirene til monstrene ---------- */
/** En dyreskalle med horn: rund panne, mørke øyehull og lang snute. */
const skalle = (b: Bygg, x: number, y: number, z: number, s = 1, horn = 0, ild = false) => {
    ball(b, 0.3 * s, BEIN, x, y, z, 0, 0, 0, [1.02, 0.92, 1], d());
    ball(b, 0.2 * s, BEIN, x, y - 0.2 * s, z + 0.17 * s, 0.35, 0, 0, [0.95, 1.15, 0.95], d());
    for (const k of [-1, 1]) {
        ball(
            b,
            0.085 * s,
            ild ? '*#ff7a3a' : '#2c1c30',
            x + k * 0.125 * s,
            y - 0.02 * s,
            z + 0.25 * s,
            0,
            0,
            k * 0.4,
            [1, 1.15, 0.6],
            1
        );
        if (K.fin)
            ball(
                b,
                0.035 * s,
                '#2c1c30',
                x + k * 0.045 * s,
                y - 0.22 * s,
                z + 0.35 * s,
                0,
                0,
                0,
                1,
                0
            );
        if (horn)
            slange(
                b,
                [
                    [x + k * 0.2 * s, y + 0.1 * s, z],
                    [x + k * 0.5 * s, y + 0.17 * s, z],
                    [x + k * 0.72 * s, y + 0.42 * s, z + 0.05 * s],
                    [x + k * 0.68 * s, y + 0.72 * s, z + 0.1 * s],
                ],
                0.1 * s * horn,
                0.015,
                '#d3bd97',
                K.fin ? 8 : 4,
                K.fin ? 6 : 4
            );
    }
    if (K.fin)
        for (let i = -1; i < 2; i++)
            b.boks(
                0.05 * s,
                0.07 * s,
                0.04 * s,
                '#fff8e8',
                x + i * 0.06 * s,
                y - 0.4 * s,
                z + 0.28 * s
            );
};
/** En stokk som er spisset med øks, litt skeiv. */
const pael = (b: Bygg, x: number, z: number, h: number, r: number, l: number, f: string) => {
    const t: P3 = [x + l * h, h, z + (tilf() - 0.5) * 0.12];
    stang(b, [x, -0.2, z], t, r * 1.12, r, f, K.fin ? 8 : 5);
    b.legg(
        new T.ConeGeometry(r * 0.99, r * 2.9, K.fin ? 8 : 5),
        HOGD,
        t[0],
        t[1] + r * 1.4,
        t[2],
        0,
        0,
        -l
    );
};
/** En fille som henger ned, med ujevn kant. */
const fille = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    br: number,
    l: number,
    f: string,
    r = 0
) => {
    const c = Math.cos(r),
        s = -Math.sin(r);
    duk(
        b,
        4,
        4,
        (u, v) => {
            const e = (u - 0.5) * br * (1 - v * 0.15),
                n = Math.abs(Math.sin(u * 9.4)) * 0.22 * v * l;
            const ut = 0.05 + Math.sin(u * 8 + v * 3) * 0.06 * v;
            return [x + e * c - ut * s, y - v * l + n, z + e * s + ut * c];
        },
        f
    );
};
export const palisade = () => {
    fro(51);
    const b = ny();
    for (let i = 0; i < 8; i++)
        pael(
            b,
            -1.75 + i * 0.5,
            (tilf() - 0.5) * 0.1,
            2.2 + tilf() * 1.1,
            0.23 + tilf() * 0.05,
            (tilf() - 0.5) * 0.1,
            MORK[i % 3]
        );
    stang(b, [-2, 1.5, 0.3], [2, 1.72, 0.3], 0.1, 0.09, TRE3, K.fin ? 7 : 4);
    if (K.fin) {
        for (const x of [-1.25, 0.25, 1.75])
            b.legg(
                new T.TorusGeometry(0.17, 0.035, 5, 10),
                TAU,
                x,
                1.62 + x * 0.05,
                0.2,
                0,
                Math.PI / 2,
                0.2
            );
        for (let i = 0; i < 5; i++)
            ball(
                b,
                0.2 + tilf() * 0.12,
                i % 2 ? STEIN2 : '#6f6685',
                -1.7 + i * 0.85,
                0.05,
                0.3 + tilf() * 0.1,
                0,
                i,
                0,
                [1.2, 0.8, 1],
                1
            );
        fille(b, -0.95, 1.55, 0.4, 0.7, 0.95, '#9c2a40');
    }
    skalle(b, 0.8, 2.15, 0.4, 0.95);
    return b.geo(0.12);
};
/** Merket til haugkallen: en påle med hornskalle, røde filler og glødende øyne. */
export const totem = () => {
    fro(52);
    const b = ny();
    dreid(
        b,
        [
            [0.46, -0.2],
            [0.36, 0.5],
            [0.29, 2.6],
            [0.31, 4.6],
            [0.22, 6.5],
            [0, 6.6],
        ],
        10,
        (_, y) => (Math.sin(y * 7) > 0.86 ? '#7a5358' : '#5b3d44')
    );
    for (let i = 0; i < 7; i++)
        ball(
            b,
            0.34 + tilf() * 0.24,
            i % 2 ? '#6f6685' : '#8a839b',
            Math.sin(i * 0.9) * 0.62,
            0.12,
            Math.cos(i * 0.9) * 0.62,
            0,
            i,
            0,
            [1.15, 0.85, 1],
            1
        );
    stang(b, [-1.65, 5.2, 0], [1.65, 5, 0], 0.13, 0.12, TRE3, 7);
    for (const y of [1.5, 3.1, 4.9])
        dreid(
            b,
            [
                [0.34, y],
                [0.37, y + 0.08],
                [0.34, y + 0.16],
            ],
            10,
            y > 4 ? TAU : '#a3273f'
        );
    skalle(b, 0, 6.85, 0.12, 2.1, 1, true);
    for (const s of [-1, 1]) {
        fille(b, s * 0.85, 5, 0.12, 1, 2.9, s > 0 ? '#b02c46' : '#921f3a');
        fille(b, s * 0.85, 5, -0.12, 0.7, 1.9, '#6b1a30', Math.PI);
        slange(
            b,
            [
                [s * 1.45, 5.05, 0],
                [s * 1.47, 4.7, 0.05],
                [s * 1.45, 4.45, 0.05],
            ],
            0.03,
            0.03,
            TAU,
            3,
            4
        );
        skalle(b, s * 1.45, 4.2, 0.06, 0.8);
    }
    return b.geo(0.12);
};
/** Teltet til trollene: skinn i lapper over krumme stenger, med pels rundt åpningen. */
export const trolltelt = () => {
    fro(53);
    const b = ny(),
        N = 9,
        lapp = ['#8f6650', '#7b553f', '#a27a5c', '#6e4a3a'];
    // Skinnet: smalt øverst, buet ut nederst, og åpent foran.
    const r = (v: number) => 0.34 + 2.05 * Math.pow(1 - v, 0.82);
    duk(
        b,
        K.fin ? 26 : 12,
        K.fin ? 7 : 4,
        (u, v) => {
            const apn = 0.55 * (1 - v) + 0.05,
                a = apn + u * (6.283 - apn * 2),
                bukt = Math.abs(Math.cos((a * N) / 2)) * 0.13 * (1 - v * 0.6);
            return [Math.sin(a) * (r(v) - bukt), 0.02 + v * 3.35, Math.cos(a) * (r(v) - bukt)];
        },
        (x, y, z) =>
            lapp[
                Math.abs(
                    Math.floor(Math.atan2(x, z) * 1.43 + 5) * 3 +
                        Math.floor(y * 0.95 + Math.sin(Math.atan2(x, z) * 3) * 0.3)
                ) % 4
            ]
    );
    // Stengene, som krysser hverandre øverst.
    for (let i = 0; i < N; i++) {
        const a = ((i + 0.5) / N) * 6.283,
            t = a + 2.7;
        if (Math.cos(a) > 0.95) continue;
        slange(
            b,
            [
                [Math.sin(a) * 2.36, -0.1, Math.cos(a) * 2.36],
                [Math.sin(a) * 1.3, 1.75, Math.cos(a) * 1.3],
                [Math.sin(a) * 0.3, 3.5, Math.cos(a) * 0.3],
                [Math.sin(t) * 0.45, 4.5 + tilf() * 0.3, Math.cos(t) * 0.45],
            ],
            0.085,
            0.045,
            TRE3,
            K.fin ? 6 : 3,
            5
        );
    }
    ball(b, 0.34, TAU, 0, 3.55, 0, 0, 0, 0, [1.1, 0.5, 1.1], 1);
    // Mørkt inni, og pels rundt åpningen.
    b.legg(new T.CircleGeometry(1.05, 12), '#2a1822', 0, 0.75, 1.02, -0.52, 0, 0, [0.9, 1.35, 1]);
    // To store støttenner som ramme rundt døra, surret fast øverst.
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 1.55, -0.12, 2.15],
                [s * 1.62, 0.7, 2.12],
                [s * 1.28, 1.5, 1.75],
                [s * 0.72, 2.25, 1.2],
                [s * 0.2, 2.75, 0.86],
            ],
            0.2,
            0.06,
            BEIN,
            K.fin ? 14 : 5,
            K.fin ? 8 : 5
        );
        if (K.fin)
            for (const [x, y, z] of [
                [1.62, 0.55, 2.13],
                [1.6, 0.67, 2.12],
                [1.57, 0.79, 2.09],
            ])
                b.legg(
                    new T.TorusGeometry(0.185, 0.035, 5, 10),
                    '#a3273f',
                    s * x,
                    y,
                    z,
                    Math.PI / 2 - 0.12,
                    0,
                    0
                );
    }
    if (K.fin) {
        for (let i = 0; i < 8; i++) {
            const a = 0.85 + (i / 7) * 4.6;
            ball(
                b,
                0.22 + tilf() * 0.08,
                i % 2 ? '#8a839b' : '#6f6685',
                Math.sin(a) * 2.42,
                0.08,
                Math.cos(a) * 2.42,
                0,
                i,
                0,
                [1.2, 0.8, 1],
                1
            );
        }
    }
    skalle(b, 0, 2.85, 0.98, 1.15, 0.9);
    return b.geo(0.12);
};
/** Sperringen over veien: kryssede påler på en stokk. */
export const sperring = () => {
    fro(54);
    const b = ny();
    stang(b, [-3.2, 0.95, 0], [3.2, 0.95, 0], 0.23, 0.2, MORK[0], K.fin ? 9 : 5);
    for (let i = 0; i < 9; i++) {
        const s = i % 2 ? 1 : -1,
            x = -2.8 + i * 0.7,
            v = tilf() * 0.12;
        stang(
            b,
            [x - v, 0, -s * 1.15],
            [x + v, 1.95, s * 1.1],
            0.13,
            0.11,
            MORK[i % 3],
            K.fin ? 7 : 4
        );
        stang(
            b,
            [x + v, 1.95, s * 1.1],
            [x + v * 1.2, 2.32, s * 1.5],
            0.108,
            0.005,
            HOGD,
            K.fin ? 7 : 4
        );
        if (K.fin) ring3(b, x, 0.95, 0.27);
    }
    skalle(b, -1.05, 1.42, 0.2, 1.05, 0.8);
    skalle(b, 1.75, 1.38, 0.2, 0.85);
    fille(b, 0.35, 0.95, 0.24, 0.8, 0.75, '#b02c46');
    return b.geo(0.12);
};
const ring3 = (b: Bygg, x: number, y: number, r: number) =>
    b.legg(new T.TorusGeometry(r, 0.035, 5, 12), TAU, x, y, 0, 0, Math.PI / 2 + 0.3, 0);

/* ---------- det elevene setter ut ---------- */
/** Teltet: duk som henger mykt mellom stengene, åpent foran, med soveplass inni. */
export const telt = () => {
    fro(61);
    const b = ny();
    for (const s of [-1, 1])
        duk(
            b,
            8,
            K.fin ? 7 : 3,
            (u, v) => {
                const sig = Math.sin(u * Math.PI) * 0.1,
                    x = s * (1.42 * v + Math.sin(v * Math.PI) * -0.1);
                return [
                    x,
                    2.22 - v * 2.08 - sig * (1 - v) - Math.sin(v * 3.14) * 0.05,
                    (u - 0.5) * (3.25 + v * 0.25),
                ];
            },
            (_, y, z) =>
                y < 0.46
                    ? '#c8604a'
                    : Math.floor((z / (3.25 + (2.22 - y) * 0.12) + 0.5) * 8) % 2
                      ? '#f7ecd0'
                      : '#e6cf9c'
        );
    for (const z of [-1.62, 1.62]) {
        for (const s of [-1, 1])
            stang(b, [s * 1.35, 0, z], [-s * 0.17, 2.5, z], 0.06, 0.05, TRE2, 6);
        ball(b, 0.1, TAU, 0, 2.27, z, 0, 0, 0, 1, 1);
    }
    stang(b, [0, 2.25, -1.8], [0, 2.25, 1.8], 0.055, 0.055, TRE2, 6);
    // Bakveggen, og flikene foran som er slått til side.
    duk(
        b,
        6,
        4,
        (u, v) => [(u - 0.5) * 2.75 * v, 2.2 - v * 2.1, -1.55 + Math.sin(u * 9) * 0.03],
        '#cfb683'
    );
    for (const s of [-1, 1])
        duk(
            b,
            4,
            5,
            (u, v) => [
                s * (1.4 * v - u * (0.12 + 0.5 * v * (1 - v * 0.55))),
                2.2 - v * 2.08,
                1.62 + Math.sin(u * 7) * 0.07 * v,
            ],
            '#f0deb2'
        );
    // Soveplassen.
    b.fas(0.04).boks(1.15, 0.2, 2.3, '#8f5fb0', 0, 0.14, -0.25);
    if (K.fin) {
        b.fas(0.04).boks(1.19, 0.06, 0.5, '#f7ecd0', 0, 0.24, -0.85);
        ball(b, 0.3, '#fff4dc', 0, 0.36, -1.1, 0, 0, 0, [1.4, 0.55, 0.8], 2);
        dreid(
            b,
            [
                [0.1, 0],
                [0.12, 0.04],
                [0.09, 0.08],
                [0.1, 0.3],
                [0.13, 0.32],
                [0, 0.4],
            ],
            8,
            GLO,
            0.86,
            0.02,
            0.85
        );
        for (const s of [-1, 1])
            for (const z of [-1.5, 0, 1.5]) {
                stang(b, [s * 1.4, 0.18, z], [s * 1.74, 0, z], 0.014, 0.014, TAU, 4);
                stang(b, [s * 1.7, -0.05, z], [s * 1.78, 0.16, z], 0.035, 0.03, TRE3, 5);
            }
    }
    return b.geo(0.1);
};
export const gjerde = () => {
    fro(62);
    const b = ny();
    for (const x of [-1.42, 0, 1.42]) {
        const l = (tilf() - 0.5) * 0.06;
        stang(b, [x, -0.15, 0], [x + l, 1.2, 0], 0.115, 0.095, '#8a5c3a', K.fin ? 8 : 5);
        ball(b, 0.108, HOGD, x + l, 1.2, 0, 0, 0, 0, [1, 0.5, 1], 1);
    }
    for (const y of [0.42, 0.84]) {
        const l = (tilf() - 0.5) * 0.07;
        // Kløyvd stokk: rund ytterst og flat inn mot stolpen.
        stang(
            b,
            [-1.5, y - l, 0.11],
            [1.5, y + l, 0.11],
            0.075,
            0.062,
            y > 0.6 ? TRE : '#9a683c',
            K.fin ? 7 : 4
        );
        if (K.fin)
            for (const x of [-1.42, 0, 1.42])
                b.legg(
                    new T.TorusGeometry(0.115, 0.018, 4, 8),
                    TAU,
                    x,
                    y,
                    0.05,
                    0.2,
                    Math.PI / 2,
                    0.5
                );
    }
    if (K.fin)
        for (const x of [-1.42, 1.42])
            for (let i = 0; i < 4; i++)
                b.legg(
                    new T.ConeGeometry(0.03, 0.26 + tilf() * 0.12, 3),
                    i % 2 ? '#6fae4a' : '#8fc45a',
                    x + Math.sin(i * 1.7) * 0.15,
                    0.1,
                    Math.cos(i * 1.7) * 0.15,
                    0.2,
                    i
                );
    return b.geo(0.1);
};
const stein = (x: number, y: number) =>
    (Math.floor(y * 1.6) + Math.floor(x * 0.9 + Math.floor(y * 1.6) * 0.5)) % 2 ? STEIN : '#bdb6cb';
export const steinmur = () => {
    fro(63);
    const b = ny().boks(4.06, 0.6, 1.15, STEIN2, 0, 0.2, 0);
    for (let r = 0; r < 5; r++)
        for (let i = 0; i < 4; i++)
            b.boks(
                0.99,
                0.58,
                0.82 + tilf() * 0.1,
                stein(i * 1.1, r * 0.62 + 0.3),
                -1.52 + i * 1.015 + (r % 2 ? 0 : 0),
                0.72 + r * 0.6,
                0
            );
    b.boks(4.06, 0.2, 1.1, STEIN2, 0, 3.5, 0);
    for (const x of [-1.5, -0.5, 0.5, 1.5]) b.boks(0.62, 0.62, 0.4, stein(x + 3, 3), x, 3.9, 0.34);
    return b.geo();
};
export const borgport = () => {
    fro(64);
    const b = ny();
    for (const s of [-1, 1]) {
        b.boks(1.1, 5, 1.5, (_, y) => stein(s, y), s * 2.15, 2.5, 0).boks(
            1.35,
            0.4,
            1.75,
            STEIN2,
            s * 2.15,
            5,
            0
        );
        for (const z of [-0.6, 0.6])
            for (const x of [-0.45, 0.45]) b.boks(0.42, 0.5, 0.42, STEIN, s * 2.15 + x, 5.45, z);
        b.boks(1.5, 3.1, 0.16, TRE, s * 1.0, 1.6, 0.9 + 0.55, 0, s * 1.15)
            .boks(1.56, 0.16, 0.2, '#4a4258', s * 1.0, 2.4, 1.45, 0, s * 1.15)
            .boks(1.56, 0.16, 0.2, '#4a4258', s * 1.0, 0.8, 1.45, 0, s * 1.15);
        b.boks(0.24, 0.4, 0.12, GLO, s * 2.15, 3.2, 0.8);
    }
    b.boks(3.3, 1.2, 1.1, (x, y) => stein(x, y), 0, 4.1, 0);
    for (const x of [-1.1, 0, 1.1]) b.boks(0.6, 0.6, 0.4, STEIN, x, 5, 0.3);
    return b
        .boks(1.1, 1.5, 0.08, '!#ffffff', 0, 3.6, 0.62)
        .kjegle(0.55, 0.6, 4, '!#ffffff', 0, 2.65, 0.62, Math.PI, Math.PI / 4, 0, [1, 1, 0.12])
        .geo();
};
export const taarn = () => {
    fro(65);
    const b = ny()
        .ror(1.75, 1.95, 1, 10, STEIN2, 0, 0.3, 0)
        .ror(1.5, 1.7, 6.6, 10, (x, y, z) => stein(Math.atan2(x, z) * 3, y), 0, 3.6, 0)
        .ror(1.95, 1.5, 0.7, 10, STEIN2, 0, 7.1, 0);
    for (let i = 0; i < 8; i++)
        b.boks(
            0.7,
            0.8,
            0.34,
            STEIN,
            Math.sin(i * 0.785) * 1.75,
            7.8,
            Math.cos(i * 0.785) * 1.75,
            0,
            i * 0.785
        );
    b.ror(0.06, 0.06, 3.2, 5, TRE3, 0, 9, 0)
        .boks(1.4, 0.8, 0.05, '!#ffffff', 0.75, 10.1, 0)
        .kule(0.12, GUL, 0, 10.65, 0, 0, 0, 0, 1, 0);
    for (const [v, y] of [
        [0, 4.6],
        [2.2, 5.4],
        [4.2, 3.4],
    ])
        b.boks(0.36, 0.95, 0.14, GLO, Math.sin(v) * 1.58, y, Math.cos(v) * 1.58, 0, v);
    b.boks(1, 1.9, 0.16, '#5a3823', 0, 1.15, 1.68).boks(1.3, 0.2, 0.3, STEIN2, 0, 2.2, 1.68);
    return b.geo();
};
/** Selve jorda. Plantene tegnes for seg, for de vokser. */
export const aaker = () => {
    fro(66);
    const b = ny();
    // Myke rader med jord, og en ramme av stokker rundt.
    toy(
        b,
        K.fin ? 14 : 6,
        K.fin ? 32 : 16,
        (u, v) => {
            const kant = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 14);
            return [
                (u - 0.5) * 3.8,
                0.06 +
                    kant *
                        (0.13 +
                            0.09 * Math.cos((v - 0.5) * 2.8 * 9.24 + 3.14) +
                            0.012 * Math.sin(u * 19)),
                (v - 0.5) * 2.8,
            ];
        },
        (_, y) => (y > 0.2 ? (y > 0.255 ? '#8f6048' : '#7f523e') : '#5f3d30')
    );
    for (const z of [-1.44, 1.44])
        stang(
            b,
            [-2.02, 0.12, z],
            [2.02, 0.12, z],
            0.11,
            0.1,
            z > 0 ? TRE : '#9a683c',
            K.fin ? 7 : 4
        );
    for (const x of [-1.94, 1.94])
        stang(b, [x, 0.15, -1.5], [x, 0.15, 1.5], 0.1, 0.11, '#9a683c', K.fin ? 7 : 4);
    return b.geo(0.12);
};
/** Hodet til haugkallen på en påle: beviset på at leiren er slått. */
export const haugkallhode = () => {
    fro(67);
    const b = ny(),
        HUD = '#8fa3b8',
        LYS = '#aebfcf';
    dreid(
        b,
        [
            [0.2, -0.2],
            [0.16, 0.6],
            [0.14, 1.6],
        ],
        8,
        TRE3
    );
    for (let i = 0; i < 5; i++)
        ball(
            b,
            0.26 + tilf() * 0.12,
            i % 2 ? STEIN2 : STEIN,
            Math.sin(i * 1.26) * 0.3,
            0.08,
            Math.cos(i * 1.26) * 0.3,
            0,
            i,
            0,
            [1.1, 0.8, 1],
            1
        );
    ball(b, 0.7, HUD, 0, 2, 0, 0, 0, 0, [1.06, 0.94, 0.92], d());
    ball(b, 0.42, HUD, 0, 1.72, 0.3, 0, 0, 0, [1.25, 0.8, 0.9], d());
    dreid(
        b,
        [
            [0, -0.3],
            [0.2, -0.22],
            [0.24, 0],
            [0.13, 0.28],
            [0, 0.34],
        ],
        8,
        LYS,
        0,
        1.95,
        0.72,
        0.5
    );
    // Brynet er tungt, og øynene er lukket.
    slange(
        b,
        [
            [-0.58, 2.2, 0.42],
            [-0.25, 2.33, 0.66],
            [0, 2.26, 0.7],
            [0.25, 2.33, 0.66],
            [0.58, 2.2, 0.42],
        ],
        0.12,
        0.12,
        '#6d8196',
        8,
        6
    );
    // Skjegg av mose.
    for (let i = 0; i < (K.fin ? 9 : 4); i++) {
        const a = -1 + (i / (K.fin ? 8 : 3)) * 2;
        slange(
            b,
            [
                [Math.sin(a) * 0.55, 1.62, 0.2 + Math.cos(a) * 0.42],
                [Math.sin(a) * 0.56, 1.3, 0.28 + Math.cos(a) * 0.45],
                [Math.sin(a) * 0.36, 0.86 + Math.abs(a) * 0.2, 0.3 + Math.cos(a) * 0.36],
            ],
            0.17,
            0.02,
            i % 2 ? '#6f8a4a' : '#86a458',
            4,
            5
        );
    }
    for (const s of [-1, 1]) {
        b.legg(
            new T.TorusGeometry(0.1, 0.022, 4, 8, Math.PI),
            '#46566a',
            s * 0.27,
            2.12,
            0.62,
            0,
            s * 0.35,
            Math.PI
        );
        slange(
            b,
            [
                [s * 0.24, 1.58, 0.62],
                [s * 0.31, 1.72, 0.76],
                [s * 0.3, 1.93, 0.76],
            ],
            0.075,
            0.01,
            BEIN,
            4,
            5
        );
        slange(
            b,
            [
                [s * 0.66, 2.02, 0],
                [s * 0.95, 2.1, -0.05],
                [s * 1.16, 2.26, -0.12],
            ],
            0.16,
            0.02,
            HUD,
            4,
            6
        );
    }
    for (let i = 0; i < 7; i++) {
        const a = i * 0.9,
            h = 0.42 + (i % 3) * 0.16;
        b.legg(
            new T.ConeGeometry(0.12, h, 5),
            i % 2 ? '#8fe0ff' : '#dff8ff',
            Math.sin(a) * 0.42,
            2.58 + h * 0.3,
            Math.cos(a) * 0.34 - 0.05,
            Math.cos(a) * 0.35,
            0,
            -Math.sin(a) * 0.35
        );
    }
    return b.geo(0.12);
};
/** Et stort bilde av en mynt og en skrift: her er det noe til salgs. */
export const skilt = () => {
    fro(68);
    const b = ny();
    for (const x of [-0.82, 0.82]) {
        stang(b, [x, -0.2, 0], [x * 1.02, 2.15, 0], 0.115, 0.09, '#8a5c3a', K.fin ? 8 : 5);
        ball(b, 0.14, GUL, x * 1.02, 2.2, 0, 0, 0, 0, 1, 1);
        if (K.fin)
            for (let i = 0; i < 3; i++)
                ball(
                    b,
                    0.15,
                    i % 2 ? STEIN : STEIN2,
                    x + Math.sin(i * 2.1) * 0.16,
                    0.03,
                    Math.cos(i * 2.1) * 0.16,
                    0,
                    i,
                    0,
                    [1.2, 0.8, 1],
                    1
                );
    }
    for (let i = 0; i < 3; i++)
        b.fas(0.04).boks(
            1.95 - (i % 2) * 0.09,
            0.33,
            0.11,
            i % 2 ? '#b98350' : TRE,
            (i % 2) * 0.03,
            1.26 + i * 0.335,
            0
        );
    b.fas(0.04).boks(1.6, 0.76, 0.04, '#fff4dc', 0, 1.6, 0.075, 0, 0, 0.012);
    b.legg(new T.CylinderGeometry(0.2, 0.2, 0.05, 14), GUL, -0.48, 1.6, 0.115, Math.PI / 2);
    b.legg(new T.CylinderGeometry(0.13, 0.13, 0.03, 12), '#e8a83a', -0.48, 1.6, 0.14, Math.PI / 2);
    for (const [l, y] of [
        [0.8, 1.76],
        [0.62, 1.6],
        [0.74, 1.44],
    ])
        b.fas(0.02).boks(l, 0.075, 0.03, '#9a7456', -0.18 + l / 2, y, 0.105);
    // Et lite tak i fargen til teigen.
    for (const s of [-1, 1])
        b.fas(0.04).boks(2.25, 0.07, 0.36, '!#ffffff', 0, 2.24, s * 0.15, s * 0.5);
    return b.geo(0.1);
};
export const hjornestolpe = () => {
    fro(69);
    const b = ny();
    stang(b, [0, -0.2, 0], [0, 1.85, 0], 0.1, 0.07, '#8a5c3a', K.fin ? 8 : 5);
    ball(b, 0.12, GUL, 0, 1.92, 0, 0, 0, 0, 1, 1);
    duk(
        b,
        6,
        3,
        (u, v) => [
            0.06 + u * 0.92,
            1.74 - v * 0.62 * (1 - u) - u * 0.31 - Math.sin(u * 3.1) * 0.05,
            Math.sin(u * 5.2) * 0.09 * u,
        ],
        '!#ffffff'
    );
    if (K.fin)
        for (let i = 0; i < 4; i++)
            ball(
                b,
                0.13,
                i % 2 ? STEIN : STEIN2,
                Math.sin(i * 1.57) * 0.15,
                0.03,
                Math.cos(i * 1.57) * 0.15,
                0,
                i,
                0,
                [1.2, 0.8, 1],
                1
            );
    return b.geo(0.1);
};
