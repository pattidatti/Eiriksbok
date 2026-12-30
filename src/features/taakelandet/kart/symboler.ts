// De små tegningene på kartet. Hver av dem lages én gang, i blyant for det ingen har sett, og i blekk
// og farger for det du har sett selv.

import type { Funnslag } from '../regler/funn';
import { lerret, pkt, prikk, type G, type Punkt } from '../drakt/lerret';
import { buen, gran, mykform, nyPenn, strek } from '../drakt/penn';

export const BLYANT = '#6a5744';
const BLEKK = '#2f2019',
    ARK = '#d3bc8d';
/** Hva slags landskap en liten tegning viser. */
export type Natur =
    'fjell' | 'aas' | 'gran' | 'lauv' | 'furu' | 'gress' | 'ildfjell' | 'dod' | 'taake' | 'boelge';
/** Alt som kan stå på kartet med navn. */
export type Merke =
    | 'by'
    | 'landsby'
    | 'hus'
    | 'stengt'
    | 'mitt'
    | 'nabo'
    | 'gard'
    | 'tattgard'
    | 'leir'
    | 'festning'
    | 'hule'
    | 'gruve'
    | 'lys-rim'
    | 'lys-glo'
    | 'lys-taake'
    | 'sekk'
    | 'maal'
    | 'flagg'
    | 'meg'
    | 'venn'
    | Funntegn;
type Funntegn =
    | 'taarn'
    | 'steiner'
    | 'moelle'
    | 'tre'
    | 'bue'
    | 'oey'
    | 'vrak'
    | 'bein'
    | 'skrin'
    | 'vann'
    | 'vogn'
    | 'telt'
    | 'sopp'
    | 'varde'
    | 'bru'
    | 'krystall'
    | 'troll'
    | 'damp'
    | 'lykt'
    | 'blomst';
export const FUNNTEGN: Record<Funnslag, Funntegn> = {
    taarn: 'taarn',
    fyr: 'taarn',
    obelisk: 'taarn',
    steinring: 'steiner',
    heller: 'steiner',
    molle: 'moelle',
    gaard: 'skrin',
    hultre: 'tre',
    rothule: 'tre',
    trehytte: 'tre',
    bue: 'bue',
    runeport: 'bue',
    hvelv: 'bue',
    svevestein: 'oey',
    himmeloy: 'oey',
    vrak: 'vrak',
    skjelett: 'bein',
    hvalbein: 'bein',
    helligsted: 'skrin',
    kilde: 'vann',
    dam: 'vann',
    foss: 'vann',
    bronn: 'vann',
    vogn: 'vogn',
    leir: 'telt',
    sopper: 'sopp',
    varde: 'varde',
    hengebru: 'bru',
    krystall: 'krystall',
    iskjempe: 'troll',
    damphull: 'damp',
    ildskaaler: 'damp',
    lyktemann: 'lykt',
    klokker: 'lykt',
    blomsterring: 'blomst',
};
/** Pennen til en tegning: streken, og om den får farger. */
type Penn = { g: G; s: string; w: number; farge: boolean };
const linje = (q: Penn, p: string | Punkt[], w = 1, f = q.s) =>
    strek(q.g, typeof p === 'string' ? pkt(p) : p, w * q.w, f, { skj: 0.25 });
/** En flate. Uten farger er den som arket, så det som står bak, ikke skinner gjennom. */
const fyll = (q: Penn, p: string, f: string) => {
    q.g.fillStyle = q.farge ? f : ARK;
    q.g.beginPath();
    pkt(p).forEach(([x, y], i) => (i ? q.g.lineTo(x, y) : q.g.moveTo(x, y)));
    q.g.fill();
};
const lukket = (q: Penn, p: string, f: string, w = 1.1) => {
    fyll(q, p, f);
    linje(q, `${p} ${p.split(' ')[0]}`, w);
};

