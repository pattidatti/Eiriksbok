// Tegner Huldreberget: berget ute som løfter seg på gullsøyler, dørene, dansegulvet som lyser på takta,
// langbordene, fossen, fela og alle halene. Hva som skjer når, bestemmes i ../bryllup.ts.

import * as T from 'three';
import {
    ASTRID,
    BENKEN,
    BRUDEKISTA,
    SPEILET,
    BLOMSTER,
    BORD,
    BRUDEBUR,
    BRYLLUPSPLAN,
    FOSS,
    STRENG,
    STRENGER,
    strengX,
    vedFossen,
    GRYNSEKK,
    GRYTA,
    KAKA,
    KVAEN,
    LOFT,
    ROM,
    SALEN,
    VIELSEN,
    type P,
} from '../regler/bryllup';
import { gulvI, type Hule } from '../regler/hule';
import { klem, lagTilfeldig, stoy } from '../regler/tall';
import { benk, gryte } from './benker';
import { felles, fro, ny, stoff, tilf, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';
import { Myk } from './myk';
import { TREFORMER } from './traer';

const TAU = Math.PI * 2,
    GULL = '#f2c04e',
    GULL2 = '#c98a2a',
    ROD = '#a3263a',
    TRE = '#8a5632',
    TRE2 = '#6a3f24',
    TRE3 = '#a9713f',
    SOLV = '#dcdbe8',
    VARMT = new T.Color('#ffc766'),
    ROSA = new T.Color('#ff7a94'),
    BLAATT = new T.Color('#9ad8ff'),
    FIOL = new T.Color('#b79cff'),
    HVITT = new T.Color('#fff4d8'),
    F = new T.Color(),
    M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    V = new T.Vector3(),
    EN = new T.Vector3(1, 1, 1),
    LANGT = 46,
    DORHOYDE = 4.6,
    /** Der takets lenker henger, over gulvet. */
    TAKET = 5.4;

/* ---------- formene ---------- */
/** En dobbeltdør med gullranker, slik portalen på en stavkirke er. `halv` er halve bredden. */
const dor = (halv: number, slag: number) => {
    fro(71 + slag * 7);
    const b = ny();
    for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++)
            b.fas(0.05).boks(
                halv / 4 - 0.03,
                DORHOYDE - 0.1 - i * 0.14 * (s ? 1 : 1),
                0.34,
                [TRE, TRE2, TRE3][Math.floor(tilf() * 3)],
                s * (halv - (halv / 4) * (i + 0.5)),
                (DORHOYDE - i * -0.12) / 2,
                0
            );
        b.fas(0);
        // Ranken svinger seg oppover døra, med blad på hver side.
        const p: [number, number, number][] = [];
        for (let i = 0; i <= 14; i++) {
            const u = i / 14;
            p.push([
                s * (halv * 0.5 + Math.sin(u * 9 + slag) * halv * 0.24),
                0.35 + u * (DORHOYDE - 0.9),
                0.22,
            ]);
        }
        slange(b, p, 0.065, 0.04, GULL, 34, 6);
        for (let i = 1; i < 13; i++) {
            const q = p[i],
                v = i % 2 ? 1 : -1;
            ball(
                b,
                0.15,
                i % 3 ? GULL : GULL2,
                q[0] + v * 0.17,
                q[1] + 0.07,
                0.22,
                0,
                0,
                v * 0.8,
                [1.5, 0.6, 0.35],
                1
            );
        }
        ring(b, 0.17, 0.035, GULL2, TAU, 14, s * 0.24, 1.35, 0.26);
        b.boks(0.16, DORHOYDE + 0.3, 0.55, TRE2, s * (halv + 0.05), DORHOYDE / 2, 0);
    }
    // Et drageansikt over døra i de to som betyr noe.
    if (slag >= ROM.brud)
        for (const s of [-1, 1])
            slange(
                b,
                [
                    [s * halv, DORHOYDE + 0.1, 0.1],
                    [s * halv * 0.7, DORHOYDE + 0.6, 0.15],
                    [s * halv * 0.25, DORHOYDE + 0.45, 0.2],
                    [s * 0.16, DORHOYDE + 0.05, 0.3],
                ],
                0.17,
                0.07,
                GULL2,
                14,
                7
            );
    return b;
};
const FAT: ((b: Bygg, x: number, z: number, y: number) => void)[] = [
    (b, x, z, y) => {
        // Bløtkake med tre lag.
        for (let i = 0; i < 3; i++)
            dreid(
                b,
                [
                    [0, 0],
                    [0.42 - i * 0.12, 0],
                    [0.42 - i * 0.12, 0.17],
                    [0, 0.18],
                ],
                16,
                i % 2 ? '#ffe9ef' : '#fffaf0',
                x,
                y + i * 0.17,
                z
            );
        for (let i = 0; i < 8; i++)
            ball(
                b,
                0.05,
                '#d8263c',
                x + Math.sin(i * 0.785) * 0.33,
                y + 0.2,
                z + Math.cos(i * 0.785) * 0.33,
                0,
                0,
                0,
                1,
                1
            );
        ball(b, 0.07, '#d8263c', x, y + 0.57, z, 0, 0, 0, 1, 1);
    },
    (b, x, z, y) => {
        dreid(
            b,
            [
                [0, 0],
                [0.34, 0.03],
                [0.36, 0.06],
                [0, 0.05],
            ],
            14,
            SOLV,
            x,
            y,
            z
        );
        for (let i = 0; i < 9; i++)
            ball(
                b,
                0.1,
                ['#c9302c', '#e2b23a', '#7fae45'][i % 3],
                x + Math.sin(i * 2.4) * (0.05 + i * 0.022),
                y + 0.14 + (i < 3 ? 0.13 : 0),
                z + Math.cos(i * 2.4) * (0.05 + i * 0.022),
                0,
                0,
                0,
                1,
                1
            );
    },
    (b, x, z, y) => {
        // Kransekake.
        for (let i = 0; i < 7; i++)
            ring(
                b,
                0.27 - i * 0.032,
                0.045,
                i % 2 ? '#d9a05a' : '#e8b872',
                TAU,
                14,
                x,
                y + 0.05 + i * 0.085,
                z,
                Math.PI / 2
            );
    },
    (b, x, z, y) => {
        for (const [u, v] of [
            [-0.14, 0],
            [0.13, 0.1],
            [0.02, -0.15],
        ]) {
            dreid(
                b,
                [
                    [0, 0],
                    [0.085, 0],
                    [0.095, 0.2],
                    [0.08, 0.2],
                    [0, 0.18],
                ],
                10,
                TRE3,
                x + u,
                y,
                z + v
            );
            ball(b, 0.085, '#fff6de', x + u, y + 0.2, z + v, 0, 0, 0, [1, 0.5, 1], 1);
        }
    },
];
const langbord = () => {
    fro(9);
    const b = ny();
    b.fas(0.04).boks(5.4, 0.14, 1.25, TRE3, 0, 0.98, 0);
    b.boks(4.9, 0.03, 0.78, '#f4e9dc', 0, 1.065, 0);
    for (const x of [-2.2, 0, 2.2]) {
        b.boks(0.2, 0.92, 0.9, TRE2, x, 0.46, 0);
        b.boks(0.03, 0.035, 0.8, ROD, x + 0.5, 1.07, 0);
    }
    for (const s of [-1, 1]) {
        b.boks(5, 0.1, 0.42, TRE, 0, 0.5, s * 1.15);
        for (const x of [-2, 2]) b.boks(0.14, 0.46, 0.34, TRE2, x, 0.23, s * 1.15);
    }
    b.fas(0);
    [1, 3, 2, 1, 3].forEach((f, i) => FAT[f](b, -2.1 + i * 0.98, i % 2 ? 0.18 : -0.16, 1.08));
    for (const x of [-1.5, 1.45]) {
        stang(b, [x, 1.08, 0.3], [x, 1.42, 0.3], 0.045, 0.03, GULL, 8);
        ball(b, 0.05, '*#ffd777', x, 1.5, 0.3, 0, 0, 0, [0.8, 1.7, 0.8], 1);
    }
    return b;
};
const kaka = () => {
    const b = ny();
    dreid(
        b,
        [
            [0, 0],
            [0.5, 0],
            [0.55, 0.06],
            [0.12, 0.1],
            [0.12, 0.62],
            [0.62, 0.7],
            [0.62, 0.74],
            [0, 0.72],
        ],
        16,
        GULL
    );
    FAT[0](b, 0, 0, 0.74);
    return b;
};
/** Halen, med dusken ytterst. Festet i nullpunktet, og henger bakover. */
const hale = (farge: string, dusk: string) => {
    const b = ny();
    slange(
        b,
        [
            [0, 0, 0],
            [0, -0.13, -0.17],
            [0.03, -0.42, -0.22],
            [-0.02, -0.62, -0.34],
            [0, -0.6, -0.52],
        ],
        0.046,
        0.026,
        farge,
        14,
        6
    );
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        slange(
            b,
            [
                [0, -0.6, -0.5],
                [Math.sin(a) * 0.07, -0.55 + Math.cos(a) * 0.07, -0.62],
                [Math.sin(a) * 0.03, -0.46 + Math.cos(a) * 0.03, -0.78],
            ],
            0.035,
            0.006,
            dusk,
            6,
            4
        );
    }
    return b;
};
/** Hardingfela, med bunnen mot kinnet. Buen er for seg selv. */
const fele = (s = 1) => {
    const b = ny();
    for (const [y, r, k] of [
        [-0.12, 0.15, 1],
        [0.1, 0.12, 0.95],
        [0, 0.095, 1.1],
    ] as const)
        ball(b, r * s, '#b5622b', 0, y * s, 0, 0, 0, 0, [1, k, 0.34], 2);
    b.boks(0.045 * s, 0.34 * s, 0.03 * s, '#2f2330', 0, 0.3 * s, 0.03 * s);
    ball(b, 0.045 * s, GULL, 0, 0.5 * s, 0.03 * s, 0, 0, 0, [1, 1.2, 1.2], 1);
    for (const x of [-0.012, 0, 0.012])
        stang(
            b,
            [x * s, -0.2 * s, 0.07 * s],
            [x * s, 0.45 * s, 0.055 * s],
            0.004 * s,
            0.004 * s,
            '#fff3d2',
            3
        );
    return b;
};
const bue = (s = 1) => {
    const b = ny();
    stang(b, [-0.42 * s, 0.03 * s, 0], [0.42 * s, 0.03 * s, 0], 0.013 * s, 0.009 * s, '#5b3524', 5);
    b.boks(0.8 * s, 0.006 * s, 0.018 * s, '#fff3d2', 0, 0, 0);
    return b;
};
const sekken = () => {
    const b = ny();
    dreid(
        b,
        [
            [0, 0],
            [0.62, 0.03],
            [0.74, 0.4],
            [0.6, 0.86],
            [0.42, 0.98],
            [0.56, 1.18],
        ],
        14,
        '#c9a673'
    );
    ring(b, 0.44, 0.05, '#8a5a34', TAU, 14, 0, 0.98, 0, Math.PI / 2);
    ball(b, 0.5, '#f4e3b4', 0, 1.08, 0, 0, 0, 0, [1, 0.4, 1], 2);
    return b;
};
const blomst = () => {
    const b = ny();
    for (const [x, z, h] of [
        [0, 0, 0.8],
        [-0.3, 0.12, 0.55],
        [0.28, -0.1, 0.5],
        [0.1, 0.3, 0.4],
    ] as const) {
        slange(
            b,
            [
                [x * 0.3, 0, z * 0.3],
                [x * 0.7, h * 0.5, z * 0.7],
                [x, h, z],
            ],
            0.03,
            0.02,
            '#4f8f6a',
            6,
            5
        );
        for (let i = 0; i < 6; i++) {
            const a = i * 1.047;
            ball(
                b,
                0.12,
                i % 2 ? '*#a88cf0' : '*#c4adff',
                x + Math.sin(a) * 0.11,
                h + 0.02,
                z + Math.cos(a) * 0.11,
                0,
                a,
                0,
                [0.62, 0.4, 1.15],
                1
            );
        }
        ball(b, 0.06, '*#fff0a8', x, h + 0.05, z, 0, 0, 0, 1, 1);
    }
    return b;
};
/** Rota som kommer gjennom taket, med gylden kvae på. */
const rot = () => {
    const b = ny();
    slange(
        b,
        [
            [0.3, 4.6, 0.6],
            [0.1, 3, 0.3],
            [0, 1.4, 0],
            [-0.4, 0.3, -0.2],
            [-0.9, -0.1, -0.5],
        ],
        0.46,
        0.2,
        TRE2,
        16,
        8
    );
    slange(
        b,
        [
            [0, 1.6, 0],
            [0.5, 0.6, -0.2],
            [1, -0.1, 0],
        ],
        0.26,
        0.12,
        TRE,
        10,
        7
    );
    for (const [x, y, z, r] of [
        [-0.05, 1.35, -0.36, 0.2],
        [0.1, 1, -0.38, 0.14],
        [-0.2, 1.75, -0.3, 0.12],
    ] as const)
        ball(b, r, '*#f0a02c', x, y, z, 0, 0, 0, [1, 1.3, 0.8], 2);
    return b;
};
/** Steinene fossen faller over. Fronten er mot +z. */
const fosseberg = () => {
    fro(33);
    const b = ny();
    for (let i = 0; i < 20; i++) {
        const s = (i % 2 ? 1 : -1) * (1.5 + tilf() * 1.3);
        b.stein(
            0.7 + tilf() * 0.6,
            ['#6d7f93', '#5b6c82', '#7f91a4'][i % 3],
            s,
            0.3 + (i / 20) * 5,
            -0.7 - tilf(),
            tilf() * 3,
            tilf() * 3,
            0
        );
    }
    for (let i = 0; i < 13; i++) {
        const a = (i / 12 - 0.5) * 3.6;
        b.stein(
            0.34 + tilf() * 0.2,
            '#7f91a4',
            Math.sin(a) * 3,
            0.1,
            0.4 + Math.cos(a) * 2.5,
            tilf() * 3,
            tilf() * 3,
            0
        );
    }
    return b;
};
/** Buen av gull der bruden står, fast i en tryllering. */
const brudebue = () => {
    const b = ny();
    dreid(
        b,
        [
            [0, 0],
            [2.3, 0],
            [2.3, 0.18],
            [2, 0.24],
            [2, 0.34],
            [0, 0.34],
        ],
        26,
        '#e9dcc0'
    );
    ring(b, 2.15, 0.07, GULL, TAU, 34, 0, 0.24, 0, Math.PI / 2);
    for (const s of [-1, 1])
        slange(
            b,
            [
                [s * 1.8, 0.3, -0.3],
                [s * 1.9, 2.4, -0.3],
                [s * 1.2, 3.7, -0.3],
                [0, 4.2, -0.3],
            ],
            0.13,
            0.09,
            GULL,
            18,
            8
        );
    for (let i = 0; i < 26; i++) {
        const u = (i / 25 - 0.5) * 2,
            x = Math.sin(u * 1.4) * 1.9,
            y = 1 + Math.cos(u * 1.4) * 3.1;
        ball(
            b,
            0.2,
            ['#ff9ab0', '#fff2e4', '#e0506c'][i % 3],
            x,
            y,
            -0.16,
            0,
            i,
            0,
            [1, 1, 0.7],
            1
        );
    }
    return b;
};
/** En papirlykt i lenka under taket. */
const lykt = () => {
    const b = ny();
    ball(b, 0.2, '*#ffc766', 0, -0.2, 0, 0, 0, 0, [1, 1.15, 1], 1);
    b.ror(0.09, 0.09, 0.05, 8, GULL2, 0, 0.03, 0);
    b.ror(0.09, 0.09, 0.05, 8, GULL2, 0, -0.44, 0);
    return b;
};
/** Teppet i brudekammeret. */
const teppe = () => {
    const b = ny();
    [
        [2.7, '#7d2032'],
        [2.35, '#e8d3a4'],
        [2.15, '#b23a48'],
        [1.35, '#e8d3a4'],
        [1.2, '#33507f'],
        [0.45, GULL],
    ].forEach(([r, f], i) =>
        b.ror(r as number, r as number, 0.03, 26, f as string, 0, 0.012 + i * 0.012, 0)
    );
    return b;
};
/** Speilet hun ser seg i. Hun kjenner ikke den hun ser. */
const speil = () => {
    const b = ny();
    b.boks(1.5, 0.12, 0.7, TRE2, 0, 0.06, 0);
    for (const s of [-1, 1]) {
        stang(b, [s * 0.72, 0.1, 0], [s * 0.72, 2.1, 0], 0.07, 0.05, GULL2, 7);
        ball(b, 0.11, GULL, s * 0.72, 2.18, 0, 0, 0, 0, 1, 1);
    }
    ball(b, 0.6, '*#a9c8e8', 0, 1.5, 0, 0, 0, 0, [0.92, 1.5, 0.05], 2);
    for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        ball(
            b,
            i % 5 ? 0.075 : 0.13,
            i % 5 ? GULL : ROD,
            Math.sin(a) * 0.6,
            1.5 + Math.cos(a) * 0.95,
            0,
            0,
            0,
            0,
            1,
            1
        );
    }
    return b;
};
/** Brudekista, med kjoler som henger ut. */
const brudekiste = () => {
    const b = ny();
    b.fas(0.05).boks(1.9, 0.85, 0.95, '#33507f', 0, 0.46, 0);
    b.boks(2, 0.14, 1.02, '#26406a', 0, 0.94, 0);
    b.fas(0);
    for (const x of [-0.72, 0.72]) b.boks(0.12, 0.9, 1.04, GULL2, x, 0.47, 0);
    b.boks(0.5, 0.42, 0.06, '#f4e9dc', -0.2, 0.74, 0.5, 0.06, 0, 0.05);
    b.boks(0.3, 0.32, 0.06, ROD, 0.24, 0.79, 0.51, 0.06, 0, -0.08);
    for (const [x, z, h] of [
        [-0.6, 0, 0.36],
        [-0.36, 0.14, 0.24],
        [0.62, -0.1, 0.3],
    ]) {
        stang(b, [x, 1, z], [x, 1 + h, z], 0.055, 0.05, '#f7efe0', 7);
        ball(b, 0.05, '*#ffd777', x, 1.09 + h, z, 0, 0, 0, [0.8, 1.7, 0.8], 1);
    }
    return b;
};
const OPPSKRIFT: Record<string, () => T.BufferGeometry> = {
    bord: () => langbord().geo(0.3),
    kake: () => kaka().geo(0.2),
    hale0: () => hale('#c98a4e', '#5b3524').geo(0.1),
    hale1: () => hale('#e8d3b0', '#a8683a').geo(0.1),
    fele: () => fele().geo(0.1),
    storfele: () => fele(1.5).geo(0.1),
    bue: () => bue().geo(0.1),
    storbue: () => bue(1.5).geo(0.1),
    sekk: () => sekken().geo(0.3),
    blom: () => blomst().geo(0.1),
    rot: () => rot().geo(0.3),
    foss: () => fosseberg().geo(0.35),
    bue2: () => brudebue().geo(0.2),
    lykt: () => lykt().geo(0),
    teppe: () => teppe().geo(0.2),
    speil: () => speil().geo(0.1),
    brudekiste: () => brudekiste().geo(0.3),
    gryte,
    benk,
};
BRYLLUPSPLAN.porter.forEach((p) => {
    OPPSKRIFT[`dor${p.id}`] = () => dor(BRYLLUPSPLAN.ganger[p.gang][2] + 0.9, p.id).geo(0.3);
});
const lager = new Map<string, T.BufferGeometry>();
const form = (navn: string) => {
    let g = lager.get(navn);
    if (!g) lager.set(navn, (g = OPPSKRIFT[navn]()));
    return g;
};
export function* forberedBryllup() {
    for (const navn of Object.keys(OPPSKRIFT)) {
        form(navn);
        yield;
    }
}
export const glemBryllup = () => {
    for (const g of lager.values()) g.dispose();
    lager.clear();
};

