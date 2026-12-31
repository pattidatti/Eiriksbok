// Elva: landsbyen til fiskere og pottemakere. Veggene er av hvitkalket leire mellom blåmalte bjelker, og takene er
// tykke av siv. Krukkene med bølger på står over alt: på portstolpene, på mønene og i lyktene langs veien ned til
// brygga. Vertshuset er åpent mot plassen, så du kan gå rett inn.

import { fro, ny, tilf, type Bygg } from '../bygg';
import { ball, dreid, ring, slange, stang, toy } from '../former';
import { K, dor, lanterne, vindu } from '../hus';
import { krukka, medLeire } from '../elvdeler';
import { BRYGGA, EILIFS, PLASSEN } from '../../regler/elvfolk';
import { STED, veiVed } from '../../regler/kart';
import { Ildsted } from '../ild';
import { Tegner, antall, en, skraatak, skrog, stein, utenMose, type Modell } from './deler';

const KALK = ['#f3ead8', '#eee2cb', '#f8f1e2'],
    BLAA = '#2f6f94',
    LYSBLAA = '#5aa0bf',
    MORK = '#234f6b',
    LEIRE = ['#c9704a', '#b86240', '#d98a5e', '#a9583a'],
    SIV = ['#e0b654', '#d3a646', '#ecc66c', '#c39638'],
    SIVMORK = '#94702f',
    GRUNN = ['#8f9aa5', '#7f8a96', '#a3adb6', '#737e8a'],
    TRE = ['#a87443', '#b98350', '#96643a', '#c4945f'],
    HVIT = '#fff6e4',
    TAU = Math.PI * 2,
    /** Så høyt står vannet, og så høyt ligger dekket på brygga. */
    VANN = 8.08,
    DEKK = 9.42;

/* ---------- byggemåten ---------- */
/** Et tak av siv: tykt og rundt i kantene, med bunter som ligger over hverandre, og et mønster langs mønet. */
const sivtak = (
    b: Bygg,
    o: { l: number; b: number; h: number; y: number; x?: number; z?: number; ry?: number }
) =>
    skraatak(
        b,
        {
            ...o,
            lag: [
                [0.1, SIVMORK, 0.12],
                [0.3, SIV[1], 0],
            ],
        },
        (d, p) => {
            const l = Math.hypot(o.h, o.b / 2),
                rader = antall(Math.round(l / 0.85), 0);
            for (const s of [-1, 1]) {
                // Hver rad er ei tykk matte av siv, med ujevn kant nederst der stråene stikker ut.
                for (let r = rader - 1; r >= 0; r--) {
                    const n = Math.round(o.l * 5),
                        kant = Array.from({ length: n + 1 }, () => tilf());
                    toy(
                        d,
                        n,
                        3,
                        (u, v) => {
                            const w = s > 0 ? u : 1 - u,
                                i = Math.round(w * n),
                                q = p(
                                    (w - 0.5) * (o.l + 0.06),
                                    (r + v * (1.05 + kant[i] * 0.16)) / rader,
                                    s
                                );
                            return [
                                q[0],
                                q[1] + 0.33 + Math.sin(v * 2.4) * 0.15 + kant[i] * 0.05,
                                q[2] + s * v * 0.05,
                            ];
                        },
                        (x, _y, z) =>
                            SIV[
                                Math.abs(
                                    Math.floor(x * 5.3) * 7 + Math.floor(Math.abs(z) * 1.7) * 3
                                ) % 4
                            ]
                    );
                }
                // Mønet er bundet fast med vidjer i kryss, så det ser ut som bølger.
                if (K.fin) {
                    const n = Math.round(o.l / 0.8),
                        l2: [number, number, number][] = [];
                    for (let i = 0; i <= n; i++) {
                        const q = p(-o.l / 2 + (i * o.l) / n, i % 2 ? 0.1 : 0.24, s);
                        l2.push([q[0], q[1] + 0.5, q[2]]);
                    }
                    slange(d, l2, 0.05, 0.05, BLAA, n * 5, 4);
                }
            }
            const m = p(0, 0, 1);
            stang(
                d,
                [-o.l / 2 - 0.1, m[1] + 0.42, 0],
                [o.l / 2 + 0.1, m[1] + 0.42, 0],
                0.24,
                0.24,
                SIV[2],
                antall(9, 5)
            );
        }
    );
