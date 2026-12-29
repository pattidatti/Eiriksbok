// Alt folk har satt opp på øya der alle begynner: leiren til Tora, brua, husene på tunet, øvingsplassen til
// Sverre, leiren til tussene og brygga i nord. Det som står stille, er slått sammen til én modell per del av
// øya, så hele øya koster få tegninger. Hvor det står, kommer fra regler/oya.ts. Hva som skjer, står i
// hendelser/oya.ts.

import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
    BRUA,
    BAATEN,
    KAIA,
    OYA,
    RASET,
    SKAR,
    STOKKEN,
    TAARNET,
    oyhoyde,
    paa,
} from '../regler/oya';
import type { Flate, Former, Vegg } from '../regler/flater';
import { klem, lagTilfeldig } from '../regler/tall';
import { baat } from './baat';
import { baal as baalform, benk, gryte } from './benker';
import { Mange, fro, kvalitet, ny, stoff, tilf, type Bygg } from './bygg';
import { blomsterkar, hoy, kasse, tonne } from './bydeler';
import { ball, dreid, lokk, ring, slange, stang, toy } from './former';
import { HUSENE, INFO } from './hus';
import { Ildsted, benkild } from './ild';
import { telt, trolltelt } from './modeller2';
import { rekvisittform, type Rekvisitt } from './rekvisitter';

type V3 = [number, number, number];
const TRE = '#a8703f',
    TRE2 = '#8a5a36',
    TRE3 = '#6b4429',
    LYS = '#d8a765',
    TAU = '#e3d0a0',
    LIN = '#f6ead0',
    ROD = '#cf4a3a',
    GUL = '#f2c04e',
    STEINER = ['#a49fb4', '#8f8aa2', '#bdb8ca', '#9a95ad'];

const y = (u: number, v: number) => {
    const p = paa(u, v);
    return oyhoyde(p.x, p.z) ?? 0;
};
/** Tøy som synes fra begge sider. */
const duk = (
    b: Bygg,
    nu: number,
    nv: number,
    form: (u: number, v: number) => V3,
    f: string | ((x: number, y: number, z: number) => string)
) => {
    toy(b, nu, nv, form, f);
    toy(b, nu, nv, (u, v) => form(1 - u, v), f);
};
const planke = (b: Bygg, l: number, x: number, h: number, z: number, r = 0, f = TRE, rz = 0) =>
    b.fas(0.02).boks(l, 0.09, 0.3, f, x, h, z, 0, r, rz);

