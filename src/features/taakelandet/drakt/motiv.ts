// Pennetegningene i lufta: ett motiv for hver landsdel, og en ås for hver kjempe.

import { FARGE as F } from './farger';
import { medSkygge, prikk, pkt, type G, type Punkt } from './lerret';
import { buen, gran, mykform, nyPenn, rn, strek } from './penn';

export type Motiv = 'by' | 'dal' | 'skog' | 'kyst' | 'fjell' | 'ild' | 'taake' | 'hule' | 'funn';
const K = F.krem;

/** Landskapet på begge sider av navnet, stående på en strek. `s` er bredden på hver side. */
export const motiv = (g: G, m: Motiv, b: number, y: number, s: number, h: number) => {
    nyPenn(m.length * 31 + 7);
    /** Tegner det samme innover fra begge kanter. */
    const begge = (f: (x: (u: number) => number, side: 1 | -1) => void) => {
        f((u) => u * s, 1);
        f((u) => b - u * s, -1);
    };
    if (m === 'skog')
        begge((x) => {
            for (const [u, k] of pkt('0.98,0.3 0.8,0.46 0.58,0.72 0.32,1 0.1,0.55'))
                gran(g, x(u), y, h * k, K, 0.62);
        });
    else if (m === 'fjell')
        begge((x) => {
            for (const [u, k, w] of [
                [0.86, 0.42, 0.24],
                [0.24, 0.62, 0.3],
                [0.54, 1, 0.42],
            ]) {
                const topp: Punkt = [x(u), y - h * k];
                strek(
                    g,
                    [
                        [x(u - w), y],
                        [x(u - w * 0.45), y - h * k * 0.5],
                        topp,
                        [x(u + w * 0.4), y - h * k * 0.56],
                        [x(u + w), y],
                    ],
                    1.9,
                    K,
                    { skj: 0.8 }
                );
                strek(
                    g,
                    [
                        [x(u - w * 0.36), y - h * k * 0.6],
                        [x(u - w * 0.12), y - h * k * 0.52],
                        [x(u), y - h * k * 0.66],
                        [x(u + w * 0.16), y - h * k * 0.54],
                        [x(u + w * 0.33), y - h * k * 0.62],
                    ],
                    1.2,
                    K
                );
                for (let i = 0; i < 6; i++)
                    strek(
                        g,
                        [
                            [x(u + w * (0.1 + i * 0.12)), y - h * k * (0.46 - i * 0.07)],
                            [x(u + w * (0.02 + i * 0.12)), y - h * k * (0.2 - i * 0.03)],
                        ],
                        0.9,
                        K
                    );
            }
        });
    else if (m === 'kyst') {
        begge((x, i) => {
            const c = x(0.45);
            strek(
                g,
                [
                    [c - 20, y - 12],
                    [c - 13, y - 4],
                    [c + 13, y - 4],
                    [c + 21, y - 13],
                ],
                2,
                K
            );
            strek(
                g,
                [
                    [c, y - 5],
                    [c, y - h * 0.98],
                ],
                1.7,
                K,
                { ut: false }
            );
            strek(
                g,
                [
                    [c, y - h * 0.94],
                    [c + i * h * 0.36, y - h * 0.4],
                    [c + i * 2, y - h * 0.28],
                ],
                1.6,
                K
            );
            strek(
                g,
                [
                    [c - i * 3, y - h * 0.8],
                    [c - i * h * 0.24, y - h * 0.32],
                    [c - i * 3, y - h * 0.3],
                ],
                1.4,
                K
            );
        });
        for (let k = 0; k < 2; k++)
            begge((x) => {
                for (let u = 0.05 + k * 0.1; u < 1; u += 0.21)
                    strek(g, buen(x(u), y + 1 + k * 4, 3.4, 6, s * 0.09, 4, 8), 1.4, K);
            });
    } else if (m === 'ild')
        begge((x) => {
            strek(
                g,
                [
                    [x(0), y],
                    [x(0.3), y - h * 0.52],
                    [x(0.4), y - h * 0.66],
                    [x(0.55), y - h * 0.62],
                    [x(0.7), y - h * 0.44],
                    [x(1), y],
                ],
                2,
                K,
                { skj: 0.8 }
            );
            strek(
                g,
                [
                    [x(0.44), y - h * 0.62],
                    [x(0.42), y - h * 0.4],
                    [x(0.5), y - h * 0.26],
                    [x(0.44), y - 3],
                ],
                2.2,
                F.rodlys
            );
            strek(
                g,
                [
                    [x(0.52), y - h * 0.6],
                    [x(0.56), y - h * 0.4],
                    [x(0.62), y - h * 0.22],
                ],
                1.6,
                F.rodlys
            );
            for (let i = 0; i < 9; i++)
                prikk(
                    g,
                    x(rn(0.24, 0.74)),
                    y - h * rn(0.74, 1.05),
                    rn(0.8, 1.7),
                    i % 3 ? K : F.rodlys
                );
        });
    else if (m === 'taake')
        begge((x) => {
            gran(g, x(0.3), y - 4, h * 0.9, K, 0.45);
            gran(g, x(0.74), y - 4, h * 0.55, K, 0.45);
            for (const q of [-4.5, 4.5]) prikk(g, x(0.53) + q, y - h * 0.44, 2, '#ffd36a');
            for (let i = 0; i < 4; i++)
                strek(
                    g,
                    [
                        [x(0), y - 2 - i * 7],
                        [x(0.3), y - 5 - i * 7],
                        [x(0.62), y - 1 - i * 7],
                        [x(1), y - 4 - i * 6],
                    ],
                    2.4,
                    K,
                    { skj: 1 }
                );
        });
    else if (m === 'by')
        begge((x) => {
            const hus = (u: number, k: number) => {
                const c = x(u),
                    q = h * k;
                strek(
                    g,
                    [
                        [c - q * 0.4, y],
                        [c - q * 0.4, y - q * 0.5],
                        [c + q * 0.4, y - q * 0.5],
                        [c + q * 0.4, y],
                    ],
                    1.6,
                    K,
                    { ut: false }
                );
                strek(
                    g,
                    [
                        [c - q * 0.56, y - q * 0.46],
                        [c, y - q],
                        [c + q * 0.56, y - q * 0.46],
                    ],
                    2,
                    K
                );
                strek(
                    g,
                    [
                        [c, y - q * 0.4],
                        [c, y - q * 0.12],
                    ],
                    2,
                    '#ffd98a',
                    { ut: false }
                );
            };
            hus(0.82, 0.38);
            hus(0.58, 0.5);
            const c = x(0.26);
            strek(
                g,
                [
                    [c - 7, y],
                    [c - 6, y - h * 0.68],
                    [c + 6, y - h * 0.68],
                    [c + 7, y],
                ],
                1.7,
                K,
                { ut: false }
            );
            strek(
                g,
                [
                    [c - 11, y - h * 0.66],
                    [c, y - h * 1.04],
                    [c + 11, y - h * 0.66],
                    [c - 10, y - h * 0.66],
                ],
                1.9,
                K
            );
            strek(
                g,
                [
                    [c, y - h * 0.5],
                    [c, y - h * 0.38],
                ],
                2.2,
                '#ffd98a',
                { ut: false }
            );
        });
    else if (m === 'hule')
        begge((x) => {
            for (const [u, k] of pkt('0.1,0.42 0.24,0.7 0.42,0.34 0.6,0.52 0.84,0.26')) {
                const c = x(u);
                strek(
                    g,
                    [
                        [c - 7, y - h],
                        [c - 1, y - h * (1 - k * 0.7)],
                        [c, y - h * (1 - k)],
                        [c + 2, y - h * (1 - k * 0.6)],
                        [c + 7, y - h],
                    ],
                    1.6,
                    K
                );
                strek(
                    g,
                    [
                        [c + 8, y],
                        [c + 11, y - h * k * 0.32],
                        [c + 13, y - h * k * 0.5],
                        [c + 15, y - h * k * 0.28],
                        [c + 18, y],
                    ],
                    1.4,
                    K
                );
            }
        });
    else if (m === 'dal')
        begge((x) => {
            strek(
                g,
                [
                    [x(0), y - h * 0.2],
                    [x(0.25), y - h * 0.4],
                    [x(0.55), y - h * 0.24],
                    [x(1), y - 2],
                ],
                1.6,
                K,
                { skj: 0.6 }
            );
            for (const [u, k] of pkt('0.2,1 0.4,0.72')) {
                const c = x(u),
                    t = h * k;
                strek(
                    g,
                    [
                        [c, y],
                        [c - 1, y - t * 0.5],
                        [c + 1, y - t],
                    ],
                    2,
                    K,
                    { ut: false }
                );
                for (let i = 0; i < 9; i++) {
                    const v = y - t * (0.42 + i * 0.065),
                        w = t * (0.3 - Math.abs(i - 3.4) * 0.036) * (i % 2 ? 1 : -1);
                    strek(
                        g,
                        [
                            [c, v + 4],
                            [c + w * 0.6, v - 4],
                            [c + w, v],
                        ],
                        1.2,
                        K
                    );
                    strek(g, buen(c + w * 0.84, v - 2, 0, 5, 4, 3, 6), 1, K);
                }
            }
            for (let i = 0; i < 6; i++) {
                const c = x(0.6 + i * 0.07);
                strek(
                    g,
                    [
                        [c, y],
                        [c + rn(-2, 2), y - h * rn(0.16, 0.3)],
                    ],
                    1.3,
                    K
                );
            }
        });
    else
        begge((x, i) => {
            // En krans av strå og stjerner: dette har du klart.
            for (let k = 0; k < 9; k++) {
                const u = 0.08 + k * 0.1,
                    v = y - h * (0.16 + Math.sin(u * 2.9) * 0.3);
                strek(
                    g,
                    [
                        [x(u), v],
                        [x(u + 0.09), v - h * 0.22],
                    ],
                    1.8,
                    k % 3 ? K : F.gull
                );
                strek(
                    g,
                    [
                        [x(u), v],
                        [x(u + 0.1), v + h * 0.12],
                    ],
                    1.5,
                    K
                );
            }
            strek(
                g,
                [
                    [x(0), y - h * 0.12],
                    [x(0.5), y - h * 0.46],
                    [x(1), y - h * 0.16],
                ],
                1.6,
                K
            );
            for (let k = 0; k < 4; k++)
                strek(
                    g,
                    [
                        [
                            x(0.5) + Math.cos(k * 0.785) * 7 * i,
                            y - h * 0.9 + Math.sin(k * 0.785) * 7,
                        ],
                        [
                            x(0.5) - Math.cos(k * 0.785) * 7 * i,
                            y - h * 0.9 - Math.sin(k * 0.785) * 7,
                        ],
                    ],
                    1.6,
                    F.gull
                );
        });
};

