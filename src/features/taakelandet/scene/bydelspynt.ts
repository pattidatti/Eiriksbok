// Det som står i gatene og bakgårdene i Mørkvard. Hver bydel har sine lyktestolper og sine ting, og tingene viser
// hvem som bor der nå, og hvem som bodde der før. Modellene står på bakken, med fronten mot +z.

import { K, type V3 } from './hus';
import { ny, type Bygg } from './bygg';
import { ball, ring, slange, stang } from './former';
import { tonne } from './krimsdeler';
import { GLASS, fane, gargoyle, kloss4, papirlykt } from './lyktehus';
import type { Bydel } from '../regler/nyby';

const JERN = '%#24232b',
    TRE = '#7d5530',
    MORKTRE = '#4a382e',
    PLANKE = '#a87443',
    STEIN = '#8d8693',
    MORKSTEIN = '#5a5563',
    LYSSTEIN = '#d8cfc0',
    HVIT = '#f0e8d6',
    TAU = '#c9b48a',
    LYS = GLASS.gull[1],
    /** Gammelt voks. */
    VOKS = '#e8dcc0';

const krans = (
    b: Bygg,
    r: number,
    t: number,
    f: string,
    x: number,
    y: number,
    z: number,
    rx: number
) => ring(b, r, t, f, Math.PI * 2, 12, x, y, z, rx);
const stearin = (b: Bygg, x: number, y: number, z: number, h: number) => {
    b.ror(0.05, 0.06, h, 5, VOKS, x, y + h / 2, z);
    b.kjegle(0.035, 0.12, 4, LYS, x, y + h + 0.06, z);
};
/** En lyktestolpe. Svarer med stedene det lyser fra. */
export const lyktestolpe = (b: Bygg, id: Bydel, nr: number): V3[] => {
    if (id === 'krokene') {
        // En krokete stokk med ei lykt i tau.
        const a: V3 = [0.12, 1.7, 0.05],
            c: V3 = [-0.06, 3.5, 0];
        stang(b, [0, -0.2, 0], a, 0.15, 0.12, MORKTRE, 5);
        stang(b, a, c, 0.12, 0.09, MORKTRE, 5);
        stang(b, [-0.05, 3.2, 0], [0.75, 3.75, 0], 0.08, 0.05, MORKTRE, 4);
        stang(b, [0.02, 2.5, 0], [0.45, 3.5, 0], 0.05, 0.05, MORKTRE, 4);
        stang(b, [0.72, 3.7, 0], [0.72, 3.3, 0], 0.02, 0.02, TAU, 4);
        papirlykt(b, 0.72, 3.35, 0, 0.42, LYS);
        for (let i = 0; i < 3; i++)
            b.stein(0.22, STEIN, Math.sin(i * 2.1) * 0.26, 0.05, Math.cos(i * 2.1) * 0.26);
        return [[0.72, 3, 0]];
    }
    if (id === 'hagene') {
        // En svart steinsøyle med ei bolle av jern, og stearin som har rent i mange år.
        kloss4(b, [0.7, 0.7], [0.52, 0.52], 0.5, MORKSTEIN, 0, -0.1, 0);
        kloss4(b, [0.4, 0.4], [0.28, 0.28], 2.3, MORKSTEIN, 0, 0.4, 0);
        kloss4(b, [0.3, 0.3], [0.62, 0.62], 0.3, MORKSTEIN, 0, 2.7, 0);
        for (const [x, z, h] of [
            [0, 0, 0.5],
            [0.18, 0.1, 0.3],
            [-0.17, 0.12, 0.36],
            [0.04, -0.2, 0.25],
        ])
            stearin(b, x, 3, z, h);
        for (let i = 0; i < 4; i++) {
            const v = (i + 0.5) * 1.571,
                [s, c] = [Math.sin(v), Math.cos(v)];
            stang(b, [s * 0.36, 2.95, c * 0.36], [s * 0.4, 3.7, c * 0.4], 0.03, 0.03, JERN, 4);
            stang(b, [s * 0.4, 3.7, c * 0.4], [0, 4.25, 0], 0.03, 0.03, JERN, 4);
        }
        b.kjegle(0.07, 0.5, 4, JERN, 0, 4.4, 0);
        return [[0, 3.6, 0]];
    }
    if (id === 'bryggene') {
        // En tykk fortøyningspåle med tau rundt og ei skipslykt.
        b.ror(0.2, 0.24, 3, 7, '#5a4638', 0, 1.3, 0);
        b.ror(0.24, 0.24, 0.12, 7, JERN, 0, 2.82, 0);
        for (const y of [0.7, 0.84, 0.98]) krans(b, 0.25, 0.06, TAU, 0, y, 0, Math.PI / 2);
        b.boks(0.09, 0.09, 1, JERN, 0, 2.6, 0.4);
        b.ror(0.17, 0.17, 0.12, 6, JERN, 0, 2.42, 0.75);
        b.ror(0.14, 0.17, 0.4, 6, LYS, 0, 2.18, 0.75);
        b.ror(0.2, 0.2, 0.08, 6, JERN, 0, 1.95, 0.75);
        for (let i = 0; i < 4; i++)
            b.boks(
                0.03,
                0.42,
                0.03,
                JERN,
                Math.sin(i * 1.571) * 0.18,
                2.18,
                0.75 + Math.cos(i * 1.571) * 0.18
            );
        return [[0, 2.2, 0.75]];
    }
    if (id === 'smiene') {
        // Et ildfat på et klinket jernrør.
        b.ror(0.34, 0.4, 0.25, 6, STEIN, 0, 0.05, 0);
        b.ror(0.11, 0.13, 2.8, 6, JERN, 0, 1.5, 0);
        for (const y of [0.9, 1.9]) b.ror(0.17, 0.17, 0.1, 6, '%#6d7480', 0, y, 0);
        b.ror(0.42, 0.2, 0.36, 6, JERN, 0, 3.02, 0);
        for (let i = 0; i < 6; i++) {
            const v = i * 1.047;
            b.boks(0.05, 0.4, 0.05, JERN, Math.sin(v) * 0.42, 3.3, Math.cos(v) * 0.42);
        }
        for (let i = 0; i < 5; i++)
            b.stein(
                0.16,
                i % 2 ? '*#c8501a' : '#2a2424',
                Math.sin(i * 1.3) * 0.2,
                3.24,
                Math.cos(i * 1.3) * 0.2
            );
        b.kjegle(0.2, 0.6, 5, LYS, 0.03, 3.55, 0).kjegle(
            0.12,
            0.4,
            5,
            '*#eab04a',
            -0.13,
            3.45,
            0.08
        );
        return [[0, 3.6, 0]];
    }
    if (id === 'hoyden') {
        // En slank søyle i lys stein med to like lykter. Hver andre har en krans av grønt.
        b.ror(0.36, 0.42, 0.3, 8, LYSSTEIN, 0, 0.05, 0);
        b.ror(0.12, 0.17, 3.2, 8, HVIT, 0, 1.75, 0);
        b.ror(0.22, 0.14, 0.2, 8, LYSSTEIN, 0, 3.4, 0);
        b.boks(1.5, 0.08, 0.08, JERN, 0, 3.6, 0);
        for (const s of [-1, 1]) {
            stang(b, [s * 0.15, 3.2, 0], [s * 0.6, 3.56, 0], 0.03, 0.03, JERN, 4);
            papirlykt(b, s * 0.68, 3.58, 0, 0.4, '*#eab04a');
        }
        b.kjegle(0.09, 0.4, 5, '%#c9a24a', 0, 3.85, 0);
        if (nr % 2)
            for (let i = 0; i < 7; i++)
                ball(
                    b,
                    0.12,
                    i % 3 ? '#4f7a4a' : HVIT,
                    Math.sin(i * 0.9) * 0.2,
                    2.2 + (i % 2) * 0.08,
                    Math.cos(i * 0.9) * 0.2,
                    0,
                    0,
                    0,
                    1,
                    0
                );
        return [
            [-0.68, 3.25, 0],
            [0.68, 3.25, 0],
        ];
    }
    // Kongens lykter: en firkantet jernstolpe på steinfot, med spiss hatt og krone.
    kloss4(b, [0.66, 0.66], [0.4, 0.4], 0.55, STEIN, 0, -0.1, 0);
    kloss4(b, [0.24, 0.24], [0.13, 0.13], 2.8, JERN, 0, 0.45, 0);
    kloss4(b, [0.34, 0.34], [0.46, 0.46], 0.62, LYS, 0, 3.32, 0);
    b.boks(0.44, 0.08, 0.44, JERN, 0, 3.3, 0);
    for (const [x, z] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
    ]) {
        stang(b, [x * 0.18, 3.3, z * 0.18], [x * 0.24, 3.95, z * 0.24], 0.03, 0.03, JERN, 4);
        b.kjegle(0.05, 0.26, 4, JERN, x * 0.26, 4.08, z * 0.26);
    }
    kloss4(b, [0.66, 0.66], [0.06, 0.06], 0.6, JERN, 0, 3.94, 0);
    return [[0, 3.6, 0]];
};

