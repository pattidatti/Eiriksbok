// Rangen din: hvor langt du er kommet hos mestrene i byen. Den står ved navnet ditt, så alle ser den.

import type { Spiller } from './spiller';

export type Rang = { navn: string; prover: number };
/** `prover` er hvor mange prøver du må ha klart for å få rangen. */
export const RANGER: Rang[] = [
    { navn: 'Nykommer', prover: 0 },
    { navn: 'Lærling', prover: 1 },
    { navn: 'Svenn', prover: 6 },
    { navn: 'Fagsvenn', prover: 15 },
    { navn: 'Mester', prover: 28 },
    { navn: 'Stormester', prover: 45 },
];
/** Tallet på rangen, 0-5. Det er det tallet de andre får vite. */
export const rangen = (s: Pick<Spiller, 'gjort'>) =>
    RANGER.reduce((a, q, i) => ((s.gjort.prove ?? 0) >= q.prover ? i : a), 0);
