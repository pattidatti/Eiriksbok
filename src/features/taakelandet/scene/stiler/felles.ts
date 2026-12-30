// Felles for alle stilene: målene på skjelettet, hvordan en stil er satt sammen,
// og én allsidig grunnform (`loft`) som kropper, hoder, støvler og hår er laget av.

import * as T from 'three';
import { bland, klem } from '../../regler/tall';
import { fro, ny, type Bygg } from '../bygg';
import type { Figurdel } from '../folkdeler';
import type { Oyrolle } from '../oyroller';
import type { Rolle, Rolledel } from '../roller';
import { brettUt, lagFor } from './maling';

/** Der leddene sitter, i meter. Kropp og hofte måles fra bakken, resten fra kroppen eller leddet over. */
export type Maal = {
    hofte: number;
    hofteX: number;
    laar: number;
    kropp: number;
    skX: number;
    skY: number;
    over: number;
    under: number;
    /** Hvor mye lenger ut armene henger enn vanlig, så de går klar av kroppen. */
    ut: number;
    hodeY: number;
    hodeZ: number;
    oyeY: number;
    kappeY: number;
    kappeZ: number;
    /** Der våpenet henger på ryggen. */
    ryggY: number;
    ryggZ: number;
    /** Hvor store våpen og verktøy er. */
    vaapen: number;
    /** Hvor langt beina svinger når figuren løper. 1 er som vanlig. */
    steg: number;
};
export type Stil = {
    maal: Maal;
    /** Så mye hatter og masker må krympes for å passe på hodet. */
    hodemaal: V3;
    /** Lang kjortel som følger beina. */
    skjort: boolean;
    /** Delene stilen lager selv. */
    deler: Figurdel[];
    /** `enkel` er utgaven til figurer et stykke unna. */
    del: (k: Figurdel, enkel?: boolean) => T.BufferGeometry;
    rolle: (r: Rolle | Oyrolle, d: Rolledel) => T.BufferGeometry | null;
};

export type V3 = [number, number, number];
type Farge = string | ((x: number, y: number, z: number) => string);
type Sted = Parameters<Bygg['legg']> extends [T.BufferGeometry, Farge, ...infer R] ? R : never;
/** Ett snitt gjennom formen: høyde, halv bredde, halv dybde, og hvor langt fram og ut til siden det ligger. */
export type Snitt = [y: number, rx: number, rz: number, z?: number, x?: number];

/** Når denne er på, får formene omtrent halvparten så mange kanter. Til figurer et stykke unna. */
export const ENKEL = { paa: false };
const antall = (n: number) => (ENKEL.paa && n > 6 ? Math.max(6, Math.round(n * 0.55)) : n);

