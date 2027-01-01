// Eleven kler seg: valgene som gjelder nå, og et kast med terningen.

import { useState } from 'react';
import { ETTERNAVN, FORNAVN } from './regler/navn';
import { DELER, FARGER, FRISYRER, pakkUtseende, type Valg } from './regler/utseende';
import { valgNaa } from './scene/figur';
import type { Spill } from './spill';

const tall = (n: number) => Math.floor(Math.random() * n);
/** Alt utenom kappa, trukket med terningen. */
export const tilfeldigeKlaer = () => {
    const ny: Partial<Valg> = {};
    // Kappa har du tjent, så den får du ha i fred.
    for (const d of DELER)
        if (d === 'hode') ny.hode = tall(FRISYRER.length);
        else if (d !== 'kappe') ny[d] = tall(FARGER[d].length);
    return ny;
};
export const useKlaer = (s: Spill) => {
    const [v, settV] = useState(() => valgNaa(s.sp.utseende)),
        bytt = (d: Partial<Valg>) => {
            const ny = { ...valgNaa(s.sp.utseende), ...d };
            settV(ny);
            s.kle(pakkUtseende(ny));
        },
        tilfeldig = () => bytt(tilfeldigeKlaer());
    return { v, bytt, tilfeldig };
};
export const tilfeldigNavn = () =>
    `${FORNAVN[tall(FORNAVN.length)]} ${ETTERNAVN[tall(ETTERNAVN.length)]}`;
