// Husene: steinfot, bindingsverk, etasjer som stikker ut over hverandre, og tak av takstein med svai.

import {
    BufferGeometry,
    CircleGeometry,
    ConeGeometry,
    Float32BufferAttribute,
    IcosahedronGeometry,
    OctahedronGeometry,
} from 'three';
import type { Flate } from '../regler/flater';
import { GLO, fro, ny, tilf, type Bygg } from './bygg';
import { ball, dreid, lokk, ring, slange, stang } from './former';

export const TRE = '#a87443',
    TRE2 = '#6f4a31',
    TRE3 = '#523524',
    STEIN = '#b9b3c4',
    STEIN2 = '#948ea6',
    STEIN3 = '#a49db4',
    PUSS = '#f7ead0';
export type V3 = [number, number, number];
/**
 * Hver modell bygges i to utgaver med samme kode: fin på nært hold, og grov til alt lenger unna.
 * Den grove har bare de store formene, og den kaster skyggen for begge.
 */
export const K = { fin: true };
/** Antall kanter: mange på den fine, få på den grove. */
export const kanter = (n: number) => (K.fin ? n : Math.max(5, Math.round(n * 0.5)));
type Farger = [string, string, string];
/** Takfargene, hver med tre nesten like toner. */
export const TAKENE: Record<'rod' | 'bla' | 'gronn' | 'gul' | 'plomme' | 'straa', Farger> = {
    rod: ['#cf5b41', '#bf4d3a', '#de6e4c'],
    bla: ['#5674b0', '#48659f', '#6686bf'],
    gronn: ['#5c9a72', '#4c8763', '#6fab7e'],
    gul: ['#dba14a', '#cb8d3c', '#e8b661'],
    plomme: ['#9a5f8c', '#874f7b', '#ad7099'],
    straa: ['#d8b86c', '#c8a558', '#e4c980'],
};

/* ---------- små deler ---------- */
/** Setter ut en del i rommet foran en vegg: x bortover, y opp, z ut fra veggen. */
const vedVegg =
    (b: Bygg, x: number, y: number, z: number, ry: number) =>
    (dx: number, dy: number, dz: number, w: number, h: number, d: number, f: string, rz = 0) => {
        const co = Math.cos(ry),
            si = Math.sin(ry);
        b.boks(w, h, d, f, x + dx * co + dz * si, y + dy, z - dx * si + dz * co, 0, ry, rz);
    };
