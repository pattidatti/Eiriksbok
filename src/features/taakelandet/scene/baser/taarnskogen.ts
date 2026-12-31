// Tårnskogen: en by i trærne. Rundt det eldste treet går det en trapp opp til en plass seks meter over bakken, og
// derfra går hengebruer til de andre trærne. Øverst i Storetreet lyser et tårn du ser langt inne i skogen.

import { GLO, fro, ny, tilf, type Bygg } from '../bygg';
import { ball, dreid, lovkule, ring, slange, stang, toy } from '../former';
import { K, lanterne, type V3 } from '../hus';
import { Tegner, antall, en, type Modell } from './deler';

const BARK = ['#a39a90', '#8f867e', '#b5aca0', '#7d746e'],
    PLANKE = ['#a5805a', '#8f6b48', '#b8926a'],
    MORK = '#4f3a2b',
    SPON = ['#3f7a78', '#356a6b', '#4d8b86'],
    TAU = '#d9c08c',
    FLAGG = ['#e8b84a', '#c8503a', '#f4ead6', '#4d8b86'],
    LYSET = '*#ffc24a';
const paa = (r: number, a: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];

/* ---------- stedene, i meter fra midten ---------- */
type Tre = { x: number; z: number; /** Hvor langt ut plassen rundt stammen går. */ r: number };
/** Så høyt oppe går folk. */
export const OPPE = 6;
export const STORE: Tre = { x: -2, z: -18.5, r: 6.6 },
    VEST: Tre = { x: -19.5, z: 4, r: 3.5 },
    OST: Tre = { x: 20, z: 1.5, r: 3.5 };
const BRUER: [Tre, Tre][] = [
    [STORE, VEST],
    [STORE, OST],
];
/** Trappa går opp mot vest, og ender på plassen rundt Storetreet. */
const TRAPP = { x: 10.1, z: -20.4, l: 12, b: 2.3 };
const brulengde = ([a, b]: [Tre, Tre]) => Math.hypot(b.x - a.x, b.z - a.z) - (a.r + b.r - 0.7);

/* ---------- trær ---------- */
/** En lys stamme som går litt på skrå opp, med røtter ut til sidene. `fri` er der det ikke skal være rot. */
const stamme = (b: Bygg, r: number, h: number, rotter: number, fri: number[] = []) => {
    dreid(
        b,
        [
            [r * 1.5, -0.6],
            [r * 1.18, 0.5],
            [r, 1.8],
            [r * 0.86, h * 0.5],
            [r * 0.7, h],
        ],
        antall(16, 8),
        (x, y, z) =>
            // Mørke, korte striper i den lyse barken.
            Math.sin(y * 5.1 + Math.floor(Math.atan2(x, z) * 3) * 2.3) > 0.9 ? BARK[3] : BARK[1]
    );
    for (let i = 0; i < antall(Math.round(r * 6), 0); i++) {
        const a = (i / Math.round(r * 6)) * 6.283 + tilf() * 0.2;
        if (fri.some((q) => Math.cos(a - q) > 0.8)) continue;
        slange(
            b,
            [paa(r * 1.2, a, 0.4), paa(r * 0.95, a + 0.12, h * 0.35), paa(r * 0.76, a, h * 0.9)],
            0.1 + tilf() * 0.12,
            0.06,
            en(BARK),
            6,
            4
        );
    }
    for (let i = 0; i < rotter; i++) {
        const a = (i / rotter) * 6.283 + 0.3;
        if (fri.some((q) => Math.cos(a - q) > 0.75)) continue;
        slange(
            b,
            [
                paa(r * 0.8, a, 1.7),
                paa(r * 1.35, a + 0.08, 0.7),
                paa(r * 1.75, a + 0.2, 0.15),
                paa(r * 2.1, a + 0.3, -0.35),
            ],
            r * 0.24,
            r * 0.07,
            en(BARK),
            7,
            antall(7, 4)
        );
    }
};
const krone = (b: Bygg, l: [number, number, number, number][]) => {
    for (const [x, y, z, r] of l) lovkule(b, x, y, z, r, antall(Math.round(16 + r * 9), 9));
};
/** Et rundt golv av planker, med bjelker under. */
const golv = (b: Bygg, r: number, y: number, inne: number) => {
    dreid(
        b,
        [
            [inne * 0.6, y - 0.24],
            [r, y - 0.24],
            [r, y],
            [inne * 0.6, y],
        ],
        antall(24, 12),
        (x, h, z) =>
            h < y - 0.12 ? MORK : PLANKE[Math.abs(Math.floor((x * 0.5 + z * 0.87) * 1.8)) % 3]
    );
    const n = antall(8, 4);
    for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + 0.2;
        stang(b, paa(inne * 0.8, a, y - 2.3), paa(r * 0.86, a, y - 0.25), 0.16, 0.13, MORK, 5);
    }
};
/** Vinklene der noe kommer opp på en plass, så rekkverket er åpent. */
const aapninger = (t: Tre) => {
    const l: [a: number, halv: number][] = BRUER.flatMap(([a, b]) =>
        a === t || b === t
            ? [
                  [Math.atan2((a === t ? b : a).x - t.x, (a === t ? b : a).z - t.z), 1.1 / t.r] as [
                      number,
                      number,
                  ],
              ]
            : []
    );
    if (t === STORE) l.push([Math.atan2(4, TRAPP.z - t.z), 1.35 / t.r]);
    return l;
};
const lukket = (t: Tre, a: number) =>
    aapninger(t).every(([q, h]) => Math.cos(a - q) < Math.cos(h + 0.12));
