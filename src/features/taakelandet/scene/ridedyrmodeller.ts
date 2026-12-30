// Ridedyrene, formet i kode. Hvert dyr er strukket over snitt (se dyrekropp.ts), med ledd i hofter, knær, hals
// og hale. Baugen, altså nesa, peker mot +z, og føttene står på 0.

import * as T from 'three';
import { jevn, klem } from '../regler/tall';
import type { Beinmaal } from '../regler/ganglag';
import type { Bukkeslag } from '../regler/bukk';
import type { Ridedyrid } from '../regler/ridedyr';
import { fro, tilf } from './bygg';
import { fg, myk, slange, toner, type MykBygg, type P3 } from './funnmodeller';
import { Kropp, LEDD, finhet, leddform, type Del, type Snitt } from './dyrekropp';

type Farge = (x: number, y: number, z: number, n: number) => T.Color;
/** Det salmakeren trenger å vite om kroppen. */
export type Rigg = {
    kropp: Kropp;
    hode: Kropp;
    /** Der halsen bøyer seg, og der nakken er. */
    om: P3;
    nakke: P3;
    /** Hvor framme du sitter, og hvor høyt ryggen er der. */
    sete: number;
    rygg: number;
    maal: Beinmaal;
    /** Hvor på hodet grima ligger: rundt mulen og over panna. */
    mule: number;
    panne: number;
};
const K = LEDD;

const kule = (d = 2) =>
    finhet.v < 0.7
        ? new T.SphereGeometry(1, 7, 5)
        : d > 2
          ? new T.SphereGeometry(1, 14, 10)
          : d > 1
            ? new T.SphereGeometry(1, 10, 7)
            : new T.IcosahedronGeometry(1, 1);
/** To farger: rygg og buk. */
const pels =
    (rygg: string, buk: string, der = -0.25): Farge =>
    (_, __, ___, n) =>
        toner(buk, rygg, (n - der) * 1.9 + 0.35);
const klump = (b: MykBygg, f: Farge | string, p: P3, s: P3, rx = 0, ry = 0, rz = 0, d = 2) =>
    b.mal(kule(d), typeof f === 'string' ? () => fg(f) : f, ...p, rx, ry, rz, s);
/** Store, blanke øyne med lys i. */
const oyne = (b: MykBygg, x: number, y: number, z: number, s: number, c = '#1d1417', ut = 0) => {
    for (const q of [-1, 1]) {
        b.mal(kule(2), () => fg(c), q * x, y, z, 0, q * ut, 0, [s * 0.62, s * 1.12, s]);
        b.kule(s * 0.33, '#ffffff', q * (x + s * 0.44), y + s * 0.44, z + s * 0.42, 0, 0, 0, 1, 0);
        // Øyelokket gir dem et mildt blikk.
        b.mal(
            new T.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, 1.05),
            () => fg('#2a1c1c'),
            q * x,
            y + s * 0.12,
            z,
            0.2,
            q * ut,
            -q * 0.12,
            [s * 0.68, s * 1.08, s * 1.08]
        );
    }
};
const neser = (b: MykBygg, x: number, y: number, z: number, s: number, c: string) => {
    for (const q of [-1, 1]) b.kule(s, c, q * x, y, z, 0, 0, q * 0.4, [0.7, 1.1, 0.6], 0);
};

type Fot = 'hov' | 'klauv' | 'pote';
/** Fire bein. `r` er tykkelsen øverst, ved kneet og over foten. */
const beina = (
    b: MykBygg,
    del: Del,
    m: Beinmaal,
    x: [foran: number, bak: number],
    r: [foran: [number, number, number], bak: [number, number, number]],
    farge: Farge,
    fot: Fot,
    fotfarge: string,
    fotstr = 1
) => {
    for (const [ledd, foran, s] of [
        [K.fv, 1, 1],
        [K.fh, 1, -1],
        [K.bv, 0, 1],
        [K.bh, 0, -1],
    ] as const) {
        const q = foran ? m.foran : m.bak,
            [r0, r1, r2] = r[foran ? 0 : 1],
            X = s * x[foran ? 0 : 1],
            // Hasen bak står litt bakover, og kneet foran rett ned.
            kz = q.z - (foran ? -0.015 : 0.09) * q.hofte,
            fz = q.z - (foran ? 0 : 0.045) * q.hofte,
            h = 0.12 * fotstr;
        del(
            ledd,
            [X, q.hofte, q.z],
            () => {
                const l = q.hofte - q.kne;
                b.mal(
                    new Kropp(
                        [
                            // Øverst går låret mykt over i kroppen.
                            [q.hofte + 0.62 * l, q.z + (foran ? -0.02 : 0.03), r0 * 0.2, r0 * 0.4],
                            [q.hofte + 0.3 * l, q.z + (foran ? 0 : 0.05), r0 * 0.68, r0 * 1.12],
                            [q.hofte - 0.05 * l, q.z + (foran ? 0.01 : 0.04), r0 * 0.9, r0 * 1.32],
                            [q.hofte - 0.55 * l, q.z - (foran ? 0 : 0.02), r0 * 0.7, r0 * 0.95],
                            [q.kne + 0.04, kz, r1, r1 * 1.12],
                            [q.kne - 0.12 * q.kne, kz + 0.01, r1 * 0.92, r1],
                            [q.kne * 0.45, (kz + fz) / 2, r2 * 0.95, r2],
                            [
                                h * 1.25,
                                fz,
                                r2 * (fot === 'pote' ? 0.92 : 1.08),
                                r2 * (fot === 'pote' ? 1 : 1.12),
                            ],
                            [h * 0.7, fz + 0.01, r2 * 0.95, r2],
                        ],
                        X
                    ).geo(13, 8),
                    farge
                );
                if (fot === 'pote') {
                    klump(
                        b,
                        fotfarge,
                        [X, h * 0.5, fz + r2 * 0.55],
                        [r2 * 1.26, h * 0.62, r2 * 1.72],
                        0,
                        0,
                        0,
                        2
                    );
                    for (const c of [-1, 0, 1])
                        b.kjegle(
                            0.017 * fotstr,
                            0.075 * fotstr,
                            4,
                            '#efe4cc',
                            X + c * r2 * 0.62,
                            h * 0.24,
                            fz + r2 * (2.2 - Math.abs(c) * 0.18),
                            Math.PI / 2 + 0.35
                        );
                } else if (fot === 'hov')
                    b.ror(r2 * 0.95, r2 * 1.35, h, 9, fotfarge, X, h / 2, fz + 0.015, -0.06);
                else
                    for (const c of [-1, 1])
                        b.mal(
                            kule(1),
                            () => fg(fotfarge),
                            X + c * r2 * 0.52,
                            h * 0.5,
                            fz + r2 * 0.35,
                            0.12,
                            c * 0.08,
                            0,
                            [r2 * 0.6, h * 0.6, r2 * 1.35]
                        );
            },
            (_, y) => jevn(-y, -q.kne - 0.07, -q.kne + 0.07),
            [q.kne, kz]
        );
    }
};
/** Hodet og halsen. Halsen bøyer seg mykt fra `om` og opp til `nakke`. */
const medHals = (del: Del, om: P3, nakke: P3, hals: () => void, hode: () => void) => {
    const dy = nakke[1] - om[1],
        dz = nakke[2] - om[2],
        l = dy * dy + dz * dz;
    del(K.hode, om, hals, (_, y, z) => klem(((y - om[1]) * dy + (z - om[2]) * dz) / l, 0, 1));
    del(K.hode, om, hode);
};
/** Halen svinger mest ytterst. */
const medHale = (del: Del, om: P3, l: number, f: () => void) =>
    del(K.hale, om, f, (x, y, z) => klem(Math.hypot(x - om[0], y - om[1], z - om[2]) / l, 0, 1));
const orer = (
    b: MykBygg,
    p: P3,
    s: P3,
    rot: P3,
    ute: string | Farge,
    inne: string,
    inn: P3 = [0, 0, 0.35]
) => {
    for (const q of [-1, 1]) {
        klump(b, ute, [q * p[0], p[1], p[2]], s, rot[0], q * rot[1], -q * rot[2], 2);
        klump(
            b,
            inne,
            [q * p[0] + inn[0] * s[0] * q, p[1] + inn[1] * s[1], p[2] + inn[2] * s[2] * 1.4],
            [s[0] * 0.66, s[1] * 0.74, s[2] * 0.8],
            rot[0],
            q * rot[1],
            -q * rot[2],
            1
        );
    }
};
const rygghoyde = (k: Kropp, z: number) => k.punkt(k.ved(z), 0)[1];

