// Eleven stiger i gradene. Hver øvelse gir én stjerne, hvert slag opptil tre.

import { SKOLEN } from './ovelser';
import { SLAG } from './slagene';
import type { Stjerner } from './lagring';

const MEST = SKOLEN.length + SLAG.length * 3;

/** [stjerner som trengs, graden]. Hvert kapittel på skolen gir en ny grad. */
export const GRADER: [number, string][] = [
    [0, 'Rekrutt'],
    [6, 'Visekorporal'],
    [12, 'Korporal'],
    [18, 'Sersjant'],
    [24, 'Løytnant'],
    [SKOLEN.length, 'Kaptein'],
    [34, 'Major'],
    [38, 'Oberst'],
    [42, 'General'],
    [MEST, 'Feltherre'],
];

export const antallStjerner = (s: Stjerner) =>
    SKOLEN.reduce((sum, l) => sum + (s[l.id] ? 1 : 0), 0) +
    SLAG.reduce((sum, d) => sum + (s[d.id] ?? 0), 0);

export const gradFor = (s: Stjerner) => {
    const har = antallStjerner(s);
    const nr = GRADER.map(([trengs]) => har >= trengs).lastIndexOf(true);
    return { nr, navn: GRADER[nr][1], har, neste: GRADER[nr + 1]?.[0] };
};
