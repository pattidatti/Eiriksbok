// Brua til trollet: landfestene, plankene som ryker, sperringene, trollet selv og gjedda i elva. Den samme brua
// står ute i landet og der du slåss, så du merker ikke at du går over i et eget rom.
//
// Klassen svarer på det samme som Hulescene, akkurat som ryggen til trollungen gjør.

import * as T from 'three';
import {
    ANTALLFELT,
    BAALET,
    BENKEN,
    BJELLA,
    BREDDE,
    ENDE,
    FELT,
    FESTE,
    HALV,
    KISTA,
    SENGA,
    VEDEN,
    bruflata,
    feltmidte,
    paaStokken,
    type P,
} from '../regler/brutroll';
import type { Hule, Skatt } from '../regler/hule';
import { bland, klem, lagTilfeldig } from '../regler/tall';
import * as ben from './benker';
import { vedstabel } from './bydeler';
import { GLO, egneFarger, felles, fro, helt, hvitfarge, ny, stoff, tilf, type Bygg } from './bygg';
import { ball, blomstertue, dreid, ring, slange, stang } from './former';
import { Myk } from './myk';
import type { Romscene } from './rygg';

const TRE = '#a87443',
    TRE2 = '#7c5033',
    TRE3 = '#5d3a26',
    STEIN = ['#8f8a9c', '#a19cab', '#7d788c', '#b0a9b6'],
    GRESS = '#86b84f',
    GRESS2 = '#6da044',
    TAU = Math.PI * 2;

