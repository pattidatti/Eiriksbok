// Åsene: fjellgården til gjeterne. Nederst er husene av stein, og øverst av grått tømmer, med skifer på taket.
// I ysteriet ligger ostene på rad, og banken er en jordkjeller. Rundt ligger steingjerder og skigarder i stedet for
// en palisade, for her er det geitene som skal holdes inne.

import { fro, ny, tilf, type Bygg } from '../bygg';
import { ball, dreid, ring, slange, stang, toy } from '../former';
import { K, dor, lanterne, vindu } from '../hus';
import { GRAA, Tegner, antall, en, laft, skraatak, stein, utenMose, type Modell } from './deler';

const TOMMER = ['#a39a92', '#8f867f', '#b3aaa0', '#7f7670'] as const,
    MUR = ['#b0a9a2', '#9d968f', '#c2bbb2', '#8b8580'],
    SKIFER = ['#5f6b80', '#6d7990', '#54607a', '#7c88a0'],
    BORD = '#7a5a42',
    MORK = '#4a3a33',
    ROD = '#a8432f',
    OST = ['#f2cf6a', '#e8b94e', '#f7dd92'],
    GRESS = ['#7ba34a', '#6a9140', '#91b85c'];
/** Et tak av skiferheller som ligger over hverandre som skjell. */
const skifertak = (
    b: Bygg,
    o: { l: number; b: number; h: number; y: number; x?: number; z?: number; ry?: number }
) =>
    skraatak(
        b,
        {
            ...o,
            lag: [
                [0.14, MORK, 0],
                [0.12, SKIFER[0], 0.08],
            ],
        },
        (d, p) => {
            const a = Math.atan2(o.h, o.b / 2),
                l = Math.hypot(o.h, o.b / 2),
                rader = antall(Math.round(l / 0.55), 0);
            for (const s of [-1, 1])
                for (let r = 0; r < rader; r++) {
                    const n = Math.round(o.l / 0.85);
                    for (let i = 0; i < n; i++) {
                        const q = p(
                            ((i + 0.5 + (r % 2) * 0.35) / n - 0.55) * o.l * 0.97,
                            (r + 0.55) / rader,
                            s
                        );
                        d.boks(
                            0.8 + tilf() * 0.12,
                            0.07,
                            0.66,
                            en(SKIFER),
                            q[0],
                            q[1] + 0.02 + tilf() * 0.03,
                            q[2],
                            s * (a - 0.06)
                        );
                    }
                }
            // Mønet: runde steiner som holder alt på plass når det blåser.
            for (let i = 0; i < antall(Math.round(o.l / 0.7), 0); i++) {
                const q = p(-o.l / 2 + 0.4 + i * 0.7, 0, 1);
                d.stein(0.24 + tilf() * 0.1, en(MUR), q[0], q[1] + 0.06, 0, i, tilf() * 3);
            }
            for (const e of [-1, 1])
                for (const s of [-1, 1]) {
                    const u = p(e * (o.l / 2 + 0.03), -0.03, s),
                        v = p(e * (o.l / 2 + 0.03), 1.05, s);
                    stang(
                        d,
                        [u[0], u[1] - 0.1, u[2]],
                        [v[0], v[1] - 0.1, v[2]],
                        0.13,
                        0.13,
                        BORD,
                        4
                    );
                }
        }
    );
