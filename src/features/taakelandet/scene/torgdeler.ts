// Husene rundt torget som har åpen front: markedshuset og de tre verkstedene. Du går rett inn under taket.
// Her er også klesbutikken til Signe, og langbordet utenfor vertshuset.

import type * as T from 'three';
import { fro, ny, tilf, undertak, type Bygg } from './bygg';
import { bodvarer } from './bydeler';
import { ball, dreid, lokk, ring, slange, stang } from './former';
import {
    INFO,
    K,
    PUSS,
    STEIN,
    STEIN2,
    STEIN3,
    TAKENE,
    TRE,
    TRE2,
    TRE3,
    dor,
    efoy,
    ferdig,
    hus,
    lanterne,
    skiltarm,
    tak,
    vindu,
} from './hus';

/** Målene på en hall. Veggene bak og på sidene er tette, og hele forsiden er åpen. */
export type Hall = {
    /** Lengde langs fronten, og dybde. */
    l: number;
    b: number;
    /** Der stolpene i fronten står. */
    stolper: number[];
};
/** Så høyt er det fra golvet til bjelken over fronten. */
export const HALLHOYDE = 4;
export const HALLER = {
    markedshus: { l: 13.2, b: 7.4, stolper: [-6.3, -2.15, 2.15, 6.3] },
    pottemakeri: { l: 8.4, b: 6.8, stolper: [-3.9, 3.9] },
    smed: { l: 8.4, b: 6.8, stolper: [-3.9, 3.9] },
    snekkeri: { l: 8.4, b: 6.8, stolper: [-3.9, 3.9] },
} satisfies Record<string, Hall>;
export type Hallnavn = keyof typeof HALLER;

