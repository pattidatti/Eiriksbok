// Løse ting til hendelsene og de små funnene: gravhauger, sekker, spor i gresset, en støvel noen mistet.
// Hver form lages først når den trengs, og alle av samme slag tegnes i ett kall.

import * as T from 'three';
import { Mange, fro, stoff } from './bygg';
import { baal, kiste, sekk } from './benker';
import { kasse, saltsekker, tonne, vogn } from './bydeler';
import { nett } from './festvev';
import { myk, slange, stang, steinen, toner, type MykBygg, type P3 } from './funnmodeller';

const GRAA = '#8f889a',
    TRE = '#7a5236',
    TREM = '#4f3626',
    BEIN = '#e8dcc0',
    MOSE: [string, string] = ['#4f7d36', '#93b84a'];
const kule = (
    b: MykBygg,
    r: number,
    f: [string, string],
    ...p: [number, number, number, number?, number?, number?, P3?]
) =>
    b.mal(
        new T.IcosahedronGeometry(r, 1),
        (_, __, ___, n) => toner(f[0], f[1], n * 0.5 + 0.5),
        p[0],
        p[1],
        p[2],
        p[3] ?? 0,
        p[4] ?? 0,
        p[5] ?? 0,
        p[6] ?? 1
    );
const haug = (b: MykBygg, r: number, h: number, l = r) =>
    b.mal(
        new T.SphereGeometry(1, 18, 9, 0, 6.2832, 0, 1.62),
        (x, y, z, n) =>
            toner('#5d8a3a', '#a2c857', n * 0.55 + 0.2 * Math.sin(x * 2 + z * 3) + 0.1 * y),
        0,
        -0.06,
        0,
        0,
        0,
        0,
        [r, h, l]
    );
/** Et flatt avtrykk i bakken: mørkt, tynt og litt gjennomsiktig. */
const avtrykk = (deler: [x: number, z: number, rx: number, rz: number][]) => {
    const b = myk();
    for (const [x, z, a, c] of deler)
        b.legg(new T.CircleGeometry(1, 9).rotateX(-Math.PI / 2), '#2f2a1c', x, 0, z, 0, 0, 0, [
            a,
            1,
            c,
        ]);
    return b;
};

/** Hvor tykk stråkongen er i høyden `u`, fra 0 nederst til 1 øverst. */
const bredden = (u: number) => 1.02 - 0.3 * u;

