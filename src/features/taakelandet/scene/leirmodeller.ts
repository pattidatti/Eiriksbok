// Leirene til monstrene ute i landet: tussene rundt bålet, ulvehiet, edderkoppens tre og trollets ildsted.

import * as T from 'three';
import type { Dyr } from '../regler/kryp';
import { fro, kvalitet, ny, type Bygg } from './bygg';
import { ball, dreid, slange, stang, toy } from './former';
import { baal } from './benker';

const BEIN = '#ece0c6',
    TRE = '#7a5233',
    MORK = '#4d3428',
    STEIN = ['#8d8a9c', '#7b7890', '#a09cae'];
type P3 = [number, number, number];

const kampestein = (b: Bygg, r: number, x: number, z: number, h = 0.7, i = 0) =>
    ball(
        b,
        r,
        STEIN[Math.abs(i) % 3],
        x,
        r * h * 0.45,
        z,
        0,
        i * 1.7,
        0,
        [1.15, h, 0.95],
        kvalitet.hoy ? 2 : 1
    );
const knokkel = (b: Bygg, x: number, z: number, r: number, l = 0.6) => {
    const dx = Math.sin(r) * l * 0.5,
        dz = Math.cos(r) * l * 0.5;
    stang(b, [x - dx, 0.08, z - dz], [x + dx, 0.08, z + dz], 0.045, 0.045, BEIN, 5);
    for (const s of [-1, 1])
        ball(b, 0.08, BEIN, x + dx * s, 0.09, z + dz * s, 0, r, 0, [1.4, 0.9, 0.8], 0);
};
const hodeskalle = (b: Bygg, x: number, y: number, z: number, r: number, s = 1) => {
    ball(b, 0.22 * s, BEIN, x, y + 0.2 * s, z, 0, r, 0, [0.95, 0.9, 1.1], 1);
    ball(
        b,
        0.13 * s,
        BEIN,
        x + Math.sin(r) * 0.2 * s,
        y + 0.1 * s,
        z + Math.cos(r) * 0.2 * s,
        0,
        r,
        0,
        [0.9, 0.7, 1.3],
        1
    );
    for (const k of [-1, 1])
        ball(
            b,
            0.055 * s,
            '#2a1c2e',
            x + Math.sin(r + k * 0.42) * 0.2 * s,
            y + 0.2 * s,
            z + Math.cos(r + k * 0.42) * 0.2 * s,
            0,
            0,
            0,
            1,
            0
        );
};
/** Et skakt lite telt av skinn over tre stokker. */
const skinntelt = (b: Bygg, x: number, z: number, r: number, f: string, s = 1) => {
    const p = (a: number, y: number, c: number): P3 => {
        const co = Math.cos(r) * s,
            si = Math.sin(r) * s;
        return [x + a * co + c * si, y * s, z - a * si + c * co];
    };
    stang(b, p(0, 0, 1.3), p(0.08, 1.95, -0.1), 0.06, 0.05, TRE, 5);
    stang(b, p(0, 1.75, 0.1), p(0, 1.1, -1.5), 0.05, 0.05, TRE, 5);
    for (const k of [-1, 1]) {
        stang(b, p(k * 1.15, 0, 0.95), p(-k * 0.12, 2.1, 0.02), 0.065, 0.045, MORK, 5);
        toy(
            b,
            4,
            4,
            (w, v) => {
                // Snus så utsiden vender ut på begge sidene.
                const u = k > 0 ? 1 - w : w,
                    h = 1 - v,
                    topp = 1.82 - u * 0.75;
                return p(
                    k * (v * (1.12 - u * 0.25) + Math.sin(v * Math.PI) * -0.1),
                    h * topp + 0.02,
                    0.75 - u * 2.35 + Math.sin(v * 7 + u * 5) * 0.03
                );
            },
            f
        );
        // Baksiden av skinnet, så teltet ikke er gjennomsiktig innenfra.
        toy(
            b,
            4,
            4,
            (w, v) => {
                const u = k > 0 ? 1 - w : w,
                    h = 1 - v,
                    topp = 1.79 - (1 - u) * 0.75;
                return p(k * (v * (0.85 + u * 0.25) - 0.03), h * topp, -1.58 + u * 2.32);
            },
            '#4a322c'
        );
    }
    ball(b, 0.55 * s, '#a98a5c', ...p(0, 0.1, -0.2), 0, r, 0, [1, 0.25, 1.5], 1);
};
const tusseleir = () => {
    fro(301);
    const b = ny();
    skinntelt(b, -4.1, -1.6, 1.2, '#a5603f');
    skinntelt(b, 2.4, -4.3, -0.5, '#8a6a4a', 0.88);
    // Stokker å sitte på.
    for (const [x, z, r] of [
        [1.9, 1.7, 0.75],
        [-1.6, 2, -0.7],
    ])
        b.legg(new T.CapsuleGeometry(0.24, 1.5, 3, 8), TRE, x, 0.2, z, Math.PI / 2, r, 0);
    // Spyd i et stativ, med et rødt bånd.
    for (const k of [0, 1, 2]) {
        const a: P3 = [4.3 + k * 0.32, 0, 0.6 + k * 0.1],
            c: P3 = [4.05 + k * 0.28, 2.3, 0.35];
        stang(b, a, c, 0.035, 0.03, '#8a6240', 5);
        b.kjegle(0.09, 0.36, 5, '#c9c3d6', c[0], c[1] + 0.12, c[2]);
        ball(b, 0.07, '#d8433b', c[0] + 0.01, c[1] - 0.16, c[2], 0, 0, 0, [1, 0.6, 1], 0);
    }
    stang(b, [3.7, 1.5, 0.3], [5.1, 1.5, 0.55], 0.05, 0.05, MORK, 5);
    // Fisk som tørker over bålet.
    for (const s of [-1, 1]) stang(b, [s * 1.15, 0, 0], [s * 1.05, 1.75, 0], 0.05, 0.04, MORK, 5);
    stang(b, [-1.25, 1.68, 0], [1.25, 1.68, 0], 0.035, 0.035, TRE, 5);
    for (let i = 0; i < 4; i++)
        ball(b, 0.11, '#c98a5a', -0.66 + i * 0.44, 1.42, 0, 0, 0.3, 0, [0.6, 1.9, 1], 1);
    hodeskalle(b, -2.6, 0, 3, 2.2, 0.9);
    knokkel(b, 0.6, 2.6, 0.6);
    knokkel(b, -2.9, 0.9, 2);
    b.del(tonna(), 3.2, 0, -1.9);
    return b;
};
const tonna = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.32, 0],
            [0.42, 0.4],
            [0.42, 0.55],
            [0.33, 0.95],
            [0, 0.93],
        ],
        10,
        (_, y) => (Math.abs(y - 0.24) < 0.05 || Math.abs(y - 0.74) < 0.05 ? '#5c5870' : '#96683f')
    );
    return b;
};
const ulvehi = () => {
    fro(302);
    const b = ny();
    // En heller av store steiner, med en mørk åpning under.
    kampestein(b, 1.7, -2.3, -3.6, 0.95, 0);
    kampestein(b, 1.5, 2.2, -3.8, 1, 1);
    kampestein(b, 1.2, 0, -5, 1.2, 2);
    ball(b, 2.7, '#8f8c9e', 0, 2.1, -4, 0.12, 0.2, 0.05, [1.2, 0.36, 0.85], 2);
    ball(b, 2.5, '#6d9a4a', 0, 2.55, -4.1, 0.12, 0.2, 0.05, [1.15, 0.26, 0.78], 2);
    ball(b, 1.3, '#1c1626', 0, 0.7, -3.9, 0, 0, 0, [1.1, 0.95, 0.7], 1);
    for (const k of [-1, 1])
        ball(b, 0.05, '*#ffd23f', k * 0.16 + 0.2, 0.75, -2.98, 0, 0, 0, [1.4, 0.8, 0.5], 0);
    for (const [x, z, r] of [
        [3.4, 1, 0.5],
        [-3.7, 0.4, 0.42],
        [-3.1, 2.5, 0.3],
        [3.2, -1.2, 0.36],
    ])
        kampestein(b, r, x, z, 0.8, Math.round(x));
    // Restene av det de har spist.
    for (let i = 0; i < 4; i++) {
        const a = -0.55 + i * 0.36;
        slange(
            b,
            [
                [1.4 + a, 0.05, 1.3],
                [1.36 + a, 0.6, 1.15],
                [1.42 + a, 0.72, 0.7],
            ],
            0.05,
            0.02,
            BEIN,
            5,
            5
        );
    }
    stang(b, [0.7, 0.1, 1.34], [2.2, 0.1, 1.3], 0.06, 0.05, BEIN, 5);
    hodeskalle(b, 0.45, 0, 1.4, 4.4);
    knokkel(b, -1.4, 1.8, 0.4, 0.8);
    knokkel(b, -1.9, 1.2, 1.9);
    knokkel(b, 0.1, 2.9, 1.2);
    return b;
};
const vevtre = () => {
    fro(303);
    const b = ny(),
        BARK = '#4b4152',
        topper: P3[] = [];
    for (let i = 0; i < 4; i++) {
        const a = i * 1.65 + 0.5,
            r = 4.4,
            x = Math.sin(a) * r,
            z = Math.cos(a) * r,
            h = 5.2 + (i % 2) * 1.4,
            inn = 0.55;
        slange(
            b,
            [
                [x * 1.05, -0.1, z * 1.05],
                [x * 0.98, h * 0.4, z * 1.02],
                [x * 0.8, h * 0.8, z * 0.8],
                [x * inn, h, z * inn],
            ],
            0.36,
            0.09,
            BARK,
            9,
            7
        );
        slange(
            b,
            [
                [x * 0.95, h * 0.5, z * 0.98],
                [x * 1.25, h * 0.68, z * 1.1],
                [x * 1.4, h * 0.95, z * 1.3],
            ],
            0.13,
            0.03,
            BARK,
            5,
            5
        );
        for (const k of [-1, 1])
            slange(
                b,
                [
                    [x * 1.03, 0.25, z * 1.03],
                    [x + k * 0.4, 0.08, z + 0.35 * k],
                    [x + k * 0.9, -0.06, z + 0.6 * k],
                ],
                0.17,
                0.05,
                BARK,
                4,
                5
            );
        topper.push([x * 0.93, h * 0.62, z * 0.93]);
    }
    // Tråder på kryss og tvers mellom stammene, og ringer i midten.
    const m: P3 = [0, 3.4, 0],
        TRAAD = '#eef0ff';
    topper.forEach((p, i) => {
        slange(
            b,
            [p, [(p[0] + m[0]) / 2, (p[1] + m[1]) / 2 - 0.18, (p[2] + m[2]) / 2], m],
            0.022,
            0.022,
            TRAAD,
            6,
            3
        );
        const q = topper[(i + 1) % 4];
        for (const f of [0.35, 0.6, 0.85]) {
            const A: P3 = [
                    m[0] + (p[0] - m[0]) * f,
                    m[1] + (p[1] - m[1]) * f - 0.12,
                    m[2] + (p[2] - m[2]) * f,
                ],
                B: P3 = [
                    m[0] + (q[0] - m[0]) * f,
                    m[1] + (q[1] - m[1]) * f - 0.12,
                    m[2] + (q[2] - m[2]) * f,
                ];
            slange(
                b,
                [
                    A,
                    [
                        ((A[0] + B[0]) / 2) * 0.86,
                        (A[1] + B[1]) / 2 - 0.16 * f,
                        ((A[2] + B[2]) / 2) * 0.86,
                    ],
                    B,
                ],
                0.018,
                0.018,
                TRAAD,
                5,
                3
            );
        }
    });
    // Pakker som henger, og noen på bakken.
    for (const [x, y, z, s] of [
        [1.6, 1.9, 0.6, 1],
        [-1.3, 2.3, 1, 0.8],
        [0.2, 2.1, -1.8, 0.9],
    ]) {
        stang(b, [x, y + 0.3 * s, z], [x * 0.7, 3.5, z * 0.7], 0.015, 0.015, TRAAD, 3);
        ball(b, 0.32 * s, '#dfe0f2', x, y, z, 0, 0, 0, [0.8, 1.5, 0.8], 2);
        for (const k of [-0.2, 0.05, 0.28])
            b.legg(
                new T.TorusGeometry(0.255 * s, 0.03, 4, 10),
                '#ffffff',
                x,
                y + k * s,
                z,
                Math.PI / 2 + k,
                0,
                0
            );
    }
    ball(b, 0.42, '#d5d6ea', -2.4, 0.3, 2.2, 0, 0.5, 1.3, [0.75, 1.5, 0.75], 2);
    ball(b, 0.3, '*#b58cff', 2.7, 0.24, 2.4, 0, 0, 0, [1, 1.2, 1], 1);
    ball(b, 0.22, '*#b58cff', 3.1, 0.18, 2.1, 0, 0, 0, [1, 1.2, 1], 1);
    hodeskalle(b, 1.3, 0, 2.6, 0.4, 0.9);
    return b;
};
const trollsted = () => {
    fro(304);
    const b = ny();
    // En stein å sitte på, og en kjøttgryte så stor som en båt.
    kampestein(b, 1.5, 0, -4.4, 0.75, 0);
    kampestein(b, 1.1, -0.4, -5.3, 1.7, 1);
    for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + 0.4;
        stang(
            b,
            [Math.sin(a) * 1.6, 0, Math.cos(a) * 1.6],
            [Math.sin(a) * -0.12, 3.5, Math.cos(a) * -0.12],
            0.13,
            0.09,
            MORK,
            6
        );
    }
    stang(b, [0, 3.2, 0], [0, 1.95, 0], 0.03, 0.03, '#4c4860', 4);
    dreid(
        b,
        [
            [0.25, 0.85],
            [0.75, 1],
            [0.92, 1.4],
            [0.8, 1.8],
            [0.9, 1.92],
            [0.76, 1.92],
            [0.7, 1.7],
            [0, 1.7],
        ],
        14,
        (x, y, z) => (y > 1.66 && Math.hypot(x, z) < 0.72 ? '#b5653a' : '#4c4860')
    );
    knokkel(b, 0.25, 0.1, 0.8, 0.1);
    stang(b, [0.2, 1.6, 0.1], [0.55, 2.5, 0.35], 0.06, 0.05, BEIN, 5);
    ball(b, 0.12, BEIN, 0.56, 2.55, 0.36, 0, 0, 0, [1.4, 0.9, 0.9], 0);
    // Klubba lener seg mot en stein, og totemet passer på.
    kampestein(b, 0.95, 4.2, -1.6, 1.1, 2);
    stang(b, [4.9, 0.1, 0.3], [4.2, 2.4, -1.2], 0.1, 0.3, '#8a6240', 8);
    for (let i = 0; i < 5; i++)
        b.kjegle(
            0.08,
            0.3,
            5,
            '#c9c3d6',
            4.28 + Math.sin(i * 1.3) * 0.28,
            2.05 + (i % 3) * 0.18,
            -1 + Math.cos(i * 1.3) * 0.28,
            Math.cos(i * 1.3) * 1.5,
            0,
            -Math.sin(i * 1.3) * 1.5
        );
    stang(b, [-4.4, 0, 0.6], [-4.3, 3.6, 0.5], 0.2, 0.15, MORK, 7);
    hodeskalle(b, -4.3, 3.45, 0.55, 1.4, 2.4);
    for (const k of [-1, 1])
        slange(
            b,
            [
                [-4.3, 4.05, 0.5 + k * 0.35],
                [-4.35, 4.4, 0.5 + k * 0.85],
                [-4.1, 4.9, 0.5 + k * 0.95],
            ],
            0.13,
            0.02,
            '#d9cbb0',
            6,
            6
        );
    for (let i = 0; i < 4; i++)
        toy(
            b,
            1,
            3,
            (u, v) => [
                -4.18 + Math.sin(v * 5 + i) * 0.05,
                3.1 - i * 0.12 - v * (0.8 + (i % 2) * 0.4),
                0.1 + i * 0.24 + u * 0.16,
            ],
            i % 2 ? '#d8433b' : '#e0a63c'
        );
    for (const [x, z, r] of [
        [2.4, 2.5, 0.3],
        [-2.6, 2.4, 1.2],
        [2.9, 1.7, 2.1],
        [-1.8, 3.2, 2.6],
    ])
        knokkel(b, x, z, r, 1);
    hodeskalle(b, 2, 0, 3.3, 0.3, 1.6);
    hodeskalle(b, -3, 0, -2.2, 0.9, 1.2);
    return b;
};
/** Glosoene har rotet opp bakken under en veltet stubbe, og ruller seg i gjørma. */
const glosole = () => {
    fro(305);
    const b = ny(),
        JORD = ['#4a352a', '#5c4333', '#3b2a22'];
    ball(b, 3, '#3f2f28', 0, -0.06, 0.4, 0, 0, 0, [1.1, 0.045, 0.95], 2);
    ball(b, 1.9, '#5b463b', 0.3, 0.0, 0.6, 0, 0.4, 0, [1.15, 0.05, 0.8], 2);
    // Valker av jord hun har skjøvet foran seg.
    for (let i = 0; i < 17; i++) {
        const a = i * 0.37 + 0.2,
            d = 3 + (i % 3) * 0.45;
        ball(
            b,
            0.42 + (i % 4) * 0.1,
            JORD[i % 3],
            Math.sin(a) * d * 1.1,
            0.06,
            0.4 + Math.cos(a) * d,
            0,
            i,
            0,
            [1.4, 0.55, 0.9],
            1
        );
    }
    // Stubben ligger på siden med røttene i været.
    b.legg(new T.CylinderGeometry(0.75, 0.95, 1.9, 10), TRE, 0.2, 0.8, -5, Math.PI / 2, 0, 0);
    ball(b, 1.25, JORD[0], 0.2, 1, -4.1, 0, 0, 0, [1.1, 1, 0.4], 1);
    for (let i = 0; i < 9; i++) {
        const a = i * 0.7,
            l = 1.7 + (i % 3) * 0.45;
        slange(
            b,
            [
                [0.2 + Math.sin(a) * 0.6, 1 + Math.cos(a) * 0.6, -4],
                [0.2 + Math.sin(a) * l * 0.8, 1 + Math.cos(a) * l * 0.75, -3.7],
                [
                    0.2 + Math.sin(a + 0.3) * l * 1.15,
                    Math.max(0.08, 1 + Math.cos(a + 0.3) * l * 1.1),
                    -3.5 + (i % 2) * 0.4,
                ],
            ],
            0.2,
            0.03,
            i % 2 ? MORK : TRE,
            6,
            5
        );
    }
    kampestein(b, 0.9, -4.2, -1.6, 0.8, 1);
    for (const [x, z, r] of [
        [2.6, 2.4, 0.6],
        [-2.4, 2.9, 2],
        [-3, 0.4, 1.1],
    ])
        knokkel(b, x, z, r, 0.8);
    hodeskalle(b, 3.1, 0, -1.4, -0.6, 1.1);
    return b;
};
/** Steiner satt opp i form av et skip, og restene av båten draugene kom med. */
const skipsgrav = () => {
    fro(306);
    const b = ny();
    for (let i = 0; i < 14; i++) {
        const [x, z] = SKIPSSTEIN(i),
            stavn = i === 0 || i === 7;
        ball(
            b,
            0.5,
            STEIN[i % 3],
            x,
            stavn ? 1 : 0.55,
            z,
            0.08 * ((i % 3) - 1),
            i * 1.3,
            0.1 * ((i % 4) - 1.5),
            [0.75, stavn ? 2.9 : 1.6 + (i % 3) * 0.25, 0.6],
            1
        );
        if (i % 2) ball(b, 0.3, '#5aa877', x, 0.1, z + 0.25, 0, i, 0, [1.4, 0.4, 1], 0);
    }
    // Kjølen og spantene stikker opp av bakken.
    stang(b, [0, 0.24, -3.7], [0, 0.24, 3.7], 0.17, 0.17, MORK, 6);
    for (const z of [-2.9, -1.9, 1.9, 2.9])
        for (const s of [-1, 1])
            slange(
                b,
                [
                    [0, 0.26, z],
                    [s * 0.85, 0.42, z],
                    [s * 1.35, 1, z],
                    [s * 1.4, 1.75 - ((z + s + 9) % 2) * 0.35, z * 0.97],
                ],
                0.13,
                0.07,
                TRE,
                6,
                5
            );
    slange(
        b,
        [
            [0, 0.05, 3.5],
            [0, 0.7, 4.2],
            [0, 1.8, 4.5],
            [0, 2.5, 4.15],
            [0, 2.3, 3.8],
        ],
        0.16,
        0.08,
        MORK,
        9,
        6
    );
    for (const [x, z] of [
        [-1.9, 1.2],
        [1.8, -1.4],
        [0.7, 2.6],
    ])
        slange(
            b,
            [
                [x, 0.05, z],
                [x + 0.5, 0.12, z + 0.3],
                [x + 0.9, 0.04, z - 0.1],
            ],
            0.1,
            0.03,
            '#3f8a66',
            5,
            4
        );
    hodeskalle(b, -1.6, 0, -1.8, 0.7, 1);
    knokkel(b, 1.7, 1.1, 0.7, 0.8);
    knokkel(b, -1.8, 0.2, 2.2, 0.8);
    return b;
};
const SKIPSSTEIN = (i: number): [number, number] => {
    const a = (i / 14) * 6.283;
    return [Math.sin(a) * 3.5, Math.cos(a) * 5.6];
};
const LAG: Record<string, () => Bygg> = {
    gloso: glosole,
    draug: skipsgrav,
    tusse: tusseleir,
    ulv: ulvehi,
    edderkopp: vevtre,
    troll: trollsted,
};
export type Leirdyr = Exclude<Dyr, 'kjempe' | 'ork' | 'gast' | 'orm' | 'stein'>;
export const LEIRDYR: Leirdyr[] = ['tusse', 'ulv', 'edderkopp', 'troll', 'gloso', 'draug'];
/** De nye familiene låner et sted som ligner: orkene har bål og telt, og gastene holder til ved gravene. */
const LAANER: Partial<Record<Dyr, Leirdyr>> = {
    kjempe: 'troll',
    ork: 'tusse',
    gast: 'draug',
    orm: 'gloso',
    stein: 'troll',
};
export const leirdyr = (d: Dyr): Leirdyr => LAANER[d] ?? (d as Leirdyr);
/** Hele leiren som én form, med bålet i midten der det hører hjemme. */
export const leirmodell = (d: Leirdyr) => LAG[d]().geo(0.25);
export const baalmodell = () => baal();
/** Det du ikke kan gå gjennom: x, z, radius og høyde, målt fra midten. */
// prettier-ignore
export const HINDER: Record<Leirdyr, [number, number, number, number][]> = {
    tusse: [[0, 0, 0.7, 0.5], [-4.1, -1.6, 1.1, 1.8], [2.4, -4.3, 1, 1.6], [3.2, -1.9, 0.45, 0.95]],
    ulv: [[-2.3, -3.7, 2, 2.6], [2.2, -3.9, 1.85, 2.6], [0, -4.6, 2, 2.9], [3.4, 1, 0.5, 0.5]],
    edderkopp: [0, 1, 2, 3].map((i) => [Math.sin(i * 1.65 + 0.5) * 4.4, Math.cos(i * 1.65 + 0.5) * 4.4, 0.5, 4]),
    troll: [[0, 0, 1.1, 1.9], [0, -4.6, 1.5, 1.1], [4.2, -1.6, 1, 1], [-4.35, 0.55, 0.3, 3.5]],
    gloso: [[0.2, -4.6, 1.3, 2.2], [-4.2, -1.6, 0.9, 0.8]],
    draug: Array.from({ length: 14 }, (_, i) => [...SKIPSSTEIN(i), 0.4, i % 7 ? 1.4 : 2.4]),
};
