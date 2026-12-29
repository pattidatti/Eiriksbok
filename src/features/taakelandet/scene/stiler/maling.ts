// Malte detaljer: søm, folder, riper, hårstrå og broderi ligger i ett lite bildeark som alle figurene deler.
// Det koster ett oppslag per piksel og ingen trekanter. Bildene er grå: midt på er uendret, mørkt er strek, lyst er glans.

import * as T from 'three';
import { klem, lagTilfeldig } from '../../regler/tall';
import { folkestoff, LEDDBIT } from '../bygg';

const N = 256;
/** Lagene i arket. */
const L = {
    ingen: 0,
    troye: 1,
    metall: 2,
    laer: 3,
    haar: 4,
    toy: 5,
    kappe: 6,
    lin: 8,
    gull: 9,
    skjort: 10,
    /** Ansiktene ligger etter hverandre: to til Hogd (elevene og smeden), og så resten til Rank. */
    hogd: 11,
    rank: 13,
};
/** Så mange ansikter folk i landet har å velge mellom. */
export const ANSIKTER = 5;

const LAER = ['#7a5136', '#5c3b28', '#a87a50', '#c8924f', '#5c3523'],
    METALL = [
        '#b9c3d6',
        '#8f98ad',
        '#ccd5e6',
        '#a4aec4',
        '#b4bed3',
        '#c3ccdd',
        '#d8dfec',
        '#9aa5bd',
        '#7d8498',
        '#a4adc2',
        '#c3cbdc',
        '#8d97ad',
        '#d5dcea',
    ],
    TOY = [
        '#f6e9c8',
        '#fbf1d8',
        '#fffaf0',
        '#e6cfa6',
        '#e8d8b4',
        '#9a6840',
        '#d9483b',
        '#b98552',
        '#e07a5a',
        '#ef7a5e',
    ],
    HAAR = ['kort', 'skjegg', 'fletter', 'hale', 'krolle'],
    VAAPEN = ['sverd', 'sverd3', 'oks', 'hakke'];
/** Hva slags stoff en farge på en kroppsdel er laget av. */
export const lagFor = (del: string, f: string) => {
    if (LAER.includes(f)) return L.laer;
    if (METALL.includes(f)) return L.metall;
    if (f === '#f2c04e') return L.gull;
    if (TOY.includes(f)) return L.lin;
    // Hud uten ansikt på (nese og ører), og hodet til Rank.
    if (f[0] !== '!' || f === '!#f6e2db' || f === '!#f3dcd7') return L.ingen;
    if (f === '!#fffefe') return L.rank;
    if (HAAR.includes(del)) return L.haar;
    if (VAAPEN.includes(del)) return L.metall;
    return (
        {
            kropp: L.troye,
            kappe: L.kappe,
            hode: L.hogd,
            ryggsekk: L.laer,
            skjort: L.skjort,
            laar: L.toy,
            legg: L.toy,
            overarm: L.toy,
            underarm: L.toy,
        }[del] ?? L.ingen
    );
};
/** Hvor mange ganger bildet går rundt delen, og hvor mange meter det er høyt. Null strekker det over hele delen. */
const RUTE: Record<number, [number, number]> = {
    [L.troye]: [1, 0],
    [L.skjort]: [1, 0],
    [L.metall]: [3, 0.34],
    [L.laer]: [3, 0.26],
    [L.haar]: [3, 0.3],
    [L.toy]: [1, 0.34],
    [L.lin]: [4, 0.3],
    [L.gull]: [10, 0.09],
};
/** Bretter hver trekant ut på bildet. */
export const brettUt = (g: T.BufferGeometry, lag: number[]) => {
    const p = g.attributes.position,
        ut = new Float32Array(p.count * 3);
    const kasse = new Map<number, [number, number, number]>();
    for (let i = 0; i < p.count; i++) {
        const l = lag[i] ?? 0,
            k = kasse.get(l) ?? [1e9, -1e9, 0.01];
        kasse.set(l, [
            Math.min(k[0], p.getY(i)),
            Math.max(k[1], p.getY(i)),
            Math.max(k[2], Math.abs(p.getX(i))),
        ]);
    }
    for (let i = 0; i < p.count; i += 3) {
        let l = lag[i] ?? 0;
        const [lav, hoy, bred] = kasse.get(l)!,
            midt = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
        // Ansiktet males bare foran. Nakke og bakhode er rene.
        if (l >= L.hogd && midt < 0.04) l = L.ingen;
        const [rundt, meter] = RUTE[l] ?? [1, 0];
        let forste = 0;
        for (let k = i; k < i + 3; k++) {
            const x = p.getX(k),
                y = p.getY(k),
                z = p.getZ(k);
            let u: number;
            if (l === L.kappe) u = x / (bred * 2) + 0.5;
            else if (l >= L.hogd) u = x / (bred * 1.91) + 0.5;
            else {
                u = Math.atan2(x, z) / (Math.PI * 2) + 0.5;
                // Trekanter som krysser sømmen bak, må holde sammen.
                if (k === i) forste = u;
                else if (u - forste > 0.5) u -= 1;
                else if (forste - u > 0.5) u += 1;
                u *= rundt;
            }
            const v =
                l >= L.hogd ? y / (hoy * 1.041) : meter ? y / meter : (y - lav) / (hoy - lav || 1);
            ut.set([u, v, l], k * 3);
        }
    }
    g.setAttribute('malt', new T.BufferAttribute(ut, 3));
};