const hall = (
    navn: Hallnavn,
    fr: number,
    farge: keyof typeof TAKENE,
    vegg: 'planker' | 'stein' | 'puss',
    inni: (b: Bygg) => void,
    pipe?: number
) => {
    fro(fr);
    const { l, b: br, stolper } = HALLER[navn],
        b = ny().boks(l + 0.3, 0.3, br + 0.3, '#b8a488', 0, 0, 0),
        h = HALLHOYDE,
        bak = -br / 2 + 0.15,
        fram = br / 2 - 0.25,
        th = br * 0.42;
    for (let i = 0; i < (K.fin ? Math.round(l * 3.4) : 0); i++)
        b.boks(
            0.7 + tilf() * 0.6,
            0.06,
            0.5 + tilf() * 0.4,
            tilf() < 0.5 ? '#c4b297' : '#a8957a',
            (tilf() - 0.5) * (l - 1),
            0.14,
            (tilf() - 0.5) * (br - 1),
            0,
            tilf()
        );
    for (const x of stolper) {
        b.fas(0.05)
            .boks(0.62, 0.7, 0.62, STEIN2, x, 0.4, fram)
            .boks(0.36, h - 0.6, 0.36, TRE2, x, h / 2 + 0.3, fram)
            .fas(0);
        for (const s of [-1, 1])
            if (Math.abs(x + s) < l / 2)
                stang(b, [x, h - 1.05, fram], [x + s * 1.05, h - 0.08, fram], 0.1, 0.1, TRE2, 4);
    }
    // Bakveggen og sideveggene, med en steinfot.
    const f = { stein: STEIN3, planker: '#a87443', puss: PUSS }[vegg];
    b.boks(l, h - 0.1, 0.24, f, 0, h / 2, bak).boks(l, 0.9, 0.42, STEIN2, 0, 0.4, bak);
    for (const s of [-1, 1])
        b.boks(0.24, h - 0.1, br * 0.62, f, s * (l / 2 - 0.12), h / 2, -br * 0.19).boks(
            0.42,
            0.9,
            br * 0.62,
            STEIN2,
            s * (l / 2 - 0.12),
            0.4,
            -br * 0.19
        );
    if (K.fin) {
        if (vegg === 'planker')
            for (let i = 0, n = Math.round(l / 0.5); i < n; i++)
                b.boks(
                    l / n - 0.03,
                    h - 1.0,
                    0.06,
                    i % 3 ? '#b27d4a' : '#96653a',
                    -l / 2 + ((i + 0.5) * l) / n,
                    h / 2 + 0.4,
                    bak + 0.14
                );
        if (vegg === 'puss')
            for (const x of [-4.4, -2.2, 0, 2.2, 4.4])
                b.boks(0.2, h - 1, 0.08, TRE2, x, h / 2 + 0.4, bak + 0.14);
        if (vegg === 'stein')
            for (let i = 0; i < l * 6; i++)
                b.boks(
                    0.42 + tilf() * 0.35,
                    0.2 + tilf() * 0.14,
                    0.08,
                    tilf() < 0.5 ? STEIN : STEIN2,
                    (tilf() - 0.5) * (l - 1),
                    1 + tilf() * (h - 1.4),
                    bak + 0.12
                );
    }
    for (const z of [bak, fram]) b.boks(l + 0.2, 0.34, 0.34, TRE2, 0, h, z);
    for (const x of stolper) b.boks(0.3, 0.3, br - 0.4, TRE2, x, h, 0);
    tak(b, { l: l + 1.2, b: br + 1.8, h: th, y: h + 0.1, f: TAKENE[farge], svai: 0.24 });
    for (const s of [-1, 1]) {
        b.gavl(0.12, br + 0.2, th * 0.84, PUSS, s * (l / 2 - 0.1), h + 0.12, 0);
        if (!K.fin) continue;
        b.boks(0.18, th * 0.78, 0.18, TRE2, s * (l / 2 - 0.06), h + 0.12 + th * 0.39, 0);
        b.boks(0.18, 0.16, br * 0.5, TRE2, s * (l / 2 - 0.06), h + 0.12 + th * 0.4, 0);
    }
    const midt = stolper.length > 2 ? [-4.2, 0, 4.2] : [-2.6, 2.6];
    for (const x of midt) {
        b.boks(0.03, 0.62, 0.03, '#3d374a', x, h - 0.35, fram);
        lanterne(b, x, h - 0.85, fram - 0.42, 0);
    }
    let topp: [number, number, number] | null = null;
    if (pipe !== undefined) {
        const ph = th + 1.5;
        b.boks(0.95, h + 0.4, 0.95, STEIN3, pipe, h / 2, bak + 0.42)
            .boks(0.86, ph, 0.86, STEIN3, pipe, h + ph / 2, bak + 0.6)
            .boks(1.06, 0.2, 1.06, STEIN2, pipe, h + ph, bak + 0.6);
        topp = [pipe, h + ph + 0.4, bak + 0.6];
    }
    inni(b);
    INFO[navn] = {
        l,
        b: br,
        topp: h,
        pipe: topp,
        lykter: midt.map((x) => [x, h - 0.9, fram + 0.1]),
        flater: [0, Math.PI].map((r) => ({
            x: 0,
            z: Math.cos(r) * ((br + 1.8) / 4),
            r,
            hl: (l + 1.2) / 2,
            hb: (br + 1.8) / 4,
            y: h + 0.1 + th,
            stig: -th,
        })),
    };
    return undertak(b.geo(0.2), h);
};
/** Hylle på bakveggen, med noe på. */
const hylle = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    l: number,
    n: number,
    ting: (x: number, y: number, z: number, i: number) => void
) => {
    b.boks(l, 0.09, 0.42, TRE2, x, y, z);
    if (!K.fin) return;
    for (const s of [-1, 1]) b.boks(0.08, 0.36, 0.34, TRE3, x + s * (l / 2 - 0.2), y - 0.2, z);
    for (let i = 0; i < n; i++) ting(x - l / 2 + ((i + 0.5) * l) / n, y + 0.045, z, i);
};
const KRUKKE = ['#c0714a', '#6f9fb8', '#d9a05a', '#8a63b8', '#7da06a'];
const krukke = (b: Bygg, x: number, y: number, z: number, h: number, i: number) =>
    dreid(
        b,
        [
            [h * 0.3, 0],
            [h * 0.48, h * 0.35],
            [h * 0.4, h * 0.7],
            [h * 0.22, h * 0.82],
            [h * 0.32, h],
            [h * 0.2, h],
        ],
        10,
        KRUKKE[i % 5],
        x,
        y,
        z
    );
/** Plagg som henger på en stang mellom to stolper. */
const klesstativ = (b: Bygg, x: number, z: number, farger: string[]) => {
    for (const s of [-1, 1]) {
        b.boks(0.09, 1.9, 0.09, TRE2, x + s * 0.95, 0.95, z);
        b.boks(0.1, 0.1, 0.7, TRE2, x + s * 0.95, 0.08, z);
    }
    b.boks(2.05, 0.08, 0.08, TRE3, x, 1.88, z);
    farger.forEach((f, i) => {
        const px = x - 0.7 + (i * 1.4) / (farger.length - 1);
        b.boks(0.12, 0.95 - (i % 2) * 0.14, 0.5, f, px, 1.34, z, 0, 0.35);
        if (K.fin) b.boks(0.1, 0.42, 0.74, f, px, 1.6, z, 0, 0.35);
    });
};

/** Diskene i markedshuset: hva de selger, hvem som står der, og hvor. */
export const DISKER = [
    { vare: 'frukt', hvem: 'frukt', x: -4.2 },
    { vare: 'brod', hvem: null, x: 0 },
    { vare: 'fisk', hvem: 'fisk', x: 4.2 },
] as const;
export const DISKZ = -0.95;