const STOLPER = (t: Tre) => Math.round((t.r * 6.283) / 1.35);
const rekkverk = (b: Bygg, t: Tre, y: number) => {
    const n = STOLPER(t),
        r = t.r - 0.18;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283,
            c = ((i + 1) / n) * 6.283;
        if (!lukket(t, a)) continue;
        stang(b, paa(r, a, y - 0.1), paa(r, a, y + 1.05), 0.075, 0.06, PLANKE[1], 5);
        if (!lukket(t, c)) continue;
        for (const h of [0.55, 1])
            slange(
                b,
                [paa(r, a, y + h), paa(r * 0.99, (a + c) / 2, y + h - 0.09), paa(r, c, y + h)],
                0.035,
                0.035,
                TAU,
                3,
                4
            );
    }
};
/** Et spisst tak av spon i to farger, i ring. */
const spontak = (b: Bygg, r: number, h: number, y: number, x = 0, z = 0) => {
    const n = antall(5, 2);
    for (let i = 0; i < n; i++) {
        const u = i / n,
            v = (i + 1) / n,
            ra = r * (1 - u) ** 1.15,
            rb = r * (1 - v) ** 1.15;
        dreid(
            b,
            [
                [ra * 0.9, y + h * u - 0.08],
                [ra + 0.1, y + h * u - 0.12],
                [ra + 0.06, y + h * u + 0.06],
                [Math.max(0.02, rb), y + h * v + 0.04],
            ],
            antall(14, 8),
            (px, _, pz) =>
                SPON[Math.abs(Math.floor(Math.atan2(px - x, pz - z) * 3.4 + i * 1.5)) % 3],
            x,
            0,
            z
        );
    }
    stang(b, [x, y + h - 0.2, z], [x, y + h + 0.7, z], 0.07, 0.03, MORK, 5);
    ball(b, 0.13, '#ffcf5a', x, y + h + 0.7, z, 0, 0, 0, 1, 0);
};
const rundtvindu = (b: Bygg, r: number, a: number, y: number, st: number, x = 0, z = 0) => {
    const q = ny();
    q.boks(st * 1.3, st * 1.7, 0.1, GLO, 0, 0, 0);
    ring(q, st * 0.65, 0.08, PLANKE[2], Math.PI, antall(8, 5), 0, st * 0.85, 0.04);
    for (const s of [-1, 1]) q.boks(0.1, st * 1.8, 0.14, PLANKE[2], s * st * 0.68, 0, 0.04);
    q.boks(st * 1.6, 0.1, 0.2, PLANKE[1], 0, -st * 0.88, 0.06);
    if (K.fin) q.boks(0.05, st * 1.7, 0.05, MORK, 0, 0, 0.08);
    const [px, , pz] = paa(r, a, 0);
    b.del(q, x + px, y, z + pz, a);
};

