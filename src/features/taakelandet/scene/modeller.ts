// Alle modellene i verden, bygd i kode: trær, stein, hus og ting.

import * as T from 'three';
import { fro, GLO, ny, tilf, type Bygg } from './bygg';
import type { Tingen } from '../regler/ting';

const TRE = '#a87443',
    TRE2 = '#74492c',
    TRE3 = '#5a3823',
    STEIN = '#b3aec0',
    STEIN2 = '#938da3',
    PUSS = '#f3e4c6',
    DOR = '#4a2d22',
    TAK = '#c8503a',
    TAK2 = '#a83d52';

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

/* ---------- hus ---------- */
const vindu = (b: Bygg, x: number, y: number, z: number, ry = 0, w = 0.72, h = 0.86) => {
    const co = Math.cos(ry),
        si = Math.sin(ry),
        q = (dx: number, dy: number, dz: number, w: number, h: number, d: number, f: string) =>
            b.boks(w, h, d, f, x + dx * co + dz * si, y + dy, z - dx * si + dz * co, 0, ry);
    q(0, 0, 0, w, h, 0.08, GLO);
    q(0, 0, 0.04, 0.07, h, 0.06, TRE3);
    q(0, 0.04, 0.04, w, 0.06, 0.06, TRE3);
    q(0, h / 2 + 0.05, 0.04, w + 0.24, 0.12, 0.16, TRE2);
    q(0, -h / 2 - 0.05, 0.08, w + 0.28, 0.12, 0.24, TRE2);
    for (const s of [-1, 1]) q(s * (w / 2 + 0.2), 0, 0.05, 0.3, h + 0.05, 0.06, '!#ffffff');
};
const dor = (b: Bygg, x: number, y: number, z: number, ry = 0, w = 1.05, h = 2) => {
    const co = Math.cos(ry),
        si = Math.sin(ry),
        q = (dx: number, dy: number, dz: number, w: number, h: number, d: number, f: string) =>
            b.boks(w, h, d, f, x + dx * co + dz * si, y + dy, z - dx * si + dz * co, 0, ry);
    q(0, h / 2, 0, w, h, 0.1, DOR);
    for (const s of [-1, 1]) q(s * (w / 2 + 0.07), h / 2, 0.03, 0.15, h + 0.1, 0.16, TRE2);
    q(0, h + 0.09, 0.03, w + 0.34, 0.18, 0.2, TRE2);
    q(w * 0.3, h * 0.48, 0.08, 0.09, 0.09, 0.08, '#ffcf5a');
    q(0, 0.06, 0.4, w + 0.5, 0.14, 0.8, STEIN2);
};
/** Taket legges i rader med takstein, så det får liv på nært hold. */
const taket = (
    b: Bygg,
    l: number,
    br: number,
    h: number,
    y: number,
    f: string,
    f2: string,
    x = 0,
    z = 0,
    ry = 0
) => {
    const del = ny(),
        skraa = Math.hypot(br / 2, h),
        v = Math.atan2(h, br / 2),
        rader = Math.max(4, Math.round(skraa / 0.62));
    for (const s of [-1, 1])
        for (let i = 0; i < rader; i++) {
            const t = (i + 0.5) / rader,
                biter = Math.max(3, Math.round(l / 1.5));
            for (let k = 0; k < biter; k++)
                del.boks(
                    l / biter - 0.02,
                    0.13,
                    skraa / rader + 0.14,
                    (i + k) % 3 ? f : f2,
                    -l / 2 + (l / biter) * (k + 0.5),
                    h * (1 - t) + 0.05 + (i % 2) * 0.012,
                    s * (br / 2) * t,
                    s * (v + 0.07),
                    0,
                    0
                );
        }
    del.boks(l + 0.12, 0.2, 0.26, f2, 0, h + 0.12, 0);
    for (const s of [-1, 1])
        for (const e of [-1, 1])
            del.boks(
                0.13,
                0.22,
                skraa + 0.3,
                TRE2,
                e * (l / 2 + 0.03),
                h / 2 - 0.02,
                (s * br) / 4,
                s * v
            );
    b.del(del, x, y, z, ry);
};
type HusValg = {
    l: number;
    b: number;
    h: number;
    tak?: number;
    etasjer?: number;
    f?: string;
    f2?: string;
    vegg?: string;
    skorstein?: boolean;
};
/** Et bindingsverkshus: steinfot, puss mellom stolpene, og overetasjen litt utenfor. */
const hus = (o: HusValg) => {
    const { l, b: br, h, tak = 2.1, etasjer = 1, f = TAK, f2 = TAK2, vegg = PUSS } = o,
        b = ny().boks(l + 0.3, 0.6, br + 0.3, STEIN2, 0, 0.1, 0);
    let y = 0.35;
    for (let e = 0; e < etasjer; e++) {
        const u = e * 0.42,
            L = l + u,
            B = br + u;
        b.boks(L, h, B, vegg, 0, y + h / 2, 0);
        if (e) b.boks(L + 0.14, 0.2, B + 0.14, TRE2, 0, y, 0);
        for (const s of [-1, 1]) {
            const n = Math.max(2, Math.round(L / 1.7));
            for (let i = 0; i <= n; i++)
                b.boks(0.18, h, 0.12, TRE2, -L / 2 + (L / n) * i, y + h / 2, s * (B / 2 + 0.02));
            const m = Math.max(2, Math.round(B / 1.7));
            for (let i = 0; i <= m; i++)
                b.boks(0.12, h, 0.18, TRE2, s * (L / 2 + 0.02), y + h / 2, -B / 2 + (B / m) * i);
            b.boks(L + 0.1, 0.18, 0.13, TRE2, 0, y + h - 0.05, s * (B / 2 + 0.02)).boks(
                0.13,
                0.18,
                B + 0.1,
                TRE2,
                s * (L / 2 + 0.02),
                y + h - 0.05,
                0
            );
            b.boks(
                0.12,
                h * 1.05,
                0.1,
                TRE2,
                s * (L / 2 - L / n / 2),
                y + h / 2,
                B / 2 + 0.02,
                0,
                0,
                s * 0.62
            );
        }
        y += h;
    }
    const u = (etasjer - 1) * 0.42,
        L = l + u,
        B = br + u;
    b.gavl(L, B, tak - 0.12, vegg, 0, y - 0.02, 0);
    taket(b, L + 0.9, B + 1, tak, y - 0.18, f, f2);
    if (o.skorstein !== false)
        b.boks(0.7, tak + 1.5, 0.7, STEIN, -L * 0.26, y + tak * 0.55, -B * 0.2).boks(
            0.9,
            0.2,
            0.9,
            STEIN2,
            -L * 0.26,
            y + tak * 1.05 + 0.75,
            -B * 0.2
        );
    return { b, topp: y, L, B };
};
export const HUSENE: Record<string, () => T.BufferGeometry> = {
    lite: () => {
        fro(21);
        const { b } = hus({ l: 5, b: 4.2, h: 2.5 });
        dor(b, 0.9, 0.35, 2.14);
        vindu(b, -1.1, 1.7, 2.14);
        vindu(b, 2.54, 1.7, 0.2, Math.PI / 2);
        vindu(b, -2.54, 1.7, 0.2, -Math.PI / 2);
        return b
            .boks(1.1, 0.5, 0.5, TRE, -1.1, 0.95, 2.45)
            .kule(0.16, '#ff8fa3', -1.4, 1.28, 2.45, 0, 0, 0, 1, 0)
            .kule(0.16, '#ffd36b', -1.1, 1.3, 2.45, 0, 0, 0, 1, 0)
            .kule(0.16, '#ff8fa3', -0.8, 1.27, 2.45, 0, 0, 0, 1, 0)
            .geo();
    },
    hoyt: () => {
        fro(22);
        const { b } = hus({
            l: 4.8,
            b: 4.6,
            h: 2.5,
            etasjer: 2,
            tak: 2.6,
            f: '#5b6fa8',
            f2: '#4a5a92',
        });
        dor(b, -0.9, 0.35, 2.34);
        vindu(b, 1.1, 1.75, 2.34);
        for (const x of [-1.2, 1.2]) vindu(b, x, 4.15, 2.56);
        vindu(b, 2.66, 4.15, 0, Math.PI / 2);
        vindu(b, -2.66, 4.15, 0, -Math.PI / 2);
        vindu(b, 0, 5.95, 2.56, 0, 0.6, 0.7);
        return b.geo();
    },
    vertshus: () => {
        fro(23);
        const { b } = hus({ l: 9.5, b: 6.2, h: 2.8, etasjer: 2, tak: 3.2 });
        dor(b, 0, 0.35, 3.15, 0, 1.5, 2.2);
        for (const x of [-3.2, -1.8, 1.8, 3.2]) vindu(b, x, 1.9, 3.15);
        for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) vindu(b, x, 4.65, 3.36);
        for (const z of [-1.4, 1.4]) {
            vindu(b, 5.02, 4.65, z, Math.PI / 2);
            vindu(b, -5.02, 4.65, z, -Math.PI / 2);
        }
        b.boks(0.14, 0.14, 1.5, TRE3, 1.6, 3.5, 4)
            .boks(1.1, 0.9, 0.12, TRE, 1.6, 2.85, 4.5)
            .ror(0.22, 0.18, 0.42, 7, '#ffd36b', 1.6, 2.85, 4.6)
            .kule(0.24, '#fff8e6', 1.6, 3.1, 4.6, 0, 0, 0, [1, 0.6, 1], 0);
        for (const [x, z] of [
            [-3.4, 5],
            [3.6, 5.2],
        ]) {
            b.boks(1.9, 0.12, 0.9, TRE, x, 0.85, z).boks(0.2, 0.8, 0.7, TRE2, x, 0.42, z);
            for (const s of [-1, 1])
                b.boks(1.9, 0.1, 0.32, TRE, x, 0.5, z + s * 0.85).boks(
                    0.14,
                    0.5,
                    0.26,
                    TRE2,
                    x,
                    0.25,
                    z + s * 0.85
                );
        }
        return b.geo();
    },
    bank: () => {
        fro(24);
        const b = ny()
            .boks(8, 0.9, 7, STEIN2, 0, 0.2, 0)
            .boks(
                6.6,
                4,
                5.2,
                (_, y) => (Math.floor(y * 1.6) % 2 ? '#d8d2e2' : '#c8c1d6'),
                0,
                2.6,
                -0.4
            );
        for (const x of [-2.6, -0.95, 0.95, 2.6])
            b.ror(0.28, 0.34, 3.6, 8, '#efeaf6', x, 2.45, 2.75)
                .boks(0.86, 0.26, 0.86, STEIN2, x, 0.75, 2.75)
                .boks(0.86, 0.26, 0.86, '#efeaf6', x, 4.3, 2.75);
        b.boks(7.4, 0.5, 6.9, '#b9b1c9', 0, 4.65, 0)
            .gavl(7.1, 6.6, 1.7, '#d8d2e2', 0, 4.85, 0, Math.PI / 2)
            .ror(0.55, 0.55, 0.14, 12, '#ffcf5a', 0, 5.6, 3.62, Math.PI / 2);
        dor(b, 0, 0.62, 2.24, 0, 1.4, 2.4);
        return b.geo();
    },
    kartrom: () => {
        fro(25);
        const b = ny()
            .ror(3, 3.4, 0.7, 12, STEIN2, 0, 0.2, 0)
            .ror(
                2.6,
                2.9,
                5.6,
                12,
                (_, y) => (Math.floor(y * 1.7) % 2 ? '#d5cde4' : '#c5bcd8'),
                0,
                3.2,
                0
            )
            .ror(3.15, 2.7, 0.6, 12, TRE2, 0, 6.2, 0);
        b.legg(
            new T.SphereGeometry(2.8, 14, 7, 0, 6.2832, 0, 1.5708),
            (x) => (Math.floor(x * 1.2) % 2 ? '#4f8f9c' : '#5fa6ad'),
            0,
            6.45,
            0
        )
            .ror(0.1, 0.1, 1.4, 5, '#ffcf5a', 0, 9.8, 0)
            .kule(0.28, '#ffcf5a', 0, 10.5, 0, 0, 0, 0, 1, 0);
        b.ror(0.3, 0.42, 3, 8, '#c99a4d', 1.7, 8.2, 1.2, 0.9, 0.9).ror(
            0.44,
            0.44,
            0.2,
            8,
            '#ffcf5a',
            2.6,
            9.1,
            1.95,
            0.9,
            0.9
        );
        dor(b, 0, 0.5, 2.78, 0, 1.2, 2.1);
        for (const a of [1.2, 2.4, 3.9, 5.1])
            vindu(b, Math.sin(a) * 2.72, 3.9, Math.cos(a) * 2.72, a, 0.6, 1.1);
        return b.geo();
    },
    tomtekontor: () => {
        fro(26);
        const { b } = hus({ l: 5.4, b: 4.6, h: 2.7, tak: 2.3, f: '#5f9a63', f2: '#4b8354' });
        dor(b, 0, 0.35, 2.34);
        vindu(b, -1.7, 1.8, 2.34);
        vindu(b, 1.7, 1.8, 2.34);
        b.boks(2.6, 0.8, 0.12, TRE, 0, 3.35, 2.5)
            .boks(0.5, 0.36, 0.1, '#fff8e6', -0.6, 3.35, 2.6)
            .legg(new T.ConeGeometry(0.24, 0.3, 4), TAK, 0.35, 3.5, 2.6, 0, 0.78)
            .boks(0.32, 0.24, 0.12, '#fff8e6', 0.35, 3.25, 2.6);
        return b.geo();
    },
    verksted: () => {
        // Åpent skur med smie, leirovn og gryte. Benkene her er gratis for alle.
        fro(27);
        const b = ny().boks(11, 0.25, 6.4, '#b09a7c', 0, 0.02, 0);
        for (const x of [-5, 0, 5])
            for (const z of [-2.7, 2.7]) b.ror(0.17, 0.2, 3.4, 6, TRE2, x, 1.7, z);
        b.boks(11, 2.2, 0.24, TRE, 0, 1.2, -2.8);
        taket(b, 11.8, 7.6, 2, 3.3, TAK, TAK2);
        return b.geo();
    },
};
export const ovn = () => {
    fro(31);
    return ny()
        .kule(
            1.25,
            (_, y) => (y > 1.2 ? '#c98a66' : '#b5714f'),
            0,
            0.85,
            0,
            0,
            0,
            0,
            [1, 0.95, 1],
            2
        )
        .ror(0.26, 0.36, 1.2, 7, '#a8634a', 0, 2.2, -0.2)
        .boks(0.85, 0.8, 0.6, '#3a2230', 0, 0.62, 0.95)
        .boks(0.6, 0.32, 0.4, '#ff8a3a', 0, 0.42, 1.12)
        .boks(1.15, 0.2, 0.7, STEIN2, 0, 0.1, 1.2)
        .geo();
};
export const smie = () => {
    fro(32);
    return ny()
        .boks(1.7, 1, 1.3, STEIN2, 0, 0.5, 0)
        .boks(1.2, 0.14, 0.85, '#ff8a3a', 0, 1.02, 0)
        .boks(1.1, 2.4, 0.5, STEIN, 0, 2.1, -0.55)
        .ror(0.32, 0.4, 0.62, 7, TRE2, 1.7, 0.3, 0.5)
        .boks(0.95, 0.26, 0.42, '#565266', 1.7, 0.76, 0.5)
        .kjegle(0.18, 0.5, 5, '#565266', 2.32, 0.78, 0.5, 0, 0, -Math.PI / 2)
        .geo();
};
export const gryte = () => {
    const b = ny();
    for (let i = 0; i < 6; i++)
        b.stein(0.2, STEIN2, Math.cos(i * 1.05) * 0.62, 0.12, Math.sin(i * 1.05) * 0.62, i);
    for (const s of [-1, 1]) b.ror(0.06, 0.07, 1.9, 5, TRE3, s * 0.85, 0.95, 0, 0, 0, s * 0.16);
    return b
        .ror(0.06, 0.06, 1.7, 5, TRE3, 0, 1.75, 0, 0, 0, Math.PI / 2)
        .boks(0.7, 0.14, 0.5, '#ff8a3a', 0, 0.14, 0)
        .ror(0.56, 0.42, 0.62, 10, '#4a465a', 0, 0.86, 0)
        .ror(0.5, 0.5, 0.06, 10, '#e0a04a', 0, 1.16, 0)
        .geo();
};
export const benk = () => {
    const b = ny().boks(2.2, 0.16, 1, TRE, 0, 0.95, 0);
    for (const x of [-0.9, 0.9])
        for (const z of [-0.35, 0.35]) b.boks(0.16, 0.9, 0.16, TRE2, x, 0.45, z);
    return b
        .boks(0.5, 0.08, 0.14, '#8f8aa0', -0.5, 1.07, 0.1, 0, 0.5)
        .ror(0.04, 0.04, 0.6, 5, TRE2, 0.35, 1.08, 0.1, 0, 0.4, Math.PI / 2)
        .boks(0.2, 0.18, 0.18, '#8f8aa0', 0.6, 1.12, 0)
        .ror(0.16, 0.12, 0.3, 7, '#c96f4b', 0.85, 1.18, -0.28)
        .geo();
};
export const bod = () => {
    fro(33);
    const b = ny();
    for (const x of [-1.5, 1.5])
        for (const z of [-1, 1])
            b.ror(0.08, 0.1, z > 0 ? 2.4 : 2.9, 5, TRE2, x, z > 0 ? 1.2 : 1.45, z);
    for (let i = 0; i < 7; i++)
        b.boks(0.5, 0.08, 2.7, i % 2 ? '#fff4dc' : '!#ffffff', -1.5 + i * 0.5, 2.68, 0.08, 0.2);
    b.boks(3, 0.95, 0.9, TRE, 0, 0.48, 0.55).boks(3.2, 0.1, 1.05, TRE2, 0, 0.98, 0.55);
    ['#e58a3d', '#d8504a', '#d9c27c', '#7fae48'].forEach((f, i) => {
        b.boks(0.62, 0.2, 0.72, TRE2, -1.08 + i * 0.72, 1.1, 0.55);
        for (let k = 0; k < 4; k++)
            b.kule(
                0.14,
                f,
                -1.24 + i * 0.72 + (k % 2) * 0.3,
                1.28,
                0.38 + (k >> 1) * 0.32,
                0,
                0,
                0,
                1,
                0
            );
    });
    return b.geo();
};
export const bronn = () =>
    fro(34) &&
    ny()
        .ror(1.25, 1.35, 0.95, 10, (_, y) => (Math.floor(y * 4) % 2 ? STEIN : STEIN2), 0, 0.45, 0)
        .ror(0.98, 0.98, 0.06, 10, '#3f9fb8', 0, 0.88, 0)
        .boks(0.16, 2.4, 0.16, TRE2, -1.1, 1.6, 0)
        .boks(0.16, 2.4, 0.16, TRE2, 1.1, 1.6, 0)
        .ror(0.09, 0.09, 2.3, 6, TRE, 0, 2.3, 0, 0, 0, Math.PI / 2)
        .kjegle(1.75, 1.05, 4, TAK, 0, 3.25, 0, 0, Math.PI / 4)
        .ror(0.18, 0.15, 0.32, 7, TRE2, 0.2, 1.75, 0)
        .geo();