/* ---------- gulvet som danser ---------- */
/** Flisene i ringer. De nærmest midten lyser først, og lyset går utover på hvert slag. */
class Dansegulv {
    private m: T.InstancedMesh;
    private ringnr: number[] = [];
    private plass: number[] = [];
    private readonly mat: T.MeshBasicMaterial;
    private readonly ringer: number;
    constructor(til: T.Object3D, x: number, y: number, z: number, r: number, ringer: number) {
        this.ringer = ringer;
        const antall = Array.from({ length: ringer }, (_, i) => 6 + i * 6),
            n = antall.reduce((a, b) => a + b, 0),
            b = r / ringer;
        this.mat = new T.MeshBasicMaterial({
            transparent: true,
            opacity: 0.5,
            blending: T.AdditiveBlending,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -3,
            polygonOffsetUnits: -3,
        });
        this.m = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.mat, n);
        let k = 0;
        antall.forEach((a, i) => {
            for (let j = 0; j < a; j++) {
                const v = ((j + (i % 2) * 0.5) / a) * TAU,
                    d = (i + 0.5) * b;
                E.set(0, v, 0);
                M.compose(
                    V.set(x + Math.sin(v) * d, y + 0.05, z + Math.cos(v) * d),
                    Q.setFromEuler(E),
                    new T.Vector3((TAU * d) / a - 0.16, 1, b - 0.16)
                );
                this.m.setMatrixAt(k++, M);
                this.ringnr.push(i);
                this.plass.push(j);
            }
        });
        this.m.setColorAt(0, F.set('#000'));
        this.m.frustumCulled = false;
        this.m.renderOrder = 3;
        til.add(this.m);
    }
    /** `slag` er der musikken er. `fart` bestemmer fargen: gull, oransje og rosa. */
    tegn(slag: number, styrke: number, del: number) {
        this.m.visible = styrke > 0.02;
        if (!this.m.visible) return;
        const u = slag - Math.floor(slag),
            nr = Math.floor(slag),
            fram = u * (this.ringer + 1.5);
        for (let i = 0; i < this.ringnr.length; i++) {
            const r = this.ringnr[i],
                bolge = Math.max(0, 1 - Math.abs(fram - r) / 1.2) * (1 - u * 0.6),
                rute = (this.plass[i] + r + nr) % 2 ? 0.16 : 0.05;
            F.copy(del > 1 ? ROSA : del > 0 && r % 2 ? ROSA : r % 3 === 1 ? FIOL : VARMT);
            this.m.setColorAt(i, F.multiplyScalar((rute * (1 - u) + 0.05 + bolge * 0.75) * styrke));
        }
        this.m.instanceColor!.needsUpdate = true;
    }
    dispose() {
        this.m.geometry.dispose();
        this.mat.dispose();
        this.m.dispose();
    }
}

