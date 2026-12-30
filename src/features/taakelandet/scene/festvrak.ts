// Vrakborgen på Kysten: bygd av skip som har gått på land. Skrogene er murer, mastene er tårn, og i hallen står
// akterenden av et stort skip. Alt står på bakken i nullpunktet og ser mot +z.

import { BORGPLASSER, skrogbredde } from '../regler/borgplan';
import { fro, ny, tilf, type Bygg } from './bygg';
import { skalle, type P3 } from './festmodeller';
import { ball, dreid, ring, slange, stang, toy } from './former';

const PLANKE = ['#94836a', '#a08466', '#857052', '#ad9271'],
    MORK = '#5c4c42',
    RUST = '#a85a35',
    TANG = ['#3c7a5c', '#4f9468', '#2f6350'],
    SKJELL = '#e4dccb',
    TAU = '#cdb084',
    SEIL = ['#d8cdb4', '#c4b595'],
    LYKT = '*#3dffa6';
const tang = (b: Bygg, x: number, y: number, z: number, l: number, i = 0) =>
    slange(
        b,
        [
            [x, y, z],
            [x + 0.06, y - l * 0.5, z + 0.12],
            [x - 0.05, y - l, z + 0.05],
        ],
        0.075,
        0.02,
        TANG[i % 3],
        4,
        4
    );
