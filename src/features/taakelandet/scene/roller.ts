// De som jobber i byen: klær, hatter og det de har i hendene. Hver rolle ser lik ut i boden
// og på bildet i vinduet. Nullpunktene er de samme som i figur.ts: hodet, kroppen og hendene.

import * as T from 'three';
import { bland } from '../regler/tall';
import { fro, ny, type Bygg } from './bygg';
import { ball, dreid, lokk, ring, slange, stang, toy } from './former';
import type { Stilling, Utseende } from './figur';
import { oyroller, type Oyrolle } from './oyroller';

export type Rolle =
    | 'marked'
    | 'bank'
    | 'vert'
    | 'tomt'
    | 'kart'
    | 'kusk'
    | 'smed'
    | 'krukkemaker'
    | 'snekker'
    | 'kokk'
    | 'utroper'
    | 'vaktsjef'
    | 'kaptein'
    | 'stall'
    | 'falk';
/** «bak» er bare med på bildet i vinduet: det som står bak personen. */
export type Rolledel = 'hode' | 'bryst' | 'hoyre' | 'venstre' | 'bak';
export type Beskrivelse = Utseende & {
    stor?: number;
    /** Hvordan armene og hodet holdes når personen står og har noe i hendene. */
    pose: Partial<Stilling>;
    /** Hånda de vinker med. Har de noe i begge hendene, nikker de i stedet. */
    vink?: 'venstre' | 'nikk';
    deler: Partial<Record<Rolledel, (b: Bygg) => unknown>>;
};
type V3 = [number, number, number];

const TAU = Math.PI * 2;
const LAER = '#7a5136',
    LAER2 = '#5c3b28',
    GULL = '#f2c04e',
    LIN = '#fbf1d8',
    LIN2 = '#e8d8b4',
    TRE = '#b07a49',
    TRE2 = '#8a5a36',
    ROD = '#d9483b',
    STAAL = '#c3cbdc';

/* ---------- det flere har på seg ---------- */
/** Omrisset av kjolen, så forklær og belter følger kroppen. */
const OMRISS: [number, number][] = [
    [-0.14, 0.292],
    [-0.09, 0.294],
    [0.02, 0.268],
    [0.14, 0.228],
    [0.235, 0.2],
    [0.33, 0.206],
    [0.45, 0.228],
    [0.54, 0.228],
    [0.61, 0.192],
];
const omriss = (y: number) => {
    for (let i = 1; i < OMRISS.length; i++)
        if (y <= OMRISS[i][0]) {
            const [a, ra] = OMRISS[i - 1],
                [c, rc] = OMRISS[i];
            return bland(ra, rc, (y - a) / (c - a));
        }
    return 0.19;
};
/** Et punkt på forsiden av kroppen: vinkel ut fra midten, høyde og hvor langt utenfor. */
const paa = (a: number, y: number, ut = 0): V3 => {
    const r = omriss(y) + ut;
    return [Math.sin(a) * r, y, Math.cos(a) * r * 0.8];
};
const forkle = (b: Bygg, f: string, kant: string, smekk = 0.56) => {
    const fold = (u: number) => 0.012 * Math.sin(u * 22);
    toy(
        b,
        14,
        5,
        (u, v) => paa((u - 0.5) * 2.5, bland(0.24, -0.1, v), 0.018 + v * (0.012 + fold(u))),
        (_, y) => (y < -0.06 ? kant : f)
    );
    if (smekk > 0.3) {
        toy(
            b,
            8,
            4,
            (u, v) => paa((u - 0.5) * bland(1.0, 1.35, v), bland(smekk, 0.22, v), 0.02),
            f
        );
        for (const s of [-1, 1])
            slange(
                b,
                [
                    paa(s * 0.45, smekk - 0.01, 0.022),
                    [s * 0.125, 0.635, 0.1],
                    [s * 0.13, 0.665, 0],
                    [s * 0.08, 0.58, -0.17],
                ],
                0.017,
                0.017,
                kant,
                8,
                5
            );
    }
    ring(b, 0.206, 0.02, kant, Math.PI * 2, 16, 0, 0.232, 0, Math.PI / 2, 0, 0, [1, 0.8, 1.5]);
    // Lomma midt foran.
    toy(
        b,
        6,
        2,
        (u, v) => paa((u - 0.5) * 0.95, bland(0.13, 0.0, v), 0.04 + 0.012 * Math.sin(v * 3)),
        kant
    );
};
/** En hette tøy rundt håret, som skaut og hodetørkle. */
const skaut = (
    b: Bygg,
    f: string,
    prikk: string | null,
    ned: number,
    vipp: number,
    f2 = prikk ?? f
) => {
    b.legg(
        new T.SphereGeometry(0.332, 24, 10, 0, Math.PI * 2, 0, ned),
        f,
        0,
        0.3,
        -0.005,
        vipp,
        0,
        0,
        [1.01, 1.07, 1.2]
    );
    const e = new T.Euler(vipp, 0, 0, 'YXZ'),
        q = new T.Vector3();
    ring(
        b,
        0.332 * Math.sin(ned),
        0.016,
        f2,
        Math.PI * 2,
        18,
        ...(q
            .set(0, 0.332 * Math.cos(ned), 0)
            .applyEuler(e)
            .add(new T.Vector3(0, 0.3, -0.005))
            .toArray() as V3),
        Math.PI / 2 + vipp,
        0,
        0,
        [1.01, 1.2, 1]
    );
    if (prikk)
        for (let i = 0; i < 26; i++) {
            const h = 0.95 - i * 0.046,
                a = i * 2.4,
                r = Math.sqrt(1 - h * h);
            q.set(Math.sin(a) * r, h * 1.045, Math.cos(a) * r * 1.18).applyEuler(e);
            ball(
                b,
                0.02,
                prikk,
                q.x * 0.326,
                0.3 + q.y * 0.326,
                q.z * 0.326 - 0.005,
                0,
                0,
                0,
                1,
                0
            );
        }
    // Knuten i nakken, med to snipper.
    ball(b, 0.05, f, 0.24, 0.2, -0.24, 0, 0, 0, 1, 1);
    lokk(b, 0.06, 0.2, f, 0.27, 0.19, -0.25, Math.PI + 0.1, 0, 0.75, [1, 1, 0.4]);
    lokk(b, 0.055, 0.2, f2, 0.25, 0.18, -0.25, Math.PI + 0.1, 0, 0.25, [1, 1, 0.4]);
};
/** Et stort, åpent smil: munnvikene opp, tenner øverst og tunge nederst. */
const glis = (b: Bygg) => {
    const munn = (bred: number, over: number, under: number, ut: number, f: string) =>
        toy(
            b,
            12,
            3,
            (u, v) => {
                const x = (u - 0.5) * bred,
                    k = Math.max(0, 1 - (2 * u - 1) ** 2) ** 0.55,
                    y = 0.141 + 3.4 * x * x - bland(over, under, v) * k;
                return [x, y, 0.2545 + ut - 1.15 * x * x - (0.17 - y) * 0.34];
            },
            f
        );
    munn(0.165, -0.004, 0.062, 0, '#742a30');
    munn(0.142, 0.001, 0.02, 0.008, '#fffaf0');
    munn(0.075, 0.042, 0.058, 0.007, '#e8707a');
};
const bart = (b: Bygg, f: string, f2: string, vid = 1) => {
    for (const s of [-1, 1])
        slange(
            b,
            [
                [0, 0.188, 0.262],
                [s * 0.055 * vid, 0.176, 0.262],
                [s * 0.115 * vid, 0.186, 0.226],
                [s * 0.145 * vid, 0.23, 0.2],
            ],
            0.034,
            0.008,
            s > 0 ? f : f2,
            8,
            6
        );
};
const fjaer = (b: Bygg, p: V3[], bred: number, f: string, f2: string) => {
    const k = new T.CatmullRomCurve3(p.map((v) => new T.Vector3(...v))),
        c = new T.Vector3(),
        d = new T.Vector3();
    toy(
        b,
        2,
        9,
        (u, v) => {
            k.getPoint(v, c);
            k.getTangent(v, d);
            const w =
                bred * Math.sin(Math.min(1, v * 1.15 + 0.08) * Math.PI) ** 0.7 * (0.5 - u) * 2;
            return [c.x + d.y * w, c.y - d.x * w, c.z - Math.abs(u - 0.5) * bred * 0.5];
        },
        (x, y) => (Math.sin(x * 60 + y * 45) > 0.55 ? f2 : f)
    );
    slange(b, p, 0.008, 0.003, LIN2, 8, 4);
};
const mynt = (b: Bygg, x: number, y: number, z: number, rx: number, ry: number) =>
    dreid(
        b,
        [
            [0, -0.008],
            [0.036, -0.008],
            [0.036, 0.008],
            [0, 0.008],
        ],
        9,
        GULL,
        x,
        y,
        z,
        rx,
        ry
    );
