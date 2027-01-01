// Delene til orkene, gastene, ormene og steinfolket, og pynten som skiller variantene i alle familiene.
// `monstre.ts` beveger dem. Alt ser mot +z. «!» får fargen til varianten, og «*» lyser i mørket.

import * as T from 'three';
import { ny, tilf, type Bygg } from './bygg';
import { GROV, ball, dreid, ring, slange, stang } from './former';

type V3 = [number, number, number];
type Deler = Record<string, Bygg>;
const speil = (f: (s: 1 | -1) => void) => {
    f(-1);
    f(1);
};
const pigg = (b: Bygg, p: V3, r: number, h: number, f: string, rx = 0, rz = 0, n = 5) =>
    b.legg(new T.ConeGeometry(r, h, GROV.paa ? 3 : n), f, ...p, rx, 0, rz);
const JERN = '#6f6a78',
    EGG = '#cfd0da',
    RUST = '#8a5a40',
    LAER = '#5a3b2a',
    LAER2 = '#74503a',
    BEIN = '#eee3c8',
    TRE = '#6b4a30';

/* ---------- orkene: brede, krokete og kledd i skrapjern ---------- */
const ork = (d: Deler) => {
    const H1 = '!#6f9152',
        H2 = '!#587643',
        H3 = '!#8bab68';
    const k = (d.orkkropp = ny());
    // Skuldrene er dobbelt så brede som hofta, og ryggen er krum.
    ball(k, 0.34, H1, 0, 0.5, 0, 0.25, 0, 0, [1.35, 1.05, 0.95], 2);
    ball(k, 0.27, H3, 0, 0.44, 0.15, 0.1, 0, 0, [1.35, 1, 0.75], 2);
    ball(k, 0.25, H2, 0, 0.66, -0.13, 0, 0, 0, [1.5, 0.8, 0.9], 1);
    ball(k, 0.25, H1, 0, 0.14, 0.02, 0, 0, 0, [1.1, 0.95, 0.95], 2);
    speil((s) => ball(k, 0.17, H1, s * 0.41, 0.64, -0.02, 0, 0, 0, [1.1, 1, 1.1], 1));
    // Reima på skrå, og en skulderplate av jern med pigger på den ene siden.
    slange(
        k,
        [
            [-0.38, 0.72, 0.12],
            [0, 0.45, 0.39],
            [0.26, 0.12, 0.24],
        ],
        0.05,
        0.05,
        LAER,
        6,
        5
    );
    slange(
        k,
        [
            [-0.38, 0.72, -0.1],
            [0, 0.48, -0.36],
            [0.26, 0.12, -0.2],
        ],
        0.05,
        0.05,
        LAER,
        6,
        5
    );
    ball(k, 0.23, JERN, -0.44, 0.7, -0.02, 0, 0, 0.45, [1.1, 0.7, 1.15], 1);
    for (const [x, y, z, r] of [
        [-0.42, 0.94, 0, 0.2],
        [-0.6, 0.85, 0.08, 0.75],
        [-0.55, 0.86, -0.14, 0.6],
    ])
        pigg(k, [x, y, z], 0.05, 0.22, BEIN, 0, r);
    // Beltet med en hodeskalle, og et skjørt av lær og pels.
    dreid(
        k,
        [
            [0.29, -0.04],
            [0.32, 0.02],
            [0.3, 0.08],
        ],
        12,
        LAER2
    );
    ball(k, 0.09, BEIN, 0, 0.03, 0.31, 0, 0, 0, [1, 1, 0.8], 1);
    speil((s) => ball(k, 0.026, '#2a1f22', s * 0.036, 0.04, 0.375, 0, 0, 0, 1, 0));
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283;
        k.legg(
            new T.ConeGeometry(0.14, 0.42 - (i % 2) * 0.1, 4),
            i % 3 ? LAER : LAER2,
            Math.sin(a) * 0.23,
            -0.18,
            Math.cos(a) * 0.21,
            Math.PI,
            a,
            0,
            [1, 1, 0.35]
        );
    }
    const h = (d.orkhode = ny());
    // Lav panne, stor kjeve og hoggtenner som går oppover.
    ball(h, 0.22, H1, 0, 0.2, 0, 0, 0, 0, [1, 0.92, 1.1], 2);
    ball(h, 0.19, H3, 0, 0.06, 0.1, 0, 0, 0, [1.2, 0.72, 1], 2);
    h.boks(0.34, 0.065, 0.11, H2, 0, 0.27, 0.18, 0.2);
    ball(h, 0.065, H2, 0, 0.16, 0.25, 0, 0, 0, [1.15, 0.75, 0.8], 1);
    slange(
        h,
        [
            [-0.12, 0.05, 0.25],
            [0, 0.03, 0.3],
            [0.12, 0.05, 0.25],
        ],
        0.02,
        0.02,
        '#3b2028',
        5,
        4
    );
    speil((s) => {
        ball(h, 0.05, '*#ffcf3a', s * 0.1, 0.215, 0.215, 0, 0, s * 0.3, [1.2, 0.7, 0.6], 1);
        slange(
            h,
            [
                [s * 0.1, 0.02, 0.25],
                [s * 0.15, 0.1, 0.32],
                [s * 0.14, 0.21, 0.31],
            ],
            0.035,
            0.006,
            BEIN,
            5,
            5
        );
        // Lange ører, det ene med en ring.
        h.legg(
            new T.ConeGeometry(0.08, 0.38, 4),
            H2,
            s * 0.35,
            0.24,
            -0.04,
            0,
            0,
            s * -1.25,
            [1, 1, 0.4]
        );
    });
    ring(h, 0.045, 0.012, '#e0b040', 6.283, 8, 0.42, 0.18, -0.03);
    const a = (d.orkarm = ny());
    ball(a, 0.14, H1, 0, -0.05, 0, 0, 0, 0, [1, 1.2, 1], 1);
    slange(
        a,
        [
            [0, 0, 0],
            [0.02, -0.28, -0.04],
            [0, -0.56, 0.05],
        ],
        0.12,
        0.105,
        H1,
        6,
        7
    );
    dreid(
        a,
        [
            [0.115, -0.52],
            [0.13, -0.42],
            [0.115, -0.34],
        ],
        8,
        LAER
    );
    ball(a, 0.115, H2, 0, -0.62, 0.06, 0, 0, 0, [1, 1, 1.1], 1);
    const f = (d.orkbein = ny());
    slange(
        f,
        [
            [0, 0.05, 0],
            [0, -0.26, 0.08],
            [0, -0.56, 0],
        ],
        0.15,
        0.1,
        H1,
        6,
        7
    );
    dreid(
        f,
        [
            [0.12, -0.62],
            [0.13, -0.5],
            [0.11, -0.38],
        ],
        8,
        LAER
    );
    ball(f, 0.13, LAER2, 0, -0.62, 0.08, 0, 0, 0, [0.95, 0.6, 1.5], 1);

    /* våpnene ligger langs +z ut av hånda */
    const kl = (d.orkkloyver = ny());
    stang(kl, [0, 0, -0.22], [0, 0, 0.3], 0.035, 0.035, TRE, 6);
    kl.boks(0.035, 0.3, 0.62, JERN, 0, 0.06, 0.58).boks(0.012, 0.09, 0.66, EGG, 0, -0.12, 0.58);
    kl.legg(new T.ConeGeometry(0.13, 0.26, 4), EGG, 0, 0.02, 0.98, Math.PI / 2, 0, 0, [0.12, 1, 1]);
    ball(kl, 0.035, RUST, 0.02, 0.1, 0.5, 0, 0, 0, [0.4, 1, 1.4], 0);
    const sp = (d.orkspyd = ny());
    stang(sp, [0, 0, -0.85], [0, 0, 0.95], 0.03, 0.026, TRE, 5);
    sp.legg(new T.ConeGeometry(0.1, 0.42, 4), EGG, 0, 0, 1.12, Math.PI / 2, 0, 0, [1, 1, 0.3]);
    ring(sp, 0.045, 0.022, '#a8342a', 6.283, 6, 0, 0, 0.86);
    pigg(sp, [0.05, -0.12, 0.8], 0.04, 0.22, '#a8342a', Math.PI);
    const ok = (d.orkoks = ny());
    stang(ok, [0, 0, -0.18], [0, 0, 0.62], 0.032, 0.032, TRE, 5);
    ok.legg(
        new T.CylinderGeometry(0.26, 0.26, 0.035, 10, 1, false, -1.1, 2.2),
        EGG,
        0,
        -0.04,
        0.5,
        0,
        0,
        Math.PI / 2
    );
    ball(ok, 0.06, JERN, 0, 0, 0.5, 0, 0, 0, [0.8, 1.2, 1.2], 0);
    const tr = (d.orktromme = ny());
    // Tromma henger på magen, med strammet skinn og bein rundt.
    tr.legg(new T.CylinderGeometry(0.3, 0.25, 0.36, 12), '#8a2f28', 0, 0.02, 0.44, 0.35);
    tr.legg(new T.CylinderGeometry(0.29, 0.29, 0.03, 12), '#efdcb4', 0, 0.2, 0.505, 0.35);
    ring(tr, 0.3, 0.025, LAER, 6.283, 12, 0, 0.185, 0.5, Math.PI / 2 + 0.35);
    for (let i = 0; i < 5; i++)
        pigg(tr, [(i - 2) * 0.12, -0.02, 0.72], 0.03, 0.26, BEIN, 0.35, 0, 4);
    const ko = (d.orkkolle = ny());
    stang(ko, [0, 0, -0.1], [0, 0, 0.5], 0.025, 0.03, TRE, 5);
    ball(ko, 0.09, BEIN, 0, 0, 0.55, 0, 0, 0, 1, 1);
    /* det de har på hodet */
    const hj = (d.orkhjelm = ny());
    dreid(
        hj,
        [
            [0.27, 0.2],
            [0.27, 0.32],
            [0.2, 0.44],
            [0, 0.5],
        ],
        9,
        JERN
    );
    hj.boks(0.05, 0.24, 0.04, JERN, 0, 0.18, 0.29, -0.1);
    speil((s) =>
        slange(
            hj,
            [
                [s * 0.2, 0.34, 0],
                [s * 0.42, 0.42, 0.02],
                [s * 0.44, 0.66, 0.08],
            ],
            0.07,
            0.008,
            BEIN,
            6,
            5
        )
    );
    const km = (d.orkkam = ny());
    for (let i = 0; i < 6; i++)
        pigg(
            km,
            [0, 0.42 - Math.abs(i - 1.5) * 0.02, 0.16 - i * 0.085],
            0.055,
            0.32,
            i % 2 ? '#c42e22' : '#e5502e',
            -0.3 - i * 0.18,
            0,
            4
        );
    const he = (d.orkhette = ny());
    dreid(
        he,
        [
            [0.29, 0.02],
            [0.27, 0.22],
            [0.22, 0.38],
            [0.08, 0.48],
            [0, 0.5],
        ],
        9,
        LAER2,
        0,
        0,
        -0.05,
        -0.12
    );
    pigg(he, [0.1, 0.52, -0.08], 0.03, 0.34, '#a8342a', -0.3, -0.3, 4);
};

