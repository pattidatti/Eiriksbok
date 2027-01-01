// Rustningene: det du lager på benkene og ser på deg selv. Fem trinn, og hvert av dem har sin egen form,
// så du kjenner dem igjen bakfra og langt unna. Nullpunktene er de samme som i figur.ts:
// brystet i hofta, skulderen i skulderleddet, skinnene i albuen og kneet, og hjelmen i halsen.
//
// «!» er din egen farge, «%» blankt metall, «$» stjernemetall, «&» glør og «*» lys. Se bygg.ts.

import * as T from 'three';
import { bland, klem } from '../regler/tall';
import { ny, type Bygg } from './bygg';
import { GROV, ball, dreid, lokk, ring, slange, stang, toy } from './former';
import { TAU, antall, fjaer, flater, type Farge, type V3 } from './stasform';

export const SKINN = '#94613c',
    SKINN2 = '#7a4c2f',
    SKINN3 = '#5a3725',
    SOM = '#dcbd8c',
    PELS = ['#e2d6c6', '#c9b9a6', '#efe6d9'],
    /** Kobber som er pusset, og irret grønt i fordypningene. */
    KOB = '%#d9662a',
    KOB2 = '%#ee8544',
    KOB3 = '%#a34a1f',
    IRR = '#4fa594',
    JERN = '%#cbd4e3',
    JERN2 = '%#98a3b8',
    JERN3 = '%#6b758b',
    GULL = '%#f2c04e',
    GULL2 = '%#ffd977',
    /** Stein og metall som aldri ble helt kaldt. */
    SOT = ['%#39363c', '%#2b292e', '%#48454b'],
    SOT2 = '#231d28',
    GLO = '&#ff7a22',
    GLO2 = '&#ffb547',
    STJ = '$#e8f1ff',
    STJ2 = '$#b9d2f7',
    STJ3 = '$#8fb2ea',
    NATT = '#2c4191',
    NATT2 = '#22306e',
    LYS = '*#a6ecff';
const PI = Math.PI;
export type P2 = [number, number];
const sin = Math.sin,
    cos = Math.cos;

/* ---------- formene de er satt sammen av ---------- */
/** Omrisset av kroppen, så belter, bånd og plater følger den: høyde og radius. */
const OMRISS: P2[] = [
    [-0.18, 0.31],
    [-0.14, 0.297],
    [-0.09, 0.294],
    [0.02, 0.268],
    [0.14, 0.228],
    [0.235, 0.2],
    [0.33, 0.206],
    [0.45, 0.228],
    [0.54, 0.228],
    [0.61, 0.192],
    [0.66, 0.11],
];
const omriss = (y: number) => {
    for (let i = 1; i < OMRISS.length; i++)
        if (y <= OMRISS[i][0]) {
            const [a, ra] = OMRISS[i - 1],
                [c, rc] = OMRISS[i];
            return bland(ra, rc, klem((y - a) / (c - a), 0, 1));
        }
    return 0.1;
};
const FLAT = 0.8,
    OVAL: V3 = [1, 1, FLAT];
/** Et punkt på kroppen: vinkelen rundt (0 er rett fram), høyden og hvor langt utenfor. */
const paa = (a: number, y: number, ut = 0): V3 => {
    const r = omriss(y) + ut;
    return [sin(a) * r, y, cos(a) * r * FLAT];
};
/** Flate sider, som hugget stein. */
export const kantet = (g: T.BufferGeometry) => {
    const q = g.index ? g.toNonIndexed() : g;
    q.computeVertexNormals();
    return q;
};
/** Velger en av fargene for hver flate, likt hver gang. */
export const flekker = (l: string[]) => {
    let i = 0;
    return () => l[(i++ * 7 + (i >> 2)) % l.length];
};
/** En dreid form med flate sider. */
const hugget = (
    b: Bygg,
    profil: P2[],
    n: number,
    f: Farge,
    ...r: Parameters<Bygg['legg']> extends [unknown, unknown, ...infer R] ? R : never
) =>
    b.legg(
        kantet(
            new T.LatheGeometry(
                profil.map(([a, y]) => new T.Vector2(Math.max(a, 0.0001), y)),
                GROV.paa ? Math.max(5, Math.round(n * 0.7)) : n
            )
        ),
        f,
        ...r
    );
/** Hjørnene i en stjerne med `n` spisser. */
export const stjernen = (n: number, R: number, r: number, vri = 0): P2[] =>
    Array.from({ length: n * 2 }, (_, i) => {
        const a = (i / (n * 2)) * TAU + vri,
            q = i % 2 ? r : R;
        return [sin(a) * q, cos(a) * q];
    });
/**
 * En slepet form: midten er hevet, og flatene går ned til hjørnene. Annenhver flate får sin farge, så den
 * glimter når den snur seg. Baksida er flat. `dyp` er tykkelsen i kanten.
 */