/* ---------- landskapet: 48 bredt, 40 høyt, bakken på 36 ---------- */
export const NATURMAAL = [52, 44, 40] as const;
const fjellet = (q: Penn, v: number, dyp: string, sno: string) => {
    const { g } = q,
        t = [4, 9, 6, 2][v],
        x = [25, 21, 29, 26][v],
        l = [3, 1, 5, 6][v],
        r = [49, 46, 51, 47][v];
    const venstre: Punkt[] = [
            [l, 40],
            [l + (x - l) * 0.34, 40 - (40 - t) * 0.36],
            [l + (x - l) * 0.55, 40 - (40 - t) * 0.5],
            [l + (x - l) * 0.82, 40 - (40 - t) * 0.86],
            [x, t],
        ],
        hoyre: Punkt[] = [
            [x, t],
            [x + (r - x) * 0.22, t + (40 - t) * 0.26],
            [x + (r - x) * 0.42, t + (40 - t) * 0.36],
            [x + (r - x) * 0.7, t + (40 - t) * 0.72],
            [r, 40],
        ];
    g.fillStyle = q.farge ? '#c9b892' : ARK;
    g.beginPath();
    [...venstre, ...hoyre].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    g.fill();
    // Sola står til venstre. Høyre side ligger i skygge.
    if (q.farge) {
        g.fillStyle = dyp;
        g.beginPath();
        hoyre.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
        g.lineTo(x + (r - x) * 0.3, 40);
        g.lineTo(x - 2, t + (40 - t) * 0.55);
        g.lineTo(x + 2, t + (40 - t) * 0.3);
        g.fill();
        g.fillStyle = sno;
        g.beginPath();
        g.moveTo(x, t);
        g.lineTo(x - (x - l) * 0.2, t + (40 - t) * 0.2);
        g.lineTo(x - (x - l) * 0.08, t + (40 - t) * 0.26);
        g.lineTo(x + (r - x) * 0.05, t + (40 - t) * 0.18);
        g.lineTo(x + (r - x) * 0.13, t + (40 - t) * 0.27);
        g.lineTo(x + (r - x) * 0.19, t + (40 - t) * 0.22);
        g.fill();
    }
    linje(q, venstre, 1.25);
    linje(q, hoyre, 1.6);
    for (let i = 0; i < 6; i++) {
        const u = 0.14 + i * 0.13,
            a = x + (r - x) * u,
            b = t + (40 - t) * (u + 0.06);
        linje(
            q,
            [
                [a - 0.5, b + 2],
                [a - 3 - i * 0.4, b + 5 + i * 0.8],
                [a - 3.4 - i * 0.3, b + 10 + i],
            ].filter(([, y]) => y < 40) as Punkt[],
            0.7
        );
    }
};
const aasen = (q: Penn, v: number) => {
    const { g } = q,
        t = [22, 26, 19][v % 3],
        x = [26, 22, 29][v % 3];
    g.fillStyle = q.farge ? '#b9b07a' : ARK;
    g.beginPath();
    g.moveTo(4, 40);
    g.quadraticCurveTo(x - 8, t - 4, x + 2, t);
    g.quadraticCurveTo(x + 14, t + 3, 48, 40);
    g.fill();
    linje(
        q,
        [
            [4, 40],
            [x - 12, t + 8],
            [x - 3, t + 1],
            [x + 6, t + 2],
            [x + 14, t + 9],
            [48, 40],
        ],
        1.2
    );
    for (let i = 0; i < 4; i++)
        linje(
            q,
            [
                [x + 9 + i * 4, t + 7 + i * 3.4],
                [x + 7 + i * 3.6, t + 13 + i * 3],
            ],
            0.7
        );
};
const krone = (q: Penn, x: number, y: number, r: number, f: string) => {
    mykform(
        q.g,
        Array.from({ length: 9 }, (_, i): Punkt => {
            const v = (i / 9) * 6.283,
                k = r * (i % 2 ? 1.12 : 0.9);
            return [x + Math.cos(v) * k, y + Math.sin(v) * k * 0.9];
        }),
        q.farge ? f : ARK
    );
    for (const [a, b] of [
        [2.4, 4.1],
        [3.9, 5.6],
        [5.4, 7.2],
        [0.8, 2.6],
    ])
        linje(
            q,
            buen(
                x + Math.cos((a + b) / 2) * r * 0.22,
                y + Math.sin((a + b) / 2) * r * 0.2,
                a,
                b,
                r * 0.86,
                r * 0.76,
                6
            ),
            0.95
        );
    linje(q, buen(x + r * 0.2, y + r * 0.1, 0.2, 1.5, r * 0.5, r * 0.42, 4), 0.6);
    linje(
        q,
        [
            [x - 0.4, y + r * 0.85],
            [x, y + r * 1.75],
        ],
        1.3
    );
};
const LAUV = ['#7f8f45', '#93984a', '#c08a3a', '#a65f33'];
const NATUR: Record<Natur, (q: Penn, v: number) => void> = {
    fjell: (q, v) => fjellet(q, v, '#8d8578', '#f3ead2'),
    ildfjell: (q, v) => {
        fjellet(q, v, '#6e4a40', '#6e4a40');
        if (q.farge)
            for (const p of ['24,14 27,20 25,27', '31,19 33,27']) linje(q, p, 1.2, '#c4513c');
    },
    aas: aasen,
    gran: (q, v) => {
        for (const [x, y, h] of [
            [
                [14, 36, 25],
                [36, 35, 21],
                [25, 41, 31],
            ],
            [
                [17, 38, 30],
                [33, 41, 25],
            ],
            [
                [12, 39, 22],
                [27, 37, 29],
                [40, 41, 22],
            ],
        ][v % 3]) {
            if (q.farge) {
                q.g.fillStyle = '#5d713fcc';
                q.g.beginPath();
                q.g.moveTo(x, y - h);
                q.g.lineTo(x - h * 0.25, y - 1);
                q.g.lineTo(x + h * 0.25, y - 1);
                q.g.fill();
            }
            gran(q.g, x, y, h, q.s, 0.62);
        }
    },
    furu: (q, v) => {
        for (const [x, y, h] of [
            [
                [16, 39, 27],
                [35, 41, 22],
            ],
            [
                [24, 40, 30],
                [38, 38, 19],
            ],
            [[27, 40, 27]],
        ][v % 3]) {
            linje(
                q,
                [
                    [x, y],
                    [x + 1.4, y - h * 0.5],
                    [x + 0.4, y - h],
                ],
                1.3
            );
            for (const [k, b] of [
                [0.96, 0.2],
                [0.78, 0.3],
                [0.58, 0.26],
            ]) {
                const Y = y - h * k;
                if (q.farge) {
                    q.g.fillStyle = '#71823fcc';
                    q.g.beginPath();
                    q.g.ellipse(x + 0.6, Y, h * b, h * 0.09, 0, 0, 7);
                    q.g.fill();
                }
                linje(q, buen(x + 0.6, Y + 1, 3.3, 6.1, h * b, h * 0.13, 8), 1);
            }
        }
    },
    lauv: (q, v) => {
        const L = [
            [
                [16, 25, 8],
                [34, 22, 9.5],
            ],
            [[26, 22, 11]],
            [
                [13, 27, 7],
                [27, 20, 9],
                [40, 28, 7],
            ],
        ][v % 3];
        L.forEach(([x, y, r], i) => krone(q, x, y, r, LAUV[(v + i) % 4]));
    },
    gress: (q, v) => {
        for (let i = 0; i < 3; i++) {
            const x = 14 + i * 11 + (v % 3) * 2,
                y = 36 - ((i + v) % 2) * 6;
            for (const d of [-2.6, 0, 2.6])
                linje(
                    q,
                    [
                        [x + d * 0.4, y],
                        [x + d, y - 5 + Math.abs(d) * 0.5],
                    ],
                    0.85
                );
        }
    },
    dod: (q, v) => {
        for (const [x, y, h] of v % 2
            ? [[26, 40, 26]]
            : [
                  [16, 40, 20],
                  [35, 41, 25],
              ]) {
            const s = (p: string) =>
                linje(
                    q,
                    pkt(p).map(([a, b]): Punkt => [x + a * h, y + b * h]),
                    1.2
                );
            s('0,0 0.03,-0.5 -0.02,-1');
            s('0.02,-0.45 0.22,-0.66 0.24,-0.86');
            s('0.01,-0.6 -0.2,-0.78 -0.3,-0.74');
            s('0,-0.78 0.13,-0.95');
        }
    },
    taake: (q, v) => {
        for (let i = 0; i < 3; i++) {
            const y = 14 + i * 10,
                x = 5 + ((i + v) % 3) * 5;
            linje(
                q,
                [
                    [x, y],
                    [x + 8, y - 4],
                    [x + 16, y - 1],
                    [x + 24, y - 5],
                    [x + 31, y - 2],
                ],
                1
            );
            linje(q, buen(x + 30, y - 5, 1.5, 6.4, 3.6, 3.2, 9), 0.9);
        }
    },
    boelge: (q, v) => {
        const x = 12 + v * 3;
        linje(q, buen(x, 30, 3.5, 5.9, 5, 3.4, 6), 0.9);
        linje(q, buen(x + 9, 30, 3.5, 5.9, 5, 3.4, 6), 0.9);
        if (v % 2) linje(q, buen(x + 14, 24, 3.5, 5.9, 4.4, 3, 6), 0.8);
    },
};
export const NATURSLAG = Object.keys(NATUR) as Natur[];
/** Så mange utgaver er det av hver. */
export const UTGAVER = 4;

