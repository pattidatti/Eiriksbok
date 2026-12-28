// Modellene som kom til da verden ble levende: malm fra landene, leirene til monstrene, og det elevene bygger.

import * as T from 'three';
import { fro, GLO, ny, tilf } from './bygg';

const TRE = '#a87443',
    TRE2 = '#74492c',
    TRE3 = '#5a3823',
    STEIN = '#aaa3b8',
    STEIN2 = '#8a839b',
    BEIN = '#f2e8d5',
    TAK = '#c8503a',
    GUL = '#ffcf5a';

/* ---------- malm og annet å hente ---------- */
const klump = (a: string, b: string, aarer: string[], n: number, spiss = 0) => {
    const g = ny()
        .stein(0.95, a, 0, 0.42, 0, 0.3, 0.5, 0, [1.2, 1, 1])
        .stein(0.52, b, 0.82, 0.28, 0.35, 1)
        .stein(0.4, b, -0.8, 0.22, 0.4, 2);
    for (let i = 0; i < n; i++) {
        const v = (i / n) * 6.283 + 0.4,
            y = 0.3 + tilf() * 0.75,
            f = aarer[i % aarer.length];
        if (spiss)
            g.legg(
                new T.OctahedronGeometry(0.2 + tilf() * 0.12, 0),
                f,
                Math.cos(v) * 0.86,
                y,
                Math.sin(v) * 0.8,
                Math.sin(v) * 0.5,
                v,
                -Math.cos(v) * 0.5,
                [0.7, spiss, 0.7]
            );
        else g.stein(0.16 + tilf() * 0.1, f, Math.cos(v) * 0.92, y, Math.sin(v) * 0.82, v, v);
    }
    return g;
};
export const jernstein = () => (
    fro(41),
    klump('#625d73', '#544f66', ['#dfe8f4', '#b7c4d8', '#9a6a5a'], 8).geo()
);
export const varmestein = () => (
    fro(42),
    klump('#4a2a30', '#3a2028', ['#ff8a3c', GLO, '#ff5a2a'], 9).geo()
);
export const stjernemalm = () => (
    fro(43),
    klump('#3f3560', '#332a52', ['#9ffff0', '#b8a4ff', '#ffffff'], 7, 1.9).geo()
);
export const iskrystall = () => {
    fro(44);
    const g = ny().stein(0.7, '#a9c4de', 0, 0.15, 0, 0.3, 0.5, 0, [1.3, 0.6, 1.1]);
    for (let i = 0; i < 7; i++) {
        const v = i * 0.95,
            h = 0.8 + tilf() * 0.9;
        g.legg(
            new T.OctahedronGeometry(0.3, 0),
            i % 2 ? '#8fe0ff' : '#dff8ff',
            Math.cos(v) * 0.4,
            h * 0.55,
            Math.sin(v) * 0.4,
            Math.sin(v) * 0.45,
            v,
            -Math.cos(v) * 0.45,
            [0.75, h * 2, 0.75]
        );
    }
    return g.geo();
};
export const silkesekk = () => {
    fro(45);
    const g = ny()
        .ror(0.16, 0.24, 2.6, 6, '#6b4a3a', 0, 1.2, 0, 0, 0, 0.08)
        .ror(0.07, 0.1, 1.3, 5, '#6b4a3a', 0.5, 2.1, 0, 0, 0, -1.1);
    for (const [x, y, z, s] of [
        [0.75, 1.55, 0.05, 0.42],
        [0.3, 1.2, 0.3, 0.3],
        [-0.28, 1.65, -0.12, 0.34],
    ])
        g.kule(s, '#f6f0ff', x, y, z, 0, 0, 0, [0.8, 1.25, 0.8], 1).ror(
            0.02,
            0.02,
            0.7,
            3,
            '#ffffff',
            x,
            y + s + 0.25,
            z
        );
    for (let i = 0; i < 6; i++)
        g.boks(
            0.025,
            1.9,
            0.025,
            '#efe8ff',
            Math.cos(i) * 0.5,
            0.8,
            Math.sin(i) * 0.5,
            Math.sin(i) * 0.5,
            0,
            -Math.cos(i) * 0.5
        );
    return g.geo();
};
export const drivtonne = () =>
    ny()
        .ror(0.42, 0.42, 1.05, 9, '#8d6a4a', 0, 0.38, 0, 0, 0.4, 1.5)
        .ror(0.45, 0.45, 0.09, 9, '#6a6478', 0.28, 0.4, -0.12, 0, 0.4, 1.5)
        .ror(0.45, 0.45, 0.09, 9, '#6a6478', -0.28, 0.36, 0.12, 0, 0.4, 1.5)
        .kule(0.34, '#e0c69a', 0.6, 0, 0.4, 0, 0, 0, [1.4, 0.3, 1], 1)
        .kule(0.16, '#5f9a63', -0.6, 0.08, 0.3, 0, 0, 0, [1.8, 0.4, 1], 0)
        .geo();