/* ---------- gastene: en hette uten ansikt, og filler som henger i lufta ---------- */
const gast = (d: Deler) => {
    const G1 = '!#cfe3e0',
        G2 = '!#a5c0c4',
        G3 = '!#86a3ad',
        TOM = '#141a26';
    const k = (d.gastkropp = ny());
    dreid(
        k,
        [
            [0.12, -0.3],
            [0.24, 0],
            [0.3, 0.35],
            [0.33, 0.62],
            [0.2, 0.8],
        ],
        11,
        G2
    );
    ball(k, 0.26, G1, 0, 0.62, -0.02, 0, 0, 0, [1.45, 0.7, 1], 2);
    // Fillene i kanten: lange og ulike, så han aldri ser hel ut.
    for (let i = 0; i < (GROV.paa ? 7 : 13); i++) {
        const a = i * 0.4833 * 1.0001,
            l = 0.6 + tilf() * 0.55;
        k.legg(
            new T.ConeGeometry(0.12, l, 4),
            [G1, G2, G3][i % 3],
            Math.sin(a) * 0.22,
            -0.02 - l * 0.4,
            Math.cos(a) * 0.22,
            Math.PI - Math.cos(a) * 0.12,
            a,
            Math.sin(a) * 0.12,
            [1, 1, 0.3]
        );
    }
    ball(k, 0.1, '*#bff6ff', 0, 0.46, 0.2, 0, 0, 0, [1, 1.2, 0.6], 1);
    const h = (d.gasthode = ny());
    // Hetta er spiss bak, og det er bare mørke og to øyne inni.
    ball(h, 0.3, G1, 0, 0.18, -0.04, 0, 0, 0, [0.95, 1.08, 1], 2);
    h.legg(new T.ConeGeometry(0.2, 0.5, 7), G2, 0, 0.42, -0.24, -1.05);
    ball(h, 0.22, TOM, 0, 0.15, 0.12, 0, 0, 0, [0.9, 1.1, 0.85], 2);
    ring(h, 0.215, 0.05, G2, 6.283, 12, 0, 0.15, 0.17, -0.08, 0, 0);
    speil((s) =>
        ball(h, 0.055, '*#dffcff', s * 0.085, 0.2, 0.3, 0, 0, s * 0.35, [0.85, 1.25, 0.5], 1)
    );
    // Munnen er et langt, åpent hull.
    ball(h, 0.06, '#05070d', 0, 0.03, 0.3, 0, 0, 0, [0.8, 1.5, 0.4], 1);
    const a = (d.gastarm = ny());
    slange(
        a,
        [
            [0, 0, 0],
            [0, -0.24, 0.02],
            [0, -0.52, 0.04],
        ],
        0.1,
        0.17,
        G2,
        6,
        7
    );
    for (let i = 0; i < 4; i++)
        a.legg(
            new T.ConeGeometry(0.08, 0.4, 4),
            i % 2 ? G1 : G3,
            (i - 1.5) * 0.07,
            -0.64,
            -0.05,
            Math.PI,
            0,
            0,
            [1, 1, 0.35]
        );
    for (let i = 0; i < 3; i++)
        slange(
            a,
            [
                [(i - 1) * 0.05, -0.5, 0.08],
                [(i - 1) * 0.08, -0.66, 0.14],
                [(i - 1) * 0.07, -0.78, 0.09],
            ],
            0.026,
            0.006,
            '#e8f4f0',
            4,
            4
        );
    const l = (d.gastlykt = ny());
    ring(l, 0.07, 0.014, '#3a3440', 6.283, 8, 0, -0.03, 0);
    l.legg(new T.ConeGeometry(0.15, 0.12, 6), '#3a3440', 0, -0.14, 0);
    l.legg(new T.CylinderGeometry(0.1, 0.1, 0.22, 6), '*#ffd25a', 0, -0.3, 0);
    l.legg(new T.CylinderGeometry(0.14, 0.14, 0.05, 6), '#3a3440', 0, -0.43, 0);
};

