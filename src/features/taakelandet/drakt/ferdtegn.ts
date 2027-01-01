// En tegning for hver ferdighet, og hvert nivå tegner noe nytt inn i den. Skogen får trær, fjellet
// får ganger, lindormen blir lengre. Alt står i et felt på 240 ganger 150, nederst ligger bakken.

import type { Ferdighet } from '../regler/ting';
import { FARGE as F } from './farger';
import { flate, pkt, type G, type Punkt } from './lerret';
import { buen, gran, harBlekk, mykform, nyPenn, rn, strek } from './penn';

export const FELT = [240, 150] as const;
export type Blekket = {
    strek: string;
    bunn: string;
    rod: string;
    gull: string;
    is: string;
    gronn: string;
};
/** I boka er det mørkt blekk på papir. I lufta er det krem strek på mørk vask. */
export const PAA_PAPIR: Blekket = {
        strek: F.blekk,
        bunn: '#e2cd9f',
        rod: '#a8402e',
        gull: '#c8922f',
        is: '#6f939c',
        gronn: '#74894a',
    },
    I_LUFTA: Blekket = {
        strek: F.krem,
        bunn: '#231c24',
        rod: '#d4664c',
        gull: '#e3b25a',
        is: '#a3cbd6',
        gronn: '#a9c98a',
    };

/** Runder av hjørnene i en strek. */
const myk = (p: Punkt[], n = 2): Punkt[] => {
    for (; n; n--)
        p = [
            p[0],
            ...p.slice(1).flatMap(([x, y], i): Punkt[] => {
                const [a, b] = p[i];
                return [
                    [a * 0.75 + x * 0.25, b * 0.75 + y * 0.25],
                    [a * 0.25 + x * 0.75, b * 0.25 + y * 0.75],
                ];
            }),
            p[p.length - 1],
        ];
    return p;
};
type Ark = {
    g: G;
    c: Blekket;
    /** En strek. */
    l: (p: Punkt[], w?: number, f?: string) => void;
    /** En fylt form med omriss. */
    form: (p: Punkt[], f: string, w?: number) => void;
    /** En rund ting. */
    rund: (x: number, y: number, rx: number, f?: string, ry?: number, w?: number) => void;
};
const ark = (g: G, c: Blekket): Ark => {
    const l: Ark['l'] = (p, w = 1.3, f = c.strek) => strek(g, p, w, f, { skj: 0.3 }),
        fyll = (p: Punkt[], f: string) => {
            if (harBlekk(6)) flate(g, p, f);
        };
    return {
        g,
        c,
        l,
        form: (p, f, w = 1.2) => {
            fyll(p, f);
            strek(g, [...p, p[0]], w, c.strek, { skj: 0.25, ut: false });
        },
        rund: (x, y, rx, f, ry = rx, w = 1.1) => {
            const p = buen(x, y, -1.2, 5.2, rx, ry, 16);
            if (f && harBlekk(4)) mykform(g, p, f);
            strek(g, p, w, c.strek, { skj: 0.2 });
        },
    };
};
const bakke = ({ l }: Ark, y = 131) =>
    l(
        [
            [6, y + 2],
            [70, y - 1],
            [150, y + 1],
            [234, y - 1],
        ],
        1.5
    );
/** Et øye og en strek til munn holder for å se at noe lever. */
const prikken = ({ g, c }: Ark, x: number, y: number, r: number, f = c.strek) => {
    if (!harBlekk(2)) return;
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
};