/** Det gamle treet midt på torget. */
export const bytre = () => {
    fro(39);
    const b = ny();
    for (let i = 0; i < 9; i++)
        b.stein(
            0.62,
            i % 2 ? STEIN : STEIN2,
            Math.cos(i * 0.7) * 2.1,
            0.18,
            Math.sin(i * 0.7) * 2.1,
            i
        );
    b.ror(1.95, 2.05, 0.3, 12, '#7fae48', 0, 0.2, 0).ror(0.5, 1.05, 6, 8, '#7c5a45', 0, 3, 0);
    for (let i = 0; i < 5; i++) {
        const a = i * 1.257;
        b.ror(
            0.16,
            0.36,
            4,
            5,
            '#7c5a45',
            Math.cos(a) * 1.4,
            6.6,
            Math.sin(a) * 1.4,
            Math.sin(a) * 0.75,
            0,
            -Math.cos(a) * 0.75
        ).kule(
            2.1,
            (_, y) => (y > 9 ? '#ffd36b' : y > 7.8 ? '#f0a94a' : '#d9823d'),
            Math.cos(a) * 2.7,
            8.2 + (i % 2) * 0.5,
            Math.sin(a) * 2.7,
            a,
            a,
            0,
            [1, 0.82, 1]
        );
        b.ror(
            0.38,
            0.75,
            1.5,
            5,
            '#7c5a45',
            Math.cos(a + 0.5) * 0.85,
            0.7,
            Math.sin(a + 0.5) * 0.85,
            -Math.sin(a + 0.5) * 0.35,
            0,
            Math.cos(a + 0.5) * 0.35
        );
    }
    return b
        .kule(
            2.7,
            (_, y) => (y > 10.6 ? '#ffe08a' : y > 9.2 ? '#f7bb55' : '#e2923f'),
            0,
            9.6,
            0,
            0.4,
            0,
            0,
            [1, 0.85, 1],
            1
        )
        .geo();
};
export const tavle = () => {
    const b = ny()
        .boks(0.18, 2.6, 0.18, TRE2, -1.3, 1.3, 0)
        .boks(0.18, 2.6, 0.18, TRE2, 1.3, 1.3, 0)
        .boks(2.9, 1.5, 0.14, TRE, 0, 1.75, 0);
    [
        [-0.85, 1.9, 0.1],
        [0, 1.75, -0.06],
        [0.8, 1.95, 0.05],
        [-0.4, 1.35, 0.04],
        [0.6, 1.3, -0.1],
    ].forEach(([x, y, r], i) =>
        b.boks(0.6, 0.5 + (i % 2) * 0.12, 0.04, i % 2 ? '#fff4dc' : '#ffe6ae', x, y, 0.1, 0, 0, r)
    );
    return b.boks(3.3, 0.14, 0.8, TAK, 0, 2.72, 0.15, 0.35).geo();
};
export const lykt = () =>
    ny()
        .ror(0.07, 0.1, 2.7, 6, '#4a4258', 0, 1.35, 0)
        .boks(0.36, 0.46, 0.36, GLO, 0, 2.9, 0)
        .kjegle(0.36, 0.3, 4, '#4a4258', 0, 3.27, 0, 0, Math.PI / 4)
        .boks(0.42, 0.07, 0.42, '#4a4258', 0, 2.66, 0)
        .geo();
