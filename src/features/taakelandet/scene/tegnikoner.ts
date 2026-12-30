// Små modeller som bare finnes som bilder: tegnene ved målene, og den tomme beltepungen.

import * as T from 'three';
import { ny, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang, toy } from './former';
import type { Figurdel } from './folkdeler';
import { slepet, stjernen } from './rustning';
import { STILER } from './stiler';

const sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI;
export type Lag = [T.BufferGeometry, string];

/** To folk side om side. */
const folk = (): Lag[] => {
    const { del, maal } = STILER.hogd,
        ut: Lag[] = [],
        en = (x: number, z: number, hode: 'kort' | 'fletter', l: string[], vri: number) => {
            const m = new T.Matrix4().makeRotationY(vri).setPosition(x, 0, z),
                paa = (k: Figurdel, y: number, f: string) =>
                    ut.push([
                        del(k)
                            .clone()
                            .applyMatrix4(new T.Matrix4().makeTranslation(0, y, 0))
                            .applyMatrix4(m),
                        f,
                    ]);
            paa('kropp', 0, l[0]);
            paa('hode', maal.hodeY, l[1]);
            paa('oyne', maal.hodeY + maal.oyeY, '#ffffff');
            paa(hode, maal.hodeY, l[2]);
        };
    en(0.27, 0.12, 'fletter', ['#2f86a8', '#f0c39b', '#e0913a'], -0.1);
    en(-0.3, -0.14, 'kort', ['#d2553d', '#a86c48', '#3c2a2c'], 0.35);
    return ut;
};
/** En liten båt med stripete seil. */
const baat = () => {
    const b = ny(),
        /** Halve bredden av skroget, og hvor høyt ripa ligger. `s` går fra -1 bak til 1 foran. */
        bredde = (s: number) => 0.42 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.6)), 0.6),
        ripe = (s: number) => 0.3 + 0.3 * Math.pow(Math.abs(s), 2.4);
    for (const side of [-1, 1])
        for (let r = 0; r < 3; r++)
            toy(
                b,
                12,
                2,
                (u, v) => {
                    const s = (u * 2 - 1) * side,
                        h = (r + v) / 3,
                        w = bredde(s) * (0.35 + 0.65 * Math.pow(h, 0.55)) + 0.012 * (1 - v);
                    return [s * (0.86 + 0.16 * h), ripe(s) * h, side * w];
                },
                ['#8a5230', '#a8683c', '#c58350'][r]
            );
    for (const side of [-1, 1])
        slange(
            b,
            [-1, -0.6, 0, 0.6, 1].map((s) => [s * 1.02, ripe(s), side * bredde(s)]),
            0.03,
            0.03,
            '#6b3f28',
            12,
            5
        );
    b.boks(0.1, 0.03, 0.72, '#d29a62', -0.35, 0.24, 0);
    stang(b, [0.08, 0.05, 0], [0.08, 1.75, 0], 0.036, 0.026, '#7a4a2e', 7);
    stang(b, [0.08, 1.56, -0.52], [0.08, 1.56, 0.52], 0.024, 0.024, '#7a4a2e', 6);
    for (let i = 0; i < 5; i++)
        toy(
            b,
            3,
            8,
            (u, v) => {
                const z = ((i + u) / 5 - 0.5) * (1 + 0.16 * v),
                    buk = sin(v * PI * 0.9) * 0.32 * cos(z * 2);
                return [0.12 + buk, 1.55 - v * 0.98, z];
            },
            i % 2 ? '#d9493a' : '#fff1d8'
        );
    toy(
        b,
        4,
        2,
        (u, v) => [0.08 - u * 0.4, 1.74 - v * 0.15 * (1 - u) + sin(u * 6) * 0.03, 0],
        '#3a78c9'
    );
    // Sjøen den ligger i.
    for (let i = 0; i < 3; i++)
        ring(
            b,
            1.02 + i * 0.02,
            0.035,
            i % 2 ? '#8fd8ea' : '#4fb0d0',
            PI * 0.7,
            12,
            0,
            0.03,
            0,
            PI / 2,
            0,
            -i * 2.1 - 0.2,
            [1.05, 0.55, 1]
        );
    return b.geo(0.1);
};
/** Et merke i gull med bånd: rangen din. */
const rang = () => {
    const b = ny();
    for (const s of [-1, 1])
        toy(
            b,
            3,
            5,
            (u, v) => {
                const x = (u - 0.5) * 0.26;
                // Båndene er klipt som en svalehale.
                return [
                    s * (0.1 + v * 0.22) + x,
                    -0.24 - v * 0.62 + (v > 0.99 ? (0.5 - Math.abs(u - 0.5)) * 0.18 : 0),
                    -0.05 + sin(v * 4) * 0.02,
                ];
            },
            (_, v) => (Math.abs(v) > 9 ? '#fff' : s > 0 ? '#3a6fc4' : '#2f5dab')
        );
    slepet(b, stjernen(12, 0.56, 0.46), 0.05, 0.08, '#f2a93b', '#ffc95a');
    dreid(
        b,
        [
            [0.4, 0],
            [0.4, 0.06],
            [0.34, 0.09],
            [0.32, 0.06],
            [0, 0.06],
        ],
        20,
        '#ffd873',
        0,
        0,
        0.02,
        PI / 2
    );
    slepet(
        b,
        stjernen(5, 0.27, 0.115),
        0.09,
        0.01,
        '#fff3c4',
        '#f0a02e',
        new T.Matrix4().makeTranslation(0, 0, 0.085)
    );
    return b.geo(0.08);
};
/** En hestesko: ditt eget ridedyr. */
const ri = () => {
    const b = ny(),
        sko = (r: number, bred: number, z: number, tykk: number, f: string, fra = -0.62) => {
            const n = 22,
                p: number[] = [],
                pkt = (i: number, k: number, dz: number) => {
                    const a = fra + (i / n) * (PI - 2 * fra),
                        q = r + k * bred * (0.75 + 0.35 * sin(Math.max(0, a)));
                    return [cos(a) * q * (a < 0 || a > PI ? 0.94 : 1), sin(a) * q * 1.12, z + dz];
                };
            for (let i = 0; i < n; i++)
                for (const [k0, z0, k1, z1] of [
                    [-1, tykk, 1, tykk],
                    [1, tykk, 1, -tykk],
                    [-1, -tykk, -1, tykk],
                ]) {
                    const a = pkt(i, k0, z0),
                        c = pkt(i + 1, k0, z0),
                        d = pkt(i, k1, z1),
                        e = pkt(i + 1, k1, z1);
                    p.push(...a, ...d, ...c, ...c, ...d, ...e);
                }
            const g = new T.BufferGeometry();
            g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
            g.computeVertexNormals();
            b.legg(g, f);
        };
    sko(0.6, 0.19, 0, 0.09, '#8d9ab4');
    sko(0.6, 0.08, 0.07, 0.03, '#5f6c86', -0.45);
    for (let i = 0; i < 7; i++) {
        const a = -0.25 + (i / 6) * (PI + 0.5);
        ball(b, 0.045, '#ffd46b', cos(a) * 0.6, sin(a) * 0.67, 0.11, 0, 0, 0, [1, 1, 0.6], 1);
    }
    for (const s of [-1, 1]) b.boks(0.36, 0.13, 0.2, '#a9b6cf', s * 0.47, -0.42, 0, 0, 0, s * 0.35);
    // To kvister med blader rundt.
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 0.12, -0.72, 0.02],
                [s * 0.6, -0.62, 0.02],
                [s * 0.95, -0.2, 0],
                [s * 0.98, 0.2, 0],
            ],
            0.03,
            0.014,
            '#5d7d3a',
            8,
            5
        );
        for (let i = 0; i < 5; i++) {
            const v = i / 4;
            ball(
                b,
                0.11,
                i % 2 ? '#7fb04a' : '#5f9440',
                s * (0.42 + v * 0.62 - v * v * 0.05),
                -0.72 + v * v * 0.95 + 0.02,
                0.03,
                0,
                0,
                s * (0.5 - v * 1.6),
                [0.55, 1.15, 0.35],
                1
            );
        }
    }
    return b.geo(0.08);
};
/** Lommer og en liten pung i beltet: det alle har fra starten. */
const pung = () => {
    const b: Bygg = ny();
    ball(
        b,
        0.34,
        (_, y) => (y > 0.12 ? '#8a5836' : '#a56c42'),
        0,
        0,
        0,
        0,
        0,
        0,
        [1, 0.92, 0.62],
        2
    );
    dreid(
        b,
        [
            [0.2, 0.22],
            [0.13, 0.32],
            [0.2, 0.44],
            [0.17, 0.44],
            [0.1, 0.32],
        ],
        12,
        '#b87c4d',
        0,
        0,
        0,
        0,
        0,
        0,
        [1, 1, 0.72]
    );
    ring(b, 0.14, 0.028, '#e9c46a', PI * 2, 12, 0, 0.32, 0, PI / 2, 0, 0, [1, 0.74, 1]);
    for (const s of [-1, 1])
        slange(
            b,
            [
                [s * 0.05, 0.32, 0.1],
                [s * 0.1, 0.2, 0.2],
                [s * 0.13, 0.06, 0.23],
            ],
            0.016,
            0.016,
            '#e9c46a',
            6,
            5
        );
    for (const s of [-1, 1]) ball(b, 0.034, '#fff0c0', s * 0.13, 0.03, 0.235, 0, 0, 0, 1, 1);
    stang(b, [-0.42, 0.4, -0.1], [0.42, 0.4, -0.1], 0.075, 0.075, '#6b3f28', 6);
    return b.geo(0.08);
};
export const tegnmodeller = (): [
    navn: string,
    deler: T.BufferGeometry | Lag[],
    ry: number,
    rx?: number,
][] => [
    ['tegn:folk', folk(), 0.12, -0.1],
    ['tegn:baat', baat(), -0.95],
    ['tegn:rang', rang(), 0.25, -0.35],
    ['tegn:ri', ri(), -0.3, -0.35],
    ['sekk0', pung(), -0.3],
];