/* ---------- hesten ---------- */
const hest = (b: MykBygg, del: Del): Rigg => {
    const R = '#d8b27c',
        B = '#f3e2bf',
        M = '#4a3833',
        LYS = '#fdf3d8',
        p = pels(R, B),
        kropp = new Kropp([
            [1.2, -0.86, 0.05, 0.06],
            [1.24, -0.78, 0.24, 0.26],
            [1.25, -0.52, 0.35, 0.36],
            [1.19, -0.15, 0.35, 0.345, 1.1],
            [1.19, 0.18, 0.345, 0.355, 1.08],
            [1.22, 0.48, 0.31, 0.39],
            [1.24, 0.7, 0.22, 0.31],
            [1.25, 0.8, 0.05, 0.1],
        ]),
        hode = new Kropp([
            [2.06, 0.94, 0.06, 0.08],
            [2.0, 1.03, 0.145, 0.165],
            [1.87, 1.2, 0.13, 0.155],
            [1.72, 1.37, 0.096, 0.108],
            [1.62, 1.49, 0.1, 0.104],
            [1.565, 1.56, 0.082, 0.075],
            [1.55, 1.59, 0.02, 0.02],
        ]),
        om: P3 = [0, 1.28, 0.55],
        nakke: P3 = [0, 2.02, 0.98],
        maal = {
            foran: { hofte: 1.02, kne: 0.55, z: 0.5 },
            bak: { hofte: 1.06, kne: 0.6, z: -0.54 },
        };
    b.mal(kropp.geo(18, 16), p);
    // Ålen: den mørke streken langs ryggen som alle fjordhester har.
    b.mal(kropp.flate(0.1, 0.86, -0.13, 0.13, 0.004, 12, 2), () => fg('#5b443a'));
    beina(
        b,
        del,
        maal,
        [0.18, 0.19],
        [
            [0.135, 0.075, 0.055],
            [0.185, 0.08, 0.057],
        ],
        (_, y) => toner(M, R, (y - 0.42) * 4.5),
        'hov',
        '#33292a'
    );
    medHale(del, [0, 1.38, -0.8], 0.85, () => {
        for (const [k, f] of [
            [1, LYS],
            [0.55, M],
        ] as const)
            b.mal(
                new Kropp([
                    [1.38, -0.78, 0.045 * k, 0.045 * k],
                    [1.3, -0.95, 0.07 * k, 0.06 * k + (k < 1 ? 0.03 : 0)],
                    [1.0, -1.05, 0.105 * k, 0.08 * k + (k < 1 ? 0.045 : 0)],
                    [0.66, -1.03, 0.1 * k, 0.075 * k + (k < 1 ? 0.045 : 0)],
                    [0.38, -0.98, 0.02, 0.02],
                ]).geo(10, 8),
                (_, y) => toner(f, k < 1 ? '#6b5348' : '#e9d3a4', (0.9 - y) * 1.2)
            );
    });
    medHals(
        del,
        om,
        nakke,
        () => {
            b.mal(
                new Kropp([
                    [1.2, 0.42, 0.24, 0.36],
                    [1.48, 0.7, 0.175, 0.29],
                    [1.78, 0.89, 0.135, 0.225],
                    [2.0, 1.0, 0.11, 0.16],
                    [2.07, 1.05, 0.05, 0.07],
                ]).geo(9, 13),
                p
            );
            // Manen er klipt i en bue, lys ytterst og mørk i midten.
            const bue = (rx: number, opp: number): Snitt[] => [
                [1.5 + opp * 0.4, 0.34, 0.012, 0.02],
                [1.66 + opp, 0.45, rx, 0.09],
                [1.9 + opp, 0.6, rx * 1.1, 0.115],
                [2.12 + opp, 0.8, rx * 1.1, 0.115],
                [2.22 + opp, 1.0, rx, 0.08],
                [2.17 + opp * 0.5, 1.12, 0.012, 0.02],
            ];
            b.mal(new Kropp(bue(0.05, 0)).geo(11, 8), (_, y) => toner('#efdcae', LYS, y - 1.4));
            b.mal(new Kropp(bue(0.02, 0.035)).geo(11, 6), () => fg(M));
        },
        () => {
            b.mal(hode.geo(12, 12), (x, y, z, n) =>
                toner(p(x, y, z, n).getStyle(), '#8f7668', (z - 1.36) * 5)
            );
            for (const q of [-1, 1])
                klump(b, p, [q * 0.075, 1.86, 1.1], [0.085, 0.125, 0.115], 0.5, 0, 0);
            orer(b, [0.095, 2.2, 0.98], [0.045, 0.11, 0.035], [-0.1, 0, 0.18], R, '#f0d9b6');
            oyne(b, 0.132, 1.955, 1.14, 0.042);
            neser(b, 0.055, 1.62, 1.555, 0.022, '#3d2e2d');
            // Luggen faller ned i panna.
            for (const [x, l, f] of [
                [-0.05, 0.2, LYS],
                [0.045, 0.24, LYS],
                [0, 0.27, M],
                [-0.015, 0.16, LYS],
            ] as const)
                slange(
                    b,
                    [
                        [x * 0.6, 2.17, 1.04],
                        [x, 2.15, 1.13],
                        [x * 1.7, 2.12 - l * 0.55, 1.2],
                        [x * 1.9, 2.1 - l, 1.225],
                    ],
                    0.034,
                    0.008,
                    f,
                    6,
                    5
                );
        }
    );
    return {
        kropp,
        hode,
        om,
        nakke,
        sete: -0.03,
        rygg: rygghoyde(kropp, -0.03),
        maal,
        mule: 0.62,
        panne: 0.2,
    };
};

/* ---------- kua ---------- */
const ku = (b: MykBygg, del: Del): Rigg => {
    const R = '#a5502f',
        H = '#fbf3e4',
        p = pels(R, '#c77a50', -0.7),
        kropp = new Kropp([
            [1.14, -0.94, 0.07, 0.08],
            [1.19, -0.86, 0.32, 0.27],
            [1.17, -0.58, 0.41, 0.38],
            [1.1, -0.12, 0.44, 0.41, 1.1],
            [1.11, 0.32, 0.41, 0.41, 1.05],
            [1.13, 0.64, 0.32, 0.38],
            [1.15, 0.8, 0.08, 0.14],
        ]),
        hode = new Kropp([
            [1.6, 0.88, 0.08, 0.08],
            [1.56, 0.99, 0.18, 0.165],
            [1.44, 1.19, 0.15, 0.155],
            [1.3, 1.37, 0.12, 0.125],
            [1.22, 1.49, 0.135, 0.11],
            [1.18, 1.56, 0.1, 0.075],
            [1.17, 1.58, 0.02, 0.02],
        ]),
        om: P3 = [0, 1.18, 0.6],
        nakke: P3 = [0, 1.52, 0.96],
        maal = {
            foran: { hofte: 0.86, kne: 0.45, z: 0.48 },
            bak: { hofte: 0.9, kne: 0.5, z: -0.6 },
        };
    b.mal(kropp.geo(17, 16), p);
    // Hvite flekker, og en hvit buk.
    for (const [z, a, ru, ra, f] of [
        [-0.5, 1.05, 0.13, 0.62, 1],
        [0.18, 1.5, 0.14, 0.55, 2.6],
        [-0.12, -0.95, 0.15, 0.6, 4],
        [0.42, -1.6, 0.1, 0.45, 5.2],
        [-0.66, -1.5, 0.09, 0.5, 0.4],
        [0.05, 3.14, 0.27, 0.62, 3],
    ])
        b.mal(kropp.flekk(kropp.ved(z), a, ru, ra, f), () => fg(H));
    klump(b, () => fg('#f3b6a4'), [0, 0.72, -0.5], [0.2, 0.17, 0.2]);
    for (const [x, z] of [
        [-0.09, -0.42],
        [0.09, -0.42],
        [-0.09, -0.57],
        [0.09, -0.57],
    ])
        b.kjegle(0.026, 0.1, 6, '#e8998a', x, 0.56, z, Math.PI);
    beina(
        b,
        del,
        maal,
        [0.23, 0.24],
        [
            [0.14, 0.085, 0.066],
            [0.18, 0.09, 0.068],
        ],
        (_, y) => toner(H, R, (y - 0.4) * 9),
        'klauv',
        '#4a3a36'
    );
    medHale(del, [0, 1.36, -0.9], 0.8, () => {
        slange(
            b,
            [
                [0, 1.36, -0.86],
                [0, 1.28, -0.99],
                [0, 0.95, -1.02],
                [0, 0.68, -1.0],
            ],
            0.036,
            0.02,
            R,
            9,
            6
        );
        klump(b, H, [0, 0.57, -1.0], [0.055, 0.15, 0.055]);
    });
    medHals(
        del,
        om,
        nakke,
        () => {
            b.mal(
                new Kropp([
                    [1.12, 0.48, 0.28, 0.35],
                    [1.27, 0.76, 0.19, 0.28],
                    [1.44, 0.95, 0.145, 0.185],
                    [1.54, 1.04, 0.07, 0.09],
                ]).geo(8, 13),
                p
            );
            // Bjella henger under halsen.
            b.legg(
                new T.TorusGeometry(0.225, 0.024, 6, 18),
                '#6b4630',
                0,
                1.3,
                0.82,
                0.95,
                0,
                0,
                [0.86, 1.18, 1.4]
            );
            b.ror(0.055, 0.1, 0.15, 9, '#e3b04c', 0, 0.98, 0.98);
            b.ror(0.104, 0.104, 0.022, 9, '#c98f35', 0, 0.91, 0.98);
            b.kule(0.034, '#7a5a2a', 0, 0.89, 0.98);
        },
        () => {
            b.mal(hode.geo(12, 13), (x, y, z, n) =>
                z > 1.4 ? toner('#f6c9b8', '#f0ab9b', (1.3 - y) * 5) : p(x, y, z, n)
            );
            // Stjernen i panna.
            b.mal(hode.flekk(0.33, 0, 0.13, 0.5, 2), () => fg(H));
            orer(b, [0.29, 1.56, 0.93], [0.15, 0.06, 0.035], [0, 0.35, -0.12], R, '#f3c3b0');
            oyne(b, 0.158, 1.53, 1.12, 0.044);
            neser(b, 0.062, 1.235, 1.565, 0.026, '#8f4a4a');
            b.mal(kule(1), () => fg(R), 0, 1.7, 0.94, 0, 0, 0, [0.1, 0.06, 0.09]);
            for (const s of [-1, 1])
                slange(
                    b,
                    [
                        [s * 0.09, 1.66, 0.92],
                        [s * 0.23, 1.71, 0.92],
                        [s * 0.31, 1.82, 0.97],
                        [s * 0.29, 1.95, 1.02],
                    ],
                    0.046,
                    0.01,
                    (_, y) => toner('#f4ead2', '#5b463c', (y - 1.82) * 9),
                    8,
                    7
                );
        }
    );
    return {
        kropp,
        hode,
        om,
        nakke,
        sete: 0,
        rygg: rygghoyde(kropp, 0),
        maal,
        mule: 0.62,
        panne: 0.24,
    };
};

