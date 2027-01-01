// Tingene du kan bære. De ligger på bakken i verden, og de er også bildene i sekken.

import * as T from 'three';
import { fro, ny, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang, toy } from './former';
import type { Tingen } from '../regler/ting';
import { baandet, speilskive, stolen } from './aasdeler';
import { kurven } from './elvdeler';
import { snella } from './husdeler';
import { barnelykta, dorblad, fakkelen, gryteinnhold, stovelen } from './skogdeler';

type P3 = [number, number, number];
const BEIN = '#fff1d8',
    TAU = '#dcbb7c',
    TAU2 = '#b98f52',
    TRE = '#b98350',
    TRE2 = '#8a5a34';

/** Hornet til brutrollet. Når det er helt, er sprekken surret med ragg. */
const hornet = (helt: boolean) => {
    const b = ny();
    slange(
        b,
        [
            [-0.4, 0.62, 0],
            [-0.3, 0.34, 0.02],
            [-0.02, 0.17, 0],
            [0.3, 0.3, 0],
        ],
        0.045,
        0.17,
        '#efe0bd',
        18,
        10
    );
    ring(b, 0.17, 0.035, '#a8834e', 0, 14, 0.31, 0.31, 0, 0, 0.9, -0.5);
    ball(b, 0.055, '#a8834e', -0.41, 0.65, 0, 0, 0, 0, 1, 1);
    if (helt) {
        for (let i = 0; i < 4; i++)
            ring(
                b,
                0.115,
                0.032,
                i % 2 ? '#fff4e0' : '#e2b98a',
                0,
                10,
                -0.14 + i * 0.055,
                0.225 - i * 0.012,
                0,
                0,
                Math.PI / 2,
                -0.35
            );
        slange(
            b,
            [
                [-0.36, 0.52, 0.03],
                [-0.1, 0.74, 0.06],
                [0.2, 0.62, 0.05],
                [0.27, 0.42, 0.04],
            ],
            0.02,
            0.02,
            '#b8433a',
            12,
            5
        );
    } else {
        for (let i = 0; i < 4; i++)
            b.boks(
                0.022,
                0.12,
                0.03,
                '#4a342a',
                -0.1 + (i % 2) * 0.03,
                0.12 + i * 0.055,
                0.1 - i * 0.012,
                0,
                0,
                i % 2 ? 0.6 : -0.6
            );
    }
    return b;
};
/** En stein med hogde flater: en kule der noen skiver er skåret av. */
const hogd = (
    b: Bygg,
    r: number,
    f: [string, string],
    x: number,
    y: number,
    z: number,
    nr: number,
    s: P3 = [1, 1, 1],
    fin = 14
) => {
    const g = new T.SphereGeometry(r, fin, Math.round(fin * 0.7)),
        p = g.attributes.position,
        v = new T.Vector3(),
        snitt: [T.Vector3, number][] = [];
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4 + nr * 1.3,
            h = 0.92 - (i / 8) * 1.75 + Math.sin(nr * 3.1 + i) * 0.12,
            l = Math.sqrt(Math.max(0, 1 - h * h));
        snitt.push([
            new T.Vector3(Math.sin(a) * l, h, Math.cos(a) * l).normalize(),
            r * (0.76 + 0.09 * Math.sin(i * 5.3 + nr)),
        ]);
    }
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        for (const [n, d] of snitt) {
            const u = v.dot(n) - d;
            if (u > 0) v.addScaledVector(n, -u * 0.96);
        }
        p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return b.legg(g, (_, h) => (h > r * 0.34 ? f[1] : f[0]), x, y, z, 0, nr, 0, s);
};
/** En sekskantet krystall med spiss, som peker opp og litt til siden. */
const stav = (
    b: Bygg,
    r: number,
    h: number,
    x: number,
    z: number,
    hell: number,
    a: number,
    f: [string, string, string],
    y = 0
) => {
    const n = new T.Vector3(
            Math.sin(a) * Math.sin(hell),
            Math.cos(hell),
            Math.cos(a) * Math.sin(hell)
        ),
        c: P3 = [x + n.x * h, y + n.y * h, z + n.z * h],
        m: P3 = [x + n.x * h * 0.45, y + n.y * h * 0.45, z + n.z * h * 0.45];
    stang(b, [x, y, z], m, r * 0.9, r, f[0], 6);
    stang(b, m, c, r, r * 0.85, f[1], 6);
    stang(
        b,
        c,
        [c[0] + n.x * r * 2, c[1] + n.y * r * 2, c[2] + n.z * r * 2],
        r * 0.85,
        0.002,
        f[2],
        6
    );
};
const bein = (b: Bygg, a: P3, c: P3, r: number) => {
    stang(b, a, c, r, r * 0.9, BEIN, 8);
    const d = new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(),
        n = new T.Vector3(-d.y, d.x, 0).normalize();
    for (const s of [-1, 1])
        ball(
            b,
            r * 1.55,
            BEIN,
            c[0] + n.x * s * r * 1.15,
            c[1] + n.y * s * r * 1.15,
            c[2],
            0,
            0,
            0,
            1,
            1
        );
};
const stokk = (b: Bygg, x: number, y: number, z: number, r: number, l: number, ry: number) => {
    const c = Math.cos(ry) * l * 0.5,
        s = -Math.sin(ry) * l * 0.5;
    stang(
        b,
        [x - c, y, z - s],
        [x + c, y, z + s],
        r,
        r * 0.96,
        (_, h, q) => (Math.sin(h * 40 + q * 31) > 0.5 ? '#7a4f30' : '#93623c'),
        11
    );
    for (const k of [-1, 1]) {
        const e = (d: number): P3 => [x + c * k * d, y, z + s * k * d];
        stang(b, e(0.99), e(1.03), r * 0.86, r * 0.84, '#f0d2a0', 11);
        stang(b, e(1.02), e(1.045), r * 0.56, r * 0.55, '#d9ae74', 10);
        stang(b, e(1.04), e(1.055), r * 0.3, r * 0.28, '#f0d2a0', 8);
    }
};
const malm = (stein: [string, string], klump: [string, string], glo = false) => {
    const b = ny();
    hogd(b, 0.33, stein, 0, 0.27, 0, 3, [1.12, 0.92, 1], 16);
    [
        [0.2, 0.4, 0.14, 0.13],
        [-0.12, 0.44, 0.14, 0.1],
        [0.05, 0.2, 0.29, 0.105],
        [-0.27, 0.24, 0.13, 0.085],
        [0.32, 0.18, 0.05, 0.08],
    ].forEach(([x, y, z, r], i) =>
        hogd(b, r, glo ? ['*' + klump[0], '*' + klump[1]] : klump, x, y, z, i + 5, [1.1, 0.9, 1], 9)
    );
    return b;
};
/**
 * Støpte barrer i pyramide: skrå sider, blankt metall og et glimt. Rette klosser ble lest som vedkubber.
 */
