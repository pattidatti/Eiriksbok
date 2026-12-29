// Modellene til de små tingene langs veien, og formene deres.

import * as T from 'three';
import type { Flate, Vegg } from '../regler/flater';
import type { Smaaslag } from '../regler/smaa';
import { lagTilfeldig } from '../regler/tall';
import { GLO, fro } from './bygg';
import {
    medMose,
    myk,
    paa,
    slange,
    stang,
    steinen,
    toner,
    type MykBygg,
    type P3,
} from './funnmodeller';

export type Smaamal = {
    geo: T.BufferGeometry | null;
    flater: Flate[];
    vegger: Vegg[];
    /** Der frøet, reiret eller myntene er. */
    topp: P3;
    /** Krukkene, i et tun rundt origo. */
    plasser: P3[];
};
type Ut = Omit<Smaamal, 'geo'>;
const stolpe = (ut: Ut, x: number, z: number, rad: number, y1: number, y0 = -1) =>
    ut.vegger.push({ x, z, hl: rad, hb: rad, r: 0, y0, y1, rund: true });
const plate = (ut: Ut, x: number, z: number, rad: number, y: number, sprett?: number) =>
    ut.flater.push({ x, z, r: 0, hl: rad, hb: rad, y, rund: true, sprett });

const krukker = (b: MykBygg, ut: Ut) => {
    // En kasse, en sekk og noen planker som krukkene står rundt.
    b.fas(0.05)
        .boks(1.05, 0.8, 0.95, '#b07a48', -0.2, 0.36, -0.5, 0, 0.3)
        .boks(1.13, 0.12, 1.03, '#8a5a34', -0.2, 0.1, -0.5, 0, 0.3)
        .boks(1.13, 0.12, 1.03, '#8a5a34', -0.2, 0.7, -0.5, 0, 0.3)
        .boks(0.72, 0.6, 0.7, '#bd8a55', -0.1, 1.06, -0.55, 0, 0.75)
        .fas(0);
    ut.vegger.push({ x: -0.2, z: -0.5, hl: 0.55, hb: 0.5, r: 0.3, y0: -1, y1: 0.78 });
    ut.vegger.push({ x: -0.1, z: -0.55, hl: 0.36, hb: 0.35, r: 0.75, y0: 0.7, y1: 1.36 });
    b.mal(
        new T.IcosahedronGeometry(0.46, 2),
        (_, y) => toner('#a88a5c', '#d9c08c', y * 1.3),
        0.95,
        0.3,
        -0.55,
        0,
        0.4,
        0,
        [1, 0.86, 0.8]
    );
    b.ror(0.12, 0.2, 0.2, 8, '#c9ae7a', 0.95, 0.72, -0.55).ror(
        0.13,
        0.13,
        0.06,
        8,
        '#7a4a2a',
        0.95,
        0.68,
        -0.55
    );
    ut.plasser.push(
        [0.6, 0, 0.35],
        [-0.95, 0, 0.35],
        [-0.15, 0, 0.7],
        [1.5, 0, 0.1],
        [-1.35, 0, -0.45],
        [0.45, 0, 1.25],
        [-0.75, 0, 1.2]
    );
};
const loststein = (b: MykBygg) => {
    steinen(b, 88, 0, 0.3, 0, [0.72, 0.56, 0.66], '#aeb0bd', 0.7, 0.4, 0, 2);
    const [x, z] = paa(0.7, 0.2);
    stang(b, [x, 0.8, z], [x + 0.03, 1.08, z], 0.02, 0.015, 4, '#5f9a43');
    for (let k = 0; k < 5; k++)
        b.kule(
            0.075,
            '#ffe07a',
            x + 0.03 + Math.sin(k * 1.257) * 0.09,
            1.1,
            z + Math.cos(k * 1.257) * 0.09,
            0,
            k,
            0,
            [1, 0.5, 1],
            0
        );
    b.kule(0.06, '#f29a4a', x + 0.03, 1.13, z, 0, 0, 0, 1, 0);
};
const jordflekk = (b: MykBygg) => {
    b.mal(
        new T.IcosahedronGeometry(1, 3),
        (x, y, z) => toner('#6a4a33', '#96704c', y * 3 + 0.3 * Math.sin(x * 7 + z * 9)),
        0,
        -0.04,
        0,
        0,
        0,
        0,
        [1.15, 0.3, 1.05]
    );
    const r = lagTilfeldig(9);
    for (let i = 0; i < 9; i++) {
        const [x, z] = paa(i * 0.7, 0.75 + r() * 0.45);
        b.kule(
            0.07 + r() * 0.08,
            i % 2 ? '#7d5a3e' : '#a47c56',
            x,
            0.06,
            z,
            i,
            0,
            0,
            [1, 0.8, 1],
            1
        );
    }
    // To pinner i kryss viser hvor det er.
    for (const s of [-1, 1])
        stang(b, [-0.42 * s, 0.3, -0.36], [0.42 * s, 0.34, 0.36], 0.05, 0.04, 5, '#e6d3b0');
};
const blomsten = (b: MykBygg) => {
    slange(
        b,
        [
            [0, -0.1, 0],
            [0.05, 0.45, 0.03],
            [0, 0.95, 0],
        ],
        0.05,
        0.035,
        '#5f9a43',
        6,
        5
    );
    for (const s of [-1, 1])
        b.kule(0.2, '#79b352', s * 0.2, 0.35, 0, 0.3, 0, s * 0.6, [1.3, 0.2, 0.6], 1);
    for (let k = 0; k < 8; k++) {
        const a = k * 0.785;
        b.kule(
            0.22,
            k % 2 ? '#ffd257' : '#ffbf3a',
            Math.sin(a) * 0.26,
            1.02,
            Math.cos(a) * 0.26,
            0.35,
            a,
            0,
            [0.62, 0.24, 1.15],
            1
        );
    }
    b.kule(0.17, GLO, 0, 1.07, 0, 0, 0, 0, [1, 0.7, 1], 2);
};
const hoppesopp = (b: MykBygg, ut: Ut) => {
    slange(
        b,
        [
            [0, -0.4, 0],
            [0.05, 0.15, 0],
            [0, 0.6, 0],
        ],
        0.42,
        0.3,
        (_, y) => toner('#cdb996', '#fbf2e0', y),
        6,
        12
    );
    b.mal(
        new T.SphereGeometry(1.45, 26, 10, 0, 6.2832, 0, 1.65),
        (_, y, __, n) =>
            n < -0.1
                ? toner('#f1dfc4', '#e9c9a8', 0.5)
                : toner('#c93f5a', '#ff7a6a', (y - 0.58) * 1.1),
        0,
        0.5,
        0,
        0,
        0,
        0,
        [1, 0.56, 1]
    );
    b.mal(
        new T.CircleGeometry(1.42, 22).rotateX(Math.PI / 2),
        () => toner('#e4c7a6', '#e4c7a6', 0),
        0,
        0.46,
        0
    );
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
            d = 0.25 + (i % 4) * 0.3;
        b.kule(
            0.17 - d * 0.05,
            '#fff6e4',
            Math.sin(a) * d * 1.05,
            0.5 + 0.8 * Math.sqrt(Math.max(0, 1 - (d * d) / 1.9)),
            Math.cos(a) * d * 1.05,
            Math.cos(a) * d * 0.7,
            0,
            -Math.sin(a) * d * 0.7,
            [1, 0.35, 1],
            1
        );
    }
    for (const [x, z, s] of [
        [1.5, 0.7, 0.24],
        [-1.3, 1.0, 0.18],
        [1.1, -1.3, 0.2],
    ]) {
        b.ror(s * 0.35, s * 0.45, s * 2, 7, '#f7ecd8', x, s, z);
        b.kule(s, '#e2515f', x, s * 2, z, 0, 0, 0, [1, 0.62, 1], 1);
    }
    plate(ut, 0, 0, 1.42, 1.12, 15.5);
    stolpe(ut, 0, 0, 0.45, 0.5);
    ut.topp = [0, 5.4, 0];
};
const reirstolpe = (b: MykBygg, ut: Ut) => {
    const H = 7.4,
        bark = (x: number, y: number, z: number, n: number) =>
            toner(
                toner('#8d8078', '#b9aca0', 0.5 + 0.5 * Math.sin((x - z) * 9 + y * 1.3)).getStyle(),
                '#86ad4c',
                n * 0.8 - y * 0.5
            );
    slange(
        b,
        [
            [0, -0.8, 0],
            [0.12, 2.2, 0.05],
            [-0.1, 4.8, 0.05],
            [0, H, 0],
        ],
        0.52,
        0.3,
        bark,
        9,
        10
    );
    for (let i = 0; i < 5; i++) {
        const [x, z] = paa(i * 1.257 + 0.3, 1);
        slange(
            b,
            [
                [x * 0.25, 0.7, z * 0.25],
                [x * 0.6, 0.15, z * 0.6],
                [x * 1.2, -0.25, z * 1.2],
            ],
            0.24,
            0.07,
            bark,
            5,
            6
        );
    }
    // Greinene er trinn på veien opp.
    for (const [a, y, l] of [
        [0.4, 1.35, 1.35],
        [2.3, 2.7, 1.3],
        [4.3, 4, 1.25],
        [0.2, 5.3, 1.2],
    ] as const) {
        const [x, z] = paa(a, l);
        slange(
            b,
            [
                [0, y - 0.3, 0],
                [x * 0.55, y - 0.12, z * 0.55],
                [x, y + 0.02, z],
            ],
            0.2,
            0.11,
            bark,
            5,
            7
        );
        b.ror(0.5, 0.42, 0.14, 11, '#b28a5c', x, y + 0.08, z).ror(
            0.42,
            0.42,
            0.16,
            11,
            '#d3b07c',
            x,
            y + 0.09,
            z
        );
        plate(ut, x, z, 0.55, y + 0.17);
    }
    for (const [a, l] of [
        [1.1, 1],
        [3.6, 0.9],
        [5.3, 1.05],
    ] as const) {
        const [x, z] = paa(a, l);
        slange(
            b,
            [
                [0, H - 0.9, 0],
                [x * 0.6, H - 0.35, z * 0.6],
                [x, H + 0.35, z],
            ],
            0.17,
            0.05,
            bark,
            5,
            6
        );
    }
    // Reiret.
    for (let i = 0; i < 26; i++) {
        const a = i * 0.72,
            y = H + 0.02 + (i % 4) * 0.09,
            d = 0.62 + (i % 4) * 0.08,
            [x, z] = paa(a, d);
        b.boks(
            0.07,
            0.07,
            0.85,
            i % 3 ? '#a07a4e' : '#7c5a38',
            x,
            y,
            z,
            0.12 * Math.sin(i),
            a + 1.57 + 0.3 * Math.sin(i * 3),
            0
        );
    }
    b.ror(0.72, 0.5, 0.18, 14, '#8a683f', 0, H - 0.04, 0);
    stolpe(ut, 0, 0, 0.5, H - 0.1);
    plate(ut, 0, 0, 0.85, H + 0.08);
    ut.topp = [0, H + 0.62, 0];
};
/** Skiltstolpen. Selve pila er løs, så den kan peke dit det er noe å finne. */
const pekestolpe = (b: MykBygg, ut: Ut) => {
    slange(
        b,
        [
            [0, -0.5, 0],
            [0.04, 0.8, 0],
            [0, 1.75, 0],
        ],
        0.13,
        0.1,
        (_, y) => toner('#7c5033', '#b08254', y * 0.6),
        5,
        7
    );
    b.kjegle(0.17, 0.22, 7, '#8f5a35', 0, 1.84, 0);
    for (let i = 0; i < 6; i++) {
        const [x, z] = paa(i * 1.047, 0.3 + (i % 2) * 0.08);
        steinen(b, i + 3, x, 0.05, z, [0.19, 0.16, 0.17], i % 2 ? '#a9a6b2' : '#8f8b9b', 0.4);
    }
    b.kule(0.09, '#f29a4a', 0.4, 0.28, 0.25, 0, 0, 0, 1, 1);
    stang(b, [0.4, 0, 0.25], [0.4, 0.25, 0.25], 0.02, 0.02, 4, '#5f9a43');
    stolpe(ut, 0, 0, 0.18, 1.8);
};
/** Pila peker langs egen z. */
export const pila = () =>
    fro(4) &&
    myk()
        .fas(0.035)
        .boks(0.11, 0.36, 1.05, '#d8a866', 0.12, 0, 0.12)
        .boks(0.11, 0.27, 0.27, '#d8a866', 0.12, 0, 0.66, 0.785)
        .boks(0.13, 0.05, 0.86, '#fff0cc', 0.125, 0.0, 0.14)
        .boks(0.13, 0.05, 0.26, '#fff0cc', 0.125, 0.075, 0.5, 0.785)
        .boks(0.13, 0.05, 0.26, '#fff0cc', 0.125, -0.075, 0.5, -0.785)
        .geo(0.1);
