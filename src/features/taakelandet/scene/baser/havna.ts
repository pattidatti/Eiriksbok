// Havna: en rekke sjøboder med gavlen mot kaia, et stripete fyr og en kran. Boden på torget har en båt til tak,
// smia og ovnen står i åpne naust, og båtbyggeren holder på med et nytt skrog.

import { GLO, fro, ny, tilf, type Bygg } from '../bygg';
import { ball, dreid, ring, slange, stang, toy } from '../former';
import { K, TAKENE, dor, lanterne, tak, vindu } from '../hus';
import { Tegner, antall, en, skrog, utenMose, type Modell } from './deler';

const HVIT = '#f3ede0',
    TRE = '#8f7355',
    MORK = '#5a4636',
    TAU = '#cdb084',
    PLANK = ['#b39a78', '#a58c6b', '#c0a783', '#98805f'],
    FISK = ['#b9c7cf', '#9fb2bd', '#cdd6d8'];
type Bodvalg = {
    br: number;
    d: number;
    h: number;
    f: string;
    f2: string;
    tak: keyof typeof TAKENE;
    aapen?: boolean;
    hoyt?: boolean;
};
/** Bordkledde vegger med gavlen fram. Er boden åpen, mangler forveggen. */
const bodkropp = (b: Bygg, o: Bodvalg) => {
    const { br, d, h, f, f2 } = o,
        th = br * 0.72;
    b.boks(br + 0.3, 0.5, d + 0.3, '#8d8896', 0, -0.05, 0);
    if (o.aapen) {
        b.boks(br, h, 0.2, f, 0, h / 2, -d / 2 + 0.1);
        for (const s of [-1, 1]) b.boks(0.2, h, d, f, s * (br / 2 - 0.1), h / 2, 0);
        b.boks(br, 0.3, 0.3, HVIT, 0, h, d / 2 - 0.1);
    } else b.boks(br, h, d, f, 0, h / 2, 0);
    b.gavl(d, br, th, f2, 0, h - 0.02, 0, Math.PI / 2);
    if (K.fin) {
        for (let i = 0; i < br / 0.36; i++) {
            const x = -br / 2 + 0.18 + i * 0.36,
                t = h + th * (1 - Math.abs(x) / (br / 2)) - 0.1,
                y0 = o.aapen ? h : 0.2;
            b.boks(0.07, t - y0, 0.05, i % 2 ? f : f2, x, (t + y0) / 2, d / 2 + 0.02);
        }
        for (const s of [-1, 1])
            for (let i = 0; i < d / 0.45; i++)
                b.boks(
                    0.05,
                    h,
                    0.07,
                    i % 2 ? f : f2,
                    s * (br / 2 + 0.01),
                    h / 2,
                    -d / 2 + 0.2 + i * 0.45
                );
    }
    for (const s of [-1, 1])
        for (const e of [-1, 1])
            b.boks(0.24, h, 0.24, HVIT, s * (br / 2 - 0.05), h / 2, e * (d / 2 - 0.03));
    tak(b, {
        l: d + 0.9,
        b: br + 1,
        h: th + 0.35,
        y: h - 0.12,
        f: TAKENE[o.tak],
        ry: Math.PI / 2,
        svai: 0.1,
    });
    // Hvite vindskier, og bjelken varene heises opp med.
    for (const s of [-1, 1])
        stang(
            b,
            [0, h + th + 0.25, d / 2 + 0.5],
            [s * (br / 2 + 0.45), h - 0.1, d / 2 + 0.5],
            0.11,
            0.11,
            HVIT,
            4
        );
    return th;
};
const bod = (nr: number, o: Bodvalg, ut: (b: Bygg, z: number) => void) => () => {
    fro(720 + nr);
    const b = ny(),
        th = bodkropp(b, o),
        z = o.d / 2 + 0.06,
        t = o.h + th * 0.62;
    if (!o.aapen) {
        stang(b, [0, t + 0.2, z - 0.4], [0, t + 0.3, z + 1.5], 0.11, 0.09, MORK, 5);
        if (K.fin) {
            slange(
                b,
                [
                    [0, t + 0.2, z + 1.35],
                    [0.02, t - 1, z + 1.35],
                    [0, t - 1.9, z + 1.35],
                ],
                0.03,
                0.03,
                TAU,
                4,
                4
            );
            if (nr % 2) b.ror(0.28, 0.28, 0.62, 9, TRE, 0, t - 2.2, z + 1.35);
            else b.boks(0.6, 0.5, 0.6, PLANK[0], 0, t - 2.15, z + 1.35);
        }
        b.boks(0.95, 1.15, 0.1, HVIT, 0, o.h + 0.75, z).boks(
            0.78,
            1,
            0.12,
            MORK,
            0,
            o.h + 0.75,
            z + 0.02
        );
    }
    ut(b, z);
    return b.geo(0.2);
};
const front = (b: Bygg, z: number, x: number, f = '#3f6a78') => {
    dor(b, x, 0.2, z, 0, 1.15, 1.95, f);
    vindu(b, -x * 1.3, 1.6, z, 0, 0.7, 0.85, { skodder: false, kasse: true });
    lanterne(b, x * 0.05, 2.5, z, 0);
};
const fyr = () => {
    fro(730);
    const b = ny(),
        BAND = ['#f3ede0', '#c0432f'];
    for (let i = 0; i < antall(14, 6); i++)
        b.stein(
            0.7 + tilf() * 0.5,
            en(['#8a8594', '#777284', '#9b96a5']),
            Math.sin(i * 0.45 * antall(1, 2)) * 2.6,
            0.1,
            Math.cos(i * 0.45 * antall(1, 2)) * 2.6,
            tilf() * 3,
            i
        );
    for (let i = 0; i < 6; i++) {
        const r = (k: number) => 2.05 - k * 0.15;
        dreid(
            b,
            [
                [r(i), 0],
                [r(i + 1), 1.75],
            ],
            antall(18, 8),
            BAND[i % 2],
            0,
            0.3 + i * 1.75,
            0
        );
    }
    const y = 10.8;
    dreid(
        b,
        [
            [1.1, -0.5],
            [1.9, 0],
            [1.9, 0.18],
            [0, 0.18],
        ],
        antall(16, 8),
        '#4b4a58',
        0,
        y,
        0
    );
    ring(b, 1.8, 0.05, '#3d3c4a', Math.PI * 2, antall(18, 8), 0, y + 1.05, 0, Math.PI / 2);
    for (let i = 0; i < antall(12, 6); i++) {
        const a = (i / antall(12, 6)) * 6.283;
        stang(
            b,
            [Math.sin(a) * 1.8, y + 0.1, Math.cos(a) * 1.8],
            [Math.sin(a) * 1.8, y + 1.05, Math.cos(a) * 1.8],
            0.03,
            0.03,
            '#3d3c4a',
            3
        );
    }
    dreid(
        b,
        [
            [0.85, 0],
            [0.85, 1.7],
        ],
        8,
        GLO,
        0,
        y + 0.2,
        0
    );
    for (let i = 0; i < antall(8, 4); i++) {
        const a = (i / antall(8, 4)) * 6.283;
        stang(
            b,
            [Math.sin(a) * 0.88, y + 0.1, Math.cos(a) * 0.88],
            [Math.sin(a) * 0.88, y + 1.95, Math.cos(a) * 0.88],
            0.06,
            0.06,
            '#3d3c4a',
            4
        );
    }
    dreid(
        b,
        [
            [1.25, 0],
            [0.9, 0.5],
            [0.25, 1],
            [0.12, 1.5],
            [0, 1.6],
        ],
        antall(12, 7),
        '#a33a2b',
        0,
        y + 1.9,
        0
    );
    dor(b, 0, 0.35, 2.02, 0, 1, 1.9, '#3f6a78');
    for (const [h, a] of [
        [4.2, 0.2],
        [7.4, -0.3],
        [6, 2.8],
    ] as const)
        vindu(
            b,
            Math.sin(a) * (2.05 - h * 0.086),
            h,
            Math.cos(a) * (2.05 - h * 0.086),
            a,
            0.5,
            0.8,
            { skodder: false }
        );
    return utenMose(b, 0.2);
};
const kran = () => {
    fro(731);
    const b = ny();
    b.boks(2.6, 0.5, 2.6, '#8d8896', 0, 0.1, 0);
    stang(b, [0, 0.2, 0], [0, 6.4, 0], 0.3, 0.22, TRE, antall(8, 5));
    stang(b, [0, 5.8, 0], [0, 7.2, 4], 0.2, 0.13, TRE, 6);
    stang(b, [0, 3.2, 0], [0, 6.6, 2.5], 0.14, 0.12, MORK, 5);
    ring(b, 0.95, 0.09, MORK, Math.PI * 2, antall(14, 7), 0.45, 1.6, 0, 0, Math.PI / 2);
    for (let i = 0; i < antall(8, 3); i++) {
        const a = (i / antall(8, 3)) * Math.PI;
        stang(
            b,
            [0.45, 1.6 + Math.sin(a), Math.cos(a)],
            [0.45, 1.6 - Math.sin(a), -Math.cos(a)],
            0.05,
            0.05,
            TRE,
            4
        );
    }
    slange(
        b,
        [
            [0.4, 2.4, 0],
            [0.1, 6.6, 0.4],
            [0, 7.2, 3.9],
        ],
        0.035,
        0.035,
        TAU,
        6,
        4
    );
    stang(b, [0, 7.1, 3.9], [0, 2.6, 3.9], 0.035, 0.035, TAU, 4);
    // Et nett fullt av tønner er på vei opp.
    for (const [x, y, z] of [
        [-0.35, 1.9, 3.7],
        [0.35, 1.9, 3.7],
        [0, 1.9, 4.3],
        [0, 2.4, 3.9],
    ])
        b.ror(0.27, 0.27, 0.6, 8, en(PLANK), x, y, z, 0.3, x);
    for (const a of [0, 1.57, 3.14, 4.71])
        slange(
            b,
            [
                [0, 2.9, 3.9],
                [Math.sin(a) * 0.7, 2.2, 3.9 + Math.cos(a) * 0.7],
                [0, 1.4, 3.9],
            ],
            0.03,
            0.03,
            TAU,
            5,
            3
        );
    return b.geo(0.22);
};
/** Boden: to stolper bærer en båt med bunnen i været, og disken er full av fisk på is. */
const baattak = () => {
    fro(732);
    const b = ny(),
        sk = ny();
    skrog(
        sk,
        6.2,
        3,
        1.15,
        (_, y) => (y > 0.95 ? '#7c3b30' : y > 0.42 ? '#3f7f94' : y > 0.2 ? HVIT : '#2f6072'),
        '#8a6e52',
        true
    );
    stang(sk, [0, 1.13, -2.6], [0, 1.13, 2.6], 0.09, 0.09, '#6a352c', 4);
    b.del(sk, 0, 2.75, 0, Math.PI / 2);
    for (const x of [-2, 2])
        for (const z of [-0.9, 0.9]) stang(b, [x, -0.1, z], [x, 3, z * 0.95], 0.13, 0.11, TRE, 6);
    for (const z of [-0.9, 0.9]) stang(b, [-2.4, 2.85, z], [2.4, 2.85, z], 0.1, 0.1, MORK, 5);
    b.boks(3.9, 0.9, 0.9, '#3f7f94', 0, 0.45, 0.75).boks(4.2, 0.12, 1.15, PLANK[2], 0, 0.95, 0.75);
    for (let i = 0; i < antall(4, 2); i++) {
        const x = K.fin ? -1.5 + i : -0.8 + i * 1.6;
        b.boks(0.85, 0.24, 0.8, PLANK[i], x, 1.12, 0.75).boks(
            0.75,
            0.1,
            0.7,
            '#e6f1f6',
            x,
            1.24,
            0.75
        );
        for (let k = 0; k < antall(4, 0); k++)
            ball(
                b,
                0.13,
                en(i === 2 ? ['#e08a6a', '#d6785a'] : FISK),
                x - 0.24 + k * 0.16,
                1.33,
                0.75,
                0,
                0.2 * (k - 2),
                0,
                [0.55, 0.5, 2.3],
                1
            );
    }
    for (const x of [-1.9, 1.9]) {
        slange(
            b,
            [
                [x, 2.8, 1],
                [x * 1.12, 2.3, 1.15],
                [x * 1.04, 1.7, 1.1],
            ],
            0.03,
            0.03,
            TAU,
            5,
            4
        );
        ball(b, 0.19, x > 0 ? '#d8703a' : '#e8c25a', x * 1.04, 1.6, 1.1);
    }
    lanterne(b, 0, 2.65, 0.95, 0);
    return utenMose(b, 0.22);
};
const hjell = () => {
    fro(733);
    const b = ny();
    for (const x of [-2.6, 0, 2.6])
        for (const s of [-1, 1])
            stang(b, [x, -0.1, s * 1.3], [x, 3.6, -s * 0.25], 0.1, 0.08, TRE, 5);
    for (const [y, z] of [
        [3.3, 0],
        [2.2, 0.55],
        [2.2, -0.55],
    ]) {
        stang(b, [-3.1, y, z], [3.1, y, z], 0.07, 0.07, MORK, 5);
        for (let i = 0; i < antall(13, 5); i++) {
            const x = -2.8 + (i * 5.6) / antall(12, 4);
            ball(
                b,
                0.19,
                en(['#d9c9a2', '#cbb98e', '#e3d6b4']),
                x,
                y - 0.48,
                z,
                0,
                0,
                (i % 3) * 0.08,
                [0.85, 2.3, 0.4],
                0
            );
            if (K.fin) b.kjegle(0.14, 0.26, 3, '#b9a67c', x, y - 0.98, z);
        }
    }
    return b.geo(0.22);
};
/** Skroget båtbyggeren holder på med: kjøl, spanter, og bord et stykke opp. */
const nybygg = () => {
    fro(734);
    const b = ny(),
        sk = ny();
    skrog(
        sk,
        6.6,
        2.4,
        1,
        (_, y) => (Math.floor((y + 1.5) / 0.22) % 2 ? '#c89d68' : '#d8b07a'),
        '#a97f51'
    );
    b.del(sk, 0, 1.65, 0, Math.PI / 2);
    for (let i = 0; i < antall(8, 4); i++) {
        const x = -2.4 + (i * 4.8) / antall(7, 3),
            w = 1.15 * (1 - Math.abs(x / 3.3) ** 2.4) ** 0.6;
        for (const s of [-1, 1])
            slange(
                b,
                [
                    [x, 0.8, s * w * 0.5],
                    [x, 1.6, s * w],
                    [x, 2.35, s * w * 1.02],
                ],
                0.07,
                0.05,
                '#e2bd86',
                5,
                4
            );
    }
    for (const x of [-2, 2])
        for (const s of [-1, 1]) stang(b, [x, -0.1, s * 1.5], [x, 1.2, s * 0.7], 0.1, 0.1, MORK, 5);
    b.boks(5.4, 0.3, 0.4, MORK, 0, 0.25, 0);
    slange(
        b,
        [
            [3.1, 1.9, 0],
            [3.7, 2.4, 0],
            [3.9, 3.2, 0],
        ],
        0.14,
        0.09,
        '#c89d68',
        5,
        5
    );
    return utenMose(b, 0.22);
};
const jolle = () => {
    fro(735);
    const b = ny();
    skrog(b, 4.2, 1.6, 0.7, (_, y) => (y > -0.2 ? HVIT : '#b8463a'), '#a98a63');
    for (const z of [-0.7, 0.6]) b.boks(1.3, 0.07, 0.3, PLANK[1], 0, -0.12, z);
    const u = ny();
    u.del(b, 0, 0.72, 0);
    for (const s of [-1, 1])
        stang(u, [s * 0.4, 0.75, -1.4], [s * 0.35, 0.85, 1.7], 0.035, 0.05, PLANK[2], 4);
    return utenMose(u, 0.24);
};
/** Kaia av planker, med påler og tauverk langs kanten. */
const kai = () => {
    fro(736);
    const b = ny(),
        n = antall(26, 1);
    for (let i = 0; i < n; i++)
        b.boks(
            30 / n - 0.05,
            0.16,
            5.4,
            PLANK[i % 4],
            -15 + ((i + 0.5) * 30) / n,
            0.01,
            K.fin ? (tilf() - 0.5) * 0.25 : 0
        );
    for (const x of [-14.6, 14.6]) {
        for (const z of [-2.4, 2.4])
            dreid(
                b,
                [
                    [0.25, 0],
                    [0.22, 0.9],
                    [0.3, 0.95],
                    [0.2, 1.15],
                ],
                antall(8, 5),
                MORK,
                x,
                0,
                z
            );
        slange(
            b,
            [
                [x, 0.85, -2.4],
                [x, 0.5, 0],
                [x, 0.85, 2.4],
            ],
            0.06,
            0.06,
            TAU,
            7,
            4
        );
    }
    return utenMose(b, 0.2);
};
const garn = () => {
    fro(737);
    const b = ny();
    for (const x of [-2.4, 0, 2.4]) stang(b, [x, -0.1, 0], [x, 2.3, 0], 0.09, 0.07, TRE, 5);
    for (let i = 0; i <= antall(14, 6); i++) {
        const u = i / antall(14, 6);
        for (const s of [-1, 1])
            slange(
                b,
                [
                    [-2.4 + u * 4.8, 2.15 - Math.sin(u * 6.28) ** 2 * 0.25, 0],
                    [-2.4 + u * 4.8 + s * 0.5, 1.3, 0.08],
                    [-2.4 + u * 4.8 + s * 0.8, 0.35, 0.2],
                ],
                0.018,
                0.018,
                '#7da39a',
                3,
                3
            );
    }
    for (let i = 0; i < antall(9, 4); i++)
        ball(
            b,
            0.11,
            i % 2 ? '#d8703a' : HVIT,
            -2.2 + (i * 4.4) / antall(8, 3),
            2.12,
            0.05,
            0,
            0,
            0,
            1,
            1
        );
    toy(b, 2, 2, (u, v) => [-0.2 + u * 0.01, 0.1 + v * 0.01, 0], TAU);
    return b.geo(0.2);
};
const lukket = (h: number, br = 4.8, d = 6): Pick<Modell, 'vegger' | 'tak' | 'lykter'> => ({
    vegger: [[0, 0, br / 2 + 0.05, d / 2 + 0.05, h + 1]],
    tak: { l: d + 0.9, b: br + 1, h: br * 0.72 + 0.35, y: h, snudd: true },
    lykter: [[0, 2.5, d / 2 + 0.5]],
});
const ROD = { f: '#a5402f', f2: '#913627' },
    GUL = { f: '#d8a548', f2: '#c69338' },
    KVIT = { f: '#e6dfd0', f2: '#d6cdbb' },
    BLA = { f: '#4f7f94', f2: '#436f83' };