/** Trekker en flate rundt snittene, nedenfra og opp. `n` er antall kanter. `skarp` 1 er oval, 0.2 er nesten firkant. */
export const loft = (
    b: Bygg,
    s: Snitt[],
    n: number,
    f: Farge,
    o: { skarp?: number; vri?: number } = {},
    ...r: Sted
) => {
    n = antall(n);
    const p: number[] = [],
        ix: number[] = [],
        { skarp = 1, vri = 0 } = o,
        q = (v: number) => Math.sign(v) * Math.abs(v) ** skarp;
    for (const [y, rx, rz, z = 0, x = 0] of s)
        for (let i = 0; i < n; i++) {
            const a = ((i + 0.5) / n) * Math.PI * 2 + vri;
            p.push(x + q(Math.sin(a)) * rx, y, z + q(Math.cos(a)) * rz);
        }
    for (let j = 0; j < s.length - 1; j++)
        for (let i = 0; i < n; i++) {
            const a = j * n + i,
                c = j * n + ((i + 1) % n);
            ix.push(a, c, a + n, c, c + n, a + n);
        }
    // Lokk i begge ender.
    for (const [j, opp] of [
        [0, false],
        [s.length - 1, true],
    ] as const) {
        const m = p.length / 3;
        p.push(s[j][4] ?? 0, s[j][0], s[j][3] ?? 0);
        for (let i = 0; i < n; i++) {
            const a = j * n + i,
                c = j * n + ((i + 1) % n);
            if (opp) ix.push(m, a, c);
            else ix.push(m, c, a);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return b.legg(g, f, ...r);
};
/** Snittet i høyden `y`, regnet ut mellom dem over og under. */
export const snittVed = (s: Snitt[], y: number): Required<Snitt> => {
    let i = 1;
    while (i < s.length - 1 && s[i][0] < y) i++;
    const a = s[i - 1],
        c = s[i],
        k = klem((y - a[0]) / (c[0] - a[0] || 1), 0, 1),
        m = (j: 1 | 2 | 3 | 4) => bland(a[j] ?? 0, c[j] ?? 0, k);
    return [y, m(1), m(2), m(3), m(4)];
};
/** Et skall som følger en form fra en kant og opp til toppen: hår, hetter og luer. */
export const skall = (
    b: Bygg,
    s: Snitt[],
    f: Farge,
    o: {
        ut: number;
        /** Kanten foran, på siden og bak. */
        foran: number;
        side: number;
        bak: number;
        topp: number;
        n: number;
        rader?: number;
        z?: number;
        /** Skrå pannelugg: hvor mye lavere håret går på den ene siden. */
        skjev?: number;
    },
    ...r: Sted
) => {
    const n = antall(o.n),
        rader = ENKEL.paa ? 3 : (o.rader ?? 4),
        skjev = o.skjev ?? 0,
        p: number[] = [],
        ix: number[] = [],
        // Der hodet er bredest. Under følger skallet hodet, over er det en rund kuppel.
        [yv, xv, zv, mv = 0] = s.reduce((a, b) => (b[1] > a[1] ? b : a));
    // Den første raden er kanten bretta inn mot hodet, så du ikke ser inn under håret.
    for (let h = -1; h <= rader; h++)
        for (let i = 0; i < n; i++) {
            const j = Math.max(0, h),
                ut = h < 0 ? -0.006 : o.ut,
                a = ((i + 0.5) / n) * Math.PI * 2,
                c = Math.cos(a),
                kant =
                    (c > 0 ? bland(o.side, o.foran, c ** 0.6) : bland(o.side, o.bak, -c)) +
                    skjev * Math.sin(a) * Math.max(0, c),
                y = bland(kant, o.topp, Math.sin((j / rader) * 0.47 * Math.PI)),
                [, rx, rz, z] = y < yv ? snittVed(s, y) : [0, xv, zv, mv],
                k = Math.sqrt(1 - Math.min(0.985, Math.max(0, (y - yv) / (o.topp - yv))) ** 2);
            p.push(
                Math.sin(a) * (rx + ut) * k,
                y,
                z + (h < 0 ? 0 : (o.z ?? 0)) + c * (rz + ut) * k
            );
        }
    for (let j = 0; j <= rader; j++)
        for (let i = 0; i < n; i++) {
            const a = j * n + i,
                c = j * n + ((i + 1) % n);
            ix.push(a, c, a + n, c, c + n, a + n);
        }
    const m = p.length / 3;
    p.push(0, o.topp + 0.002, mv + (o.z ?? 0));
    for (let i = 0; i < n; i++) ix.push(m, (rader + 1) * n + i, (rader + 1) * n + ((i + 1) % n));
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return b.legg(g, f, ...r);
};
/** En spiss tust som peker oppover: hår, skjegg og fjær. */
export const spiss = (b: Bygg, r: number, h: number, f: Farge, n = 4, ...q: Sted) =>
    loft(
        b,
        [
            [-r * 0.4, r * 0.55, r * 0.55],
            [h * 0.16, r, r],
            [h, 0.002, 0.002],
        ],
        n,
        f,
        {},
        ...q
    );

/** Regner ut lyset på nytt: flater som møtes brattere enn `knekk` (radianer), får en skarp kant. 0 gir bare flate flater. */
export const kanter = (g: T.BufferGeometry, knekk: number) => {
    const p = g.attributes.position,
        n = g.attributes.normal,
        fl: T.Vector3[] = [],
        ved = new Map<string, number[]>(),
        [a, b, c] = [new T.Vector3(), new T.Vector3(), new T.Vector3()],
        nokkel = (i: number) =>
            `${Math.round(p.getX(i) * 2000)},${Math.round(p.getY(i) * 2000)},${Math.round(p.getZ(i) * 2000)}`;
    for (let i = 0; i < p.count; i += 3) {
        a.fromBufferAttribute(p, i);
        b.fromBufferAttribute(p, i + 1).sub(a);
        c.fromBufferAttribute(p, i + 2).sub(a);
        // Ikke gjort like lange, så store flater teller mest.
        fl.push(b.clone().cross(c));
        for (let k = 0; k < 3; k++) {
            const q = nokkel(i + k);
            ved.set(q, [...(ved.get(q) ?? []), i / 3]);
        }
    }
    const grense = Math.cos(knekk);
    for (let i = 0; i < p.count; i++) {
        const min = fl[Math.floor(i / 3)],
            l = min.length() || 1;
        a.set(0, 0, 0);
        for (const j of ved.get(nokkel(i))!) {
            const e = fl[j];
            if (min.dot(e) >= grense * l * e.length() - 1e-9) a.add(e);
        }
        if (!knekk || !a.lengthSq()) a.copy(min);
        a.normalize();
        n.setXYZ(i, a.x, a.y, a.z);
    }
    return g;
};
/** Lager en del ferdig én gang, og husker den. */
export const samling = <K extends string>(
    deler: Partial<Record<K, (b: Bygg) => unknown>>,
    knekk: number,
    skygge = 0.12,
    navn: (k: K) => string = (k) => k
) => {
    const ferdig = new Map<string, T.BufferGeometry>();
    return (k: K, enkel = false) => {
        const lag = deler[k];
        if (!lag) return null;
        const nokkel = k + (enkel ? '-' : '');
        let g = ferdig.get(nokkel);
        if (!g) {
            const b = ny();
            b.lagFor = (f) => lagFor(navn(k), f);
            fro(41);
            ENKEL.paa = enkel;
            lag(b);
            ENKEL.paa = false;
            g = b.geo(k === 'oyne' ? 0 : skygge);
            kanter(g, knekk);
            brettUt(g, b.lag);
            ferdig.set(nokkel, g);
        }
        return g;
    };
};
/** Omrisset av en kropp gjort om til forkle: følger snittene, men litt utenfor. */
export const paaKropp = (s: Snitt[], a: number, y: number, ut: number): V3 => {
    const [, rx, rz, z, x] = snittVed(s, y);
    return [x + Math.sin(a) * (rx + ut), y, z + Math.cos(a) * (rz + ut)];
};