/** Vegger av leire mellom bjelker. `aapen` er uten forvegg. */
const bindverk = (
    b: Bygg,
    l: number,
    br: number,
    h: number,
    y: number,
    farge = BLAA,
    aapen = false
) => {
    const plate = (lx: number, bx: number, x: number, z: number) =>
            b.boks(lx, h, bx, KALK[1], x, y + h / 2, z),
        bj = (p: [number, number, number], q: [number, number, number], r = 0.1) =>
            stang(b, p, q, r, r, farge, antall(6, 4)),
        z0 = -br / 2,
        z1 = br / 2;
    if (aapen) {
        plate(l, 0.2, 0, z0);
        for (const s of [-1, 1]) plate(0.2, br, (s * l) / 2, 0);
    } else b.boks(l, h, br, KALK[1], 0, y + h / 2, 0);
    for (const x of [-l / 2, l / 2])
        for (const z of [z0, z1]) bj([x, y - 0.1, z], [x, y + h, z], 0.15);
    if (!K.fin) return;
    const vegg = (n: number, punkt: (u: number, v: number) => [number, number, number]) => {
        for (const v of [0, 0.5, 1]) bj(punkt(0, v), punkt(1, v), v === 0.5 ? 0.075 : 0.1);
        for (let i = 1; i < n; i++) bj(punkt(i / n, 0), punkt(i / n, 1), 0.085);
        // Skråbjelkene i hjørnene holder huset stivt.
        bj(punkt(0, 0), punkt(1 / n, 0.5), 0.07);
        bj(punkt(1, 0), punkt(1 - 1 / n, 0.5), 0.07);
        // Litt ujevn puss, så veggen ikke er helt flat.
        for (let i = 0; i < (aapen ? 0 : n * 3); i++) {
            const q = punkt(0.08 + tilf() * 0.84, 0.12 + tilf() * 0.76);
            ball(
                b,
                0.2 + tilf() * 0.12,
                en(KALK),
                q[0] * 0.992,
                q[1],
                q[2] * 0.985,
                0,
                0,
                0,
                0.75,
                0
            );
        }
    };
    const n = Math.max(3, Math.round(l / 1.7)),
        m = Math.max(2, Math.round(br / 1.9));
    if (!aapen) vegg(n, (u, v) => [(u - 0.5) * l, y + v * h, z1]);
    vegg(n, (u, v) => [(u - 0.5) * l, y + v * h, z0]);
    for (const s of [-1, 1]) vegg(m, (u, v) => [(s * l) / 2, y + v * h, (u - 0.5) * br]);
};
/** Et bånd av bølger, som på krukkene. */
const bolger = (b: Bygg, x0: number, x1: number, y: number, z: number, c = LYSBLAA, ut = 0.12) => {
    if (!K.fin) return;
    const n = Math.round(Math.abs(x1 - x0) * 5);
    slange(
        b,
        Array.from({ length: n + 1 }, (_, i): [number, number, number] => [
            x0 + ((x1 - x0) * i) / n,
            y + Math.sin(i * 1.25) * ut,
            z,
        ]),
        0.05,
        0.05,
        c,
        n * 2,
        4
    );
};
/** Gavlen: leire i en trekant, med en krukke malt på. */
const gavlene = (b: Bygg, l: number, br: number, h: number, y: number, farge = BLAA) => {
    b.gavl(l - 0.06, br, h, KALK[0], 0, y, 0);
    for (const s of [-1, 1]) {
        const x = (s * l) / 2;
        for (const e of [-1, 1])
            stang(b, [x, y, (e * br) / 2], [x, y + h, 0], 0.09, 0.09, farge, 5);
        stang(b, [x, y, 0], [x, y + h * 0.95, 0], 0.08, 0.08, farge, 5);
    }
};
const krukkerad = (b: Bygg, x: number, y: number, z: number, n: number, d = 0.62) => {
    for (let i = 0; i < n; i++) krukka(b, x + (i - (n - 1) / 2) * d, y, z);
};

