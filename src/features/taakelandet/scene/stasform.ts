// Småformene som tingene i samlingen er satt sammen av: fjær, blad, graner, blomster og mose.

import * as T from 'three';
import { tilf, type Bygg } from './bygg';
import { GROV, ball, dreid, slange, stang } from './former';

export type V3 = [number, number, number];
export type Farge = string | ((x: number, y: number, z: number) => string);
/** Færre av noe når modellen er den grove. */
export const antall = (n: number, grovt = 0.5) =>
    GROV.paa ? Math.max(3, Math.ceil(n * grovt)) : n;
export const TAU = Math.PI * 2;
const A = new T.Vector3(),
    U = new T.Vector3(),
    S = new T.Vector3(),
    P = new T.Vector3();

/** Trekanter rett inn, med flate sider. */
export const flater = (b: Bygg, p: number[], f: Farge) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return b.legg(g, f);
};
/**
 * Et blad eller en fjær: smal ved roten, breiest midt på og spiss ytterst.
 * `vei` er dit den peker, `opp` siden du ser på. `boy` bøyer spissen ned, `brett` løfter midten.
 */
export const fjaer = (
    b: Bygg,
    fra: V3,
    vei: V3,
    opp: V3,
    l: number,
    br: number,
    f: string,
    spiss = f,
    boy = 0.12,
    brett = 0.22
) => {
    A.set(...vei).normalize();
    U.set(...opp);
    U.addScaledVector(A, -U.dot(A)).normalize();
    S.crossVectors(A, U);
    const t = GROV.paa ? [0, 0.5, 1] : [0, 0.3, 0.72, 1],
        w = GROV.paa ? [0.3, 1, 0] : [0.3, 0.95, 0.82, 0],
        pkt = (i: number, side: number) =>
            P.set(...fra)
                .addScaledVector(A, t[i] * l)
                .addScaledVector(U, -boy * l * t[i] * t[i] + (side ? 0 : brett * br * w[i]))
                .addScaledVector(S, side * br * w[i])
                .toArray();
    const rot: number[] = [],
        ut: number[] = [];
    for (let i = 0; i < t.length - 1; i++)
        for (const s of [-1, 1]) {
            const a = pkt(i, 0),
                c = pkt(i + 1, 0),
                d = pkt(i, s),
                e = pkt(i + 1, s),
                til = i === t.length - 2 ? ut : rot;
            if (s > 0) til.push(...a, ...d, ...c);
            else til.push(...a, ...c, ...d);
            if (w[i + 1]) {
                if (s > 0) til.push(...c, ...d, ...e);
                else til.push(...c, ...e, ...d);
            }
        }
    flater(b, rot, f);
    return flater(b, ut, spiss);
};
/** Ei nålekrans på ei gran: en kjegle med tagger som henger litt ned. */
const granlag = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    n: number,
    v: number,
    f: string,
    lys: string
) => {
    const inn: number[] = [],
        ut: number[] = [];
    for (let i = 0; i < n; i++) {
        const a = v + (i / n) * TAU,
            c = v + ((i + 1) / n) * TAU,
            m = (a + c) / 2,
            R = r * (0.86 + tilf() * 0.28),
            pa: V3 = [x + Math.sin(a) * r * 0.52, y + h * 0.22, z + Math.cos(a) * r * 0.52],
            pc: V3 = [x + Math.sin(c) * r * 0.52, y + h * 0.22, z + Math.cos(c) * r * 0.52],
            pm: V3 = [x + Math.sin(m) * R, y - h * 0.1, z + Math.cos(m) * R];
        inn.push(x, y + h, z, ...pa, ...pc);
        ut.push(...pa, ...pm, ...pc);
    }
    flater(b, inn, f);
    flater(b, ut, lys);
};
const GRAN = ['#2f5f3a', '#38703f', '#2b5540'];
/** Ei lita gran som ser ut som ei ekte: tagger i flere lag, og tynnest øverst. */
export const gran = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    h: number,
    hell: V3 = [0, 0, 0],
    snoe = false
) => {
    const lag = GROV.paa ? 3 : h > 0.3 ? 5 : 4,
        n = GROV.paa ? 5 : 7,
        f = GRAN[Math.floor(tilf() * 3)];
    stang(
        b,
        [x, y - 0.03, z],
        [x + hell[0] * 0.3, y + h * 0.3, z + hell[2] * 0.3],
        h * 0.05,
        h * 0.035,
        '#6b4a32',
        5
    );
    for (let i = 0; i < lag; i++) {
        const t = i / lag,
            r = h * 0.3 * (1 - t * 0.78),
            H = (h / lag) * 1.45;
        granlag(
            b,
            x + hell[0] * t,
            y + h * (0.16 + t * 0.78),
            z + hell[2] * t,
            r,
            H,
            n,
            i * 1.3 + tilf(),
            snoe && i > 1 ? '#eef4fb' : f,
            snoe ? '#f8fbff' : i % 2 ? '#5d9a55' : '#4d8a4c'
        );
    }
    return b;
};
/** Mose som puter oppå hverandre. */
export const mose = (b: Bygg, x: number, y: number, z: number, r: number, f = '#6f9a3f') =>
    ball(b, r, f, x, y, z, 0, tilf() * 6, 0, [1.15, 0.62, 1], 1);