/** Strengene av lys i fossen. De tennes når Fossegrimen lærer deg slåtten, og dirrer når noen slår dem an. */
const STRENGFARGE = ['#ff9ab0', '#ff9a3c', '#fff2a0', '#9ff0c0', '#9ad8ff'];
class Strenger {
    private g = new T.PlaneGeometry(0.5, STRENG.topp - STRENG.bunn, 1, 24);
    private l: { m: T.Mesh; mat: T.ShaderMaterial; slag: number; hint: number }[] = [];
    private synlig = 0;
    constructor(til: T.Object3D, y: number) {
        for (let i = 0; i < STRENGER; i++) {
            const mat = new T.ShaderMaterial({
                    transparent: true,
                    depthWrite: false,
                    blending: T.AdditiveBlending,
                    side: T.DoubleSide,
                    uniforms: {
                        tid: felles.tid,
                        slag: { value: 0 },
                        syn: { value: 0 },
                        farge: { value: new T.Color(STRENGFARGE[i]) },
                    },
                    vertexShader: `uniform float tid, slag; varying vec2 vUv2;
 void main(){ vUv2 = uv; vec3 p = position;
  p.x += sin(uv.y * 3.1416) * sin(tid * 70.) * slag * .07;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
                    fragmentShader: `uniform float slag, syn; uniform vec3 farge; varying vec2 vUv2;
 void main(){ float d = abs(vUv2.x - .5) * 2.;
  float kjerne = smoothstep(.11 + slag * .1, .02, d), glo = pow(max(0., 1. - d), 2.5) * (.16 + slag * .9);
  float ende = smoothstep(0., .1, vUv2.y) * smoothstep(1., .86, vUv2.y);
  gl_FragColor = vec4(mix(farge, vec3(1.), kjerne * (.25 + slag * .6)), (kjerne * (.6 + slag * .4) + glo) * ende * syn); }`,
                }),
                m = new T.Mesh(this.g, mat),
                p = vedFossen(strengX(i), STRENG.z);
            m.position.set(p.x, y + (STRENG.topp + STRENG.bunn) / 2, p.z);
            m.rotation.y = FOSS.r;
            m.renderOrder = 8;
            m.visible = false;
            til.add(m);
            this.l.push({ m, mat, slag: 0, hint: 0 });
        }
    }
    slaa(i: number) {
        this.l[i].slag = 1;
    }
    /** `hint` er strengen som skal lokke litt på deg, eller -1. */
    steg(dt: number, paa: boolean, hint: number) {
        this.synlig = klem(this.synlig + dt * (paa ? 0.8 : -1.4), 0, 1);
        this.l.forEach((q, i) => {
            q.slag = Math.max(0, q.slag - dt * 2.2);
            q.hint = klem(q.hint + dt * (i === hint ? 1.6 : -4), 0, 1);
            q.m.visible = this.synlig > 0;
            q.mat.uniforms.slag.value = Math.max(
                q.slag,
                q.hint * (0.28 + 0.2 * Math.sin(felles.tid.value * 5))
            );
            q.mat.uniforms.syn.value = klem(this.synlig * 2 - i * 0.2, 0, 1);
        });
    }
    dispose() {
        this.g.dispose();
        for (const q of this.l) q.mat.dispose();
    }
}

type Dorbilde = { id: number; g: T.Group; y: number; x: number; z: number; t: number | null };
export type Halen = {
    x: number;
    y: number;
    z: number;
    r: number;
    stor: number;
    sving: number;
    slag: 0 | 1;
};

export class Bryllupsscene {
    readonly rot = new T.Group();
    private h: Hule;
    private mat = stoff();
    private vegg = stoff({}, 'vegg');
    private lys: Myk;
    private vann: Myk;
    private dorer: Dorbilde[] = [];
    private gulvene: [Dansegulv, Dansegulv];
    private haler: T.InstancedMesh[] = [];
    private lykter: T.InstancedMesh;
    private lyktsted: { x: number; y: number; z: number; f: number }[] = [];
    private borte: { o: T.Object3D; x: number; z: number }[] = [];
    private blomster: T.Mesh[] = [];
    private feler: { fele: T.Mesh; bue: T.Mesh }[] = [];
    private takt: T.Mesh;
    private maal: T.Mesh;
    private taktmat = [0, 1].map(
        () =>
            new T.MeshBasicMaterial({
                color: '#fff4d8',
                transparent: true,
                blending: T.AdditiveBlending,
                depthWrite: false,
                depthTest: false,
                fog: false,
                side: T.DoubleSide,
            })
    );
    private traff = { t: 1, godt: false };
    readonly strenger: Strenger;

    constructor(h: Hule, hoy: boolean) {
        this.h = h;
        this.lys = new Myk(this.rot, 420, { lys: true, kant: 0 });
        this.vann = new Myk(this.rot, 170);
        for (const q of h.porter) {
            const g = new T.Group(),
                y = gulvI(h, q.x, q.z);
            this.mesh(form(`dor${q.id}`), g, this.vegg);
            g.position.set(q.x, y, q.z);
            g.rotation.y = q.r + Math.PI;
            this.rot.add(g);
            this.dorer.push({ id: q.id, g, y, x: q.x, z: q.z, t: null });
        }
        for (const p of BORD) this.sett('bord', p, p.r);
        this.sett('kake', KAKA);
        this.sett('gryte', GRYTA);
        this.sett('sekk', GRYNSEKK, 0.4);
        this.sett('benk', BENKEN, BENKEN.r);
        this.sett('rot', KVAEN, 0);
        this.sett('foss', FOSS, FOSS.r);
        this.strenger = new Strenger(this.rot, gulvI(h, FOSS.x, FOSS.z));
        this.sett('bue2', BRUDEBUR);
        this.sett('teppe', ASTRID);
        this.sett('speil', SPEILET, SPEILET.r);
        this.sett('brudekiste', BRUDEKISTA, BRUDEKISTA.r);
        BLOMSTER.forEach((p, i) => this.blomster.push(this.sett('blom', p, i * 2, 1.2)));
        this.gulvene = [
            new Dansegulv(this.rot, SALEN.x, gulvI(h, SALEN.x, SALEN.z), SALEN.z, 6.4, hoy ? 5 : 4),
            new Dansegulv(
                this.rot,
                VIELSEN.x,
                gulvI(h, VIELSEN.x, VIELSEN.z),
                VIELSEN.z,
                11,
                hoy ? 7 : 5
            ),
        ];
        for (const i of [0, 1]) {
            const m = new T.InstancedMesh(form(`hale${i}`), this.mat, 22);
            m.castShadow = true;
            m.frustumCulled = false;
            m.count = 0;
            m.setColorAt(0, F.set('#fff'));
            this.rot.add(m);
            this.haler.push(m);
        }
        this.lykter = this.lenkene();
        for (const i of [0, 1]) {
            const f = this.mesh(form(i ? 'storfele' : 'fele'), this.rot),
                b = this.mesh(form(i ? 'storbue' : 'bue'), this.rot);
            f.visible = b.visible = false;
            this.feler.push({ fele: f, bue: b });
        }
        const lag = (a: number, b: number, mat: T.Material) => {
            const m = new T.Mesh(new T.RingGeometry(a, b, 48).rotateX(-Math.PI / 2), mat);
            m.renderOrder = 9;
            m.visible = false;
            this.rot.add(m);
            return m;
        };
        this.maal = lag(0.94, 1.04, this.taktmat[0]);
        this.takt = lag(0.95, 1.03, this.taktmat[1]);
    }
    private mesh(g: T.BufferGeometry, til: T.Object3D, mat: T.Material = this.mat) {
        const m = new T.Mesh(g, mat);
        m.castShadow = m.receiveShadow = true;
        til.add(m);
        return m;
    }
    private sett(navn: string, p: P, r = 0, s = 1) {
        const o = this.mesh(form(navn), this.rot);
        o.position.set(p.x, gulvI(this.h, p.x, p.z), p.z);
        o.rotation.y = r;
        o.scale.setScalar(s);
        this.borte.push({ o, x: p.x, z: p.z });
        return o;
    }
    /** Lenker med lykter på kryss og tvers under taket. */
    private lenkene() {
        const lenker: [P, number, number, number][] = [];
        for (let i = 0; i < 7; i++) lenker.push([SALEN, 13.4, i * 0.449, 11]);
        for (let i = 0; i < 5; i++) lenker.push([VIELSEN, 14.4, i * 0.628 + 0.2, 11]);
        for (let i = 0; i < 4; i++)
            lenker.push([{ x: ASTRID.x, z: ASTRID.z + 3.6 }, 6.4, i * 0.785, 7]);
        for (const [m, r, v, n] of lenker) {
            const y0 = gulvI(this.h, m.x, m.z) + TAKET;
            for (let i = 0; i < n; i++) {
                const u = i / (n - 1) - 0.5;
                // Den midterste er felles for alle lenkene.
                if (Math.abs(u) < 0.01 && v > 0.25) continue;
                this.lyktsted.push({
                    x: m.x + Math.sin(v) * u * 2 * r,
                    y: y0 - (1 - (u * 2) ** 2) * 0.9 + 0.35,
                    z: m.z + Math.cos(v) * u * 2 * r,
                    f: i + v * 7,
                });
            }
        }
        const m = new T.InstancedMesh(form('lykt'), this.mat, this.lyktsted.length);
        this.lyktsted.forEach((q, i) => m.setMatrixAt(i, M.makeTranslation(q.x, q.y, q.z)));
        m.setColorAt(0, F.set('#fff'));
        for (let i = 0; i < this.lyktsted.length; i++) m.setColorAt(i, F);
        m.frustumCulled = false;
        this.rot.add(m);
        return m;
    }

    /* ---------- det som skjer ---------- */
    /** Døra går ned i gulvet. Med `straks` var den åpen fra før. */
    aapne(id: number, straks = false) {
        const p = this.dorer.find((q) => q.id === id);
        if (p && p.t === null) p.t = straks ? 99 : 0;
    }
    blomst(i: number, der: boolean) {
        this.blomster[i].userData.tatt = !der;
    }
    /** Du slo. Ringen rundt deg svarer med en gang. */
    slo(godt: boolean) {
        this.traff = { t: 0, godt };
    }
    /** Ringen som krymper mot føttene dine, og er helt inne akkurat på slaget. */
    ring(jeg: { x: number; y: number; z: number } | null, slag: number) {
        this.takt.visible = this.maal.visible = !!jeg;
        if (!jeg) return;
        const u = slag - Math.floor(slag),
            q = this.traff,
            lys = 1 - klem(q.t / 0.28, 0, 1);
        for (const m of [this.takt, this.maal]) m.position.set(jeg.x, jeg.y + 0.09, jeg.z);
        this.takt.scale.setScalar(1 + (1 - u) * 1.7);
        this.maal.scale.setScalar(1 + lys * (q.godt ? 0.45 : 0));
        this.taktmat[1].opacity = 0.15 + u * 0.75;
        this.taktmat[0].color.set(lys > 0 ? (q.godt ? '#ffe27a' : '#8f8296') : '#fff4d8');
        this.taktmat[0].opacity = 0.42 + lys * 0.5;
    }
    /** Fela under haka på en spillemann. `nr` 0 er den lille, 1 er fela til Fossegrimen. */
    spill(
        nr: 0 | 1,
        p: { x: number; y: number; z: number; r: number } | null,
        strok: number,
        stor = 1
    ) {
        const { fele: f, bue: b } = this.feler[nr];
        f.visible = b.visible = !!p;
        if (!p) return;
        const si = Math.sin(p.r),
            co = Math.cos(p.r),
            paa = (m: T.Object3D, x: number, y: number, z: number) =>
                m.position.set(p.x + x * co + z * si, p.y + y, p.z - x * si + z * co);
        paa(f, 0.2 * stor, 1.36 * stor, 0.3 * stor);
        f.rotation.set(1.15, p.r + 0.75, -0.25, 'YXZ');
        paa(b, (0.12 + Math.sin(strok) * 0.2) * stor, 1.45 * stor, 0.36 * stor);
        b.rotation.set(0, p.r - 0.5, 0.25);
    }
    haleneTil(l: Halen[]) {
        const n = [0, 0];
        for (const q of l) {
            const m = this.haler[q.slag];
            if (n[q.slag] >= 22) continue;
            E.set(0.15 + Math.abs(q.sving) * 0.3, q.r + q.sving, q.sving * 0.5, 'YXZ');
            M.compose(V.set(q.x, q.y, q.z), Q.setFromEuler(E), EN.setScalar(q.stor));
            m.setColorAt(n[q.slag], F.set('#ffffff'));
            m.setMatrixAt(n[q.slag]++, M);
        }
        this.haler.forEach((m, i) => {
            m.count = n[i];
            m.instanceMatrix.needsUpdate = true;
            if (m.instanceColor) m.instanceColor.needsUpdate = true;
        });
    }
    steg(
        dt: number,
        jeg: P,
        o: { slag: number; dans: number; kamp: number; del: number; bur: number; stoy: number }
    ) {
        const l = this.lys,
            v = this.vann,
            t = felles.tid.value,
            puls = Math.exp(-(o.slag - Math.floor(o.slag)) * 3.2);
        l.tom();
        v.tom();
        this.traff.t += dt;
        for (const q of this.borte)
            q.o.visible = !q.o.userData.tatt && Math.hypot(q.x - jeg.x, q.z - jeg.z) < LANGT;
        for (const p of this.dorer) {
            if (p.t !== null) p.t += dt;
            const u = p.t === null ? 0 : klem((p.t - 0.35) / 1.5, 0, 1);
            p.g.visible = u < 1 && Math.hypot(p.x - jeg.x, p.z - jeg.z) < LANGT;
            if (p.g.visible) p.g.position.y = p.y - u * u * (DORHOYDE + 1);
        }
        this.gulvene[0].tegn(
            o.slag,
            o.dans * (Math.hypot(SALEN.x - jeg.x, SALEN.z - jeg.z) < 34 ? 1 : 0),
            0
        );
        this.gulvene[1].tegn(o.slag, o.kamp, o.del);
        this.lyktsted.forEach((q, i) => {
            const d = Math.hypot(q.x - jeg.x, q.z - jeg.z);
            if (d > 30) return;
            l.legg(
                q.x,
                q.y - 0.2,
                q.z,
                0.75 + puls * 0.22 + Math.sin(t * 3 + q.f) * 0.05,
                i % 4 === 2 ? ROSA : VARMT,
                0.32 * (1 - d / 32)
            );
        });
        this.fossen(l, v, t, jeg);
        for (const [i, p] of BLOMSTER.entries())
            if (this.blomster[i].visible)
                l.legg(
                    p.x,
                    gulvI(this.h, p.x, p.z) + 0.8,
                    p.z,
                    1.3 + Math.sin(t * 2 + i) * 0.12,
                    FIOL,
                    0.4
                );
        if (Math.hypot(GRYTA.x - jeg.x, GRYTA.z - jeg.z) < 24)
            for (let i = 0; i < 6; i++) {
                const u = (t * 0.34 + i / 6) % 1;
                v.legg(
                    GRYTA.x + Math.sin(i * 2.1 + t) * 0.22,
                    gulvI(this.h, GRYTA.x, GRYTA.z) + 1.4 + u * 2.4,
                    GRYTA.z + Math.cos(i * 1.7) * 0.2,
                    0.3 + u * 0.75,
                    '#f2e8f8',
                    0.28 * (1 - u),
                    { r: i }
                );
            }
        this.buret(l, t, o.bur, jeg);
        l.ferdig();
        v.ferdig();
    }
    private fossen(l: Myk, v: Myk, t: number, jeg: P) {
        if (Math.hypot(FOSS.x - jeg.x, FOSS.z - jeg.z) > 40) return;
        const y = gulvI(this.h, FOSS.x, FOSS.z),
            si = Math.sin(FOSS.r),
            co = Math.cos(FOSS.r);
        for (let i = 0; i < 84; i++) {
            const u = (t * 0.85 + i * 0.618) % 1,
                x = (((i * 0.377) % 1) - 0.5) * 2.1,
                z = 0.15 + u * 0.7;
            v.legg(
                FOSS.x + x * co + z * si,
                y + 5.6 * (1 - u * u),
                FOSS.z - x * si + z * co,
                0.34 + u * 0.16,
                i % 3 ? '#a9dcf2' : '#f2fbff',
                0.62,
                { lang: 2.3 }
            );
        }
        for (let i = 0; i < 26; i++) {
            const u = (t * 0.6 + i / 26) % 1,
                a = i * 2.4,
                d = 0.5 + u * 1.9,
                x = Math.sin(a) * d,
                z = 1.2 + Math.cos(a) * d * 0.7;
            v.legg(
                FOSS.x + x * co + z * si,
                y + 0.2 + Math.sin(u * 3.1) * 0.7,
                FOSS.z - x * si + z * co,
                0.3 + u * 0.5,
                '#f2fbff',
                0.4 * (1 - u),
                { r: i }
            );
        }
        l.legg(FOSS.x + si, y + 2.4, FOSS.z + co, 3.4, BLAATT, 0.22);
    }
    /** Lyset som holder på bruden. Det svikter når brudgommen mister pusten. */
    private buret(l: Myk, t: number, styrke: number, jeg: P) {
        if (styrke <= 0.02 || Math.hypot(BRUDEBUR.x - jeg.x, BRUDEBUR.z - jeg.z) > 44) return;
        const y = gulvI(this.h, BRUDEBUR.x, BRUDEBUR.z);
        for (let i = 0; i < 40; i++) {
            const u = (t * 0.25 + i / 40) % 1,
                a = i * 2.4 + t * 0.9;
            l.legg(
                BRUDEBUR.x + Math.sin(a) * 1.35,
                y + 0.4 + u * 3,
                BRUDEBUR.z + Math.cos(a) * 1.35,
                0.2 + Math.sin(u * 3.14) * 0.16,
                i % 3 ? VARMT : ROSA,
                0.85 * styrke * Math.sin(u * 3.14)
            );
        }
        l.legg(BRUDEBUR.x, y + 1.6, BRUDEBUR.z, 2.6, HVITT, 0.3 * styrke);
    }
    /** Lyset rundt Astrid i kammeret, til hun kjenner igjen brevet. */
    trylle(t: number, styrke: number) {
        if (styrke <= 0.02) return;
        const y = gulvI(this.h, ASTRID.x, ASTRID.z);
        for (let i = 0; i < 14; i++) {
            const a = i * 0.449 + t * 1.3;
            this.lys.legg(
                ASTRID.x + Math.sin(a) * 0.95,
                y + 1.9 + Math.sin(a * 2 + t) * 0.2,
                ASTRID.z + Math.cos(a) * 0.95,
                0.17,
                i % 2 ? ROSA : VARMT,
                0.9 * styrke
            );
        }
    }
    dispose() {
        this.strenger.dispose();
        this.lys.dispose();
        this.vann.dispose();
        this.mat.dispose();
        this.vegg.dispose();
        for (const g of this.gulvene) g.dispose();
        for (const m of [...this.haler, this.lykter]) m.dispose();
        for (const m of [this.takt, this.maal]) m.geometry.dispose();
        for (const m of this.taktmat) m.dispose();
        this.rot.removeFromParent();
    }
}

/* ---------- berget ute ---------- */
const R = 13,
    H = 10.5;
/** Hvor langt ut berget går i hver retning. Ujevnt, så det ser ut som det har ligget der bestandig. */
const kant = (v: number) => R * (0.9 + stoy(Math.sin(v) * 1.6 + 7, Math.cos(v) * 1.6 + 3) * 0.24);
const bergform = () => {
    const nv = 44,
        nh = 11,
        p: number[] = [],
        c: number[] = [],
        tint: number[] = [],
        punkt = (i: number, j: number): [number, number, number] => {
            const v = (i / nv) * TAU,
                u = j / nh,
                b = kant(v) * Math.cos(Math.min(1, u * 1.02) * 1.57) ** 0.55,
                bul = 1 + (stoy(i * 0.9, j * 0.8 + 4) - 0.2) * 0.16;
            return [
                Math.sin(v) * b * bul,
                u * H + stoy(Math.sin(v) * 3 + 2, u * 5) * 0.9 - 0.7,
                Math.cos(v) * b * bul,
            ];
        },
        legg = (a: number[], b: number[], d: number[]) => {
            const nx = (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]),
                ny2 = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]),
                nz = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]),
                opp = ny2 / (Math.hypot(nx, ny2, nz) || 1);
            for (const q of [a, b, d]) {
                p.push(...q);
                const s = stoy(q[0] * 0.5, q[2] * 0.5 + q[1]);
                F.set(opp > 0.62 + s * 0.2 ? '#7d9a45' : '#a3917c');
                if (opp <= 0.62) F.lerp(V2.set('#7d6b5c'), klem(0.5 + s, 0, 1));
                else F.lerp(V2.set('#8fb552'), klem(s + 0.4, 0, 1));
                c.push(F.r, F.g, F.b);
                tint.push(0);
            }
        };
    for (let j = 0; j < nh; j++)
        for (let i = 0; i < nv; i++) {
            const a = punkt(i, j),
                b = punkt(i + 1, j),
                d = punkt(i + 1, j + 1),
                e = punkt(i, j + 1);
            legg(a, b, d);
            legg(a, d, e);
        }
    // Undersiden, som du ser når berget er oppe: gull og røtter.
    for (let i = 0; i < nv; i++) {
        const a = punkt(i, 0),
            b = punkt(i + 1, 0);
        for (const q of [b, a, [0, 0.9, 0]]) {
            p.push(q[0], q[1], q[2]);
            // Lyset der inne farger hele undersiden.
            F.set(q[0] || q[2] ? '#c9742c' : '#ffd98a');
            c.push(F.r, F.g, F.b);
            tint.push(-2);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setAttribute('tint', new T.Float32BufferAttribute(tint, 1));
    g.setAttribute('emne', new T.Float32BufferAttribute(new Float32Array(p.length), 3));
    g.computeVertexNormals();
    return g;
};
const V2 = new T.Color();
const soyle = () => {
    const b = ny();
    dreid(
        b,
        [
            [0, 0],
            [0.95, 0],
            [0.95, 0.3],
            [0.62, 0.55],
            [0.5, 1.2],
            [0.5, 4.6],
            [0.62, 5.2],
            [0.95, 5.5],
            [0.95, 6],
            [0, 6],
        ],
        14,
        GULL
    );
    for (let i = 0; i < 4; i++) {
        const p: [number, number, number][] = [];
        for (let k = 0; k <= 12; k++) {
            const a = k * 0.62 + i * 1.571;
            p.push([Math.sin(a) * 0.54, 0.9 + k * 0.32, Math.cos(a) * 0.54]);
        }
        slange(b, p, 0.07, 0.07, '*#ffcf6a', 26, 5);
    }
    return b.geo(0.2);
};
export class Huldreberg {
    readonly rot = new T.Group();
    private berg = new T.Group();
    private lys: Myk;
    private mat = stoff();
    private soyler: T.Mesh[] = [];
    private geo: T.BufferGeometry[] = [];
    private dansere: { v: number; r: number; f: number }[] = [];
    constructor(til: T.Object3D, x: number, y: number, z: number, blad: T.Material) {
        const m = (g: T.BufferGeometry, p: T.Object3D, mat: T.Material = this.mat) => {
            this.geo.push(g);
            const o = new T.Mesh(g, mat);
            o.castShadow = o.receiveShadow = true;
            p.add(o);
            return o;
        };
        m(bergform(), this.berg);
        const g = soyle();
        for (const v of [0.6, 2.2, 3.75, 5.3]) {
            const o = m(g, this.rot);
            o.position.set(Math.sin(v) * 7.6, -6, Math.cos(v) * 7.6);
            this.soyler.push(o);
        }
        // Grantrærne på toppen svaier med når berget løfter seg.
        const r = lagTilfeldig(5),
            traer = new T.InstancedMesh(TREFORMER.gran[0].naer(), blad, 8);
        for (let i = 0; i < 8; i++) {
            const v = i * 0.9 + r() * 0.4,
                d = 1.5 + r() * 5.4;
            M.compose(
                V.set(Math.sin(v) * d, H * Math.sqrt(1 - (d / R) ** 2) - 1, Math.cos(v) * d),
                Q.setFromEuler(E.set((r() - 0.5) * 0.16, r() * 6, (r() - 0.5) * 0.16)),
                new T.Vector3().setScalar(0.42 + r() * 0.3)
            );
            traer.setMatrixAt(i, M);
            traer.setColorAt(i, F.set('#ffffff'));
        }
        traer.castShadow = true;
        traer.frustumCulled = false;
        this.traer = traer;
        this.berg.add(traer);
        this.rot.add(this.berg);
        this.lys = new Myk(this.rot, 130, { lys: true, kant: 0 });
        this.rot.position.set(x, y, z);
        for (let i = 0; i < 9; i++)
            this.dansere.push({ v: i * 0.698, r: 3.2 + (i % 2) * 1.6, f: r() * 6 });
        til.add(this.rot);
    }
    private traer: T.InstancedMesh;
    /** `oppe` er 0 når berget ligger stille, og 1 når det står på søylene. */
    steg(oppe: number, inn: number, rister: number) {
        const t = felles.tid.value,
            l = this.lys;
        this.berg.position.set(
            Math.sin(t * 47) * 0.07 * rister,
            oppe * LOFT,
            Math.sin(t * 53) * 0.07 * rister
        );
        this.berg.rotation.z = Math.sin(t * 1.1) * 0.006 * oppe;
        for (const s of this.soyler) {
            s.visible = oppe > 0.01;
            s.position.y = -6 + oppe * (LOFT + 0.9);
        }
        l.tom();
        if (oppe > 0.02) {
            const p = this.rot.position,
                puls = 0.85 + 0.15 * Math.max(0, Math.sin(t * 10.9));
            for (const [d, y, s, a] of [
                [0, 1.4, 7, 0.5],
                [0, 2.4, 4.4, 0.6],
                [-6, 2, 5, 0.34],
                [6, 2, 5, 0.34],
            ])
                l.legg(p.x + d, p.y + y * oppe, p.z, s * puls, VARMT, a * oppe);
            for (let i = 0; i < 26; i++) {
                const v = i * 0.2417;
                l.legg(
                    p.x + Math.sin(v) * 10.6,
                    p.y + 0.5 + LOFT * 0.4 * oppe,
                    p.z + Math.cos(v) * 10.6,
                    2.2,
                    VARMT,
                    0.2 * oppe * puls
                );
            }
            // De som danser der inne, er bare lys i lyset herfra.
            this.dansere.forEach((q, i) => {
                const v = q.v + t * 0.7,
                    x = p.x + Math.sin(v) * q.r,
                    z = p.z + Math.cos(v) * q.r,
                    y = p.y + Math.abs(Math.sin(t * 5.4 + q.f)) * 0.5;
                for (let k = 0; k < 3; k++)
                    l.legg(
                        x,
                        y + 0.5 + k * 0.55,
                        z,
                        0.62 - k * 0.12,
                        i % 3 ? ROSA : HVITT,
                        0.65 * oppe
                    );
            });
            // Gnister som viser hvor du går inn.
            for (let i = 0; i < 18; i++) {
                const u = (t * 0.3 + i / 18) % 1,
                    d = 17 - u * 8,
                    v = inn + Math.sin(i * 2.4) * 0.16;
                l.legg(
                    p.x + Math.sin(v) * d,
                    p.y + 0.6 + Math.sin(u * 3.1) * 1.2,
                    p.z + Math.cos(v) * d,
                    0.24,
                    HVITT,
                    Math.sin(u * 3.1) * oppe
                );
            }
        }
        l.ferdig();
    }
    dispose() {
        for (const g of new Set(this.geo)) g.dispose();
        this.traer.dispose();
        this.lys.dispose();
        this.mat.dispose();
        this.rot.removeFromParent();
    }
}
