// Det mestrene har med seg ut, og det du bygger og rydder i prøvene. Hva som står hvor, står i regler/jobbene.ts.

import { DodecahedronGeometry, type BufferGeometry } from 'three';
import { baal, benk, gryte, kiste, kistebunn, ovn, smie } from './benker';
import { fro, ny, undertak, type Bygg } from './bygg';
import { krukka, medLeire } from './elvdeler';
import { vogn } from './bydeler';
import { ball, dreid, ring, slange, stang, toy } from './former';
import { telt } from './modeller2';
import { tingmodell } from './tingdeler';
import type { Tingen } from '../regler/ting';

const TRE = ['#a87443', '#b98350', '#96643a'],
    BARK = ['#7a5236', '#6b462e', '#86603f'],
    KUTT = '#e3bd84',
    TAU = '#d9b571',
    STEIN = ['#8f8a96', '#7f7a88', '#a09ba8', '#747080'],
    JERN = '#5f6478',
    KOBBER = '#e08a4a',
    LEIRE = ['#b5603c', '#c06c46', '#a35434'],
    GRONN = ['#5f9a45', '#6fae4a', '#4f8540'],
    RUNDT = Math.PI * 2;
const ferdig = (b: Bygg, skygge = 0.22) => undertak(b.geo(skygge), 1e3);
/** Et tall som ser tilfeldig ut, men er likt hver gang. */
const ro = (i: number, k = 1) => {
    const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return v - Math.floor(v);
};
/** En stokk med bark og lyse ender, liggende langs x. */
export const stokken = (b: Bygg, l: number, r: number, x = 0, y = 0, z = 0, ry = 0, i = 0) => {
    const c = Math.cos(ry) * l * 0.5,
        s = -Math.sin(ry) * l * 0.5,
        ut = 1.012;
    stang(b, [x - c, y, z - s], [x + c, y, z + s], r, r * 0.9, BARK[i % 3], 10);
    for (const k of [-1, 1]) {
        const q = k < 0 ? r : r * 0.9;
        stang(
            b,
            [x + k * c * 0.99, y, z + k * s * 0.99],
            [x + k * c * ut, y, z + k * s * ut],
            q * 0.86,
            q * 0.8,
            KUTT,
            10
        );
    }
};

