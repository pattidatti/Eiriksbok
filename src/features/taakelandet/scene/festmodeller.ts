// Delene festningene er bygd av: portene, vakttårnene, søylene i hallen og trona. Og det sjefene bruker når de
// slår: røttene og stokken til Barkekallen. Alt står på bakken i nullpunktet og ser mot +z.

import * as T from 'three';
import { fro, ny, tilf, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang, toy } from './former';

export type P3 = [number, number, number];
const MORK = ['#4d3440', '#5b3d44', '#6b4849'],
    TRE = '#74492c',
    HOGD = '#c39a72',
    BEIN = '#efe3cb',
    HULL = '#2c1c30',
    TAU = '#cdb084',
    MOSE = ['#6f9a3f', '#86b14a', '#587f38'];

export const skalle = (b: Bygg, x: number, y: number, z: number, s: number, horn = false) => {
    ball(b, 0.3 * s, BEIN, x, y, z, 0, 0, 0, [1.02, 0.92, 1], 1);
    ball(b, 0.2 * s, BEIN, x, y - 0.2 * s, z + 0.17 * s, 0.35, 0, 0, [0.95, 1.15, 0.95], 1);
    for (const k of [-1, 1]) {
        ball(
            b,
            0.09 * s,
            horn ? '*#ff9a3a' : HULL,
            x + k * 0.125 * s,
            y - 0.02 * s,
            z + 0.25 * s,
            0,
            0,
            0,
            1,
            1
        );
        if (horn)
            slange(
                b,
                [
                    [x + k * 0.2 * s, y + 0.1 * s, z],
                    [x + k * 0.55 * s, y + 0.15 * s, z],
                    [x + k * 0.85 * s, y + 0.45 * s, z + 0.05 * s],
                    [x + k * 0.8 * s, y + 0.85 * s, z + 0.1 * s],
                ],
                0.1 * s,
                0.015,
                '#d3bd97',
                7,
                5
            );
    }
};
/** Et tungt banner med ujevn kant og et tre malt på. */
export const banner = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    br: number,
    l: number,
    f: string
) => {
    const form =
        (ut: number) =>
        (u: number, v: number): P3 => [
            x + (u - 0.5) * br * (1 - v * 0.12),
            y - v * l + Math.abs(Math.sin(u * 9.4)) * 0.3 * v,
            z + ut + Math.sin(u * 7 + v * 3) * 0.07 * v,
        ];
    toy(b, 5, 5, form(0.02), f);
    toy(b, 5, 5, (u, v) => form(-0.02)(1 - u, v), f);
    stang(b, [x, y - l * 0.72, z + 0.12], [x, y - l * 0.25, z + 0.12], 0.05, 0.035, '#e0b04a', 4);
    for (const s of [-1, 1])
        for (const h of [0.35, 0.5])
            stang(
                b,
                [x, y - l * (h + 0.1), z + 0.12],
                [x + s * br * 0.27, y - l * h, z + 0.12],
                0.035,
                0.02,
                '#e0b04a',
                4
            );
};
const stamme = (b: Bygg, x: number, z: number, h: number, r: number, f: string) => {
    stang(b, [x, -0.5, z], [x, h, z], r * 1.15, r, f, 9);
    b.legg(new T.ConeGeometry(r, r * 2.4, 9), HOGD, x, h + r * 1.2, z);
};
/** Porten: to digre stammer med bjelke, skalle og bannere. Åpningen er like bred som i reglene.
 * Den inn til hallen er uten bjelke, så den ikke står i veien for kameraet når du slåss der. */
