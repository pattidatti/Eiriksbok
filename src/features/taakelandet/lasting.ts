// Hvor langt spillet har kommet i å bygge landet. Sida med trollet og knappen i boka viser det,
// så eleven ser at noe skjer, og hvor lenge det er igjen.

import { useSyncExternalStore } from 'react';

/** `del` er det som er gjort. `mot` er hvor langt denne biten rekker: dit kryper streken mens maskinen er opptatt. */
export type Lasting = { del: number; hva: string; mot: number };
// Det første strekket er verden som blir til. Da står siden stille, så streken må vite målet på forhånd.
const START: Lasting = { del: 0, hva: 'Åpner boka', mot: 0.1 };
let naa = START;
const lyttere = new Set<() => void>();

/** `del` går fra 0 til 1 og går aldri bakover. */
export const meldLasting = (del: number, hva = naa.hva, mot = naa.mot) => {
    del = Math.min(1, Math.max(naa.del, del));
    mot = Math.min(1, Math.max(naa.mot, mot, del));
    if (del === naa.del && hva === naa.hva && mot === naa.mot) return;
    naa = { del, hva, mot };
    lyttere.forEach((f) => f());
};
/** Før et nytt spill bygges. */
export const nullstillLasting = () => {
    naa = START;
    lyttere.forEach((f) => f());
};
const lytt = (f: () => void) => {
    lyttere.add(f);
    return () => void lyttere.delete(f);
};
export const useLasting = () => useSyncExternalStore(lytt, () => naa);
