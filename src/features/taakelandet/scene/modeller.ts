// Bruer, inngangen til hula, og alle tingene du kan bære.

import * as T from 'three';
import { GLO, fro, ny, tilf, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';
import { STEIN, STEIN2, STEIN3, TRE, TRE2, TRE3 } from './hus';
import type { Tingen } from '../regler/ting';

/** Buet trebru på steinpilarer, med rekkverk, tau og lykter i endene. Går langs egen z. */
export const bru = (lengde: number) => {
    fro(37);
    const b = ny(),
        n = Math.round(lengde / 0.5),
        y = (z: number) => 0.55 * Math.cos((z / lengde) * Math.PI),
        punkter = (x: number, h: number): [number, number, number][] =>
            [0, 1, 2, 3, 4, 5, 6].map((i) => {
                const z = -lengde / 2 + (lengde / 6) * i;
                return [x, y(z) + h, z];
            });
    for (let i = 0; i < n; i++) {
        const z = -lengde / 2 + (i + 0.5) * (lengde / n);
        b.boks(
            5 + tilf() * 0.35,
            0.15,
            lengde / n - 0.045,
            ['#a87443', '#b98250', '#9a6a3d', '#ae7a48'][Math.floor(tilf() * 4)],
            (tilf() - 0.5) * 0.12,
            y(z) - 0.08,
            z,
            0,
            (tilf() - 0.5) * 0.02
        );
    }
    for (const s of [-1, 1]) {
        slange(b, punkter(s * 2.15, -0.28), 0.17, 0.17, TRE2, 12, 5);
        for (let i = 0; i <= 6; i++) {
            const z = -lengde / 2 + (lengde / 6) * i,
                ende = i === 0 || i === 6;
            b.boks(
                ende ? 0.34 : 0.19,
                ende ? 1.9 : 1.35,
                ende ? 0.34 : 0.19,
                TRE2,
                s * 2.5,
                y(z) + (ende ? 0.6 : 0.42),
                z
            );
            if (ende) {
                b.legg(
                    new T.ConeGeometry(0.3, 0.26, 4),
                    TRE3,
                    s * 2.5,
                    y(z) + 1.68,
                    z,
                    0,
                    Math.PI / 4
                );
                // Lykta henger på innsiden.
                stang(b, [s * 2.5, y(z) + 1.45, z], [s * 2.1, y(z) + 1.5, z], 0.03, 0.03, TRE3, 4);
                b.boks(0.18, 0.26, 0.18, GLO, s * 2.12, y(z) + 1.24, z).boks(
                    0.24,
                    0.05,
                    0.24,
                    '#3d374a',
                    s * 2.12,
                    y(z) + 1.4,
                    z
                );
            }
        }
        slange(b, punkter(s * 2.5, 1.02), 0.075, 0.075, TRE, 12, 5);
        for (let i = 0; i < 6; i++) {
            const z0 = -lengde / 2 + (lengde / 6) * i,
                z1 = z0 + lengde / 6;
            slange(
                b,
                [
                    [s * 2.5, y(z0) + 0.72, z0],
                    [s * 2.5, y((z0 + z1) / 2) + 0.42, (z0 + z1) / 2],
                    [s * 2.5, y(z1) + 0.72, z1],
                ],
                0.035,
                0.035,
                '#d9c08f',
                5,
                4
            );
        }
    }
    // Pilarer av stein, bredere nederst, med skråstag opp til brua.
    for (const z of [-lengde * 0.24, lengde * 0.24]) {
        dreid(
            b,
            [
                [1.5, -5],
                [1.25, -2.2],
                [1.05, -0.62],
                [1.2, -0.55],
                [1.2, -0.36],
            ],
            9,
            (_, h) => (h > -0.7 ? STEIN2 : Math.floor(h * 1.4) % 2 ? STEIN3 : STEIN2),
            0,
            0,
            z,
            0,
            0,
            0,
            [1.75, 1, 0.7]
        );
        for (const s of [-1, 1])
            stang(b, [s * 1.4, -1.5, z], [s * 2.15, -0.3, z + s * 0.2], 0.12, 0.12, TRE2, 5);
        for (let i = 0; i < 12; i++)
            b.boks(
                0.5,
                0.26,
                0.2,
                i % 2 ? STEIN : '#c6c0d0',
                (tilf() - 0.5) * 2.6,
                -0.9 - tilf() * 1.4,
                z + (i % 2 ? 1 : -1) * 0.78
            );
    }
    return b.geo(0.2);
};
/** Steinporten der berget åpner seg. Det svarte inni er selve inngangen. */
export const grotteport = () => {
    fro(38);
    const b = ny(),
        G = ['#8b829e', '#a39ab5', '#978ea9', '#b0a8c0'];
    b.legg(new T.CircleGeometry(3.05, 18, 0, Math.PI), '#0d0818', 0, 0, 0.2).boks(
        6.1,
        1.2,
        0.05,
        '#0d0818',
        0,
        -0.5,
        0.18
    );
    // Et svakt blått skinn langt inne lokker deg inn.
    b.legg(new T.CircleGeometry(1.35, 16), '#1d1a44', 0, 1.1, 0.23)
        .legg(new T.CircleGeometry(0.75, 14), '#2f3a78', 0, 0.95, 0.26)
        .legg(new T.CircleGeometry(0.3, 10), GLO, 0, 0.85, 0.29);
    // Buen er hugget stein, med runer i annenhver.
    for (let i = 0; i < 13; i++) {
        const a = ((i + 0.5) / 13) * Math.PI,
            c = Math.cos(a),
            s = Math.sin(a),
            q = ny().fas(0.1);
        q.boks(
            0.92,
            0.98 + (i === 6 ? 0.35 : 0),
            1.25 + (i === 6 ? 0.25 : 0),
            G[i % 4],
            0,
            0,
            0
        ).fas(0);
        if (i % 2 === 0) {
            const x = 0.64 + (i === 6 ? 0.12 : 0);
            q.boks(0.07, 0.5, 0.03, '#8fe0ff', 0, 0, x)
                .boks(0.26, 0.07, 0.03, '#8fe0ff', 0.08, 0.12, x, 0, 0, 0.7)
                .boks(
                    0.2,
                    0.07,
                    0.03,
                    '#8fe0ff',
                    -0.07 + (i % 4) * 0.05,
                    -0.1,
                    x,
                    0,
                    0,
                    i % 4 ? 0.7 : -0.7
                );
        }
        // Dreid rundt buen: `del` kan bare snu rundt y, så vi legger bitene i en ferdig bue.
        const g = q.geo(0.05);
        g.rotateZ(a - Math.PI / 2);
        g.translate(c * 3.45, s * 3.45 + 0.1, 0.45);
        leggFerdig(b, g);
    }
    // Knauser og rasstein på sidene, med mose og busker.
    for (const s of [-1, 1]) {
        for (const [x, y, z, r] of [
            [4.6, 0.4, 0.3, 1.5],
            [5.6, 0.1, 1, 1.05],
            [4.2, 2.6, -0.4, 1.35],
            [3.4, 0.05, 1.6, 0.6],
            [6.4, 0, 0, 1.2],
            [2.7, 4.3, -0.4, 1.1],
        ] as [number, number, number, number][]) {
            b.legg(
                new T.DodecahedronGeometry(r * (0.9 + tilf() * 0.2), 0),
                (_, h) => (h > y + r * 0.5 ? '#86a657' : G[Math.floor((x + z) * 2) & 3]),
                s * x,
                y,
                z,
                x + s,
                y,
                z,
                [1.1, 0.95, 1]
            );
        }
        for (let i = 0; i < 5; i++)
            ball(
                b,
                0.28 + tilf() * 0.16,
                i % 2 ? '#6fa050' : '#84b45c',
                s * (3.3 + tilf() * 2.4),
                0.2 + tilf() * 0.3,
                1.5 + tilf() * 0.7,
                0,
                i,
                0,
                [1, 0.75, 1],
                0
            );
        // Ranker som henger ned foran buen.
        for (let i = 0; i < 4; i++) {
            const x = s * (0.7 + i * 0.62),
                topp = Math.sqrt(Math.max(0.2, 9.4 - x * x)) + 0.1,
                l = 0.9 + tilf() * 0.8;
            slange(
                b,
                [
                    [x, topp + 0.4, 1.12],
                    [x + 0.06, topp - l * 0.45, 1.2],
                    [x - 0.04, topp - l, 1.14],
                ],
                0.035,
                0.015,
                '#5d8f45',
                5,
                4
            );
            for (let k = 0; k < 5; k++)
                ball(
                    b,
                    0.12,
                    k % 2 ? '#6fa050' : '#8cc061',
                    x + (k % 2 ? 0.09 : -0.09),
                    topp + 0.2 - (k / 4) * l,
                    1.19,
                    0,
                    k,
                    0,
                    [1, 1.2, 0.4],
                    0
                );
        }
        // Fakkelstolpen. Ilden selv tegnes av ild.ts.
        dreid(
            b,
            [
                [0.34, -0.2],
                [0.3, 0.16],
                [0.14, 0.24],
                [0.1, 0.5],
                [0.08, 2.3],
                [0.13, 2.4],
                [0.26, 2.72],
                [0.3, 2.76],
                [0.24, 2.78],
                [0.1, 2.6],
            ],
            8,
            (_, h) => (h < 0.2 ? STEIN2 : h > 2.35 ? '#4a4258' : TRE3),
            s * 2.7,
            0,
            2.2
        );
        for (let i = 0; i < 3; i++)
            ring(
                b,
                0.115,
                0.03,
                '#4a4258',
                Math.PI * 2,
                8,
                s * 2.7,
                0.8 + i * 0.6,
                2.2,
                Math.PI / 2
            );
        // Krystaller som stikker fram ved foten.
        for (let i = 0; i < 4; i++)
            b.legg(
                new T.OctahedronGeometry(0.17 + (i % 2) * 0.09, 0),
                i % 2 ? '#8fe0ff' : '#5fb8e8',
                s * (3.9 + i * 0.24),
                0.32 + (i % 2) * 0.16,
                1.25 + (i % 3) * 0.12,
                0.3 * i - 0.4,
                i,
                s * -0.35,
                [0.7, 2.2, 0.7]
            );
    }
    // Slitte trinn inn.
    for (let i = 0; i < 3; i++)
        b.fas(0.06).boks(
            4.6 - i * 0.4,
            0.22,
            0.75,
            i % 2 ? '#a39ab5' : '#b0a8c0',
            0,
            -0.06 - i * 0.09,
            1.1 + i * 0.68
        );
    return b.fas(0).geo(0.2);
};
/** Legger en ferdig form inn igjen, med fargene den har. */
const leggFerdig = (b: Bygg, g: T.BufferGeometry) => {
    const c = g.attributes.color,
        F = new T.Color(),
        p = g.attributes.position;
    let i = 0;
    const farger: string[] = [];
    for (; i < p.count; i += 3)
        farger.push('#' + F.fromBufferAttribute(c as T.BufferAttribute, i).getHexString());
    let k = 0;
    b.legg(g, () => farger[k++]);
};
/** Krukka: rund i magen, smal hals, og et bånd i fargen til det som er inni. */
const krukkeB = (f: string) => {
    const b = ny();
    dreid(
        b,
        [
            [0.12, 0],
            [0.21, 0.07],
            [0.265, 0.2],
            [0.24, 0.32],
            [0.15, 0.4],
            [0.125, 0.44],
            [0.17, 0.49],
            [0.12, 0.49],
        ],
        12,
        '#c96f4b'
    );
    dreid(
        b,
        [
            [0.262, 0.16],
            [0.272, 0.2],
            [0.262, 0.25],
        ],
        12,
        f
    );
    dreid(
        b,
        [
            [0.115, 0.46],
            [0.13, 0.54],
            [0.08, 0.6],
            [0, 0.61],
        ],
        9,
        f
    );
    for (const s of [-1, 1])
        ring(b, 0.075, 0.022, '#b05c3c', Math.PI, 6, s * 0.2, 0.37, 0, 0, 0, s * -1.57);
    return b;
};
export const krukke = () => krukkeB('!#ffffff').geo();

/* ---------- ting du kan bære ---------- */
const TINGMODELL: Partial<Record<Tingen, () => Bygg>> = {
    tre: () =>
        ny()
            .ror(0.17, 0.18, 0.8, 7, '#8a5d38', 0, 0.2, 0, 0, 0.4, 1.5708)
            .ror(0.15, 0.15, 0.82, 7, '#f0d2a0', 0, 0.2, 0, 0, 0.4, 1.5708)
            .boks(0.3, 0.05, 0.07, '#7fae48', 0.05, 0.38, 0.05, 0, 0.4),
    stein: () =>
        ny()
            .stein(0.28, '#a9a4ba', 0, 0.24, 0, 0.4, 0.3)
            .stein(0.16, '#8a849c', 0.26, 0.13, 0.14, 1, 1),
    leire: () =>
        ny()
            .kule(0.3, '#cf7a55', 0, 0.2, 0, 0, 0, 0, [1.1, 0.7, 1], 1)
            .kule(0.18, '#e0906a', 0.12, 0.38, 0.05, 0, 0, 0, [1, 0.8, 1], 1),
    kobbermalm: () =>
        ny()
            .stein(0.28, '#8d879f', 0, 0.24, 0, 0.3)
            .stein(0.12, '#f09550', 0.16, 0.36, 0.14, 1)
            .stein(0.1, '#ffb070', -0.14, 0.32, 0.2, 2)
            .stein(0.1, '#f09550', 0.02, 0.14, 0.28, 1, 2),
    urt: () => {
        const b = ny();
        for (let i = 0; i < 5; i++)
            b.legg(
                new T.ConeGeometry(0.1, 0.6, 4),
                i % 2 ? '#6fb35a' : '#8fce6a',
                (i - 2) * 0.09,
                0.36,
                0,
                0,
                0,
                (2 - i) * 0.28,
                [1, 1, 0.4]
            ).kule(
                0.06,
                '#c9a6ff',
                (i - 2) * 0.17,
                0.66 - Math.abs(i - 2) * 0.05,
                0.03,
                0,
                0,
                0,
                1,
                0
            );
        return b.ror(0.12, 0.12, 0.08, 6, '#e8c98a', 0, 0.16, 0);
    },
    kjott: () =>
        ny()
            .kule(
                0.3,
                (_, y) => (y > 0.36 ? '#f08a86' : '#d8525c'),
                0,
                0.26,
                0,
                0,
                0,
                0.2,
                [1.15, 0.8, 0.8],
                1
            )
            .ror(0.06, 0.06, 0.4, 5, '#fff2dc', 0.42, 0.32, 0, 0, 0, 1.4)
            .kule(0.09, '#fff2dc', 0.62, 0.36, 0, 0, 0, 0, 1, 0),
    skinn: () =>
        ny()
            .boks(0.7, 0.07, 0.5, '#9a8f9f', 0, 0.1, 0, 0, 0.2)
            .boks(0.62, 0.07, 0.46, '#c4bac6', 0.02, 0.17, 0, 0, 0.1)
            .ror(0.13, 0.13, 0.62, 7, '#8a7f90', 0, 0.3, 0, 0, 0.1, 1.57),
    iskrystall: () =>
        ny()
            .legg(
                new T.OctahedronGeometry(0.2, 0),
                '#a9ecff',
                0,
                0.4,
                0,
                0,
                0.4,
                0.1,
                [0.9, 2, 0.9]
            )
            .legg(
                new T.OctahedronGeometry(0.13, 0),
                '#d8f8ff',
                0.2,
                0.26,
                0.06,
                0,
                0,
                -0.5,
                [0.9, 2, 0.9]
            )
            .legg(
                new T.OctahedronGeometry(0.12, 0),
                '#7fd0f0',
                -0.2,
                0.22,
                0,
                0,
                0,
                0.5,
                [0.9, 1.9, 0.9]
            ),
    silke: () =>
        ny()
            .ror(0.2, 0.2, 0.36, 9, '#f3ecff', 0, 0.3, 0, 0, 0, 1.57)
            .ror(0.26, 0.26, 0.06, 9, '#b98a5a', 0.2, 0.3, 0, 0, 0, 1.57)
            .ror(0.26, 0.26, 0.06, 9, '#b98a5a', -0.2, 0.3, 0, 0, 0, 1.57),
    fett: () =>
        ny()
            .kule(0.3, '#fff0c2', 0, 0.22, 0, 0, 0, 0, [1.15, 0.72, 1], 1)
            .kule(0.16, '#ffe19a', 0.14, 0.38, 0.05, 0, 0, 0, [1, 0.8, 1], 1),
    jern: () =>
        ny()
            .stein(0.29, '#6f6b80', 0, 0.24, 0, 0.3)
            .stein(0.13, '#d9e2ee', 0.15, 0.36, 0.14, 1)
            .stein(0.1, '#b9c6d8', -0.14, 0.32, 0.18, 2),
    varmestein: () =>
        ny()
            .stein(0.29, '#5a3034', 0, 0.24, 0, 0.3)
            .stein(0.17, '#ff8a3c', 0.08, 0.34, 0.14, 1)
            .stein(0.12, '#ffd23f', -0.1, 0.28, 0.2, 2),
    stjernemalm: () =>
        ny()
            .legg(new T.OctahedronGeometry(0.28, 0), '#b8a4ff', 0, 0.34, 0, 0, 0.5, 0.2)
            .legg(new T.OctahedronGeometry(0.14, 0), '#9ffff0', 0.24, 0.2, 0.12, 0.4),
    krukke: () => krukkeB('#e3b48f'),
    barre: () => barreB('#f09550', '#ffb880'),
    jernbarre: () => barreB('#aab4c6', '#dfe7f2'),
    ild: () => krukkeB('#ff8a3c').kjegle(0.1, 0.26, 5, '#ffd23f', 0, 0.68, 0),
    olje: () => krukkeB('#4a3a5e').kule(0.08, '#2b2036', 0.12, 0.55, 0.06, 0, 0, 0, 1, 0),
    is: () => krukkeB('#8fe0ff').legg(new T.OctahedronGeometry(0.1, 0), '#eafcff', 0, 0.66, 0),
    aate: () => krukkeB('#e8576b').ror(0.035, 0.035, 0.3, 5, '#fff2dc', 0, 0.66, 0, 0, 0, 0.3),
    royk: () => krukkeB('#cfc6e6').kule(0.12, '#f2ecff', 0.02, 0.68, 0, 0, 0, 0, 1, 1),
    tau: () => {
        const b = ny();
        for (let i = 0; i < 3; i++)
            b.legg(
                new T.TorusGeometry(0.26 - i * 0.02, 0.07, 5, 12),
                i % 2 ? '#d4b06f' : '#e8c98a',
                0,
                0.1 + i * 0.12,
                0,
                1.5708
            );
        return b;
    },
    stek: () =>
        ny()
            .kule(
                0.3,
                (_, y) => (y > 0.36 ? '#c98247' : '#9a5a30'),
                0,
                0.26,
                0,
                0,
                0,
                0.2,
                [1.15, 0.8, 0.8],
                1
            )
            .ror(0.06, 0.06, 0.4, 5, '#fff2dc', 0.42, 0.32, 0, 0, 0, 1.4)
            .kule(0.09, '#fff2dc', 0.62, 0.36, 0, 0, 0, 0, 1, 0),
    suppe: () =>
        ny()
            .ror(0.36, 0.22, 0.26, 9, '#b9794c', 0, 0.2, 0)
            .ror(0.32, 0.32, 0.03, 9, '#f0b04a', 0, 0.33, 0)
            .kule(0.07, '#7fae48', 0.1, 0.35, 0.08, 0, 0, 0, 1, 0)
            .kule(0.07, '#e0523f', -0.1, 0.35, -0.03, 0, 0, 0, 1, 0),
    gullskaal: () =>
        ny()
            .ror(0.32, 0.14, 0.24, 9, '#ffcf4a', 0, 0.36, 0)
            .ror(0.27, 0.27, 0.03, 9, '#b9862a', 0, 0.48, 0)
            .ror(0.06, 0.18, 0.2, 8, '#e8b03a', 0, 0.12, 0)
            .legg(new T.OctahedronGeometry(0.07, 0), '#e0523f', 0, 0.36, 0.28),
};
TINGMODELL.fisk = () => {
    const b = ny()
        .kule(0.26, '#7fa8c0', 0, 0.2, 0, 0, 0, 0.12, [1.7, 0.85, 0.6], 2)
        .kule(0.24, '#e8f0ee', 0, 0.15, 0, 0, 0, 0.12, [1.6, 0.7, 0.55], 2)
        .kjegle(0.2, 0.3, 4, '#5f8aa6', -0.52, 0.16, 0, 0, 0, -1.45, [1, 1, 0.3])
        .kjegle(0.12, 0.2, 4, '#5f8aa6', 0.02, 0.42, 0, 0, 0, 0.3, [1.3, 1, 0.25]);
    for (const s of [-1, 1])
        b.kule(0.045, '#ffffff', 0.3, 0.27, s * 0.12, 0, 0, 0, 1, 1).kule(
            0.028,
            '#21183a',
            0.32,
            0.275,
            s * 0.145,
            0,
            0,
            0,
            1,
            1
        );
    return b;
};
TINGMODELL.fiskesuppe = () => {
    const b = ny()
        .ror(0.4, 0.26, 0.26, 12, '#b58250', 0, 0.14, 0)
        .ror(0.43, 0.41, 0.06, 12, '#8a5a34', 0, 0.27, 0)
        .ror(0.36, 0.36, 0.03, 12, '#f2dfae', 0, 0.28, 0)
        .kule(0.13, '#7fa8c0', 0.05, 0.32, 0.04, 0, 0.6, 0.2, [1.6, 0.7, 0.6], 1)
        .kjegle(0.1, 0.14, 4, '#5f8aa6', -0.16, 0.34, -0.1, 0, 0.6, -1.2, [1, 1, 0.3]);
    for (const [x, z] of [
        [0.2, -0.16],
        [-0.05, 0.22],
        [-0.22, 0.08],
    ])
        b.kule(0.05, '#6da545', x, 0.3, z, 0, 0, 0, [1, 0.6, 1], 1);
    return b;
};
const barreB = (a: string, b: string) => {
    const r = ny();
    for (const [x, y] of [
        [-0.17, 0.1],
        [0.17, 0.1],
        [0, 0.28],
    ])
        r.legg(
            new T.CylinderGeometry(0.13, 0.19, 0.6, 4, 1),
            (_, h) => (h > y + 0.05 ? b : a),
            x,
            y,
            0,
            1.5708,
            0,
            0.785,
            [1, 1, 0.75]
        );
    return r;
};
export const tingmodell = (t: Tingen) => {
    fro(12);
    return TINGMODELL[t]!().geo();
};
