// Det som står i en gruve: løftebukken med bøtta, vogna full av malm, lykta og verktøyet.

import * as T from 'three';
import { fro, kvalitet, ny } from './bygg';
import { ball, ring, stang } from './former';

const TOMMER = ['#8a5d3a', '#7a5233', '#9a6b43'],
    JERN = '#4a4756',
    TAU = '#d8bd86',
    STEIN = ['#8d8a9c', '#7b7890', '#a09cae'];

/** Tre høye stokker som møtes i toppen, med trinse, tau og ei bøtte. Den ses over trærne langs veien. */
export const loftebukk = () => {
    fro(511);
    const b = ny(),
        topp = 6.2;
    for (let i = 0; i < 3; i++) {
        const v = i * 2.094 + 0.4,
            s = Math.sin(v),
            c = Math.cos(v);
        stang(
            b,
            [s * 1.75, -0.2, c * 1.75],
            [-s * 0.22, topp + 0.4, -c * 0.22],
            0.15,
            0.11,
            TOMMER[i],
            7
        );
        // Tverrstokkene nede.
        const w = v + 2.094;
        stang(
            b,
            [s * 1.3, 1.55, c * 1.3],
            [Math.sin(w) * 1.3, 1.55, Math.cos(w) * 1.3],
            0.08,
            0.08,
            TOMMER[(i + 1) % 3],
            6
        );
    }
    ring(b, 0.28, 0.06, TAU, 0, topp - 0.1, 0, Math.PI / 2);
    ring(b, 0.24, 0.05, JERN, 0, topp - 0.62, 0);
    stang(b, [0.02, topp - 0.7, 0], [0.02, 2.25, 0], 0.03, 0.03, TAU, 5);
    b.legg(new T.CylinderGeometry(0.36, 0.28, 0.5, 10), TOMMER[0], 0.02, 1.9, 0);
    ring(b, 0.36, 0.035, JERN, 0.02, 2.05, 0, Math.PI / 2);
    // En rød vimpel.
    b.boks(0.9, 0.34, 0.03, '#d0493a', 0.5, topp + 0.55, 0, 0, 0.3);
    // Steinhaugen under.
    for (let i = 0; i < 11; i++) {
        const v = i * 2.4,
            d = 0.2 + i * 0.075,
            r = 0.44 - i * 0.02;
        ball(
            b,
            r,
            STEIN[i % 3],
            Math.sin(v) * d,
            r * 0.5,
            Math.cos(v) * d,
            0,
            v,
            0,
            [1.1, 0.8, 1],
            kvalitet.hoy ? 1 : 0
        );
    }
    return b.geo(0.3);
};
/** Vogna på to skinner. `lass` er fargen på det som ligger i, så du ser hva gruva har. */
export const malmvogn = (lass: string[]) => {
    fro(512);
    const b = ny();
    for (const s of [-1, 1]) {
        b.boks(0.09, 0.1, 5.4, JERN, s * 0.46, 0.13, 0);
        for (const z of [-0.5, 0.5]) {
            b.legg(
                new T.CylinderGeometry(0.25, 0.25, 0.09, 12),
                JERN,
                s * 0.46,
                0.42,
                z,
                0,
                0,
                Math.PI / 2
            );
        }
    }
    for (let i = 0; i < 7; i++) b.boks(1.5, 0.09, 0.2, TOMMER[i % 3], 0, 0.05, -2.4 + i * 0.8);
    b.fas(0.03);
    b.boks(1.02, 0.1, 1.6, TOMMER[1], 0, 0.62, 0);
    for (const s of [-1, 1]) {
        b.boks(0.08, 0.62, 1.66, TOMMER[0], s * 0.55, 0.96, 0, 0, 0, s * -0.14);
        b.boks(1.1, 0.62, 0.08, TOMMER[2], 0, 0.96, s * 0.8);
    }
    b.fas(0);
    for (const z of [-0.84, 0.84]) b.boks(1.24, 0.08, 0.05, JERN, 0, 1.22, z);
    for (let i = 0; i < 13; i++)
        ball(
            b,
            0.23,
            i % 3 ? lass[i % lass.length] : STEIN[i % 2],
            ((i % 3) - 1) * 0.3,
            1.2 + (i % 4) * 0.06,
            -0.6 + Math.floor(i / 3) * 0.3,
            i,
            i * 1.7,
            0,
            [1, 0.85, 1.1],
            0
        );
    return b.geo(0.3);
};
/** En stolpe med lykt, og en kasse med hakker oppi. */
export const lyktestolpe = () => {
    fro(513);
    const b = ny();
    stang(b, [0, -0.2, 0], [0, 2.7, 0], 0.09, 0.07, TOMMER[1], 6);
    stang(b, [0, 2.55, 0], [0.62, 2.62, 0], 0.05, 0.045, TOMMER[1], 5);
    stang(b, [0, 2.15, 0], [0.4, 2.58, 0], 0.035, 0.035, TOMMER[1], 5);
    b.boks(0.26, 0.05, 0.26, JERN, 0.6, 2.42, 0);
    b.boks(0.19, 0.28, 0.19, '*#ffd777', 0.6, 2.25, 0);
    b.boks(0.26, 0.05, 0.26, JERN, 0.6, 2.08, 0);
    b.boks(0.75, 0.5, 0.55, TOMMER[2], -0.62, 0.25, 0.1);
    for (const [x, r] of [
        [-0.78, 0.2],
        [-0.5, -0.16],
    ]) {
        stang(b, [x, 0.3, 0.1], [x + r, 1.25, 0.1], 0.035, 0.035, TOMMER[0], 5);
        stang(b, [x + r - 0.3, 1.14, 0.1], [x + r, 1.27, 0.1], 0.02, 0.045, JERN, 5);
        stang(b, [x + r, 1.27, 0.1], [x + r + 0.3, 1.14, 0.1], 0.045, 0.02, JERN, 5);
    }
    return b.geo(0.3);
};
