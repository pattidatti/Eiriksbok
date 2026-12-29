// Båten fra øya til fastlandet: klinkbygd, med mast, råseil, årer og ei lykt i baugen.
// Nullpunktet er midt i båten, akkurat i vannlinja. Baugen peker mot +z.
//   baat(false)   slik den ligger på stranda, før du har seilet
//   baat(true)    ferdig, med seilet oppe
//   Baat          den som er ute og seiler: vugger, seilet fylles, og lykta svinger

import * as T from 'three';
import { bland, jevn, klem } from '../regler/tall';
import { GLO, felles, fro, helt, rent, stoff } from './bygg';
import { fg, myk, slange, toner, type MykBygg, type P3 } from './funnmodeller';

const LANG = 7.8,
    BRED = 1.22,
    /** Fem bord på hver side, lagt utenpå hverandre. */
    BORD = 5,
    NZ = 16,
    /** Høyden på golvet inni. */
    GOLV = 0.1,
    /** Så mye høyere enn vannflata båten ligger, så bølgene ikke går over golvet. */
    FLYT = 0.09,
    TRE = '#b9804c',
    TRE2 = '#8f5f38',
    MORK = '#5d3d2a',
    LYS = '#d8a56c',
    ROD = '#c4503c',
    TAU = '#e3c892',
    SEIL = '#fbf0d8',
    SEIL2 = '#d8604a';
/** Der folk sitter: den som er med, og den som styrer. y er skotuppen. */
export const SETE = { med: { x: 0, y: 0.13, z: 1.72 }, styrer: { x: 0.05, y: 0.23, z: -2.45 } };
export const MAST = { z: 0.35, h: 5.6 };