const storetreet = () => {
    fro(761);
    const b = ny();
    stamme(b, 2.9, 17, 10, [0]);
    // Den hule foten der banken er.
    dreid(
        b,
        [
            [1.25, 0],
            [1.25, 1.7],
            [0.9, 2.4],
            [0, 2.7],
        ],
        antall(12, 7),
        '#3a2c24',
        0,
        0,
        2.35,
        0,
        0,
        0,
        [1, 1, 0.5]
    );
    ring(b, 1.25, 0.17, BARK[2], Math.PI, antall(14, 7), 0, 1.6, 2.95);
    for (const s of [-1, 1]) {
        stang(b, [s * 1.27, -0.2, 2.98], [s * 1.25, 1.65, 2.95], 0.2, 0.17, BARK[2], 6);
        lanterne(b, s * 1.75, 2.2, 2.9, s * 0.4);
    }
    golv(b, STORE.r, OPPE, 2.9);
    rekkverk(b, STORE, OPPE);
    // Huset som er bygd rundt stammen.
    dreid(
        b,
        [
            [3.7, OPPE],
            [3.75, OPPE + 2.7],
        ],
        antall(18, 9),
        (x, _, z) => PLANKE[Math.abs(Math.floor(Math.atan2(x, z) * 6)) % 3]
    );
    spontak(b, 5.1, 3, OPPE + 2.6);
    for (const a of [0.55, -0.55, 2.4, -2.4, 1.5]) rundtvindu(b, 3.76, a, OPPE + 1.55, 0.6);
    const dor = ny();
    dor.boks(1.2, 2, 0.14, '#8a4a32', 0, 1, 0);
    ring(dor, 0.62, 0.1, PLANKE[2], Math.PI, antall(8, 5), 0, 2, 0.04);
    ball(dor, 0.08, '#ffcf5a', 0.4, 1, 0.1, 0, 0, 0, 1, 0);
    b.del(dor, 0, OPPE, 3.78, 0);
    // Greinene som holder krona.
    for (let i = 0; i < 7; i++) {
        const a = i * 0.898 + 0.3,
            l = 5.2 + (i % 3) * 0.9;
        slange(
            b,
            [paa(1.9, a, 12.2), paa(l * 0.6, a + 0.1, 13.4 + (i % 2)), paa(l, a, 15.6 + (i % 3))],
            0.62,
            0.2,
            en(BARK),
            8,
            antall(7, 4)
        );
    }
    krone(b, [
        [5.4, 16.6, 1.6, 2.9],
        [2.4, 17.4, 5.2, 2.7],
        [-3.2, 16.8, 4.8, 3],
        [-5.8, 17.4, -0.6, 2.8],
        [-2.8, 16.6, -5.2, 3],
        [3.4, 17.2, -4.8, 2.9],
    ]);
    // Tårnet stikker opp gjennom krona. Der er lyset.
    dreid(
        b,
        [
            [1.9, 16],
            [1.6, 20.2],
            [2.5, 20.5],
            [2.5, 20.75],
            [0.2, 20.8],
        ],
        antall(12, 7),
        (x, y, z) => (y > 20.3 ? MORK : PLANKE[Math.abs(Math.floor(Math.atan2(x, z) * 4)) % 3])
    );
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        stang(b, paa(2.15, a, 20.7), paa(1.95, a, 23.4), 0.11, 0.1, MORK, 5);
        const c = a + 1.047;
        stang(b, paa(2.15, a, 21.5), paa(2.15, c, 21.5), 0.05, 0.05, PLANKE[1], 4);
    }
    // Lyset har form som et hjerte av kvae.
    dreid(
        b,
        [
            [0, 21],
            [0.55, 21.5],
            [0.85, 22.1],
            [0.55, 22.7],
            [0, 22.9],
        ],
        antall(10, 6),
        LYSET
    );
    for (const a of [0.7, 2.8, 4.9])
        slange(
            b,
            [paa(0.2, a, 20.8), paa(1, a, 21.4), paa(0.7, a + 0.4, 22.2)],
            0.14,
            0.05,
            BARK[3],
            5,
            4
        );
    spontak(b, 2.7, 2.6, 23.3);
    return b.geo(0.22);
};
/** De to trærne bruene går til. Plassen er like høyt oppe som den store. */
const brutre = (nr: number, t: Tre) => () => {
    fro(762 + nr);
    const b = ny();
    stamme(b, 1.05, 12, 7);
    golv(b, t.r, OPPE, 1.05);
    rekkverk(b, t, OPPE);
    for (let i = 0; i < 5; i++) {
        const a = i * 1.257 + nr;
        slange(
            b,
            [paa(0.7, a, 9.6), paa(1.9, a + 0.1, 10.6), paa(3, a, 12)],
            0.3,
            0.1,
            en(BARK),
            6,
            antall(6, 4)
        );
    }
    krone(b, [
        [0.4, 14.2, 0.2, 2.8],
        [2.8, 12.9, 1.2, 2],
        [-2.5, 13, 1.5, 2.1],
        [-0.6, 12.8, -2.8, 2.1],
        [2, 13.3, -2, 1.8],
    ]);
    // En benk og et tak av duk på den siden som ikke har bru.
    const a = Math.atan2(t.x - STORE.x, t.z - STORE.z),
        q = ny();
    q.boks(1.7, 0.1, 0.45, PLANKE[2], 0, OPPE + 0.45, 0);
    for (const s of [-1, 1]) {
        q.boks(0.12, 0.45, 0.4, MORK, s * 0.7, OPPE + 0.2, 0);
        stang(q, [s * 1.2, OPPE, 0.5], [s * 1.2, OPPE + 2.5, 0.5], 0.06, 0.05, MORK, 5);
    }
    for (const d of [1, -1])
        toy(
            q,
            6,
            4,
            (u, v) => [
                (d > 0 ? u - 0.5 : 0.5 - u) * 2.6,
                OPPE + 2.5 + v * 0.5 - Math.sin(u * Math.PI) * 0.22 + d * 0.01,
                0.6 - v * 1.9,
            ],
            FLAGG[nr]
        );
    b.del(q, ...paa(2.45, a, 0), a);
    return b.geo(0.22);
};
/** Et lite hus på en stamme, med stige opp. */
const trehus = (nr: number, h: number) => () => {
    fro(765 + nr);
    const b = ny();
    stamme(b, 0.72, h + 4.5, 6, [0]);
    golv(b, 2.35, h, 0.72);
    dreid(
        b,
        [
            [1.62, h],
            [1.75, h + 1.2],
            [1.62, h + 2.1],
        ],
        antall(14, 8),
        (x, _, z) => PLANKE[Math.abs(Math.floor(Math.atan2(x, z) * 5)) % 3]
    );
    spontak(b, 2.6, 2, h + 2);
    for (const a of [1, -1, 2.7]) rundtvindu(b, 1.74, a, h + 1.15, 0.45);
    b.boks(0.85, 1.6, 0.16, '#8a4a32', 0, h + 0.8, 1.72);
    // Stigen.
    for (const s of [-1, 1])
        stang(b, [s * 0.34, -0.2, 2.9], [s * 0.3, h + 0.7, 2.25], 0.06, 0.06, MORK, 5);
    const n = antall(Math.round(h / 0.42), 4);
    for (let i = 0; i < n; i++) {
        const u = (i + 0.6) / n;
        stang(
            b,
            [-0.36, u * h, 2.9 - u * 0.6],
            [0.36, u * h, 2.9 - u * 0.6],
            0.045,
            0.045,
            PLANKE[2],
            4
        );
    }
    b.ror(0.16, 0.19, 1.7, 6, '#5a5560', -0.95, h + 3.5, -0.5);
    lanterne(b, 0.8, h + 1.75, 1.75, 0);
    krone(b, [
        [0.1, h + 5.6, -0.2, 1.9],
        [1.5, h + 4.9, -1.1, 1.3],
        [-1.6, h + 5, 0.5, 1.4],
    ]);
    return b.geo(0.22);
};
/** Ei hengebru, rett fra kant til kant langs z. Tauene henger, men golvet er jevnt å gå på. */
const hengebru = (l: number, nr: number) => () => {
    fro(770 + nr);
    const b = ny(),
        n = Math.round(l / (K.fin ? 0.42 : 1.4));
    for (let i = 0; i < n; i++)
        b.boks(
            1.7 + tilf() * 0.16,
            0.09,
            (l / n) * 0.86,
            en(PLANKE),
            (tilf() - 0.5) * 0.08,
            -0.05,
            -l / 2 + ((i + 0.5) * l) / n,
            0,
            (tilf() - 0.5) * 0.05
        );
    for (const s of [-1, 1]) {
        const x = s * 0.86,
            y = (u: number) => 1.05 - Math.sin(u * Math.PI) * 0.28;
        slange(
            b,
            Array.from({ length: 7 }, (_, i): V3 => [x, y(i / 6), (i / 6 - 0.5) * l]),
            0.05,
            0.05,
            TAU,
            antall(14, 6),
            4
        );
        stang(b, [x * 0.9, -0.12, -l / 2], [x * 0.9, -0.12, l / 2], 0.06, 0.06, TAU, 4);
        const m = antall(Math.round(l / 1.5), 5);
        for (let i = 1; i < m; i++) {
            const u = i / m;
            stang(
                b,
                [x * 0.92, -0.1, (u - 0.5) * l],
                [x, y(u), (u - 0.5) * l],
                0.025,
                0.025,
                TAU,
                3
            );
            // Vimpler og små lys langs tauet.
            if (i % 3 === 1)
                ball(b, 0.11, LYSET, x, y(u) - 0.16, (u - 0.5) * l, 0, 0, 0, [1, 1.3, 1], 0);
            else if (K.fin)
                b.kjegle(
                    0.13,
                    0.32,
                    3,
                    FLAGG[(i + (s > 0 ? 1 : 0)) % 4],
                    x,
                    y(u) - 0.2,
                    (u - 0.5) * l,
                    Math.PI
                );
        }
    }
    return b.geo(0.2);
};
/** Trappa. Nullpunktet er midt på, ved bakken, og den stiger mot +z. */
const trapp = () => {
    fro(773);
    const b = ny(),
        { l, b: br } = TRAPP,
        n = K.fin ? 26 : 12;
    for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        b.boks(br, 0.13, (l / n) * 1.12, en(PLANKE), 0, u * OPPE - 0.04, (u - 0.5) * l);
    }
    for (const s of [-1, 1]) {
        const x = s * (br / 2 - 0.05);
        stang(b, [x, -0.25, -l / 2], [x, OPPE - 0.25, l / 2], 0.14, 0.14, MORK, 5);
        for (let i = 0; i <= 5; i++) {
            const u = i / 5,
                y = u * OPPE;
            stang(
                b,
                [x, -0.3, (u - 0.5) * l],
                [x, y + 1.05, (u - 0.5) * l],
                0.11,
                0.08,
                PLANKE[1],
                5
            );
            if (i < 5) {
                const w = (i + 1) / 5;
                slange(
                    b,
                    [
                        [x, y + 1, (u - 0.5) * l],
                        [x, (y + w * OPPE) / 2 + 0.88, ((u + w) / 2 - 0.5) * l],
                        [x, w * OPPE + 1, (w - 0.5) * l],
                    ],
                    0.04,
                    0.04,
                    TAU,
                    4,
                    4
                );
            }
        }
        lanterne(b, x, 1.9, -l / 2, 0);
        stang(b, [x, 0, -l / 2], [x, 2.2, -l / 2], 0.1, 0.08, PLANKE[1], 5);
    }
    return b.geo(0.24);
};
/** Porten: to smale tårn med tak av spon og ei bru mellom. */
const port = () => {
    fro(774);
    const b = ny();
    for (const s of [-1, 1]) {
        const x = s * 4.1;
        for (const [dx, dz] of [
            [-0.8, -0.8],
            [0.8, -0.8],
            [-0.8, 0.8],
            [0.8, 0.8],
        ])
            stang(b, [x + dx, -0.4, dz], [x + dx * 0.78, 5, dz * 0.78], 0.17, 0.14, BARK[1], 6);
        for (const h of [1.4, 3.1])
            for (const d of [-1, 1]) {
                stang(
                    b,
                    [x - 0.76, h, d * 0.76],
                    [x + 0.76, h + 1.2, d * 0.72],
                    0.07,
                    0.07,
                    PLANKE[1],
                    4
                );
                stang(
                    b,
                    [x + d * 0.76, h, -0.76],
                    [x + d * 0.72, h + 1.2, 0.76],
                    0.07,
                    0.07,
                    PLANKE[1],
                    4
                );
            }
        b.boks(2.1, 0.2, 2.1, MORK, x, 5, 0).boks(1.9, 1, 0.12, PLANKE[0], x, 5.6, 0.95);
        b.boks(1.9, 1, 0.12, PLANKE[2], x, 5.6, -0.95).boks(
            0.12,
            1,
            1.9,
            PLANKE[1],
            x + s * 0.95,
            5.6,
            0
        );
        for (const [dx, dz] of [
            [-0.85, -0.85],
            [0.85, -0.85],
            [-0.85, 0.85],
            [0.85, 0.85],
        ])
            stang(b, [x + dx, 5, dz], [x + dx, 7.1, dz], 0.08, 0.08, MORK, 4);
        spontak(b, 1.75, 2.3, 7, x, 0);
        ball(b, 0.26, LYSET, x, 6.6, 0, 0, 0, 0, [1, 1.3, 1], 1);
    }
    for (let i = 0; i < antall(14, 5); i++) {
        const m = antall(14, 5);
        b.boks(5.9 / m, 0.1, 1.1, en(PLANKE), -3 + ((i + 0.5) * 6) / m, 5, 0);
    }
    for (let i = 0; i < 5; i++)
        b.kjegle(0.3, 0.8, 3, FLAGG[i % 4], -2.2 + i * 1.1, 4.45, 0.5, Math.PI);
    return b.geo(0.24);
};
/** Gjerdet: smale staur med kvister flettet imellom. */
const flett = () => {
    fro(775);
    const b = ny(),
        n = antall(7, 4);
    for (let i = 0; i < n; i++) {
        const x = -2 + (i * 4) / (n - 1);
        stang(
            b,
            [x, -0.4, 0],
            [x + (tilf() - 0.5) * 0.12, 2.3 + tilf() * 0.4, 0],
            0.11,
            0.03,
            en(BARK),
            5
        );
    }
    for (let k = 0; k < antall(6, 3); k++) {
        const y = 0.25 + k * (K.fin ? 0.32 : 0.65);
        slange(
            b,
            Array.from({ length: n }, (_, i): V3 => [
                -2.05 + (i * 4.1) / (n - 1),
                y + (tilf() - 0.5) * 0.06,
                ((i + k) % 2 ? 1 : -1) * 0.12,
            ]),
            0.07,
            0.07,
            en(PLANKE),
            antall(12, 5),
            4
        );
    }
    return b.geo(0.24);
};
/** Boden: en disk av flettverk under et seil, med lykter og kongler. */
const bod = () => {
    fro(776);
    const b = ny();
    b.boks(4.4, 1, 0.9, PLANKE[1], 0, 0.5, 0.7).boks(4.7, 0.12, 1.15, PLANKE[2], 0, 1.06, 0.7);
    for (const s of [-1, 1]) {
        stang(b, [s * 2.2, -0.2, 1.1], [s * 2.2, 3, 1.1], 0.1, 0.08, BARK[1], 6);
        stang(b, [s * 2.2, -0.2, -1.2], [s * 2.2, 3.7, -1.2], 0.1, 0.08, BARK[1], 6);
        lanterne(b, s * 2.1, 2.5, 1.2, 0);
    }
    for (const d of [1, -1])
        toy(
            b,
            antall(12, 6),
            antall(6, 3),
            (u, v) => [
                (d > 0 ? u - 0.5 : 0.5 - u) * 4.9,
                3.05 + v * 0.7 - Math.sin(u * Math.PI) * 0.35 * (1 - v * 0.4) + d * 0.012,
                1.5 - v * 2.9,
            ],
            (x) => (Math.floor((x + 5) * 1.05) % 2 ? FLAGG[0] : FLAGG[2])
        );
    for (let i = 0; i < antall(6, 2); i++) {
        const x = -1.7 + i * 0.65;
        dreid(
            b,
            [
                [0.16, 0],
                [0.2, 0.2],
                [0.09, 0.34],
            ],
            8,
            i % 2 ? LYSET : '#8a5d38',
            x,
            1.12,
            0.75
        );
    }
    return b.geo(0.22);
};
const stolpelykt = () => {
    fro(777);
    const b = ny();
    slange(
        b,
        [
            [0, -0.3, 0],
            [0.1, 1.4, 0],
            [0, 2.7, 0],
            [0.55, 3.2, 0],
        ],
        0.13,
        0.06,
        BARK[1],
        8,
        6
    );
    stang(b, [0.55, 3.2, 0], [0.55, 2.85, 0], 0.02, 0.02, TAU, 3);
    ball(b, 0.24, LYSET, 0.55, 2.6, 0, 0, 0, 0, [1, 1.35, 1], 1);
    ring(b, 0.2, 0.03, MORK, 6.29, antall(8, 5), 0.55, 2.85, 0, Math.PI / 2);
    return b.geo(0.2);
};