/* ---------- Tyra ---------- */
/** Stigen som er hogd i biter: to knekte vanger, trinn strødd utover, og flis. */
const stigeved = () => {
    fro(71);
    const b = ny();
    stang(b, [-1.9, 0.12, -0.5], [0.3, 0.2, 0.2], 0.08, 0.08, TRE[0]);
    stang(b, [0.7, 0.1, 0.6], [2.2, 0.16, -0.3], 0.08, 0.08, TRE[1]);
    stang(b, [-0.6, 0.1, 1.1], [0.9, 0.5, 0.9], 0.08, 0.07, TRE[2]);
    for (let i = 0; i < 9; i++) {
        const a = ro(i) * RUNDT,
            d = 0.5 + ro(i, 2) * 1.6,
            x = Math.sin(a) * d,
            z = Math.cos(a) * d * 0.8,
            v = ro(i, 3) * 3;
        stang(
            b,
            [x - Math.cos(v) * 0.4, 0.07, z - Math.sin(v) * 0.4],
            [x + Math.cos(v) * 0.4, 0.07 + ro(i, 4) * 0.16, z + Math.sin(v) * 0.4],
            0.055,
            0.055,
            TRE[i % 3],
            5
        );
    }
    for (let i = 0; i < 16; i++)
        b.boks(
            0.16,
            0.03,
            0.07,
            KUTT,
            (ro(i, 5) - 0.5) * 3.4,
            0.03,
            (ro(i, 6) - 0.5) * 2.6,
            0,
            ro(i, 7) * 3
        );
    return ferdig(b);
};
/** Verktøykassa til Tyra: kasse med hank, sag, hammer og tauruller, på to bukker. */
const verktoykasse = () => {
    fro(72);
    const b = ny();
    for (const s of [-1, 1])
        for (const k of [-1, 1])
            stang(b, [s * 0.62, 0, k * 0.42], [s * 0.5, 0.56, k * 0.1], 0.06, 0.05, TRE[2]);
    b.fas(0.02);
    b.boks(1.5, 0.08, 0.72, TRE[1], 0, 0.58, 0);
    for (const k of [-1, 1]) b.boks(1.3, 0.34, 0.06, TRE[0], 0, 0.79, k * 0.27);
    for (const s of [-1, 1]) b.boks(0.06, 0.6, 0.54, TRE[2], s * 0.65, 0.9, 0);
    b.fas(0);
    stang(b, [-0.72, 1.14, 0], [0.72, 1.14, 0], 0.045, 0.045, TRE[1]);
    // Saga stikker opp, og hammeren ligger på kanten.
    b.boks(0.62, 0.2, 0.02, '#c8ced9', -0.2, 1.02, 0.1, 0, 0.1, 0.35);
    b.boks(0.16, 0.2, 0.05, TRE[2], 0.1, 1.14, 0.08, 0, 0.1, 0.35);
    stang(b, [0.3, 0.9, -0.08], [0.55, 1.3, -0.16], 0.03, 0.03, TRE[0], 5);
    b.boks(0.1, 0.1, 0.26, JERN, 0.56, 1.32, -0.16, 0.2);
    for (let i = 0; i < 3; i++)
        ring(b, 0.2, 0.05, TAU, RUNDT, 14, 1.05, 0.06 + i * 0.09, 0.2, Math.PI / 2);
    return ferdig(b);
};
/** En taustige som henger ned fra toppen. Origo er ved foten. */
const taustige = (h: number) => () => {
    fro(73);
    const b = ny();
    for (const s of [-1, 1]) {
        slange(
            b,
            Array.from({ length: 8 }, (_, i) => [
                s * 0.42 + Math.sin(i * 1.7) * 0.03,
                (h * i) / 7,
                Math.sin(i * 2.3 + s) * 0.04,
            ]),
            0.05,
            0.05,
            TAU,
            22,
            5
        );
        // Knuten øverst, rundt steinfingeren.
        ball(b, 0.13, TAU, s * 0.42, h + 0.02, 0);
    }
    for (let y = 0.35, i = 0; y < h; y += 0.5, i++) {
        stang(b, [-0.5, y, 0], [0.5, y + (ro(i) - 0.5) * 0.06, 0], 0.05, 0.05, TRE[i % 3], 5);
        for (const s of [-1, 1]) ball(b, 0.075, TAU, s * 0.42, y, 0, 0, 0, 0, 1, 0);
    }
    slange(
        b,
        [
            [-0.42, h, 0],
            [-0.3, h + 0.3, -0.7],
            [0.3, h + 0.3, -0.7],
            [0.42, h, 0],
        ],
        0.055,
        0.055,
        TAU,
        10,
        5
    );
    return ferdig(b);
};
/** En stor busk med urter: høye stilker med lilla og gule topper. */
const urtebusk = () => {
    fro(74);
    const b = ny();
    for (let i = 0; i < 11; i++) {
        const a = (i / 11) * RUNDT + ro(i),
            d = 0.1 + ro(i, 2) * 0.34,
            h = 0.55 + ro(i, 3) * 0.5,
            x = Math.sin(a) * d,
            z = Math.cos(a) * d,
            ut = 1.7;
        slange(
            b,
            [
                [x * 0.6, 0, z * 0.6],
                [x, h * 0.5, z],
                [x * ut, h, z * ut],
            ],
            0.03,
            0.018,
            GRONN[i % 3],
            5,
            4
        );
        for (let k = 0; k < 3; k++)
            ball(
                b,
                0.11 - k * 0.02,
                i % 3 ? '#b784e0' : '#f6d94f',
                x * ut * 0.98,
                h - 0.08 + k * 0.11,
                z * ut * 0.98,
                0,
                0,
                0,
                [1, 1.2, 1],
                0
            );
        ball(b, 0.17, GRONN[(i + 1) % 3], x * 1.2, 0.18, z * 1.2, 0, a, 0, [1.3, 0.5, 0.8], 0);
    }
    return ferdig(b);
};

/* ---------- Leif ---------- */
/** Ovnen er gravd inn i bakken: en haug av leire og stein med glødende åpning mot +z, og pipe. */
const jordovn = medLeire(() => {
    fro(75);
    const b = ny();
    dreid(
        b,
        [
            [1.5, -0.3],
            [1.46, 0.3],
            [1.2, 0.86],
            [0.78, 1.28],
            [0.42, 1.5],
            [0.4, 1.95],
            [0.26, 1.98],
            [0.24, 1.6],
        ],
        18,
        (x, y) => LEIRE[Math.floor(Math.abs(Math.sin(x * 7 + y * 11)) * 2.99)]
    );
    // Åpningen, med en bue av stein rundt og glør inni.
    b.boks(0.86, 0.66, 0.5, '#2c2026', 0, 0.36, 1.2);
    b.boks(0.72, 0.4, 0.5, '*#ff8a2c', 0, 0.26, 1.24);
    b.boks(0.5, 0.2, 0.5, '*#ffd24a', 0, 0.2, 1.28);
    for (let i = 0; i < 9; i++) {
        const a = (i / 8) * Math.PI;
        b.stein(
            0.19 + ro(i) * 0.04,
            STEIN[i % 4],
            Math.cos(a) * 0.58,
            0.24 + Math.sin(a) * 0.62,
            1.42 - Math.sin(a) * 0.16,
            i,
            i * 2
        );
    }
    for (let i = 0; i < 16; i++) {
        const a = (i / 16) * RUNDT;
        if (Math.cos(a) > 0.85) continue;
        b.stein(
            0.24 + ro(i, 3) * 0.14,
            STEIN[i % 4],
            Math.sin(a) * 1.58,
            0.08,
            Math.cos(a) * 1.58,
            i,
            i * 1.7
        );
    }
    return ferdig(b);
});
const vedstabel = () => {
    fro(76);
    const b = ny();
    for (let y = 0, i = 0; y < 4; y++)
        for (let x = 0; x < 6 - (y % 2); x++, i++) {
            const px = (x - 2.5 + (y % 2) * 0.5) * 0.36,
                py = 0.18 + y * 0.31,
                r = 0.16 + ro(i) * 0.03;
            stang(b, [px, py, -0.62 + ro(i, 2) * 0.1], [px, py, 0.62], r, r, BARK[i % 3], 8);
            stang(b, [px, py, 0.6], [px, py, 0.64], r * 0.84, r * 0.8, KUTT, 8);
        }
    for (const s of [-1, 1]) stang(b, [s * 1.2, 0, 0.3], [s * 1.16, 1.5, 0.3], 0.07, 0.06, TRE[0]);
    return ferdig(b);
};
/** Nybrente krukker til avkjøling på ei fjøl. */
const krukkerad = medLeire(() => {
    fro(77);
    const b = ny();
    b.fas(0.02);
    b.boks(2.1, 0.09, 0.7, TRE[1], 0, 0.3, 0);
    b.fas(0);
    for (const s of [-0.8, 0.8]) b.boks(0.16, 0.3, 0.6, TRE[2], s, 0.15, 0);
    krukka(b, -0.66, 0.34, 0);
    krukka(b, 0.04, 0.34, 0.04);
    krukka(b, 0.7, 0.34, -0.03);
    krukka(b, 1.5, 0, 0.3);
    return ferdig(b);
});
/** Ei grop i rød leire, med ei spade stukket ned i kanten. */
const leirgrop = medLeire(() => {
    fro(78);
    const b = ny();
    dreid(
        b,
        [
            [1.25, -0.08],
            [0.95, 0.2],
            [0.72, 0.14],
            [0.5, -0.02],
            [0, 0.02],
        ],
        14,
        (x, y) => LEIRE[Math.floor(Math.abs(Math.sin(x * 9 + y * 20)) * 2.99)]
    );
    for (let i = 0; i < 7; i++) {
        const a = ro(i, 4) * RUNDT;
        ball(
            b,
            0.17 + ro(i) * 0.14,
            LEIRE[i % 3],
            Math.sin(a) * 1.02,
            0.18,
            Math.cos(a) * 1.02,
            0,
            a,
            0,
            [1.2, 0.8, 1]
        );
    }
    return ferdig(b);
});

