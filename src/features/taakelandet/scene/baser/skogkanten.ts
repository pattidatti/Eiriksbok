// Skogkanten: tømmerhoggernes sted. Alt er laftet av hele stokker, med gress på taket. Den store hallen har
// dragehoder i gavlene, banken er et stabbur på stolper, og ved saga ligger en kjempestokk.

import { GLO, fro, ny, tilf, type Bygg } from '../bygg';
import { ball, dreid, ring, slange, stang, toy } from '../former';
import { K, dor, lanterne, vindu, type V3 } from '../hus';
import { STOKK, Tegner, antall, en, laft, skraatak, type Modell } from './deler';

const BORD = '#7a5233',
    MORK = '#4f3625',
    BARK = '#5d4634',
    GRESS = ['#6f9a45', '#5f8a3c', '#83ab52'],
    VED = '#d9b27c';
/** Et tak av never og torv, med strå og blomster. */
const torvtak = (
    b: Bygg,
    o: { l: number; b: number; h: number; y: number; x?: number; z?: number; ry?: number }
) =>
    skraatak(
        b,
        {
            ...o,
            lag: [
                [0.16, MORK, 0],
                [0.34, GRESS[1], 0.12],
            ],
        },
        (d, p) => {
            for (const e of [-1, 1])
                for (const s of [-1, 1]) {
                    const a = p(e * (o.l / 2 + 0.05), -0.02, s),
                        c = p(e * (o.l / 2 + 0.05), 1.06, s);
                    stang(
                        d,
                        [a[0], a[1] - 0.2, a[2]],
                        [c[0], c[1] - 0.2, c[2]],
                        0.16,
                        0.16,
                        BORD,
                        4
                    );
                }
            for (let i = 0; i < antall(Math.round(o.l * o.b * 0.9), 0); i++) {
                const q = p((tilf() - 0.5) * (o.l - 0.5), tilf() * 0.96, tilf() < 0.5 ? -1 : 1),
                    h = 0.16 + tilf() * 0.24;
                d.kjegle(
                    0.09 + tilf() * 0.08,
                    h,
                    3,
                    en(GRESS),
                    q[0],
                    q[1] + h / 2 - 0.05,
                    q[2],
                    tilf() * 0.4,
                    tilf() * 6
                );
                if (i % 9 === 0)
                    ball(d, 0.07, en(['#f4f0ff', '#ffd35e']), q[0], q[1] + h, q[2], 0, 0, 0, 1, 0);
            }
        }
    );
