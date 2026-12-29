// Kroppen til dem du ser på litt avstand, bygd for hånd med så få trekanter som mulig. En maskin som bare slår
// sammen hjørner, gjør øyne til hvite prikker og sko til spisser. Målene, fargene og de malte ansiktene er de
// samme som på figurene du står inntil, så ingen skifter utseende når de kommer nærmere.

import * as T from 'three';
import type { Bygg, Farge } from './bygg';
import type { Figurdel } from './folkdeler';
import type { Bygning } from './stiler';
import { samling, type Snitt, type V3 } from './stiler/felles';
import { GULL, LAER, LAER2, LIN } from './stiler/felles2';
import * as hogd from './stiler/hogd';
import * as rank from './stiler/rank';

const EGEN = '!#ffffff',
    MANSJETT = '#a87a50',
    HUD = '#d9a47c',
    HAAR = '#6b4630';
/** Et rør med `n` sider og lokk på toppen. `flytt` er hvor det står. Snittene går nedenfra og opp. */
const ror = (b: Bygg, n: number, f: Farge, s: Snitt[], flytt: V3 = [0, 0, 0], lokk = false) => {
    const p: number[] = [],
        ix: number[] = [],
        // Få sider gjør røret tynnere enn det det ligner på.
        vid = n < 5 ? 1.12 : n < 6 ? 1.05 : 1;
    for (const [y, rx, rz, z = 0] of s)
        for (let i = 0; i < n; i++) {
            const a = ((i + 0.5) / n) * Math.PI * 2;
            p.push(Math.sin(a) * rx * vid, y, z + Math.cos(a) * rz * vid);
        }
    for (let j = 0; j < s.length - 1; j++)
        for (let i = 0; i < n; i++) {
            const a = j * n + i,
                c = j * n + ((i + 1) % n);
            ix.push(a, c, a + n, c, c + n, a + n);
        }
    if (lokk) for (let i = 1, q = (s.length - 1) * n; i < n - 1; i++) ix.push(q, q + i, q + i + 1);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return b.legg(g, f, ...flytt);
};
type Deler = Partial<Record<Figurdel, (b: Bygg) => unknown>>;
/** Øynene er flate flekker utenpå hodet, som ser litt til siden. */
const oyne =
    (liten: boolean, x: number, z: number, r: number, h: number, iris: number, farge: string) =>
    (b: Bygg) => {
        const flekk = (n: number, bred: number, hoy: number, f: string, x: number, z: number) =>
            b.legg(new T.CircleGeometry(bred, n), f, x, 0, z, 0, x * 6, 0, [1, hoy / bred, 1]);
        for (const s of [-1, 1]) {
            flekk(liten ? 4 : 7, r, h, '#fffaf2', s * x, z);
            flekk(liten ? 4 : 6, iris, h * 0.95, farge, s * x * 0.94, z + 0.008);
        }
    };
/** Hodet har kanter på de samme stedene i bredden som det ekte, så det malte ansiktet sitter likt. */
const hode = (b: Bygg, s: Snitt[], n: number, f: string, hals: number, nese: number) => {
    ror(b, 4, '!#e2d2d2', [
        [-0.07, hals, hals, -0.012],
        [0.06, hals, hals, -0.012],
    ]);
    ror(b, n, f, n > 6 ? s : [s[0], s[2], s[3], s[5]], [0, 0, 0], true);
    if (n > 6)
        ror(
            b,
            4,
            '!#f6dcd2',
            [
                [0.1, 0.014, 0.018, nese],
                [0.155, 0.006, 0.008, nese - 0.003],
            ],
            [0, 0, 0],
            true
        );
};
/** Beltet er et felt i kroppen, ikke en egen ring. */
const belte = (f: string) => (_: number, y: number) =>
    y > 0.1 && y < 0.17 ? LAER2 : y < -0.17 ? f : EGEN;