const BLOMST = ['#ff7f96', '#ffd35e', '#f4f0ff', '#c78bff', '#ff9d52'];
export const vindu = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    ry = 0,
    w = 0.72,
    h = 0.9,
    o: { skodder?: boolean; kasse?: boolean } = {}
) => {
    const q = vedVegg(b, x, y, z, ry),
        { skodder = true, kasse = false } = o;
    if (!K.fin) {
        if (skodder) q(0, 0, 0.02, w + 1, h, 0.06, '!#ffffff');
        q(0, 0, 0.03, w + 0.2, h + 0.2, 0.08, TRE2);
        return void q(0, 0, 0.07, w - 0.06, h - 0.06, 0.06, GLO);
    }
    q(0, 0, 0, w, h, 0.08, GLO);
    // Sprosser, karm og et lite tak over.
    q(0, 0, 0.05, 0.055, h, 0.05, TRE3);
    q(0, h * 0.14, 0.05, w, 0.05, 0.05, TRE3);
    for (const s of [-1, 1]) q(s * (w / 2 + 0.03), 0, 0.05, 0.09, h + 0.1, 0.1, TRE2);
    q(0, h / 2 + 0.07, 0.07, w + 0.3, 0.12, 0.2, TRE2);
    q(0, -h / 2 - 0.05, 0.09, w + 0.26, 0.1, 0.24, TRE2);
    if (skodder)
        for (const s of [-1, 1]) {
            q(s * (w / 2 + 0.23), 0, 0.06, 0.31, h + 0.02, 0.06, '!#ffffff');
            for (const t of [-1, 1])
                q(s * (w / 2 + 0.23), t * h * 0.28, 0.1, 0.31, 0.07, 0.03, '!#c9c2c2');
        }
    if (!kasse) return;
    q(0, -h / 2 - 0.2, 0.22, w + 0.34, 0.2, 0.26, TRE);
    const co = Math.cos(ry),
        si = Math.sin(ry);
    for (let i = 0; i < 5; i++) {
        const dx = (i / 4 - 0.5) * (w + 0.16),
            dz = 0.24 + (i % 2) * 0.05,
            px = x + dx * co + dz * si,
            pz = z - dx * si + dz * co;
        if (i < 4)
            b.legg(
                new IcosahedronGeometry(0.16, 0),
                i % 2 ? '#6fa84a' : '#82ba55',
                px + 0.1 * co,
                y - h / 2 - 0.09,
                pz - 0.1 * si,
                0,
                i,
                0,
                [1, 0.8, 1]
            );
        b.legg(
            new OctahedronGeometry(0.09, 0),
            BLOMST[Math.floor(tilf() * 5)],
            px,
            y - h / 2 + 0.05 + (i % 2) * 0.05,
            pz,
            i
        );
    }
};
export const dor = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    ry = 0,
    w = 1.05,
    h = 2,
    f = '#7d4b30'
) => {
    const q = vedVegg(b, x, y, z, ry),
        co = Math.cos(ry),
        si = Math.sin(ry);
    if (!K.fin) {
        q(0, h / 2 + 0.15, 0.04, w + 0.44, h + 0.4, 0.2, TRE2);
        q(0, h / 2, 0.08, w, h, 0.2, f);
        return void q(0, -0.08, 0.7, w + 0.8, 0.3, 1.3, STEIN2);
    }
    // Plankedør med jern, rund bue over, og trapp av stein.
    for (let i = 0; i < 4; i++)
        q((i - 1.5) * (w / 4), h / 2, 0.02 + (i % 2) * 0.012, w / 4 - 0.015, h, 0.09, f);
    for (const t of [0.24, 0.76]) q(-w * 0.08, h * t, 0.08, w * 0.8, 0.08, 0.03, '#4a4258');
    q(w * 0.34, h * 0.48, 0.1, 0.07, 0.07, 0.07, '#ffcf5a');
    for (const s of [-1, 1]) q(s * (w / 2 + 0.1), h / 2, 0.05, 0.2, h + 0.06, 0.22, TRE2);
    q(0, h + 0.1, 0.06, w + 0.5, 0.22, 0.26, TRE2);
    b.legg(
        new CircleGeometry(w / 2 + 0.05, 9, 0, Math.PI),
        GLO,
        x + 0.02 * si,
        y + h + 0.2,
        z + 0.02 * co,
        0,
        ry
    );
    ring(b, w / 2 + 0.1, 0.075, TRE2, Math.PI, 9, x + 0.05 * si, y + h + 0.2, z + 0.05 * co, 0, ry);
    q(0, 0.02, 0.5, w + 0.5, 0.2, 0.9, STEIN3);
    q(0, -0.12, 0.85, w + 0.9, 0.2, 1.1, STEIN2);
};
export const lanterne = (b: Bygg, x: number, y: number, z: number, ry = 0) => {
    const s = Math.sin(ry),
        c = Math.cos(ry);
    if (K.fin)
        slange(
            b,
            [
                [x, y + 0.25, z],
                [x + s * 0.2, y + 0.42, z + c * 0.2],
                [x + s * 0.42, y + 0.36, z + c * 0.42],
            ],
            0.028,
            0.02,
            '#3d374a',
            5,
            4
        );
    const px = x + s * 0.42,
        pz = z + c * 0.42;
    if (!K.fin) return void b.boks(0.22, 0.34, 0.22, GLO, px, y, pz, 0, ry);
    b.boks(0.19, 0.27, 0.19, GLO, px, y, pz, 0, ry);
    for (const t of [-1, 1]) b.boks(0.26, 0.045, 0.26, '#3d374a', px, y + t * 0.155, pz, 0, ry);
    dreid(
        b,
        [
            [0.17, 0],
            [0.05, 0.13],
            [0, 0.17],
        ],
        4,
        '#3d374a',
        px,
        y + 0.17,
        pz,
        0,
        ry + Math.PI / 4
    );
};
/** Eføy som klatrer oppover fra et punkt på en vegg. */
export const efoy = (
    b: Bygg,
    x: number,
    z: number,
    ry: number,
    hoyde: number,
    bred: number,
    n = 16
) => {
    const co = Math.cos(ry),
        si = Math.sin(ry);
    if (!K.fin) n = Math.round(n / 3);
    for (let i = 0; i < n; i++) {
        const t = i / n,
            dx = (tilf() - 0.5) * bred * (1 - t * 0.6),
            y = 0.25 + t * hoyde + tilf() * 0.2,
            r = (0.3 - t * 0.1) * (K.fin ? 1 : 1.5);
        ball(
            b,
            r,
            ['#5c9447', '#6faa50', '#4c8242'][i % 3],
            x + dx * co + 0.02 * si,
            y,
            z - dx * si + 0.02 * co,
            0,
            ry,
            tilf() * 3,
            [1.05, 0.85, 0.4],
            0
        );
    }
};

/* ---------- taket ---------- */
type Takvalg = {
    l: number;
    b: number;
    h: number;
    y: number;
    f: Farger;
    x?: number;
    z?: number;
    ry?: number;
    svai?: number;
};
/**
 * Et saltak med svai i mønet og utbrettet kant nederst. Hver rad stein ligger litt over den under.
 * Mønet går langs egen x.
 */