/* ---------- villsvinet ---------- */
const villsvin = (b: MykBygg, del: Del): Rigg => {
    const R = '#6f5646',
        B = '#a98a6c',
        M = '#2f2524',
        p = pels(R, B, -0.55),
        kropp = new Kropp([
            [0.92, -0.78, 0.06, 0.08],
            [0.94, -0.69, 0.25, 0.25],
            [0.93, -0.42, 0.34, 0.34],
            [0.94, -0.02, 0.37, 0.39],
            [0.98, 0.3, 0.36, 0.45],
            [0.98, 0.56, 0.3, 0.41],
            [0.95, 0.74, 0.16, 0.24],
            [0.94, 0.8, 0.04, 0.08],
        ]),
        hode = new Kropp([
            [1.12, 0.62, 0.12, 0.14],
            [1.06, 0.78, 0.235, 0.27],
            [0.95, 0.99, 0.185, 0.205],
            [0.84, 1.2, 0.12, 0.13],
            [0.77, 1.37, 0.098, 0.1],
            [0.75, 1.43, 0.108, 0.108],
            [0.745, 1.46, 0.09, 0.09],
        ]),
        om: P3 = [0, 1.0, 0.56],
        nakke: P3 = [0, 1.1, 0.8],
        maal = {
            foran: { hofte: 0.66, kne: 0.33, z: 0.4 },
            bak: { hofte: 0.7, kne: 0.38, z: -0.48 },
        };
    b.mal(kropp.geo(17, 15), p);
    // Busta langs ryggen, høyest over bogen.
    for (let i = 0; i < 17; i++) {
        const z = 0.62 - i * 0.075,
            [, y] = kropp.punkt(kropp.ved(z), 0),
            h = 0.24 - 0.011 * i + 0.03 * Math.sin(i * 2.3);
        b.legg(
            new T.ConeGeometry(0.075, h, 4),
            i % 2 ? M : '#4a3a34',
            0.02 * Math.sin(i * 1.9),
            y + h * 0.3,
            z - 0.05,
            -0.75,
            0.7,
            0,
            [0.55, 1, 1]
        );
    }
    beina(
        b,
        del,
        maal,
        [0.2, 0.2],
        [
            [0.13, 0.068, 0.05],
            [0.17, 0.072, 0.052],
        ],
        (_, y) => toner(M, R, (y - 0.26) * 5),
        'klauv',
        '#241c1d',
        0.9
    );
    medHale(del, [0, 1.06, -0.74], 0.4, () => {
        slange(
            b,
            [
                [0, 1.06, -0.72],
                [0.02, 1.04, -0.86],
                [0.06, 0.9, -0.93],
                [0.02, 0.76, -0.92],
            ],
            0.026,
            0.013,
            R,
            8,
            5
        );
        klump(b, M, [0.01, 0.7, -0.92], [0.035, 0.085, 0.035], 0, 0, 0, 1);
    });
    medHals(
        del,
        om,
        nakke,
        () =>
            b.mal(
                new Kropp([
                    [0.98, 0.46, 0.29, 0.39],
                    [1.03, 0.66, 0.255, 0.32],
                    [1.03, 0.84, 0.2, 0.24],
                ]).geo(6, 13),
                p
            ),
        () => {
            b.mal(hode.geo(13, 13), (x, y, z, n) =>
                toner(p(x, y, z, n).getStyle(), '#c99a86', (z - 1.33) * 11)
            );
            // Trynet, flatt i enden.
            b.ror(0.1, 0.105, 0.04, 11, '#d9a18f', 0, 0.747, 1.465, Math.PI / 2);
            neser(b, 0.04, 0.755, 1.487, 0.022, '#4a2f30');
            for (const s of [-1, 1]) {
                klump(b, p, [s * 0.13, 0.93, 1.02], [0.1, 0.13, 0.16], 0.4);
                // Støttennene.
                slange(
                    b,
                    [
                        [s * 0.09, 0.74, 1.24],
                        [s * 0.155, 0.75, 1.28],
                        [s * 0.185, 0.85, 1.29],
                        [s * 0.165, 0.95, 1.26],
                    ],
                    0.03,
                    0.006,
                    '#fbf1da',
                    8,
                    6
                );
                b.legg(
                    new T.ConeGeometry(0.095, 0.24, 6, 2),
                    R,
                    s * 0.165,
                    1.34,
                    0.76,
                    -0.25,
                    0,
                    -s * 0.35,
                    [1, 1, 0.5]
                );
                b.legg(
                    new T.ConeGeometry(0.058, 0.16, 5),
                    '#c99a86',
                    s * 0.163,
                    1.32,
                    0.795,
                    -0.25,
                    0,
                    -s * 0.35,
                    [1, 1, 0.4]
                );
            }
            oyne(b, 0.165, 1.07, 1.02, 0.034, '#1d1417', 0.3);
            for (let i = 0; i < 5; i++)
                b.legg(
                    new T.ConeGeometry(0.05, 0.19, 4),
                    i % 2 ? M : '#4a3a34',
                    0,
                    1.31 - i * 0.035,
                    0.68 + i * 0.07,
                    -0.85,
                    0.7,
                    0,
                    [0.6, 1, 1]
                );
        }
    );
    return {
        kropp,
        hode,
        om,
        nakke,
        sete: -0.08,
        rygg: rygghoyde(kropp, -0.08),
        maal,
        mule: 0.6,
        panne: 0.26,
    };
};