/* ---------- kjempene ligger som åser ---------- */
export type Kjempe = 'haug' | 'rim' | 'glo' | 'leir' | Festsjef;
/** Sjefene i festningene har hvert sitt hode, og ryggen er taggete av det borgen er laget av. */
export type Festsjef = 'barke' | 'draug' | 'fimbul' | 'slagg' | 'vev';
const FESTSJEF: [RegExp, Festsjef][] = [
    [/^Barkekallen/, 'barke'],
    [/^(Draugkapteinen|Anders$)/, 'draug'],
    [/^Fimbulven/, 'fimbul'],
    [/^Slaggkongen/, 'slagg'],
    [/^(Vevmora|Nøstemor)/, 'vev'],
];
const erFestsjef = (k: Kjempe): k is Festsjef => FESTSJEF.some(([, s]) => s === k);
export const kjempen = (navn: string, glo?: boolean): Kjempe =>
    FESTSJEF.find(([r]) => r.test(navn))?.[1] ??
    (/^Leiren/.test(navn)
        ? 'leir'
        : glo || /^Gneisten/.test(navn)
          ? 'glo'
          : /Rim/i.test(navn)
            ? 'rim'
            : 'haug');
const AKSENT: Record<Kjempe, string> = {
    haug: '#bfe3ea',
    rim: '#dff3f7',
    glo: '#f39a4e',
    leir: '#f0b35a',
    barke: '#b9d07a',
    draug: '#7dffc4',
    fimbul: '#a9ecff',
    slagg: '#ff9a4a',
    vev: '#c9a0ff',
};