export const tak = (b: Bygg, o: Takvalg) => {
    const { l, b: br, h, y, f, x = 0, z = 0, ry = 0, svai = 0.16 } = o,
        del = ny(),
        skraa = Math.hypot(br / 2, h),
        rader = K.fin ? Math.max(4, Math.round(skraa / 0.62)) : 3,
        nx = K.fin ? Math.max(4, Math.round(l / 1.05)) : Math.max(2, Math.round(l / 2.4));
    // Høyden på takflata: bratt øverst, slakere ut mot raften.
    const H = (t: number, u: number) => {
        const a = Math.abs(u * 2 - 1);
        return (
            h * (1 - t) * (1 - 0.16 * Math.sin(t * Math.PI)) + svai * (a * a - 0.55) * (1 - t * 0.4)
        );
    };
    for (const s of [-1, 1])
        for (let i = 0; i < rader; i++) {
            const t0 = i / rader,
                t1 = (i + 1) / rader + 0.02,
                off = i % 2 ? 0.5 : 0,
                e0 = K.fin ? 0.012 : 0;
            for (let k = 0; k <= nx; k++) {
                const u0 = Math.max(0, (k - off) / nx),
                    u1 = Math.min(1, (k + 1 - off) / nx);
                if (u1 - u0 < 0.01) continue;
                const X0 = -l / 2 + u0 * l - e0,
                    X1 = -l / 2 + u1 * l + e0,
                    lift = K.fin ? 0.035 + tilf() * 0.03 : 0,
                    c = f[Math.floor(tilf() * 3)],
                    p = (X: number, t: number, u: number, e: number): V3 => [
                        X,
                        H(t, u) + e,
                        s * (br / 2) * t,
                    ];
                const a = p(X0, t0, u0, 0.02),
                    d = p(X1, t0, u1, 0.02),
                    e = p(X0, t1, u0, lift + 0.07),
                    g = p(X1, t1, u1, lift + 0.07),
                    e2 = p(X0, t1, u0, -0.02),
                    g2 = p(X1, t1, u1, -0.02);
                flate4(del, s > 0 ? [a, e, g, d] : [d, g, e, a], c);
                if (K.fin || i === rader - 1)
                    flate4(del, s > 0 ? [e, e2, g2, g] : [g, g2, e2, e], f[1]);
            }
        }
    // Undersiden, så du ikke ser gjennom taket nedenfra.
    for (const s of [-1, 1]) {
        const a: V3 = [-l / 2, h - 0.12, 0],
            d: V3 = [l / 2, h - 0.12, 0],
            e: V3 = [-l / 2, -0.12, (s * br) / 2],
            g: V3 = [l / 2, -0.12, (s * br) / 2];
        flate4(del, s > 0 ? [d, g, e, a] : [a, e, g, d], TRE2);
    }
    if (!K.fin) return void b.del(del, x, y, z, ry);
    slange(
        del,
        [0, 0.25, 0.5, 0.75, 1].map(
            (u) => [-l / 2 - 0.06 + u * (l + 0.12), H(0, u) + 0.07, 0] as V3
        ),
        0.13,
        0.13,
        f[1],
        6,
        6
    );
    // Vindskier med oppsving, og en liten pryd der de møtes.
    for (const e of [-1, 1]) {
        for (const s of [-1, 1])
            slange(
                del,
                [0, 0.35, 0.7, 1.04].map(
                    (t) =>
                        [
                            e * (l / 2 + 0.03),
                            H(Math.min(1, t), e > 0 ? 1 : 0) - 0.05 + (t > 1 ? 0.03 : 0),
                            s * (br / 2) * t,
                        ] as V3
                ),
                0.1,
                0.1,
                TRE2,
                5,
                4
            );
        lokk(del, 0.09, 0.42, TRE2, e * (l / 2 + 0.03), H(0, 0) + 0.12, 0);
    }
    b.del(del, x, y, z, ry);
};
const flate4 = (b: Bygg, [p, q, r, s]: V3[], f: string) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute([...p, ...q, ...r, ...p, ...r, ...s], 3));
    g.computeVertexNormals();
    b.legg(g, f);
};

