// Bytte mellom to elever. Alt her er rene regler, og spillet og tjeneren bruker de samme.
//
// Slik kan ingen miste eller doble noe, heller ikke når nettet ryker midt i et bytte:
//   1. Når du godtar, tas det du gir ut av sekken og låses (`laas`). Låsen har nummeret til akkurat dette budet.
//   2. Tjeneren gjør byttet for begge i samme lagring, og husker utfallet.
//   3. Låsen åpnes bare av et svar fra tjeneren: enten er byttet gjort (`fullfor`), eller så ble det ikke noe av
//      (`losne`). Er du borte når det skjer, spør spillet på nytt når du er tilbake.

import type { Spiller } from './spiller';
import { TING, antall, legg, ta, type Sekk, type Tingen } from './ting';

export type Bunke = { t: Tingen; n: number };
/** Det du har låst i et bytte. */
export type Laas = { id: number; gir: Bunke[]; penger: number };
export type Utfall = { id: number; faar: Bunke[]; penger: number };
/** Så mange slags ting kan du legge fram på en gang. */
export const BUDPLASSER = 8;
/** Så mange av én ting kan ligge i ett bud: tjue bunker. */
export const budmaks = (t: Tingen) => TING[t].stabel * 20;
/** Låser fra Handelshallen har nummer under null, så de aldri blandes med et bytte mellom to elever. */
export const erHallaas = (b: Laas | undefined) => !!b && b.id < 0;

/** Ting du bare har én av, hører til et oppdrag. Dem må du ha selv. */
export const kanByttes = (t: Tingen) => TING[t].stabel > 1;
export const gyldigBud = (l: unknown, penger: unknown): l is Bunke[] =>
    Array.isArray(l) &&
    l.length <= BUDPLASSER &&
    l.every(
        (p: Bunke | null) =>
            !!p &&
            Object.hasOwn(TING, p.t) &&
            kanByttes(p.t) &&
            Number.isInteger(p.n) &&
            p.n > 0 &&
            p.n <= budmaks(p.t)
    ) &&
    new Set(l.map((p: Bunke) => p.t)).size === l.length &&
    Number.isInteger(penger) &&
    (penger as number) >= 0 &&
    (penger as number) <= 1e6;
export const gyldigLaas = (b: unknown) => {
    if (b === undefined) return true;
    const q = b as Laas | null;
    return !!q && Number.isFinite(q.id) && gyldigBud(q.gir, q.penger);
};
export const sammeBud = (a: Bunke[], b: Bunke[]) =>
    a.length === b.length && a.every((p, i) => p.t === b[i].t && p.n === b[i].n);

/** Legger i sekken, og i banken når den er full. Gir tilbake det det ikke var plass til, i bunker. */
export const leggTrygt = (s: Spiller, l: Bunke[]): Bunke[] =>
    l.flatMap(({ t, n }) => {
        const rest = legg(s.bank, t, legg(s.sekk, t, n)),
            { stabel } = TING[t];
        return Array.from({ length: Math.ceil(rest / stabel) }, (_, i) => ({
            t,
            n: Math.min(stabel, rest - i * stabel),
        }));
    });
export const harDet = (s: Spiller, gir: Bunke[], penger: number) =>
    s.penger >= penger && gir.every((p) => antall(s.sekk, p.t) >= p.n);
/** Er det plass i sekken til det du får, når det du gir, er ute av den? Med `bank` teller den også. */
export const harPlass = (s: Spiller, gir: Bunke[], faar: Bunke[], medBank = false) => {
    const sekk: Sekk = s.sekk.map((p) => (p ? { ...p } : null));
    const bank: Sekk = medBank ? s.bank.map((p) => (p ? { ...p } : null)) : [];
    for (const p of gir) ta(sekk, p.t, p.n);
    return faar.every((p) => !legg(bank, p.t, legg(sekk, p.t, p.n)));
};
export const laas = (s: Spiller, id: number, gir: Bunke[], penger: number) => {
    if (s.bytte || !harDet(s, gir, penger)) return false;
    for (const p of gir) ta(s.sekk, p.t, p.n);
    s.penger -= penger;
    s.bytte = { id, gir: gir.map((p) => ({ ...p })), penger };
    s.byttenr = (s.byttenr ?? 0) + 1;
    return true;
};
const aapne = (s: Spiller, l: Bunke[], penger: number) => {
    delete s.bytte;
    s.byttenr = (s.byttenr ?? 0) + 1;
    s.penger += penger;
    return leggTrygt(s, l);
};
/** Det ble ikke noe av. Du får tilbake ditt eget. Svarer med det det ikke var plass til. */
export const losne = (s: Spiller) => (s.bytte ? aapne(s, s.bytte.gir, s.bytte.penger) : []);
/** Byttet er gjort. Svaret er `null` når låsen hører til noe annet, og da skjer det ingenting. */
export const fullfor = (s: Spiller, u: Utfall) =>
    s.bytte?.id === u.id ? aapne(s, u.faar, u.penger) : null;
/**
 * Er denne kopien fra før det siste byttet? Da må den ikke brukes, ellers finnes tingene to steder. En kopi som
 * fortsatt er låst, er god nok, for den får svaret sitt av tjeneren.
 */
export const forGammel = (kopi: Spiller, naa: Spiller) =>
    (kopi.byttenr ?? 0) + (kopi.bytte ? 1 : 0) < (naa.byttenr ?? 0);
/** Omtrent hva det er verdt i byen. Da er det lettere å se om et bytte er rettferdig. */
export const verdt = (l: Bunke[], penger: number) =>
    penger + l.reduce((a, p) => a + TING[p.t].pris * p.n, 0);