/* ---------- ormene ---------- */
const orm = (d: Deler) => {
    const O1 = '!#8a9a5a',
        O2 = '!#5d6b40',
        BUK = '!#d9d2a0';
    const h = (d.ormhode = ny());
    // Flatt hode som er bredest bak, med en mørk pil i nakken.
    ball(h, 0.2, O1, 0, 0, 0, 0, 0, 0, [1.25, 0.72, 1.15], 2);
    ball(h, 0.15, O1, 0, -0.015, 0.24, 0, 0, 0, [1, 0.62, 1.2], 2);
    h.legg(
        new T.ConeGeometry(0.12, 0.34, 4),
        O2,
        0,
        0.115,
        0.02,
        Math.PI / 2,
        0,
        0,
        [1.2, 1, 0.25]
    );
    speil((s) => {
        ball(h, 0.055, '*#ffb02e', s * 0.15, 0.07, 0.17, 0, 0, 0, [0.7, 0.9, 1.1], 1);
        ball(h, 0.022, '#1a1010', s * 0.183, 0.075, 0.185, 0, 0, 0, [0.5, 1.7, 0.6], 0);
        h.boks(0.05, 0.035, 0.2, O2, s * 0.14, 0.12, 0.15, 0.1, s * -0.2, s * -0.3);
        pigg(h, [s * 0.075, -0.14, 0.33], 0.022, 0.16, '#fffbe8', Math.PI);
    });
    const kj = (d.ormkjeve = ny());
    ball(kj, 0.14, BUK, 0, -0.02, 0.18, 0, 0, 0, [1.05, 0.35, 1.5], 1);
    slange(
        kj,
        [
            [0, 0.02, 0.28],
            [0, 0.03, 0.44],
            [0.05, 0.01, 0.56],
        ],
        0.018,
        0.006,
        '#d8344a',
        4,
        4
    );
    slange(
        kj,
        [
            [0, 0.03, 0.42],
            [-0.05, 0.01, 0.56],
        ],
        0.012,
        0.006,
        '#d8344a',
        3,
        4
    );
    const l = (d.ormledd = ny());
    // Ett ledd. Tolv av dem på rekke blir en hel orm.
    ball(l, 0.2, (_, y) => (y < -0.07 ? BUK : O1), 0, 0, 0, 0, 0, 0, [1, 0.86, 1.5], 2);
    l.legg(new T.OctahedronGeometry(0.12, 0), O2, 0, 0.125, 0, 0, 0.785, 0, [1.2, 0.5, 1.2]);
    const kam = (d.ormkam = ny());
    pigg(kam, [0, 0.26, -0.03], 0.09, 0.3, '!#c9a25a', -0.5, 0, 4);
    const v = (d.ormhorn = ny());
    speil((s) =>
        slange(
            v,
            [
                [s * 0.12, 0.1, -0.08],
                [s * 0.22, 0.26, -0.2],
                [s * 0.2, 0.38, -0.42],
            ],
            0.05,
            0.008,
            BEIN,
            6,
            5
        )
    );
    for (let i = 0; i < 3; i++)
        pigg(v, [0, 0.17, 0.02 - i * 0.13], 0.045, 0.2, '!#c9a25a', -0.7, 0, 4);
};