/* ---------- huset ---------- */
export type Husvalg = {
    l: number;
    b: number;
    h?: number;
    etasjer?: number;
    tak?: number;
    farge?: keyof typeof TAKENE;
    vegg?: string;
    /** Nederste etasje i stein. */
    steinfot?: boolean;
    pipe?: number | null;
    /** Hvor mye hver etasje stikker ut over den under. */
    ut?: number;
};
export type Husdel = {
    b: Bygg;
    /** Toppen av veggene, og målene på øverste etasje. */
    topp: number;
    L: number;
    B: number;
    tak: number;
    pipe: V3 | null;
};
const FOT = 0.35;
/** Veggene i huset som bygges nå. Det som havner inni dem, tegnes ikke. */
let solide: [number, number, number, number][] = [];
const steiner = (b: Bygg, l: number, br: number, h: number, y: number) => {
    b.boks(l, h, br, STEIN2, 0, y + h / 2, 0);
    if (!K.fin) return;
    // Noen steiner stikker ut, resten er malt flatt.
    for (const s of [-1, 1]) {
        const n = Math.round(l * 1.5 * Math.max(1, h * 0.8));
        for (let i = 0; i < n; i++)
            b.boks(
                0.42 + tilf() * 0.35,
                0.2 + tilf() * 0.14,
                0.1,
                tilf() < 0.5 ? STEIN : STEIN3,
                (tilf() - 0.5) * (l - 0.6),
                y + 0.15 + tilf() * (h - 0.3),
                s * (br / 2 + 0.01)
            );
        const m = Math.round(br * 1.2 * Math.max(1, h * 0.8));
        for (let i = 0; i < m; i++)
            b.boks(
                0.1,
                0.2 + tilf() * 0.14,
                0.42 + tilf() * 0.35,
                tilf() < 0.5 ? STEIN : STEIN3,
                s * (l / 2 + 0.01),
                y + 0.15 + tilf() * (h - 0.3),
                (tilf() - 0.5) * (br - 0.6)
            );
        for (const e of [-1, 1])
            for (let k = 0; k < Math.floor(h / 0.42); k++)
                b.boks(
                    k % 2 ? 0.55 : 0.36,
                    0.36,
                    k % 2 ? 0.36 : 0.55,
                    k % 2 ? STEIN : STEIN3,
                    s * (l / 2 - 0.1),
                    y + 0.2 + k * 0.42,
                    e * (br / 2 - 0.1)
                );
    }
};
export const hus = (o: Husvalg): Husdel => {
    const {
            l,
            b: br,
            h = 2.5,
            etasjer = 1,
            tak: th = br * 0.62,
            farge = 'rod',
            vegg = PUSS,
            steinfot = false,
            pipe = -0.27,
            ut = 0.45,
        } = o,
        b = ny();
    solide = [];
    steiner(b, l + 0.26, br + 0.26, 0.75, -0.4);
    let y = FOT;
    for (let e = 0; e < etasjer; e++) {
        const u = e * ut,
            L = l + u,
            B = br + u;
        solide.push([L / 2, y - 0.3, y + h + 0.3, B / 2]);
        if (e === 0 && steinfot) {
            steiner(b, L, B, h, y);
            y += h;
            continue;
        }
        b.boks(L, h, B, vegg, 0, y + h / 2, 0);
        const n = Math.max(2, Math.round(L / 1.65)),
            m = Math.max(2, Math.round(B / 1.65));
        for (const t of [0.07, h - 0.09]) b.boks(L + 0.2, 0.2, B + 0.2, TRE2, 0, y + t, 0);
        if (!K.fin) {
            for (const s of [-1, 1])
                for (const e2 of [-1, 1])
                    b.boks(0.3, h, 0.3, TRE2, s * (L / 2 - 0.07), y + h / 2, e2 * (B / 2 - 0.07));
            y += h;
            continue;
        }
        for (const s of [-1, 1]) {
            for (let i = 0; i <= n; i++)
                b.boks(
                    i % n ? 0.16 : 0.24,
                    h,
                    0.14,
                    TRE2,
                    -L / 2 + (L / n) * i,
                    y + h / 2,
                    s * (B / 2 + 0.02)
                );
            for (let i = 1; i < m; i++)
                b.boks(0.14, h, 0.16, TRE2, s * (L / 2 + 0.02), y + h / 2, -B / 2 + (B / m) * i);
            // Skråband i hjørnefeltene.
            for (const e2 of [-1, 1]) {
                b.boks(
                    0.12,
                    Math.hypot(h, L / n) - 0.24,
                    0.1,
                    TRE2,
                    e2 * (L / 2 - L / n / 2),
                    y + h / 2,
                    s * (B / 2 + 0.02),
                    0,
                    0,
                    e2 * Math.atan2(L / n, h)
                );
                b.boks(
                    0.1,
                    Math.hypot(h, B / m) - 0.24,
                    0.12,
                    TRE2,
                    s * (L / 2 + 0.02),
                    y + h / 2,
                    e2 * (B / 2 - B / m / 2),
                    -e2 * Math.atan2(B / m, h)
                );
            }
            // Bjelkeendene som bærer etasjen over.
            if (e)
                for (let i = 0; i <= n; i++)
                    b.boks(
                        0.17,
                        0.2,
                        0.42,
                        TRE3,
                        -L / 2 + 0.1 + ((L - 0.2) / n) * i,
                        y - 0.09,
                        s * (B / 2 - 0.12)
                    );
        }
        y += h;
    }
    const u = (etasjer - 1) * ut,
        L = l + u,
        B = br + u;
    b.gavl(L, B, th * (B / (B + 1.1)), vegg, 0, y - 0.03, 0);
    for (const s of K.fin ? [-1, 1] : []) {
        const g = th * (B / (B + 1.1));
        b.boks(0.12, g * 0.85, 0.16, TRE2, s * (L / 2 + 0.02), y + g * 0.42, 0);
        b.boks(0.12, 0.14, B * 0.5, TRE2, s * (L / 2 + 0.02), y + g * 0.45, 0);
    }
    tak(b, { l: L + 1, b: B + 1.1, h: th, y: y - 0.22, f: TAKENE[farge] });
    let topp: V3 | null = null;
    if (pipe !== null) {
        const px = L * pipe,
            pz = -B * 0.2,
            ph = th * 0.5 + 1.45;
        b.boks(0.66, ph, 0.66, STEIN3, px, y + ph / 2 + 0.1, pz);
        if (K.fin)
            for (let i = 0; i < 9; i++)
                b.boks(
                    0.3 + tilf() * 0.12,
                    0.17,
                    0.72,
                    tilf() < 0.5 ? STEIN : STEIN2,
                    px + (tilf() - 0.5) * 0.36,
                    y + ph * 0.45 + tilf() * ph * 0.55,
                    pz
                );
        b.boks(0.84, 0.17, 0.84, STEIN2, px, y + ph + 0.1, pz);
        if (K.fin)
            for (const s of [-1, 1])
                dreid(
                    b,
                    [
                        [0.15, 0],
                        [0.12, 0.3],
                        [0.14, 0.34],
                        [0.07, 0.35],
                    ],
                    7,
                    '#b5623f',
                    px + s * 0.17,
                    y + ph + 0.18,
                    pz
                );
        topp = [px, y + ph + 0.7, pz];
    }
    return { b, topp: y, L, B, tak: th, pipe: topp };
};
/** Et kvistvindu som stikker ut av taket på framsida. */
export const kvist = (h: Husdel, x: number, farge: keyof typeof TAKENE, s: 1 | -1 = 1) => {
    const { b, topp, B, tak: th } = h,
        z = s * (B / 2 - 0.75),
        y = topp + th * 0.16;
    b.boks(1.25, 1.15, 1.5, PUSS, x, y + 0.5, z - s * 0.2);
    for (const e of [-1, 1]) b.boks(0.13, 1.2, 0.13, TRE2, x + e * 0.6, y + 0.5, z + s * 0.56);
    b.gavl(1.25, 1.3, 0.62, PUSS, x, y + 1.04, z - s * 0.2, Math.PI / 2);
    tak(b, {
        l: 1.9,
        b: 1.75,
        h: 0.78,
        y: y + 0.98,
        f: TAKENE[farge],
        x,
        z: z - s * 0.22,
        ry: Math.PI / 2,
        svai: 0.03,
    });
    vindu(b, x, y + 0.55, z + s * 0.56, s > 0 ? 0 : Math.PI, 0.62, 0.72, {
        skodder: false,
        kasse: true,
    });
};

/** Det en ferdig modell gir fra seg, i tillegg til formen. Alt er i husets egne mål. */
export type Husinfo = {
    /** Fotavtrykket: lengde og bredde. */
    l: number;
    b: number;
    topp: number;
    pipe: V3 | null;
    flater: Flate[];
    lykter: V3[];
};
export const INFO: Record<string, Husinfo> = {};
/** Takflatene, så du kan gå på dem. */
const takflater = (h: Husdel): Flate[] =>
    [0, Math.PI].map((r) => ({
        x: 0,
        z: Math.cos(r) * ((h.B + 1.1) / 4),
        r,
        hl: (h.L + 1) / 2,
        hb: (h.B + 1.1) / 4,
        y: h.topp - 0.12 + h.tak,
        stig: -h.tak,
    }));
