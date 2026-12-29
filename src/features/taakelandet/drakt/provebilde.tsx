// Bildet av en prøve eller et mål: en ting, et skilt i byen, eller et tegn når det ikke er en ting.

import { FERDIKON } from '../brukspill';
import type { Ferdighet } from '../regler/ting';
import { skiltadresse } from './skilttegn';
import { Tegn, type Tegnet } from './tegn';

const TEGN: Record<string, Tegnet> = {
    'tegn:mynt': 'mynt',
    'tegn:hule': 'finn',
    'tegn:verden': 'kart',
    'tegn:folk': 'folk',
    'tegn:rang': 'flagg',
};
/** Adressen til bildet, eller ingenting når det er et tegn. */
export const bildeAv = (ikon: Record<string, string>, navn: string) =>
    navn.startsWith('ferdighet:')
        ? ikon[FERDIKON[navn.slice(10) as Ferdighet]]
        : (skiltadresse(navn) ?? (TEGN[navn] ? undefined : ikon[navn]));
export const Provebilde = ({ ikon, navn }: { ikon: Record<string, string>; navn: string }) => {
    const bilde = bildeAv(ikon, navn);
    return bilde ? (
        <img src={bilde} alt="" draggable={false} />
    ) : (
        <Tegn n={TEGN[navn] ?? 'flagg'} />
    );
};