/* ---------- formene ---------- */
/** Landfestet: en mur av grov stein med gress på. Midten av brua er mot minus x. */
const feste = () => {
    fro(61);
    const b = ny(),
        L = FESTE.l,
        B = FESTE.b;
    b.fas(0.5).boks(L - 0.4, 11, B * 2 - 0.5, STEIN[2], L / 2, -5.75, 0);
    b.fas(0.18).boks(L + 0.3, 0.55, B * 2 + 0.3, GRESS, L / 2 + 0.05, -0.27, 0);
    // Steinene i muren, hulter til bulter.
    const mur = (x: number, y: number, z: number, vx: number, vz: number) => {
        const s = 0.75 + tilf() * 0.65;
        b.legg(
            new T.DodecahedronGeometry(1),
            STEIN[Math.floor(tilf() * 4)],
            x,
            y,
            z,
            tilf() * 3,
            tilf() * 3,
            0,
            [vx ? 0.5 * s : s * 1.1, s * 0.72, vz ? 0.5 * s : s * 1.1]
        );
    };
    for (let r = 0; r < 6; r++) {
        for (let i = 0; i < 8; i++) {
            const z = -B + 1 + (i + (r % 2) * 0.5) * 2;
            if (z < B - 0.2) mur(0.15, -1 - r * 1.25, z, 1, 0);
        }
        for (const s of [-1, 1])
            for (let i = 0; i < 5; i++)
                mur(1.1 + (i + (r % 2) * 0.5) * 2.1, -1 - r * 1.25, s * (B - 0.15), 0, 1);
    }
    // Kantsteiner og gress som henger over.
    for (const s of [-1, 1]) {
        for (let i = 0; i < 7; i++)
            b.legg(
                new T.DodecahedronGeometry(0.62),
                STEIN[(i + (s > 0 ? 1 : 0)) % 4],
                0.7 + i * 1.6,
                0.12,
                s * (B + 0.1),
                i,
                i * 2,
                0,
                [1.1, 0.8, 0.75]
            );
        for (let i = 0; i < 9; i++)
            b.kjegle(
                0.28,
                0.95,
                4,
                i % 2 ? GRESS : GRESS2,
                0.6 + i * 1.2,
                -0.5,
                s * (B + 0.22),
                Math.PI
            );
        for (const [x, z] of [
            [2.4, 7],
            [9.6, 6.6],
        ] as const)
            blomstertue(b, x, 0.05, z * s, 0.62, 7, 3);
    }
    // Rampa ned til bakken.
    b.fas(0.2).boks(7.6, 0.6, 6, GRESS2, L + 3.4, -0.62, 0, 0, 0, -0.13);
    for (let i = 0; i < 5; i++)
        b.boks(
            0.9,
            0.12,
            2.6,
            STEIN[i % 4],
            L + 0.7 + i * 1.35,
            -0.28 - i * 0.176,
            0,
            0,
            0.1,
            -0.13
        );
    return b;
};
/** Alt som bærer dekket: stokken på midten, sidedragerne, tverrstokkene og steinkarene i elva. */
const bjelker = () => {
    fro(62);
    const b = ny(),
        N = 12,
        langs = (z: number, ned: number, r: number, f: string) => {
            for (let i = 0; i < N; i++) {
                const x0 = -HALV + (i * 2 * HALV) / N,
                    x1 = x0 + (2 * HALV) / N;
                stang(
                    b,
                    [x0 - 0.1, bruflata(x0) - ned, z],
                    [x1 + 0.1, bruflata(x1) - ned, z],
                    r,
                    r,
                    f,
                    9
                );
            }
        };
    // Stokken er en hel furu.
    langs(0, 1.12, 0.92, '#8d5f39');
    for (const s of [-1, 1]) {
        langs(s * 1.9, 0.42, 0.2, TRE2);
        langs(s * (BREDDE - 0.25), 0.42, 0.22, TRE2);
    }
    for (let i = 0; i <= FELT.lang; i++) {
        const x = -HALV + i * FELT.l,
            y = bruflata(x);
        stang(b, [x, y - 0.52, -BREDDE - 0.5], [x, y - 0.52, BREDDE + 0.5], 0.21, 0.21, TRE3, 7);
        // Lave stolper på kanten. Ingen rekkverk: trollet syntes det var for trygt.
        for (const s of [-1, 1]) {
            const z = s * (BREDDE + 0.32);
            b.fas(0.05).boks(
                0.42,
                1.7,
                0.42,
                i % 2 ? TRE2 : TRE3,
                x,
                y + 0.02,
                z,
                0,
                0.1 * i,
                0.03 * s
            );
            if (i % 2) ball(b, 0.3, STEIN[1], x, y + 1, z, 0, i, 0, [1, 0.85, 1], 1);
            else {
                b.boks(0.34, 0.42, 0.34, GLO, x, y + 1.08, z);
                b.kjegle(0.38, 0.32, 4, TRE3, x, y + 1.44, z, 0, Math.PI / 4);
            }
            slange(
                b,
                [
                    [x - 0.26, y - 0.35, z],
                    [x, y - 0.62, z + 0.28 * s],
                    [x + 0.26, y - 0.35, z],
                ],
                0.06,
                0.06,
                '#d8b67c',
                6,
                5
            );
        }
    }
    for (const x of [-12.6, 12.6]) {
        const y = bruflata(x) - 1.4;
        for (let r = 0; r < 7; r++)
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * TAU + r * 0.6;
                b.legg(
                    new T.DodecahedronGeometry(1.1),
                    STEIN[(i + r) % 4],
                    x + Math.sin(a) * (0.7 + r * 0.09),
                    y - 0.3 - r * 1.2,
                    Math.cos(a) * (2.1 + r * 0.2),
                    a,
                    r,
                    0,
                    [1, 0.72, 1.2]
                );
            }
        for (const s of [-1, 1]) {
            stang(b, [x, y - 4, s * 1.8], [x, y + 0.9, s * 5.2], 0.24, 0.2, TRE2, 7);
        }
    }
    return b;
};
/** Porten i hver ende: to skakke stokker og et skilt. */
const porten = (skilt: boolean) => {
    fro(63);
    const b = ny();
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [0.2, -0.4, s * 6.5],
                [0, 2.4, s * 6.7],
                [-0.1, 4.6, s * 6],
                // I øst er de korte som støttenner. I vest møtes de i en bjelke.
                skilt ? [0, 5.4, s * 5.4] : [0, 5.8, s * 5.1],
            ],
            0.46,
            skilt ? 0.08 : 0.26,
            TRE2,
            10,
            8
        );
        for (let i = 0; i < 3; i++)
            stang(
                b,
                [0, 3 + i, s * (6.6 - i * 0.35)],
                [0.5 - i * 0.4, 3.9 + i, s * (7.6 - i * 0.3)],
                0.12,
                0.04,
                TRE3,
                5
            );
    }
    if (skilt) {
        // Et ansikt i tre som ser streng ut, men skjevt.
        // To støttenner, og skiltet ved siden av. Da ser du hele brua når du står foran bølgene.
        const k = ny();
        k.fas(0.1).boks(0.26, 1.7, 3.6, TRE, 0, 0, 0, 0, 0, 0.06);
        for (const s of [-1, 1]) {
            ball(k, 0.3, '#fff3d0', 0.18, 0.25, s * 0.85, 0, 0, 0, [0.4, 1, 1], 1);
            ball(k, 0.14, '#2a1c1c', 0.31, 0.2, s * 0.8, 0, 0, 0, [0.4, 1, 1], 1);
            k.boks(0.14, 0.16, 0.85, TRE3, 0.2, 0.67, s * 0.85, s * 0.3);
            stang(k, [-0.16, -1.5, s * 1.2], [-0.16, 0.6, s * 1.2], 0.11, 0.11, TRE3, 6);
        }
        ball(k, 0.36, '#c98a55', 0.3, -0.1, 0, 0, 0, 0, [1.1, 0.9, 1], 1);
        k.boks(0.12, 0.16, 1.7, TRE3, 0.18, -0.55, 0, 0.07);
        for (const z of [-0.5, 0.35]) k.kjegle(0.12, 0.3, 4, '#fff1d8', 0.22, -0.35, z);
        for (const z of [-1.3, 1.3]) stang(k, [-0.2, -4.6, z], [-0.2, 0.4, z], 0.16, 0.13, TRE3, 7);
        b.del(k, 0.4, 3.5, -8.9, 0.12);
    } else {
        slange(
            b,
            [
                [0, 5.5, -6],
                [0, 6.1, -2],
                [0, 6, 2],
                [0, 5.5, 6],
            ],
            0.3,
            0.3,
            TRE3,
            10,
            8
        );
        // Bukkene har hengt opp ei krans.
        for (let i = 0; i < 9; i++) {
            const a = (i / 9) * TAU;
            ball(
                b,
                0.26,
                i % 3 ? GRESS2 : '#ff7f96',
                0.3,
                5.1 + Math.cos(a) * 0.7,
                Math.sin(a) * 0.7,
                0,
                0,
                0,
                1,
                1
            );
        }
    }
    return b;
};
/** Senga til trollet, bjella, klesvasken og alt det andre han har samlet på tre hundre år. */
const hjemmet = () => {
    fro(64);
    const b = ny();
    {
        const s = ny();
        s.fas(0.12).boks(2.5, 0.5, 4.3, TRE2, 0, 0.32, 0);
        ball(s, 1, '#e8cf8a', 0, 0.62, 0, 0, 0, 0, [1.25, 0.42, 2.1], 2);
        // Lappeteppet.
        const F = ['#d86a5c', '#e8b04a', '#5f8fb8', '#7fae5a', '#b77fc0'];
        for (let i = 0; i < 4; i++)
            for (let j = 0; j < 4; j++)
                s.fas(0.05).boks(
                    0.62,
                    0.12,
                    0.66,
                    F[(i * 2 + j) % 5],
                    -0.93 + i * 0.62,
                    0.98 - Math.abs(i - 1.5) * 0.13,
                    -0.1 + j * 0.62 - 0.4,
                    0,
                    0,
                    (1.5 - i) * 0.16
                );
        ball(s, 0.62, '#f4eee2', 0, 1.05, -1.62, 0, 0, 0, [1.35, 0.5, 0.72], 2);
        for (const x of [-1.2, 1.2])
            stang(s, [x, 0, -2.1], [x * 1.05, 1.9, -2.2], 0.17, 0.12, TRE3, 7);
        s.fas(0.08).boks(2.5, 0.7, 0.2, TRE, 0, 1.35, -2.16);
        b.del(s, SENGA.x, 0, SENGA.z, SENGA.r);
    }
    // Stolpen til bjella.
    slange(
        b,
        [
            [BJELLA.x + 0.55, 0, BJELLA.z - 0.5],
            [BJELLA.x + 0.6, 2, BJELLA.z - 0.55],
            [BJELLA.x + 0.4, 3.1, BJELLA.z - 0.3],
            [BJELLA.x - 0.1, 3.25, BJELLA.z],
        ],
        0.2,
        0.11,
        TRE2,
        10,
        7
    );
    // Klesvasken: underbukser store som telt.
    const z = 7.3,
        x0 = HALV + 0.9,
        x1 = HALV + 6.2;
    for (const x of [x0, x1]) stang(b, [x, 0, z], [x + 0.1, 3.5, z], 0.15, 0.1, TRE2, 6);
    slange(
        b,
        [
            [x0, 3.35, z],
            [(x0 + x1) / 2, 2.95, z],
            [x1, 3.35, z],
        ],
        0.035,
        0.035,
        '#e8d3a8',
        8,
        4
    );
    for (let i = 0; i < 6; i++) {
        const f = i % 2 ? '#f6efe2' : '#d8574c';
        b.boks(0.3, 1.02, 0.09, f, x0 + 1.15 + i * 0.3, 2.42, z);
        if (i < 2 || i > 3) b.boks(0.3, 0.5, 0.09, f, x0 + 1.15 + i * 0.3, 1.7, z);
    }
    for (const [x, f] of [
        [x0 + 3.6, '#5f8fb8'],
        [x0 + 4.4, '#e8b04a'],
    ] as const) {
        b.fas(0.06).boks(0.42, 0.95, 0.12, f, x, 2.5, z);
        b.fas(0.06).boks(0.7, 0.32, 0.14, f, x + 0.14, 2.02, z);
    }
    // Bompengekassa.
    b.fas(0.06).boks(0.9, 0.9, 0.9, TRE, HALV + 1.4, 0.45, 5.8, 0, 0.3);
    b.fas(0.04).boks(1.02, 0.16, 1.02, TRE3, HALV + 1.4, 0.95, 5.8, 0, 0.3);
    b.boks(0.4, 0.05, 0.08, '#1d1417', HALV + 1.4, 1.04, 5.8, 0, 0.3);
    return b;
};
/** Seterstien på den andre sida: høy, blomster og et gjerde. */
const setra = () => {
    fro(65);
    const b = ny();
    for (const [x, z, s] of [
        [-ENDE + 2, -5.4, 1.25],
        [-ENDE + 4.4, -6.3, 0.9],
    ] as const) {
        ball(b, 1, '#e8c75c', x, 0.55 * s, z, 0, 0, 0, [1.3 * s, 0.95 * s, 1.2 * s], 2);
        for (let i = 0; i < 9; i++) {
            const a = i * 0.7;
            stang(
                b,
                [x + Math.sin(a) * 0.9 * s, 0.5 * s, z + Math.cos(a) * 0.9 * s],
                [x + Math.sin(a) * 1.5 * s, 0.75 * s + (i % 3) * 0.2, z + Math.cos(a) * 1.4 * s],
                0.05,
                0.02,
                '#f2dc86',
                4
            );
        }
    }
    for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
            const z = s * (3.4 + i * 1.7);
            stang(b, [-ENDE + 0.4, 0, z], [-ENDE + 0.4, 1.3, z], 0.12, 0.09, TRE2, 6);
            if (i < 2)
                for (const y of [0.5, 1])
                    stang(
                        b,
                        [-ENDE + 0.4, y, z],
                        [-ENDE + 0.4, y + 0.08, z + s * 1.7],
                        0.06,
                        0.06,
                        TRE,
                        5
                    );
        }
    return b;
};
/** Klokka henger fritt, så den kan svinge. */
const bjella = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.42, -0.62],
            [0.44, -0.55],
            [0.33, -0.3],
            [0.27, -0.02],
            [0.12, 0.12],
            [0, 0.14],
        ],
        14,
        '#e8b23c'
    );
    ball(b, 0.1, '#7a4a1c', 0, -0.62, 0, 0, 0, 0, 1, 1);
    ring(b, 0.12, 0.04, '#7a4a1c', TAU, 10, 0, 0.22, 0);
    return b;
};
const PLANKER = 7;
const planke = () => {
    const b = ny();
    b.fas(0.035).boks(FELT.l / PLANKER - 0.05, 0.2, FELT.b - 0.03, '!#ffffff', 0, -0.1, 0);
    for (const z of [-1.6, 1.6]) ball(b, 0.05, '#4a3a34', 0, 0.01, z, 0, 0, 0, [1, 0.4, 1], 0);
    return b;
};
/** Sperringen: to kryss av kvasse stokker og en tverrstokk, surret med ragg. */
const sperringen = () => {
    fro(66);
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [-0.95, -0.05, s * 1.15], [0.85, 1.75, s * 1.05], 0.19, 0.13, TRE2, 7);
        stang(b, [0.95, -0.05, s * 1.15], [-0.85, 1.75, s * 1.25], 0.19, 0.13, TRE, 7);
        b.kjegle(0.14, 0.42, 6, '#e8c89a', 0.97, 1.9, s * 1.04, 0, 0, -0.8);
        b.kjegle(0.14, 0.42, 6, '#e8c89a', -0.97, 1.9, s * 1.26, 0, 0, 0.8);
        for (let i = 0; i < 3; i++)
            ring(
                b,
                0.3,
                0.07,
                '#f3d9b4',
                TAU,
                10,
                0,
                0.86 + i * 0.02,
                s * (1.08 + i * 0.07),
                0,
                0.2 * i,
                0
            );
    }
    stang(b, [0, 0.95, -1.85], [0, 0.98, 1.85], 0.2, 0.17, TRE3, 8);
    stang(b, [-0.5, 0.35, -1.7], [-0.42, 0.42, 1.7], 0.12, 0.12, TRE, 6);
    return b;
};
/** Trollhornet når du blåser i det. Munnstykket er i nullpunktet, og det er nesten like stort som deg. */
const horn = () => {
    const b = ny();
    slange(
        b,
        [
            [0, 0, 0],
            [0, -0.12, 0.42],
            [0, -0.08, 0.95],
            [0, 0.3, 1.45],
            [0, 0.72, 1.62],
        ],
        0.06,
        0.36,
        '#efe0bd',
        20,
        11
    );
    ring(b, 0.36, 0.06, '#a8834e', TAU, 16, 0, 0.72, 1.62, Math.PI / 2 - 0.35);
    ball(b, 0.33, '#4a342a', 0, 0.71, 1.62, 0.35, 0, 0, [1, 0.12, 1], 1);
    ball(b, 0.085, '#a8834e', 0, 0, 0, 0, 0, 0, 1, 1);
    // Raggen som tetter sprekken.
    for (let i = 0; i < 4; i++)
        ring(
            b,
            0.2 + i * 0.012,
            0.045,
            i % 2 ? '#fff4e0' : '#e2b98a',
            TAU,
            10,
            0,
            -0.1 + i * 0.004,
            0.62 + i * 0.09
        );
    return b;
};
const gjedda = () => {
    const b = ny(),
        G = '#7f9a4a';
    // Snuten peker mot +z.
    ball(b, 1, G, 0, 0, 0, 0, 0, 0, [0.42, 0.5, 1.9], 2);
    ball(b, 0.97, '#efe6b8', 0, -0.09, 0.05, 0, 0, 0, [0.4, 0.44, 1.85], 2);
    for (const s of [0.2, -0.16])
        ball(
            b,
            0.5,
            s > 0 ? G : '#d9cf96',
            0,
            s,
            1.85,
            s > 0 ? -0.32 : 0.36,
            0,
            0,
            [0.62, 0.24, 1.35],
            1
        );
    for (let i = 0; i < 10; i++) {
        const s = i % 2 ? 1 : -1;
        b.kjegle(0.045, 0.17, 4, '#ffffff', s * 0.2, 0.18, 1.6 + i * 0.075, Math.PI - 0.3);
        b.kjegle(0.045, 0.17, 4, '#ffffff', s * 0.2, -0.1, 1.6 + i * 0.075, 0.36);
    }
    for (const s of [-1, 1]) {
        ball(b, 0.15, '#ffd75a', s * 0.3, 0.32, 1.25, 0, 0, 0, 1, 1);
        ball(b, 0.08, '#1d1417', s * 0.4, 0.34, 1.29, 0, 0, 0, 1, 1);
        b.boks(0.05, 0.3, 0.55, '#d8743c', s * 0.42, -0.25, 0.7, 0.3, 0, s * 0.7);
        for (let i = 0; i < 6; i++)
            ball(
                b,
                0.1,
                '#dfe39a',
                s * 0.36,
                0.12 - (i % 2) * 0.2,
                -1.1 + i * 0.36,
                0,
                0,
                0,
                [0.4, 0.6, 1.4],
                0
            );
    }
    b.boks(0.06, 0.75, 0.7, '#d8743c', 0, 0.45, -1.1, -0.5);
    for (const s of [-1, 1]) b.boks(0.06, 0.95, 0.45, '#d8743c', 0, s * 0.36, -2.05, s * 0.75);
    return b;
};