/* ---------- stranda ---------- */
/** Baugen av båten du kom med. Resten tok havet. */
const vraket = () => {
    fro(511);
    const b = ny(),
        bred = (t: number) => 1.05 * Math.pow(Math.sin(Math.min(1, 0.1 + t * 0.95) * 1.57), 0.75);
    // Bordene, ett og ett, og brukket av i ulik lengde.
    for (const s of [-1, 1])
        for (let k = 0; k < 5; k++) {
            const slutt = [0.95, 0.72, 0.86, 0.6, 0.78][s > 0 ? k : 4 - k],
                p = (t: number, w: number): V3 => {
                    const a = ((k + w) / 5) * 1.35 + 0.12,
                        r = bred(t);
                    return [
                        s * Math.sin(a) * r,
                        0.95 - Math.cos(a) * 0.9 + (1 - t) * (1 - t) * 0.55,
                        t * 3.6,
                    ];
                },
                f = ['#b5533c', '#c9a06a', '#b98a55', '#a8743f', '#8f6238'][4 - k];
            duk(b, 7, 1, (u, v) => p(u * slutt, v), f);
        }
    // Kjølen og stevnen, og to spant som stikker opp.
    slange(
        b,
        [
            [0, 1.75, -0.35],
            [0, 0.95, 0.02],
            [0, 0.25, 0.7],
            [0, 0.06, 2],
            [0.03, 0.05, 3.5],
        ],
        0.09,
        0.08,
        TRE3,
        12,
        6
    );
    for (const [t, h] of [
        [0.45, 1],
        [0.72, 0.8],
    ])
        slange(
            b,
            [-1, -0.7, -0.3, 0, 0.3, 0.7, 1].map((k): V3 => {
                const a = k * 1.4 * h,
                    r = bred(t) * 0.94;
                return [Math.sin(a) * r, 1 - Math.cos(a) * 0.88, t * 3.6];
            }),
            0.055,
            0.05,
            TRE2,
            12,
            5
        );
    b.fas(0.02).boks(1.5, 0.07, 0.34, LYS, 0, 0.78, 1.5, 0, 0.04, 0.05);
    return b.geo(0.25);
};
/** Masta som drev i land, med en fillete bit av seilet. */
const masta = () => {
    fro(23);
    const b = ny();
    stang(b, [0, 0.1, 0], [0.4, 3.5, 0.3], 0.1, 0.07, TRE2, 7);
    stang(b, [-0.75, 2.5, 0.25], [1.45, 2.95, 0.2], 0.05, 0.04, TRE, 6);
    duk(
        b,
        8,
        6,
        (u, v) => [
            -0.65 + u * 2,
            2.5 + u * 0.42 - v * (1.5 + 0.35 * Math.sin(u * 9)) * (0.55 + 0.45 * Math.sin(u * 3.1)),
            0.25 + Math.sin(v * 3 + u * 2) * 0.16,
        ],
        (x) => (Math.floor((x + 2) * 2.6) % 2 ? LIN : '#c9604a')
    );
    slange(
        b,
        [
            [1.4, 2.9, 0.2],
            [1.55, 1.7, 0.5],
            [1.9, 0.12, 1.1],
            [2.7, 0.05, 1.2],
        ],
        0.022,
        0.02,
        TAU,
        12,
        4
    );
    return b.geo(0.2);
};
/** Stubben Tora hogger på: skårer i toppen, en skarp stein og litt flis. Dette er den første arbeidsbenken. */
const hoggestubbe = () => {
    fro(77);
    const b = ny();
    dreid(
        b,
        [
            [0.72, -0.2],
            [0.6, 0.05],
            [0.52, 0.3],
            [0.53, 0.74],
            [0.49, 0.78],
        ],
        14,
        (px, h, pz) => (Math.sin(Math.atan2(px, pz) * 11 + h * 2) > 0.2 ? '#7b5236' : '#8f6241')
    );
    for (const [r, h, f] of [
        [0.49, 0.78, '#e2b981'],
        [0.36, 0.786, '#d2a469'],
        [0.24, 0.792, '#e6c08b'],
        [0.12, 0.798, '#cc9c61'],
    ] as [number, number, string][])
        b.legg(new T.CircleGeometry(r, 16), f, 0, h, 0, -Math.PI / 2);
    // Steinen som skal bli øks, og tauet som skal holde den.
    b.legg(
        new T.DodecahedronGeometry(0.13),
        '#c3cbdc',
        -0.16,
        0.86,
        0.08,
        0.3,
        0.4,
        0,
        [1.4, 0.55, 0.9]
    );
    ring(b, 0.09, 0.022, TAU, Math.PI * 2, 12, 0.2, 0.82, 0.12, Math.PI / 2);
    ring(b, 0.075, 0.022, TAU, Math.PI * 2, 12, 0.2, 0.85, 0.12, Math.PI / 2 - 0.1);
    stang(b, [-0.3, 0.83, -0.2], [0.34, 0.83, -0.22], 0.03, 0.026, TRE, 6);
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        b.boks(
            0.16,
            0.02,
            0.05,
            i % 2 ? '#ecca98' : '#d9ad73',
            Math.sin(a) * (0.75 + (i % 3) * 0.13),
            0.03,
            Math.cos(a) * (0.75 + (i % 3) * 0.13),
            0,
            a * 3
        );
    }
    return b.geo(0.2);
};
/** En stokk havet har slipt og bleket. God å sitte på. */
const rekved = () => {
    fro(41);
    const b = ny();
    slange(
        b,
        [
            [-1.35, 0.2, 0.05],
            [-0.5, 0.24, -0.03],
            [0.45, 0.23, 0.02],
            [1.3, 0.27, 0.12],
        ],
        0.24,
        0.17,
        (_, h) => (h > 0.3 ? '#e2d5c0' : '#c5b49b'),
        10,
        9
    );
    for (const [x, r, f] of [
        [-1.36, 0.235, 1],
        [1.31, 0.165, -1],
    ])
        ball(
            b,
            r,
            '#d9c7a8',
            x,
            x < 0 ? 0.2 : 0.27,
            x < 0 ? 0.05 : 0.12,
            0,
            0,
            0,
            [0.22 * Math.abs(f), 1, 1],
            1
        );
    slange(
        b,
        [
            [0.75, 0.32, 0.05],
            [0.95, 0.62, 0.12],
            [1.25, 0.78, 0.1],
        ],
        0.06,
        0.02,
        '#cbbba2',
        6,
        6
    );
    slange(
        b,
        [
            [-0.75, 0.3, -0.05],
            [-0.95, 0.5, -0.25],
            [-0.9, 0.62, -0.42],
        ],
        0.05,
        0.018,
        '#bfae94',
        6,
        6
    );
    return b.geo(0.2);
};
/** Et tak av seilduk mot vinden. Her har Tora sovet. */
/** Et tre som stormen har veltet: rota i været, mose på ryggen, og noen knekte greiner. */
const veltet = () => {
    fro(77);
    const b = ny(),
        l = STOKKEN.l;
    slange(
        b,
        [
            [-l, 0.36, 0],
            [-l * 0.4, 0.33, 0.06],
            [l * 0.35, 0.31, -0.05],
            [l + 0.2, 0.27, 0.04],
        ],
        0.4,
        0.27,
        (_, h) => (h > 0.52 ? '#7f9a45' : h > 0.4 ? '#8d6b45' : '#6b4a30'),
        14,
        11
    );
    // Endeflaten, der den brakk.
    ball(b, 0.27, '#e3c08c', l + 0.2, 0.27, 0.04, 0, 0, 0, [0.16, 1, 1], 1);
    ball(b, 0.15, '#c99a62', l + 0.225, 0.27, 0.04, 0, 0, 0, [0.16, 1, 1], 1);
    // Rotvelta: jord i midten, og røtter i alle retninger.
    ball(b, 0.72, '#5a4030', -l - 0.12, 0.42, 0, 0, 0, 0, [0.32, 0.95, 1.05], 1);
    for (let i = 0; i < 9; i++) {
        const v = (i / 9) * 6.283 + tilf() * 0.4,
            r = 0.75 + tilf() * 0.5,
            y1 = Math.max(0.04, 0.42 + Math.cos(v) * r);
        slange(
            b,
            [
                [-l, 0.4, 0],
                [-l - 0.2, 0.42 + Math.cos(v) * r * 0.55, Math.sin(v) * r * 0.55],
                [-l - 0.42 - tilf() * 0.3, y1, Math.sin(v) * r],
            ],
            0.11,
            0.025,
            () => '#6b4a30',
            6,
            5
        );
    }
    for (const [x, v, k] of [
        [-0.9, 0.7, 0.55],
        [0.7, -0.8, 0.7],
        [1.7, 0.5, 0.45],
    ])
        slange(
            b,
            [
                [x, 0.5, Math.sin(v) * 0.2],
                [x + 0.14, 0.5 + k * 0.7, Math.sin(v) * 0.36],
                [x + 0.3, 0.5 + k, Math.sin(v) * 0.42],
            ],
            0.07,
            0.03,
            () => '#7a5538',
            5,
            5
        );
    return b.geo(0.1);
};
const vindskjul = () => {
    fro(5);
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [s * 1.4, 0, 0.7], [s * 1.35, 1.85, 0.55], 0.06, 0.05, TRE2, 6);
        stang(b, [s * 1.4, 1.75, 0.58], [s * 1.55, 0, -1.3], 0.045, 0.04, TRE2, 6);
        slange(
            b,
            [
                [s * 1.36, 1.75, 0.6],
                [s * 1.75, 0.8, 1.1],
                [s * 2.05, 0, 1.5],
            ],
            0.016,
            0.016,
            TAU,
            5,
            4
        );
    }
    stang(b, [-1.65, 1.8, 0.55], [1.65, 1.78, 0.55], 0.05, 0.05, TRE, 6);
    duk(
        b,
        10,
        6,
        (u, v) => [
            (u - 0.5) * 3.15,
            1.86 - v * 1.72 - 0.16 * Math.sin(v * 3.14) * (0.6 + 0.4 * Math.sin(u * 3.14)),
            0.56 - v * 1.85,
        ],
        (x) => (Math.floor((x + 4) * 1.9) % 2 ? LIN : '#7fb3b5')
    );
    // Ullteppe og pute.
    b.fas(0.05).boks(1.9, 0.12, 0.8, '#c9604a', -0.1, 0.08, -0.35, 0, 0.05);
    b.fas(0.05).boks(1.92, 0.05, 0.2, GUL, -0.1, 0.14, -0.2, 0, 0.05);
    b.fas(0.09).boks(0.5, 0.2, 0.36, LIN, -0.95, 0.2, -0.38, 0, 0.1);
    return b.geo(0.2);
};

