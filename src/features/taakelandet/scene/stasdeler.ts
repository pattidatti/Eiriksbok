// Formene til alt i samlingen, i fire utgaver: fin, grov, enkel og minst. Ingenting her trenger skjermen,
// så de bygges i en egen tråd mens spillet går.

import * as T from 'three';
import { BLANK, GLOR, STJERNE, TYNT, type Bygg } from './bygg';
import type { Haar, Hatthaar } from './folkdeler';
import { forenkle } from './forenkle';
import { GROV } from './former';
import { BYGGDELER } from './stasbygg';
import { PLAGGDELER, PLAGGFLEST } from './plaggdeler';
import { RUSTDELER, RUSTFLEST, RUSTSLAKK } from './rustning';
import { trykt } from './smaafolk';
import { STILER, type Bygning } from './stiler';
import { TILPASSET, paaHogd } from './rusttilpass';
import { SEKKDELER, SEKKFLEST } from './sekkene';
import { HATTDELER, froTil } from './stashatter';
import { KAPPEDELER, KAPPETALL, SLAKK } from './staskapper';
import { TINGDELER } from './stasting';
import { VAAPENDELER, VAAPENFLEST } from './vaapen';

const DELER = {
    ...HATTDELER,
    ...KAPPEDELER,
    ...TINGDELER,
    ...BYGGDELER,
    ...RUSTDELER,
    ...PLAGGDELER,
    ...VAAPENDELER,
    ...SEKKDELER,
} satisfies Record<string, () => Bygg>;
/** Hvor mange trekanter en del av utstyret kan ha langt unna. Det er mange av dem på hver figur. */
const FAA: Partial<Record<string, number>> = {
    ...RUSTFLEST,
    ...PLAGGFLEST,
    ...VAAPENFLEST,
    ...SEKKFLEST,
};
/** Deler som finnes i venstre utgave: samme form, sett i speil. */
const SPEILET = { tusseoreV: 'tusseore', kloV: 'klo', ravnevingV: 'ravneving' } as const;
/** Håret til dem du ikke står helt inntil. Den fine utgaven tegnes i figur.ts. */
export type Folkedel = `folk:${Bygning}-${Haar | Hatthaar}`;
export type Stasdel = keyof typeof DELER | keyof typeof SPEILET | Folkedel;
export const STASDELER = [...Object.keys(DELER), ...Object.keys(SPEILET)] as Stasdel[];
/** 0 er den fine, 1 den grove. 2 er den enkle: bare form og farge, til dem langt unna og til skyggen.
 * 3 er den minste. 1.5 ligger midt mellom den grove og den enkle, til alle i nærheten når det er mange. */
export type Utgave = 0 | 1 | 1.5 | 2 | 3;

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
    /** Hvor mye av det de andre utgavene får. Utstyret er små deler, og de tåler minst. */
    MYE = {
        1.5: { stas: 2.6, utstyr: 3 },
        2: { stas: 1, utstyr: 1.5 },
        3: { stas: 0.305, utstyr: 0.36 },
    };
/** Trekanter i håret til figurer rundt 150, 100 og 60 piksler høye. Under en hatt er det bare kanten som synes. */
const HAARET = { 1: 560, 1.5: 400, 2: 120, 3: 46 },
    UNDER_HATT = { 1: 400, 1.5: 260, 2: 90, 3: 40 };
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
const VINGER = new Set<string>(Object.keys(KAPPEDELER).slice(KAPPETALL)),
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
            [bygning, haar] = k.slice(5, under ? -1 : undefined).split('-') as [Bygning, Haar],
            stil = STILER[bygning],
            helt = stil.del(haar, true);
        g = under ? trykt(helt, stil.hodemaal) : helt.clone();
        g.deleteAttribute('malt');
        g = duken(k, forenkle(g, (under ? UNDER_HATT : HAARET)[u || 1]));
    } else if (k in SPEILET) g = speile(stasform(SPEILET[k as keyof typeof SPEILET], u));
    else if (u > 1) {
        const mye = MYE[u as keyof typeof MYE],
            faa = FAA[k];
        g = duken(
            k,
            forenkle(
                stasform(k, 1),
                Math.ceil((VINGER.has(k) ? VINGE : (faa ?? FLEST)) * (faa ? mye.utstyr : mye.stas))
            )
        );
    } else {
        froTil(k);
        GROV.paa = u === 1;
        try {
            g = DELER[k as keyof typeof DELER]().geo(0.12);
            if (TILPASSET.test(k)) paaHogd(k, g);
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