/* ---------- Oda ---------- */
/** Gryta på tre stokker over bålet. */
const feltgryte = () => {
    fro(79);
    const b = ny(),
        topp: [number, number, number] = [0, 2.3, 0];
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * RUNDT + 0.5;
        stang(b, [Math.sin(a) * 1.05, 0, Math.cos(a) * 1.05], topp, 0.075, 0.06, TRE[i]);
    }
    ring(b, 0.12, 0.04, TAU, RUNDT, 10, 0, 2.22, 0, Math.PI / 2);
    stang(b, [0, 2.2, 0], [0, 1.28, 0], 0.022, 0.022, JERN, 5);
    dreid(
        b,
        [
            [0.0, 0.5],
            [0.34, 0.54],
            [0.52, 0.76],
            [0.5, 1.02],
            [0.56, 1.06],
            [0.5, 1.08],
            [0.46, 0.98],
            [0, 0.98],
        ],
        16,
        (_, y) => (y > 0.955 && y < 1 ? '#e6b66a' : y > 1.03 ? '#7a8096' : JERN)
    );
    slange(
        b,
        [
            [-0.52, 1.05, 0],
            [-0.3, 1.34, 0],
            [0, 1.42, 0],
            [0.3, 1.34, 0],
            [0.52, 1.05, 0],
        ],
        0.03,
        0.03,
        JERN,
        10,
        5
    );
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * RUNDT;
        b.stein(0.2, STEIN[i % 4], Math.sin(a) * 0.74, 0.08, Math.cos(a) * 0.74, i, i);
    }
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * RUNDT;
        stang(
            b,
            [Math.sin(a) * 0.5, 0.06, Math.cos(a) * 0.5],
            [Math.sin(a + 2.6) * 0.2, 0.26, Math.cos(a + 2.6) * 0.2],
            0.07,
            0.06,
            BARK[i % 3]
        );
    }
    return ferdig(b);
};

/* ---------- berg, steiner og stokker ---------- */
/** En bergkant du kan klatre opp på. Lyse tak i siden viser at den går an å klatre i, som på klatretårnene. */
const bergkant =
    (r: number, h: number, FARGER = STEIN, tak = '#efe2c2') =>
    () => {
        fro(81);
        const b = ny(),
            n = 11;
        dreid(
            b,
            [
                [r * 1.14, -0.8],
                [r * 1.06, h * 0.18],
                [r * 1.02, h * 0.45],
                [r * 1.05, h * 0.5],
                [r * 0.98, h * 0.9],
                [r * 0.86, h],
                [0, h + 0.02],
            ],
            n,
            (x, y) => FARGER[Math.floor(ro(Math.round(x * 3), Math.round(y * 3)) * 3.99)]
        );
        for (let i = 0; i < 9; i++) {
            const a = (i / 9) * RUNDT + 0.3;
            b.stein(
                0.5 + ro(i) * 0.5,
                FARGER[i % 4],
                Math.sin(a) * r * 1.16,
                0.2,
                Math.cos(a) * r * 1.16,
                i,
                i * 2
            );
        }
        // Takene: lyse knaster i rekker oppover, på fire sider.
        for (let k = 0; k < 4; k++)
            for (let y = 0.5, i = 0; y < h - 0.2; y += 0.55, i++) {
                const a = (k / 4) * RUNDT + 0.2 + (i % 2 ? 0.16 : -0.16),
                    q = r * (1.07 - (y / h) * 0.07);
                ball(
                    b,
                    0.15,
                    tak,
                    Math.sin(a) * q,
                    y,
                    Math.cos(a) * q,
                    0,
                    a,
                    0,
                    [1.3, 0.7, 0.8],
                    0
                );
            }
        return b.geo(0.25);
    };