/* ---------- trollet ---------- */
const HUD = '!#ffffff',
    MOSE = '#6f8f3f';
/** Kroppen, sittende, med lua bukser. Ansiktet er mot +z. Det som er hvitt, får hudfargen. */
const trollkropp = () => {
    fro(67);
    const hud = ny(),
        klaer = ny();
    ball(hud, 1.75, HUD, 0, 2.15, 0, 0, 0, 0, [1.08, 1.02, 0.95], 2);
    ball(hud, 1.2, HUD, 0, 1.75, 0.72, 0, 0, 0, [1.05, 0.95, 0.85], 2);
    ball(klaer, 1.72, '#7a5238', 0, 1.02, 0.02, 0, 0, 0, [1.12, 0.72, 1.02], 2);
    ball(klaer, 0.1, '#4a3a34', 0, 1.62, 1.72, 0, 0, 0, 1, 1);
    for (const s of [-1, 1]) {
        slange(
            klaer,
            [
                [s * 0.7, 0.85, 0.6],
                [s * 1.15, 1.15, 1.7],
                [s * 1.2, 0.85, 2.35],
            ],
            0.78,
            0.6,
            '#7a5238',
            8,
            9
        );
        slange(
            hud,
            [
                [s * 1.2, 0.95, 2.2],
                [s * 1.25, 0.55, 2.75],
                [s * 1.28, 0.38, 3],
            ],
            0.52,
            0.46,
            HUD,
            6,
            9
        );
        ball(hud, 0.62, HUD, s * 1.32, 0.36, 3.3, 0, s * 0.12, 0, [0.95, 0.58, 1.35], 2);
        for (let i = 0; i < 3; i++)
            ball(
                hud,
                0.23,
                HUD,
                s * 1.32 + (i - 1) * 0.36,
                0.3,
                4.02 - Math.abs(i - 1) * 0.1,
                0,
                0,
                0,
                1,
                1
            );
        // Selene i buksa.
        slange(
            klaer,
            [
                [s * 0.7, 1.5, 1.45],
                [s * 0.85, 2.6, 1.5],
                [s * 0.85, 3.4, 0.9],
                [s * 0.8, 3.55, -0.1],
            ],
            0.12,
            0.12,
            '#b8433a',
            9,
            5
        );
        ball(klaer, 0.16, '#f2c04e', s * 0.7, 1.5, 1.6, 0, 0, 0, [1, 1, 0.5], 1);
    }
    b_lapp(klaer, -0.9, 1.1, 1.62);
    slange(
        hud,
        [
            [0, 0.7, -1.4],
            [0.4, 0.35, -2.3],
            [1.2, 0.25, -2.9],
        ],
        0.24,
        0.12,
        HUD,
        8,
        7
    );
    for (let i = 0; i < 6; i++)
        slange(
            klaer,
            [
                [1.2, 0.25, -2.9],
                [1.45 + Math.sin(i) * 0.2, 0.3 + Math.cos(i) * 0.2, -3.2],
                [1.75, 0.3 + Math.cos(i) * 0.12, -3.4],
            ],
            0.09,
            0.02,
            MOSE,
            5,
            4
        );
    return [hud, klaer];
};
const b_lapp = (b: Bygg, x: number, y: number, z: number) =>
    b.fas(0.03).boks(0.6, 0.55, 0.12, '#5f8fb8', x, y, z, -0.1, -0.35, 0.15);