/* ---------- leirene til monstrene ---------- */
const skalle = (s = 1) =>
    ny()
        .kule(0.3 * s, BEIN, 0, 0, 0, 0, 0, 0, [1, 0.92, 1.05], 1)
        .boks(0.3 * s, 0.17 * s, 0.24 * s, BEIN, 0, -0.24 * s, 0.09 * s)
        .boks(0.11 * s, 0.12 * s, 0.06 * s, '#2a1a30', -0.11 * s, 0, 0.27 * s)
        .boks(0.11 * s, 0.12 * s, 0.06 * s, '#2a1a30', 0.11 * s, 0, 0.27 * s);
export const palisade = () => {
    fro(51);
    const b = ny();
    for (let i = 0; i < 8; i++) {
        const h = 2.3 + tilf() * 1.2,
            x = -1.75 + i * 0.5,
            l = (tilf() - 0.5) * 0.2;
        b.ror(0.2, 0.25, h, 6, i % 3 ? '#4d3240' : '#5f3f42', x, h / 2, 0, 0.06, 0, l).kjegle(
            0.21,
            0.6,
            6,
            '#8a6250',
            x - l * h,
            h + 0.25,
            h * 0.06,
            0.06,
            0,
            l
        );
    }
    return b
        .boks(4, 0.16, 0.14, TRE3, 0, 1.6, 0.3, 0, 0, 0.05)
        .del(skalle(0.8), 0.8, 2.1, 0.42)
        .geo();
};
export const totem = () => {
    fro(52);
    const b = ny()
        .ror(0.26, 0.4, 6.4, 7, '#4d3240', 0, 3.1, 0)
        .stein(0.7, '#5d5470', 0.2, 0.15, 0.1, 0.4)
        .stein(0.5, '#6f6685', -0.5, 0.1, -0.3, 1)
        .boks(3, 0.2, 0.2, TRE3, 0, 5.1, 0)
        .del(skalle(2.1), 0, 6.8, 0.1);
    for (const s of [-1, 1]) {
        b.kjegle(0.17, 1.5, 6, '#d9cbb0', s * 0.85, 7.4, 0, 0, 0, -s * 0.75);
        b.boks(1.05, 2.5, 0.05, s > 0 ? '#a3273f' : '#8a1f3c', s * 0.85, 3.8, 0.1).kjegle(
            0.52,
            0.8,
            4,
            s > 0 ? '#a3273f' : '#8a1f3c',
            s * 0.85,
            2.3,
            0.1,
            Math.PI,
            Math.PI / 4,
            0,
            [1, 1, 0.08]
        );
        b.del(skalle(0.75), s * 1.45, 4.75, 0.15);
        b.kule(0.13, '#ff5a3a', s * 0.23, 6.82, 0.62, 0, 0, 0, 1, 0);
    }
    return b.geo();
};
export const trolltelt = () => {
    fro(53);
    const b = ny();
    for (let i = 0; i < 7; i++) {
        const v = (i / 7) * 6.283 + 0.45;
        b.ror(
            0.09,
            0.12,
            4.6,
            5,
            TRE3,
            Math.cos(v) * 1.15,
            1.95,
            Math.sin(v) * 1.15,
            -Math.sin(v) * 0.52,
            0,
            Math.cos(v) * 0.52
        );
    }
    b.legg(
        new T.ConeGeometry(2.4, 3.5, 7, 2, true, 0.5, 5.35),
        (x, y) => (y < 0.7 ? '#5b3b36' : Math.sin(x * 4 + y * 3) > 0.3 ? '#8a5f48' : '#75503f'),
        0,
        1.7,
        0
    );
    for (let i = 0; i < 5; i++)
        b.kule(
            0.12,
            BEIN,
            Math.cos(i * 1.1 + 1) * 2.2,
            0.2,
            Math.sin(i * 1.1 + 1) * 2.2,
            i,
            0,
            0,
            [2.4, 0.6, 0.6],
            0
        );
    return b.del(skalle(1.1), 0, 2.5, 1.15).geo();
};
export const sperring = () => {
    fro(54);
    const b = ny().ror(0.2, 0.24, 6.4, 6, '#4d3240', 0, 0.95, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 9; i++) {
        const s = i % 2 ? 1 : -1;
        b.ror(0.05, 0.14, 2.9, 5, '#5f3f42', -2.8 + i * 0.7, 1, 0, s * 0.85, 0, 0).kjegle(
            0.14,
            0.45,
            5,
            '#c08a68',
            -2.8 + i * 0.7,
            1 + 1.05,
            s * 1.2,
            s * 0.85,
            0,
            0
        );
    }
    return b.del(skalle(1), -1.3, 1.45, 0.25).del(skalle(0.8), 1.6, 1.4, 0.25).geo();
};