export const TORGHUS: Record<string, () => T.BufferGeometry> = {
    markedshus: () =>
        hall('markedshus', 211, 'gul', 'puss', (b) => {
            for (const { vare, x } of DISKER) {
                const d = ny();
                bodvarer(d, vare);
                b.del(d, x, 0.14, DISKZ);
                // Bjelken varene henger i.
                for (const s of [-1, 1])
                    b.boks(0.1, 2.4, 0.1, TRE2, x + s * 1.72, 1.35, DISKZ + 0.9);
                b.boks(3.55, 0.12, 0.12, TRE2, x, 2.56, DISKZ + 0.9);
            }
            for (const x of [-4.2, 0, 4.2])
                hylle(b, x, 2.1, -3.2, 3.4, 5, (px, y, z, i) =>
                    i % 2
                        ? b.boks(0.46, 0.34, 0.34, i % 3 ? TRE : '#b98a4c', px, y + 0.17, z)
                        : krukke(b, px, y, z, 0.42, i + Math.round(x + 5))
                );
            // Striper av duk under taket, så du kjenner igjen markedet på avstand.
            const n = K.fin ? 26 : 13;
            for (let i = 0; i < n; i++) {
                const w = 13.4 / n;
                b.boks(
                    w,
                    0.42,
                    0.07,
                    i % 2 ? '#fff4dc' : '#cf5b41',
                    -6.7 + (i + 0.5) * w,
                    HALLHOYDE - 0.36,
                    3.72
                );
            }
        }),
    pottemakeri: () =>
        hall(
            'pottemakeri',
            212,
            'rod',
            'planker',
            (b) => {
                hylle(b, -2.2, 1.5, -3.0, 3.2, 6, (x, y, z, i) => krukke(b, x, y, z, 0.42, i));
                hylle(b, -2.2, 2.3, -3.0, 3.2, 7, (x, y, z, i) => krukke(b, x, y, z, 0.34, i + 2));
                // Dreieskiva med en halvferdig krukke på.
                dreid(
                    b,
                    [
                        [0.5, 0],
                        [0.5, 0.1],
                        [0.1, 0.12],
                        [0.1, 0.62],
                        [0.36, 0.66],
                        [0.36, 0.74],
                        [0, 0.74],
                    ],
                    12,
                    TRE,
                    -2.6,
                    0.15,
                    -0.6
                );
                krukke(b, -2.6, 0.89, -0.6, 0.4, 0);
            },
            2.2
        ),
    smed: () =>
        hall(
            'smed',
            213,
            'bla',
            'stein',
            (b) => {
                // Redskap på veggen.
                b.boks(3.4, 0.12, 0.1, TRE2, 2, 2.5, -3.05);
                for (let i = 0; i < 7; i++)
                    stang(
                        b,
                        [0.6 + i * 0.46, 1.75, -3],
                        [0.6 + i * 0.46, 2.45, -3],
                        0.035,
                        0.035,
                        TRE3,
                        4
                    ).boks(
                        0.2 + (i % 3) * 0.08,
                        0.17,
                        0.07,
                        '#8d95a8',
                        0.6 + i * 0.46,
                        1.75,
                        -2.98
                    );
                // Karet med vann, der det varme jernet kjøles.
                dreid(
                    b,
                    [
                        [0.42, 0],
                        [0.5, 0.62],
                        [0.44, 0.64],
                        [0.4, 0.52],
                        [0, 0.52],
                    ],
                    12,
                    (_, y) => (y > 0.6 ? TRE3 : TRE2),
                    -2.9,
                    0.15,
                    0.3
                );
                lokk(b, 0.4, 0.04, '#7fb0c4', -2.9, 0.66, 0.3);
            },
            0
        ),
    snekkeri: () =>
        hall('snekkeri', 214, 'gronn', 'planker', (b) => {
            // Planker på rekke mot veggen, og et halvferdig hjul.
            for (let i = 0; i < 7; i++)
                b.boks(
                    0.3,
                    2.9 - (i % 3) * 0.3,
                    0.08,
                    i % 2 ? '#c99a5f' : '#b98350',
                    -3.5 + i * 0.36,
                    1.6 - (i % 3) * 0.15,
                    -2.75,
                    -0.12
                );
            ring(b, 0.62, 0.09, TRE, Math.PI * 2, 16, 2.9, 2.2, -3.0);
            for (let i = 0; i < 3; i++)
                b.boks(0.07, 1.16, 0.07, TRE2, 2.9, 2.2, -3.0, 0, 0, (i * Math.PI) / 3);
            for (let i = 0; i < 3; i++)
                stang(
                    b,
                    [2.2, 0.32 + i * 0.3, -2.4],
                    [3.8, 0.32 + i * 0.3, -2.4],
                    0.15,
                    0.14,
                    TRE,
                    7
                );
        }),
    klesbutikk: () => {
        fro(215);
        const h = hus({
                l: 7,
                b: 5.2,
                h: 2.75,
                etasjer: 2,
                tak: 3.8,
                farge: 'plomme',
                vegg: '#f6e6ea',
                pipe: 0.3,
            }),
            { b } = h;
        dor(b, 0, 0.35, 2.65, 0, 1.35, 2.15, '#7b4a86');
        // To store butikkvinduer, og et tak av stripet duk over dem.
        for (const s of [-1, 1]) {
            vindu(b, s * 2.2, 1.72, 2.65, 0, 1.7, 1.5, { skodder: false });
            const n = K.fin ? 6 : 3;
            for (let i = 0; i < n; i++)
                b.boks(
                    2.3 / n,
                    0.06,
                    1.05,
                    i % 2 ? '#fff4dc' : '#9a5f8c',
                    s * 2.2 - 1.15 + ((i + 0.5) * 2.3) / n,
                    2.86,
                    3.1,
                    0.32
                );
            for (const z of [-1.2, 1.2]) vindu(b, s * 3.78, 4.5, z, (s * Math.PI) / 2, 0.72, 0.95);
        }
        for (const x of [-2.3, 0, 2.3]) vindu(b, x, 4.5, 2.9, 0, 0.8, 1, { kasse: true });
        skiltarm(b, 1.05, 3.5, 2.75, '#f3dcef', (q, x, y, z) => {
            // En kjole.
            q.boks(0.2, 0.24, 0.26, '#8a5bd0', x, y + 0.14, z)
                .boks(0.2, 0.3, 0.46, '#8a5bd0', x, y - 0.12, z)
                .boks(0.2, 0.1, 0.56, '#8a5bd0', x, y + 0.2, z);
        });
        klesstativ(b, -2.6, 4.3, ['#c8503a', '#ffcf5a', '#5f9a63', '#3f7fa8', '#8a63b8']);
        // Speilet der du ser deg selv i nye klær.
        b.fas(0.04)
            .boks(1.15, 2.2, 0.12, TRE2, 2.7, 1.25, 4.1, -0.1)
            .boks(0.9, 1.9, 0.08, '#cfe6ee', 2.7, 1.27, 4.17, -0.1)
            .fas(0);
        for (const s of [-1, 1])
            stang(b, [2.7 + s * 0.45, 1.6, 4.02], [2.7 + s * 0.45, 0, 3.55], 0.045, 0.045, TRE3, 5);
        if (K.fin)
            slange(
                b,
                [
                    [2.2, 2.36, 4.02],
                    [2.7, 2.6, 4.0],
                    [3.2, 2.36, 4.02],
                ],
                0.06,
                0.06,
                '#f2c04e',
                8,
                5
            );
        lanterne(b, -1.0, 2.3, 2.7, 0);
        efoy(3.2, 2.65, 0, 4.6, 0.9);
        return ferdig('klesbutikk', h, 7, 5.2, [[-1, 2.3, 3.1]]);
    },
    /** Bordet med benker, som før sto inntil døra på vertshuset. */
    langbord: () => {
        fro(216);
        const b = ny().boks(1.9, 0.11, 0.85, TRE, 0, 0.82, 0);
        for (const s of [-1, 1]) {
            b.boks(0.14, 0.8, 0.7, TRE2, s * 0.7, 0.4, 0).boks(
                1.9,
                0.09,
                0.32,
                TRE,
                0,
                0.46,
                s * 0.85
            );
            for (const e of [-1, 1]) b.boks(0.1, 0.44, 0.26, TRE2, e * 0.7, 0.22, s * 0.85);
        }
        if (!K.fin) return b.geo();
        for (let i = 0; i < 3; i++)
            dreid(
                b,
                [
                    [0.07, 0],
                    [0.08, 0.17],
                    [0.06, 0.18],
                    [0, 0.16],
                ],
                7,
                i % 2 ? '#c98a3c' : '#fff1d0',
                -0.6 + i * 0.55,
                0.875,
                (i % 2) * 0.24 - 0.1
            );
        dreid(
            b,
            [
                [0.1, 0],
                [0.24, 0.07],
                [0.22, 0.08],
                [0, 0.05],
            ],
            8,
            TRE,
            0.25,
            0.875,
            -0.05
        );
        ball(b, 0.09, '#d98a3a', 0.25, 0.98, -0.05, 0, 0, 0, [1.5, 0.8, 1], 0);
        return b.geo();
    },
};