/** Omrisset av hodet til hver sjef, fram til der ryggen begynner. */
const HODER: Partial<Record<Kjempe, string>> = {
    barke: '0,94 40,88 80,82 96,78 98,58 102,40 114,34 128,36 142,33 154,40 158,58 160,76 180,72 204,58',
    draug: '0,94 50,88 92,80 98,60 86,44 104,34 114,20 128,14 142,20 152,34 170,44 158,60 164,76 186,70 204,58',
    fimbul: '0,94 40,92 84,90 98,86 76,84 70,78 98,72 96,66 62,62 58,52 72,46 96,40 112,30 128,26 134,14 144,30 164,42 184,54 204,58',
    slagg: '0,94 50,90 90,84 96,62 98,44 108,34 128,30 148,34 158,44 160,62 168,76 188,68 204,56',
    vev: '0,94 60,92 92,86 98,66 98,48 108,34 128,28 148,34 158,48 158,66 166,78 186,70 204,56',
};
/** Ryggen fra venstre til høyre. Hodet ligger til venstre, så blikket er det siste som er igjen. */
const ryggen = (slag: Kjempe, b: number, h: number) => {
    nyPenn(slag.length * 13 + 5);
    const u = h / 100;
    if (slag === 'leir') {
        const p: Punkt[] = [[0, h * 0.86]];
        for (let x = 30; x < b; x += 40) p.push([x, h * rn(0.6, 0.72)]);
        return [...p, [b, h * 0.86] as Punkt];
    }
    const hode = (
        pkt(
            HODER[slag as Festsjef] ??
                '0,92 26,84 52,78 72,64 88,66 96,52 106,38 120,30 134,30 146,36 152,44 164,45 174,40 180,47 172,53 180,58 176,65 186,68 204,56'
        ) as Punkt[]
    ).map(([x, y]): Punkt => [x * u, y * u]);
    let x = 204 * u,
        k = 0;
    while (x < b * 0.93) {
        x += rn(16, 30) * u * 1.5;
        const t = Math.sin(Math.min(1, (x - 204 * u) / (b - 204 * u)) * Math.PI) ** 0.7;
        hode.push([
            Math.min(b, x),
            (slag === 'haug' || slag === 'barke' || slag === 'vev'
                ? 68 - t * 40
                : 72 - t * 34 - (k++ % 2) * 12) *
                u +
                rn(-2, 2) * u,
        ]);
    }
    hode.push([b, 92 * u]);
    return hode;
};
export const aasen = (g: G, slag: Kjempe, b: number, h: number) => {
    const p = ryggen(slag, b, h),
        u = h / 100,
        A = AKSENT[slag],
        P = (l: Punkt[]) => l.map(([x, y]): Punkt => [x * u, y * u]);
    // Vasken under streken, som blir borte nedover.
    const vask = g.createLinearGradient(0, h * 0.3, 0, h);
    vask.addColorStop(0, 'rgba(18,13,20,0.9)');
    vask.addColorStop(0.6, 'rgba(18,13,20,0.84)');
    vask.addColorStop(1, 'rgba(18,13,20,0.35)');
    const flate = () => {
        g.beginPath();
        p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.lineTo(b, h);
        g.lineTo(0, h);
        g.closePath();
    };
    flate();
    g.fillStyle = vask;
    g.fill();
    g.save();
    flate();
    g.clip();
    for (let i = 0; i < b / 5; i++) {
        const x = rn(0, b),
            y = rn(0.34, 0.86) * h;
        g.globalAlpha = 0.5 * (1 - y / h) + 0.12;
        strek(
            g,
            [
                [x, y],
                [x + rn(5, 12), y + rn(4, 9) * (slag === 'glo' ? 1.8 : 1)],
            ],
            1,
            slag === 'glo' && i % 3 === 0 ? A : K
        );
    }
    g.restore();
    g.globalAlpha = 1;
    strek(g, p, 2.3, K, { skj: 0.5 });
    if (slag === 'leir') {
        for (let x = 34, i = 0; x < b - 20; x += 62, i++) {
            const s = h * (0.42 + (i % 3) * 0.08),
                y = h * 0.8;
            mykform(
                g,
                [
                    [x - s * 0.6, y],
                    [x, y - s],
                    [x + s * 0.6, y],
                    [x, y],
                ],
                'rgba(18,13,20,0.7)'
            );
            strek(
                g,
                [
                    [x - s * 0.62, y],
                    [x, y - s],
                    [x + s * 0.62, y],
                ],
                2,
                K
            );
            strek(
                g,
                [
                    [x, y - s * 1.24],
                    [x, y - s * 0.1],
                ],
                1.3,
                K
            );
            strek(
                g,
                [
                    [x, y - s * 1.22],
                    [x + 9, y - s * 1.12],
                    [x, y - s * 1.04],
                ],
                1.6,
                F.rodlys
            );
            strek(g, pkt('28,0 31,-9 34,0', x, y), 2.2, A);
        }
        return;
    }
    const start = p.findIndex(([x]) => x > 205 * u);
    for (let i = start + 1; i < p.length - 2; i++) {
        const [x, y] = p[i];
        if (slag === 'haug' || slag === 'barke') {
            gran(g, x, y + 3, h * rn(0.2, 0.34), K, 0.55);
            if (i % 2) gran(g, x + 11, y + 5, h * rn(0.13, 0.2), K, 0.5);
        } else if (slag === 'draug') {
            // Vraket: spant, master og et seil i ny og ne.
            const t = h * rn(0.18, 0.34);
            strek(
                g,
                [
                    [x, y + 6],
                    [x + 3, y - t],
                ],
                1.8,
                K,
                { ut: false }
            );
            if (i % 3 === 0)
                strek(
                    g,
                    [
                        [x - 9, y - t * 0.8],
                        [x + 14, y - t * 0.9],
                        [x + 9, y - t * 0.2],
                        [x - 6, y - t * 0.25],
                    ],
                    1.3,
                    A
                );
        } else if (slag === 'vev') {
            // Tråder fra topp til topp, med dråper på.
            const [x2, y2] = p[i + 1];
            strek(
                g,
                [
                    [x, y - h * 0.16],
                    [(x + x2) / 2, (y + y2) / 2 - h * 0.06],
                    [x2, y2 - h * 0.16],
                ],
                1.1,
                A
            );
            strek(
                g,
                [
                    [x, y + 4],
                    [x, y - h * 0.18],
                ],
                1.5,
                K,
                { ut: false }
            );
            prikk(g, (x + x2) / 2, (y + y2) / 2 - h * 0.05, 1.5, A);
        } else if (slag === 'rim' || slag === 'fimbul')
            strek(
                g,
                [
                    [x - 5, y + 3],
                    [x, y - h * rn(0.12, 0.2)],
                    [x + 5, y + 4],
                ],
                1.7,
                A
            );
        else {
            prikk(g, x + rn(-6, 6), y - rn(4, 18), rn(0.9, 1.9), A);
            strek(g, pkt('0,0 3,9 -1,18', x, y), 1.8, A);
        }
    }
    if (erFestsjef(slag)) return sjefshode(g, slag, P, u, A);
    // Krona, øyet, munnen og skjegget.
    for (const l of [
        pkt('98,46 92,14 106,34'),
        pkt('108,32 106,4 118,26'),
        pkt('121,27 126,0 134,27'),
        pkt('137,28 146,8 149,34'),
    ] as Punkt[][])
        strek(g, P(l), 1.9, A);
    strek(g, P(pkt('120,46 134,41 146,44')), 2.6, K);
    mykform(g, P(pkt('124,52 134,46 146,49 137,55')), slag === 'glo' ? '#ffcf5a' : '#f6fbf4');
    prikk(g, 138 * u, 50.6 * u, 1.7 * u, F.natt);
    strek(g, P(pkt('150,62 162,59 172,60')), 1.4, K);
    for (let i = 0; i < 9; i++)
        strek(
            g,
            P([
                [136 + i * 6, 72 + (i % 2) * 3],
                [134 + i * 6.4, 84],
                [137 + i * 6, 94],
            ]),
            1.2,
            K
        );
};
/** Ansiktet til sjefene i festningene. Hodet ser mot venstre på Fimbulven og Slaggkongen, og rett fram på de andre. */
const sjefshode = (g: G, slag: Festsjef, P: (l: Punkt[]) => Punkt[], u: number, A: string) => {
    const s = (l: string, t = 1.9, f: string = K) =>
            strek(g, P(pkt(l) as Punkt[]), t * Math.max(0.7, u * 1.2), f),
        m = (l: string, f: string) => mykform(g, P(pkt(l) as Punkt[]), f),
        o = (x: number, y: number, r: number, f: string) => prikk(g, x * u, y * u, r * u, f);
    if (slag === 'barke') {
        // En gammel stubbe med greiner, bred nese og mose til skjegg.
        s('104,34 96,16 82,8');
        s('97,18 100,4');
        s('150,34 160,14 174,8');
        s('158,18 154,2');
        s('106,50 116,45 122,50', 2.6);
        s('134,50 141,45 150,50', 2.6);
        o(115, 56, 3.4, A);
        o(142, 56, 3.4, A);
        s('128,50 122,66 128,70 135,66', 2);
        s('108,78 120,74 136,75 148,78', 1.8);
        for (let i = 0; i < 8; i++) s(`${106 + i * 6},80 ${104 + i * 6.4},92`, 1.3, i % 2 ? A : K);
    } else if (slag === 'draug') {
        // Hatt med skalle, to grønne øyne og et skjegg av tang.
        s('84,42 104,34 128,28 152,34 172,42', 2.4);
        s('86,46 128,39 170,46', 1.4, '#e8b84a');
        m('123,22 128,17 133,22 131,28 125,28', '#f6fbf4');
        o(126, 22, 1.2, F.natt);
        o(130, 22, 1.2, F.natt);
        o(116, 56, 4.2, A);
        o(141, 56, 4.2, A);
        s('128,56 125,66 131,66', 1.6);
        for (let i = 0; i < 10; i++)
            s(
                `${106 + i * 5},70 ${103 + i * 5.6},80 ${107 + i * 5},${90 + (i % 3) * 3}`,
                1.6,
                i % 2 ? A : K
            );
    } else if (slag === 'fimbul') {
        // Ulven i profil: øyet, kjeften på vidt gap og horn av is.
        s('136,26 146,8 162,4 170,14', 2.4, A);
        s('126,28 132,12 144,2', 2, A);
        m('104,42 114,38 119,43 111,46', A);
        s('100,38 112,33 122,37', 2.2);
        s('66,62 86,64 106,66 122,62', 2);
        for (const x of [72, 80, 88, 97]) m(`${x - 3},63 ${x},73 ${x + 3},64`, '#f6fbf4');
        for (const x of [78, 87, 96]) m(`${x - 3},85 ${x},76 ${x + 3},84`, '#f6fbf4');
        o(63, 52, 3, F.natt);
        for (let i = 0; i < 7; i++)
            s(`${136 + i * 7},${46 + i * 3} ${130 + i * 7},${62 + i * 4}`, 1.3, i % 2 ? A : K);
    } else if (slag === 'slagg') {
        // Jernmaska: smale sprekker det gløder i, horn, og nagler langs kanten.
        s('98,40 82,28 78,10 88,2', 2.6);
        s('158,40 174,28 178,10 168,2', 2.6);
        s('100,46 128,41 156,46', 2);
        m('106,53 122,57 121,62 107,58', A);
        m('150,53 134,57 135,62 149,58', A);
        s('128,42 128,72', 1.8);
        for (let i = 0; i < 6; i++) s(`${108 + i * 8},74 ${108 + i * 8},88`, 2.2, i % 2 ? A : K);
        for (const x of [104, 116, 140, 152]) o(x, 49, 1.5, K);
    } else {
        // Åtte øyne, ei krone av tagger, og to hoggtenner.
        for (const l of [
            '104,34 98,14 112,29',
            '116,28 116,6 125,25',
            '131,25 140,6 141,28',
            '145,29 158,14 153,34',
        ])
            s(l, 1.9, K);
        for (const [x, y, r] of [
            [119, 50, 5],
            [138, 50, 5],
            [106, 46, 3],
            [151, 46, 3],
            [110, 58, 2.4],
            [147, 58, 2.4],
            [123, 39, 2.2],
            [134, 39, 2.2],
        ])
            o(x, y, r, A);
        s('118,66 113,78 121,92', 3);
        s('139,66 144,78 136,92', 3);
        for (const k of [-1, 1])
            for (let i = 0; i < 3; i++)
                s(
                    `${128 + k * 30},${60 + i * 6} ${128 + k * (46 + i * 5)},${44 + i * 10} ${128 + k * (58 + i * 6)},${92}`,
                    1.8
                );
    }
};
/** Det som er igjen av åsen når livet er borte: bare et omriss i tåka. */
export const omriss = (g: G, slag: Kjempe, b: number, h: number) => {
    g.globalAlpha = 0.34;
    strek(g, ryggen(slag, b, h), 1.1, K, { skj: 0.5 });
};