/* ---------- stedene: 48 ganger 48, bakken på 42 ---------- */
export const MERKEMAAL = [48, 48, 42] as const;
const hus = (q: Penn, x: number, y: number, b: number, tak: string, vegg = '#ead7ab') => {
    const h = b * 0.55;
    lukket(q, `${x},${y} ${x},${y - h} ${x + b},${y - h} ${x + b},${y}`, vegg);
    lukket(
        q,
        `${x - 1.6},${y - h} ${x + b * 0.24},${y - h - b * 0.5} ${x + b * 0.8},${y - h - b * 0.5} ${x + b + 1.6},${y - h}`,
        tak
    );
    fyll(
        q,
        `${x + b * 0.38},${y} ${x + b * 0.38},${y - h * 0.6} ${x + b * 0.62},${y - h * 0.6} ${x + b * 0.62},${y}`,
        BLEKK
    );
};
/** Lysene etter Haugkallen har hver sin farge i lufta, og den samme på kartet. */
const lyset = (dis: string, strek: string) => (q: Penn) => {
    q.g.fillStyle = dis;
    q.g.globalAlpha = 0.35;
    q.g.fillRect(19, 0, 10, 42);
    q.g.globalAlpha = 1;
    for (const [x, w] of [
        [19, 0.9],
        [29, 0.9],
        [24, 1.8],
    ])
        linje(q, `${x},42 ${x},1`, w, strek);
    linje(q, buen(24, 42, 3.4, 6, 16, 5, 9), 1.2);
};
const MERKENE: Record<Merke, (q: Penn) => void> = {
    by: (q) => {
        for (const [x, y, b, h] of [
            [20, 24, 8, 13],
            [9, 27, 6.5, 8],
            [32, 27, 6.5, 9],
        ]) {
            lukket(q, `${x},${y} ${x},${y - h} ${x + b},${y - h} ${x + b},${y}`, '#ead7ab');
            lukket(
                q,
                `${x - 1.4},${y - h} ${x + b / 2},${y - h - b * 1.15} ${x + b + 1.4},${y - h}`,
                '#8c3a2b'
            );
        }
        hus(q, 15, 30, 7, '#a8572f');
        hus(q, 26, 31, 7, '#5f7a80');
        // Muren, med tagger og port.
        lukket(
            q,
            '3,42 3,29 6,29 6,31 9,31 9,29 13,29 13,31 17,31 17,29 20,29 20,31 28,31 28,29 31,29 31,31 35,31 35,29 39,29 39,31 42,31 42,29 45,29 45,42',
            '#cbb68b',
            1.2
        );
        q.g.fillStyle = BLEKK;
        q.g.beginPath();
        q.g.arc(24, 37.5, 3.6, 3.14, 6.283);
        q.g.lineTo(27.6, 42);
        q.g.lineTo(20.4, 42);
        q.g.fill();
        linje(q, '24,1.5 24,-1', 1);
    },
    landsby: (q) => {
        hus(q, 5, 34, 13, '#8c3a2b');
        hus(q, 27, 33, 14, '#a8572f');
        hus(q, 15, 42, 15, '#5f7a80');
    },
    hus: (q) => {
        hus(q, 8, 38, 15, '#8a6a3c');
        hus(q, 24, 41, 16, '#8c3a2b');
    },
    stengt: (q) => {
        hus(q, 14, 40, 19, '#4a3a34', '#b7a07a');
        for (const p of ['7,12 40,42', '40,11 8,43'])
            strek(q.g, pkt(p), 3.6, '#a5291f', { skj: 0.6 });
    },
    mitt: (q) => {
        linje(q, '37,40 37,8', 1.4);
        lukket(q, '37,8 48,11.5 37,16', '#c4402f', 1);
        hus(q, 7, 41, 24, '#b43a2a', '#f0dfb4');
        linje(q, '24,16 23,12 26,9 24,5 26,2', 1.1);
    },
    nabo: (q) => hus(q, 14, 40, 18, '#6b5a86'),
    gard: (q) => {
        hus(q, 5, 36, 20, '#8c3a2b');
        hus(q, 27, 38, 13, '#7b8b46');
        for (let i = 0; i < 7; i++) linje(q, `${5 + i * 6},44 ${5 + i * 6},38.5`, 1);
        linje(q, '3,41 43,40.6', 0.9);
    },
    tattgard: (q) => {
        hus(q, 8, 40, 20, '#4a3a34', '#b7a07a');
        // Et trollhode som titter opp bak taket.
        mykform(q.g, pkt('26,30 24,18 29,9 38,8 44,14 45,26 40,33 31,34'), BLEKK);
        for (const x of [32, 39]) prikk(q.g, x, 18, 2.2, '#ffd36a');
        linje(q, '31,27 35,25 40,27', 1, '#cbb68b');
    },
    gruve: (q) => {
        // To hakker i kryss over en haug med stein.
        mykform(q.g, pkt('6,43 11,34 20,31 29,31 38,35 43,43'), '#8a8497');
        linje(q, '6,43 11,34 20,31 29,31 38,35 43,43', 1.4);
        for (const [x, y] of [
            [17, 38],
            [30, 37],
        ])
            prikk(q.g, x, y, 2.6, '#e5803a');
        linje(q, '12,35 34,10', 2.6, '#7a5233');
        linje(q, '37,35 15,10', 2.6, '#7a5233');
        linje(q, '25,8 32,8 38,12 41,19', 2.6);
        linje(q, '24,8 17,8 11,12 8,19', 2.6);
    },
    leir: (q) => {
        // Spisse påler med et telt bak.
        mykform(q.g, pkt('12,34 24,9 36,34'), '#b43a2a');
        linje(q, '12,34 24,9 36,34', 1.4);
        for (let i = 0; i < 7; i++) {
            const x = 5 + i * 6.3;
            mykform(
                q.g,
                pkt(`${x - 2.4},43 ${x - 2.2},29 ${x},24 ${x + 2.2},29 ${x + 2.4},43`),
                '#6a4a34'
            );
        }
        linje(q, '3,35 45,34.4', 1.4);
    },
    festning: (q) => {
        // To tårn med hornskalle over porten.
        for (const x of [9, 39]) {
            mykform(q.g, pkt(`${x - 5},43 ${x - 5},20 ${x + 5},20 ${x + 5},43`), '#5b3d34');
            mykform(q.g, pkt(`${x - 7},21 ${x},8 ${x + 7},21`), '#8c2f2a');
        }
        mykform(q.g, pkt('13,43 13,27 35,27 35,43'), '#7a5640');
        mykform(q.g, pkt('19,43 19,34 24,30 29,34 29,43'), BLEKK);
        linje(q, '12,27 36,26.4', 1.6);
        linje(q, '15,15 18,21 24,23 30,21 33,15', 2, '#e9dcc0');
        prikk(q.g, 24, 22, 4, '#e9dcc0');
        for (const x of [22.4, 25.6]) prikk(q.g, x, 21.5, 0.9, BLEKK);
    },
    hule: (q) => {
        mykform(
            q.g,
            pkt('3,43 6,24 14,11 26,8 38,13 45,27 46,43 24,46'),
            q.farge ? '#a59a86' : ARK
        );
        linje(q, '3,42 6,25 14,12 26,8 38,13 45,27 46,42', 1.5);
        mykform(q.g, pkt('14,44 14,30 20,22 28,22 34,30 34,44 24,46'), BLEKK);
        linje(q, '9,30 13,25', 0.9);
        linje(q, '37,22 41,30', 0.9);
        for (const x of [21, 27]) prikk(q.g, x, 33, 1.5, '#ffd36a');
    },
    'lys-rim': lyset('#6fa9b8', '#2f6f82'),
    'lys-glo': lyset('#e08a5a', '#a8391f'),
    'lys-taake': lyset('#a98cc8', '#694590'),
    sekk: (q) => {
        lukket(q, '9,42 7,28 13,17 24,14 35,17 41,28 39,42', '#8a5231', 1.6);
        lukket(q, '11,19 24,30 37,19 24,13', '#a5673d', 1.3);
        linje(q, '19,14 19,8 29,8 29,14', 1.5);
        lukket(q, '21,27 27,27 27,33 21,33', '#d9a441', 1);
    },
    maal: (q) => {
        // Et merke av rød voks.
        mykform(q.g, pkt('8,23 11,10 24,5 37,10 41,23 37,36 24,41 11,36'), '#8f241c');
        linje(q, buen(24, 23, 0, 6.3, 12.5, 12.5, 26), 1.3, '#d98a6a');
        for (const p of ['17,16 31,30', '31,16 17,30'])
            strek(q.g, pkt(p), 2.6, '#f6e3bd', { skj: 0.3 });
    },
    flagg: (q) => {
        linje(q, '16,42 16,6', 2);
        lukket(q, '16,6 27,8 38,6 34,14 38,22 27,20 16,23', '#c4402f', 1.3);
    },
    meg: () => {},
    venn: (q) => {
        lukket(q, '17,41 18,24 24,20 30,24 31,41', '#4f7f52', 1.2);
        prikk(q.g, 24, 14.5, 6, '#ead0a4');
        linje(q, buen(24, 14.5, 0, 6.3, 6, 6, 16), 1.2);
        linje(q, buen(24, 13.5, 3.2, 6.2, 6.4, 6, 9), 2.2);
    },
    taarn: (q) => {
        lukket(q, '17,42 19,15 29,15 31,42', '#bfae8a');
        lukket(
            q,
            '15,15 15,9 18,9 18,11.5 22,11.5 22,9 26,9 26,11.5 30,11.5 30,9 33,9 33,15',
            '#cbb68b'
        );
        fyll(q, '22,42 22,34 26,34 26,42', BLEKK);
        linje(q, '24,20 24,24', 1.6);
        linje(q, '20,29 23,29', 0.7);
        linje(q, '26,26 29,26', 0.7);
    },
    steiner: (q) => {
        for (const [x, y, h] of [
            [6, 34, 15],
            [17, 29, 14],
            [30, 29, 15],
            [38, 35, 17],
            [12, 43, 17],
            [27, 44, 16],
        ])
            lukket(
                q,
                `${x},${y} ${x + 1},${y - h} ${x + 5},${y - h - 1} ${x + 6.4},${y}`,
                '#a59a86'
            );
    },
    moelle: (q) => {
        lukket(q, '17,42 20,21 28,21 31,42', '#cbb68b');
        lukket(q, '18.6,21 24,13 29.6,21', '#8c3a2b');
        for (const v of [0.5, 2.07, 3.64, 5.21]) {
            const c = Math.cos(v),
                s = Math.sin(v);
            linje(
                q,
                [
                    [24, 19],
                    [24 + c * 17, 19 + s * 17],
                ],
                1.2
            );
            linje(
                q,
                [
                    [24 + c * 5 - s * 4, 19 + s * 5 + c * 4],
                    [24 + c * 17 - s * 4, 19 + s * 17 + c * 4],
                ],
                0.8
            );
            linje(
                q,
                [
                    [24 + c * 17, 19 + s * 17],
                    [24 + c * 17 - s * 4, 19 + s * 17 + c * 4],
                ],
                0.8
            );
        }
    },
    tre: (q) => {
        lukket(q, '17,42 20,27 28,27 32,42', '#7a5a3c');
        krone(q, 24, 16, 14, '#7f8f45');
        fyll(q, '22,42 21.6,35 24.4,32.6 27,35 27,42', BLEKK);
    },
    bue: (q) => {
        lukket(
            q,
            '6,42 7,20 14,9 24,6 34,9 41,20 42,42 32,42 31,24 24,17 17,24 16,42',
            '#a59a86',
            1.4
        );
        linje(q, '9,30 14,29', 0.8);
        linje(q, '35,26 39,27', 0.8);
    },
    oey: (q) => {
        lukket(q, '6,18 14,14 34,13 42,18 34,27 28,36 23,40 19,31 12,26', '#a59a86', 1.3);
        fyll(q, '6,18 14,14 34,13 42,18 32,21 18,21', '#8c9a50');
        linje(q, '6,18 18,21 32,21 42,18', 1);
        gran(q.g, 21, 17, 13, q.s, 0.6);
        gran(q.g, 30, 16, 9, q.s, 0.6);
        linje(q, '4,44 14,43', 0.8);
        linje(q, '32,44 43,43.6', 0.8);
    },
    vrak: (q) => {
        lukket(q, '4,27 12,40 36,41 45,25 33,30 15,31', '#7a5a3c', 1.4);
        linje(q, '22,31 17,6', 1.6);
        linje(q, '13,14 27,12', 1.1);
        for (const x of [15, 22, 29, 35]) linje(q, `${x},32 ${x + 1},39.5`, 0.8);
        linje(q, '2,44 9,42 16,44 23,42 30,44 37,42 45,44', 1);
    },
    bein: (q) => {
        linje(q, '5,31 14,24 28,22 42,27', 2.2);
        for (let i = 0; i < 6; i++)
            linje(
                q,
                buen(12 + i * 5.4, 34, 3.5, 5.6 + i * 0.06, 6.5, 13 - Math.abs(i - 2.5) * 1.4, 7),
                1.5
            );
        mykform(q.g, pkt('38,26 42,20 47,23 47,31 41,33'), q.farge ? '#efe3c4' : ARK);
        linje(q, buen(43, 26.5, 0, 6.3, 4.6, 5.4, 12), 1.2);
        prikk(q.g, 44, 26, 1.2, q.s);
    },
    skrin: (q) => {
        lukket(q, '14,42 14,24 34,24 34,42', '#cbb68b');
        lukket(q, '10,24 24,11 38,24', '#8c3a2b');
        q.g.fillStyle = BLEKK;
        q.g.fillRect(20, 30, 8, 12);
        prikk(q.g, 24, 36, 2.6, '#ffc75a');
    },
    vann: (q) => {
        mykform(q.g, pkt('5,33 11,24 25,21 39,25 44,33 37,41 23,43 10,40'), '#7fa9b2');
        linje(q, buen(24.5, 32, 0, 6.3, 19.5, 10.4, 26), 1.4);
        for (const p of ['14,31 19,29 24,31', '26,36 31,34 36,36', '17,37 21,35.6 24,37'])
            linje(q, p, 0.9);
        for (const p of ['40,24 41,11', '43,26 45,15', '37,23 36,14']) linje(q, p, 1);
    },
    vogn: (q) => {
        lukket(q, '6,30 9,16 34,14 38,28', '#ead7ab', 1.2);
        lukket(q, '5,33 5,28 39,27 39,32', '#7a5a3c', 1.2);
        for (const x of [13, 32]) {
            linje(q, buen(x, 37, 0, 6.3, 6, 6, 18), 1.6);
            linje(q, `${x - 5},37 ${x + 5},37`, 0.8);
            linje(q, `${x},32 ${x},42`, 0.8);
        }
        linje(q, '39,31 47,38', 1.4);
    },
    telt: (q) => {
        lukket(q, '4,41 20,13 36,41', '#c9a65f', 1.3);
        fyll(q, '14,41 20,24 26,41', BLEKK);
        linje(q, '20,13 23,8', 1.2);
        linje(q, '20,13 17,8', 1.2);
        linje(q, '39,42 47,41', 1.3);
        mykform(q.g, pkt('41,41 40,34 44,27 46,35 45,41'), '#e08a3c');
    },
    sopp: (q) => {
        for (const [x, y, k, f] of [
            [17, 42, 1, '#b4402f'],
            [34, 43, 0.72, '#c9803a'],
        ] as const) {
            lukket(
                q,
                `${x - 3 * k},${y} ${x - 2.4 * k},${y - 17 * k} ${x + 2.4 * k},${y - 17 * k} ${x + 3.4 * k},${y}`,
                '#ead7ab'
            );
            mykform(
                q.g,
                pkt('-13,-15 -10,-26 0,-32 10,-26 13,-15 0,-13').map(([a, b]): Punkt => [
                    x + a * k,
                    y + b * k,
                ]),
                q.farge ? f : ARK
            );
            linje(q, buen(x, y - 16 * k, 3.1, 6.35, 13 * k, 15 * k, 14), 1.3);
            linje(
                q,
                [
                    [x - 13 * k, y - 16 * k],
                    [x, y - 14 * k],
                    [x + 13 * k, y - 16 * k],
                ],
                1.1
            );
            for (const [a, b] of [
                [-5, -23],
                [3, -26],
                [6, -19],
            ])
                prikk(q.g, x + a * k, y + b * k, 1.7 * k, '#f3e4c3');
        }
    },
    varde: (q) => {
        for (const p of [
            '8,42 10,34 38,34 40,42',
            '12,34 14,26 34,26 36,34',
            '16,26 18,19 31,19 32,26',
            '20,19 21,13 28,13 29,19',
        ])
            lukket(q, p, '#a59a86');
        linje(q, '24,13 24,4', 1.3);
        lukket(q, '24,4 32,6 24,9', '#c4402f', 0.9);
    },
    bru: (q) => {
        for (const x of [6, 42]) linje(q, `${x},42 ${x},17`, 2.2);
        linje(q, '6,20 15,28 24,30.5 33,28 42,20', 1.2);
        linje(q, '6,31 15,38 24,40 33,38 42,31', 1.9);
        for (const [x, a, b] of [
            [12, 26, 36],
            [18, 29, 39],
            [24, 30, 40],
            [30, 29, 39],
            [36, 26, 36],
        ])
            linje(q, `${x},${a} ${x},${b}`, 0.8);
    },
    krystall: (q) => {
        for (const p of [
            '18,42 14,22 21,7 28,20 27,42',
            '8,42 5,31 10,22 15,31 15,42',
            '30,42 30,27 36,17 42,28 39,42',
        ]) {
            lukket(q, p, '#a9c6cc', 1.2);
            const [, a, b] = p.split(' ');
            const [x, y] = b.split(',').map(Number),
                [x0] = a.split(',').map(Number);
            linje(
                q,
                [
                    [x, y],
                    [x - (x - x0) * 0.15, 41],
                ],
                0.7
            );
        }
    },
    troll: (q) => {
        mykform(
            q.g,
            pkt('6,43 6,26 14,12 26,8 38,16 43,30 42,43 24,45'),
            q.farge ? '#8fa3a8' : ARK
        );
        linje(q, '6,42 6,26 14,12 26,8 38,16 43,30 42,42', 1.5);
        for (const x of [18, 32]) linje(q, `${x - 4},23 ${x + 3},24`, 1.7);
        linje(q, '24,24 22,33 27,34', 1.4);
        linje(q, '15,38 25,40 35,37', 1.2);
    },
    damp: (q) => {
        lukket(q, '10,42 16,33 33,33 39,42', '#7b5a4c');
        for (const [x, h] of [
            [18, 20],
            [25, 27],
            [31, 18],
        ])
            linje(
                q,
                [
                    [x, 32],
                    [x - 3, 32 - h * 0.3],
                    [x + 3, 32 - h * 0.65],
                    [x - 1, 32 - h],
                ],
                1.5,
                q.farge ? '#c4513c' : q.s
            );
    },
    lykt: (q) => {
        linje(q, '24,43 23,14 31,8 36,12', 2.1);
        prikk(q.g, 36, 21, 10, '#ffc75a59');
        lukket(q, '32,16 40,16 41,26 31,26', '#ffd98a', 1.2);
        linje(q, '36,12 36,16', 1);
        linje(q, '16,43 33,43', 1.2);
    },
    blomst: (q) => {
        for (let i = 0; i < 9; i++) {
            const v = (i / 9) * 6.283,
                x = 24 + Math.cos(v) * 17,
                y = 29 + Math.sin(v) * 11;
            linje(
                q,
                [
                    [x, y + 6],
                    [x, y],
                ],
                0.9,
                q.farge ? '#5d713f' : q.s
            );
            prikk(q.g, x, y, 3.2, q.farge ? ['#c4513c', '#d9a441', '#b07fa6'][i % 3] : ARK);
            linje(q, buen(x, y, 0, 6.3, 3.2, 3.2, 8), 0.7);
        }
    },
};
/* ---------- det som bor i havet: 110 ganger 64 ---------- */
export type Pynt = 'orm' | 'skute' | 'hval';
export const PYNTMAAL = [110, 64] as const;
const bolger = (q: Penn, y: number, x0: number, x1: number) => {
    for (let x = x0; x < x1; x += 11) linje(q, buen(x, y, 3.4, 6, 6, 4, 6), 0.9);
};
const PYNTEN: Record<Pynt, (q: Penn) => void> = {
    orm: (q) => {
        // Hodet, og tre bukter som kommer opp av vannet.
        linje(q, '16,52 13,38 15,24 22,16 31,15 37,19 30,22 25,25 24,36 28,52', 1.6);
        linje(q, '22,16 19,9 25,13 28,7 31,15', 1.2);
        linje(q, '31,18.6 32,18.8', 2.4);
        linje(q, '37,19 43,17 41,21 45,22', 1);
        for (const [x, r] of [
            [49, 13],
            [74, 10],
            [94, 7],
        ]) {
            linje(q, buen(x, 53, 3.14, 6.28, r, r * 1.7, 12), 1.6);
            linje(q, buen(x, 54, 3.3, 6.12, r * 0.52, r * 0.95, 8), 1.1);
            for (let i = 1; i < 5; i++) {
                const v = 3.14 + (i / 5) * 3.14;
                linje(
                    q,
                    [
                        [x + Math.cos(v) * r, 53 + Math.sin(v) * r * 1.7],
                        [x + Math.cos(v) * (r + 4), 53 + Math.sin(v) * (r * 1.7 + 4)],
                    ],
                    1
                );
            }
        }
        bolger(q, 57, 8, 106);
    },
    skute: (q) => {
        linje(q, '22,42 30,52 74,52 86,38 80,41 28,43 22,42', 1.5);
        linje(q, '22,42 17,30 21,27', 1.5);
        linje(q, '86,38 91,28 88,25', 1.5);
        linje(q, '54,42 54,7', 1.6);
        linje(q, '34,13 74,13', 1.3);
        linje(q, '35,14 31,24 35,35', 1.2);
        linje(q, '73,14 78,24 73,35', 1.2);
        linje(q, '35,35 46,38 62,38 73,35', 1.2);
        for (const x of [42, 50, 58, 66]) linje(q, `${x},14 ${x - 1},25 ${x},36`, 0.8);
        for (const x of [36, 45, 54, 63, 72]) linje(q, buen(x, 46, 0, 6.3, 3.3, 3.3, 9), 0.9);
        bolger(q, 58, 14, 100);
    },
    hval: (q) => {
        linje(q, '12,50 18,36 34,27 56,26 74,34 86,46', 1.6);
        linje(q, '86,46 92,34 88,24 95,28 102,22 101,32 94,42 92,51', 1.4);
        linje(q, '27,41 28,41.4', 2.6);
        linje(q, '13,48 24,48 34,45', 1);
        for (const p of ['40,25 38,14 31,10', '41,25 42,12 49,8', '40.5,25 40,8']) linje(q, p, 1.1);
        for (let i = 0; i < 5; i++)
            linje(q, `${46 + i * 6},${50 - i} ${50 + i * 6},${43 - i}`, 0.7);
        bolger(q, 55, 8, 100);
    },
};
const pynten = new Map<Pynt, HTMLCanvasElement>();
export const pynt = (n: Pynt) => {
    let c = pynten.get(n);
    if (!c) {
        nyPenn(n.length * 13);
        c = lerret(
            PYNTMAAL[0],
            PYNTMAAL[1],
            (g) => PYNTEN[n]({ g, s: BLYANT, w: 1, farge: false }),
            2.6
        );
        pynten.set(n, c);
    }
    return c;
};
const SKALA = 2.6;
/** Landskapet ligger på ett stort ark, så nettleseren bare har ett bilde å holde styr på. */
let atlas: CanvasRenderingContext2D | null = null;
const lagt = new Set<number>(),
    RUTEB = Math.ceil(NATURMAAL[0] * SKALA),
    RUTEH = Math.ceil(NATURMAAL[1] * SKALA);