/** Hodet, med nakken i nullpunktet. */
const trollhode = () => {
    const hud = ny(),
        klaer = ny();
    ball(hud, 1.18, HUD, 0, 0.95, 0.15, 0, 0, 0, [1.12, 0.92, 0.98], 2);
    ball(hud, 0.75, HUD, 0, 0.42, 0.62, 0, 0, 0, [1.35, 0.62, 0.95], 2);
    // Nesa er som ei potet.
    slange(
        hud,
        [
            [0, 1.1, 1.1],
            [0, 0.95, 1.7],
            [0, 0.62, 2.1],
            [0, 0.42, 2.05],
        ],
        0.34,
        0.3,
        HUD,
        9,
        9
    );
    ball(hud, 0.42, HUD, 0, 0.6, 2.05, 0, 0, 0, [1.05, 0.95, 1], 2);
    for (const s of [-1, 1]) {
        slange(
            hud,
            [
                [s * 1.1, 0.95, 0],
                [s * 1.7, 1.15, -0.1],
                [s * 2.25, 1, -0.2],
            ],
            0.36,
            0.05,
            HUD,
            7,
            7
        );
        ball(klaer, 0.27, '#fffaf0', s * 0.45, 1.22, 1.08, 0, 0, 0, [1, 1.1, 0.55], 2);
        ball(klaer, 0.13, '#2a1c1c', s * 0.42, 1.2, 1.24, 0, 0, 0, [1, 1.15, 0.5], 1);
        ball(klaer, 0.045, '#ffffff', s * 0.42 + 0.05, 1.27, 1.31, 0, 0, 0, 1, 0);
        // Brynene er av mose.
        for (let i = 0; i < 4; i++)
            ball(
                klaer,
                0.13,
                i % 2 ? MOSE : '#87a84e',
                s * (0.24 + i * 0.16),
                1.6 + (i === 0 ? 0.07 : 0) - i * 0.02,
                1.08 - i * 0.05,
                0,
                0,
                0,
                [1.1, 0.8, 0.9],
                1
            );
        b_tann(klaer, s);
    }
    slange(
        klaer,
        [
            [-0.62, 0.32, 1.12],
            [0, 0.24, 1.36],
            [0.62, 0.32, 1.12],
        ],
        0.06,
        0.06,
        '#5a2f35',
        8,
        5
    );
    // Hår av mose, og ei lita gran som har begynt å gro.
    for (let i = 0; i < 22; i++) {
        const a = i * 2.4,
            d = Math.sqrt(i / 22);
        ball(
            klaer,
            0.3,
            ['#6f8f3f', '#87a84e', '#5a7a35'][i % 3],
            Math.sin(a) * d * 1.02,
            1.98 - d * d * 0.5,
            Math.cos(a) * d * 0.9 - 0.12,
            0,
            a,
            0,
            [1, 0.7, 1],
            1
        );
    }
    for (let i = 0; i < 3; i++)
        klaer.kjegle(
            0.36 - i * 0.09,
            0.42,
            7,
            i % 2 ? '#3f7a45' : '#4f8f4c',
            0.5,
            2.3 + i * 0.26,
            -0.3
        );
    return [hud, klaer];
};
const b_tann = (b: Bygg, s: number) =>
    b.kjegle(0.1, 0.34, 5, '#fff1d8', s * 0.42, 0.48, 1.24, 0, 0, -s * 0.12);