/* ---------- brua ---------- */
/** Stolpene som fortsatt står i sundet, ett par for hver del av brua. Tauene mellom dem har røket. */
const brukar = () => {
    fro(61);
    const b = ny(),
        l = (BRUA.sor - BRUA.nord) / BRUA.planker;
    for (let i = 0; i <= BRUA.planker; i++) {
        const v = BRUA.sor - i * l,
            ende = i === 0 || i === BRUA.planker;
        for (const s of [-1, 1]) {
            const u = BRUA.u + s * (BRUA.bred + 0.12),
                bunn = Math.min(y(u, v) - 0.4, BRUA.hoyde - 1),
                topp = BRUA.hoyde + (ende ? 1.25 : 0.95);
            b.ror(
                0.11,
                0.15,
                topp - bunn,
                7,
                TRE3,
                u - BRUA.u,
                (topp + bunn) / 2,
                v - BRUA.sor,
                0,
                i,
                0
            );
            b.ror(0.135, 0.135, 0.1, 7, LYS, u - BRUA.u, topp, v - BRUA.sor);
            ring(
                b,
                0.135,
                0.03,
                TAU,
                Math.PI * 2,
                9,
                u - BRUA.u,
                topp - 0.22,
                v - BRUA.sor,
                Math.PI / 2
            );
        }
        // Bjelken på tvers, som plankene hviler på.
        stang(
            b,
            [-BRUA.bred - 0.3, BRUA.hoyde - 0.24, v - BRUA.sor],
            [BRUA.bred + 0.3, BRUA.hoyde - 0.24, v - BRUA.sor],
            0.1,
            0.1,
            TRE2,
            7
        );
    }
    // Det stormen lot igjen: planker som henger, og tau rett ned i vannet.
    b.fas(0.02).boks(1.9, 0.09, 0.32, TRE2, 0.4, BRUA.hoyde - 0.75, -0.55, 0.5, 0.1, 0.5);
    b.fas(0.02).boks(1.7, 0.09, 0.32, '#97683f', -0.5, 2.9, -l * 2 + 0.3, 0.2, 0.3, 1.1);
    b.fas(0.02).boks(1.8, 0.09, 0.32, TRE2, 0.3, 3.2, -l * 4 + 0.3, 0.1, -0.2, -0.8);
    for (const [s, k] of [
        [-1, 1],
        [1, 3],
    ])
        slange(
            b,
            [
                [s * (BRUA.bred + 0.12), BRUA.hoyde + 0.75, -l * k],
                [s * (BRUA.bred + 0.2), 2.4, -l * k - 0.5],
                [s * (BRUA.bred + 0.1), 0.4, -l * k - 0.9],
                [s * BRUA.bred, -0.6, -l * k - 1.7],
            ],
            0.035,
            0.03,
            TAU,
            10,
            5
        );
    return b.geo(0.22);
};
/** Én bit av den nye brua: stokker på langs, planker på tvers og tau å holde i. Midten er i starten av biten. */
export const BIT = (BRUA.sor - BRUA.nord) / BRUA.planker;
const bruplank = (n: number) => {
    fro(90 + n);
    const f = ['#e0b276', '#d39f60', '#c8924f', '#dba96b'],
        b = ny(),
        k = 0.92 + tilf() * 0.16;
    b.fas(0.025).boks(
        BRUA.bred * 2 * k,
        0.1,
        BIT / 9 - 0.03,
        f[n % 4],
        (tilf() - 0.5) * 0.12,
        0,
        0,
        0,
        (tilf() - 0.5) * 0.05,
        0
    );
    for (const s of [-1, 1])
        ball(b, 0.028, '#8d97ad', s * (BRUA.bred - 0.25), 0.055, 0, 0, 0, 0, [1, 0.5, 1], 0);
    return b.geo(0.12);
};
const bruvange = () => {
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [s * 0.75, -0.14, 0.05], [s * 0.75, -0.14, -BIT - 0.05], 0.1, 0.09, '#b98a55', 7);
        slange(
            b,
            [
                [s * (BRUA.bred + 0.12), 0.72, 0],
                [s * (BRUA.bred + 0.14), 0.5, -BIT / 2],
                [s * (BRUA.bred + 0.12), 0.72, -BIT],
            ],
            0.035,
            0.035,
            TAU,
            8,
            5
        );
    }
    return b.geo(0.12);
};
/** Tauet som sperrer brua til den er hel, med en rød klut på midten. */
const sperretau = () => {
    const b = ny(),
        w = BRUA.bred + 0.12;
    for (const [h, sig] of [
        [0.85, 0.16],
        [0.48, 0.1],
    ])
        slange(
            b,
            [
                [-w, h, 0],
                [-w / 2, h - sig * 0.75, 0],
                [0, h - sig, 0],
                [w / 2, h - sig * 0.75, 0],
                [w, h, 0],
            ],
            0.035,
            0.035,
            TAU,
            10,
            5
        );
    duk(
        b,
        4,
        4,
        (u, v) => [
            (u - 0.5) * 0.34 * (1 - v * 0.3),
            0.72 - v * 0.42,
            0.04 + 0.04 * Math.sin(v * 5 + u * 2),
        ],
        ROD
    );
    return b.geo(0.1);
};
/** Bukken der Ask kapper stokkene, med saga i. */
const sagbukk = () => {
    fro(8);
    const b = ny();
    for (const x of [-0.6, 0.6])
        for (const s of [-1, 1])
            stang(b, [x, 0, s * 0.42], [x, 1.05, -s * 0.24], 0.055, 0.05, TRE2, 6);
    stang(b, [-0.62, 0.45, 0], [0.62, 0.45, 0], 0.04, 0.04, TRE2, 6);
    stang(b, [-1.25, 0.86, 0], [1.35, 0.86, 0], 0.17, 0.15, '#e7dcc8', 9);
    for (const [x, r] of [
        [-1.255, 0.165],
        [1.355, 0.145],
    ])
        b.legg(
            new T.CircleGeometry(r, 12),
            '#e2b981',
            x,
            0.86,
            0,
            0,
            x < 0 ? -Math.PI / 2 : Math.PI / 2
        );
    b.boks(0.02, 0.3, 0.9, '#d5dcea', 0.95, 1.08, 0.12, 0.25);
    b.fas(0.03).boks(0.05, 0.26, 0.12, TRE, 0.95, 1.2, 0.58, 0.25);
    for (let i = 0; i < 8; i++)
        b.boks(
            0.13,
            0.02,
            0.05,
            i % 2 ? '#ecca98' : '#d9ad73',
            0.7 + tilf() * 0.7,
            0.02,
            tilf() * 0.9 - 0.4,
            0,
            i
        );
    return b.geo(0.2);
};