/* ---------- selve bildene ---------- */
type Pensel = CanvasRenderingContext2D;
const strek = (c: Pensel, p: [number, number][], b: number, graa: number, alfa = 1) => {
    c.strokeStyle = `rgba(${graa},${graa},${graa},${alfa})`;
    c.lineWidth = b;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++)
        c.quadraticCurveTo(
            p[i][0],
            p[i][1],
            (p[i][0] + p[i + 1][0]) / 2,
            (p[i][1] + p[i + 1][1]) / 2
        );
    c.lineTo(...p[p.length - 1]);
    c.stroke();
};
/** Tegnes også en gang til på hver side, så kantene møtes når bildet gjentas. */
const rundt = (c: Pensel, f: () => void) => {
    for (const dx of [-N, 0, N]) {
        c.save();
        c.translate(dx, 0);
        f();
        c.restore();
    }
};
/** Bord med flettet bånd mellom to linjer. */
const flettebord = (c: Pensel, y: number, h: number, antall: number) => {
    c.fillStyle = 'rgba(255,255,255,.34)';
    c.fillRect(0, y, N, h);
    strek(
        c,
        [
            [0, y],
            [N, y],
        ],
        3,
        45
    );
    strek(
        c,
        [
            [0, y + h],
            [N, y + h],
        ],
        3,
        45
    );
    for (const fase of [0, Math.PI]) {
        const p: [number, number][] = [];
        for (let i = 0; i <= 96; i++)
            p.push([
                (i / 96) * N,
                y + h / 2 + Math.sin((i / 96) * Math.PI * 2 * antall + fase) * h * 0.27,
            ]);
        strek(c, p, 7, 50);
        strek(c, p, 3, 225);
    }
};
const sting = (c: Pensel, a: [number, number], b: [number, number], n: number) => {
    for (let i = 0; i < n; i++) {
        const m = (t: number): [number, number] => [
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
        ];
        strek(c, [m((i + 0.2) / n), m((i + 0.72) / n)], 3, 215, 0.85);
    }
};
/** Fold: en mørk strek som smalner, med lys kant ved siden av. */
const fold = (c: Pensel, x: number, y: number, dx: number, dy: number, b: number) => {
    const p = (o: number): [number, number][] => [
        [x + o, y],
        [x + dx * 0.35 + o, y + dy * 0.5],
        [x + dx + o, y + dy],
    ];
    strek(c, p(b * 1.3), b * 1.8, 190, 0.45);
    strek(c, p(0), b, 48, 0.75);
};
const hogdfjes = (c: Pensel) => {
    const y = (m: number) => N * (1 - m / 0.38),
        x = (m: number) => N * (0.5 + m / 0.34);
    for (const s of [-1, 1]) {
        // Vipper, pose under øyet, linje fra nesa og skygge under kinnbeinet.
        strek(
            c,
            [
                [x(s * 0.034), y(0.218)],
                [x(s * 0.066), y(0.232)],
                [x(s * 0.104), y(0.214)],
            ],
            5,
            22
        );
        strek(
            c,
            [
                [x(s * 0.045), y(0.17)],
                [x(s * 0.068), y(0.163)],
                [x(s * 0.09), y(0.17)],
            ],
            2.4,
            60,
            0.75
        );
        strek(
            c,
            [
                [x(s * 0.038), y(0.128)],
                [x(s * 0.05), y(0.112)],
                [x(s * 0.062), y(0.098)],
            ],
            2.6,
            55,
            0.8
        );
        strek(
            c,
            [
                [x(s * 0.13), y(0.125)],
                [x(s * 0.108), y(0.1)],
                [x(s * 0.092), y(0.066)],
            ],
            3,
            62,
            0.6
        );
        strek(
            c,
            [
                [x(s * 0.052), y(0.268)],
                [x(s * 0.02), y(0.274)],
                [x(0), y(0.27)],
            ],
            2.2,
            70,
            0.55
        );
        for (const [a, b] of [
            [0.08, 0.148],
            [0.098, 0.153],
            [0.09, 0.138],
            [0.108, 0.141],
        ]) {
            c.fillStyle = 'rgba(70,70,70,.7)';
            c.beginPath();
            c.arc(x(s * a), y(b), 1.9, 0, 7);
            c.fill();
        }
    }
    // Munnen, med skygge under leppa og en strek på haka.
    strek(
        c,
        [
            [x(-0.052), y(0.084)],
            [x(-0.02), y(0.073)],
            [x(0.02), y(0.073)],
            [x(0.054), y(0.088)],
        ],
        8,
        0
    );
    strek(
        c,
        [
            [x(-0.024), y(0.055)],
            [x(0), y(0.05)],
            [x(0.024), y(0.055)],
        ],
        5,
        70,
        0.7
    );
};
/** Det som skiller ansiktene til Rank fra hverandre. */
type Uttrykk = {
    /** Hvor tykke brynene er, og hvor mye de peker opp (+) eller ned (-) mot nesa. */
    bryn: number;
    skraa: number;
    munn: 'smil' | 'rett' | 'skjev' | 'glis' | 'lepper';
    vipper?: boolean;
    rynker?: boolean;
    fregner?: boolean;
    stubb?: boolean;
};
const UTTRYKK: Uttrykk[] = [
    { bryn: 5.5, skraa: 0.002, munn: 'smil', fregner: true },
    { bryn: 8, skraa: -0.001, munn: 'rett', rynker: true },
    { bryn: 4.5, skraa: 0, munn: 'lepper', vipper: true },
    { bryn: 6.5, skraa: 0.004, munn: 'glis' },
    { bryn: 9, skraa: -0.004, munn: 'skjev', stubb: true },
];
const rankfjes = (c: Pensel, r: () => number, o: Uttrykk) => {
    const X = (m: number) => N * (0.5 + m / 0.2139),
        Y = (m: number) => N * (1 - m / 0.3227),
        /** En strek med mål i meter på hodet. `s` speiler den til den andre siden. */
        linje = (p: [number, number][], b: number, g: number, alfa = 1, s = 1) =>
            strek(
                c,
                p.map(([x, y]) => [X(x * s), Y(y)] as [number, number]),
                b,
                g,
                alfa
            ),
        flekk = (x: number, y: number, a: number, b: number, g: number, alfa: number) => {
            const f = c.createRadialGradient(0, 0, 0, 0, 0, 1);
            f.addColorStop(0, `rgba(${g},${g},${g},${alfa})`);
            f.addColorStop(1, `rgba(${g},${g},${g},0)`);
            c.save();
            c.translate(X(x), Y(y));
            c.scale((a / 0.2139) * N, (b / 0.3227) * N);
            c.fillStyle = f;
            c.fillRect(-1, -1, 2, 2);
            c.restore();
        };
    for (const s of [-1, 1]) {
        // Myke skygger: øyehulen, kinnet og siden av nesa. Lys på kinnbeinet.
        flekk(s * 0.043, 0.158, 0.034, 0.026, 40, 0.42);
        flekk(s * 0.066, 0.098, 0.034, 0.03, 70, 0.34);
        flekk(s * 0.064, 0.122, 0.022, 0.012, 235, 0.3);
        flekk(s * 0.014, 0.125, 0.01, 0.034, 60, 0.4);
        // Øvre øyelokk med en liten snert ytterst, folden over og linja under øyet.
        linje(
            [
                [0.021, 0.147],
                [0.03, 0.16],
                [0.046, 0.164],
                [0.06, 0.158],
                [0.07, 0.149],
            ],
            o.vipper ? 7 : 5.5,
            18,
            1,
            s
        );
        linje(
            [
                [0.028, 0.169],
                [0.046, 0.174],
                [0.064, 0.167],
            ],
            2,
            50,
            0.6,
            s
        );
        linje(
            [
                [0.028, 0.129],
                [0.043, 0.125],
                [0.06, 0.131],
            ],
            2.2,
            55,
            0.65,
            s
        );
        if (o.vipper)
            for (const [x, y, dx, dy] of [
                [0.058, 0.16, 0.012, 0.011],
                [0.066, 0.155, 0.014, 0.006],
            ])
                linje(
                    [
                        [x, y],
                        [x + dx * 0.6, y + dy * 0.4],
                        [x + dx, y + dy],
                    ],
                    3.2,
                    18,
                    1,
                    s
                );
        // Brynet er tykkest innerst.
        linje(
            [
                [0.018, 0.181 + o.skraa],
                [0.04, 0.192],
                [0.074, 0.181],
            ],
            o.bryn * 0.62,
            30,
            0.95,
            s
        );
        linje(
            [
                [0.018, 0.181 + o.skraa],
                [0.032, 0.188 + o.skraa * 0.5],
                [0.05, 0.191],
            ],
            o.bryn,
            30,
            0.95,
            s
        );
        // Neseboret, og hjørnet av munnen.
        linje(
            [
                [0.006, 0.1],
                [0.011, 0.0975],
                [0.015, 0.102],
            ],
            3,
            35,
            0.85,
            s
        );
        if (o.rynker) {
            linje(
                [
                    [0.02, 0.1],
                    [0.032, 0.088],
                    [0.037, 0.068],
                ],
                2.6,
                45,
                0.75,
                s
            );
            for (const d of [-0.006, 0, 0.006])
                linje(
                    [
                        [0.073, 0.146 + d * 0.6],
                        [0.079, 0.146 + d],
                        [0.086, 0.146 + d * 1.7],
                    ],
                    2,
                    50,
                    0.7,
                    s
                );
            linje(
                [
                    [0.03, 0.119],
                    [0.045, 0.115],
                    [0.058, 0.121],
                ],
                2,
                60,
                0.6,
                s
            );
        } else
            linje(
                [
                    [0.021, 0.098],
                    [0.027, 0.092],
                    [0.031, 0.084],
                ],
                2,
                60,
                0.45,
                s
            );
        if (o.fregner)
            for (let i = 0; i < 8; i++)
                flekk(s * (0.03 + r() * 0.046), 0.103 + r() * 0.018, 0.0032, 0.0032, 45, 0.85);
    }
    if (o.rynker)
        for (const y of [0.206, 0.216])
            linje(
                [
                    [-0.036, y - 0.002],
                    [-0.012, y + 0.002],
                    [0.012, y - 0.001],
                    [0.036, y + 0.001],
                ],
                2,
                60,
                0.55
            );
    if (o.stubb)
        for (let i = 0; i < 190; i++) {
            const a = (r() - 0.5) * 2.4,
                x = Math.sin(a) * 0.082 * (0.45 + r() * 0.55),
                y = 0.09 - Math.cos(a) * 0.05 * (0.2 + r() * 0.8);
            linje(
                [
                    [x, y],
                    [x, y - 0.001],
                    [x, y - 0.0025],
                ],
                1.5,
                45,
                0.55
            );
        }
    if (o.munn === 'glis') {
        // Åpen munn med tenner og tunge.
        const kant = (u: number, under: number): [number, number] => [
            X(u * 0.031),
            Y(0.076 + 0.005 * u * u - under * Math.sqrt(1 - u * u)),
        ];
        const form = (under: number, g: number, over = 0) => {
            c.fillStyle = `rgb(${g},${g},${g})`;
            c.beginPath();
            for (let i = 0; i <= 20; i++) c.lineTo(...kant(i / 10 - 1, over));
            for (let i = 20; i >= 0; i--) c.lineTo(...kant(i / 10 - 1, under));
            c.fill();
        };
        form(0.021, 28);
        form(0.0085, 250, 0.001);
        flekk(0, 0.06, 0.013, 0.006, 110, 0.9);
        linje(
            [
                [-0.033, 0.083],
                [-0.018, 0.077],
                [0, 0.076],
                [0.018, 0.077],
                [0.033, 0.083],
            ],
            3.4,
            25
        );
    } else if (o.munn === 'lepper') {
        c.fillStyle = 'rgba(64,64,64,.62)';
        c.beginPath();
        c.moveTo(X(-0.026), Y(0.074));
        c.quadraticCurveTo(X(-0.012), Y(0.084), X(0), Y(0.0795));
        c.quadraticCurveTo(X(0.012), Y(0.084), X(0.026), Y(0.074));
        c.quadraticCurveTo(X(0), Y(0.052), X(-0.026), Y(0.074));
        c.fill();
        linje(
            [
                [-0.027, 0.075],
                [-0.01, 0.0715],
                [0.01, 0.0715],
                [0.027, 0.075],
            ],
            3,
            18
        );
        flekk(0, 0.0655, 0.01, 0.003, 235, 0.55);
    } else {
        const h = o.munn === 'smil' ? 0.0075 : 0.001,
            v = o.munn === 'skjev' ? 0.007 : h;
        linje(
            [
                [-0.03, 0.072 + h],
                [-0.014, 0.0705],
                [0.012, 0.0705],
                [0.031, 0.072 + v],
            ],
            5,
            22
        );
        for (const [s, d] of [
            [-1, h],
            [1, v],
        ])
            linje(
                [
                    [0.03, 0.069 + d],
                    [0.034, 0.073 + d],
                    [0.034, 0.078 + d],
                ],
                2.4,
                45,
                0.7,
                s
            );
        linje(
            [
                [-0.012, 0.0595],
                [0, 0.0575],
                [0.012, 0.0595],
            ],
            3.4,
            60,
            0.7
        );
        flekk(0, 0.065, 0.016, 0.004, 235, 0.35);
    }
};
const TEGN: Record<number, (c: Pensel, r: () => number) => void> = {
    [L.troye]: (c, r) => {
        // Beltet sitter omtrent en tredel opp. Foldene stråler ut fra det.
        const belte = N * 0.66;
        rundt(c, () => {
            for (let i = 0; i < 15; i++)
                fold(
                    c,
                    (i / 15) * N + r() * 7,
                    belte,
                    (r() - 0.5) * 10,
                    N * (0.13 + r() * 0.08),
                    3
                );
        });
        for (let i = 0; i < 11; i++)
            fold(
                c,
                (i / 11) * N + r() * 8,
                belte - 18,
                (r() - 0.5) * 34,
                -N * (0.1 + r() * 0.14),
                2.6
            );
        for (const x of [N * 0.25, N * 0.75]) sting(c, [x, 20], [x, belte], 14);
        flettebord(c, N * 0.865, N * 0.085, 14);
        // Splitt i halsen med snøring og broderi rundt.
        const m = N / 2;
        strek(
            c,
            [
                [m - 13, 12],
                [m - 11, 70],
                [m, 96],
                [m + 11, 70],
                [m + 13, 12],
            ],
            9,
            225,
            0.8
        );
        strek(
            c,
            [
                [m - 18, 10],
                [m - 17, 74],
                [m, 106],
                [m + 17, 74],
                [m + 18, 10],
            ],
            2.5,
            40
        );
        strek(
            c,
            [
                [m, 12],
                [m, 88],
            ],
            4,
            35
        );
        for (let i = 0; i < 4; i++) {
            strek(
                c,
                [
                    [m - 8, 26 + i * 15],
                    [m + 8, 36 + i * 15],
                ],
                3,
                40
            );
            strek(
                c,
                [
                    [m + 8, 26 + i * 15],
                    [m - 8, 36 + i * 15],
                ],
                3,
                40
            );
        }
    },
    [L.skjort]: (c, r) => {
        rundt(c, () => {
            for (let i = 0; i < 13; i++)
                fold(c, (i / 13) * N + r() * 6, 4, (r() - 0.5) * 10, N * (0.4 + r() * 0.34), 2.8);
            for (let i = 0; i < 9; i++)
                fold(c, (i / 9) * N + 11, N * 0.76, 2, -N * (0.12 + r() * 0.2), 2.4);
        });
        flettebord(c, N * 0.78, N * 0.09, 12);
        for (let i = 0; i < 24; i++) {
            const x = ((i + 0.5) / 24) * N;
            strek(
                c,
                [
                    [x, N * 0.735],
                    [x + 3, N * 0.75],
                    [x, N * 0.765],
                    [x - 3, N * 0.75],
                    [x, N * 0.735],
                ],
                2.4,
                225,
                0.9
            );
        }
    },
    [L.metall]: (c, r) => {
        for (let i = 0; i < 26; i++) {
            const x = r() * N,
                y = r() * N,
                l = 10 + r() * 34;
            strek(
                c,
                [
                    [x, y],
                    [x + l, y - l * 0.6],
                ],
                1.6,
                r() < 0.5 ? 60 : 245,
                0.7
            );
        }
        for (let i = 0; i < 16; i++) {
            // Bulker etter hammeren.
            c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '40,40,40'},.13)`;
            c.beginPath();
            c.ellipse(r() * N, r() * N, 16, 11, r() * 3, 0, 7);
            c.fill();
        }
        strek(
            c,
            [
                [0, 14],
                [N, 14],
            ],
            3,
            50,
            0.8
        );
        strek(
            c,
            [
                [0, 18],
                [N, 18],
            ],
            2.5,
            250,
            0.7
        );
        for (let i = 0; i < 4; i++) {
            const x = (i + 0.5) * (N / 4);
            for (const [q, g] of [
                [8, 45],
                [5.5, 235],
            ] as const) {
                c.fillStyle = `rgb(${g},${g},${g})`;
                c.beginPath();
                c.arc(x, 34, q, 0, 7);
                c.fill();
            }
        }
    },
    [L.laer]: (c, r) => {
        for (let i = 0; i < 30; i++) {
            const x = r() * N,
                y = r() * N;
            strek(
                c,
                [
                    [x, y],
                    [x + r() * 14 - 7, y + 8 + r() * 12],
                    [x + r() * 22 - 11, y + 20 + r() * 16],
                ],
                1.8,
                i % 3 ? 62 : 215,
                0.6
            );
        }
        for (const y of [58, 186]) {
            strek(
                c,
                [
                    [0, y],
                    [N, y],
                ],
                3,
                45,
                0.8
            );
            sting(c, [0, y + 9], [N, y + 9], 11);
        }
    },
    [L.haar]: (c, r) => {
        rundt(c, () => {
            for (let i = 0; i < 26; i++) {
                const x = (i / 26) * N + r() * 6,
                    s = 6 + r() * 7;
                strek(
                    c,
                    [
                        [x, -4],
                        [x + s, N * 0.27],
                        [x - s, N * 0.72],
                        [x, N + 4],
                    ],
                    1.6 + r() * 2.6,
                    i % 3 ? 55 : 235,
                    i % 3 ? 0.62 : 0.5
                );
            }
        });
    },
    [L.toy]: (c, r) => {
        for (let y = 0; y < 8; y++)
            for (const u of [0.25, 0.75]) {
                const x = N * u + (r() - 0.5) * 70,
                    h = y * (N / 8) + 10;
                strek(
                    c,
                    [
                        [x - 34, h - 8],
                        [x, h + 7],
                        [x + 34, h - 6],
                    ],
                    3,
                    52,
                    0.65
                );
                strek(
                    c,
                    [
                        [x - 28, h - 1],
                        [x, h + 13],
                        [x + 28, h],
                    ],
                    3.5,
                    205,
                    0.4
                );
            }
        for (const x of [2, N - 2]) sting(c, [x, 0], [x, N], 12);
    },
    [L.kappe]: (c, r) => {
        for (let i = 0; i < 9; i++)
            fold(c, 26 + i * 25 + r() * 6, 8, (r() - 0.5) * 16, N * (0.5 + r() * 0.3), 3.4);
        flettebord(c, N * 0.855, N * 0.09, 9);
        for (const s of [12, N - 12])
            strek(
                c,
                [
                    [s, 0],
                    [s, N * 0.85],
                ],
                4,
                225,
                0.75
            );
        // Merket: en fjelltopp i en ring.
        const [m, y] = [N / 2, N * 0.42];
        for (const [b, g] of [
            [12, 40],
            [6, 235],
        ] as const) {
            c.strokeStyle = `rgb(${g},${g},${g})`;
            c.lineWidth = b;
            c.beginPath();
            c.ellipse(m, y, 44, 40, 0, 0, 7);
            c.stroke();
            c.beginPath();
            c.moveTo(m - 30, y + 18);
            c.lineTo(m - 9, y - 18);
            c.lineTo(m + 2, y);
            c.lineTo(m + 11, y - 11);
            c.lineTo(m + 30, y + 18);
            c.closePath();
            c.stroke();
        }
    },
    [L.hogd]: hogdfjes,
    [L.hogd + 1]: (c, r) => {
        // Smeden: sot på kinnet, skjeggstubber og en dyp rynke mellom øynene.
        hogdfjes(c);
        c.fillStyle = 'rgba(50,50,50,.4)';
        c.beginPath();
        c.ellipse(70, 150, 17, 9, r() - 0.8, 0, 7);
        c.fill();
        for (const d of [-7, 7])
            strek(
                c,
                [
                    [128 + d, 78],
                    [128 + d * 0.7, 92],
                    [128 + d, 104],
                ],
                3,
                45,
                0.8
            );
    },
    [L.lin]: (c, r) => {
        for (let i = 0; i < 32; i++) {
            strek(
                c,
                [
                    [0, i * 8],
                    [N, i * 8],
                ],
                1,
                90,
                0.22
            );
            strek(
                c,
                [
                    [i * 8, 0],
                    [i * 8, N],
                ],
                1,
                200,
                0.22
            );
        }
        for (let i = 0; i < 5; i++)
            fold(c, 24 + i * 50, 20 + r() * 60, (r() - 0.5) * 20, 90 + r() * 60, 2.6);
        // En lapp som er sydd på.
        strek(
            c,
            [
                [60, 150],
                [112, 144],
                [116, 196],
                [64, 200],
                [60, 150],
            ],
            2.4,
            50,
            0.8
        );
        sting(c, [66, 156], [108, 150], 5);
        sting(c, [70, 194], [110, 190], 5);
    },
    [L.gull]: (c) => {
        strek(
            c,
            [
                [0, N * 0.5],
                [N, N * 0.5],
            ],
            26,
            90,
            0.5
        );
        for (const x of [0, N / 2, N])
            strek(
                c,
                [
                    [x - 44, N * 0.5],
                    [x, N * 0.3],
                    [x + 44, N * 0.5],
                    [x, N * 0.7],
                    [x - 44, N * 0.5],
                ],
                13,
                235,
                0.8
            );
    },
};
let ark: T.DataArrayTexture | null = null;
/** Alle lagene i ett ark, én byte per piksel: under en megabyte på skjermkortet. */
for (const [i, u] of UTTRYKK.entries()) TEGN[L.rank + i] = (c, r) => rankfjes(c, r, u);
const maleark = () => {
    if (ark) return ark;
    const antall = L.rank + ANSIKTER,
        data = new Uint8Array(N * N * antall).fill(128),
        lerret = document.createElement('canvas');
    lerret.width = lerret.height = N;
    const c = lerret.getContext('2d', { willReadFrequently: true })!;
    for (const [nr, tegn] of Object.entries(TEGN)) {
        c.fillStyle = 'rgb(128,128,128)';
        c.fillRect(0, 0, N, N);
        tegn(c, lagTilfeldig(100 + +nr));
        const p = c.getImageData(0, 0, N, N).data;
        // Bildet er tegnet ovenfra og ned, men høyden på figuren går oppover.
        for (let y = 0; y < N; y++)
            for (let x = 0; x < N; x++)
                data[+nr * N * N + (N - 1 - y) * N + x] = klem(p[(y * N + x) * 4], 0, 255);
    }
    ark = new T.DataArrayTexture(data, N, N, antall);
    ark.format = T.RedFormat;
    ark.wrapS = ark.wrapT = T.RepeatWrapping;
    ark.magFilter = T.LinearFilter;
    ark.minFilter = T.LinearMipmapLinearFilter;
    ark.generateMipmaps = true;
    ark.needsUpdate = true;
    return ark;
};
/** Stoffet til folk: som resten av verden, men med de malte detaljene. */
export const figurstoff = (o: T.MeshLambertMaterialParameters = {}) => {
    // Uten årer og sprekker: hud og kjole er verken tre eller stein.
    const m = folkestoff(o, 0),
        for_ = m.onBeforeCompile,
        nokkel = m.customProgramCacheKey();
    m.onBeforeCompile = (s, g) => {
        for_.call(m, s, g);
        s.uniforms.arkU = { value: maleark() };
        s.vertexShader =
            'attribute vec3 malt; attribute float ansikt; varying vec2 vMalt; flat varying float vLag;\n' +
            LEDDBIT.hode +
            s.vertexShader.replace('#include <beginnormal_vertex>', LEDDBIT.normal).replace(
                '#include <begin_vertex>',
                `${LEDDBIT.punkt}
 vMalt = malt.xy; vLag = malt.z + (malt.z > ${L.hogd - 0.5} ? ansikt : 0.);`
            );
        s.fragmentShader =
            'uniform mediump sampler2DArray arkU; varying vec2 vMalt; flat varying float vLag;\n' +
            s.fragmentShader.replace(
                '#include <color_fragment>',
                `#include <color_fragment>
 float penn = texture(arkU, vec3(vMalt, vLag)).r * 2.;
 diffuseColor.rgb *= penn < 1. ? penn : 1. + (penn - 1.) * .75;`
            );
    };
    m.customProgramCacheKey = () => nokkel + '-malt';
    return m;
};
