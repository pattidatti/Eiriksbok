// Eleven stiger i gradene. Hver øvelse gir én stjerne, hvert slag opptil tre.

import { SKOLEN } from './skolen';
import { SLAG } from './slagene';
import type { Stjerner } from './lagring';

const MEST = SKOLEN.length + SLAG.length * 3;

/** [stjerner som trengs, graden] */
export const GRADER: [number, string][] = [
    [0, 'Rekrutt'],
    [3, 'Visekorporal'],
    [6, 'Korporal'],
    [9, 'Sersjant'],
    [SKOLEN.length, 'Løytnant'],
    [14, 'Kaptein'],
    [17, 'Major'],
    [20, 'Oberst'],
    [23, 'General'],
    [MEST, 'Feltherre'],
];

export const antallStjerner = (s: Stjerner) =>
    SKOLEN.reduce((sum, l) => sum + (s[`skole-${l.id}`] ? 1 : 0), 0) +
    SLAG.reduce((sum, d) => sum + (s[d.id] ?? 0), 0);

export const gradFor = (s: Stjerner) => {
    const har = antallStjerner(s);
    const nr = GRADER.map(([trengs]) => har >= trengs).lastIndexOf(true);
    return { nr, navn: GRADER[nr][1], har, neste: GRADER[nr + 1]?.[0] };
};
