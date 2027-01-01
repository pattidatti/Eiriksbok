// Klatreveiene: bergnåler med tak i steinen og noe å hente på toppen. Jo høyere nåla er, jo mer pust trengs det,
// så nivået i Klatre bestemmer hva du når uten at noen trenger å si det.

import { veiVed, bakke } from './kart';
import type { Tingen } from './ting';

export type Klatrevei = {
    id: string;
    x: number;
    z: number;
    /** Høyden fra bakken til toppen. */
    h: number;
    /** Det som ligger på toppen, og om det kommer tilbake neste dag. */
    slag: 'urter' | 'malm' | 'kiste';
    ting: [Tingen, number][];
    kobber: number;
    daglig: boolean;
    /** XP i Klatre første gang du kommer opp. */
    xp: number;
    knapp: string;
};
/** Radien på nåla. */
export const NAALR = 3.6;

// prettier-ignore
export const KLATREVEIER: Klatrevei[] = [
    { id: 'kv1', x: -50, z: -134, h: 11, slag: 'urter', ting: [['urt', 6]], kobber: 0, daglig: true, xp: 40, knapp: 'Plukk urtene' },
    { id: 'kv2', x: 1544, z: -250, h: 28, slag: 'malm', ting: [['kobbermalm', 6], ['jern', 2]], kobber: 0, daglig: true, xp: 90, knapp: 'Bryt løs malmen' },
    { id: 'kv3', x: -1246, z: 602, h: 44, slag: 'kiste', ting: [['edelstein', 2], ['barre', 2]], kobber: 60, daglig: false, xp: 180, knapp: 'Åpne kista' },
];

/** Tauet fanger deg: rundt en klatrevei slår du deg ikke når du mister taket. */
export const vedKlatrevei = (x: number, z: number) =>
    KLATREVEIER.find((k) => Math.hypot(k.x - x, k.z - z) < NAALR + 5) ?? null;

/** Retningen fra nåla mot veien. Der sitter takene, så de synes for den som går forbi. */
export const framsida = (k: Klatrevei) => {
    let best = 1e9,
        a = 0;
    for (let i = 0; i < 24; i++) {
        const v = (i / 24) * Math.PI * 2,
            d = veiVed(k.x + Math.sin(v) * 14, k.z + Math.cos(v) * 14).d;
        if (d < best) {
            best = d;
            a = v;
        }
    }
    return a;
};
export const fot = (k: Klatrevei) => bakke(k.x, k.z);
