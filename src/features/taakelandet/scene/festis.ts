// Frostgapet på Fjellet: en ulvehule av is, med en port som er et åpent gap. Alt står på bakken i nullpunktet og
// ser mot +z.

import * as T from 'three';
import { isTak, tilBre, tilHula } from '../regler/borgplan';
import { fro, ny, stoffhint, tilf, type Bygg } from './bygg';
import { EMNE } from './emner';
import { skalle, type P3 } from './festmodeller';
import { ball, dreid, slange, stang } from './former';

const IS = ['#a9d8ee', '#86bfe0', '#c9ecf8', '#6ea9d2'],
    LYS = '*#8fe8ff',
    SNO = '#f2f8ff',
    BEIN = '#efe3cb',
    STEIN = ['#5d6580', '#6f7792', '#4c5370'];
/** En sekskantet istapp som peker opp, litt på skrå. */
const tapp = (
    b: Bygg,
    x: number,
    z: number,
    r: number,
    h: number,
    f: string,
    rx = 0,
    rz = 0,
    y = -0.2
) =>
    dreid(
        b,
        [
            [r * 0.9, 0],
            [r, h * 0.25],
            [r * 0.72, h * 0.72],
            [0, h],
        ],
        6,
        (_, v) => (v > h * 0.7 && f !== LYS ? IS[2] : f),
        x,
        y,
        z,
        rx,
        tilf() * 2,
        rz
    );
const snohaug = (b: Bygg, x: number, z: number, r: number) =>
    ball(b, r, SNO, x, 0, z, 0, x, 0, [1.3, 0.45, 1], 1);
