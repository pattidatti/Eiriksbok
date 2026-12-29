// Alt som vokser og ligger i landet: trær, busker, gress, stein og malm.

import * as T from 'three';
import { fro, GLO, ny, tilf } from './bygg';

const STEIN = '#b3aec0',
    STEIN2 = '#938da3';

/* ---------- natur ---------- */
export const lauvtre = () =>
    fro(5) &&
    ny()
        .ror(0.13, 0.26, 2.6, 6, '#8a6549', 0, 1.2, 0)
        .ror(0.06, 0.1, 1.3, 4, '#8a6549', 0.45, 2.3, 0, 0, 0, -0.8)
        .kule(
            1.5,
            (_, y) => (y > 4.6 ? '#bcd65a' : y > 3.4 ? '#96bd48' : '#73a03c'),
            0,
            3.7,
            0,
            0.3,
            1,
            0,
            [1, 0.92, 1]
        )
        .kule(0.98, '#a6c94f', 1.05, 3, 0.35, 0, 0, 0, 1, 1)
        .kule(0.9, '#85b045', -1, 3.15, -0.3, 1, 0, 0, 1, 1)
        .kule(0.7, '#c9de68', 0.1, 4.95, 0.1, 1, 1, 0, 1, 0)
        .geo();
export const bjork = () =>
    fro(6) &&
    ny()
        .ror(
            0.08,
            0.15,
            3.6,
            6,
            (_, y) => (Math.sin(y * 9) > 0.55 ? '#4a4450' : '#f1ecec'),
            0,
            1.8,
            0
        )
        .kule(0.95, '#c7d95f', 0, 3.7, 0, 0, 0.4, 0, [0.85, 1.35, 0.85], 1)
        .kule(0.6, '#aacb52', 0.45, 2.9, 0.2, 0, 0, 0, 1, 0)
        .kule(0.55, '#dbe67a', -0.35, 4.5, 0, 0, 1, 0, 1, 0)
        .geo();
export const gran = () =>
    fro(7) &&
    ny()
        .ror(0.13, 0.24, 1.4, 5, '#76503a', 0, 0.6, 0)
        .kjegle(1.65, 2.3, 8, '#2f6b52', 0, 2.1, 0)
        .kjegle(1.3, 2.1, 8, '#3a7d59', 0, 3.35, 0, 0, 0.4)
        .kjegle(0.95, 1.9, 7, '#4a9062', 0, 4.5, 0, 0, 0.8)
        .kjegle(0.55, 1.5, 6, '#62a76c', 0, 5.55, 0, 0, 0.2)
        .geo();
/** Det samme treet sett på lang avstand: fem trekanter. */
export const fjernGran = () =>
    ny()
        .legg(new T.ConeGeometry(1.75, 6.2, 5, 1, true), '#38755a', 0, 3.2, 0)
        .geo();
export const fjernLauv = () =>
    ny().legg(new T.OctahedronGeometry(1.9, 0), '#8db648', 0, 3.4, 0, 0, 0.5).geo();
export const fjernTaake = () => {
    const b = ny();
    b.legg(new T.ConeGeometry(1.7, 1.5, 6, 1, true), '#9d86d8', 0, 3, 0);
    b.legg(new T.ConeGeometry(1.1, 1.3, 6, 1, true), '#b79fe6', 0, 4.3, 0);
    return b.geo();
};
export const dodtre = () => {
    fro(8);
    const b = ny().ror(0.1, 0.28, 3.4, 5, '#3f2b36', 0, 1.6, 0, 0.06);
    for (let i = 0; i < 5; i++) {
        const a = i * 1.35;
        b.ror(
            0.03,
            0.08,
            1.3,
            4,
            '#4c3440',
            Math.cos(a) * 0.45,
            2 + i * 0.35,
            Math.sin(a) * 0.45,
            Math.sin(a) * 0.9,
            0,
            -Math.cos(a) * 0.9
        );
    }
    return b.geo();
};
export const taaketre = () => {
    fro(9);
    const b = ny().ror(0.14, 0.34, 3, 6, '#54407e', 0, 1.4, 0, 0, 0, 0.08);
    for (let i = 0; i < 4; i++) {
        const a = i * 1.7,
            y = 2.5 + i * 0.55,
            r = 1.5 - i * 0.24;
        b.ror(
            r * 0.2,
            r,
            0.5,
            8,
            i % 2 ? '#b79fe6' : '#8f78cf',
            Math.cos(a) * 0.4,
            y,
            Math.sin(a) * 0.4
        );
        b.ror(r * 0.94, r * 0.5, 0.12, 8, '#e4d6ff', Math.cos(a) * 0.4, y - 0.3, Math.sin(a) * 0.4);
    }
    return b.geo();
};
export const busk = () =>
    fro(10) &&
    ny()
        .kule(0.62, '#7fae48', 0, 0.42, 0, 0, 0, 0, [1.1, 0.85, 1])
        .kule(0.42, '#98c155', 0.5, 0.32, 0.2, 1, 0, 0, 1, 0)
        .kule(0.4, '#6c9b3f', -0.45, 0.3, -0.15, 0, 1, 0, 1, 0)
        .geo();
