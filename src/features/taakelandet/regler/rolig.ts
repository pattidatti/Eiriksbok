// Den første dagen på fastlandet er det nok nytt fra før. Da holder verden igjen det som ikke haster: steder du
// går forbi, nyheter fra byene, rever og fremmede på veien. Ingenting blir borte. Det venter til neste morgen.

import type { Spiller } from './spiller';

/** Er eleven så ny på fastlandet at det bare skal skje én ny ting om gangen? */
export const nykommer = (s: Pick<Spiller, 'gjort'>) =>
    !!s.gjort.iland &&
    !s.gjort.sovet &&
    // Den som aldri legger seg, får resten av verden likevel.
    (s.gjort.dager ?? 0) < 2;
