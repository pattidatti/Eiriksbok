// Det som er felles for historiene i Åsene og ved Elva. Et oppdrag er en rekke skritt, og tallet i `sp.gjort` er
// hvor mange av dem du har tatt. Oppdragsboka, pila og oppskriftene leser alt fra den samme rekka.
// Rene regler uten grafikk. Det du ser og gjør, står i hendelser/fortelling.ts.

import { STED } from './kart';
import type { Replikk } from './krims';
import type { Spiller } from './spiller';
import { klem } from './tall';

export type P = { x: number; z: number };
/** Et punkt i meter fra midten av en base: x mot øst og z mot sør. */
export const fraBasen =
    (i: number) =>
    (x: number, z: number): P => ({ x: STED[i].x + x, z: STED[i].z + z });

export type Skritt = {
    /** Teksten i boka når det er gjort, og før. */
    gjort: string;
    skal: string;
    raad?: string;
};
export type Oppdrag = {
    tittel: string;
    /** Det boka kaller det før du har begynt. */
    foer: [tittel: string, hvor: string];
    /** Hvem som satte deg i gang. */
    start: string;
    ikon: string;
    skritt: Skritt[];
    sagt: readonly Replikk[];
    kobber: number;
    /** Kan det begynne? */
    kan: (s: Eier) => boolean;
};
export type Eier = Pick<Spiller, 'gjort'>;
/** Alt som skjer på ett sted. `id` er det nøklene i `gjort` begynner med. */
export type Bok<O extends string = string> = {
    id: string;
    /** Nummeret i `STED`. */
    base: number;
    navn: string;
    /** Siden i oppdragsboka den står på, når den ikke har sin egen. */
    gruppe?: string;
    oppdrag: Record<O, Oppdrag>;
};
export const trinnet = (s: Eier, b: Bok, o: string) => s.gjort[`${b.id}:${o}`] ?? 0;
export const siste = (b: Bok, o: string) => b.oppdrag[o].skritt.length;
export const erFerdig = (s: Eier, b: Bok, o: string) => trinnet(s, b, o) >= siste(b, o);
export const iGang = (s: Eier, b: Bok, o: string) => trinnet(s, b, o) > 0 && !erFerdig(s, b, o);
/** Går videre til skritt nummer `til`. Den som alt er forbi, går aldri tilbake. */
export const videre = (s: Eier, b: Bok, o: string, til: number) => {
    if (trinnet(s, b, o) >= til) return false;
    s.gjort[`${b.id}:${o}`] = til;
    return true;
};
export const ferdige = (s: Eier, b: Bok) =>
    Object.keys(b.oppdrag).filter((o) => erFerdig(s, b, o)).length;

/** Er punktet nærmere enn `r` fra linja gjennom punktene? */
export const naerLinja = (l: readonly P[], x: number, z: number, r: number) =>
    l.some((a, i) => {
        const b = l[i + 1];
        if (!b) return false;
        const dx = b.x - a.x,
            dz = b.z - a.z,
            u = klem(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
        return Math.hypot(a.x + dx * u - x, a.z + dz * u - z) < r;
    });

/** Så mye av styrken fiendene i en historie har igjen når du har tapt mot dem `n` ganger. */
export const lettere = (n = 0) => 0.82 ** Math.min(n, 4);

/* ---------- den som sliter ---------- */
/** Hvert fall teller tolv, og hvert monster du slår, tar bort én. Mer enn fire fall husker vi ikke. */
const FALLET = 12,
    MEST = 4 * FALLET;
type Husker = { gjort: Record<string, number> };
export const falt = ({ gjort }: Husker) =>
    (gjort.motgang = Math.min(MEST, (gjort.motgang ?? 0) + FALLET));
export const slo = ({ gjort }: Husker) => {
    if (gjort.motgang) gjort.motgang--;
};
/** Så mye av hvert slag som når deg. Den som ikke faller, merker aldri noe til det. */
export const mildere = ({ gjort }: Husker) => 0.84 ** ((gjort.motgang ?? 0) / FALLET);
