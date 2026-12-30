// Å temme et vilt dyr. Først lister du deg fram mens det spiser, og står helt stille når det ser på deg. Så gir du
// det mat. Til slutt hopper du opp og holder balansen til det roer seg. Du kan prøve så mange ganger du vil.
// Bare rene regler her. Dyret og bildet ligger i hendelser/temming.ts.

import { klem } from './tall';

/* ---------- lista seg fram ---------- */
export type Vakt = {
    /** Den spiser, den løfter hodet, eller den ser rett på deg. */
    t: 'spiser' | 'lytter' | 'ser';
    tid: number;
    /** Hvor lenge den skulle se på deg denne gangen. */
    lenge: number;
};
/** Går du fortere enn dette mens den ser på deg, løper den. */
export const STILLE = 0.4;
/** Så lenge du får på deg til å stoppe når hodet går opp, og litt til for den som er treig. */
export const LYTTER = 0.75;
const NAADE = 0.25;
export const nyVakt = (): Vakt => ({ t: 'spiser', tid: 2.5, lenge: 0 });
/** Ett steg. Svarer sant hvis den ble skremt. `vill` er 1-3: de villeste ser oftere og lenger. */
export const vokt = (v: Vakt, dt: number, fart: number, vill: number, r: () => number) => {
    v.tid -= dt;
    if (v.t === 'ser' && fart > STILLE && v.tid < v.lenge - NAADE) return true;
    if (v.tid > 0) return false;
    if (v.t === 'spiser') {
        v.t = 'lytter';
        v.tid = LYTTER;
    } else if (v.t === 'lytter') {
        v.t = 'ser';
        v.tid = v.lenge = 1.1 + 0.35 * vill + r() * 0.8;
    } else {
        v.t = 'spiser';
        v.tid = 3.4 - 0.45 * vill + r() * 1.4;
    }
    return false;
};

/* ---------- holde seg fast ---------- */
export type Balanse = {
    /** Hvor langt ut til siden du henger, -1 til 1. Ved kanten detter du av. */
    b: number;
    v: number;
    kast: number;
    neste: number;
    /** Hvilken vei det kastet sist, så det bytter på. */
    side: number;
    tid: number;
};
export const nyBalanse = (): Balanse => ({ b: 0, v: 0, kast: 0, neste: 0.9, side: 1, tid: 0 });
/**
 * Ett steg på ryggen. `inn` er styringa di, -1 er venstre og 1 er høyre. Dyret kaster deg til siden, og jo
 * lenger ut du henger, jo tyngre drar det. Svarer `av` når du faller, og `tam` når du har holdt ut.
 */
export const balanse = (
    q: Balanse,
    dt: number,
    inn: number,
    hvor: { tid: number; vill: number },
    r: () => number
): 'av' | 'tam' | null => {
    q.tid += dt;
    // De villeste er raskere i alt de gjør. På geita rekker alle å tenke seg om.
    const d = dt * (0.6 + 0.08 * hvor.vill);
    q.neste -= d;
    if (q.neste <= 0) {
        // Som regel den andre veien, men ikke alltid. Ellers kunne du bare telt.
        q.side = r() < 0.7 ? -q.side : q.side;
        q.kast = q.side * (0.8 + 0.4 * r()) * 2.5;
        q.neste = 1.15 + 0.5 * r();
    }
    q.kast *= Math.exp(-2.4 * d);
    q.v += (q.kast + q.b * 1.9 + klem(inn, -1, 1) * 4.4) * d;
    q.v *= Math.exp(-2.2 * d);
    q.b += q.v * d;
    if (Math.abs(q.b) >= 1) return 'av';
    return q.tid >= hvor.tid ? 'tam' : null;
};
