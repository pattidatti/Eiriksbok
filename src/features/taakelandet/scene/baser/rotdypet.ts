// Rotdypet: folk bor inni trærne. Det hule kjempetreet er vertshus, stubbene er hus, og soppene er store nok til å
// stå under. Banken ligger bak ei rund dør i en stubbe, og lyktene er sopp som lyser.

import { GLO, fro, ny, tilf, type Bygg } from '../bygg';
import { ball, dreid, lovkule, ring, slange, stang, toy } from '../former';
import { K, lanterne, type V3 } from '../hus';
import { Tegner, antall, en, utenMose, type Modell } from './deler';

const BARK = ['#6b5240', '#5c4636', '#775d48'],
    VED = '#cfa873',
    MOSE = ['#6f8f43', '#5d7d3a', '#83a24f'],
    RODT = '#b5432f',
    PRIKK = '#f4ead6',
    LYS = '*#7fe0c8';
const paa = (r: number, a: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
/** Ei rund dør i en krum vegg. */
const runddor = (b: Bygg, r: number, a: number, st: number, f: string) => {
    const [x, , z] = paa(r, a, 0),
        q = ny();
    q.ror(st, st, 0.2, antall(16, 8), f, 0, st, 0, Math.PI / 2);
    ring(q, st + 0.08, 0.14, VED, Math.PI * 2, antall(18, 8), 0, st, 0.08);
    if (K.fin) {
        for (const k of [-0.5, 0, 0.5]) q.boks(0.04, st * 1.7, 0.03, '#4a3527', k * st, st, 0.12);
        for (const k of [-0.45, 0.45])
            q.boks(st * 1.5, 0.09, 0.05, '#3d374a', 0, st * (1 + k), 0.13);
        ball(q, 0.09, '#ffcf5a', st * 0.5, st, 0.2, 0, 0, 0, 1, 0);
    }
    q.boks(st * 2.2, 0.2, 1, '#8f8a9e', 0, 0, 0.55);
    b.del(q, x, 0.12, z, a);
};
const rundvindu = (b: Bygg, r: number, a: number, y: number, st = 0.4) => {
    const [x, , z] = paa(r, a, 0),
        q = ny();
    q.ror(st, st, 0.12, antall(12, 7), GLO, 0, 0, 0, Math.PI / 2);
    ring(q, st + 0.04, 0.09, VED, Math.PI * 2, antall(14, 7), 0, 0, 0.06);
    if (K.fin)
        q.boks(0.05, st * 2, 0.05, '#5a4030', 0, 0, 0.09).boks(
            st * 2,
            0.05,
            0.05,
            '#5a4030',
            0,
            0,
            0.09
        );
    b.del(q, x, y, z, a);
};
/** En hul stamme med røtter som brer seg ut. `u` er de fri retningene uten rot. */
const stamme = (b: Bygg, r: number, h: number, rotter: number, u: number[] = [0]) => {
    dreid(
        b,
        [
            [r * 1.32, -0.3],
            [r * 1.12, 0.35],
            [r, 1.2],
            [r * 0.93, h * 0.6],
            [r * 0.98, h],
        ],
        antall(16, 8),
        (x, _, z) => BARK[Math.floor((Math.atan2(x, z) + 3.2) * 4) % 3]
    );
    for (let i = 0; i < antall(Math.round(r * 9), 0); i++) {
        // Furene i barken.
        const a = (i / Math.round(r * 9)) * 6.283 + tilf() * 0.1,
            s = r * (1.02 + tilf() * 0.03);
        // Ingen bark foran døra.
        if (Math.cos(a) > Math.cos(Math.min(1.2, 1.75 / r))) continue;
        slange(
            b,
            [paa(s * 1.12, a, 0.3), paa(s, a + 0.05, h * 0.4), paa(s * 0.98, a - 0.04, h * 0.98)],
            0.13 + tilf() * 0.1,
            0.08,
            en(BARK),
            5,
            4
        );
    }
    for (let i = 0; i < rotter; i++) {
        const a = (i / rotter) * 6.283 + 0.35;
        if (u.some((q) => Math.cos(a - q) > 0.86)) continue;
        const l = r * (1.75 + tilf() * 0.35);
        slange(
            b,
            [
                paa(r * 0.85, a, 1.5),
                paa(r * 1.25, a + 0.05, 0.75),
                paa(l * 0.85, a + 0.16, 0.22),
                paa(l, a + 0.3, -0.25),
            ],
            r * 0.2,
            r * 0.06,
            en(BARK),
            7,
            antall(7, 4)
        );
    }
};
const mosetopp = (b: Bygg, r: number, y: number, h: number) => {
    dreid(
        b,
        [
            [r * 1.12, -0.15],
            [r * 1.2, 0.05],
            [r * 0.95, h * 0.55],
            [r * 0.4, h * 0.94],
            [0, h],
        ],
        antall(14, 8),
        (x, q, z) => MOSE[Math.floor(Math.abs(x * 3 + z * 5 + q * 2)) % 3],
        0,
        y,
        0
    );
    for (let i = 0; i < antall(18, 0); i++) {
        const a = i * 2.4,
            d = r * Math.sqrt((i + 1) / 19) * 1.05;
        ball(
            b,
            0.22 + tilf() * 0.22,
            en(MOSE),
            Math.sin(a) * d,
            y + h * (1 - (d / (r * 1.25)) ** 2),
            Math.cos(a) * d,
            0,
            i,
            0,
            [1, 0.6, 1],
            0
        );
        if (i % 4 === 0)
            dreid(
                b,
                [
                    [0.18, 0],
                    [0.13, 0.13],
                    [0, 0.18],
                ],
                7,
                RODT,
                Math.sin(a) * d,
                y + h * (1 - (d / (r * 1.25)) ** 2) + 0.3,
                Math.cos(a) * d
            );
    }
};
/** En sopp: stilken og hatten hver for seg, så du kan stå under kanten. */
const soppen = (
    b: Bygg,
    x: number,
    z: number,
    h: number,
    r: number,
    stilk: number,
    f: string,
    hell = 0
) => {
    const q = ny();
    dreid(
        q,
        [
            [r * 0.25, -0.05],
            [r * 0.95, -0.12],
            [r, 0.06],
            [r * 0.86, r * 0.3],
            [r * 0.5, r * 0.52],
            [0, r * 0.58],
        ],
        antall(20, 9),
        f,
        x,
        h,
        z,
        hell
    );
    dreid(
        q,
        [
            [r * 0.94, -0.13],
            [r * 0.2, 0.02],
        ],
        antall(20, 9),
        '#efdfc0',
        x,
        h,
        z,
        Math.PI + hell
    );
    slange(
        q,
        [
            [x, -0.2, z - r * 0.12],
            [x + 0.08, h * 0.5, z - r * 0.06],
            [x, h + 0.1, z],
        ],
        stilk * 1.25,
        stilk * 0.85,
        '#eadcc0',
        6,
        antall(10, 6)
    );
    dreid(
        q,
        [
            [stilk * 1.6, 0],
            [stilk * 0.9, 0.35],
        ],
        antall(12, 6),
        '#dccba8',
        x,
        h * 0.72,
        z
    );
    for (let i = 0; i < antall(15, 5); i++) {
        const a = i * 2.4 + 0.4,
            d = r * (0.22 + 0.66 * Math.sqrt((i + 0.5) / antall(15, 5))),
            t = d / r;
        ball(
            q,
            0.1 * r * (0.6 + tilf() * 0.6),
            PRIKK,
            x + Math.sin(a) * d,
            h + r * 0.58 * (1 - t ** 2.5) + 0.02 - Math.sin(hell) * Math.cos(a) * d,
            z + Math.cos(a) * d,
            0,
            0,
            0,
            [1, 0.45, 1],
            1
        );
    }
    b.del(q);
};
const kjempetre = () => {
    fro(741);
    const b = ny();
    stamme(b, 4, 9.5, 11, [0, 0.7, -0.7]);
    runddor(b, 4.25, 0, 1.35, '#8a4a32');
    for (const [a, y, s] of [
        [0.75, 2.5, 0.5],
        [-0.75, 2.5, 0.5],
        [0.35, 5, 0.42],
        [-0.3, 5.9, 0.42],
        [0.1, 8, 0.36],
        [1.5, 4.4, 0.42],
        [-1.6, 5, 0.42],
        [2.8, 4, 0.42],
    ])
        rundvindu(b, 4, a, y, s);
    // En balkong på sopp, og taustigen opp til den.
    for (const [a, y, r] of [
        [0.95, 3.9, 1.5],
        [-1.05, 4.3, 1.3],
        [0.5, 6.7, 1.1],
        [-0.55, 7.3, 1],
    ]) {
        const [x, , z] = paa(4.1, a, 0);
        dreid(
            b,
            [
                [0.1, -0.35],
                [r * 0.9, -0.05],
                [r, 0.08],
                [0, 0.2],
            ],
            antall(12, 7),
            '#d9a05a',
            x,
            y - 0.6,
            z
        );
    }
    // Grenene og kronene.
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.4,
            l = 5.4 + (i % 2) * 1.6,
            y = 13 + (i % 3) * 1.2;
        slange(
            b,
            [paa(2.6, a, 8.6), paa(3.8, a + 0.1, 11), paa(l, a + 0.2, y)],
            1.1,
            0.35,
            BARK[i % 3],
            7,
            antall(8, 5)
        );
        lovkule(b, ...paa(l, a + 0.2, y + 0.9), 2.9, antall(54, 9));
    }
    slange(
        b,
        [
            [0, 9, 0],
            [0.4, 12, 0.2],
            [0, 15, 0],
        ],
        2.6,
        0.7,
        BARK[1],
        7,
        antall(9, 5)
    );
    lovkule(b, 0, 16.4, 0, 3.6, antall(70, 12));
    for (const [a, y] of [
        [0.6, 9.4],
        [-0.5, 10],
        [1.6, 9.8],
        [-1.7, 9.6],
    ]) {
        const [x, , z] = paa(5.4, a, 0);
        stang(b, [x, y + 2.4, z], [x, y - 1.4, z], 0.03, 0.03, '#8a7a58', 3);
        ball(b, 0.34, LYS, x, y - 1.6, z, 0, 0, 0, [1, 1.3, 1], 1);
    }
    for (const s of [-1, 1]) lanterne(b, s * 1.75, 2.3, 4.1, s * 0.4);
    return b.geo(0.24);
};
const stubbe =
    (nr: number, r: number, h: number, bank = false) =>
    () => {
        fro(741 + nr);
        const b = ny();
        stamme(b, r, h, 8, [0]);
        if (bank) {
            // Toppen er sagd rett av, så årringene synes. Døra er av jern.
            dreid(
                b,
                [
                    [r * 0.98, 0],
                    [r * 0.9, 0.1],
                    [0, 0.12],
                ],
                antall(16, 8),
                VED,
                0,
                h,
                0
            );
            for (const k of K.fin ? [0.25, 0.45, 0.65, 0.85] : [])
                ring(b, r * k, 0.05, '#a97f51', Math.PI * 2, 18, 0, h + 0.12, 0, Math.PI / 2);
            runddor(b, r * 1.03, 0, 1.15, '#5a6478');
            ring(b, 0.42, 0.07, '#ffcf5a', Math.PI * 2, 12, 0, 1.27, r * 1.03 + 0.3);
            for (let i = 0; i < 4; i++) {
                const a = i * 0.785;
                stang(
                    b,
                    [Math.cos(a) * 0.5, 1.27 + Math.sin(a) * 0.5, r * 1.03 + 0.3],
                    [-Math.cos(a) * 0.5, 1.27 - Math.sin(a) * 0.5, r * 1.03 + 0.3],
                    0.04,
                    0.04,
                    '#ffcf5a',
                    4
                );
            }
            slange(
                b,
                [
                    [r * 0.5, h, 0.3],
                    [r * 0.7, h + 1.2, 0.2],
                    [r * 0.9, h + 1.9, 0.6],
                ],
                0.16,
                0.05,
                BARK[0],
                5,
                5
            );
            lovkule(b, r * 0.9, h + 2.1, 0.6, 0.7, antall(16, 5));
        } else {
            mosetopp(b, r, h, r * 0.95);
            runddor(b, r * 1.04, 0.15, 0.95, nr % 2 ? '#4f7a6a' : '#8a4a32');
            slange(
                b,
                [
                    [r * 0.4, h + 0.4, -0.4],
                    [r * 0.55, h + r, -0.5],
                    [r * 0.4, h + r + 0.9, -0.4],
                ],
                0.28,
                0.2,
                BARK[1],
                5,
                6
            );
            rundvindu(b, r * 0.97, 0.15, h * 0.78, 0.3);
        }
        for (const a of [-0.85, 1, 2.6]) rundvindu(b, r * 0.98, a, h * 0.55, 0.36);
        lanterne(b, r * 0.62, 2.2, r * 0.84, 0.6);
        return b.geo(0.24);
    };