export const slepet = (
    b: Bygg,
    hj: P2[],
    hoyde: number,
    dyp: number,
    f1: string,
    f2: string,
    m = new T.Matrix4(),
    midt: P2 = [0, 0],
    bak = f2
) => {
    const v = new T.Vector3(),
        pkt = (x: number, y: number, z: number) => v.set(x, y, z).applyMatrix4(m).toArray(),
        lag: Record<string, number[]> = {},
        ut = (f: string, ...p: number[][]) => (lag[f] ??= []).push(...p.flat());
    hj.forEach(([x, y], i) => {
        const [u, w] = hj[(i + 1) % hj.length],
            topp = pkt(midt[0], midt[1], hoyde);
        ut(i % 2 ? f1 : f2, topp, pkt(u, w, 0), pkt(x, y, 0));
        ut(
            f2,
            pkt(x, y, 0),
            pkt(u, w, 0),
            pkt(u, w, -dyp),
            pkt(x, y, 0),
            pkt(u, w, -dyp),
            pkt(x, y, -dyp)
        );
        ut(bak, pkt(midt[0], midt[1], -dyp * 1.2), pkt(x, y, -dyp), pkt(u, w, -dyp));
    });
    for (const f in lag) flater(b, lag[f], f);
    return b;
};
export const M = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) =>
    new T.Matrix4().compose(
        new T.Vector3(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
        new T.Vector3(s, s, s)
    );
/** Kjolen din under rustningen. Den har fargen du har valgt, og stikker fram nederst. */
const underkjole = (b: Bygg, topp = 0.1, f = '!#ffffff', kant = '#f2c04e') =>
    dreid(
        b,
        [
            [0.16, -0.11],
            [0.29, -0.145],
            [0.298, -0.108],
            [0.294, -0.088],
            [0.268, 0.02],
            [omriss(topp), topp],
        ],
        14,
        (_, y) => (y < -0.095 ? kant : f),
        0,
        0,
        0,
        0,
        0,
        0,
        OVAL
    );
const belte = (b: Bygg, f: string, spenne: string, tykk = 0.03, r = 0.214) => {
    ring(b, r, tykk, f, TAU, 14, 0, 0.228, 0, PI / 2, 0, 0, [1, FLAT, 1.5]);
    if (GROV.paa) return b;
    return ring(b, 0.04, 0.013, spenne, TAU, 9, 0, 0.228, r * FLAT + 0.022, 0, 0, 0, [1.15, 1, 1]);
};
/** Nagler på rekke rundt kroppen. */
const nagler = (b: Bygg, n: number, y: number, ut: number, f: string, r = 0.014, fra = 0) => {
    if (GROV.paa) return;
    for (let i = 0; i < n; i++) ball(b, r, f, ...paa(fra + (i / n) * TAU, y, ut), 0, 0, 0, 1, 0);
};
/** Et stykke tøy eller plate som ligger utenpå kroppen, fra vinkel til vinkel. Fargen velges etter u og v. */
export const lapp = (
    b: Bygg,
    nu: number,
    nv: number,
    form: (u: number, v: number) => V3,
    farge: (u: number, v: number) => string
) => {
    if (GROV.paa) {
        nu = Math.max(2, Math.round(nu * 0.5));
        nv = Math.max(2, Math.round(nv * 0.5));
    }
    let i = 0;
    const grov = GROV.paa;
    GROV.paa = false;
    toy(b, nu, nv, form, () => {
        const q = Math.floor(i++ / 2);
        return farge(((q % nu) + 0.5) / nu, (Math.floor(q / nu) + 0.5) / nv);
    });
    GROV.paa = grov;
    return b;
};
/** Skjell av metall i rader, der den øverste raden ligger over den neste. */
const skjell = (
    b: Bygg,
    y0: number,
    y1: number,
    rader: number,
    n: number,
    ut: number,
    f: string[]
) => {
    rader = antall(rader, 0.6);
    n = antall(n, 0.62);
    const h = ((y1 - y0) / rader) * 1.5,
        lag: Record<string, number[]> = {},
        d = (TAU / n) * 0.52;
    for (let j = 0; j < rader; j++)
        for (let i = 0; i < n; i++) {
            const a = ((i + (j % 2) / 2) / n) * TAU,
                y = y0 + ((j + 1) / rader) * (y1 - y0),
                p = [
                    paa(a - d, y, ut),
                    paa(a - d, y - h * 0.6, ut + 0.016),
                    paa(a, y - h, ut + 0.024),
                    paa(a + d, y - h * 0.6, ut + 0.016),
                    paa(a + d, y, ut),
                ],
                m = paa(a, y - h * 0.45, ut + 0.036),
                l = (lag[f[(i * 5 + j * 3) % f.length]] ??= []);
            for (let k = 0; k < 4; k++) l.push(...m, ...p[k], ...p[k + 1]);
        }
    for (const k in lag) flater(b, lag[k], k);
    return b;
};
/** Ei sprekk som gløder: rette biter mellom punkter på kroppen (vinkel, høyde). */
const sprekk = (b: Bygg, p: P2[], ut: number, r = 0.011, f = GLO) => {
    for (let i = 1; i < p.length; i++)
        stang(b, paa(...p[i - 1], ut), paa(...p[i], ut), r, r * 0.75, f, 4);
};
/** Ei halvkule som ligger over noe, med en kant. `til` er hvor langt ned den går. */
const skaal = (
    b: Bygg,
    r: number,
    til: number,
    f: Farge,
    x: number,
    y: number,
    z: number,
    rz = 0,
    s: V3 = [1, 1, 1],
    n = 11
) =>
    b.legg(
        new T.SphereGeometry(r, GROV.paa ? 7 : n, GROV.paa ? 3 : 5, 0, TAU, 0, til),
        f,
        x,
        y,
        z,
        0,
        0,
        rz,
        s
    );

/* ---------- 1: skinn, og de sydde (6-9) ---------- */
/** Fargene i et sydd plagg. Formen er den samme som skinnvesten, så du ser på lang avstand at den er sydd. */
type Skinn = {
    hoved: string;
    skygge: string;
    mork: string;
    lys: string;
    hette: string;
    som: string;
    pels: string[];
    spenne: string;
    /** Det som er satt fast på den: nagler i raden, og et merke på brystet fra trinn 8. */
    nagle?: string;
    merke?: string;
};
const VANLIG: Skinn = {
    hoved: SKINN,
    skygge: SKINN2,
    mork: SKINN3,
    lys: '#a9744a',
    hette: '#a56f46',
    som: SOM,
    pels: PELS,
    spenne: GULL,
};
const SYDDE: Skinn[] = [
    {
        hoved: '#86553a',
        skygge: '#6c432e',
        mork: '#3d2418',
        lys: '#a06b4a',
        hette: '#946043',
        som: SOM,
        pels: ['#8d8478', '#766d62', '#9d948a'],
        spenne: JERN,
        nagle: JERN,
    },
    {
        hoved: '#4f8a57',
        skygge: '#3f7048',
        mork: '#21402a',
        lys: '#69ab70',
        hette: '#5b9a63',
        som: '#d9e6a8',
        pels: ['#d8d2c0', '#c3bca8', '#e6e0d0'],
        spenne: GULL,
        nagle: '%#c9d2e0',
    },
    {
        hoved: '#a23c30',
        skygge: '#7f2f28',
        mork: '#33191a',
        lys: '#c25342',
        hette: '#b04536',
        som: GLO2,
        pels: ['#3a2a28', '#2c1f1e', '#483532'],
        spenne: GLO2,
        nagle: '%#39363c',
        merke: GLO,
    },
    {
        hoved: '#3a4f9e',
        skygge: '#2f407f',
        mork: '#171f45',
        lys: '#5069c4',
        hette: '#435ab2',
        som: STJ2,
        pels: ['#e8f1ff', '#cfdcf5', '#f6faff'],
        spenne: STJ,
        nagle: STJ,
        merke: LYS,
    },
];
const brynje1 =
    (k: Skinn = VANLIG) =>
    () => {
        const b = underkjole(ny());
        dreid(
            b,
            [
                [0.262, -0.035],
                [0.305, -0.048],
                [0.302, -0.02],
                [0.286, 0.06],
                [0.247, 0.15],
                [0.218, 0.235],
                [0.224, 0.33],
                [0.244, 0.45],
                [0.24, 0.54],
                [0.2, 0.62],
                [0.11, 0.66],
            ],
            14,
            (_, y) => (y < -0.012 ? k.mork : k.hoved),
            0,
            0,
            0,
            0,
            0,
            0,
            OVAL
        );
        belte(b, k.mork, k.spenne);
        // Kragen, i to lag med frynsete kant. Skuldrene og ermene er bare.
        const slag = (r: P2[], f: string, kant: string, n: number) =>
            lapp(
                b,
                22,
                4,
                (u, v) => {
                    const a = u * TAU,
                        k = v * (r.length - 1),
                        i = Math.min(r.length - 2, Math.floor(k)),
                        q = bland(r[i][0], r[i + 1][0], k - i),
                        y =
                            bland(r[i][1], r[i + 1][1], k - i) -
                            (v > 0.95 ? 0.022 * sin(u * n * TAU) : 0);
                    return [sin(a) * q, y, cos(a) * q * 0.7];
                },
                (_, v) => (v > 0.75 ? kant : f)
            );
        slag(
            [
                [0.12, 0.69],
                [0.205, 0.655],
                [0.252, 0.6],
                [0.268, 0.53],
                [0.27, 0.48],
            ],
            k.skygge,
            k.mork,
            9
        );
        slag(
            [
                [0.1, 0.705],
                [0.17, 0.685],
                [0.222, 0.64],
                [0.243, 0.585],
                [0.246, 0.56],
            ],
            k.hoved,
            k.lys,
            7
        );
        if (!GROV.paa) {
            for (const a of [0.55, -0.55, PI - 0.62, PI + 0.62])
                for (let i = 0; i < 4; i++) {
                    const [x, y, z] = paa(a, -0.01 + i * 0.055, 0.026);
                    b.boks(0.012, 0.03, 0.01, k.som, x, y, z, 0, a);
                }
            // Knapper av bein foran.
            for (let i = 0; i < 2; i++) {
                const y = 0.03 + i * 0.1,
                    [, , z] = paa(0, y, 0.03);
                stang(b, [-0.045, y, z], [0.045, y + 0.012, z], 0.012, 0.012, k.pels[2], 5);
            }
        }
        if (k.nagle) {
            nagler(b, 12, 0.06, 0.012, k.nagle, 0.016);
            nagler(b, 12, 0.13, 0.014, k.nagle, 0.016, 0.26);
            nagler(b, 10, 0.4, 0.03, k.nagle, 0.018, 0.31);
        }
        if (k.merke) {
            const [, y, z] = paa(0, 0.38, 0.045);
            slepet(b, stjernen(4, 0.07, 0.025), 0.02, 0.012, k.merke, k.spenne, M(0, y, z));
        }
        // Pelskragen.
        const n = antall(12, 0.7);
        for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU + 0.26;
            ball(
                b,
                0.076,
                k.pels[i % 3],
                sin(a) * 0.165,
                0.665 - cos(a) * 0.022,
                cos(a) * 0.125,
                a,
                a * 2,
                0,
                [1.05, 0.8, 1],
                1
            );
        }
        return b;
    };