export const sopp = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    s: number,
    hatt = '#d2402f',
    prikk = '#fff6e6',
    rx = 0,
    rz = 0
) => {
    const t = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, 0, rz, 'YXZ')),
        v = (a: number, h: number, c: number): V3 =>
            new T.Vector3(a * s, h * s, c * s)
                .applyMatrix4(t)
                .add(new T.Vector3(x, y, z))
                .toArray();
    stang(b, [x, y, z], v(0, 0.62, 0), 0.13 * s, 0.09 * s, '#f3e6cc', 6);
    dreid(
        b,
        [
            [0.1 * s, 0.52 * s],
            [0.4 * s, 0.5 * s],
            [0.44 * s, 0.56 * s],
            [0.36 * s, 0.78 * s],
            [0.18 * s, 0.93 * s],
            [0, 0.97 * s],
        ],
        9,
        (_, h) => (h < y + 0.53 * s && !rx && !rz ? '#f6e3c3' : hatt),
        x,
        y,
        z,
        rx,
        0,
        rz
    );
    if (prikk && !GROV.paa)
        for (let i = 0; i < 6; i++) {
            const a = i * 2.4,
                q = i < 1 ? 0.05 : i < 3 ? 0.2 : 0.33,
                h = i < 1 ? 0.95 : i < 3 ? 0.89 : 0.75,
                p = v(Math.sin(a) * q, h, Math.cos(a) * q);
            ball(b, 0.055 * s, prikk, ...p, 0, 0, 0, [1, 0.6, 1], 0);
        }
    return b;
};
/** En blomst sett ovenfra, med blader rundt en midte. `ut` er retningen den vender. */
export const blomst = (
    b: Bygg,
    p: V3,
    ut: V3,
    r: number,
    n: number,
    f: string,
    midt = '#ffd35e',
    f2 = f
) => {
    const N = new T.Vector3(...ut).normalize(),
        a = new T.Vector3(0, 1, 0).addScaledVector(N, -N.y);
    if (a.lengthSq() < 0.01) a.set(1, 0, 0);
    a.normalize();
    const c = new T.Vector3().crossVectors(N, a),
        k = antall(n, 0.7);
    for (let i = 0; i < k; i++) {
        const v = (i / k) * TAU,
            d = a
                .clone()
                .multiplyScalar(Math.cos(v))
                .addScaledVector(c, Math.sin(v))
                .addScaledVector(N, 0.35);
        fjaer(b, p, d.toArray(), N.toArray(), r, r * 0.42, f, f2, 0.25, 0.1);
    }
    return ball(
        b,
        r * 0.3,
        midt,
        p[0] + N.x * r * 0.14,
        p[1] + N.y * r * 0.14,
        p[2] + N.z * r * 0.14,
        0,
        0,
        0,
        1,
        0
    );
};
/** En bregne: ei buet stilk med blader på begge sider. */
export const bregne = (b: Bygg, fra: V3, vei: V3, l: number, f = '#5f9a44', f2 = '#86bd58') => {
    const v = new T.Vector3(...vei).normalize(),
        p = (t: number): V3 => [
            fra[0] + v.x * l * t,
            fra[1] + v.y * l * t - l * 0.45 * t * t,
            fra[2] + v.z * l * t,
        ],
        side = new T.Vector3(v.z, 0, -v.x).normalize(),
        n = antall(7, 0.6);
    slange(b, [p(0), p(0.35), p(0.7), p(1)], 0.008, 0.003, '#4c7a35', 5, 3);
    for (let i = 1; i <= n; i++) {
        const t = i / (n + 0.6),
            q = p(t),
            L = l * 0.34 * (1 - t * 0.75);
        for (const s of [-1, 1])
            fjaer(
                b,
                q,
                [side.x * s + v.x * 0.5, 0.05, side.z * s + v.z * 0.5],
                [0, 1, 0],
                L,
                L * 0.2,
                i % 2 ? f : f2,
                f2,
                0.3,
                0
            );
    }
    return b;
};
/** Skjegglav og tjafser som henger rett ned. */
export const lav = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    l: number,
    br: number,
    f = '#a9b98a',
    n = 3
) => {
    for (let i = 0; i < antall(n, 0.6); i++)
        fjaer(
            b,
            [x + (tilf() - 0.5) * br, y, z + (tilf() - 0.5) * br],
            [(tilf() - 0.5) * 0.2, -1, (tilf() - 0.5) * 0.2],
            [x, 0.1, z + 0.001],
            l * (0.6 + tilf() * 0.5),
            br * 0.22,
            f,
            f,
            0,
            0.1
        );
    return b;
};
/** En rund stein med mose på toppen. */
export const stein = (
    b: Bygg,
    x: number,
    y: number,
    z: number,
    r: number,
    f = '#9a93a6',
    s: V3 = [1, 0.8, 1]
) => b.legg(new T.DodecahedronGeometry(r), f, x, y, z, tilf(), tilf() * 6, tilf(), s);