/** Tegner fra arket: hvilken tegning, hvor den skal stå, og hvor stor den er. */
export const tegnNatur = (
    til: CanvasRenderingContext2D,
    n: Natur,
    v: number,
    sett: boolean,
    x: number,
    y: number,
    s: number
) => {
    const kol = v + (sett ? UTGAVER : 0),
        rad = NATURSLAG.indexOf(n),
        k = rad * 10 + kol;
    if (!atlas) {
        const c = document.createElement('canvas');
        c.width = RUTEB * UTGAVER * 2;
        c.height = RUTEH * NATURSLAG.length;
        atlas = c.getContext('2d')!;
        atlas.lineCap = atlas.lineJoin = 'round';
    }
    if (!lagt.has(k)) {
        lagt.add(k);
        nyPenn(rad * 97 + v * 31 + 5);
        atlas.save();
        atlas.beginPath();
        atlas.rect(kol * RUTEB, rad * RUTEH, RUTEB, RUTEH);
        atlas.clip();
        atlas.translate(kol * RUTEB, rad * RUTEH);
        atlas.scale(SKALA, SKALA);
        NATUR[n]({ g: atlas, s: sett ? BLEKK : BLYANT, w: sett ? 1 : 0.95, farge: sett }, v);
        atlas.restore();
    }
    const [B, H, bunn] = NATURMAAL;
    til.drawImage(
        atlas.canvas,
        kol * RUTEB,
        rad * RUTEH,
        RUTEB,
        RUTEH,
        x - (B / 2) * s,
        y - bunn * s,
        B * s,
        H * s
    );
};
const stedene = new Map<Merke, HTMLCanvasElement>();
export const merke = (n: Merke) => {
    let c = stedene.get(n);
    if (!c) {
        nyPenn(n.length * 41 + n.charCodeAt(0));
        c = lerret(
            MERKEMAAL[0],
            MERKEMAAL[1],
            (g) => MERKENE[n]({ g, s: BLEKK, w: 1.1, farge: true }),
            SKALA
        );
        stedene.set(n, c);
    }
    return c;
};
/** Alt som skal tegnes på forhånd, én liten jobb om gangen. */
export const forberedelser = function* () {
    const tom = lerret(1, 1, () => {}).getContext('2d')!;
    for (const sett of [false, true])
        for (const n of NATURSLAG)
            for (let v = 0; v < UTGAVER; v++) {
                tegnNatur(tom, n, v, sett, 0, 0, 0.02);
                yield;
            }
    for (const n of Object.keys(PYNTEN) as Pynt[]) {
        pynt(n);
        yield;
    }
    for (const n of Object.keys(MERKENE) as Merke[]) {
        merke(n);
        yield;
    }
};