/** En arm. Skuldra er i nullpunktet, og hånda henger framover. */
const trollarm = (s: number) => {
    const hud = ny();
    ball(hud, 0.55, HUD, 0, -0.05, 0, 0, 0, 0, 1, 2);
    slange(
        hud,
        [
            [0, 0, 0],
            [s * 0.42, -0.75, 0.25],
            [s * 0.3, -1.25, 0.95],
            [s * 0.02, -1.2, 1.7],
        ],
        0.48,
        0.38,
        HUD,
        10,
        9
    );
    ball(hud, 0.52, HUD, 0, -1.18, 1.95, 0, 0, 0, [1, 0.82, 1.05], 2);
    for (let i = 0; i < 4; i++)
        ball(
            hud,
            0.2,
            HUD,
            (i - 1.5) * 0.25,
            -1.2,
            2.42 - Math.abs(i - 1.5) * 0.06,
            0,
            0,
            0,
            [0.9, 0.9, 1.4],
            1
        );
    return hud;
};
/** Badering, solhatt og briller. Baderingen har midten i hofta. */
const badering = () => {
    const b = ny();
    for (let i = 0; i < 12; i++)
        ring(
            b,
            2.05,
            0.62,
            i % 2 ? '#f6efe2' : '#e0483e',
            TAU / 12 + 0.01,
            3,
            0,
            0,
            0,
            -Math.PI / 2,
            0,
            (i * TAU) / 12
        );
    return b;
};
const solutstyr = () => {
    const b = ny();
    dreid(
        b,
        [
            [0, 2.72],
            [0.75, 2.66],
            [0.86, 2.1],
            [0.9, 2.02],
            [1.9, 1.82],
            [1.92, 1.74],
            [0, 1.78],
        ],
        20,
        '#f0d58a'
    );
    ring(b, 0.88, 0.1, '#e0483e', TAU, 20, 0, 2.12, 0, Math.PI / 2);
    for (const s of [-1, 1]) {
        ball(b, 0.36, '#2a2238', s * 0.46, 1.24, 1.22, 0, 0, 0, [1.1, 0.9, 0.35], 1);
        stang(b, [s * 0.8, 1.28, 1.15], [s * 1.2, 1.3, 0.1], 0.05, 0.05, '#2a2238', 4);
    }
    b.boks(0.3, 0.07, 0.1, '#2a2238', 0, 1.3, 1.34);
    // Solkrem på nesa.
    ball(b, 0.36, '#ffffff', 0, 0.86, 2.0, 0, 0, 0, [0.8, 0.55, 0.9], 1);
    // Blomsterkransen.
    for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        ball(
            b,
            0.2,
            ['#ff7f96', '#ffd35e', '#f4f0ff', '#c78bff'][i % 4],
            Math.sin(a) * 1.5,
            0.06 - Math.cos(a) * 0.32,
            Math.cos(a) * 1.25 + 0.2,
            0,
            a,
            0,
            [1, 0.8, 1],
            1
        );
    }
    return b;
};
const koffert = () => {
    const b = ny();
    b.fas(0.12).boks(1.7, 1.15, 0.6, '#b8743f', 0, 0.6, 0);
    for (const x of [-0.5, 0.5]) b.boks(0.14, 1.19, 0.64, '#6b3f22', x, 0.6, 0);
    ring(b, 0.24, 0.06, '#6b3f22', Math.PI, 8, 0, 1.18, 0);
    b.fas(0.02).boks(0.34, 0.26, 0.02, '#ffd35e', 0.05, 0.75, 0.31, 0, 0, 0.2);
    b.fas(0.02).boks(0.28, 0.28, 0.02, '#5f8fb8', -0.2, 0.42, 0.31, 0, 0, -0.15);
    return b;
};