const hjelm1 =
    (k: Skinn = VANLIG) =>
    () => {
        const b = ny();
        // Hetta er sydd av fire stykker, med en opphøyd søm fra panna til nakken.
        dreid(
            b,
            [
                [0.3, 0.02],
                [0.31, 0.05],
                [0.305, 0.13],
                [0.26, 0.21],
                [0.16, 0.282],
                [0, 0.31],
            ],
            18,
            (x) => (Math.abs(x) < 0.12 ? k.hoved : k.hette),
            0,
            0.29,
            -0.014,
            -0.2
        );
        slange(
            b,
            [
                [0, 0.42, 0.31],
                [0, 0.56, 0.17],
                [0, 0.612, -0.04],
                [0, 0.54, -0.23],
                [0, 0.33, -0.33],
            ],
            0.017,
            0.017,
            k.mork,
            12,
            5
        );
        // Nakken og ørene er dekket av klaffer med pels i kanten.
        lapp(
            b,
            10,
            4,
            (u, v) => {
                const a = PI + (u - 0.5) * 3.5,
                    r = 0.306 + 0.022 * v,
                    side = Math.abs(u - 0.5) * 2;
                return [
                    sin(a) * r,
                    0.37 + cos(a) * 0.06 - v * (0.17 + 0.09 * side ** 6),
                    cos(a) * r - 0.012,
                ];
            },
            (_, v) => (v > 0.7 ? k.skygge : k.hoved)
        );
        const n = antall(13, 0.7);
        for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU,
                z = cos(a);
            ball(
                b,
                0.052,
                k.pels[i % 3],
                sin(a) * 0.302,
                0.365 + z * 0.062,
                z * 0.302 - 0.01,
                0,
                a,
                0,
                [1.35, 0.92, 0.8],
                1
            );
        }
        for (const s of [-1, 1]) {
            // Snora som holder klaffen, med ei tann i enden.
            slange(
                b,
                [
                    [s * 0.285, 0.13, 0.06],
                    [s * 0.27, 0.05, 0.1],
                    [s * 0.25, -0.02, 0.12],
                ],
                0.012,
                0.01,
                k.mork,
                4,
                4
            );
            lokk(b, 0.02, 0.07, k.pels[2], s * 0.248, -0.03, 0.122, PI);
        }
        // De sydde hettene har en spiss som henger bak, og nagler over panna.
        if (k.nagle) {
            lokk(b, 0.11, 0.3, k.skygge, 0, 0.5, -0.24, -2.2);
            for (let i = -2; !GROV.paa && i <= 2; i++)
                ball(b, 0.018, k.nagle, i * 0.07, 0.47 - Math.abs(i) * 0.012, 0.25 - i * i * 0.012);
        }
        return b;
    };
/** Skulderlapper i to lag, med søm. */
const skulderSydd = (k: Skinn) => () => {
    const b = ny();
    skaal(b, 0.15, 1.45, k.mork, 0.04, -0.025, 0, -0.6, [1.0, 0.8, 1.08]);
    skaal(b, 0.152, 1.25, k.hoved, 0.018, 0.012, 0, -0.42, [1.02, 0.84, 1.1]);
    if (k.nagle && !GROV.paa)
        for (let i = -1; i <= 1; i++) ball(b, 0.017, k.nagle, 0.1, 0.1, i * 0.07, 0, 0, 0, 1, 0);
    return b;
};
const armSydd = (k: Skinn) => () => armror(ny(), k.hoved, k.mork, 0.07);
const leggSydd = (k: Skinn) => () => leggplate(ny(), k.hoved, k.mork, k.lys);