/** En tung blokk fra et ras. */
const blokk = () => {
    fro(82);
    const b = ny();
    b.legg(
        new DodecahedronGeometry(0.95, 1),
        (x, y) => STEIN[Math.floor(ro(Math.round(x * 4), Math.round(y * 4)) * 3.99)],
        0,
        0.62,
        0,
        0.4,
        0.3,
        0.2,
        [1.05, 0.9, 1]
    );
    b.stein(0.34, STEIN[1], 0.85, 0.16, 0.4, 1, 2).stein(0.26, STEIN[2], -0.7, 0.12, 0.6, 2, 1);
    return b.geo(0.25);
};
/** Inngangen til en gruvegang: bergmasse med et mørkt rom og en ramme av tømmer. Åpningen er mot +z. */
const stollen = () => {
    fro(83);
    const b = ny();
    for (const [x, y, z, r, i] of [
        [-3.2, 0.8, -1.2, 2.5, 0],
        [3.2, 0.9, -1.3, 2.6, 1],
        [-2.4, 2.6, -2.6, 2.3, 2],
        [2.3, 2.8, -2.7, 2.3, 3],
        [0, 1.6, -5.2, 3.2, 0],
        [0, 4.0, -2.4, 2.0, 1],
        [-4.9, 0.2, -0.2, 1.3, 2],
        [4.9, 0.3, -0.4, 1.4, 3],
        [-1.2, 4.3, -3.2, 1.4, 2],
    ] as const)
        b.legg(
            new DodecahedronGeometry(r, 1),
            STEIN[i],
            x,
            y,
            z,
            i * 1.3,
            i * 2.1,
            i * 0.7,
            [1, 0.92, 1]
        );
    b.boks(2.5, 2.9, 0.1, '#1d1620', 0, 1.35, -2.3);
    b.boks(2.9, 0.06, 3.2, '#4a3b36', 0, 0.04, -0.9);
    for (const z of [0.55, -1.2]) {
        for (const s of [-1, 1])
            stang(b, [s * 1.35, 0, z], [s * 1.2, 2.75, z], 0.19, 0.16, TRE[(z > 0 ? 0 : 1) as 0]);
        stang(b, [-1.7, 2.8, z], [1.7, 2.86, z], 0.19, 0.19, TRE[2]);
    }
    // En lykt på stolpen, så du ser hvem som står der inne.
    b.boks(0.26, 0.34, 0.26, '*#ffd257', -1.0, 2.1, 0.6);
    b.boks(0.32, 0.06, 0.32, JERN, -1.0, 2.3, 0.6);
    return b.geo(0.25);
};
const stor = (l: number, r: number) => () => {
    fro(84);
    const b = ny();
    stokken(b, l, r, 0, r * 0.95, 0, 0, 1);
    for (let i = 0; i < 5; i++) {
        const x = (ro(i) - 0.5) * l * 0.8,
            a = ro(i, 2) * 2.4 - 1.2;
        stang(
            b,
            [x, r * 0.95 + Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8],
            [x + 0.3, r * 0.95 + Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9],
            r * 0.2,
            r * 0.08,
            BARK[i % 3],
            6
        );
    }
    return ferdig(b);
};
/** Kullmila: en haug av jord og torv med røykhull, der ved blir til kull. */
const kullmile = medLeire(() => {
    fro(85);
    const b = ny(),
        JORD = ['#4a3b36', '#5a483c', '#3f3432'];
    dreid(
        b,
        [
            [3.3, -0.3],
            [3.1, 0.5],
            [2.5, 1.5],
            [1.5, 2.3],
            [0.5, 2.7],
            [0.35, 2.5],
            [0, 2.45],
        ],
        18,
        (x, y) => JORD[Math.floor(ro(Math.round(x * 3), Math.round(y * 4)) * 2.99)]
    );
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * RUNDT;
        ball(
            b,
            0.44,
            '*#ff7a24',
            Math.sin(a) * 2.85,
            0.55,
            Math.cos(a) * 2.85,
            0,
            a,
            0,
            [1, 0.9, 0.5]
        );
        ball(
            b,
            0.2,
            '*#ffd24a',
            Math.sin(a) * 3.02,
            0.5,
            Math.cos(a) * 3.02,
            0,
            a,
            0,
            [1, 0.9, 0.5]
        );
        for (let k = 0; k < 6; k++) {
            const v = (k / 5) * Math.PI;
            b.stein(
                0.2,
                STEIN[k % 4],
                Math.sin(a) * 2.96 + Math.cos(a) * Math.cos(v) * 0.56,
                0.42 + Math.sin(v) * 0.56,
                Math.cos(a) * 2.96 - Math.sin(a) * Math.cos(v) * 0.56,
                k,
                i
            );
        }
    }
    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * RUNDT + 0.3;
        stang(
            b,
            [Math.sin(a) * 3.2, 0.1, Math.cos(a) * 3.2],
            [Math.sin(a) * 1.7, 2.1, Math.cos(a) * 1.7],
            0.11,
            0.08,
            BARK[i % 3],
            6
        );
    }
    return ferdig(b);
});
/** En port av tømmer, tettet med kvist. Den kan brenne. */
const tommerport = () => {
    fro(86);
    const b = ny();
    for (let i = 0; i < 11; i++) {
        const x = (i - 5) * 0.58,
            h = 3 + ro(i) * 0.7;
        stang(b, [x, -0.3, 0], [x + 0.05, h, 0], 0.28, 0.24, BARK[i % 3], 8);
        b.kjegle(0.25, 0.6, 8, KUTT, x + 0.05, h + 0.28, 0);
    }
    for (const y of [0.9, 2.2]) stang(b, [-3.2, y, 0.3], [3.2, y + 0.1, 0.3], 0.13, 0.13, TRE[2]);
    for (let i = 0; i < 4; i++)
        ring(b, 0.3, 0.05, TAU, RUNDT, 12, -2.6 + i * 1.74, 2.25, 0.02, Math.PI / 2);
    return ferdig(b);
};
/** Gjerdet ved siden av porten. */
const paeler = () => {
    fro(87);
    const b = ny();
    for (let i = 0; i < 12; i++) {
        const x = (i - 5.5) * 0.56,
            h = 2.5 + ro(i, 2) * 0.9;
        stang(b, [x, -0.3, 0], [x + (ro(i) - 0.5) * 0.3, h, 0], 0.25, 0.2, BARK[i % 3], 7);
        b.kjegle(0.21, 0.55, 7, KUTT, x + (ro(i) - 0.5) * 0.3, h + 0.25, 0);
    }
    stang(b, [-3.3, 1.5, 0.28], [3.3, 1.6, 0.28], 0.11, 0.11, TRE[2]);
    return ferdig(b);
};
/** Vakttårnet: fire stolper, kryss mellom dem og et gulv på toppen. Det klatres i fra alle kanter. */
const vakttarn = (r: number, h: number) => () => {
    fro(88);
    const b = ny(),
        q = r * 0.8;
    for (const x of [-1, 1])
        for (const z of [-1, 1])
            stang(b, [x * r, -0.3, z * r], [x * q, h + 1.1, z * q], 0.2, 0.15, TRE[(x + 1) / 2]);
    for (let y = 0.5, i = 0; y < h - 0.2; y += 0.6, i++)
        for (let k = 0; k < 4; k++) {
            const u = r - (r - q) * (y / (h + 1)),
                [x, z] = [
                    [0, 1],
                    [1, 0],
                    [0, -1],
                    [-1, 0],
                ][k];
            stang(
                b,
                [x * u - z * u, y, z * u - x * u],
                [x * u + z * u, y, z * u + x * u],
                0.07,
                0.07,
                '#e3c58c',
                5
            );
        }
    b.fas(0.02);
    for (let i = 0; i < 7; i++)
        b.boks(
            (q * 2.3) / 7 - 0.03,
            0.12,
            q * 2.3,
            TRE[i % 3],
            (i - 3) * ((q * 2.3) / 7),
            h - 0.06,
            0
        );
    b.fas(0);
    for (const s of [-1, 1]) {
        stang(b, [-q, h + 0.9, s * q], [q, h + 0.9, s * q], 0.07, 0.07, TRE[2]);
        stang(b, [s * q, h + 0.9, -q], [s * q, h + 0.9, q], 0.07, 0.07, TRE[2]);
    }
    return ferdig(b);
};
/** Flagget som viser at folk har vunnet stedet tilbake. */
const flagg = () => {
    fro(89);
    const b = ny();
    stang(b, [0, 0, 0], [0, 4.6, 0], 0.09, 0.06, TRE[0]);
    ball(b, 0.13, '#f2c34e', 0, 4.68, 0);
    toy(
        b,
        8,
        4,
        (u, v) => [0.06 + u * 1.9, 4.4 - v * 1.15 - u * 0.08, Math.sin(u * 5) * 0.14 * u],
        '#3f6fc4'
    );
    toy(
        b,
        8,
        2,
        (u, v) => [0.06 + u * 1.9, 4.0 - v * 0.34 - u * 0.08, Math.sin(u * 5) * 0.14 * u + 0.012],
        '#f2c34e'
    );
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * RUNDT;
        b.stein(0.24, STEIN[i % 4], Math.sin(a) * 0.3, 0.1, Math.cos(a) * 0.3, i, i);
    }
    return ferdig(b);
};