/** Omrisset av båten et stykke `t` fra midten, -1 til 1: bredden, rekka og kjølen. */
const spant = (t: number) => {
    const a = Math.abs(t);
    return {
        b: BRED * Math.max(0.012, (1 - a ** 2.5) ** 0.82),
        rekke: 0.62 + 0.2 * a ** 2 + 0.62 * a ** 5,
        kjol: -0.46 + 0.1 * a ** 2 + 0.72 * a ** 9,
    };
};
/** Et punkt på skroget. `u` går fra kjølen til rekka. */
const skrogpunkt = (t: number, u: number, side: number, ut: number): P3 => {
    const { b, rekke, kjol } = spant(t),
        // Midtskips er den rund i bunnen. I endene er den skarp som en kniv.
        rund = bland(0.62, 1.05, Math.abs(t) ** 1.6),
        x = b * Math.pow(Math.sin((u * Math.PI) / 2), rund),
        y = kjol + (rekke - kjol) * Math.pow(u, 1.5);
    return [side * (x + ut), y - ut * 0.35, (t * LANG) / 2];
};
/** Flater mellom to linjer langs båten, med myke normaler på langs. */
const stripe = (a: (t: number) => P3, b: (t: number) => P3, snu: boolean) => {
    const p: number[] = [],
        i: number[] = [];
    for (let k = 0; k <= NZ; k++) {
        const t = -1 + (2 * k) / NZ;
        p.push(...a(t), ...b(t));
        if (!k) continue;
        const [q, r, s, u] = [k * 2 - 2, k * 2 - 1, k * 2, k * 2 + 1];
        i.push(...(snu ? [q, r, s, r, u, s] : [q, s, r, r, s, u]));
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(i);
    g.computeVertexNormals();
    return g;
};
const skroget = (b: MykBygg) => {
    for (const s of [-1, 1]) {
        for (let i = 0; i < BORD; i++) {
            const u0 = i / BORD,
                u1 = (i + 1) / BORD,
                ut = 0.052,
                // Det øverste bordet er malt.
                f = i === BORD - 1 ? ROD : i % 2 ? TRE : '#ab7343';
            // Bordet, og den lille kanten under som viser at det ligger utenpå det forrige.
            b.mal(
                stripe(
                    (t) => skrogpunkt(t, u0, s, ut),
                    (t) => skrogpunkt(t, u1, s, 0.012),
                    s > 0
                ),
                (_, y, z) =>
                    toner(
                        y < 0.02 ? TRE2 : f,
                        MORK,
                        klem((0.05 - y) * 1.6, 0, 0.7) + 0.07 * Math.sin(z * 9 + i * 2)
                    )
            );
            if (i)
                b.mal(
                    stripe(
                        (t) => skrogpunkt(t, u0, s, 0),
                        (t) => skrogpunkt(t, u0, s, ut),
                        s > 0
                    ),
                    () => fg(MORK)
                );
        }
        // Innsiden, mørkest nede.
        b.mal(
            stripe(
                (t) => skrogpunkt(t, 0.02, s, -0.05),
                (t) => skrogpunkt(t, 0.55, s, -0.05),
                s < 0
            ),
            () => fg(TRE2)
        );
        b.mal(
            stripe(
                (t) => skrogpunkt(t, 0.55, s, -0.05),
                (t) => skrogpunkt(t, 1, s, -0.05),
                s < 0
            ),
            (_, y) => toner(TRE2, TRE, y * 1.6)
        );
        // Rekka.
        const rekke: P3[] = [];
        for (let k = 0; k <= 12; k++) {
            const [x, y, z] = skrogpunkt(-0.985 + (1.97 * k) / 12, 1, s, -0.01);
            rekke.push([x, y + 0.02, z]);
        }
        slange(b, rekke, 0.058, 0.058, LYS, 16, 5);
        // Skjold langs rekka, slik alle kjenner et langskip på.
        for (const [z, f, g] of [
            [-1.35, '#4f8f8a', '#f0d9a0'],
            [-0.55, '#e3b04c', '#8c3f35'],
            [1.05, '#4f8f8a', '#f0d9a0'],
        ] as const) {
            const [x, y] = skrogpunkt((z * 2) / LANG, 0.96, s, 0.05),
                v = 0.14 * Math.sign(z);
            b.ror(0.34, 0.34, 0.05, 14, f, s * Math.abs(x), y - 0.06, z, 0, v * s, Math.PI / 2);
            b.ror(
                0.36,
                0.36,
                0.03,
                14,
                MORK,
                s * Math.abs(x) - s * 0.012,
                y - 0.06,
                z,
                0,
                v * s,
                Math.PI / 2
            );
            for (const q of [0, Math.PI / 2])
                b.boks(0.03, 0.62, 0.075, g, s * (Math.abs(x) + 0.018), y - 0.06, z, q, v * s);
            b.kule(
                0.095,
                '#c9b48c',
                s * (Math.abs(x) + 0.04),
                y - 0.06,
                z,
                0,
                0,
                0,
                [0.7, 1, 1],
                1
            );
        }
    }
};
/** Stevnene bøyer seg opp i en krøll, foran og bak. */
const stevn = (b: MykBygg, foran: number, h: number) => {
    const z = (LANG / 2) * foran,
        y = 1.36,
        p: P3[] = [
            [0, -0.5, z * 0.66],
            [0, -0.3, z * 0.86],
            [0, 0.45, z * 0.985],
            [0, y, z * 1.02],
            [0, y + h * 0.62, z * 1.0],
            [0, y + h, z * 0.93],
            [0, y + h * 0.98, z * 0.855],
            [0, y + h * 0.7, z * 0.845],
            [0, y + h * 0.66, z * 0.88],
        ];
    slange(b, p, 0.105, 0.05, (_, yy) => toner(TRE2, LYS, (yy + 0.2) * 0.6), 24, 6);
    b.kule(0.075, LYS, 0, y + h * 0.67, z * 0.883, 0, 0, 0, 1, 1);
    for (let i = 0; i < 3; i++)
        b.legg(
            new T.TorusGeometry(0.1, 0.028, 4, 9),
            i % 2 ? '#e3b04c' : ROD,
            0,
            y - 0.05 + i * 0.1,
            z * 1.02,
            Math.PI / 2
        );
};
/** Skroget med alt som er spikret fast. */
const kropp = (b: MykBygg) => {
    skroget(b);
    // Kjølen.
    slange(
        b,
        [
            [0, -0.36, -LANG * 0.4],
            [0, -0.53, -LANG * 0.2],
            [0, -0.53, LANG * 0.2],
            [0, -0.36, LANG * 0.4],
        ],
        0.07,
        0.07,
        MORK,
        6,
        4
    );
    stevn(b, 1, 0.95);
    stevn(b, -1, 0.7);
    // Golvet ligger over vannflata, og er tett helt ut til bordene, så elva aldri synes nede i båten.
    const kant = (s: number) => (t: number) => {
        const { rekke, kjol } = spant(t);
        return skrogpunkt(
            t,
            klem((GOLV - 0.05 - kjol) / (rekke - kjol), 0, 1) ** (1 / 1.5),
            s,
            -0.02
        );
    };
    b.legg(stripe(kant(-1), kant(1), true), MORK);
    for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 0.23,
            l = LANG * (0.66 - Math.abs(i - 3) * 0.055);
        b.boks(0.215, 0.04, l, i % 2 ? '#a87446' : '#9a693e', x, GOLV - 0.02, 0);
    }
    for (const t of [-0.62, -0.38, -0.12, 0.14, 0.4, 0.64])
        for (const s of [-1, 1]) {
            const p: P3[] = [];
            for (let k = 0; k <= 4; k++) p.push(skrogpunkt(t, 0.3 + k * 0.17, s, -0.075));
            slange(b, p, 0.045, 0.035, TRE2, 4, 4);
        }
    for (const [z, w] of [
        [-2.45, 0.62],
        [-1.05, 0.99],
        [1.55, 0.95],
    ]) {
        b.fas(0.02).boks(w * 2 + 0.1, 0.065, 0.36, LYS, 0, GOLV + 0.37, z);
        for (const s of [-1, 1]) b.boks(0.07, 0.34, 0.24, TRE2, s * w * 0.62, GOLV + 0.18, z);
    }
    b.fas(0);
    // Mastefoten med tau rundt.
    b.ror(0.2, 0.27, 0.36, 10, TRE2, 0, GOLV + 0.13, MAST.z);
    b.legg(new T.TorusGeometry(0.15, 0.035, 4, 9), TAU, 0, GOLV + 0.33, MAST.z, Math.PI / 2);
    b.legg(new T.TorusGeometry(0.145, 0.035, 4, 9), TAU, 0, GOLV + 0.39, MAST.z, Math.PI / 2);
    b.ror(0.055, 0.095, MAST.h, 9, TRE, 0, MAST.h / 2, MAST.z);
    b.kule(0.09, '#e3b04c', 0, MAST.h + 0.05, MAST.z, 0, 0, 0, 1, 2);
    // Litt av det en båt har med seg: tauverk, ei kiste og ei tønne.
    for (let i = 0; i < 3; i++)
        b.legg(
            new T.TorusGeometry(0.24 - i * 0.018, 0.04, 4, 11),
            i % 2 ? '#d4b67c' : TAU,
            0.3,
            GOLV + 0.04 + i * 0.055,
            2.55,
            Math.PI / 2,
            0,
            0
        );
    b.fas(0.03).boks(0.56, 0.32, 0.4, '#9b6438', -0.42, GOLV + 0.16, -0.45, 0, 0.1);
    b.boks(0.6, 0.07, 0.44, '#b57a45', -0.42, GOLV + 0.34, -0.45, 0, 0.1).fas(0);
    b.boks(0.1, 0.12, 0.03, '#e3b04c', -0.44, GOLV + 0.29, -0.235, 0, 0.1);
    b.ror(0.2, 0.2, 0.46, 12, TRE, 0.55, GOLV + 0.24, -0.35);
    for (const y of [GOLV + 0.09, GOLV + 0.39])
        b.legg(new T.TorusGeometry(0.205, 0.018, 3, 11), MORK, 0.55, y, -0.35, Math.PI / 2);
};
/** Ei åre fra tollepinnen og ut. `inn` er at den ligger langs båten. */
const aare = (b: MykBygg, s: number, z: number, inn: boolean) => {
    const [x, y] = skrogpunkt((z * 2) / LANG, 1, s, 0);
    b.ror(0.022, 0.026, 0.15, 5, MORK, x, y + 0.09, z + 0.09);
    if (inn) {
        slange(
            b,
            [
                [s * 0.62, 0.46, z - 1.5],
                [s * 0.66, 0.44, z + 1.3],
            ],
            0.03,
            0.034,
            LYS,
            3,
            6
        );
        b.boks(0.03, 0.15, 0.62, LYS, s * 0.66, 0.46, z + 1.5, 0, 0, 0.2);
        return;
    }
    slange(
        b,
        [
            [x - s * 0.62, y + 0.3, z],
            [x, y + 0.06, z],
            [x + s * 1.5, -0.32, z - 0.12],
        ],
        0.034,
        0.03,
        LYS,
        6,
        6
    );
    b.boks(0.62, 0.035, 0.19, LYS, x + s * 1.72, -0.42, z - 0.13, 0, s * 0.07, -s * 0.42);
};
/** Styreåra bak på høyre side. */
const styreaare = (b: MykBygg) => {
    const z = -LANG * 0.36;
    slange(
        b,
        [
            [-0.62, 1.42, z + 0.16],
            [-0.86, 0.7, z],
            [-0.92, -0.35, z - 0.14],
        ],
        0.042,
        0.045,
        LYS,
        7,
        7
    );
    b.boks(0.05, 0.86, 0.34, LYS, -0.93, -0.36, z - 0.15, 0.12);
    slange(
        b,
        [
            [-0.62, 1.4, z + 0.16],
            [-0.3, 1.3, z + 0.3],
            [0.02, 1.16, z + 0.42],
        ],
        0.03,
        0.026,
        LYS,
        4,
        6
    );
    b.legg(new T.TorusGeometry(0.09, 0.028, 5, 10), TAU, -0.84, 0.76, z + 0.01, 1.2, 0, 0.2);
};
const RAA = MAST.h - 0.42,
    SKJOT = 1.42;