/* ---------- 2: kobber ---------- */
const brynje2 = () => {
    const b = underkjole(ny());
    // Skinnremser med kobber i endene, som et skjørt.
    const n = antall(13, 0.7);
    for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * TAU,
            d = (TAU / n) * 0.44,
            r = (y0: number, y1: number, ut: number, f: string) => {
                const p = [
                    paa(a - d, y0, ut),
                    paa(a + d, y0, ut),
                    paa(a + d, y1, ut + 0.012),
                    paa(a - d, y1, ut + 0.012),
                ];
                flater(b, [...p[0], ...p[3], ...p[2], ...p[0], ...p[2], ...p[1]], f);
            };
        r(0.17, -0.03, 0.03, i % 2 ? SKINN2 : '#8a5636');
        r(-0.03, -0.078, 0.042, i % 2 ? KOB : KOB2);
    }
    dreid(
        b,
        [
            [0.25, 0.14],
            [0.222, 0.235],
            [0.232, 0.33],
            [0.252, 0.45],
            [0.25, 0.54],
            [0.208, 0.62],
            [0.115, 0.67],
        ],
        14,
        KOB3,
        0,
        0,
        0,
        0,
        0,
        0,
        OVAL
    );
    skjell(b, 0.2, 0.5, 5, 13, 0.022, [KOB, KOB2, KOB, '%#c25a25']);
    // Bærestykket øverst er helt og blankt, med nagler og en irrgrønn stein.
    dreid(
        b,
        [
            [0.272, 0.462],
            [0.278, 0.475],
            [0.268, 0.54],
            [0.226, 0.615],
            [0.13, 0.675],
        ],
        14,
        (_, y) => (y < 0.475 ? KOB2 : KOB),
        0,
        0,
        0,
        0,
        0,
        0,
        OVAL
    );
    ring(b, 0.122, 0.028, KOB2, TAU, 13, 0, 0.67, 0.002, PI / 2, 0, 0, [1.05, 0.92, 1]);
    nagler(b, 12, 0.5, 0.046, KOB2, 0.017, 0.26);
    for (const s of [1, -1]) {
        const [, y, z] = paa(s > 0 ? 0 : PI, 0.555, 0.03);
        ball(b, 0.05, KOB2, 0, y, z, 0, 0, 0, [1, 1, 0.4], 2);
        ball(b, 0.032, IRR, 0, y, z + s * 0.014, 0, 0, 0, [1, 1, 0.5], 1);
    }
    belte(b, SKINN3, KOB2, 0.032, 0.23);
    return ball(b, 0.055, KOB2, 0, 0.23, 0.215, 0, 0, 0, [1, 1, 0.35], 2);
};
const skulder2 = () => {
    const b = ny();
    // To skåler over hverandre. Den øverste har nagler rundt kanten.
    skaal(b, 0.152, 1.5, KOB3, 0.045, -0.028, 0, -0.62, [1.02, 0.86, 1.1]);
    skaal(b, 0.156, 1.35, KOB, 0.02, 0.012, 0, -0.42, [1.04, 0.9, 1.12]);
    const e = new T.Euler(0, 0, -0.42),
        v = new T.Vector3();
    ring(b, 0.153, 0.014, KOB2, TAU, 14, 0.032, 0.04, 0, PI / 2, 0.42, 0, [1.04, 1.12, 1]);
    for (let i = 0; !GROV.paa && i < 7; i++) {
        const a = (i / 6 - 0.5) * 2.7 + PI / 2;
        v.set(sin(a) * 0.155, 0.055, cos(a) * 0.166).applyEuler(e);
        ball(b, 0.017, KOB2, v.x + 0.02, v.y + 0.012, v.z, 0, 0, 0, 1, 0);
    }
    return ball(b, 0.03, IRR, 0.068, 0.142, 0, 0, 0, -0.42, [1, 0.5, 1], 1);
};
/** Skinna rundt underarmen, felles for alle metallene. */
const armror = (b: Bygg, f: string, kant: string, r = 0.074) => {
    dreid(
        b,
        [
            [r * 0.78, -0.196],
            [r * 0.9, -0.19],
            [r * 0.93, -0.16],
            [r * 1.12, -0.06],
            [r * 1.2, -0.045],
            [r * 1.02, -0.03],
        ],
        9,
        (_, y) => (y < -0.17 || y > -0.062 ? kant : f)
    );
    return b;
};
const armskinne2 = () => {
    const b = armror(ny(), KOB, KOB2);
    for (let i = 0; !GROV.paa && i < 3; i++)
        for (const s of [-1, 1])
            ball(b, 0.011, KOB2, s * (0.072 - i * 0.003), -0.09 - i * 0.03, 0, 0, 0, 0, 1, 0);
    return b;
};
/** Skinna foran på leggen, med kneskål. */
const leggplate = (b: Bygg, f: string, kant: string, kne: string) => {
    dreid(
        b,
        [
            [0.074, -0.232],
            [0.088, -0.225],
            [0.092, -0.17],
            [0.107, -0.07],
            [0.112, -0.035],
            [0.09, -0.02],
        ],
        9,
        (_, y) => (y > -0.055 || y < -0.21 ? kant : f)
    );
    return ball(b, 0.072, kne, 0, -0.005, 0.045, 0, 0, 0, [1, 1, 0.72], 1);
};
const leggskinne2 = () => leggplate(ny(), KOB, KOB2, KOB2);
const hjelm2 = () => {
    const b = ny();
    // En rund skål med brem, som en omvendt kjele. Kanten er høyest foran.
    dreid(
        b,
        [
            [0.312, 0.035],
            [0.318, 0.075],
            [0.31, 0.15],
            [0.262, 0.24],
            [0.16, 0.312],
            [0, 0.342],
        ],
        18,
        KOB,
        0,
        0.29,
        -0.012,
        -0.16
    );
    dreid(
        b,
        [
            [0.306, 0.06],
            [0.33, 0.045],
            [0.4, 0.0],
            [0.408, 0.012],
            [0.4, 0.024],
            [0.32, 0.085],
        ],
        18,
        (x, _, z) => (Math.hypot(x, z) > 0.385 ? KOB2 : KOB3),
        0,
        0.29,
        -0.012,
        -0.16
    );
    // Bånd i kors over issen, med nagler.
    for (const r of [0, PI / 2])
        ring(
            b,
            0.32,
            0.018,
            KOB2,
            PI,
            14,
            0,
            0.315,
            -0.012,
            r ? 0 : -0.16,
            r,
            r ? -0.16 : 0,
            [1, 1, 1.9]
        );
    dreid(
        b,
        [
            [0.07, 0.615],
            [0.06, 0.64],
            [0.024, 0.66],
            [0.034, 0.69],
            [0.03, 0.72],
            [0, 0.735],
        ],
        9,
        KOB2,
        0,
        0,
        -0.05
    );
    const n = antall(14, 0.01);
    for (let i = 0; n > 3 && i < n; i++) {
        const a = (i / n) * TAU + 0.22,
            z = cos(a) * 0.326;
        ball(b, 0.017, KOB2, sin(a) * 0.326, 0.392 + z * 0.16, z - 0.02, 0, 0, 0, 1, 0);
    }
    ball(b, 0.04, KOB2, 0, 0.47, 0.292, -0.3, 0, 0, [1, 1, 0.5], 1);
    return ball(b, 0.026, IRR, 0, 0.472, 0.31, -0.3, 0, 0, [1, 1, 0.5], 1);
};

/* ---------- 3: jern ---------- */
/** Ringbrynje: små ruter som skifter mellom lyst og mørkt. */
const ringer = (b: Bygg, profil: P2[], n: number, s: V3 = OVAL) => {
    const m = GROV.paa ? 9 : n;
    let i = 0;
    return b.legg(
        new T.LatheGeometry(
            profil.map(([a, y]) => new T.Vector2(a, y)),
            m
        ),
        () => {
            const q = Math.floor(i++ / 2);
            return (Math.floor(q / (profil.length - 1)) + (q % (profil.length - 1))) % 2
                ? '%#8791a6'
                : '%#737d93';
        },
        0,
        0,
        0,
        0,
        0,
        0,
        s
    );
};
/** Våpenskjorta i din egen farge, med gullkant. `v` er 0 rett fram og π bak. */
const vaapenskjorte = (b: Bygg, vei: number, topp: number, ned: number, bred: number) =>
    lapp(
        b,
        6,
        9,
        (u, v) => {
            const y = bland(topp, ned, v),
                w = (bred * (0.86 + 0.34 * v)) / omriss(y),
                spiss = v > 0.95 ? 0.045 * (1 - Math.abs(u - 0.5) * 2) : 0;
            return paa(
                vei + (u - 0.5) * w,
                y - spiss,
                0.034 + 0.012 * v + 0.006 * sin(u * 9 + v * 3)
            );
        },
        (u, v) => (u < 0.17 || u > 0.83 || v > 0.89 ? '#f0bd4b' : '!#ffffff')
    );