export const mur = () => {
    // Fire meter palisade med steinfot.
    fro(35);
    const b = ny().boks(4.1, 0.9, 0.9, STEIN2, 0, 0.3, 0);
    for (let i = 0; i < 9; i++) {
        const h = 3.3 + tilf() * 0.35;
        b.ror(0.21, 0.23, h, 6, i % 2 ? TRE2 : '#835334', -1.82 + i * 0.455, h / 2, 0).kjegle(
            0.22,
            0.45,
            6,
            '#c08a58',
            -1.82 + i * 0.455,
            h + 0.2,
            0
        );
    }
    return b.boks(4.1, 0.2, 0.18, TRE3, 0, 2.5, 0.24).geo();
};
export const port = () => {
    fro(36);
    const b = ny();
    for (const s of [-1, 1]) {
        b.ror(
            1.35,
            1.6,
            6,
            8,
            (_, y) => (Math.floor(y * 1.5) % 2 ? STEIN : '#c4bed2'),
            s * 4.6,
            3,
            0
        ).ror(1.75, 1.45, 0.7, 8, STEIN2, s * 4.6, 6.2, 0);
        for (let i = 0; i < 8; i++)
            b.boks(
                0.6,
                0.6,
                0.35,
                STEIN,
                s * 4.6 + Math.sin(i * 0.785) * 1.55,
                6.8,
                Math.cos(i * 0.785) * 1.55,
                0,
                i * 0.785
            );
        b.kjegle(1.75, 2.4, 8, TAK, s * 4.6, 8.4, 0)
            .ror(0.05, 0.05, 1.8, 4, TRE3, s * 4.6, 10.2, 0)
            .boks(1, 0.55, 0.05, '#ffcf5a', s * 4.6 + 0.52, 10.75, 0)
            .boks(0.3, 0.8, 0.1, GLO, s * 4.6, 4, 1.42);
    }
    return b
        .boks(6.6, 1.1, 1.2, TRE2, 0, 5.1, 0)
        .boks(7, 0.25, 1.6, TRE3, 0, 5.75, 0)
        .boks(1.5, 1.7, 0.1, TAK, -1.4, 3.8, 0.66)
        .boks(1.5, 1.7, 0.1, '#ffcf5a', 1.4, 3.8, 0.66)
        .geo();
};
export const bru = (lengde: number) => {
    fro(37);
    const b = ny(),
        n = Math.round(lengde / 0.55),
        y = (z: number) => 0.55 * Math.cos((z / lengde) * Math.PI);
    for (let i = 0; i < n; i++) {
        const z = -lengde / 2 + (i + 0.5) * (lengde / n);
        b.boks(5.1, 0.16, lengde / n - 0.05, i % 3 ? TRE : '#b98250', 0, y(z) - 0.08, z);
    }
    for (const s of [-1, 1])
        for (let i = 0; i <= 6; i++) {
            const z = -lengde / 2 + (lengde / 6) * i;
            b.boks(0.2, 1.3, 0.2, TRE2, s * 2.5, y(z) + 0.5, z);
            if (i < 6) {
                const m = z + lengde / 12;
                b.boks(
                    0.12,
                    0.13,
                    lengde / 6 + 0.1,
                    TRE2,
                    s * 2.5,
                    y(m) + 1.02,
                    m,
                    Math.atan2(y(z) - y(z + lengde / 6), lengde / 6)
                );
            }
        }
    for (const s of [-1, 1])
        for (const z of [-lengde * 0.24, lengde * 0.24])
            b.ror(0.24, 0.28, 5, 6, TRE3, s * 1.8, -2.3, z);
    return b.geo();
};
export const tonne = () =>
    ny()
        .ror(0.4, 0.4, 0.95, 9, TRE, 0, 0.48, 0)
        .ror(0.43, 0.43, 0.09, 9, '#6a6478', 0, 0.25, 0)
        .ror(0.43, 0.43, 0.09, 9, '#6a6478', 0, 0.72, 0)
        .geo();
