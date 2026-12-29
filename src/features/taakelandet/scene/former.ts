// Myke grunnformer som figurene, monstrene og byen er satt sammen av.

import * as T from 'three';
import { tilf, type Bygg } from './bygg';

type Farge = string | ((x: number, y: number, z: number) => string);
type V3 = [number, number, number];
/** Hvor en form står: plass, dreining og størrelse. */
type Sted = Parameters<Bygg['legg']> extends [T.BufferGeometry, Farge, ...infer R] ? R : never;

/** Når denne er på, lager alle formene under seg med omtrent en tredel av trekantene. */
export const GROV = { paa: false };
/** Når denne er på, blir formene ekstra glatte. Bare til bildene i vinduene. */
export const GLATT = { paa: false };
const kant = (n: number, minst = 5) =>
    GROV.paa
        ? Math.max(Math.min(n, minst), Math.round(n * 0.55))
        : GLATT.paa
          ? Math.round(n * 1.9)
          : n;

/** Dreid form, som på en dreiebenk. `profil` er [radius, høyde] nedenfra og opp. */
export const dreid = (b: Bygg, profil: [number, number][], n: number, f: Farge, ...r: Sted) =>
    b.legg(
        new T.LatheGeometry(
            profil.map(([a, y]) => new T.Vector2(Math.max(a, 0.0001), y)),
            kant(n)
        ),
        f,
        ...r
    );
/**
 * En myk kule med få trekanter. Samme rekkefølge som `Bygg.kule`, og `d` er hvor fin den er:
 * 0 til småting, 1 til det vanlige, 2 til det du ser tett på.
 */
export const ball = (
    b: Bygg,
    r: number,
    f: Farge,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    s: number | V3 = 1,
    d = 1
) =>
    b.legg(
        GROV.paa
            ? new T.SphereGeometry(r, [4, 5, 8][Math.min(2, d)], [2, 4, 5][Math.min(2, d)])
            : new T.SphereGeometry(r, kant(d > 1 ? 10 : d ? 7 : 5), kant(d > 1 ? 7 : d ? 5 : 3)),
        f,
        x,
        y,
        z,
        rx,
        ry,
        rz,
        s
    );
/** Avlang form med runde ender, langs y. */
export const kapsel = (b: Bygg, r: number, l: number, f: Farge, ...q: Sted) =>
    b.legg(new T.CapsuleGeometry(r, l, GROV.paa ? 1 : 2, GROV.paa ? 5 : kant(7)), f, ...q);
/** En rund stang mellom to punkter. */
export const stang = (b: Bygg, a: V3, c: V3, r0: number, r1: number, f: Farge, n = 6) => {
    const d = new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]),
        l = d.length(),
        e = new T.Euler().setFromQuaternion(
            new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()),
            'YXZ'
        );
    return b.legg(
        new T.CylinderGeometry(r1, r0, l, kant(n, 4), 1, GROV.paa),
        f,
        (a[0] + c[0]) / 2,
        (a[1] + c[1]) / 2,
        (a[2] + c[2]) / 2,
        e.x,
        e.y,
        e.z
    );
};
/** En ring, eller en bit av en. Ligger i xy-planet. */
export const ring = (
    b: Bygg,
    r: number,
    tykk: number,
    f: Farge,
    bue = Math.PI * 2,
    n = 14,
    ...q: Sted
) =>
    b.legg(
        new T.TorusGeometry(r, tykk, GROV.paa ? 3 : GLATT.paa ? 9 : 4, kant(n, 6), bue),
        f,
        ...q
    );
/** Et rør gjennom noen punkter: haler, tau, greiner og horn. Tykkelsen går fra `r0` til `r1`. */
export const slange = (
    b: Bygg,
    p: V3[],
    r0: number,
    r1: number,
    f: Farge,
    n = 8,
    sider = 6,
    ...q: Sted
) => {
    if (GROV.paa) {
        n = Math.max(2, Math.round(n * 0.6));
        sider = Math.max(3, Math.round(sider * 0.65));
    } else if (GLATT.paa) {
        n *= 2;
        sider += 4;
    }
    const k = new T.CatmullRomCurve3(p.map((v) => new T.Vector3(...v))),
        g = new T.TubeGeometry(k, n, 1, sider, false),
        a = g.attributes.position,
        c = new T.Vector3();
    for (let i = 0; i <= n; i++) {
        k.getPointAt(i / n, c);
        const r = r0 + (r1 - r0) * (i / n);
        for (let j = 0; j <= sider; j++) {
            const m = i * (sider + 1) + j;
            a.setXYZ(
                m,
                c.x + (a.getX(m) - c.x) * r,
                c.y + (a.getY(m) - c.y) * r,
                c.z + (a.getZ(m) - c.z) * r
            );
        }
    }
    return b.legg(g, f, ...q);
};
/** En myk dråpe eller tunge som peker oppover: hårlokker, blader og flammer. */
export const lokk = (b: Bygg, r: number, h: number, f: Farge, ...q: Sted) =>
    dreid(
        b,
        GROV.paa
            ? [
                  [r * 0.5, -r * 0.5],
                  [r, h * 0.12],
                  [0, h],
              ]
            : [
                  [r * 0.45, -r * 0.55],
                  [r, 0],
                  [r * 0.72, h * 0.5],
                  [0, h],
              ],
        GROV.paa ? 4 : kant(5),
        f,
        ...q
    );