const vindhull = (b: MykBygg, ut: Ut) => {
    for (let i = 0; i < 9; i++) {
        const [x, z] = paa(i * 0.698, 2.55 + (i % 2) * 0.16),
            h = 0.42 + (i % 3) * 0.2;
        b.mal(
            new T.IcosahedronGeometry(1, 2),
            medMose(i % 2 ? '#b4b3c2' : '#9794a8', 0.45),
            x,
            h * 0.35,
            z,
            0.15,
            i * 0.698,
            0,
            [0.62, h, 0.46]
        );
    }
    b.mal(
        new T.CircleGeometry(2.3, 28).rotateX(-Math.PI / 2),
        (x, _, z) => toner('#e9e4d4', '#a9a493', Math.hypot(x, z) * 0.55),
        0,
        0.07,
        0
    );
    // En virvel er risset inn i steinen.
    for (let i = 0; i < 22; i++) {
        const [x, z] = paa(i * 0.5, 0.25 + i * 0.085);
        b.boks(0.12, 0.05, 0.42, '#7fc0c9', x, 0.09, z, 0, i * 0.5 + 1.45);
    }
    ut.topp = [0, 20, 0];
};
const stubbe = (b: MykBygg, ut: Ut) => {
    const bark = (x: number, y: number, z: number, n: number) =>
        toner(
            toner('#6d4f3c', '#a07a5a', 0.5 + 0.5 * Math.sin(Math.atan2(x, z) * 11 + y)).getStyle(),
            '#86ad4c',
            n * 1.1 - y * 0.35
        );
    b.mal(new T.CylinderGeometry(1.15, 1.45, 1.7, 22, 3, true), bark, 0, 0.45, 0);
    b.mal(
        new T.CylinderGeometry(0.8, 0.8, 0.9, 18, 1, true).scale(-1, 1, 1),
        (_, y) => toner('#1d1210', '#6d4a33', y - 0.4),
        0,
        0.9,
        0
    );
    b.legg(new T.RingGeometry(0.8, 1.16, 22, 1).rotateX(-Math.PI / 2), '#d9b27c', 0, 1.3, 0);
    b.legg(new T.RingGeometry(0.93, 0.99, 22, 1).rotateX(-Math.PI / 2), '#b58a58', 0, 1.31, 0);
    b.legg(new T.CircleGeometry(0.82, 18).rotateX(-Math.PI / 2), '#2a1a14', 0, 0.55, 0);
    for (let i = 0; i < 6; i++) {
        const [x, z] = paa(i * 1.047 + 0.4, 1);
        slange(
            b,
            [
                [x * 1.1, 0.7, z * 1.1],
                [x * 1.7, 0.2, z * 1.7],
                [x * 2.3, -0.3, z * 2.3],
            ],
            0.36,
            0.09,
            bark,
            5,
            7
        );
    }
    for (const [a, y, s] of [
        [1, 0.75, 0.3],
        [1.25, 0.45, 0.24],
        [4.2, 0.9, 0.26],
    ] as const) {
        const [x, z] = paa(a, 1.32);
        b.kule(s, '#f0c27a', x, y, z, 0, 0, 0, [1, 0.35, 1], 1);
    }
    // En liten kvist som har begynt å gro igjen.
    stang(b, [0.95, 1.3, 0.2], [1.1, 2, 0.3], 0.05, 0.03, 5, '#8a6a4c');
    for (const [x, y, z, s] of [
        [1.12, 2.1, 0.32, 0.26],
        [1.3, 1.85, 0.25, 0.18],
        [0.95, 1.9, 0.42, 0.17],
    ])
        b.kule(s, '#9bcb58', x, y, z, 0, x, 0, [1, 0.8, 1], 1);
    for (let i = 0; i < 6; i++) {
        const [x, z] = paa(i * 1.047, 1);
        ut.vegger.push({ x, z, hl: 0.62, hb: 0.2, r: i * 1.047, y0: -1, y1: 1.28 });
    }
    plate(ut, 0, 0, 0.8, 0.56);
    ut.topp = [0, 1.15, 0];
};
const LAGE: Record<Smaaslag, ((b: MykBygg, ut: Ut) => void) | null> = {
    krukker,
    loststein: null,
    myntbue: null,
    gravhaug: null,
    blomstersti: null,
    hoppesopp,
    reirstolpe,
    peker: pekestolpe,
    vindhull,
    stubbe,
};
const ferdige = new Map<Smaaslag, Smaamal>();
export const smaamal = (slag: Smaaslag): Smaamal => {
    let m = ferdige.get(slag);
    if (!m) {
        fro(slag.length * 17);
        const ut: Ut = { flater: [], vegger: [], topp: [0, 1, 0], plasser: [] },
            f = LAGE[slag],
            b = myk();
        f?.(b, ut);
        ferdige.set(slag, (m = { ...ut, geo: f ? b.geo(0.24) : null }));
    }
    return m;
};
const enkelt =
    (f: (b: MykBygg) => void, skygge = 0.2) =>
    () => {
        fro(3);
        const b = myk();
        f(b);
        return b.geo(skygge);
    };