/* ---------- husene ---------- */
/** Vertshuset «Den fulle krukka»: åpent mot plassen, med golv, bord, disk og peis. */
const vertshus = () => {
    fro(751);
    const b = ny(),
        l = 12.4,
        br = 7.4,
        h = 3.1;
    b.boks(l + 0.5, 0.34, br + 0.6, GRUNN[1], 0, 0.0, 0.05);
    for (let i = 0; i < antall(18, 1); i++)
        b.boks(
            l / antall(18, 1) - 0.04,
            0.07,
            br + 0.3,
            TRE[i % 4],
            -l / 2 + ((i + 0.5) * l) / antall(18, 1),
            0.2,
            0.05
        );
    bindverk(b, l, br, h, 0.15, BLAA, true);
    // Stolpene i den åpne fronten, med knekter og et bølgebånd over.
    for (const x of [-l / 2, -2.1, 2.1, l / 2]) {
        stang(b, [x, 0, br / 2], [x, h + 0.3, br / 2], 0.19, 0.16, BLAA, 8);
        for (const e of [-1, 1])
            if (Math.abs(x + e * 0.9) < l / 2)
                stang(
                    b,
                    [x, h - 0.75, br / 2],
                    [x + e * 0.95, h + 0.1, br / 2],
                    0.09,
                    0.09,
                    LYSBLAA,
                    5
                );
    }
    b.boks(l + 0.4, 0.46, 0.3, KALK[0], 0, h + 0.3, br / 2);
    bolger(b, -l / 2 + 0.2, l / 2 - 0.2, h + 0.3, br / 2 + 0.17, BLAA);
    gavlene(b, l, br, 3.2, h + 0.35);
    sivtak(b, { l: l + 1.7, b: br + 2.2, h: 3.9, y: h - 0.05 });
    // Disken i venstre ende, med tønner og hyller med krukker bak.
    b.boks(0.75, 1, 3.6, TRE[2], -l / 2 + 1.75, 0.7, -0.9).boks(
        1,
        0.12,
        3.9,
        TRE[3],
        -l / 2 + 1.75,
        1.24,
        -0.9
    );
    for (const y of [1.1, 1.85]) {
        b.boks(0.5, 0.08, 4.4, TRE[1], -l / 2 + 0.42, y, -0.8);
        for (let i = 0; i < antall(6, 2); i++) {
            const u = ny();
            krukka(u);
            b.del(u, -l / 2 + 0.45, y + 0.04, -2.6 + i * 0.72, 0);
        }
    }
    for (const [x, z] of [
        [-l / 2 + 1.7, -1.9],
        [-l / 2 + 1.8, 0.1],
    ])
        dreid(
            b,
            [
                [0.1, 0],
                [0.12, 0.2],
                [0.09, 0.24],
            ],
            8,
            '#f0c668',
            x,
            1.3,
            z
        );
    // Peisen midt på bakveggen, av stein, med en gryte i.
    stein(b, 2.5, 1.7, 0.9, 1.2, 0.2, -br / 2 + 0.6, GRUNN);
    b.boks(1.5, 1.05, 0.5, '#3a3038', 1.2, 0.75, -br / 2 + 0.95);
    for (let i = 0; i < 3; i++)
        stang(
            b,
            [0.7 + i * 0.4, 0.3, -br / 2 + 1.12],
            [1.7 - i * 0.4, 0.45, -br / 2 + 1.16],
            0.09,
            0.08,
            TRE[2],
            6
        );
    b.kjegle(0.28, 0.62, 6, '*#ffb54a', 1.2, 0.72, -br / 2 + 1.1).kjegle(
        0.16,
        0.4,
        5,
        '*#fff0a0',
        1.2,
        0.66,
        -br / 2 + 1.22
    );
    b.boks(2.7, 0.16, 1.1, TRE[1], 1.2, 1.94, -br / 2 + 0.65);
    krukkerad(b, 1.2, 2.02, -br / 2 + 0.7, antall(3, 1), 0.8);
    stein(b, 1.3, 5.6, 0.9, 1.2, 2, -br / 2 + 0.35, GRUNN);
    b.boks(1.6, 0.2, 1.2, GRUNN[2], 1.2, 7.6, -br / 2 + 0.35);
    // To bord med benker, og mat på dem.
    for (const [x, z] of [
        [-1.9, 0.9],
        [3.9, 0.4],
    ]) {
        b.fas(0.04).boks(2.3, 0.13, 1.05, TRE[3], x, 1.05, z).fas(0);
        for (const e of [-1, 1]) {
            b.boks(0.13, 0.8, 0.8, TRE[2], x + e * 0.85, 0.62, z);
            b.boks(2.2, 0.1, 0.4, TRE[1], x, 0.68, z + e * 0.95);
            for (const u of [-0.8, 0.8]) b.boks(0.1, 0.45, 0.32, TRE[2], x + u, 0.42, z + e * 0.95);
        }
        ball(b, 0.2, '#e8b86a', x - 0.5, 1.2, z, 0, 0, 0, [1.3, 0.7, 1], 1);
        dreid(
            b,
            [
                [0.12, 0],
                [0.24, 0.12],
                [0.22, 0.14],
                [0, 0.08],
            ],
            antall(10, 6),
            LEIRE[2],
            x + 0.3,
            1.12,
            z + 0.1
        );
        dreid(
            b,
            [
                [0.08, 0],
                [0.09, 0.2],
                [0.07, 0.2],
                [0, 0.18],
            ],
            7,
            BLAA,
            x + 0.75,
            1.12,
            z - 0.2
        );
    }
    // En fisk over disken: den største noen har fått her.
    ball(
        b,
        0.5,
        (x) => (x > 0.3 ? '#9fb8c4' : '#6f94a8'),
        4.4,
        2.35,
        -br / 2 + 0.28,
        0,
        0,
        0.08,
        [1.9, 0.6, 0.34],
        2
    );
    b.kjegle(0.42, 0.55, 4, '#6f94a8', 3.2, 2.32, -br / 2 + 0.28, 0, 0, -Math.PI / 2);
    for (const s of [-1, 1]) lanterne(b, s * 2.1, 2.35, br / 2 + 0.3, 0);
    vindu(b, l / 2 + 0.12, 1.95, 0.4, Math.PI / 2, 0.8, 0.85, { kasse: true });
    // Krukka på taket: skiltet ingen kan gå glipp av.
    dreid(
        b,
        [
            [0.1, 0],
            [0.62, 0.12],
            [1.02, 0.75],
            [0.78, 1.42],
            [0.44, 1.72],
            [0.42, 1.95],
            [0.62, 2.1],
            [0.45, 2.12],
        ],
        antall(22, 10),
        (_x, y) => (y > 0.62 && y < 0.95 ? HVIT : y > 1.6 ? LEIRE[2] : LEIRE[0]),
        -3.4,
        h + 3.95,
        0
    );
    if (K.fin)
        slange(
            b,
            Array.from({ length: 49 }, (_, i): [number, number, number] => {
                const a = (i / 48) * TAU;
                return [
                    -3.4 + Math.sin(a) * 1.02,
                    h + 4.73 + Math.sin(a * 8) * 0.09,
                    Math.cos(a) * 1.02,
                ];
            }),
            0.055,
            0.055,
            BLAA,
            96,
            4
        );
    return utenMose(b, 0.2);
};
/** Et bolighus. `farge` er på bjelkene, døra og skoddene. */
const hus = (nr: number, l: number, br: number, h: number, farge: string) => () => {
    fro(752 + nr);
    const b = ny();
    stein(b, l + 0.35, 0.55, br + 0.35, 0, -0.2, 0, GRUNN);
    bindverk(b, l, br, h, 0.3, farge);
    gavlene(b, l, br, br * 0.44, h + 0.3, farge);
    sivtak(b, { l: l + 1.3, b: br + 1.8, h: br * 0.56, y: h - 0.05 });
    dor(b, -l * 0.18, 0.12, br / 2 + 0.12, 0, 1.15, 2, farge);
    vindu(b, l * 0.25, 1.75, br / 2 + 0.1, 0, 0.85, 0.85, { kasse: true });
    for (const s of [-1, 1]) vindu(b, s * (l / 2 + 0.1), 1.75, 0, (s * Math.PI) / 2, 0.75, 0.8);
    lanterne(b, -l * 0.18 + 0.95, 2.25, br / 2 + 0.2, 0);
    b.boks(1.6, 0.18, 0.9, GRUNN[2], -l * 0.18, 0.05, br / 2 + 0.6);
    // Pipa er av krukker uten bunn, stablet oppå hverandre.
    for (let i = 0; i < 4; i++)
        dreid(
            b,
            [
                [0.3, 0],
                [0.42, 0.25],
                [0.32, 0.55],
                [0.36, 0.6],
            ],
            antall(12, 7),
            LEIRE[i % 3],
            l * 0.26,
            h + br * 0.3 + i * 0.56,
            -br * 0.16
        );
    // Krukker ved døra, og noe grønt i en av dem.
    krukka(b, l * 0.25 + 1.1, 0.02, br / 2 + 0.6);
    krukka(b, l * 0.25 + 1.7, 0.02, br / 2 + 0.45);
    return utenMose(b, 0.22);
};
/** Boden: ei markise i blått og hvitt, og disken full av fisk og krukker. */
const bod = () => {
    fro(757);
    const b = ny();
    for (const x of [-2.2, 2.2]) {
        stang(b, [x, -0.1, 1], [x, 2.55, 1], 0.1, 0.09, BLAA, 7);
        stang(b, [x, -0.1, -1.1], [x, 3.2, -1.1], 0.1, 0.09, BLAA, 7);
    }
    for (const [z, y] of [
        [1, 2.55],
        [-1.1, 3.2],
    ])
        stang(b, [-2.4, y, z], [2.4, y, z], 0.08, 0.08, MORK, 6);
    toy(
        b,
        antall(20, 8),
        antall(8, 4),
        (u, v) => [(u - 0.5) * 5.2, 3.3 - v * 0.95 - Math.sin(v * 3.1) * 0.12, -1.25 + v * 2.75],
        (x) => (Math.floor((x + 10) * 1.55) % 2 ? '#fff6e4' : LYSBLAA)
    );
    // Kanten henger som bølger.
    for (let i = 0; i < antall(13, 0); i++)
        ball(
            b,
            0.21,
            i % 2 ? HVIT : LYSBLAA,
            -2.4 + i * 0.4,
            2.27,
            1.5,
            0,
            0,
            0,
            [1, 0.9, 0.22],
            1
        );
    b.boks(4, 0.95, 0.95, KALK[0], 0, 0.45, 0.75).boks(4.3, 0.12, 1.2, TRE[3], 0, 0.98, 0.75);
    bolger(b, -1.9, 1.9, 0.5, 1.25, BLAA, 0.13);
    krukkerad(b, -1.25, 1.04, 0.72, antall(3, 1), 0.72);
    b.boks(1.5, 0.22, 0.85, TRE[1], 1.15, 1.13, 0.75).boks(
        1.35,
        0.08,
        0.72,
        '#e6f1f6',
        1.15,
        1.24,
        0.75
    );
    for (let k = 0; k < antall(6, 2); k++)
        ball(
            b,
            0.13,
            k % 3 ? '#8fb0c0' : '#e08a6a',
            0.7 + (k % 3) * 0.42,
            1.34,
            0.6 + Math.floor(k / 3) * 0.32,
            0,
            0.3,
            0,
            [0.7, 0.6, 1.9],
            1
        );
    b.boks(4, 0.08, 0.5, TRE[1], 0, 1.4, -1.0);
    krukkerad(b, 0, 1.45, -1, antall(5, 2), 0.78);
    lanterne(b, 2.2, 2.1, 1.12, 0);
    return utenMose(b, 0.2);
};
/** Verkstedet uten smie: et tak av siv over arbeidsbenken, med bunter av siv og redskap. */
const skur = () => {
    fro(758);
    const b = ny(),
        l = 5.6,
        br = 4.2;
    b.boks(l + 0.2, 0.16, br + 0.2, GRUNN[2], 0, 0.02, 0);
    for (const x of [-l / 2 + 0.2, l / 2 - 0.2]) {
        stang(b, [x, 0, br / 2 - 0.2], [x, 2.8, br / 2 - 0.2], 0.15, 0.13, BLAA, 7);
        stang(b, [x, 0, -br / 2 + 0.2], [x, 2.8, -br / 2 + 0.2], 0.15, 0.13, BLAA, 7);
    }
    b.boks(l - 0.3, 1.5, 0.16, KALK[1], 0, 0.75, -br / 2 + 0.2);
    bolger(b, -l / 2 + 0.4, l / 2 - 0.4, 1.05, -br / 2 + 0.3, BLAA, 0.14);
    sivtak(b, { l: l + 1.2, b: br + 1.5, h: 2.1, y: 2.65 });
    for (let i = 0; i < 4; i++) bunt(b, -1.9 + i * 0.5, 0.05, -1.45, 0.12 - i * 0.05);
    lanterne(b, l / 2 - 0.2, 2.15, br / 2, 0);
    return utenMose(b, 0.2);
};
/** Ei bunt med siv, bundet med vidje. */
const bunt = (b: Bygg, x: number, y: number, z: number, hell = 0.1) => {
    for (let i = 0; i < antall(9, 3); i++) {
        const a = i * 2.4,
            r = i ? 0.12 : 0;
        stang(
            b,
            [x + Math.sin(a) * r, y, z + Math.cos(a) * r],
            [x + Math.sin(a) * r * 2.2 + hell, y + 1.9 + tilf() * 0.3, z + Math.cos(a) * r * 2.2],
            0.06,
            0.02,
            en(SIV),
            4
        );
    }
    ring(b, 0.19, 0.035, BLAA, TAU, 9, x + hell * 0.4, y + 0.85, z, Math.PI / 2);
};
const buntene = () => {
    fro(759);
    const b = ny();
    bunt(b, 0, 0, 0, 0.1);
    bunt(b, 0.5, 0, 0.1, -0.1);
    bunt(b, 0.2, 0, 0.5, 0);
    return utenMose(b, 0.24);
};
/** Ovnen til Eilif: en kuppel av leire med glør i munnen, og krukker til tørk rundt. */
const ovn = () => {
    fro(760);
    const b = ny();
    stein(b, 4, 0.6, 4, 0, -0.15, 0, GRUNN);
    dreid(
        b,
        [
            [1.75, 0],
            [1.85, 0.6],
            [1.65, 1.3],
            [1.15, 1.95],
            [0.55, 2.3],
            [0.46, 3],
            [0.6, 3.15],
            [0.4, 3.18],
        ],
        antall(26, 12),
        (_x, y) => (y > 1.7 && y < 1.95 ? HVIT : y > 2.9 ? '#6a4a42' : LEIRE[y > 1 ? 2 : 0]),
        0,
        0.4,
        0
    );
    if (K.fin)
        slange(
            b,
            Array.from({ length: 61 }, (_, i): [number, number, number] => {
                const a = (i / 60) * TAU;
                return [Math.sin(a) * 1.84, 1.25 + Math.sin(a * 9) * 0.1, Math.cos(a) * 1.84];
            }),
            0.07,
            0.07,
            BLAA,
            120,
            4
        );
    // Munnen, med glør innerst.
    b.boks(1.15, 0.95, 0.5, '#3a2a2c', 0, 0.92, 1.68);
    for (const s of [-1, 1]) b.boks(0.24, 1.15, 0.6, LEIRE[3], s * 0.66, 0.95, 1.72);
    b.boks(1.6, 0.26, 0.62, LEIRE[3], 0, 1.52, 1.7);
    b.boks(0.95, 0.24, 0.3, '*#ff8a3c', 0, 0.62, 1.84).boks(
        0.6,
        0.14,
        0.28,
        '*#ffd77a',
        0,
        0.74,
        1.88
    );
    return utenMose(b, 0.2);
};
/** Hylla der krukkene tørker før de brennes. */
const hylle = () => {
    fro(761);
    const b = ny();
    for (const x of [-1.9, 1.9])
        for (const z of [-0.35, 0.35]) stang(b, [x, -0.1, z], [x, 2.35, z], 0.08, 0.07, BLAA, 6);
    for (const y of [0.4, 1.35]) {
        b.boks(4.1, 0.09, 0.85, TRE[1], 0, y, 0);
        for (let i = 0; i < antall(5, 3); i++) krukka(b, -1.55 + i * antallsteg(), y + 0.05, 0);
    }
    sivtak(b, { l: 4.7, b: 1.7, h: 0.7, y: 2.3 });
    return utenMose(b, 0.2);
};
const antallsteg = () => antall(0.78, 1.5);
/** Krukker i en haug, noen på siden. */
const krukker = () => {
    fro(762);
    const b = ny();
    for (const [x, z] of [
        [0, 0],
        [0.8, 0.15],
        [0.35, 0.75],
        [-0.6, 0.6],
    ])
        krukka(b, x, 0, z);
    krukka(b, -0.75, 0, -0.35);
    return utenMose(b, 0.2);
};
/** Lykta: en stolpe med en blå krukke som lyser gjennom hullene. */
const lykt = () => {
    fro(763);
    const b = ny();
    stang(b, [0, -0.4, 0], [0, 3.1, 0], 0.11, 0.09, BLAA, 7);
    slange(
        b,
        [
            [0, 2.85, 0],
            [0.12, 3.2, 0],
            [0.42, 3.24, 0],
            [0.55, 3.0, 0],
        ],
        0.06,
        0.045,
        MORK,
        10,
        5
    );
    dreid(
        b,
        [
            [0.08, 0],
            [0.2, 0.08],
            [0.25, 0.26],
            [0.17, 0.44],
            [0.09, 0.5],
        ],
        antall(12, 8),
        (_x, y) => (y > 0.12 && y < 0.36 ? '*#ffdf94' : LEIRE[0]),
        0.55,
        2.45,
        0
    );
    ring(b, 0.255, 0.03, BLAA, TAU, antall(14, 7), 0.55, 2.71, 0, Math.PI / 2);
    // Et tau rundt stolpen.
    if (K.fin)
        for (let i = 0; i < 3; i++)
            ring(b, 0.12, 0.03, HVIT, TAU, 9, 0, 1.2 + i * 0.07, 0, Math.PI / 2);
    return utenMose(b, 0.2);
};
/** Porten: to høye stolper med hver sin store krukke, og et skilt med bølger mellom. */
const port = () => {
    fro(764);
    const b = ny();
    for (const s of [-1, 1]) {
        stein(b, 1.1, 1.1, 1.1, s * 3.7, -0.2, 0, GRUNN);
        stang(b, [s * 3.7, 0.8, 0], [s * 3.7, 4.9, 0], 0.22, 0.17, BLAA, 8);
        const u = ny();
        krukka(u);
        b.boks(0.7, 0.12, 0.7, TRE[2], s * 3.7, 4.95, 0);
        b.del(u, s * 3.7, 5, 0, 0);
        stang(b, [s * 3.7, 3.6, 0], [s * 2.7, 4.55, 0], 0.09, 0.09, LYSBLAA, 5);
        lanterne(b, s * 3.05, 3, 0.2, 0);
    }
    stang(b, [-4.2, 4.6, 0], [4.2, 4.6, 0], 0.15, 0.15, BLAA, 7);
    b.fas(0.06).boks(3.7, 0.95, 0.14, KALK[0], 0, 3.85, 0).fas(0);
    for (const z of [0.1, -0.1]) {
        bolger(b, -1.65, 1.65, 4.05, z, BLAA, 0.1);
        bolger(b, -1.65, 1.65, 3.7, z, LYSBLAA, 0.1);
    }
    for (const s of [-1, 1]) stang(b, [s * 1.5, 4.55, 0], [s * 1.5, 4.3, 0], 0.03, 0.03, MORK, 4);
    return utenMose(b, 0.2);
};
/** Gjerdet: vidjer flettet mellom staur. 3,1 meter langs x. */
const gjerde = () => {
    fro(765);
    const b = ny(),
        n = antall(7, 3);
    for (let i = 0; i <= n; i++) {
        const x = -1.55 + (i * 3.1) / n;
        stang(b, [x, -0.3, 0], [x, 1.25 + (i % 3) * 0.06, 0], 0.07, 0.05, i % 3 ? TRE[2] : BLAA, 5);
    }
    if (!K.fin) b.boks(3.1, 0.9, 0.1, SIV[3], 0, 0.55, 0);
    else
        for (let r = 0; r < 7; r++)
            slange(
                b,
                Array.from({ length: n * 2 + 1 }, (_, i): [number, number, number] => [
                    -1.55 + (i * 3.1) / (n * 2),
                    0.18 + r * 0.14,
                    i % 2 ? 0 : ((i / 2 + r) % 2 ? 1 : -1) * 0.1,
                ]),
                0.055,
                0.055,
                SIV[r % 4],
                n * 4,
                4
            );
    return utenMose(b, 0.24);
};
/** Garn til tørk, med fisk som henger ved siden av. */
const garn = () => {
    fro(766);
    const b = ny();
    for (const x of [-2.4, 0, 2.4]) stang(b, [x, -0.3, 0], [x, 2.4, 0], 0.09, 0.07, TRE[2], 6);
    stang(b, [-2.6, 2.3, 0], [2.6, 2.3, 0], 0.06, 0.06, TRE[1], 6);
    if (K.fin)
        for (let i = 0; i < 9; i++) {
            const x = -2.2 + i * 0.27,
                y = 2.28;
            stang(b, [x, y, 0.02], [x + 0.9, 0.6, 0.25], 0.012, 0.012, '#e6d6b0', 3);
            stang(b, [x + 0.9, y, 0.02], [x, 0.6, 0.25], 0.012, 0.012, '#e6d6b0', 3);
            if (i % 2) ball(b, 0.1, LEIRE[0], x + 0.4, 2.2, 0.06, 0, 0, 0, 1, 1);
        }
    for (let i = 0; i < antall(5, 2); i++) {
        const x = 0.4 + i * 0.42;
        ball(b, 0.15, i % 2 ? '#a9c0cb' : '#8fb0c0', x, 1.95, 0, 0, 0, 0, [0.5, 2, 0.8], 1);
        b.kjegle(0.12, 0.2, 4, '#8fb0c0', x, 1.6, 0);
    }
    return utenMose(b, 0.2);
};
/** Robåten: blå, med hvit ripe og to årer. Vannlinja er i y = 0. */
const baat = () => {
    fro(767);
    const b = ny(),
        sk = ny();
    skrog(sk, 4.4, 1.7, 0.75, (_, y) => (y > -0.16 ? HVIT : BLAA), TRE[1]);
    for (const z of [-0.8, 0.6]) sk.boks(1.4, 0.07, 0.32, TRE[3], 0, -0.14, z);
    b.del(sk, 0, 0.52, 0);
    for (const s of [-1, 1])
        stang(b, [s * 0.35, 0.6, -1.5], [s * 0.5, 0.72, 1.6], 0.035, 0.05, TRE[3], 5);
    return utenMose(b, 0.2);
};
/** Brygga: 24 meter langs elva, med påler ned i vannet, tau, tønner og en stige. Dekket er i y = 0. */
const brygge = () => {
    fro(768);
    const b = ny(),
        l = 26,
        br = 5.2,
        n = antall(34, 1);
    for (let i = 0; i < n; i++)
        b.boks(
            l / n - 0.05,
            0.15,
            br + (K.fin ? (tilf() - 0.5) * 0.2 : 0),
            TRE[i % 4],
            -l / 2 + ((i + 0.5) * l) / n,
            -0.08,
            0
        );
    for (const z of [-br / 2 + 0.4, br / 2 - 0.4])
        stang(b, [-l / 2, -0.28, z], [l / 2, -0.28, z], 0.14, 0.14, TRE[2], 6);
    // Armen ut i elva, der båtene ligger.
    const m = antall(9, 1);
    for (let i = 0; i < m; i++)
        b.boks(3, 0.15, 5.6 / m - 0.05, TRE[(i + 1) % 4], 4, -0.08, br / 2 + ((i + 0.5) * 5.6) / m);
    for (let i = 0; i <= 6; i++) {
        const x = -l / 2 + 0.3 + (i * (l - 0.6)) / 6;
        stang(b, [x, -3.4, br / 2], [x, 0.75, br / 2], 0.2, 0.18, TRE[2], 8);
        ball(b, 0.22, BLAA, x, 0.78, br / 2, 0, 0, 0, [1, 0.5, 1], 1);
        stang(b, [x, -2.2, -br / 2 + 0.3], [x, -0.1, -br / 2 + 0.3], 0.17, 0.17, TRE[2], 6);
        if (i < 6 && K.fin && i !== 4 && i !== 3) {
            const x2 = x + (l - 0.6) / 6;
            slange(
                b,
                [
                    [x, 0.55, br / 2],
                    [(x + x2) / 2, 0.24, br / 2],
                    [x2, 0.55, br / 2],
                ],
                0.045,
                0.045,
                '#e0c893',
                12,
                5
            );
        }
    }
    for (const x of [2.6, 5.4]) {
        stang(b, [x, -3.4, br / 2 + 5.4], [x, 0.9, br / 2 + 5.4], 0.2, 0.18, TRE[2], 8);
        ball(b, 0.22, BLAA, x, 0.93, br / 2 + 5.4, 0, 0, 0, [1, 0.5, 1], 1);
    }
    krukka(b, -10.6, 0, -1.7);
    krukka(b, -10, 0, -1.2);
    ring(b, 0.42, 0.1, '#e0c893', TAU, antall(16, 8), 9.6, 0.05, 1.2, Math.PI / 2);
    ring(b, 0.3, 0.1, '#d3b87e', TAU, antall(14, 8), 9.6, 0.18, 1.2, Math.PI / 2);
    return utenMose(b, 0.2);
};
/** Benken der Berta renser fisk. */
const fiskebenk = () => {
    fro(769);
    const b = ny();
    b.boks(2.1, 0.12, 0.9, TRE[3], 0, 0.95, 0);
    for (const x of [-0.85, 0.85]) b.boks(0.12, 0.95, 0.7, TRE[2], x, 0.45, 0);
    for (let k = 0; k < 4; k++)
        ball(
            b,
            0.15,
            k % 2 ? '#a9c0cb' : '#8fb0c0',
            -0.6 + k * 0.36,
            1.08,
            0.05,
            0,
            0.2 * k,
            0,
            [0.6, 0.6, 1.9],
            1
        );
    dreid(
        b,
        [
            [0.3, 0],
            [0.42, 0.35],
            [0.4, 0.38],
            [0, 0.3],
        ],
        antall(12, 7),
        LEIRE[0],
        1.5,
        0,
        0.1
    );
    return utenMose(b, 0.2);
};