export const festport = (bjelke = true) => {
    fro(301);
    const b = ny();
    for (const s of [-1, 1]) {
        stamme(b, s * 3.35, 0, 7.2, 0.52, MORK[1]);
        stamme(b, s * 4.25, 0.15, 5.7, 0.4, MORK[0]);
        stang(b, [s * 3.3, 0.6, -1.7], [s * 3.3, 4.6, -0.2], 0.2, 0.17, TRE, 6);
        for (const y of [1.4, 3.4, 5.3])
            ring(b, 0.56, 0.07, TAU, Math.PI * 2, 10, s * 3.35, y, 0, Math.PI / 2);
        banner(b, s * 3.35, 5.1, 0.66, 1, 3.1, '#3f6b3a');
        skalle(b, s * 4.25, 4.4, 0.55, 1.1);
    }
    if (!bjelke) return b.geo(0.15);
    stang(b, [-4.7, 6.1, 0], [4.7, 6.3, 0], 0.36, 0.32, MORK[2], 8);
    stang(b, [-4.2, 6.95, 0.1], [4.2, 6.85, 0.1], 0.22, 0.2, TRE, 7);
    skalle(b, 0, 6.8, 0.45, 2.9, true);
    for (let i = 0; i < 6; i++) {
        const x = -2.3 + i * 0.92;
        stang(b, [x, 6.1, 0], [x + 0.05, 5.1 + (i % 2) * 0.35, 0], 0.03, 0.03, TAU, 4);
        ball(b, 0.13, i % 2 ? BEIN : '#8a839b', x + 0.05, 5 + (i % 2) * 0.35, 0, 0, 0, 0, 1, 1);
    }
    return b.geo(0.15);
};
/** Et vakttårn på fire bein, med stige, rekkverk og tak av bark. */
export const vakttaarn = () => {
    fro(302);
    const b = ny(),
        H = 6;
    for (const x of [-1, 1])
        for (const z of [-1, 1]) {
            stang(b, [x * 1.7, -0.4, z * 1.7], [x * 1.2, H, z * 1.2], 0.24, 0.19, MORK[1], 7);
            stang(b, [x * 1.2, H, z * 1.2], [x * 1.15, H + 2.4, z * 1.15], 0.13, 0.11, TRE, 6);
        }
    for (const s of [-1, 1]) {
        stang(b, [-1.55, 1.2, s * 1.6], [1.35, 4.4, s * 1.35], 0.1, 0.1, TRE, 5);
        stang(b, [s * 1.6, 1.2, 1.55], [s * 1.35, 4.4, -1.35], 0.1, 0.1, TRE, 5);
        for (const y of [H + 0.5, H + 1]) {
            stang(b, [-1.4, y, s * 1.3], [1.4, y + 0.05, s * 1.3], 0.08, 0.08, HOGD, 5);
            stang(b, [s * 1.3, y, -1.4], [s * 1.3, y + 0.05, 1.4], 0.08, 0.08, HOGD, 5);
        }
        stang(b, [s * 0.35, 0, 2.35], [s * 0.35, H + 0.2, 1.35], 0.07, 0.06, TRE, 5);
    }
    for (let i = 0; i < 8; i++) {
        const y = 0.6 + i * 0.7;
        stang(b, [-0.4, y, 2.27 - y * 0.16], [0.4, y, 2.27 - y * 0.16], 0.05, 0.05, HOGD, 4);
    }
    for (let i = 0; i < 7; i++)
        b.boks(0.38, 0.12, 2.9, i % 2 ? '#8a5a38' : '#7a4d30', -1.23 + i * 0.41, H, 0);
    dreid(
        b,
        [
            [2.35, H + 2.1],
            [1.5, H + 2.8],
            [0.7, H + 3.7],
            [0.08, H + 4.8],
        ],
        9,
        (x, y) => (Math.sin(y * 9 + x * 3) > 0.3 ? '#5e4636' : '#4b3a30')
    );
    banner(b, 0, H + 0.95, 1.42, 1.3, 2.4, '#3f6b3a');
    skalle(b, 0, H + 1.7, 1.45, 1.1, true);
    return b.geo(0.15);
};
/** Søylene i hallen: hogde stammer med skåret mønster, mose og en skål med glør øverst. */
export const hallsoyle = () => {
    fro(303);
    const b = ny();
    dreid(
        b,
        [
            [0.75, -0.3],
            [0.6, 0.4],
            [0.48, 1.4],
            [0.5, 3.4],
            [0.62, 4.6],
            [0.55, 4.8],
        ],
        11,
        (x, y, z) =>
            Math.sin(y * 5 + Math.atan2(x, z) * 2) > 0.72
                ? '#c39a4a'
                : MORK[Math.floor(y) % 2 ? 1 : 2]
    );
    dreid(
        b,
        [
            [0.3, 4.8],
            [0.85, 5.1],
            [0.95, 5.45],
            [0.8, 5.4],
            [0, 5.3],
        ],
        11,
        (_, y) => (y > 5.25 ? '*#ff8a3a' : '#4c4860')
    );
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        ball(
            b,
            0.2 + tilf() * 0.16,
            MOSE[i % 3],
            Math.sin(a) * 0.66,
            0.1 + (i % 4) * 0.28,
            Math.cos(a) * 0.66,
            0,
            a,
            0,
            [1, 0.6, 1],
            1
        );
    }
    banner(b, 0, 4.2, 0.62, 0.95, 2.3, '#8f2438');
    return b.geo(0.12);
};
/** Trona: rota av et veltet tre, med setet midt i og greiner som ei krone bak. */
export const trone = () => {
    fro(304);
    const b = ny();
    dreid(
        b,
        [
            [2.5, -0.3],
            [2.2, 0.35],
            [1.9, 0.5],
            [0, 0.55],
        ],
        12,
        (x, _, z) => (Math.hypot(x, z) > 1.7 ? MOSE[1] : '#6b5138')
    );
    b.boks(2.5, 1.1, 1.8, '#5f4430', 0, 1, -0.2);
    b.boks(2.3, 0.22, 1.7, '#8f2438', 0, 1.64, -0.12);
    for (const s of [-1, 1]) {
        stang(b, [s * 1.4, 0.4, 0.75], [s * 1.45, 2.4, 0.65], 0.24, 0.2, MORK[1], 7);
        stang(b, [s * 1.45, 2.35, 0.8], [s * 1.4, 2.5, -1], 0.2, 0.2, TRE, 7);
        skalle(b, s * 1.45, 2.65, 0.75, 0.9);
    }
    for (let i = 0; i < 9; i++) {
        const u = (i - 4) / 4,
            h = 5.8 - Math.abs(u) * 1.9 + (i % 2) * 0.5;
        slange(
            b,
            [
                [u * 1.35, 0.4, -1.05],
                [u * 1.6, 2.4, -1.25],
                [u * 2.3, h * 0.75, -1.2 + (i % 2) * 0.2],
                [u * 2.7, h, -0.9],
            ],
            0.27,
            0.05,
            i % 2 ? '#5b4330' : '#6e523a',
            8,
            6
        );
    }
    for (let i = 0; i < 14; i++) {
        const u = tilf() * 2 - 1;
        ball(
            b,
            0.22 + tilf() * 0.18,
            ['#c9702c', '#e0a63c', '#86b14a'][i % 3],
            u * 2.4,
            3.2 + tilf() * 1.9 - Math.abs(u),
            -1.05 + tilf() * 0.3,
            0,
            i,
            0,
            [1.2, 0.6, 1],
            1
        );
    }
    skalle(b, 0, 3.7, -0.85, 2.3, true);
    return b.geo(0.12);
};
/** Røtter som skyter opp av bakken, i en ring som er like bred som i reglene. */
export const rotter = () => {
    fro(305);
    const b = ny();
    for (let i = 0; i < 9; i++) {
        const a = i * 0.698 + tilf() * 0.3,
            r = i % 3 ? 1.15 : 0.35,
            h = 2 + tilf() * 1.2 + (i % 3 ? 0 : 0.8),
            x = Math.sin(a) * r,
            z = Math.cos(a) * r;
        slange(
            b,
            [
                [x, -0.8, z],
                [x * 1.25, h * 0.35, z * 1.25],
                [x * 1.05, h * 0.75, z * 1.05],
                [x * 0.45, h, z * 0.45],
            ],
            0.24,
            0.02,
            i % 2 ? '#5b4330' : '#765638',
            7,
            6
        );
    }
    for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        ball(b, 0.2, i % 2 ? '#4a3626' : '#6b5138', Math.sin(a) * 1.5, 0.05, Math.cos(a) * 1.5, i);
    }
    return b.geo(0.1);
};
/** Stokken han ruller: ligger langs x, med midten i nullpunktet og radius 0,8. */
export const rullestokk = () => {
    fro(306);
    const b = ny();
    stang(b, [-1.7, 0, 0], [1.7, 0, 0], 0.8, 0.74, '#5b4330', 12);
    for (const s of [-1, 1]) {
        b.legg(
            new T.CylinderGeometry(0.66, 0.66, 0.05, 12),
            HOGD,
            s * 1.71,
            0,
            0,
            0,
            0,
            Math.PI / 2
        );
        ring(b, 0.8, 0.09, '#8d89a3', Math.PI * 2, 14, s * 1.1, 0, 0, 0, Math.PI / 2);
    }
    for (let i = 0; i < 12; i++) {
        const a = i * 1.7;
        b.legg(
            new T.ConeGeometry(0.13, 0.55, 5),
            BEIN,
            -1.4 + (i % 6) * 0.56,
            Math.cos(a) * 0.95,
            Math.sin(a) * 0.95,
            a
        );
    }
    return b.geo(0.12);
};