export const stein = () =>
    fro(11) &&
    ny()
        .stein(0.95, STEIN, 0, 0.45, 0, 0.3, 0.5, 0, [1.25, 0.9, 1])
        .stein(0.55, STEIN2, 0.95, 0.32, 0.4, 1)
        .stein(0.36, '#cfcad9', -0.8, 0.22, 0.55, 1)
        .geo();
export const kobberstein = () => {
    fro(12);
    const b = ny()
        .stein(0.9, '#8c7f95', 0, 0.42, 0, 0.3, 0.5, 0, [1.2, 0.95, 1])
        .stein(0.5, '#7b6f86', 0.8, 0.28, 0.35, 1);
    for (let i = 0; i < 7; i++) {
        const a = i * 0.95;
        b.stein(
            0.16 + tilf() * 0.1,
            i % 3 ? '#e58a4d' : '#5fc7ad',
            Math.cos(a) * 0.86,
            0.35 + tilf() * 0.65,
            Math.sin(a) * 0.74,
            a,
            a
        );
    }
    return b.geo();
};
export const leire = () => {
    fro(13);
    const b = ny().ror(1.25, 1.5, 0.16, 9, '#a9573c', 0, 0.05, 0);
    for (let i = 0; i < 6; i++)
        b.kule(
            0.3 + tilf() * 0.2,
            i % 2 ? '#c96f4b' : '#d98a63',
            Math.cos(i * 1.1) * 0.6,
            0.18,
            Math.sin(i * 1.1) * 0.6,
            i,
            i,
            0,
            [1, 0.75, 1],
            0
        );
    return b.kule(0.42, '#d47f58', 0, 0.3, 0, 0, 0, 0, 1, 0).geo();
};
export const urt = () => {
    fro(14);
    const b = ny();
    for (let i = 0; i < 6; i++)
        b.kjegle(
            0.1,
            0.62,
            3,
            i % 2 ? '#5fae72' : '#7fc988',
            Math.cos(i) * 0.16,
            0.3,
            Math.sin(i) * 0.16,
            Math.sin(i) * 0.5,
            0,
            -Math.cos(i) * 0.5
        );
    for (let i = 0; i < 4; i++)
        b.kule(
            0.09,
            i % 2 ? '#c9a4ff' : '#f2e6ff',
            Math.cos(i * 1.6 + 0.4) * 0.24,
            0.62 + (i % 2) * 0.1,
            Math.sin(i * 1.6 + 0.4) * 0.24,
            0,
            0,
            0,
            1,
            0
        );
    return b.geo();
};
export const stubbe = () =>
    ny()
        .ror(0.26, 0.34, 0.4, 7, '#8a6549', 0, 0.16, 0)
        .ror(0.24, 0.24, 0.02, 7, '#ecc791', 0, 0.37, 0)
        .geo();
export const gress = () => {
    const p: number[] = [],
        c: number[] = [],
        t: number[] = [],
        n: number[] = [];
    for (let i = 0; i < 6; i++) {
        const a = i * 1.7 + 0.3,
            x = Math.cos(a * 2.3) * 0.22,
            z = Math.sin(a * 1.9) * 0.22,
            h = 0.26 + (i % 3) * 0.11,
            u = Math.cos(a) * 0.075,
            v = Math.sin(a) * 0.075;
        p.push(
            x - u,
            -0.05,
            z - v,
            x + u,
            -0.05,
            z + v,
            x + Math.sin(a) * 0.13,
            h,
            z + Math.cos(a) * 0.13
        );
        c.push(0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 1.32, 1.27, 1.05);
        t.push(1, 1, 1);
        n.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setAttribute('tint', new T.Float32BufferAttribute(t, 1));
    return g;
};
export const blomst = () =>
    ny()
        .kjegle(0.035, 0.42, 3, '#6da545', 0, 0.2, 0)
        .legg(new T.OctahedronGeometry(0.14, 0), '!#ffffff', 0, 0.45, 0, 0, 0, 0, [1.2, 0.6, 1.2])
        .kule(0.06, '#ffe07a', 0, 0.52, 0, 0, 0, 0, 1, 0)
        .geo();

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