const ferdig = (
    navn: string,
    h: Husdel,
    l: number,
    b: number,
    lykter: V3[] = [],
    ekstra: Flate[] = []
) => {
    INFO[navn] = { l, b, topp: h.topp, pipe: h.pipe, flater: [...takflater(h), ...ekstra], lykter };
    const g = h.b.geo(0.2);
    g.userData.vegger = solide;
    return g;
};
const lite =
    (navn: string, fr: number, farge: keyof typeof TAKENE, vegg: string, l = 5.2, br = 4.4) =>
    () => {
        fro(fr);
        const h = hus({ l, b: br, h: 2.45, farge, vegg, tak: 3 }),
            z = br / 2 + 0.05;
        dor(h.b, l * 0.18, FOT, z, 0, 1.02, 1.85);
        vindu(h.b, -l * 0.23, 1.65, z, 0, 0.8, 0.92, { kasse: true });
        for (const s of [-1, 1]) vindu(h.b, s * (l / 2 + 0.05), 1.65, 0.1, (s * Math.PI) / 2);
        vindu(h.b, l * 0.2, 1.65, -z, Math.PI);
        vindu(h.b, l / 2 + 0.05, h.topp + 0.75, 0, Math.PI / 2, 0.5, 0.6, { skodder: false });
        lanterne(h.b, l * 0.18 + 0.85, 2.1, z, 0);
        efoy(h.b, -l / 2 + 0.35, z, 0, 2.6, 0.9, 11);
        if (fr % 2) kvist(h, -0.5, farge);
        return ferdig(navn, h, l, br, [[l * 0.18 + 0.85, 2.1, z + 0.42]]);
    };
const hoyt =
    (navn: string, fr: number, farge: keyof typeof TAKENE, vegg: string, etasjer = 2) =>
    () => {
        fro(fr);
        const l = 4.7,
            br = 4.4,
            h = hus({
                l,
                b: br,
                h: 2.45,
                etasjer,
                farge,
                vegg,
                tak: 3.4,
                steinfot: true,
                pipe: fr % 2 ? 0.28 : -0.28,
            });
        dor(h.b, -0.95, FOT, br / 2 + 0.05, 0, 1.05, 1.9, '#4f7a6a');
        vindu(h.b, 1.1, 1.7, br / 2 + 0.05, 0, 0.8, 0.9, { kasse: true });
        for (let e = 1; e < etasjer; e++) {
            const u = e * 0.45,
                y = FOT + 2.45 * e + 1.35;
            for (const x of [-1.2, 1.2])
                vindu(h.b, x, y, (br + u) / 2 + 0.05, 0, 0.72, 0.95, {
                    kasse: (e + (x > 0 ? 1 : 0)) % 2 === 1,
                });
            for (const s of [-1, 1]) vindu(h.b, s * ((l + u) / 2 + 0.05), y, 0, (s * Math.PI) / 2);
            vindu(h.b, 0, y, -(br + u) / 2 - 0.05, Math.PI);
        }
        kvist(h, 0, farge);
        lanterne(h.b, -0.05, 2.15, br / 2 + 0.05, 0);
        efoy(h.b, l / 2 - 0.3, br / 2 + 0.05, 0, 4.2, 1, 15);
        return ferdig(navn, h, l, br, [[-0.05, 2.15, br / 2 + 0.5]]);
    };