/* ---------- geita og Bukkene Bruse ---------- */
type Geitestil = {
    lys: string;
    mork: string;
    ragg: string;
    /** Hornene: hvor tykke de er, og punktene på den ene sida. */
    horn: number;
    bue: P3[];
    hornfarge: [string, string];
    skjegg: number;
    bjelle?: true;
};
const GEITEHORN: P3[] = [
    [0.06, 1.8, 0.68],
    [0.1, 2.02, 0.6],
    [0.17, 2.14, 0.38],
    [0.25, 2.1, 0.13],
    [0.31, 1.93, -0.03],
];
const GEITER: Record<'geit' | Bukkeslag, Geitestil> = {
    geit: {
        lys: '#fbf6ee',
        mork: '#d3c8c2',
        ragg: '#ece3da',
        horn: 0.066,
        bue: GEITEHORN,
        hornfarge: ['#8b7a70', '#5a4a48'],
        skjegg: 1,
    },
    // Lillebukken har bare to små knotter.
    kje: {
        lys: '#fff4e0',
        mork: '#e2b98a',
        ragg: '#f3d9b4',
        horn: 0.055,
        bue: [
            [0.07, 1.78, 0.68],
            [0.1, 1.9, 0.64],
            [0.13, 1.98, 0.56],
        ],
        hornfarge: ['#e8d8b8', '#c9ac84'],
        skjegg: 0.35,
    },
    bukk: {
        lys: '#b8743f',
        mork: '#7a4526',
        ragg: '#8d5430',
        horn: 0.085,
        bue: [
            [0.07, 1.78, 0.68],
            [0.16, 2.08, 0.62],
            [0.34, 2.3, 0.4],
            [0.52, 2.34, 0.1],
            [0.62, 2.2, -0.12],
        ],
        hornfarge: ['#e6cfa0', '#a07a4a'],
        skjegg: 1.15,
    },
    // Store Bukken Bruse: horn som ruller seg helt rundt.
    bruse: {
        lys: '#8a7fa6',
        mork: '#544a6b',
        ragg: '#6d6288',
        horn: 0.14,
        bue: [
            [0.08, 1.76, 0.7],
            [0.2, 2.06, 0.56],
            [0.42, 2.12, 0.22],
            [0.58, 1.86, 0.02],
            [0.62, 1.54, 0.14],
            [0.6, 1.42, 0.46],
            [0.68, 1.56, 0.7],
        ],
        hornfarge: ['#f0dcae', '#a8834e'],
        skjegg: 1.5,
        bjelle: true,
    },
};
const geita =
    (slag: keyof typeof GEITER) =>
    (b: MykBygg, del: Del): Rigg => {
        const stil = GEITER[slag],
            H = stil.lys,
            S = stil.mork,
            p = pels(H, S, -0.5),
            kropp = new Kropp([
                [1.0, -0.72, 0.05, 0.07],
                [1.03, -0.63, 0.23, 0.24],
                [1.02, -0.4, 0.31, 0.32],
                [0.98, 0, 0.325, 0.325, 1.1],
                [1.0, 0.3, 0.3, 0.35],
                [1.03, 0.52, 0.22, 0.31],
                [1.04, 0.64, 0.05, 0.1],
            ]),
            hode = new Kropp([
                [1.71, 0.6, 0.07, 0.08],
                [1.68, 0.71, 0.135, 0.135],
                [1.57, 0.87, 0.11, 0.115],
                [1.46, 1.02, 0.078, 0.08],
                [1.4, 1.1, 0.062, 0.058],
                [1.385, 1.13, 0.02, 0.02],
            ]),
            om: P3 = [0, 1.08, 0.42],
            nakke: P3 = [0, 1.64, 0.68],
            maal = {
                foran: { hofte: 0.84, kne: 0.45, z: 0.36 },
                bak: { hofte: 0.88, kne: 0.5, z: -0.44 },
            };
        b.mal(kropp.geo(16, 15), p);
        // Lang ragg som henger under magen, i to rader.
        for (const s of [-1, 1])
            for (let i = 0; i < 12; i++) {
                const z = -0.52 + i * 0.09,
                    l = 0.32 + 0.05 * Math.sin(i * 2.1);
                b.legg(
                    new T.ConeGeometry(0.075, l, 5),
                    i % 2 ? stil.ragg : H,
                    s * 0.245,
                    0.72 - l * 0.22,
                    z,
                    Math.PI + 0.05 * Math.sin(i),
                    0,
                    -s * 0.1,
                    [0.7, 1, 1]
                );
            }
        beina(
            b,
            del,
            maal,
            [0.16, 0.17],
            [
                [0.115, 0.063, 0.05],
                [0.155, 0.068, 0.052],
            ],
            (_, y) => toner(slag === 'geit' ? '#cbbcb4' : S, H, y * 2.2),
            'klauv',
            '#3c3136',
            0.95
        );
        medHale(del, [0, 1.2, -0.66], 0.24, () =>
            klump(b, H, [0, 1.3, -0.72], [0.06, 0.13, 0.05], -0.5)
        );
        medHals(
            del,
            om,
            nakke,
            () => {
                b.mal(
                    new Kropp([
                        [1.0, 0.33, 0.2, 0.31],
                        [1.28, 0.54, 0.145, 0.22],
                        [1.52, 0.65, 0.115, 0.15],
                        [1.65, 0.7, 0.06, 0.08],
                    ]).geo(8, 12),
                    p
                );
                for (let i = 0; i < 5; i++)
                    b.kjegle(
                        0.06,
                        0.24,
                        5,
                        i % 2 ? stil.ragg : H,
                        0,
                        1.0 + i * 0.075,
                        0.66 + 0.02 * i,
                        Math.PI - 0.35
                    );
            },
            () => {
                b.mal(hode.geo(11, 12), (x, y, z, n) =>
                    toner(
                        p(x, y, z, n).getStyle(),
                        slag === 'bruse' ? '#8f8396' : '#e3b7ab',
                        (z - 1.02) * 9
                    )
                );
                orer(
                    b,
                    [0.22, 1.66, 0.62],
                    [0.13, 0.045, 0.03],
                    [0, 0.35, -0.22],
                    stil.ragg,
                    '#eac3b5'
                );
                oyne(b, 0.118, 1.68, 0.8, 0.036);
                neser(b, 0.035, 1.425, 1.11, 0.014, '#8a5a56');
                // Skjegget.
                b.mal(
                    new Kropp([
                        [1.42, 0.96, 0.03, 0.04],
                        [1.42 - 0.1 * stil.skjegg, 0.97, 0.05, 0.05],
                        [1.42 - 0.22 * stil.skjegg, 0.95, 0.04, 0.035],
                        [1.42 - 0.34 * stil.skjegg, 0.91, 0.008, 0.008],
                    ]).geo(6, 7),
                    () => fg(slag === 'bruse' ? '#d9d2e6' : '#efe6dc')
                );
                if (stil.bjelle) {
                    // Den svære bjella. Du hører ham komme.
                    b.mal(kule(2), () => fg('#e8b23c'), 0, 0.98, 0.94, 0, 0, 0, [0.15, 0.17, 0.15]);
                    b.mal(kule(1), () => fg('#7a4a1c'), 0, 0.82, 0.95, 0, 0, 0, 0.05);
                }
                // Store horn i en bue bakover, med ringer.
                for (const s of [-1, 1])
                    slange(
                        b,
                        stil.bue.map(([x, y, z]): P3 => [s * x, y, z]),
                        stil.horn,
                        stil.horn * 0.2,
                        (_, y, z) =>
                            toner(...stil.hornfarge, 0.5 + 0.5 * Math.sin(z * 46 + y * 30)),
                        18,
                        7
                    );
            }
        );
        return {
            kropp,
            hode,
            om,
            nakke,
            sete: -0.04,
            rygg: rygghoyde(kropp, -0.04),
            maal,
            mule: 0.6,
            panne: 0.24,
        };
    };