/* ---------- tunet ---------- */
/** Kurvene til Runa: noen tomme, noen fulle, og én hun ikke er ferdig med. */
const kurver = () => {
    fro(12);
    const b = ny(),
        en = (x: number, z: number, s: number, f: string, f2: string, fyll?: string) => {
            dreid(
                b,
                [
                    [0.0, 0],
                    [0.24, 0],
                    [0.33, 0.2],
                    [0.36, 0.4],
                    [0.32, 0.4],
                    [0.28, 0.24],
                ].map(([r, h]) => [r * s, h * s]),
                14,
                (px, h, pz) =>
                    Math.sin((h / s) * 48) * Math.sin(Math.atan2(px - x, pz - z) * 14) > 0 ? f : f2,
                x,
                0,
                z
            );
            ring(b, 0.345 * s, 0.03 * s, f2, Math.PI * 2, 16, x, 0.4 * s, z, Math.PI / 2);
            if (fyll)
                for (let i = 0; i < 7; i++)
                    ball(
                        b,
                        0.11 * s,
                        fyll,
                        x + Math.sin(i * 2.4) * 0.17 * s,
                        0.38 * s,
                        z + Math.cos(i * 2.4) * 0.17 * s,
                        0,
                        i,
                        0,
                        1,
                        1
                    );
        };
    en(0, 0, 1.15, '#e0b878', '#c39452', '#c9483b');
    en(0.85, 0.25, 0.9, '#cfd08a', '#a9ad5c');
    en(0.3, 0.75, 0.75, '#e6c48c', '#b9834a', '#8fbf4f');
    en(1.35, -0.35, 1.05, '#d8a765', '#b9834a');
    return b.geo(0.2);
};
/** Siv som henger til tørk på en stang. */
const tork = () => {
    fro(31);
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [s * 1.15, 0, 0.25], [s * 1.1, 1.75, 0], 0.05, 0.045, TRE2, 6);
        stang(b, [s * 1.15, 0, -0.3], [s * 1.1, 1.75, 0], 0.05, 0.045, TRE2, 6);
    }
    stang(b, [-1.35, 1.72, 0], [1.35, 1.72, 0], 0.045, 0.045, TRE, 6);
    for (let i = 0; i < 6; i++) {
        const x = -0.92 + i * 0.37;
        for (let k = 0; k < 6; k++)
            stang(
                b,
                [x + (k - 2.5) * 0.03, 1.66, 0],
                [x + (k - 2.5) * 0.075, 0.5 + ((k * 5) % 3) * 0.1, k % 2 ? 0.07 : -0.07],
                0.018,
                0.009,
                ['#8fb656', '#c9c06a', '#a9c765'][(i + k) % 3],
                4
            );
        ring(b, 0.07, 0.02, TAU, Math.PI * 2, 8, x, 1.52, 0, Math.PI / 2);
    }
    return b.geo(0.15);
};
/** Klessnor mellom huset og eika. */
const klessnor = (l: number) => {
    fro(44);
    const b = ny(),
        h = (u: number) => 2.05 - 0.28 * Math.sin(u * Math.PI);
    for (const u of [0, 1]) stang(b, [u * l, 0, 0], [u * l, 2.2, 0], 0.06, 0.05, TRE2, 6);
    slange(
        b,
        [0, 0.25, 0.5, 0.75, 1].map((u): V3 => [u * l, h(u), 0]),
        0.014,
        0.014,
        TAU,
        12,
        4
    );
    (
        [
            ['#e9d6b2', 0.7],
            ['#4f8fb8', 0.55],
            ['#cf6a3d', 0.6],
            [LIN, 0.8],
            ['#5d8f4a', 0.5],
        ] as [string, number][]
    ).forEach(([f, d], i) => {
        const u0 = 0.1 + i * 0.17;
        duk(
            b,
            4,
            4,
            (u, v) => [
                (u0 + u * 0.12) * l,
                h(u0 + u * 0.12) - v * d,
                0.09 * Math.sin(v * 3 + i * 2 + u) * v,
            ],
            f
        );
    });
    return b.geo(0.1);
};
/** Ei brygge av planker på stolper. Den går fra `fra` til `til`, i høyden `h`. */
const bryggeform = (l: number, bred: number, h: number, bunn: (t: number, s: number) => number) => {
    fro(19);
    const b = ny(),
        n = Math.round(l / 0.42);
    for (let i = 0; i < n; i++)
        planke(
            b,
            bred * 2 * (0.94 + tilf() * 0.12),
            0,
            h - 0.045,
            ((i + 0.5) / n) * l,
            Math.PI * 0 + (tilf() - 0.5) * 0.04,
            ['#c59a68', '#b78a58', '#d0a878', '#ab7f50'][i % 4]
        );
    for (const s of [-1, 1]) {
        stang(
            b,
            [s * (bred - 0.25), h - 0.17, 0.1],
            [s * (bred - 0.25), h - 0.17, l - 0.1],
            0.09,
            0.09,
            TRE2,
            6
        );
        for (let k = 0; k <= Math.round(l / 3.4); k++) {
            const t = k / Math.round(l / 3.4),
                f = bunn(t, s) - 0.3,
                topp = h + (k % 2 ? 0.12 : 0.62);
            b.ror(
                0.11,
                0.13,
                topp - f,
                7,
                TRE3,
                s * (bred + 0.04),
                (topp + f) / 2,
                klem(t * l, 0.15, l - 0.15)
            );
            b.ror(0.13, 0.13, 0.07, 7, LYS, s * (bred + 0.04), topp, klem(t * l, 0.15, l - 0.15));
        }
    }
    return b.geo(0.2);
};
/** Ei lykt på en stolpe. */
const lyktestolpe = () => {
    const b = ny();
    stang(b, [0, -0.3, 0], [0, 2.3, 0], 0.075, 0.06, TRE3, 7);
    stang(b, [0, 2.15, 0], [0.5, 2.3, 0], 0.04, 0.035, TRE3, 6);
    stang(b, [0, 1.75, 0], [0.34, 2.22, 0], 0.03, 0.03, TRE3, 5);
    stang(b, [0.46, 2.28, 0], [0.46, 2.12, 0], 0.012, 0.012, TAU, 4);
    b.boks(0.2, 0.26, 0.2, '#ffd777', 0.46, 1.94, 0);
    for (const h of [1.8, 2.09]) b.fas(0.01).boks(0.26, 0.04, 0.26, '#4a4660', 0.46, h, 0);
    lokk(b, 0.13, 0.1, '#4a4660', 0.46, 2.11, 0);
    return b.geo(0.1);
};

/* ---------- raset ---------- */
/** Småstein og grus rundt steinene i skaret. */
const grus = () => {
    fro(303);
    const b = ny(),
        r = lagTilfeldig(9);
    for (let i = 0; i < 46; i++) {
        const u = (r() - 0.5) * 7.4,
            v = -24.8 - r() * 9.5,
            s = 0.1 + r() * r() * 0.42;
        b.stein(
            s,
            STEINER[i % 4],
            u,
            y(SKAR + u, v) + s * 0.25,
            v,
            r() * 3,
            r() * 3,
            0,
            [1.25, 0.8, 1]
        );
    }
    // De store på sidene blir liggende, så du ser at det var her det gikk.
    for (const [u, v, s] of [
        [-3.9, -25.2, 0.7],
        [3.9, -35.4, 0.8],
        [-3.7, -36.2, 0.55],
        [4, -24.4, 0.5],
    ])
        b.stein(s, STEINER[1], u, y(SKAR + u, v) + s * 0.3, v, u, v, 0, [1.2, 0.95, 1]);
    return b.geo(0.3);
};

/** Haugen av stein bak og over hver av de fem steinene du hakker i. Den raser sammen når steinen er borte. */
const rashaug = (n: number) => {
    fro(500 + n * 7);
    const b = ny();
    for (const [x, h, z, s] of [
        [-0.75, 0.55, -0.55, 1],
        [0.85, 0.6, -0.7, 0.95],
        [0.05, 0.9, -1.35, 1.15],
        [-0.35, 1.75, -1, 0.85],
        [0.6, 1.95, -1.25, 0.72],
        [0, 2.7, -1.2, 0.6],
        [-1.25, 0.3, 0.2, 0.42],
        [1.3, 0.3, 0.1, 0.38],
        [-0.9, 1.35, -1.5, 0.6],
    ])
        b.stein(
            s * (0.92 + tilf() * 0.16),
            STEINER[Math.floor(tilf() * 4)],
            x + tilf() * 0.2,
            h,
            z,
            tilf() * 3,
            tilf() * 3,
            0,
            [1.15, 0.9, 1.05]
        );
    return b.geo(0.3);
};