/** Primstaven som en tynn strek med merker. Én runde er `b` bred, og bildet går i ring. */
export const kompassrose = (b: number, h: number) =>
    medSkygge(
        b,
        h,
        (g) => {
            nyPenn(3);
            const y = h - 5;
            for (const q of [0, 1, 2, 3])
                strek(
                    g,
                    [
                        [(b / 4) * q, y],
                        [(b / 4) * (q + 1), y],
                    ],
                    1.2,
                    F.krem,
                    { ut: false, skj: 0.3 }
                );
            for (let i = 0; i < 48; i++)
                if (i % 6)
                    strek(
                        g,
                        [
                            [(i / 48) * b, y],
                            [(i / 48) * b, y - (i % 3 ? 4 : 6)],
                        ],
                        1.3,
                        F.krem
                    );
            g.textAlign = 'center';
            g.fillStyle = F.krem;
            ['N', 'NØ', 'Ø', 'SØ', 'S', 'SV', 'V', 'NV'].forEach((t, i) => {
                g.font = t.length === 1 ? "400 26px 'IM Fell English'" : "800 14px 'Alegreya Sans'";
                for (const x of i ? [(i / 8) * b] : [0, b]) {
                    g.fillText(t, x, y - (t.length === 1 ? 4 : 6));
                    prikk(g, x, y, 1.6, F.krem);
                }
            });
        },
        4
    );
