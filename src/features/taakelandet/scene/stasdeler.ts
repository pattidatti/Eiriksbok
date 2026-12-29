// Formene til alt i samlingen, i fire utgaver: fin, grov, enkel og minst. Ingenting her trenger skjermen,
// så de bygges i en egen tråd mens spillet går.

import * as T from 'three';
import { BLANK, GLOR, STJERNE, TYNT, type Bygg } from './bygg';
import { figurdeler, trykt, type Figurdel, type Hatthaar } from './folkdeler';
import { GROV } from './former';
import { BYGGDELER } from './stasbygg';
import { RUSTDELER, RUSTFLEST, RUSTSLAKK } from './rustning';
import { SEKKDELER, SEKKFLEST } from './sekkene';
import { HATTDELER, froTil } from './stashatter';
import { KAPPEDELER, SLAKK } from './staskapper';
import { TINGDELER } from './stasting';
import { VAAPENDELER, VAAPENFLEST } from './vaapen';

const DELER = {
    ...HATTDELER,
    ...KAPPEDELER,
    ...TINGDELER,
    ...BYGGDELER,
    ...RUSTDELER,
    ...VAAPENDELER,
    ...SEKKDELER,
} satisfies Record<string, () => Bygg>;
/** Hvor mange trekanter en del av utstyret kan ha langt unna. Det er mange av dem på hver figur. */
const FAA: Partial<Record<string, number>> = { ...RUSTFLEST, ...VAAPENFLEST, ...SEKKFLEST };
/** Deler som finnes i venstre utgave: samme form, sett i speil. */
const SPEILET = { tusseoreV: 'tusseore', kloV: 'klo', ravnevingV: 'ravneving' } as const;
/** Kroppen og håret til dem du ikke står helt inntil. Fin utgave av dem finnes i figur.ts. */
export type Folkedel = `folk:${Figurdel | Hatthaar}`;
export type Stasdel = keyof typeof DELER | keyof typeof SPEILET | Folkedel;
export const STASDELER = [...Object.keys(DELER), ...Object.keys(SPEILET)] as Stasdel[];
/** 0 er den fine, 1 den grove. 2 er den enkle: bare form og farge, til dem langt unna og til skyggen.
 * 3 er den minste. */
export type Utgave = 0 | 1 | 2 | 3;

const speile = (g: T.BufferGeometry) => {
    const ut = g.clone();
    for (const k in ut.attributes) {
        const a = ut.attributes[k] as T.BufferAttribute,
            n = a.itemSize,
            l = a.array as Float32Array;
        if (k === 'position' || k === 'normal') for (let i = 0; i < l.length; i += 3) l[i] *= -1;
        // To hjørner bytter plass, så trekantene fortsatt vender utover.
        for (let i = 0; i < a.count; i += 3)
            for (let q = 0; q < n; q++) {
                const x = (i + 1) * n + q,
                    y = (i + 2) * n + q,
                    z = l[x];
                l[x] = l[y];
                l[y] = z;
            }
    }
    return ut;
};

/** Så få trekanter er nok til en ting på størrelse med et hode, 12 meter unna. Vingene er mye større. */
const FLEST = 190,
    VINGE = 340,
    /** Det samme på Enkel, når mange står sammen. */
    MINST = 58,
    MINSTVINGE = 104;
/** Trekanter i kroppen og i håret: først til figurer rundt 100 piksler høye, så til dem under 60. */
const FOLK: Partial<Record<string, [enkel: number, minst: number]>> = {
    laar: [18, 10],
    legg: [34, 14],
    overarm: [18, 10],
    underarm: [24, 10],
    haand: [14, 6],
    kropp: [96, 42],
    hode: [130, 48],
    oyne: [44, 8],
    fjern: [78, 60],
    haar: [120, 46],
};
/**
 * Den enkle utgaven: hjørner som ligger tett, slås sammen til ett, og fargene blandes slik øyet
 * uansett gjør på den avstanden. Rutene vokser til det er få nok trekanter igjen.
 */