const barrer = (side: string, topp: string, ende: string) => {
    const b = ny();
    /** En avkuttet pyramide, smalere oppe enn nede. */
    const form = (w: number, h: number, d: number, inn: number) => {
        const g = new T.BoxGeometry(w, h, d).toNonIndexed(),
            p = g.attributes.position;
        for (let i = 0; i < p.count; i++)
            if (p.getY(i) > 0)
                p.setXYZ(i, p.getX(i) - Math.sign(p.getX(i)) * inn, p.getY(i), p.getZ(i) * 0.6);
        g.computeVertexNormals();
        return g;
    };
    const en = (y: number, z: number) => {
        // Lys topp, mellomtone på langsiden og mørk ende, så formen synes også når bildet er lite.
        b.legg(
            form(0.74, 0.2, 0.3, 0.09),
            (px, py) => `%${py > y + 0.099 ? topp : Math.abs(px) > 0.29 ? ende : side}`,
            0,
            y,
            z
        );
    };
    en(0.1, -0.16);
    en(0.1, 0.16);
    en(0.3, 0);
    for (const [w, h] of [
        [0.2, 0.025],
        [0.025, 0.2],
    ])
        b.boks(w, h, 0.012, '*#ffffff', -0.2, 0.42, 0.1, 0, -0.5);
    return b;
};
const bolle = (suppe: string, topp: string) => {
    const b = ny();
    dreid(
        b,
        [
            [0.17, 0],
            [0.2, 0.03],
            [0.17, 0.06],
            [0.31, 0.13],
            [0.4, 0.27],
            [0.415, 0.33],
            [0.39, 0.35],
            [0.36, 0.33],
            [0.35, 0.29],
        ],
        18,
        (x, y, z) =>
            y > 0.3 ? '#d9a566' : Math.sin(Math.atan2(x, z) * 9 + y * 14) > 0.4 ? '#a87043' : TRE
    );
    dreid(
        b,
        [
            [0.365, 0.285],
            [0.2, 0.3],
            [0, 0.3],
        ],
        16,
        (x, _, z) => (Math.hypot(x, z) < 0.2 ? topp : suppe)
    );
    return b;
};
const skje = (b: Bygg) => {
    slange(
        b,
        [
            [0.12, 0.3, -0.1],
            [0.3, 0.45, -0.2],
            [0.5, 0.62, -0.3],
        ],
        0.032,
        0.026,
        TRE2,
        5,
        6
    );
    ball(b, 0.045, TRE2, 0.51, 0.63, -0.305, 0, 0, 0, 1, 1);
};
/** Et blad du kan se fra begge sider. */
const duk = (b: Bygg, nu: number, nv: number, form: (u: number, v: number) => P3, f: string) => {
    toy(b, nu, nv, form, f);
    toy(b, nu, nv, (u, v) => form(1 - u, v), f);
};
const klove = (b: Bygg, x: number, y: number, z: number, s: number, r: number) => {
    // En liten urtekvast med tre blader.
    for (let i = 0; i < 3; i++)
        ball(
            b,
            0.05 * s,
            i % 2 ? '#8fce5a' : '#6fae3f',
            x + Math.sin(r + i * 2.1) * 0.05 * s,
            y,
            z + Math.cos(r + i * 2.1) * 0.05 * s,
            0,
            r + i * 2.1,
            0,
            [0.8, 0.35, 1.3],
            1
        );
};
/** Krukka med det som er i. Båndet og innholdet har samme farge, så du kjenner den igjen. */
const krukke = (f: string, f2 = f) => {
    const b = ny();
    dreid(
        b,
        [
            [0.15, 0],
            [0.2, 0.03],
            [0.285, 0.15],
            [0.3, 0.25],
            [0.25, 0.37],
            [0.15, 0.44],
            [0.145, 0.48],
            [0.195, 0.53],
            [0.185, 0.555],
            [0.13, 0.54],
        ],
        18,
        (_, y) => (y > 0.5 ? '#e08a5e' : y < 0.06 ? '#a5502f' : '#c96f4b')
    );
    dreid(
        b,
        [
            [0.292, 0.15],
            [0.305, 0.2],
            [0.302, 0.26],
            [0.285, 0.3],
        ],
        18,
        f
    );
    dreid(
        b,
        [
            [0.145, 0.53],
            [0.1, 0.55],
            [0, 0.56],
        ],
        12,
        f2
    );
    for (const s of [-1, 1])
        ring(b, 0.085, 0.026, '#a5502f', Math.PI, 8, s * 0.225, 0.39, 0, 0, 0, s * -1.57);
    return b;
};
/** En flammetunge: spiss øverst og rund nede. */
const tunge = (b: Bygg, x: number, y: number, z: number, r: number, h: number, f: string, l = 0) =>
    slange(
        b,
        [
            [x, y, z],
            [x + l * 0.2, y + h * 0.3, z],
            [x + l, y + h * 0.68, z],
            [x + l * 0.35, y + h, z],
        ],
        r,
        0.004,
        f,
        7,
        8
    );