const brynje3 = () => {
    const b = ny();
    ringer(
        b,
        [
            [0.2, -0.14],
            [0.316, -0.172],
            [0.318, -0.13],
            [0.308, -0.08],
            [0.297, -0.03],
            [0.282, 0.03],
            [0.262, 0.09],
            [0.243, 0.15],
            [0.224, 0.215],
            [0.224, 0.28],
            [0.236, 0.345],
            [0.25, 0.41],
            [0.256, 0.475],
            [0.25, 0.54],
            [0.206, 0.62],
            [0.12, 0.67],
        ],
        20
    );
    vaapenskjorte(b, 0, 0.6, -0.2, 0.2);
    vaapenskjorte(b, PI, 0.6, -0.2, 0.22);
    // Halsen og hoftene er dekket av plater.
    dreid(
        b,
        [
            [0.238, 0.585],
            [0.246, 0.6],
            [0.205, 0.648],
            [0.142, 0.672],
            [0.138, 0.715],
            [0.15, 0.728],
            [0.12, 0.722],
        ],
        14,
        (_, y) => (y > 0.705 || y < 0.602 ? GULL : JERN),
        0,
        0,
        0.002,
        0,
        0,
        0,
        [1, 1, 0.84]
    );
    for (const s of [-1, 1])
        for (const [y0, y1, ut] of [
            [0.12, -0.05, 0.046],
            [0.215, 0.07, 0.056],
        ])
            lapp(
                b,
                5,
                3,
                (u, v) =>
                    paa(
                        s * (PI / 2) + (u - 0.5) * 1.35,
                        bland(y0, y1, v) - 0.03 * v * (1 - Math.abs(u - 0.5) * 2),
                        ut + 0.012 * v
                    ),
                (_, v) => (v > 0.7 ? JERN2 : JERN)
            );
    belte(b, '#5b3a28', GULL, 0.04, 0.236);
    if (!GROV.paa) {
        nagler(b, 10, 0.228, 0.076, GULL2, 0.013, 0.31);
        // Merket på brystet og ryggen: ei sol av gull.
        for (const v of [0, PI])
            slepet(
                b,
                stjernen(4, 0.075, 0.03),
                0.02,
                0.006,
                GULL,
                GULL2,
                M(...paa(v, 0.45, 0.042), 0, v)
            );
    }
    return b;
};
const skulder3 = () => {
    const b = ny();
    skaal(b, 0.158, 1.5, JERN3, 0.095, -0.085, 0, -0.95, [1, 0.8, 1.06]);
    skaal(b, 0.17, 1.45, JERN2, 0.06, -0.035, 0, -0.7, [1.02, 0.86, 1.08]);
    skaal(b, 0.178, 1.3, JERN, 0.02, 0.012, 0, -0.42, [1.04, 0.92, 1.1]);
    ring(b, 0.172, 0.014, GULL, TAU, 15, 0.04, 0.056, 0, PI / 2, 0.42, 0, [1.04, 1.1, 1]);
    // En rygg fremst til bakerst, og en nagle på hver side.
    slange(
        b,
        [
            [0.1, 0.09, 0.15],
            [0.075, 0.165, 0.07],
            [0.075, 0.18, 0],
            [0.075, 0.165, -0.07],
            [0.1, 0.09, -0.15],
        ],
        0.02,
        0.02,
        JERN2,
        8,
        5
    );
    if (GROV.paa) return b;
    for (const s of [-1, 1]) ball(b, 0.02, GULL2, 0.15, 0.045, s * 0.11, 0, 0, 0, 1, 1);
    return b;
};
const armskinne3 = () => {
    const b = armror(ny(), JERN, JERN2, 0.08);
    skaal(b, 0.085, 1.7, JERN, 0, -0.012, -0.012, 0, [1, 0.75, 1.05], 9);
    // Hansken dekker håndbaken.
    ball(b, 0.056, JERN2, 0, -0.225, 0, 0, 0, 0, [1.05, 0.62, 1.15], 1);
    return b;
};
const leggskinne3 = () => {
    const b = leggplate(ny(), JERN, JERN2, JERN);
    ball(b, 0.03, GULL, 0, -0.005, 0.094, 0, 0, 0, [1, 1, 0.5], 1);
    // Skoen har plater over tærne.
    ball(b, 0.085, JERN2, 0, -0.262, 0.05, 0, 0, 0, [0.96, 0.7, 1.45], 1);
    return b;
};
const hjelm3 = () => {
    const b = ny();
    // Spiss hjelm, smidd av fire plater med gullbånd over skjøtene.
    dreid(
        b,
        [
            [0.312, 0.02],
            [0.322, 0.06],
            [0.312, 0.14],
            [0.258, 0.25],
            [0.165, 0.35],
            [0.07, 0.425],
            [0.028, 0.45],
            [0, 0.52],
        ],
        18,
        (_, y) => (y > 0.725 ? GULL : JERN),
        0,
        0.29,
        -0.012,
        -0.1
    );
    for (const r of [0, PI / 2]) {
        const v = (x: number, y: number): V3 =>
            r ? [x, y, -0.02 - (y - 0.3) * 0.1] : [0, y, x - 0.02 - (y - 0.3) * 0.1];
        slange(
            b,
            [
                v(0.33, 0.35),
                v(0.3, 0.5),
                v(0.18, 0.64),
                v(0, 0.745),
                v(-0.18, 0.64),
                v(-0.3, 0.5),
                v(-0.33, 0.35),
            ],
            0.018,
            0.018,
            JERN2,
            14,
            4
        );
    }
    ring(b, 0.32, 0.028, GULL, TAU, 20, 0, 0.385, -0.014, PI / 2 - 0.1, 0, 0, [1, 1, 1.5]);
    // Nesevernet og bryna.
    slepet(
        b,
        [
            [-0.036, 0.09],
            [-0.028, -0.09],
            [0, -0.125],
            [0.028, -0.09],
            [0.036, 0.09],
        ].reverse() as P2[],
        0.022,
        0.012,
        JERN,
        JERN2,
        M(0, 0.32, 0.308, -0.03)
    );
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [0, 0.405, 0.315],
                [s * 0.09, 0.425, 0.3],
                [s * 0.2, 0.395, 0.25],
            ],
            0.024,
            0.014,
            GULL,
            6,
            5
        );
        // Kinnplater.
        slepet(
            b,
            (
                [
                    [-0.07, 0.11],
                    [-0.075, -0.05],
                    [0.0, -0.14],
                    [0.06, -0.05],
                    [0.065, 0.11],
                ] as P2[]
            ).map(([x, y]): P2 => [x, y]),
            0.03,
            0.012,
            JERN2,
            JERN,
            M(s * 0.268, 0.235, 0.105, 0, s * 1.16, 0)
        );
    }
    // Ringbrynja som henger ned over nakken.
    let i = 0;
    const nu = GROV.paa ? 8 : 15,
        nv = GROV.paa ? 3 : 6,
        grov = GROV.paa;
    GROV.paa = false;
    toy(
        b,
        nu,
        nv,
        (u, v) => {
            const a = PI + (u - 0.5) * 3.3,
                r = 0.316 + v * 0.035;
            return [
                sin(a) * r,
                0.385 - v * 0.3 + cos(a) * 0.03 - (v > 0.9 ? 0.025 * Math.abs(sin(u * 22)) : 0),
                cos(a) * r - 0.014,
            ];
        },
        () => {
            const q = Math.floor(i++ / 2);
            return ((q % nu) + Math.floor(q / nu)) % 2 ? '%#8c96ab' : '%#677188';
        }
    );
    GROV.paa = grov;
    return b;
};

