// De seks på øya der alle begynner. Hver har sin farge, så eleven kjenner dem igjen langt unna: Tora i rust,
// Ask i grønt, Runa i sjøblått, Nils i gul oljehyre, Sverre i hjelm og Vilja i mørk kapteinsfrakk.
//
// Hjelperne kommer fra roller.ts, som legger disse inn i den store lista. Ingen andre henter denne fila.

import type { Bygg } from './bygg';
import { ball, dreid, lokk, ring, slange, stang, toy } from './former';
import type { Oyrolle } from '../regler/oyprat';
import type { Beskrivelse } from './roller';

export type { Oyrolle };
type V3 = [number, number, number];
export type Drakthjelp = {
    paa: (a: number, y: number, ut?: number) => V3;
    forkle: (b: Bygg, f: string, kant: string, smekk?: number) => void;
    skaut: (
        b: Bygg,
        f: string,
        prikk: string | null,
        ned: number,
        vipp: number,
        f2?: string
    ) => void;
    bart: (b: Bygg, f: string, f2: string, vid?: number) => void;
    fjaer: (b: Bygg, p: V3[], bred: number, f: string, f2: string) => void;
};
const LAER = '#7a5136',
    LAER2 = '#5c3b28',
    GULL = '#f2c04e',
    TRE = '#b07a49',
    STAAL = '#c3cbdc';

/** Et tykt skjerf i halsen, med en snipp foran. */
const skjerf = (b: Bygg, f: string, f2: string, snipp = 0.24) => {
    ring(b, 0.12, 0.05, f, Math.PI * 2, 13, 0, 0.64, 0.012, Math.PI / 2, 0, 0, [1.08, 1, 1]);
    for (const s of [0, 1])
        lokk(
            b,
            0.055 - s * 0.01,
            snipp - s * 0.05,
            s ? f2 : f,
            0.07 + s * 0.05,
            0.6,
            0.17,
            3,
            0,
            0.2 + s * 0.25,
            [1, 1, 0.5]
        );
};
/** Kurv med hank, flettet i to farger. */
const kurv = (b: Bygg, x: number, y: number, z: number, s = 1) => {
    dreid(
        b,
        [
            [0, -0.15 * s],
            [0.13 * s, -0.15 * s],
            [0.18 * s, -0.02 * s],
            [0.195 * s, 0],
            [0.17 * s, 0],
        ],
        14,
        (_, h) => (Math.sin(h * 95) > 0 ? '#e0b878' : '#c39452'),
        x,
        y,
        z
    );
    ring(b, 0.186 * s, 0.018 * s, '#b9834a', Math.PI * 2, 16, x, y, z, Math.PI / 2);
    ring(b, 0.172 * s, 0.015 * s, '#a8733e', Math.PI, 12, x, y, z);
};