const eple = (b: Bygg, x: number, y: number, z: number, r = 0.062, f = ROD) => {
    ball(
        b,
        r,
        (_, yy) => (yy > y + r * 0.55 ? '#f08a4a' : f),
        x,
        y,
        z,
        0,
        x * 9,
        0,
        [1, 0.92, 1],
        2
    );
    stang(b, [x, y + r * 0.7, z], [x + 0.01, y + r * 1.35, z], 0.007, 0.006, LAER2, 4);
    lokk(b, 0.018, 0.05, '#6cab55', x + 0.012, y + r * 1.15, z, 0.4, 0, -1.2, [1, 1, 0.4]);
};

/** Skrift på et ark: korte og lange streker. `bukt` er hvor mye arket buer. */
const linjer = (b: Bygg, x: number, y: number, n: number, l: number, bukt: number, f: string) => {
    for (let i = 0; i < n; i++) {
        const w = l * (i === n - 1 ? 0.5 : 0.84 + 0.16 * Math.sin(i * 2.3)),
            h = y - i * 0.035;
        b.boks(
            w,
            0.009,
            0.004,
            f,
            x - (l - w) / 2,
            h,
            0.08 + bukt * Math.sin(((0.2 - h) / 0.34) * 3.1)
        );
    }
};

/* ---------- rollene ---------- */
export const ROLLER: Record<Rolle | Oyrolle, Beskrivelse> = {
    ...oyroller({ paa, forkle, skaut, glis, bart, fjaer }),
    marked: {
        kjole: '#4f9a63',
        bukse: '#6a5644',
        hud: '#f7cfae',
        haar: '#9a5730',
        hode: 'fletter',
        pose: {
            hs: -0.75,
            hr: -0.35,
            hu: -0.18,
            ha: -1.65,
            vs: -0.5,
            vr: -0.2,
            vu: 0.2,
            va: -1.2,
            nikk: -0.02,
        },
        deler: {
            hode: (b) => {
                skaut(b, ROD, LIN, 1.92, -0.76, '#ef7a5e');
                glis(b);
            },
            bryst: (b) => {
                forkle(b, LIN, '#e07a5a');
            },
            hoyre: (b) => eple(b, 0, 0.075, 0.03, 0.082),
            venstre: (b) => {
                // Kurv full av varer på armen.
                dreid(
                    b,
                    [
                        [0, -0.15],
                        [0.14, -0.15],
                        [0.175, -0.02],
                        [0.19, 0.0],
                        [0.17, 0.0],
                    ],
                    14,
                    (_, y) => (Math.sin(y * 95) > 0 ? '#d8a765' : '#b9834a'),
                    0,
                    -0.01,
                    0.07
                );
                ring(b, 0.183, 0.017, '#b9834a', Math.PI * 2, 16, 0, -0.008, 0.07, Math.PI / 2);
                ring(b, 0.17, 0.014, '#a8733e', Math.PI, 12, 0, 0.0, 0.07);
                eple(b, 0.08, 0.02, 0.13, 0.062, '#e6b03c');
                eple(b, -0.06, 0.02, 0.16, 0.06);
                eple(b, 0.03, 0.03, 0.03, 0.062, '#8fbf4f');
                for (let i = 0; i < 3; i++)
                    lokk(
                        b,
                        0.03,
                        0.2,
                        i % 2 ? '#f08a3a' : '#e67a2c',
                        -0.09 + i * 0.03,
                        0.05,
                        0.02 - i * 0.02,
                        -0.4,
                        0,
                        0.5 - i * 0.15
                    );
            },
        },
    },
    bank: {
        kjole: '#3d5a8c',
        bukse: '#4a5870',
        hud: '#ecb98f',
        haar: '#c9c6d2',
        hode: 'kort',
        pose: {
            hs: -0.62,
            hr: 0.12,
            hu: -0.1,
            ha: -1.05,
            vs: -0.62,
            vr: -0.12,
            vu: 0.1,
            va: -1.05,
            nikk: 0.02,
        },
        vink: 'nikk',
        deler: {
            hode: (b) => {
                for (const s of [-1, 1]) {
                    ring(
                        b,
                        0.074,
                        0.0095,
                        GULL,
                        Math.PI * 2,
                        16,
                        s * 0.098,
                        0.272,
                        0.25,
                        0,
                        s * 0.3
                    );
                    stang(
                        b,
                        [s * 0.166, 0.28, 0.226],
                        [s * 0.255, 0.285, 0.02],
                        0.008,
                        0.008,
                        GULL,
                        4
                    );
                }
                slange(
                    b,
                    [
                        [-0.03, 0.28, 0.268],
                        [0, 0.292, 0.28],
                        [0.03, 0.28, 0.268],
                    ],
                    0.009,
                    0.009,
                    GULL,
                    4,
                    4
                );
                bart(b, '#dedbe4', '#cfccd8');
                // Rund lue med gullkant.
                dreid(
                    b,
                    [
                        [0.312, 0],
                        [0.316, 0.1],
                        [0.28, 0.17],
                        [0.1, 0.19],
                        [0, 0.19],
                    ],
                    16,
                    '#6d3f7e',
                    0,
                    0.44,
                    -0.015,
                    -0.16
                );
                ring(b, 0.316, 0.022, GULL, Math.PI * 2, 18, 0, 0.45, -0.017, Math.PI / 2 - 0.16);
                ball(b, 0.032, GULL, 0, 0.64, -0.05, 0, 0, 0, 1, 1);
            },
            bryst: (b) => {
                // Vest med gullknapper og klokkekjede, og hvitt halstørkle.
                for (const s of [-1, 1])
                    toy(
                        b,
                        8,
                        6,
                        (u, v) =>
                            paa(
                                s * bland(0.06 + v * 0.05, 1.35, s > 0 ? u : 1 - u),
                                bland(0.6, 0.1, v),
                                0.014
                            ),
                        '#6d3f7e'
                    );
                for (let i = 0; i < 4; i++)
                    ball(b, 0.017, GULL, ...paa(0.13, 0.5 - i * 0.09, 0.03));
                slange(
                    b,
                    [paa(0.13, 0.32, 0.03), paa(0.4, 0.25, 0.04), paa(0.72, 0.33, 0.03)],
                    0.008,
                    0.008,
                    GULL,
                    8,
                    4
                );
                for (let i = 0; i < 3; i++)
                    ball(
                        b,
                        0.066 - i * 0.008,
                        i % 2 ? LIN2 : LIN,
                        0,
                        0.61 - i * 0.055,
                        0.165 + i * 0.01,
                        0,
                        0,
                        0,
                        [1.25, 0.7, 0.6],
                        2
                    );
            },
            hoyre: (b) => {
                // Skrinet står mellom hendene, og lokket er oppe.
                const x = 0.17;
                b.fas(0.02).boks(0.36, 0.17, 0.22, TRE2, x, 0.0, 0.07);
                for (const s of [-1, 1])
                    b.fas(0.008).boks(0.035, 0.18, 0.232, GULL, x + s * 0.13, 0.0, 0.07);
                b.fas(0.01).boks(0.06, 0.07, 0.02, GULL, x, 0.02, 0.185);
                b.fas(0.02).boks(0.36, 0.2, 0.05, '#9a6740', x, 0.17, -0.055, -0.3);
                b.fas(0.008).boks(0.3, 0.14, 0.02, '#6b2f3d', x, 0.17, -0.025, -0.3);
                ball(b, 0.15, '#e0a636', x, 0.055, 0.07, 0, 0, 0, [1.05, 0.42, 0.62], 2);
                for (let i = 0; i < 15; i++) {
                    const a = i * 2.4,
                        r = 0.03 + (i / 15) * 0.1;
                    mynt(
                        b,
                        x + Math.sin(a) * r * 1.2,
                        0.125 - r * 0.25,
                        0.07 + Math.cos(a) * r * 0.7,
                        0.5 + Math.sin(i * 3) * 0.7,
                        i
                    );
                }
            },
        },
    },
    vert: {
        kjole: '#a5453a',
        bukse: '#6a5644',
        hud: '#f7cfae',
        haar: '#b3622d',
        hode: 'skjegg',
        stor: 1.08,
        pose: {
            hs: -0.8,
            hr: -0.3,
            hu: -0.25,
            ha: -1.55,
            vs: 0.25,
            vr: 0.3,
            vu: 0.75,
            va: -1.55,
            nikk: -0.04,
        },
        vink: 'venstre',
        deler: {
            bryst: (b) => {
                forkle(b, LIN, LIN2);
                // Kluten over skulderen.
                toy(
                    b,
                    3,
                    22,
                    (u, v) => {
                        const a = (v - 0.5) * 2.6;
                        return [
                            0.165 + (u - 0.5) * 0.1,
                            0.45 + Math.cos(a) * 0.205 - (v > 0.5 ? (v - 0.5) * 0.2 : 0),
                            Math.sin(a) * 0.185 + 0.02,
                        ];
                    },
                    (_, y, z) =>
                        z > 0 && ((y > 0.425 && y < 0.45) || (y > 0.47 && y < 0.485))
                            ? '#5a9ac0'
                            : '#fffdf5'
                );
            },
            hoyre: (b) => {
                // Ølkrus av tre med skum på.
                dreid(
                    b,
                    [
                        [0, -0.09],
                        [0.092, -0.09],
                        [0.082, 0.0],
                        [0.086, 0.12],
                        [0.07, 0.12],
                    ],
                    11,
                    (x, y, z) =>
                        (y > -0.075 && y < -0.045) || (y > 0.075 && y < 0.1)
                            ? STAAL
                            : Math.sin(Math.atan2(x, z) * 11) > 0
                              ? TRE
                              : '#c38b57',
                    0,
                    0.02,
                    0.07
                );
                ring(
                    b,
                    0.082,
                    0.007,
                    STAAL,
                    Math.PI * 2,
                    12,
                    0,
                    0.11,
                    0.07,
                    Math.PI / 2,
                    0,
                    0,
                    [1, 1, 3]
                );
                ring(
                    b,
                    0.09,
                    0.007,
                    STAAL,
                    Math.PI * 2,
                    12,
                    0,
                    -0.04,
                    0.07,
                    Math.PI / 2,
                    0,
                    0,
                    [1, 1, 3]
                );
                ring(b, 0.055, 0.017, TRE2, Math.PI * 1.1, 9, -0.09, 0.02, 0.07, 0, 0, Math.PI / 2);
                for (let i = 0; i < 8; i++) {
                    const a = i * 2.4;
                    ball(
                        b,
                        0.042 + (i % 3) * 0.006,
                        i % 2 ? '#fffdf4' : '#fff4dc',
                        Math.sin(a) * 0.05,
                        0.16 + (i % 3) * 0.018,
                        0.07 + Math.cos(a) * 0.05,
                        0,
                        0,
                        0,
                        1,
                        1
                    );
                }
                lokk(b, 0.03, 0.09, '#fffdf4', 0.055, 0.14, 0.125, Math.PI);
            },
        },
    },
    tomt: {
        kjole: '#7e5fb8',
        bukse: '#4a5870',
        hud: '#cf9468',
        haar: '#382a36',
        hode: 'hale',
        pose: {
            hs: -0.7,
            hr: -0.25,
            hu: -0.2,
            ha: -1.75,
            vs: -0.72,
            vr: -0.35,
            vu: 0.05,
            va: -1.15,
            nikk: 0.03,
        },
        deler: {
            hode: (b) => {
                // Alpelue på skrå.
                ball(
                    b,
                    0.3,
                    '#3f8f8a',
                    0.05,
                    0.555,
                    -0.045,
                    -0.12,
                    0,
                    -0.24,
                    [1.12, 0.42, 1.08],
                    2
                );
                ring(
                    b,
                    0.262,
                    0.03,
                    '#2f706c',
                    Math.PI * 2,
                    16,
                    0.015,
                    0.49,
                    -0.03,
                    Math.PI / 2 - 0.15,
                    -0.16
                );
                ball(b, 0.028, '#2f706c', 0.075, 0.69, -0.05, 0, 0, 0, 1, 1);
                // En blekkflekk på kinnet.
                ball(b, 0.017, '#3a3a6a', 0.165, 0.2, 0.196, 0, 0.6, 0, [1, 1, 0.3], 1);
            },
            bryst: (b) => {
                // Hvit krage og en gullbrosje.
                for (let i = 0; i < 9; i++) {
                    const a = (i / 8 - 0.5) * 3.4;
                    ball(
                        b,
                        0.056,
                        i % 2 ? LIN : '#fffaf0',
                        Math.sin(a) * 0.125,
                        0.632,
                        Math.cos(a) * 0.105,
                        0.5,
                        a,
                        0,
                        [1, 0.45, 1.25],
                        1
                    );
                }
                ball(b, 0.032, GULL, 0, 0.6, 0.165, 0, 0, 0, [1, 1, 0.5], 2);
                ball(b, 0.017, '#4fb0c8', 0, 0.6, 0.18, 0, 0, 0, [1, 1, 0.5], 1);
            },
            hoyre: (b) => {
                fjaer(
                    b,
                    [
                        [0.03, -0.06, 0.08],
                        [0.0, 0.1, 0.05],
                        [-0.05, 0.28, 0.02],
                        [-0.14, 0.42, 0.0],
                    ],
                    0.055,
                    '#fffaf0',
                    '#e3dcf2'
                );
                stang(b, [0.03, -0.05, 0.08], [0.045, -0.12, 0.095], 0.008, 0.002, '#3a3a6a', 4);
            },
            venstre: (b) => {
                // Skjøtet: et rullet ark med rødt segl.
                toy(
                    b,
                    6,
                    9,
                    (u, v) => [
                        (u - 0.5) * 0.3 - 0.08,
                        0.2 - v * 0.34,
                        0.075 + 0.03 * Math.sin(v * 3.1) + (v > 0.85 ? (v - 0.85) * 0.25 : 0),
                    ],
                    '#fff3d2'
                );
                linjer(b, -0.08, 0.13, 6, 0.22, 0.03, '#bfa57a');
                for (const y of [0.2, -0.145])
                    stang(b, [-0.245, y, 0.08], [0.085, y, 0.08], 0.024, 0.024, '#f0dcae', 7);
                ball(b, 0.032, ROD, 0.02, -0.08, 0.115, 0, 0, 0, [1, 1, 0.4], 1);
            },
        },
    },
    kart: {
        kjole: '#3f9089',
        bukse: '#7b6d58',
        hud: '#fbdcc2',
        haar: '#d6752f',
        hode: 'krolle',
        pose: {
            hs: -0.62,
            hr: -0.45,
            hu: -0.42,
            ha: -1.6,
            vs: -0.7,
            vr: -0.35,
            vu: 0.05,
            va: -1.15,
            nikk: -0.04,
        },
        deler: {
            hode: (b) => {
                // Briller mot vær og vind, skjøvet opp i panna.
                ring(
                    b,
                    0.292,
                    0.024,
                    LAER2,
                    Math.PI * 2,
                    18,
                    0,
                    0.42,
                    -0.02,
                    Math.PI / 2 - 0.12,
                    0,
                    0,
                    [1, 1, 1.6]
                );
                for (const s of [-1, 1]) {
                    dreid(
                        b,
                        [
                            [0.05, 0],
                            [0.082, 0.0],
                            [0.082, 0.05],
                            [0.062, 0.062],
                        ],
                        12,
                        GULL,
                        s * 0.09,
                        0.447,
                        0.245,
                        1.32,
                        s * 0.3
                    );
                    ball(b, 0.066, '#8fd6ea', s * 0.1, 0.46, 0.285, 0, s * 0.3, 0, [1, 1, 0.35], 2);
                    ball(b, 0.016, '#ffffff', s * 0.1 - 0.022, 0.482, 0.306, 0, 0, 0, 1, 0);
                }
                for (const s of [-1, 1])
                    for (let i = 0; i < 3; i++)
                        ball(
                            b,
                            0.0085,
                            '#d08a5c',
                            s * (0.09 + i * 0.03),
                            0.212 + (i % 2) * 0.02,
                            0.236 - i * 0.012,
                            0,
                            0,
                            0,
                            [1, 1, 0.4],
                            0
                        );
            },
            bryst: (b) => {
                // Skinnreim på skrå, og kompass i snor.
                slange(
                    b,
                    [
                        [0.16, 0.64, -0.03],
                        paa(0.6, 0.55, 0.02),
                        paa(-0.05, 0.4, 0.025),
                        paa(-0.75, 0.24, 0.03),
                        [-0.22, 0.18, -0.05],
                    ],
                    0.026,
                    0.026,
                    LAER,
                    10,
                    5
                );
                dreid(
                    b,
                    [
                        [0, 0],
                        [0.062, 0],
                        [0.062, 0.025],
                        [0.05, 0.03],
                        [0, 0.026],
                    ],
                    14,
                    GULL,
                    ...paa(-0.05, 0.42, 0.03),
                    1.45
                );
                ball(b, 0.048, LIN, ...paa(-0.05, 0.42, 0.055), 0, 0, 0, [1, 1, 0.25], 2);
                stang(b, paa(-0.12, 0.455, 0.075), paa(0.02, 0.39, 0.075), 0.008, 0.002, ROD, 4);
                // Skjerfet.
                ring(
                    b,
                    0.12,
                    0.045,
                    '#e8b04a',
                    Math.PI * 2,
                    12,
                    0,
                    0.645,
                    0.01,
                    Math.PI / 2,
                    0,
                    0,
                    [1.05, 0.95, 1]
                );
            },
            hoyre: (b) => {
                // Kikkerten.
                const ledd: [number, number, string][] = [
                    [0.036, 0.16, LAER],
                    [0.044, 0.15, GULL],
                    [0.053, 0.15, LAER],
                ];
                let z = -0.1;
                for (const [r, l, f] of ledd) {
                    stang(
                        b,
                        [0.02, 0.05 + z * 0.45, z],
                        [0.02, 0.05 + (z + l) * 0.45, z + l],
                        r,
                        r,
                        f,
                        11
                    );
                    ring(
                        b,
                        r,
                        0.011,
                        GULL,
                        Math.PI * 2,
                        11,
                        0.02,
                        0.05 + (z + l) * 0.45,
                        z + l,
                        -0.42
                    );
                    z += l;
                }
                ball(b, 0.048, '#a8e2f2', 0.02, 0.05 + z * 0.45, z, -0.42, 0, 0, [1, 1, 0.3], 1);
            },
            venstre: (b) => {
                // Et kart med land, vei og et rødt kryss.
                toy(
                    b,
                    11,
                    10,
                    (u, v) => [
                        (u - 0.5) * 0.36 - 0.06,
                        0.17 - v * 0.3,
                        0.08 + 0.007 * Math.sin(u * 9.4) + 0.01 * Math.sin(v * 4),
                    ],
                    '#fff0c8'
                );
                for (const [x, y, w, h, f, z] of [
                    [-0.05, 0.02, 0.135, 0.098, '#a9d8de', 0.0],
                    [-0.05, 0.02, 0.108, 0.075, '#f0d890', 0.004],
                    [-0.055, 0.022, 0.092, 0.06, '#8dbb62', 0.008],
                    [-0.09, 0.04, 0.034, 0.026, '#5f9a4e', 0.012],
                    [-0.005, 0.045, 0.026, 0.018, '#5f9a4e', 0.012],
                ] as [number, number, number, number, string, number][])
                    ball(b, 1, f, x, y, 0.092 + z, 0, 0, 0, [w, h, 0.012], 2);
                for (let i = 0; i < 5; i++)
                    ball(
                        b,
                        0.007,
                        LAER2,
                        -0.13 + i * 0.026,
                        -0.02 + 0.014 * Math.sin(i * 1.7),
                        0.113,
                        0,
                        0,
                        0,
                        1,
                        0
                    );
                for (const s of [-1, 1])
                    stang(
                        b,
                        [-0.033, 0.005 - s * 0.028, 0.119],
                        [0.023, 0.005 + s * 0.028, 0.119],
                        0.009,
                        0.009,
                        ROD,
                        4
                    );
            },
        },
    },
    kusk: {
        kjole: '#d9973a',
        bukse: '#6a5644',
        hud: '#a06a47',
        haar: '#54392a',
        hode: 'kort',
        pose: {
            hs: -0.75,
            hr: -0.35,
            hu: -0.3,
            ha: -1.7,
            vs: 0.2,
            vr: 0.35,
            vu: 0.7,
            va: -1.5,
            nikk: -0.02,
        },
        vink: 'venstre',
        deler: {
            bak: (b) => {
                // Hesten titter fram over skulderen.
                const P = '#a5683c',
                    M = '#3f2a24';
                slange(
                    b,
                    [
                        [0.62, -0.2, -0.62],
                        [0.58, 0.3, -0.5],
                        [0.5, 0.66, -0.36],
                    ],
                    0.26,
                    0.17,
                    P,
                    9,
                    10
                );
                ball(b, 0.19, P, 0.49, 0.72, -0.3, 0, 0, 0, [0.9, 1, 1.05], 2);
                slange(
                    b,
                    [
                        [0.49, 0.71, -0.26],
                        [0.5, 0.6, -0.08],
                        [0.51, 0.5, 0.06],
                    ],
                    0.155,
                    0.112,
                    P,
                    8,
                    10
                );
                ball(b, 0.128, '#d9a988', 0.512, 0.482, 0.075, 0.3, 0, 0, [1, 0.88, 0.85], 2);
                slange(
                    b,
                    [
                        [0.49, 0.86, -0.17],
                        [0.5, 0.74, -0.02],
                        [0.508, 0.61, 0.105],
                    ],
                    0.034,
                    0.044,
                    '#fff3dc',
                    6,
                    6
                );
                for (const t of [-1, 1]) {
                    ball(b, 0.017, M, 0.512 + t * 0.045, 0.49, 0.18, 0, 0, 0, [1, 1.3, 0.6], 1);
                    ball(
                        b,
                        0.036,
                        '#251a22',
                        0.49 + t * 0.142,
                        0.72,
                        -0.13,
                        0,
                        t * 0.8,
                        0,
                        [0.8, 1.2, 0.6],
                        2
                    );
                    ball(
                        b,
                        0.011,
                        '#ffffff',
                        0.49 + t * 0.155 - 0.006,
                        0.736,
                        -0.108,
                        0,
                        0,
                        0,
                        1,
                        1
                    );
                    lokk(
                        b,
                        0.056,
                        0.2,
                        P,
                        0.49 + t * 0.1,
                        0.87,
                        -0.32,
                        -0.05,
                        0,
                        t * -0.32,
                        [1, 1, 0.55]
                    );
                    slange(
                        b,
                        [
                            [0.49 + t * 0.12, 0.86, -0.3],
                            [0.49 + t * 0.158, 0.68, -0.18],
                            [0.5 + t * 0.122, 0.56, -0.02],
                        ],
                        0.014,
                        0.014,
                        LAER2,
                        6,
                        5
                    );
                }
                ring(b, 0.135, 0.016, LAER2, Math.PI * 2, 14, 0.503, 0.575, -0.02, 0.75);
                for (let i = 0; i < 7; i++)
                    lokk(
                        b,
                        0.075,
                        0.2,
                        i % 2 ? M : '#523730',
                        0.47 + (i > 2 ? 0.1 : 0.03 * (i - 1)),
                        0.93 - i * 0.075,
                        -0.3 - i * 0.045 + (i < 3 ? 0.07 : 0),
                        Math.PI - 0.5 + (i > 2 ? 0.5 : 0),
                        0,
                        i > 2 ? -0.35 : 0.2 * (i - 1),
                        [1, 1, 0.6]
                    );
            },
            hode: (b) => {
                // Bredbremmet hatt med bånd og en liten fjær.
                b.legg(
                    new T.CylinderGeometry(0.27, 0.27, 0.001, 16),
                    '#5a3d2a',
                    0,
                    0.45,
                    -0.02,
                    -0.12
                );
                dreid(
                    b,
                    [
                        [0.26, 0.0],
                        [0.4, -0.012],
                        [0.485, 0.045],
                        [0.475, 0.06],
                        [0.38, 0.018],
                        [0.276, 0.035],
                        [0.268, 0.2],
                        [0.215, 0.27],
                        [0.1, 0.25],
                        [0, 0.245],
                    ],
                    20,
                    (x, y, z) =>
                        Math.hypot(x, z) > 0.3 ? '#7d5638' : y > 0.62 ? '#8f6543' : '#7d5638',
                    0,
                    0.44,
                    -0.02,
                    -0.14
                );
                ring(
                    b,
                    0.278,
                    0.024,
                    ROD,
                    Math.PI * 2,
                    18,
                    0,
                    0.51,
                    -0.03,
                    Math.PI / 2 - 0.14,
                    0,
                    0,
                    [1, 1, 1.5]
                );
                fjaer(
                    b,
                    [
                        [0.27, 0.5, 0.05],
                        [0.33, 0.62, 0.0],
                        [0.36, 0.74, -0.08],
                    ],
                    0.04,
                    '#f6f0ff',
                    '#7fb6d8'
                );
                bart(b, '#54392a', '#4a3024', 1.05);
            },
            bryst: (b) => {
                // Skjerf i halsen og reisekappe over skuldrene.
                ring(
                    b,
                    0.118,
                    0.052,
                    ROD,
                    Math.PI * 2,
                    13,
                    0,
                    0.638,
                    0.012,
                    Math.PI / 2,
                    0,
                    0,
                    [1.08, 1, 1]
                );
                lokk(
                    b,
                    0.055,
                    0.2,
                    '#c23c32',
                    0.06,
                    0.6,
                    0.17,
                    Math.PI - 0.15,
                    0,
                    0.2,
                    [1, 1, 0.5]
                );
                for (const s of [-1, 1])
                    for (let i = 0; i < 3; i++)
                        ball(
                            b,
                            0.018,
                            GULL,
                            s * 0.05,
                            0.47 - i * 0.1,
                            0.178 - i * 0.006,
                            0,
                            0,
                            0,
                            1,
                            1
                        );
            },
            hoyre: (b) => {
                // Pisken er bare til pynt.
                stang(b, [0.0, -0.12, 0.05], [-0.05, 0.42, 0.0], 0.019, 0.01, TRE2, 6);
                ring(b, 0.02, 0.01, GULL, Math.PI * 2, 7, 0.002, -0.09, 0.05, Math.PI / 2);
                slange(
                    b,
                    [
                        [-0.05, 0.42, 0.0],
                        [-0.1, 0.52, 0.0],
                        [-0.2, 0.48, 0.0],
                        [-0.19, 0.34, 0.01],
                        [-0.12, 0.28, 0.02],
                    ],
                    0.01,
                    0.004,
                    LAER2,
                    12,
                    4
                );
            },
        },
    },
    smed: {
        kjole: '#7a4a33',
        bukse: '#6a5644',
        hud: '#ecb98f',
        haar: '#d6752f',
        hode: 'fletter',
        stor: 1.12,
        pose: {
            hs: -0.95,
            hr: -0.35,
            hu: -0.35,
            ha: -1.75,
            vs: 0.2,
            vr: 0.35,
            vu: 0.7,
            va: -1.5,
            nikk: 0,
        },
        vink: 'venstre',
        deler: {
            hode: (b) => {
                skaut(b, '#8c3a34', null, 1.5, -0.42);
                // Sot på nesa og i panna.
                ball(b, 0.03, '#5b4a4a', -0.12, 0.215, 0.226, 0, -0.5, 0.4, [1.3, 0.55, 0.3], 1);
                ball(b, 0.024, '#5b4a4a', 0.16, 0.36, 0.2, 0, 0.6, 0.5, [1.4, 0.5, 0.3], 1);
            },
            bryst: (b) => {
                forkle(b, '#9a6840', LAER2, 0.54);
                for (const s of [-1, 1])
                    ball(b, 0.021, GULL, ...paa(s * 0.44, 0.51, 0.04), 0, 0, 0, 1, 1);
                // Tanga i lomma.
                for (const s of [-1, 1])
                    stang(
                        b,
                        paa(0.25 + s * 0.04, 0.03, 0.055),
                        paa(0.25 + s * 0.12, 0.2, 0.055),
                        0.011,
                        0.009,
                        '#7c869c',
                        5
                    );
            },
            hoyre: (b) => {
                // Slegga hviler på skulderen.
                stang(b, [0.03, -0.16, 0.06], [-0.05, 0.3, -0.02], 0.022, 0.024, TRE, 7);
                b.fas(0.022).boks(
                    0.25,
                    0.14,
                    0.14,
                    '#8d97ad',
                    -0.056,
                    0.335,
                    -0.03,
                    0.12,
                    0.2,
                    0.17
                );
                for (const s of [-1, 1])
                    b.fas(0.018).boks(
                        0.035,
                        0.155,
                        0.155,
                        STAAL,
                        -0.056 + s * 0.12,
                        0.335 + s * 0.02,
                        -0.03 - s * 0.024,
                        0.12,
                        0.2,
                        0.17
                    );
            },
        },
    },
    krukkemaker: {
        kjole: '#3f86b8',
        bukse: '#7b6d58',
        hud: '#7d4f35',
        haar: '#382a36',
        hode: 'krolle',
        pose: {
            hs: -0.68,
            hr: 0.15,
            hu: -0.12,
            ha: -1.15,
            vs: -0.68,
            vr: -0.15,
            vu: 0.12,
            va: -1.15,
            nikk: 0.02,
        },
        vink: 'nikk',
        deler: {
            hode: (b) => {
                // Hårbånd med knute, og leire på kinnet.
                ring(
                    b,
                    0.318,
                    0.04,
                    '#e8a23c',
                    Math.PI * 2,
                    18,
                    0,
                    0.44,
                    -0.03,
                    Math.PI / 2 - 0.35,
                    0,
                    0,
                    [1, 1, 1.5]
                );
                for (const s of [-1, 1])
                    lokk(
                        b,
                        0.05,
                        0.16,
                        '#d08a2a',
                        0.12,
                        0.565,
                        0.21,
                        0.3,
                        0,
                        s * 0.8 - 0.2,
                        [1, 1, 0.5]
                    );
                ball(b, 0.045, '#e8a23c', 0.12, 0.555, 0.215, 0, 0, 0, 1, 1);
                ball(b, 0.024, '#c9794e', -0.165, 0.21, 0.2, 0, -0.6, 0.4, [1.5, 0.6, 0.3], 1);
                glis(b);
            },
            bryst: (b) => {
                forkle(b, '#e6cfa6', '#b9764c');
                for (const [a, y] of [
                    [-0.4, 0.3],
                    [0.5, 0.18],
                    [-0.7, 0.05],
                    [0.25, 0.46],
                ])
                    ball(b, 0.028, '#c9794e', ...paa(a, y, 0.03), 0, a, a, [1.4, 0.8, 0.3], 1);
            },
            hoyre: (b) => {
                // Krukka mellom hendene, med blå glasur som renner.
                const x = 0.17;
                dreid(
                    b,
                    [
                        [0, -0.12],
                        [0.09, -0.12],
                        [0.155, 0.0],
                        [0.15, 0.08],
                        [0.085, 0.155],
                        [0.082, 0.185],
                        [0.108, 0.21],
                        [0.09, 0.215],
                        [0.06, 0.17],
                    ],
                    16,
                    (px, y, pz) =>
                        y > 0.06 + 0.035 * Math.sin(Math.atan2(px - x, pz - 0.09) * 5)
                            ? '#3f9fc4'
                            : y > -0.02 && y < 0.015
                              ? '#f2d9a8'
                              : '#cd7d50',
                    x,
                    0.02,
                    0.09
                );
                for (const s of [-1, 1])
                    ring(
                        b,
                        0.05,
                        0.016,
                        '#3f9fc4',
                        Math.PI * 1.2,
                        9,
                        x + s * 0.125,
                        0.13,
                        0.09,
                        0,
                        0,
                        s > 0 ? -1.9 : 1.3
                    );
            },
        },
    },
    snekker: {
        kjole: '#c9533b',
        bukse: '#4a5870',
        hud: '#fbdcc2',
        haar: '#e9bd62',
        hode: 'hale',
        pose: {
            hs: -0.72,
            hr: -0.35,
            hu: -0.35,
            ha: -1.7,
            vs: -0.15,
            vr: 0.0,
            vu: 0.42,
            va: -2.15,
            nikk: -0.02,
        },
        deler: {
            hode: (b) => {
                // Blyanten bak øret.
                stang(b, [0.262, 0.31, -0.08], [0.25, 0.38, 0.2], 0.016, 0.016, '#f0b838', 6);
                stang(b, [0.25, 0.38, 0.2], [0.247, 0.394, 0.25], 0.015, 0.002, LIN2, 6);
                glis(b);
            },
            bryst: (b) => {
                // Seler, og belte med lommer til verktøy.
                for (const s of [-1, 1])
                    slange(
                        b,
                        [
                            paa(s * 0.62, 0.24, 0.02),
                            paa(s * 0.5, 0.45, 0.02),
                            [s * 0.13, 0.645, 0.09],
                            [s * 0.13, 0.665, 0],
                            [s * 0.1, 0.56, -0.18],
                        ],
                        0.023,
                        0.023,
                        LAER,
                        10,
                        5
                    );
                ring(
                    b,
                    0.212,
                    0.034,
                    LAER2,
                    Math.PI * 2,
                    16,
                    0,
                    0.225,
                    0,
                    Math.PI / 2,
                    0,
                    0,
                    [1, 0.8, 1.5]
                );
                for (const s of [-1, 1]) {
                    b.fas(0.018).boks(
                        0.12,
                        0.14,
                        0.05,
                        LAER,
                        ...paa(s * 0.85, 0.15, 0.03),
                        0.2,
                        s * 0.85
                    );
                    stang(
                        b,
                        paa(s * 0.8, 0.18, 0.03),
                        paa(s * 0.75, 0.31, 0.04),
                        0.016,
                        0.014,
                        s > 0 ? GULL : TRE,
                        6
                    );
                }
            },
            hoyre: (b) => {
                // Sag med håndtak av tre.
                const s = new T.Shape();
                s.moveTo(-0.05, 0);
                s.lineTo(0.055, 0);
                s.lineTo(0.035, 0.42);
                s.lineTo(-0.02, 0.42);
                for (let i = 0; i < 10; i++) {
                    const y = 0.42 - i * 0.042,
                        x = -0.02 - (0.42 - y) * 0.07;
                    s.lineTo(x - 0.016, y - 0.021);
                    s.lineTo(x - 0.003, y - 0.042);
                }
                const g = new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
                b.legg(g, '#d5dcea', -0.01, 0.07, 0.06, 0, 0, 0.12);
                ring(
                    b,
                    0.058,
                    0.024,
                    TRE2,
                    Math.PI * 2,
                    10,
                    0,
                    0.015,
                    0.065,
                    0,
                    0,
                    0,
                    [1, 1.1, 1.1]
                );
            },
            venstre: (b) => {
                // Planka over skulderen.
                b.fas(0.012).boks(0.13, 0.05, 1.05, '#d8a765', 0.0, 0.07, -0.3, 0.12, -0.12);
                b.fas(0.012).boks(0.13, 0.05, 1.0, '#c08a4e', 0.02, 0.122, -0.33, 0.12, -0.05);
            },
        },
    },
    kokk: {
        kjole: '#e0a03a',
        bukse: '#6a5644',
        hud: '#cf9468',
        haar: '#54392a',
        hode: 'skjegg',
        pose: {
            hs: -0.8,
            hr: -0.4,
            hu: -0.3,
            ha: -1.7,
            vs: -0.65,
            vr: -0.35,
            vu: 0.1,
            va: -1.1,
            nikk: 0.0,
        },
        deler: {
            hode: (b) => {
                // Den høye, hvite kokkelua.
                dreid(
                    b,
                    [
                        [0.312, 0],
                        [0.306, 0.15],
                        [0.262, 0.16],
                    ],
                    16,
                    '#fffaf0',
                    0,
                    0.425,
                    -0.02,
                    -0.14
                );
                for (let i = 0; i < 8; i++) {
                    const a = (i / 8) * Math.PI * 2;
                    ball(
                        b,
                        0.145,
                        i % 2 ? '#ffffff' : '#f6eedf',
                        Math.sin(a) * 0.2,
                        0.655 + 0.012 * Math.sin(i * 3),
                        Math.cos(a) * 0.2 - 0.06,
                        0,
                        0,
                        0,
                        [1, 0.85, 1],
                        2
                    );
                }
                ball(b, 0.24, '#fffdf8', 0, 0.71, -0.06, 0, 0, 0, [1, 0.6, 1], 2);
            },
            bryst: (b) => {
                forkle(b, '#fffaf0', '#e8d8b4');
                ring(
                    b,
                    0.11,
                    0.04,
                    '#5f9e58',
                    Math.PI * 2,
                    12,
                    0,
                    0.645,
                    0.015,
                    Math.PI / 2,
                    0,
                    0,
                    [1.05, 1, 1]
                );
                for (const s of [-1, 1])
                    lokk(
                        b,
                        0.04,
                        0.12,
                        '#4f8a4a',
                        s * 0.02,
                        0.6,
                        0.17,
                        Math.PI - 0.1,
                        0,
                        s * 0.6,
                        [1, 1, 0.5]
                    );
            },
            hoyre: (b) => {
                // Sleiva.
                stang(b, [0.02, -0.14, 0.06], [-0.03, 0.26, 0.02], 0.014, 0.012, TRE, 6);
                b.legg(
                    new T.SphereGeometry(0.08, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
                    TRE2,
                    -0.034,
                    0.32,
                    0.03,
                    Math.PI + 0.35
                );
                ball(b, 0.07, '#e88a3a', -0.034, 0.32, 0.03, 0.35, 0, 0, [1, 0.35, 1], 2);
                ball(b, 0.018, '#8fbf4f', -0.05, 0.342, 0.06, 0, 0, 0, 1, 0);
            },
            venstre: (b) => {
                // En skål suppe.
                dreid(
                    b,
                    [
                        [0, -0.06],
                        [0.06, -0.06],
                        [0.13, 0.03],
                        [0.145, 0.06],
                        [0.125, 0.06],
                    ],
                    14,
                    (_, y) => (y > 0.03 ? '#4f8ab0' : '#6fa9c9'),
                    -0.05,
                    0.02,
                    0.1
                );
                ball(b, 0.125, '#e88a3a', -0.05, 0.07, 0.1, 0, 0, 0, [1, 0.14, 1], 2);
                for (const [x, z, f] of [
                    [-0.09, 0.13, '#8fbf4f'],
                    [-0.01, 0.12, '#fff0c8'],
                    [-0.05, 0.17, '#e8583a'],
                    [-0.03, 0.06, '#8fbf4f'],
                ] as [number, number, string][])
                    ball(b, 0.024, f, x, 0.088, z, 0, x * 40, 0, [1, 0.6, 1], 1);
            },
        },
    },
    utroper: {
        kjole: '#4a78b8',
        bukse: '#6a5644',
        hud: '#ecb98f',
        haar: '#9a5730',
        hode: 'kort',
        stor: 0.96,
        pose: {
            hs: -1.1,
            hr: -0.35,
            hu: -0.45,
            ha: -1.7,
            vs: -0.72,
            vr: -0.35,
            vu: 0.05,
            va: -1.15,
            nikk: -0.05,
        },
        deler: {
            hode: (b) => {
                // Spiss lue med fjær.
                dreid(
                    b,
                    [
                        [0.33, 0.03],
                        [0.3, 0.0],
                        [0.285, 0.03],
                        [0.25, 0.13],
                        [0.14, 0.24],
                        [0.05, 0.3],
                        [0, 0.31],
                    ],
                    16,
                    (_, y) => (y < 0.505 ? '#e6b03c' : ROD),
                    0,
                    0.45,
                    -0.03,
                    -0.22,
                    0,
                    0,
                    [0.97, 1, 1.12]
                );
                fjaer(
                    b,
                    [
                        [0.27, 0.49, 0.02],
                        [0.34, 0.64, -0.08],
                        [0.3, 0.82, -0.2],
                        [0.2, 0.92, -0.32],
                    ],
                    0.055,
                    '#fffaf0',
                    '#f0c86a'
                );
                glis(b);
            },
            bryst: (b) => {
                // Budbringerens drakt: gult felt med et horn på.
                toy(
                    b,
                    8,
                    6,
                    (u, v) => paa((u - 0.5) * 1.25, bland(0.58, 0.0, v), 0.016),
                    (x, y) => (Math.abs(x) > 0.105 || y < 0.05 ? '#f6e2a8' : '#e6b03c')
                );
                ring(b, 0.05, 0.018, '#fffaf0', Math.PI * 1.5, 10, 0, 0.4, 0.2, -0.1, 0, 0.6);
                ball(b, 0.03, '#fffaf0', 0.052, 0.435, 0.2, 0, 0, 0, 1, 1);
                slange(
                    b,
                    [
                        [-0.16, 0.64, -0.03],
                        paa(-0.6, 0.55, 0.035),
                        paa(0.05, 0.3, 0.045),
                        paa(0.85, 0.2, 0.04),
                    ],
                    0.024,
                    0.024,
                    LAER,
                    10,
                    5
                );
            },
            hoyre: (b) => {
                // Håndklokka.
                stang(b, [0, -0.05, 0.05], [0, 0.07, 0.04], 0.02, 0.023, TRE2, 7);
                dreid(
                    b,
                    [
                        [0.07, 0.02],
                        [0.118, -0.03],
                        [0.125, -0.02],
                        [0.088, 0.03],
                        [0.072, 0.1],
                        [0.045, 0.165],
                        [0, 0.17],
                    ],
                    14,
                    (_, y) => (y < 0.115 ? '#d99a2c' : GULL),
                    0,
                    0.245,
                    0.03,
                    Math.PI - 0.1,
                    0,
                    0.35
                );
                ball(b, 0.032, LAER2, 0.075, 0.265, 0.03, 0, 0, 0, 1, 1);
            },
            venstre: (b) => {
                // Oppslaget han skal henge opp.
                toy(
                    b,
                    6,
                    9,
                    (u, v) => [
                        (u - 0.5) * 0.27 - 0.06,
                        0.19 - v * 0.33,
                        0.08 + 0.02 * Math.sin(v * 3),
                    ],
                    '#fff6dc'
                );
                b.fas(0.004).boks(0.17, 0.045, 0.008, ROD, -0.06, 0.125, 0.099);
                linjer(b, -0.06, 0.06, 5, 0.19, 0.02, '#b8a078');
            },
        },
    },
    /** Kaptein Vilja. Hendene er tomme, for hun styrer båten med dem. */
    kaptein: {
        kjole: '#2f5478',
        bukse: '#4b4038',
        hud: '#d99c70',
        haar: '#5a4238',
        hode: 'fletter',
        stor: 1.04,
        pose: {
            hs: 0.25,
            hu: -0.55,
            hr: 0.5,
            ha: -1.35,
            vs: -0.1,
            vu: 0.18,
            va: -0.3,
            nikk: -0.05,
        },
        deler: {
            hode: (b) => {
                // Bred hatt der bremmen er brettet opp foran, med gullkant og ei hvit fjær.
                dreid(
                    b,
                    [
                        [0.255, 0],
                        [0.46, -0.01],
                        [0.475, 0.012],
                        [0.3, 0.035],
                        [0.285, 0.12],
                        [0.22, 0.215],
                        [0.1, 0.235],
                        [0, 0.235],
                    ],
                    22,
                    (x, y, z) =>
                        Math.hypot(x, z) > 0.44 ? GULL : y > 0.53 && y < 0.565 ? GULL : '#27415f',
                    0,
                    0.47,
                    -0.03,
                    -0.16,
                    0,
                    0,
                    [0.98, 1, 1.05]
                );
                toy(
                    b,
                    12,
                    4,
                    (u, v) => {
                        const a = (u - 0.5) * 2.2,
                            r = bland(0.4, 0.34, v);
                        return [
                            Math.sin(a) * r,
                            0.51 + v * (0.05 + 0.17 * Math.cos((u - 0.5) * Math.PI)),
                            Math.cos(a) * r - 0.03,
                        ];
                    },
                    (_, y) => (y > 0.69 ? GULL : '#345579')
                );
                ball(b, 0.042, GULL, 0, 0.62, 0.345, 0, 0, 0, [1, 1, 0.4], 1);
                fjaer(
                    b,
                    [
                        [-0.24, 0.56, 0.1],
                        [-0.36, 0.72, 0.02],
                        [-0.4, 0.86, -0.14],
                        [-0.34, 0.9, -0.32],
                    ],
                    0.055,
                    '#fffaf0',
                    '#dbe9f2'
                );
                glis(b);
            },
            bryst: (b) => {
                // Rødt skjerf, to rader med gullknapper og et bredt belte.
                ring(
                    b,
                    0.12,
                    0.05,
                    ROD,
                    Math.PI * 2,
                    13,
                    0,
                    0.635,
                    0.012,
                    Math.PI / 2,
                    0,
                    0,
                    [1.08, 1, 1]
                );
                lokk(
                    b,
                    0.055,
                    0.2,
                    '#c23c32',
                    0.07,
                    0.6,
                    0.17,
                    Math.PI - 0.15,
                    0,
                    0.3,
                    [1, 1, 0.5]
                );
                toy(
                    b,
                    8,
                    6,
                    (u, v) => paa((u - 0.5) * 0.95, bland(0.57, 0.24, v), 0.014),
                    '#3d6a92'
                );
                for (const s of [-1, 1])
                    for (let i = 0; i < 3; i++) {
                        const [x, y, z] = paa(s * 0.32, 0.5 - i * 0.095, 0.026);
                        ball(b, 0.02, GULL, x, y, z, 0, 0, 0, 1, 1);
                    }
                ring(
                    b,
                    0.21,
                    0.03,
                    LAER2,
                    Math.PI * 2,
                    16,
                    0,
                    0.2,
                    0,
                    Math.PI / 2,
                    0,
                    0,
                    [1, 0.8, 1.3]
                );
                const [x, y, z] = paa(0, 0.2, 0.05);
                b.fas(0.008).boks(0.085, 0.075, 0.02, GULL, x, y, z);
                b.fas(0);
                // Kikkerten henger i beltet.
                stang(b, [0.235, 0.24, 0.04], [0.27, 0.0, 0.07], 0.034, 0.045, '#c98f3c', 9);
                ring(b, 0.045, 0.01, LAER2, Math.PI * 2, 9, 0.27, 0.0, 0.07, Math.PI / 2 - 0.1);
            },
        },
    },
    /** Ragna i stallen: stråhatt, forkle og ei gulrot klar. */
    stall: {
        kjole: '#5f8a4c',
        bukse: '#6a5644',
        hud: '#f2c49e',
        haar: '#c4622f',
        hode: 'fletter',
        pose: {
            hs: -0.8,
            hr: -0.3,
            hu: -0.15,
            ha: -1.35,
            vs: -0.25,
            vr: -0.1,
            vu: 0.22,
            va: -0.75,
            nikk: -0.03,
        },
        vink: 'venstre',
        deler: {
            hode: (b) => {
                dreid(
                    b,
                    [
                        [0.25, 0],
                        [0.4, -0.03],
                        [0.5, -0.02],
                        [0.49, 0.0],
                        [0.4, 0.004],
                        [0.285, 0.03],
                        [0.26, 0.17],
                        [0.16, 0.225],
                        [0, 0.23],
                    ],
                    22,
                    (x, y, z) =>
                        y > 0.505 && y < 0.56
                            ? '#4f7a8f'
                            : Math.sin(Math.hypot(x, z) * 95 + y * 60) > 0
                              ? '#ecca74'
                              : '#dcb45c',
                    0,
                    0.46,
                    -0.03,
                    -0.2
                );
                // To strå og ei prestekrage i hattebåndet.
                for (const [x, r] of [
                    [-0.22, 0.4],
                    [-0.26, 0.9],
                ])
                    stang(
                        b,
                        [x, 0.52, 0.1],
                        [x - r * 0.14, 0.74, 0.02],
                        0.006,
                        0.004,
                        '#f3dc94',
                        4
                    );
                for (let i = 0; i < 7; i++)
                    ball(
                        b,
                        0.021,
                        '#fffaf0',
                        0.2 + Math.cos(i * 0.9) * 0.034,
                        0.565 + Math.sin(i * 0.9) * 0.034,
                        0.2,
                        0,
                        0,
                        0,
                        [1, 1, 0.5],
                        0
                    );
                ball(b, 0.021, GULL, 0.2, 0.565, 0.212, 0, 0, 0, 1, 1);
                glis(b);
            },
            bryst: (b) => {
                forkle(b, '#a9764a', LAER2);
                // Børsta stikker opp av lomma.
                b.fas(0.01).boks(0.1, 0.05, 0.035, TRE, -0.03, 0.15, 0.24, 0, 0, 0.2);
                b.fas(0);
            },
            hoyre: (b) => {
                // Gulrot med gress.
                stang(b, [0, -0.06, 0.05], [0.02, 0.16, 0.06], 0.012, 0.042, '#f08a35', 8);
                for (const v of [-0.35, 0, 0.35])
                    lokk(b, 0.026, 0.16, '#5fa548', 0.022, 0.17, 0.06, v * 0.6, 0, v, [1, 1, 0.5]);
            },
            venstre: (b) => {
                // Bøtte med havre.
                dreid(
                    b,
                    [
                        [0, -0.36],
                        [0.115, -0.36],
                        [0.155, -0.12],
                        [0.165, -0.12],
                        [0.15, -0.14],
                        [0, -0.145],
                    ],
                    14,
                    (x, y, z) =>
                        y > -0.17 && Math.hypot(x, z - 0.03) < 0.145
                            ? '#ecd08a'
                            : (y > -0.29 && y < -0.26) || (y > -0.19 && y < -0.16)
                              ? '#77808c'
                              : TRE,
                    0,
                    0,
                    0.03
                );
                ring(b, 0.15, 0.011, '#77808c', Math.PI, 12, 0, -0.13, 0.03, 0, 0, 0, [1, 0.95, 1]);
            },
        },
    },
    /** Falk på Utkikken: flyhette av skinn, briller i panna og en liten vinge han har bygd. */
    falk: {
        kjole: '#b9824a',
        bukse: '#5a4a3c',
        hud: '#eebd97',
        haar: '#d9d2c4',
        hode: 'skjegg',
        kappe: '#7d5638',
        pose: {
            hs: -0.95,
            hr: -0.25,
            hu: -0.1,
            ha: -1.25,
            vs: 0.15,
            vr: -0.3,
            vu: 0.4,
            va: -1.1,
            nikk: -0.08,
        },
        vink: 'venstre',
        deler: {
            hode: (b) => {
                // Hetta sitter tett, med klaffer over ørene.
                b.legg(
                    new T.SphereGeometry(0.334, 24, 11, 0, Math.PI * 2, 0, 1.5),
                    LAER,
                    0,
                    0.3,
                    -0.005,
                    -0.42,
                    0,
                    0,
                    [1.01, 1.05, 1.17]
                );
                for (const s of [-1, 1]) {
                    ball(b, 0.1, LAER, s * 0.3, 0.27, -0.05, 0, 0, 0, [0.35, 1.25, 0.9], 2);
                    slange(
                        b,
                        [
                            [s * 0.31, 0.17, -0.03],
                            [s * 0.29, 0.06, 0.05],
                            [s * 0.24, 0.0, 0.1],
                        ],
                        0.02,
                        0.012,
                        LAER2,
                        6,
                        5
                    );
                    // Brillene er skjøvet opp i panna.
                    ring(
                        b,
                        0.078,
                        0.022,
                        GULL,
                        Math.PI * 2,
                        14,
                        s * 0.098,
                        0.47,
                        0.3,
                        -0.62,
                        s * 0.2
                    );
                    ball(
                        b,
                        0.072,
                        '#8fd0e6',
                        s * 0.098,
                        0.468,
                        0.295,
                        -0.62,
                        s * 0.2,
                        0,
                        [1, 1, 0.35],
                        2
                    );
                }
                ring(
                    b,
                    0.334,
                    0.018,
                    LAER2,
                    Math.PI * 2,
                    20,
                    0,
                    0.45,
                    -0.02,
                    Math.PI / 2 - 0.3,
                    0,
                    0,
                    [1, 1.17, 1.6]
                );
                bart(b, '#efe8da', '#d9d2c4', 1.2);
                fjaer(
                    b,
                    [
                        [0.28, 0.44, -0.08],
                        [0.38, 0.6, -0.16],
                        [0.4, 0.76, -0.26],
                    ],
                    0.045,
                    '#a8763f',
                    '#f3e4c4'
                );
            },
            bryst: (b) => {
                // Langt skjerf som blåser bak, og seler med verktøy.
                ring(
                    b,
                    0.12,
                    0.052,
                    '#f0e6cf',
                    Math.PI * 2,
                    13,
                    0,
                    0.635,
                    0.012,
                    Math.PI / 2,
                    0,
                    0,
                    [1.08, 1, 1]
                );
                for (const s of [-1, 1])
                    slange(
                        b,
                        [
                            [s * 0.1, 0.62, -0.13],
                            [s * 0.18, 0.5, -0.3],
                            [s * 0.24, 0.52, -0.5],
                            [s * 0.22, 0.46, -0.66],
                        ],
                        0.045,
                        0.03,
                        s > 0 ? '#f0e6cf' : '#d9cba8',
                        10,
                        5
                    );
                for (const s of [-1, 1])
                    slange(
                        b,
                        [
                            [s * 0.13, 0.65, 0.02],
                            paa(s * 0.45, 0.52, 0.022),
                            paa(s * 0.4, 0.24, 0.02),
                        ],
                        0.022,
                        0.022,
                        LAER2,
                        8,
                        5
                    );
                ring(
                    b,
                    0.21,
                    0.026,
                    LAER2,
                    Math.PI * 2,
                    16,
                    0,
                    0.215,
                    0,
                    Math.PI / 2,
                    0,
                    0,
                    [1, 0.8, 1.4]
                );
                stang(b, [-0.2, 0.24, 0.12], [-0.23, 0.06, 0.15], 0.014, 0.014, TRE2, 6);
                b.boks(0.09, 0.05, 0.05, STAAL, -0.2, 0.26, 0.12);
            },
            hoyre: (b) => {
                // En liten modell av glidevingen.
                stang(b, [0, 0.0, 0.05], [0, 0.17, 0.05], 0.009, 0.009, TRE2, 5);
                for (const s of [-1, 1]) {
                    toy(
                        b,
                        8,
                        3,
                        (u, v) => [
                            s * u * 0.32,
                            0.2 + 0.07 * Math.sin(u * 2.3) - 0.02 * v - 0.05 * u * u,
                            0.13 - v * (0.18 - 0.1 * u) - u * 0.09,
                        ],
                        (x) => (Math.abs(x) % 0.16 > 0.08 ? '#d9483b' : '#fff3dc')
                    );
                    slange(
                        b,
                        [
                            [0, 0.2, 0.13],
                            [s * 0.16, 0.265, 0.09],
                            [s * 0.32, 0.215, 0.04],
                        ],
                        0.009,
                        0.005,
                        LAER2,
                        8,
                        4
                    );
                }
            },
        },
    },
    /** Sigrun, sjefen for vaktene ved vestporten. */
    vaktsjef: {
        kjole: '#2f4f8f',
        bukse: '#4a4a5c',
        hud: '#d8a078',
        haar: '#e8dcc0',
        hode: 'fletter',
        stor: 0.98,
        pose: {
            hs: -0.3,
            hr: -0.85,
            hu: 0.05,
            ha: -1.35,
            vs: -0.25,
            vr: 0.42,
            vu: 0.2,
            va: -1.35,
            nikk: 0,
        },
        vink: 'nikk',
        deler: {
            hode: (b) => {
                // Stålhjelm med gullkant, bøyle over toppen og en rød fjær.
                dreid(
                    b,
                    [
                        [0.345, 0.0],
                        [0.352, 0.03],
                        [0.335, 0.05],
                        [0.325, 0.14],
                        [0.25, 0.25],
                        [0.12, 0.315],
                        [0, 0.335],
                    ],
                    18,
                    STAAL,
                    0,
                    0.36,
                    -0.02,
                    -0.16,
                    0,
                    0,
                    [0.99, 1, 1.12]
                );
                ring(
                    b,
                    0.338,
                    0.03,
                    GULL,
                    TAU,
                    20,
                    0,
                    0.375,
                    -0.02,
                    Math.PI / 2 - 0.16,
                    0,
                    0,
                    [0.99, 1.12, 1]
                );
                slange(
                    b,
                    [
                        [0, 0.41, 0.36],
                        [0, 0.58, 0.27],
                        [0, 0.7, 0.02],
                        [0, 0.6, -0.27],
                        [0, 0.38, -0.38],
                    ],
                    0.024,
                    0.024,
                    GULL,
                    12,
                    6
                );
                fjaer(
                    b,
                    [
                        [0.02, 0.68, -0.02],
                        [0.04, 0.88, -0.1],
                        [0.02, 0.95, -0.28],
                        [0, 0.84, -0.46],
                    ],
                    0.075,
                    ROD,
                    '#f0885a'
                );
            },
            bryst: (b) => {
                // Vaktenes drakt: blått felt med byens tre på, over ringbrynje.
                toy(
                    b,
                    12,
                    7,
                    (u, v) => paa((u - 0.5) * 1.5, bland(0.6, -0.08, v), 0.02),
                    '#3a63ad'
                );
                for (const s of [-1, 1])
                    slange(
                        b,
                        [0.6, 0.45, 0.3, 0.15, 0, -0.08].map((y) => paa(s * 0.75, y, 0.022)),
                        0.012,
                        0.012,
                        GULL,
                        9,
                        5
                    );
                // Treet på torget, brodert i gull.
                stang(b, paa(0, 0.28, 0.026), paa(0, 0.42, 0.026), 0.014, 0.012, GULL, 6);
                for (const [x, y, r] of [
                    [0, 0.49, 0.05],
                    [-0.22, 0.455, 0.042],
                    [0.22, 0.455, 0.042],
                    [0, 0.435, 0.04],
                ])
                    ball(b, r, '#ffe7a0', ...paa(x, y, 0.02), 0, 0, 0, [1, 1, 0.4], 1);
                // Skulderplater.
                for (const s of [-1, 1]) {
                    ball(b, 0.1, STAAL, s * 0.2, 0.605, 0, 0, 0, s * -0.4, [1.1, 0.62, 1.15], 2);
                    ring(
                        b,
                        0.088,
                        0.013,
                        GULL,
                        Math.PI * 2,
                        14,
                        s * 0.222,
                        0.578,
                        0,
                        Math.PI / 2,
                        s * 0.4,
                        0
                    );
                }
                ring(
                    b,
                    0.212,
                    0.024,
                    LAER2,
                    Math.PI * 2,
                    16,
                    0,
                    0.215,
                    0,
                    Math.PI / 2,
                    0,
                    0,
                    [1, 0.82, 1.5]
                );
                b.fas(0.008).boks(0.075, 0.07, 0.02, GULL, 0, 0.215, 0.192);
            },
            hoyre: (b) => {
                // Spydet, med støtten i bakken.
                stang(b, [0.02, -0.95, 0.06], [0.0, 1.02, 0.03], 0.021, 0.018, TRE, 7);
                lokk(b, 0.05, 0.26, STAAL, 0.0, 1.06, 0.03, 0, 0, 0, [1, 1, 0.35]);
                ring(b, 0.026, 0.012, GULL, Math.PI * 2, 9, 0.0, 1.01, 0.03, Math.PI / 2);
                // En liten vimpel.
                toy(
                    b,
                    6,
                    4,
                    (u, v) => [
                        0.02 + u * 0.24,
                        0.96 - v * 0.15 * (1 - u * 0.75) - u * 0.03,
                        0.03 + 0.02 * Math.sin(u * 7),
                    ],
                    (x) => (x > 0.17 ? GULL : ROD)
                );
            },
            venstre: (b) => {
                // Rundt skjold med bule.
                dreid(
                    b,
                    [
                        [0, 0.075],
                        [0.05, 0.068],
                        [0.07, 0.03],
                        [0.2, 0.012],
                        [0.225, 0.0],
                        [0.225, -0.018],
                        [0, -0.012],
                    ],
                    20,
                    (x, y) =>
                        Math.hypot(x, y) > 0.19 || Math.hypot(x, y) < 0.072
                            ? GULL
                            : Math.floor((Math.atan2(x, y) / 6.283) * 8 + 8) % 2
                              ? '#3a63ad'
                              : LIN,
                    -0.02,
                    0.02,
                    0.1,
                    Math.PI / 2,
                    0,
                    0
                );
            },
        },
    },
};

const lagdel = (f: (b: Bygg) => unknown, k: Rolledel) => {
    const b = ny();
    f(b);
    return b.geo(k === 'bryst' ? 0.18 : 0.1);
};
const DEL: Rolledel[] = ['hode', 'bryst', 'hoyre', 'venstre'];
const ferdige: Partial<Record<Rolle | Oyrolle, Partial<Record<Rolledel, T.BufferGeometry>>>> = {};
/** Det rollen har på hodet, på kroppen og i hendene. Bygges første gang noen trenger det. */
export const rolledeler = (r: Rolle | Oyrolle) => {
    let d = ferdige[r];
    if (d) return d;
    d = ferdige[r] = {};
    fro(77);
    for (const k of DEL) {
        const f = ROLLER[r].deler[k];
        if (!f) continue;
        d[k] = lagdel(f, k);
    }
    return d;
};
/** Den samme delen, bygd ekstra glatt. Den som ber om den, må kaste den selv. */
export const glattrolle = (r: Rolle | Oyrolle, k: Rolledel) => {
    fro(77);
    return lagdel(ROLLER[r].deler[k]!, k);
};