/** `liten` er til dem som er under 60 piksler høye. */
const HOGD = (liten: boolean): Deler => {
    const n = liten ? 4 : 5,
        K = hogd.KROPP;
    return {
        laar: (b) =>
            ror(b, n, EGEN, [
                [-0.42, 0.068, 0.072],
                [0.05, 0.09, 0.095],
            ]),
        legg: (b) => {
            if (liten)
                ror(b, n, LAER, [
                    [-0.4, 0.064, 0.068],
                    [-0.05, 0.09, 0.096],
                ]);
            else
                ror(b, n, (_, y) => (y < -0.16 ? LAER : y < -0.07 ? MANSJETT : EGEN), [
                    [-0.4, 0.064, 0.068],
                    [-0.16, 0.094, 0.1, -0.008],
                    [-0.07, 0.092, 0.098, -0.008],
                    [0.03, 0.066, 0.07],
                ]);
            ror(
                b,
                n,
                LAER2,
                [
                    [-0.45, 0.07, 0.14, 0.055],
                    [-0.35, 0.062, 0.08, 0.005],
                ],
                [0, 0, 0],
                true
            );
        },
        overarm: (b) =>
            ror(
                b,
                n,
                EGEN,
                [
                    [-0.29, 0.054, 0.056],
                    [0.03, 0.082, 0.086],
                    ...(liten ? [] : [[0.075, 0.045, 0.05] as Snitt]),
                ],
                [0, 0, 0],
                true
            ),
        underarm: (b) =>
            ror(b, n, (_, y) => (y < -0.1 ? LAER : EGEN), [
                [-0.255, 0.05, 0.054],
                [-0.1, 0.066, 0.07],
                [0.04, 0.056, 0.058],
            ]),
        haand: (b) =>
            ror(b, 4, EGEN, [
                [-0.125, 0.018, 0.034, 0.018],
                [-0.05, 0.036, 0.054, 0.012],
                [0, 0.03, 0.036],
            ]),
        kropp: (b) =>
            liten
                ? ror(b, 6, belte(EGEN), [
                      K[0],
                      [0.1, 0.192, 0.148],
                      [0.17, 0.19, 0.144],
                      K[3],
                      K[5],
                  ])
                : ror(b, 8, belte(GULL), [
                      K[0],
                      [-0.17, 0.264, 0.204],
                      K[1],
                      [0.1, 0.194, 0.15],
                      [0.17, 0.192, 0.148],
                      K[3],
                      K[4],
                      K[5],
                  ]),
        hode: (b) => hode(b, hogd.HODE, liten ? 6 : 10, EGEN, 0.06, 0.137),
        oyne: oyne(liten, 0.056, 0.138, 0.028, 0.02, 0.0155, '#33506b'),
        fjern: (b) => {
            for (const s of [-1, 1]) {
                const ned: Snitt[] = [
                        [0, 0.08, 0.12, 0.02],
                        [0.66, 0.09, 0.09],
                    ],
                    arm: Snitt[] = [
                        [0.72, 0.05, 0.06],
                        [1.36, 0.08, 0.08],
                    ];
                ror(b, 3, '#4d3a30', ned, [s * 0.1, 0, 0]);
                ror(b, 3, '!#ececec', arm, [s * 0.26, 0, 0]);
            }
            ror(b, 5, EGEN, [K[0], K[2], K[3], K[5]], [0, 0.8, 0]);
            fjernhode(b, hogd.HODE, 1.41, 0.03);
        },
    };
};
const fjernhode = (b: Bygg, H: Snitt[], y: number, ut: number) => {
    ror(b, 5, HUD, [H[0], H[2], H[4]], [0, y, 0]);
    const [h, rx, rz, z = 0] = H[3];
    ror(
        b,
        5,
        HAAR,
        [
            [h - 0.03, rx + ut, rz, z - 0.03],
            [h + 0.08, rx + ut, rz + ut, z - 0.01],
            [H[5][0] + 0.04, H[5][1], H[5][2], z],
        ],
        [0, y, 0],
        true
    );
};
const RANK = (liten: boolean): Deler => {
    const n = liten ? 4 : 5,
        K = rank.KROPP;
    return {
        laar: (b) =>
            ror(b, 4, EGEN, [
                [-0.5, 0.042, 0.046],
                [0.04, 0.066, 0.07],
            ]),
        legg: (b) => {
            ror(b, 4, (_, y) => (y > -0.265 ? EGEN : LAER2), [
                [-0.47, 0.034, 0.038],
                [-0.265, 0.047, 0.053, -0.006],
                ...(liten ? [] : [[0.03, 0.042, 0.046] as Snitt]),
            ]);
            ror(
                b,
                4,
                LAER2,
                [
                    [-0.51, 0.044, 0.115, 0.055],
                    [-0.42, 0.038, 0.045, 0.005],
                ],
                [0, 0, 0],
                true
            );
        },
        overarm: (b) =>
            ror(
                b,
                n,
                EGEN,
                [
                    [-0.35, 0.034, 0.036],
                    [0.03, 0.055, 0.058],
                ],
                [0, 0, 0],
                true
            ),
        underarm: (b) =>
            ror(b, n, (_, y) => (y < -0.28 ? GULL : EGEN), [
                [-0.312, 0.072, 0.088, -0.02],
                [-0.275, 0.068, 0.082, -0.018],
                [0.03, 0.034, 0.036],
            ]),
        haand: (b) =>
            ror(b, 4, EGEN, [
                [-0.13, 0.012, 0.02, 0.014],
                [-0.03, 0.026, 0.04, 0.005],
            ]),
        skjort: (b) => {
            const s: Snitt[] = [
                [-0.67, 0.282, 0.257],
                [-0.62, 0.268, 0.243],
                [-0.2, 0.175, 0.15],
                [0.04, 0.13, 0.108],
            ];
            ror(b, liten ? 6 : 10, (_, y) => (y < -0.62 ? GULL : EGEN), s);
        },
        kropp: (b) => {
            ror(b, liten ? 6 : 10, belte(EGEN), [
                K[0],
                [0.1, 0.13, 0.108],
                [0.15, 0.13, 0.107],
                K[2],
                K[3],
            ]);
            // Skjerfet som skjuler haka.
            ror(b, liten ? 6 : 8, LIN, [
                [0.48, 0.13, 0.11],
                [0.56, 0.135, 0.122],
                [0.65, 0.095, 0.09],
            ]);
        },
        hode: (b) => hode(b, rank.HODE, liten ? 6 : 10, '!#fffefe', 0.038, 0.111),
        oyne: oyne(liten, 0.043, 0.1125, 0.02, 0.013, 0.011, '#4a3a34'),
        fjern: (b) => {
            ror(b, 4, '#4d3a30', [
                [0, 0.1, 0.12],
                [0.4, 0.08, 0.08],
            ]);
            ror(b, 6, EGEN, [
                [0.32, 0.275, 0.25],
                [0.78, 0.175, 0.15],
                [1.1, 0.12, 0.1],
                [1.34, 0.16, 0.112],
                [1.53, 0.07, 0.065],
            ]);
            const arm: Snitt[] = [
                [0.7, 0.06, 0.08],
                [1.45, 0.045, 0.05],
            ];
            for (const s of [-1, 1]) ror(b, 3, '!#ececec', arm, [s * 0.2, 0, 0]);
            fjernhode(b, rank.HODE, 1.6, 0.022);
        },
    };
};
const FLATT = 0,
    MYKT = 0.9,
    LAGET = [false, true].map((liten) => ({
        hogd: samling(HOGD(liten), FLATT),
        rank: samling(RANK(liten), MYKT),
    }));
/** Delen bygd for hånd. Null når den ikke finnes her. */
export const smaadel = (bygning: Bygning, k: Figurdel, liten: boolean) => LAGET[+liten][bygning](k);

/** Håret slik det blir under en hatt: alt som stikker opp, er trykket flatt. */
export const trykt = (g: T.BufferGeometry, [sx, sy, sz]: V3) => {
    const ut = g.clone(),
        p = ut.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) / sx,
            y = p.getY(i) / sy - 0.29,
            z = p.getZ(i) / sz + 0.01,
            l = Math.hypot(x, y, z),
            // Bak sitter hatten lenger ned enn foran.
            m = l > 0.288 && y > 0.05 + z * 0.22 ? 0.288 / l : 1;
        p.setXYZ(i, x * m * sx, (0.29 + y * m) * sy, (z * m - 0.01) * sz);
    }
    return ut;
};