/* ---------- nordsida ---------- */
/** Øvingsdukka: halm, tau, et malt fjes og en blink på magen. Nullpunktet er i bakken, så den kan vippe. */
const dukkeform = () => {
    fro(71);
    const b = ny(),
        H = ['#e7c56a', '#d9b255', '#f0d487'];
    stang(b, [0, -0.3, 0], [0, 1.5, 0], 0.07, 0.06, TRE2, 6);
    stang(b, [-0.72, 1.18, 0], [0.72, 1.18, 0], 0.05, 0.05, TRE2, 6);
    ball(b, 0.36, H[0], 0, 0.95, 0, 0, 0, 0, [1, 1.35, 0.82], 2);
    for (const s of [-1, 1]) {
        ball(b, 0.15, H[1], s * 0.45, 1.18, 0, 0, 0, 0, [1.7, 0.85, 0.85], 1);
        for (let i = 0; i < 6; i++)
            lokk(
                b,
                0.03,
                0.26,
                H[i % 3],
                s * 0.72,
                1.18 + Math.sin(i) * 0.05,
                Math.cos(i) * 0.05,
                0,
                i,
                -s * (1.3 + (i % 3) * 0.16)
            );
    }
    for (let i = 0; i < 14; i++) {
        const a = i * 0.45;
        lokk(
            b,
            0.045,
            0.36,
            H[i % 3],
            Math.sin(a) * 0.23,
            0.56,
            Math.cos(a) * 0.19,
            Math.PI + Math.cos(a) * 0.2,
            0,
            Math.sin(a) * 0.2
        );
    }
    for (const h of [0.72, 1.12])
        ring(b, 0.31, 0.03, TRE3, Math.PI * 2, 14, 0, h, 0, Math.PI / 2, 0, 0, [1, 0.82, 1]);
    ball(b, 0.25, '#efdfae', 0, 1.6, 0, 0, 0, 0, [1, 1, 0.95], 2);
    ring(b, 0.15, 0.028, TRE3, Math.PI * 2, 12, 0, 1.38, 0, Math.PI / 2);
    // Et sint, malt fjes og horn av pinner, så den ligner litt på en tusse.
    for (const s of [-1, 1]) {
        ball(b, 0.035, '#3a2c33', s * 0.09, 1.63, 0.225, 0, 0, 0, [1, 1.2, 0.4], 1);
        b.boks(0.1, 0.022, 0.02, '#3a2c33', s * 0.095, 1.7, 0.222, 0, 0, s * 0.45);
        stang(b, [s * 0.15, 1.78, 0], [s * 0.3, 2.02, -0.02], 0.03, 0.012, TRE2, 5);
    }
    slange(
        b,
        [
            [-0.1, 1.49, 0.215],
            [0, 1.52, 0.235],
            [0.1, 1.49, 0.215],
        ],
        0.013,
        0.013,
        '#3a2c33',
        6,
        4
    );
    for (const [r, f, z] of [
        [0.2, '#f6ead0', 0.302],
        [0.13, ROD, 0.31],
        [0.055, '#f6ead0', 0.318],
    ] as [number, string, number][])
        b.legg(new T.CircleGeometry(r, 16), f, 0, 0.95, z);
    return b.geo(0.2);
};
/** Stativ med køller, spyd og et skjold som venter på maling. */
const stativ = () => {
    fro(66);
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [s * 0.95, 0, 0.3], [s * 0.95, 1.35, 0], 0.055, 0.05, TRE2, 6);
        stang(b, [s * 0.95, 0, -0.3], [s * 0.95, 1.35, 0], 0.055, 0.05, TRE2, 6);
    }
    for (const h of [0.55, 1.2]) stang(b, [-1.05, h, 0.03], [1.05, h, 0.03], 0.045, 0.045, TRE, 6);
    for (let i = 0; i < 2; i++) {
        const x = -0.65 + i * 0.3;
        stang(b, [x, 0.1, 0.25], [x + 0.02, 1.7, 0.05], 0.026, 0.022, TRE, 6);
        lokk(b, 0.055, 0.24, '#c3cbdc', x + 0.02, 1.7, 0.05, 0, 0, 0, [1, 1, 0.35]);
    }
    dreid(
        b,
        [
            [0, 0.09],
            [0.12, 0.06],
            [0.44, 0],
            [0.46, -0.03],
            [0.44, -0.04],
            [0, -0.02],
        ],
        22,
        (px, h) =>
            Math.hypot(px - 0.42, h - 0.75) > 0.38
                ? '#8d97ad'
                : (px - 0.42) * (h - 0.75) > 0
                  ? '#3f66a0'
                  : LIN,
        0.42,
        0.75,
        0.18,
        Math.PI / 2 - 0.12
    );
    ball(b, 0.1, '#c3cbdc', 0.42, 0.75, 0.25, 0, 0, 0, [1, 1, 0.6], 2);
    return b.geo(0.2);
};
/** Vaktposten: et høyt flagg i blått og hvitt. */
const flagg = () => {
    const b = ny();
    stang(b, [0, -0.3, 0], [0, 5.2, 0], 0.09, 0.055, TRE3, 7);
    ball(b, 0.12, GUL, 0, 5.28, 0, 0, 0, 0, 1, 1);
    duk(
        b,
        12,
        6,
        (u, v) => [0.05 + u * 2, 5 - v * 1.15 - u * 0.12, 0.2 * Math.sin(u * 5 + v) * u],
        (px, h) => (Math.abs(px - 0.62) < 0.13 || Math.abs(h - 4.38) < 0.12 ? LIN : '#3f66a0')
    );
    return b.geo(0.1);
};
/** Seilet: rødt og hvitt, med ei gul sol. `hengt` er slik tussene har slengt det over en stang. */
const seilfarge = (u: number, v: number) => {
    const d = Math.hypot((u - 0.5) * 1.3, v - 0.5);
    return d < 0.17 ? GUL : d < 0.2 ? '#b03a2f' : Math.floor(u * 7) % 2 ? '#d9553f' : '#fbf1da';
};
const tussenesSeil = () => {
    fro(15);
    const b = ny(),
        W = 3.6;
    for (const s of [-1, 1]) {
        stang(b, [s * 1.9, 0, 0.5], [s * 1.82, 2.4, 0], 0.08, 0.06, TRE3, 6);
        stang(b, [s * 1.9, 0, -0.5], [s * 1.82, 2.4, 0], 0.08, 0.06, TRE3, 6);
    }
    stang(b, [-2.2, 2.36, 0], [2.2, 2.36, 0], 0.07, 0.06, TRE2, 7);
    // Fargen må regnes ut fra hvor på duken trekanten er, og ikke fra hvor den henger.
    const form = (u: number, v: number): V3 => {
        const q = (v - 0.42) * 3.1,
            h = 2.42 - Math.abs(q) * 0.96;
        return [
            (u - 0.5) * W + 0.09 * Math.sin(v * 9 + u * 4),
            Math.max(0.06, h) + 0.04 * Math.sin(u * 12),
            klem(q, -0.1, 0.1) * 2.2 +
                Math.sign(q) * Math.max(0, Math.abs(q) - 0.2) * 0.3 +
                0.12 * Math.sin(u * 8 + v * 3) * Math.abs(q) * 0.4,
        ];
    };
    // Stripene følger duken, og sola er på den siden du kommer fra.
    duk(b, 21, 14, form, (px, h, pz) =>
        pz > 0 && Math.hypot(px, h - 1.45) < 0.5 ? GUL : seilfarge(klem(px / W + 0.5, 0, 0.999), 2)
    );
    return b.geo(0.15);
};
/** Seilet rullet sammen, slik du bærer det og legger det i båten. */
const seilrull = () => {
    const b = ny();
    b.legg(
        new T.CylinderGeometry(0.24, 0.24, 2.2, 14, 10),
        (_, h) => (Math.floor((h + 9) * 3.2) % 2 ? '#d9553f' : '#fbf1da'),
        0,
        0,
        0
    );
    for (const h of [-0.7, 0.7]) ring(b, 0.255, 0.03, TAU, Math.PI * 2, 14, 0, h, 0, Math.PI / 2);
    return b.geo(0.1);
};