/** Skiltet som henger over døra: en plate med noe på. */
const skiltarm = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    f: string,
    tegn: (b: Bygg, x: number, y: number, z: number) => void
) => {
    if (!K.fin) return void b.boks(0.14, 0.86, 1.05, f, x, y - 0.6, z + 0.7);
    slange(
        b,
        [
            [x, y, z],
            [x, y + 0.12, z + 0.7],
            [x, y, z + 1.35],
        ],
        0.045,
        0.03,
        '#3d374a',
        6,
        5
    );
    for (const s of [0.35, 1.05]) b.boks(0.025, 0.24, 0.025, '#3d374a', x, y - 0.06, z + s);
    b.fas(0.04)
        .boks(0.12, 0.86, 1.05, TRE2, x, y - 0.6, z + 0.7)
        .boks(0.15, 0.7, 0.88, f, x, y - 0.6, z + 0.7);
    b.fas(0);
    tegn(b, x, y - 0.6, z + 0.7);
};
export const HUSENE: Record<string, () => ReturnType<Bygg['geo']>> = {
    lite: lite('lite', 21, 'rod', PUSS),
    lite2: lite('lite2', 71, 'gul', '#f3d9c4', 5.8, 4.2),
    lite3: lite('lite3', 72, 'gronn', '#e9efe0', 4.7, 4.6),
    hoyt: hoyt('hoyt', 22, 'bla', PUSS),
    hoyt2: hoyt('hoyt2', 73, 'rod', '#f0d6b8'),
    hoyt3: hoyt('hoyt3', 74, 'plomme', '#f6e6ea', 3),
    vertshus: () => {
        fro(23);
        const h = hus({
                l: 9.4,
                b: 6.2,
                h: 2.75,
                etasjer: 2,
                tak: 4.2,
                farge: 'rod',
                steinfot: true,
                pipe: 0.32,
            }),
            { b } = h;
        dor(b, 0, FOT, 3.15, 0, 1.55, 2.1, '#8a4a2c');
        for (const x of [-3.3, -1.9, 1.9, 3.3]) vindu(b, x, 1.8, 3.15, 0, 0.8, 1, { kasse: true });
        for (const x of [-3.7, -1.85, 0, 1.85, 3.7])
            vindu(b, x, 4.55, 3.38, 0, 0.8, 1.05, { kasse: x === 0 || Math.abs(x) > 3 });
        for (const s of [-1, 1])
            for (const z of [-1.5, 1.5]) vindu(b, s * 4.97, 4.55, z, (s * Math.PI) / 2);
        for (const x of [-2.6, 0, 2.6]) kvist(h, x, 'rod');
        skiltarm(b, 2.6, 3.55, 3.3, '#ffe7b0', (q, x, y, z) => {
            // Et skummende krus.
            for (const s of [-1, 1]) {
                dreid(
                    q,
                    [
                        [0.2, -0.22],
                        [0.17, 0.16],
                    ],
                    9,
                    '#c98a3c',
                    x + s * 0.09,
                    y - 0.03,
                    z,
                    0,
                    0,
                    0,
                    [0.4, 1, 1]
                );
                for (let i = 0; i < 3; i++)
                    ball(
                        q,
                        0.11,
                        '#fffaf0',
                        x + s * 0.1,
                        y + 0.17,
                        z - 0.13 + i * 0.13,
                        0,
                        0,
                        0,
                        [0.5, 0.8, 1],
                        0
                    );
            }
        });
        if (K.fin) {
            // Langbord og benker utenfor.
            for (const [x, z] of [
                [-3.3, 5.1],
                [3.9, 5.5],
            ]) {
                b.boks(1.9, 0.11, 0.85, TRE, x, 0.82, z);
                for (const s of [-1, 1]) {
                    b.boks(0.14, 0.8, 0.7, TRE2, x + s * 0.7, 0.4, z).boks(
                        1.9,
                        0.09,
                        0.32,
                        TRE,
                        x,
                        0.46,
                        z + s * 0.85
                    );
                    for (const e of [-1, 1])
                        b.boks(0.1, 0.44, 0.26, TRE2, x + e * 0.7, 0.22, z + s * 0.85);
                }
                b.fas(0);
                for (let i = 0; i < 3; i++)
                    dreid(
                        b,
                        [
                            [0.07, 0],
                            [0.08, 0.17],
                            [0.06, 0.18],
                            [0, 0.16],
                        ],
                        7,
                        i % 2 ? '#c98a3c' : '#fff1d0',
                        x - 0.6 + i * 0.55,
                        0.875,
                        z + (i % 2) * 0.24 - 0.1
                    );
                dreid(
                    b,
                    [
                        [0.1, 0],
                        [0.24, 0.07],
                        [0.22, 0.08],
                        [0, 0.05],
                    ],
                    8,
                    TRE,
                    x + 0.25,
                    0.875,
                    z - 0.05
                );
                ball(b, 0.09, '#d98a3a', x + 0.25, 0.98, z - 0.05, 0, 0, 0, [1.5, 0.8, 1], 0);
            }
        }
        for (const x of [-1.15, 1.15]) lanterne(b, x, 2.2, 3.2, 0);
        efoy(b, -4.4, 3.15, 0, 5, 1.2, 20);
        return ferdig('vertshus', h, 9.4, 6.2, [
            [-1.15, 2.2, 3.6],
            [1.15, 2.2, 3.6],
        ]);
    },
    tomtekontor: () => {
        fro(26);
        const h = hus({ l: 5.4, b: 4.6, h: 2.6, tak: 3.4, farge: 'gronn' }),
            { b } = h;
        dor(b, 0, FOT, 2.35, 0, 1.15, 1.95, '#4f7a6a');
        for (const x of [-1.75, 1.75]) vindu(b, x, 1.7, 2.35, 0, 0.75, 0.95, { kasse: true });
        for (const s of [-1, 1]) vindu(b, s * 2.75, 1.7, 0, (s * Math.PI) / 2);
        kvist(h, 0, 'gronn');
        skiltarm(b, 1.05, 3.1, 2.35, '#e6f3dc', (q, x, y, z) => {
            // Et lite hus med en pil: her får du tomt.
            q.boks(0.2, 0.28, 0.34, '#fff8e6', x, y - 0.12, z);
            q.legg(
                new ConeGeometry(0.3, 0.26, 4),
                '#cf5b41',
                x,
                y + 0.15,
                z,
                0,
                Math.PI / 4,
                0,
                [0.6, 1, 1]
            );
        });
        // Kart og målebånd på et stativ utenfor.
        b.boks(0.08, 1.5, 0.08, TRE2, -1.5, 0.75, 3.3)
            .boks(0.08, 1.5, 0.08, TRE2, -0.7, 0.75, 3.3)
            .boks(1.05, 0.75, 0.05, '#fff4dc', -1.1, 1.15, 3.35, -0.12);
        b.boks(0.35, 0.3, 0.02, '#8fbf6a', -1.25, 1.2, 3.39, -0.12).boks(
            0.25,
            0.2,
            0.02,
            '#6fb0d8',
            -0.9,
            1.05,
            3.39,
            -0.12
        );
        return ferdig('tomtekontor', h, 5.4, 4.6);
    },
    bank: () => {
        // Banken er av lys stein, med søyler, gull og en rund tårnhette.
        fro(24);
        const b = ny().fas(0.05);
        for (let i = 0; i < 3; i++)
            b.boks(
                8.4 - i * 0.5,
                0.26,
                7.2 - i * 0.55,
                i % 2 ? STEIN : STEIN3,
                0,
                -0.02 + i * 0.25,
                0.1
            );
        b.fas(0).boks(6.8, 4.1, 5.2, '#ded8e6', 0, 2.75, -0.45);
        if (K.fin)
            for (let k = 0; k < 9; k++)
                for (const s of [-1, 1])
                    for (const e of [-1, 1])
                        b.boks(
                            k % 2 ? 0.7 : 0.45,
                            0.4,
                            k % 2 ? 0.45 : 0.7,
                            STEIN,
                            s * 3.3,
                            0.95 + k * 0.45,
                            -0.45 + e * 2.5
                        );
        for (const x of [-2.75, -1.0, 1.0, 2.75]) {
            dreid(
                b,
                [
                    [0.42, 0],
                    [0.42, 0.14],
                    [0.3, 0.24],
                    [0.29, 1.4],
                    [0.25, 3.2],
                    [0.36, 3.42],
                    [0.42, 3.5],
                    [0.42, 3.6],
                ],
                12,
                '#f5f1fa',
                x,
                0.72,
                2.75
            );
            ring(b, 0.29, 0.045, '#f2c04e', Math.PI * 2, 12, x, 3.98, 2.75, Math.PI / 2);
        }
        b.fas(0.05)
            .boks(7.6, 0.5, 6.6, STEIN, 0, 4.6, 0.1)
            .boks(7.9, 0.16, 6.9, '#f2c04e', 0, 4.88, 0.1)
            .fas(0);
        b.gavl(7.0, 6.9, 1.8, '#e7e1ee', 0, 4.95, 0.1, Math.PI / 2);
        tak(b, {
            l: 7.5,
            b: 8,
            h: 2.1,
            y: 4.9,
            f: TAKENE.bla,
            z: 0.1,
            ry: Math.PI / 2,
            svai: 0.05,
        });
        dreid(
            b,
            [
                [0.66, 0],
                [0.7, 0.05],
                [0.66, 0.1],
                [0, 0.12],
            ],
            kanter(18),
            '#f2c04e',
            0,
            5.75,
            3.55,
            Math.PI / 2
        );
        dreid(
            b,
            [
                [0.5, 0],
                [0, 0.03],
            ],
            kanter(18),
            '#ffe08a',
            0,
            5.75,
            3.68,
            Math.PI / 2
        );
        b.boks(0.09, 0.55, 0.05, '#b9862a', 0, 5.75, 3.72)
            .boks(0.36, 0.08, 0.05, '#b9862a', 0, 5.92, 3.72)
            .boks(0.36, 0.08, 0.05, '#b9862a', 0, 5.6, 3.72);
        dor(b, 0, 0.72, 2.18, 0, 1.5, 2.3, '#5a6a8a');
        for (const s of [-1, 1]) {
            vindu(b, s * 2.1, 2.7, 2.18, 0, 0.6, 1.3, { skodder: false });
            for (const z of [-1.7, 0.6])
                vindu(b, s * 3.42, 2.7, z, (s * Math.PI) / 2, 0.6, 1.3, { skodder: false });
            lanterne(b, s * 1.25, 2.7, 2.2, 0);
            // Buskene ved trappa.
            dreid(
                b,
                [
                    [0.3, 0],
                    [0.36, 0.42],
                    [0.3, 0.45],
                    [0, 0.4],
                ],
                9,
                '#c0714a',
                s * 3.4,
                0.1,
                4.1
            );
            ball(b, 0.46, '#6faa50', s * 3.4, 0.9, 4.1, 0, 0, 0, 1, 1);
            ball(b, 0.3, '#86be5e', s * 3.4, 1.35, 4.1, 0, 0, 0, 1, 1);
        }
        INFO.bank = {
            l: 7,
            b: 5.6,
            topp: 4.8,
            pipe: null,
            lykter: [
                [-1.25, 2.7, 2.6],
                [1.25, 2.7, 2.6],
            ],
            flater: [0, Math.PI].map((r) => ({
                x: Math.cos(r) * 2,
                z: 0.1,
                r: Math.PI / 2 + r,
                hl: 3.75,
                hb: 2,
                y: 7,
                stig: -2.1,
            })),
        };
        return b.geo(0.2);
    },
    kartrom: () => {
        // Kartrommet: et rundt tårn med kuppel og stjernekikkert.
        fro(25);
        const b = ny();
        dreid(
            b,
            [
                [3.5, -0.4],
                [3.4, 0.3],
                [3.05, 0.4],
                [2.95, 0.6],
                [2.75, 3],
                [2.68, 5.9],
            ],
            kanter(18),
            (_, y) => (y < 0.45 ? STEIN2 : Math.floor(y * 1.5) % 2 ? '#d9d2e6' : '#cdc5dc')
        );
        for (let i = 0; i < (K.fin ? 34 : 0); i++) {
            const a = i * 2.39996,
                y = 0.8 + (i / 34) * 4.8,
                r = 2.96 - y * 0.05;
            b.boks(
                0.5,
                0.26,
                0.12,
                i % 2 ? STEIN : '#e6e0f0',
                Math.sin(a) * r,
                y,
                Math.cos(a) * r,
                0,
                a
            );
        }
        dreid(
            b,
            [
                [2.6, 5.7],
                [3.25, 6.05],
                [3.3, 6.3],
                [3.1, 6.35],
            ],
            18,
            TRE2
        );
        for (let i = 0; i < (K.fin ? 12 : 0); i++)
            b.boks(
                0.16,
                0.34,
                0.5,
                TRE3,
                Math.sin(i * 0.5236) * 2.8,
                5.75,
                Math.cos(i * 0.5236) * 2.8,
                0,
                i * 0.5236
            );
        // Kuppelen har ribber av gull og en åpning til kikkerten.
        dreid(
            b,
            [
                [2.95, 6.3],
                [2.9, 7.1],
                [2.5, 8.1],
                [1.7, 8.95],
                [0.7, 9.42],
                [0.3, 9.5],
            ],
            kanter(18),
            (x, _, z) => (Math.floor((Math.atan2(x, z) + 7) / 0.349) % 2 ? '#4d93a6' : '#5aa3b3')
        );
        for (let i = 0; i < (K.fin ? 6 : 0); i++) {
            const a = i * 1.047;
            slange(
                b,
                [
                    [2.95, 6.3],
                    [2.92, 7.1],
                    [2.52, 8.12],
                    [1.7, 8.98],
                    [0.3, 9.52],
                ].map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r] as V3),
                0.055,
                0.045,
                '#f2c04e',
                7,
                4
            );
        }
        dreid(
            b,
            [
                [0.36, 9.4],
                [0.4, 9.6],
                [0.15, 9.8],
                [0.05, 10.3],
                [0, 10.9],
            ],
            9,
            '#f2c04e'
        );
        ring(b, 0.55, 0.04, '#f2c04e', Math.PI * 2, 16, 0, 10.35, 0, 0.5, 0.6);
        stang(b, [1.0, 7.2, 1.2], [2.7, 9.4, 3.0], 0.3, 0.4, '#c99a4d', 10);
        stang(b, [2.55, 9.2, 2.85], [2.85, 9.6, 3.16], 0.47, 0.47, '#f2c04e', 10);
        dor(b, 0, 0.45, 2.92, 0, 1.2, 2.05, '#3f5f8a');
        for (const a of [1.1, 2.3, 3.7, 5.1])
            vindu(b, Math.sin(a) * 2.82, 3.5, Math.cos(a) * 2.82, a, 0.62, 1.25, {
                skodder: false,
                kasse: true,
            });
        lanterne(b, 0.95, 2.4, 2.85, 0.3);
        efoy(b, -1.7, 2.35, -0.63, 4.4, 1.2, 16);
        INFO.kartrom = {
            l: 5.6,
            b: 5.6,
            topp: 6.2,
            pipe: null,
            lykter: [[1.1, 2.4, 3.25]],
            flater: [{ x: 0, z: 0, r: 0, hl: 3.2, hb: 3.2, y: 6.35, rund: true }],
        };
        return b.geo(0.18);
    },
    verksted: () => {
        // Åpent skur med smie, leirovn og arbeidsbenk. Benkene her er gratis for alle.
        fro(27);
        const b = ny().boks(11.2, 0.3, 6.6, '#b8a488', 0, 0, 0);
        for (let i = 0; i < (K.fin ? 30 : 0); i++)
            b.boks(
                0.7 + tilf() * 0.6,
                0.06,
                0.5 + tilf() * 0.4,
                tilf() < 0.5 ? '#c4b297' : '#a8957a',
                (tilf() - 0.5) * 10,
                0.14,
                (tilf() - 0.5) * 5.6,
                0,
                tilf()
            );
        for (const x of [-5, 0, 5])
            for (const z of [-2.7, 2.7]) {
                b.fas(0.04)
                    .boks(0.5, 0.5, 0.5, STEIN2, x, 0.35, z)
                    .boks(0.28, 3.1, 0.28, TRE2, x, 1.85, z)
                    .fas(0);
                for (const s of [-1, 1])
                    if (Math.abs(x + s * 0.5) < 5.2)
                        stang(b, [x, 2.5, z], [x + s * 0.85, 3.3, z], 0.09, 0.09, TRE2, 4);
            }
        for (const z of [-2.7, 2.7]) b.boks(11.2, 0.28, 0.3, TRE2, 0, 3.4, z);
        for (const x of [-5, 0, 5]) b.boks(0.26, 0.26, 5.6, TRE2, x, 3.4, 0);
        // Bakveggen av planker med redskap på.
        for (let i = 0; i < (K.fin ? 21 : 0); i++)
            b.boks(
                0.5,
                2.3 + tilf() * 0.12,
                0.12,
                i % 3 ? '#a87443' : '#96653a',
                -5.1 + i * 0.51,
                1.3,
                -2.85
            );
        for (let i = 0; i < 6; i++)
            stang(
                b,
                [-1.6 + i * 0.35, 1.5, -2.72],
                [-1.6 + i * 0.35, 2.15, -2.72],
                0.03,
                0.03,
                TRE3,
                4
            ).boks(0.16 + (i % 3) * 0.07, 0.14, 0.05, '#8d95a8', -1.6 + i * 0.35, 2.18, -2.7);
        tak(b, { l: 12.2, b: 8.4, h: 2.7, y: 3.45, f: TAKENE.straa, svai: 0.3 });
        for (const s of [-1, 1]) b.gavl(0.1, 7.2, 2.2, '#96653a', s * 5.3, 3.5, 0);
        INFO.verksted = {
            l: 11.2,
            b: 6.6,
            topp: 3.4,
            pipe: null,
            lykter: [
                [-2.5, 2.9, 2.5],
                [2.5, 2.9, 2.5],
            ],
            flater: [0, Math.PI].map((r) => ({
                x: 0,
                z: Math.cos(r) * 2.1,
                r,
                hl: 6.1,
                hb: 2.1,
                y: 6.15,
                stig: -2.7,
            })),
        };
        for (const x of [-2.5, 2.5]) {
            b.boks(0.03, 0.4, 0.03, '#3d374a', x, 3.1, 2.7);
            lanterne(b, x, 2.75, 2.28, 0);
        }
        return b.geo(0.2);
    },
};

/** Vimpelen over noe som henger mellom to punkter, brukt av byen til snorer og klesvask. */
export const heng = (a: V3, c: V3, sig: number, t: number): V3 => [
    a[0] + (c[0] - a[0]) * t,
    a[1] + (c[1] - a[1]) * t - Math.sin(t * Math.PI) * sig,
    a[2] + (c[2] - a[2]) * t,
];