/** En ting langs veggen. `l` og `b` er plassen den tar, og `h` hvor høy den er å støte borti. */
export type Ting = { l: number; b: number; h: number; lag: (b: Bygg, r: () => number) => void };
const ting = (l: number, b: number, h: number, lag: Ting['lag']): Ting => ({ l, b, h, lag });

const kasse = (b: Bygg, x: number, y: number, z: number, s: number, r = 0) => {
    b.boks(s, s * 0.85, s, PLANKE, x, y + s * 0.42, z, 0, r);
    for (const k of [0.1, 0.75]) b.boks(s * 1.05, s * 0.12, s * 1.05, TRE, x, y + s * k, z, 0, r);
};
const vedstabel = ting(2.2, 0.7, 1.2, (b) => {
    for (let j = 0; j < 4; j++)
        for (let i = 0; i < 8 - (j % 2); i++)
            b.ror(
                0.13,
                0.13,
                0.62,
                5,
                (i + j) % 3 ? '#8a6242' : '#6b4a34',
                -0.92 + i * 0.26 + (j % 2) * 0.13,
                0.15 + j * 0.24,
                0,
                Math.PI / 2
            );
    for (const s of [-1, 1]) b.boks(0.1, 1.25, 0.6, MORKTRE, s * 1.08, 0.6, 0);
    b.boks(2.4, 0.08, 0.85, MORKTRE, 0, 1.28, 0.02, 0.12);
});
const benk = ting(1.7, 0.6, 0.5, (b) => {
    b.boks(1.6, 0.1, 0.45, TRE, 0, 0.46, 0);
    for (const s of [-1, 1]) b.boks(0.12, 0.44, 0.4, MORKTRE, s * 0.6, 0.22, 0);
    b.boks(1.6, 0.3, 0.07, TRE, 0, 0.8, -0.22, -0.15);
});
const regntonne = ting(0.9, 0.9, 1, (b) => {
    b.del(tonne(false), 0, 0, 0, 0, 0.9);
    b.ror(0.3, 0.3, 0.03, 8, '#5f7f8c', 0, 0.98, 0);
    b.boks(0.09, 3, 0.09, MORKTRE, 0.3, 2.4, -0.4);
});
const kasser = ting(1.9, 0.9, 1.4, (b, r) => {
    kasse(b, -0.45, 0, 0, 0.82, r() * 0.3);
    kasse(b, 0.5, 0, 0.04, 0.7, -r() * 0.4);
    kasse(b, -0.35, 0.8, 0, 0.6, 0.4);
    krans(b, 0.2, 0.05, TAU, 0.5, 0.66, 0.02, Math.PI / 2);
});
const plante = ting(1, 1, 1.4, (b) => {
    kloss4(b, [0.7, 0.7], [0.95, 0.95], 0.7, LYSSTEIN, 0, 0, 0);
    b.boks(1.02, 0.12, 1.02, HVIT, 0, 0.7, 0);
    b.ror(0.05, 0.06, 0.5, 5, TRE, 0, 0.95, 0);
    // Klippet i to kuler, slik lyktevaktene liker det.
    ball(b, 0.44, '#3f6a42', 0, 1.35, 0, 0, 0, 0, 1, 1);
    ball(b, 0.3, '#4a7a4a', 0, 1.95, 0, 0, 0, 0, 1, 1);
});
const heller = (b: Bygg, x: number, z: number, h: number, v: number) => {
    b.boks(0.7, h, 0.18, MORKSTEIN, x, h / 2 - 0.08, z, -0.12, v, v * 0.4);
    b.kjegle(0.48, 0.36, 4, MORKSTEIN, x + v * -0.2, h + 0.05, z - 0.08, 0, Math.PI / 4 + v);
};
export const TING: Record<Bydel, Ting[]> = {
    krokene: [
        vedstabel,
        benk,
        regntonne,
        ting(1.7, 0.8, 1.4, (b) => {
            // Et vognhjul og en kasse med rotfrukter.
            krans(b, 0.62, 0.08, TRE, -0.3, 0.64, -0.2, -0.22);
            for (let i = 0; i < 4; i++)
                b.boks(0.06, 1.2, 0.06, TRE, -0.3, 0.64, -0.2, -0.22, 0, (i * Math.PI) / 4);
            kasse(b, 0.6, 0, 0.05, 0.62, 0.2);
            for (let i = 0; i < 5; i++)
                ball(
                    b,
                    0.13,
                    i % 2 ? '#b0703a' : '#8a4a5a',
                    0.45 + (i % 3) * 0.15,
                    0.62,
                    (i % 2) * 0.2 - 0.05,
                    0,
                    0,
                    0,
                    1,
                    0
                );
        }),
        ting(2, 0.7, 1.9, (b) => {
            // Skinn og urter til tørk.
            for (const s of [-1, 1])
                stang(b, [s * 0.95, 0, 0.1], [s * 0.85, 2, 0], 0.06, 0.05, MORKTRE, 4);
            stang(b, [-1, 1.9, 0], [1, 1.95, 0], 0.05, 0.05, MORKTRE, 4);
            b.boks(0.62, 1, 0.04, '#9a7452', -0.5, 1.36, 0, 0.05).boks(
                0.3,
                0.3,
                0.04,
                '#9a7452',
                -0.5,
                0.76,
                0,
                0.05,
                0,
                0.8
            );
            for (let i = 0; i < 4; i++)
                b.kjegle(
                    0.11,
                    0.5,
                    5,
                    i % 2 ? '#5a6a3c' : '#7a6a8a',
                    0.1 + i * 0.22,
                    1.62,
                    0,
                    Math.PI
                );
        }),
        ting(1.3, 0.8, 1.1, (b) => {
            // Bur med ei høne som ligger og sover.
            b.boks(1.2, 0.7, 0.7, '#3a2e28', 0, 0.42, 0);
            for (let i = 0; i < 7; i++)
                b.boks(0.05, 0.72, 0.05, PLANKE, -0.57 + i * 0.19, 0.42, 0.37);
            b.boks(1.3, 0.08, 0.85, TRE, 0, 0.82, 0);
            ball(b, 0.17, '#d99a5a', 0.1, 0.98, 0, 0, 0, 0, 1, 0);
            b.kjegle(0.08, 0.2, 4, '#c0503a', 0.27, 1.1, 0);
        }),
    ],
    hagene: [
        ting(1, 0.8, 1.6, (b) =>
            gargoyle(kloss4(b, [0.9, 0.8], [0.7, 0.6], 1, MORKSTEIN, 0, 0, 0), 0, 1, 0, 0.2, 0.9)
        ),
        ting(1.7, 0.7, 1.3, (b) => {
            heller(b, -0.45, 0, 1.2, 0.15);
            heller(b, 0.45, 0.05, 0.9, -0.25);
            for (const [x, h] of [
                [-0.1, 0.22],
                [0.05, 0.34],
                [0.18, 0.16],
            ])
                stearin(b, x, 0, 0.28, h);
        }),
        ting(1, 0.7, 2.2, (b) => {
            // Ei kiste som er satt opp mot veggen. Lokket er på gløtt, og den er tom.
            b.boks(0.86, 2.1, 0.12, MORKTRE, 0, 1.05, -0.28, -0.12);
            for (const s of [-1, 1]) b.boks(0.1, 2.1, 0.45, MORKTRE, s * 0.42, 1.05, -0.08, -0.12);
            b.boks(0.68, 1.9, 0.03, '#7a2430', 0, 1.05, -0.2, -0.12);
            b.boks(0.86, 2.1, 0.08, '#3a2c28', 0.36, 1.03, 0.22, -0.12, 0.7);
        }),
        ting(1, 1, 1.1, (b) => {
            // Ei urne med svarte torner. Rosene har klart seg.
            b.ror(0.24, 0.36, 0.3, 7, MORKSTEIN, 0, 0.12, 0).ror(
                0.46,
                0.22,
                0.6,
                7,
                MORKSTEIN,
                0,
                0.55,
                0
            );
            for (let i = 0; i < 7; i++) {
                const v = i * 0.9,
                    e: V3 = [Math.sin(v) * 0.55, 1.25 + (i % 3) * 0.2, Math.cos(v) * 0.4];
                stang(b, [0, 0.8, 0], e, 0.035, 0.015, '#2a2226', 4);
                if (i % 2) ball(b, 0.1, '#a02c3c', ...e, 0, 0, 0, 1, 0);
            }
        }),
        ting(2, 0.4, 1.4, (b) => {
            // En bit av gjerdet som sto rundt gravene.
            for (let i = 0; i < 7; i++) {
                b.boks(0.05, 1.3, 0.05, JERN, -0.9 + i * 0.3, 0.65, 0, 0, 0, i === 4 ? 0.3 : 0);
                b.kjegle(0.07, 0.22, 4, JERN, -0.9 + i * 0.3 - (i === 4 ? 0.2 : 0), 1.38, 0);
            }
            for (const y of [0.3, 1.05]) b.boks(2, 0.06, 0.06, JERN, 0, y, 0);
        }),
    ],
    bryggene: [
        kasser,
        ting(1.8, 1, 1.1, (b) => {
            for (const [x, z] of [
                [-0.5, 0],
                [0.42, 0.05],
            ])
                b.del(tonne(false), x, 0, z, x * 3, 0.85);
            b.ror(0.36, 0.36, 0.9, 8, TRE, 0, 1.28, 0, 0, 0, Math.PI / 2);
        }),
        ting(2.4, 0.7, 2, (b) => {
            // Garn til tørk, med kork og en krabbe som ble med.
            for (const s of [-1, 1])
                stang(b, [s * 1.15, 0, 0], [s * 1.1, 2.1, 0], 0.07, 0.06, TRE, 5);
            stang(b, [-1.25, 2, 0], [1.25, 2, 0], 0.05, 0.05, TRE, 4);
            for (let i = 0; i < 9; i++)
                stang(
                    b,
                    [-1 + i * 0.25, 2, 0],
                    [-0.9 + i * 0.22, 0.45 + Math.sin(i * 1.4) * 0.16, 0.18],
                    0.015,
                    0.015,
                    '#7f9a8c',
                    4
                );
            for (let i = 0; i < 5; i++)
                stang(
                    b,
                    [-1.05, 1.7 - i * 0.28, 0.02 + i * 0.03],
                    [1.05, 1.74 - i * 0.27, 0.02 + i * 0.03],
                    0.015,
                    0.015,
                    '#7f9a8c',
                    4
                );
            for (let i = 0; i < 5; i++)
                ball(b, 0.09, i % 2 ? '#c0603a' : HVIT, -0.8 + i * 0.4, 0.42, 0.2, 0, 0, 0, 1, 0);
        }),
        ting(1.4, 0.8, 1.5, (b) => {
            // Et anker og en kveil med tau.
            stang(b, [0.1, 0.1, 0.1], [-0.1, 1.5, -0.25], 0.08, 0.07, JERN, 5);
            stang(b, [-0.45, 1.3, -0.2], [0.35, 1.36, -0.2], 0.05, 0.05, TRE, 4);
            for (const s of [-1, 1]) {
                stang(b, [0.1, 0.12, 0.1], [0.1 + s * 0.5, 0.45, 0.02], 0.08, 0.05, JERN, 4);
                b.kjegle(0.13, 0.26, 4, JERN, 0.1 + s * 0.53, 0.55, 0.02);
            }
            for (let i = 0; i < 4; i++)
                krans(b, 0.3 - i * 0.03, 0.07, TAU, 0.5, 0.08 + i * 0.1, 0.25, Math.PI / 2);
        }),
        ting(2.2, 0.8, 1.9, (b) => {
            // Fisk på hjell.
            for (const s of [-1, 1])
                for (const k of [-1, 1])
                    stang(b, [s, 0, k * 0.35], [s, 1.9, 0], 0.05, 0.05, TRE, 4);
            for (const y of [1.85, 1.2]) stang(b, [-1.1, y, 0], [1.1, y, 0], 0.04, 0.04, TRE, 4);
            for (let i = 0; i < 9; i++)
                kloss4(
                    b,
                    [0.05, 0.03],
                    [0.16, 0.06],
                    0.46,
                    '#a9b4b8',
                    -0.88 + i * 0.22,
                    i % 2 ? 1.38 : 0.72,
                    0
                );
        }),
    ],
    smiene: [
        kasser,
        vedstabel,
        ting(1, 0.9, 1, (b) => {
            // En ambolt på en stubbe.
            b.ror(0.32, 0.38, 0.55, 8, TRE, 0, 0.27, 0);
            b.boks(0.32, 0.18, 0.26, JERN, 0, 0.62, 0).boks(0.7, 0.2, 0.3, '%#5a606c', 0, 0.8, 0);
            b.kjegle(0.14, 0.4, 5, '%#5a606c', 0.52, 0.81, 0, 0, 0, -Math.PI / 2);
            b.boks(0.28, 0.07, 0.07, '*#c8501a', -0.1, 0.93, 0);
        }),
        ting(1.8, 1, 0.8, (b, r) => {
            // Kull, noe av det gløder ennå.
            for (let i = 0; i < 22; i++) {
                const v = r() * 6.3,
                    q = r() * 0.8;
                b.stein(
                    0.17 + r() * 0.1,
                    i % 9 === 4 ? '*#b0400f' : '#2a282e',
                    Math.sin(v) * q,
                    0.1 + (0.8 - q) * 0.6,
                    Math.cos(v) * q * 0.5,
                    i,
                    i
                );
            }
            stang(b, [0.7, 0, 0.3], [0.35, 1.5, -0.3], 0.035, 0.035, TRE, 4);
            b.boks(0.3, 0.4, 0.05, JERN, 0.72, 0.12, 0.32, 0.3);
        }),
        ting(1.4, 0.8, 1.2, (b) => {
            // En slipestein med sveiv.
            for (const s of [-1, 1])
                for (const q of [0.3, -0.3])
                    stang(b, [s * 0.4, 0, q], [s * 0.2, 0.85, 0], 0.05, 0.05, TRE, 4);
            b.ror(0.42, 0.42, 0.16, 12, '#a9a4a0', 0, 0.85, 0, 0, 0, Math.PI / 2);
            stang(b, [-0.35, 0.85, 0], [0.4, 0.85, 0], 0.03, 0.03, JERN, 4);
            b.boks(0.05, 0.3, 0.05, JERN, 0.4, 0.98, 0);
        }),
        ting(1.4, 0.5, 2.2, (b) => {
            // Sverd og spyd som venter på lyktevaktene.
            for (const y of [0.35, 1.3]) b.boks(1.4, 0.1, 0.16, TRE, 0, y, -0.05);
            for (const s of [-1, 1]) b.boks(0.1, 1.5, 0.12, TRE, s * 0.65, 0.75, -0.1);
            for (let i = 0; i < 4; i++) {
                const x = -0.45 + i * 0.3;
                if (i % 2) {
                    stang(b, [x, 0, 0.05], [x, 2.1, -0.08], 0.03, 0.03, PLANKE, 4);
                    b.kjegle(0.07, 0.35, 4, '%#c4ccd8', x, 2.25, -0.09);
                } else
                    b.boks(0.1, 1.05, 0.03, '%#c4ccd8', x, 0.95, 0.02)
                        .boks(0.32, 0.06, 0.07, '%#c9a24a', x, 1.48, 0.02)
                        .boks(0.05, 0.24, 0.05, MORKTRE, x, 1.62, 0.02);
            }
        }),
    ],
    hoyden: [
        plante,
        plante,
        ting(1.8, 0.7, 0.6, (b) => {
            b.boks(1.7, 0.16, 0.55, HVIT, 0, 0.5, 0);
            for (const s of [-1, 1])
                kloss4(b, [0.4, 0.5], [0.28, 0.4], 0.45, LYSSTEIN, s * 0.6, 0, 0);
        }),
        ting(1.4, 0.6, 1.6, (b) => {
            // Skjoldene til vaktene, hvite med grønn kant.
            b.boks(1.3, 0.1, 0.3, TRE, 0, 1, -0.1);
            for (const s of [-1, 1]) {
                b.boks(0.1, 1.1, 0.12, TRE, s * 0.6, 0.55, -0.15);
                b.ror(0.36, 0.36, 0.06, 12, '#3f7466', s * 0.36, 0.62, 0.1, Math.PI / 2 - 0.2);
                b.ror(0.29, 0.29, 0.08, 12, HVIT, s * 0.36, 0.62, 0.1, Math.PI / 2 - 0.2);
                b.boks(0.2, 0.2, 0.1, '%#c9a24a', s * 0.36, 0.63, 0.11, -0.2, 0, Math.PI / 4);
            }
        }),
        ting(1.8, 0.7, 0.9, (b) => {
            // En kasse med hvite blomster.
            b.boks(1.7, 0.45, 0.55, LYSSTEIN, 0, 0.22, 0).boks(1.8, 0.1, 0.65, HVIT, 0, 0.45, 0);
            for (let i = 0; i < 12; i++)
                ball(
                    b,
                    0.13,
                    i % 3 ? '#4a7a4a' : i % 2 ? HVIT : '#eac860',
                    -0.75 + i * 0.136,
                    0.6 + (i % 2) * 0.09,
                    ((i * 7) % 5) * 0.08 - 0.16,
                    0,
                    0,
                    0,
                    1,
                    0
                );
        }),
    ],
    torget: [
        kasser,
        benk,
        ting(1.2, 0.7, 1.5, (b) => {
            // En liten minneplass for dem som falt i kampen.
            kloss4(b, [1.1, 0.6], [0.8, 0.45], 0.8, STEIN, 0, 0, -0.05);
            b.boks(0.34, 0.34, 0.05, HVIT, 0, 0.5, 0.24, -0.1, 0, Math.PI / 4);
            for (let i = 0; i < 5; i++)
                stearin(b, -0.3 + i * 0.15, 0.8, 0, 0.12 + ((i * 3) % 4) * 0.07);
            for (let i = 0; i < 4; i++) stearin(b, -0.4 + i * 0.25, 0, 0.36, 0.1 + (i % 2) * 0.1);
        }),
        ting(1.6, 0.8, 1.3, (b) => {
            // Det som er igjen av en barrikade.
            for (let i = 0; i < 4; i++)
                stang(
                    b,
                    [-0.7 + i * 0.4, 0, -0.2],
                    [-0.45 + i * 0.4, 1.5, 0.35],
                    0.09,
                    0.01,
                    TRE,
                    5
                );
            stang(b, [-0.8, 0.6, 0.02], [0.9, 0.66, 0.02], 0.08, 0.08, MORKTRE, 5);
        }),
    ],
};

