// Lagrer eleven på maskinen. Spiller du sammen med andre, ligger det også hos tjeneren,
// og det som ligger her, er en kopi til den dagen du ikke får kontakt.

import { forGammel } from './regler/bytte';
import { nyKamp, nySpiller, type Spiller } from './regler/spiller';
import type { Verden } from './regler/verden';
import { BILDEVALG, ryddFinvalg, type Bildevalg, type Finvalg } from './bildevalg';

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
/** Kopien av figuren du spiller med sammen med de andre. */
export const slettFelles = () => {
    localStorage.removeItem(ELEV.felles);
    localStorage.removeItem(ELEV.alene);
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
const FLYTTET = 'taakelandet:flyttet';
/** Eleven bruker figuren på flere maskiner. Da er det tjeneren som vet best når alt er likt. */
export const merkFlyttet = () => skriv(FLYTTET, '1');
export const erFlyttet = () => {
    try {
        return !!localStorage.getItem(FLYTTET);
    } catch {
        return false;
    }
};
/** Henter figuren fra en annen maskin. Den gamle nøkkelen blir liggende, så ingenting er tapt. */
export const byttNokkel = (ny: string) => {
    skriv(`${NOKKEL}:gammel`, minNokkel());
    skriv(NOKKEL, ny);
    merkFlyttet();
    localStorage.removeItem(ELEV.felles);
};
const erfaring = (s: Spiller) => Object.values(s.xp).reduce((a, b) => a + b, 0);
/** Har du spilt uten kontakt siden sist, er kopien på maskinen den nyeste. */
export const nyeste = (
    tjener: Spiller,
    her: Spiller | null,
    alene: Spiller | null = null,
    flyttet = false
): Spiller => {
    // Slåss fikk ny stige. Alle kopiene må være på den nye før vi ser hvem som har kommet lengst.
    for (const s of [tjener, her, alene]) if (s) nyKamp(s);
    // En kopi fra før det siste byttet ville gitt deg tingene du ga bort, en gang til.
    if (her && forGammel(her, tjener)) return tjener;
    if (her)
        return her.navn === tjener.navn && erfaring(her) >= erfaring(tjener) + (flyttet ? 1 : 0)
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
const BILDE = 'taakelandet:bilde',
    FORSLAG = 'taakelandet:bildeforslag',
    SELV = 'taakelandet:bildeselv',
    TAK = 'taakelandet:bildetak',
    SKALA = 'taakelandet:skarphet',
    FINT = 'taakelandet:finvalg',
    /** Det valgene het før det ble fire av dem. */
    GAMLE: Record<string, Bildevalg> = { pent: 'vanlig', raskt: 'enkel' };
/** Valget eleven har tatt, eller det spillet fant ut forrige gang. */
export const hentBilde = (): Bildevalg | null => {
    try {
        const v = localStorage.getItem(BILDE) ?? '';
        return GAMLE[v] ?? (BILDEVALG.includes(v as Bildevalg) ? (v as Bildevalg) : null);
    } catch {
        return null;
    }
};
/** `selv` er når eleven har valgt det i pausevinduet. Det valget rører spillet ikke. */
export const lagreBilde = (b: Bildevalg, selv = false) => {
    skriv(BILDE, b);
    skriv(SELV, selv ? 'ja' : '');
};
const les = (n: string) => {
    try {
        return localStorage.getItem(n) ?? '';
    } catch {
        return '';
    }
};
/** Hvor skarpt maskinen klarte bildet sist. Da er det riktig fra første stund neste gang. */
export const lagreSkala = (b: Bildevalg, skala: number) => skriv(SKALA, `${b} ${skala.toFixed(2)}`);
export const hentSkala = (b: Bildevalg) => {
    const [valg, tall] = les(SKALA).split(' '),
        n = Number(tall);
    return valg === b && n > 0 ? n : null;
};
/** Det eleven har stilt på oppå bildevalget. */
export const hentFinvalg = (): Finvalg => {
    try {
        return ryddFinvalg(JSON.parse(les(FINT) || '{}'));
    } catch {
        return ryddFinvalg(null);
    }
};
export const lagreFinvalg = (v: Finvalg) => skriv(FINT, JSON.stringify(v));
export const valgteSelv = () => les(SELV) === 'ja';
/** Dette bildet var for tungt for maskinen. Det, og de finere, foreslås ikke igjen. */
export const forTungtBilde = (b: Bildevalg) => skriv(TAK, b);
/** Hvert forslag om et finere bilde kommer bare én gang, og aldri om vi vet at det er for tungt. */
export const nyttForslag = (b: Bildevalg) => {
    const sagt = les(FORSLAG).split(' '),
        tak = BILDEVALG.indexOf(les(TAK) as Bildevalg);
    if (sagt.includes(b) || (tak >= 0 && BILDEVALG.indexOf(b) >= tak)) return false;
    skriv(FORSLAG, [...sagt, b].join(' ').trim());
    return true;
};

/* ---------- hvor vinduene ligger ---------- */
/** `b` og `h` er bredden og høyden, når eleven har dratt i kanten. */
export type Plass = { x: number; y: number; b?: number; h?: number };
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
/** Har eleven slått av chatten, og hvem hen ikke vil lese noe fra. */
export type Pratvalg = { av: boolean; skjulte: number[] };
const PRAT = 'taakelandet:prat';
export const hentPratvalg = (): Pratvalg => {
    try {
        const v = JSON.parse(localStorage.getItem(PRAT) ?? '{}') as Partial<Pratvalg>;
        return { av: !!v.av, skjulte: Array.isArray(v.skjulte) ? v.skjulte : [] };
    } catch {
        return { av: false, skjulte: [] };
    }
};
export const lagrePratvalg = (v: Pratvalg) => skriv(PRAT, v);
export type Lydvalg = { demp: boolean; utenMusikk: boolean; utenRist: boolean };
export const hentLydvalg = (): Lydvalg => {
    try {
        const v = JSON.parse(localStorage.getItem(LYD) ?? '{}') as Partial<Lydvalg>;
        return { demp: !!v.demp, utenMusikk: !!v.utenMusikk, utenRist: !!v.utenRist };
    } catch {
        return { demp: false, utenMusikk: false, utenRist: false };
    }
};
export const lagreLydvalg = (v: Lydvalg) => skriv(LYD, v);
