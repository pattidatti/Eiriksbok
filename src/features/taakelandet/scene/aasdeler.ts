// Delene til historien i Åsene: vardene, speilet, grinda, stolen til Halvard og halsbåndet til ulven.
// Reglene står i regler/aasfolk.ts, og det som skjer i hendelser/aasene.ts.

import { fro, ny, tilf, undertak, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang, toy } from './former';
import { K } from './hus';

const TRE = ['#a87443', '#b98350', '#96643a'],
    STEIN = ['#8f8a96', '#7f7a88', '#a09ba8', '#747080'],
    KOBBER = '#e08a4a',
    KOBBER2 = '#b9622e',
    SKINN = '#8a5a3a',
    TAU = Math.PI * 2;
const ferdig = (b: Bygg, skygge = 0.22) => undertak(b.geo(skygge), 1e3);

/* ---------- det du lager ---------- */
/** Solspeilet: ei blank kobberskive i en ramme med skinn og snorer. Midten er i nullpunktet, og det ser mot +z. */
export const speilskive = (b: Bygg, r = 0.5) => {
    const n = 22;
    dreid(
        b,
        [
            [r * 0.78, 0],
            [r * 0.5, 0.035 * r],
            [0, 0.05 * r],
        ],
        n,
        (x, y) => (Math.sin(x * 5 + y * 40) > 0.75 ? '#ffd9a8' : '#f4b071'),
        0,
        0,
        0,
        Math.PI / 2
    );
    // Blankt der sola treffer.
    ball(b, r * 0.2, '*#fff3cf', -r * 0.24, r * 0.26, r * 0.03, 0, 0, 0, [1.3, 0.8, 0.12], 1);
    ring(b, r * 0.8, r * 0.05, KOBBER2, TAU, n);
    ring(b, r, r * 0.08, TRE[0], TAU, n);
    for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        stang(
            b,
            [Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0],
            [Math.sin(a + 0.12) * r, Math.cos(a + 0.12) * r, 0],
            r * 0.025,
            r * 0.025,
            '#f1e2c4',
            4
        );
    }
    // Skinnet bak, og ei løkke til å holde i.
    dreid(
        b,
        [
            [r * 0.95, 0],
            [0, -0.06 * r],
        ],
        n,
        SKINN,
        0,
        0,
        -0.02 * r,
        Math.PI / 2
    );
};
/** Halsbåndet: skinn med nagler, og et rundt merke av kobber. */
export const baandet = (b: Bygg, r = 0.36) => {
    ring(b, r, r * 0.17, SKINN, TAU, 18, 0, 0, 0, Math.PI / 2, 0, 0, [1, 1, 1.5]);
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + 0.35;
        ball(b, r * 0.09, KOBBER, Math.sin(a) * r * 1.16, 0, Math.cos(a) * r * 1.16, 0, 0, 0, 1, 1);
    }
    dreid(
        b,
        [
            [r * 0.4, 0],
            [r * 0.4, r * 0.1],
            [0, r * 0.13],
        ],
        14,
        '#f0a565',
        0,
        -r * 0.5,
        r * 1.16,
        Math.PI / 2
    );
    // Et lite horn på merket, så alle ser at den hører til geitene.
    slange(
        b,
        [
            [-r * 0.16, -r * 0.6, r * 1.31],
            [0, -r * 0.34, r * 1.33],
            [r * 0.2, -r * 0.5, r * 1.31],
        ],
        r * 0.05,
        r * 0.025,
        KOBBER2,
        6,
        4
    );
};
/** Bærestolen: et sete med rygg av flettede greiner og to stropper. Setet er i y = 0, og ryggen din er i -z. */
export const stolen = (b: Bygg) => {
    b.boks(0.62, 0.07, 0.42, TRE[1], 0, 0, 0.24);
    for (const s of [-1, 1]) {
        stang(b, [s * 0.29, -0.28, 0.02], [s * 0.29, 0.78, 0.02], 0.045, 0.04, TRE[0], 7);
        stang(b, [s * 0.29, -0.25, 0.04], [s * 0.29, 0, 0.42], 0.03, 0.03, TRE[2], 5);
        slange(
            b,
            [
                [s * 0.2, 0.62, 0],
                [s * 0.22, 0.5, -0.34],
                [s * 0.24, 0, -0.3],
                [s * 0.22, -0.16, 0],
            ],
            0.04,
            0.04,
            SKINN,
            9,
            5
        );
    }
    for (let i = 0; i < 6; i++)
        slange(
            b,
            [
                [-0.31, 0.14 + i * 0.11, 0.02],
                [0, 0.15 + i * 0.11, i % 2 ? 0.05 : -0.02],
                [0.31, 0.14 + i * 0.11, 0.02],
            ],
            0.032,
            0.032,
            i % 2 ? '#c9a26b' : '#b98d55',
            7,
            5
        );
    ball(b, 0.24, '#b8503f', 0, 0.06, 0.24, 0, 0, 0, [1.15, 0.3, 0.8], 1);
};