/** Et geitehorn i hver ende av mønet. */
const horn = (b: Bygg, x: number, y: number, z: number, s: number, st = 1) => {
    for (const e of [-1, 1])
        slange(
            b,
            [
                [x, y, z + e * 0.08],
                [x + s * 0.25 * st, y + 0.6 * st, z + e * 0.4 * st],
                [x + s * 0.1 * st, y + 1.15 * st, z + e * 0.75 * st],
                [x - s * 0.3 * st, y + 1.3 * st, z + e * 0.85 * st],
            ],
            0.15 * st,
            0.03,
            '#e8dcc6',
            antall(8, 4),
            6
        );
};
const pipa = (b: Bygg, x: number, y: number, z: number, h: number) => {
    stein(b, 0.9, h, 0.9, x, y, z, MUR);
    b.boks(1.15, 0.16, 1.15, SKIFER[1], x, y + h + 0.05, z);
};
/** Setra: det store huset midt på nordsida, der alle spiser. */
const seter = () => {
    fro(711);
    const b = ny(),
        l = 11.5,
        br = 6;
    stein(b, l + 0.5, 1.75, br + 0.5, 0, -0.2, 0, MUR);
    laft(b, l, br, 1.9, 1.5, TOMMER);
    b.gavl(l - 0.1, br, 2.8, BORD, 0, 3.35, 0);
    skifertak(b, { l: l + 1.6, b: br + 2, h: 3.4, y: 3 });
    for (const s of [-1, 1]) {
        horn(b, s * (l / 2 + 0.75), 6.45, 0, s, 1.1);
        vindu(b, s * 3.6, 2.6, br / 2 + 0.2, 0, 0.8, 0.8, { kasse: true });
        vindu(b, s * (l / 2 + 0.2), 2.6, 0, (s * Math.PI) / 2, 0.8, 0.8);
        lanterne(b, s * 1.35, 2.9, br / 2 + 0.35, 0);
    }
    // Trappa av heller opp til døra, og et lite tak over.
    b.boks(3, 0.24, 1.5, SKIFER[1], 0, 0.1, br / 2 + 1);
    b.boks(2.4, 0.24, 0.8, SKIFER[3], 0, 0.32, br / 2 + 0.66);
    dor(b, 0, 0.42, br / 2 + 0.3, 0, 1.6, 2.1, ROD);
    skifertak(b, { l: 2.9, b: 3, h: 1.2, y: 3, z: br / 2 + 0.6, ry: Math.PI / 2 });
    for (const s of [-1, 1])
        stang(b, [s * 1.3, 0, br / 2 + 1.8], [s * 1.3, 3, br / 2 + 1.8], 0.13, 0.11, TOMMER[1], 7);
    pipa(b, -3, 4.2, -1.1, 3.6);
    // Bjellene til geitene på rad under taket.
    if (K.fin)
        for (let i = 0; i < 7; i++) {
            const x = -5 + i * 0.42;
            dreid(
                b,
                [
                    [0.13, 0],
                    [0.1, 0.16],
                    [0.04, 0.24],
                ],
                8,
                i % 3 ? '#c9954a' : '#a9744a',
                x,
                1.85 - (i % 2) * 0.08,
                br / 2 + 0.52
            );
        }
    return utenMose(b, 0.22);
};
/** Et lite hus: stein nede, tømmer oppe. */
const hytte = () => {
    fro(712);
    const b = ny(),
        l = 5.2,
        br = 4.4;
    stein(b, l + 0.4, 1.4, br + 0.4, 0, -0.25, 0, MUR);
    laft(b, l, br, 1.5, 1.1, TOMMER);
    b.gavl(l - 0.1, br, 2.2, BORD, 0, 2.55, 0);
    skifertak(b, { l: l + 1.3, b: br + 1.5, h: 2.7, y: 2.25 });
    horn(b, l / 2 + 0.6, 5, 0, 1, 0.7);
    dor(b, -0.9, 0.12, br / 2 + 0.24, 0, 1.1, 1.95, '#3f6f8f');
    vindu(b, 1.25, 1.95, br / 2 + 0.2, 0, 0.7, 0.7, { kasse: true });
    vindu(b, l / 2 + 0.2, 2, 0, Math.PI / 2, 0.65, 0.65);
    vindu(b, -l / 2 - 0.2, 2, 0, -Math.PI / 2, 0.65, 0.65);
    lanterne(b, 0.1, 2.35, br / 2 + 0.28, 0);
    pipa(b, 1.4, 3.1, -0.9, 2.7);
    b.boks(1.7, 0.2, 0.9, SKIFER[2], -0.9, 0.03, br / 2 + 0.75);
    return utenMose(b, 0.22);
};
/** Et åpent skur: to murer og fire stolper med tak over. */
const skur = (b: Bygg, l: number, br: number) => {
    b.boks(l + 0.2, 0.16, br + 0.2, SKIFER[1], 0, 0.02, 0);
    stein(b, l, 2, 0.5, 0, 0, -br / 2 + 0.25, MUR);
    for (const s of [-1, 1]) {
        stein(b, 0.5, 1.1, br * 0.62, s * (l / 2 - 0.25), 0, -br * 0.14, MUR);
        stang(
            b,
            [s * (l / 2 - 0.25), 0, br / 2 - 0.3],
            [s * (l / 2 - 0.25), 2.9, br / 2 - 0.3],
            0.17,
            0.14,
            TOMMER[1],
            8
        );
        stang(
            b,
            [s * (l / 2 - 0.25), 1.9, -br / 2 + 0.3],
            [s * (l / 2 - 0.25), 2.9, -br / 2 + 0.3],
            0.17,
            0.14,
            TOMMER[1],
            8
        );
        stang(
            b,
            [s * (l / 2 - 0.25), 2.1, br / 2 - 0.3],
            [s * (l / 2 - 1), 2.85, br / 2 - 0.3],
            0.09,
            0.09,
            TOMMER[2],
            5
        );
    }
    skifertak(b, { l: l + 1.2, b: br + 1.4, h: 1.9, y: 2.75 });
    lanterne(b, l / 2 - 0.25, 2.3, br / 2 - 0.1, 0);
};
const ost = (b: Bygg, x: number, y: number, z: number, r = 0.3, opp = false) =>
    dreid(
        b,
        [
            [r * 0.92, 0],
            [r, r * 0.25],
            [r * 0.94, r * 0.62],
            [0, r * 0.66],
        ],
        antall(12, 7),
        en(OST),
        x,
        y,
        z,
        opp ? Math.PI / 2 - 0.12 : 0
    );