/* ---------- steinfolket: kampesteiner som har reist seg ---------- */
const stein = (d: Deler) => {
    const S1 = '!#8f8b86',
        S2 = '!#75716f',
        S3 = '!#a8a49c',
        MOSE = '#6f8f45',
        klump = (b: Bygg, r: number, f: string, p: V3, s: V3, v = 0) =>
            b.legg(new T.DodecahedronGeometry(r, 0), f, ...p, v, v * 1.7, v * 0.6, s);
    const k = (d.steinkropp = ny());
    klump(k, 0.56, S1, [0, 0.34, -0.02], [1.15, 0.95, 0.95], 0.3);
    klump(k, 0.4, S2, [-0.22, 0.62, -0.12], [1.1, 0.8, 1], 1.1);
    klump(k, 0.38, S3, [0.28, 0.56, -0.06], [1, 0.9, 1], 2);
    klump(k, 0.36, S2, [0, -0.02, 0.02], [1.2, 0.8, 1], 0.7);
    // Mose på ryggen og en sprekk som lyser i brystet når den er våken.
    ball(k, 0.34, MOSE, -0.1, 0.86, -0.16, 0, 0, 0, [1.4, 0.3, 1], 1);
    ball(k, 0.18, '#86a653', 0.3, 0.84, -0.1, 0, 0, 0, [1.2, 0.35, 1.1], 1);
    for (let i = 0; i < 4; i++)
        pigg(
            k,
            [-0.3 + i * 0.13, 0.98, -0.2 + (i % 2) * 0.12],
            0.025,
            0.2,
            '#93b45a',
            (i % 2) * 0.3,
            0.2,
            3
        );
    const h = (d.steinhode = ny());
    klump(h, 0.25, S3, [0, 0.12, 0.02], [1.1, 0.85, 1], 0.5);
    h.boks(0.46, 0.1, 0.16, S2, 0, 0.22, 0.16, 0.15, 0.1);
    h.boks(0.34, 0.12, 0.2, S1, 0, -0.04, 0.12, -0.05, -0.08);
    speil((s) => ball(h, 0.05, '*#ffc24a', s * 0.11, 0.13, 0.22, 0, 0, 0, [1.2, 0.8, 0.6], 1));
    const a = (d.steinarm = ny());
    klump(a, 0.2, S2, [0, -0.02, 0], [1, 1, 1], 0.4);
    klump(a, 0.17, S1, [0.02, -0.3, 0], [0.9, 1.2, 0.9], 1.3);
    klump(a, 0.3, S3, [0, -0.7, 0.05], [1, 0.95, 1], 0.9);
    klump(a, 0.12, S2, [0.14, -0.86, 0.2], [1, 1, 1], 2);
    const f = (d.steinbein = ny());
    klump(f, 0.2, S2, [0, -0.08, 0], [1, 1.1, 1], 0.2);
    klump(f, 0.25, S1, [0, -0.38, 0.05], [1.05, 0.8, 1.2], 1.6);
    const kr = (d.steinkrystall = ny());
    for (const [x, y, z, l, rx, rz] of [
        [-0.3, 0.98, -0.2, 0.62, -0.4, 0.45],
        [0.02, 1.1, -0.25, 0.85, -0.35, 0],
        [0.32, 0.95, -0.2, 0.56, -0.3, -0.5],
        [-0.12, 0.96, 0.05, 0.4, 0.3, 0.25],
        [0.2, 0.9, 0.12, 0.34, 0.45, -0.3],
    ])
        kr.legg(new T.OctahedronGeometry(0.15, 0), '*#e8f2ff', x, y, z, rx, 0.4, rz, [
            0.75,
            l * 3.3,
            0.75,
        ]);
};