/* ---------- samlet ---------- */
type Lagt = [
    g: T.BufferGeometry,
    u: number,
    v: number,
    r?: number,
    s?: number,
    opp?: number,
    rx?: number,
    rz?: number,
];
const E = new T.Euler(),
    Q = new T.Quaternion(),
    M = new T.Matrix4();
/** Slår ferdige modeller sammen til én, på plassene de skal stå. */
const samle = (l: Lagt[]) => {
    const g = l.map(([q, u, v, r = 0, s = 1, opp = 0, rx = 0, rz = 0]) => {
            const n = q.clone();
            for (const k of Object.keys(n.attributes))
                if (!['position', 'normal', 'color', 'tint'].includes(k)) n.deleteAttribute(k);
            n.applyMatrix4(
                M.compose(
                    new T.Vector3(u, y(u, v) + opp, v),
                    Q.setFromEuler(E.set(rx, r, rz, 'YXZ')),
                    new T.Vector3(s, s, s)
                )
            );
            return n;
        }),
        ut = mergeGeometries(g)!;
    for (const q of g) q.dispose();
    return ut;
};
const rek = (n: Rekvisitt) => rekvisittform(n);

/** Husene på tunet: modell, plass og hvilken vei døra vender. */
const HUS: ['lite' | 'lite2' | 'lite3', number, number, number][] = [
    ['lite2', -21, 16, 1.75],
    ['lite', -15, -7.5, 0.75],
    ['lite3', 23.5, 0.5, -0.95],
];
/** Tjernbrygga: der den begynner, veien den går og hvor lang den er. */
export const TJERNBRYGGE = { u: 33.4, v: 16, r: Math.PI * 0.705, l: 5.4, bred: 0.95 };
const tb = TJERNBRYGGE;
export const DUKKER: [number, number, number][] = [
    [17, -64, -2.3],
    [20.4, -66.6, -1.9],
];
/** Bålet, teltene og seilet i leiren til tussene. */
const LEIR = { u: TAARNET.u - 6, v: TAARNET.v + 8 };
export const SEILET = { u: TAARNET.u - 2.6, v: TAARNET.v + 4.2, r: -0.5 };

export class Oyscene {
    readonly g = new T.Group();
    readonly baal: Ildsted[] = [];
    readonly lykter: T.Vector3[] = [];
    readonly former: Former;
    /** Brua: hvor langt hver bit har kommet, 0 til 1. */
    readonly biter: number[] = Array(BRUA.planker).fill(0);
    /** Raset: 0 er slik det ligger, og 1 er helt borte. */
    readonly ras: number[] = RASET.map(() => 0);
    private hauger: Mange[];
    private planker: Mange[];
    private vange: Mange;
    private tau: Mange;
    private dukker: Mange;
    /** Hvor mye hver dukke gynger, og hvor fort. */
    readonly gynger = DUKKER.map(() => ({ v: 0, f: 0, r: 0 }));
    readonly seil: T.Mesh;
    readonly rull: T.Mesh;
    readonly skroget: T.Mesh;
    readonly ferdigbaat: T.Mesh;
    private til: T.Object3D;
    /** Det som står nord for ryggen. Fra tunet og stranda skjuler berget alt sammen. */
    private bak: T.Mesh[] = [];
    /** Småtingene: midten av dem, og hvor langt unna en svak maskin tegner dem. */
    private smaa: [m: T.Mesh, u: number, v: number, langt: number][] = [];