/** Ysteriet: ostene ligger i hyller bak disken, og en stor kjele henger på siden. */
const ysteri = () => {
    fro(713);
    const b = ny(),
        l = 7.4;
    skur(b, l, 4.6);
    for (const y of [0.75, 1.5, 2.2]) {
        b.boks(l - 1.2, 0.1, 0.62, BORD, 0, y, -1.45);
        for (let i = 0; i < antall(8, 5); i++) {
            const x = -l / 2 + 1.1 + (i * (l - 2.2)) / antall(7, 4);
            if (tilf() < 0.88)
                ost(b, x, y + (i % 3 ? 0.06 : 0.36), -1.42, 0.3 + tilf() * 0.05, i % 3 === 0);
        }
    }
    b.boks(4.6, 0.9, 0.7, BORD, 0, 0.5, 1.3).boks(4.9, 0.12, 0.95, '#c9a26b', 0, 1, 1.32);
    ost(b, -1.6, 1.06, 1.35, 0.4);
    ost(b, -0.7, 1.06, 1.3, 0.28);
    ost(b, -0.7, 1.24, 1.3, 0.24);
    // En ost det er tatt et stykke av.
    b.boks(0.34, 0.2, 0.24, '#fff0bd', 1.1, 1.16, 1.36, 0, 0.5);
    ost(b, 1.7, 1.06, 1.3, 0.34);
    dreid(
        b,
        [
            [0.2, 0],
            [0.5, 0.15],
            [0.56, 0.5],
            [0.5, 0.7],
        ],
        antall(14, 8),
        '#c9783f',
        l / 2 + 0.95,
        0.45,
        0.2
    );
    dreid(
        b,
        [
            [0.47, 0],
            [0, 0.02],
        ],
        antall(14, 8),
        '#fffaf0',
        l / 2 + 0.95,
        1.05,
        0.2
    );
    for (let i = 0; i < 3; i++) {
        const a = i * 2.1;
        stang(
            b,
            [l / 2 + 0.95 + Math.sin(a) * 0.75, 0, 0.2 + Math.cos(a) * 0.75],
            [l / 2 + 0.95, 2.1, 0.2],
            0.05,
            0.05,
            TOMMER[1],
            5
        );
    }
    return utenMose(b, 0.2);
};
const verksted = () => {
    fro(714);
    const b = ny();
    skur(b, 6, 4.4);
    for (let i = 0; i < 5; i++)
        stang(
            b,
            [-2 + i * 0.3, 0.1, -1.4],
            [-2.1 + i * 0.32, 2.3, -1.85],
            0.05,
            0.05,
            en(TOMMER),
            5
        );
    return utenMose(b, 0.2);
};
/** Jordkjelleren der banken er: en haug med gress, og ei tykk dør av eik inn i den. */
const kjeller = () => {
    fro(715);
    const b = ny();
    ball(
        b,
        3.1,
        (_x, y) => (y > 1.9 ? GRESS[2] : y > 0.9 ? GRESS[0] : GRESS[1]),
        0,
        -0.35,
        -1.2,
        0,
        0,
        0,
        [1.2, 0.92, 1],
        2
    );
    stein(b, 3.6, 2.5, 0.9, 0, -0.1, 1.35, MUR);
    stein(b, 1, 1.7, 0.8, -2.2, -0.1, 1.5, MUR);
    stein(b, 1, 1.7, 0.8, 2.2, -0.1, 1.5, MUR);
    b.boks(2.3, 0.35, 0.5, SKIFER[1], 0, 2.25, 1.7);
    dor(b, 0, 0, 1.82, 0, 1.5, 2, '#8a5a35');
    for (const y of [0.55, 1.45]) b.boks(1.35, 0.13, 0.08, '#4a4652', 0, y, 1.96);
    ring(b, 0.15, 0.035, '#e0b04a', Math.PI * 2, 10, 0.4, 1, 2.05);
    lanterne(b, 1.35, 1.9, 1.8, 0);
    for (let i = 0; i < antall(60, 0); i++) {
        const a = tilf() * 6.28,
            u = tilf() ** 0.6;
        b.kjegle(
            0.08,
            0.24 + tilf() * 0.24,
            3,
            en(GRESS),
            Math.sin(a) * u * 3.3,
            2.6 * Math.sqrt(1 - u * u * 0.86) - 0.15,
            -1.2 + Math.cos(a) * u * 2.5 * (a > 5 || a < 1.3 ? 0.6 : 1),
            tilf() * 0.4,
            tilf() * 6
        );
        if (i % 8 === 0)
            ball(
                b,
                0.08,
                en(['#ffffff', '#f7c9dc', '#ffe07a']),
                Math.sin(a) * u * 3.2,
                2.62 * Math.sqrt(1 - u * u * 0.86) + 0.1,
                -1.2 + Math.cos(a) * u * 2.2,
                0,
                0,
                0,
                1,
                0
            );
    }
    return b.geo(0.24);
};
/** Ei hesje med høy til tørk. */
const hesje = () => {
    fro(716);
    const b = ny();
    for (const x of [-2.6, 0, 2.6]) stang(b, [x, -0.2, 0], [x, 2.1, 0], 0.09, 0.07, TOMMER[1], 6);
    for (const y of [0.65, 1.25, 1.85]) {
        stang(b, [-2.9, y, 0], [2.9, y, 0], 0.05, 0.05, TOMMER[2], 5);
        for (const s of [1, -1])
            toy(
                b,
                antall(14, 6),
                antall(4, 2),
                (u, v) => {
                    const w = s > 0 ? u : 1 - u;
                    return [
                        (w - 0.5) * 5.5,
                        y + 0.12 - v * (0.62 + 0.09 * Math.sin(w * 31)),
                        s * (0.07 + 0.17 * Math.sin(v * 2.6)) * (1 + 0.25 * Math.sin(w * 23)),
                    ];
                },
                (x) => (Math.sin(x * 9) > 0 ? '#cdb85c' : '#b9a94e')
            );
    }
    return utenMose(b, 0.2);
};
/** Et stykke steingjerde, 3,6 meter langt. Det går langs x. */
const mur = () => {
    fro(717);
    const b = ny();
    b.boks(3.5, 0.7, 0.42, MUR[3], 0, 0.3, 0);
    for (let r = 0; r < 3; r++)
        for (let i = 0; i < antall(8, 5); i++) {
            const n = antall(7, 4);
            b.stein(
                0.3 + tilf() * 0.09,
                en(MUR),
                -1.75 + ((i + (r % 2) * 0.5) * 3.5) / n,
                0.12 + r * 0.33,
                (tilf() - 0.5) * 0.16,
                tilf() * 3,
                i + r
            );
        }
    for (let i = 0; i < antall(5, 0); i++)
        b.kjegle(0.09, 0.3, 3, en(GRESS), -1.6 + i * 0.8, 1.05, 0, 0.2, i);
    return b.geo(0.24);
};
/** Skigard: skrå staur mellom par av stolper. 3,6 meter langs x. */
const skigard = () => {
    fro(718);
    const b = ny();
    for (const x of [-1.6, 0, 1.6])
        for (const s of [-1, 1])
            stang(b, [x, -0.3, s * 0.13], [x + 0.03, 1.5, s * 0.1], 0.06, 0.045, TOMMER[1], 5);
    for (let i = 0; i < antall(7, 4); i++) {
        const u = -2.5 + (i * 3.7) / antall(7, 4);
        stang(b, [u, 0.05, 0], [u + 2.1, 1.35, (tilf() - 0.5) * 0.1], 0.065, 0.045, en(TOMMER), 5);
    }
    return utenMose(b, 0.2);
};
/** Porten ved veien: to steinsøyler med hver sin lykt, og en bue av geitehorn over. */
const port = () => {
    fro(719);
    const b = ny();
    for (const s of [-1, 1]) {
        stein(b, 1.2, 2.9, 1.2, s * 3.7, -0.2, 0, MUR);
        b.boks(1.5, 0.22, 1.5, SKIFER[1], s * 3.7, 2.8, 0);
        // En liten varde på toppen av hver.
        for (let i = 0; i < 4; i++)
            b.stein(0.42 - i * 0.08, en(MUR), s * 3.7, 3.05 + i * 0.36, 0, i, i * 2);
        slange(
            b,
            [
                [s * 3.6, 2.9, 0],
                [s * 3.2, 4.6, 0],
                [s * 1.8, 5.5, 0],
                [s * 0.15, 5.3, 0],
            ],
            0.24,
            0.05,
            '#e8dcc6',
            antall(12, 6),
            7
        );
        lanterne(b, s * 3.05, 2.5, 0.2, 0);
    }
    dreid(
        b,
        [
            [0.36, 0],
            [0.3, 0.3],
            [0.14, 0.58],
        ],
        antall(12, 7),
        '#d8a04a',
        0,
        4.45,
        0
    );
    ball(b, 0.1, '#8a5a35', 0, 4.42, 0, 0, 0, 0, 1, 1);
    stang(b, [0, 5, 0], [0, 5.3, 0], 0.03, 0.03, MORK, 4);
    return utenMose(b, 0.2);
};
/** Vanntrauet til geitene, uthult av en stokk. */
const trau = () => {
    fro(720);
    const b = ny();
    b.fas(0.1)
        .boks(3, 0.62, 0.95, TOMMER[1], 0, 0.42, 0)
        .fas(0)
        .boks(2.6, 0.06, 0.6, '#7fc4dc', 0, 0.72, 0);
    for (const s of [-1, 1]) b.stein(0.42, GRAA[0], s * 1, 0.05, 0, s, 1);
    stang(b, [-1.7, 0, -0.5], [-1.7, 1.7, -0.5], 0.1, 0.09, TOMMER[0], 6);
    stang(b, [-1.7, 1.45, -0.6], [-1.2, 1.25, 0.1], 0.07, 0.06, TOMMER[2], 6);
    return utenMose(b, 0.2);
};
const vegg = (l: number, b: number, h: number): [number, number, number, number, number] => [
    0,
    0,
    l / 2,
    b / 2,
    h,
];
export const modeller: Record<string, Modell> = {
    aas_seter: {
        lag: seter,
        vegger: [vegg(12.2, 6.6, 3.6), [-1.3, 4.8, 0.15, 0.15, 3], [1.3, 4.8, 0.15, 0.15, 3]],
        lykter: [
            [-1.35, 2.7, 3.7],
            [1.35, 2.7, 3.7],
        ],
        pipe: [-3, 8, -1.1],
        tak: { l: 13.1, b: 8, h: 3.4, y: 3.25 },
    },
    aas_hytte: {
        lag: hytte,
        vegger: [vegg(5.7, 4.9, 2.7)],
        lykter: [[0.1, 2.2, 2.8]],
        pipe: [1.4, 6, -0.9],
        tak: { l: 6.5, b: 5.9, h: 2.7, y: 2.5 },
    },
    aas_ysteri: {
        lag: ysteri,
        vegger: [
            [0, -1.7, 3.7, 0.7, 2.8],
            [-3.45, -0.4, 0.3, 1.5, 1.3],
            [3.45, -0.4, 0.3, 1.5, 1.3],
            [0, 1.3, 2.4, 0.45, 1.1],
            [-3.45, 2, 0.2, 0.2, 2.8],
            [3.45, 2, 0.2, 0.2, 2.8],
            [4.65, 0.2, 0.55, 0.55, 1.2],
        ],
        lykter: [[3.45, 2.1, 2.4]],
        tak: { l: 8.6, b: 6, h: 1.9, y: 3 },
    },
    aas_verksted: {
        lag: verksted,
        vegger: [
            [0, -1.95, 3, 0.3, 2.8],
            [-2.75, -0.4, 0.3, 1.4, 1.3],
            [2.75, -0.4, 0.3, 1.4, 1.3],
            [-2.75, 1.9, 0.2, 0.2, 2.8],
            [2.75, 1.9, 0.2, 0.2, 2.8],
        ],
        lykter: [[2.75, 2.1, 2.3]],
        tak: { l: 7.2, b: 5.8, h: 1.9, y: 3 },
    },
    aas_kjeller: {
        lag: kjeller,
        vegger: [
            [0, -1.2, 3, 2.2, 2.2],
            [0, 1.4, 2.7, 0.45, 2.4],
        ],
        lykter: [[1.35, 1.7, 2.2]],
    },
    aas_hesje: { lag: hesje, vegger: [[0, 0, 2.8, 0.3, 2]] },
    aas_mur: { lag: mur, vegger: [[0, 0, 1.8, 0.3, 1.05]] },
    aas_skigard: { lag: skigard, vegger: [[0, 0, 1.8, 0.15, 1.3]] },
    aas_port: {
        lag: port,
        vegger: [
            [-3.7, 0, 0.6, 0.6, 4],
            [3.7, 0, 0.6, 0.6, 4],
        ],
        lykter: [
            [-3.05, 2.3, 0.45],
            [3.05, 2.3, 0.45],
        ],
    },
    aas_trau: { lag: trau, vegger: [[0, 0, 1.5, 0.5, 0.8]] },
};
export const tegn = (t: Tegner) => {
    t.baal(0, 0, [0, 3.5, -2.2], 1);
    t.bygg('aas_seter', -3.5, -18, 0.16);
    t.bygg('aas_ysteri', 13.5, -14.5, -0.72);
    t.bruk('marked', 13.5, -14.5, -0.72, {
        fram: 3.8,
        folk: [0, 0.2],
        skilt: ['mast', 0, 1.6, 4.9],
    });
    t.bygg('aas_kjeller', -17, -11.5, 0.95);
    t.bruk('bank', -17, -11.5, 0.95, {
        innebygd: true,
        fram: 3.6,
        folk: [-2.1, 2.9],
        skilt: ['stolpe', 3.4, 2.4, 3.3, -1],
    });
    const v = t.bygg('aas_verksted', 13, 15, -2.45);
    t.bruk('arbeidsbenk', ...v(0, -0.4), -2.45, {
        fram: 2.4,
        folk: [-1.9, 3.6],
        skilt: ['tak', 0, 2.8, 4.6],
    });
    t.bruk('gryte', -12, 11.5, 2.3, { folk: [-1.5, 0.2], skilt: ['stolpe', 1.8, -1.6, 3.3, -1] });
    t.sett('langbord', -16.6, 15.4, 2.3);
    t.folk('sitte', -17.2, 16.1, 2.3);
    t.bruk('skyss', 17, 4.6, -1.9, { folk: [2.4, 1.6], skilt: ['stolpe', -3, 0, 3.3, 1] });
    for (const [x, z, r] of (
        [
            [3, 21.5, 3.04],
            [23, -20, -0.86],
            [-25, 9, 1.9],
            [-20, -22, 0.75],
            [24, 14, -2.1],
            [9, -26, -0.3],
            [-9, 25, 2.8],
            [13, 26, -2.7],
        ] as const
    ).slice(0, 3 + t.hus * 2))
        t.bygg('aas_hytte', x, z, r);
    t.bygg('aas_trau', -21.5, 18.5, 0.7);
    for (const [x, z, r] of [
        [-27, -13, 1.1],
        [21.5, 24, -0.6],
        [1, -28.5, 0.1],
    ])
        t.bygg('aas_hesje', x, z, r);
    for (const [m, x, z, r] of [
        ['ved', 3.6, -21, 0.16],
        ['hoy', -23.5, 24, 1],
        ['tonne', 18.6, -10.6, 0],
        ['tonne', 19.3, -11.6, 0],
        ['sekker', 8.2, 18.6, 0.7],
        ['hoy', 27, -11.5, 1],
    ] as const)
        t.sett(m, x, z, r);
    for (const [x, z] of [
        [-9.5, -7],
        [9.5, 8.6],
        [-8.6, 7.2],
        [9.4, -7.4],
    ])
        if (t.fri(x, z, 2.6)) t.lykt(x, z);
    // Portene, og så stein mot nord og skigard mot sør. Der beitet er, er det åpent for geitene.
    for (const a of t.veier) t.bygg('aas_port', Math.sin(a) * 32, Math.cos(a) * 32, a);
    const D = 34,
        n = 58;
    for (let k = 0; k < n; k++) {
        const a = (k / n) * 2 * Math.PI,
            x = Math.sin(a) * D,
            z = Math.cos(a) * D;
        if (!t.fri(x, z, 6.2) || Math.hypot(x + 27, z - 21) < 11) continue;
        // Mot fjellet er det mur, og stien opp til Storvarden går gjennom en åpning.
        if (Math.hypot(x + 17, z + 29) < 3.4) continue;
        t.bygg(z < 6 ? 'aas_mur' : 'aas_skigard', x, z, a);
    }
    t.vakter(31.5, 5.6);
    t.flagg(6.6, 6.2, ['#a8432f', '#fff4dc']);
};