const lukket = (l: number, br: number, h: number) => ({
    vegger: [[0, 0, l / 2 + 0.15, br / 2 + 0.15, h + 0.3]] as [
        number,
        number,
        number,
        number,
        number,
    ][],
    lykter: [[-l * 0.18 + 0.95, 2.1, br / 2 + 0.4]] as [number, number, number][],
    pipe: [l * 0.26, h + br * 0.3 + 2.4, -br * 0.16] as [number, number, number],
    tak: { l: l + 1.3, b: br + 1.8, h: br * 0.56, y: h + 0.3 },
});
export const modeller: Record<string, Modell> = {
    elv_vertshus: {
        lag: vertshus,
        vegger: [
            [0, -3.7, 6.3, 0.2, 3.3],
            [-6.2, 0, 0.2, 3.7, 3.3],
            [6.2, 0, 0.2, 3.7, 3.3],
            [-4.45, -0.9, 0.5, 1.95, 1.3],
            [1.2, -3.1, 1.35, 0.6, 7.5],
            [-1.9, 0.9, 1.15, 0.55, 1.1],
            [3.9, 0.4, 1.15, 0.55, 1.1],
            [-2.1, 3.7, 0.2, 0.2, 3.3],
            [2.1, 3.7, 0.2, 0.2, 3.3],
        ],
        lykter: [
            [-2.1, 2.2, 4],
            [2.1, 2.2, 4],
            [1.2, 1.2, -2.2],
        ],
        pipe: [1.2, 7.8, -3.35],
        tak: { l: 14.1, b: 9.6, h: 3.9, y: 3.4 },
    },
    elv_blaa: { lag: hus(1, 5.8, 4.8, 2.6, BLAA), ...lukket(5.8, 4.8, 2.6) },
    elv_gronn: { lag: hus(2, 5, 4.4, 2.5, '#4a8f7a'), ...lukket(5, 4.4, 2.5) },
    elv_rod: { lag: hus(3, 6.6, 5, 2.8, '#a8503c'), ...lukket(6.6, 5, 2.8) },
    elv_bod: {
        lag: bod,
        vegger: [
            [0, 0.75, 2.15, 0.6, 1.2],
            [-2.2, -1.1, 0.15, 0.15, 3],
            [2.2, -1.1, 0.15, 0.15, 3],
        ],
        lykter: [[2.2, 2, 1.4]],
    },
    elv_skur: {
        lag: skur,
        vegger: [
            [0, -1.9, 2.7, 0.2, 1.6],
            [-2.6, 1.9, 0.18, 0.18, 2.8],
            [2.6, 1.9, 0.18, 0.18, 2.8],
        ],
        lykter: [[2.6, 2, 2.4]],
        tak: { l: 6.8, b: 5.7, h: 2.1, y: 2.95 },
    },
    elv_ovn: { lag: ovn, vegger: [[0, 0, 2, 2, 3]], lykter: [[0, 1, 2.6]], pipe: [0, 3.7, 0] },
    elv_hylle: { lag: hylle, vegger: [[0, 0, 2.05, 0.45, 2.6]] },
    elv_krukker: { lag: krukker, vegger: [[0, 0.2, 1, 0.8, 0.8]] },
    elv_lykt: { lag: lykt },
    elv_port: {
        lag: port,
        vegger: [
            [-3.7, 0, 0.55, 0.55, 5],
            [3.7, 0, 0.55, 0.55, 5],
        ],
        lykter: [
            [-3.05, 2.8, 0.4],
            [3.05, 2.8, 0.4],
        ],
    },
    elv_gjerde: { lag: gjerde, vegger: [[0, 0, 1.55, 0.12, 1.2]] },
    elv_garn: { lag: garn, vegger: [[0, 0.05, 2.5, 0.25, 2.3]] },
    elv_bunter: { lag: buntene, vegger: [[0.2, 0.2, 0.5, 0.5, 1.9]] },
    elv_baat: { lag: baat },
    elv_brygge: { lag: brygge },
    elv_fiskebenk: { lag: fiskebenk, vegger: [[0, 0, 1.1, 0.5, 1]] },
};

