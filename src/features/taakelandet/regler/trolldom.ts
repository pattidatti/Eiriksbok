// Trolldom: formlene, hva de koster, og rutene på linja de ligger i. Ferdigheten åpnes av oppdraget ved Elva.
// Rene regler uten grafikk. Det du ser når du bruker en formel, står i formler.ts.

import { niva, type Spiller } from './spiller';
import { KRUKKER, antall, skadeAv, skuddAv, tohandAv, type Krukke, type Rune } from './ting';

export type Formel =
    | 'gnist'
    | 'hjemgang'
    | 'trollvind'
    | 'frostpust'
    | 'berggrep'
    | 'veihopp'
    | 'vennekall'
    | 'lynslag'
    | 'steinham';
export type Formelen = {
    navn: string;
    /** Nivået i Trolldom. */
    niva: number;
    /** Runa som blir borte når formelen brukes. Uten er den gratis, og da har den ventetid. */
    rune?: Rune;
    /** Sekunder til neste gang. */
    vent: number;
    /** Sekunder du må stå stille før den virker. */
    lese?: number;
    /** Så langt unna virker den. */
    rekke?: number;
    /** XP i Trolldom når den virker. */
    xp: number;
    farge: string;
    om: string;
};
// prettier-ignore
export const FORMLER: Record<Formel, Formelen> = {
    gnist:     { navn: 'Gnist', niva: 1, vent: 4, rekke: 16, xp: 4, farge: '#ff9a3c', om: 'En liten ildkule. Den tenner olje og gress.' },
    hjemgang:  { navn: 'Hjemgang', niva: 1, rune: 'leirrune', vent: 10, lese: 3, xp: 14, farge: '#8fe0ff', om: 'Tar deg hjem til tomta di, eller til nærmeste base.' },
    trollvind: { navn: 'Trollvind', niva: 4, vent: 12, rekke: 9, xp: 8, farge: '#cfe8d8', om: 'Blåser fiendene foran deg bakover. Gjerne utfor en kant.' },
    frostpust: { navn: 'Frostpust', niva: 8, vent: 14, rekke: 12, xp: 10, farge: '#a8ecff', om: 'Fryser fiender, og lager is på vann så du kan gå over.' },
    berggrep:  { navn: 'Berggrep', niva: 12, rune: 'skinnrune', vent: 6, rekke: 7, xp: 24, farge: '#ffcf4a', om: 'Lager klatretak i fjellet. Da klatrer du fort og blir aldri sliten.' },
    veihopp:   { navn: 'Veihopp', niva: 18, rune: 'silkerune', vent: 10, lese: 3.5, xp: 40, farge: '#d9b3ff', om: 'Tar deg til en base du har gått til før.' },
    vennekall: { navn: 'Vennekall', niva: 25, rune: 'silkerune', vent: 10, lese: 3.5, xp: 50, farge: '#ffb3d1', om: 'Tar deg til en venn i følget ditt.' },
    lynslag:   { navn: 'Lynslag', niva: 35, rune: 'jernrune', vent: 8, rekke: 16, xp: 80, farge: '#fff2a0', om: 'Et lyn som hopper fra fiende til fiende.' },
    steinham:  { navn: 'Steinham', niva: 45, rune: 'jernrune', vent: 40, xp: 90, farge: '#b8b0a8', om: 'Huden blir til stein. Du tåler mye mer i 15 sekunder.' },
};
export const FORMLENE = Object.keys(FORMLER) as Formel[];
/** Så lenge varer isen og taket, og så lenge er du stein. Sekunder. */
export const ISTID = 25,
    GREPTID = 30,
    TAUTID = 45,
    STEINTID = 15;
/** Så mye av hvert slag som når deg når huden er stein. */
export const STEINVERN = 0.4;
/** Lynet hopper til så mange, og så langt hver gang. */
export const LYNHOPP = 6,
    LYNLANGT = 9;

export const kanTrolle = (s: Pick<Spiller, 'gjort'>) => !!s.gjort.svartbok;
export const kanFormel = (s: Spiller, f: Formel) =>
    kanTrolle(s) && niva(s, 'trolldom') >= FORMLER[f].niva;
export const harRuna = (s: Spiller, f: Formel) => {
    const r = FORMLER[f].rune;
    return !r || antall(s.sekk, r) > 0;
};
/** Et vanlig slag med trolldom. Den følger det beste våpenet du har, så den duger hele veien. */
export const trollkraft = (s: Spiller) => {
    const u = s.utstyr;
    return (
        Math.max(6, skadeAv(u.vaapen), skuddAv({ bue: u.bue }), tohandAv(u.tohand) * 0.7) *
        (1 + (niva(s, 'trolldom') - 1) * 0.01)
    );
};

/* ---------- linja ---------- */
/** De frie rutene på linja, rute 5, 6 og 7. */
export const FRIE = 3;
export type Linje = (Formel | null)[];
const erFormel = (f: unknown): f is Formel => typeof f === 'string' && Object.hasOwn(FORMLER, f);
/** Det som ligger i de frie rutene. Det du ikke kan, vises aldri. */
export const linja = (s: Spiller): Linje =>
    Array.from({ length: FRIE }, (_, i) => {
        const f = s.linje?.[i];
        return erFormel(f) && kanFormel(s, f) ? f : null;
    });
/** Legger en formel i en rute. Lå den i en annen, bytter de plass. */
export const leggI = (s: Spiller, rute: number, f: Formel | null) => {
    const l = linja(s),
        for_ = f ? l.indexOf(f) : -1;
    if (for_ >= 0) l[for_] = l[rute];
    l[rute] = f;
    s.linje = l;
};
/** En ny formel legger seg i den første tomme ruta. */
export const nyFormel = (s: Spiller, f: Formel) => {
    const l = linja(s),
        i = l.indexOf(null);
    if (i >= 0 && !l.includes(f)) leggI(s, i, f);
};
/** Krukka på knappen: den du har valgt, eller den første du har når den er brukt opp. */
export const krukka = (s: Pick<Spiller, 'sekk' | 'gjort'>): Krukke | null => {
    const valgt = KRUKKER[(s.gjort.krukkevalg ?? 1) - 1];
    return valgt && antall(s.sekk, valgt)
        ? valgt
        : (KRUKKER.find((k) => antall(s.sekk, k) > 0) ?? null);
};
export const velgKrukke = (s: Pick<Spiller, 'gjort'>, k: Krukke) =>
    (s.gjort.krukkevalg = KRUKKER.indexOf(k) + 1);
/** Det du kan velge mellom i menyen over en rute. */
export const rutevalg = (s: Spiller, m: 'krukke' | number): (Krukke | Formel | 'tom')[] =>
    m === 'krukke'
        ? KRUKKER.filter((k) => antall(s.sekk, k) > 0)
        : [
              ...FORMLENE.filter((f) => kanFormel(s, f)),
              ...(linja(s)[m - 5] ? (['tom'] as const) : []),
          ];
/** Så lang tid bruker gnisten på hver meter. Sekunder. */
export const GNISTFART = 0.045;
