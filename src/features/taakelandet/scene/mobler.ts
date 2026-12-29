// Møblene og hagetingene eleven kan sette ut hjemme.

import type * as T from 'three';
import { GLO, fro, ny, tilf } from './bygg';

const TRE = '#8a5a34',
    LYST = '#b58250',
    MORK = '#5e3d27',
    STEIN = ['#a59da0', '#8f8896', '#b9b0a8'];
const sten = () => STEIN[Math.floor(tilf() * 3)];

const seng = () => {
    fro(31);
    const b = ny()
        .fas(0.04)
        .boks(1.4, 0.28, 2.3, TRE, 0, 0.26, 0)
        .boks(1.5, 1.05, 0.14, TRE, 0, 0.55, -1.14)
        .boks(1.5, 0.6, 0.14, TRE, 0, 0.38, 1.14)
        .boks(1.26, 0.2, 2.1, '#f6efe0', 0, 0.46, 0)
        .fas(0.07)
        .boks(1.34, 0.2, 1.4, '!#ffffff', 0, 0.55, 0.34)
        .boks(1.36, 0.1, 0.26, '#fff8ea', 0, 0.62, -0.3)
        .boks(0.82, 0.2, 0.42, '#ffffff', 0, 0.64, -0.78);
    for (const s of [-1, 1]) b.kule(0.1, LYST, s * 0.68, 1.12, -1.14, 0, 0, 0, 1, 1);
    return b.geo();
};
const bord = () => {
    fro(32);
    const b = ny().fas(0.03).boks(2, 0.1, 1.15, LYST, 0, 0.84, 0);
    for (const x of [-1, 1])
        for (const z of [-1, 1]) b.boks(0.12, 0.8, 0.12, TRE, x * 0.85, 0.4, z * 0.42);
    b.boks(0.62, 0.02, 1.2, '!#ffffff', 0, 0.9, 0);
    b.ror(0.2, 0.16, 0.05, 10, '#e9dfcf', -0.6, 0.92, 0.15)
        .kule(0.1, '#e0523f', -0.64, 1, 0.12, 0, 0, 0, 1, 1)
        .kule(0.09, '#ffcf4a', -0.53, 0.99, 0.2, 0, 0, 0, 1, 1)
        .kule(0.17, '#d99a58', 0.62, 0.98, -0.1, 0, 0.5, 0, [1.5, 0.8, 0.9], 1)
        .ror(0.07, 0.09, 0.14, 8, '#e6b13f', 0.05, 0.97, 0)
        .ror(0.035, 0.035, 0.16, 6, '#fff6e0', 0.05, 1.1, 0)
        .kjegle(0.035, 0.1, 5, GLO, 0.05, 1.23, 0)
        .ror(0.07, 0.055, 0.17, 8, '#c96f4b', 0.42, 0.98, 0.3);
    return b.geo();
};
const stol = () => {
    fro(33);
    const b = ny().ror(0.32, 0.3, 0.09, 10, LYST, 0, 0.46, 0);
    for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + 0.4;
        b.ror(
            0.04,
            0.05,
            0.46,
            6,
            TRE,
            Math.sin(a) * 0.2,
            0.22,
            Math.cos(a) * 0.2,
            Math.cos(a) * -0.16,
            0,
            Math.sin(a) * 0.16
        );
    }
    return b.geo();
};
const teppe = () => {
    fro(34);
    const b = ny()
        .boks(2.6, 0.03, 1.8, '!#ffffff', 0, 0.02, 0)
        .boks(2.2, 0.035, 1.4, '#f3e6c8', 0, 0.022, 0)
        .boks(1.9, 0.04, 1.1, '!#ffffff', 0, 0.024, 0);
    for (const x of [-0.6, 0, 0.6])
        b.boks(0.34, 0.05, 0.34, '#ffcf6a', x, 0.024, 0, 0, Math.PI / 4);
    for (let i = 0; i < 12; i++)
        for (const s of [-1, 1])
            b.boks(0.14, 0.02, 0.05, '#f3e6c8', s * 1.36, 0.02, -0.8 + i * 0.145);
    return b.geo(0);
};
const peis = () => {
    fro(35);
    const b = ny()
        .boks(1.9, 0.18, 1, sten(), 0, 0.09, 0.1)
        .boks(0.4, 1.1, 0.7, sten(), -0.7, 0.7, 0)
        .boks(0.4, 1.1, 0.7, sten(), 0.7, 0.7, 0)
        .boks(1.8, 0.9, 0.16, '#5b525c', 0, 0.7, -0.28)
        .fas(0.04)
        .boks(2, 0.18, 0.86, LYST, 0, 1.33, 0.02)
        .fas(0)
        .boks(1.3, 1.2, 0.56, sten(), 0, 2, -0.08)
        .boks(1, 1.2, 0.46, sten(), 0, 2.9, -0.1);
    for (let i = 0; i < 9; i++)
        b.boks(
            0.3 + tilf() * 0.2,
            0.18,
            0.08,
            sten(),
            -0.45 + tilf() * 0.9,
            1.55 + tilf() * 1.5,
            0.22
        );
    for (let i = 0; i < 3; i++)
        b.ror(0.07, 0.08, 0.7, 7, MORK, 0, 0.26 + i * 0.05, 0.1, 0, i * 1.1, Math.PI / 2);
    return b
        .kjegle(0.2, 0.5, 7, '#ff8a3c', 0, 0.55, 0.08)
        .kjegle(0.12, 0.42, 6, GLO, 0.06, 0.52, 0.14)
        .ror(0.07, 0.09, 0.2, 8, '#6d8fc0', -0.62, 1.52, 0.1)
        .kule(0.1, '#7fb84f', -0.62, 1.68, 0.1, 0, 0, 0, 1, 1)
        .geo();
};
const hylle = () => {
    fro(36);
    const b = ny().boks(1.8, 2, 0.08, MORK, 0, 1, -0.24);
    for (const x of [-0.86, 0.86]) b.boks(0.09, 2, 0.5, TRE, x, 1, 0);
    for (let k = 0; k < 4; k++) {
        const y = 0.12 + k * 0.6;
        b.boks(1.7, 0.07, 0.5, LYST, 0, y, 0);
        if (k === 3) break;
        for (let x = -0.72; x < 0.72;) {
            const v = tilf();
            if (v < 0.6) {
                const h = 0.3 + tilf() * 0.12;
                b.boks(
                    0.09,
                    h,
                    0.3,
                    ['#b5473a', '#3f6f9e', '#4f8a5a', '#8a63b8', '#d9a23a'][Math.floor(tilf() * 5)],
                    x + 0.04,
                    y + 0.04 + h / 2,
                    0
                );
                x += 0.105;
            } else {
                b.kule(
                    0.13,
                    ['#c96f4b', '#7fa8c0', '#d9c9a8'][Math.floor(tilf() * 3)],
                    x + 0.15,
                    y + 0.16,
                    0,
                    0,
                    0,
                    0,
                    [1, 1.05, 1],
                    1
                ).ror(0.06, 0.08, 0.08, 7, '#8a5a34', x + 0.15, y + 0.31, 0);
                x += 0.33;
            }
        }
    }
    return b.geo();
};
const banner = () => {
    fro(37);
    const b = ny().ror(0.05, 0.05, 1.3, 7, TRE, 0, 2.6, 0, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) b.kule(0.08, '#ffcf4a', s * 0.66, 2.6, 0, 0, 0, 0, 1, 1);
    b.boks(0.98, 1.5, 0.04, '!#ffffff', 0, 1.82, 0.02);
    for (const s of [-1, 1])
        b.kjegle(0.28, 0.42, 3, '!#ffffff', s * 0.25, 0.9, 0.02, Math.PI, 0, 0, [1, 1, 0.1]);
    return b
        .boks(0.98, 0.1, 0.05, '#ffcf6a', 0, 2.4, 0.03)
        .kule(0.24, '#ffcf6a', 0, 1.8, 0.04, 0, 0, 0, [1, 1, 0.15], 1)
        .kule(0.13, '!#ffffff', 0, 1.8, 0.07, 0, 0, 0, [1, 1, 0.2], 1)
        .geo(0.1);
};
const plante = () => {
    fro(38);
    const b = ny()
        .ror(0.42, 0.34, 0.5, 10, '#c96f4b', 0, 0.25, 0)
        .ror(0.46, 0.46, 0.1, 10, '#d98a62', 0, 0.5, 0)
        .ror(0.38, 0.38, 0.04, 10, '#5a4030', 0, 0.53, 0)
        .ror(0.07, 0.1, 1.3, 7, '#7a5638', 0, 1.1, 0);
    for (let i = 0; i < 7; i++) {
        const a = i * 0.9,
            d = i ? 0.42 : 0;
        b.kule(
            0.46 - (i % 3) * 0.06,
            ['#6fae4c', '#84bf57', '#5f9c48'][i % 3],
            Math.sin(a) * d,
            2.1 + (i ? (i % 2 ? 0.2 : -0.1) : 0.35),
            Math.cos(a) * d,
            0,
            a,
            0,
            1,
            1
        );
    }
    for (let i = 0; i < 6; i++)
        b.kule(
            0.08,
            '#ff8a4a',
            Math.sin(i * 1.05) * 0.72,
            2 + (i % 3) * 0.24,
            Math.cos(i * 1.05) * 0.72,
            0,
            0,
            0,
            1,
            1
        );
    return b.geo(0.2);
};
const blomster = () => {
    fro(39);
    const b = ny().boks(2, 0.16, 1.2, '#5a4030', 0, 0.04, 0);
    for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.283;
        b.kule(
            0.13 + tilf() * 0.05,
            sten(),
            Math.cos(a) * 1,
            0.08,
            Math.sin(a) * 0.62,
            0,
            a,
            0,
            [1, 0.8, 1],
            1
        );
    }
    for (let i = 0; i < 26; i++) {
        const x = -0.82 + tilf() * 1.64,
            z = -0.44 + tilf() * 0.88,
            h = 0.22 + tilf() * 0.24;
        b.kjegle(0.09, h, 4, '#6da545', x, 0.1 + h / 2, z);
        if (i % 3)
            b.kule(
                0.085,
                ['#ff8fa3', '#ffd36b', '#ffffff', '#b79bff', '#ff7a5a'][i % 5],
                x,
                0.14 + h,
                z,
                0,
                0,
                0,
                [1, 0.7, 1],
                1
            );
    }
    return b.geo(0.1);
};
export const MOBLER: Record<string, () => T.BufferGeometry> = {
    seng,
    bord,
    stol,
    teppe,
    peis,
    hylle,
    banner,
    plante,
    blomster,
};