/* ---------- over gata ---------- */
/** Det som henger på tvers av gata, fra `a` til `c`. */
export const overGata = (b: Bygg, id: Bydel, a: V3, c: V3, r: () => number): V3[] => {
    const N = 7,
        lys: V3[] = [],
        sig = 0.7 + r() * 0.4,
        p = (t: number): V3 => [
            a[0] + (c[0] - a[0]) * t,
            a[1] + (c[1] - a[1]) * t - sig * 4 * t * (1 - t),
            a[2] + (c[2] - a[2]) * t,
        ],
        v = Math.atan2(c[0] - a[0], c[2] - a[2]) + Math.PI / 2,
        snor = id === 'hagene' ? JERN : TAU;
    for (let i = 0; i < N; i++) stang(b, p(i / N), p((i + 1) / N), 0.025, 0.025, snor, 4);
    for (let i = 1; i < N; i++) {
        const [x, y, z] = p(i / N);
        if (id === 'hoyden') {
            // Hvite og grønne vimpler, og lykter imellom.
            if (i % 2)
                b.kjegle(0.28, 0.6, 3, i % 4 === 1 ? HVIT : '#3f7466', x, y - 0.3, z, Math.PI, v);
            else {
                papirlykt(b, x, y, z, 0.42, '*#eab04a');
                lys.push([x, y - 0.4, z]);
            }
        } else if (id === 'hagene') {
            if (i % 3 === 0) {
                papirlykt(b, x, y, z, 0.42, '*#a83a1c');
                lys.push([x, y - 0.4, z]);
            } else b.boks(0.05, 0.4 + r() * 0.5, 0.05, JERN, x, y - 0.3, z);
        } else if (id === 'bryggene') {
            if (i % 2)
                for (const k of [-0.18, 0.18])
                    kloss4(
                        b,
                        [0.05, 0.03],
                        [0.15, 0.06],
                        0.44,
                        '#a9b4b8',
                        x + Math.cos(v) * k,
                        y - 0.46,
                        z - Math.sin(v) * k
                    );
            else {
                papirlykt(b, x, y, z, 0.38, LYS);
                lys.push([x, y - 0.4, z]);
            }
        } else {
            // Klesvask. Folk har flyttet inn igjen.
            const f = ['#c9bda8', '#8a5a52', '#6f7f88', '#b09a6a', '#7f7a62'][Math.floor(r() * 5)],
                h = 0.6 + r() * 0.5;
            b.boks(0.62, h, 0.03, f, x, y - h / 2 - 0.02, z, 0, v);
            if (r() < 0.4)
                for (const k of [-1, 1])
                    b.boks(
                        0.24,
                        0.3,
                        0.03,
                        f,
                        x + Math.cos(v) * k * 0.38,
                        y - 0.2,
                        z - Math.sin(v) * k * 0.38,
                        0,
                        v,
                        k * 0.5
                    );
        }
    }
    return lys;
};

