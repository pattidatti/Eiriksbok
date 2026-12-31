// Det du ser i historien om huset som forsvant: hullet, tråden gjennom skogen, snella, og silka rundt huset.
// Reglene står i regler/husfolk.ts.

import * as T from 'three';
import { bakke } from '../regler/kart';
import { fro, ny, tilf, undertak, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';
import { kurven } from './skogfolk';

type P = { x: number; z: number };
type P3 = [number, number, number];
const SILKE = '#efeaf6',
    SILKE2 = '#d3cbe0',
    /** Garnet til Nøstemor er rødt og gult. Det er lett å kjenne igjen. */
    GARN = ['#c8432f', '#e8b04a', '#b8385a'],
    TRE = ['#9a6b42', '#8a5d38', '#a8774a'],
    JORD = ['#5a4030', '#6b4d38', '#463125'],
    TAU = Math.PI * 2;
const ferdig = (b: Bygg, skygge = 0.2) => undertak(b.geo(skygge), 1e3);

/** Et nøste. Tråden går rundt i tre retninger, så du ser at det er garn. */
export const noste = (b: Bygg, r: number, x = 0, y = 0, z = 0, farge = GARN[0]) => {
    ball(b, r * 0.94, farge, x, y, z, 0, 0, 0, 1, 2);
    for (let i = 0; i < 9; i++) {
        const k = i % 3,
            u = (Math.floor(i / 3) - 1) * 0.5;
        ring(
            b,
            r * Math.sqrt(1 - u * u * 0.8),
            r * 0.075,
            i % 2 ? farge : '#e27a5c',
            TAU,
            16,
            x + (k === 1 ? u * r * 0.8 : 0),
            y + (k === 0 ? u * r * 0.8 : 0),
            z + (k === 2 ? u * r * 0.8 : 0),
            k === 0 ? Math.PI / 2 : 0.2 * u,
            k === 1 ? Math.PI / 2 : 0.3
        );
    }
};
/** Trommelen på snella. Den ligger langs x og dreier rundt sin egen midte. */
const trommel = (b: Bygg, s = 1, garn = true) => {
    for (const e of [-1, 1]) {
        b.legg(
            new T.CylinderGeometry(0.95 * s, 0.95 * s, 0.14 * s, 18),
            TRE[2],
            e * 0.72 * s,
            0,
            0,
            0,
            0,
            Math.PI / 2
        );
        ring(b, 0.93 * s, 0.05 * s, '#5b453d', TAU, 18, e * 0.72 * s, 0, 0, 0, Math.PI / 2);
        for (let i = 0; i < 4; i++) {
            const a = i * 0.785;
            stang(
                b,
                [e * 0.81 * s, Math.sin(a) * 0.8 * s, Math.cos(a) * 0.8 * s],
                [e * 0.81 * s, -Math.sin(a) * 0.8 * s, -Math.cos(a) * 0.8 * s],
                0.05 * s,
                0.05 * s,
                TRE[1],
                5
            );
        }
    }
    b.legg(
        new T.CylinderGeometry(0.42 * s, 0.42 * s, 1.4 * s, 14),
        TRE[0],
        0,
        0,
        0,
        0,
        0,
        Math.PI / 2
    );
    if (garn)
        for (let i = 0; i < 9; i++)
            ring(
                b,
                0.5 * s,
                0.085 * s,
                i % 2 ? SILKE : SILKE2,
                TAU,
                14,
                (i - 4) * 0.15 * s,
                0,
                0,
                0,
                Math.PI / 2
            );
    // Sveiven.
    stang(b, [0.72 * s, 0, 0], [1.35 * s, 0, 0], 0.08 * s, 0.08 * s, TRE[1], 7);
    stang(b, [1.35 * s, -0.05 * s, 0], [1.35 * s, 0.62 * s, 0], 0.075 * s, 0.075 * s, TRE[2], 7);
    stang(b, [1.3 * s, 0.6 * s, 0], [1.85 * s, 0.6 * s, 0], 0.065 * s, 0.065 * s, '#c8432f', 7);
};
/** Beina snella hviler på. Midten av trommelen er 1,35 meter over bakken. */
const stativ = (b: Bygg, s = 1) => {
    for (const e of [-1, 1]) {
        for (const f of [-1, 1])
            stang(
                b,
                [e * 1.02 * s, -0.25 * s, f * 1.05 * s],
                [e * 0.98 * s, 1.55 * s, -f * 0.14 * s],
                0.13 * s,
                0.11 * s,
                TRE[f > 0 ? 0 : 1],
                8
            );
        stang(
            b,
            [e * 1.05 * s, 0.35 * s, -0.8 * s],
            [e * 1.05 * s, 0.35 * s, 0.8 * s],
            0.08 * s,
            0.08 * s,
            TRE[2],
            6
        );
        ring(b, 0.17 * s, 0.05 * s, '#e6bf88', TAU, 10, e * 1.0 * s, 1.36 * s, 0, 0, Math.PI / 2);
    }
    stang(
        b,
        [-1.05 * s, 0.35 * s, 0.7 * s],
        [1.05 * s, 0.35 * s, 0.7 * s],
        0.09 * s,
        0.09 * s,
        TRE[1],
        6
    );
    stang(
        b,
        [-1.05 * s, 0.35 * s, -0.7 * s],
        [1.05 * s, 0.35 * s, -0.7 * s],
        0.09 * s,
        0.09 * s,
        TRE[1],
        6
    );
};
/** Hele snella, liten nok til sekken. */
export const snella = (b: Bygg) => {
    const t = ny();
    trommel(t, 0.3);
    stativ(b, 0.3);
    b.del(t, 0, 0.41, 0, 0);
};
/** Kanten rundt hullet: jord som er brettet opp, røtter som er revet av, og det som er igjen av huset. */
const hull = () => {
    fro(821);
    const b = ny(),
        n = 17;
    for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + tilf() * 0.2,
            r = 2.7 + tilf() * 0.5,
            s = 0.55 + tilf() * 0.4;
        ball(
            b,
            s,
            JORD[i % 3],
            Math.sin(a) * r,
            0.02,
            Math.cos(a) * r,
            tilf(),
            a,
            0,
            [1.25, 0.6, 0.8],
            1
        );
    }
    for (let i = 0; i < 8; i++) {
        const a = i * 0.785 + 0.3,
            [x, z] = [Math.sin(a), Math.cos(a)];
        slange(
            b,
            [
                [x * 3.2, 0.1, z * 3.2],
                [x * 2.5, 0.75, z * 2.5],
                [x * 1.8, 0.5, z * 1.8],
                [x * 1.5, -0.1, z * 1.5],
            ],
            0.15,
            0.03,
            '#6b5247',
            8,
            6
        );
    }
    // To stokker fra veggen og et par vedskier ble igjen.
    stang(b, [2.9, 0.1, 1.4], [4.6, 0.35, 0.2], 0.33, 0.28, TRE[1], 9);
    stang(b, [-3.4, 0.2, -0.4], [-3.9, 0.35, 1.5], 0.3, 0.26, TRE[0], 9);
    return ferdig(b);
};
/** Selve hullet: helt mørkt, og svakt fiolett ned mot midten. */
const dypet = () => {
    const b = ny();
    dreid(
        b,
        [
            [0, 0],
            [2.75, 0.02],
        ],
        22,
        (x, _, z) => (Math.hypot(x, z) < 1.4 ? '#120c18' : '#21172a'),
        0,
        0.09,
        0
    );
    return b.geo(0);
};
/** Tråden gjennom skogen, tykk som et tau. Den hviler på bakken, og henger over tuer. Midten er `m`. */
export const traadmodell = (l: P[], m: P) => {
    const b = ny(),
        p = kurven(l, 1.6),
        y = (q: P, i: number) =>
            bakke(q.x, q.z) - bakke(m.x, m.z) + 0.16 + Math.abs(Math.sin(i * 0.8)) * 0.16;
    for (let i = 0; i + 1 < p.length; i++) {
        const [a, c] = [p[i], p[i + 1]];
        stang(
            b,
            [a.x - m.x, y(a, i), a.z - m.z],
            [c.x - m.x, y(c, i + 1), c.z - m.z],
            0.085,
            0.085,
            i % 2 ? SILKE : '#ffffff',
            5
        );
        // En rød tråd er tvunnet inn, så du ser den på snø og mose.
        if (i % 3 === 0)
            ring(b, 0.1, 0.035, GARN[0], TAU, 7, a.x - m.x, y(a, i), a.z - m.z, 0, a.r);
    }
    return b.geo(0.05);
};
/** En stram tråd, én meter lang langs z. */
const stram = () => {
    const b = ny();
    stang(b, [0, 0, 0], [0, 0, 1], 0.09, 0.09, SILKE, 6);
    return b.geo(0);
};
/** Silka rundt huset til Rusk. Den har samme nullpunkt som huset. */
const silke = () => {
    fro(822);
    const b = ny();
    for (let i = 0; i < 26; i++) {
        const a = tilf() * TAU,
            v = 1.5 + tilf() * 1.6,
            y0 = 0.1 + tilf() * 1.6,
            pkt = (u: number): P3 => {
                const q = a + u * v,
                    h = y0 + u * (1.1 + (i % 4) * 0.5),
                    r = h < 2.3 ? 2.72 : 2.72 - (h - 2.3) * 0.62 + 0.5;
                return [Math.sin(q) * r, h, Math.cos(q) * r];
            };
        slange(
            b,
            [0, 0.25, 0.5, 0.75, 1].map(pkt),
            0.075,
            0.05,
            i % 5 ? (i % 2 ? SILKE : SILKE2) : GARN[i % 3],
            9,
            5
        );
    }
    for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        slange(
            b,
            [
                [Math.sin(a) * 3.9, 0, Math.cos(a) * 3.9],
                [Math.sin(a) * 2.95, 1.7, Math.cos(a) * 2.95],
                [Math.sin(a) * 1.2, 4.4, Math.cos(a) * 1.2],
            ],
            0.06,
            0.06,
            SILKE,
            6,
            4
        );
    }
    return ferdig(b);
};
/** Åtte øyne i mørket. Bare de lyser, så resten må du tenke deg til. */
const oyne = () => {
    const b = ny();
    for (const [x, y, r] of [
        [0.34, 0, 0.17],
        [0.78, 0.16, 0.12],
        [0.3, 0.42, 0.1],
        [0.62, 0.5, 0.08],
    ])
        for (const s of [-1, 1]) ball(b, r, '*#ff9a4a', s * x, y, 0, 0, 0, 0, 1, 1);
    return b.geo(0);
};
/** Enden på tråden: et nøste som ligger på gulvet, med en løs tråd. */
const enden = () => {
    const b = ny();
    noste(b, 0.62, 0, 0.6, 0);
    slange(
        b,
        [
            [0.5, 0.5, 0.2],
            [1.1, 0.12, 0.5],
            [1.5, 0.1, -0.2],
            [2.1, 0.12, 0.3],
        ],
        0.07,
        0.05,
        GARN[1],
        10,
        5
    );
    return ferdig(b, 0.1);
};
const enkelt = (f: (b: Bygg) => void) => () => {
    const b = ny();
    f(b);
    return ferdig(b, 0.12);
};
export const HUSMODELLER = {
    hull,
    dypet,
    stram,
    silke,
    oyne,
    enden,
    trommel: enkelt((b) => trommel(b)),
    stativ: enkelt((b) => stativ(b)),
    /** Nøstet som ruller når Nøstemor kaster. */
    rullenoste: enkelt((b) => noste(b, 1.25)),
};