export const oyroller = (h: Drakthjelp): Record<Oyrolle, Beskrivelse> => ({
    /* Hun som finner deg: varm, blid og værbitt, med skjell i et snøre rundt halsen. */
    tora: {
        kjole: '#cf6a3d',
        bukse: '#6a5644',
        hud: '#f2c39c',
        haar: '#7a3f26',
        hode: 'fletter',
        ansikt: 3,
        hatt: true,
        pose: { vs: -0.12, vu: 0.34, va: -0.9, nikk: 0 },
        deler: {
            hode: (b) => {
                h.skaut(b, '#e9c46a', null, 1.5, -0.62, '#cf6a3d');
                for (const s of [-1, 1])
                    ball(
                        b,
                        0.034,
                        '#f0997a',
                        s * 0.17,
                        0.185,
                        0.212,
                        0,
                        s * 0.6,
                        0,
                        [1, 0.7, 0.3],
                        1
                    );
            },
            bryst: (b) => {
                h.forkle(b, '#f3e3c0', '#d9b98a', 0.2);
                // Skjellene hun finner på stranda.
                for (let i = 0; i < 7; i++) {
                    const a = (i / 6 - 0.5) * 2;
                    ball(
                        b,
                        i === 3 ? 0.036 : 0.025,
                        i === 3 ? '#8fd6d2' : i % 2 ? '#fff6e6' : '#f7c3ae',
                        ...h.paa(a, 0.6 - 0.08 * Math.cos(a * 1.4), 0.03),
                        0,
                        a,
                        0,
                        [1, 1.1, 0.5],
                        1
                    );
                }
            },
        },
    },
    /* Han som eier brua: snekker med lærforkle, stort skjegg og blyant bak øret. */
    ask: {
        kjole: '#5d8f4a',
        bukse: '#5b4a3c',
        hud: '#ecb98f',
        haar: '#6b4128',
        hode: 'skjegg',
        ansikt: 4,
        hatt: true,
        stor: 1.1,
        pose: { nikk: 0 },
        deler: {
            hode: (b) => {
                // En rund lue av ull, brettet opp i kanten.
                dreid(
                    b,
                    [
                        [0.322, -0.01],
                        [0.33, 0.07],
                        [0.3, 0.09],
                        [0.27, 0.17],
                        [0.15, 0.235],
                        [0, 0.25],
                    ],
                    16,
                    (_, y) => (y < 0.5 ? '#c9b48c' : Math.sin(y * 90) > 0 ? '#a5533a' : '#b8613f'),
                    0,
                    0.42,
                    -0.025,
                    -0.2,
                    0,
                    0,
                    [1, 1, 1.1]
                );
                stang(b, [0.285, 0.33, -0.08], [0.27, 0.4, 0.2], 0.017, 0.017, '#f0b838', 6);
                stang(b, [0.27, 0.4, 0.2], [0.267, 0.414, 0.25], 0.016, 0.002, '#e8d8b4', 6);
            },
            bryst: (b) => {
                h.forkle(b, '#a8713f', LAER2, 0.54);
                for (const s of [-1, 1])
                    ball(b, 0.02, GULL, ...h.paa(s * 0.44, 0.51, 0.04), 0, 0, 0, 1, 1);
                // Tommestokken i lomma.
                b.boks(0.035, 0.17, 0.014, '#f0cf7a', ...h.paa(-0.25, 0.1, 0.06), 0, -0.25, 0.1);
            },
        },
    },
    /* Hun som fletter: grått hår i knute, briller, og siv overalt. */
    runa: {
        kjole: '#2f8f8c',
        bukse: '#4a5870',
        hud: '#fbdcc2',
        haar: '#d9d4e0',
        hode: 'hale',
        ansikt: 2,
        stor: 0.97,
        pose: {
            hs: -0.72,
            hr: 0.12,
            hu: -0.12,
            ha: -1.2,
            vs: -0.7,
            vr: -0.14,
            vu: 0.12,
            va: -1.15,
            nikk: 0.1,
        },
        vink: 'nikk',
        deler: {
            hode: (b) => {
                for (const s of [-1, 1])
                    ring(
                        b,
                        0.07,
                        0.009,
                        GULL,
                        Math.PI * 2,
                        14,
                        s * 0.095,
                        0.262,
                        0.252,
                        0,
                        s * 0.3
                    );
                stang(b, [-0.03, 0.272, 0.272], [0.03, 0.272, 0.272], 0.008, 0.008, GULL, 4);
                // Knuten på toppen, med to flettepinner i.
                ball(b, 0.12, '#cfc9d8', 0, 0.6, -0.12, 0, 0, 0, [1.1, 0.85, 1], 2);
                for (const s of [-1, 1])
                    stang(
                        b,
                        [s * 0.17, 0.52, -0.1],
                        [-s * 0.15, 0.72, -0.16],
                        0.012,
                        0.007,
                        TRE,
                        5
                    );
            },
            bryst: (b) => {
                h.forkle(b, '#e9d9a8', '#8fae5a', 0.54);
                // Et knippe siv i beltet.
                for (let i = 0; i < 5; i++)
                    stang(
                        b,
                        h.paa(0.7 + i * 0.05, 0.14, 0.03),
                        h.paa(0.62 + i * 0.13, 0.42 + (i % 2) * 0.05, 0.07),
                        0.011,
                        0.006,
                        i % 2 ? '#8fb656' : '#a9c765',
                        4
                    );
            },
            hoyre: (b) => {
                // Stråene hun trekker gjennom kurven.
                for (let i = 0; i < 4; i++)
                    slange(
                        b,
                        [
                            [0, 0, 0.05],
                            [-0.06 - i * 0.02, 0.14, 0.08 + i * 0.02],
                            [-0.02 + i * 0.04, 0.3 + (i % 2) * 0.05, 0.06],
                        ],
                        0.012,
                        0.005,
                        i % 2 ? '#8fb656' : '#b4cf72',
                        6,
                        4
                    );
            },
            venstre: (b) => kurv(b, -0.12, 0.02, 0.1, 0.95),
        },
    },
    /* Han som fisker: gul oljehyre, sydvest og hvitt skjegg. Han har alltid stanga i vannet. */
    nils: {
        kjole: '#f0bd35',
        bukse: '#41597a',
        hud: '#e8b187',
        haar: '#efebe4',
        hode: 'skjegg',
        ansikt: 1,
        hatt: true,
        pose: { nikk: 0.04 },
        deler: {
            hode: (b) => {
                dreid(
                    b,
                    [
                        [0.3, 0.03],
                        [0.4, -0.05],
                        [0.43, -0.05],
                        [0.33, 0.06],
                        [0.3, 0.15],
                        [0.2, 0.235],
                        [0, 0.26],
                    ],
                    18,
                    (_, y) => (y < 0.47 ? '#e0a526' : '#f4c640'),
                    0,
                    0.42,
                    -0.04,
                    -0.16,
                    0,
                    0,
                    [1, 1, 1.12]
                );
                h.bart(b, '#ffffff', '#efebe4', 1.05);
            },
            bryst: (b) => {
                // Knapper av tre nedover, og ei lomme til kroker.
                for (let i = 0; i < 4; i++)
                    ball(
                        b,
                        0.024,
                        LAER2,
                        ...h.paa(0, 0.52 - i * 0.12, 0.012),
                        0,
                        0,
                        0,
                        [1, 1, 0.5],
                        1
                    );
                toy(
                    b,
                    6,
                    3,
                    (u, v) => h.paa(-0.65 + (u - 0.5) * 0.6, 0.18 - v * 0.15, 0.02),
                    '#d99f24'
                );
                skjerf(b, '#4f7fae', '#6a9ac6', 0.18);
            },
        },
    },
    /* Vakta: hjelm med neseskinn, blått over ringbrynja, spyd i neven og skjoldet på ryggen. */
    sverre: {
        kjole: '#3f66a0',
        bukse: '#4a4660',
        hud: '#d99f72',
        haar: '#d98a3a',
        hode: 'skjegg',
        bygning: 'hogd',
        ansikt: 1,
        hatt: true,
        stor: 1.08,
        pose: { vs: -0.6, vr: -0.1, vu: 0.42, va: -0.95, nikk: 0 },
        deler: {
            hode: (b) => {
                dreid(
                    b,
                    [
                        [0.335, -0.03],
                        [0.345, 0.05],
                        [0.31, 0.06],
                        [0.27, 0.17],
                        [0.14, 0.28],
                        [0.03, 0.33],
                        [0, 0.33],
                    ],
                    18,
                    (_, y) => (y < 0.475 ? GULL : STAAL),
                    0,
                    0.42,
                    -0.02,
                    -0.12,
                    0,
                    0,
                    [1, 1, 1.12]
                );
                b.fas(0.012).boks(0.05, 0.2, 0.03, GULL, 0, 0.345, 0.318, -0.1);
                for (const s of [-1, 1])
                    ball(b, 0.1, STAAL, s * 0.3, 0.27, 0.0, 0, 0, 0, [0.35, 1.3, 1], 1);
            },
            bryst: (b) => {
                // Ringbrynja synes i halsen, og reima til skjoldet går på skrå.
                ring(
                    b,
                    0.13,
                    0.05,
                    '#8d97ad',
                    Math.PI * 2,
                    14,
                    0,
                    0.63,
                    0.01,
                    Math.PI / 2,
                    0,
                    0,
                    [1.1, 1, 0.9]
                );
                slange(
                    b,
                    [
                        [0.17, 0.63, -0.04],
                        h.paa(0.6, 0.55, 0.02),
                        h.paa(-0.05, 0.4, 0.025),
                        h.paa(-0.8, 0.24, 0.03),
                        [-0.22, 0.18, -0.06],
                    ],
                    0.028,
                    0.028,
                    LAER,
                    10,
                    5
                );
                // Skjoldet på ryggen: blått og hvitt, med jernbule.
                dreid(
                    b,
                    [
                        [0, 0.03],
                        [0.09, 0.02],
                        [0.35, 0],
                        [0.37, -0.02],
                        [0.35, -0.035],
                        [0, -0.03],
                    ],
                    20,
                    (x, y, z) =>
                        Math.hypot(x, y - 0.36) > 0.325
                            ? '#8d97ad'
                            : x * (y - 0.36) > 0
                              ? '#3f66a0'
                              : z < -0.32
                                ? '#f3ead2'
                                : '#f3ead2',
                    0,
                    0.36,
                    -0.31,
                    -Math.PI / 2 - 0.08
                );
                ball(b, 0.085, STAAL, 0, 0.36, -0.335, 0, 0, 0, [1, 1, 0.7], 2);
            },
            venstre: (b) => {
                // Spydet hviler på bakken.
                stang(b, [0, -0.62, 0.05], [0, 1.16, 0.02], 0.024, 0.02, TRE, 7);
                lokk(b, 0.06, 0.26, STAAL, 0, 1.16, 0.02, 0, 0, 0, [1, 1, 0.35]);
                ring(b, 0.026, 0.014, '#c9483b', Math.PI * 2, 8, 0, 1.1, 0.02, Math.PI / 2);
                ring(b, 0.026, 0.014, '#c9483b', Math.PI * 2, 8, 0, 1.06, 0.02, Math.PI / 2);
            },
        },
    },
    /* Kapteinen: mørk frakk med gullknapper, trekantet hatt med fjær, rødt skjerf og kikkert. */
    kaptein: {
        kjole: '#2f4470',
        bukse: '#5b4a3c',
        hud: '#8a5a3c',
        haar: '#3b2622',
        hode: 'fletter',
        ansikt: 2,
        hatt: true,
        stor: 1.04,
        pose: { vs: -0.35, vr: -0.1, vu: 0.32, va: -1.2, nikk: -0.03 },
        deler: {
            hode: (b) => {
                // Hatten: en pull, og en brem som er brettet opp på tre sider.
                dreid(
                    b,
                    [
                        [0.3, 0],
                        [0.285, 0.13],
                        [0.2, 0.2],
                        [0, 0.215],
                    ],
                    16,
                    '#2a3a60',
                    0,
                    0.43,
                    -0.03,
                    -0.12
                );
                const kant = (u: number): V3 => {
                    const a = u * Math.PI * 2,
                        k = 0.5 + 0.5 * Math.cos(a * 3);
                    return [
                        Math.sin(a) * (0.36 + 0.16 * k),
                        0.6 - 0.14 * k,
                        Math.cos(a) * (0.36 + 0.16 * k) - 0.03,
                    ];
                };
                toy(
                    b,
                    36,
                    3,
                    (u, v) => {
                        const p = kant(u),
                            a = u * Math.PI * 2,
                            i: V3 = [Math.sin(a) * 0.3, 0.45, Math.cos(a) * 0.3 - 0.03];
                        return [0, 1, 2].map((n) => i[n] + (p[n] - i[n]) * v) as V3;
                    },
                    '#2f4470'
                );
                slange(
                    b,
                    Array.from({ length: 25 }, (_, i) => kant(i / 24)),
                    0.016,
                    0.016,
                    GULL,
                    48,
                    5
                );
                h.fjaer(
                    b,
                    [
                        [0.2, 0.55, 0.1],
                        [0.34, 0.74, -0.02],
                        [0.3, 0.9, -0.2],
                        [0.16, 0.92, -0.36],
                    ],
                    0.055,
                    '#fffaf0',
                    '#f3a08a'
                );
            },
            bryst: (b) => {
                skjerf(b, '#d9483b', '#b93a31', 0.3);
                // To rader med gullknapper, og belte med stor spenne.
                for (const s of [-1, 1])
                    for (let i = 0; i < 3; i++)
                        ball(
                            b,
                            0.021,
                            GULL,
                            ...h.paa(s * 0.3, 0.46 - i * 0.1, 0.012),
                            0,
                            0,
                            0,
                            1,
                            1
                        );
                ring(
                    b,
                    0.214,
                    0.03,
                    LAER2,
                    Math.PI * 2,
                    16,
                    0,
                    0.18,
                    0,
                    Math.PI / 2,
                    0,
                    0,
                    [1, 0.8, 1.5]
                );
                b.fas(0.01).boks(0.1, 0.085, 0.02, GULL, ...h.paa(0, 0.18, 0.045));
                for (const s of [-1, 1])
                    dreid(
                        b,
                        [
                            [0, 0.03],
                            [0.075, 0.015],
                            [0.085, -0.01],
                        ],
                        10,
                        GULL,
                        s * 0.2,
                        0.6,
                        0,
                        0,
                        0,
                        -s * 0.5
                    );
            },
            venstre: (b) => {
                // Kikkerten.
                let z = -0.08;
                for (const [r, l, f] of [
                    [0.034, 0.13, LAER],
                    [0.041, 0.12, GULL],
                    [0.05, 0.13, LAER],
                ] as [number, number, string][]) {
                    stang(b, [0, 0.03 + z * 0.4, z], [0, 0.03 + (z + l) * 0.4, z + l], r, r, f, 10);
                    ring(b, r, 0.01, GULL, Math.PI * 2, 10, 0, 0.03 + (z + l) * 0.4, z + l, -0.38);
                    z += l;
                }
            },
        },
    },
});