export const forenkle = (g: T.BufferGeometry, flest = FLEST): T.BufferGeometry => {
    const p = g.attributes.position.array as Float32Array,
        n = g.attributes.normal.array as Float32Array,
        c = g.attributes.color.array as Float32Array,
        t = g.attributes.tint.array as Float32Array,
        antall = p.length / 3,
        lav = [1e9, 1e9, 1e9],
        hoy = [-1e9, -1e9, -1e9];
    if (antall / 3 <= flest) return g.clone();
    for (let i = 0; i < p.length; i++) {
        lav[i % 3] = Math.min(lav[i % 3], p[i]);
        hoy[i % 3] = Math.max(hoy[i % 3], p[i]);
    }
    const midt = lav.map((v, i) => (v + hoy[i]) / 2),
        rute = new Int32Array(antall);
    type Punkt = { v: number; p: number[]; n: number[]; c: number[]; ut: number[]; d: number };
    let punkter: Punkt[] = [],
        flater: number[] = [];
    for (let str = Math.hypot(...hoy.map((v, i) => v - lav[i])) / 32; ; str *= 1.12) {
        const nr = new Map<number, number>(),
            sett = new Set<string>();
        punkter = [];
        flater = [];
        for (let i = 0; i < antall; i++) {
            // Det som lyser, blandes ikke med det som ikke gjør det.
            const k =
                (Math.floor((p[i * 3] - lav[0]) / str) * 512 +
                    Math.floor((p[i * 3 + 1] - lav[1]) / str)) *
                    512 +
                Math.floor((p[i * 3 + 2] - lav[2]) / str) +
                (t[i] < -0.5 ? 1 << 28 : 0);
            let q = nr.get(k);
            if (q === undefined) nr.set(k, (q = nr.size));
            rute[i] = q;
        }
        for (let i = 0; i < antall; i += 3) {
            const [a, b, d] = [rute[i], rute[i + 1], rute[i + 2]];
            if (a === b || b === d || a === d) continue;
            const navn = [a, b, d].sort((x, y) => x - y).join();
            if (sett.has(navn)) continue;
            sett.add(navn);
            flater.push(i);
        }
        if (flater.length > flest) continue;
        for (let i = 0; i < nr.size; i++)
            punkter.push({ v: 0, p: [0, 0, 0], n: [0, 0, 0], c: [0, 0, 0], ut: [0, 0, 0], d: -1 });
        break;
    }
    for (let i = 0; i < antall; i += 3) {
        // Store flater bestemmer mest over fargen.
        const [ax, ay, az] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]],
            [bx, by, bz] = [p[i * 3 + 3] - ax, p[i * 3 + 4] - ay, p[i * 3 + 5] - az],
            [cx, cy, cz] = [p[i * 3 + 6] - ax, p[i * 3 + 7] - ay, p[i * 3 + 8] - az],
            v = Math.hypot(by * cz - bz * cy, bz * cx - bx * cz, bx * cy - by * cx) + 1e-7;
        for (let h = i; h < i + 3; h++) {
            const q = punkter[rute[h]];
            let d = 0;
            q.v += v;
            for (let k = 0; k < 3; k++) {
                q.p[k] += p[h * 3 + k] * v;
                q.n[k] += n[h * 3 + k] * v;
                q.c[k] += c[h * 3 + k] * v;
                d += (p[h * 3 + k] - midt[k]) ** 2;
            }
            if (d > q.d) {
                q.d = d;
                for (let k = 0; k < 3; k++) q.ut[k] = p[h * 3 + k];
            }
        }
    }
    const P: number[] = [],
        N: number[] = [],
        C: number[] = [],
        L: number[] = [];
    for (const i of flater) {
        const h = [i, i + 1, i + 2].map((k) => punkter[rute[k]]),
            // Spissene får være med ut, ellers krymper tingen.
            s = h.map((q) => q.p.map((x, k) => (x / q.v) * 0.45 + q.ut[k] * 0.55)),
            u = s[1].map((x, k) => x - s[0][k]),
            w = s[2].map((x, k) => x - s[0][k]),
            f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
            l = Math.hypot(...f) || 1,
            for_ = [0, 1, 2].reduce((a, k) => a + f[k] * (n[i * 3 + k] + n[i * 3 + 3 + k]), 0) < 0,
            snu = for_ ? -1 : 1;
        for (const k of for_ ? [0, 2, 1] : [0, 1, 2]) {
            const q = h[k],
                nl = Math.hypot(...q.n) || 1,
                e = q.n.map((x, j) => x / nl + ((snu * f[j]) / l) * 0.6),
                el = Math.hypot(...e) || 1;
            P.push(...s[k]);
            N.push(...e.map((x) => x / el));
            // Mest av sin egen farge, så striper og bånd holder seg skarpe.
            C.push(...q.c.map((x, j) => (x / q.v) * 0.35 + c[i * 3 + j] * 0.65));
            L.push(t[i]);
        }
    }
    const ut = new T.BufferGeometry();
    ut.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    ut.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    ut.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    ut.setAttribute('tint', new T.Float32BufferAttribute(L, 1));
    return ut;
};
/**
 * Bakkanten på en vinge henger ned som på et seil uten vind. Kameraet er bak deg når du flyr, og uten
 * dette så du bare en strek.
 */