/* ---------- elgen ---------- */
const elg = (b: MykBygg, del: Del): Rigg => {
    const R = '#5d4335',
        B = '#8b6c55',
        L = '#c9b7a0',
        p = pels(R, B, -0.6),
        kropp = new Kropp([
            [1.36, -0.82, 0.05, 0.08],
            [1.38, -0.73, 0.25, 0.27],
            [1.36, -0.45, 0.33, 0.34],
            [1.34, -0.05, 0.335, 0.36, 1.12],
            [1.42, 0.3, 0.33, 0.45],
            [1.45, 0.52, 0.29, 0.43],
            [1.42, 0.7, 0.18, 0.28],
            [1.41, 0.77, 0.04, 0.08],
        ]),
        hode = new Kropp([
            [1.87, 0.92, 0.09, 0.09],
            [1.85, 1.03, 0.15, 0.15],
            [1.72, 1.25, 0.125, 0.14],
            [1.56, 1.48, 0.112, 0.125],
            [1.43, 1.64, 0.125, 0.13],
            [1.34, 1.73, 0.105, 0.09],
            [1.31, 1.76, 0.03, 0.03],
        ]),
        om: P3 = [0, 1.45, 0.56],
        nakke: P3 = [0, 1.82, 1.0],
        maal = {
            foran: { hofte: 1.16, kne: 0.62, z: 0.46 },
            bak: { hofte: 1.18, kne: 0.68, z: -0.52 },
        };
    b.mal(kropp.geo(17, 15), p);
    beina(
        b,
        del,
        maal,
        [0.18, 0.18],
        [
            [0.13, 0.068, 0.05],
            [0.18, 0.074, 0.052],
        ],
        (_, y) => toner(L, R, (y - 0.62) * 4),
        'klauv',
        '#2b2122',
        1.05
    );
    medHale(del, [0, 1.52, -0.78], 0.2, () => klump(b, R, [0, 1.46, -0.84], [0.05, 0.12, 0.05]));
    medHals(
        del,
        om,
        nakke,
        () => {
            b.mal(
                new Kropp([
                    [1.42, 0.42, 0.26, 0.4],
                    [1.6, 0.74, 0.19, 0.28],
                    [1.76, 0.94, 0.14, 0.18],
                    [1.84, 1.05, 0.07, 0.09],
                ]).geo(8, 13),
                p
            );
            // Skjegget under halsen.
            b.mal(
                new Kropp([
                    [1.55, 1.05, 0.05, 0.07],
                    [1.38, 1.08, 0.045, 0.055],
                    [1.2, 1.06, 0.01, 0.01],
                ]).geo(5, 7),
                () => fg('#4a342b')
            );
        },
        () => {
            b.mal(hode.geo(13, 12), (x, y, z, n) =>
                toner(p(x, y, z, n).getStyle(), '#a58a74', (z - 1.5) * 4)
            );
            orer(b, [0.24, 1.98, 0.92], [0.055, 0.15, 0.035], [-0.1, 0.2, 0.95], R, '#c9a890');
            oyne(b, 0.137, 1.82, 1.15, 0.036);
            neser(b, 0.075, 1.4, 1.735, 0.026, '#3a2b2a');
            // Geviret: brede skuffer med tagger ytterst.
            for (const s of [-1, 1]) {
                const H = (_: number, y: number) => toner('#b99a72', '#f0e0c0', (y - 1.95) * 2.4);
                slange(
                    b,
                    [
                        [s * 0.09, 1.96, 1.0],
                        [s * 0.25, 2.03, 0.98],
                        [s * 0.42, 2.06, 0.93],
                    ],
                    0.05,
                    0.044,
                    H,
                    5,
                    7
                );
                b.mal(
                    kule(3),
                    H,
                    s * 0.68,
                    2.17,
                    0.84,
                    -0.42,
                    s * 0.25,
                    s * 0.42,
                    [0.33, 0.045, 0.25]
                );
                for (let i = 0; i < 7; i++) {
                    const v = -0.95 + i * 0.36,
                        x = 0.68 + Math.cos(v) * 0.27,
                        z = 0.84 - Math.sin(v) * 0.24,
                        y = 2.17 + Math.cos(v) * 0.12 - Math.sin(v) * -0.1;
                    slange(
                        b,
                        [
                            [s * x, y, z],
                            [s * (x + Math.cos(v) * 0.13), y + 0.09, z - Math.sin(v) * 0.13],
                            [s * (x + Math.cos(v) * 0.17), y + 0.23, z - Math.sin(v) * 0.17],
                        ],
                        0.038,
                        0.008,
                        H,
                        4,
                        5
                    );
                }
                for (const [z, l] of [
                    [1.13, 0.24],
                    [1.18, 0.17],
                ])
                    slange(
                        b,
                        [
                            [s * 0.36, 2.06, 0.95],
                            [s * (0.4 + (l - 0.17)), 2.1, z],
                            [s * 0.42, 2.12 + l, z + 0.08],
                        ],
                        0.036,
                        0.008,
                        H,
                        5,
                        5
                    );
            }
        }
    );
    return {
        kropp,
        hode,
        om,
        nakke,
        sete: -0.12,
        rygg: rygghoyde(kropp, -0.12),
        maal,
        mule: 0.6,
        panne: 0.24,
    };
};

/* ---------- reven og jerven ---------- */
const storrev = (b: MykBygg, del: Del): Rigg => {
    const R = '#dc6a2a',
        H = '#fff6e6',
        M = '#33222a',
        p = pels(R, '#f3a765', -0.6),
        kropp = new Kropp([
            [0.96, -0.74, 0.04, 0.06],
            [0.98, -0.65, 0.19, 0.21],
            [0.96, -0.42, 0.265, 0.28],
            [0.94, -0.02, 0.255, 0.265],
            [0.96, 0.3, 0.265, 0.33],
            [0.99, 0.52, 0.2, 0.28],
            [1.0, 0.64, 0.04, 0.08],
        ]),
        hode = new Kropp([
            [1.44, 0.6, 0.1, 0.1],
            [1.45, 0.73, 0.215, 0.185],
            [1.4, 0.88, 0.18, 0.155],
            [1.32, 1.04, 0.092, 0.092],
            [1.28, 1.2, 0.058, 0.06],
            [1.27, 1.27, 0.03, 0.035],
        ]),
        om: P3 = [0, 1.05, 0.44],
        nakke: P3 = [0, 1.42, 0.74],
        maal = {
            foran: { hofte: 0.8, kne: 0.42, z: 0.36 },
            bak: { hofte: 0.84, kne: 0.47, z: -0.46 },
        };
    b.mal(kropp.geo(16, 15), p);
    beina(
        b,
        del,
        maal,
        [0.145, 0.15],
        [
            [0.11, 0.056, 0.045],
            [0.155, 0.062, 0.047],
        ],
        (_, y) => toner(M, R, (y - 0.36) * 6),
        'pote',
        M,
        0.9
    );
    medHale(del, [0, 1.04, -0.68], 1.35, () =>
        b.mal(
            new Kropp([
                [1.04, -0.64, 0.05, 0.05],
                [1.0, -0.86, 0.12, 0.125],
                [0.93, -1.16, 0.205, 0.215],
                [0.94, -1.5, 0.225, 0.235],
                [1.05, -1.82, 0.165, 0.175],
                [1.19, -2.05, 0.02, 0.02],
            ]).geo(14, 13),
            (_, __, z, n) =>
                z < -1.68 ? fg(H) : toner('#f3a765', R, (n + 0.75) * 1.3 + (z + 1.2) * 0.12)
        )
    );
    medHals(
        del,
        om,
        nakke,
        () => {
            b.mal(
                new Kropp([
                    [0.98, 0.36, 0.215, 0.31],
                    [1.17, 0.56, 0.185, 0.25],
                    [1.34, 0.68, 0.155, 0.185],
                    [1.43, 0.74, 0.08, 0.1],
                ]).geo(8, 13),
                p
            );
            // Hvit bringe med dusker.
            klump(b, H, [0, 1.08, 0.64], [0.165, 0.25, 0.13], -0.55, 0, 0, 3);
            for (let i = 0; i < 5; i++)
                b.kjegle(
                    0.065,
                    0.2,
                    5,
                    H,
                    (i - 2) * 0.06,
                    0.89 + Math.abs(i - 2) * 0.035,
                    0.69 - Math.abs(i - 2) * 0.02,
                    Math.PI - 0.5
                );
        },
        () => {
            b.mal(hode.geo(12, 14), p);
            for (const s of [-1, 1]) {
                klump(b, H, [s * 0.115, 1.365, 0.9], [0.095, 0.085, 0.15], 0.1, s * 0.5);
                // Kinndusker.
                for (const [y, l] of [
                    [1.4, 0.17],
                    [1.33, 0.15],
                ])
                    b.legg(
                        new T.ConeGeometry(0.055, l, 5),
                        H,
                        s * 0.225,
                        y,
                        0.76,
                        0.3,
                        0,
                        -s * 1.95,
                        [1, 1, 0.6]
                    );
                b.mal(
                    new T.ConeGeometry(0.1, 0.3, 7, 3),
                    (_, y) => toner(R, M, (y - 1.72) * 9),
                    s * 0.13,
                    1.7,
                    0.7,
                    -0.12,
                    0,
                    -s * 0.2,
                    [1, 1, 0.5]
                );
                b.kjegle(0.06, 0.2, 6, '#ffe0c8', s * 0.127, 1.675, 0.745, -0.12, 0, -s * 0.2);
            }
            klump(b, pels(R, H, 0.1), [0, 1.315, 1.11], [0.068, 0.058, 0.17], 0.12);
            klump(b, M, [0, 1.325, 1.285], [0.036, 0.03, 0.028], 0, 0, 0, 1);
            oyne(b, 0.132, 1.475, 0.945, 0.036, '#2a1a12', 0.25);
        }
    );
    return {
        kropp,
        hode,
        om,
        nakke,
        sete: -0.06,
        rygg: rygghoyde(kropp, -0.06),
        maal,
        mule: 0.62,
        panne: 0.3,
    };
};
const jerv = (b: MykBygg, del: Del): Rigg => {
    const R = '#43302a',
        G = '#dcae70',
        M = '#1f1718',
        p = pels(R, '#33241f', -0.6),
        kropp = new Kropp([
            [0.84, -0.8, 0.05, 0.07],
            [0.88, -0.71, 0.24, 0.23],
            [0.9, -0.42, 0.33, 0.32],
            [0.88, -0.02, 0.33, 0.31],
            [0.87, 0.32, 0.31, 0.33],
            [0.88, 0.58, 0.23, 0.26],
            [0.88, 0.7, 0.04, 0.08],
        ]),
        hode = new Kropp([
            [1.16, 0.62, 0.13, 0.12],
            [1.17, 0.77, 0.225, 0.195],
            [1.12, 0.94, 0.19, 0.165],
            [1.04, 1.1, 0.115, 0.108],
            [1.0, 1.22, 0.08, 0.075],
            [0.99, 1.27, 0.035, 0.035],
        ]),
        om: P3 = [0, 0.96, 0.46],
        nakke: P3 = [0, 1.15, 0.76],
        maal = {
            foran: { hofte: 0.68, kne: 0.35, z: 0.38 },
            bak: { hofte: 0.7, kne: 0.39, z: -0.5 },
        };
    b.mal(kropp.geo(16, 15), p);
    // Det gylne båndet langs sidene, som møtes over halen.
    for (const s of [-1, 1])
        b.mal(
            kropp.flate(
                0.06,
                0.84,
                s * 0.78,
                s * 1.5,
                (_, v) => 0.012 + 0.014 * Math.sin(v * Math.PI),
                14,
                4,
                (u) => 0.35 + 0.65 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.6
            ),
            (_, y) => toner('#c08d52', G, (y - 0.85) * 6)
        );
    beina(
        b,
        del,
        maal,
        [0.19, 0.19],
        [
            [0.135, 0.082, 0.07],
            [0.17, 0.086, 0.072],
        ],
        (_, y) => toner(M, R, (y - 0.2) * 4),
        'pote',
        M,
        1.05
    );
    medHale(del, [0, 0.98, -0.74], 0.9, () =>
        b.mal(
            new Kropp([
                [0.98, -0.7, 0.06, 0.06],
                [0.98, -0.9, 0.14, 0.14],
                [0.92, -1.18, 0.18, 0.185],
                [0.82, -1.44, 0.14, 0.15],
                [0.72, -1.6, 0.02, 0.02],
            ]).geo(12, 12),
            (_, __, z, n) => toner(R, M, (-z - 1.1) * 2.4 - n * 0.2)
        )
    );
    medHals(
        del,
        om,
        nakke,
        () => {
            b.mal(
                new Kropp([
                    [0.89, 0.38, 0.26, 0.29],
                    [1.03, 0.58, 0.225, 0.24],
                    [1.13, 0.74, 0.18, 0.18],
                ]).geo(7, 13),
                p
            );
            b.mal(kule(2), () => fg(G), 0, 0.93, 0.68, -0.4, 0, 0, [0.12, 0.13, 0.06]);
        },
        () => {
            b.mal(hode.geo(12, 13), p);
            // Lys panne og mørk maske rundt øynene.
            b.mal(hode.flate(0.08, 0.42, -1.25, 1.25, 0.013, 8, 12), (x) =>
                toner(G, '#8f6844', Math.abs(x) * 3.4)
            );
            b.mal(hode.flate(0.38, 0.55, -1.5, 1.5, 0.017, 5, 12), () => fg(M));
            for (const s of [-1, 1]) {
                klump(b, R, [s * 0.185, 1.34, 0.72], [0.075, 0.075, 0.04], 0, s * 0.3);
                klump(b, '#8f6844', [s * 0.183, 1.335, 0.75], [0.048, 0.05, 0.025], 0, s * 0.3);
                b.kule(0.017, '#fff0c0', s * 0.155, 1.18, 1.012, 0, 0, 0, 1, 0);
                b.legg(
                    new T.ConeGeometry(0.013, 0.06, 4),
                    '#fbf1da',
                    s * 0.045,
                    0.93,
                    1.2,
                    Math.PI
                );
            }
            oyne(b, 0.135, 1.165, 1.005, 0.034, '#0f0a0c', 0.3);
            klump(b, M, [0, 1.03, 1.255], [0.042, 0.034, 0.03], 0, 0, 0, 1);
        }
    );
    return {
        kropp,
        hode,
        om,
        nakke,
        sete: -0.08,
        rygg: rygghoyde(kropp, -0.08),
        maal,
        mule: 0.62,
        panne: 0.27,
    };
};

