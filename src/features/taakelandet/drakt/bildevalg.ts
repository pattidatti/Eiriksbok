// Hvilket bilde et mål eller en prøve har: en ting, en ferdighet, et skilt i byen, eller et tegn.

import { FERDIKON } from '../brukspill';
import type { Ferdighet } from '../regler/ting';
import { skiltadresse } from './skilttegn';
import type { Tegnet } from './tegn';

export const TEGN: Record<string, Tegnet> = {
    'tegn:mynt': 'mynt',
    'tegn:hule': 'finn',
    'tegn:verden': 'kart',
    'tegn:folk': 'folk',
    'tegn:rang': 'flagg',
    'tegn:laas': 'laas',
};
/** Adressen til bildet, eller ingenting når det er et tegn. */
export const bildeAv = (ikon: Record<string, string>, navn: string) =>
    navn.startsWith('ferdighet:')
        ? ikon[FERDIKON[navn.slice(10) as Ferdighet]]
        : (skiltadresse(navn) ?? (TEGN[navn] ? undefined : ikon[navn]));