export const modeller: Record<string, Modell> = {
    havn_rod: {
        lag: bod(1, { br: 4.8, d: 6, h: 3.6, ...ROD, tak: 'bla' }, (b, z) => {
            front(b, z, 1.1);
            for (const s of [-1, 1])
                vindu(b, s * 2.42, 1.8, 0.4, (s * Math.PI) / 2, 0.7, 0.8, { skodder: false });
        }),
        ...lukket(3.6),
    },
    havn_gul: {
        lag: bod(2, { br: 4.8, d: 6, h: 4.6, ...GUL, tak: 'rod' }, (b, z) => {
            front(b, z, -1.1, '#7a3a2c');
            for (const x of [-1.3, 1.3]) vindu(b, x, 3.6, z, 0, 0.7, 0.85, { skodder: false });
        }),
        ...lukket(4.6),
    },
    havn_hvit: {
        lag: bod(3, { br: 5.2, d: 6, h: 4.2, ...KVIT, tak: 'bla' }, (b, z) => {
            // Banken: tykk dør med jern, og et anker over.
            dor(b, 0, 0.2, z, 0, 1.6, 2.1, '#3d4a63');
            for (const x of [-1.8, 1.8]) {
                vindu(b, x, 1.7, z, 0, 0.62, 0.9, { skodder: false });
                lanterne(b, x * 0.62, 2.7, z, 0);
            }
            stang(b, [0, 3.2, z + 0.12], [0, 4.4, z + 0.12], 0.07, 0.07, '#3d3c4a', 5);
            ring(b, 0.5, 0.075, '#3d3c4a', Math.PI, 10, 0, 3.7, z + 0.12, 0, 0, Math.PI);
            stang(b, [-0.35, 4.15, z + 0.12], [0.35, 4.15, z + 0.12], 0.05, 0.05, '#3d3c4a', 4);
        }),
        ...lukket(4.2, 5.2),
        lykter: [
            [1.1, 2.7, 3.5],
            [-1.1, 2.7, 3.5],
        ],
    },
    havn_naust: {
        lag: bod(4, { br: 5.8, d: 5.6, h: 3.3, ...ROD, tak: 'gronn', aapen: true }, (b, z) => {
            for (const s of [-1, 1]) lanterne(b, s * 2.75, 2.7, z, 0);
            if (!K.fin) return;
            ring(b, 0.34, 0.09, HVIT, 6.29, 12, -1.5, 2.1, -2.55);
            for (const x of [1.2, 1.6])
                stang(b, [x, 0.3, -2.5], [x + 0.3, 3, -2.55], 0.05, 0.05, PLANK[2], 4);
        }),
        vegger: [
            [0, -2.7, 2.9, 0.15, 3.3],
            [-2.8, 0, 0.15, 2.8, 3.3],
            [2.8, 0, 0.15, 2.8, 3.3],
        ],
        lykter: [
            [2.75, 2.7, 3.2],
            [-2.75, 2.7, 3.2],
        ],
        tak: { l: 6.5, b: 6.8, h: 4.5, y: 3.3, snudd: true },
    },
    havn_naustbla: {
        lag: bod(5, { br: 5.8, d: 5.6, h: 3.3, ...BLA, tak: 'rod', aapen: true }, (b, z) => {
            for (const s of [-1, 1]) lanterne(b, s * 2.75, 2.7, z, 0);
        }),
        vegger: [
            [0, -2.7, 2.9, 0.15, 3.3],
            [-2.8, 0, 0.15, 2.8, 3.3],
            [2.8, 0, 0.15, 2.8, 3.3],
        ],
        lykter: [
            [2.75, 2.7, 3.2],
            [-2.75, 2.7, 3.2],
        ],
        tak: { l: 6.5, b: 6.8, h: 4.5, y: 3.3, snudd: true },
    },
    havn_fyr: { lag: fyr, vegger: [[0, 0, 2.3, 2.3, 10]], lykter: [[0, 11.8, 0]] },
    havn_kran: { lag: kran, vegger: [[0, 0, 1.3, 1.3, 5]] },
    havn_baattak: {
        lag: baattak,
        vegger: [
            [0, 0.75, 2.1, 0.6, 1.2],
            [-2, -0.9, 0.15, 0.15, 3],
            [2, -0.9, 0.15, 0.15, 3],
        ],
        lykter: [[0, 2.6, 1.4]],
    },
    havn_hjell: { lag: hjell, vegger: [[0, 0, 2.9, 1, 3.2]] },
    havn_nybygg: { lag: nybygg, vegger: [[0, 0, 3.4, 1.3, 2.2]] },
    havn_jolle: { lag: jolle, vegger: [[0, 0, 0.8, 2.1, 0.8]] },
    havn_kai: { lag: kai },
    havn_garn: { lag: garn, vegger: [[0, 0, 2.5, 0.25, 2.2]] },
};
export const tegn = (t: Tegner) => {
    const N = Math.PI;
    t.baal(0, 1, [0.2, 1.9, -1.9]);
    // Rekka langs kaia, med gavlene mot plassen.
    t.bygg('havn_kai', -0.5, 14.4, 0);
    t.bygg('havn_rod', -13.2, 20, N);
    t.bygg('havn_gul', -7.7, 20, N);
    t.bygg('havn_hvit', -2, 20, N);
    const smie = t.bygg('havn_naust', 4.6, 20, N),
        ovn = t.bygg('havn_naustbla', 11.6, 20, N);
    t.bruk('bank', -2, 16.9, N, {
        innebygd: true,
        fram: 2,
        folk: [2, 0.7],
        skilt: ['tak', 0, 0.45, 5.6],
    });
    t.bruk('smie', ...smie(-0.5, -1), N, { fram: 2.2, skilt: ['tak', 0.5, 4.5, 4.3] });
    t.bruk('ovn', ...ovn(-0.4, -1), N, {
        fram: 2.6,
        folk: [2, 0.4],
        skilt: ['tak', 0.4, 4.5, 4.3],
    });
    t.bygg('havn_fyr', -21, 16.5, 2.2);
    t.bygg('havn_kran', 18, 13.5, -0.5);
    const mr = t.mot(6, -10);
    t.bygg('havn_baattak', 6, -10, mr);
    t.bruk('marked', 6, -10, mr, { fram: 2.7, folk: [0, -0.45], skilt: ['mast', 0, 0, 4.8] });
    t.bruk('skyss', 16, -8, -1, { folk: [-2.7, 0.8], skilt: ['stolpe', 3, 0, 3.3, 1] });
    t.bruk('tavle', -9.5, -3, 1.3, { folk: [2.4, 0.4], skilt: ['mast', 0, 0, 4.7] });
    t.bruk('gryte', -10, -11, 0.75, { folk: [-1.5, 0.2], skilt: ['stolpe', 1.9, -1.5, 3.3, -1] });
    t.sett('langbord', -15, -9.5, 0.9);
    t.folk('sitte', -15.65, -10, 0.9);
    t.bygg('havn_nybygg', -19.5, 1.2 - 3.5, 0.15);
    t.bruk('arbeidsbenk', 15.5, 5.5, -1.7, {
        folk: [-2.1, 0.3],
        skilt: ['stolpe', 2.2, -0.3, 3.3, -1],
    });
    for (const [m, x, z, r] of (
        [
            ['havn_gul', 14, -19, -0.5],
            ['havn_rod', -17, -19, 0.7],
            ['havn_hvit', 3, -24, 0],
            ['havn_rod', 24, -12, -1.1],
            ['havn_gul', -26, -9, 1.2],
            ['havn_rod', 25, 7, -1.7],
            ['havn_hvit', 20.5, 22, -2.5],
        ] as const
    ).slice(0, 2 + t.hus * 2)) {
        t.bygg(m, x, z, r);
        t.ut.piper.push([t.s.x + x, t.y(x, z) + 8, t.s.z + z]);
    }
    t.bygg('havn_hjell', 22, 1.5 + 13, 1.2);
    t.bygg('havn_hjell', 8.5, -19 + 1, 0.1);
    t.bygg('havn_garn', -10.5, -17.5, 0.4);
    t.bygg('havn_jolle', -15.5, 9.5, 1.9);
    t.bygg('havn_jolle', 20.5, 7.5, 0.4);
    for (const [m, x, z, r] of [
        ['tonne', 9.8, -9.2, 0],
        ['kasse', 2.4, -12.4, 0.3],
        ['tonne', -10.4, 16.2, 0],
        ['kasse', -4.9, 16.3, 0.2],
        ['tonne', 8.1, 16.6, 0],
        ['sekker', 15.4, 15.6, 0.4],
    ] as const)
        t.sett(m, x, z, r);
    for (const [x, z] of [
        [-13.5, 11.9],
        [1.3, 11.9],
        [14.8, 11.7],
        [10.5, -6.5],
        [-6.5, -8],
    ])
        t.lykt(x, z);
    t.flagg(8, 8.5, ['#3f7fa8', '#fff4dc']);
    // Mot sjøen er det åpent. Mot land står et lavt gjerde.
    t.gjerde('gjerde', 32, 3.1, 3.4, (a) => Math.cos(a) < 0.35);
};