/* ---------- bjørnene ---------- */
const bjorn = (b: MykBygg, del: Del, is: boolean): Rigg => {
    const R = is ? '#f4f8fb' : '#7d5236',
        B = is ? '#c3d6e4' : '#5a3a29',
        S = is ? '#dfe9ef' : '#c1966a',
        M = is ? '#2a2c3a' : '#241a1a',
        p = pels(R, B, -0.5),
        n = is ? 1 : 0,
        kropp = new Kropp([
            [1.0, -0.92, 0.09, 0.1],
            [1.03, -0.82, 0.33, 0.33],
            [1.03, -0.5, 0.44, 0.43],
            [0.99, -0.05, 0.45, 0.44, 1.05],
            [1.05, 0.34, 0.43, 0.49 - n * 0.03],
            [1.05, 0.63, 0.33, 0.41],
            [1.02, 0.79, 0.08, 0.13],
        ]),
        y = 0.06 * n,
        z = 0.16 * n,
        hode = new Kropp([
            [1.3 + y, 0.7 + z, 0.17, 0.17],
            [1.32 + y, 0.88 + z, 0.27 - n * 0.03, 0.25 - n * 0.025],
            [1.26 + y, 1.07 + z, 0.23 - n * 0.025, 0.2 - n * 0.015],
            [1.17 + y, 1.23 + z, 0.135, 0.13],
            [1.13 + y, 1.38 + z, 0.108, 0.1],
            [1.12 + y, 1.44 + z, 0.05, 0.05],
        ]),
        om: P3 = [0, 1.12, 0.52],
        nakke: P3 = [0, 1.3 + y, 0.88 + z],
        maal = {
            foran: { hofte: 0.82, kne: 0.42, z: 0.46 },
            bak: { hofte: 0.8, kne: 0.42, z: -0.56 },
        };
    b.mal(kropp.geo(17, 17), p);
    beina(
        b,
        del,
        maal,
        [0.25, 0.25],
        [
            [0.185, 0.128, 0.115],
            [0.21, 0.134, 0.118],
        ],
        (_, yy) => toner(B, R, (yy - 0.1) * 1.6),
        'pote',
        is ? '#e7eff5' : '#4a2f24',
        1.35
    );
    medHale(del, [0, 1.12, -0.88], 0.2, () => klump(b, p, [0, 1.12, -0.92], [0.09, 0.09, 0.1]));
    medHals(
        del,
        om,
        nakke,
        () =>
            b.mal(
                new Kropp([
                    [1.04, 0.42, 0.37, 0.43],
                    [1.17 + y * 0.6, 0.7 + z * 0.4, 0.29, 0.32],
                    [1.28 + y, 0.88 + z, 0.22, 0.225],
                ]).geo(7, 15),
                p
            ),
        () => {
            b.mal(hode.geo(12, 15), (a, c, d, e) =>
                toner(p(a, c, d, e).getStyle(), S, (d - 1.16 - z) * 7)
            );
            for (const s of [-1, 1]) {
                klump(b, p, [s * 0.205, 1.53 + y, 0.8 + z], [0.1, 0.1, 0.055], 0, s * 0.25);
                klump(b, S, [s * 0.203, 1.525 + y, 0.838 + z], [0.063, 0.065, 0.035], 0, s * 0.25);
                klump(b, p, [s * 0.17, 1.2 + y, 0.96 + z], [0.12, 0.13, 0.15]);
            }
            klump(b, M, [0, 1.165 + y, 1.435 + z], [0.058, 0.042, 0.038], 0, 0, 0, 2);
            b.kule(0.016, '#ffffff', 0.018, 1.19 + y, 1.462 + z, 0, 0, 0, [1.3, 0.7, 0.5], 0);
            slange(
                b,
                [
                    [-0.07, 1.075 + y, 1.37 + z],
                    [0, 1.095 + y, 1.43 + z],
                    [0.07, 1.075 + y, 1.37 + z],
                ],
                0.008,
                0.008,
                M,
                5,
                4
            );
            oyne(b, 0.14, 1.34 + y, 1.12 + z, 0.036, M, 0.25);
        }
    );
    return {
        kropp,
        hode,
        om,
        nakke,
        sete: -0.08,
        rygg: rygghoyde(kropp, -0.08),
        maal,
        mule: 0.64,
        panne: 0.28,
    };
};

