// Bildet av en prøve eller et mål. Hvilket det er, står i bildevalg.ts.

import { TEGN, bildeAv } from './bildevalg';
import { Tegn } from './tegn';

export const Provebilde = ({ ikon, navn }: { ikon: Record<string, string>; navn: string }) => {
    const bilde = bildeAv(ikon, navn);
    return bilde ? (
        <img src={bilde} alt="" draggable={false} />
    ) : (
        <Tegn n={TEGN[navn] ?? 'flagg'} />
    );
};
