// «Kloss»: alt er rette bokser i et rutenett, med ansikt av piksler.

import { GULL, LAER, LAER2, LIN } from './felles2';
import type { Maal } from './felles';
import { lagStil, type Deler, type Drakter } from './lagstil';
import type { Bygg } from '../bygg';

/** Én piksel. Hodet er åtte på hver kant. */
const P = 0.0575;
const maal: Maal = {
    hofte: 0.69,
    hofteX: 0.118,
    laar: 0.345,
    kropp: 0.69,
    skX: 0.342,
    skY: 0.5,
    over: 0.27,
    under: 0.25,
    ut: -0.12,
    hodeY: 0.6,
    hodeZ: 0,
    oyeY: P * 3.5,
    kappeY: 0.58,
    kappeZ: -0.17,
    ryggY: 0.62,
    ryggZ: -0.25,
    vaapen: 1.1,
    steg: 0.85,
};
/** En boks oppgitt i piksler, med hjørnet nederst til venstre bak. */
const px = (
    b: Bygg,
    f: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    ut = 0
) =>
    b.boks(
        w * P + ut,
        h * P + ut,
        d * P + ut,
        f,
        (x + w / 2) * P,
        (y + h / 2) * P,
        (z + d / 2) * P
    );
/** Håret ligger utenpå hodet som et tynt skall av bokser. */
const topp = (b: Bygg, sider = 5) => {
    px(b, '!#ffffff', -4.5, 7, -4.5, 9, 2, 9);
    px(b, '!#ece2e2', -4.5, 1, -4.6, 9, 6, 1.2);
    for (const s of [-1, 1]) px(b, '!#ffffff', s < 0 ? -4.6 : 3.7, 7 - sider, -4.5, 0.9, sider, 5);
    return b;
};
const bryn = (b: Bygg) => {
    for (const x of [-3, 1]) px(b, '!#8f8080', x, 4.6, 3.95, 2, 0.7, 0.2);
    return b;
};
const deler: Deler = {
    laar: (b) => b.boks(0.23, 0.36, 0.25, '!#ffffff', 0, -0.17, 0),
    legg: (b) => {
        b.boks(0.225, 0.16, 0.245, '!#ffffff', 0, -0.06, 0);
        b.boks(0.25, 0.2, 0.27, LAER, 0, -0.21, 0);
        b.boks(0.275, 0.055, 0.295, '#a87a50', 0, -0.13, 0);
        return b.boks(0.25, 0.09, 0.34, LAER2, 0, -0.3, 0.035);
    },
    overarm: (b) => b.boks(0.2, 0.34, 0.23, '!#ffffff', 0, -0.1, 0),
    underarm: (b) => {
        b.boks(0.195, 0.14, 0.225, '!#ffffff', 0, -0.04, 0);
        return b.boks(0.215, 0.13, 0.245, LAER, 0, -0.17, 0);
    },
    haand: (b) => b.boks(0.19, 0.12, 0.22, '!#ffffff', 0, -0.05, 0),
    kropp: (b) => {
        b.boks(0.47, 0.6, 0.27, '!#ffffff', 0, 0.3, 0);
        b.boks(0.5, 0.2, 0.3, '!#ffffff', 0, -0.03, 0);
        b.boks(0.51, 0.045, 0.31, GULL, 0, -0.115, 0);
        b.boks(0.49, 0.075, 0.29, LAER2, 0, 0.115, 0);
        b.boks(0.1, 0.1, 0.02, GULL, 0, 0.115, 0.152);
        b.boks(0.17, 0.06, 0.02, LIN, 0, 0.565, 0.14);
        b.boks(0.09, 0.06, 0.02, LIN, 0, 0.51, 0.14);
        return b.boks(0.2, 0.03, 0.29, LIN, 0, 0.59, 0);
    },
    vest2: (b) => {
        b.boks(0.5, 0.42, 0.31, '#b9c3d6', 0, 0.38, 0);
        b.boks(0.13, 0.36, 0.02, '#dbe2ee', 0, 0.37, 0.16);
        for (let i = 0; i < 3; i++)
            b.boks(0.52, 0.055, 0.33, i % 2 ? '#b9c3d6' : '#8f98ad', 0, 0.045 - i * 0.055, 0);
        b.boks(0.52, 0.075, 0.325, LAER2, 0, 0.115, 0);
        b.boks(0.12, 0.11, 0.02, GULL, 0, 0.115, 0.17);
        for (const s of [-1, 1]) {
            b.boks(0.28, 0.12, 0.33, '#d3dbe9', s * 0.35, 0.58, 0);
            b.boks(0.25, 0.07, 0.3, '#8f98ad', s * 0.355, 0.49, 0);
        }
    },
    hode: (b) => {
        px(b, '!#ffffff', -4, 0, -4, 8, 8, 8);
        px(b, '!#e6bfb2', -1, 2, 3.9, 2, 1, 0.6);
        px(b, '!#a8645c', -1, 0.9, 3.95, 2, 0.6, 0.12);
    },
    oyne: (b) => {
        for (const s of [-1, 1]) {
            b.boks(P * 2, P * 1.15, 0.02, '#ffffff', s * P * 2, 0, P * 4);
            b.boks(P, P * 1.15, 0.026, '#33405f', s * P * 1.5, 0, P * 4);
        }
    },
    kort: (b) => {
        bryn(topp(b));
        px(b, '!#ffffff', -4.5, 6, 3.6, 3, 2, 1);
        px(b, '!#ece2e2', -1.5, 6.6, 3.6, 4, 1.6, 1.1);
        px(b, '!#ffffff', 2.5, 5.6, 3.6, 2, 2.4, 1);
        px(b, '!#ffffff', -3, 9, -3, 4, 1, 5);
        px(b, '!#ece2e2', 0, 9, -1, 3, 1.4, 3);
    },
    skjegg: (b) => {
        bryn(topp(b, 6));
        px(b, '!#ffffff', -4.5, 6.4, 3.6, 9, 1.6, 1);
        px(b, '!#ffffff', -4.4, -1.5, 2.2, 8.8, 3, 2.5);
        px(b, '!#ece2e2', -3, -4, 2.6, 6, 2.6, 2);
        px(b, '!#ffffff', -1.5, -5.5, 2.8, 3, 1.6, 1.6);
        px(b, '!#ece2e2', -2.5, 1.5, 4, 5, 0.7, 0.8);
        for (const x of [-4.4, 3.4]) px(b, '!#ffffff', x, 1.4, 0.4, 1, 5.4, 3.8);
    },
    fletter: (b) => {
        bryn(topp(b));
        px(b, '!#ffffff', -4.5, 5.8, 3.6, 3.6, 2.2, 1);
        px(b, '!#ffffff', 0.9, 5.8, 3.6, 3.6, 2.2, 1);
        px(b, '!#ece2e2', -0.9, 7, 3.6, 1.8, 1, 1);
        for (const s of [-1, 1])
            for (let i = 0; i < 5; i++)
                px(
                    b,
                    i === 4 ? '#e0523f' : i % 2 ? '!#d8caca' : '!#ffffff',
                    s * 4.4 - (i % 2 ? 0.75 : 0.95),
                    1.6 - i * 1.55,
                    0.6 + (i % 2 ? 0.2 : 0),
                    i % 2 ? 1.5 : 1.9,
                    1.55,
                    i % 2 ? 1.5 : 1.9
                );
    },
    hale: (b) => {
        bryn(topp(b));
        px(b, '!#ffffff', -4.5, 6, 3.6, 9, 2, 1);
        px(b, '#3fa7a0', -1.2, 6, -5.6, 2.4, 2, 1.2);
        px(b, '!#ffffff', -1.6, 0, -7.2, 3.2, 7.4, 2);
        px(b, '!#ece2e2', -1, -2.5, -7, 2, 2.6, 1.6);
    },
    krolle: (b) => {
        bryn(topp(b, 6));
        for (let i = 0; i < 4; i++)
            for (let j = 0; j < 4; j++)
                px(
                    b,
                    (i + j) % 2 ? '!#ffffff' : '!#e2d6d6',
                    -5 + i * 2.5,
                    8 + ((i + j) % 2),
                    -5 + j * 2.5,
                    2.5,
                    2,
                    2.5
                );
        for (let i = 0; i < 4; i++)
            px(
                b,
                i % 2 ? '!#e2d6d6' : '!#ffffff',
                -5 + i * 2.5,
                6 + (i % 2) * 0.5,
                3.7,
                2.5,
                2.4,
                1.2
            );
    },
    lue: (b) => {
        px(b, '#7b4e2d', -4.4, 1.5, -4.4, 8.8, 5, 4.5);
        px(b, LIN, -4.8, 5.6, -4.8, 9.6, 1.8, 9.6);
        px(b, '!#ffffff', -4.5, 7.4, -4.5, 9, 2, 9);
        px(b, '!#ffffff', -3, 9.4, -3.5, 6, 1.6, 6);
        px(b, LIN, -1.2, 11, -2, 2.4, 2, 2.4);
        bryn(b);
    },
    kappe: (b) => {
        b.boks(0.54, 0.09, 0.2, '!#e6dada', 0, 0.0, 0.07);
        b.boks(0.52, 0.82, 0.045, '!#ffffff', 0, -0.4, -0.02);
        return b.boks(0.52, 0.1, 0.05, '!#cfc2c2', 0, -0.83, -0.02);
    },
    ryggsekk: (b) => {
        b.boks(0.36, 0.36, 0.17, '!#ffffff', 0, 0.32, -0.23);
        b.boks(0.38, 0.13, 0.19, LAER, 0, 0.46, -0.23);
        b.boks(0.18, 0.13, 0.06, '!#efe2d4', 0, 0.24, -0.34);
        b.boks(0.05, 0.12, 0.03, GULL, 0, 0.41, -0.335);
        b.boks(0.44, 0.13, 0.13, '#e0c98c', 0, 0.59, -0.22);
        for (const s of [-1, 1]) {
            b.boks(0.055, 0.3, 0.02, LAER2, s * 0.15, 0.42, 0.165);
            b.boks(0.055, 0.03, 0.34, LAER2, s * 0.15, 0.6, 0);
        }
    },
    sverd: (b) => {
        b.boks(0.05, 0.05, 0.22, LAER2, 0, 0, -0.02);
        b.boks(0.075, 0.09, 0.06, GULL, 0, 0, -0.14);
        b.boks(0.075, 0.32, 0.065, GULL, 0, 0, 0.12);
        b.boks(0.045, 0.13, 0.76, '!#ffffff', 0, 0, 0.53);
        b.boks(0.05, 0.045, 0.7, '!#c4c4c4', 0, 0, 0.5);
        return b.boks(0.044, 0.065, 0.07, '!#ffffff', 0, 0, 0.94);
    },
    sverd3: (b) => {
        b.boks(0.05, 0.05, 0.22, '#4a3f78', 0, 0, -0.02);
        b.boks(0.09, 0.1, 0.07, '#b8a4ff', 0, 0, -0.14);
        b.boks(0.08, 0.36, 0.07, GULL, 0, 0, 0.12);
        b.boks(0.09, 0.1, 0.09, '#9ffff0', 0, 0, 0.12);
        b.boks(0.045, 0.17, 0.5, '!#ffffff', 0, 0, 0.4);
        b.boks(0.045, 0.12, 0.3, '!#ffffff', 0, 0, 0.78);
        b.boks(0.052, 0.05, 0.74, '#f2feff', 0, 0, 0.52);
        return b.boks(0.044, 0.06, 0.09, '!#ffffff', 0, 0, 0.97);
    },
    hammer: (b) => {
        b.boks(0.055, 0.055, 0.7, '#9a6a42', 0, 0, 0.2);
        b.boks(0.15, 0.32, 0.16, '#7d8498', 0, 0, 0.56);
        return b.boks(0.165, 0.07, 0.175, '#a4adc2', 0, -0.14, 0.56);
    },
    klubbe: (b) => {
        b.boks(0.055, 0.055, 0.5, '#8a5c38', 0, 0, 0.08);
        b.boks(0.15, 0.15, 0.4, '#8a5c38', 0, 0, 0.5);
        for (const [x, y, z] of [
            [0, 0.09, 0.42],
            [0, -0.09, 0.6],
            [0.09, 0, 0.6],
            [-0.09, 0, 0.42],
        ])
            b.boks(0.05, 0.05, 0.05, '#e6ddd0', x, y, z);
    },
    oks: (b) => {
        b.boks(0.055, 0.055, 0.86, '#9a6a42', 0, 0, 0.28);
        b.boks(0.05, 0.2, 0.2, '!#ffffff', 0, -0.12, 0.58);
        return b.boks(0.045, 0.07, 0.3, '#f6f8ff', 0, -0.24, 0.58);
    },
    hakke: (b) => {
        b.boks(0.055, 0.055, 0.86, '#9a6a42', 0, 0, 0.28);
        b.boks(0.06, 0.44, 0.08, '!#ffffff', 0, 0, 0.64);
        for (const s of [-1, 1]) b.boks(0.055, 0.13, 0.075, '#f6f8ff', 0, s * 0.27, 0.58);
    },
};
const forkle = (b: Bygg, f: string, kant: string) => {
    b.boks(0.32, 0.36, 0.025, f, 0, 0.32, 0.148);
    b.boks(0.44, 0.2, 0.025, f, 0, -0.0, 0.163);
    b.boks(0.44, 0.045, 0.03, kant, 0, -0.105, 0.165);
    b.boks(0.52, 0.06, 0.32, kant, 0, 0.115, 0);
    b.boks(0.17, 0.09, 0.02, kant, 0, 0.02, 0.18);
    for (const s of [-1, 1]) {
        b.boks(0.05, 0.13, 0.025, kant, s * 0.135, 0.54, 0.15);
        b.boks(0.05, 0.02, 0.3, kant, s * 0.135, 0.605, 0);
    }
};
const drakter: Drakter = {
    smed: { bryst: (b) => forkle(b, '#b98552', '#5c3523') },
    marked: {
        bryst: (b) => forkle(b, LIN, '#e07a5a'),
        hode: (b) => {
            px(b, '#d9483b', -5, 6.3, -5, 10, 3.4, 9.9);
            px(b, '#ef7a5e', -5.1, 5.9, -5.1, 10.2, 0.8, 10.1);
            px(b, '#d9483b', -5, 1.5, -5.2, 10, 5, 1.2);
            px(b, '#ef7a5e', -1.5, 0, -6, 3, 2, 1.4);
            for (const [x, y] of [
                [-3.5, 8],
                [-0.5, 8.6],
                [2.4, 7.7],
            ])
                px(b, LIN, x, y, 4.3, 1, 1, 0.75);
        },
        venstre: (b) => {
            b.boks(0.32, 0.16, 0.26, '#c8924f', 0, -0.07, 0.07);
            b.boks(0.35, 0.035, 0.29, '#a8733e', 0, 0.015, 0.07);
            b.boks(0.1, 0.1, 0.1, '#d9483b', 0.08, 0.06, 0.12);
            b.boks(0.1, 0.1, 0.1, '#e6b03c', -0.05, 0.06, 0.13);
            b.boks(0.1, 0.1, 0.1, '#8fbf4f', 0.02, 0.07, 0.01);
            b.boks(0.05, 0.16, 0.05, '#f08a3a', -0.11, 0.08, 0.03);
        },
    },
};
export const kloss = lagStil('kloss', maal, deler, drakter, 0);
