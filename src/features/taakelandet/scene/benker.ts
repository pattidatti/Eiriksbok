// Arbeidsbenkene, bålet, kista og sekken. Flammene er ikke her: de tegnes av `ild.ts`.

import * as T from 'three';
import { fro, ny, tilf, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';
import { K, STEIN, STEIN2, STEIN3, TRE, TRE2, TRE3 } from './hus';

const JERN = '#4a4660',
    JERN2 = '#6b6780',
    GULL = '#f2c04e',
    GLOD = '#ff8a3a',
    STEINER = [STEIN, STEIN2, STEIN3, '#c6c0d0'];
const fin = (f: () => void) => {
    if (K.fin) f();
};
const n = (a: number, b: number) => (K.fin ? a : b);
/** Glødende kull i en haug. */
const kull = (b: Bygg, x: number, y: number, z: number, r: number, antall = 9) => {
    for (let i = 0; i < n(antall, 3); i++) {
        const a = i * 2.4,
            d = r * Math.sqrt(i / antall);
        b.legg(
            new T.DodecahedronGeometry(r * n(0.3, 0.55), 0),
            i % 3 ? (i % 2 ? '#ff7a2e' : '#ffb347') : '#4a2a2c',
            x + Math.sin(a) * d,
            y + (i % 2) * 0.03,
            z + Math.cos(a) * d,
            a,
            a
        );
    }
};

/** Ovnen: en rund leirovn på steinfot, med åpning og ved ved siden av. */
export const ovn = () => {
    fro(31);
    const b = ny();
    dreid(
        b,
        [
            [1.28, -0.1],
            [1.25, 0.34],
            [1.12, 0.42],
            [0, 0.44],
        ],
        n(16, 8),
        STEIN2
    );
    fin(() => {
        for (let i = 0; i < 13; i++)
            b.boks(
                0.52,
                0.26,
                0.14,
                STEINER[i % 4],
                Math.sin(i * 0.483) * 1.23,
                0.17,
                Math.cos(i * 0.483) * 1.23,
                0,
                i * 0.483
            );
    });
    // Kuppelen, med litt ujevn leire.
    b.legg(
        new T.SphereGeometry(1.06, n(16, 8), n(9, 5), 0, 6.2832, 0, Math.PI / 2),
        (_, y) => (y > 1.2 ? '#d99b72' : y > 0.85 ? '#cd8a62' : '#b97450'),
        0,
        0.4,
        0,
        0,
        0,
        0,
        [1, 1.02, 0.98]
    );
    fin(() => {
        for (let i = 0; i < 7; i++)
            ball(
                b,
                0.2,
                i % 2 ? '#d99b72' : '#c07d58',
                Math.sin(i * 1.3 + 0.8) * 0.86,
                0.75 + (i % 3) * 0.24,
                Math.cos(i * 1.3 + 0.8) * 0.84,
                0,
                i,
                0,
                [1.3, 0.9, 0.5],
                1
            );
    });
    // Åpningen: svart inni, glødende bunn, og en bue av teglstein rundt.
    b.legg(new T.CircleGeometry(0.42, n(12, 7), 0, Math.PI), '#2a1720', 0, 0.62, 1.03).boks(
        0.84,
        0.2,
        0.1,
        '#2a1720',
        0,
        0.53,
        0.99
    );
    for (let i = 0; i < n(9, 5); i++) {
        const a = ((i + 0.5) / n(9, 5)) * Math.PI;
        b.boks(
            0.22,
            n(0.17, 0.3),
            0.3,
            i % 2 ? '#b5573f' : '#c76a4c',
            Math.cos(a) * 0.5,
            0.62 + Math.sin(a) * 0.5,
            1,
            0,
            0,
            a
        );
    }
    b.fas(n(0.04, 0)).boks(1.3, 0.14, 0.5, STEIN, 0, 0.44, 1.2).fas(0);
    kull(b, 0, 0.52, 1.06, 0.26, 7);
    // Pipa.
    dreid(
        b,
        [
            [0.3, 0],
            [0.22, 0.2],
            [0.2, 0.95],
            [0.29, 1],
            [0.29, 1.14],
            [0.18, 1.15],
        ],
        n(10, 6),
        '#a8634a',
        0,
        1.36,
        -0.25
    );
    fin(() => {
        for (let i = 0; i < 6; i++)
            stang(
                b,
                [1.12 + (i % 3) * 0.02, 0.1 + Math.floor(i / 3) * 0.2, -0.32 + (i % 3) * 0.24],
                [1.6, 0.1 + Math.floor(i / 3) * 0.2, -0.2 + (i % 3) * 0.24],
                0.1,
                0.1,
                i % 2 ? '#8a5f3e' : '#a5754a',
                6
            );
        // Brødspaden står lent mot ovnen, og to barrer ligger til avkjøling.
        stang(b, [-1.25, 0, 0.75], [-0.95, 1.9, 0.35], 0.035, 0.035, TRE, 5);
        b.boks(0.34, 0.5, 0.05, '#c08a58', -0.9, 2.1, 0.3, -0.2, 0.3, -0.15);
        for (const s of [-1, 1])
            b.boks(0.3, 0.1, 0.15, s > 0 ? '#e08a4a' : '#d9d4e4', s * 0.46, 0.56, 1.28, 0, s * 0.3);
    });
    return b.geo(0.2);
};
/** Smia: esse med blåsebelg, ambolt på en stubbe, og et kar med vann. */
export const smie = () => {
    fro(32);
    const b = ny();
    b.boks(1.8, 0.95, 1.35, STEIN2, 0, 0.42, -0.1);
    fin(() => {
        for (let i = 0; i < 14; i++)
            b.boks(
                0.34 + tilf() * 0.26,
                0.2,
                0.1,
                STEINER[i % 4],
                (tilf() - 0.5) * 1.4,
                0.12 + (i % 4) * 0.22,
                0.58
            );
        for (const s of [-1, 1])
            for (let k = 0; k < 4; k++)
                b.boks(
                    k % 2 ? 0.4 : 0.26,
                    0.22,
                    k % 2 ? 0.26 : 0.4,
                    STEIN,
                    s * 0.82,
                    0.1 + k * 0.23,
                    0.48
                );
    });
    b.fas(n(0.04, 0)).boks(1.95, 0.14, 1.5, STEIN, 0, 0.94, -0.1).fas(0);
    // Glørne ligger i en grop, og hetta samler røyken.
    dreid(
        b,
        [
            [0.56, 0],
            [0.62, 0.12],
            [0.5, 0.1],
            [0, 0.04],
        ],
        n(12, 7),
        JERN,
        0,
        1,
        -0.05
    );
    kull(b, 0, 1.09, -0.05, 0.44, 13);
    b.boks(1.5, 1.7, 0.45, STEIN3, 0, 1.8, -0.72);
    dreid(
        b,
        [
            [1.02, 0],
            [0.92, 0.2],
            [0.42, 0.85],
            [0.4, 1.7],
            [0.48, 1.72],
            [0.48, 1.86],
            [0.3, 1.87],
        ],
        4,
        STEIN3,
        0,
        2.3,
        -0.32,
        0,
        Math.PI / 4,
        0,
        [1, 1, 0.8]
    );
    for (const s of [-1, 1])
        stang(b, [s * 0.72, 1, 0.35], [s * 0.62, 2.35, 0.2], 0.06, 0.06, JERN, 5);
    // Ambolten.
    dreid(
        b,
        [
            [0.4, 0],
            [0.36, 0.1],
            [0.34, 0.56],
            [0, 0.56],
        ],
        n(10, 6),
        (_, y) => (y > 0.54 ? '#d9b184' : TRE2),
        1.75,
        0,
        0.62
    );
    b.boks(0.42, 0.12, 0.3, JERN, 1.75, 0.62, 0.62)
        .boks(0.24, 0.14, 0.2, JERN, 1.75, 0.74, 0.62)
        .boks(0.66, 0.17, 0.32, JERN2, 1.75, 0.88, 0.62);
    b.legg(new T.ConeGeometry(0.13, 0.46, n(8, 5)), JERN2, 2.28, 0.89, 0.62, 0, 0, -Math.PI / 2);
    fin(() => {
        // Et glødende emne på ambolten, tang og hammer.
        b.boks(0.4, 0.05, 0.09, GLOD, 1.72, 0.99, 0.62, 0, 0.3);
        stang(b, [1.45, 0.5, 0.95], [1.62, 0.02, 1.02], 0.02, 0.02, JERN, 4);
        // Blåsebelgen.
        for (const s of [-1, 1])
            b.legg(
                new T.CylinderGeometry(0.38, 0.38, 0.06, 12),
                TRE,
                -1.35,
                0.92 + s * (0.13 + 0.02),
                -0.1,
                s * 0.12,
                0,
                0,
                [1, 1, 1.3]
            );
        b.legg(
            new T.CylinderGeometry(0.34, 0.34, 0.26, 12),
            '#7a4a33',
            -1.35,
            0.92,
            -0.1,
            0,
            0,
            0,
            [1, 1, 1.3]
        );
        for (const y of [0.86, 0.98])
            ring(
                b,
                0.355,
                0.03,
                '#5f3626',
                Math.PI * 2,
                12,
                -1.35,
                y,
                -0.1,
                Math.PI / 2,
                0,
                0,
                [1, 1.3, 1]
            );
        stang(b, [-1.0, 0.92, -0.1], [-0.72, 0.95, -0.08], 0.09, 0.05, JERN, 7);
        for (const s of [-1, 1])
            stang(
                b,
                [-1.35 + s * 0.26, 0, -0.1],
                [-1.35 + s * 0.2, 0.78, -0.1],
                0.05,
                0.05,
                TRE2,
                5
            );
        // Tenger og en hestesko på hetta.
        ring(b, 0.12, 0.028, JERN2, Math.PI * 1.35, 10, 0.02, 2.72, 0.24, 0, 0, -0.55);
        for (let i = 0; i < 3; i++)
            stang(
                b,
                [0.5 + i * 0.14, 1.75, -0.46],
                [0.5 + i * 0.14, 1.25, -0.44],
                0.02,
                0.02,
                JERN2,
                4
            ).boks(0.09, 0.13, 0.05, i % 2 ? JERN : JERN2, 0.5 + i * 0.14, 1.78, -0.45);
    });
    dreid(
        b,
        [
            [0.3, 0],
            [0.36, 0.5],
            [0.32, 0.52],
            [0.31, 0.44],
            [0, 0.44],
        ],
        n(11, 6),
        (_, y) => (Math.abs(y - 0.44) < 0.015 ? '#5fa9c8' : TRE),
        -1.35,
        0,
        0.85
    );
    return b.geo(0.2);
};
/** Gryta på et stativ av jern over bålplassen. */
export const gryte = () => {
    fro(33);
    const b = ny();
    for (let i = 0; i < n(9, 6); i++) {
        const a = (i / n(9, 6)) * 6.283;
        b.legg(
            new T.DodecahedronGeometry(0.19 + (i % 3) * 0.03, 0),
            STEINER[i % 4],
            Math.cos(a) * 0.68,
            0.08,
            Math.sin(a) * 0.68,
            i,
            i,
            0,
            [1.1, 0.8, 1]
        );
    }
    for (let i = 0; i < 4; i++)
        stang(
            b,
            [Math.sin(i * 1.57 + 0.4) * 0.5, 0.05, Math.cos(i * 1.57 + 0.4) * 0.5],
            [Math.sin(i * 1.57 + 3.5) * 0.12, 0.27, Math.cos(i * 1.57 + 3.5) * 0.12],
            0.075,
            0.065,
            TRE3,
            n(6, 4)
        );
    kull(b, 0, 0.08, 0, 0.34, 8);
    for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + 0.52;
        stang(
            b,
            [Math.sin(a) * 0.95, 0, Math.cos(a) * 0.95],
            [Math.sin(a) * -0.06, 2.2, Math.cos(a) * -0.06],
            0.055,
            0.045,
            TRE2,
            n(6, 4)
        );
    }
    fin(() => {
        ring(b, 0.09, 0.03, '#c9a26b', Math.PI * 2, 9, 0, 2.06, 0, Math.PI / 2);
        for (let i = 0; i < 5; i++)
            ring(
                b,
                0.05,
                0.014,
                JERN2,
                Math.PI * 2,
                7,
                0,
                1.96 - i * 0.085,
                0,
                0,
                (i % 2) * 1.57,
                0,
                [0.75, 1, 1]
            );
        slange(
            b,
            [
                [-0.5, 1.2, 0],
                [-0.32, 1.52, 0],
                [0, 1.6, 0],
                [0.32, 1.52, 0],
                [0.5, 1.2, 0],
            ],
            0.025,
            0.025,
            JERN2,
            9,
            4
        );
        for (const [x, z, f] of [
            [0.18, 0.1, '#ef8a3a'],
            [-0.16, 0.16, '#86b84a'],
            [0.02, -0.2, '#fff1d0'],
            [-0.22, -0.1, '#ef8a3a'],
            [0.27, -0.12, '#d8433c'],
        ] as [number, number, string][])
            ball(b, 0.07, f, x, 1.14, z, 0, 0, 0, [1, 0.6, 1], 0);
        stang(b, [0.1, 1.05, 0.12], [0.42, 1.75, 0.34], 0.03, 0.025, TRE, 5);
    });
    dreid(
        b,
        [
            [0.12, 0.52],
            [0.42, 0.58],
            [0.58, 0.78],
            [0.56, 1.02],
            [0.47, 1.16],
            [0.54, 1.22],
            [0.45, 1.22],
            [0.44, 1.13],
            [0, 1.13],
        ],
        n(16, 8),
        (_, y) => (Math.abs(y - 1.13) < 0.01 ? '#e0a04a' : y > 1.17 ? JERN2 : JERN)
    );
    return b.geo(0.16);
};
/** Arbeidsbenken: tung plate, skrustikke, sag, og verktøy på veggen bak. */
export const benk = () => {
    fro(34);
    const b = ny();
    for (const x of [-0.92, 0.92]) {
        for (const z of [-0.34, 0.34]) b.boks(0.17, 0.88, 0.17, TRE2, x, 0.44, z);
        b.boks(0.1, 0.12, 0.7, TRE2, x, 0.24, 0);
    }
    b.fas(n(0.03, 0));
    for (let i = 0; i < n(4, 1); i++)
        b.boks(
            2.35,
            0.13,
            1.08 / n(4, 1) - 0.015,
            i % 2 ? TRE : '#b98350',
            0,
            0.94,
            n(-0.4 + i * 0.27, 0)
        );
    b.fas(0).boks(1.8, 0.07, 0.55, '#96653a', 0, 0.28, 0);
    for (const x of [-1.05, 1.05]) b.boks(0.12, 1.15, 0.12, TRE2, x, 1.5, -0.5);
    b.boks(2.25, 0.62, 0.06, '#96653a', 0, 1.7, -0.52).boks(2.45, 0.1, 0.28, TRE2, 0, 2.08, -0.44);
    if (!K.fin) return b.geo(0.2);
    // Verktøyet på veggen: hammer, sag og høvel.
    stang(b, [-0.8, 1.45, -0.46], [-0.8, 1.86, -0.46], 0.025, 0.025, '#d9a868', 5).boks(
        0.24,
        0.1,
        0.09,
        JERN2,
        -0.8,
        1.88,
        -0.45
    );
    b.boks(0.56, 0.17, 0.02, '#c9ccd8', -0.18, 1.72, -0.47, 0, 0, 0.12).boks(
        0.16,
        0.2,
        0.05,
        TRE2,
        0.15,
        1.76,
        -0.46,
        0,
        0,
        0.12
    );
    for (let i = 0; i < 3; i++)
        stang(
            b,
            [0.5 + i * 0.16, 1.5, -0.46],
            [0.5 + i * 0.16, 1.7, -0.46],
            0.018,
            0.012,
            '#c9ccd8',
            4
        ).legg(
            new T.CylinderGeometry(0.032, 0.026, 0.17, 6),
            ['#c8503a', '#5674b0', '#dba14a'][i],
            0.5 + i * 0.16,
            1.8,
            -0.46
        );
    // På benken: en planke i skrustikka, en krukke med pensler, tegningen og spon.
    b.boks(0.75, 0.07, 0.22, '#dcae74', -0.55, 1.05, 0.22, 0, 0.06)
        .boks(0.16, 0.2, 0.2, JERN, -0.98, 1.08, 0.32)
        .boks(0.1, 0.16, 0.2, JERN2, -0.78, 1.08, 0.32);
    stang(b, [-1.24, 1.02, 0.32], [-1.05, 1.08, 0.32], 0.02, 0.02, JERN2, 5);
    b.boks(0.5, 0.012, 0.38, '#fff4dc', 0.28, 1.012, 0.12, 0, -0.2)
        .boks(0.3, 0.014, 0.02, '#5674b0', 0.26, 1.014, 0.08, 0, -0.2)
        .boks(0.02, 0.014, 0.22, '#5674b0', 0.32, 1.014, 0.14, 0, -0.2);
    dreid(
        b,
        [
            [0.09, 0],
            [0.12, 0.12],
            [0.1, 0.22],
            [0.08, 0.2],
        ],
        9,
        '#5fa6b7',
        0.86,
        1.005,
        -0.16
    );
    for (let i = 0; i < 4; i++)
        stang(
            b,
            [0.86, 1.12, -0.16],
            [0.8 + i * 0.05, 1.42, -0.22 + (i % 2) * 0.1],
            0.014,
            0.012,
            '#d9a868',
            4
        ).legg(
            new T.ConeGeometry(0.026, 0.08, 5),
            ['#c8503a', '#5a4a6a', '#dba14a', '#5c9a72'][i],
            0.795 + i * 0.05,
            1.46,
            -0.225 + (i % 2) * 0.1
        );
    for (let i = 0; i < 6; i++)
        ring(
            b,
            0.045,
            0.012,
            '#e8c48c',
            Math.PI * 1.6,
            7,
            0.55 + tilf() * 0.4,
            1.03,
            0.2 + tilf() * 0.2,
            1.3,
            tilf() * 6
        );
    b.boks(0.4, 0.3, 0.34, '#b98350', 0.5, 0.47, 0).boks(0.44, 0.05, 0.38, TRE2, 0.5, 0.63, 0);
    return b.geo(0.2);
};
export const baal = () => {
    fro(35);
    const b = ny();
    for (let i = 0; i < n(10, 7); i++) {
        const a = (i / n(10, 7)) * 6.283;
        b.legg(
            new T.DodecahedronGeometry(0.17 + (i % 3) * 0.035, 0),
            STEINER[i % 4],
            Math.cos(a) * 0.72,
            0.07,
            Math.sin(a) * 0.72,
            i,
            i * 2,
            0,
            [1.15, 0.85, 1]
        );
    }
    dreid(
        b,
        [
            [0.6, -0.02],
            [0.45, 0.05],
            [0, 0.09],
        ],
        n(10, 6),
        '#3a2a2c'
    );
    kull(b, 0, 0.1, 0, 0.42, 12);
    for (let i = 0; i < 5; i++) {
        const a = i * 1.257 + 0.3;
        stang(
            b,
            [Math.sin(a) * 0.56, 0.06, Math.cos(a) * 0.56],
            [Math.sin(a) * -0.05, 0.62, Math.cos(a) * -0.05],
            0.085,
            0.06,
            (_, y) => (y > 0.36 ? '#3a2420' : i % 2 ? '#8a5f3e' : '#74492c'),
            n(7, 4)
        );
    }
    return b.geo(0.2);
};
/* ---------- kista og sekken ---------- */
/** Kista i to deler, så lokket kan åpnes. Lokket har hengslene i origo, bakerst. */
export const kistebunn = () => {
    fro(36);
    const b = ny();
    b.fas(n(0.03, 0));
    for (let i = 0; i < n(3, 1); i++)
        b.boks(
            1.3,
            0.62 / n(3, 1) - 0.01,
            0.86,
            i % 2 ? TRE : '#9a6a3d',
            0,
            n(0.14 + i * 0.205, 0.33),
            0
        );
    b.fas(0);
    // Jernbånd, hjørner og lås.
    for (const x of [-0.42, 0.42]) b.boks(0.12, 0.66, 0.91, GULL, x, 0.33, 0);
    fin(() => {
        for (const s of [-1, 1])
            for (const e of [-1, 1])
                b.boks(0.13, 0.13, 0.13, GULL, s * 0.62, 0.08, e * 0.41).boks(
                    0.13,
                    0.13,
                    0.13,
                    GULL,
                    s * 0.62,
                    0.58,
                    e * 0.41
                );
        for (const x of [-0.42, 0.42])
            for (const y of [0.14, 0.52]) ball(b, 0.03, '#fff0b8', x, y, 0.46, 0, 0, 0, 1, 0);
        // Gullet synes når lokket er oppe.
        for (let i = 0; i < 18; i++)
            b.legg(
                new T.CylinderGeometry(0.075, 0.075, 0.02, 9),
                i % 4 ? '#ffd35e' : '#fff0a8',
                (tilf() - 0.5) * 0.95,
                0.62 + tilf() * 0.05,
                (tilf() - 0.5) * 0.55,
                tilf() - 0.5,
                0,
                tilf() - 0.5
            );
        for (const [x, z, f] of [
            [-0.3, 0.1, '#e8576b'],
            [0.26, -0.08, '#5fc7e8'],
            [0.02, 0.2, '#7fd68a'],
        ] as [number, number, string][])
            b.legg(new T.OctahedronGeometry(0.09, 0), f, x, 0.7, z, 0.4, x * 5, 0.3);
    });
    return b.geo(0.18);
};
export const kistelokk = () => {
    fro(37);
    const b = ny(),
        lok = (x: number, l: number, r: number, f: string) =>
            b.legg(
                new T.CylinderGeometry(r, r, l, n(12, 6), 1, false, 0, Math.PI),
                f,
                x,
                0,
                0.43,
                0,
                0,
                Math.PI / 2,
                [0.78, 1, 1]
            );
    lok(0, 1.3, 0.43, '#a87443');
    // Fôret på innsiden, som synes når lokket er oppe.
    b.boks(1.24, 0.05, 0.62, '#8a3146', 0, 0.02, 0.43);
    for (const x of [-0.42, 0.42]) lok(x, 0.12, 0.455, GULL);
    fin(() => {
        for (const x of [-0.64, 0.64]) lok(x, 0.06, 0.45, TRE2);
        for (let i = 0; i < 3; i++)
            b.boks(1.24, 0.012, 0.012, TRE2, 0, 0.2 + (i === 1 ? 0.14 : 0), 0.43 + (i - 1) * 0.36);
    });
    b.fas(n(0.03, 0))
        .boks(0.26, 0.3, 0.09, GULL, 0, -0.04, 0.88)
        .fas(0)
        .boks(0.06, 0.1, 0.03, TRE3, 0, -0.06, 0.93);
    return b.geo(0.05);
};
/** Den lukkede kista i ett, til steder der den bare står. */
export const kiste = () => slaaSammen([kistebunn(), kistelokk().translate(0, 0.64, -0.43)]);
/** Slår sammen ferdige former med de samme feltene. */
export const slaaSammen = (l: T.BufferGeometry[]) => {
    const ut = new T.BufferGeometry();
    for (const [navn, k] of [
        ['position', 3],
        ['normal', 3],
        ['color', 3],
        ['tint', 1],
        ['emne', 3],
    ] as [string, number][]) {
        if (!l.every((g) => g.attributes[navn])) continue;
        const a = new Float32Array(l.reduce((s, g) => s + g.attributes[navn].array.length, 0));
        let o = 0;
        for (const g of l) {
            a.set(g.attributes[navn].array as Float32Array, o);
            o += g.attributes[navn].array.length;
        }
        ut.setAttribute(navn, new T.BufferAttribute(a, k));
    }
    for (const g of l) g.dispose();
    return ut;
};
export const sekk = () => {
    fro(38);
    const b = ny();
    dreid(
        b,
        [
            [0.2, 0],
            [0.38, 0.08],
            [0.45, 0.28],
            [0.4, 0.5],
            [0.24, 0.68],
            [0.13, 0.76],
            [0.15, 0.82],
            [0.27, 0.93],
            [0.18, 0.92],
            [0, 0.86],
        ],
        n(13, 7),
        (_, y) => (y > 0.84 ? '#d9b27c' : y < 0.12 ? '#a87a48' : '#bd8d58'),
        0,
        0,
        0,
        0,
        0,
        0,
        [1, 1, 0.92]
    );
    ring(b, 0.145, 0.035, '#c8503a', Math.PI * 2, 10, 0, 0.77, 0, Math.PI / 2);
    fin(() => {
        stang(b, [0.12, 0.76, 0.1], [0.2, 0.52, 0.36], 0.022, 0.015, '#c8503a', 4);
        stang(b, [0.08, 0.76, 0.12], [0.06, 0.56, 0.38], 0.022, 0.015, '#c8503a', 4);
        b.boks(0.22, 0.2, 0.03, '#d9a05a', -0.12, 0.32, 0.41, -0.05, -0.25, 0.1);
        for (const s of [-1, 1])
            b.boks(
                0.05,
                0.02,
                0.02,
                '#fff1d0',
                -0.12 + s * 0.1,
                0.32 + s * 0.08,
                0.43,
                0,
                0,
                s * 0.8
            );
    });
    return b.geo(0.2);
};