/* ---------- vardene ---------- */
/** En varde: en rund steinhaug med ei jernkurv full av ved. `hoy` er den store til Jorunn. */
const varde = (hoy: boolean, svidd: boolean) => () => {
    fro(hoy ? 841 : 842);
    const b = ny(),
        h = hoy ? 3.6 : 2.3,
        r0 = hoy ? 2 : 1.45,
        lag = Math.round(h / 0.42);
    dreid(
        b,
        [
            [r0 * 0.9, -0.5],
            [r0 * 0.82, h * 0.3],
            [r0 * 0.5, h],
            [0, h],
        ],
        10,
        svidd ? '#5a545f' : STEIN[1]
    );
    for (let i = 0; i < lag; i++) {
        const u = i / lag,
            r = r0 * (1 - u * 0.47),
            n = Math.max(6, Math.round((K.fin ? 9 : 6) * (1 - u * 0.3)));
        for (let k = 0; k < n; k++) {
            const a = ((k + (i % 2) * 0.5) / n) * TAU;
            b.stein(
                0.34 + tilf() * 0.16,
                svidd && u > 0.6 ? '#4a4550' : STEIN[Math.floor(tilf() * 4)],
                Math.sin(a) * r * 0.93,
                0.1 + u * h,
                Math.cos(a) * r * 0.93,
                tilf() * 3,
                k + i
            );
        }
    }
    // Kurva og veden.
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU,
            q = r0 * 0.42;
        stang(
            b,
            [Math.sin(a) * q, h - 0.1, Math.cos(a) * q],
            [Math.sin(a) * q * 1.6, h + 0.9, Math.cos(a) * q * 1.6],
            0.05,
            0.04,
            '#3d374a',
            4
        );
    }
    ring(b, r0 * 0.67, 0.05, '#3d374a', TAU, 14, 0, h + 0.86, 0, Math.PI / 2);
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
            q = r0 * 0.5;
        stang(
            b,
            [Math.sin(a) * q, h + 0.1, Math.cos(a) * q],
            [-Math.sin(a) * q * 0.7, h + 0.95 + (i % 3) * 0.16, -Math.cos(a) * q * 0.7],
            0.11,
            0.09,
            svidd ? ['#2f2630', '#3d333c', '#4a3a38'][i % 3] : TRE[i % 3],
            6
        );
    }
    if (hoy)
        // Trinn opp til kurva, så Jorunn når opp.
        for (let i = 0; i < 7; i++)
            b.boks(
                0.9,
                0.16,
                0.5,
                STEIN[i % 3],
                0,
                0.3 + i * 0.46,
                r0 * (1.08 - i * 0.078),
                0,
                0,
                0
            );
    return ferdig(b);
};
/** Stativet speilet henger i på Storvarden. Skiva er en egen del, så den kan snu seg. */
const stativ = () => {
    const b = ny();
    for (const s of [-1, 1]) {
        stang(b, [s * 0.95, -0.2, 0.35], [s * 0.86, 2.2, 0], 0.09, 0.07, TRE[0], 7);
        stang(b, [s * 1, -0.2, -0.5], [s * 0.86, 1.7, 0], 0.07, 0.06, TRE[2], 6);
        ball(b, 0.1, '#3d374a', s * 0.84, 1.75, 0, 0, 0, 0, 1, 1);
    }
    stang(b, [-0.95, 0.5, 0.2], [0.95, 0.5, 0.2], 0.05, 0.05, TRE[1], 5);
    return ferdig(b);
};
/** Speilet når det ligger på bakken, med sprukket ramme. */
const skive = () => {
    const b = ny();
    speilskive(b, 0.78);
    return ferdig(b, 0.1);
};