/** Et punkt på seilet. `u` er på tvers, `v` ovenfra og ned, `full` hvor mye vind det er i det. */
/** `oppe` er 1 når seilet er spent ut, og 0 når det er surret til råa. */
const seilpunkt = (u: number, v: number, full: number, tid = 0, oppe = 1): P3 => {
    if (oppe < 0.999) {
        // Halet opp ligger duken i folder langs råa, med et tau rundt mellom hver bukt.
        const e = jevn(oppe, 0, 1),
            [x, y, z] = seilpunkt(u, v, full * e, tid * e),
            a = v * Math.PI * 1.9 - 0.4,
            tykk = 0.13 + 0.05 * Math.abs(Math.sin(u * Math.PI * 5));
        return [
            bland((u - 0.5) * 3.5, x, e),
            bland(RAA - 0.13 - Math.cos(a) * -tykk * 0.8 - Math.sin(u * Math.PI) * 0.03, y, e),
            bland(MAST.z + 0.16 + Math.sin(a) * tykk, z, e),
        ];
    }
    const w = bland(1.72, 1.98, v),
        x = (u - 0.5) * 2 * w,
        buk =
            Math.sin(Math.min(1, v * 1.08) * Math.PI * 0.86) ** 0.8 *
            (1 - (2 * u - 1) ** 2 * 0.72) *
            full,
        blaf = Math.sin(tid * 3.1 + u * 5 + v * 4) * 0.035 * v;
    return [
        x * (1 - buk * 0.05),
        bland(RAA - 0.05, SKJOT, v) - Math.sin(u * Math.PI) * 0.16 * v,
        MAST.z + 0.14 + buk * 1.02 + blaf,
    ];
};
const seilfarge = (u: number) => (Math.floor(u * 7) % 2 ? SEIL2 : SEIL);
const riggen = (b: MykBygg) => {
    // Råa seilet henger i.
    slange(
        b,
        [
            [-1.95, RAA, MAST.z + 0.14],
            [0, RAA + 0.07, MAST.z + 0.14],
            [1.95, RAA, MAST.z + 0.14],
        ],
        0.055,
        0.055,
        TRE2,
        8,
        6
    );
    b.kule(0.06, TRE2, 0, RAA + 0.05, MAST.z + 0.08, 0, 0, 0, [1.6, 1.6, 1], 1);
    for (const u of [0.04, 0.22, 0.4, 0.6, 0.78, 0.96]) {
        const [x, y, z] = seilpunkt(u, 0, 1);
        b.legg(new T.TorusGeometry(0.075, 0.017, 3, 7), TAU, x, y + 0.06, z, 0, Math.PI / 2);
    }
    // Tauene fra toppen og ned i båten.
    for (const [x, z] of [
        [0, LANG * 0.47],
        [0, -LANG * 0.46],
        [1.05, -0.75],
        [-1.05, -0.75],
        [1.08, 0.95],
        [-1.08, 0.95],
    ])
        slange(
            b,
            [
                [0, MAST.h - 0.12, MAST.z],
                [x, x ? 0.76 : 1.28, z],
            ],
            0.014,
            0.014,
            '#c9aa72',
            2,
            4
        );
    for (const s of [-1, 1]) {
        const [x, y, z] = seilpunkt(s < 0 ? 0 : 1, 1, 1);
        slange(
            b,
            [
                [x, y, z],
                [s * 1.12, 0.72, -1.5],
            ],
            0.014,
            0.014,
            '#c9aa72',
            2,
            4
        );
    }
};
/** Lykta, som henger i krøllen i baugen. Den lyser av seg selv når det blir mørkt. */
const lykt = (b: MykBygg, y = 0) => {
    b.ror(0.012, 0.012, 0.24, 4, MORK, 0, y - 0.1, 0);
    b.kjegle(0.13, 0.11, 6, MORK, 0, y - 0.25, 0);
    b.ror(0.075, 0.075, 0.17, 6, GLO, 0, y - 0.38, 0);
    b.ror(0.115, 0.115, 0.04, 6, MORK, 0, y - 0.48, 0);
    for (let i = 0; i < 6; i++) {
        const v = (i / 6) * 6.283;
        b.ror(0.009, 0.009, 0.18, 3, MORK, Math.sin(v) * 0.1, y - 0.38, Math.cos(v) * 0.1);
    }
};
const LYKT: P3 = [0, 2.03, LANG * 0.432];
/** Seilet som en fast form, til den båten som ligger stille. */
const fastSeil = (full: number) => {
    const NU = 14,
        NV = 9,
        p: number[] = [],
        c: number[] = [],
        i: number[] = [];
    for (let u = 0; u < NU; u++) {
        const f = fg(seilfarge((u + 0.5) / NU));
        for (let v = 0; v <= NV; v++)
            for (const q of [u, u + 1]) {
                p.push(...seilpunkt(q / NU, v / NV, full));
                c.push(f.r, f.g, f.b);
            }
    }
    for (let u = 0; u < NU; u++)
        for (let v = 0; v < NV; v++) {
            const a = (u * (NV + 1) + v) * 2;
            i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(i);
    return g;
};
const seiltilBygg = (b: MykBygg, full: number) => {
    // To lag med hver sin forside, så det ser likt ut fra begge kanter.
    for (const bak of [false, true]) {
        const g = fastSeil(full);
        if (bak) {
            const x = g.index!.array as Uint16Array;
            for (let k = 0; k < x.length; k += 3) [x[k], x[k + 1]] = [x[k + 1], x[k]];
        }
        g.deleteAttribute('color');
        g.computeVertexNormals();
        b.mal(g, (x, y) => {
            const v = klem((RAA - y) / (RAA - SKJOT), 0, 1),
                w = bland(1.72, 1.98, v);
            return fg(seilfarge(klem(x / w / 2 + 0.5, 0, 0.999)));
        });
    }
};
export const baat = (seil: boolean) => {
    fro(31);
    const b = myk();
    kropp(b);
    for (const s of [-1, 1]) aare(b, s, -0.55, true);
    styreaare(b);
    const l = myk();
    lykt(l);
    b.del(l, LYKT[0], LYKT[1], LYKT[2]);
    if (seil) {
        riggen(b);
        seiltilBygg(b, 0.45);
    } else
        // Råa ligger klar på toftene og venter på seilet.
        slange(
            b,
            [
                [0.5, 0.45, -2.6],
                [0.36, 0.47, 1.6],
            ],
            0.055,
            0.055,
            TRE2,
            6,
            6
        );
    return b.geo(0.24);
};

/** En ujevn, lys flekk med myke kanter. */
const skumflekk = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    for (let i = 0; i < 26; i++) {
        const v = i * 2.4,
            d = Math.sqrt(i / 26) * 21,
            x = 32 + Math.sin(v) * d,
            y = 32 + Math.cos(v) * d,
            r = 9 - d * 0.18,
            q = g.createRadialGradient(x, y, 0, x, y, r);
        q.addColorStop(0, 'rgba(246,253,255,.5)');
        q.addColorStop(1, 'rgba(246,253,255,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, 64, 64);
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
};
/** Skum foran baugen og et spor bak. Lages av små flate skiver som vokser og blir borte. */
class Skum {
    private flekk = skumflekk();
    readonly m: T.InstancedMesh;
    private l: { x: number; z: number; r: number; t: number; s: number; liv: number }[] = [];
    private M = new T.Matrix4();
    private Q = new T.Quaternion();
    private E = new T.Euler();
    private P = new T.Vector3();
    private S = new T.Vector3();
    constructor(til: T.Object3D, maks = 90) {
        const g = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
        this.m = new T.InstancedMesh(
            g,
            rent({ map: this.flekk, transparent: true, opacity: 0.5, depthWrite: false }),
            maks
        );
        this.m.frustumCulled = false;
        this.m.count = 0;
        this.m.renderOrder = 2;
        til.add(this.m);
    }
    legg(x: number, z: number, s: number, liv: number) {
        if (this.l.length >= this.m.instanceMatrix.count) this.l.shift();
        this.l.push({ x, z, r: x * 7 + z * 3, t: 0, s, liv });
    }
    steg(dt: number, y: (x: number, z: number) => number) {
        this.l = this.l.filter((q) => (q.t += dt / q.liv) < 1);
        this.l.forEach((q, i) => {
            const v = q.s * (0.35 + q.t * 1.25) * (1 - jevn(q.t, 0.55, 1));
            this.M.compose(
                this.P.set(q.x, y(q.x, q.z) + 0.03 + i * 0.0004, q.z),
                this.Q.setFromEuler(this.E.set(0, q.r, 0)),
                this.S.set(v, 1, v * 0.62)
            );
            this.m.setMatrixAt(i, this.M);
        });
        this.m.count = this.l.length;
        this.m.visible = this.l.length > 0;
        this.m.instanceMatrix.needsUpdate = true;
    }
    tom() {
        this.l = [];
        this.m.count = 0;
        this.m.visible = false;
    }
    dispose() {
        this.flekk.dispose();
        this.m.geometry.dispose();
        (this.m.material as T.Material).dispose();
        this.m.dispose();
    }
}
/** Båten som seiler, eller ligger fortøyd ved brygga. */
export class Baat {
    readonly rot = new T.Group();
    private seil: T.Mesh;
    private lykta: T.Mesh;
    private skum: Skum;
    private skumtid = 0;
    /** 0-1: hvor mye vind det er i seilet. */
    full = 0.25;
    /** 0-1: hvor mye av seilet som er heist. Ligger båten fortøyd, er det surret til råa. */
    oppe = 1;
    private oppeNaa = 1;
    x = 0;
    y = 0;
    z = 0;
    r = 0;
    fart = 0;
    private krenk = 0;
    private til: T.Object3D;
    constructor(til: T.Object3D, skygge = true) {
        this.til = til;
        fro(31);
        const mat = helt(stoff({}, 'fast', 0.7)),
            b = myk();
        kropp(b);
        riggen(b);
        styreaare(b);
        for (const s of [-1, 1]) aare(b, s, -0.55, true);
        const skrog = new T.Mesh(b.geo(0.24), mat);
        skrog.castShadow = skrog.receiveShadow = skygge;
        const g = fastSeil(0.6),
            n = g.attributes.position.count;
        g.computeVertexNormals();
        g.setAttribute('tint', new T.Float32BufferAttribute(new Float32Array(n), 1));
        // Lyset skinner litt gjennom duken.
        this.seil = new T.Mesh(
            g,
            helt(stoff({ side: T.DoubleSide, emissive: '#3a2c1c' }, 'fast', 0))
        );
        this.seil.castShadow = skygge;
        this.seil.frustumCulled = false;
        const l = myk();
        lykt(l);
        this.lykta = new T.Mesh(l.geo(0.1), mat);
        this.lykta.position.set(...LYKT);
        this.rot.add(skrog, this.seil, this.lykta);
        this.rot.rotation.order = 'YXZ';
        til.add(this.rot);
        this.skum = new Skum(til);
    }
    /** Der et punkt i båten er i verden, når den vugger. */
    punkt(p: { x: number; y: number; z: number }, ut = new T.Vector3()) {
        this.rot.updateMatrixWorld();
        return ut.set(p.x, p.y, p.z).applyMatrix4(this.rot.matrixWorld);
    }
    settPaa(x: number, z: number, r: number) {
        this.x = x;
        this.z = z;
        this.r = r;
        this.skum.tom();
    }
    /** `flate` er vannflata. `sving` er hvor fort den snur, i radianer i sekundet. */
    steg(dt: number, flate: (x: number, z: number) => number, sving = 0) {
        const t = felles.tid.value,
            k = klem(this.fart / 6, 0, 1),
            hav = 0.5 + k * 0.8;
        this.y = flate(this.x, this.z) + FLYT + Math.sin(t * 1.25) * 0.045 * hav;
        this.krenk += (sving * 0.5 - this.krenk) * Math.min(1, dt * 1.6);
        this.rot.position.set(this.x, this.y, this.z);
        this.rot.rotation.set(
            Math.sin(t * 1.05 + 1) * 0.022 * hav - k * 0.02,
            this.r + Math.sin(t * 0.5) * 0.008,
            Math.sin(t * 0.83) * 0.028 * hav + this.krenk
        );
        // Lykta henger rett ned uansett hvordan båten ligger, og litt etter.
        this.lykta.rotation.set(
            -this.rot.rotation.x + Math.sin(t * 2.1) * 0.12 * hav,
            0,
            -this.rot.rotation.z + Math.sin(t * 1.7 + 2) * 0.16 * hav
        );
        this.oppeNaa += (this.oppe - this.oppeNaa) * Math.min(1, dt * 1.7);
        this.duken(t);
        this.kjolvann(dt, flate, k);
    }
    private sist = -1;
    private duken(t: number) {
        // Ligger den stille, holder det å røre duken av og til.
        if (this.fart < 0.5 && t - this.sist < 0.05 && t > this.sist) return;
        this.sist = t;
        const a = this.seil.geometry.attributes.position as T.BufferAttribute,
            pust = this.full * (0.92 + 0.08 * Math.sin(t * 1.3));
        let i = 0;
        for (let u = 0; u < 14; u++)
            for (let v = 0; v <= 9; v++)
                for (const q of [u, u + 1])
                    a.setXYZ(i++, ...seilpunkt(q / 14, v / 9, pust, t, this.oppeNaa));
        a.needsUpdate = true;
        this.seil.geometry.computeVertexNormals();
    }
    private kjolvann(dt: number, flate: (x: number, z: number) => number, k: number) {
        const s = Math.sin(this.r),
            c = Math.cos(this.r);
        if (k > 0.08 && (this.skumtid -= dt) < 0) {
            this.skumtid = 0.075 / (0.3 + k);
            for (const side of [-1, 1]) {
                // Baugbølgen, og sporet etter båten.
                const v = 0.95 + Math.random() * 0.25,
                    w = 0.5 + Math.random() * 0.7;
                this.skum.legg(
                    this.x + s * 2.9 + c * side * v,
                    this.z + c * 2.9 - s * side * v,
                    0.28 + 0.3 * k,
                    1.1
                );
                this.skum.legg(
                    this.x - s * 3.7 + c * side * w,
                    this.z - c * 3.7 - s * side * w,
                    0.5 + 0.7 * k,
                    2.6
                );
            }
        }
        this.skum.steg(dt, flate);
    }
    set synlig(ja: boolean) {
        this.rot.visible = ja;
        if (!ja) this.skum.tom();
    }
    dispose() {
        for (const m of this.rot.children as T.Mesh[]) {
            m.geometry.dispose();
            (m.material as T.Material).dispose();
        }
        this.til.remove(this.rot);
        this.skum.dispose();
        this.skum.m.removeFromParent();
    }
}
