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
/** Halve vingespennet. */
const V = 1.95;
/** Duken på glidevingen: silke i felt, med gult der ribbene går. */
export const vingeduk = (b: Bygg) =>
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
/** Ramma: forkanten, ribbene og bøylen du holder i. */
export const vingeramme = (b: Bygg) => {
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
/** Ei ørnefjær: hvit, med mørk spiss. Den peker oppover fra (x, y, z) før den blir dreid. */
export const ornefjaer = (
    b: Bygg,
    l: number,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0
) =>
    lokk(
        b,
        l * 0.16,
        l,
        (a, h, c) => (Math.hypot(a - x, h - y, c - z) > l * 0.6 ? '#4a3a34' : '#fbf6ea'),
        x,
        y,
        z,
        rx,
        ry,
        rz,
        [0.2, 1, 1]
    );
/** Fjærene ytterst på hver vinge, spredt som fingre. */
export const vingefjaer = (b: Bygg) => {
    for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
            ornefjaer(
                b,
                0.46 - i * 0.05,
                s * (V - 0.06 - i * 0.05),
                0.09,
                0.02 - i * 0.12,
                0,
                s * (0.2 + i * 0.32),
                -s * 1.35
            );
    return b;
};
/** Glidevingen. Hendene holder i bøylen under. */
const vinge = () => vingefjaer(vingeramme(vingeduk(ny())));
const DELER = {
    maske,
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
export const HAAR = ['kort', 'skjegg', 'fletter', 'hale', 'krolle', 'lue'] as const;
export type Haar = (typeof HAAR)[number];
/** Håret, og det samme håret under en hatt. */
export type Hatthaar = `${Haar}H`;
const ferdige: (Record<Ting, T.BufferGeometry> | undefined)[] = [];
/** Verktøy, vinge og maske, bygd én gang. Den grove utgaven har en tredel av trekantene. */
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
