// Knepene: slagene bare noen varianter av monstrene har. De virker som de store slagene til sjefene, men er mindre:
// du ser på bakken hvor de treffer, og hver av dem har sin egen vei unna. Hvem som har hva, står i `slekter.ts`.

import type { Kryp, Sone, Stor } from './kryp';

type Her = Pick<Kryp, 'x' | 'z' | 'r' | 'slag'>;
/** Rekkefølgen går over nettet. Nye legges til sist. */
export const KNEPENE = [
    'byks',
    'fakkel',
    'gift',
    'rimaande',
    'tromme',
    'nett',
    'rotslag',
    'bolgen',
    'steinkast',
    'sprekker',
    'skrik',
    'feiing',
    'ildstripe',
    'bakkesmell',
    'klov',
    'spydkast',
    'snurr',
    'spok',
    'lykter',
    'hugg',
    'haleslag',
    'splint',
] as const;
export type Knep = (typeof KNEPENE)[number];

const ut = (k: Her, v: number, d: number) => ({
        x: k.x + Math.sin(v) * d,
        z: k.z + Math.cos(v) * d,
    }),
    ring = (p: { x: number; z: number }, r: number, hull?: number): Sone => ({
        form: 'ring',
        x: p.x,
        z: p.z,
        r,
        hull,
    }),
    bane = (k: Her, v: number, l: number, b: number): Sone => ({
        form: 'bane',
        x: k.x,
        z: k.z,
        v,
        l,
        b,
    }),
    vifte = (k: Her, v: number, l: number, halv: number): Sone => ({
        form: 'vifte',
        x: k.x,
        z: k.z,
        v,
        l,
        halv,
    });
// prettier-ignore
export const KNEP: Record<Knep, Stor> = {
    /** Hopper dit du står. Den er i lufta til slutt, så du rekker å gå ut av ringen. */
    byks:       { tid: 1.05, kast: 6,  soner: (k, d) => [ring(ut(k, k.r, d), 1.75)] },
    /** Kaster ild: én der du er, og to ved siden av. Gå rett fram eller bakover. */
    fakkel:     { tid: 1.15, kast: 3,  soner: (k, d) => [-2.9, 0, 2.9].map((s) => ring(ut({ ...k, ...ut(k, k.r, d) }, k.r + Math.PI / 2, s), 1.25)) },
    /** Spytter gift i en stor pytt. */
    gift:       { tid: 1.1,  kast: 1,  soner: (k, d) => [ring(ut(k, k.r, d), 2.1)] },
    /** Puster frost rett fram. Kom deg rundt på siden. */
    rimaande:   { tid: 1.15, kast: 2,  soner: (k) => [vifte(k, k.r, 7, 0.5)] },
    /** Tromming og uling treffer ingen, men gjør alle de andre raskere. */
    tromme:     { tid: 1.5,  kast: 0,  soner: () => [] },
    /** Kaster en tråd og drar deg inntil seg. */
    nett:       { tid: 1,    kast: -9, soner: (k) => [bane(k, k.r, 11, 0.55)] },
    /** Røtter i en rekke mot deg. */
    rotslag:    { tid: 1.3,  kast: 7,  soner: (k) => [2.6, 5, 7.4, 9.8].map((d, i) => ring(ut(k, k.r + (i % 2 ? 0.12 : -0.12), d), 1.3)) },
    /** En bølge som går langt og er bred. */
    bolgen:     { tid: 1.2,  kast: 9,  soner: (k) => [bane(k, k.r, 13, 1.35)] },
    steinkast:  { tid: 1.35, kast: 8,  soner: (k, d) => [ring(ut(k, k.r, d), 2.4)] },
    /** Sprekker i et kryss. Stå på skrå for den. */
    sprekker:   { tid: 1.3,  kast: 7,  soner: (k) => [0, 1, 2, 3].map((i) => bane(k, k.r + i * 1.571, 8.5, 0.9)) },
    /** Skriket treffer alle rundt, men ikke den som står helt inntil. */
    skrik:      { tid: 1.45, kast: 6,  soner: (k) => [ring(k, 8, 2.6)] },
    /** Svinger noe tungt i en lang lenke. Under lenka går du fri. */
    feiing:     { tid: 1.3,  kast: -6, soner: (k) => [ring(k, 6.4, 2.5)] },
    /** To striper av ild med plass imellom. */
    ildstripe:  { tid: 1.2,  kast: 4,  soner: (k) => [-0.3, 0.3].map((v) => bane(k, k.r + v, 11, 0.85)) },
    /** Hamrer i bakken rundt seg. Gå bakover. */
    bakkesmell: { tid: 1.2,  kast: 9,  soner: (k) => [ring(k, 3.9)] },
    /** Ett hugg rett ned. Smalt, så ett skritt til siden er nok. */
    klov:       { tid: 0.95, kast: 5,  soner: (k) => [bane(k, k.r, 5.2, 0.8)] },
    spydkast:   { tid: 1.05, kast: 5,  soner: (k) => [bane(k, k.r, 16, 0.5)] },
    /** Snurrer rundt med øksene. */
    snurr:      { tid: 1.05, kast: 6,  soner: (k) => [ring(k, 3.3)] },
    /** Blir borte, og kommer opp av bakken der du sto. */
    spok:       { tid: 1.3,  kast: 5,  soner: (k, d) => [ring(ut(k, k.r, d), 2.1)] },
    /** Tre lys som slår ned på rekke. */
    lykter:     { tid: 1.25, kast: 3,  soner: (k, d) => [-2.7, 0, 2.7].map((s) => ring(ut(k, k.r, Math.max(1.5, d + s)), 1.2)) },
    /** Ormen skyter fram hodet. Fort og smalt. */
    hugg:       { tid: 0.7,  kast: 3,  soner: (k) => [bane(k, k.r, 4.4, 0.5)] },
    /** Halen feier bak og på sidene. Rett foran er du trygg. */
    haleslag:   { tid: 1.15, kast: 9,  soner: (k) => [vifte(k, k.r + Math.PI, 5.6, 2.35)] },
    /** Splinter i alle retninger, med plass imellom. */
    splint:     { tid: 1.2,  kast: 4,  soner: (k) => [0, 1, 2, 3, 4, 5].map((i) => bane(k, k.r + i * 1.0472, 9, 0.5)) },
};