/* ---------- 4: glo ---------- */
const brynje4 = () => {
    const b = ny(),
        sot = flekker(SOT);
    // Skjørtet under er svart med glør i kanten.
    dreid(
        b,
        [
            [0.16, -0.11],
            [0.292, -0.15],
            [0.3, -0.122],
            [0.295, -0.09],
            [0.26, 0.05],
            [0.23, 0.14],
        ],
        14,
        (_, y) => (y < -0.115 ? GLO : '#2a2229'),
        0,
        0,
        0,
        0,
        0,
        0,
        OVAL
    );
    // Plater rundt hoftene, spisse nederst og glødende i kanten.
    const n = 9;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + PI / n,
            p = paa(a, 0.2, 0.03),
            vei: V3 = [sin(a) * 0.36, -1, cos(a) * 0.3],
            opp: V3 = [sin(a), 0.3, cos(a)],
            l = 0.32 + (i % 2) * 0.05;
        fjaer(b, paa(a, 0.205, 0.022), vei, opp, l + 0.028, 0.092, GLO, GLO2, 0, 0.1);
        fjaer(b, p, vei, opp, l, 0.082, SOT[i % 3], SOT[(i + 1) % 3], 0, 0.3);
    }
    hugget(
        b,
        [
            [0.236, 0.18],
            [0.226, 0.26],
            [0.25, 0.36],
            [0.282, 0.47],
            [0.262, 0.565],
            [0.2, 0.64],
            [0.125, 0.675],
        ],
        9,
        sot,
        0,
        0,
        0,
        0,
        PI / 9,
        0,
        OVAL
    );
    // Halsen står høyt, i spisse plater.
    for (let i = 0; i < 7; i++) {
        const a = PI + (i - 3) * 0.52;
        fjaer(
            b,
            [sin(a) * 0.15, 0.64, cos(a) * 0.12],
            [sin(a) * 0.55, 1, cos(a) * 0.55],
            [sin(a), 0, cos(a)],
            0.17,
            0.055,
            SOT[i % 3],
            GLO,
            -0.1,
            0.2
        );
    }
    for (const v of [0, PI]) {
        // Ildstedet midt på brystet, og på ryggen, med sprekker ut fra det.
        const [x, y, z] = paa(v, 0.45, 0.05);
        ring(b, 0.062, 0.02, SOT[2], TAU, 7, x, y, z, 0, v);
        slepet(b, stjernen(3, 0.06, 0.05), 0.035, 0.01, GLO2, GLO, M(x, y, z, 0, v));
        for (const [p, r] of [
            [
                [
                    [0.3, 0.48],
                    [0.6, 0.53],
                    [0.8, 0.48],
                    [1.05, 0.52],
                ],
                0.013,
            ],
            [
                [
                    [-0.3, 0.48],
                    [-0.55, 0.52],
                    [-0.8, 0.47],
                    [-1.0, 0.5],
                ],
                0.013,
            ],
            [
                [
                    [0.1, 0.38],
                    [0.22, 0.32],
                    [0.08, 0.26],
                    [0.16, 0.2],
                ],
                0.013,
            ],
            [
                [
                    [0.5, 0.42],
                    [0.62, 0.35],
                    [0.5, 0.29],
                    [0.72, 0.22],
                ],
                0.011,
            ],
            [
                [
                    [-0.45, 0.42],
                    [-0.65, 0.37],
                    [-0.55, 0.3],
                    [-0.75, 0.23],
                ],
                0.011,
            ],
        ] as [P2[], number][])
            sprekk(
                b,
                p.map(([a, h]): P2 => [a + v, h]),
                0.05,
                r
            );
    }
    ring(b, 0.236, 0.034, SOT2, TAU, 12, 0, 0.205, 0, PI / 2, 0, 0, [1, FLAT, 1.5]);
    return slepet(b, stjernen(4, 0.05, 0.036), 0.03, 0.01, GLO2, GLO, M(0, 0.205, 0.222));
};
const skulder4 = () => {
    const b = ny(),
        sot = flekker(SOT);
    // En hugget stein med pigger, og glør i skjøtene.
    skaal(b, 0.176, 1.62, GLO, 0.052, -0.03, 0, -0.6, [1, 0.8, 1.04], 8);
    b.legg(
        kantet(new T.SphereGeometry(0.175, GROV.paa ? 6 : 8, GROV.paa ? 3 : 4, 0.2, TAU, 0, 1.5)),
        sot,
        0.09,
        -0.075,
        0,
        0,
        0,
        -0.95,
        [1, 0.72, 1.08]
    );
    b.legg(
        kantet(new T.SphereGeometry(0.19, GROV.paa ? 6 : 8, GROV.paa ? 3 : 4, 0, TAU, 0, 1.4)),
        sot,
        0.03,
        0.012,
        0,
        0,
        0,
        -0.4,
        [1.04, 0.92, 1.12]
    );
    for (const [x, y, z, l, rx, rz, r] of [
        [0.085, 0.13, 0, 0.27, 0, -0.62, 0.062],
        [0.04, 0.12, 0.115, 0.17, 0.5, -0.4, 0.046],
        [0.04, 0.12, -0.115, 0.17, -0.5, -0.4, 0.046],
        [0.17, 0.03, 0, 0.19, 0, -1.2, 0.05],
    ]) {
        const g = new T.ConeGeometry(r, l, GROV.paa ? 4 : 5, 1).translate(0, l / 2, 0);
        b.legg(kantet(g), sot, x, y, z, rx, 0, rz);
        // Roten av piggen gløder.
        ring(b, r * 1.02, 0.013, GLO, TAU, 6, x, y, z, PI / 2 + rx, -rz * (rx ? 0 : 1), 0);
    }
    return b;
};
const armskinne4 = () => {
    const b = ny(),
        sot = flekker(SOT);
    hugget(
        b,
        [
            [0.058, -0.2],
            [0.074, -0.19],
            [0.082, -0.12],
            [0.096, -0.04],
            [0.07, 0.0],
        ],
        7,
        sot
    );
    ring(b, 0.079, 0.012, GLO, TAU, 8, 0, -0.14, 0, PI / 2);
    ball(b, 0.06, SOT[1], 0, -0.228, 0, 0, 0, 0, [1.05, 0.62, 1.15], 1);
    for (const [y, l] of [
        [-0.05, 0.13],
        [-0.12, 0.09],
    ])
        b.legg(
            kantet(new T.ConeGeometry(0.03, l, 4, 1).translate(0, l / 2, 0)),
            SOT[2],
            0.07,
            y,
            0,
            0,
            0,
            -0.9
        );
    return b;
};
const leggskinne4 = () => {
    const b = ny(),
        sot = flekker(SOT);
    hugget(
        b,
        [
            [0.082, -0.24],
            [0.1, -0.23],
            [0.1, -0.16],
            [0.12, -0.04],
            [0.09, 0.0],
        ],
        7,
        sot
    );
    b.legg(
        kantet(new T.ConeGeometry(0.066, 0.17, 4, 1).translate(0, 0.085, 0)),
        SOT[2],
        0,
        -0.04,
        0.062,
        0.35
    );
    ring(b, 0.104, 0.012, GLO, TAU, 8, 0, -0.17, 0, PI / 2);
    ball(b, 0.09, sot, 0, -0.268, 0.052, 0, 0, 0, [1, 0.74, 1.5], 1);
    return ball(b, 0.035, GLO, 0, -0.262, 0.165, 0, 0, 0, [1.1, 0.5, 0.6], 0);
};
const hjelm4 = () => {
    const b = ny(),
        sot = flekker(SOT);
    hugget(
        b,
        [
            [0.31, 0.0],
            [0.328, 0.05],
            [0.32, 0.15],
            [0.255, 0.255],
            [0.13, 0.32],
            [0, 0.335],
        ],
        11,
        sot,
        0,
        0.29,
        -0.014,
        -0.12
    );
    // Nakken og kinnene er dekket. Ansiktet er fritt.
    lapp(
        b,
        9,
        3,
        (u, v) => {
            const a = PI + (u - 0.5) * 3.5;
            return [
                sin(a) * (0.322 + v * 0.03),
                0.345 + cos(a) * 0.04 - v * 0.24,
                cos(a) * (0.322 + v * 0.05) - 0.014,
            ];
        },
        (_, v) => (v > 0.67 ? GLO : SOT[1])
    );
    for (const s of [-1, 1]) {
        slepet(
            b,
            [
                [-0.085, 0.14],
                [-0.09, -0.06],
                [0.02, -0.2],
                [0.075, -0.06],
                [0.05, 0.14],
            ],
            0.04,
            0.014,
            SOT[0],
            SOT[2],
            M(s * 0.27, 0.255, 0.118, 0, s * 1.1, 0)
        );
        // Sprekker over tinningen.
        stang(b, [s * 0.3, 0.44, 0.14], [s * 0.316, 0.5, 0.0], 0.013, 0.01, GLO, 4);
        stang(b, [s * 0.316, 0.5, 0.0], [s * 0.27, 0.52, -0.14], 0.01, 0.008, GLO, 4);
    }
    // Panna: ei glødende list over øynene, med en kile ned mot nesa.
    slange(
        b,
        [
            [-0.25, 0.385, 0.215],
            [-0.1, 0.43, 0.305],
            [0, 0.395, 0.33],
            [0.1, 0.43, 0.305],
            [0.25, 0.385, 0.215],
        ],
        0.017,
        0.017,
        GLO2,
        10,
        4
    );
    // Kammen: blader av stein som reiser seg fra panna til nakken, med ild langs eggen.
    const n = antall(8, 0.62);
    for (let i = 0; i < n; i++) {
        const a = -0.72 + (i / (n - 1)) * 2.72,
            r = 0.315,
            l = 0.16 + 0.15 * sin(klem((a + 1) / 2.6, 0, 1) * PI),
            y = 0.29 + cos(a) * r,
            z = -0.014 - sin(a) * r,
            vei: V3 = [0, cos(a + 0.42), -sin(a + 0.42)];
        for (const s of [-1, 1])
            fjaer(b, [s * 0.012, y, z], vei, [s, 0, 0], l, 0.075, SOT[i % 3], GLO, 0, 0.18);
    }
    return b;
};

