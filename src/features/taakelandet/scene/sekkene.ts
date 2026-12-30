// Sekkene du sier fra om at du er blitt noen: fra en flettet korg til en storsekk med kjele og tau.
// Nullpunktet er i hofta, som resten av det som sitter på brystet, og ryggen er mot -z.

import { ny, type Bygg } from './bygg';
import { GROV, ball, dreid, lokk, ring, slange, stang } from './former';
import { SKINN, SKINN2, SKINN3, lapp } from './rustning';
import { TAU, antall } from './stasform';

const PI = Math.PI,
    REP = '#d9bd86',
    MESS = '%#f2c04e',
    LERRET = '#b99a5e',
    LERRET2 = '#8f7443';

/** Reimene over skuldrene og ned under armen. */
const reimer = (b: Bygg, f: string, r = 0.022, ut = 0) => {
    for (const s of [-1, 1])
        slange(
            b,
            [
                [s * 0.13, 0.56, -0.2],
                [s * 0.145, 0.685 + ut, -0.05],
                [s * 0.15, 0.62, 0.15 + ut],
                [s * 0.17, 0.44, 0.195 + ut],
                [s * 0.21, 0.27, 0.08 + ut],
                [s * 0.16, 0.2, -0.2],
            ],
            r,
            r,
            f,
            11,
            4
        );
    return b;
};
const rull = (
    b: Bygg,
    y: number,
    z: number,
    l: number,
    r: number,
    f: string,
    f2: string,
    reim: string
) => {
    dreid(
        b,
        [
            [0, -l],
            [r * 0.5, -l],
            [r * 0.86, -l + 0.004],
            [r, -l + 0.03],
            [r, l - 0.03],
            [r * 0.86, l - 0.004],
            [r * 0.5, l],
            [0, l],
        ],
        11,
        (x) => (Math.abs(x) > l - 0.02 ? f2 : f),
        0,
        y,
        z,
        0,
        0,
        PI / 2
    );
    for (const s of [-1, 1]) ring(b, r * 1.03, 0.015, reim, TAU, 10, s * l * 0.52, y, z, 0, PI / 2);
    return b;
};
const sekk1 = () => {
    // Flettet av siv: annenhver rute går over og under.
    const b = reimer(ny(), REP, 0.018),
        nu = 16,
        nv = 8;
    lapp(
        b,
        nu,
        nv,
        (u, v) => {
            const a = u * TAU,
                // Rundt foran og flat mot ryggen.
                r =
                    0.158 +
                    0.045 * Math.sin((0.15 + v * 0.75) * PI) +
                    0.008 * Math.cos(u * nu * PI) * Math.cos(v * nv * PI),
                x = Math.sin(a) * r * 1.08,
                z = Math.cos(a) * r * 0.78;
            return [x, 0.12 + v * 0.4, -0.31 + z];
        },
        (u, v) => {
            const q = Math.floor(u * nu) + Math.floor(v * nv);
            return v > 0.86 ? '#8d9a4e' : q % 2 ? '#d3c07c' : '#aa9850';
        }
    );
    ball(b, 0.165, '#9c8a4c', 0, 0.13, -0.31, 0, 0, 0, [1.05, 0.25, 0.78], 1);
    ring(b, 0.178, 0.023, '#b9c26a', TAU, 14, 0, 0.525, -0.31, PI / 2, 0, 0, [1.05, 0.78, 1]);
    // Lokket, med ei løkke og en pinne.
    dreid(
        b,
        [
            [0.186, 0],
            [0.18, 0.03],
            [0.12, 0.075],
            [0, 0.092],
        ],
        14,
        (x, _, z) => ((Math.floor(Math.atan2(x, z + 0.31) * 3.5) + 20) % 2 ? '#c6b36e' : '#aa9850'),
        0,
        0.53,
        -0.31,
        0,
        0,
        0,
        [1.05, 1, 0.78]
    );
    slange(
        b,
        [
            [0, 0.6, -0.4],
            [0, 0.55, -0.475],
            [0, 0.44, -0.49],
        ],
        0.014,
        0.012,
        REP,
        5,
        4
    );
    stang(b, [-0.045, 0.45, -0.485], [0.045, 0.455, -0.485], 0.013, 0.013, '#7a5136', 5);
    // Noen strå stikker opp.
    for (let i = 0; i < antall(4, 0.01) && !GROV.paa; i++)
        stang(
            b,
            [0.1 - i * 0.03, 0.56, -0.28],
            [0.15 - i * 0.035, 0.76 + (i % 2) * 0.05, -0.26],
            0.009,
            0.004,
            '#93b455',
            3
        );
    return b;
};
const sekk2 = () => {
    const b = reimer(ny(), SKINN3);
    b.fas(GROV.paa ? 0 : 0.055).boks(0.38, 0.4, 0.2, SKINN, 0, 0.33, -0.3, 0.06);
    // Klaffen er rund nederst og har en kraftig spenne.
    lapp(
        b,
        8,
        6,
        (u, v) => {
            const x = (u - 0.5) * 0.4,
                k = 1 - (Math.abs(u - 0.5) * 2) ** 3 * 0.35,
                q = v * k;
            return q < 0.35
                ? [x, 0.545 + 0.022 * Math.sin((q / 0.35) * PI), -0.2 - (q / 0.35) * 0.215]
                : [x * 1.01, 0.545 - ((q - 0.35) / 0.65) * 0.25, -0.42 - 0.008 * Math.sin(u * PI)];
        },
        (u, v) => (v > 0.86 || u < 0.08 || u > 0.92 ? SKINN3 : SKINN2)
    );
    for (const s of [-1, 1]) {
        b.fas(0).boks(0.042, 0.19, 0.022, SKINN3, s * 0.1, 0.34, -0.43, 0.06);
        ring(b, 0.026, 0.009, MESS, TAU, 8, s * 0.1, 0.3, -0.447);
        ball(b, 0.075, SKINN2, s * 0.205, 0.24, -0.3, 0, 0, 0, [0.7, 1.15, 1.1], 1);
    }
    return b.fas(GROV.paa ? 0 : 0.03).boks(0.2, 0.11, 0.05, '#a9744a', 0, 0.2, -0.415, 0.06);
};
const sekk3 = () => {
    const b = reimer(ny(), SKINN3, 0.025);
    b.fas(GROV.paa ? 0 : 0.06).boks(0.42, 0.48, 0.22, LERRET, 0, 0.35, -0.31, 0.05);
    b.fas(GROV.paa ? 0 : 0.035).boks(0.44, 0.15, 0.25, SKINN2, 0, 0.56, -0.31, 0.05);
    b.fas(GROV.paa ? 0 : 0.028)
        .boks(0.25, 0.19, 0.08, LERRET2, 0, 0.225, -0.44, 0.05)
        .boks(0.26, 0.065, 0.09, SKINN2, 0, 0.305, -0.443, 0.05);
    b.fas(0);
    for (const s of [-1, 1]) {
        b.boks(0.04, 0.27, 0.022, SKINN3, s * 0.15, 0.45, -0.44, 0.05);
        ball(b, 0.021, MESS, s * 0.15, 0.4, -0.452, 0, 0, 0, 1, 1);
        // Sidelommer, og en vannflaske i den ene.
        b.fas(GROV.paa ? 0 : 0.03).boks(0.08, 0.2, 0.16, LERRET2, s * 0.235, 0.24, -0.31, 0.05);
        b.fas(0);
    }
    dreid(
        b,
        [
            [0.045, 0],
            [0.05, 0.1],
            [0.022, 0.15],
            [0.022, 0.19],
            [0, 0.195],
        ],
        8,
        (_, y) => (y > 0.44 ? '#c8503a' : '#6f93b3'),
        0.25,
        0.27,
        -0.31,
        0,
        0,
        -0.08
    );
    // Soveposen på toppen, og en kopp som dingler.
    rull(b, 0.735, -0.31, 0.27, 0.098, '#5f8f7b', '#d8c48c', SKINN3);
    dreid(
        b,
        [
            [0, 0],
            [0.036, 0.002],
            [0.044, 0.07],
            [0.036, 0.07],
            [0.03, 0.01],
        ],
        9,
        '%#c9d2e0',
        -0.262,
        0.03,
        -0.42
    );
    ring(b, 0.024, 0.007, '%#8f9ab0', TAU, 7, -0.262, 0.065, -0.47, 0, PI / 2);
    return stang(b, [-0.24, 0.17, -0.38], [-0.262, 0.1, -0.42], 0.008, 0.008, REP, 3);
};
const sekk4 = () => {
    const b = reimer(ny(), SKINN3, 0.027);
    // Ramma er av tre, og stikker opp over skuldrene.
    for (const s of [-1, 1])
        stang(b, [s * 0.2, 0.0, -0.25], [s * 0.235, 1.0, -0.33], 0.021, 0.018, '#7b5334', 6);
    for (const y of [0.05, 0.86])
        stang(
            b,
            [-0.24, y, -0.255 - y * 0.08],
            [0.24, y, -0.255 - y * 0.08],
            0.017,
            0.017,
            '#7b5334',
            5
        );
    b.fas(GROV.paa ? 0 : 0.07).boks(0.46, 0.52, 0.25, '#7d4f33', 0, 0.36, -0.35, 0.05);
    b.fas(GROV.paa ? 0 : 0.045).boks(0.48, 0.17, 0.285, '#5b3626', 0, 0.6, -0.35, 0.05);
    b.fas(GROV.paa ? 0 : 0.03)
        .boks(0.28, 0.2, 0.08, '#94613c', 0, 0.23, -0.49, 0.05)
        .boks(0.29, 0.07, 0.09, '#5b3626', 0, 0.315, -0.493, 0.05);
    b.fas(0);
    for (const s of [-1, 1]) {
        b.boks(0.045, 0.28, 0.024, '#d9b36a', s * 0.165, 0.5, -0.497, 0.05);
        ring(b, 0.03, 0.01, MESS, TAU, 8, s * 0.165, 0.43, -0.512);
    }
    rull(b, 0.79, -0.355, 0.3, 0.105, '#a8483a', '#e9d3a0', SKINN3);
    // Kjelen henger til venstre, taukveilen til høyre, og ei lykt øverst.
    dreid(
        b,
        [
            [0, 0],
            [0.075, 0.004],
            [0.102, 0.05],
            [0.1, 0.12],
            [0.108, 0.13],
            [0.09, 0.135],
            [0.04, 0.155],
            [0, 0.16],
        ],
        12,
        (_, y) => (y > 0.262 ? '%#5d667a' : '%#7e889c'),
        0.33,
        0.14,
        -0.38
    );
    ring(b, 0.088, 0.009, '%#5d667a', PI, 9, 0.33, 0.27, -0.38);
    ball(b, 0.017, MESS, 0.33, 0.305, -0.38, 0, 0, 0, 1, 0);
    stang(b, [0.24, 0.42, -0.37], [0.33, 0.355, -0.38], 0.01, 0.01, SKINN3, 4);
    for (let i = 0; i < antall(4, 0.5); i++)
        ring(
            b,
            0.098 - (i % 2) * 0.008,
            0.02,
            i % 2 ? '#c4a466' : REP,
            TAU,
            12,
            -0.265 - i * 0.022,
            0.27,
            -0.38,
            0,
            PI / 2
        );
    ring(b, 0.03, 0.014, SKINN3, TAU, 7, -0.3, 0.37, -0.38, 0.0);
    stang(b, [-0.235, 0.98, -0.33], [-0.36, 0.95, -0.34], 0.013, 0.011, '#7b5334', 4);
    ball(b, 0.047, '*#ffc95e', -0.35, 0.845, -0.34, 0, 0, 0, [0.85, 1.1, 0.85], 1);
    dreid(
        b,
        [
            [0.06, 0],
            [0.055, 0.02],
            [0.02, 0.05],
            [0, 0.06],
        ],
        7,
        '%#5d667a',
        -0.35,
        0.885,
        -0.34
    );
    dreid(
        b,
        [
            [0, 0],
            [0.052, 0.002],
            [0.055, 0.022],
        ],
        7,
        '%#5d667a',
        -0.35,
        0.785,
        -0.34
    );
    lokk(b, 0.03, 0.1, '#6f9a3f', 0.12, 0.7, -0.45, 0.3);
    return b;
};
export const SEKKDELER = { sekk1, sekk2, sekk3, sekk4 };
export const SEKKFLEST: Partial<Record<string, number>> = {
    sekk1: 90,
    sekk2: 90,
    sekk3: 120,
    sekk4: 150,
};