const lager = new Map<string, T.BufferGeometry>();
const FORM: Record<string, () => T.BufferGeometry> = {
    feste: () => feste().geo(0.4),
    bjelker: () => bjelker().geo(0.35),
    portO: () => porten(true).geo(),
    portV: () => porten(false).geo(),
    hjemmet: () => hjemmet().geo(),
    setra: () => setra().geo(),
    bjella: () => bjella().geo(),
    planke: () => planke().geo(0.15),
    sperring: () => sperringen().geo(),
    gjedda: () => gjedda().geo(),
    horn: () => horn().geo(0.15),
    benk: ben.benk,
    ved: vedstabel,
    baal: () => ben.baal(),
    bunn: ben.kistebunn,
    lokk: ben.kistelokk,
};
const TROLLFORM: Record<string, () => T.BufferGeometry> = {
    ...Object.fromEntries(
        [0, 1].flatMap((i) => [
            [`kropp${i}`, () => trollkropp()[i].geo()],
            [`hode${i}`, () => trollhode()[i].geo(0.2)],
        ])
    ),
    armV: () => trollarm(1).geo(0.2),
    armH: () => trollarm(-1).geo(0.2),
    badering: () => badering().geo(0.15),
    sol: () => solutstyr().geo(0.1),
    koffert: () => koffert().geo(),
};
const form = (navn: string) => {
    let g = lager.get(navn);
    if (!g) lager.set(navn, (g = (FORM[navn] ?? TROLLFORM[navn])()));
    return g;
};
export function* forberedBrua() {
    for (const k of [...Object.keys(FORM), ...Object.keys(TROLLFORM)]) {
        form(k);
        yield;
    }
}
export const glemBrua = () => {
    for (const g of lager.values()) g.dispose();
    lager.clear();
};

const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(0, 0, 0, 'YXZ'),
    V = new T.Vector3(),
    S = new T.Vector3(),
    F = new T.Color(),
    ILD = new T.Color('#ffb35c'),
    LYKT = new T.Color('#ffd98a'),
    GULL = new T.Color('#ffcf5a'),
    FNUGG = new T.Color('#fff4c8');
const PLANKEFARGER = ['#a87443', '#b98250', '#9a6a3d', '#ae7a48', '#c08c58'].map(
        (c) => new T.Color(c)
    ),
    SPRUKKEN = new T.Color('#6d4a34');
type Plate = { x: number; z: number; r: number; f: number; dx: number; ned: number; rull: number };

