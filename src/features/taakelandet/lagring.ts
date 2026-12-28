// Lagrer eleven på maskinen. Når tjeneren kommer, flyttes dette dit.

import { nySpiller, type Spiller } from './regler/spiller';

const NOKKEL = 'taakelandet:elev';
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
export const slettSpiller = () => localStorage.removeItem(NOKKEL);
