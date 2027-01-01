// Det mestrene har med seg ut, og det du bygger og rydder i prøvene. Hva som står hvor, står i regler/jobbene.ts.

import type * as T from 'three';
import { baal, benk, gryte, smie } from './benker';
import { fro, ny, undertak, type Bygg } from './bygg';
import { krukka, medLeire } from './elvdeler';
import { ball, dreid, ring, slange, stang } from './former';

const TRE = ['#a87443', '#b98350', '#96643a'],
    BARK = ['#7a5236', '#6b462e', '#86603f'],
    KUTT = '#e3bd84',
    TAU = '#d9b571',
    STEIN = ['#8f8a96', '#7f7a88', '#a09ba8', '#747080'],
    JERN = '#5f6478',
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

/** Benkene fra byen. De står ute, men det gror ikke mose på dem ennå. */
const nytt = (lag: () => T.BufferGeometry) => () => undertak(lag(), 1e3);
/** Navnene som brukes i jobbene. */
export const JOBBMODELLER: Record<string, () => T.BufferGeometry> = {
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
    gryte: nytt(gryte),
    smie: nytt(smie),
    baal: nytt(baal),
};