/** Et dragehode som strekker seg ut fra mønet, langs x. */
const drage = (b: Bygg, x: number, y: number, s: 1 | -1, st = 1) => {
    const p = (a: number, h: number): V3 => [x + s * a * st, y + h * st, 0];
    slange(
        b,
        [p(-0.4, -0.1), p(0.5, 0.35), p(0.75, 1.1), p(1.35, 1.35)],
        0.24 * st,
        0.15 * st,
        BORD,
        7,
        6
    );
    if (!K.fin) return;
    slange(b, [p(1.2, 1.38), p(1.7, 1.42), p(2, 1.2)], 0.17 * st, 0.06 * st, BORD, 4, 6);
    slange(b, [p(1.2, 1.25), p(1.6, 1.12), p(1.85, 0.98)], 0.1 * st, 0.04 * st, MORK, 4, 5);
    for (const e of [-1, 1]) {
        slange(
            b,
            [p(1.15, 1.45), p(0.85, 1.8), p(0.5, 1.85)].map(
                ([a, h, z]) => [a, h, z + e * 0.1 * st] as V3
            ),
            0.07 * st,
            0.015,
            VED,
            4,
            4
        );
        ball(
            b,
            0.05 * st,
            '#ffcf5a',
            x + s * 1.4 * st,
            y + 1.47 * st,
            e * 0.14 * st,
            0,
            0,
            0,
            1,
            0
        );
    }
};
const skjold = (b: Bygg, x: number, y: number, z: number, f: string, g: string) => {
    dreid(
        b,
        [
            [0.46, 0],
            [0.42, 0.05],
            [0, 0.12],
        ],
        12,
        (a, h) => ((a - x) * (h - y) > 0 ? f : g),
        x,
        y,
        z,
        Math.PI / 2
    );
    ball(b, 0.11, '#b9b3c4', x, y, z + 0.12, 0, 0, 0, 1, 0);
};
const hall = () => {
    fro(701);
    const b = ny(),
        l = 12.5,
        br = 6.2;
    b.boks(l + 0.9, 0.5, br + 0.9, '#8a8494', 0, 0.1, 0);
    laft(b, l, br, 3, 0.3);
    b.gavl(l - 0.1, br, 3.7, BORD, 0, 3.25, 0);
    torvtak(b, { l: l + 1.8, b: br + 2.2, h: 4.4, y: 2.75 });
    for (const s of [-1, 1] as const) drage(b, s * (l / 2 + 0.7), 7.3, s, 1.15);
    // Svalgangen foran døra, med sitt eget tak.
    b.boks(4.4, 0.34, 3, '#a8957a', 0, 0.17, br / 2 + 1.3);
    for (const s of [-1, 1]) {
        dreid(
            b,
            [
                [0.3, 0],
                [0.2, 0.3],
                [0.3, 1.2],
                [0.2, 2.2],
                [0.28, 2.8],
            ],
            antall(9, 5),
            STOKK[2],
            s * 1.8,
            0.3,
            br / 2 + 2.4
        );
        skjold(b, s * 3.1, 2, br / 2 + 0.28, ['#b8463a', '#3f7a48'][(s + 1) / 2], '#efe0bd');
        skjold(b, s * 4.9, 2, br / 2 + 0.28, ['#ffcf5a', '#3f6fa8'][(s + 1) / 2], '#efe0bd');
        vindu(b, s * (l / 2 + 0.2), 2, 0, (s * Math.PI) / 2, 0.8, 0.9, { skodder: false });
        vindu(b, s * 4, 1.9, -br / 2 - 0.2, Math.PI, 0.8, 0.8, { skodder: false });
        lanterne(b, s * 1.35, 2.4, br / 2 + 0.2, 0);
    }
    b.gavl(3, 4, 2.1, BORD, 0, 3.05, br / 2 + 0.9, Math.PI / 2);
    torvtak(b, { l: 4.2, b: 5, h: 2.6, y: 2.75, z: br / 2 + 0.8, ry: Math.PI / 2 });
    dor(b, 0, 0.3, br / 2 + 0.2, 0, 1.7, 2.2, '#8a4a32');
    // Et stort gevir over inngangen.
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [0, 3.6, br / 2 + 2.6],
                [s * 0.7, 3.8, br / 2 + 2.8],
                [s * 1, 4.6, br / 2 + 2.7],
            ],
            0.09,
            0.03,
            '#efe3cb',
            6,
            5
        );
        if (K.fin)
            for (const t of [0.45, 0.8])
                stang(
                    b,
                    [s * t, 3.8, br / 2 + 2.75],
                    [s * (t + 0.05), 4.4, br / 2 + 2.9],
                    0.05,
                    0.015,
                    '#efe3cb',
                    4
                );
    }
    b.boks(0.9, 3.4, 0.9, '#8f8a9e', 3.4, 6.2, -1.2).boks(1.1, 0.2, 1.1, '#7f7a8e', 3.4, 7.9, -1.2);
    return b.geo(0.22);
};
const stabbur = () => {
    fro(702);
    const b = ny();
    for (const x of [-1.5, 1.5])
        for (const z of [-1.5, 1.5]) {
            b.stein(0.5, '#8f8a9e', x, 0.1, z);
            dreid(
                b,
                [
                    [0.3, 0],
                    [0.2, 0.75],
                    [0.5, 0.8],
                    [0.5, 0.95],
                ],
                antall(8, 5),
                STOKK[0],
                x,
                0.2,
                z
            );
        }
    b.boks(4.3, 0.24, 4.3, BORD, 0, 1.2, 0);
    laft(b, 3.6, 3.6, 2, 1.3);
    // Loftet stikker ut over, med en svalgang av smale bord.
    b.boks(5, 0.24, 5, BORD, 0, 3.4, 0).boks(4.7, 1.9, 4.7, STOKK[1], 0, 4.4, 0);
    for (const s of K.fin ? [-1, 1] : [])
        for (let i = 0; i < 12; i++) {
            const u = -2.2 + i * 0.4;
            b.boks(0.34, 1.86, 0.08, en(STOKK), u, 4.4, s * 2.38).boks(
                0.08,
                1.86,
                0.34,
                en(STOKK),
                s * 2.38,
                4.4,
                u
            );
        }
    for (const x of [-1.2, 0, 1.2]) {
        b.boks(0.62, 0.75, 0.1, GLO, x, 4.6, 2.4);
        ring(b, 0.34, 0.08, VED, Math.PI, antall(8, 5), x, 4.95, 2.45);
    }
    b.gavl(4.7, 4.7, 2.2, BORD, 0, 5.3, 0, Math.PI / 2);
    torvtak(b, { l: 6, b: 6.3, h: 2.9, y: 4.85, ry: Math.PI / 2 });
    b.boks(1.3, 1.75, 0.16, '#6d4128', 0, 2.25, 1.95);
    for (const y of [1.8, 2.6]) b.boks(1.2, 0.12, 0.06, '#3d374a', 0, y, 2.06);
    ring(b, 0.16, 0.04, '#ffcf5a', Math.PI * 2, 10, 0.3, 2.2, 2.1);
    for (let i = 0; i < 3; i++)
        b.boks(1.6, 0.18, 0.5, i % 2 ? STOKK[0] : STOKK[2], 0, 0.3 + i * 0.36, 3.2 - i * 0.45);
    return b.geo(0.22);
};
/** Et skur med rygg av stokker og et tak som heller bakover. */
const skur = () => {
    fro(703);
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [s * 2.9, -0.2, 2], [s * 2.8, 3.8, 2], 0.24, 0.2, STOKK[0], antall(9, 5));
        stang(b, [s * 2.85, 2.7, 2], [s * 1.9, 3.75, 2], 0.11, 0.11, STOKK[3], 5);
        for (let i = 0; i < antall(5, 1); i++)
            if (K.fin)
                stang(
                    b,
                    [s * 2.9, 0.25 + i * 0.4, -2.3],
                    [s * 2.9, 0.25 + i * 0.4, 1],
                    0.21,
                    0.21,
                    en(STOKK),
                    7
                );
            else b.boks(0.36, 2, 3.2, STOKK[1], s * 2.9, 1, -0.6);
    }
    for (let i = 0; i < antall(8, 1); i++)
        if (K.fin)
            stang(
                b,
                [-3.3, 0.2 + i * 0.36, -2.3],
                [3.3, 0.2 + i * 0.36, -2.3],
                0.2,
                0.2,
                en(STOKK),
                7
            );
        else b.boks(6.3, 2.8, 0.36, STOKK[1], 0, 1.4, -2.3);
    stang(b, [-3.5, 3.85, 2], [3.5, 3.85, 2], 0.19, 0.19, STOKK[2], 7);
    b.boks(7, 0.14, 5.8, MORK, 0, 3.52, -0.1, -0.2)
        .fas(0.1)
        .boks(6.8, 0.32, 5.6, GRESS[1], 0, 3.74, -0.1, -0.2)
        .fas(0);
    for (let i = 0; i < antall(34, 0); i++) {
        const z = (tilf() - 0.5) * 5.3;
        b.kjegle(0.12, 0.3, 3, en(GRESS), (tilf() - 0.5) * 6.4, 4 + z * 0.2, z - 0.1, 0, i);
    }
    lanterne(b, 2.5, 3.1, 2, 0);
    return b.geo(0.22);
};
/** Boden: en kløyvd kjempestokk som disk, neverduk over, og silke fra skogen på snora. */
const bod = () => {
    fro(704);
    const b = ny();
    // Stokken er flat oppå. Barken synes under.
    stang(b, [-2.2, 0.62, 0.6], [2.2, 0.62, 0.6], 0.5, 0.56, BARK, antall(11, 6));
    b.boks(4.36, 0.12, 1, VED, 0, 1.08, 0.6);
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 2.1, -0.1, -1],
                [s * 2.3, 1.4, -1.1],
                [s * 1.95, 3.1, -0.9],
            ],
            0.17,
            0.12,
            STOKK[0],
            6,
            6
        );
        slange(
            b,
            [
                [s * 2.5, -0.1, 0.8],
                [s * 2.3, 1.6, 0.9],
                [s * 2.3, 3.5, 1.1],
            ],
            0.16,
            0.11,
            STOKK[3],
            6,
            6
        );
    }
    for (let i = 0; i < antall(7, 1); i++)
        b.boks(
            antall(0.78, 5.2),
            0.1,
            3.4,
            i % 2 ? '#a5805a' : '#8f6b48',
            K.fin ? -2.3 + i * 0.77 : 0,
            3.42 + (i % 2) * 0.06,
            0.1,
            -0.16
        );
    stang(b, [-2.3, 2.8, 1], [2.3, 2.8, 1], 0.04, 0.04, '#cdb084', 4);
    // Fargede silkeduker henger bak, så hodet til den som selger synes.
    ['#c95f7a', '#e8c25a', '#5f9a8a', '#7f6fb0'].forEach((f, i) => {
        const x = -1.65 + i * 1.1;
        for (const d of [1, -1])
            toy(
                b,
                4,
                4,
                (u, v) => [
                    x + (d > 0 ? u - 0.5 : 0.5 - u) * 0.9,
                    2.95 - v * 1.7,
                    -1.05 + Math.sin(u * 9 + v * 2) * 0.07 + d * 0.01,
                ],
                f
            );
        if (K.fin) {
            dreid(
                b,
                [
                    [0.1, 0],
                    [0.17, 0.1],
                    [0.17, 0.3],
                    [0.1, 0.4],
                ],
                9,
                f,
                x,
                1.15,
                0.5
            );
            ball(b, 0.14, '#f6f0e4', x + 0.45, 1.25, 0.8, 0, 0, 0, [1, 0.8, 1], 1);
        }
    });
    lanterne(b, -2.25, 2.6, 1, 0);
    return b.geo(0.22);
};
/** Saga: en kjempestokk på bukker, med et sagblad i ramme. */
const sag = () => {
    fro(705);
    const b = ny();
    for (const x of [-3.2, 3.2])
        for (const s of [-1, 1])
            stang(b, [x, 0, s * 1.2], [x, 1.7, -s * 0.35], 0.15, 0.13, STOKK[0], 6);
    stang(b, [-5, 1.75, 0], [4.6, 1.75, 0], 0.72, 0.62, BARK, antall(14, 7));
    for (const [x, r] of [
        [-5.02, 0.66],
        [4.62, 0.56],
    ] as const) {
        dreid(
            b,
            [
                [r, 0],
                [0, 0.03],
            ],
            antall(14, 7),
            VED,
            x,
            1.75,
            0,
            0,
            0,
            x < 0 ? Math.PI / 2 : -Math.PI / 2
        );
        if (K.fin)
            for (const q of [0.25, 0.45])
                ring(
                    b,
                    r * q * 1.8,
                    0.02,
                    '#b98a55',
                    6.29,
                    14,
                    x + Math.sign(x) * 0.04,
                    1.75,
                    0,
                    0,
                    Math.PI / 2
                );
    }
    for (const z of [-1.5, 1.5]) stang(b, [0.4, -0.1, z], [0.4, 4.6, z], 0.17, 0.15, STOKK[2], 6);
    stang(b, [0.4, 4.5, -2], [0.4, 4.5, 2], 0.17, 0.17, STOKK[2], 6);
    stang(b, [0.4, 3.6, -1.1], [0.4, 3.6, 1.1], 0.1, 0.1, BORD, 5);
    b.boks(0.05, 2.4, 0.32, '#c9ced8', 0.4, 2.4, 0);
    // Bord som ligger til tørk, og sagflis.
    for (let i = 0; i < antall(15, 3); i++)
        b.boks(
            4,
            K.fin ? 0.1 : 0.4,
            K.fin ? 0.42 : 1.6,
            i % 2 ? VED : '#c99d66',
            -1.5,
            0.12 + Math.floor(i / 3) * (K.fin ? 0.2 : 0),
            K.fin ? -2.9 + (i % 3) * 0.5 : -2.4
        );
    ball(b, 1, '#e2c391', 0.6, -0.15, 0.3, 0, 0, 0, [1.3, 0.55, 1.1], 1);
    return b.geo(0.24);
};
const hytte = () => {
    fro(706);
    const b = ny();
    b.boks(4.7, 0.4, 4.1, '#8a8494', 0, 0.05, 0);
    laft(b, 4.2, 3.6, 2.2, 0.2);
    b.gavl(4.1, 3.6, 2, BORD, 0, 2.35, 0);
    torvtak(b, { l: 5.4, b: 5, h: 2.7, y: 1.85 });
    dor(b, 0.8, 0.2, 2, 0, 0.95, 1.7, '#8a4a32');
    vindu(b, -0.95, 1.4, 1.98, 0, 0.7, 0.7, { kasse: true });
    vindu(b, -2.3, 1.4, 0, -Math.PI / 2, 0.6, 0.7, { skodder: false });
    vindu(b, 2.3, 1.4, 0, Math.PI / 2, 0.6, 0.7, { skodder: false });
    b.boks(0.7, 2, 0.7, '#8f8a9e', -1.1, 4.4, -0.5);
    return b.geo(0.22);
};
/** Porten: to stokker skåret ut som bjørner, med en hel stokk over. */
const port = () => {
    fro(707);
    const b = ny();
    for (const s of [-1, 1]) {
        const x = s * 3.7;
        dreid(
            b,
            [
                [0.85, -0.2],
                [0.68, 0.5],
                [0.62, 2.2],
                [0.74, 2.7],
                [0.72, 3.5],
                [0.45, 3.9],
            ],
            antall(12, 6),
            STOKK[1],
            x,
            0,
            0
        );
        ball(b, 0.36, STOKK[2], x, 3, 0.62, 0, 0, 0, [1, 0.8, 1.1], 1);
        ball(b, 0.13, '#2f2630', x, 3.1, 1, 0, 0, 0, 1, 0);
        for (const e of [-1, 1]) {
            ball(b, 0.23, STOKK[1], x + e * 0.5, 3.8, 0, 0, 0, 0, [1, 1, 0.6], 1);
            ball(b, 0.08, '#ffcf5a', x + e * 0.28, 3.4, 0.62, 0, 0, 0, 1, 0);
            slange(
                b,
                [
                    [x + e * 0.65, 2.4, 0.2],
                    [x + e * 0.75, 1.7, 0.5],
                    [x + e * 0.3, 1.4, 0.75],
                ],
                0.2,
                0.17,
                STOKK[2],
                5,
                6
            );
        }
        stang(b, [x, 3.8, 0], [x, 5, 0], 0.32, 0.28, STOKK[0], 7);
    }
    stang(b, [-5, 5.1, 0], [5, 5.25, 0], 0.4, 0.34, BARK, antall(10, 6));
    for (const x of [-1.6, 1.6]) {
        stang(b, [x, 5, 0], [x, 4.3, 0], 0.03, 0.03, '#3d374a', 3);
        b.boks(0.34, 0.46, 0.34, GLO, x, 4.1, 0).boks(0.44, 0.08, 0.44, '#3d374a', x, 4.36, 0);
    }
    return b.geo(0.24);
};
const stokker = () => {
    fro(708);
    const b = ny();
    for (const [z, y] of [
        [-1, 0.42],
        [0, 0.42],
        [1, 0.42],
        [-0.5, 1.15],
        [0.5, 1.15],
        [0, 1.88],
    ] as const) {
        const d = (tilf() - 0.5) * 0.5;
        stang(b, [-2.4 + d, y, z], [2.4 + d, y, z], 0.46, 0.42, BARK, antall(9, 5));
        for (const s of [-1, 1])
            dreid(
                b,
                [
                    [0.4, 0],
                    [0, 0.02],
                ],
                antall(9, 5),
                VED,
                s * 2.41 + d,
                y,
                z,
                0,
                0,
                (-s * Math.PI) / 2
            );
    }
    return b.geo(0.26);
};
export const modeller: Record<string, Modell> = {
    skog_hall: {
        lag: hall,
        vegger: [
            [0, 0, 6.5, 3.3, 4.5],
            [-1.8, 5.5, 0.3, 0.3, 3],
            [1.8, 5.5, 0.3, 0.3, 3],
        ],
        lykter: [
            [1.35, 2.4, 3.8],
            [-1.35, 2.4, 3.8],
        ],
        pipe: [3.4, 8.4, -1.2],
        tak: { l: 14, b: 8.6, h: 4.6, y: 3 },
    },
    skog_stabbur: {
        lag: stabbur,
        vegger: [
            [0, 0, 2.1, 2.1, 5.2],
            [0, 2.7, 0.8, 0.7, 1.1],
        ],
        tak: { l: 6, b: 6.4, h: 3, y: 5.2, snudd: true },
    },
    skog_skur: {
        lag: skur,
        vegger: [
            [0, -2.3, 3.2, 0.25, 3],
            [-2.9, -0.6, 0.25, 1.7, 2.2],
            [2.9, -0.6, 0.25, 1.7, 2.2],
            [-2.9, 2, 0.25, 0.25, 3.6],
            [2.9, 2, 0.25, 0.25, 3.6],
        ],
        lykter: [[2.5, 3.1, 2.4]],
    },
    skog_bod: { lag: bod, vegger: [[0, 0.6, 2.3, 0.6, 1.2]], lykter: [[-2.25, 2.6, 1.4]] },
    skog_sag: {
        lag: sag,
        vegger: [
            [-0.2, 0, 5, 0.8, 2.4],
            [-1.5, -2.4, 2, 0.8, 1],
        ],
    },
    skog_hytte: {
        lag: hytte,
        vegger: [[0, 0, 2.3, 2, 3]],
        pipe: [-1.1, 5.7, -0.5],
        tak: { l: 5.4, b: 5.2, h: 2.8, y: 2.2 },
    },
    skog_port: {
        lag: port,
        vegger: [
            [-3.7, 0, 0.8, 0.8, 4.5],
            [3.7, 0, 0.8, 0.8, 4.5],
        ],
        lykter: [
            [1.6, 4, 0],
            [-1.6, 4, 0],
        ],
    },
    skog_stokker: { lag: stokker, vegger: [[0, 0, 2.6, 1.5, 2.2]] },
};
export const tegn = (t: Tegner) => {
    t.baal(0, 0, [2.2, 3.7, -0.2]);
    t.bygg('skog_hall', 6, -17, -0.34);
    t.bygg('skog_stabbur', -8.5, 17, 2.67);
    t.bruk('bank', -6.4, 13, 2.67, {
        innebygd: true,
        fram: 0.9,
        folk: [2, 0.2],
        skilt: ['stolpe', -2.2, -0.6, 3.3, 1],
    });
    const smie = t.bygg('skog_skur', 3.5, 18, Math.PI),
        bord = t.bygg('skog_skur', 11.5, 17, -2.75);
    t.bruk('smie', ...smie(-0.5, -0.8), Math.PI, { skilt: ['tak', 0.5, 3.9, 4.75] });
    t.bruk('ovn', ...bord(-0.4, -0.8), -2.75, {
        fram: 2.6,
        folk: [2.1, 0.4],
        skilt: ['tak', 0.4, 3.9, 4.75],
    });
    t.bygg('skog_bod', 18.5, -1, -Math.PI / 2);
    t.bruk('marked', 18.5, -1, -Math.PI / 2, {
        fram: 2.4,
        folk: [0, -0.5],
        skilt: ['mast', 0, 0.6, 4.6],
    });
    t.bruk('arbeidsbenk', 18, -9.5, -1.1, {
        folk: [-2, 0.3],
        skilt: ['stolpe', 2.2, -0.3, 3.3, -1],
    });
    t.bygg('skog_sag', 24.5, -11, 0.5);
    t.bruk('tavle', -4, -11.5, 0.33, { folk: [-2.4, 0.5], skilt: ['mast', 0, 0, 4.7] });
    t.bruk('gryte', -14, -4.5, 1.26, { folk: [-1.5, 0.2], skilt: ['stolpe', 1.8, -1.6, 3.3, -1] });
    t.sett('langbord', -17.5, -8.5, 0.8);
    t.folk('sitte', -18.1, -9.1, 0.8);
    t.bruk('skyss', -17, 10.5, 1.9, { folk: [2.6, 1], skilt: ['stolpe', -3, 0, 3.3, -1] });
    // Hyttene kommer etter hvert som flere går forbi.
    for (const [x, z, r] of (
        [
            [-20, 18, 2.4],
            [-3, -25, 0.1],
            [21, -21, -0.8],
            [0, 26, 3.1],
            [-25, -4, 1.4],
            [18, 24, -2.4],
            [-12, 25, 2.8],
            [-25, -14, 1.1],
        ] as const
    ).slice(0, 3 + t.hus * 2))
        t.bygg('skog_hytte', x, z, r);
    t.bygg('skog_stokker', 13.5, -21, -0.5);
    t.bygg('skog_stokker', 22, 3.2, 0.5);
    for (const [m, x, z, r] of [
        ['ved', -13.5, 19.5, 0.6],
        ['ved', 7.5, 21, 0],
        ['tonne', 16.2, 19, 0],
        ['tonne', 21, -4.4, 0],
        ['sekker', -18, -13.5, 0.7],
    ] as const)
        t.sett(m, x, z, r);
    for (const [x, z] of [
        [-13, 8],
        [11, -8],
        [10.5, 9.8],
        [-11.5, -6.5],
    ])
        if (t.fri(x, z, 2.6)) t.lykt(x, z);
    const a = t.veier[0];
    t.bygg('skog_port', Math.sin(a) * 28, Math.cos(a) * 28, a);
    t.gjerde('palisade', 31.5, 4, 4.4);
    t.flagg(6.5, 8.8, ['#3f7a48', '#ffcf5a']);
};