/* ---------- 5: stjerne ---------- */
const brynje5 = () => {
    const b = ny();
    // Skjørtet er klipt av natta, med stjerner i.
    dreid(
        b,
        [
            [0.16, -0.11],
            [0.302, -0.165],
            [0.312, -0.138],
            [0.304, -0.1],
            [0.268, 0.04],
            [0.234, 0.14],
        ],
        16,
        (_, y) => (y < -0.13 ? LYS : y < -0.08 ? NATT : NATT2),
        0,
        0,
        0,
        0,
        0,
        0,
        OVAL
    );
    for (let i = 0; i < antall(16, 0.4); i++) {
        const a = i * 2.4;
        ball(b, 0.011, '*#fff4c4', ...paa(a, -0.075 + ((i * 7) % 5) * 0.022, 0.02), 0, 0, 0, 1, 0);
    }
    // Lange, lyse blader rundt hoftene.
    const n = 8;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + PI / n,
            vei: V3 = [sin(a) * 0.34, -1, cos(a) * 0.28],
            opp: V3 = [sin(a), 0.3, cos(a)];
        fjaer(b, paa(a, 0.212, 0.026), vei, opp, 0.33, 0.098, STJ3, LYS, -0.05, 0.12);
        fjaer(b, paa(a, 0.22, 0.036), vei, opp, 0.29, 0.08, STJ, STJ2, -0.05, 0.3);
    }
    dreid(
        b,
        [
            [0.238, 0.19],
            [0.216, 0.25],
            [0.232, 0.34],
            [0.268, 0.45],
            [0.262, 0.545],
            [0.206, 0.63],
            [0.13, 0.675],
        ],
        18,
        STJ,
        0,
        0,
        0,
        0,
        0,
        0,
        OVAL
    );
    for (const v of [0, PI]) {
        // Et felt av natt midt på, kantet med lys, og ei stjerne over hjertet.
        lapp(
            b,
            4,
            6,
            (u, w) => {
                const y = bland(0.63, 0.24, w);
                return paa(v + (u - 0.5) * bland(1.35, 0.12, w), y, 0.026 + 0.012 * sin(w * PI));
            },
            () => NATT
        );
        for (const s of [-1, 1])
            slange(
                b,
                [
                    paa(v + s * 0.68, 0.63, 0.034),
                    paa(v + s * 0.42, 0.44, 0.052),
                    paa(v + s * 0.05, 0.235, 0.036),
                ],
                0.014,
                0.012,
                STJ2,
                6,
                4
            );
        const [x, y, z] = paa(v, 0.47, 0.055);
        slepet(b, stjernen(8, 0.1, 0.034, 0), 0.03, 0.008, STJ, STJ2, M(x, y, z, 0, v));
        slepet(
            b,
            stjernen(4, 0.13, 0.03, 0),
            0.04,
            0.004,
            '*#fff7d6',
            LYS,
            M(x, y, z + (v ? -0.004 : 0.004), 0, v)
        );
    }
    ring(b, 0.228, 0.026, STJ2, TAU, 16, 0, 0.215, 0, PI / 2, 0, 0, [1, FLAT, 1.6]);
    slepet(b, stjernen(4, 0.06, 0.028), 0.03, 0.01, '*#fff7d6', LYS, M(0, 0.215, 0.208));
    // Kragen: blader som åpner seg bak hodet.
    for (let i = 0; i < 7; i++) {
        const a = PI + (i - 3) * 0.5;
        fjaer(
            b,
            [sin(a) * 0.145, 0.645, cos(a) * 0.115],
            [sin(a) * 0.8, 1, cos(a) * 0.8],
            [sin(a), 0, cos(a)],
            0.2 - Math.abs(i - 3) * 0.018,
            0.058,
            STJ,
            STJ2,
            -0.12,
            0.2
        );
    }
    return b;
};
const skulder5 = () => {
    const b = ny();
    skaal(b, 0.158, 1.5, STJ3, 0.085, -0.07, 0, -0.9, [1, 0.78, 1.05], 13);
    skaal(b, 0.176, 1.4, STJ, 0.026, 0.006, 0, -0.45, [1.04, 0.9, 1.1], 13);
    ring(b, 0.176, 0.012, LYS, TAU, 16, 0.045, 0.036, 0, PI / 2, 0.45, 0, [1.03, 1.09, 1]);
    // Tre blader som en vinge, opp og ut fra skulderen.
    for (const [z, l, u, br] of [
        [0, 0.4, 0.62, 0.075],
        [0.07, 0.29, 0.85, 0.062],
        [-0.07, 0.29, 0.85, 0.062],
    ])
        for (const s of [-1, 1])
            fjaer(
                b,
                [0.05, 0.12, z + s * 0.006],
                [u, 1, z * 2.4],
                [-0.6 * s, 0.4 * s, 0],
                l,
                br,
                STJ,
                LYS,
                0,
                0.16
            );
    return slepet(
        b,
        stjernen(4, 0.055, 0.024),
        0.028,
        0.006,
        '*#fff7d6',
        LYS,
        M(0.158, 0.1, 0, 0, PI / 2, 0).multiply(M(0, 0, 0, -0.6))
    );
};
const armskinne5 = () => {
    const b = armror(ny(), STJ, STJ2, 0.082);
    ring(b, 0.083, 0.016, NATT, TAU, 10, 0, -0.115, 0, PI / 2);
    ring(b, 0.074, 0.01, LYS, TAU, 10, 0, -0.178, 0, PI / 2);
    ball(b, 0.058, STJ2, 0, -0.226, 0, 0, 0, 0, [1.05, 0.62, 1.15], 1);
    for (const s of [-1, 1])
        fjaer(b, [0.07, -0.13, s * 0.004], [0.62, 1, 0], [0, 0, s], 0.18, 0.042, STJ, LYS, 0, 0.15);
    return b;
};
const leggskinne5 = () => {
    const b = leggplate(ny(), STJ, STJ2, STJ);
    ring(b, 0.098, 0.014, NATT, TAU, 10, 0, -0.14, 0, PI / 2);
    slepet(b, stjernen(4, 0.045, 0.02), 0.024, 0.004, '*#fff7d6', LYS, M(0, 0.0, 0.098));
    ball(b, 0.086, STJ, 0, -0.264, 0.05, 0, 0, 0, [0.96, 0.72, 1.48], 1);
    // Små vinger bak på hælen.
    for (const s of [-1, 1])
        fjaer(
            b,
            [s * 0.075, -0.2, -0.05],
            [s * 0.45, 0.75, -0.6],
            [s, 0, 0.6],
            0.17,
            0.045,
            STJ,
            LYS,
            0,
            0.15
        );
    return b;
};
const hjelm5 = () => {
    const b = ny();
    dreid(
        b,
        [
            [0.31, 0.02],
            [0.32, 0.06],
            [0.312, 0.14],
            [0.262, 0.235],
            [0.16, 0.31],
            [0, 0.342],
        ],
        20,
        STJ,
        0,
        0.29,
        -0.012,
        -0.14
    );
    // Nakkevern i blader.
    for (let i = 0; i < 7; i++) {
        const a = PI + (i - 3) * 0.46;
        fjaer(
            b,
            [sin(a) * 0.306, 0.33 + cos(a) * 0.03, cos(a) * 0.306 - 0.012],
            [sin(a) * 0.35, -1, cos(a) * 0.35],
            [sin(a), 0, cos(a)],
            0.24,
            0.085,
            i % 2 ? STJ2 : STJ,
            STJ3,
            -0.2,
            0.18
        );
    }
    // Diademet: høyest midt foran, med ei stjerne som lyser.
    ring(b, 0.322, 0.024, STJ2, TAU, 20, 0, 0.4, -0.014, PI / 2 - 0.14, 0, 0, [1, 1, 1.5]);
    for (let i = 0; i < 5; i++) {
        const a = (i - 2) * 0.36,
            l = 0.2 - Math.abs(i - 2) * 0.035;
        for (const s of [-1, 1])
            fjaer(
                b,
                [sin(a) * (0.32 + s * 0.005), 0.425, cos(a) * (0.32 + s * 0.005) - 0.014],
                [sin(a) * 0.28, 1, cos(a) * 0.12],
                [sin(a) * s, 0, cos(a) * s],
                l,
                0.042,
                STJ,
                LYS,
                0,
                0.18
            );
    }
    slepet(b, stjernen(4, 0.095, 0.03), 0.045, 0.01, '*#fff7d6', LYS, M(0, 0.452, 0.33, -0.12));
    slepet(b, stjernen(4, 0.058, 0.03, PI / 4), 0.03, 0.008, STJ, STJ2, M(0, 0.452, 0.328, -0.12));
    for (const s of [-1, 1]) {
        // Vingene: fire fjær på hver side, den øverste lengst.
        ball(b, 0.055, STJ2, s * 0.318, 0.4, -0.02, 0, 0, 0, [0.5, 1, 1], 1);
        for (let i = 0; i < 4; i++) {
            const v = 0.18 + i * 0.36,
                l = 0.42 - i * 0.062;
            for (const q of [-1, 1])
                fjaer(
                    b,
                    [s * (0.32 + q * 0.004), 0.41 - i * 0.026, -0.02 - i * 0.012],
                    [s * (0.42 - i * 0.03), cos(v), -sin(v) * 0.9],
                    [s * q, 0, 0.2 * q],
                    l,
                    0.058,
                    i % 2 ? STJ2 : STJ,
                    i % 2 ? STJ3 : STJ2,
                    0.05,
                    0.14
                );
        }
        ball(b, 0.026, LYS, s * 0.352, 0.402, -0.02, 0, 0, 0, [0.5, 1, 1], 1);
        // En smal kinnplate, så ansiktet er rammet inn.
        fjaer(
            b,
            [s * 0.292, 0.36, 0.1],
            [s * -0.12, -1, 0.35],
            [s, 0, 0.4],
            0.27,
            0.05,
            STJ,
            STJ2,
            0.05,
            0.2
        );
    }
    return b;
};

