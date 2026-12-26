import data from './serier.json';

/** Planen for Øya og Mattebyen. Skrives av storfilm/motor/serier.mjs ut fra docs/serier/. */
export interface Seriepost {
    /** «1» i Øya, «T16» i Mattebyen. */
    nr: string;
    tittel: string;
    /** Det eleven lærer (Øya). */
    om?: string;
    /** Når det vanligvis læres, for eksempel «5-7» eller «R1» (Mattebyen). */
    trinn?: string;
    /** Numrene på det eleven bør kunne først (Mattebyen). */
    forst?: string[];
}
export interface Seriedel {
    navn: string;
    om: string;
    poster: Seriepost[];
}

const SERIER = data as Record<string, Seriedel[]>;

export const seriedeler = (serie: string): Seriedel[] => SERIER[serie] ?? [];

export function finnPost(serie: string, nr: string | undefined) {
    for (const del of seriedeler(serie)) {
        const post = del.poster.find((p) => p.nr === nr);
        if (post) return { del, post };
    }
    return undefined;
}
