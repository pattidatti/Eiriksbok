// Delene folk er satt sammen av. Hver del har nullpunktet i leddet den henger i,
// og «!» i fargen betyr at den farges for hver enkelt: hud, hår, kjole eller bukse.

import * as T from 'three';
import { klem } from '../regler/tall';
import { fro, ny, type Bygg } from './bygg';
import { GROV, ball, dreid, lokk, ring, slange, stang, toy } from './former';

const LAER2 = '#5c3b28',
    GULL = '#f2c04e',
    LIN = '#f6e9c8',
    TREV = '#9a6a42';

const maske = () => {
    // Hvit fuglemaske med rød stripe, som i Tåkelandet.
    const b = ny(),
        g = new T.SphereGeometry(0.284, 14, 8, 0, Math.PI, 0.9, 1.35);
    b.legg(
        g,
        (_, y) => (y > 0.33 && y < 0.37 ? '#c8503a' : '#f6f0ff'),
        0,
        0.27,
        0,
        0.02,
        0,
        0,
        [1, 1, 1]
    );
    for (const s of [-1, 1]) {
        ball(
            b,
            0.056,
            '#1b1230',
            s * 0.1,
            0.285,
            0.248,
            0,
            s * 0.35,
            s * 0.25,
            [1.15, 0.72, 0.4],
            2
        );
        ball(b, 0.014, '#9fe8ff', s * 0.1, 0.287, 0.272, 0, 0, 0, 1, 1);
        slange(
            b,
            [
                [s * 0.2, 0.38, 0.17],
                [s * 0.27, 0.48, 0.12],
                [s * 0.3, 0.6, 0.02],
            ],
            0.03,
            0.006,
            '#c8503a',
            5,
            5
        );
    }
    return dreid(
        b,
        [
            [0.062, 0],
            [0.045, 0.08],
            [0.018, 0.16],
            [0, 0.19],
        ],
        7,
        '#e2b04a',
        0,
        0.225,
        0.255,
        1.95
    );
};
const skaft = (b: Bygg, l: number, r = 0.027) => {
    slange(
        b,
        [
            [0, 0, -0.16],
            [0, 0.012, 0.1],
            [0, -0.01, l * 0.6],
            [0, 0, l],
        ],
        r * 1.15,
        r,
        TREV,
        6,
        6
    );
    for (let i = 0; i < 4; i++)
        ring(b, r * 1.2, 0.008, LAER2, Math.PI * 2, 7, 0, 0.004, -0.06 + i * 0.04);
    return b;
};
const blad = (
    b: Bygg,
    punkter: [number, number][],
    tykk: number,
    f: string,
    ...r: Parameters<Bygg['boks']> extends [number, number, number, unknown, ...infer R] ? R : never
) => {
    const s = new T.Shape();
    punkter.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const g = new T.ExtrudeGeometry(s, {
        depth: tykk * 0.3,
        bevelEnabled: true,
        bevelThickness: tykk * 0.5,
        bevelSize: tykk * 0.5,
        bevelSegments: 1,
    });
    g.translate(0, 0, -tykk * 0.15);
    g.rotateY(-Math.PI / 2);
    return b.legg(g, f, ...r);
};
const oksSten = () => {
    const b = skaft(ny(), 0.72, 0.03);
    ball(b, 0.1, '!#ffffff', 0, -0.07, 0.62, 0.2, 0, 0, [0.42, 1.75, 0.85], 0);
    for (let i = 0; i < 3; i++)
        ring(
            b,
            0.05,
            0.012,
            '#d8bf8c',
            Math.PI * 2,
            8,
            0,
            0.0,
            0.585 + i * 0.032,
            0,
            0,
            0,
            [0.9, 1.15, 1]
        );
    return b;
};
const oks = () => {
    const b = skaft(ny(), 0.78);
    blad(
        b,
        [
            [0.52, 0.06],
            [0.7, 0.06],
            [0.7, -0.05],
            [0.8, -0.24],
            [0.68, -0.3],
            [0.56, -0.3],
            [0.44, -0.24],
            [0.54, -0.06],
        ],
        0.04,
        '!#ffffff'
    );
    blad(
        b,
        [
            [0.8, -0.24],
            [0.68, -0.32],
            [0.56, -0.32],
            [0.44, -0.24],
            [0.56, -0.265],
            [0.68, -0.265],
        ],
        0.02,
        '#f6f8ff'
    );
    ball(b, 0.05, '!#d8d8d8', 0, 0.05, 0.61, 0, 0, 0, [0.7, 0.8, 1.2], 1);
    return ring(b, 0.036, 0.012, GULL, Math.PI * 2, 8, 0, 0, 0.5);
};
const hakkeSten = () => {
    const b = skaft(ny(), 0.72, 0.03);
    lokk(b, 0.062, 0.34, '!#ffffff', 0, 0.02, 0.63, Math.PI - 0.22, 0, 0, [0.7, 1, 0.9]);
    lokk(b, 0.06, 0.2, '!#e2e2e2', 0, 0.0, 0.63, 0.15, 0, 0, [0.7, 1, 0.9]);
    for (let i = 0; i < 3; i++)
        ring(b, 0.052, 0.012, '#d8bf8c', Math.PI * 2, 8, 0, 0, 0.6 + i * 0.03);
    return b;
};
const hakke = () => {
    const b = skaft(ny(), 0.78);
    slange(
        b,
        [
            [0, 0.34, 0.56],
            [0, 0.17, 0.66],
            [0, 0, 0.7],
            [0, -0.17, 0.66],
            [0, -0.36, 0.55],
        ],
        0.03,
        0.03,
        (_, y) => (Math.abs(y) > 0.27 ? '#f6f8ff' : '!#ffffff'),
        10,
        6
    );
    ball(b, 0.056, '!#d8d8d8', 0, 0, 0.69, 0, 0, 0, [0.85, 1.1, 1], 1);
    lokk(b, 0.03, 0.12, '#f6f8ff', 0, -0.33, 0.57, Math.PI + 0.5);
    lokk(b, 0.03, 0.12, '#f6f8ff', 0, 0.31, 0.575, -0.5);
    return ring(b, 0.036, 0.012, GULL, Math.PI * 2, 8, 0, 0, 0.6);
};
const sverdet = (stjerne: boolean) => {
    const b = ny();
    stang(b, [0, 0, -0.1], [0, 0, 0.1], 0.026, 0.026, LAER2);
    for (let i = 0; i < 4; i++)
        ring(b, 0.028, 0.008, '#a98052', Math.PI * 2, 7, 0, 0, -0.07 + i * 0.045);
    ball(b, 0.042, stjerne ? '#b8a4ff' : GULL, 0, 0, -0.13, 0, 0, 0, 1, stjerne ? 0 : 1);
    slange(
        b,
        [
            [0, 0.17, 0.165],
            [0, 0.09, 0.115],
            [0, -0.09, 0.115],
            [0, -0.17, 0.165],
        ],
        0.026,
        0.026,
        GULL,
        8,
        6
    );
    ball(
        b,
        0.034,
        stjerne ? '#9ffff0' : '#e0523f',
        0,
        0,
        0.12,
        0,
        0,
        0,
        [1.2, 1, 1],
        stjerne ? 0 : 1
    );
    if (stjerne) {
        blad(
            b,
            [
                [0.13, 0.05],
                [0.4, 0.075],
                [0.62, 0.055],
                [0.95, 0.085],
                [1.2, 0],
                [0.95, -0.085],
                [0.62, -0.055],
                [0.4, -0.075],
                [0.13, -0.05],
            ],
            0.028,
            '!#ffffff'
        );
        blad(
            b,
            [
                [0.16, 0.018],
                [1.02, 0.012],
                [1.02, -0.012],
                [0.16, -0.018],
            ],
            0.036,
            '#f2feff'
        );
    } else {
        blad(
            b,
            [
                [0.13, 0.05],
                [0.88, 0.044],
                [1.04, 0],
                [0.88, -0.044],
                [0.13, -0.05],
            ],
            0.028,
            '!#ffffff'
        );
        blad(
            b,
            [
                [0.16, 0.012],
                [0.8, 0.008],
                [0.8, -0.008],
                [0.16, -0.012],
            ],
            0.036,
            '!#c4c4c4'
        );
    }
    return b;
};
const klubbe = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.025, -0.14],
            [0.036, -0.1],
            [0.03, 0.1],
            [0.06, 0.4],
            [0.105, 0.6],
            [0.11, 0.7],
            [0.07, 0.78],
            [0, 0.8],
        ],
        8,
        '#8a5c38',
        0,
        0,
        0,
        Math.PI / 2
    );
    for (let i = 0; i < 3; i++)
        ring(b, 0.036, 0.011, LAER2, Math.PI * 2, 7, 0, 0, -0.06 + i * 0.045);
    ring(b, 0.082, 0.02, '#8d95a8', Math.PI * 2, 10, 0, 0, 0.47);
    for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.3,
            z = 0.58 + (i % 2) * 0.1;
        ball(b, 0.03, '#e6ddd0', Math.sin(a) * 0.102, Math.cos(a) * 0.102, z, 0, 0, 0, 1, 0);
    }
    return b;
};
const fiskestang = () => {
    const b = ny();
    slange(
        b,
        [
            [0, 0, -0.2],
            [0, 0, 0.3],
            [0, 0.01, 1.1],
            [0, 0.05, 1.9],
        ],
        0.026,
        0.007,
        '#c79a5e',
        10,
        5
    );
    dreid(
        b,
        [
            [0.034, -0.1],
            [0.038, 0.02],
            [0.03, 0.12],
        ],
        7,
        LAER2,
        0,
        0,
        0,
        Math.PI / 2
    );
    ring(b, 0.045, 0.02, '#8d95a8', Math.PI * 2, 9, 0, -0.06, 0.17, 0, Math.PI / 2);
    return b;
};
const hammer = () => {
    const b = skaft(ny(), 0.5, 0.026).fas(GROV.paa ? 0 : 0.02);
    b.boks(0.1, 0.24, 0.12, '#7d8498', 0, 0, 0.5).boks(
        0.115,
        0.05,
        0.135,
        '#a4adc2',
        0,
        -0.115,
        0.5
    );
    return ring(b, 0.036, 0.012, GULL, Math.PI * 2, 8, 0, 0, 0.42);
};
const kost = () => {
    const b = ny();
    stang(b, [0, 0, -0.55], [0, 0, 0.85], 0.02, 0.02, TREV, 6);
    dreid(
        b,
        [
            [0.03, -0.02],
            [0.05, 0.06],
            [0.085, 0.2],
            [0.12, 0.38],
            [0, 0.4],
        ],
        8,
        '#d9b96a',
        0,
        0,
        0.72,
        Math.PI / 2
    );
    return ring(b, 0.052, 0.016, '#c8503a', Math.PI * 2, 9, 0, 0, 0.8);
};
/** Glidevingen: seil av tøy over et ribbet stativ. Hendene holder i bøylen under. */
const vinge = () => {
    const b = ny();
    const V = 1.95;
    toy(
        b,
        18,
        6,
        (u, v) => {
            const x = (u - 0.5) * 2,
                a = Math.abs(x),
                kant = 1 - 0.55 * a * a,
                bolge = 0.045 * Math.cos(u * Math.PI * 12) * (v * 0.9),
                bakkant = 0.09 * Math.abs(Math.sin(u * Math.PI * 6)) * v;
            return [
                x * V * (1 - 0.06 * v),
                0.5 - 0.42 * a * a + 0.12 * Math.sin(v * Math.PI) * (1 - a * 0.6) + bolge,
                0.62 * kant - 0.25 * a - v * (1.12 * kant + 0.12) + bakkant,
            ];
        },
        (x, _, z) => {
            const felt = Math.floor(
                (Math.abs(x) / V / (1 - 0.06 * klem((0.6 - z) / 1.2, 0, 1))) * 9
            );
            return [
                LIN,
                '!#ffffff',
                '!#ffffff',
                '#ffcf4a',
                '!#ffffff',
                '!#ffffff',
                LIN,
                '!#d8d8d8',
                '!#d8d8d8',
            ][Math.min(8, felt)];
        }
    );
    // Forkanten, ribbene og bøylen.
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [0, 0.5, 0.64],
                [s * V * 0.5, 0.4, 0.45],
                [s * V, 0.07, 0.06],
            ],
            0.032,
            0.014,
            TREV,
            8,
            6
        );
        for (const a of [0.3, 0.6, 0.88]) {
            const kant = 1 - 0.55 * a * a;
            slange(
                b,
                [
                    [s * a * V, 0.485 - 0.42 * a * a, 0.6 * kant - 0.25 * a],
                    [s * a * V * 0.98, 0.56 - 0.42 * a * a, 0.6 * kant - 0.25 * a - 0.5 * kant],
                    [s * a * V * 0.95, 0.47 - 0.42 * a * a, 0.6 * kant - 0.25 * a - 1.05 * kant],
                ],
                0.016,
                0.01,
                TREV,
                6,
                4
            );
        }
        stang(b, [s * 0.3, 0.02, 0.06], [s * 0.42, 0.44, 0.3], 0.017, 0.017, TREV, 5);
        stang(b, [s * 0.3, 0.02, 0.06], [s * 0.36, 0.44, -0.3], 0.017, 0.017, TREV, 5);
        stang(b, [s * 0.3, 0.02, 0.06], [s * V * 0.7, 0.29, 0.2], 0.007, 0.007, LIN, 3);
        lokk(b, 0.05, 0.22, '#e0523f', s * V, 0.08, 0.02, -1.9, s * 0.4);
    }
    slange(
        b,
        [
            [0, 0.5, 0.66],
            [0, 0.6, 0.1],
            [0, 0.5, -0.56],
        ],
        0.026,
        0.018,
        TREV,
        8,
        6
    );
    return stang(b, [-0.34, 0.02, 0.06], [0.34, 0.02, 0.06], 0.022, 0.022, LAER2);
};
const DELER = {
    maske,
    oks0: oksSten,
    oks,
    hakke0: hakkeSten,
    hakke,
    sverd: () => sverdet(false),
    sverd3: () => sverdet(true),
    klubbe,
    hammer,
    kost,
    stang: fiskestang,
    vinge,
};
type Ting = keyof typeof DELER;
/** Delene som følger med kroppen. Hver bygning lager sine egne, i `stiler/`. */
type Kroppsdel =
    | 'laar'
    | 'legg'
    | 'overarm'
    | 'underarm'
    | 'haand'
    | 'kropp'
    | 'skjort'
    | 'vest1'
    | 'vest2'
    | 'hode'
    | 'oyne'
    | 'kort'
    | 'skjegg'
    | 'fletter'
    | 'hale'
    | 'krolle'
    | 'lue'
    | 'kappe'
    | 'ryggsekk'
    | 'fjern';
export type Figurdel = Ting | Kroppsdel;
const ferdige: (Record<Ting, T.BufferGeometry> | undefined)[] = [];
/** Våpen, verktøy, vinge og maske, bygd én gang. Den grove utgaven har en tredel av trekantene. */
export const figurdeler = (grov = false) => {
    const nr = grov ? 1 : 0;
    if (ferdige[nr]) return ferdige[nr];
    fro(41);
    GROV.paa = grov;
    const d = Object.fromEntries(
        Object.entries(DELER).map(([k, f]) => [
            k,
            f().geo(k === 'vinge' || k === 'maske' ? 0.1 : 0.12),
        ])
    ) as Record<Ting, T.BufferGeometry>;
    GROV.paa = false;
    return (ferdige[nr] = d);
};