/** Ei gnist fra føttene til den som er kledd i glo, og et glimt rundt den som er kledd i stjerne. */
const gnist = () =>
    ny().legg(new T.OctahedronGeometry(0.021), GLO2, 0, 0, 0, 0, 0, 0, [0.7, 1.5, 0.7]);
const glimt = () => slepet(ny(), stjernen(4, 0.042, 0.009), 0.012, 0.012, '*#fff7d6', LYS);

export const RUSTDELER = {
    gnist,
    glimt,
    brynje1: brynje1(),
    brynje2,
    brynje3,
    brynje4,
    brynje5,
    skulder2,
    skulder3,
    skulder4,
    skulder5,
    armskinne2,
    armskinne3,
    armskinne4,
    armskinne5,
    leggskinne2,
    leggskinne3,
    leggskinne4,
    leggskinne5,
    hjelm1: hjelm1(),
    hjelm2,
    hjelm3,
    hjelm4,
    hjelm5,
    ...Object.fromEntries(
        SYDDE.flatMap((k, i) => {
            const n = i + 6;
            return [
                [`brynje${n}`, brynje1(k)],
                [`hjelm${n}`, hjelm1(k)],
                [`skulder${n}`, skulderSydd(k)],
                [`armskinne${n}`, armSydd(k)],
                [`leggskinne${n}`, leggSydd(k)],
            ];
        })
    ),
};
/** Så mange trekanter får delen når den er langt unna. Alt en figur har på, skal holde seg under 700. */
export const RUSTFLEST: Partial<Record<string, number>> = Object.fromEntries(
    Object.keys(RUSTDELER).map((k) => [
        k,
        k.startsWith('brynje')
            ? 170
            : k.startsWith('hjelm')
              ? 120
              : k.startsWith('skulder')
                ? 44
                : /^leggskinne[45]$/.test(k)
                  ? 44
                  : 20,
    ])
);
/** Hvor løst det henger. Alt annet er stivt. */
export const RUSTSLAKK: Partial<Record<string, (x: number, y: number, z: number) => number>> = {};
