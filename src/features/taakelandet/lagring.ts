// Lagrer eleven på maskinen. Når tjeneren kommer, flyttes dette dit.

import { nySpiller, type Spiller } from './regler/spiller';
import type { Verden } from './regler/verden';

const NOKKEL = 'taakelandet:elev',
    VERDEN = 'taakelandet:verden';
export const hentSpiller = (): Spiller | null => {
    try {
        const t = localStorage.getItem(NOKKEL);
        if (!t) return null;
        const s = JSON.parse(t) as Spiller;
        if (s.v !== 1) return null;
        // Nye felt får en vanlig verdi, så gamle lagringer fortsatt virker.
        return { ...nySpiller(s.navn, s.utseende), ...s };
    } catch {
        return null;
    }
};
export const lagreSpiller = (s: Spiller) => {
    try {
        localStorage.setItem(NOKKEL, JSON.stringify(s));
    } catch {
        // Fullt eller sperret. Spillet går videre uten.
    }
};
export const slettSpiller = () => {
    localStorage.removeItem(NOKKEL);
    localStorage.removeItem(VERDEN);
};
/** Verden, og hvor mange timer det er siden sist. */
export const hentVerden = (): { w: Verden; timer: number } | null => {
    try {
        const s = JSON.parse(localStorage.getItem(VERDEN) ?? 'null') as {
            w: Verden;
            tid: number;
        } | null;
        if (s?.w.v !== 1 || !s.w.flyt) return null;
        return { w: s.w, timer: Math.max(0, (Date.now() - s.tid) / 3.6e6) };
    } catch {
        return null;
    }
};
export const lagreVerden = (w: Verden) => {
    try {
        localStorage.setItem(VERDEN, JSON.stringify({ w, tid: Date.now() }));
    } catch {
        // Fullt eller sperret. Spillet går videre uten.
    }
};