    constructor(til: T.Object3D, skygge = true) {
        this.til = til;
        const mat = stoff(),
            { x, z } = OYA;
        this.g.position.set(x, 0, z);
        const fast = (l: Lagt[]) => {
            const m = new T.Mesh(samle(l), mat);
            m.castShadow = m.receiveShadow = true;
            m.matrixAutoUpdate = false;
            this.g.add(m);
            return m;
        };
        const kai = KAIA.fra - KAIA.til,
            h0 = 1.05;
        /* stranda og sundet */
        const strand = fast([
            [vraket(), -8.5, 118.6, 0.5, 1.15, -0.12, 0, 0.22],
            [masta(), 4.6, 116.8, 0.4, 1, 0, 0.12, -0.2],
            [tonne(), -4.6, 115.4, 0, 1, -0.25, 0.22, -0.3],
            [kasse(), -13, 114.4, 0.6, 0.95, -0.14, 0.18, 0.2],
            [rek('flaske'), 9.8, 113.6, 1, 1.1],
            [rek('garn'), 13.4, 95.6, -0.5],
            [rekved(), 8.4, 97.2, 0.1],
            [veltet(), STOKKEN.u, STOKKEN.v, STOKKEN.r],
            [rek('lossekk'), 11.2, 100.8, 0.5],
            [vindskjul(), 9.4, 92.2, 0.12],
            [baalform(), 8, 99.5, 0],
            [hoggestubbe(), -5.5, 95, 0.4],
            [rek('oksestubbe'), 9.8, 69.4 + 5.4, 2.2, 1],
            [sagbukk(), BRUA.u + 7.4, BRUA.sor + 3.4, 0.5],
            [rek('vedstabel'), BRUA.u + 8.6, BRUA.sor - 1.2, -0.5],
            [brukar(), BRUA.u, BRUA.sor, 0, 1, -y(BRUA.u, BRUA.sor)],
        ]);
        /* tunet */
        const hus: Lagt[] = HUS.map(([n, u, v, r]) => [HUSENE[n](), u, v, r, 1, -0.05]);
        const husene = fast(hus);
        const tun = fast([
            [gryte(), 1, 6, 0.4],
            [rekved(), -1.9, 5, 1.45, 0.95],
            [rekved(), 1.4, 3, 0.05, 0.9],
            [rek('benk'), 4.6, 5.4, -1.5],
            [benk(), 14.2, 13.6, 0.15],
            [kurver(), 17.7, 14, 0.2],
            [tork(), 18.8, 10.8, -0.3],
            [klessnor(7), -17.2, 21.8, -0.55],
            [rek('vedstabel'), -11.2, -9.6, 0.75],
            [hoy(), -20.6, -3.2, 0.4],
            [rek('bikube'), -7.6, 20.4, 0.7],
            [rek('bikube'), -9.4, 22, 0.9, 0.92],
            [rek('botte'), 20.2, 3.4, 0.5],
            [rek('krukkestabel'), 26.2, 4.6, -0.9],
            [tonne(), -17.3, 12.4, 0.3],
            [blomsterkar(), -18.6, 19.6, 0, 0.9],
            [blomsterkar(), -11.6, -4, 0, 0.85],
            ...[0, 1, 2, 3].map((i): Lagt => [rek('gjerde'), -27.5 + i * 2.1, 8.6 - i * 0.1, 0.05]),
            ...[0, 1, 2].map((i): Lagt => [rek('gjerde'), 27.5 + i * 0.4, -5.4 - i * 2, 1.35]),
            [
                bryggeform(tb.l, tb.bred, 6.35, (t) =>
                    y(tb.u + Math.sin(tb.r) * tb.l * t, tb.v + Math.cos(tb.r) * tb.l * t)
                ),
                tb.u,
                tb.v,
                tb.r,
                1,
                -y(tb.u, tb.v),
            ],
        ]);
        /* raset */
        fast([[grus(), SKAR, 0, 0, 1, -y(SKAR, 0)]]);
        /* nordsida */
        const nord = fast([
            [benk(), 12.4, -71.6, 0.35],
            [stativ(), 15.6, -71.4, -0.2],
            [flagg(), 5.6, -73.4, 0.5],
            [telt(), 5.4, -78.6, 0.7],
            [baalform(), 9.4, -74.6, 0, 0.8],
            [rekved(), 11, -75.9, 0.9, 0.85],
            ...[0, 1, 2, 3].map((i): Lagt => [rek('gjerde'), 23.6, -61.4 - i * 2.1, 1.5]),
            /* leiren til tussene */
            [trolltelt(), LEIR.u + 11, LEIR.v - 0.5, -1.2, 0.78],
            [trolltelt(), LEIR.u - 5.4, LEIR.v - 5, 1.1, 0.66],
            [baalform(), LEIR.u, LEIR.v, 1],
            [rek('knokler'), LEIR.u + 2.6, LEIR.v + 1.4, 0.6],
            [rek('lossekk'), LEIR.u - 3, LEIR.v + 1.8, 1],
            [tonne(), LEIR.u + 7, LEIR.v + 2.8, 0.4, 0.95, -0.1, 0.12, 0.1],
            [rek('botte'), LEIR.u - 2.4, LEIR.v - 2.4, 0.4],
        ]);
        /* brygga */
        const kaia = fast([
            [
                bryggeform(kai, KAIA.bred, h0, (t, s) =>
                    y(KAIA.u + s * KAIA.bred, KAIA.fra - kai * t)
                ),
                KAIA.u,
                KAIA.fra,
                Math.PI,
                1,
                -y(KAIA.u, KAIA.fra),
            ],
            [
                lyktestolpe(),
                KAIA.u + 1.55,
                KAIA.fra - 1,
                Math.PI,
                1,
                h0 - y(KAIA.u + 1.55, KAIA.fra - 1),
            ],
            [
                lyktestolpe(),
                KAIA.u + 1.55,
                KAIA.til + 0.6,
                Math.PI,
                1,
                h0 - y(KAIA.u + 1.55, KAIA.til + 0.6),
            ],
            [
                kasse(),
                KAIA.u + 0.8,
                KAIA.til + 3.4,
                0.3,
                0.85,
                h0 - y(KAIA.u + 0.8, KAIA.til + 3.4),
            ],
            [tonne(), KAIA.u + 0.95, KAIA.til + 5, 0.3, 0.9, h0 - y(KAIA.u + 0.95, KAIA.til + 5)],
            [
                rek('lossekk'),
                KAIA.u + 0.7,
                KAIA.til + 6.4,
                0.3,
                0.8,
                h0 - y(KAIA.u + 0.7, KAIA.til + 6.4),
            ],
            [rek('garn'), 2.4, -119.6, 2.6],
            [rek('vedstabel'), -20.6, -117.4, 0.6],
        ]);
        this.bak = [nord, kaia];
        if (!kvalitet.hoy)
            this.smaa = [
                [strand, 1, 85, 90],
                [tun, 4, 7, 70],
                [nord, 34, -75, 110],
                [kaia, -9, -129, 110],
                [husene, 2, 4, 1e4],
            ];
        /* det som flytter seg */
        this.planker = [0, 1, 2].map(
            (n) => new Mange(this.g, bruplank(n), BRUA.planker * 3 + 2, mat, skygge)
        );
        this.vange = new Mange(this.g, bruvange(), BRUA.planker, mat, skygge);
        this.tau = new Mange(this.g, sperretau(), 1, mat, skygge);
        this.hauger = [0, 1].map((n) => new Mange(this.g, rashaug(n), 3, mat, skygge));
        this.dukker = new Mange(this.g, dukkeform(), DUKKER.length, mat, skygge);
        const en = (g: T.BufferGeometry, u = 0, v = 0, r = 0) => {
            const m = new T.Mesh(g, mat);
            m.castShadow = m.receiveShadow = skygge;
            m.position.set(u, y(u, v), v);
            m.rotation.order = 'YXZ';
            m.rotation.y = r;
            this.g.add(m);
            return m;
        };
        this.seil = en(tussenesSeil(), SEILET.u, SEILET.v, SEILET.r);
        this.rull = en(seilrull());
        this.rull.visible = false;
        this.skroget = en(baat(false), BAATEN.u, BAATEN.v, Math.PI);
        this.ferdigbaat = en(baat(true), BAATEN.u, BAATEN.v, Math.PI);
        this.ferdigbaat.visible = false;
        /* ild og lys */
        const ild = (u: number, v: number, s = 1, opp = 0.45) => {
            const p = paa(u, v);
            this.baal.push(new Ildsted(p.x, y(u, v) + opp, p.z, s));
        };
        ild(8, 99.5, 0.95);
        const gr = paa(1, 6);
        this.baal.push(benkild('gryte', gr.x, y(1, 6), gr.z, 0.4));
        ild(9.4, -74.6, 0.7, 0.36);
        ild(LEIR.u, LEIR.v, 1.05);
        for (const [n, u, v, r] of HUS)
            for (const [a, h, c] of INFO[n].lykter)
                this.lykter.push(
                    new T.Vector3(
                        x + u + a * Math.cos(r) + c * Math.sin(r),
                        y(u, v) + h,
                        z + v - a * Math.sin(r) + c * Math.cos(r)
                    )
                );
        for (const v of [KAIA.fra - 1, KAIA.til + 0.6])
            this.lykter.push(new T.Vector3(x + KAIA.u + 1.1, h0 + 1.94, z + v));
        this.former = this.lagFormer(h0);
        til.add(this.g);
        this.g.updateMatrixWorld(true);
    }
    /** Det du går på og støter borti. Brua og sperrene kommer i tillegg, for de endrer seg. */
    private lagFormer(h0: number): Former {
        const flater: Flate[] = [],
            vegger: Vegg[] = [],
            ut = (u: number, v: number, r: number, a: number, c: number) => {
                const p = paa(u, v);
                return {
                    x: p.x + a * Math.cos(r) + c * Math.sin(r),
                    z: p.z - a * Math.sin(r) + c * Math.cos(r),
                };
            },
            rund = (u: number, v: number, r: number, h = 1.2) =>
                vegger.push({ ...paa(u, v), r: 0, hl: r, hb: r, rund: true, y1: y(u, v) + h }),
            boks = (u: number, v: number, r: number, hl: number, hb: number, h: number) =>
                vegger.push({ ...paa(u, v), r, hl, hb, y1: y(u, v) + h });
        for (const [n, u, v, r] of HUS) {
            const q = INFO[n],
                b = y(u, v) - 0.05;
            vegger.push({
                ...paa(u, v),
                r,
                hl: q.l / 2 + 0.05,
                hb: q.b / 2 + 0.05,
                y1: b + q.topp,
            });
            for (const f of q.flater)
                flater.push({ ...f, ...ut(u, v, r, f.x, f.z), r: f.r + r, y: b + f.y });
        }
        // Bryggene.
        flater.push({
            ...ut(tb.u, tb.v, tb.r, 0, tb.l / 2),
            r: tb.r,
            hl: tb.bred,
            hb: tb.l / 2,
            y: 6.35,
        });
        flater.push({
            ...paa(KAIA.u, (KAIA.fra + KAIA.til) / 2),
            r: 0,
            hl: KAIA.bred,
            hb: (KAIA.fra - KAIA.til) / 2,
            y: h0,
        });
        // En liten skrå planke opp fra stranda.
        flater.push({
            ...paa(KAIA.u, KAIA.fra + 0.9),
            r: 0,
            hl: KAIA.bred,
            hb: 0.95,
            y: h0,
            stig: y(KAIA.u, KAIA.fra + 1.9) - h0,
        });
        rund(-5.5, 95, 0.55, 0.8);
        rund(8, 99.5, 0.62, 0.7);
        rund(1, 6, 0.75, 1.3);
        rund(9.4, -74.6, 0.5, 0.6);
        rund(LEIR.u, LEIR.v, 0.62, 0.7);
        boks(14.2, 13.6, 0.15, 1.1, 0.42, 1.2);
        boks(12.4, -71.6, 0.35, 1.1, 0.42, 1.2);
        boks(15.6, -71.4, -0.2, 1.05, 0.35, 1.5);
        boks(18.8, 10.8, -0.3, 1.3, 0.3, 1.8);
        boks(-8.2, 119.6, 0.5, 0.9, 2, 1.5);
        boks(9.4, 91.6, 0.12, 1.6, 0.9, 1.8);
        boks(BRUA.u + 7.4, BRUA.sor + 3.4, 0.5, 1.3, 0.4, 1.1);
        boks(BRUA.u + 8.6, BRUA.sor - 1.2, -0.5, 1.15, 0.4, 1.4);
        boks(STOKKEN.u, STOKKEN.v, STOKKEN.r, STOKKEN.l + 0.3, 0.34, STOKKEN.h);
        rund(18, 14.2, 0.75, 0.5);
        rund(-20.6, -3.2, 0.8, 1);
        rund(-7.6, 20.4, 0.4);
        rund(-9.4, 22, 0.4);
        rund(26.2, 4.6, 0.6);
        rund(LEIR.u + 11, LEIR.v - 0.5, 1.7, 2.6);
        rund(LEIR.u - 5.4, LEIR.v - 5, 1.45, 2.2);
        boks(5.4, -78.6, 0.7, 1.4, 1.5, 1.6);
        rund(5.6, -73.4, 0.15, 5);
        for (const [u, v] of DUKKER) rund(u, v, 0.42, 1.8);
        boks(SEILET.u, SEILET.v, SEILET.r, 1.95, 0.35, 2.4);
        return { flater, vegger };
    }
    /** Høyden på bakken et sted på øya. */
    static y = y;
    /** Kalles hvert bilde. `sperret` er om tauet fortsatt henger over brua. */
    tegn(dt: number, tid: number, sperret: boolean, kam: T.Vector3) {
        const bak = kam.z - OYA.z > 2 && kam.y < 22;
        for (const m of this.bak) m.visible = !bak;
        for (const [m, u, v, langt] of this.smaa) {
            const d = Math.hypot(kam.x - OYA.x - u, kam.z - OYA.z - v);
            m.visible = d < langt && !(bak && this.bak.includes(m));
            m.castShadow = d < 48;
        }
        for (const p of this.planker) p.tom();
        this.vange.tom();
        this.tau.tom();
        let ferdige = 0;
        this.biter.forEach((t, i) => {
            if (t <= 0) return;
            if (t >= 1) ferdige++;
            const v0 = BRUA.sor - i * BIT;
            if (t > 0.18) this.vange.legg(BRUA.u, BRUA.hoyde, v0);
            for (let k = 0; k < 9; k++) {
                // Plankene kommer flygende etter tur, og smeller på plass.
                const q = klem((t - k * 0.085) / 0.2, 0, 1),
                    e = 1 - (1 - q) * (1 - q);
                if (q <= 0) continue;
                this.planker[(i * 9 + k) % 3].legg(
                    BRUA.u + (1 - e) * 3.4,
                    BRUA.hoyde - 0.05 + Math.sin(q * Math.PI) * 1.5 + (1 - e) * 0.4,
                    v0 - (k + 0.5) * (BIT / 9) + (1 - e) * 2,
                    (1 - e) * 2.2,
                    1,
                    0,
                    (1 - e) * 1.6
                );
            }
        });
        if (sperret) this.tau.legg(BRUA.u, BRUA.hoyde, BRUA.sor - ferdige * BIT - 0.12);
        for (const p of this.planker) p.ferdig();
        this.vange.ferdig();
        this.tau.ferdig();
        for (const h of this.hauger) h.tom();
        RASET.forEach(([u, v, s], i) => {
            // Haugen siger sammen og ned i bakken.
            if (this.ras[i] > 0) this.ras[i] = Math.min(1, this.ras[i] + dt / 0.9);
            const t = this.ras[i];
            if (t >= 1) return;
            const e = t * t;
            this.hauger[i % 2].legg(
                u,
                y(u, v) - e * 3.4,
                v,
                (i % 2 ? 0.4 : -0.3) + e * 0.3,
                [s * (1 + e * 0.5), s * (1 - e * 0.55), s * (1 + e * 0.5)],
                e * 0.3,
                e * 0.2
            );
        });
        for (const h of this.hauger) h.ferdig();
        this.dukker.tom();
        DUKKER.forEach(([u, v, r], i) => {
            const q = this.gynger[i];
            q.f += (-q.v * 90 - q.f * 3.4) * dt;
            q.v += q.f * dt;
            // Den tipper bort fra der slaget kom.
            this.dukker.legg(
                u,
                y(u, v),
                v,
                r,
                1,
                q.v * Math.cos(q.r - r),
                -q.v * Math.sin(q.r - r)
            );
        });
        this.dukker.ferdig();
        const b = this.ferdigbaat.visible ? this.ferdigbaat : this.skroget,
            sjo = Math.sin(tid * 1.2) * 0.06;
        b.position.y = sjo - 0.05;
        b.rotation.set(
            Math.sin(tid * 0.9) * 0.02,
            Math.PI + Math.sin(tid * 0.4) * 0.02,
            Math.sin(tid * 0.75 + 1) * 0.035
        );
    }
    dispose() {
        this.g.traverse((m) => {
            if (m instanceof T.Mesh) m.geometry.dispose();
        });
        this.til.remove(this.g);
    }
}
