// Delene til oppdragene på Skogkanten som brukes to steder: i sekken og ute i skogen.

import { GLO, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';

const TRE = ['#a87443', '#b98350', '#96643a'];

/** En fakkel med kvae på toppen. Den står på skaftet. */
export const fakkelen = (b: Bygg) => {
    stang(b, [0, 0, 0], [0, 0.72, 0], 0.045, 0.06, TRE[0], 7);
    for (let i = 0; i < 3; i++)
        ring(b, 0.07, 0.025, '#e8dcc4', 6.283, 9, 0, 0.6 + i * 0.05, 0, 1.57);
    ball(b, 0.13, '#5a3620', 0, 0.8, 0, 0, 0, 0, [1, 1.15, 1], 1);
    for (const [x, z, h, f] of [
        [0, 0, 0.42, '*#ffb63c'],
        [0.07, 0.03, 0.28, '*#ff7a2e'],
        [-0.07, 0.02, 0.24, '*#ff7a2e'],
        [0.01, -0.06, 0.2, '*#fff0a0'],
    ] as const)
        dreid(
            b,
            [
                [0, -0.05],
                [0.09, 0.08],
                [0.05, 0.2],
                [0, h],
            ],
            7,
            f,
            x,
            0.8,
            z
        );
};
/** Døra til Rusk: 1,6 bred og 2,2 høy, med hengslene i x = 0. */
export const dorblad = (b: Bygg) => {
    for (let i = 0; i < 4; i++) {
        const h = [1.95, 2.18, 2.18, 1.95][i];
        b.boks(0.38, h, 0.11, TRE[i % 3], 0.2 + i * 0.4, h / 2, 0, 0, 0, i % 2 ? 0.012 : -0.01);
    }
    for (const y of [0.45, 1.6]) {
        b.boks(1.5, 0.17, 0.06, '#7d5333', 0.8, y, 0.08);
        b.boks(1.5, 0.17, 0.06, '#7d5333', 0.8, y, -0.08);
        b.boks(0.5, 0.08, 0.05, '#4a4658', 0.2, y, 0.13);
    }
    // Et lite hull, så Rusk ser hvem det er.
    ring(b, 0.15, 0.035, '#7d5333', 6.283, 12, 0.8, 1.15, 0.06);
    ball(b, 0.13, '#241a22', 0.8, 1.15, 0.03, 0, 0, 0, [1, 1, 0.3], 1);
    ball(b, 0.09, '#e0a83a', 1.4, 1, 0.13, 0, 0, 0, 1, 1);
};
/** En støvel til en på fem, sett litt fra siden. */
export const stovelen = (b: Bygg, x: number, y: number, z: number, s: number) => {
    const p = (a: number, h: number, d: number): [number, number, number] => [
        x + a * s,
        y + h * s,
        z + d * s,
    ];
    dreid(
        b,
        [
            [0.16, 0],
            [0.17, 0.25],
            [0.2, 0.42],
            [0.17, 0.43],
        ],
        11,
        '#c4553f',
        ...p(-0.1, 0.16, 0),
        0,
        0,
        0.06,
        s
    );
    ball(b, 0.19 * s, '#b04a36', ...p(0.09, 0.15, 0), 0, 0, 0, [1.55, 0.75, 0.95], 2);
    b.boks(0.62 * s, 0.05 * s, 0.32 * s, '#4a3026', ...p(0.06, 0.03, 0));
    ring(b, 0.195 * s, 0.035 * s, '#fff1d8', 6.283, 12, ...p(-0.12, 0.58, 0), 1.57);
    // Snøring og en stjerne som noen har sydd på.
    for (let i = 0; i < 3; i++)
        b.boks(
            0.12 * s,
            0.025 * s,
            0.2 * s,
            '#fff1d8',
            ...p(0.06 - i * 0.025, 0.27 + i * 0.08, 0),
            0,
            0,
            -0.5
        );
    ball(b, 0.055 * s, '#ffcf4a', ...p(-0.1, 0.42, 0.19), 0, 0, 0, [1, 1, 0.4], 0);
};
/** Ei lykt av leire med hull i, og støvelen hengende under. Henger i y + 0,95. */
export const barnelykta = (b: Bygg, y: number) => {
    dreid(
        b,
        [
            [0.14, 0],
            [0.27, 0.1],
            [0.3, 0.26],
            [0.2, 0.46],
            [0.1, 0.52],
        ],
        13,
        '#e48f6c',
        0,
        y,
        0
    );
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        ball(b, 0.075, GLO, Math.sin(a) * 0.27, y + 0.24, Math.cos(a) * 0.27, 0, 0, 0, 1, 1);
        ball(
            b,
            0.035,
            GLO,
            Math.sin(a + 0.5) * 0.24,
            y + 0.38,
            Math.cos(a + 0.5) * 0.24,
            0,
            0,
            0,
            1,
            0
        );
    }
    slange(
        b,
        [
            [-0.11, y + 0.5, 0],
            [0, y + 0.9, 0],
            [0.11, y + 0.5, 0],
        ],
        0.022,
        0.022,
        '#dcbb7c',
        8,
        5
    );
    stang(b, [0, y, 0], [0.02, y - 0.14, 0], 0.014, 0.014, '#dcbb7c', 4);
    stovelen(b, 0.05, y - 0.4, 0, 0.5);
};
/** Suppe med biter i, i en ring med radius `r` på høyde `y`. */
export const gryteinnhold = (b: Bygg, r: number, y: number) => {
    dreid(
        b,
        [
            [r, y],
            [r * 0.6, y + 0.025],
            [0, y + 0.035],
        ],
        16,
        '#f2a851'
    );
    const FARGER = ['#ef8a3a', '#86b84a', '#fff1d0', '#8a4a2c', '#d8433c'];
    for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
            d = r * 0.84 * Math.sqrt((i + 0.4) / 11);
        ball(
            b,
            r * 0.15,
            FARGER[i % 5],
            Math.sin(a) * d,
            y + 0.03,
            Math.cos(a) * d,
            i,
            i,
            0,
            [1, 0.7, 1],
            1
        );
    }
};
