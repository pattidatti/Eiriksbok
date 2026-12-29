// Formene til alt i samlingen, i fire utgaver: fin, grov, enkel og minst. Ingenting her trenger skjermen,
// så de bygges i en egen tråd mens spillet går.

import * as T from 'three';
import { BLANK, GLOR, STJERNE, TYNT, type Bygg } from './bygg';
import { figurdeler, trykt, type Figurdel, type Hatthaar } from './folkdeler';
import { forenkle } from './forenkle';
import { GROV } from './former';
import { BYGGDELER } from './stasbygg';
import { RUSTDELER, RUSTFLEST, RUSTSLAKK } from './rustning';
import { smaadel } from './smaafolk';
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
/** Trekanter i håret og alt annet på folk: først til figurer rundt 100 piksler høye, så til dem under 60. */
const HAARET = [120, 46],
    FJERN = 78;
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
        if (u > 1)
            g =
                smaadel(navn, u === 3, stasform(k, 1)) ??
                forenkle(stasform(k, 1), navn === 'fjern' ? FJERN : HAARET[u - 2]);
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