/* ---------- varer og kasser ---------- */
const kasse = () => {
    fro(90);
    const b = ny();
    b.fas(0.02);
    for (let i = 0; i < 3; i++) b.boks(0.9, 0.2, 0.7, TRE[i], 0, 0.11 + i * 0.215, 0);
    for (const x of [-0.4, 0.4]) b.boks(0.08, 0.68, 0.76, TRE[2], x, 0.33, 0);
    b.fas(0);
    return ferdig(b);
};
const skinnrull = () => {
    fro(91);
    const b = ny();
    for (let i = 0; i < 4; i++) {
        const y = 0.17 + (i > 2 ? 0.3 : 0),
            x = i > 2 ? 0 : (i - 1) * 0.36;
        stang(
            b,
            [x, y, -0.5],
            [x, y, 0.5],
            0.18,
            0.18,
            ['#9c7a58', '#b08c66', '#8a6a4c'][i % 3],
            9
        );
        ring(b, 0.185, 0.03, TAU, RUNDT, 10, x, y, 0.2);
        ring(b, 0.185, 0.03, TAU, RUNDT, 10, x, y, -0.2);
    }
    return ferdig(b);
};
/** En haug med malm som er hakket løs. Fargen viser hva slags. */
const haug = (stein: string, malm: string) => () => {
    fro(92);
    const b = ny();
    for (let i = 0; i < 15; i++) {
        const a = ro(i) * RUNDT,
            d = ro(i, 2) * 0.75,
            r = 0.2 + ro(i, 3) * 0.16;
        b.stein(
            r,
            i % 3 ? '#7e7a88' : stein,
            Math.sin(a) * d,
            0.1 + (0.75 - d) * 0.5,
            Math.cos(a) * d,
            i,
            i * 2
        );
        if (i % 2)
            ball(
                b,
                r * 0.5,
                malm,
                Math.sin(a) * d * 1.1,
                0.24 + (0.75 - d) * 0.55,
                Math.cos(a) * d * 1.1,
                i,
                i,
                0,
                1,
                0
            );
    }
    return b.geo(0.25);
};
/** Et langbord med benker på hver side, dekket med duk. */
const langbord = () => {
    fro(93);
    const b = ny();
    b.fas(0.02);
    b.boks(7, 0.12, 1.3, TRE[1], 0, 0.98, 0);
    b.boks(7.1, 0.03, 0.8, '#f4ead6', 0, 1.06, 0);
    b.boks(7.1, 0.032, 0.2, '#c8503c', 0, 1.062, 0);
    for (const x of [-3, 0, 3]) b.boks(0.18, 0.95, 0.9, TRE[2], x, 0.47, 0);
    for (const s of [-1, 1]) {
        b.boks(6.8, 0.1, 0.44, TRE[0], 0, 0.52, s * 1.25);
        for (const x of [-2.9, 0, 2.9]) b.boks(0.16, 0.5, 0.36, TRE[2], x, 0.25, s * 1.25);
    }
    b.fas(0);
    for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 1.12;
        b.boks(0.1, 0.22, 0.1, '#f7e7c4', x, 1.18, 0);
        ball(b, 0.06, '*#ffd257', x, 1.34, 0, 0, 0, 0, [0.8, 1.5, 0.8], 0);
    }
    return ferdig(b);
};

