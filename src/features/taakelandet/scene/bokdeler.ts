// Det du ser i historien om Svartboka: hytta til Haldis, sidene fra boka, gravhaugen og steinringen.
// Reglene står i regler/trollfolk.ts.

import * as T from 'three';
import { fro, ny, tilf, undertak, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';

const TRE = ['#8a5d38', '#9a6b42', '#744d30'],
    STEIN = ['#8f8a96', '#9a95a2', '#7d7884', '#a39dab'],
    TORV = ['#6f8a48', '#7d9852', '#5f7a40'],
    PAPIR = ['#f2e6c4', '#e6d5a6', '#fbf3da'],
    LYS = '*#ffc766',
    BLAA = '*#8fe0ff',
    TAU = Math.PI * 2;
const ferdig = (b: Bygg, skygge = 0.2) => undertak(b.geo(skygge), 1e3);

/** Ei lita, rund steinhytte med torvtak og skakk pipe. Døra er mot +z. */
const hytta = () => {
    const b = ny();
    fro(41);
    // Veggen er runde steiner i fire lag, med åpning til døra.
    dreid(
        b,
        [
            [2.75, -0.4],
            [2.7, 0.6],
            [2.5, 2.1],
        ],
        16,
        '#6d6874'
    );
    for (let l = 0; l < 4; l++)
        for (let i = 0; i < 15; i++) {
            const a = ((i + (l % 2) * 0.5) / 15) * TAU;
            if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.36) continue;
            ball(
                b,
                0.44 + tilf() * 0.1,
                STEIN[(i * 3 + l) % 4],
                Math.sin(a) * (2.66 - l * 0.05),
                0.18 + l * 0.54,
                Math.cos(a) * (2.66 - l * 0.05),
                0,
                a,
                0,
                [1.15, 0.72, 0.6],
                1
            );
        }
    // Taket er en skakk topp av torv, tykk nederst.
    dreid(
        b,
        [
            [3.3, 1.85],
            [3.45, 2.1],
            [3.1, 2.45],
            [2.1, 3.55],
            [1, 4.75],
            [0.34, 5.6],
            [0, 5.9],
        ],
        14,
        (x, y, z) => TORV[Math.abs(Math.floor(x * 2.1 + y * 3.3 + z * 1.7)) % 3],
        0.05,
        0,
        0,
        0,
        0,
        0.05
    );
    for (let i = 0; i < 34; i++) {
        const a = tilf() * TAU,
            u = tilf(),
            r = 3.3 - u * 2;
        b.legg(
            new T.ConeGeometry(0.09, 0.4, 4),
            TORV[i % 3],
            Math.sin(a) * r,
            2.25 + u * 1.95,
            Math.cos(a) * r,
            Math.cos(a) * 0.35,
            0,
            -Math.sin(a) * 0.35
        );
    }
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
            r = 2.3 - (i % 3) * 0.5;
        ball(
            b,
            0.1,
            i % 2 ? '#f6d94f' : '#e07a9a',
            Math.sin(a) * r,
            3.48 + (i % 3) * 0.5,
            Math.cos(a) * r,
            0,
            0,
            0,
            1,
            0
        );
    }
    // Pipa.
    stang(b, [1.35, 3, -0.9], [1.6, 5.3, -1], 0.42, 0.34, STEIN[2], 8);
    ring(b, 0.36, 0.1, STEIN[1], TAU, 10, 1.6, 5.3, -1, Math.PI / 2);
    // Døra med karm, og et vindu på hver side med lys i.
    b.boks(1.24, 1.95, 0.24, TRE[2], 0, 0.9, 2.56).boks(0.98, 1.72, 0.14, TRE[1], 0, 0.84, 2.7);
    for (const x of [-0.28, 0.02, 0.3]) b.boks(0.03, 1.66, 0.03, TRE[2], x, 0.84, 2.79);
    ball(b, 0.06, '#e8b84a', 0.34, 0.85, 2.82, 0, 0, 0, 1, 1);
    b.boks(1.7, 0.22, 0.6, TRE[0], 0, 1.97, 2.72, 0.16);
    for (const s of [-1, 1]) {
        const a = s * 0.72,
            x = Math.sin(a) * 2.66,
            z = Math.cos(a) * 2.66;
        b.boks(0.74, 0.74, 0.3, TRE[2], x, 1.25, z, 0, a).boks(
            0.54,
            0.54,
            0.34,
            LYS,
            x,
            1.25,
            z,
            0,
            a
        );
        b.boks(0.05, 0.56, 0.38, TRE[2], x, 1.25, z, 0, a).boks(
            0.56,
            0.05,
            0.38,
            TRE[2],
            x,
            1.25,
            z,
            0,
            a
        );
    }
    // Urter til tørk under takskjegget.
    for (let i = 0; i < 6; i++) {
        const a = [-1.35, -1.15, -0.45, 0.45, 1.15, 1.35][i],
            x = Math.sin(a) * 3.05,
            z = Math.cos(a) * 3.05;
        stang(b, [x, 1.95, z], [x, 1.6, z], 0.02, 0.02, '#c9a86a', 4);
        ball(b, 0.15, i % 2 ? '#b784e0' : '#8fae52', x, 1.45, z, 0, 0, 0, [0.8, 1.35, 0.8], 0);
    }
    // Ugla på taket er skåret i tre.
    ball(b, 0.2, TRE[1], -0.5, 5.28, 0.45, 0, 0, 0, [0.9, 1.2, 0.9], 1);
    for (const s of [-1, 1]) ball(b, 0.07, LYS, -0.5 + s * 0.08, 5.36, 0.62, 0, 0, 0, 1, 0);
    return ferdig(b);
};
/** Gryta på tre bein, med noe grønt og lysende i. */
const gryta = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.2, 0.34],
            [0.52, 0.5],
            [0.6, 0.82],
            [0.46, 1.06],
            [0.54, 1.14],
        ],
        12,
        '#4a4650'
    );
    dreid(
        b,
        [
            [0.46, 1.03],
            [0, 1.05],
        ],
        12,
        '*#9fe870'
    );
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        stang(
            b,
            [Math.sin(a) * 0.36, 0.5, Math.cos(a) * 0.36],
            [Math.sin(a) * 0.52, 0, Math.cos(a) * 0.52],
            0.07,
            0.05,
            '#3c3842',
            5
        );
        stang(
            b,
            [Math.sin(a + 0.6) * 0.62, 0.05, Math.cos(a + 0.6) * 0.62],
            [Math.sin(a + 2.4) * 0.5, 0.16, Math.cos(a + 2.4) * 0.5],
            0.09,
            0.09,
            TRE[i],
            6
        );
    }
    stang(b, [0.1, 0.9, 0], [0.62, 1.75, 0.2], 0.04, 0.05, TRE[1], 6);
    return ferdig(b);
};
const arket = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    i: number
) => {
    b.boks(0.46, 0.02, 0.62, PAPIR[i % 3], x, y, z, rx, ry, rz);
};
/** En bunke sider som er revet løs. Tegnene lyser, så du ser dem på avstand. */
const sidene = () => {
    const b = ny();
    fro(7);
    for (let i = 0; i < 9; i++)
        arket(
            b,
            (tilf() - 0.5) * 0.3,
            0.06 + i * 0.035,
            (tilf() - 0.5) * 0.3,
            (tilf() - 0.5) * 0.14,
            tilf() * 1.2,
            (tilf() - 0.5) * 0.14,
            i
        );
    b.boks(0.1, 0.03, 0.34, BLAA, 0, 0.42, 0, 0, 0.5, 0).boks(
        0.1,
        0.03,
        0.2,
        BLAA,
        0.1,
        0.42,
        0.05,
        0,
        -0.5,
        0
    );
    for (let i = 0; i < 4; i++) {
        const a = i * 1.7;
        arket(b, Math.sin(a) * 0.75, 0.05, Math.cos(a) * 0.75, 0, a, 0.06, i);
    }
    return ferdig(b, 0.1);
};
/** Boka er hel igjen, og ligger på et lesebord av steiner. */
const boka = () => {
    const b = ny();
    b.boks(0.8, 0.16, 1, '#3a2f4a', 0, 0.1, 0).boks(0.72, 0.18, 0.92, PAPIR[1], 0.03, 0.1, 0);
    b.boks(0.84, 0.05, 1.04, '#4a3c60', 0, 0.21, 0);
    for (const [x, z] of [
        [-0.32, 0.42],
        [0.32, 0.42],
        [-0.32, -0.42],
        [0.32, -0.42],
    ])
        b.boks(0.18, 0.08, 0.18, '#e8b84a', x, 0.21, z);
    b.boks(0.07, 0.03, 0.5, BLAA, 0, 0.25, 0)
        .boks(0.07, 0.03, 0.3, BLAA, 0.1, 0.25, 0.12, 0, 0.8, 0)
        .boks(0.07, 0.03, 0.3, BLAA, -0.1, 0.25, 0.12, 0, -0.8, 0);
    return ferdig(b, 0.1);
};
/** Bordet Haldis syr boka på. */
const bord = () => {
    const b = ny();
    b.ror(0.42, 0.5, 0.86, 9, TRE[2], 0, 0.4, 0).ror(0.75, 0.68, 0.14, 11, TRE[1], 0, 0.88, 0);
    ring(b, 0.52, 0.03, TRE[2], TAU, 14, 0, 0.96, 0, Math.PI / 2);
    return ferdig(b);
};
/** Gravhaugen: en rund torvhaug med kantstein, ei åpen grav og skakke steiner. */
const haugen = () => {
    const b = ny();
    fro(19);
    dreid(
        b,
        [
            [4.2, -0.5],
            [3.9, 0.2],
            [3, 0.72],
            [1.6, 1.02],
            [0, 1.08],
        ],
        18,
        (x, y, z) => TORV[Math.abs(Math.floor(x * 1.3 + z * 1.9 + y)) % 3]
    );
    for (let i = 0; i < 17; i++) {
        const a = (i / 17) * TAU;
        ball(
            b,
            0.5 + tilf() * 0.16,
            STEIN[i % 4],
            Math.sin(a) * 4.05,
            0.14,
            Math.cos(a) * 4.05,
            tilf(),
            a,
            0,
            [1, 0.8, 0.75],
            1
        );
    }
    // Hella som sidene ligger på.
    b.fas(0.08).boks(1.7, 0.26, 2.3, STEIN[1], 0, 1.16, 0, 0.03, 0.3, -0.05).fas(0);
    for (const [x, z, h, r] of [
        [-2.5, -1.5, 1.7, 0.16],
        [2.3, -2, 2.1, -0.1],
        [0.2, -3.1, 2.5, 0.05],
        [3.2, 0.9, 1.3, -0.24],
        [-3, 1.2, 1.4, 0.22],
    ] as const) {
        b.fas(0.1)
            .boks(0.8, h, 0.34, STEIN[2], x, 0.5 + h / 2, z, 0.05, x * 0.2, r)
            .fas(0);
        b.boks(0.06, 0.4, 0.05, BLAA, x, 0.7 + h * 0.5, z + 0.19, 0, x * 0.2, r);
    }
    return ferdig(b);
};
/** En stein i ringen. De høye står der alltid, og de brede skyter opp mellom dem når ringen lukker seg. */
const ringstein = (bred: number, h: number, nr: number) => () => {
    const b = ny();
    fro(nr * 13);
    b.fas(0.22)
        .boks(bred, h * 0.62, 0.95, STEIN[nr % 4], 0, h * 0.27, 0, 0, 0, 0.03)
        .boks(
            bred * 0.84,
            h * 0.5,
            0.86,
            STEIN[(nr + 1) % 4],
            -0.06,
            h * 0.72,
            0,
            0.02,
            0.05,
            -0.05
        )
        .fas(0);
    for (let i = 0; i < 5; i++)
        ball(
            b,
            0.34 + tilf() * 0.2,
            i % 2 ? '#6f7d55' : STEIN[2],
            (tilf() - 0.5) * bred * 1.3,
            0.05,
            (i % 2 ? 1 : -1) * 0.6,
            0,
            i,
            0,
            [1.2, 0.7, 1],
            1
        );
    // Tegnene er de samme som i boka.
    for (const s of [1, -1])
        for (const [x, y, l, r] of [
            [0, 0.34, 0.9, 0],
            [0.16, 0.42, 0.5, 0.8],
            [-0.02, 0.62, 0.6, 0.5],
            [-0.02, 0.62, 0.6, -0.5],
        ])
            b.boks(0.11, l, 0.04, BLAA, x, h * y, 0.49 * s, 0, 0, r * s);
    slange(
        b,
        [
            [bred * 0.4, h * 0.9, 0.44],
            [bred * 0.3, h * 0.6, 0.53],
            [bred * 0.42, h * 0.3, 0.52],
            [bred * 0.2, 0, 0.6],
        ],
        0.05,
        0.08,
        TORV[2],
        6,
        5
    );
    return ferdig(b);
};
/** Steinen midt i ringen, der den siste sida ligger. */
const pulten = () => {
    const b = ny();
    b.fas(0.14)
        .boks(1.5, 0.9, 1.1, STEIN[0], 0, 0.4, 0)
        .boks(1.8, 0.24, 1.4, STEIN[1], 0, 0.98, 0, 0.2)
        .fas(0);
    dreid(
        b,
        [
            [0.13, 0],
            [0.16, 0.16],
            [0.07, 0.26],
        ],
        8,
        '#2c2638',
        0.62,
        1.1,
        -0.3
    );
    stang(b, [0.62, 1.28, -0.3], [0.85, 1.85, -0.42], 0.02, 0.05, '#f2eee4', 5);
    return ferdig(b);
};
export const BOKMODELLER = {
    hytta,
    gryta,
    sidene,
    boka,
    bord,
    haugen,
    pulten,
    hoy1: ringstein(1.7, 4.6, 1),
    hoy2: ringstein(1.5, 3.9, 2),
    hoy3: ringstein(1.9, 5.1, 3),
    bred: ringstein(3.6, 4.2, 4),
};