export const modeller: Record<string, Modell> = {
    taarn_store: {
        lag: storetreet,
        lykter: [
            [1.75, 2.1, 3.2],
            [-1.75, 2.1, 3.2],
            [0, 22, 0],
        ],
        pipe: [2.2, OPPE + 5, -2.4],
    },
    taarn_vest: { lag: brutre(0, VEST) },
    taarn_ost: { lag: brutre(1, OST) },
    taarn_hus: {
        lag: trehus(0, 3.4),
        vegger: [
            [0, 0, 0.95, 0.95, 3.2],
            [0, 2.75, 0.45, 0.25, 3],
        ],
        lykter: [[0.8, 5.1, 2]],
        pipe: [-0.95, 7.8, -0.5],
    },
    taarn_hus2: {
        lag: trehus(1, 4.8),
        vegger: [
            [0, 0, 0.95, 0.95, 4.6],
            [0, 2.75, 0.45, 0.25, 4.4],
        ],
        lykter: [[0.8, 6.5, 2]],
        pipe: [-0.95, 9.2, -0.5],
    },
    taarn_bru0: { lag: hengebru(brulengde(BRUER[0]), 0) },
    taarn_bru1: { lag: hengebru(brulengde(BRUER[1]), 1) },
    taarn_trapp: { lag: trapp },
    taarn_port: {
        lag: port,
        vegger: [
            [-4.1, 0, 1, 1, 7],
            [4.1, 0, 1, 1, 7],
        ],
        lykter: [
            [-4.1, 6.6, 0],
            [4.1, 6.6, 0],
        ],
    },
    taarn_gjerde: { lag: flett, vegger: [[0, 0, 2, 0.2, 2.4]] },
    taarn_bod: {
        lag: bod,
        vegger: [[0, 0.7, 2.3, 0.55, 1.2]],
        lykter: [
            [2.1, 2.4, 1.4],
            [-2.1, 2.4, 1.4],
        ],
    },
    taarn_lykt: { lag: stolpelykt },
};