/* ---------- hjortene ---------- */
type Hjortefarger = {
    rygg: string;
    buk: string;
    bein: string;
    hals: string;
    gevir: string | null;
    hov: string;
    mule: string;
    ore: string;
    oye: string;
    /** Hvor stort geviret er. */
    stort: number;
};
const HJORTER: Record<'hjort' | 'hind' | 'hvit' | 'stjerne', Hjortefarger> = {
    hjort: {
        rygg: '#9a5f38',
        buk: '#f0d9b4',
        bein: '#4c3128',
        hals: '#7f4c2e',
        gevir: '#e8d2ab',
        hov: '#2b1c1a',
        mule: '#2b1c1a',
        ore: '#f2c9b0',
        oye: '#1d1417',
        stort: 0.86,
    },
    hind: {
        rygg: '#b87c4a',
        buk: '#f6e3c2',
        bein: '#5a3b2e',
        hals: '#b87c4a',
        gevir: null,
        hov: '#2b1c1a',
        mule: '#2b1c1a',
        ore: '#f2c9b0',
        oye: '#1d1417',
        stort: 0,
    },
    hvit: {
        rygg: '#fdfbf4',
        buk: '#d8dfee',
        bein: '#cfd6e6',
        hals: '#ffffff',
        gevir: '#f0c24e',
        hov: '#d9a93e',
        mule: '#c79a98',
        ore: '#f3cfc8',
        oye: '#33405f',
        stort: 1.12,
    },
    stjerne: {
        rygg: '#3b3a94',
        buk: '#a48cf0',
        bein: '#a9b4ff',
        hals: '#4a43a6',
        gevir: '*#a9e6ff',
        hov: '*#bdf0ff',
        mule: '#27245c',
        ore: '#c3aaff',
        oye: '*#e2f8ff',
        stort: 1.2,
    },
};
const hjort = (b: MykBygg, del: Del, slag: keyof typeof HJORTER): Rigg => {
    const F = HJORTER[slag],
        p = pels(F.rygg, F.buk, -0.4),
        stjerne = slag === 'stjerne',
        kropp = new Kropp([
            [1.2, -0.8, 0.04, 0.06],
            [1.23, -0.7, 0.21, 0.24],
            [1.21, -0.44, 0.295, 0.315],
            [1.17, -0.05, 0.285, 0.31, 1.06],
            [1.2, 0.28, 0.275, 0.36],
            [1.24, 0.52, 0.2, 0.29],
            [1.26, 0.64, 0.05, 0.1],
        ]),
        hode = new Kropp([
            [2.05, 0.74, 0.07, 0.07],
            [2.03, 0.84, 0.128, 0.128],
            [1.94, 1.0, 0.104, 0.108],
            [1.84, 1.17, 0.07, 0.075],
            [1.78, 1.27, 0.06, 0.06],
            [1.765, 1.305, 0.022, 0.022],
        ]),
        om: P3 = [0, 1.3, 0.44],
        nakke: P3 = [0, 1.98, 0.82],
        maal = {
            foran: { hofte: 1.02, kne: 0.55, z: 0.38 },
            bak: { hofte: 1.05, kne: 0.6, z: -0.5 },
        };
    b.mal(kropp.geo(17, 15), p);
    if (slag === 'hind')
        for (let i = 0; i < 26; i++)
            b.kule(
                0.026,
                '#fdf0d4',
                ...kropp.punkt(
                    0.18 + (i % 13) * 0.052,
                    (i < 13 ? 1 : -1) * (0.55 + 0.35 * ((i * 7) % 3)),
                    0
                ),
                0,
                0,
                0,
                [0.6, 1, 1.2],
                0
            );
    if (stjerne) {
        // Stjernehimmelen på pelsen: små og store lys, og tåka som går over ryggen.
        b.mal(kropp.flate(0.12, 0.9, -0.62, 0.62, 0.005, 14, 6), (x, _, z) =>
            toner(
                '#5a4fc0',
                '#b07ae0',
                0.5 + 0.5 * Math.sin(z * 9 + x * 14) * Math.cos(x * 9 - z * 4)
            )
        );
        for (let i = 0; i < 46; i++) {
            const u = 0.13 + tilf() * 0.74,
                a = (tilf() - 0.5) * 4.6,
                s = 0.013 + 0.03 * tilf() ** 3;
            b.legg(
                new T.OctahedronGeometry(s, 0),
                i % 3 ? '*#dff4ff' : '*#ffe9b0',
                ...kropp.punkt(u, a, 0.006),
                0,
                0,
                0,
                [1, 1.5, 1]
            );
        }
    }
    klump(b, F.buk, [0, 1.2, -0.72], [0.17, 0.21, 0.1]);
    beina(
        b,
        del,
        maal,
        [0.145, 0.15],
        [
            [0.105, 0.054, 0.04],
            [0.15, 0.06, 0.042],
        ],
        (_, y) => toner(F.bein, F.rygg, (y - 0.3) * 2),
        'klauv',
        F.hov.startsWith('*') ? '#9fd8ff' : F.hov,
        0.92
    );
    if (stjerne)
        for (const [ledd, q, x] of [
            [K.fv, maal.foran, 0.145],
            [K.fh, maal.foran, -0.145],
            [K.bv, maal.bak, 0.15],
            [K.bh, maal.bak, -0.15],
        ] as const)
            del(
                ledd,
                [x, q.hofte, q.z],
                () =>
                    b.legg(
                        new T.TorusGeometry(0.058, 0.014, 5, 12),
                        '*#bdf0ff',
                        x,
                        0.17,
                        q.z - (q === maal.bak ? 0.045 : 0),
                        Math.PI / 2
                    ),
                () => 1,
                [q.kne, q.z]
            );
    medHale(del, [0, 1.36, -0.74], stjerne ? 0.8 : 0.26, () => {
        if (!stjerne)
            return void klump(
                b,
                pels(F.rygg, F.buk, -0.1),
                [0, 1.3, -0.82],
                [0.065, 0.16, 0.06],
                0.45
            );
        b.mal(
            new Kropp([
                [1.36, -0.72, 0.03, 0.03],
                [1.32, -0.9, 0.08, 0.09],
                [1.1, -1.1, 0.12, 0.12],
                [0.86, -1.2, 0.09, 0.09],
                [0.66, -1.26, 0.01, 0.01],
            ]).geo(10, 9),
            (_, y) => toner('#a99cff', '#3a3488', (y - 0.8) * 2)
        );
        for (let i = 0; i < 9; i++)
            b.legg(
                new T.OctahedronGeometry(0.018, 0),
                '*#dff4ff',
                (tilf() - 0.5) * 0.18,
                0.75 + i * 0.06,
                -1.24 + i * 0.03
            );
    });
    medHals(
        del,
        om,
        nakke,
        () => {
            b.mal(
                new Kropp([
                    [1.22, 0.34, 0.2, 0.32],
                    [1.5, 0.58, F.gevir ? 0.15 : 0.13, F.gevir ? 0.235 : 0.2],
                    [1.8, 0.75, F.gevir ? 0.11 : 0.1, 0.155],
                    [1.99, 0.83, 0.085, 0.105],
                    [2.04, 0.86, 0.04, 0.05],
                ]).geo(10, 12),
                pels(F.hals, F.buk, -0.55)
            );
            // Lang ragg foran på halsen.
            if (F.gevir)
                for (let i = 0; i < 6; i++)
                    b.kjegle(
                        0.062,
                        0.22,
                        5,
                        i % 2 ? F.hals : F.rygg,
                        0,
                        1.2 + i * 0.085,
                        0.72 + i * 0.022,
                        Math.PI - 0.4
                    );
        },
        () => {
            b.mal(hode.geo(12, 12), (x, y, z, n) =>
                toner(p(x, y, z, n).getStyle(), F.mule, (z - 1.21) * 9)
            );
            orer(b, [0.215, 2.09, 0.74], [0.052, 0.15, 0.03], [-0.15, 0.2, 1.0], F.rygg, F.ore);
            if (stjerne)
                for (const s of [-1, 1]) {
                    b.mal(
                        kule(2),
                        () => fg('#1c1a44'),
                        s * 0.112,
                        2.01,
                        0.95,
                        0,
                        0,
                        0,
                        [0.03, 0.05, 0.045]
                    );
                    b.legg(
                        new T.IcosahedronGeometry(0.03, 1),
                        '*#e2f8ff',
                        s * 0.124,
                        2.012,
                        0.958,
                        0,
                        0,
                        0,
                        [0.6, 1.1, 1]
                    );
                }
            else oyne(b, 0.112, 2.01, 0.95, 0.038, F.oye);
            neser(b, 0.028, 1.8, 1.3, 0.013, '#1d1417');
            // En stjerne i panna på de to sjeldne.
            if (stjerne || slag === 'hvit')
                b.legg(
                    new T.OctahedronGeometry(0.05, 0),
                    stjerne ? '*#ffffff' : '#f0c24e',
                    0,
                    2.1,
                    0.99,
                    0.5,
                    0,
                    0,
                    [0.8, 1.35, 0.35]
                );
            if (!F.gevir) return;
            const G = F.stort;
            for (const s of [-1, 1]) {
                const o = (x: number, y: number, z: number): P3 => [
                    s * x * G,
                    2.13 + (y - 2.13) * G,
                    0.8 + (z - 0.8) * G,
                ];
                slange(
                    b,
                    [
                        o(0.07, 2.12, 0.8),
                        o(0.26, 2.36, 0.64),
                        o(0.46, 2.68, 0.58),
                        o(0.44, 2.98, 0.68),
                        o(0.3, 3.18, 0.86),
                    ],
                    0.05,
                    0.014,
                    F.gevir,
                    14,
                    7
                );
                for (const [x, y, z, u, v, w] of [
                    [0.13, 2.2, 0.74, 0.17, 2.42, 1.06],
                    [0.29, 2.41, 0.62, 0.42, 2.58, 0.92],
                    [0.42, 2.6, 0.59, 0.66, 2.82, 0.6],
                    [0.47, 2.78, 0.6, 0.68, 3.04, 0.5],
                    [0.44, 2.95, 0.67, 0.56, 3.24, 0.66],
                ])
                    slange(
                        b,
                        [
                            o(x, y, z),
                            o((x + u) * 0.51, (y + v) / 2 - 0.04, (z + w) / 2 + 0.02),
                            o(u, v, w),
                        ],
                        0.034,
                        0.009,
                        F.gevir,
                        6,
                        5
                    );
            }
        }
    );
    return {
        kropp,
        hode,
        om,
        nakke,
        sete: -0.06,
        rygg: rygghoyde(kropp, -0.06),
        maal,
        mule: 0.62,
        panne: 0.26,
    };
};