/* ---------- vogna, leiren og hiet ---------- */
/** Ostene og melkespannene som ligger strødd rundt vogna. */
const last = () => {
    fro(845);
    const b = ny();
    for (const [x, z, l] of [
        [-2.4, 1.2, 1],
        [-1.7, 2, 0],
        [2.6, 0.4, 0],
        [2.1, -1.5, 1],
    ] as const) {
        const q = ny();
        dreid(
            q,
            [
                [0.24, 0],
                [0.32, 0.12],
                [0.32, 0.3],
                [0.2, 0.44],
                [0.24, 0.52],
            ],
            11,
            '#9aa0ae'
        );
        ring(q, 0.33, 0.03, '#6a6478', TAU, 11, 0, 0.2, 0, Math.PI / 2);
        if (l) b.del(q, x, 0.3, z, x);
        else b.del(q, x, 0, z);
    }
    for (const [x, z] of [
        [-1.2, 2.7],
        [1.7, 1.8],
        [3, 1.4],
    ])
        dreid(
            b,
            [
                [0.34, 0],
                [0.36, 0.1],
                [0.33, 0.22],
                [0, 0.23],
            ],
            13,
            '#f2cf6a',
            x,
            0.02,
            z
        );
    // Et gjerde som er tråkket ned.
    for (let i = 0; i < 4; i++)
        stang(
            b,
            [3.6 + i * 0.5, 0.1, -2.4 + i * 0.2],
            [5 + i * 0.3, 0.16 + (i % 2) * 0.2, -0.6],
            0.06,
            0.05,
            TRE[i % 3],
            5
        );
    return ferdig(b);
};
/** Grinda til geitene i leiren: en ring av skjeve staur. Åpningen vender mot -x. */
const kve = () => {
    fro(846);
    const b = ny(),
        R = 4.6,
        n = 26;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
            x = Math.sin(a) * R,
            z = Math.cos(a) * R;
        if (x < -R * 0.94) continue;
        stang(
            b,
            [x, -0.3, z],
            [x * (1 + (tilf() - 0.5) * 0.08), 1.35 + tilf() * 0.5, z * (1 + (tilf() - 0.5) * 0.08)],
            0.1,
            0.05,
            TRE[i % 3],
            5
        );
    }
    for (const y of [0.55, 1.05])
        slange(
            b,
            Array.from({ length: 15 }, (_, i): [number, number, number] => {
                const a = -Math.PI / 2 + 0.3 + (i / 14) * (TAU - 0.6);
                return [Math.sin(a) * R, y + Math.sin(i * 2) * 0.08, Math.cos(a) * R];
            }),
            0.07,
            0.07,
            TRE[2],
            40,
            5
        );
    return ferdig(b);
};
/** Selve porten i grinda. Hengslet er i nullpunktet, og den går langs z. */
const led = () => {
    const b = ny();
    for (const y of [0.35, 0.8, 1.2]) stang(b, [0, y, 0], [0, y, 2.5], 0.06, 0.05, TRE[1], 5);
    for (const z of [0.1, 1.25, 2.4]) stang(b, [0, 0.1, z], [0, 1.4, z], 0.06, 0.05, TRE[0], 5);
    stang(b, [0, 0.35, 0.1], [0, 1.2, 2.4], 0.05, 0.05, TRE[2], 5);
    // Tussene har bundet den med et helt garnnøste.
    ball(b, 0.2, '#c8503a', 0, 0.85, 2.45, 0, 0, 0, [0.8, 1, 0.8], 1);
    return ferdig(b);
};
/** Hiet til Gammelulven: store steiner som lener seg mot hverandre, med gress oppå. */
const hi = () => {
    fro(848);
    const b = ny();
    for (const [x, y, z, r] of [
        [-2.3, 0.6, -0.4, 1.7],
        [2.3, 0.5, -0.5, 1.6],
        [0, 0.8, -2.8, 2.1],
        [-1.2, 2.5, -1.3, 1.5],
        [1.3, 2.4, -1.4, 1.45],
        [-3.6, 0.1, 1, 0.8],
        [3.5, 0, 1.2, 0.7],
    ])
        b.stein(r, STEIN[Math.floor(tilf() * 4)], x, y, z, r * 3, r * 7);
    ball(b, 1.5, '#1d1a24', 0, 0.6, -1, 0, 0, 0, [1, 1, 0.8], 1);
    for (let i = 0; i < 26; i++) {
        const a = tilf() * TAU,
            q = tilf() * 2;
        b.kjegle(
            0.12,
            0.4 + tilf() * 0.3,
            3,
            ['#6f9f45', '#8dbb55', '#5b8a3a'][i % 3],
            Math.sin(a) * q,
            3.6 - q * 0.35,
            -1.4 + Math.cos(a) * q * 0.7,
            0.2,
            i
        );
    }
    // Ull fra geitene, så det er mykt å ligge der.
    for (let i = 0; i < 7; i++)
        ball(
            b,
            0.32,
            i % 2 ? '#f4ecdc' : '#e4d8c2',
            -1 + i * 0.34,
            0.12,
            0.4 + (i % 2) * 0.3,
            0,
            0,
            0,
            [1.2, 0.5, 1],
            1
        );
    return ferdig(b);
};
/** Benken Halvard sitter på. */
const benk = () => {
    const b = ny();
    stang(b, [-1.1, 0.42, 0], [1.1, 0.42, 0], 0.24, 0.22, TRE[2], 9);
    b.boks(2.1, 0.07, 0.42, '#d0a06a', 0, 0.62, 0);
    for (const s of [-0.8, 0.8]) b.stein(0.3, STEIN[0], s, 0.1, 0, 1, s);
    return ferdig(b);
};
/** Flagget Jorunn vifter med: et hvitt skinn på en stang. Det står på Storvarden når alt er over. */
const vimpel = () => {
    const b = ny();
    stang(b, [0, -0.3, 0], [0, 5.4, 0], 0.09, 0.06, TRE[0], 6);
    for (const d of [1, -1])
        toy(
            b,
            8,
            4,
            (u, v) => [
                0.06 + (d > 0 ? u : 1 - u) * 1.9,
                5.2 - v * 0.95 * (1 - (d > 0 ? u : 1 - u) * 0.4) - (d > 0 ? u : 1 - u) * 0.15,
                Math.sin((d > 0 ? u : 1 - u) * 6) * 0.14 + d * 0.012,
            ],
            (x) => (x < 0.66 ? '#e8604a' : x < 1.3 ? '#fff4dc' : '#ffcf5a')
        );
    return ferdig(b, 0.1);
};
const enkelt = (f: (b: Bygg) => void) => () => {
    const b = ny();
    f(b);
    return ferdig(b, 0.12);
};
export const AASMODELLER = {
    storvarde: varde(true, false),
    varde: varde(false, false),
    sviddvarde: varde(false, true),
    stativ,
    skive,
    last,
    kve,
    led,
    hi,
    benk,
    vimpel,
    stol: enkelt(stolen),
    baand: enkelt((b) => baandet(b)),
};