/* ---------- bakgårdene ---------- */
const TRAER: Record<Bydel, string[]> = {
    torget: ['#7a4a2c', '#8a5a30'],
    krokene: ['#6a5a30', '#7a4a2c'],
    hagene: [],
    bryggene: ['#5f6a3a', '#7a6a34'],
    smiene: ['#8a4a28', '#7a5a2c'],
    hoyden: ['#3f6a42', '#4a7a4a'],
};
/** Et lavt, knudrete tre. I Gravhagen har det ingen blader. */
export const gardstre = (b: Bygg, id: Bydel, r: () => number) => {
    const topp: V3 = [0.3 - r() * 0.6, 2.3 + r() * 0.6, 0.3 - r() * 0.6],
        f = TRAER[id];
    stang(b, [0, -0.3, 0], topp, 0.3, 0.17, f.length ? '#5a4436' : '#2f282c', 6);
    for (let i = 0; i < 5; i++) {
        const v = i * 1.26 + r() * 0.5,
            ut = 1 + r() * 0.7,
            e: V3 = [
                topp[0] + Math.sin(v) * ut,
                topp[1] + 0.7 + r() * 0.9,
                topp[2] + Math.cos(v) * ut,
            ];
        stang(b, topp, e, 0.12, 0.04, f.length ? '#5a4436' : '#2f282c', 4);
        if (f.length)
            ball(b, 0.85 + r() * 0.35, f[i % 2], ...e, r() * 3, r() * 3, 0, [1, 0.75, 1], 0);
    }
};
/** Det som er bak et hus: et skjul, en kjøkkenhage eller en gårdsplass. Tar rundt 5 x 4 meter. */
export const bakgaard = (b: Bygg, id: Bydel, nr: number, r: () => number) => {
    const gjerde = (x0: number, z0: number, x1: number, z1: number) => {
        const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.42),
            v = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2,
            f = id === 'hoyden' ? HVIT : id === 'hagene' ? JERN : TRE;
        for (let i = 0; i <= n; i++) {
            const h = 0.9 + (id === 'hoyden' ? 0 : r() * 0.25);
            b.boks(
                0.2,
                h,
                0.06,
                f,
                x0 + ((x1 - x0) * i) / n,
                h / 2,
                z0 + ((z1 - z0) * i) / n,
                0,
                v
            );
        }
        b.boks(
            Math.hypot(x1 - x0, z1 - z0),
            0.09,
            0.05,
            f,
            (x0 + x1) / 2,
            0.62,
            (z0 + z1) / 2,
            0,
            v
        );
    };
    if (nr % 3 === 0) {
        // Kjøkkenhage.
        for (let j = 0; j < 3; j++) {
            b.boks(4, 0.24, 0.8, '#3e322b', 0, 0.06, -1.1 + j * 1.1);
            for (let i = 0; i < 8; i++)
                ball(
                    b,
                    0.17 + r() * 0.1,
                    ['#5a7a40', '#6a8a4a', '#8a5a78'][j],
                    -1.75 + i * 0.5,
                    0.26,
                    -1.1 + j * 1.1,
                    0,
                    0,
                    0,
                    [1, 0.8, 1],
                    0
                );
        }
        gjerde(-2.4, -1.9, 2.4, -1.9);
        gjerde(-2.4, -1.9, -2.4, 1.7);
    } else if (nr % 3 === 1) {
        // Et skjul med skråtak, og ved inni.
        const f = id === 'hoyden' ? LYSSTEIN : id === 'hagene' ? MORKSTEIN : MORKTRE;
        b.boks(3.4, 2, 0.14, f, 0, 1, -1.2)
            .boks(0.14, 1.9, 2, f, -1.65, 0.95, -0.2)
            .boks(0.14, 1.9, 2, f, 1.65, 0.95, -0.2);
        b.boks(3.8, 0.14, 2.7, id === 'hoyden' ? '#3f7466' : '#4c5236', 0, 2.05, -0.15, 0.16);
        b.del(((q) => (vedstabel.lag(q, r), q))(ny()), -0.3, 0, -0.75);
        if (id !== 'hagene') b.del(tonne(false), 2.3, 0, -0.4, 0, 0.9);
    } else {
        // Klesvask eller garn, og en hoggestabbe.
        for (const s of [-1, 1])
            stang(b, [s * 2, 0, -0.8], [s * 1.9, 2.1, -0.8], 0.07, 0.06, TRE, 5);
        overGata(
            b,
            id === 'hoyden' || id === 'hagene' ? id : 'smiene',
            [-1.9, 2.05, -0.8],
            [1.9, 2.05, -0.8],
            r
        );
        b.ror(0.36, 0.4, 0.5, 8, TRE, 0.8, 0.25, 0.7);
        stang(b, [0.8, 0.5, 0.7], [1.15, 1.15, 0.85], 0.03, 0.03, PLANKE, 4);
        b.boks(0.08, 0.2, 0.3, JERN, 0.82, 0.55, 0.7);
        for (let i = 0; i < 6; i++)
            b.ror(
                0.1,
                0.1,
                0.45,
                5,
                '#8a6242',
                -0.4 + r() * 1.2,
                0.1,
                1 + r() * 0.6,
                Math.PI / 2,
                r() * 3
            );
    }
};

