// Hattene fra sjefene i festningene. De ligger i kista den første gangen du slår dem. Hodet er en kule med
// radius rundt 0,27 og midten like over 0,2, som i stashatter.ts.

import { ny } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';

const TAU = Math.PI * 2;
/** Draughatten: en trekantet kapteinshatt med gullkant, skalle og tang som henger. */
export const draughatt = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.285, 0.36],
            [0.285, 0.46],
            [0.25, 0.6],
            [0.16, 0.66],
            [0, 0.67],
        ],
        14,
        '#2b4259'
    );
    for (let i = 0; i < 3; i++) {
        const a = i * (TAU / 3) + Math.PI,
            kant = (y: number, r: number): [number, number, number][] =>
                [-1, -0.5, 0, 0.5, 1].map((u) => [
                    Math.sin(a + u * 0.98) * (r + Math.abs(u) * 0.11),
                    y + (1 - u * u) * 0.17,
                    Math.cos(a + u * 0.98) * (r + Math.abs(u) * 0.11),
                ]);
        slange(b, kant(0.42, 0.34), 0.06, 0.06, '#22364a', 10, 6);
        slange(b, kant(0.475, 0.35), 0.018, 0.018, '#e8b84a', 10, 4);
    }
    ball(b, 0.055, '#f3ead6', 0, 0.55, 0.32, 0, 0, 0, [1, 0.95, 0.7], 1);
    ball(b, 0.034, '#f3ead6', 0, 0.505, 0.335, 0, 0, 0, 1, 1);
    for (const s of [-1, 1]) {
        ball(b, 0.015, '#2c1c30', s * 0.02, 0.555, 0.358, 0, 0, 0, 1, 0);
        for (let i = 0; i < 2; i++)
            slange(
                b,
                [
                    [s * (0.3 - i * 0.05), 0.42, -0.14 - i * 0.1],
                    [s * (0.33 - i * 0.05), 0.27, -0.17 - i * 0.1],
                    [s * (0.3 - i * 0.04), 0.12 + i * 0.05, -0.17 - i * 0.1],
                ],
                0.025,
                0.006,
                i ? '#3f8a66' : '#5aa877',
                5,
                4
            );
    }
    return b;
};
/** Fimbulhornene: et bånd av jern med to krumme horn av is og rim i panna. */
export const fimbulhorn = () => {
    const b = ny();
    ring(b, 0.285, 0.035, '#6a6877', TAU, 20, 0, 0.4, -0.01, Math.PI / 2 - 0.12);
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 0.24, 0.42, 0.02],
                [s * 0.42, 0.5, -0.02],
                [s * 0.5, 0.7, 0.03],
                [s * 0.4, 0.92, 0.13],
            ],
            0.07,
            0.008,
            (_, y) => (y > 0.78 ? '*#b8f3ff' : y > 0.6 ? '#a9dcf2' : '#7dbce0'),
            9,
            6
        );
        for (let i = 0; i < 3; i++)
            stang(
                b,
                [s * (0.09 + i * 0.07), 0.41, 0.27 - i * 0.05],
                [s * (0.1 + i * 0.08), 0.56 - i * 0.03, 0.29 - i * 0.05],
                0.03,
                0.003,
                i % 2 ? '#d6f2fb' : '#a9dcf2',
                5
            );
    }
    ball(b, 0.042, '*#8fe8ff', 0, 0.42, 0.3, 0, 0, 0, [0.8, 1.2, 0.6], 1);
    return b;
};
/** Slaggkrona: et bånd av svart jern med brukne verktøy og glo i sprekkene. */
export const slaggkrone = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.29, 0.36],
            [0.315, 0.38],
            [0.315, 0.48],
            [0.285, 0.49],
        ],
        16,
        '#4c4a56'
    );
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
            s = Math.sin(a),
            c = Math.cos(a),
            h = 0.2 + (1 - c) * 0.07 + (i % 3) * 0.04;
        stang(
            b,
            [s * 0.3, 0.46, c * 0.3],
            [s * 0.36, 0.46 + h, c * 0.36],
            0.036,
            0.014,
            i % 2 ? '#85838f' : '#8f4a2c',
            5
        );
        ball(
            b,
            0.026,
            '*#ff7a24',
            Math.sin(a + 0.35) * 0.315,
            0.43,
            Math.cos(a + 0.35) * 0.315,
            0,
            0,
            0,
            [1.3, 0.8, 1],
            1
        );
    }
    // En liten slegge på hver side.
    for (const s of [-1, 1]) {
        stang(b, [s * 0.29, 0.4, -0.05], [s * 0.5, 0.75, -0.08], 0.024, 0.024, '#6b4b36', 5);
        b.boks(0.22, 0.12, 0.12, '#6a6877', s * 0.51, 0.77, -0.08, 0, 0, s * -0.55);
    }
    return b;
};
/** Vevkrona: hvite tagger med et lite vev mellom, og en edderkopp som passer på. */
export const vevkrone = () => {
    const b = ny(),
        N = 9,
        p = (i: number, h: number): [number, number, number] => {
            const a = (i / N) * TAU;
            return [Math.sin(a) * (0.29 + h * 0.22), 0.41 + h, Math.cos(a) * (0.29 + h * 0.22)];
        },
        H = (i: number) => 0.22 + (1 - Math.cos((i / N) * TAU)) * 0.1;
    ring(b, 0.285, 0.03, '#cdbfe2', TAU, 20, 0, 0.41, 0, Math.PI / 2);
    for (let i = 0; i < N; i++) {
        stang(b, p(i, 0), p(i, H(i)), 0.026, 0.005, '#f0e9fa', 5);
        for (const f of [0.35, 0.65])
            stang(b, p(i, H(i) * f), p(i + 1, H(i + 1) * f), 0.007, 0.007, '#d9cdea', 3);
        if (i % 3 === 0) ball(b, 0.028, '*#c08cff', ...p(i, 0.03));
    }
    const [x, y, z] = [0.12, 0.52, 0.32];
    ball(b, 0.04, '#3a2c56', x, y, z, 0, 0, 0, 1, 1);
    ball(b, 0.055, '#4d3b70', x + 0.05, y + 0.03, z - 0.02, 0, 0, 0, 1, 1);
    for (let i = 0; i < 6; i++) {
        const s = i % 2 ? 1 : -1,
            u = Math.floor(i / 2) - 1;
        slange(
            b,
            [
                [x, y, z],
                [x + u * 0.05 - 0.02, y + s * 0.07, z + 0.05],
                [x + u * 0.08 - 0.02, y + s * 0.1, z + 0.01],
            ],
            0.009,
            0.005,
            '#3a2c56',
            4,
            3
        );
    }
    return b;
};