const lykt = (b: Bygg, x: number, y: number, z: number, s = 1) => {
    ball(b, 0.2 * s, LYKT, x, y, z, 0, 0, 0, [1, 1.25, 1], 1);
    for (const k of [-1, 1])
        dreid(
            b,
            [
                [0.24 * s, 0],
                [0.06 * s, 0.14 * s],
            ],
            7,
            RUST,
            x,
            y + k * 0.24 * s,
            z,
            k > 0 ? 0 : Math.PI
        );
};
/** Et revet seil som henger mellom to punkter. */
const seil = (b: Bygg, x: number, y: number, z: number, br: number, h: number, i = 0) => {
    const f =
        (d: number) =>
        (u: number, v: number): P3 => [
            x + (u - 0.5) * br * (1 - v * 0.15),
            y - v * h * (0.72 + 0.28 * Math.abs(Math.sin(u * 8 + i))),
            z + d + Math.sin(v * 2.6) * 0.5,
        ];
    toy(b, 9, 5, f(0.03), SEIL[i % 2]);
    toy(b, 9, 5, (u, v) => f(-0.03)(1 - u, v), SEIL[(i + 1) % 2]);
};
/** Et stykke av skipssida, 4,2 meter langt og nesten ni høyt. +z er ut av skipet, og spantene synes innenfra. */
export const skrog = () => {
    fro(311);
    const b = ny(),
        /** Buen i skroget: smalest nede, bredest midt på. */
        ut = (y: number) => -0.75 + 1.05 * Math.sin(Math.min(1, y / 6.5) * 1.57);
    for (let i = 0; i < 11; i++) {
        if (tilf() < 0.06 && i > 3) continue;
        const y = 0.3 + i * 0.76;
        b.boks(
            4.3,
            0.8,
            0.2,
            i === 8 ? '#b98b3e' : PLANKE[(i * 3) % 4],
            0,
            y,
            ut(y),
            Math.min(0, -0.32 + i * 0.06),
            0,
            (tilf() - 0.5) * 0.02
        );
    }
    for (const x of [-1.4, 0.7]) {
        slange(
            b,
            [0, 2.5, 5, 7.5, 10].map((y): P3 => [x, y - 0.3, ut(y) - 0.32]),
            0.24,
            0.15,
            MORK,
            8,
            6
        );
        b.boks(0.9, 0.9, 0.1, '#2c2a33', x + 1, 5.6, ut(5.6) + 0.12).boks(
            1.1,
            0.14,
            0.24,
            RUST,
            x + 1,
            6.15,
            ut(6) + 0.12
        );
    }
    b.boks(4.3, 0.26, 0.7, '#8f7f70', 0, 8.75, 0.28);
    for (let i = 0; i < 4; i++) tang(b, -1.7 + i * 1.1, 2.4 + tilf(), 0.05, 1.3, i);
    for (let i = 0; i < 9; i++)
        ball(
            b,
            0.12,
            SKJELL,
            tilf() * 4 - 2,
            0.2 + tilf() * 1.4,
            ut(0.8) + 0.12,
            0,
            0,
            0,
            [1, 1, 0.6],
            0
        );
    return b.geo(0.12);
};
/** Et spant tvers over skipet, som et ribbein. Én meter til hver side, strekkes ut til bredden. */
export const spant = () => {
    fro(319);
    const b = ny();
    for (const s of [-1, 1])
        slange(
            b,
            [
                [s * 1, 8.4, 0],
                [s * 0.97, 10, 0],
                [s * 0.82, 11.4, 0.1],
                [s * 0.52, 12.2, 0.15],
            ],
            0.03,
            0.012,
            MORK,
            9,
            6
        );
    return b.geo(0.1);
};
/** En bjelke under dekket, med tau, nett og lykter som henger. */
export const bjelke = () => {
    fro(320);
    const b = ny();
    b.boks(2.02, 0.42, 0.42, PLANKE[1], 0, 8, 0);
    return b.geo(0.1);
};
/** Lasten: kasser, tønner og nett stablet i ei rekke på 4,8 meter. */
export const last = () => {
    fro(321);
    const b = ny(),
        kasse = (x: number, y: number, z: number, s: number, r: number, i: number) => {
            b.fas(0.05)
                .boks(s, s, s, PLANKE[(i * 2 + 1) % 4], x, y + s / 2, z, 0, r)
                .fas(0);
            for (const k of [-1, 1])
                b.boks(s * 1.03, s * 0.12, s * 1.03, RUST, x, y + s / 2 + k * s * 0.4, z, 0, r);
        },
        tonne = (x: number, y: number, z: number, i: number) =>
            dreid(
                b,
                [
                    [0.48, 0],
                    [0.62, 0.65],
                    [0.48, 1.3],
                    [0, 1.28],
                ],
                10,
                (_, v) =>
                    Math.abs(v - 0.25) < 0.08 || Math.abs(v - 1.05) < 0.08
                        ? RUST
                        : i % 2
                          ? '#8d6a48'
                          : '#7a5a40',
                x,
                y,
                z
            );
    kasse(-1.6, 0, 0, 1.65, 0.1, 0);
    kasse(0.15, 0, 0.05, 1.5, -0.15, 1);
    tonne(1.45, 0, 0.3, 0);
    tonne(2.2, 0, -0.35, 1);
    kasse(-1.2, 1.65, 0, 1.4, 0.35, 2);
    tonne(0.25, 1.5, 0, 1);
    kasse(1.75, 1.3, 0, 1.25, 0.2, 3);
    kasse(-0.5, 3.05, 0, 0.9, 0.7, 4);
    for (let i = 0; i < 7; i++)
        slange(
            b,
            [
                [-2.3 + i * 0.7, 0, 0.98],
                [-2.1 + i * 0.7, 1.6, 0.95],
                [-1.9 + i * 0.62, 3, 0.5],
            ],
            0.04,
            0.04,
            TAU,
            5,
            4
        );
    lykt(b, -0.5, 4.3, 0, 1);
    return b.geo(0.1);
};
/** Et skott av grove planker, 5 meter bredt, med ei lykt på hver side. */
export const skott = () => {
    fro(322);
    const b = ny();
    for (let i = 0; i < 6; i++)
        b.fas(0.04)
            .boks(
                0.84,
                6.6 + tilf() * 1.6,
                0.24,
                PLANKE[(i * 3 + 1) % 4],
                -2.1 + i * 0.84,
                3.4,
                0,
                0,
                0,
                (tilf() - 0.5) * 0.04
            )
            .fas(0);
    for (const y of [1.4, 4.6]) b.boks(5.1, 0.34, 0.5, MORK, 0, y, 0);
    for (const s of [-1, 1]) {
        stang(b, [0, 5.4, 0], [0, 5.5, s * 0.9], 0.07, 0.06, RUST, 5);
        lykt(b, 0, 5, s * 0.9, 1.3);
    }
    return b.geo(0.1);
};
/** Baugen: den høye stevnen med sjøormen, og baugspydet over. */
export const baug = () => {
    fro(323);
    const b = ny();
    slange(
        b,
        [
            [0, -1, -1.4],
            [0, 3, -0.4],
            [0, 8, 0.6],
            [0, 13, 0.4],
            [0, 16.5, 1.4],
            [0, 18.4, 3.6],
        ],
        1.1,
        0.75,
        (_, y) => (Math.floor(y * 0.9) % 4 ? PLANKE[1] : '#b98b3e'),
        16,
        9
    );
    ball(b, 1.15, '#4c8d86', 0, 18.7, 4.1, 0.5, 0, 0, [0.95, 0.85, 1.25], 2);
    ball(b, 0.8, '#5fa59a', 0, 18, 5.7, 0.4, 0, 0, [1, 0.6, 1.35], 2);
    for (const k of [-1, 1]) {
        ball(b, 0.27, '*#ffb03a', k * 0.72, 19.1, 4.8, 0, 0, 0, 1, 1);
        for (let i = 0; i < 3; i++)
            stang(
                b,
                [k * 0.5, 17.8, 5.6 + i * 0.4],
                [k * 0.52, 17.1, 5.7 + i * 0.4],
                0.14,
                0.02,
                SKJELL,
                5
            );
        slange(
            b,
            [
                [k * 0.5, 19.4, 3.8],
                [k * 1.1, 20.8, 3],
                [k * 0.8, 22, 1.7],
            ],
            0.3,
            0.04,
            '#d9b04a',
            7,
            6
        );
        for (let i = 0; i < 6; i++)
            slange(
                b,
                [
                    [k * 0.6, 17 - i * 2, 1.5 - i * 0.2],
                    [k * 1.5, 17.4 - i * 2, 0.8 - i * 0.2],
                    [k * 1.7, 18.2 - i * 2, 0 - i * 0.2],
                ],
                0.34,
                0.03,
                TANG[i % 3],
                5,
                5
            );
    }
    stang(b, [0, 9.5, -4], [0.8, 14.5, 9.5], 0.36, 0.16, MORK, 8);
    seil(b, 0.4, 12.8, 4.5, 4, 3.4);
    return b.geo(0.14);
};
/** Hullet i skroget: knekte planker rundt kanten. Står rundt åpningen, ut mot +z. */
export const rift = () => {
    fro(324);
    const b = ny();
    for (let i = 0; i < 17; i++) {
        const a = -0.35 + (i / 16) * 3.85,
            x = Math.cos(a) * 3.5,
            y = Math.max(0.2, 2.6 + Math.sin(a) * 3.3),
            l = 1 + tilf() * 1.1;
        b.fas(0.03)
            .boks(
                0.5,
                l * 2,
                0.18,
                PLANKE[(i * 3) % 4],
                x + Math.cos(a) * 0.4,
                y + Math.sin(a) * 0.4,
                tilf() * 0.5 - 0.1,
                (tilf() - 0.5) * 0.5,
                0,
                a + Math.PI / 2 + (tilf() - 0.5) * 0.7
            )
            .fas(0);
    }
    b.boks(8.4, 1.2, 0.5, PLANKE[0], 0, 7.6, -0.1).boks(8.4, 1, 0.4, PLANKE[2], 0, 6.7, -0.15);
    for (const s of [-1, 1]) {
        stang(b, [s * 4.1, -0.5, 0.6], [s * 3.9, 5.4, 0.9], 0.24, 0.18, MORK, 7);
        stang(b, [s * 3.9, 5, 0.9], [s * 3.4, 4.9, 1.7], 0.07, 0.06, RUST, 5);
        lykt(b, s * 3.4, 4.5, 1.7, 1.8);
    }
    skalle(b, 0, 7.4, 0.4, 2.6, true);
    return b.geo(0.12);
};
/** Akterspeilet: to rader med vinduer som lyser, et galleri og to svære lykter. Bak ligger +z. */
export const akter = () => {
    fro(325);
    const b = ny();
    for (let i = 0; i < 19; i++)
        b.fas(0.05)
            .boks(
                27.4 - Math.max(0, i - 11) * 0.5,
                0.84,
                0.4,
                i % 6 === 5 ? '#b98b3e' : PLANKE[(i * 3) % 4],
                0,
                0.3 + i * 0.8,
                i * 0.06
            )
            .fas(0);
    for (const y of [5.9, 10.6]) {
        for (let i = -4; i <= 4; i++) {
            if (y > 8 && Math.abs(i) > 3) continue;
            for (const d of [-0.35, 0.95]) {
                b.boks(1.7, 2.3, 0.16, LYKT, i * 2.75, y, d);
                b.boks(0.14, 2.4, 0.26, MORK, i * 2.75, y, d).boks(
                    1.8,
                    0.14,
                    0.26,
                    MORK,
                    i * 2.75,
                    y,
                    d
                );
                b.boks(2, 0.2, 0.3, '#b98b3e', i * 2.75, y + 1.25, d);
            }
        }
        b.boks(26, 0.3, 1.5, '#8f7f70', 0, y - 1.7, 1.2);
        for (let i = 0; i < 16; i++)
            stang(
                b,
                [-12.4 + i * 1.65, y - 1.6, 1.8],
                [-12.4 + i * 1.65, y - 0.7, 1.8],
                0.1,
                0.1,
                '#b98b3e',
                5
            );
        b.boks(26, 0.16, 0.2, '#b98b3e', 0, y - 0.6, 1.8);
    }
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 13.3, 0, 0],
                [s * 14.1, 6, 0.4],
                [s * 13.2, 12, 1],
                [s * 11, 16.6, 1.4],
                [s * 12.4, 18.6, 1.6],
            ],
            0.75,
            0.35,
            '#b98b3e',
            12,
            8
        );
        lykt(b, s * 12.4, 20, 1.6, 4.4);
    }
    lykt(b, 0, 18.2, 1.6, 5);
    skalle(b, 0, 15.2, -0.4, 4);
    return b.geo(0.12);
};
/** Dørkene: planker i baugen og lasterommet, og kahytta som ligger høyere. */
export const dekk = () => {
    fro(326);
    const b = ny();
    for (let z = 48; z > -50; z -= 1.02) {
        if (z < 27 && z > 13.6) continue;
        const w = skrogbredde(z) - 0.35,
            y = KYSTLOFT(z),
            t = tilf();
        if (z > 26 && t < 0.12) continue;
        b.boks(
            w * 2,
            0.16,
            0.98,
            PLANKE[(Math.floor(z + 60) * 3) % 4],
            0,
            y - 0.02 + t * 0.03,
            z,
            (KYSTLOFT(z - 0.5) - KYSTLOFT(z + 0.5)) * 0.95
        );
    }
    return b.geo(0.1);
};
const KYSTLOFT = (z: number) => BORGPLASSER[0].plan.loft(0, z);
/** Masta som knakk: ligger langs +z, med råa og restene av et seil. */
export const vrakmast = () => {
    fro(327);
    const b = ny();
    stang(b, [0, 0.8, -9], [0, 2.6, 13], 0.8, 0.45, MORK, 9);
    stang(b, [-5, 1.6, 5], [5.5, 2.4, 6.5], 0.26, 0.2, PLANKE[3], 6);
    for (const z of [-6, -1, 4, 9])
        ring(b, 0.8 - (z + 6) * 0.018, 0.1, RUST, Math.PI * 2, 10, 0, 1.05 + (z + 6) * 0.082, z);
    for (let i = 0; i < 7; i++)
        stang(
            b,
            [0, 0.8, -9],
            [Math.sin(i) * 0.6, 0.8 + Math.cos(i) * 0.6, -10.4 - (i % 3) * 0.4],
            0.22,
            0.02,
            PLANKE[i % 4],
            4
        );
    seil(b, 1.6, 2.2, 6, 5, 2);
    return b.geo(0.12);
};
/** Ei mast med utkikkstønne, tau og et revet seil. */
export const mast = () => {
    fro(313);
    const b = ny();
    stang(b, [0, -0.5, 0], [0.4, 11.4, 0.2], 0.42, 0.2, MORK, 9);
    dreid(
        b,
        [
            [0.75, 6],
            [1.2, 6.2],
            [1.3, 7.3],
            [1.2, 7.35],
            [1.05, 6.4],
            [0, 6.3],
        ],
        12,
        (_, y) => (y > 7 ? RUST : PLANKE[1])
    );
    stang(b, [-2.6, 9.9, 0.2], [3.2, 10.2, 0.2], 0.13, 0.1, PLANKE[3], 6);
    seil(b, 0.3, 10, 0.3, 4.6, 2.5, 1);
    lykt(b, 0, 8, 1.35, 1.4);
    return b.geo(0.14);
};
/** Huset: en båt som ligger med bunnen i været, løftet opp foran. */
export const telt = () => {
    fro(314);
    const b = ny(),
        skrog = (u: number, v: number, ut = 0): P3 => {
            const z = (v - 0.5) * 5.2,
                br = 1.55 * Math.sqrt(Math.max(0, 1 - (Math.abs(v - 0.42) * 1.65) ** 2.4)) + ut,
                a = (u - 0.5) * Math.PI;
            return [Math.sin(a) * br, 0.25 + Math.cos(a) * (br * 0.95 + 0.25) + v * 0.75, z];
        };
    toy(
        b,
        12,
        12,
        (u, v) => skrog(u, v),
        (x, y) => PLANKE[Math.abs(Math.floor(y * 2.6 + x * 0.3)) % 4]
    );
    toy(b, 12, 12, (u, v) => skrog(1 - u, v, -0.07), MORK);
    slange(
        b,
        [
            [0, 0.4, -2.7],
            [0, 2, -1.6],
            [0, 2.35, 0],
            [0, 2.3, 1.6],
            [0, 1.3, 2.7],
        ],
        0.1,
        0.1,
        RUST,
        9,
        5
    );
    for (const s of [-1, 1]) {
        stang(b, [s * 0.9, -0.1, 2], [s * 0.8, 1.5, 2], 0.09, 0.08, MORK, 6);
        ball(b, 0.32, '#7d6d5c', s * 1.9, 0.25, 1.6, 0, 0, 0, [1, 1.2, 1], 1);
        tang(b, s * 1.3, 1.4, 0.6, 0.9, s + 1);
    }
    lykt(b, 0.75, 1.2, 2.2, 0.8);
    return b.geo(0.1);
};
/** Søylene i kahytta: fortøyningspåler med taukveil, skjell og grønn lykt. */
export const soyle = () => {
    fro(315);
    const b = ny();
    stang(b, [0, -0.3, 0], [0.12, 5, 0], 0.52, 0.42, PLANKE[2], 10);
    for (let i = 0; i < 4; i++)
        ring(b, 0.58, 0.1, TAU, Math.PI * 2, 12, 0.04, 1.6 + i * 0.19, 0, Math.PI / 2, 0.06 * i);
    dreid(
        b,
        [
            [0.5, 4.9],
            [0.66, 5.05],
            [0.5, 5.3],
            [0, 5.4],
        ],
        10,
        RUST,
        0.12
    );
    stang(b, [0.1, 4.4, 0], [0.1, 4.7, 1], 0.08, 0.06, RUST, 5);
    lykt(b, 0.1, 4.2, 1, 1.5);
    for (let i = 0; i < 12; i++) {
        const a = i * 2.4;
        ball(
            b,
            0.12,
            SKJELL,
            Math.sin(a) * 0.52,
            0.15 + (i % 5) * 0.2,
            Math.cos(a) * 0.52,
            0,
            0,
            0,
            1,
            0
        );
        if (i < 5) tang(b, Math.sin(a) * 0.5, 3.2, Math.cos(a) * 0.5, 1.2, i);
    }
    return b.geo(0.1);
};
/** Trona: akterenden av et skip, med ratt, vinduer som lyser grønt, og gull i haug. */
export const trone = () => {
    fro(316);
    const b = ny();
    for (let i = 0; i < 9; i++)
        b.fas(0.04)
            .boks(
                5.6 - Math.abs(i - 4) * 0.22,
                0.6,
                0.35,
                PLANKE[(i * 3) % 4],
                0,
                0.3 + i * 0.58,
                -1.5 - i * 0.07
            )
            .fas(0);
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 2.7, -0.2, -1.3],
                [s * 3, 2.4, -1.4],
                [s * 2.8, 5.2, -1.9],
                [s * 3.3, 6.2, -1.7],
            ],
            0.28,
            0.16,
            '#b98b3e',
            8,
            7
        );
        lykt(b, s * 3.3, 6.7, -1.7, 2);
        for (const y of [2.6, 4.1]) {
            b.boks(0.95, 0.95, 0.12, LYKT, s * 1.45, y, -1.48);
            b.boks(0.1, 1.05, 0.2, MORK, s * 1.45, y, -1.42);
            b.boks(1.05, 0.1, 0.2, MORK, s * 1.45, y, -1.42);
        }
    }
    ring(b, 0.95, 0.12, '#8a5a35', Math.PI * 2, 18, 0, 3.9, -1.1);
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283;
        stang(
            b,
            [0, 3.9, -1.1],
            [Math.sin(a) * 1.35, 3.9 + Math.cos(a) * 1.35, -1.1],
            0.07,
            0.06,
            '#8a5a35',
            5
        );
    }
    b.fas(0.08)
        .boks(2.2, 1.1, 1.4, MORK, 0, 0.75, -0.4)
        .boks(2, 0.25, 1.3, '#9c3b34', 0, 1.4, -0.35)
        .fas(0);
    for (let i = 0; i < 26; i++) {
        const s = i % 2 ? 1 : -1;
        ball(
            b,
            0.16 + tilf() * 0.12,
            i % 3 ? '#f0c04c' : '#d99a2c',
            s * (1.5 + tilf() * 1.1),
            0.08 + tilf() * 0.35,
            -0.5 + tilf() * 1.1,
            tilf(),
            i,
            0,
            [1.2, 0.45, 1.2],
            0
        );
    }
    skalle(b, 0, 5.75, -1.6, 2.2);
    return b.geo(0.12);
};
/** Ankeret han svinger: henger ned langs −y, med ringen i nullpunktet. */
export const anker = (s = 1) => {
    fro(317);
    const b = ny();
    ankeret(b, s);
    return b.geo(0.1);
};
export const ankeret = (b: Bygg, s: number) => {
    const p = (x: number, y: number): P3 => [x * s, 0, y * s];
    ring(b, 0.2 * s, 0.05 * s, RUST, Math.PI * 2, 10, 0, 0, -0.1 * s, Math.PI / 2);
    stang(b, p(0, 0), p(0, 1.5), 0.09 * s, 0.11 * s, '#5d6470', 7);
    stang(b, p(-0.42, 0.25), p(0.42, 0.25), 0.07 * s, 0.07 * s, RUST, 6);
    slange(
        b,
        [p(-0.78, 0.9), p(-0.5, 1.4), p(0, 1.58), p(0.5, 1.4), p(0.78, 0.9)],
        0.1 * s,
        0.1 * s,
        '#5d6470',
        10,
        6
    );
    for (const k of [-1, 1]) stang(b, p(k * 0.62, 1.1), p(k * 0.92, 0.62), 0.19 * s, 0.01, RUST, 4);
};
/** Bølgen: en skumtopp som går framover mot +z. */
export const bolge = () => {
    fro(318);
    const b = ny(),
        f = (u: number, v: number): P3 => {
            const x = (u - 0.5) * 3.6,
                k = 1 - (Math.abs(u - 0.5) * 1.7) ** 2,
                a = v * 3.5;
            return [
                x,
                Math.sin(Math.min(a, 2.5)) * 2.1 * k + 0.05,
                -1.4 + v * 2.1 + Math.sin(a) * 0.5,
            ];
        };
    toy(b, 10, 9, f, (_, y) => (y > 1.5 ? '*#d8fff4' : y > 0.8 ? '#6cc6c4' : '#3a8d9c'));
    toy(b, 10, 9, (u, v) => f(1 - u, v), '#4fa9b0');
    for (let i = 0; i < 16; i++)
        ball(
            b,
            0.16 + tilf() * 0.2,
            i % 2 ? '#ffffff' : '*#d8fff4',
            (tilf() - 0.5) * 3,
            1.1 + tilf() * 0.9,
            0.2 + tilf() * 0.7,
            0,
            i,
            0,
            1,
            0
        );
    return b.geo(0.1);
};
