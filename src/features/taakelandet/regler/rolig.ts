// Den første dagen på fastlandet er det nok nytt fra før. Da holder verden igjen det som ikke haster: steder du
// går forbi, nyheter fra byene, rever og fremmede på veien. Ingenting blir borte. Det venter til neste morgen.

import { paaOya, type Spiller } from './spiller';

/** Sola venter ikke lenger enn dette, i sekunder. Den som bare vil gå rundt, får natt til slutt. */
const LENGST = 40 * 60;
/**
 * Hvor fort sola går. Den første dagen er lang: den er ikke over før du har fått deg et sted å bo, samme hvor
 * lenge du ser deg om. `holdt` er hvor lenge sola alt har ventet på deg.
 */
export const solfart = (s: Pick<Spiller, 'gjort'>, klokke: number, holdt: number) => {
    const g = s.gjort;
    // På øya er det historien som flytter sola.
    if (paaOya(s) || !nykommer(s) || g.baal || g.storforbi || holdt > LENGST || klokke < 5.5)
        return 1;
    // Midt på ettermiddagen står den stille til du har valgt et sted, og så venter kvelden på teltet.
    const stans = g.teig ? 17 : 15.5;
    return klokke > 19 ? 1 : klokke >= stans ? 0 : 0.4;
};
/** Er eleven på øya, eller så ny på fastlandet at det bare skal skje én ny ting om gangen? */
export const nykommer = (s: Pick<Spiller, 'gjort'>) =>
    paaOya(s) ||
    (!s.gjort.sovet &&
        // Den som aldri legger seg, får resten av verden likevel.
        (s.gjort.dager ?? 0) < 2);
