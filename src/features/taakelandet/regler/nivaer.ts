// Nivået på fiendene ute i landet. Det følger bare av stedet, så alle ser det samme tallet på den samme ulven.

import { LAND, landsdel, veiVed, type Land } from './kart';
import { jevn, klem } from './tall';

/** Hvor langt fra byen landet begynner og slutter, i meter. */
const STREKK: Record<Land, [number, number]> = {
    dal: [260, 1950],
    kyst: [1700, 3300],
    fjell: [1500, 3350],
    skog: [2300, 5200],
    ild: [2500, 5500],
    taake: [5400, 6900],
};
/** Lavest nær byen og veien, og høyest lengst ute. Til havs er det som i Dalen. */
export const nivaVed = (x: number, z: number) => {
    const her = landsdel(x, z),
        land = !her || her === 'hav' ? 'dal' : her,
        [naer, fjern] = STREKK[land],
        { fra, til } = LAND[land],
        ut = klem((Math.hypot(x, z) - naer) / (fjern - naer), 0, 1),
        // Langs veien er det folk og lys, og de sterkeste holder seg unna.
        vei = 0.65 + 0.35 * jevn(veiVed(x, z).d, 25, 150);
    return Math.round(fra + (til - fra) * ut * vei);
};
/** «Nivå 10 til 30», slik det står på kartet og når du kommer inn i landet. */
export const nivaene = (land: Land) => `Nivå ${LAND[land].fra} til ${LAND[land].til}`;