/** Alt du kan gå på der oppe: trappa, de tre plassene og bruene, med tau langs kantene. */
const oppe = (t: Tegner) => {
    const y = t.y(0, 0) + OPPE,
        { flater, vegger } = t.ut,
        tau = (x: number, z: number, r: number, hl: number) => {
            const [a, b] = t.p(x, z);
            vegger.push({ x: a, z: b, r, hl, hb: 0.06, y0: y - 0.15, y1: y + 1, glatt: true });
        };
    for (const [q, stammen] of [
        [STORE, 3.75],
        [VEST, 1],
        [OST, 1],
    ] as const) {
        const [x, z] = t.p(q.x, q.z);
        flater.push({ x, z, r: 0, hl: q.r, hb: q.r, y, rund: true });
        // Stammen er smal ved bakken. Der oppe er huset rundt den bredere.
        const nede = Math.min(stammen, 3.2);
        vegger.push({ x, z, r: 0, hl: nede, hb: nede, rund: true, y1: y - 0.3 });
        vegger.push({ x, z, r: 0, hl: stammen, hb: stammen, rund: true, y0: y - 0.2, y1: y + 5 });
        const n = STOLPER(q),
            d = q.r - 0.18;
        for (let i = 0; i < n; i++) {
            const a = ((i + 0.5) / n) * 6.283;
            if (lukket(q, (i / n) * 6.283) && lukket(q, ((i + 1) / n) * 6.283))
                tau(q.x + Math.sin(a) * d, q.z + Math.cos(a) * d, a, (d * 3.1416) / n + 0.05);
        }
    }
    BRUER.forEach((bru, i) => {
        const [a, b] = bru,
            r = Math.atan2(b.x - a.x, b.z - a.z),
            l = brulengde(bru),
            d = a.r - 0.35 + l / 2,
            x = a.x + Math.sin(r) * d,
            z = a.z + Math.cos(r) * d,
            [wx, wz] = t.p(x, z);
        t.ut.ting.push({ m: `taarn_bru${i}`, x: wx, z: wz, r, y });
        flater.push({ x: wx, z: wz, r, hl: 0.9, hb: l / 2 + 0.3, y });
        for (const s of [-1, 1])
            tau(
                x + Math.cos(r) * s * 0.92,
                z - Math.sin(r) * s * 0.92,
                r + Math.PI / 2,
                l / 2 - 0.2
            );
    });
    const { x, z, l, b } = TRAPP,
        [wx, wz] = t.p(x, z),
        r = -Math.PI / 2;
    t.ut.ting.push({ m: 'taarn_trapp', x: wx, z: wz, r });
    flater.push({ x: wx, z: wz, r, hl: b / 2, hb: l / 2, y: y - OPPE, stig: OPPE });
    // Under trappa er det stolper. Der går ingen gjennom.
    for (const [dx, hb, h] of [
        [-3.6, 2.2, 3.4],
        [0.6, 2, 1.7],
    ])
        vegger.push({ x: wx + dx, z: wz, r, hl: b / 2 - 0.1, hb, y1: y - OPPE + h });
};