/* ---------- ildværen ---------- */
const ildvaer = (b: MykBygg, del: Del): Rigg => {
    const K1 = '#4b3a42',
        K2 = '#2a2028',
        GLO1 = '#ff7a2a',
        ull: Farge = (x, y, z, n) => {
            // Under ullkrøllene gløder det.
            const v = Math.sin(x * 13 + z * 9) * Math.sin(y * 15 - z * 7);
            return v > 0.62 ? toner(GLO1, '#ffc25a', (v - 0.62) * 3) : toner(K2, K1, n * 0.7 + 0.5);
        },
        kropp = new Kropp([
            [0.98, -0.74, 0.08, 0.1],
            [1.0, -0.64, 0.29, 0.28],
            [0.99, -0.36, 0.38, 0.37],
            [0.96, 0, 0.385, 0.38],
            [0.98, 0.32, 0.36, 0.39],
            [1.0, 0.54, 0.26, 0.32],
            [1.0, 0.66, 0.06, 0.1],
        ]),
        hode = new Kropp([
            [1.55, 0.6, 0.1, 0.1],
            [1.53, 0.72, 0.155, 0.16],
            [1.42, 0.9, 0.125, 0.135],
            [1.29, 1.06, 0.09, 0.098],
            [1.21, 1.16, 0.08, 0.075],
            [1.19, 1.2, 0.03, 0.03],
        ]),
        om: P3 = [0, 1.06, 0.42],
        nakke: P3 = [0, 1.5, 0.7],
        maal = {
            foran: { hofte: 0.78, kne: 0.4, z: 0.36 },
            bak: { hofte: 0.8, kne: 0.45, z: -0.44 },
        };
    b.mal(kropp.geo(16, 15), ull);
    for (let i = 0; i < 40; i++) {
        const u = 0.1 + ((i * 0.618) % 1) * 0.78,
            a = ((i * 2.4) % 4.4) - 2.2,
            s = 0.1 + 0.045 * Math.sin(i * 3.1);
        // Der salen ligger, er ulla klipt kort.
        if (Math.abs(a) < 0.5 && u > 0.32 && u < 0.66) continue;
        b.mal(
            kule(1),
            (_, __, ___, n) => toner(K2, i % 7 ? K1 : '#8a3a22', n * 0.8 + 0.45),
            ...kropp.punkt(u, a, -0.02),
            i,
            i * 2,
            0,
            [s, s * 0.85, s]
        );
    }
    // Sprekker av glør mellom krøllene.
    for (let i = 0; i < 22; i++)
        b.legg(
            new T.IcosahedronGeometry(0.03 + 0.018 * tilf(), 0),
            i % 2 ? '*#ff8a3c' : '*#ffc25a',
            ...kropp.punkt(0.12 + tilf() * 0.74, (tilf() - 0.5) * 4.2, 0.045)
        );
    beina(
        b,
        del,
        maal,
        [0.18, 0.18],
        [
            [0.12, 0.068, 0.055],
            [0.15, 0.07, 0.056],
        ],
        (_, y) => toner('#ff8a3c', K2, (y - 0.13) * 8),
        'klauv',
        '#ffb04a',
        1
    );
    medHale(del, [0, 1.12, -0.68], 0.3, () =>
        klump(b, K1, [0, 1.04, -0.74], [0.09, 0.14, 0.09], 0.3)
    );
    medHals(
        del,
        om,
        nakke,
        () => {
            b.mal(
                new Kropp([
                    [0.98, 0.32, 0.26, 0.34],
                    [1.2, 0.5, 0.22, 0.27],
                    [1.42, 0.62, 0.17, 0.19],
                    [1.52, 0.68, 0.08, 0.1],
                ]).geo(8, 13),
                ull
            );
            for (let i = 0; i < 13; i++) {
                const a = i * 2.4;
                b.mal(
                    kule(1),
                    (_, __, ___, n) => toner(K2, K1, n * 0.8 + 0.45),
                    Math.sin(a) * 0.19,
                    1.06 + i * 0.03,
                    0.46 + i * 0.016 + Math.cos(a) * 0.18,
                    i,
                    0,
                    0,
                    [0.11, 0.095, 0.11]
                );
            }
        },
        () => {
            b.mal(hode.geo(12, 13), pels('#3a2c33', '#2a2028'));
            for (let i = 0; i < 6; i++)
                b.mal(
                    kule(1),
                    () => fg(i % 2 ? K1 : '#5a4650'),
                    ((i % 3) - 1) * 0.085,
                    1.67 + (i < 3 ? 0 : 0.035),
                    0.7 - (i < 3 ? 0 : 0.09),
                    0,
                    i,
                    0,
                    [0.085, 0.07, 0.085]
                );
            for (const s of [-1, 1]) {
                klump(b, '#3a2c33', [s * 0.24, 1.47, 0.68], [0.1, 0.035, 0.05], 0, 0, s * 0.45);
                b.legg(
                    new T.IcosahedronGeometry(0.036, 1),
                    '*#ffd068',
                    s * 0.128,
                    1.5,
                    0.83,
                    0,
                    0,
                    0,
                    [0.6, 1, 1]
                );
                b.kule(0.018, '#2a1414', s * 0.147, 1.5, 0.845, 0, 0, 0, [0.5, 1.4, 0.8], 0);
                // Hornene: en spiral av glør, mørk ved rota og hvitglødende ytterst.
                const v: P3[] = [];
                for (let i = 0; i <= 11; i++) {
                    const a = -0.5 + i * 0.52,
                        r = 0.27 - i * 0.0135;
                    v.push([
                        s * (0.13 + i * 0.026),
                        1.56 + Math.cos(a) * r - 0.03,
                        0.55 - Math.sin(a) * r,
                    ]);
                }
                slange(b, v, 0.088, 0.016, '*#ff8a3c', 26, 8);
                const u = v.map(([x, y, z], i): P3 => [x + s * (0.045 - i * 0.003), y, z]);
                slange(b, u, 0.062, 0.012, '*#ffd890', 22, 6);
                // Mørke ringer rundt, som på et vanlig horn.
                const k = new T.CatmullRomCurve3(v.map((q) => new T.Vector3(...q)));
                for (let i = 0; i < 9; i++) {
                    const c = k.getPointAt(0.03 + i * 0.085),
                        d = k.getTangentAt(0.03 + i * 0.085),
                        e = new T.Euler().setFromQuaternion(
                            new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d),
                            'YXZ'
                        );
                    b.legg(
                        new T.TorusGeometry(0.092 - i * 0.0058, 0.016, 4, 9),
                        '#4a2620',
                        c.x,
                        c.y,
                        c.z,
                        e.x,
                        e.y,
                        e.z
                    );
                }
            }
            neser(b, 0.035, 1.225, 1.185, 0.016, '*#ff8a3c');
        }
    );
    return {
        kropp,
        hode,
        om,
        nakke,
        sete: -0.04,
        rygg: rygghoyde(kropp, -0.04),
        maal,
        mule: 0.62,
        panne: 0.26,
    };
};

/** Alt som har denne kroppen: dyrene du kan ri, og bukkene på trollbrua. */
export type Dyreform = Ridedyrid | Bukkeslag;
const LAGE: Record<Dyreform, (b: MykBygg, del: Del) => Rigg> = {
    hest,
    ku,
    villsvin,
    geit: geita('geit'),
    kje: geita('kje'),
    bukk: geita('bukk'),
    bruse: geita('bruse'),
    elg,
    rev: storrev,
    bjorn: (b, del) => bjorn(b, del, false),
    jerv,
    hvithjort: (b, del) => hjort(b, del, 'hvit'),
    ildvaer,
    isbjorn: (b, del) => bjorn(b, del, true),
    stjernehjort: (b, del) => hjort(b, del, 'stjerne'),
    hjort: (b, del) => hjort(b, del, 'hjort'),
    hind: (b, del) => hjort(b, del, 'hind'),
};
const RIGGER = new Map<Dyreform, Rigg>();
/** Dyret, ferdig formet. */
export const rideform = (id: Dyreform, fin: number) => {
    finhet.v = fin;
    fro(41);
    const b = myk();
    let r!: Rigg;
    const g = leddform(b, (del) => (r = LAGE[id](b, del)));
    finhet.v = 1;
    RIGGER.set(id, r);
    return g;
};
/** Målene på dyret, til salen og til den som sitter på. */
export const rigg = (id: Dyreform): Rigg => {
    if (!RIGGER.has(id)) rideform(id, 0.35).dispose();
    return RIGGER.get(id)!;
};