/** Ei skål med suppe som damper, og ei skei. */
const skaalmat = () => {
    fro(94);
    const b = ny();
    dreid(
        b,
        [
            [0.1, 0],
            [0.19, 0.04],
            [0.25, 0.15],
            [0.22, 0.15],
            [0.17, 0.09],
        ],
        12,
        () => TRE[1]
    );
    b.ror(0.2, 0.2, 0.02, 12, '#d98a3a', 0, 0.12, 0);
    for (let i = 0; i < 4; i++)
        ball(
            b,
            0.035,
            i % 2 ? '#7fae4a' : '#f4ead6',
            ro(i) * 0.2 - 0.1,
            0.14,
            ro(i, 2) * 0.2 - 0.1
        );
    stang(b, [0.3, 0.02, -0.12], [0.34, 0.02, 0.14], 0.018, 0.018, TRE[2], 5);
    return b.geo(0.1);
};

/* ---------- langt borte: edderkoppreiret, skipet, garnet og isen ---------- */
const TRAAD = '#e9e6f2',
    IS = ['#a9dcf0', '#c3eaf7', '#8fcbe6'];
/** Et spindelvev mellom to pinner. Silken i det kan brukes til tau. */
const nett = () => {
    fro(95);
    const b = ny();
    for (const s of [-1, 1]) stang(b, [s * 1.1, -0.2, 0], [s * 1.25, 2.5, 0], 0.09, 0.06, BARK[1]);
    const M: [number, number] = [0, 1.25],
        N = 9,
        pkt = (i: number, d: number): [number, number, number] => {
            const a = (i / N) * RUNDT + 0.2;
            return [M[0] + Math.sin(a) * d * 1.12, M[1] + Math.cos(a) * d, 0.02 * (i % 2)];
        };
    for (let i = 0; i < N; i++) {
        stang(b, [M[0], M[1], 0], pkt(i, 1.12), 0.02, 0.014, TRAAD, 4);
        for (const d of [0.3, 0.55, 0.8, 1.02])
            stang(b, pkt(i, d), pkt(i + 1, d * 0.97), 0.014, 0.014, TRAAD, 4);
    }
    ball(b, 0.12, TRAAD, 0.3, 1.5, 0.03, 0, 0, 0, [1, 1.4, 1]);
    return b.geo(0.1);
};
/** En som er spunnet inn. Bare støvlene stikker ut. */
const kokong = () => {
    fro(96);
    const b = ny();
    ball(b, 0.5, TRAAD, 0, 0.72, 0, 0, 0, 0, [0.8, 1.5, 0.8], 2);
    for (let i = 0; i < 7; i++)
        ring(
            b,
            0.42 - Math.abs(i - 3) * 0.05,
            0.03,
            i % 2 ? '#d4cfe4' : '#ffffff',
            RUNDT,
            14,
            0,
            0.25 + i * 0.16,
            0,
            Math.PI / 2 + (i % 2 ? 0.3 : -0.25)
        );
    for (const s of [-1, 1]) ball(b, 0.13, '#6b462e', s * 0.16, 0.08, 0.16, 0, 0, 0, [1, 0.8, 1.6]);
    return b.geo(0.2);
};
/** Skroget til skipet på land, med støtter under. Baugen peker mot +z, og dekket er 2,4 m oppe. */
const skip = () => {
    fro(97);
    const b = ny(),
        DEKK = 2.4,
        LENGDE = 7.4,
        bredde = (u: number) => 2.25 * Math.max(0, 1 - Math.abs(u) ** 3.2) + 0.05;
    for (const s of [-1, 1])
        for (let k = 0; k < 7; k++) {
            // Ett bord i skroget, fra bunnen og opp. Bordene legger seg utenpå hverandre.
            const y0 = 0.35 + (k / 7) * (DEKK + 0.35),
                y1 = y0 + (DEKK + 0.35) / 7 + 0.05,
                form = (y: number) => 0.28 + 0.72 * Math.sin((Math.min(1, y / DEKK) * Math.PI) / 2);
            toy(
                b,
                18,
                1,
                (u, v) => {
                    const t = (u * 2 - 1) * -s,
                        y = y0 + (y1 - y0) * v,
                        loft = Math.abs(t) ** 4 * 0.9;
                    return [
                        s * (bredde(t) * form(y) + (1 - v) * 0.05),
                        y + loft * (y / DEKK),
                        t * LENGDE,
                    ];
                },
                k === 6 ? '#8a4b35' : TRE[(k + (s > 0 ? 1 : 0)) % 3]
            );
        }
    b.fas(0.02);
    for (let i = 0; i < 24; i++) {
        const z = (i - 11.5) * 0.58,
            w = bredde(z / LENGDE) * 2 - 0.1;
        if (w > 0.3) b.boks(w, 0.1, 0.56, TRE[i % 3], 0, DEKK - 0.06, z);
    }
    b.fas(0);
    // Kjølen reiser seg i hver ende.
    slange(
        b,
        [
            [0, 3.9, -LENGDE - 0.9],
            [0, 2.2, -LENGDE - 0.3],
            [0, 0.5, -LENGDE + 1.2],
            [0, 0.28, 0],
            [0, 0.5, LENGDE - 1.2],
            [0, 2.3, LENGDE + 0.4],
            [0, 4.4, LENGDE + 1.3],
        ],
        0.17,
        0.15,
        BARK[0],
        26,
        7
    );
    ball(b, 0.34, '#f2c34e', 0, 4.5, LENGDE + 1.3);
    for (const s of [-1, 1])
        for (const z of [-4.4, 0, 4.4])
            stang(b, [s * 3.5, -0.2, z], [s * 2, 1.7, z], 0.14, 0.12, BARK[(z > 0 ? 1 : 2) as 1]);
    for (const z of [-5, -1.7, 1.7, 5]) stokken(b, 3.4, 0.22, 0, 0.14, z, 0, 1);
    return ferdig(b);
};
/** Masta, med trinn du kan klatre i og ei tønne på toppen. */
const mast = () => {
    fro(98);
    const b = ny();
    stang(b, [0, 0, 0], [0, 9.6, 0], 0.26, 0.16, TRE[0], 10);
    for (let y = 0.5, i = 0; y < 6.6; y += 0.5, i++)
        stang(b, [-0.5, y, 0], [0.5, y, 0], 0.05, 0.05, '#e3c58c', 5);
    dreid(
        b,
        [
            [0.55, 6.6],
            [0.95, 6.75],
            [1.02, 7.0],
            [0, 7.0],
        ],
        12,
        () => TRE[1]
    );
    for (let i = 0; i < 10; i++) {
        const a = (i / 10) * RUNDT;
        stang(
            b,
            [Math.sin(a) * 0.96, 6.9, Math.cos(a) * 0.96],
            [Math.sin(a) * 1.04, 7.7, Math.cos(a) * 1.04],
            0.05,
            0.05,
            TRE[2],
            5
        );
    }
    ring(b, 1.05, 0.05, TAU, RUNDT, 20, 0, 7.7, 0, Math.PI / 2);
    stang(b, [-3.4, 8.9, 0], [3.4, 8.9, 0], 0.13, 0.13, TRE[2], 8);
    slange(
        b,
        Array.from({ length: 9 }, (_, i) => [(i - 4) * 0.8, 8.66 - (i % 2 ? 0.16 : 0), 0.05]) as [
            number,
            number,
            number,
        ][],
        0.2,
        0.2,
        '#f1e6cd',
        26,
        7
    );
    return ferdig(b);
};
/** Tauene fra masta ned til skroget. De kommer når du har festet dem. */
const maststag = () => {
    fro(99);
    const b = ny();
    for (const [x, z] of [
        [0, 7.6],
        [0, -7.2],
        [2.1, 2.2],
        [-2.1, 2.2],
        [2.1, -2.2],
        [-2.1, -2.2],
    ])
        slange(
            b,
            [
                [0, 11.5, 0],
                [x * 0.5, 6.6, z * 0.5],
                [x, 2.5, z],
            ],
            0.045,
            0.045,
            TAU,
            12,
            5
        );
    return ferdig(b);
};
/** Et garn som står spent mellom pæler, med duppen som viser at noe drar. */
const garn = () => {
    fro(100);
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [s * 1.3, -0.3, 0], [s * 1.2, 1.5, 0], 0.11, 0.08, BARK[0]);
        ball(b, 0.16, '#c8503c', s * 1.2, 1.55, 0);
    }
    for (let i = 0; i <= 8; i++) {
        const x = (i - 4) * 0.29;
        stang(b, [x, 1.3, 0], [x + 0.14, 0.1, 0.5], 0.016, 0.016, TAU, 4);
        stang(b, [x + 0.14, 1.3, 0], [x - 0.1, 0.1, 0.5], 0.016, 0.016, TAU, 4);
    }
    stang(b, [-1.25, 1.34, 0], [1.25, 1.34, 0], 0.045, 0.045, TAU, 6);
    for (let i = 0; i < 4; i++)
        ball(
            b,
            0.1,
            '#8fb4c8',
            (i - 1.5) * 0.5,
            0.34 + ro(i) * 0.4,
            0.34,
            0,
            i,
            0.4,
            [2, 0.8, 0.6]
        );
    return b.geo(0.2);
};
/** Blokker av is som er saget ut. */
const isblokk = () => {
    fro(101);
    const b = ny();
    b.fas(0.07);
    b.boks(1.3, 0.85, 0.9, IS[0], 0, 0.42, 0, 0, 0.2);
    b.boks(0.8, 0.6, 0.7, IS[1], 0.5, 1.12, 0.05, 0, -0.3);
    b.boks(0.5, 0.45, 0.5, IS[2], -0.9, 0.22, 0.6, 0, 0.7);
    b.fas(0);
    return b.geo(0.12);
};
/** Én vegg i iskammeret: blokker stablet i buede rader. */
const isvegg = () => {
    fro(102);
    const b = ny();
    b.fas(0.06);
    for (let y = 0; y < 4; y++)
        for (let i = 0; i < 4 - (y > 2 ? 1 : 0); i++)
            b.boks(
                1,
                0.58,
                0.7,
                IS[(i + y) % 3],
                (i - 1.5 + (y % 2 ? 0.3 : 0)) * 1.03,
                0.3 + y * 0.6,
                -y * 0.12
            );
    b.fas(0);
    return b.geo(0.12);
};