export const tegn = (t: Tegner) => {
    t.baal(0, 0, [2.7, -2.2, -0.7]);
    t.bygg('taarn_store', STORE.x, STORE.z, 0);
    t.bygg('taarn_vest', VEST.x, VEST.z, 0);
    t.bygg('taarn_ost', OST.x, OST.z, 0);
    oppe(t);
    t.bruk('bank', STORE.x, STORE.z + 4.1, 0, {
        fram: 2,
        folk: [2.3, 0.6],
        skilt: ['stolpe', -2.6, 0.4, 3.3, 1],
    });
    // Markedet og benken står i skyggen under hver sin plass.
    const mr = -Math.PI / 2;
    t.bygg('taarn_bod', 15.6, 1.5, mr);
    t.bruk('marked', 15.6, 1.5, mr, { fram: 2.6, folk: [0, -0.4], skilt: ['mast', 0, 0.7, 4.7] });
    t.bruk('arbeidsbenk', -15.4, 4, Math.PI / 2, {
        folk: [2.2, 0.3],
        skilt: ['stolpe', -2.4, -0.3, 3.3, 1],
    });
    const gr = t.mot(13, 13.5);
    t.bruk('gryte', 13, 13.5, gr, { folk: [-1.6, 0.2], skilt: ['stolpe', 1.9, -1.4, 3.3, -1] });
    t.sett('langbord', 17.4, 11.8, gr - 0.4);
    t.folk('sitte', 18.1, 12.4, gr - 0.4);
    t.bruk('skyss', -9, 16.5, 2.55, { folk: [2.6, 1], skilt: ['stolpe', -3, 0, 3.3, -1] });
    for (const [m, x, z] of (
        [
            ['taarn_hus', -12.5, -25.5],
            ['taarn_hus2', 22.5, 14],
            ['taarn_hus', -21.5, 15.5],
            ['taarn_hus2', -26, -2.5],
            ['taarn_hus', 26.2, -6.5],
            ['taarn_hus2', 6.5, -27],
            ['taarn_hus', 15.5, 22.5],
            ['taarn_hus2', -14, 24.5],
            ['taarn_hus', -4, 27],
        ] as const
    ).slice(0, 3 + t.hus * 2))
        t.bygg(m, x, z);
    for (const [x, z] of [
        [-9.5, 8.5],
        [9.8, 7.4],
        [9.4, -10.4],
        [-10.5, -13],
    ])
        if (t.fri(x, z, 2.6)) t.lykt(x, z, 'taarn_lykt', 2.6);
    for (const [m, x, z, r] of [
        ['ved', 9.6, 17.6, 0.5],
        ['tonne', 17.7, -2.9, 0],
        ['tonne', 18.6, -2.1, 0],
        ['sekker', 14.2, 5.6, 0.5],
        ['kasse', -17, 7.4, 0.3],
        ['sekker', -6.8, -13.4, 0.2],
    ] as const)
        t.sett(m, x, z, r);
    for (const a of t.veier) t.bygg('taarn_port', Math.sin(a) * 28.5, Math.cos(a) * 28.5, a);
    t.gjerde('taarn_gjerde', 32, 4.05, 4.6);
};