/* ---------- Kongshøyden ---------- */
/** Ei søyle med ildskål og fane. */
export const vaktsoyle = (b: Bygg, medFane: boolean) => {
    b.ror(0.75, 0.9, 0.4, 8, LYSSTEIN, 0, 0.1, 0).ror(0.55, 0.65, 0.3, 8, HVIT, 0, 0.42, 0);
    b.ror(0.34, 0.42, 4.2, K.fin ? 10 : 6, HVIT, 0, 2.6, 0);
    b.ror(0.62, 0.36, 0.4, 8, LYSSTEIN, 0, 4.85, 0).boks(1.2, 0.2, 1.2, HVIT, 0, 5.1, 0);
    b.ror(0.55, 0.28, 0.34, 8, '%#c9a24a', 0, 5.38, 0)
        .kjegle(0.34, 0.9, 6, '*#eab04a', 0, 5.95, 0)
        .kjegle(0.18, 0.55, 5, '*#f4d080', 0.12, 5.8, 0.1);
    if (medFane) fane(b, 0, 4.55, 0.5, 0, 1.1, 2.9);
};
/** En lyktevakt i lys stein, som holder lykta høyt. */
export const vaktstatue = (b: Bygg) => {
    kloss4(b, [2.4, 2.4], [2, 2], 1.2, LYSSTEIN, 0, 0, 0);
    b.boks(2.2, 0.2, 2.2, HVIT, 0, 1.25, 0);
    // Kappa, skuldrene, hetta og ansiktet i skyggen.
    kloss4(b, [1.5, 1.2], [0.85, 0.65], 2.7, HVIT, 0, 1.35, 0);
    kloss4(b, [1.15, 0.72], [0.6, 0.5], 0.5, HVIT, 0, 4, 0);
    ball(b, 0.42, HVIT, 0, 4.75, -0.04, 0, 0, 0, [1, 1.15, 1.05], 1);
    ball(b, 0.27, '#6a645c', 0, 4.68, 0.24, 0, 0, 0, 1, 1);
    for (let i = 0; i < 4; i++)
        b.boks(
            0.1,
            2.3,
            0.1,
            LYSSTEIN,
            -0.5 + i * 0.33,
            2.5,
            0.52 - Math.abs(i - 1.5) * 0.05,
            -0.1
        );
    stang(b, [0.45, 4.1, 0.1], [0.95, 4.5, 0.7], 0.2, 0.15, HVIT, 6);
    stang(b, [0.95, 4.5, 0.7], [1, 5.3, 0.85], 0.15, 0.12, HVIT, 6);
    papirlykt(b, 1, 5.3, 1, 0.8, '*#eab04a');
    stang(b, [-0.75, 1.3, 0.55], [-0.75, 5.4, 0.45], 0.06, 0.06, '%#c9a24a', 5);
    b.kjegle(0.16, 0.6, 4, '%#c9a24a', -0.75, 5.65, 0.45);
    stang(b, [-0.45, 4.1, 0.1], [-0.72, 3.3, 0.45], 0.19, 0.13, HVIT, 6);
};
/** En rund brønn med vann som speiler himmelen, og ei flamme i midten. */
export const vardebronn = (b: Bygg) => {
    b.ror(2.9, 3.1, 0.7, 16, LYSSTEIN, 0, 0.3, 0).ror(3.05, 3.05, 0.16, 16, HVIT, 0, 0.7, 0);
    b.ror(2.55, 2.55, 0.1, 16, '%#33525c', 0, 0.76, 0);
    b.ror(0.4, 0.6, 1.4, 8, HVIT, 0, 1.2, 0).ror(1.1, 0.35, 0.35, 10, LYSSTEIN, 0, 2, 0);
    b.kjegle(0.36, 1.3, 6, HVIT, 0, 2.8, 0).kjegle(0.2, 0.8, 5, HVIT, 0.28, 2.5, 0.05, 0, 0, -0.2);
    for (let i = 0; i < 6; i++) {
        const v = i * 1.047;
        slange(
            b,
            [
                [Math.sin(v) * 0.9, 2.05, Math.cos(v) * 0.9],
                [Math.sin(v) * 1.35, 1.9, Math.cos(v) * 1.35],
                [Math.sin(v) * 1.6, 0.8, Math.cos(v) * 1.6],
            ],
            0.05,
            0.03,
            '#b8dce4',
            5,
            4
        );
    }
};
/** Et buet bed med klipte trær. */
export const bed = (b: Bygg) => {
    b.boks(5, 0.5, 1.8, LYSSTEIN, 0, 0.2, 0)
        .boks(5.2, 0.14, 2, HVIT, 0, 0.47, 0)
        .boks(4.7, 0.1, 1.5, '#4a5a34', 0, 0.54, 0);
    for (const x of [-1.6, 0, 1.6])
        b.kjegle(0.62, 2.3 - Math.abs(x) * 0.25, 7, '#3f6a42', x, 1.65, 0);
    for (let i = 0; i < 14; i++)
        ball(
            b,
            0.14,
            i % 2 ? HVIT : '#eac860',
            -2.1 + i * 0.32,
            0.68,
            i % 2 ? 0.55 : -0.5,
            0,
            0,
            0,
            1,
            0
        );
};