export class Bruscene implements Romscene {
    readonly rot = new T.Group();
    readonly fakler: T.Vector3[] = [];
    readonly jobb: Generator<void>;
    readonly ute = false;
    readonly porten = null;
    readonly tronen = null;
    private mat = stoff();
    private planker!: T.InstancedMesh;
    private plater: Plate[] = [];
    /** Hvor langt hvert felt er kommet: sprukket for så lenge siden, falt for så lenge siden. */
    private sprukket = new Float32Array(ANTALLFELT).fill(-1);
    private falt = new Float32Array(ANTALLFELT).fill(-1);
    private rystes = new Float32Array(ANTALLFELT);
    private sperrene = new Map<number, { m: T.Mesh; t: number; knust: number; bort: number }>();
    private klokka!: T.Mesh;
    private klokketid = 9;
    private kiste = new T.Group();
    private lokk!: T.Mesh;
    private lokktid = -1;
    private fisk!: T.Mesh;
    private horn!: T.Mesh;
    private lys2!: Myk;
    private maal = true;
    private bygd = false;
    constructor(_h: Hule | null = null) {
        this.jobb = this.bygg();
    }
    ferdig() {
        while (!this.jobb.next().done);
        return this;
    }
    private mesh(navn: string, x = 0, y = 0, z = 0, r = 0, til: T.Object3D = this.rot) {
        const m = new T.Mesh(form(navn), this.mat);
        m.position.set(x, y, z);
        m.rotation.y = r;
        m.castShadow = m.receiveShadow = true;
        til.add(m);
        return m;
    }
    private *bygg(): Generator<void> {
        this.mesh('feste', HALV);
        // Den andre enden er den samme muren, snudd.
        this.mesh('feste', -HALV, 0, 0, Math.PI);
        yield;
        this.mesh('bjelker');
        yield;
        this.mesh('portO', HALV + 0.9);
        this.mesh('portV', -HALV - 0.9);
        this.mesh('setra');
        yield;
        this.mesh('hjemmet');
        this.klokka = this.mesh('bjella', BJELLA.x - 0.1, 3.05, BJELLA.z);
        yield;
        this.mesh('benk', BENKEN.x, 0, BENKEN.z, BENKEN.r);
        this.mesh('ved', VEDEN.x, 0, VEDEN.z, VEDEN.r);
        this.mesh('baal', BAALET.x, 0, BAALET.z);
        yield;
        this.mesh('bunn', 0, 0, 0, 0, this.kiste);
        this.lokk = this.mesh('lokk', 0, 0.64, -0.43, 0, this.kiste);
        this.kiste.position.set(KISTA.x, 0, KISTA.z);
        this.kiste.rotation.y = KISTA.r;
        this.kiste.scale.setScalar(1.3);
        this.rot.add(this.kiste);
        this.fisk = this.mesh('gjedda');
        this.fisk.visible = false;
        this.horn = this.mesh('horn');
        this.horn.visible = false;
        yield;
        const r = lagTilfeldig(68),
            n = ANTALLFELT * PLANKER,
            p = (this.planker = hvitfarge(new T.InstancedMesh(form('planke'), this.mat, n)));
        p.castShadow = p.receiveShadow = true;
        p.frustumCulled = false;
        this.rot.add(p);
        p.instanceMatrix.setUsage(T.DynamicDrawUsage);
        for (let f = 0; f < ANTALLFELT; f++) {
            const m = feltmidte(f);
            for (let i = 0; i < PLANKER; i++)
                this.plater.push({
                    x: m.x + ((i + 0.5) / PLANKER - 0.5) * FELT.l,
                    z: m.z,
                    r: (r() - 0.5) * 0.05,
                    f: Math.floor(r() * 5),
                    dx: (r() - 0.5) * 0.22,
                    ned: r() * 0.35,
                    rull: (r() - 0.5) * 6,
                });
        }
        this.lys2 = new Myk(this.rot, 90, { lys: true, kant: 0 });
        this.fakler.push(new T.Vector3(BAALET.x, 1.2, BAALET.z));
        for (let i = 0; i <= FELT.lang; i += 2)
            for (const s of [-1, 1]) {
                const x = -HALV + i * FELT.l;
                this.fakler.push(new T.Vector3(x, bruflata(x) + 1.1, s * (BREDDE + 0.32)));
            }
        this.bygd = true;
        this.legg();
    }
    /* ---------- det som skjer med brua ---------- */
    /** Et felt sprekker, eller faller i elva. `straks` er når det skjedde før du kom. */
    sprekk(n: number, straks = false) {
        if (this.sprukket[n] < 0) this.sprukket[n] = straks ? 9 : 0;
        this.maal = true;
    }
    fallFelt(n: number, straks = false) {
        if (this.falt[n] < 0) this.falt[n] = straks ? 9 : 0;
        this.maal = true;
    }
    /** Noe tungt landet her. Plankene hopper. */
    rist(n: number, hvor = 1) {
        if (n >= 0) this.rystes[n] = Math.max(this.rystes[n], hvor);
        this.maal = true;
    }
    settSperring(n: number, straks = false) {
        if (this.sperrene.has(n)) return;
        const m = feltmidte(n);
        this.sperrene.set(n, {
            m: this.mesh('sperring', m.x, bruflata(m.x), m.z),
            t: straks ? 1 : 0,
            knust: -1,
            bort: 1,
        });
    }
    /** `v` er veien den flyr når den blir truffet. */
    knusSperring(n: number, v = 1, straks = false) {
        const q = this.sperrene.get(n);
        if (!q) return;
        q.knust = straks ? 9 : 0;
        q.bort = v;
    }
    ring() {
        this.klokketid = 0;
    }
    /** Gjedda med åpent gap. Null er under vann. */
    settGjedda(p: { x: number; y: number; z: number; r: number; vipp: number } | null) {
        this.fisk.visible = !!p;
        if (!p) return;
        this.fisk.position.set(p.x, p.y, p.z);
        this.fisk.rotation.set(p.vipp, p.r, Math.sin(felles.tid.value * 22) * 0.12, 'YXZ');
        this.fisk.scale.setScalar(1.15);
    }
    /** Du blåser. `u` går fra 0 til 1, og hornet vokser fram og krymper bort igjen. */
    settHorn(p: P & { y: number; r: number }, u: number) {
        const m = this.horn,
            s = Math.min(1, u * 7, (1 - u) * 5);
        m.visible = u > 0 && s > 0.02;
        if (!m.visible) return;
        const skjelv = Math.sin(felles.tid.value * 70) * 0.02;
        m.position.set(p.x + Math.sin(p.r) * 0.3, p.y + 1.28, p.z + Math.cos(p.r) * 0.3);
        m.rotation.set(-0.12 + skjelv, p.r, 0, 'YXZ');
        m.scale.setScalar(s * (1 + skjelv * 2));
    }
    private legg() {
        const f = egneFarger(this.planker);
        this.plater.forEach((q, i) => {
            const n = Math.floor(i / PLANKER),
                sp = this.sprukket[n],
                fa = this.falt[n] < 0 ? -1 : this.falt[n] - q.ned,
                ry = this.rystes[n];
            let y = bruflata(q.x) + Math.sin(q.x * 9) * 0.012,
                rx = 0,
                rz = Math.atan2(bruflata(q.x + 0.3) - bruflata(q.x - 0.3), 0.6),
                s = 1;
            if (ry > 0) y += Math.abs(Math.sin((1 - ry) * 9 + q.dx * 9)) * ry * 0.28;
            if (sp >= 0) {
                const u = Math.min(1, sp * 5);
                y -= (0.04 + Math.abs(q.dx) * 0.5) * u;
                rx += q.dx * 0.5 * u;
                rz += q.dx * 0.9 * u;
            }
            if (fa > 0) {
                y -= 11 * fa * fa;
                rx += q.rull * fa * 0.6;
                rz += q.rull * fa;
                if (y < -11) s = 0;
            }
            this.planker.setMatrixAt(
                i,
                M.compose(
                    V.set(q.x, y, q.z),
                    Q.setFromEuler(E.set(rx, q.r + (sp >= 0 ? q.dx * 0.3 : 0), rz)),
                    S.setScalar(s)
                )
            );
            F.copy(PLANKEFARGER[q.f]);
            if (paaStokken(n)) F.multiplyScalar(0.88);
            if (sp >= 0) F.lerp(SPRUKKEN, 0.55);
            F.toArray(f, i * 3);
        });
        this.planker.instanceMatrix.needsUpdate = true;
        this.planker.instanceColor!.needsUpdate = true;
    }
    steg(dt: number, x = 0, z = 0) {
        if (!this.bygd) return;
        const t = felles.tid.value,
            l = this.lys2;
        let mer = false;
        for (let n = 0; n < ANTALLFELT; n++) {
            if (this.rystes[n] > 0) {
                this.rystes[n] = Math.max(0, this.rystes[n] - dt * 2.4);
                mer = true;
            }
            for (const a of [this.sprukket, this.falt])
                if (a[n] >= 0 && a[n] < 2) {
                    a[n] += dt;
                    mer = true;
                }
        }
        if (mer || this.maal) this.legg();
        this.maal = false;
        for (const [n, q] of this.sperrene) {
            q.t = Math.min(1, q.t + dt * 3.2);
            if (q.knust >= 0) {
                // Stokkene flyr av gårde og ned i elva.
                q.knust += dt;
                const k = q.knust;
                q.m.position.x += q.bort * 9 * dt;
                q.m.position.y += (5 - 22 * k) * dt;
                q.m.rotation.z -= q.bort * dt * 7;
                q.m.rotation.x += dt * 4;
                q.m.scale.setScalar(klem(1.3 - k, 0.001, 1));
                if (k > 1.3) {
                    this.rot.remove(q.m);
                    this.sperrene.delete(n);
                }
                continue;
            }
            // Den spretter på plass.
            const u = 1 - q.t;
            q.m.scale.setScalar(Math.max(0.01, 1 - u * u * u * Math.cos(q.t * 9)));
        }
        this.klokketid += dt;
        const k = this.klokketid;
        this.klokka.rotation.z = k < 3.5 ? Math.sin(k * 8.5) * 0.7 * Math.exp(-k * 0.9) : 0;
        l.tom();
        if (this.lokktid >= 0) {
            this.lokktid += dt;
            const u = Math.min(1, this.lokktid / 0.55);
            this.lokk.rotation.x = -1.95 * (1 - (1 - u) ** 3 * Math.cos(u * 9));
            if (this.lokktid < 2.4)
                l.legg(KISTA.x, 1.1, KISTA.z, 2.4 * Math.min(1, this.lokktid * 5), GULL, 0.75);
        }
        const natt = felles.natt.value;
        l.legg(BAALET.x, 0.6, BAALET.z, 1.5 + Math.sin(t * 9) * 0.12, ILD, 0.5);
        for (const [i, q] of this.fakler.entries())
            if (i) l.legg(q.x, q.y, q.z, 1.3 + Math.sin(t * 3 + i) * 0.06, LYKT, 0.1 + 0.5 * natt);
        // Myggen danser over elva i skumringa.
        for (let i = 0; i < 22; i++) {
            const B = 26,
                px = x + ((((i * 7.3 + t * 0.6 - x) % B) + B) % B) - B / 2,
                pz = z + ((((i * 4.7 + Math.sin(t * 0.7 + i) - z) % B) + B) % B) - B / 2;
            l.legg(px, 0.8 + ((i * 1.7 + Math.sin(t + i)) % 3), pz, 0.06, FNUGG, 0.3 + 0.3 * natt);
        }
        l.ferdig();
    }
    lys() {
        return '#ffc98a';
    }
    fjern(s: Skatt) {
        if (s.id === 'kH' && this.lokktid < 0) this.lokktid = 0;
    }
    ryst(_s: Skatt, n: number) {
        this.kiste.rotation.z = Math.sin(felles.tid.value * 60) * 0.12 * n;
    }
    aapneUt() {
        return false;
    }
    fjelltopp = (x: number, z: number) =>
        Math.abs(x) < ENDE && Math.abs(z) < FESTE.b ? bruflata(x) : -1e9;
    dispose() {
        this.lys2?.dispose();
        this.planker?.dispose();
        this.mat.dispose();
        this.rot.removeFromParent();
    }
}