const sopphus = () => {
    fro(748);
    const b = ny(),
        h = 3.1;
    dreid(
        b,
        [
            [1.95, -0.2],
            [1.75, 0.5],
            [1.5, 2],
            [1.35, h],
        ],
        antall(16, 8),
        '#eadcc0'
    );
    dreid(
        b,
        [
            [1.2, -0.1],
            [2.9, -0.35],
            [3.05, 0],
            [2.7, 0.95],
            [1.6, 1.85],
            [0, 2.2],
        ],
        antall(20, 10),
        '#c98a3e',
        0,
        h,
        0
    );
    for (let i = 0; i < antall(14, 5); i++) {
        const a = i * 2.4,
            d = 2.7 * Math.sqrt((i + 0.6) / antall(14, 5));
        ball(
            b,
            0.24 + tilf() * 0.12,
            PRIKK,
            Math.sin(a) * d,
            h + 2.15 * (1 - (d / 3.05) ** 2.4) + 0.03,
            Math.cos(a) * d,
            0,
            0,
            0,
            [1, 0.45, 1],
            1
        );
    }
    runddor(b, 1.75, 0, 0.88, '#4f7a6a');
    for (const a of [-1.1, 1.1, 3]) rundvindu(b, 1.6, a, 1.6, 0.32);
    b.boks(0.5, 1.4, 0.5, '#8f8a9e', 0.9, h + 2, -0.7);
    return utenMose(b, 0.22);
};
/** Taket over noe du kan bruke: en stor sopp bak, og en mindre ved siden av. */
const hatt = (nr: number, f: string, f2: string) => () => {
    fro(750 + nr);
    const b = ny();
    soppen(b, 0, -1.9, 3.9, 3.3, 0.42, f, 0.12);
    soppen(b, -2.6, -2, 2.1, 1.2, 0.2, f2);
    soppen(b, 2.7, -2.4, 1.3, 0.8, 0.15, f2);
    return utenMose(b, 0.22);
};
const bod = () => {
    fro(754);
    const b = ny();
    soppen(b, 0, -1.7, 3.9, 3.4, 0.45, RODT, 0.12);
    // Disken er en rot som bukter seg, med ei planke oppå.
    slange(
        b,
        [
            [-2.6, 0.1, 0.3],
            [-1.6, 0.6, 0.8],
            [0, 0.55, 0.9],
            [1.6, 0.6, 0.8],
            [2.6, 0.1, 0.3],
        ],
        0.34,
        0.3,
        BARK[0],
        12,
        antall(8, 5)
    );
    b.boks(3.8, 0.12, 1, VED, 0, 0.98, 0.8);
    const F = ['#c95f7a', '#7fb0c8', '#e8c25a', '#8fbf6a'];
    for (let i = 0; i < antall(8, 0); i++) {
        const x = -1.6 + i * 0.46;
        dreid(
            b,
            [
                [0.12, 0],
                [0.16, 0.16],
                [0.06, 0.3],
                [0.08, 0.38],
            ],
            8,
            F[i % 4],
            x,
            1.04,
            0.65 + (i % 2) * 0.35
        );
        dreid(
            b,
            [
                [0.13, 0],
                [0.09, 0.1],
                [0, 0.13],
            ],
            7,
            i % 2 ? RODT : '#d9a05a',
            x + 0.2,
            1.05,
            1.1 - (i % 2) * 0.2
        );
    }
    for (const [x, f] of [
        [-2, F[0]],
        [2, F[1]],
    ] as const)
        for (const d of [1, -1])
            toy(
                b,
                3,
                4,
                (u, v) => [
                    x + (d > 0 ? u - 0.5 : 0.5 - u) * 0.8,
                    3.7 - v * 1.6,
                    -0.5 + Math.sin(u * 7) * 0.08 + d * 0.01,
                ],
                f
            );
    ball(b, 0.26, LYS, 0, 3.1, 0.9, 0, 0, 0, [1, 1.25, 1], 1);
    stang(b, [0, 3.7, 0.9], [0, 3.3, 0.9], 0.02, 0.02, '#8a7a58', 3);
    return utenMose(b, 0.22);
};
/** Porten: to røtter som møtes over veien. */
const rotbue = () => {
    fro(755);
    const b = ny();
    for (const [z, h, r] of [
        [0, 5.4, 0.55],
        [0.7, 4.8, 0.3],
        [-0.6, 5, 0.36],
    ])
        slange(
            b,
            [
                [-4.6, -0.4, z],
                [-3.9, 2.4, z * 0.6],
                [-1.6, h, z * 0.3],
                [1.4, h + 0.3, -z * 0.3],
                [3.9, 2.6, -z * 0.6],
                [4.7, -0.4, -z],
            ],
            r,
            r * 0.85,
            BARK[Math.round(Math.abs(z)) % 3],
            18,
            antall(8, 5)
        );
    for (let i = 0; i < antall(16, 4); i++) {
        const u = (i / 15) * 2 - 1;
        ball(
            b,
            0.35 + tilf() * 0.2,
            en(MOSE),
            u * 2.6,
            5.85 - u * u * 1.6,
            0,
            0,
            i,
            0,
            [1.2, 0.5, 1],
            0
        );
        if (K.fin && i % 3 === 1)
            stang(b, [u * 2.6, 5, 0.2], [u * 2.6 + 0.1, 4 - tilf(), 0.25], 0.04, 0.02, MOSE[1], 3);
    }
    ball(b, 0.32, LYS, 0, 4.4, 0, 0, 0, 0, [1, 1.3, 1], 1);
    return b.geo(0.24);
};
const soppelykt = () => {
    fro(756);
    const b = ny();
    for (const [x, z, h, r] of [
        [0, 0, 2.3, 0.75],
        [0.5, 0.25, 1.3, 0.45],
        [-0.42, 0.3, 0.8, 0.32],
    ]) {
        slange(
            b,
            [
                [x * 0.6, -0.1, z * 0.6],
                [x * 1.1, h * 0.5, z],
                [x, h, z],
            ],
            0.12 * (0.6 + r),
            0.07,
            '#d9ecdf',
            5,
            antall(7, 4)
        );
        dreid(
            b,
            [
                [0, 0.02],
                [r, -0.06],
                [r * 0.9, r * 0.35],
                [0, r * 0.62],
            ],
            antall(12, 6),
            LYS,
            x,
            h,
            z
        );
    }
    return utenMose(b, 0.1);
};
const rothekk = () => {
    fro(757);
    const b = ny();
    for (let i = 0; i < antall(6, 3); i++) {
        const x = -2 + (i * 4) / antall(6, 3);
        slange(
            b,
            [
                [x, -0.3, tilf() - 0.5],
                [x + 0.5, 1.3 + tilf(), (tilf() - 0.5) * 0.9],
                [x + 1.3, 1.9 + tilf() * 0.7, (tilf() - 0.5) * 0.6],
                [x + 2, -0.3, tilf() - 0.5],
            ],
            0.26,
            0.16,
            en(BARK),
            8,
            antall(6, 4)
        );
    }
    for (let i = 0; i < antall(7, 3); i++)
        ball(
            b,
            0.4 + tilf() * 0.3,
            en(MOSE),
            -1.8 + (i * 3.6) / antall(6, 2),
            0.3 + tilf() * 1.4,
            0,
            0,
            i,
            0,
            [1.2, 0.7, 0.9],
            0
        );
    return b.geo(0.26);
};
export const modeller: Record<string, Modell> = {
    rot_tre: {
        lag: kjempetre,
        vegger: [
            [0, 0, 4.1, 3, 12],
            [0, 0, 3, 4.1, 12],
        ],
        lykter: [
            [1.75, 2.3, 4.5],
            [-1.75, 2.3, 4.5],
        ],
        pipe: [1, 13, -3.4],
    },
    rot_stubbe: {
        lag: stubbe(1, 2.2, 3),
        vegger: [[0, 0, 2.2, 2.2, 4.4]],
        lykter: [[1.6, 2.2, 2.2]],
        pipe: [0.9, 6.4, -0.4],
    },
    rot_stubbe2: {
        lag: stubbe(2, 2.6, 4.4),
        vegger: [[0, 0, 2.6, 2.6, 6]],
        lykter: [[1.9, 2.2, 2.5]],
        pipe: [1, 8.2, -0.4],
    },
    rot_bank: {
        lag: stubbe(3, 2.7, 4, true),
        vegger: [[0, 0, 2.7, 2.7, 4.2]],
        lykter: [[1.9, 2.2, 2.6]],
    },
    rot_sopphus: { lag: sopphus, vegger: [[0, 0, 1.75, 1.75, 4.4]], pipe: [0.9, 6, -0.7] },
    rot_hatt: { lag: hatt(1, '#c98a3e', RODT), vegger: [[0, -1.9, 0.5, 0.5, 4]] },
    rot_hatt2: { lag: hatt(2, '#8a6a9a', '#c98a3e'), vegger: [[0, -1.9, 0.5, 0.5, 4]] },
    rot_bod: {
        lag: bod,
        vegger: [
            [0, 0.8, 2.2, 0.55, 1.1],
            [0, -1.7, 0.5, 0.5, 4],
        ],
        lykter: [[0, 3, 1]],
    },
    rot_bue: {
        lag: rotbue,
        vegger: [
            [-4.3, 0, 0.7, 0.9, 3],
            [4.3, 0, 0.7, 0.9, 3],
        ],
        lykter: [[0, 4.2, 0]],
    },
    rot_lykt: { lag: soppelykt },
    rot_hekk: { lag: rothekk, vegger: [[0, 0, 2, 0.4, 2]] },
};
export const tegn = (t: Tegner) => {
    t.baal(0, 0, [2.6, -2.2, -0.9]);
    t.bygg('rot_tre', -6, -18.5, 0.3);
    t.bygg('rot_bank', 9.5, -15.5);
    t.bruk('bank', 7.8, -12.7, t.mot(9.5, -15.5), {
        innebygd: true,
        fram: 1.6,
        folk: [2, 0.2],
        skilt: ['stolpe', -2.4, -0.3, 3.3, 1],
    });
    const mr = -1.2;
    t.bygg('rot_bod', 17.5, -7.5, mr);
    t.bruk('marked', 17.5, -7.5, mr, { fram: 2.7, folk: [0, -0.4], skilt: ['mast', 0, -1.7, 6.8] });
    const br = t.mot(14, 11.5);
    t.bygg('rot_hatt2', 14, 11.5, br);
    t.bruk('arbeidsbenk', 14, 11.5, br, { folk: [2.1, 0.3], skilt: ['mast', 0, -1.9, 6.8] });
    const gr = t.mot(6, 15.5);
    t.bygg('rot_hatt', 6, 15.5, gr);
    t.bruk('gryte', 6, 15.5, gr, { folk: [-1.5, 0.2], skilt: ['mast', 0, -1.9, 6.8] });
    t.bruk('tavle', -13.5, 1.5, 1.68, { folk: [2.4, 0.4], skilt: ['mast', 0, 0, 4.7] });
    t.bruk('skyss', -10, 13.5, 2.5, { folk: [2.6, 1], skilt: ['stolpe', -3, 0, 3.3, -1] });
    t.sett('langbord', 9.6, 18.6, gr);
    t.folk('sitte', 9.9, 19.4, gr);
    for (const [m, x, z] of (
        [
            ['rot_stubbe2', -19, -7],
            ['rot_sopphus', 20, 16.5],
            ['rot_stubbe', -20, 9],
            ['rot_stubbe', 18.5, -18],
            ['rot_sopphus', -18, -18.5],
            ['rot_stubbe2', 9, 26],
            ['rot_sopphus', -14, 22],
            ['rot_stubbe', 3, -26],
            ['rot_sopphus', 26, -8],
        ] as const
    ).slice(0, 3 + t.hus * 2))
        t.bygg(m, x, z);
    for (const [x, z] of [
        [-9, 7],
        [4.8, -9.5],
        [12.5, -5],
        [18, 8.5],
        [-10.5, -7.5],
    ])
        t.lykt(x, z, 'rot_lykt', 2.4);
    for (const [m, x, z, r] of [
        ['tonne', 20.6, -4.2, 0],
        ['sekker', 16.6, 7.6, 0.7],
        ['ved', 12.6, 19.8, 0.2],
    ] as const)
        t.sett(m, x, z, r);
    for (const a of t.veier) t.bygg('rot_bue', Math.sin(a) * 27, Math.cos(a) * 27, a);
    t.gjerde('rot_hekk', 31, 4.6, 4.2);
};