export const kasse = () =>
    ny()
        .boks(0.9, 0.8, 0.9, TRE, 0, 0.4, 0)
        .boks(0.96, 0.12, 0.96, TRE2, 0, 0.74, 0)
        .boks(0.96, 0.12, 0.96, TRE2, 0, 0.08, 0)
        .boks(0.12, 1.05, 0.05, TRE2, 0, 0.4, 0.47, 0, 0, 0.8)
        .geo();
export const vogn = () => {
    const b = ny().boks(1.7, 0.16, 3, TRE, 0, 0.95, 0);
    for (const s of [-1, 1]) {
        b.boks(0.12, 0.55, 3, TRE2, s * 0.82, 1.25, 0).boks(
            1.7,
            0.55,
            0.12,
            TRE2,
            0,
            1.25,
            s * 1.46
        );
        for (const z of [-0.9, 0.9])
            b.ror(0.55, 0.55, 0.14, 10, TRE3, s * 1, 0.55, z, 0, 0, Math.PI / 2).ror(
                0.14,
                0.14,
                0.2,
                6,
                '#c99a4d',
                s * 1.05,
                0.55,
                z,
                0,
                0,
                Math.PI / 2
            );
    }
    return b
        .boks(0.8, 0.6, 0.9, '#c9b36a', -0.3, 1.35, -0.6)
        .ror(0.32, 0.32, 0.7, 8, TRE, 0.35, 1.4, 0.4)
        .geo();
};
export const baal = () => {
    const b = ny();
    for (let i = 0; i < 8; i++)
        b.stein(0.2, STEIN2, Math.cos(i * 0.785) * 0.7, 0.1, Math.sin(i * 0.785) * 0.7, i);
    for (let i = 0; i < 5; i++)
        b.ror(
            0.08,
            0.1,
            1.1,
            5,
            TRE3,
            Math.cos(i * 1.26) * 0.22,
            0.3,
            Math.sin(i * 1.26) * 0.22,
            Math.sin(i * 1.26) * 0.8,
            0,
            -Math.cos(i * 1.26) * 0.8
        );
    return b.geo();
};
/** Steinporten der berget åpner seg. Det svarte inni er selve inngangen. */
export const grotteport = () => {
    fro(38);
    const b = ny();
    b.legg(new T.CircleGeometry(3.1, 14, 0, Math.PI), '#0d0818', 0, 0, 0.2).boks(
        6.2,
        1.2,
        0.05,
        '#0d0818',
        0,
        -0.5,
        0.18
    );
    for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * Math.PI;
        b.stein(
            0.85 + tilf() * 0.35,
            i % 2 ? '#8b829e' : '#a39ab5',
            Math.cos(a) * 3.5,
            Math.sin(a) * 3.6 + 0.2,
            0.25,
            a,
            a * 2,
            0,
            [1, 1, 1.4]
        );
    }
    for (const s of [-1, 1])
        b.ror(0.09, 0.11, 2.6, 6, TRE3, s * 2.7, 1.3, 2.2)
            .ror(0.22, 0.1, 0.4, 7, '#4a4258', s * 2.7, 2.7, 2.2)
            .boks(0.2, 0.36, 0.2, GLO, s * 2.7, 2.95, 2.2);
    return b.geo();
};
export const krukke = () =>
    ny()
        .ror(0.13, 0.2, 0.12, 8, '#c96f4b', 0, 0.42, 0)
        .kule(0.25, '#c96f4b', 0, 0.22, 0, 0, 0, 0, [1, 0.92, 1], 1)
        .ror(0.258, 0.258, 0.1, 9, '!#ffffff', 0, 0.22, 0)
        .ror(0.1, 0.13, 0.1, 7, '!#ffffff', 0, 0.5, 0)
        .geo();