/** En bit tøy som henger. `form` flytter hvert punkt, der u og v går fra 0 til 1. */
export const toy = (
    b: Bygg,
    nu: number,
    nv: number,
    form: (u: number, v: number) => V3,
    f: Farge
) => {
    nu = kant(nu, 3);
    nv = kant(nv, 3);
    const p: number[] = [],
        ix: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...form(i / nu, j / nv));
    for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
            const a = j * (nu + 1) + i,
                c = a + nu + 1;
            ix.push(a, c, a + 1, a + 1, c, c + 1);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return b.legg(g, f);
};
/** En tett tue av blader, med blomster som stikker opp og ut til alle kanter. */
export const blomstertue = (
    b: Bygg,
    cx: number,
    cy: number,
    cz: number,
    s: number,
    blader: number,
    blomster: number
) => {
    const GRONT = ['#5f9a44', '#77b050', '#8fc060', '#69a34a'],
        BLOM = ['#ff7f96', '#ffd35e', '#f4f0ff', '#c78bff'];
    ball(b, 0.46 * s, '#4f8a3e', cx, cy, cz, 0, 0, 0, [1, 0.72, 1], 1);
    for (let i = 0; i < blader; i++) {
        const u = 1 - (i + 0.5) / blader,
            a = i * 2.4,
            q = Math.sqrt(1 - u * u),
            l = 0.2 + tilf() * 0.12,
            x = Math.sin(a) * q * s,
            z = Math.cos(a) * q * s;
        stang(
            b,
            [cx + x * 0.42, cy + (u * 0.3 - 0.02) * s, cz + z * 0.42],
            [cx + x * (0.46 + l), cy + (0.02 + u * (0.32 + l) + l * 0.35) * s, cz + z * (0.46 + l)],
            0.085 * s,
            0.012 * s,
            GRONT[i % 4],
            3
        );
    }
    for (let i = 0; i < blomster; i++) {
        const u = 0.95 - (i / blomster) * 0.8,
            a = i * 2.4 + 0.5,
            q = Math.sqrt(1 - u * u),
            x = Math.sin(a) * q,
            z = Math.cos(a) * q,
            y = cy + (0.08 + u * 0.5 + (i % 3) * 0.05) * s,
            ut = (0.6 + (i % 2) * 0.05) * s;
        b.legg(
            new T.ConeGeometry(0.115 * s, 0.07 * s, 5, 1).rotateX(Math.PI),
            BLOM[(i * 3) % 4],
            cx + x * ut,
            y,
            cz + z * ut,
            z * 1.1,
            0,
            -x * 1.1
        );
        ball(
            b,
            0.035 * s,
            '#ffcf4a',
            cx + x * (ut + 0.04 * s),
            y + 0.045 * s,
            cz + z * (ut + 0.04 * s),
            0,
            0,
            0,
            1,
            0
        );
    }
};
/** En rund krone av blader over en mørk kjerne. Bladene peker utover og ned, og er lysest øverst. */
export const lovkule = (b: Bygg, x: number, y: number, z: number, r: number, n: number) => {
    const GRONT = ['#56923f', '#6aa748', '#80bc53', '#9bd062'],
        N = new T.Vector3(),
        U = new T.Vector3(),
        S = new T.Vector3(),
        C = new T.Vector3(),
        V = new T.Vector3();
    ball(b, r * 0.86, '#467f38', x, y, z, 0, 0, 0, 1, 1);
    for (let i = 0; i < n; i++) {
        const h = 1 - ((i + 0.5) / n) * 1.75,
            a = i * 2.4 + tilf() * 0.4,
            q = Math.sqrt(Math.max(0.02, 1 - h * h)),
            s = r * (0.5 + tilf() * 0.16),
            p: number[] = [];
        N.set(Math.sin(a) * q, h, Math.cos(a) * q);
        U.set(0, 1, 0).addScaledVector(N, -h).normalize();
        S.crossVectors(U, N);
        C.copy(N).multiplyScalar(r * 0.88);
        const pkt = (u: number, t: number, ut: number) =>
                V.copy(C)
                    .addScaledVector(U, u * s)
                    .addScaledVector(S, t * s)
                    .addScaledVector(N, ut * s)
                    .toArray(),
            o = pkt(0.55, 0, 0),
            v = pkt(0.05, -0.42, 0.02),
            w = pkt(0.05, 0.42, 0.02),
            m = pkt(0, 0, 0.17),
            d = pkt(-0.7, 0, 0.3);
        p.push(...o, ...v, ...m, ...o, ...m, ...w, ...v, ...d, ...m, ...m, ...d, ...w);
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.computeVertexNormals();
        b.legg(
            g,
            GRONT[Math.max(0, Math.min(3, Math.floor(1.7 + h * 1.8 + tilf() * 0.8)))],
            x,
            y,
            z
        );
    }
};
