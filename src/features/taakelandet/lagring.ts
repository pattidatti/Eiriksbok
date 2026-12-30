// Lagrer eleven på maskinen. Spiller du sammen med andre, ligger det også hos tjeneren,
// og det som ligger her, er en kopi til den dagen du ikke får kontakt.

import { nySpiller, type Spiller } from './regler/spiller';
import type { Verden } from './regler/verden';

export type Lagringssted = 'alene' | 'felles';
const ELEV = { alene: 'taakelandet:elev', felles: 'taakelandet:felleselev' },
    VERDEN = { alene: 'taakelandet:verden', felles: 'taakelandet:fellesverden' },
    NOKKEL = 'taakelandet:nokkel';
const skriv = (n: string, v: unknown) => {
    try {
        localStorage.setItem(n, typeof v === 'string' ? v : JSON.stringify(v));
    } catch {
        // Fullt eller sperret. Spillet går videre uten.
    }
};
export const hentSpiller = (hvor: Lagringssted = 'alene'): Spiller | null => {
    try {
        const t = localStorage.getItem(ELEV[hvor]);
        if (!t) return null;
        const s = JSON.parse(t) as Spiller;
        if (s.v !== 1) return null;
        // Nye felt får en vanlig verdi, så gamle lagringer fortsatt virker.
        return { ...nySpiller(s.navn, s.utseende), ...s };
    } catch {
        return null;
    }
};
export const lagreSpiller = (s: Spiller, hvor: Lagringssted = 'alene') => skriv(ELEV[hvor], s);
export const slettSpiller = () => {
    localStorage.removeItem(ELEV.alene);
    localStorage.removeItem(VERDEN.alene);
};
/** Verden, og hvor mange timer det er siden sist. */
export const hentVerden = (hvor: Lagringssted = 'alene'): { w: Verden; timer: number } | null => {
    try {
        const s = JSON.parse(localStorage.getItem(VERDEN[hvor]) ?? 'null') as {
            w: Verden;
            tid: number;
        } | null;
        if (s?.w.v !== 1 || !s.w.flyt) return null;
        return { w: s.w, timer: Math.max(0, (Date.now() - s.tid) / 3.6e6) };
    } catch {
        return null;
    }
};
export const lagreVerden = (w: Verden, hvor: Lagringssted = 'alene') =>
    skriv(VERDEN[hvor], { w, tid: Date.now() });
/** Den hemmelige nøkkelen som viser tjeneren at du er deg. */
export const minNokkel = () => {
    let n: string | null = null;
    try {
        n = localStorage.getItem(NOKKEL);
    } catch {
        // Sperret. Da får eleven en ny hver gang.
    }
    if (!n) skriv(NOKKEL, (n = crypto.randomUUID()));
    return n;
};
const erfaring = (s: Spiller) => Object.values(s.xp).reduce((a, b) => a + b, 0);
/** Har du spilt uten kontakt siden sist, er kopien på maskinen den nyeste. */
export const nyeste = (
    tjener: Spiller,
    her: Spiller | null,
    alene: Spiller | null = null
): Spiller => {
    if (her)
        return her.navn === tjener.navn && erfaring(her) >= erfaring(tjener)
            ? { ...her, teig: tjener.teig }
            : tjener;
    // Ny hos tjeneren, men har spilt alene først: ta med figuren. Teigen setter du ned på nytt.
    if (alene && erfaring(tjener) <= erfaring(nySpiller('', 0)))
        return {
            ...alene,
            navn: tjener.navn,
            utseende: tjener.utseende,
            teig: tjener.teig,
            skjote: !tjener.teig && (alene.skjote || !!alene.teig),
        };
    return tjener;
};

/* ---------- hvor pent bildet er ---------- */
export type Bilde = 'pent' | 'raskt';
const BILDE = 'taakelandet:bilde';
/** Valget eleven har tatt, eller det spillet fant ut forrige gang. */
export const hentBilde = (): Bilde | null => {
    try {
        const v = localStorage.getItem(BILDE);
        return v === 'pent' || v === 'raskt' ? v : null;
    } catch {
        return null;
    }
};
export const lagreBilde = (b: Bilde) => skriv(BILDE, b);

/* ---------- hvor vinduene ligger ---------- */
export type Plass = { x: number; y: number };
const PLASSER = 'taakelandet:vinduer';
export const hentPlasser = (): Record<string, Plass | undefined> => {
    try {
        return JSON.parse(localStorage.getItem(PLASSER) ?? '{}') ?? {};
    } catch {
        return {};
    }
};
export const lagrePlasser = (p: Record<string, Plass | undefined>) => skriv(PLASSER, p);

/* ---------- lyd ---------- */
const LYD = 'taakelandet:lyd';
export type Lydvalg = { demp: boolean; utenMusikk: boolean };
export const hentLydvalg = (): Lydvalg => {
    try {
        const v = JSON.parse(localStorage.getItem(LYD) ?? '{}') as Partial<Lydvalg>;
        return { demp: !!v.demp, utenMusikk: !!v.utenMusikk };
    } catch {
        return { demp: false, utenMusikk: false };
    }
};
export const lagreLydvalg = (v: Lydvalg) => skriv(LYD, v);