export const sekk = () =>
    ny()
        .kule(0.42, '#b58652', 0, 0.36, 0, 0, 0, 0, [1, 0.95, 0.9], 1)
        .ror(0.13, 0.24, 0.2, 7, '#a07343', 0, 0.76, 0)
        .ror(0.2, 0.13, 0.12, 7, '#c79a63', 0, 0.9, 0)
        .ror(0.15, 0.15, 0.06, 7, TAK, 0, 0.82, 0)
        .geo();
export const kiste = () =>
    ny()
        .boks(1.3, 0.7, 0.9, TRE2, 0, 0.36, 0)
        .boks(1.36, 0.34, 0.96, TRE, 0, 0.86, 0)
        .boks(0.2, 1.04, 1, '#ffcf5a', 0, 0.55, 0)
        .boks(0.3, 0.3, 0.1, '#ffcf5a', 0, 0.68, 0.48)
        .geo();
export const flamme = () =>
    ny()
        .legg(new T.ConeGeometry(0.34, 1.1, 5), '#ff7a2e', 0, 0.5, 0)
        .legg(new T.ConeGeometry(0.2, 0.72, 5), '#ffe06b', 0, 0.36, 0.06)
        .geo();

/* ---------- figurdeler: samme lille folkeslag, ulike klær ---------- */
export function figurdeler() {
    const d: Record<string, Bygg> = {};
    fro(41);
    d.bein = ny()
        .ror(0.1, 0.085, 0.42, 6, '!#ffffff', 0, -0.2, 0)
        .boks(0.19, 0.14, 0.33, '#5a4333', 0, -0.47, 0.05);
    d.kropp = ny()
        .ror(0.23, 0.4, 0.78, 8, '!#ffffff', 0, 0.36, 0)
        .ror(0.345, 0.36, 0.1, 8, '#6a4a30', 0, 0.2, 0)
        .ror(0.405, 0.41, 0.07, 8, '#f6e6bd', 0, 0, 0)
        .boks(0.1, 0.11, 0.05, '#ffe08a', 0, 0.2, 0.35);
    d.arm = ny()
        .ror(0.1, 0.09, 0.44, 6, '!#ffffff', 0, -0.2, 0)
        .kule(0.095, '#e8b48c', 0, -0.47, 0, 0, 0, 0, 1, 0);
    d.hode = ny()
        .kule(0.3, '!#ffffff', 0, 0.26, 0, 0, 0, 0, [1, 0.98, 0.95], 2)
        .boks(0.055, 0.08, 0.03, '#2a2230', -0.11, 0.29, 0.275)
        .boks(0.055, 0.08, 0.03, '#2a2230', 0.11, 0.29, 0.275)
        .kule(0.055, '!#f0a888', 0, 0.22, 0.29, 0, 0, 0, 1, 0);
    const topp = () =>
        ny()
            .legg(
                new T.SphereGeometry(0.335, 9, 5, 0, 6.2832, 0, 1.45),
                '!#ffffff',
                0,
                0.285,
                -0.035,
                -0.28
            )
            .boks(0.5, 0.26, 0.14, '!#ffffff', 0, 0.2, -0.24);
    d.kort = topp();
    d.skjegg = topp().kjegle(0.21, 0.42, 6, '!#f1f1f1', 0, 0.02, 0.19, 0.25, 0, Math.PI);
    d.fletter = topp();
    for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
            d.fletter.kule(
                0.1 - i * 0.01,
                '!#ffffff',
                s * (0.27 + i * 0.01),
                0.12 - i * 0.15,
                0.08 + i * 0.03,
                0,
                0,
                0,
                1,
                0
            );
    d.lue = ny()
        .kjegle(0.36, 0.46, 8, '!#ffffff', 0, 0.6, -0.05, -0.22)
        .ror(0.35, 0.36, 0.12, 8, '#efe3c4', 0, 0.42, -0.02, -0.12)
        .boks(0.5, 0.22, 0.12, '#7a4f2e', 0, 0.22, -0.25);
    d.kappe = ny().legg(
        new T.CylinderGeometry(0.24, 0.52, 0.98, 8, 1, true, Math.PI * 0.62, Math.PI * 0.76),
        '!#ffffff',
        0,
        -0.43,
        0.06
    );
    d.ryggsekk = ny()
        .boks(0.44, 0.5, 0.26, '!#ffffff', 0, 0.36, -0.36)
        .boks(0.48, 0.16, 0.3, '#8a5a35', 0, 0.62, -0.36)
        .ror(0.1, 0.1, 0.56, 7, '#d9c27c', 0, 0.78, -0.36, 0, 0, Math.PI / 2)
        .boks(0.09, 0.1, 0.05, '#ffcf5a', 0, 0.46, -0.5);
    d.maske = ny()
        .ror(0.24, 0.2, 0.34, 7, '#f4eeff', 0, 0.25, 0.2, 0.1)
        .boks(0.08, 0.05, 0.04, '#1b1230', -0.1, 0.31, 0.42)
        .boks(0.08, 0.05, 0.04, '#1b1230', 0.1, 0.31, 0.42)
        .kjegle(0.06, 0.2, 4, '#c8503a', 0, 0.2, 0.46, Math.PI / 2);
    d.oks = ny()
        .ror(0.035, 0.04, 0.95, 5, '#8a5d38', 0, 0, 0.3, Math.PI / 2)
        .boks(0.06, 0.34, 0.2, '!#ffffff', 0, -0.12, 0.66)
        .boks(0.045, 0.46, 0.09, '!#ffffff', 0, -0.27, 0.68, 0.5);
    d.hakke = ny()
        .ror(0.035, 0.04, 0.95, 5, '#8a5d38', 0, 0, 0.3, Math.PI / 2)
        .boks(0.07, 0.7, 0.1, '!#ffffff', 0, -0.05, 0.7, 0.12)
        .kjegle(0.07, 0.24, 4, '!#ffffff', 0, -0.5, 0.65, Math.PI);
    d.sverd = ny()
        .ror(0.04, 0.04, 0.26, 5, '#5a3a24', 0, 0, 0.02, Math.PI / 2)
        .boks(0.09, 0.36, 0.07, '#e8b83c', 0, 0, 0.17)
        .boks(0.04, 0.13, 0.95, '!#ffffff', 0, 0, 0.66);
    d.klubbe = ny()
        .ror(0.14, 0.05, 0.95, 6, '#6f492a', 0, 0, 0.36, Math.PI / 2)
        .kule(0.07, '#d8d2e2', 0.13, 0, 0.72, 0, 0, 0, 1, 0)
        .kule(0.07, '#d8d2e2', -0.1, 0.1, 0.62, 0, 0, 0, 1, 0);
    return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.geo()]));
}
export type Figurdel = keyof ReturnType<typeof figurdeler>;