/* ---------- hogge: skogen vokser ---------- */
const TRAER: [number, number, number][] = [
    [118, 52, 130],
    [88, 38, 129],
    [0, 0, 0],
    [150, 64, 131],
    [62, 58, 130],
    [174, 44, 128],
    [0, 0, 0],
    [104, 92, 131],
    [38, 46, 129],
    [198, 70, 131],
    [136, 40, 127],
    [0, 0, 0],
    [76, 84, 131],
    [220, 52, 129],
    [20, 72, 131],
    [162, 100, 132],
    [50, 34, 126],
    [0, 0, 0],
    [128, 112, 133],
    [186, 38, 126],
    [8, 50, 129],
    [210, 96, 132],
    [92, 30, 125],
    [48, 104, 133],
    [0, 0, 0],
    [232, 78, 131],
];
const skogen = (a: Ark, i: number) => {
    const { g, c, l, rund, form } = a;
    if (i === 1) bakke(a);
    if (i === 3) {
        // Et felt tre.
        l(pkt('132,139 168,136 196,138'), 3.4);
        rund(131, 139.5, 2.6, c.bunn, 3.4);
        for (const x of [150, 163, 176])
            l(
                [
                    [x, 137],
                    [x + 4, 130 - (x % 3)],
                ],
                1
            );
    } else if (i === 7) {
        // Vedstabel.
        for (const [x, y] of pkt('34,142 43,142 52,142 38.5,135 47.5,135 43,128'))
            rund(x, y, 4.4, c.gull);
    } else if (i === 12) {
        // Øksa i stubben.
        form(pkt('92,146 94,136 108,136 110,146'), c.bunn);
        rund(101, 136, 7, c.gull, 2.2);
        l(pkt('103,134 116,118'), 2.2);
        form(pkt('99,137 96,127 103,127 106,132'), c.is);
    } else if (i === 18) {
        // Ekornet på bakken.
        form(pkt('182,145 180,138 184,132 188,136 189,145'), c.rod);
        rund(182, 131, 3, c.rod);
        l(myk(pkt('189,144 201,141 198,122 190,130')), 3.4, c.rod);
        prikken(a, 181, 130.5, 0.7);
    } else if (i === 25) {
        // Ugla holder vakt.
        rund(128, 24, 6, c.bunn, 8);
        rund(125.5, 21, 2, c.gull);
        rund(130.5, 21, 2, c.gull);
        l(pkt('127,24 128,26 129,24'), 1);
    } else {
        const [x, h, y] = TRAER[i - 1];
        gran(g, x, y, h, c.strek, 0.8);
    }
};
/* ---------- grave: gangen inn i fjellet ---------- */
const GANG: Punkt[] = pkt(
    '40,122 62,122 82,113 104,117 126,106 148,111 170,101 194,106 212,96 198,82 176,78 154,84 132,76 110,82 92,72 110,60'
);
const fjellet = (a: Ark, i: number) => {
    const { c, l, form } = a;
    if (i === 1) {
        l(
            pkt('6,126 30,98 44,74 62,66 84,34 100,40 122,14 146,38 160,34 190,68 206,66 234,112'),
            1.7
        );
        for (let k = 0; k < 11; k++) {
            const x = 126 + k * 9.5;
            l(
                [
                    [x, 22 + k * 8],
                    [x - 5 - rn(0, 4), 34 + k * 7.4],
                ],
                0.9
            );
        }
        l(pkt('4,131 120,132 236,130'), 1.4);
        // Inngangen.
        form(pkt('22,131 23,111 40,109 42,131'), c.strek);
        l(pkt('19,131 20,107'), 2.4);
        l(pkt('45,131 43,106'), 2.4);
        l(pkt('15,107 48,105'), 2.6);
        return;
    }
    if (i % 2 === 0) {
        const k = i / 2 - 1,
            [x, y] = GANG[k],
            [u, v] = GANG[k + 1];
        l(
            [
                [x, y + 5],
                [u, v + 5],
            ],
            1.5
        );
        l(
            [
                [x, y - 5],
                [(x + u) / 2, (y + v) / 2 - 6],
                [u, v - 5],
            ],
            1.5
        );
        l(
            [
                [(x + u) / 2, (y + v) / 2 - 6],
                [(x + u) / 2, (y + v) / 2 + 5],
            ],
            1.6
        );
        return;
    }
    // Annenhver gang finner du noe i veggen.
    const k = (i - 3) / 2,
        [x, y] = GANG[k + 1],
        opp = k % 2 ? 1 : -1,
        Y = y + opp * 13,
        f = [c.rod, c.is, c.gull, c.gronn][k % 4];
    form(
        [
            [x - 5, Y],
            [x - 3, Y - 6],
            [x, Y - 9],
            [x + 3, Y - 5],
            [x + 4, Y + 1],
        ],
        f
    );
    form(
        [
            [x + 3, Y + 1],
            [x + 5, Y - 4],
            [x + 8, Y - 5],
            [x + 9, Y + 1],
        ],
        f
    );
    l(
        [
            [x, Y - 8],
            [x, Y],
        ],
        0.8
    );
};
/* ---------- fiske: havet fylles ---------- */
const fisken = ({ c, l, form }: Ark, x: number, y: number, s: number, vei: 1 | -1, f: string) => {
    const q = (u: number, v: number): Punkt => [x + u * s * vei, y + v * s];
    form([q(-1, 0), q(-0.4, -0.34), q(0.35, -0.36), q(0.95, 0), q(0.35, 0.34), q(-0.4, 0.3)], f);
    form([q(-0.95, 0), q(-1.5, -0.4), q(-1.36, 0), q(-1.5, 0.42)], f);
    l([q(0.42, -0.26), q(0.3, 0), q(0.42, 0.24)], 0.9);
    l([q(-0.3, -0.34), q(0, -0.6), q(0.24, -0.36)], 1);
    l([q(0.66, -0.1), q(0.7, -0.08)], 1.8, c.strek);
};
const FISK: [number, number, number][] = [
    [96, 84, 8],
    [160, 92, 10],
    [52, 96, 9],
    [204, 82, 8],
    [126, 112, 12],
    [78, 122, 9],
    [0, 0, 0],
    [186, 116, 11],
    [30, 118, 8],
    [152, 132, 9],
    [220, 104, 8],
    [104, 138, 10],
    [0, 0, 0],
    [64, 80, 6],
    [134, 80, 6],
    [22, 90, 9],
    [40, 138, 8],
    [178, 78, 6],
];
const havet = (a: Ark, i: number) => {
    const { c, l, form, rund } = a;
    if (i === 1) {
        for (const [y, w] of pkt('60,1.6 66,0.9'))
            l(
                Array.from({ length: 25 }, (_, k): Punkt => [
                    6 + k * 9.5,
                    y + (k % 2 ? 2.6 : -1.2),
                ]),
                w
            );
        // Båten, den lille og snøret.
        form(pkt('62,50 70,61 108,61 120,47 104,52 76,53'), c.bunn, 1.7);
        l(pkt('68,56 112,55'), 0.9);
        form(pkt('86,53 88,38 94,36 99,53'), c.rod);
        rund(92, 32, 4, c.bunn);
        l(pkt('96,42 118,24 134,22'), 1.4);
        l(pkt('134,22 135,60 135,98'), 0.8);
        l(pkt('135,98 133,102 130,99'), 1.2);
        return;
    }
    if (i === 8) {
        // Kista på bunnen.
        form(pkt('190,146 190,136 212,136 212,146'), c.gull);
        l(pkt('190,136 194,130 208,130 212,136'), 1.3);
        l(pkt('201,136 201,140'), 2);
        return;
    }
    if (i === 14) return fisken(a, 110, 98, 9, -1, c.gull);
    if (i === 20) {
        // Sjøormen kommer opp og ser.
        l(myk(pkt('150,66 152,34 176,26 188,40 188,66')), 5);
        l(myk(pkt('197,66 200,46 216,46 219,66')), 4.4);
        form(myk(pkt('153,38 142,30 128,36 130,44 150,48'), 1), c.gronn);
        prikken(a, 141, 37, 1.1);
        return;
    }
    const [x, y, s] = FISK[i - 2 - +(i > 8) - +(i > 14)] ?? [0, 0, 0];
    if (s) return fisken(a, x, y, s, i % 2 ? 1 : -1, [c.is, c.bunn, c.rod, c.is, c.gronn][i % 5]);
    // Tang fra bunnen.
    for (const d of [0, 7, 13])
        l(
            [
                [14 + i * 4 + d, 148],
                [11 + i * 4 + d, 134],
                [16 + i * 4 + d, 124 - d],
            ],
            1.6,
            c.gronn
        );
};
/* ---------- dyrke: enga ---------- */
const enga = (a: Ark, i: number) => {
    const { c, l, rund, form } = a;
    if (i === 1) {
        l(pkt('6,92 60,80 120,86 180,78 234,90'), 1.4);
        l(pkt('6,118 80,112 160,116 234,110'), 1);
        l(pkt('6,143 120,140 234,143'), 1.2);
    }
    // Forrest er størst. Nivåene hopper fram og tilbake, så enga blir jevnt full.
    const rad = [2, 0, 1][i % 3],
        nr = (Math.floor((i - 1) / 3) * 7 + rad * 3) % 10,
        x = 20 + nr * 22 + rad * 5,
        y = [84, 114, 141][rad],
        s = [0.62, 0.82, 1.1][rad],
        slag = (i * 3) % 5,
        q = (u: number, v: number): Punkt => [x + u * s, y - v * s];
    l([q(0, 0), q(1.5, 14), q(0, slag === 4 ? 40 : 28)], 1.5);
    if (slag === 0) {
        for (let k = 0; k < 6; k++) {
            const v = (k / 6) * 6.283;
            rund(
                x + Math.cos(v) * 5.2 * s,
                y - 30 * s + Math.sin(v) * 5.2 * s,
                3 * s,
                c.rod,
                3 * s,
                0.9
            );
        }
        rund(x, y - 30 * s, 2.6 * s, c.gull);
    } else if (slag === 1) {
        for (let k = 0; k < 5; k++)
            for (const d of [-1, 1])
                form(
                    [
                        q(0, 18 + k * 4),
                        q(d * 5, 22 + k * 4),
                        q(d * 3.4, 26 + k * 4),
                        q(0, 22 + k * 4),
                    ],
                    c.gull,
                    0.8
                );
    } else if (slag === 2) {
        form(
            [q(-6, 38), q(-6, 28), q(0, 24), q(6, 28), q(6, 38), q(2.6, 32), q(0, 39), q(-2.6, 32)],
            c.is
        );
    } else if (slag === 3) {
        for (const [u, v] of pkt('-7,25 0,31 7,24 -4,18 5,16'))
            rund(x + u * s, y - v * s, 3.2 * s, c.rod);
    } else {
        rund(x, y - 42 * s, 8.5 * s, c.gull);
        rund(x, y - 42 * s, 4.4 * s, c.strek);
    }
    for (const d of [-1, 1]) l([q(0.5, 6), q(d * 8, 13), q(d * 10, 9)], 1.4, c.gronn);
};
/* ---------- smi: veggen i smia ---------- */
const REDSKAP: ((a: Ark, x: number, y: number) => void)[] = [
    // Hestesko.
    ({ c, l }, x, y) => {
        l(buen(x, y + 13, 2.2, 7.2, 7, 9, 14), 3.2);
        l(pkt('0,0 0,4', x, y), 1, c.strek);
    },
    // Kniv.
    ({ c, form }, x, y) => {
        form(pkt('-2,2 2,2 2,12 -2,12', x, y), c.rod);
        form(pkt('-3,12 3,12 2.6,26 -1,34', x, y), c.is);
    },
    // Øks.
    ({ c, l, form }, x, y) => {
        l(pkt('0,0 1,38', x, y), 2.2);
        form(pkt('0,4 11,1 13,9 11,16 0,12', x, y), c.is);
    },
    // Nøkkel.
    ({ c, l, rund }, x, y) => {
        rund(x, y + 6, 4.6, undefined, 4.6, 2);
        l(pkt('0,11 0,30', x, y), 2.2, c.gull);
        l(pkt('0,24 6,24', x, y), 2, c.gull);
        l(pkt('0,29 6,29', x, y), 2, c.gull);
    },
    // Sverd.
    ({ c, l, form }, x, y) => {
        form(pkt('-2.6,11 2.6,11 2,38 0,44 -2,38', x, y), c.is);
        l(pkt('-8,10 8,10', x, y), 2.6);
        l(pkt('0,0 0,9', x, y), 3, c.gull);
    },
    // Hammer.
    ({ c, l, form }, x, y) => {
        l(pkt('0,0 0,34', x, y), 2.2);
        form(pkt('-9,26 9,26 9,35 -9,35', x, y), c.is);
    },
    // Skjold.
    ({ c, l, rund }, x, y) => {
        rund(x, y + 16, 12, c.rod);
        rund(x, y + 16, 3.6, c.gull);
        for (const v of [0.4, 2.5, 4.6])
            l(
                [
                    [x + Math.cos(v) * 4, y + 16 + Math.sin(v) * 4],
                    [x + Math.cos(v) * 12, y + 16 + Math.sin(v) * 12],
                ],
                1
            );
    },
    // Hjelm.
    ({ c, l, form }, x, y) => {
        form(
            [
                ...buen(x, y + 18, Math.PI, Math.PI * 2, 10, 14, 9),
                [x + 10, y + 21],
                [x - 10, y + 21],
            ],
            c.is
        );
        l(pkt('0,20 0,29', x, y), 2.6);
        l(pkt('0,5 0,19', x, y), 1);
    },
];
const smia = (a: Ark, i: number) => {
    const { c, l, form } = a;
    if (i === 1) {
        bakke(a, 140);
        l(pkt('8,14 120,12 232,14'), 2.2);
        form(
            pkt(
                '86,104 80,97 104,98 154,98 152,106 136,112 134,126 146,139 98,139 110,126 108,112'
            ),
            c.strek
        );
        return;
    }
    if (i === 10) l(pkt('8,68 74,67'), 2.2);
    if (i === 13) l(pkt('170,67 232,68'), 2.2);
    if (i <= 9) return REDSKAP[(i - 2) % 8](a, 24 + (i - 2) * 27.4, 14);
    if (i <= 15)
        return REDSKAP[[4, 6, 1, 7, 2, 0][i - 10]](a, [20, 42, 64, 182, 204, 226][i - 10], 69);
    // Gnistene fra ambolten.
    const v = -2.7 + (i - 16) * 0.42;
    for (const d of [0, 0.16])
        l(
            [
                [120 + Math.cos(v + d) * 14, 94 + Math.sin(v + d) * 10],
                [120 + Math.cos(v + d) * 34, 92 + Math.sin(v + d) * 24],
            ],
            1.6,
            c.gull
        );
};
/* ---------- snekre: huset blir til ---------- */
const HUSET: ((a: Ark) => void)[] = [
    (a) => (bakke(a, 138), a.form(pkt('58,138 58,131 182,131 182,138'), a.c.bunn, 1.6)),
    ({ c, form }) => form(pkt('62,131 62,84 69,84 69,131'), c.bunn, 1.5),
    ({ c, form }) => form(pkt('171,131 171,84 178,84 178,131'), c.bunn, 1.5),
    ...[122, 112, 102, 92].map((y) => ({ l }: Ark) => {
        l(
            [
                [69, y + 6],
                [171, y + 6],
            ],
            1.2
        );
        l(
            [
                [69, y - 2],
                [120, y - 1],
                [171, y - 2],
            ],
            1.2
        );
    }),
    ({ c, form, rund }) => {
        form(pkt('110,131 110,104 120,98 130,104 130,131'), c.rod, 1.5);
        rund(126, 117, 1.2, c.gull);
    },
    ({ c, form, l }) => {
        form(pkt('80,116 80,102 96,102 96,116'), c.gull);
        l(pkt('88,102 88,116'), 1.1);
        l(pkt('80,109 96,109'), 1.1);
    },
    ({ c, form, l }) => {
        form(pkt('144,116 144,102 160,102 160,116'), c.gull);
        l(pkt('152,102 152,116'), 1.1);
        l(pkt('144,109 160,109'), 1.1);
    },
    ({ l }) => (l(pkt('50,90 120,46'), 3.4), l(pkt('190,90 120,46'), 3.4)),
    ...[0, 1, 2].map((k) => ({ l }: Ark) => {
        const y = 84 - k * 12,
            b = 58 - k * 19;
        for (let x = 120 - b; x < 120 + b; x += 7) l(pkt('0,-4 3.5,1 7,-4', x, y), 1);
    }),
    ({ l, rund, c }) => (l(pkt('50,90 40,86 38,76 46,74'), 2.8), rund(47, 75, 1.8, c.rod)),
    ({ l, rund, c }) => (l(pkt('190,90 200,86 202,76 194,74'), 2.8), rund(193, 75, 1.8, c.rod)),
    ({ c, form }) => form(pkt('108,54 108,38 132,38 132,54 120,46'), c.bunn, 1.5),
    ({ c, form }) => form(pkt('102,39 120,16 138,39'), c.rod, 1.6),
    ({ l, c }) => (l(pkt('120,16 120,4'), 1.6), l(pkt('120,5 130,8 120,11'), 1.6, c.gull)),
    ({ l }) => {
        for (const x of [14, 24, 34, 44]) l(pkt('0,139 0,124', x), 1.8);
        l(pkt('9,128 50,127'), 1.4);
    },
    ({ l }) => {
        for (const x of [196, 206, 216, 226]) l(pkt('0,139 0,124', x), 1.8);
        l(pkt('190,127 232,128'), 1.4);
    },
    (a) => gran(a.g, 24, 122, 70, a.c.strek, 0.8),
    (a) => gran(a.g, 218, 122, 84, a.c.strek, 0.8),
    ({ l, c }) => (
        l(pkt('152,66 152,50 162,50 162,74'), 1.6),
        l(myk(pkt('157,46 148,38 166,29 150,19 162,9')), 1.8, c.is)
    ),
    ({ c, rund, l }) => {
        for (const x of [72, 168]) {
            l(pkt('0,90 0,96', x), 1);
            rund(x, 99, 3, c.gull);
        }
    },
];
const huset = (a: Ark, i: number) => HUSET[i - 1](a);
/* ---------- koke: gryta og alt som henger over den ---------- */
const MATEN: ((a: Ark, x: number) => void)[] = [
    ({ c, l, rund }, x) => {
        for (const [d, y] of pkt('-3,26 3,31 -2,37 3,42')) rund(x + d, y, 4, c.gull);
        l(pkt('0,13 0,24', x), 1);
    },
    (a, x) => {
        a.l(pkt('0,13 0,20', x), 1);
        a.form(pkt('0,20 5,30 1,41 -5,30', x), a.c.is);
        a.form(pkt('1,40 6,48 -4,48', x), a.c.is);
        prikken(a, x, 25, 0.9);
    },
    ({ c, l }, x) => {
        l(myk(pkt('-5,13 -8,38 8,38 5,13', x)), 4.4, c.rod);
    },
    ({ c, l }, x) => {
        l(pkt('0,13 0,22', x), 1.2);
        for (const d of [-6, -3, 0, 3, 6])
            l(
                [
                    [x, 21],
                    [x + d, 40],
                ],
                1.5,
                c.gronn
            );
    },
    ({ c, l, form }, x) => {
        l(pkt('0,13 0,19', x), 1.4);
        form(pkt('-2,19 3,19 8,34 4,46 -6,45 -8,32', x), c.rod);
        l(pkt('-3,30 -2,40', x), 1);
    },
];
const kjokkenet = (a: Ark, i: number) => {
    const { c, l, form, rund } = a;
    if (i === 1) {
        bakke(a, 140);
        l(pkt('8,13 120,11 232,13'), 2.6);
        l(pkt('120,12 120,66'), 1.2);
        l(buen(120, 84, Math.PI, Math.PI * 2, 20, 18), 1.5);
        form(pkt('94,84 146,84 150,104 140,119 100,119 90,104'), c.strek);
        rund(120, 84, 27, c.bunn, 5);
        return;
    }
    if (i === 2) {
        for (const [x, h, f] of [
            [104, 13, c.rod],
            [113, 18, c.gull],
            [122, 20, c.rod],
            [131, 16, c.gull],
            [139, 11, c.rod],
        ] as [number, number, string][])
            form(
                [
                    [x - 4, 139],
                    [x - 3, 139 - h * 0.6],
                    [x + 1, 139 - h],
                    [x + 4, 139 - h * 0.5],
                    [x + 4, 139],
                ],
                f,
                0.9
            );
        return;
    }
    if (i <= 10) return MATEN[(i - 3) % 5](a, [92, 148, 66, 174, 40, 200, 18, 222][i - 3]);
    if (i === 11) {
        l(pkt('8,104 72,103'), 2.8);
        for (const x of [16, 64]) l(pkt('0,104 0,140', x), 2.2);
        return;
    }
    if (i === 12) return form(pkt('14,102 14,93 22,87 34,88 38,95 37,102'), c.gull);
    if (i === 13) {
        form(pkt('44,102 44,92 66,98 66,102'), c.gull);
        return prikken(a, 52, 98, 1.2);
    }
    if (i === 14) {
        l(pkt('168,104 232,103'), 2.8);
        for (const x of [176, 224]) l(pkt('0,104 0,140', x), 2.2);
        return;
    }
    if (i === 15) {
        form(pkt('174,94 178,102 194,102 198,94'), c.is);
        return l(pkt('190,94 204,82'), 1.8);
    }
    if (i === 16) {
        form(pkt('208,102 208,86 222,86 222,102'), c.bunn);
        return l(pkt('222,89 228,90 227,98 222,99'), 1.6);
    }
    // Damp i krøller.
    const x = [120, 110, 131, 102, 139, 116][i - 17];
    l(myk(pkt('0,78 -7,68 7,60 -6,51 4,44', x)), 1.4, c.is);
};
/* ---------- brygge: krukkehylla ---------- */
const KRUKKE = [
        '-6,0 -8,-10 -5,-18 -5,-23 5,-23 5,-18 8,-10 6,0',
        '-5,0 -5,-20 -3,-24 -3,-30 3,-30 3,-24 5,-20 5,0',
        '-4,0 -9,-7 -8,-15 -3,-19 -4,-24 4,-24 3,-19 8,-15 9,-7 4,0',
        '-7,0 -8,-14 -6,-19 6,-19 8,-14 7,0',
    ],
    /** Så langt opp den er fylt. */
    INNI = [
        '-4.6,-1.4 -6,-10 -5,-13 5,-13 6,-10 4.6,-1.4',
        '-3.6,-1.4 -3.6,-17 3.6,-17 3.6,-1.4',
        '-3,-1.4 -7,-7 -6.6,-13 6.6,-13 7,-7 3,-1.4',
        '-5.4,-1.4 -6.2,-12 6.2,-12 5.4,-1.4',
    ];