/** Porten: hoggtenner av is, så det ser ut som du går inn i en ulvekjeft. */
export const port = (bjelke = true) => {
    fro(322);
    const b = ny(),
        tann = (s: number, y: number, h: number, ned: boolean) =>
            slange(
                b,
                [
                    [s, y, 0.5],
                    [s * 0.98, y + (ned ? -h : h) * 0.5, 0.75],
                    [s * 0.9, y + (ned ? -h : h), 0.6],
                ],
                0.3,
                0.02,
                SNO,
                6,
                6
            );
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 4.1, -0.5, 0],
                [s * 4.35, 2.4, 0],
                [s * 3.9, 5, 0.1],
                [s * 2.9, 7, 0.3],
            ],
            0.95,
            0.5,
            (_, y) => IS[Math.abs(Math.floor(y * 1.3)) % 4],
            10,
            7
        );
        tapp(b, s * 4.9, 0.4, 0.55, 4.6, IS[1], 0.05, -s * 0.22);
        tapp(b, s * 4.7, -0.7, 0.5, 5.6, IS[0], -0.05, -s * 0.1);
        tapp(b, s * 3.7, 0.95, 0.3, 1.7, LYS, 0.3, s * 0.1);
        snohaug(b, s * 4.2, 0.9, 1);
        tann(s * 3.05, 0, 1.5, false);
    }
    if (!bjelke) return b.geo(0.08);
    // Overkjeven: snute, øyne som gløder, ører og en rad med tenner.
    ball(b, 1.7, IS[1], 0, 7.5, 0, 0, 0, 0, [2, 0.72, 0.95], 2);
    ball(b, 1.05, IS[0], 0, 7.35, 1.3, 0.2, 0, 0, [1.25, 0.72, 1.2], 2);
    ball(b, 0.36, '#2c3350', 0, 7.7, 2.5, 0, 0, 0, [1.3, 0.8, 0.8], 1);
    for (const s of [-1, 1]) {
        ball(b, 0.3, LYS, s * 1.15, 8, 1.3, 0, 0, s * 0.4, [1.4, 0.6, 0.6], 1);
        tapp(b, s * 1.9, -0.1, 0.6, 2.4, IS[2], -0.1, -s * 0.25, 7.9);
        for (const x of [0.5, 1.2, 1.95, 2.6]) tann(s * x, 6.75, x === 1.2 ? 1.5 : 0.8, true);
    }
    return b.geo(0.08);
};
/** En klynge spisser som står oppå breen. */
export const spir = () => {
    fro(323);
    const b = ny();
    for (let i = 0; i < 8; i++) {
        const a = i * 0.9,
            r = i ? 1.7 + (i % 3) * 0.5 : 0;
        tapp(
            b,
            Math.sin(a) * r,
            Math.cos(a) * r,
            i ? 0.8 : 1.3,
            i ? 2.4 + tilf() * 3 : 7.5,
            i === 3 ? LYS : IS[i % 4],
            Math.cos(a) * r * 0.12,
            -Math.sin(a) * r * 0.12,
            -1
        );
    }
    return b.geo(0.06);
};
/** Istapper som henger ned fra taket. Festet er i nullpunktet. */
export const heng = () => {
    fro(329);
    const b = ny();
    for (let i = 0; i < 6; i++) {
        const a = i * 1.05,
            r = i ? 0.8 + (i % 2) * 0.5 : 0,
            l = i ? 1.1 + tilf() * 1.6 : 3.6;
        stang(
            b,
            [Math.sin(a) * r, 0.8, Math.cos(a) * r],
            [Math.sin(a) * r, -l, Math.cos(a) * r],
            i ? 0.32 : 0.55,
            0.01,
            i === 2 ? LYS : IS[i % 4],
            6
        );
    }
    return b.geo(0.05);
};
const kam = (v: number) => 1 - Math.abs(Math.sin(v));
/** Høyden på breen utvendig: bratte stup nederst, og kammer og tinder over. */
export const brehoyde = (x: number, z: number) => {
    const inn = -tilBre(x, z);
    if (inn <= 0) return 0;
    const kant = Math.min(1, inn / 5),
        rygg =
            kam(x * 0.16 + Math.sin(z * 0.11) * 1.4) * 6 +
            kam(z * 0.19 - x * 0.09 + 1) * 5 +
            Math.sin(x * 1.3 + z * 0.9) * 0.7;
    return Math.max(
        5.5 * Math.pow(kant, 0.35) + (Math.min(inn, 24) * 0.42 + rygg) * kant,
        isTak(x, z) + 2.4
    );
};
/** Breen: taket og veggene slik du ser dem innenfra, og fjellsida av is slik du ser den utenfra. */
export const bre = () => {
    fro(330);
    stoffhint.v = () => EMNE.puss;
    const b = ny(),
        ST = 1.7,
        N = Math.ceil(108 / ST),
        ned = 1.2,
        iMunn = (x: number, z: number) => Math.abs(x - 8) < 4.4 && z > 34,
        /** Åpningen i taket over salen, der lyset faller ned. */
        lysning = (x: number, z: number) => Math.hypot(x - 11, z + 19) < 4.6,
        ujevn = (x: number, z: number) =>
            Math.sin(x * 0.9 + z * 0.35) * 0.5 +
            Math.sin(z * 1.1 - x * 0.4) * 0.5 +
            Math.sin(x * 2.3 + z * 1.9) * 0.35,
        /** Flytter punktet inn til kanten der flata ellers ville gått forbi den. */
        tilKant = (
            f: (x: number, z: number) => number,
            x: number,
            z: number
        ): [number, number, number] => {
            const d = f(x, z);
            if (d <= 0) return [x, z, d];
            const gx = f(x + 0.1, z) - f(x - 0.1, z),
                gz = f(x, z + 0.1) - f(x, z - 0.1),
                l = Math.hypot(gx, gz) || 1;
            return [x - (gx / l) * d, z - (gz / l) * d, 0];
        },
        inni: P3[][] = [],
        ute: P3[][] = [];
    for (let i = 0; i <= N; i++) {
        inni.push([]);
        ute.push([]);
        for (let j = 0; j <= N; j++) {
            const x0 = -54 + i * ST,
                z0 = -54 + j * ST,
                [ax, az, ad] = tilKant((x, z) => tilHula(x, z), x0, z0);
            inni[i].push([
                ax,
                ad < 0 ? Math.max(0.8, isTak(ax, az) + ujevn(ax, az) * 0.55) : -ned,
                az,
            ]);
            const [bx, bz, bd] = tilKant(tilBre, x0, z0);
            let y = bd < 0 ? brehoyde(bx, bz) : -ned;
            if (iMunn(bx, bz)) y = Math.max(y, isTak(bx, Math.min(bz, 46)) + 2.2);
            ute[i].push([bx, y, bz]);
        }
    }
    const flate = (
        g: P3[][],
        f: (x: number, z: number) => number,
        opp: boolean,
        farge: (y: number, bratt: number, q: number) => string
    ) => {
        const p: number[] = [],
            farger: string[] = [];
        for (let i = 0; i < N; i++)
            for (let j = 0; j < N; j++) {
                const x = -54 + (i + 0.5) * ST,
                    z = -54 + (j + 0.5) * ST;
                if (f(x, z) > ST * 0.72 || lysning(x, z)) continue;
                const h = [g[i][j], g[i + 1][j], g[i][j + 1], g[i + 1][j + 1]],
                    T3 =
                        (i + j) % 2
                            ? [
                                  [0, 2, 1],
                                  [1, 2, 3],
                              ]
                            : [
                                  [0, 2, 3],
                                  [0, 3, 1],
                              ];
                for (const t of T3) {
                    const [a, c, d] = (opp ? t : [t[0], t[2], t[1]]).map((k) => h[k]),
                        u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
                        v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]],
                        n = [
                            u[1] * v[2] - u[2] * v[1],
                            u[2] * v[0] - u[0] * v[2],
                            u[0] * v[1] - u[1] * v[0],
                        ],
                        l = Math.hypot(...n);
                    if (l < 1e-3) continue;
                    p.push(...a, ...c, ...d);
                    farger.push(farge((a[1] + c[1] + d[1]) / 3, Math.abs(n[1]) / l, tilf()));
                }
            }
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        geo.computeVertexNormals();
        let nr = 0;
        b.legg(geo, () => farger[nr++]);
    };
    flate(
        inni,
        (x, z) => (z > 47 ? 9 : tilHula(x, z)),
        false,
        // Det som vender ned, får lite lys, så taket er lysere blått enn veggene.
        (y, bratt, q) =>
            q < 0.014
                ? LYS
                : bratt > 0.6
                  ? ['#b4e4ff', '#9fd6fb', '#c8eeff', '#8ccaf5'][Math.floor(q * 4)]
                  : y < 3
                    ? IS[q < 0.5 ? 0 : 2]
                    : IS[Math.floor(q * 4)]
    );
    flate(ute, tilBre, true, (_, bratt, q) => (bratt > 0.55 ? SNO : IS[Math.floor(q * 4)]));
    stoffhint.v = null;
    return b.geo(0.04);
};
/** Hiet: en snøhule med mørk åpning, frosne pelser og bein utenfor. */
export const telt = () => {
    fro(324);
    const b = ny();
    ball(b, 1.9, SNO, 0, 0.3, -0.3, 0, 0, 0, [1.15, 1.05, 1.15], 2);
    ball(b, 1.05, '#27304f', 0, 0.55, 1.35, 0, 0, 0, [1, 1, 0.75], 2);
    for (let i = 0; i < 9; i++) {
        const a = (i / 8 - 0.5) * 3;
        ball(
            b,
            0.36,
            STEIN[i % 3],
            Math.sin(a) * 1.25,
            0.45 + Math.cos(a) * 1.25,
            1.55,
            0,
            i,
            a,
            [1, 0.9, 0.8],
            1
        );
    }
    for (const s of [-1, 1]) {
        tapp(b, s * 1.9, 0.6, 0.4, 2.4, IS[0], 0.1, -s * 0.3);
        tapp(b, s * 1.5, -1.2, 0.45, 3, IS[3], -0.2, -s * 0.2);
        stang(b, [s * 0.9, 0.1, 2.3], [s * 1.6, 0.14, 2.6], 0.08, 0.07, BEIN, 5);
    }
    skalle(b, 1.7, 0.4, 2.1, 0.9);
    return b.geo(0.08);
};
/** Søylene: krystaller i klynge, blå innvendig. */
export const soyle = () => {
    fro(325);
    const b = ny();
    tapp(b, 0, 0, 0.6, 5.2, LYS);
    for (let i = 0; i < 7; i++) {
        const a = i * 0.9;
        tapp(
            b,
            Math.sin(a) * 0.62,
            Math.cos(a) * 0.62,
            0.36,
            1.6 + ((i * 1.7) % 2.6),
            IS[i % 4],
            Math.cos(a) * 0.22,
            -Math.sin(a) * 0.22
        );
    }
    for (let i = 0; i < 4; i++) snohaug(b, Math.sin(i * 1.6) * 0.8, Math.cos(i * 1.6) * 0.8, 0.45);
    return b.geo(0.06);
};
/** Leiet: ribbeina av et uhyre, med pelser i bunnen. */
export const trone = () => {
    fro(326);
    const b = ny();
    dreid(
        b,
        [
            [2.7, -0.3],
            [2.4, 0.4],
            [1.9, 0.6],
            [0, 0.5],
        ],
        11,
        (x, _, z) => (Math.hypot(x, z) > 2 ? SNO : STEIN[Math.abs(Math.floor(x * 2)) % 3])
    );
    for (let i = 0; i < 5; i++)
        ball(
            b,
            0.8,
            ['#8a7468', '#a08a7a', '#6c5a55'][i % 3],
            Math.sin(i * 1.3) * 0.95,
            0.65,
            Math.cos(i * 1.3) * 0.7,
            0,
            i,
            0,
            [1.3, 0.35, 1],
            1
        );
    for (let i = 0; i < 5; i++)
        for (const s of [-1, 1]) {
            const z = -1.6 + i * 0.5,
                h = 4.6 - i * 0.65;
            slange(
                b,
                [
                    [s * 0.25, h * 0.72, z - 1.1],
                    [s * 1.7, h, z - 0.8],
                    [s * 2.6, h * 0.5, z - 0.3],
                    [s * 2.3, 0.1, z],
                ],
                0.2,
                0.08,
                BEIN,
                9,
                6
            );
        }
    slange(
        b,
        [
            [0, 0.8, -3],
            [0, 3.2, -2.8],
            [0, 3.5, -1.8],
            [0, 2, -0.6],
        ],
        0.35,
        0.2,
        BEIN,
        8,
        6
    );
    skalle(b, 0, 5.1, -2.4, 3.2, true);
    for (const s of [-1, 1]) tapp(b, s * 2.9, -1.6, 0.6, 5.4, IS[0], 0, -s * 0.15);
    return b.geo(0.08);
};
/** Istapper som skyter opp av bakken der han lander og der han puster. */
export const istapper = () => {
    fro(327);
    const b = ny();
    for (let i = 0; i < 7; i++) {
        const a = i * 0.898,
            r = i ? 0.75 : 0;
        tapp(
            b,
            Math.sin(a) * r,
            Math.cos(a) * r,
            0.3,
            i ? 1.3 + tilf() : 2.7,
            i % 3 ? IS[i % 4] : LYS,
            Math.cos(a) * r * 0.5,
            -Math.sin(a) * r * 0.5
        );
    }
    return b.geo(0.06);
};