/* ---------- trollet ---------- */
const GRONN = new T.Color('#93ad72'),
    BRENT = new T.Color('#f07a66');
export type Trollstilling = {
    /** 0 er glad, 1 er hendene for ansiktet. */
    graater: number;
    /** 0 er grønn, 1 er solbrent. */
    brent: number;
    snakker: boolean;
    vinker: boolean;
};
export class Brutrolldukke {
    readonly rot = new T.Group();
    private hud = helt(stoff({}, 'fast', 1, true));
    private mat = stoff();
    private hode = new T.Group();
    private armer: T.Mesh[] = [];
    readonly badering: T.Mesh;
    readonly sol: T.Mesh;
    readonly koffert: T.Mesh;
    private pust = 0;
    constructor(til: T.Object3D) {
        til.add(this.rot);
        const m = (navn: string, mat: T.Material, foreldre: T.Object3D = this.rot) => {
            const q = new T.Mesh(form(navn), mat);
            q.castShadow = q.receiveShadow = true;
            foreldre.add(q);
            return q;
        };
        m('kropp0', this.hud);
        m('kropp1', this.mat);
        this.hode.position.set(0, 3.3, 0.35);
        this.rot.add(this.hode);
        m('hode0', this.hud, this.hode);
        m('hode1', this.mat, this.hode);
        this.sol = m('sol', this.mat, this.hode);
        for (const [navn, s] of [
            ['armV', 1],
            ['armH', -1],
        ] as const) {
            const a = m(navn, this.hud);
            a.position.set(s * 1.55, 2.95, 0.25);
            this.armer.push(a);
        }
        this.badering = m('badering', this.mat);
        this.badering.position.y = 1.35;
        this.koffert = m('koffert', this.mat);
        this.koffert.position.set(3.1, 0, 0.8);
        this.koffert.rotation.y = 0.4;
        this.rot.scale.setScalar(1.12);
    }
    steg(dt: number, s: Trollstilling) {
        this.pust += dt * (1 + s.graater * 1.3);
        const t = this.pust,
            hulk = Math.sin(t * 5.2) * s.graater,
            g = s.graater,
            tale = s.snakker ? Math.sin(t * 8) * 0.07 : 0;
        (this.hud as unknown as { color: T.Color }).color.copy(GRONN).lerp(BRENT, s.brent);
        this.hode.rotation.set(
            bland(-0.08, 0.42, g) + tale + hulk * 0.05,
            Math.sin(t * 0.7) * 0.12 * (1 - g),
            Math.sin(t * 0.9) * 0.05
        );
        this.hode.position.y = 3.3 + Math.sin(t * 1.6) * 0.04 + hulk * 0.05 - g * 0.12;
        this.armer.forEach((a, i) => {
            const q = i ? -1 : 1,
                vink = s.vinker && !i ? 1 : 0;
            a.rotation.set(
                bland(0.12 + Math.sin(t * 1.6) * 0.03, -0.98 + hulk * 0.06, g) - vink * 2.1,
                q * bland(0.05, -0.36, g),
                q * 0.04 + vink * (0.3 + Math.sin(t * 9) * 0.35)
            );
        });
        const pust = 1 + Math.sin(t * 1.6) * 0.008 + hulk * 0.012;
        this.rot.scale.set(1.12, 1.12 * pust, 1.12);
    }
    /** Der tårene kommer fra, i forhold til trollet. */
    readonly oynene: P & { y: number } = { x: 0, y: 4.9, z: 1.7 };
    dispose() {
        this.hud.dispose();
        this.mat.dispose();
        this.rot.removeFromParent();
    }
}
