// Pennetegningene i lufta: ett motiv for hver landsdel, og en ås for hver kjempe.

import { FARGE as F } from './farger';
import { medSkygge, prikk, type G, type Punkt } from './lerret';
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
            for (const [u, k] of [
                [0.98, 0.3],
                [0.8, 0.46],
                [0.58, 0.72],
                [0.32, 1],
                [0.1, 0.55],
            ])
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
            for (const [u, k] of [
                [0.1, 0.42],
                [0.24, 0.7],
                [0.42, 0.34],
                [0.6, 0.52],
                [0.84, 0.26],
            ]) {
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
            for (const [u, k] of [
                [0.2, 1],
                [0.4, 0.72],
            ]) {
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
export type Kjempe = 'haug' | 'rim' | 'glo' | 'leir';
export const kjempen = (navn: string, glo?: boolean): Kjempe =>
    /^Leiren/.test(navn) ? 'leir' : glo ? 'glo' : /Rim/i.test(navn) ? 'rim' : 'haug';
const AKSENT: Record<Kjempe, string> = {
    haug: '#bfe3ea',
    rim: '#dff3f7',
    glo: '#f39a4e',
    leir: '#f0b35a',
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
        [
            [0, 92],
            [26, 84],
            [52, 78],
            [72, 64],
            [88, 66],
            [96, 52],
            [106, 38],
            [120, 30],
            [134, 30],
            [146, 36],
            [152, 44],
            [164, 45],
            [174, 40],
            [180, 47],
            [172, 53],
            [180, 58],
            [176, 65],
            [186, 68],
            [204, 56],
        ] as Punkt[]
    ).map(([x, y]): Punkt => [x * u, y * u]);
    let x = 204 * u,
        k = 0;
    while (x < b * 0.93) {
        x += rn(16, 30) * u * 1.5;
        const t = Math.sin(Math.min(1, (x - 204 * u) / (b - 204 * u)) * Math.PI) ** 0.7;
        hode.push([
            Math.min(b, x),
            (slag === 'haug' ? 68 - t * 40 : 72 - t * 34 - (k++ % 2) * 12) * u + rn(-2, 2) * u,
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
    vask.addColorStop(0, 'rgba(18,13,20,0.72)');
    vask.addColorStop(0.55, 'rgba(18,13,20,0.55)');
    vask.addColorStop(1, 'rgba(18,13,20,0)');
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
            strek(
                g,
                [
                    [x + 28, y],
                    [x + 31, y - 9],
                    [x + 34, y],
                ],
                2.2,
                A
            );
        }
        return;
    }
    const start = p.findIndex(([x]) => x > 205 * u);
    for (let i = start + 1; i < p.length - 2; i++) {
        const [x, y] = p[i];
        if (slag === 'haug') {
            gran(g, x, y + 3, h * rn(0.2, 0.34), K, 0.55);
            if (i % 2) gran(g, x + 11, y + 5, h * rn(0.13, 0.2), K, 0.5);
        } else if (slag === 'rim')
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
            strek(
                g,
                [
                    [x, y],
                    [x + 3, y + 9],
                    [x - 1, y + 18],
                ],
                1.8,
                A
            );
        }
    }
    // Krona, øyet, munnen og skjegget.
    for (const l of [
        [
            [98, 46],
            [92, 14],
            [106, 34],
        ],
        [
            [108, 32],
            [106, 4],
            [118, 26],
        ],
        [
            [121, 27],
            [126, 0],
            [134, 27],
        ],
        [
            [137, 28],
            [146, 8],
            [149, 34],
        ],
    ] as Punkt[][])
        strek(g, P(l), 1.9, A);
    strek(
        g,
        P([
            [120, 46],
            [134, 41],
            [146, 44],
        ]),
        2.6,
        K
    );
    mykform(
        g,
        P([
            [124, 52],
            [134, 46],
            [146, 49],
            [137, 55],
        ]),
        slag === 'glo' ? '#ffcf5a' : '#f6fbf4'
    );
    prikk(g, 138 * u, 50.6 * u, 1.7 * u, F.natt);
    strek(
        g,
        P([
            [150, 62],
            [162, 59],
            [172, 60],
        ]),
        1.4,
        K
    );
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
                            [(i / 48) * b, y - (i % 3 ? 3 : 5)],
                        ],
                        1,
                        F.krem
                    );
            g.textAlign = 'center';
            g.fillStyle = F.krem;
            ['N', 'NØ', 'Ø', 'SØ', 'S', 'SV', 'V', 'NV'].forEach((t, i) => {
                g.font = t.length === 1 ? "400 21px 'IM Fell English'" : "700 12px 'Alegreya Sans'";
                for (const x of i ? [(i / 8) * b] : [0, b]) {
                    g.fillText(t, x, y - (t.length === 1 ? 4 : 6));
                    prikk(g, x, y, 1.6, F.krem);
                }
            });
        },
        4
    );