/* ---------- pynten som skiller variantene i de gamle familiene ---------- */
const pynt = (d: Deler) => {
    const is = (d.pyntis = ny());
    const glo = (d.pyntglo = ny());
    const skygge = (d.pyntskygge = ny());
    for (let i = 0; i < 7; i++) {
        const x = ((i % 3) - 1) * 0.17,
            z = 0.3 - i * 0.12,
            h = 0.36 + ((i * 5) % 4) * 0.1,
            rz = -x * 2.4;
        is.legg(
            new T.OctahedronGeometry(0.075, 0),
            i % 2 ? '#bfeeff' : '#e8fbff',
            x,
            h * 0.35,
            z,
            -0.45,
            i,
            rz,
            [1, h * 6, 1]
        );
        glo.legg(
            new T.TetrahedronGeometry(0.11, 0),
            i % 2 ? '#3a2826' : '#523230',
            x,
            h * 0.25,
            z,
            -0.5,
            i,
            rz,
            [0.9, h * 5, 0.9]
        );
        ball(
            glo,
            0.06,
            i % 2 ? '*#ff7a24' : '*#ffc23a',
            x * 1.2,
            0.03,
            z + 0.05,
            0,
            0,
            0,
            [1, 0.6, 1.2],
            0
        );
        skygge.legg(
            new T.OctahedronGeometry(0.08, 0),
            i % 2 ? '*#a06cff' : '#4a3570',
            x,
            h * 0.35,
            z,
            -0.7,
            i,
            rz,
            [0.8, h * 6, 0.8]
        );
    }
    const tang = (d.pynttang = ny());
    for (let i = 0; i < 10; i++) {
        const s = i % 2 ? 1 : -1,
            z = 0.36 - i * 0.085;
        slange(
            tang,
            [
                [0, 0.06, z],
                [s * 0.26, 0.02, z + 0.03],
                [s * (0.36 + (i % 3) * 0.04), -0.3 - (i % 4) * 0.07, z],
            ],
            0.045,
            0.014,
            ['#3f8a66', '#2f6b52', '#5aa877'][i % 3],
            5,
            4
        );
    }
    ball(tang, 0.09, '#e88a6a', 0.05, 0.1, 0.1, 0, 0, 0, [1.4, 0.4, 1.4], 0);
    const sopp = (d.pyntsopp = ny());
    for (const [x, z, s, r] of [
        [0, 0.18, 1, 0],
        [-0.16, -0.02, 0.75, 0.4],
        [0.17, -0.1, 0.85, -0.35],
        [0.02, -0.26, 0.6, 0],
    ]) {
        stang(sopp, [x, -0.04, z], [x - r * 0.2, 0.2 * s, z], 0.04 * s, 0.03 * s, '#efe4cc', 5);
        dreid(
            sopp,
            [
                [0.15 * s, 0],
                [0.12 * s, 0.07 * s],
                [0, 0.12 * s],
            ],
            8,
            '#b8d43a',
            x - r * 0.2,
            0.19 * s,
            z,
            0,
            0,
            r
        );
        ball(
            sopp,
            0.025 * s,
            '*#f4ffb0',
            x - r * 0.2 + 0.05 * s,
            0.27 * s,
            z + 0.05 * s,
            0,
            0,
            0,
            1,
            0
        );
    }
    const hette = (d.pynthette = ny());
    dreid(
        hette,
        [
            [0.42, 0.08],
            [0.4, 0.3],
            [0.3, 0.52],
            [0.12, 0.68],
            [0, 0.72],
        ],
        10,
        '#3f5a3a',
        0,
        0,
        -0.07,
        -0.18
    );
    slange(
        hette,
        [
            [0, 0.66, -0.2],
            [0.06, 0.72, -0.42],
            [0.16, 0.56, -0.56],
        ],
        0.12,
        0.03,
        '#4d6c46',
        5,
        5
    );
    ball(hette, 0.06, '#e0b040', 0.17, 0.52, -0.57, 0, 0, 0, 1, 0);
    const mank = (d.pyntmank = ny());
    for (let i = 0; i < 16; i++) {
        const a = ((i % 8) / 7 - 0.5) * 3.6;
        mank.legg(
            new T.ConeGeometry(0.09, 0.42, 4),
            i % 3 ? '!#8d8a94' : '!#c9c6cc',
            Math.sin(a) * 0.24,
            0.02 + Math.cos(a) * 0.2,
            0.1 - (i > 7 ? 0.18 : 0),
            -1.3,
            0,
            -a,
            [1, 1, 0.5]
        );
    }
    /* det de kaster, og fakkelen de holder i hånda */
    const f = (d.pyntfakkel = ny());
    stang(f, [0, 0, -0.15], [0, 0, 0.55], 0.035, 0.045, TRE, 5);
    ball(f, 0.1, '#3a2a22', 0, 0, 0.6, 0, 0, 0, [1, 1, 1.3], 0);
    f.legg(new T.ConeGeometry(0.12, 0.38, 5), '*#ff8a2a', 0, 0.06, 0.74, 0.9);
    f.legg(new T.ConeGeometry(0.07, 0.26, 5), '*#ffe27a', 0, 0.05, 0.72, 0.9);
    const g = (d.pyntgift = ny());
    ball(g, 0.2, '*#9ade3a', 0, 0, 0, 0, 0, 0, [1, 1, 1.4], 1);
    ball(g, 0.1, '#5f8f24', 0.05, 0.1, -0.24, 0, 0, 0, 1, 0);
    const st = (d.pyntstein = ny());
    st.legg(new T.DodecahedronGeometry(0.5, 0), '#8f8a90', 0, 0, 0);
    const ly = (d.pyntlys = ny());
    ball(ly, 0.17, '*#fff0b0', 0, 0, 0, 0, 0, 0, 1, 1);
};

export const slektdeler = [ork, gast, orm, stein, pynt];