/* ---------- ting du kan bære ---------- */
const TINGMODELL: Record<Tingen, () => Bygg> = {
    tre: () =>
        ny()
            .ror(0.17, 0.18, 0.8, 7, '#8a5d38', 0, 0.2, 0, 0, 0.4, 1.5708)
            .ror(0.15, 0.15, 0.82, 7, '#f0d2a0', 0, 0.2, 0, 0, 0.4, 1.5708)
            .boks(0.3, 0.05, 0.07, '#7fae48', 0.05, 0.38, 0.05, 0, 0.4),
    stein: () =>
        ny()
            .stein(0.28, '#a9a4ba', 0, 0.24, 0, 0.4, 0.3)
            .stein(0.16, '#8a849c', 0.26, 0.13, 0.14, 1, 1),
    leire: () =>
        ny()
            .kule(0.3, '#cf7a55', 0, 0.2, 0, 0, 0, 0, [1.1, 0.7, 1], 1)
            .kule(0.18, '#e0906a', 0.12, 0.38, 0.05, 0, 0, 0, [1, 0.8, 1], 1),
    kobbermalm: () =>
        ny()
            .stein(0.28, '#8d879f', 0, 0.24, 0, 0.3)
            .stein(0.12, '#f09550', 0.16, 0.36, 0.14, 1)
            .stein(0.1, '#ffb070', -0.14, 0.32, 0.2, 2)
            .stein(0.1, '#f09550', 0.02, 0.14, 0.28, 1, 2),
    urt: () => {
        const b = ny();
        for (let i = 0; i < 5; i++)
            b.legg(
                new T.ConeGeometry(0.1, 0.6, 4),
                i % 2 ? '#6fb35a' : '#8fce6a',
                (i - 2) * 0.09,
                0.36,
                0,
                0,
                0,
                (2 - i) * 0.28,
                [1, 1, 0.4]
            ).kule(
                0.06,
                '#c9a6ff',
                (i - 2) * 0.17,
                0.66 - Math.abs(i - 2) * 0.05,
                0.03,
                0,
                0,
                0,
                1,
                0
            );
        return b.ror(0.12, 0.12, 0.08, 6, '#e8c98a', 0, 0.16, 0);
    },
    kjott: () =>
        ny()
            .kule(
                0.3,
                (_, y) => (y > 0.36 ? '#f08a86' : '#d8525c'),
                0,
                0.26,
                0,
                0,
                0,
                0.2,
                [1.15, 0.8, 0.8],
                1
            )
            .ror(0.06, 0.06, 0.4, 5, '#fff2dc', 0.42, 0.32, 0, 0, 0, 1.4)
            .kule(0.09, '#fff2dc', 0.62, 0.36, 0, 0, 0, 0, 1, 0),
    skinn: () =>
        ny()
            .boks(0.7, 0.07, 0.5, '#9a8f9f', 0, 0.1, 0, 0, 0.2)
            .boks(0.62, 0.07, 0.46, '#c4bac6', 0.02, 0.17, 0, 0, 0.1)
            .ror(0.13, 0.13, 0.62, 7, '#8a7f90', 0, 0.3, 0, 0, 0.1, 1.57),
    iskrystall: () =>
        ny()
            .legg(
                new T.OctahedronGeometry(0.2, 0),
                '#a9ecff',
                0,
                0.4,
                0,
                0,
                0.4,
                0.1,
                [0.9, 2, 0.9]
            )
            .legg(
                new T.OctahedronGeometry(0.13, 0),
                '#d8f8ff',
                0.2,
                0.26,
                0.06,
                0,
                0,
                -0.5,
                [0.9, 2, 0.9]
            )
            .legg(
                new T.OctahedronGeometry(0.12, 0),
                '#7fd0f0',
                -0.2,
                0.22,
                0,
                0,
                0,
                0.5,
                [0.9, 1.9, 0.9]
            ),
    silke: () =>
        ny()
            .ror(0.2, 0.2, 0.36, 9, '#f3ecff', 0, 0.3, 0, 0, 0, 1.57)
            .ror(0.26, 0.26, 0.06, 9, '#b98a5a', 0.2, 0.3, 0, 0, 0, 1.57)
            .ror(0.26, 0.26, 0.06, 9, '#b98a5a', -0.2, 0.3, 0, 0, 0, 1.57),
    fett: () =>
        ny()
            .kule(0.3, '#fff0c2', 0, 0.22, 0, 0, 0, 0, [1.15, 0.72, 1], 1)
            .kule(0.16, '#ffe19a', 0.14, 0.38, 0.05, 0, 0, 0, [1, 0.8, 1], 1),
    jern: () =>
        ny()
            .stein(0.29, '#6f6b80', 0, 0.24, 0, 0.3)
            .stein(0.13, '#d9e2ee', 0.15, 0.36, 0.14, 1)
            .stein(0.1, '#b9c6d8', -0.14, 0.32, 0.18, 2),
    varmestein: () =>
        ny()
            .stein(0.29, '#5a3034', 0, 0.24, 0, 0.3)
            .stein(0.17, '#ff8a3c', 0.08, 0.34, 0.14, 1)
            .stein(0.12, '#ffd23f', -0.1, 0.28, 0.2, 2),
    stjernemalm: () =>
        ny()
            .legg(new T.OctahedronGeometry(0.28, 0), '#b8a4ff', 0, 0.34, 0, 0, 0.5, 0.2)
            .legg(new T.OctahedronGeometry(0.14, 0), '#9ffff0', 0.24, 0.2, 0.12, 0.4),
    krukke: () => krukkeB('#e3b48f'),
    barre: () => barreB('#f09550', '#ffb880'),
    jernbarre: () => barreB('#aab4c6', '#dfe7f2'),
    ild: () => krukkeB('#ff8a3c').kjegle(0.1, 0.26, 5, '#ffd23f', 0, 0.68, 0),
    olje: () => krukkeB('#4a3a5e').kule(0.08, '#2b2036', 0.12, 0.55, 0.06, 0, 0, 0, 1, 0),
    is: () => krukkeB('#8fe0ff').legg(new T.OctahedronGeometry(0.1, 0), '#eafcff', 0, 0.66, 0),
    aate: () => krukkeB('#e8576b').ror(0.035, 0.035, 0.3, 5, '#fff2dc', 0, 0.66, 0, 0, 0, 0.3),
    royk: () => krukkeB('#cfc6e6').kule(0.12, '#f2ecff', 0.02, 0.68, 0, 0, 0, 0, 1, 1),
    tau: () => {
        const b = ny();
        for (let i = 0; i < 3; i++)
            b.legg(
                new T.TorusGeometry(0.26 - i * 0.02, 0.07, 5, 12),
                i % 2 ? '#d4b06f' : '#e8c98a',
                0,
                0.1 + i * 0.12,
                0,
                1.5708
            );
        return b;
    },
    stek: () =>
        ny()
            .kule(
                0.3,
                (_, y) => (y > 0.36 ? '#c98247' : '#9a5a30'),
                0,
                0.26,
                0,
                0,
                0,
                0.2,
                [1.15, 0.8, 0.8],
                1
            )
            .ror(0.06, 0.06, 0.4, 5, '#fff2dc', 0.42, 0.32, 0, 0, 0, 1.4)
            .kule(0.09, '#fff2dc', 0.62, 0.36, 0, 0, 0, 0, 1, 0),
    suppe: () =>
        ny()
            .ror(0.36, 0.22, 0.26, 9, '#b9794c', 0, 0.2, 0)
            .ror(0.32, 0.32, 0.03, 9, '#f0b04a', 0, 0.33, 0)
            .kule(0.07, '#7fae48', 0.1, 0.35, 0.08, 0, 0, 0, 1, 0)
            .kule(0.07, '#e0523f', -0.1, 0.35, -0.03, 0, 0, 0, 1, 0),
    gullskaal: () =>
        ny()
            .ror(0.32, 0.14, 0.24, 9, '#ffcf4a', 0, 0.36, 0)
            .ror(0.27, 0.27, 0.03, 9, '#b9862a', 0, 0.48, 0)
            .ror(0.06, 0.18, 0.2, 8, '#e8b03a', 0, 0.12, 0)
            .legg(new T.OctahedronGeometry(0.07, 0), '#e0523f', 0, 0.36, 0.28),
};
const krukkeB = (f: string) =>
    ny()
        .ror(0.13, 0.2, 0.12, 8, '#c96f4b', 0, 0.42, 0)
        .kule(0.25, '#c96f4b', 0, 0.22, 0, 0, 0, 0, [1, 0.92, 1], 1)
        .ror(0.258, 0.258, 0.1, 9, f, 0, 0.22, 0)
        .ror(0.1, 0.13, 0.1, 7, f, 0, 0.5, 0);
const barreB = (a: string, b: string) => {
    const r = ny();
    for (const [x, y] of [
        [-0.17, 0.1],
        [0.17, 0.1],
        [0, 0.28],
    ])
        r.legg(
            new T.CylinderGeometry(0.13, 0.19, 0.6, 4, 1),
            (_, h) => (h > y + 0.05 ? b : a),
            x,
            y,
            0,
            1.5708,
            0,
            0.785,
            [1, 1, 0.75]
        );
    return r;
};
export const tingmodell = (t: Tingen) => {
    fro(12);
    return TINGMODELL[t]().geo();
};
