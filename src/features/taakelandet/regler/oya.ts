// Øya der alle begynner: hvor den ligger, hvilken form den har, og hvor alt på den står.
// Ingenting vokser av seg selv her, for landet vet ikke om øya. Alt står akkurat der det er satt.

import type { Vekst } from './natur';

/** Midten av øya, ute i havet sør for Kysten. */
export const OYA = { x: -1500, z: 3420, r: 170 };
/** Stranda der en ny elev våkner. */
export const START = { x: OYA.x, z: OYA.z + 112, bredde: 9 };
/** Der båten legger til på fastlandet: på brygga i elva, rett utenfor byen. Eleven ser opp mot land. */
export const BRYGGA = { x: -203.8, z: 4.4, r: 1.42 };
/** Alt som vokser og ligger på øya: slag, plass og størrelse. */
export const OYTING: [Vekst, number, number, number][] = [
    ['pinne', START.x - 4, START.z - 6, 1],
    ['pinne', START.x + 3, START.z - 9, 1],
    ['pinne', START.x + 6, START.z - 4, 1],
    ['pinne', START.x - 7, START.z - 11, 1],
    ['smaastein', START.x + 1, START.z - 12, 1],
    ['smaastein', START.x - 2, START.z - 14, 1],
];
/** Hvor de andre tingene og folkene på øya står. Målene peker hit med «oy:navnet». */
export const OYSTED: Record<string, { x: number; z: number; y?: number }> = {
    tora: { x: START.x, z: START.z - 16 },
    /** Der du våkner hvis du faller på øya. */
    vaakne: { x: OYA.x, z: OYA.z + 20 },
};
/** Høyden på øya, eller null når punktet ikke er på den. */
export const oyhoyde = (x: number, z: number): number | null => {
    const d = Math.hypot(x - OYA.x, z - OYA.z) / OYA.r;
    return d > 1 ? null : 9 * (1 - d * d) - 4;
};