/** En rune: ei lita helle med et tegn risset i, og noe som viser hva den er laget av. */
const runen = (stein: string, lys: string, strek: [number, number, number, number][]) => {
    const b = ny().fas(0.06);
    b.boks(0.62, 0.9, 0.2, stein, 0, 0.5, 0, -0.18, 0, 0.04);
    b.fas(0.03).boks(0.5, 0.18, 0.18, stein, -0.02, 0.98, -0.09, -0.18, 0, 0.16);
    // Strekene ligger like utenpå hella, og lyser.
    for (const [x, y, l, r] of strek)
        b.fas(0).boks(0.07, l, 0.05, `*${lys}`, x, 0.5 + y, 0.1 - y * 0.18, -0.18, 0, r);
    return b;
};
const TINGMODELL: Record<Tingen, () => Bygg> = {
    leirrune: () =>
        runen('#b0684a', '#9fe6ff', [
            [0, 0, 0.62, 0],
            [0.1, 0.16, 0.28, 0.8],
            [-0.1, 0.16, 0.28, -0.8],
        ]),
    skinnrune: () => {
        const b = runen('#c77a3a', '#ffd860', [
            [-0.1, 0, 0.6, 0],
            [0.04, 0.14, 0.3, -0.9],
            [0.04, -0.06, 0.3, -0.9],
        ]);
        // Ei reim av skinn surret rundt.
        b.fas(0.02).boks(0.68, 0.1, 0.27, '#6a4428', 0, 0.22, 0.05, -0.18, 0, 0.08);
        b.boks(0.68, 0.08, 0.27, '#7a5232', 0, 0.84, -0.06, -0.18, 0, -0.05);
        return b;
    },
    silkerune: () => {
        const b = runen('#e8e0f0', '#c58bff', [
            [-0.12, 0, 0.6, 0],
            [0.12, 0, 0.6, 0],
            [0, 0.02, 0.36, 0.9],
        ]);
        for (const [y, r] of [
            [0.18, 0.1],
            [0.25, -0.06],
            [0.88, 0.05],
        ])
            b.fas(0.01).boks(0.67, 0.035, 0.25, '#f6d9ff', 0, y, 0.02, -0.18, 0, r);
        return b;
    },
    jernrune: () => {
        const b = runen('#59626e', '#fff2a0', [
            [0.06, 0.16, 0.34, -0.5],
            [0, 0, 0.26, 1.1],
            [-0.06, -0.16, 0.34, -0.5],
        ]);
        for (const [x, y] of [
            [-0.24, 0.16],
            [0.24, 0.16],
            [-0.24, 0.84],
            [0.24, 0.84],
        ])
            b.kule(0.05, '#a8b4c0', x, y, 0.13 - (y - 0.5) * 0.18);
        return b;
    },
    planke: () =>
        ny()
            .fas(0.03)
            .boks(1.1, 0.1, 0.34, '#e2b981', 0, 0.12, 0, 0, 0.25)
            .fas(0.03)
            .boks(1.0, 0.1, 0.34, '#c99a63', 0.05, 0.26, 0.02, 0, -0.15),
    tre: () => {
        const b = ny();
        stokk(b, 0, 0.15, -0.17, 0.155, 0.82, 0.05);
        stokk(b, 0.02, 0.15, 0.17, 0.15, 0.8, -0.04);
        stokk(b, -0.02, 0.4, 0, 0.145, 0.78, 0.16);
        slange(
            b,
            [
                [0.12, 0.5, 0.04],
                [0.16, 0.62, 0.08],
                [0.24, 0.7, 0.1],
            ],
            0.03,
            0.015,
            '#7a4f30',
            4,
            5
        );
        for (const [x, y, z, r] of [
            [0.26, 0.73, 0.1, 0.4],
            [0.31, 0.68, 0.16, 1.4],
        ])
            ball(b, 0.09, r < 1 ? '#8fce5a' : '#6fae3f', x, y, z, 0.5, r, 0, [0.75, 0.25, 1.4], 1);
        return b;
    },
    stein: () => {
        const b = ny();
        hogd(b, 0.32, ['#8f89a3', '#b7b1c8'], -0.06, 0.25, -0.04, 1, [1.15, 0.9, 1], 16);
        hogd(b, 0.19, ['#7d7793', '#a59fb8'], 0.31, 0.14, 0.17, 4, [1.1, 0.85, 1], 12);
        hogd(b, 0.12, ['#9a94ae', '#c3bdd2'], -0.24, 0.09, 0.3, 7, [1.15, 0.8, 1], 10);
        return b;
    },
    leire: () => {
        // En blokk leire med en skive som er skåret løs med tråd.
        const b = ny().fas(0.09);
        b.boks(0.44, 0.38, 0.46, '#cf7a55', -0.12, 0.2, 0, 0, 0.1);
        b.boks(0.15, 0.37, 0.45, '#e39a78', 0.235, 0.19, 0.02, 0, 0.1, -0.24);
        b.fas(0);
        ball(b, 0.13, '#dd8a64', 0.16, 0.12, 0.36, 0, 0, 0, [1.05, 0.88, 1], 2);
        ball(b, 0.09, '#cf7a55', -0.16, 0.08, 0.36, 0, 0, 0, [1.1, 0.85, 1], 2);
        return b;
    },
    kobbermalm: () => malm(['#77718a', '#9b95ad'], ['#e5803a', '#ffb274']),
    jern: () => malm(['#5b566d', '#777189'], ['#aebccf', '#eef4fb']),
    varmestein: () => malm(['#43242b', '#643a3c'], ['#ff7a2c', '#ffc64a'], true),
    // En bunt siv med et bånd rundt.
    siv: () => {
        const b = ny();
        for (let i = 0; i < 11; i++) {
            const a = i * 2.4,
                d = 0.03 + (i % 4) * 0.022,
                ut = 1.9 + (i % 3) * 0.35;
            slange(
                b,
                [
                    [Math.sin(a) * d * ut, 0, Math.cos(a) * d * ut],
                    [Math.sin(a) * d, 0.4, Math.cos(a) * d],
                    [Math.sin(a) * d * ut * 1.2, 0.86 + (i % 5) * 0.03, Math.cos(a) * d * ut * 1.2],
                ],
                0.022,
                0.01,
                i % 3 ? '#8db85a' : '#b9cf78',
                5,
                5
            );
        }
        ring(b, 0.105, 0.028, '#c79a63', 6.3, 10, 0, 0.4, 0, 1.5708, 0, 0);
        return b;
    },
    // En hel fisk på et spidd, gyllen i kantene.
    stekfisk: () => {
        const b = ny();
        ball(b, 0.2, '#d08a44', 0, 0.42, 0, 0, 0, 0.12, [1.75, 0.85, 0.5], 2);
        ball(b, 0.13, '#e8b066', 0.02, 0.4, 0.05, 0, 0, 0.12, [1.7, 0.6, 0.5], 2);
        for (const s of [-1, 1])
            ball(b, 0.09, '#a9622c', -0.42, 0.37 + s * 0.08, 0, 0, 0, s * 0.8, [1.3, 0.5, 0.3], 1);
        ball(b, 0.024, '#fff6e8', 0.25, 0.48, 0.085, 0, 0, 0, 1, 1);
        for (const x of [-0.12, 0, 0.12])
            ball(b, 0.05, '#7d4420', x, 0.45, 0.09, 0, 0, 0.7, [0.25, 1.5, 0.2], 1);
        slange(
            b,
            [
                [-0.62, 0.3, 0],
                [0, 0.42, 0],
                [0.62, 0.53, 0],
            ],
            0.022,
            0.018,
            '#8a5d38',
            5,
            4
        );
        return b;
    },
    urt: () => {
        const b = ny();
        for (let i = 0; i < 7; i++) {
            const v = (i - 3) * 0.2,
                z = (i % 2) * 0.1 - 0.05,
                h = 0.62 - Math.abs(i - 3) * 0.045,
                p = (t: number): P3 => [
                    Math.sin(v) * (0.04 + t * h) + v * t * t * 0.1,
                    0.2 + Math.cos(v) * t * h,
                    z,
                ];
            slange(
                b,
                [[-v * 0.22, 0, -z], [0.02 * (i - 3), 0.2, z * 0.4], p(0.6), p(1)],
                0.018,
                0.012,
                '#5f9a45',
                5,
                4
            );
            // Blomsten: små kuler oppover, størst nederst.
            for (let k = 0; k < 5; k++) {
                const q = p(0.72 + k * 0.085);
                ball(
                    b,
                    0.058 - k * 0.007,
                    k % 2 ? '#b48cf0' : '#cfb0ff',
                    q[0],
                    q[1],
                    q[2],
                    0,
                    k,
                    0,
                    [1, 0.85, 1],
                    k < 2 ? 1 : 0
                );
            }
        }
        for (let i = 0; i < 4; i++) {
            const v = (i - 1.5) * 0.62;
            duk(
                b,
                2,
                5,
                (u, t) => [
                    Math.sin(v) * (0.05 + t * 0.4) +
                        Math.cos(v) * (u - 0.5) * 0.17 * Math.sin(0.35 + t * 2.75),
                    0.2 + Math.cos(v) * t * 0.36 - t * t * 0.05,
                    0.1 + t * 0.06 - Math.abs(u - 0.5) * 0.06,
                ],
                i % 2 ? '#7fc45a' : '#9bd873'
            );
        }
        dreid(
            b,
            [
                [0.06, 0.13],
                [0.095, 0.15],
                [0.1, 0.2],
                [0.085, 0.24],
                [0.05, 0.25],
            ],
            10,
            '#f3dda6'
        );
        for (const s of [-1, 1])
            ball(b, 0.065, '#f3dda6', s * 0.085, 0.2, 0.1, 0, 0, s * 0.5, [1.3, 0.75, 0.5], 1);
        return b;
    },
    kjott: () => {
        // En skive kjøtt med fettrand og bein, reist litt opp så du ser den.
        const q = ny();
        const skive = (r: number, h: number, f: string, y: number) =>
            dreid(
                q,
                [
                    [r * 0.9, y],
                    [r, y + h * 0.3],
                    [r, y + h * 0.7],
                    [r * 0.9, y + h],
                    [0, y + h],
                ],
                20,
                f,
                0,
                0,
                0,
                0,
                0,
                0,
                [1.18, 1, 0.92]
            );
        skive(0.36, 0.15, '#ffe3d2', 0);
        skive(0.315, 0.05, '#d9485a', 0.115);
        skive(0.3, 0.015, '#ea6470', 0.16);
        for (const [x, z, r, l] of [
            [-0.16, 0.1, 0.5, 1],
            [0.02, 0.16, 0.1, 0.8],
            [-0.12, -0.12, -0.5, 0.9],
            [0.24, 0.09, 1.2, 0.6],
        ])
            ball(q, 0.045, '#ffc9c2', x, 0.178, z, 0, r, 0, [2.6 * l, 0.25, 0.6], 1);
        dreid(
            q,
            [
                [0.085, 0.14],
                [0.085, 0.2],
                [0.05, 0.21],
                [0.045, 0.18],
                [0, 0.18],
            ],
            12,
            (x, y, z) => (Math.hypot(x, z) < 0.045 && y < 0.2 ? '#f0b8a0' : BEIN),
            0.14,
            0,
            -0.1
        );
        return kipp(q, 0.85, 0.3);
    },
    stek: () => {
        const q = ny();
        dreid(
            q,
            [
                [0, -0.36],
                [0.16, -0.34],
                [0.27, -0.22],
                [0.3, -0.06],
                [0.24, 0.12],
                [0.13, 0.26],
                [0.075, 0.34],
                [0, 0.36],
            ],
            18,
            (x, y, z) =>
                Math.abs(Math.sin(y * 13 + Math.atan2(x, z) * 0.6)) < 0.28
                    ? '#7d4522'
                    : y < -0.12
                      ? '#b06a34'
                      : '#c98247'
        );
        bein(q, [0, 0.3, 0], [0, 0.66, 0], 0.05);
        dreid(
            q,
            [
                [0.1, 0.27],
                [0.125, 0.31],
                [0.09, 0.35],
            ],
            12,
            '#fff8ea'
        );
        ball(q, 0.09, '#f0b878', -0.1, -0.02, 0.22, 0.2, -0.3, 0.3, [0.7, 1.5, 0.35], 1);
        return kipp(q, 0.25, 0.3, -0.95);
    },
    skinn: () => {
        const b = ny();
        // Rullen, surret med to snorer, og en flik som ligger ut.
        stang(
            b,
            [-0.36, 0.2, 0],
            [0.36, 0.2, 0],
            0.19,
            0.19,
            (_, y, z) => (Math.sin(y * 30 + z * 17) > 0.6 ? '#a98f7c' : '#bba28d'),
            14
        );
        for (const s of [-1, 1]) {
            const x = s * 0.365,
                p: P3[] = [];
            for (let i = 0; i < 15; i++) {
                const a = i * 0.8,
                    r = 0.175 - i * 0.0108;
                p.push([x, 0.2 + Math.cos(a) * r, Math.sin(a) * r]);
            }
            slange(b, p, 0.017, 0.012, '#8a6f5e', 26, 4);
            stang(b, [s * 0.35, 0.2, 0], [s * 0.358, 0.2, 0], 0.18, 0.18, '#ead9c4', 14);
            for (const d of [0, 0.045])
                b.legg(
                    new T.TorusGeometry(0.197, 0.02, 5, 16),
                    TAU2,
                    s * (0.17 + d),
                    0.2,
                    0,
                    0,
                    Math.PI / 2,
                    0
                );
        }
        toy(
            b,
            10,
            4,
            (u, v) => [
                (u - 0.5) * 0.7,
                0.045 + Math.sin(u * 14) * 0.012 * v + 0.02 * (1 - v),
                0.1 + v * (0.34 + 0.05 * Math.sin(u * 11) + 0.04 * Math.sin(u * 23)),
            ],
            '#ead9c4'
        );
        for (let i = 0; i < 9; i++)
            ball(
                b,
                0.055,
                i % 2 ? '#c9b19b' : '#b39a86',
                (i - 4) * 0.082,
                0.04,
                0.44 + 0.05 * Math.sin(((i + 0.5) / 9) * 11),
                0,
                0,
                0,
                [1, 0.7, 1],
                1
            );
        return b;
    },
    iskrystall: () => {
        const b = ny(),
            f: [string, string, string] = ['#5fb8e6', '#a5e4ff', '#effcff'];
        stav(b, 0.135, 0.5, 0, 0, 0.06, 0.5, f);
        stav(b, 0.095, 0.34, 0.12, 0.06, 0.55, 1.3, f);
        stav(b, 0.09, 0.3, -0.12, 0.05, 0.6, -1.4, f);
        stav(b, 0.07, 0.22, 0.02, 0.14, 0.7, 0.1, f);
        stav(b, 0.07, 0.24, -0.03, -0.12, 0.6, 3, f);
        for (let i = 0; i < 6; i++)
            ball(
                b,
                0.1,
                i % 2 ? '#e6f7ff' : '#c4e8f8',
                Math.sin(i * 1.05) * 0.2,
                0.04,
                Math.cos(i * 1.05) * 0.2,
                0,
                i,
                0,
                [1.2, 0.6, 1],
                1
            );
        return b;
    },
    // Tre slipte steiner: en rød, en grønn og en blå.
    edelstein: () => {
        const b = ny();
        // Fasettene er egne flater i hver sin tone, så den glitrer også på et lite bilde.
        const slipt = (r: number, x: number, y: number, z: number, f: string[], v: number) => {
            const n = 6,
                p = (h: number, d: number, i: number): P3 => {
                    const a = v + (i / n) * 6.283;
                    return [x + Math.sin(a) * d * r, y + h * r, z + Math.cos(a) * d * r];
                },
                flate = (hjorner: P3[], farge: string) => {
                    const g = new T.BufferGeometry();
                    g.setAttribute('position', new T.Float32BufferAttribute(hjorner.flat(), 3));
                    g.computeVertexNormals();
                    b.legg(g, farge);
                };
            for (let i = 0; i < n; i++) {
                const bunn: P3 = [x, y, z],
                    topp: P3 = [x, y + 1.62 * r, z];
                flate([bunn, p(1, 1, i + 1), p(1, 1, i)], f[i % 2]);
                flate([p(1, 1, i), p(1, 1, i + 1), p(1.6, 0.6, i)], f[1 + (i % 2)]);
                flate([p(1, 1, i + 1), p(1.6, 0.6, i + 1), p(1.6, 0.6, i)], f[2 - (i % 2)]);
                flate([p(1.6, 0.6, i), p(1.6, 0.6, i + 1), topp], f[2]);
            }
        };
        slipt(0.36, 0, 0.12, -0.12, ['#b01f4a', '#e8416f', '#ff9db5'], 0.2);
        slipt(0.24, -0.34, 0, 0.24, ['#1f8a4c', '#3fc97c', '#b0f5c9'], 0.6);
        slipt(0.22, 0.34, 0, 0.26, ['#2566b8', '#4a98ee', '#b8e0ff'], 1);
        return b;
    },
    stjernemalm: () => {
        const b = ny();
        // En stjerne av krystall: seks spisser ut fra en lysende kjerne.
        for (const [x, y, z] of [
            [0, 1, 0],
            [0, -1, 0],
            [1, 0.1, 0],
            [-1, 0.1, 0],
            [0, 0.1, 1],
            [0, 0.1, -1],
            [0.62, 0.62, 0.4],
            [-0.62, 0.62, 0.4],
            [0.6, -0.5, 0.45],
            [-0.6, -0.5, 0.45],
        ] as P3[]) {
            const l =
                Math.abs(y) === 1 ? 0.4 : Math.abs(x) === 1 || Math.abs(z) === 1 ? 0.35 : 0.27;
            stang(
                b,
                [0, 0.4, 0],
                [x * l * 0.4, 0.4 + y * l * 0.4, z * l * 0.4],
                0.15,
                0.12,
                '*#d9ccff',
                4
            );
            stang(
                b,
                [x * l * 0.4, 0.4 + y * l * 0.4, z * l * 0.4],
                [x * l, 0.4 + y * l, z * l],
                0.12,
                0.003,
                x * y > 0 || x * y < 0 ? '#7fe8dc' : '#a58cff',
                4
            );
        }
        ball(b, 0.15, '*#f6f0ff', 0, 0.4, 0, 0, 0, 0, 1, 1);
        return b;
    },
    silke: () => {
        const b = ny();
        const p: [number, number][] = [];
        for (let i = 0; i <= 12; i++)
            p.push([
                0.185 + (i % 2) * 0.022 + Math.sin((i / 12) * Math.PI) * 0.035,
                0.12 + (i / 12) * 0.4,
            ]);
        dreid(b, p, 18, (_, y) => (Math.floor((y - 0.12) / 0.0667) % 2 ? '#fbf6ff' : '#dccdf4'));
        for (const y of [0, 0.51])
            dreid(
                b,
                [
                    [0, y],
                    [0.26, y + 0.005],
                    [0.3, y + 0.045],
                    [0.3, y + 0.075],
                    [0.26, y + 0.115],
                    [0, y + 0.12],
                ],
                18,
                y ? TRE : TRE2
            );
        dreid(
            b,
            [
                [0.09, 0.62],
                [0.09, 0.64],
                [0.05, 0.64],
                [0.045, 0.6],
            ],
            10,
            TRE2
        );
        slange(
            b,
            [
                [0.2, 0.3, 0.09],
                [0.32, 0.2, 0.16],
                [0.4, 0.05, 0.24],
                [0.28, 0.02, 0.38],
                [0.1, 0.03, 0.4],
                [0.16, 0.02, 0.52],
            ],
            0.016,
            0.012,
            '#fbf6ff',
            14,
            4
        );
        return b;
    },
    fett: () => {
        // En klump fett på et blad, med en skive foran.
        const b = ny();
        toy(
            b,
            6,
            8,
            (u, v) => {
                const br = 0.38 * Math.sin(0.25 + v * 2.7);
                return [
                    (v - 0.5) * 1.15,
                    0.03 + Math.abs(u - 0.5) * 0.1 + Math.pow(Math.abs(v - 0.5) * 2, 3) * 0.12,
                    (0.5 - u) * 2 * br,
                ];
            },
            '#7fbf55'
        );
        toy(
            b,
            6,
            8,
            (u, v) => {
                const br = 0.38 * Math.sin(0.25 + v * 2.7);
                return [
                    (v - 0.5) * 1.15,
                    0.02 + Math.abs(u - 0.5) * 0.1 + Math.pow(Math.abs(v - 0.5) * 2, 3) * 0.12,
                    (u - 0.5) * 2 * br,
                ];
            },
            '#5f9a45'
        );
        b.fas(0.07).boks(0.42, 0.26, 0.32, '#ffeab0', -0.08, 0.2, -0.02, 0, 0.12);
        b.fas(0.04).boks(0.09, 0.24, 0.3, '#fff5d2', 0.24, 0.15, 0.03, 0, 0.12, -0.75).fas(0);
        return b;
    },
    krukke: () => {
        const b = krukke('#f0c9a4', '#7a3a26');
        for (let i = 0; i < 9; i++)
            ball(
                b,
                0.024,
                '#a5502f',
                Math.sin(i * 0.698) * 0.302,
                0.225,
                Math.cos(i * 0.698) * 0.302,
                0,
                0,
                0,
                1,
                0
            );
        return b;
    },
    barre: () => barrer('#e06a24', '#ffae66', '#a8481c'),
    jernbarre: () => barrer('#8b9ab6', '#dbe6f8', '#5f6b86'),
    ild: () => {
        const b = krukke('#ff8a3c', '*#ffd23f');
        tunge(b, 0, 0.52, 0, 0.15, 0.48, '*#ff7a2c', 0.09);
        tunge(b, -0.09, 0.52, 0.03, 0.09, 0.3, '*#ff9a3c', -0.07);
        tunge(b, 0.03, 0.52, 0.08, 0.1, 0.3, '*#ffd23f', 0.04);
        tunge(b, 0.03, 0.52, 0.13, 0.055, 0.17, '*#fff6c8', 0.01);
        return b;
    },
    olje: () => {
        const b = krukke('#5a4575', '#2b2036');
        // Oljen renner over kanten.
        dreid(
            b,
            [
                [0.2, 0.52],
                [0.205, 0.555],
                [0.13, 0.585],
                [0, 0.59],
            ],
            14,
            '#33263f'
        );
        for (const [a, l] of [
            [0.5, 0.2],
            [0.05, 0.11],
            [1.2, 0.12],
            [-0.8, 0.16],
        ]) {
            const x = Math.sin(a),
                z = Math.cos(a);
            slange(
                b,
                [
                    [x * 0.17, 0.56, z * 0.17],
                    [x * 0.21, 0.53, z * 0.21],
                    [x * (0.2 + l * 0.2), 0.53 - l * 0.7, z * (0.2 + l * 0.2)],
                    [x * (0.21 + l * 0.42), 0.53 - l, z * (0.21 + l * 0.42)],
                ],
                0.035,
                0.032,
                '#33263f',
                6,
                6
            );
            ball(
                b,
                0.042,
                '#33263f',
                x * (0.21 + l * 0.44),
                0.53 - l,
                z * (0.21 + l * 0.44),
                0,
                0,
                0,
                [1, 1.25, 1],
                1
            );
        }
        ball(b, 0.045, '#8f78b8', -0.05, 0.585, 0.05, 0, 0.5, 0, [1.6, 0.3, 0.8], 1);
        return b;
    },
    is: () => {
        const b = krukke('#7fd0f0', '#dff6ff'),
            f: [string, string, string] = ['#6fc4ec', '#b4eaff', '#f2fdff'];
        stav(b, 0.075, 0.2, 0, 0, 0.05, 0, f, 0.5);
        stav(b, 0.055, 0.14, 0.05, 0.03, 0.55, 1.4, f, 0.5);
        stav(b, 0.055, 0.13, -0.05, 0.03, 0.6, -1.3, f, 0.5);
        stav(b, 0.045, 0.1, 0, 0.06, 0.6, 0.1, f, 0.5);
        return b;
    },
    aate: () => {
        const b = krukke('#e8576b', '#a8323f');
        ball(b, 0.15, '#e8576b', -0.01, 0.6, 0, 0, 0, 0.3, [1.1, 0.8, 1], 2);
        ball(b, 0.06, '#ffc9c2', -0.05, 0.68, 0.09, 0.6, 0, 0.3, [1.4, 0.3, 0.7], 1);
        bein(b, [0.03, 0.6, 0], [0.17, 0.86, 0], 0.032);
        klove(b, -0.12, 0.64, 0.1, 1.2, 0.5);
        return b;
    },
    royk: () => {
        const b = krukke('#c9bdea', '#efe8ff');
        for (const [x, y, z, r, l] of [
            [0, 0.6, 0, 0.13, 0],
            [0.11, 0.7, 0.02, 0.11, 1],
            [-0.09, 0.74, 0, 0.115, 1],
            [0.03, 0.84, 0.02, 0.1, 2],
            [0.12, 0.92, 0, 0.06, 2],
            [-0.02, 0.96, 0, 0.05, 2],
        ])
            ball(b, r, ['#cfc4ea', '#e4dcf8', '#f8f4ff'][l], x, y, z, 0, 0, 0, 1, 2);
        return b;
    },
    tau: () => {
        const b = ny(),
            p: P3[] = [];
        for (let i = 0; i <= 40; i++) {
            const a = (i / 40) * Math.PI * 2 * 3.4;
            p.push([
                Math.sin(a) * (0.29 - (i / 40) * 0.03),
                0.07 + (i / 40) * 0.36,
                Math.cos(a) * (0.29 - (i / 40) * 0.03),
            ]);
        }
        p.push([0.3, 0.36, 0.3], [0.42, 0.2, 0.34], [0.5, 0.06, 0.3]);
        // Fargen skifter bortover, så du ser at tauet er tvunnet.
        slange(
            b,
            p,
            0.066,
            0.06,
            (x, y, z) => (Math.sin(Math.atan2(x, z) * 17 + y * 95) > 0 ? TAU : '#c9a261'),
            96,
            6
        );
        for (const y of [0.1, 0.24, 0.38])
            b.legg(new T.TorusGeometry(0.085, 0.03, 5, 10), TAU2, -0.29, y, 0, 0, 0.2, 0);
        return b;
    },
    suppe: () => {
        const b = bolle('#e08a34', '#f5b554');
        for (const [x, z, r] of [
            [0.13, 0.14, 0.2],
            [-0.16, 0.1, 1],
            [0.02, -0.14, 2],
        ]) {
            stang(b, [x, 0.285, z], [x + 0.01, 0.325, z], 0.062, 0.06, '#ff7a3c', 10);
            stang(b, [x + 0.008, 0.32, z], [x + 0.01, 0.33, z], 0.03, 0.028, '#ffb070', 8);
            klove(b, x - 0.12, 0.312, z + 0.07, 1.1, r);
        }
        for (const [x, z] of [
            [-0.05, 0.2],
            [0.18, -0.02],
            [-0.2, -0.08],
        ])
            ball(b, 0.055, '#c0563c', x, 0.31, z, 0, 0, 0, [1, 0.6, 1], 1);
        skje(b);
        return b;
    },
    fisk: () => {
        const b = ny(),
            BLA = '#5f9cc0';
        ball(
            b,
            0.26,
            (_, y, z) =>
                y > 0.1
                    ? '#4a83a8'
                    : y < -0.05
                      ? '#eef5f4'
                      : Math.sin(y * 60 + z * 5) > 0.5
                        ? '#7fb8d6'
                        : BLA,
            0,
            0.26,
            0,
            0,
            0,
            0.12,
            [1.75, 0.92, 0.62],
            2
        );
        // Halen, finnene og gjellelokket.
        for (const s of [-1, 1]) {
            slange(
                b,
                [
                    [-0.4, 0.21, 0],
                    [-0.52, 0.2 + s * 0.06, 0],
                    [-0.68, 0.19 + s * 0.2, 0],
                ],
                0.055,
                0.02,
                '#3f7396',
                5,
                5
            );
            ball(
                b,
                0.1,
                '#3f7396',
                0.08,
                0.17,
                s * 0.16,
                s * 0.6,
                s * 0.5,
                -0.5,
                [1.3, 0.25, 0.7],
                1
            );
            ball(b, 0.055, '#ffffff', 0.31, 0.33, s * 0.105, 0, 0, 0, [1, 1, 0.7], 1);
            ball(b, 0.034, '#21183a', 0.325, 0.335, s * 0.138, 0, 0, 0, [1, 1, 0.6], 1);
        }
        b.legg(
            new T.TorusGeometry(0.13, 0.012, 4, 10, 2.2),
            '#3f7396',
            0.13,
            0.27,
            0.145,
            0,
            0.25,
            -1.1
        );
        b.legg(
            new T.TorusGeometry(0.13, 0.012, 4, 10, 2.2),
            '#3f7396',
            0.13,
            0.27,
            -0.145,
            0,
            -0.25,
            -1.1
        );
        toy(
            b,
            5,
            2,
            (u, v) => [
                -0.2 + u * 0.36 - v * 0.06,
                0.44 + v * 0.17 * Math.sin(0.3 + u * 2.3),
                0.012 - v * 0.012,
            ],
            '#3f7396'
        );
        toy(
            b,
            5,
            2,
            (u, v) => [
                0.16 - u * 0.36 - v * 0.06,
                0.44 + v * 0.17 * Math.sin(0.3 + (1 - u) * 2.3),
                -0.012 + v * 0.012,
            ],
            '#3f7396'
        );
        return b;
    },
    fiskesuppe: () => {
        const b = bolle('#ecd6a0', '#fbeecb');
        // Halen til fisken stikker opp av suppa.
        slange(
            b,
            [
                [0.02, 0.24, -0.04],
                [0.0, 0.42, -0.05],
                [-0.04, 0.54, -0.05],
            ],
            0.085,
            0.045,
            '#5f9cc0',
            5,
            8
        );
        for (const s of [-1, 1])
            slange(
                b,
                [
                    [-0.04, 0.52, -0.05],
                    [-0.05 + s * 0.09, 0.62, -0.05],
                    [-0.06 + s * 0.2, 0.71, -0.05],
                ],
                0.05,
                0.02,
                '#3f7396',
                5,
                5
            );
        stang(b, [0.17, 0.3, 0.13], [0.18, 0.33, 0.14], 0.085, 0.085, '#ffd84a', 12);
        stang(b, [0.18, 0.328, 0.138], [0.181, 0.336, 0.141], 0.065, 0.062, '#fff3b0', 12);
        klove(b, -0.14, 0.312, 0.14, 1.4, 0.4);
        klove(b, 0.02, 0.312, 0.23, 1.1, 1.7);
        klove(b, -0.22, 0.312, -0.05, 1.1, 2.7);
        skje(b);
        return b;
    },
    trollhaar: () => {
        const b = ny();
        // En tykk, krøllete dusk med et bånd rundt.
        for (let i = 0; i < 9; i++) {
            const a = i * 0.7,
                u = (i / 8 - 0.5) * 0.9;
            slange(
                b,
                [
                    [u * 0.12, 0.72, Math.sin(a) * 0.05],
                    [u * 0.18, 0.5, Math.sin(a) * 0.09],
                    [u * 0.62, 0.26, Math.cos(a) * 0.14],
                    [u * 0.95, 0.05 + (i % 3) * 0.04, Math.sin(a) * 0.2],
                ],
                0.075,
                0.012,
                i % 3 ? (i % 2 ? '#a85630' : '#7a3f2c') : '#d98248',
                9,
                6
            );
        }
        ring(b, 0.1, 0.035, TAU, 0, 10, 0, 0.55, 0, Math.PI / 2, 0, 0);
        return b;
    },
    oerevoks: () => {
        const b = ny();
        for (const [r, x, y, z, f] of [
            [0.3, -0.04, 0.2, 0, '#e0a020'],
            [0.2, 0.26, 0.14, 0.1, '#f2bb34'],
            [0.17, -0.27, 0.12, 0.17, '#c98a1c'],
            [0.17, 0.02, 0.44, 0.02, '#ffd25a'],
            [0.09, 0.09, 0.58, 0.05, '#ffe488'],
        ] as const)
            ball(b, r, f, x, y, z, 0.2, x * 3, 0, [1.1, 0.85, 1], 2);
        ball(b, 0.05, '#fff4c4', -0.12, 0.4, 0.2, 0, 0, 0, [1.3, 0.8, 0.5], 1);
        return b;
    },
    gripekrok: () => {
        const b = ny(),
            p: P3[] = [];
        for (let i = 0; i <= 24; i++) {
            const a = (i / 24) * Math.PI * 2 * 2.2;
            p.push([Math.sin(a) * 0.24 - 0.08, 0.06 + i * 0.006, Math.cos(a) * 0.24]);
        }
        p.push([0.16, 0.26, 0.1], [0.1, 0.36, 0]);
        slange(b, p, 0.045, 0.045, TAU, 60, 6);
        stang(b, [0.1, 0.34, 0], [0.1, 0.74, 0], 0.045, 0.05, '#c9723a', 8);
        ring(b, 0.07, 0.024, '#a5502f', 0, 9, 0.1, 0.33, 0);
        for (let i = 0; i < 3; i++) {
            const a = i * 2.094 + 0.5,
                x = Math.sin(a),
                z = Math.cos(a);
            slange(
                b,
                [
                    [0.1, 0.7, 0],
                    [0.1 + x * 0.14, 0.82, z * 0.14],
                    [0.1 + x * 0.28, 0.72, z * 0.28],
                    [0.1 + x * 0.3, 0.52, z * 0.3],
                ],
                0.045,
                0.01,
                i % 2 ? '#ffae66' : '#e08040',
                9,
                6
            );
        }
        return b;
    },
    kloepinne: () => {
        const b = ny();
        slange(
            b,
            [
                [-0.42, 0.05, 0],
                [-0.1, 0.32, 0.02],
                [0.24, 0.6, 0],
            ],
            0.055,
            0.045,
            '#a87443',
            10,
            7
        );
        // En liten hånd ytterst.
        for (let i = 0; i < 4; i++) {
            const u = i - 1.5;
            slange(
                b,
                [
                    [0.22, 0.58, 0],
                    [0.32, 0.72, u * 0.08],
                    [0.42, 0.78, u * 0.12],
                    [0.5, 0.7, u * 0.13],
                ],
                0.038,
                0.018,
                '#c98f56',
                8,
                6
            );
        }
        for (const u of [0, 0.05, 0.1])
            ring(b, 0.06, 0.022, '#a85630', 0, 9, 0.17 + u, 0.54 + u * 0.8, 0, 0, 0, -0.7);
        return b;
    },
    oerepropp: () => {
        const b = ny();
        for (const [x, z, r] of [
            [-0.18, 0.06, 0.5],
            [0.2, -0.05, -0.4],
        ]) {
            dreid(
                b,
                [
                    [0, 0],
                    [0.17, 0.01],
                    [0.18, 0.1],
                    [0.12, 0.17],
                    [0.13, 0.36],
                    [0.08, 0.46],
                    [0, 0.48],
                ],
                12,
                (_, y) => (y < 0.12 ? '#e0a020' : '#ffd25a'),
                x,
                0.02,
                z,
                0.12,
                0,
                r * 0.4
            );
            ring(b, 0.13, 0.025, '#a85630', 0, 9, x, 0.17, z, Math.PI / 2);
        }
        return b;
    },
    falskhale: () => {
        const b = ny();
        slange(
            b,
            [
                [-0.36, 0.72, 0],
                [-0.14, 0.5, 0.06],
                [0.02, 0.24, 0],
                [0.2, 0.1, -0.02],
                [0.34, 0.26, 0],
            ],
            0.075,
            0.04,
            '#b9763f',
            16,
            8
        );
        for (let i = 0; i < 9; i++) {
            const a = i * 0.698;
            slange(
                b,
                [
                    [0.33, 0.24, 0],
                    [0.36 + Math.sin(a) * 0.09, 0.42, Math.cos(a) * 0.09],
                    [0.38 + Math.sin(a) * 0.05, 0.62 + (i % 3) * 0.05, Math.cos(a) * 0.05],
                ],
                0.045,
                0.008,
                i % 2 ? '#5b3524' : '#7a482c',
                7,
                5
            );
        }
        // Tauet du knytter den fast med.
        for (const u of [0, 0.06])
            ring(b, 0.085, 0.022, TAU, 0, 10, -0.33 + u, 0.69 - u, 0, 0.4, 1.1);
        slange(
            b,
            [
                [-0.38, 0.74, 0.05],
                [-0.5, 0.62, 0.14],
                [-0.46, 0.4, 0.12],
            ],
            0.026,
            0.02,
            TAU,
            8,
            5
        );
        return b;
    },
    gryn: () => {
        const b = ny();
        dreid(
            b,
            [
                [0, 0],
                [0.3, 0.02],
                [0.35, 0.2],
                [0.28, 0.44],
                [0.2, 0.5],
                [0.27, 0.6],
            ],
            12,
            '#c9a673'
        );
        ring(b, 0.21, 0.03, '#8a5a34', 0, 12, 0, 0.5, 0, Math.PI / 2);
        ball(b, 0.25, '#f4e3b4', 0, 0.55, 0, 0, 0, 0, [1, 0.45, 1], 2);
        for (let i = 0; i < 12; i++)
            ball(
                b,
                0.035,
                i % 2 ? '#fff3cf' : '#e6cc8c',
                Math.sin(i * 2.4) * (0.06 + i * 0.013),
                0.65 - i * 0.004,
                Math.cos(i * 2.4) * (0.06 + i * 0.013),
                0,
                i,
                0,
                [1.4, 0.8, 0.8],
                1
            );
        return b;
    },
    draumeblom: () => {
        const b = ny();
        for (const [x, z, h] of [
            [0, 0, 0.62],
            [-0.2, 0.08, 0.42],
            [0.2, -0.05, 0.36],
        ] as const) {
            slange(
                b,
                [
                    [x * 0.3, 0, z],
                    [x * 0.7, h * 0.5, z],
                    [x, h, z],
                ],
                0.026,
                0.018,
                '#4f8f6a',
                7,
                5
            );
            for (let i = 0; i < 6; i++) {
                const a = i * 1.047;
                ball(
                    b,
                    0.1,
                    i % 2 ? '#a88cf0' : '#c4adff',
                    x + Math.sin(a) * 0.1,
                    h + 0.02,
                    z + Math.cos(a) * 0.1,
                    0,
                    a,
                    0,
                    [0.62, 0.4, 1.15],
                    2
                );
            }
            ball(b, 0.055, '*#fff0a8', x, h + 0.05, z, 0, 0, 0, 1, 2);
        }
        return b;
    },
    sovegrot: () => {
        const b = ny();
        dreid(
            b,
            [
                [0, 0],
                [0.2, 0.01],
                [0.34, 0.14],
                [0.4, 0.32],
                [0.36, 0.33],
                [0.3, 0.2],
            ],
            14,
            '#96683e'
        );
        ring(b, 0.385, 0.028, '#6b472e', 0, 16, 0, 0.31, 0, Math.PI / 2);
        ball(b, 0.35, '#fbeecb', 0, 0.28, 0, 0, 0, 0, [1, 0.28, 1], 2);
        ball(b, 0.09, '#ffd34d', 0.02, 0.37, 0.04, 0, 0, 0, [1.3, 0.5, 1.1], 2);
        for (let i = 0; i < 4; i++)
            ball(
                b,
                0.05,
                '#b79cff',
                Math.sin(i * 1.7) * 0.2,
                0.365,
                Math.cos(i * 1.7) * 0.2,
                0,
                i,
                0,
                [1, 0.3, 0.6],
                1
            );
        stang(b, [0.14, 0.34, -0.1], [0.4, 0.72, -0.24], 0.022, 0.03, '#c98f56', 6);
        return b;
    },
    hestehaar: () => {
        const b = ny();
        for (let i = 0; i < 9; i++) {
            const u = (i - 4) / 4;
            slange(
                b,
                [
                    [u * 0.07, 0.72, 0],
                    [u * 0.16 - 0.08, 0.46, (i % 3) * 0.03],
                    [u * 0.2 + 0.06, 0.2, 0],
                    [u * 0.28, 0.02, 0.03],
                ],
                0.032,
                0.01,
                i % 2 ? '#f5ead2' : '#dcc79c',
                10,
                5
            );
        }
        for (const y of [0.62, 0.67]) ring(b, 0.085, 0.022, '#d8543f', 0, 10, 0, y, 0, Math.PI / 2);
        return b;
    },
    kvae: () => {
        const b = ny();
        for (const [x, y, z, r] of [
            [0, 0.24, 0, 0.26],
            [0.24, 0.13, 0.08, 0.15],
            [-0.22, 0.12, 0.1, 0.13],
        ] as const)
            ball(b, r, y > 0.2 ? '#f0a02c' : '#d9801c', x, y, z, 0, 0, 0, [1, 0.95, 1], 2);
        ball(b, 0.06, '#fff0c0', -0.09, 0.38, 0.17, 0, 0, 0, [1.2, 0.7, 0.5], 1);
        slange(
            b,
            [
                [0.1, 0.42, 0],
                [0.13, 0.6, 0],
                [0.08, 0.74, 0],
            ],
            0.05,
            0.012,
            '#f0a02c',
            7,
            6
        );
        return b;
    },
    bukkeragg: () => {
        const b = ny();
        // En dott som er revet av i farten.
        for (let i = 0; i < 16; i++) {
            const a = i * 2.4,
                d = 0.1 + (i % 4) * 0.05;
            slange(
                b,
                [
                    [Math.sin(a) * d * 0.4, 0.08 + (i % 3) * 0.05, Math.cos(a) * d * 0.4],
                    [Math.sin(a) * d * 1.4, 0.26 + (i % 3) * 0.06, Math.cos(a) * d * 1.4],
                    [
                        Math.sin(a + 0.5) * d * 2.2,
                        0.16 + (i % 5) * 0.07,
                        Math.cos(a + 0.5) * d * 2.2,
                    ],
                ],
                0.055,
                0.012,
                ['#fff4e0', '#f0d4ab', '#e2b98a'][i % 3],
                7,
                5
            );
        }
        ball(b, 0.17, '#f7e3c4', 0, 0.16, 0, 0, 0, 0, [1.3, 0.8, 1.1], 1);
        return b;
    },
    knekthorn: () => hornet(false),
    trollhorn: () => hornet(true),
    sperring: () => {
        const b = ny();
        for (const s of [-1, 1]) {
            stang(b, [-0.3, 0, s * 0.2], [0.27, 0.62, s * 0.18], 0.06, 0.045, TRE2, 7);
            stang(b, [0.3, 0, s * 0.2], [-0.27, 0.62, s * 0.22], 0.06, 0.045, TRE, 7);
            b.kjegle(0.045, 0.13, 6, BEIN, 0.31, 0.67, s * 0.18, 0, 0, -0.75);
            b.kjegle(0.045, 0.13, 6, BEIN, -0.31, 0.67, s * 0.22, 0, 0, 0.75);
            ring(b, 0.1, 0.03, '#f3d9b4', 0, 9, 0, 0.32, s * 0.2);
        }
        stang(b, [0, 0.35, -0.42], [0, 0.35, 0.42], 0.06, 0.05, TRE2, 7);
        return b;
    },
    felestreng: () => {
        const b = ny(),
            p: P3[] = [];
        for (let i = 0; i <= 44; i++) {
            const a = (i / 44) * Math.PI * 2 * 3.2;
            p.push([
                Math.sin(a) * (0.3 - i * 0.0012),
                0.38 + Math.cos(a) * (0.3 - i * 0.0012),
                (i - 22) * 0.003,
            ]);
        }
        slange(b, p, 0.022, 0.022, '#ffe9a6', 90, 6);
        for (const y of [0.05, 0.12]) ring(b, 0.05, 0.02, '#b8322f', 0, 9, 0, y, 0, Math.PI / 2);
        slange(
            b,
            [
                [0, 0.08, 0],
                [0.2, 0.02, 0.05],
                [0.4, 0.12, 0],
            ],
            0.02,
            0.012,
            '#ffe9a6',
            9,
            5
        );
        return b;
    },
    gullskaal: () => {
        const b = ny();
        dreid(
            b,
            [
                [0, 0],
                [0.2, 0.01],
                [0.21, 0.04],
                [0.12, 0.08],
                [0.055, 0.13],
                [0.075, 0.17],
                [0.05, 0.21],
                [0.13, 0.26],
                [0.27, 0.35],
                [0.33, 0.5],
                [0.345, 0.57],
                [0.315, 0.58],
                [0.29, 0.5],
                [0.2, 0.44],
                [0, 0.42],
            ],
            20,
            (x, y, z) =>
                y > 0.53
                    ? '#ffe48a'
                    : Math.hypot(x, z) < 0.29 && y > 0.4
                      ? '#b9862a'
                      : y < 0.05
                        ? '#d99b2c'
                        : '#f3bb3a'
        );
        for (let i = 0; i < 6; i++)
            ball(
                b,
                0.042,
                i % 2 ? '#4fb0e0' : '#e0523f',
                Math.sin(i * 1.047 + 0.3) * 0.315,
                0.44,
                Math.cos(i * 1.047 + 0.3) * 0.315,
                0,
                i * 1.047 + 0.3,
                0,
                [1, 1.2, 0.7],
                1
            );
        for (const s of [-1, 1])
            slange(
                b,
                [
                    [s * 0.33, 0.52, 0],
                    [s * 0.47, 0.54, 0],
                    [s * 0.46, 0.38, 0],
                    [s * 0.27, 0.32, 0],
                ],
                0.026,
                0.022,
                '#e8a82e',
                9,
                5
            );
        for (let i = 0; i < 5; i++)
            stang(
                b,
                [Math.sin(i * 1.3) * 0.12, 0.5 + i * 0.018, Math.cos(i * 1.3) * 0.12],
                [Math.sin(i * 1.3) * 0.13, 0.525 + i * 0.018, Math.cos(i * 1.3) * 0.14],
                0.085,
                0.085,
                i % 2 ? '#ffd95a' : '#ffe99a',
                10
            );
        return b;
    },
    fakkel: () => {
        const b = ny();
        fakkelen(b);
        return kipp(b, 0, 0, -0.35);
    },
    husdor: () => {
        const b = ny(),
            q = ny();
        dorblad(q);
        b.del(q, -0.4, 0, 0, 0, 0.5);
        return b;
    },
    barnestovel: () => {
        const b = ny();
        stovelen(b, 0, 0, 0, 1);
        return b;
    },
    barnelykt: () => {
        const b = ny();
        barnelykta(b, 0.28);
        return b;
    },
    hoggergryte: () => {
        const b = ny();
        dreid(
            b,
            [
                [0.16, 0.05],
                [0.4, 0.12],
                [0.5, 0.34],
                [0.43, 0.58],
                [0.5, 0.62],
                [0.42, 0.62],
            ],
            14,
            '#4a4658'
        );
        gryteinnhold(b, 0.42, 0.57);
        slange(
            b,
            [
                [-0.46, 0.5, 0],
                [-0.3, 0.88, 0],
                [0.3, 0.88, 0],
                [0.46, 0.5, 0],
            ],
            0.03,
            0.03,
            '#6a6478',
            9,
            5
        );
        return b;
    },
    solspeil: () => {
        const b = ny();
        speilskive(b, 0.5);
        return kipp(b, -0.25, 0.52);
    },
    halsbaand: () => {
        const b = ny();
        baandet(b, 0.36);
        return kipp(b, 0.55, 0.45);
    },
    baerestol: () => {
        const b = ny();
        stolen(b);
        return kipp(b, 0, 0.3);
    },
    krukkekurv: () => {
        const b = ny();
        kurven(b);
        return kipp(b, 0.12, 0.05);
    },
    snelle: () => {
        const b = ny();
        snella(b);
        return kipp(b, 0.15, 0.08);
    },
};
/** Vipper en ferdig form framover og til siden, så den viser seg fram. */
const kipp = (q: Bygg, rx: number, y: number, rz = 0) => {
    const b = ny();
    b.ferdig(q, new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, 0, rz)).setPosition(0, y, 0));
    return b;
};
export const tingmodell = (t: Tingen) => {
    fro(12);
    return TINGMODELL[t]().geo(0.14);
};