for (const m of Object.values(modeller)) m.lag = medLeire(m.lag);

/** Veien ned til elva, og plassen der historiene begynner. */
const nedVedElva = (t: Tegner) => {
    const M = STED[1],
        [bx, bz] = [BRYGGA.x - M.x, BRYGGA.z - M.z + 1.4],
        [px, pz] = [PLASSEN.x - M.x, PLASSEN.z - M.z],
        [ex, ez] = [EILIFS.x - M.x, EILIFS.z - M.z],
        paa = (m: string, x: number, z: number, r: number, y: number) => {
            t.sett(m, x, z, r);
            t.ut.ting.at(-1)!.y = y;
        };
    // Brygga, og dekket du går på.
    paa('elv_brygge', bx, bz, 0, DEKK);
    for (const [x, z, hl, hb] of [
        [0, 0, 13, 2.6],
        [4, 5.4, 1.5, 2.8],
    ])
        t.ut.flater.push({
            x: BRYGGA.x + x,
            z: BRYGGA.z + 1.4 + z,
            r: 0,
            hl,
            hb,
            y: DEKK,
            stig: 0,
        });
    paa('elv_baat', bx + 1, bz + 6.2, 0.1, VANN);
    paa('elv_baat', bx - 7, bz + 4.4, Math.PI / 2 + 0.05, VANN);
    // Pottemakeriet: ovnen brenner hele døgnet.
    const r = Math.atan2(px - ex, pz - ez);
    t.bygg('elv_rod', ex - 9, ez - 7, r - 0.25);
    t.bygg('elv_ovn', ex, ez - 4, r);
    const f = { x: M.x + ex + Math.sin(r) * 2.4, z: M.z + ez - 4 + Math.cos(r) * 2.4 };
    t.ut.baal.push(new Ildsted(f.x, t.y(ex, ez - 4) + 0.7, f.z, 0.5, 0.3));
    t.bygg('elv_hylle', ex + 5.5, ez - 8, r - 0.5);
    t.bygg('elv_hylle', ex - 4.6, ez + 5.5, Math.PI - 0.5);
    t.bygg('elv_krukker', ex + 4.4, ez + 0.6, 0.6);
    t.bygg('elv_krukker', px + 7.5, pz - 6, 2);
    t.bygg('elv_blaa', px + 27, pz - 12, -0.5);
    t.bygg('elv_gronn', px + 40, pz - 15, -0.35);
    t.bygg('elv_garn', px + 13, pz + 4.6, 0.12);
    t.bygg('elv_garn', px + 20, pz + 2.6, -0.1);
    t.bygg('elv_fiskebenk', bx - 12.4, bz - 5, 0);
    for (const [x, z] of [
        [bx - 13.6, bz - 3.4],
        [bx - 2, bz - 3.4],
        [bx + 9.5, bz - 3.4],
        [px + 19, pz - 9],
        [ex - 4, ez + 2],
    ])
        t.lykt(x, z, 'elv_lykt', 2.75);
    // Lyktene viser veien fra basen og ned. De står på vestsida av veien.
    for (let z = 44; z < 146; z += 20) {
        let [x, d] = [0, 1e9];
        for (let q = 0; q < 150; q += 1) {
            const v = veiVed(M.x + q, M.z + z).d;
            if (v < d) [x, d] = [q, v];
        }
        if (d < 6) t.lykt(x - 6, z, 'elv_lykt', 2.75);
    }
};
export const tegn = (t: Tegner) => {
    const N = Math.PI;
    t.baal(0, 0, [2.5, 3.6, 4.4], 2);
    // Vertshuset på nordsida, og gryta foran det.
    t.bygg('elv_vertshus', -1, -15, 0);
    t.bruk('gryte', 9.5, -9.5, -0.6, { folk: [-1.5, 0.2], skilt: ['stolpe', 1.9, -1.2, 3.3, 1] });
    t.sett('langbord', -11.5, -9, 0.7);
    t.folk('sitte', -12.1, -9.5, 0.7);
    // Boden, banken og benken på sørsida.
    const mr = t.mot(-3, 12);
    t.bygg('elv_bod', -3, 12, mr);
    t.bruk('marked', -3, 12, mr, { fram: 2.7, folk: [0, -0.45], skilt: ['mast', 0, 0, 4.4] });
    const br = t.mot(-13.5, 8.5);
    t.bygg('elv_gronn', -15.5, 9.8, br);
    t.bruk('bank', -11, 7, br, { folk: [2.3, 0.1], skilt: ['stolpe', -2.2, 0, 3.3, 1] });
    const ar = t.mot(6, 17);
    t.bygg('elv_skur', 5, 17.5, ar);
    t.bruk('arbeidsbenk', 5, 17.5, ar, {
        fram: 2.4,
        folk: [-1.75, 0.5],
        skilt: ['mast', 2.2, 1.6, 4.6],
    });
    t.bruk('skyss', 14.5, 3.4, -1.75, { folk: [-2.7, 0.8], skilt: ['stolpe', 3, 0, 3.3, 1] });
    for (const [m, x, z, r] of (
        [
            ['elv_blaa', -17, -17, 0.75],
            ['elv_rod', 15, -20, -0.6],
            ['elv_blaa', -6, 24, N],
            ['elv_gronn', 24.5, 8, -1.85],
            ['elv_rod', -25, 4.5, 1.7],
            ['elv_gronn', -16, 21, 2.4],
            ['elv_blaa', 24, -16, -1],
            ['elv_gronn', 3, -26.5, 0],
        ] as const
    ).slice(0, 2 + t.hus * 2))
        t.bygg(m, x, z, r);
    for (const a of t.veier) t.bygg('elv_port', Math.sin(a) * 30, Math.cos(a) * 30, a);
    for (const [m, x, z, r] of [
        ['elv_krukker', 8.2, -14.5, 0.4],
        ['elv_krukker', 1.6, 13.2, 2.8],
        ['elv_krukker', -9.4, -13, 1.2],
        ['elv_bunter', 9.4, 18.4, 0],
        ['elv_garn', 21, 0.6, -1.5],
        ['elv_hylle', -20.5, -9.5, 1.3],
    ] as const)
        t.bygg(m, x, z, r);
    for (const [x, z] of [
        [-6.5, -8.2],
        [4.8, -8.2],
        [-7.2, 10.4],
        [13.8, 8.8],
    ])
        t.lykt(x, z, 'elv_lykt', 2.75);
    t.flagg(-5.5, 5.6, ['#3f8fb4', '#fff4dc']);
    t.gjerde('elv_gjerde', 32, 3.1, 4.4);
    nedVedElva(t);
};