const hylla = (a: Ark, i: number) => {
    const { c, l, form } = a,
        rad = Math.floor((i - 1) / 8),
        y = [142, 95, 48][rad],
        nr = [3, 5, 1, 7, 0, 4, 2, 6][(i - 1) % 8],
        x = 30 + nr * 26,
        slag = (i * 3 + rad) % 4,
        topp = y - 2 - [23, 30, 24, 19][slag],
        f = [c.rod, c.is, c.gull, c.gronn, c.strek][(i * 2 + rad) % 5];
    if ((i - 1) % 8 === 0) {
        l(
            [
                [10, y],
                [120, y - 1],
                [230, y],
            ],
            2.6
        );
        l(
            [
                [12, y + 4],
                [228, y + 4],
            ],
            1
        );
        if (i === 1)
            for (const X of [12, 228])
                l(
                    [
                        [X, 6],
                        [X, 148],
                    ],
                    2.4
                );
    }
    form(pkt(KRUKKE[slag], x, y - 2), c.bunn, 1.4);
    if (harBlekk(4)) flate(a.g, pkt(INNI[slag], x, y - 2), f);
    l(
        [
            [x - 5, topp - 1],
            [x + 5, topp - 1.6],
        ],
        2.6
    );
};
/* ---------- sy: åkleet, én rute for hvert nivå ---------- */
const RUTE: ((a: Ark, x: number, y: number) => void)[] = [
    ({ c, l }, x, y) => {
        for (let k = 0; k < 4; k++) {
            const v = (k / 4) * Math.PI;
            l(
                [
                    [x - Math.cos(v) * 9, y - Math.sin(v) * 9],
                    [x + Math.cos(v) * 9, y + Math.sin(v) * 9],
                ],
                1.8,
                c.rod
            );
        }
    },
    ({ c, l, form }, x, y) => {
        form(pkt('-10,2 -6,8 6,8 10,1 5,4 -5,4', x, y), c.is, 1);
        l(pkt('0,4 0,-10', x, y), 1.2);
        form(pkt('1,-9 8,-1 1,0', x, y), c.rod, 1);
    },
    ({ g, c }, x, y) => gran(g, x, y + 10, 20, c.gronn, 0.8),
    ({ c, form }, x, y) => {
        form(pkt('0,-10 9,0 0,10 -9,0', x, y), c.gull, 1);
        form(pkt('0,-5 4.5,0 0,5 -4.5,0', x, y), c.rod, 1);
    },
    (a, x, y) => {
        // En hest.
        a.l(pkt('-8,8 -7,-1 5,-1 6,8', x, y), 2.6);
        a.l(pkt('4,0 7,-8 10,-6', x, y), 2.6);
        a.l(pkt('-7,0 -10,4', x, y), 1.4);
    },
    ({ c, l }, x, y) => {
        for (const d of [-6, 0, 6])
            l(
                [
                    [x - 10, y + d + 3],
                    [x - 5, y + d - 3],
                    [x, y + d + 3],
                    [x + 5, y + d - 3],
                    [x + 10, y + d + 3],
                ],
                1.7,
                d ? c.is : c.rod
            );
    },
    ({ c, l, rund }, x, y) => {
        rund(x, y - 5, 3, c.gull);
        l(pkt('0,-2 0,4', x, y), 3, c.rod);
        l(pkt('-7,-1 0,1 7,-1', x, y), 1.4);
        l(pkt('-4,10 0,4 4,10', x, y), 1.4);
    },
];
const akleet = (a: Ark, i: number) => {
    const { c, l, form } = a,
        rad = Math.floor((i - 1) / 7),
        nr = rad % 2 ? 6 - ((i - 1) % 7) : (i - 1) % 7,
        x = 36 + nr * 28,
        y = 31 + rad * 29;
    if (i === 1) {
        l(pkt('6,13 120,11 234,13'), 3.2);
        for (const X of [7, 233])
            l(
                [
                    [X, 9],
                    [X, 17],
                ],
                3
            );
    }
    if (rad === 0) l(pkt('0,13 0,17', x), 1);
    form(pkt('-14,-14 14,-14 14,14 -14,14', x, y), c.bunn, 1);
    RUTE[(i * 3 + rad) % 7](a, x, y);
    if (rad === 3)
        for (const d of [-9, -3, 3, 9])
            l(
                [
                    [x + d, y + 15],
                    [x + d, y + 22],
                ],
                1
            );
};
/* ---------- slåss: lindormen blir lengre ---------- */
const orm = (t: number): Punkt => {
    // Fra hodet oppe til venstre, i tre buktninger, og ned til halen.
    const v = t * Math.PI * 3.1;
    return [120 - Math.cos(v) * (86 - t * 10), 30 + t * 96 + Math.sin(v * 2) * 5];
};
const RINGER = 24;
const lindormen = (a: Ark, i: number) => {
    const { c, l, form } = a;
    const T = (i - 1) / RINGER,
        U = i / RINGER,
        tykk = (t: number) => 9.5 * (1 - t * 0.62) * (t < 0.06 ? 0.8 : 1),
        side = (t: number, s: number): Punkt => {
            const [x, y] = orm(t),
                [u, v] = orm(t + 0.004),
                d = Math.hypot(u - x, v - y) || 1;
            return [x - ((v - y) / d) * tykk(t) * s, y + ((u - x) / d) * tykk(t) * s];
        },
        midt = (T + U) / 2;
    form(
        [side(T, 1), side(midt, 1), side(U, 1), side(U, -1), side(midt, -1), side(T, -1)],
        i % 2 ? c.gronn : c.bunn,
        0.9
    );
    l([side(T, 1), side(midt, 1), side(U, 1)], 1.6);
    l([side(T, -1), side(midt, -1), side(U, -1)], 1.6);
    // Pigg på ryggen og skjell på magen.
    const [px, py] = side(midt, -1.75);
    form([side(T + 0.008, -1), [px, py], side(U - 0.008, -1)], c.rod, 0.9);
    l([side(midt, 0.7), side(midt, 0)], 0.9);
    if (i % 6 === 0) {
        const [x, y] = side(midt, 1);
        l(pkt('0,0 3,9 -3,13', x, y), 2.2);
        for (const d of [-7, -3, 1])
            l(
                [
                    [x - 3, y + 13],
                    [x + d, y + 17],
                ],
                1.2
            );
    }
    if (i === RINGER) {
        const [x, y] = orm(1);
        form([side(1, 1), [x + 14, y + 8], [x + 24, y - 2], [x + 12, y - 4], side(1, -1)], c.rod);
    }
    if (i === 1) {
        form(pkt('36,40 22,38 8,44 4,38 16,28 22,18 34,20 42,28'), c.gronn, 1.6);
        l(pkt('6,41 18,37 26,36'), 1.3);
        l(pkt('4,40 -1,44 -3,41'), 1.3, c.rod);
        l(pkt('26,18 30,8 36,6'), 2);
        l(pkt('33,19 39,11 45,11'), 2);
        form(pkt('18,29 23,25 26,29 22,31'), c.gull, 0.9);
        prikken(a, 22.4, 28.6, 1);
    }
};
/* ---------- klatre: stien opp til toppen ---------- */
const STI: Punkt[] = pkt(
    '20,134 44,128 66,121 88,118 106,112 92,104 72,99 84,91 104,88 126,86 146,82 134,74 116,70 102,64 114,57 130,54 144,49 132,42 120,38 128,31 136,25'
);
const toppen = (a: Ark, i: number) => {
    const { c, l, form, rund } = a;
    if (i === 1) {
        l(
            pkt(
                '4,136 34,112 52,90 66,84 84,56 98,48 116,26 132,14 146,30 158,34 172,58 188,66 204,96 236,134'
            ),
            1.8
        );
        for (let k = 0; k < 12; k++) {
            const x = 138 + k * 7.6;
            l(
                [
                    [x, 22 + k * 8.6],
                    [x - 4 - rn(0, 5), 36 + k * 8.2],
                ],
                0.9
            );
        }
        l(pkt('118,30 124,36 130,30 138,37 146,31'), 1);
        return;
    }
    if (i <= STI.length) {
        const [x, y] = STI[i - 2],
            [u, v] = STI[i - 1];
        for (let k = 0; k < 4; k++) {
            const p = (k + 0.2) / 4,
                q = (k + 0.75) / 4;
            l(
                [
                    [x + (u - x) * p, y + (v - y) * p],
                    [x + (u - x) * q, y + (v - y) * q],
                ],
                1.8,
                c.rod
            );
        }
        if (i % 5 === 0) {
            l(pkt('0,0 0,-17', u, v), 1.6);
            form(pkt('0,-17 12,-13.5 0,-10', u, v), c.gull);
        } else {
            // En varde: tre steiner oppå hverandre.
            rund(u, v - 1, 3.4, c.bunn, 2);
            rund(u + 0.4, v - 4.4, 2.4, c.bunn, 1.6);
        }
        return;
    }
    if (i === 22) {
        l(pkt('132,14 132,-4'), 1.8);
        return form(pkt('132,-4 150,0 132,5'), c.rod);
    }
    if (i === 23) {
        rund(206, 26, 11, c.gull);
        for (let k = 0; k < 8; k++) {
            const v = (k / 8) * 6.283;
            l(
                [
                    [206 + Math.cos(v) * 15, 26 + Math.sin(v) * 15],
                    [206 + Math.cos(v) * 21, 26 + Math.sin(v) * 21],
                ],
                1.4,
                c.gull
            );
        }
        return;
    }
    // Ørner over toppen.
    const [x, y, s] = [
        [56, 30, 1.3],
        [84, 18, 0.9],
        [32, 50, 0.8],
        [180, 12, 0.8],
        [18, 22, 0.9],
    ][i - 24];
    l(
        [
            [x - 15 * s, y - 2 * s],
            [x - 7 * s, y - 7 * s],
            [x, y],
            [x + 7 * s, y - 7 * s],
            [x + 15 * s, y - 2 * s],
        ],
        2 * s + 0.4
    );
};
/** Ringen av steiner. De reiser seg én for én, får tegn risset i seg, og så tennes stjernene over dem. */
const steinringen = (a: Ark, i: number) => {
    const { c, l, form } = a,
        nr = [4, 1, 7, 2, 6, 0, 8, 3, 5][(i - 1) % 9],
        v = Math.PI * (1.06 + (nr / 8) * 0.88),
        x = 120 + Math.cos(v) * 96,
        y = 138 + Math.sin(v) * 34,
        h = 30 + 14 * Math.sin((nr / 8) * Math.PI) + (nr % 3) * 3,
        b = 8;
    if (i === 1)
        l(
            [
                [6, 142],
                [120, 146],
                [234, 142],
            ],
            1.6
        );
    if (i <= 9)
        return form(
            [
                [x - b, y],
                [x - b + 1, y - h + 4],
                [x - 1, y - h - 2],
                [x + b - 1, y - h + 3],
                [x + b, y],
            ],
            c.bunn
        );
    if (i <= 18) {
        const m = y - h * 0.5;
        l(
            [
                [x, m - 9],
                [x, m + 9],
            ],
            1.8,
            c.is
        );
        l(
            [
                [x - 4, m - 7 + (nr % 3) * 3],
                [x, m - 2],
                [x + 4, m - 8 + (nr % 2) * 6],
            ],
            1.6,
            c.is
        );
        return;
    }
    const sx = 26 + nr * 23.5,
        sy = 24 + Math.abs(nr - 4) * 6 + (nr % 2) * 9;
    for (const [dx, dy] of [
        [5.5, 0],
        [0, 6.5],
        [3, 3],
        [-3, 3],
    ])
        l(
            [
                [sx - dx, sy - dy],
                [sx + dx, sy + dy],
            ],
            1.5,
            c.gull
        );
    if (nr)
        l(
            [
                [sx - 7, sy],
                [sx - 17, sy + 4],
            ],
            0.7
        );
};
const TEGNING: Record<Ferdighet, [antall: number, tegn: (a: Ark, i: number) => void]> = {
    hogge: [26, skogen],
    grave: [31, fjellet],
    fiske: [21, havet],
    dyrke: [30, enga],
    smi: [22, smia],
    snekre: [HUSET.length, huset],
    koke: [22, kjokkenet],
    brygge: [24, hylla],
    sy: [28, akleet],
    slaas: [RINGER, lindormen],
    naerkamp: [RINGER, lindormen],
    bue: [RINGER, lindormen],
    klatre: [28, toppen],
    trolldom: [27, steinringen],
};
const FRO = Object.keys(TEGNING);
/** Tegner det som er nytt på akkurat dette nivået. */
export const tegnNivaa = (g: G, f: Ferdighet, n: number, c: Blekket) => {
    const [antall, tegn] = TEGNING[f];
    nyPenn(FRO.indexOf(f) * 97 + n * 13 + 5);
    if (n <= antall) return tegn(ark(g, c), n);
    // Tegningen er ferdig. Nå forgylles den, med ett gullblad om gangen langs kanten.
    const k = n - antall - 1,
        plass = (k * 7) % 76,
        [x, y] =
            plass < 27
                ? [8 + plass * 8.6, 3]
                : plass < 38
                  ? [237, 12 + (plass - 27) * 12]
                  : plass < 65
                    ? [232 - (plass - 38) * 8.6, 148]
                    : [3, 138 - (plass - 65) * 12];
    if (!harBlekk(3)) return;
    g.fillStyle = c.gull;
    g.beginPath();
    g.ellipse(x, y, 3.8, 1.9, k * 1.3, 0, 7);
    g.fill();
};