const heng = (g: T.BufferGeometry) => {
    const p = g.attributes.position,
        n = g.attributes.normal,
        FRA = 0.12,
        NED = 0.52,
        E = 1.5;
    for (let i = 0; i < p.count; i++) {
        const u = FRA - p.getZ(i);
        if (u <= 0) continue;
        p.setY(i, p.getY(i) - NED * u ** E);
        // Normalen vipper like mye som duken.
        const v = Math.atan(NED * E * u ** (E - 1)),
            c = Math.cos(v),
            s = Math.sin(v),
            y = n.getY(i),
            z = n.getZ(i);
        n.setY(i, y * c + z * s);
        n.setZ(i, z * c - y * s);
    }
    return g;
};
/** Hvor sterkt det som lyser, skinner midt på dagen også. Glørne i ei glorustning er sterkest. */
const GLOD = 0.62,
    GLO = 1.35;
/**
 * Hvor løst hvert punkt henger, 0 til 1, og hva slags stoff det er: 1 er tynt tøy som sola skinner gjennom,
 * 2 er blankt metall, 3 er stjernemetall, og under null lyser det av seg selv.
 */
const STOFFET = (v: number) =>
    v < -0.5
        ? v === GLOR
            ? -GLO
            : -GLOD
        : [TYNT, BLANK, STJERNE].findIndex((q) => Math.abs(v - q) < 1e-3) + 1;
const duken = (k: Stasdel, g: T.BufferGeometry) => {
    const p = g.attributes.position,
        t = g.attributes.tint,
        l = new Float32Array(p.count * 2),
        f = SLAKK[k] ?? RUSTSLAKK[k];
    for (let i = 0; i < p.count; i++) {
        if (f) l[i * 2] = f(p.getX(i), p.getY(i), p.getZ(i));
        l[i * 2 + 1] = STOFFET(t.getX(i));
    }
    g.setAttribute('duk', new T.BufferAttribute(l, 2));
    return g;
};
const VINGER = new Set<string>(Object.keys(KAPPEDELER).slice(8)),
    ferdige = new Map<string, T.BufferGeometry>();
export const formnavn = (k: Stasdel, u: Utgave) => k + u;
/** Formen til en del, bygd her og nå første gang noen trenger den. */
export const stasform = (k: Stasdel, u: Utgave): T.BufferGeometry => {
    const id = formnavn(k, u),
        spart = ferdige.get(id);
    if (spart) return spart;
    let g: T.BufferGeometry;
    if (k.startsWith('folk:')) {
        const under = k.endsWith('H'),
            navn = k.slice(5, under ? -1 : undefined) as Figurdel;
        if (u > 1) g = forenkle(stasform(k, 1), (FOLK[navn] ?? FOLK.haar!)[u - 2]);
        else {
            const h = figurdeler(u === 1)[navn];
            g = under ? trykt(h) : h.clone();
        }
        g = duken(k, g);
    } else if (k in SPEILET) g = speile(stasform(SPEILET[k as keyof typeof SPEILET], u));
    else if (u > 1) {
        const [ting, vinge] = u === 2 ? [FLEST, VINGE] : [MINST, MINSTVINGE],
            faa = FAA[k];
        g = duken(
            k,
            forenkle(
                stasform(k, 1),
                VINGER.has(k) ? vinge : faa ? (u === 2 ? faa : Math.ceil(faa * 0.36)) : ting
            )
        );
    } else {
        froTil(k);
        GROV.paa = u === 1;
        try {
            g = DELER[k as keyof typeof DELER]().geo(0.12);
            g = duken(k, VINGER.has(k) ? heng(g) : g);
        } finally {
            GROV.paa = false;
        }
    }
    ferdige.set(id, g);
    return g;
};
/** Er formen bygd eller kommet fra tråden? */
export const harForm = (k: Stasdel, u: Utgave) => ferdige.has(formnavn(k, u));
export const leggInnForm = (navn: string, g: T.BufferGeometry) => {
    if (!ferdige.has(navn)) ferdige.set(navn, g);
};