/* ---------- det elevene bygger ---------- */
export const telt = () => {
    fro(61);
    const b = ny();
    for (const s of [-1, 1]) {
        b.boks(0.09, 2.75, 3.3, s > 0 ? '#e8d3a4' : '#dcc490', s * 0.72, 1.05, 0, 0, 0, s * 0.6);
        for (const z of [-1.6, 1.6]) b.ror(0.06, 0.07, 3, 5, TRE2, s * 0.68, 1.2, z, 0, 0, s * 0.6);
    }
    b.ror(0.06, 0.06, 3.6, 5, TRE2, 0, 2.2, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++)
        for (const s of [-1, 1])
            b.boks(
                0.1,
                0.34,
                0.44,
                i % 2 ? TAK : GUL,
                s * 0.76,
                1.02,
                -1.2 + i * 0.8,
                0,
                0,
                s * 0.6
            );
    return b
        .boks(1.3, 0.16, 2.2, '#8a63b8', 0, 0.1, -0.2)
        .kule(0.3, '#fff4dc', 0, 0.28, -1.1, 0, 0, 0, [1.4, 0.6, 0.8], 1)
        .geo();
};
export const gjerde = () => {
    fro(62);
    const b = ny();
    for (const x of [-1.42, 0, 1.42])
        b.ror(0.09, 0.11, 1.25, 6, TRE2, x, 0.55, 0).kjegle(0.1, 0.16, 6, '#c08a58', x, 1.24, 0);
    for (const y of [0.45, 0.88])
        b.boks(3, 0.13, 0.08, TRE, 0, y, 0.08, 0, 0, (tilf() - 0.5) * 0.03);
    return b.geo();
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
    for (const x of [-1.5, -0.5, 0.5, 1.5])
        if (x !== 0.5 || true) b.boks(0.62, 0.62, 0.4, stein(x + 3, 3), x, 3.9, 0.34);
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
    const b = ny().boks(4, 0.22, 3, TRE2, 0, 0.06, 0).boks(3.75, 0.2, 2.75, '#6b4536', 0, 0.12, 0);
    for (let i = 0; i < 4; i++) b.boks(3.6, 0.14, 0.4, '#7d5240', 0, 0.24, -1.02 + i * 0.68);
    return b.geo();
};
export const haugkallhode = () => {
    fro(67);
    const b = ny()
        .ror(0.14, 0.18, 1.7, 6, TRE3, 0, 0.8, 0)
        .stein(0.4, STEIN2, 0.2, 0.1, 0.1, 1)
        .kule(0.72, '#8fa3b8', 0, 2, 0, 0, 0, 0, [1.05, 0.95, 0.9], 1)
        .kule(0.22, '#a9bccd', 0, 1.9, 0.7, 0, 0, 0, [1, 1.1, 1.2], 1)
        .boks(0.8, 0.12, 0.2, '#5e7186', 0, 2.28, 0.58)
        .kule(0.55, '#6f8a4a', 0, 1.5, 0.3, 0, 0, 0, [1.1, 0.8, 0.8], 1);
    for (const s of [-1, 1])
        b.kule(0.1, '#ffe06b', s * 0.26, 2.12, 0.62, 0, 0, 0, 1, 0).kjegle(
            0.09,
            0.32,
            5,
            BEIN,
            s * 0.25,
            1.72,
            0.66
        );
    for (let i = 0; i < 6; i++)
        b.legg(
            new T.OctahedronGeometry(0.18, 0),
            i % 2 ? '#8fe0ff' : '#dff8ff',
            Math.sin(i * 1.05) * 0.5,
            2.75,
            Math.cos(i * 1.05) * 0.42,
            0,
            i,
            0,
            [0.7, 2.4, 0.7]
        );
    return b.geo();
};
export const skilt = () =>
    ny()
        .ror(0.09, 0.12, 2.1, 6, TRE2, -0.75, 1, 0)
        .ror(0.09, 0.12, 2.1, 6, TRE2, 0.75, 1, 0)
        .boks(2, 0.95, 0.14, TRE, 0, 1.6, 0)
        .boks(1.8, 0.76, 0.05, '#fff4dc', 0, 1.6, 0.08)
        .boks(0.95, 0.07, 0.03, '#74492c', 0, 1.78, 0.12)
        .boks(1.3, 0.07, 0.03, '#74492c', 0, 1.6, 0.12)
        .boks(0.7, 0.07, 0.03, '#74492c', 0, 1.43, 0.12)
        .boks(2.3, 0.14, 0.42, '!#ffffff', 0, 2.16, 0.06, 0.25)
        .geo();
export const hjornestolpe = () =>
    ny()
        .ror(0.08, 0.11, 1.9, 6, TRE2, 0, 0.85, 0)
        .legg(
            new T.ConeGeometry(0.34, 0.9, 3),
            '!#ffffff',
            0.42,
            1.55,
            0,
            0,
            0,
            -Math.PI / 2,
            [1, 1, 0.1]
        )
        .kule(0.11, GUL, 0, 1.85, 0, 0, 0, 0, 1, 0)
        .geo();
