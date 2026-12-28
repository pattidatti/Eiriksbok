// Hvor fort klokka kan gå uten at eleven går glipp av noe.

import { kampklar, type Slag } from './sim';
import { avstand, klem } from './terreng';

const NAER = 230;
const LANGT = 360;
const MEST = 2.6;
/** På skolen er alt avgjort når ordrene er gitt. Da spoler vi gjennom kampen. */
const SKOLEKAMP = 4;
const LANG_SKOLEKAMP = 14;

/** 1 når noe skjer, og opptil MEST mens folk bare går og fienden er langt unna. */
export const tempo = (slag: Slag): number => {
    const klare = slag.enheter.filter(kampklar);
    if (!klare.some((e) => e.tilstand === 'marsj')) return 1;
    if (klare.some((e) => e.tilstand === 'kamp') || slag.pilskurer.length) return 1;
    let naermest = Infinity;
    for (const a of klare)
        for (const b of klare) if (a.side < b.side) naermest = Math.min(naermest, avstand(a, b));
    return 1 + (MEST - 1) * klem((naermest - NAER) / (LANGT - NAER), 0, 1);
};

/** Det samme for øvelsene, der eleven bare skal se hva som skjer. */
export const skoletempo = (slag: Slag, lang = false): number => {
    const mine = slag.enheter.filter((e) => e.side === 0);
    if (mine.some((e) => e.tilstand === 'kamp'))
        return lang && mine.every((e) => e.tilstand !== 'klar') ? LANG_SKOLEKAMP : SKOLEKAMP;
    const skjerNoe = slag.pilskurer.length > 0 || slag.enheter.some((e) => e.tilstand === 'marsj');
    return skjerNoe ? MEST : 1;
};