export const steinformen = enkelt(loststein);
export const jordformen = enkelt(jordflekk);
export const blomstformen = enkelt(blomsten, 0.1);
/** Krukka som kan knuses. Fargen er ulik fra krukke til krukke. */
export const krukkeformen = enkelt((b) => {
    const p = [
        [0, 0],
        [0.24, 0],
        [0.36, 0.16],
        [0.39, 0.34],
        [0.32, 0.54],
        [0.2, 0.66],
        [0.19, 0.72],
        [0.27, 0.78],
        [0.27, 0.83],
        [0.17, 0.83],
        [0.13, 0.7],
    ].map(([x, y]) => new T.Vector2(x, y));
    b.legg(new T.LatheGeometry(p, 16), '!#ffffff', 0, -0.02, 0);
    b.legg(new T.TorusGeometry(0.375, 0.022, 5, 18).rotateX(Math.PI / 2), '#fff1d6', 0, 0.4, 0);
    for (let k = 0; k < 9; k++) {
        const [x, z] = paa(k * 0.698, 0.385);
        b.kule(0.035, '#fff1d6', x, 0.28, z, 0, 0, 0, 1, 0);
    }
});
export const myntformen = enkelt((b) => {
    b.legg(new T.CylinderGeometry(0.27, 0.27, 0.07, 18).rotateX(Math.PI / 2), '#f2a93a');
    b.legg(new T.TorusGeometry(0.25, 0.045, 6, 18), '#ffd257');
    b.boks(0.13, 0.13, 0.1, '#ffe9a0', 0, 0, 0, 0, 0, 0.785);
}, 0);
export const slettSmaamaler = () => {
    for (const m of ferdige.values()) m.geo?.dispose();
    ferdige.clear();
};
/** En varde med en stang i. Vimpelen heises når du når toppen. */
export const stangform = () => {
    fro(12);
    const b = myk();
    for (let i = 0; i < 9; i++) {
        const [x, z] = paa(i * 0.7, 0.62 - (i % 2) * 0.12);
        steinen(b, i + 70, x, 0.1, z, [0.36, 0.27, 0.32], i % 2 ? '#c3b7c0' : '#a79cb2', 0.5, i);
    }
    for (let i = 0; i < 6; i++) {
        const [x, z] = paa(i * 1.05 + 0.4, 0.34);
        steinen(b, i + 80, x, 0.42, z, [0.29, 0.22, 0.27], '#b6abb8', 0.4, i);
    }
    steinen(b, 88, 0.02, 0.68, 0, [0.31, 0.2, 0.3], '#c9bcc1', 0.55);
    stang(b, [0, 0, 0], [0.03, 4.1, 0], 0.075, 0.05, 7, '#a9764a');
    b.kule(0.13, '#ffd257', 0.03, 4.2, 0, 0, 0, 0, 1, 1);
    for (const y of [0.9, 1.06, 1.22]) b.ror(0.095, 0.095, 0.07, 8, '#f1dcb0', 0.01, y, 0);
    return b.geo(0.1);
};
/** Duken, med to spisser. Den henger ut fra stanga langs egen x. */
export const vimpelform = () => {
    const N = 12,
        L = 2.5,
        p: number[] = [],
        bolge = (u: number) => Math.sin(u * 5.4) * 0.17 * u,
        kant = (u: number): [number, number] => {
            const h = 0.52 - 0.17 * u;
            return [-h, h];
        };
    for (const s of [1, -1])
        for (let i = 0; i < N; i++)
            for (let k = 0; k < 4; k++) {
                const [u, w] = [i / N, (i + 1) / N],
                    q = (e: number, f: number): number[] => {
                        const [a, o] = kant(e),
                            // Splitten i enden: midten stopper før spissene.
                            kutt = 1 - 0.3 * jevn01((e - 0.7) / 0.3) * (1 - Math.abs(f * 2 - 1));
                        return [e * L * kutt + 0.04, a + (o - a) * f, bolge(e) + s * 0.012];
                    },
                    [a, b, d, e] = [q(u, k / 4), q(w, k / 4), q(w, (k + 1) / 4), q(u, (k + 1) / 4)];
                p.push(
                    ...(s > 0
                        ? [...a, ...b, ...d, ...a, ...d, ...e]
                        : [...a, ...d, ...b, ...a, ...e, ...d])
                );
            }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return myk().legg(g, '!#ffffff').geo(0);
};
const jevn01 = (u: number) => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