const FORMER = {
    /* ---------- til hendelsene ---------- */
    baal: () => baal(),
    kasse: () => kasse(),
    tonne: () => tonne(),
    vogn: () => vogn(),
    salt: () => saltsekker(),
    sekk: () => sekk(),
    kiste: () => kiste(),
    ferdsel: (b: MykBygg) => {
        // Et sovested noen nettopp forlot: skinn, en krakk av en stokk og en gryte.
        b.mal(
            new T.SphereGeometry(1, 12, 6, 0, 6.28, 0, 1.6),
            (x, _, z) => toner('#8a5d3c', '#c79a63', 0.5 + 0.4 * Math.sin(x * 4 + z * 3)),
            1.9,
            0.02,
            0.4,
            0,
            0.5,
            0,
            [0.72, 0.13, 1.15]
        );
        b.ror(0.16, 0.16, 0.7, 8, '#b8503f', 1.45, 0.24, -0.45, 0, 0.5, 1.571);
        b.ror(0.24, 0.27, 1.5, 8, TRE, -1.6, 0.26, 0.4, 0, 0.4, 1.571);
        for (const s of [-1, 1])
            stang(b, [s * 0.75, 0, 0], [s * 0.6, 1.25, 0], 0.05, 0.04, 5, TREM);
        stang(b, [-0.8, 1.2, 0], [0.8, 1.2, 0], 0.04, 0.04, 5, TREM);
        b.ror(0.02, 0.02, 0.4, 4, '#3a3646', 0, 1, 0);
        b.ror(0.3, 0.22, 0.32, 10, '#3a3646', 0, 0.68, 0);
        b.ror(0.27, 0.27, 0.03, 10, '#c98a3e', 0, 0.84, 0);
    },
    stokk: (b: MykBygg) => {
        // En stamme som nettopp falt, med friske, hvite sår i enden.
        b.mal(
            new T.CylinderGeometry(0.42, 0.52, 7, 10, 5),
            (x, y, z) => toner('#5b3a28', '#8a6244', 0.5 + 0.5 * Math.sin(x * 9 + z * 11 + y)),
            0,
            0.5,
            0,
            0,
            0,
            1.571
        );
        b.ror(0.4, 0.43, 0.06, 10, '#f0d2a0', 3.52, 0.5, 0, 0, 0, 1.571);
        for (let i = 0; i < 5; i++)
            slange(
                b,
                [
                    [-2.6 + i * 1.1, 0.6, 0],
                    [-2.8 + i * 1.1, 1.3, (i % 2 ? 1 : -1) * 0.9],
                    [-3.1 + i * 1.1, 1.6, (i % 2 ? 1 : -1) * 1.7],
                ],
                0.12,
                0.04,
                TREM,
                4,
                5
            );
        // Greinene er fulle av løv. Hvert blad er en liten flat rute, så krona ser lett ut.
        const blad = new T.OctahedronGeometry(1, 0);
        for (let i = 0; i < 84; i++) {
            const g = i % 6,
                u = Math.sin(i * 12.9) * 0.5 + 0.5,
                a = i * 2.39996,
                r = 0.25 + 0.62 * Math.sqrt(((i * 7) % 84) / 84);
            b.mal(
                blad.clone(),
                () => toner('#2f6b30', '#a6d052', 0.15 + u * 0.75),
                -3.3 + g * 0.95 + Math.cos(a) * r,
                1.15 + (g % 2) * 0.35 + Math.sin(a * 1.7) * r * 0.6,
                (g % 2 ? 1 : -1) * 1.3 + Math.sin(a) * r,
                a,
                a * 1.3,
                u * 2,
                [0.3, 0.05, 0.19]
            );
        }
    },
    /** To døde greiner med vev imellom, og noe som er pakket inn i silke. */
    vevfelle: (b: MykBygg) => {
        for (const s of [-1, 1])
            slange(
                b,
                [
                    [s * 1.5, -0.3, 0],
                    [s * 1.35, 1.2, 0.12 * s],
                    [s * 1.1, 2.5, 0],
                    [s * 0.45, 3.4, 0.1],
                ],
                0.15,
                0.05,
                TREM,
                6,
                6
            );
        nett(b, 0, 1.75, 0, 1.35, 0.03);
        for (const [x, y, z, r] of [
            [0.5, 0.3, 0.9, 0.34],
            [-0.7, 0.2, 0.7, 0.24],
        ])
            kule(b, r, ['#c9c3dc', '#ffffff'], x, y, z, 0.4, x, 0.3, [0.8, 0.8, 1.7]);
    },
    /** En stokk å sitte på, flat på toppen. */
    benk: (b: MykBygg) => {
        b.mal(
            new T.CylinderGeometry(0.25, 0.27, 1.9, 9, 2),
            (x, y, z) => toner('#5b3a28', '#8a6244', 0.5 + 0.5 * Math.sin(x * 14 + z * 17 + y * 2)),
            0,
            0.2,
            0,
            1.571,
            0,
            0
        );
        for (const s of [-1, 1]) {
            b.ror(0.21, 0.22, 0.04, 9, '#f0d2a0', 0, 0.2, s * 0.95, 1.571, 0, 0);
            b.ror(0.11, 0.12, 0.05, 8, '#d9b078', 0, 0.2, s * 0.955, 1.571, 0, 0);
        }
        b.kule(0.1, '#7fae48', 0.1, 0.42, -0.4, 0, 0, 0, [1, 0.35, 1.8], 1);
    },
    /** Ved i en stabel, med en påle i hver ende. */
    vedstabel: (b: MykBygg) => {
        for (let r = 0; r < 4; r++)
            for (let k = 0; k < 6 - (r % 2); k++) {
                const x = (k - (5 - (r % 2)) / 2) * 0.33,
                    y = 0.17 + r * 0.29,
                    v = 0.02 * Math.sin(k * 5 + r * 3);
                b.ror(0.16, 0.16, 0.86, 7, k % 2 ? TRE : '#8a5d3c', x, y, v, 1.571, 0, 0);
                b.ror(0.135, 0.135, 0.03, 7, '#efcf9c', x, y, v + 0.44, 1.571, 0, 0);
            }
        for (const s of [-1, 1]) b.ror(0.06, 0.07, 1.5, 6, TREM, s * 1.1, 0.75, 0, 0, 0, s * -0.05);
    },
    gevir: (b: MykBygg) => {
        for (const s of [-1, 1]) {
            slange(
                b,
                [
                    [s * 0.06, 0.06, 0],
                    [s * 0.4, 0.3, -0.1],
                    [s * 0.55, 0.75, 0.1],
                ],
                0.05,
                0.02,
                BEIN,
                6,
                5
            );
            for (const [y, z] of [
                [0.3, 0.3],
                [0.52, 0.38],
            ] as const)
                slange(
                    b,
                    [
                        [s * 0.4, y, 0],
                        [s * 0.42, y + 0.1, z * 0.6],
                        [s * 0.38, y + 0.28, z],
                    ],
                    0.035,
                    0.012,
                    BEIN,
                    4,
                    4
                );
        }
        b.kule(0.1, '#cbb992', 0, 0.06, 0);
    },
    knokler: (b: MykBygg) => {
        // Ribbein og en hodeskalle.
        for (let i = 0; i < 5; i++)
            for (const s of [-1, 1])
                slange(
                    b,
                    [
                        [0, 0.5, i * 0.3 - 0.6],
                        [s * 0.45, 0.62, i * 0.3 - 0.6],
                        [s * 0.55, 0.02, i * 0.3 - 0.5],
                    ],
                    0.05,
                    0.03,
                    i % 2 ? BEIN : '#d6c8a6',
                    5,
                    5
                );
        stang(b, [0, 0.5, -0.9], [0, 0.5, 0.9], 0.06, 0.05, 5, '#d6c8a6');
        b.kule(0.24, BEIN, 0, 0.3, 1.35, 0, 0, 0, [0.9, 0.85, 1.2], 1);
        for (const s of [-1, 1]) b.kule(0.06, '#2b2230', s * 0.11, 0.36, 1.58);
    },
    grav: (b: MykBygg) => {
        haug(b, 1.05, 0.42, 1.7);
        steinen(b, 71, 0, 0.7, -1.75, [0.5, 0.85, 0.18], GRAA, 0.5);
        for (let i = 0; i < 9; i++)
            steinen(
                b,
                72 + i,
                Math.sin(i * 0.7) * 1.15,
                0.05,
                Math.cos(i * 0.7) * 1.8,
                [0.22, 0.17, 0.22],
                GRAA,
                0.6,
                i
            );
    },
    teppe: (b: MykBygg) => {
        // Varene til kramkaren, lagt ut på et rutete teppe.
        for (let i = 0; i < 5; i++)
            for (let k = 0; k < 4; k++)
                b.boks(
                    0.42,
                    0.03,
                    0.42,
                    (i + k) % 2 ? '#c94f43' : '#f0dcae',
                    (i - 2) * 0.42,
                    0.05,
                    (k - 1.5) * 0.42
                );
        b.kule(0.13, '#4fb0c9', -0.7, 0.18, 0.4, 0, 0, 0, [1, 1.3, 1], 1);
        b.kule(0.13, '#e0a63c', -0.38, 0.17, 0.45, 0, 0, 0, [1, 1.2, 1], 1);
        b.ror(0.14, 0.1, 0.1, 8, '#e0a63c', 0.1, 0.12, 0.3);
        b.boks(0.5, 0.1, 0.3, TRE, 0.6, 0.11, 0.2, 0, 0.4);
        b.ror(0.02, 0.02, 0.7, 4, '#c9d2e0', 0, 0.1, -0.35, 1.571, 0.7);
        for (let i = 0; i < 3; i++)
            b.kule(0.09, ['#b8503f', '#7fae48', '#8a6ab8'][i], 0.4 + i * 0.2, 0.13, -0.42);
    },
    sau: (b: MykBygg) => {
        // Sauen trollet har under armen. Den spreller når den tegnes.
        for (let i = 0; i < 9; i++)
            kule(
                b,
                0.3,
                ['#cfc6b4', '#fffaf0'],
                Math.sin(i * 2.4) * 0.2,
                0.1 + Math.cos(i * 1.9) * 0.16,
                (i / 8 - 0.5) * 0.85
            );
        kule(b, 0.19, ['#3a3038', '#5a4c52'], 0, 0.2, 0.75, 0, 0, 0, [0.85, 0.9, 1.3]);
        for (const [x, z] of [
            [-0.18, -0.35],
            [0.18, -0.35],
            [-0.18, 0.35],
            [0.18, 0.35],
        ])
            b.ror(0.05, 0.04, 0.5, 5, '#3a3038', x, -0.35, z);
    },
    /* ---------- veien til Haugkallen ---------- */
    straakonge: (b: MykBygg) => {
        // Haugkallen, laget av høy og det mor ikke savner ennå. Han står på et vognhjul, så han kan snurre.
        b.ror(1.15, 1.15, 0.16, 18, TREM, 0, 0.1, 0);
        b.ror(0.92, 0.92, 0.18, 16, TRE, 0, 0.12, 0);
        b.mal(
            new T.CylinderGeometry(0.72, 1.02, 1.9, 30, 5),
            (x, y, z) =>
                toner(
                    '#a8742f',
                    '#f6da88',
                    0.5 + 0.6 * Math.sin(x * 91 + z * 57 + Math.round(y * 2))
                ),
            0,
            1.12,
            0
        );
        // Strå som stikker ut overalt, mest der tauene klemmer og ut av halsen.
        for (let i = 0; i < 64; i++) {
            const a = i * 2.4,
                u = i < 22 ? 1 : i < 43 ? 0.71 : 0.25,
                r0 = bredden(u) - 0.05,
                ut = i < 22 ? 0.2 : 0.26,
                y = 0.17 + u * 1.9;
            stang(
                b,
                [Math.sin(a) * r0, y, Math.cos(a) * r0],
                [
                    Math.sin(a + 0.12) * (r0 + ut),
                    y + (i < 22 ? 0.3 : i % 2 ? 0.16 : -0.18),
                    Math.cos(a + 0.12) * (r0 + ut),
                ],
                0.035,
                0.01,
                3,
                i % 3 ? '#f2d27a' : '#c99a46'
            );
        }
        for (const [y, r] of [
            [0.62, 1.0],
            [1.52, 0.86],
        ])
            b.mal(
                new T.TorusGeometry(r, 0.05, 6, 20),
                () => toner('#6b4630', '#6b4630', 0),
                0,
                y,
                0,
                1.571
            );
        // Kappa er en duk, og på magen henger et grytelokk.
        b.mal(
            new T.CylinderGeometry(0.8, 1.16, 1.75, 14, 4, true, 1.9, 2.5),
            (x, y) => toner('#9c2f3c', '#d95a52', 0.5 + 0.5 * Math.sin(x * 5 + y * 3)),
            0,
            1.22,
            -0.03
        );
        b.ror(0.4, 0.4, 0.05, 16, '#8f98ac', 0, 1.02, 0.95, 1.4);
        b.kule(0.07, '#5a6478', 0, 1.02, 1.0);
        for (let i = 0; i < 12; i++)
            stang(
                b,
                [Math.sin(i * 0.52) * 0.95, 0.24, Math.cos(i * 0.52) * 0.95],
                [Math.sin(i * 0.52) * 1.32, 0.16 + (i % 3) * 0.06, Math.cos(i * 0.52) * 1.32],
                0.035,
                0.01,
                4,
                '#e8c96a'
            );
        // Venstre arm: en kost.
        stang(b, [-0.6, 1.72, 0], [-1.5, 1.3, 0.25], 0.09, 0.07, 7, '#c79a4a');
        for (let i = 0; i < 6; i++)
            stang(
                b,
                [-1.48, 1.32, 0.25],
                [-1.86, 1.05 + (i % 3) * 0.12, 0.1 + i * 0.07],
                0.04,
                0.012,
                4,
                '#e8c96a'
            );
    },
    straahode: (b: MykBygg) => {
        // En sekk med høy i. Fjeset er malt av en på sju.
        kule(b, 0.64, ['#b8925c', '#efd9a4'], 0, 0.5, 0, 0, 0, 0, [1.06, 0.98, 0.98]);
        for (const s of [-1, 1]) {
            b.kule(0.13, '#2b2230', s * 0.24, 0.62, 0.55, 0, 0, 0, [1, 1.1, 0.4], 1);
            b.kule(0.045, '#fff6da', s * 0.21, 0.67, 0.61);
            stang(b, [s * 0.42, 0.9, 0.5], [s * 0.1, 0.78, 0.62], 0.05, 0.05, 5, '#4f3626');
            b.kule(0.13, '#d9685a', s * 0.42, 0.42, 0.47, 0, 0, 0, [1, 0.8, 0.4], 1);
        }
        b.kule(0.16, '#d9685a', 0, 0.48, 0.66, 0, 0, 0, [1, 0.9, 0.9], 1);
        b.boks(0.52, 0.09, 0.05, '#2b2230', 0, 0.24, 0.57, -0.3);
        for (const s of [-1, 0, 1])
            b.boks(0.09, 0.11, 0.06, '#fff6da', s * 0.15, 0.25, 0.6, -0.3, 0, s * 0.1);
        // Skjegget er høy, og krona er kvister rundt ei bøtte.
        for (let i = 0; i < 13; i++)
            stang(
                b,
                [(i - 6) * 0.085, 0.16, 0.48 - Math.abs(i - 6) * 0.035],
                [(i - 6) * 0.1, -0.5 - (i % 3) * 0.13, 0.62 - Math.abs(i - 6) * 0.05],
                0.06,
                0.015,
                4,
                i % 2 ? '#f2d27a' : '#c99a46'
            );
        b.ror(0.46, 0.4, 0.4, 14, '#8f98ac', 0, 1.08, 0, -0.08);
        for (let i = 0; i < 8; i++)
            stang(
                b,
                [Math.sin(i * 0.785) * 0.45, 1.05, Math.cos(i * 0.785) * 0.45],
                [Math.sin(i * 0.785) * 0.56, 1.52 + (i % 2) * 0.14, Math.cos(i * 0.785) * 0.56],
                0.05,
                0.02,
                5,
                i % 2 ? '#ffcf4a' : '#e8a33a'
            );
    },
    straaarm: (b: MykBygg) => {
        // Armen peker mot høyre, med kølla ytterst. Den er en stokk noen ikke klarte å kløyve.
        stang(b, [0, 0, 0], [1.15, 0.05, 0], 0.13, 0.09, 8, '#c79a4a');
        for (let i = 0; i < 7; i++)
            stang(
                b,
                [1.05, 0.05, 0],
                [1.3, 0.05 + Math.sin(i) * 0.16, Math.cos(i) * 0.16],
                0.03,
                0.01,
                4,
                '#e8c96a'
            );
        stang(b, [1.1, 0.02, 0], [2.0, 0.18, 0], 0.09, 0.13, 8, TRE);
        b.mal(
            new T.CylinderGeometry(0.3, 0.2, 0.95, 11, 3),
            (x, y, z) => toner(TREM, '#9a6a42', 0.5 + 0.5 * Math.sin(x * 9 + y * 5 + z * 8)),
            2.35,
            0.24,
            0,
            0,
            0,
            -1.42
        );
        b.ror(0.27, 0.27, 0.05, 11, '#e8c690', 2.83, 0.31, 0, 0, 0, -1.42);
    },
    kaaltusse: (b: MykBygg) => {
        // Et mål å kaste på: et kålhode med tusselue på en stake.
        stang(b, [0, 0, 0], [0, 1.15, 0], 0.07, 0.055, 6, TRE);
        stang(b, [-0.5, 0.82, 0], [0.5, 0.9, 0], 0.045, 0.04, 5, TRE);
        kule(b, 0.36, ['#5f9a44', '#c4e08a'], 0, 1.32, 0);
        for (let i = 0; i < 6; i++)
            b.kule(
                0.2,
                i % 2 ? '#8fc060' : '#74aa4e',
                Math.sin(i * 1.047) * 0.27,
                1.16,
                Math.cos(i * 1.047) * 0.27,
                0,
                0,
                0,
                [1, 0.7, 1],
                1
            );
        for (const s of [-1, 1]) b.kule(0.06, '#2b2230', s * 0.13, 1.4, 0.31);
        b.kule(0.09, '#d9685a', 0, 1.28, 0.36);
        b.kjegle(0.34, 0.72, 11, '#d9485a', 0, 1.88, -0.05, -0.2);
        b.kule(0.09, '#fff2d0', 0, 2.22, -0.13);
    },
    krukkestabel: (b: MykBygg) => {
        // Krukker i halm. Den øverste står litt for langt ut.
        const F = ['#c0714a', '#5f86b8', '#c0714a', '#8a5a9a', '#5c9a72', '#c0714a'];
        b.boks(1.5, 0.35, 0.8, TRE, 0, 0.18, 0);
        b.boks(1.36, 0.1, 0.66, '#e8c96a', 0, 0.36, 0);
        for (let i = 0; i < 6; i++) {
            const o = i < 3 ? 0 : i < 5 ? 1 : 2,
                x = (i < 3 ? i - 1 : i < 5 ? i - 3.5 : 0.32) * 0.46,
                y = 0.6 + o * 0.42;
            b.kule(0.21, F[i], x, y, 0, 0, 0, 0, [1, 0.98, 1], 1);
            b.ror(0.1, 0.12, 0.12, 8, F[i], x, y + 0.21, 0);
            b.ror(0.13, 0.13, 0.04, 8, '#e8dcc0', x, y + 0.28, 0);
        }
    },
    botte: (b: MykBygg) => {
        b.ror(0.27, 0.34, 0.42, 14, '#8f98ac', 0, 0, 0);
        b.ror(0.27, 0.27, 0.03, 14, '#5a6478', 0, 0.21, 0);
        for (const y of [-0.12, 0.12])
            b.ror(0.325 - y * 0.16, 0.33 - y * 0.16, 0.04, 14, '#5a6478', 0, y, 0);
    },
    stav: (b: MykBygg) => {
        // En vandrestav med krok. Lykta henger i kroken.
        stang(b, [0, -0.2, 0], [0, 2.25, 0], 0.05, 0.04, 6, '#7a5236');
        stang(b, [0, 2.22, 0], [0, 2.38, 0.22], 0.04, 0.036, 6, '#7a5236');
        stang(b, [0, 2.38, 0.22], [0, 2.2, 0.42], 0.036, 0.03, 6, '#7a5236');
    },
    lanterne: (b: MykBygg) => {
        b.ror(0.05, 0.16, 0.1, 6, '#3a3646', 0, 0.3, 0);
        b.ror(0.14, 0.12, 0.05, 6, '#3a3646', 0, 0, 0);
        b.kule(0.11, '*#ffe29a', 0, 0.15, 0, 0, 0, 0, [1, 1.2, 1], 1);
    },
    underjordisk: (b: MykBygg) => {
        // De underjordiske er knehøye, med spiss hette ned til bakken.
        b.kjegle(0.24, 0.62, 9, '!#ffffff', 0, 0.31, 0);
        b.kjegle(0.15, 0.46, 8, '!#ffffff', 0, 0.78, -0.03, -0.18);
        b.kule(0.12, '#e8c4a0', 0, 0.6, 0.09, 0, 0, 0, 1, 1);
        b.kule(0.045, '#d98a72', 0, 0.59, 0.22);
        for (const s of [-1, 1]) b.kule(0.024, '#20182a', s * 0.05, 0.635, 0.19);
        kule(b, 0.11, ['#d8d2c2', '#ffffff'], 0, 0.47, 0.13, 0, 0, 0, [0.9, 1.3, 0.6]);
    },
    /* ---------- spor ---------- */
    /** Jord et svin har rotet opp: en grop med en valk rundt. */
    rotet: (b: MykBygg) => {
        kule(b, 0.9, ['#33241d', '#463228'], 0, -0.03, 0, 0, 0, 0, [1, 0.07, 0.75]);
        for (let i = 0; i < 8; i++) {
            const a = i * 0.62 - 0.6;
            kule(
                b,
                0.26 + (i % 3) * 0.06,
                ['#4a352a', '#6b4e3b'],
                Math.sin(a) * 0.95,
                0.05,
                Math.cos(a) * 0.72,
                0,
                i,
                0,
                [1.3, 0.6, 0.9]
            );
        }
    },
    trollspor: () =>
        avtrykk([
            [0, -0.3, 0.42, 0.55],
            [-0.36, 0.42, 0.17, 0.24],
            [0, 0.55, 0.18, 0.26],
            [0.36, 0.42, 0.17, 0.24],
        ]),
    ulvespor: () =>
        avtrykk([
            [0, -0.08, 0.13, 0.11],
            [-0.13, 0.12, 0.05, 0.075],
            [-0.045, 0.19, 0.05, 0.08],
            [0.045, 0.19, 0.05, 0.08],
            [0.13, 0.12, 0.05, 0.075],
        ]),
    folkespor: () =>
        avtrykk([
            [0, 0.1, 0.1, 0.15],
            [0, -0.15, 0.085, 0.09],
        ]),
    /* ---------- de små funnene ---------- */
    gjerde: (b: MykBygg) => {
        // Et gammelt gjerde som har gitt opp. Et rødt skjerf henger igjen.
        for (const [x, r, h] of [
            [-2.4, 0.1, 1.2],
            [-0.8, -0.16, 1.1],
            [0.9, 0.07, 1.25],
            [2.5, 0.5, 0.9],
        ] as const)
            b.boks(0.16, h, 0.14, i2(x), x, h / 2 - 0.08, 0, 0, 0.1, r);
        stang(b, [-2.6, 0.92, 0.1], [-0.7, 0.72, 0.1], 0.055, 0.05, 5, '#8f7a62');
        stang(b, [-2.5, 0.5, 0.1], [1, 0.56, 0.1], 0.05, 0.055, 5, '#7d6a56');
        stang(b, [-0.8, 0.98, 0.1], [1.4, 0.1, 0.3], 0.055, 0.05, 5, '#8f7a62');
        stang(b, [1, 0.92, 0.1], [2.6, 0.62, 0.1], 0.05, 0.05, 5, '#7d6a56');
        for (let i = 0; i < 4; i++)
            b.boks(
                0.13,
                0.2,
                0.03,
                i % 2 ? '#d8433b' : '#b8322f',
                0.98 + i * 0.03,
                0.9 - i * 0.18,
                0.14 + (i % 2) * 0.03,
                0.1,
                0.1 * i,
                0.12
            );
        for (const [x, z] of [
            [-1.7, 0.2],
            [0.2, -0.2],
            [2, 0.15],
        ])
            kule(b, 0.24, MOSE, x, 0.02, z, 0, 0, 0, [1.4, 0.5, 1]);
    },
    varde: (b: MykBygg) => {
        for (const [y, r, s] of [
            [0.14, 0.62, 1],
            [0.42, 0.5, 2],
            [0.68, 0.42, 3],
            [0.92, 0.33, 4],
            [1.14, 0.26, 5],
            [1.32, 0.19, 6],
        ] as const)
            steinen(
                b,
                80 + s,
                Math.sin(s * 2) * 0.05,
                y,
                Math.cos(s * 3) * 0.05,
                [r, r * 0.42, r * 0.86],
                GRAA,
                s < 3 ? 0.6 : 0.2,
                s
            );
        steinen(b, 90, 0.7, 0.05, 0.3, [0.22, 0.15, 0.2], GRAA, 0.5);
    },
    gravhaug: (b: MykBygg) => {
        haug(b, 2.7, 1.15, 2.4);
        // Tuster av gress og noen små blomster på toppen.
        for (let i = 0; i < 46; i++) {
            const v = i * 2.39996,
                r = 0.92 * Math.sqrt((i + 0.5) / 46),
                y = 1.12 * Math.sqrt(1 - r * r) - 0.05,
                x = Math.sin(v) * r * 2.7,
                z = Math.cos(v) * r * 2.4;
            if (z > 1.5 && Math.abs(x) < 0.9) continue;
            if (i % 5 === 2)
                b.kule(
                    0.06,
                    i % 2 ? '#ffe9a8' : '#ff9fc4',
                    x,
                    y + 0.12,
                    z,
                    0,
                    0,
                    0,
                    [1, 0.5, 1],
                    0
                );
            else
                for (const q of [-0.5, 0.1, 0.6])
                    b.kjegle(
                        0.035,
                        0.3,
                        3,
                        i % 2 ? '#a9cf5e' : '#7fae48',
                        x + q * 0.1,
                        y + 0.12,
                        z,
                        q * 0.4,
                        v,
                        q
                    );
        }
        for (let i = 0; i < 7; i++) {
            const a = i * 0.9 + 0.4;
            steinen(
                b,
                100 + i,
                Math.sin(a) * 2.9,
                0.3,
                Math.cos(a) * 2.6,
                [0.3, 0.42 + (i % 3) * 0.24, 0.24],
                GRAA,
                0.6,
                a
            );
        }
        // Inngangen: to steiner og en helle over.
        steinen(b, 110, -0.5, 0.42, 2.15, [0.24, 0.62, 0.3], GRAA, 0.4);
        steinen(b, 111, 0.5, 0.42, 2.15, [0.24, 0.62, 0.3], GRAA, 0.4);
        steinen(b, 112, 0, 1.02, 2.1, [0.86, 0.2, 0.5], GRAA, 0.7);
        b.boks(0.7, 0.86, 0.1, '#17121f', 0, 0.42, 2.12);
    },
    stovel: (b: MykBygg) => {
        b.ror(0.17, 0.14, 0.42, 9, '#6e4630', 0, 0.33, -0.1, 0.12);
        kule(b, 0.17, ['#5a3826', '#8a5d3c'], 0, 0.12, 0.08, 0, 0, 0, [0.95, 0.75, 1.75]);
        b.ror(0.19, 0.18, 0.07, 9, '#a87443', 0, 0.54, -0.13, 0.12);
        b.boks(0.27, 0.05, 0.6, '#2f2230', 0, 0.02, 0.07);
        for (const [x, z] of [
            [0.3, 0.3],
            [0.36, 0.12],
            [-0.28, 0.36],
        ])
            b.ror(0.075, 0.075, 0.025, 8, '#ffcf4a', x, 0.03, z, 0.1);
    },
    reir: (b: MykBygg) => {
        b.ror(0.36, 0.5, 0.85, 9, '#6b4630', 0, 0.4, 0);
        b.ror(0.33, 0.33, 0.04, 9, '#d9b98a', 0, 0.84, 0);
        for (let i = 0; i < 22; i++) {
            const a = i * 0.94,
                r = 0.29 + (i % 3) * 0.035;
            b.ror(
                0.017,
                0.014,
                0.44,
                3,
                i % 3 ? '#8a6a44' : '#b8935a',
                Math.sin(a) * r,
                0.93 + (i % 4) * 0.035,
                Math.cos(a) * r,
                1.4,
                a + 1.571,
                0.2
            );
        }
        for (const [x, z] of [
            [-0.08, 0.05],
            [0.1, 0.06],
            [0.01, -0.1],
        ])
            b.kule(0.085, '#a9dcd6', x, 0.96, z, 0, 0, 0, [1, 1.25, 1], 1);
    },
    bikube: (b: MykBygg) => {
        stang(b, [0, 0, 0], [0.1, 2.3, 0], 0.14, 0.1, 7, '#5b3a28');
        slange(
            b,
            [
                [0.08, 2, 0],
                [0.5, 2.25, 0],
                [1.05, 2.15, 0],
            ],
            0.08,
            0.05,
            '#5b3a28',
            5,
            6
        );
        for (const [y, r] of [
            [1.95, 0.16],
            [1.78, 0.27],
            [1.58, 0.33],
            [1.38, 0.3],
            [1.2, 0.2],
        ])
            b.mal(
                new T.TorusGeometry(r * 0.72, 0.11, 7, 14),
                (_, __, ___, n) => toner('#c98a2e', '#ffd36a', n * 0.5 + 0.5),
                0.85,
                y,
                0,
                1.571
            );
        b.kule(0.24, '#d99a36', 0.85, 1.58, 0, 0, 0, 0, [1, 1.5, 1], 1);
        b.kule(0.07, '#2b1a12', 0.85, 1.36, 0.36);
        kule(b, 0.34, ['#3f7d3c', '#a4cc54'], 0.15, 2.45, 0, 0, 0, 0, [1.6, 0.8, 1.2]);
    },
    rune: (b: MykBygg) => {
        // Ei helle med flat framside, rund i kantene og litt skeiv.
        const f = new T.Shape(
                [
                    [-0.46, -0.1],
                    [-0.54, 0.7],
                    [-0.44, 1.42],
                    [-0.12, 1.78],
                    [0.28, 1.66],
                    [0.5, 1.12],
                    [0.47, -0.1],
                ].map(([x, y]) => new T.Vector2(x, y))
            ),
            g = new T.ExtrudeGeometry(f, {
                depth: 0.26,
                bevelSize: 0.08,
                bevelThickness: 0.08,
                bevelSegments: 2,
            }).translate(0, 0, -0.13);
        b.mal(
            g,
            (x, y, z, n) =>
                toner(
                    n > 0.45 || y < 0.12 + 0.1 * Math.sin(x * 9) ? '#6f9a48' : '#6a6480',
                    n > 0.45 ? '#a2c857' : '#a59cb4',
                    0.45 + 0.35 * Math.sin(x * 5 + y * 3 + z * 6) + n * 0.2
                ),
            0,
            0,
            0,
            -0.05,
            0,
            0.03
        );
        // Risset: tre tegn over og tre under. De lyser svakt.
        const rad = (y: number, x: number, strek: [number, number, number, number][]) => {
            for (const [ax, ay, cx, cy] of strek) {
                const dx = cx - ax,
                    dy = cy - ay;
                b.boks(
                    0.045,
                    Math.hypot(dx, dy) + 0.03,
                    0.03,
                    '*#8fe0d8',
                    x + (ax + cx) / 2,
                    y + (ay + cy) / 2,
                    0.222 - (y + (ay + cy) / 2) * 0.05,
                    -0.05,
                    0,
                    -Math.atan2(dx, dy)
                );
            }
        };
        const TEGN: [number, number, number, number][][] = [
            [
                [0, 0, 0, 0.4],
                [0, 0.4, 0.14, 0.29],
                [0.14, 0.29, 0, 0.2],
                [0, 0.2, 0.15, 0],
            ],
            [
                [0, 0, 0, 0.4],
                [0, 0.4, 0.13, 0.27],
                [0, 0.4, -0.13, 0.27],
            ],
            [
                [0, 0, 0, 0.4],
                [0, 0.4, 0.13, 0.3],
                [0, 0.27, 0.13, 0.17],
            ],
        ];
        [-0.29, 0.04, 0.24].forEach((x, i) => {
            rad(0.98, x, TEGN[i]);
            rad(0.44, x, TEGN[(i + 1) % 3]);
        });
        for (let i = 0; i < 5; i++)
            steinen(
                b,
                121 + i,
                Math.sin(i * 1.3) * 0.75,
                0.06,
                Math.cos(i * 1.3) * 0.6,
                [0.2, 0.13, 0.2],
                GRAA,
                0.6,
                i
            );
    },
    garn: (b: MykBygg) => {
        for (const x of [-1.5, 1.5])
            for (const s of [-1, 1])
                stang(b, [x, 0, s * 0.45], [x, 1.75, -s * 0.06], 0.05, 0.04, 5, TRE);
        stang(b, [-1.8, 1.62, 0], [1.8, 1.62, 0], 0.045, 0.045, 5, TREM);
        for (let i = 0; i < 13; i++)
            slange(
                b,
                [
                    [-1.4 + i * 0.235, 1.6, 0],
                    [-1.35 + i * 0.22, 0.9, 0.12],
                    [-1.2 + i * 0.2, 0.25, 0.25],
                ],
                0.012,
                0.012,
                '#d8c8a0',
                3,
                3
            );
        for (let i = 1; i < 6; i++)
            slange(
                b,
                [
                    [-1.4, 1.6 - i * 0.24, 0.02 * i],
                    [0, 1.5 - i * 0.25, 0.05 * i],
                    [1.4, 1.6 - i * 0.24, 0.02 * i],
                ],
                0.012,
                0.012,
                '#d8c8a0',
                5,
                3
            );
        for (const x of [-0.8, 0.1, 0.9])
            kule(b, 0.13, ['#6f9fb4', '#e0f0f4'], x, 1.35, 0.06, 0, 0, 0, [0.4, 2, 0.8]);
        for (let i = 0; i < 6; i++)
            b.kule(0.07, i % 2 ? '#d8433b' : '#f0dcae', -1.2 + i * 0.48, 0.22, 0.26);
    },
    hjul: (b: MykBygg) => {
        b.mal(
            new T.TorusGeometry(0.72, 0.07, 6, 18),
            (x, y) => toner(TREM, '#a87443', 0.5 + 0.3 * Math.sin(x * 7 + y * 5)),
            0,
            0.68,
            0,
            -0.32
        );
        for (let i = 0; i < 7; i++)
            b.boks(
                0.055,
                0.68,
                0.05,
                TRE,
                Math.sin(i * 0.898) * 0.36,
                0.68 + Math.cos(i * 0.898) * 0.34,
                -Math.cos(i * 0.898) * 0.11,
                -0.32,
                0,
                -i * 0.898
            );
        b.ror(0.13, 0.13, 0.2, 8, TREM, 0, 0.68, 0, 1.25);
        for (let i = 0; i < 4; i++)
            b.boks(
                1.3 - i * 0.2,
                0.06,
                0.2,
                i % 2 ? TRE : '#8f7a62',
                0.7 + i * 0.2,
                0.05 + i * 0.04,
                0.55 - i * 0.24,
                0.06 * i,
                0.5 + i * 0.5,
                0.05
            );
        kule(b, 0.22, MOSE, -0.6, 0.02, 0.3, 0, 0, 0, [1.6, 0.5, 1]);
    },
    soppring: (b: MykBygg) => {
        for (let i = 0; i < 13; i++) {
            const a = i * 0.4833,
                r = 1.5 + Math.sin(i * 5) * 0.12,
                h = 0.16 + ((i * 7) % 5) * 0.045,
                [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
            b.ror(0.035, 0.05, h, 6, '#f4ead4', x, h / 2, z);
            b.mal(
                new T.SphereGeometry(0.13 + (i % 3) * 0.03, 8, 4, 0, 6.29, 0, 1.6),
                (_, __, ___, n) => toner('#b8322f', '#f0604a', n * 0.5 + 0.4),
                x,
                h - 0.02,
                z
            );
            for (let k = 0; k < 4; k++)
                b.kule(
                    0.022,
                    '#fff6e8',
                    x + Math.sin(k * 1.7) * 0.075,
                    h + 0.085,
                    z + Math.cos(k * 1.7) * 0.075,
                    0,
                    0,
                    0,
                    1,
                    0
                );
        }
    },
    flaske: (b: MykBygg) => {
        b.mal(
            new T.CapsuleGeometry(0.13, 0.3, 4, 10),
            (_, __, ___, n) => toner('#3f8f7a', '#b8ffe0', n * 0.5 + 0.4),
            0,
            0.13,
            0,
            1.4,
            0.6
        );
        b.ror(0.05, 0.06, 0.18, 7, '#8fe0c9', 0.2, 0.18, 0.28, 1.4, 0.6);
        b.ror(0.045, 0.045, 0.07, 6, '#a87443', 0.27, 0.19, 0.37, 1.4, 0.6);
        b.ror(0.05, 0.05, 0.26, 6, '#fff6d8', 0, 0.14, 0, 1.4, 0.6);
    },
    skremsel: (b: MykBygg) => {
        stang(b, [0, 0, 0], [0, 1.9, 0], 0.06, 0.05, 5, TRE);
        stang(b, [-0.85, 1.35, 0], [0.85, 1.42, 0], 0.045, 0.045, 5, TRE);
        b.mal(
            new T.CylinderGeometry(0.26, 0.42, 0.85, 9, 2, true),
            (x, y) => toner('#7a4a5c', '#b8708a', 0.5 + 0.4 * Math.sin(y * 9 + x * 4)),
            0,
            1.05,
            0
        );
        for (const s of [-1, 1])
            for (let i = 0; i < 4; i++)
                b.ror(0.012, 0.012, 0.3, 3, '#e8c96a', s * 0.88, 1.36, 0, 0.4 * i, i, s * 1.3);
        kule(b, 0.24, ['#c9a25c', '#f0d79a'], 0, 1.78, 0);
        for (const s of [-1, 1]) b.kule(0.05, '#2b2230', s * 0.09, 1.82, 0.21);
        b.boks(0.2, 0.025, 0.03, '#2b2230', 0, 1.69, 0.225);
        b.ror(0.42, 0.42, 0.03, 12, '#6b4630', 0, 1.95, 0, 0.1);
        b.ror(0.2, 0.26, 0.26, 10, '#7a5236', 0, 2.08, -0.02, 0.1);
    },
    oksestubbe: (b: MykBygg) => {
        b.ror(0.5, 0.62, 0.62, 10, '#6b4630', 0, 0.28, 0);
        b.ror(0.47, 0.47, 0.03, 10, '#e0bd8a', 0, 0.6, 0);
        b.mal(
            new T.TorusGeometry(0.26, 0.02, 4, 14),
            () => toner('#b8935a', '#b8935a', 0.5),
            0,
            0.62,
            0,
            1.571
        );
        stang(b, [0.02, 0.72, 0.02], [0.62, 1.42, 0.12], 0.04, 0.045, 6, '#a87443');
        b.boks(0.1, 0.36, 0.3, '#aab4c8', -0.02, 0.72, 0, 0, 0.2, -0.7);
        for (let i = 0; i < 6; i++)
            b.boks(
                0.5,
                0.13,
                0.13,
                i % 2 ? '#c79a63' : '#8a5d3c',
                1 + (i % 3) * 0.12,
                0.08 + (i > 2 ? 0.13 : 0),
                0.4 + (i % 3) * 0.17,
                0,
                0.9 + i * 0.2
            );
    },
    snare: (b: MykBygg) => {
        stang(b, [0, 0, 0], [0.25, 1.15, 0], 0.06, 0.03, 5, TRE);
        slange(
            b,
            [
                [0.25, 1.15, 0],
                [0.55, 1.05, 0.05],
                [0.7, 0.5, 0.12],
            ],
            0.02,
            0.015,
            '#e8c98a',
            5,
            4
        );
        for (const [x, z] of [
            [-0.3, 0.2],
            [0.4, -0.4],
        ])
            kule(b, 0.26, ['#3f7d3c', '#a4cc54'], x, 0.1, z, 0, 0, 0, [1.2, 0.8, 1]);
    },
    alter: (b: MykBygg) => {
        steinen(b, 130, 0, 0.3, 0, [0.7, 0.34, 0.5], GRAA, 0.5);
        steinen(b, 131, 0, 0.66, 0, [0.85, 0.12, 0.6], '#a9a2b4', 0.2);
        for (const [x, z, h] of [
            [-0.4, 0.1, 0.3],
            [-0.1, -0.12, 0.42],
            [0.25, 0.14, 0.24],
            [0.46, -0.1, 0.34],
        ])
            b.ror(0.055, 0.065, h, 7, '#fff2d6', x, 0.76 + h / 2, z);
        for (let i = 0; i < 6; i++)
            b.kule(0.06, ['#f29ac0', '#ffe26a', '#a9c8ff'][i % 3], -0.5 + i * 0.2, 0.8, 0.36);
    },
    mynt: (b: MykBygg) => {
        b.ror(0.22, 0.22, 0.05, 12, '#ffcf4a');
        b.ror(0.15, 0.15, 0.07, 10, '#e8a33a');
    },
    lossekk: (b: MykBygg) => {
        kule(b, 0.34, ['#8a6a44', '#c9a878'], 0, 0.27, 0, 0, 0, 0, [1.1, 0.85, 0.95]);
        kule(b, 0.13, ['#8a6a44', '#c9a878'], 0.1, 0.6, 0);
        b.mal(
            new T.TorusGeometry(0.1, 0.03, 5, 10),
            () => toner('#b8503f', '#b8503f', 0.5),
            0.08,
            0.52,
            0,
            1.5
        );
    },
};
const i2 = (x: number) => (Math.floor(Math.abs(x) * 3) % 2 ? '#8f7a62' : '#7a6752');
export type Rekvisitt = keyof typeof FORMER;
export const REKVISITTER = Object.keys(FORMER) as Rekvisitt[];
const SPOR = new Set<Rekvisitt>(['trollspor', 'ulvespor', 'folkespor']);

export const rekvisittform = (navn: Rekvisitt) => {
    fro(navn.length * 31 + navn.charCodeAt(1));
    const f = FORMER[navn] as (b: MykBygg) => T.BufferGeometry | MykBygg | void,
        b = myk(),
        ut = f(b);
    return ut instanceof T.BufferGeometry ? ut : (ut ?? b).geo(0.1);
};

/** Alle tingene som ligger framme akkurat nå. Legges ut på nytt i hvert bilde. */
export class Rekvisitter {
    private til: T.Object3D;
    private mat = stoff();
    private spormat: T.MeshLambertMaterial;
    private m = new Map<Rekvisitt, Mange>();
    constructor(til: T.Object3D) {
        this.til = til;
        this.spormat = stoff({
            transparent: true,
            opacity: 0.5,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -4,
            polygonOffsetUnits: -14,
        });
    }
    tom() {
        for (const m of this.m.values()) m.tom();
    }
    legg(
        navn: Rekvisitt,
        x: number,
        y: number,
        z: number,
        r = 0,
        s: number | [number, number, number] = 1,
        rx = 0,
        rz = 0,
        farge?: T.Color
    ) {
        (this.m.get(navn) ?? this.lag(navn)).legg(x, y, z, r, s, rx, rz, farge);
    }
    private lag(navn: Rekvisitt) {
        const spor = SPOR.has(navn),
            m = new Mange(
                this.til,
                rekvisittform(navn),
                spor ? 70 : 24,
                spor ? this.spormat : this.mat,
                !spor
            ).hvert();
        if (spor) m.m.renderOrder = 2;
        this.m.set(navn, m);
        return m;
    }
    /** Lager alle på forhånd, én om gangen. */
    *forbered() {
        for (const n of REKVISITTER) if (!this.m.has(n)) yield void this.lag(n).ferdig();
    }
    ferdig() {
        for (const m of this.m.values()) m.ferdig();
    }
    dispose() {
        for (const m of this.m.values()) {
            m.m.geometry.dispose();
            m.m.dispose();
        }
        this.mat.dispose();
        this.spormat.dispose();
    }
}