/** Benkene fra byen. De står ute, men det gror ikke mose på dem ennå. */
const nytt = (lag: () => BufferGeometry) => () => undertak(lag(), 1e3);
/** Navnene som brukes i jobbene. */
const MODELLER: Record<string, () => BufferGeometry> = {
    stigeved,
    verktoykasse,
    taustige11: taustige(11),
    urtebusk,
    jordovn,
    vedstabel,
    krukkerad,
    pakkebenk: nytt(benk),
    leirgrop,
    feltgryte,
    bergkant3: bergkant(3, 3.6),
    bergkant4: bergkant(3.6, 5.4),
    blokk,
    stollen,
    stokk: stor(6.4, 0.5),
    kullmile,
    tommerport,
    paeler,
    vakttarn: vakttarn(1.9, 6.4),
    flagg,
    kasse,
    skinnrull,
    malmhaug: haug('#c9743d', KOBBER),
    jernhaug: haug('#6a4a44', '#b9a49a'),
    glohaug: haug('#8a3a24', '*#ff7a24'),
    stjernehaug: haug('#5a5f9a', '*#9fd8ff'),
    langbord,
    skaalmat,
    nett,
    kokong,
    skip,
    mast,
    maststag,
    garn,
    isblokk,
    isklippe: bergkant(3.6, 5.4, [...IS, '#b6e2f2'], '#ffffff'),
    isvegg,
    taustige5: taustige(5.3),
    telt: nytt(telt),
    vogn: nytt(vogn),
    gryte: nytt(gryte),
    smie: nytt(smie),
    baal: nytt(baal),
    ovn: nytt(ovn),
    kiste: nytt(kiste),
    kistebunn: nytt(kistebunn),
};
/** En modell etter navnet. «ting:skinn» er tingen slik den ser ut når den ligger på bakken. */
export const jobbmodell = (m: string) =>
    m.startsWith('ting:') ? tingmodell(m.slice(5) as Tingen) : MODELLER[m]();
export const harJobbmodell = (m: string) => m.startsWith('ting:') || m in MODELLER;
