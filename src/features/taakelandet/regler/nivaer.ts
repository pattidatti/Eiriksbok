// Nivået på fiendene ute i landet. Det følger bare av stedet, så alle ser det samme tallet på den samme ulven.

import { BASER, REISEN } from './baser';
import { BYRADIUS, LAND, STED, landsdel, veiVed, type Land } from './kart';
import { festningNaer } from './festninger';
import { bland, jevn } from './tall';

/** Så langt fra basen er fiendene på det laveste, og så langt ute er de på det høyeste, i meter. */
const NAERT = 130,
    LANGT = 1050;
/** Basene i hvert land. Byen hører til i Dalen. */
const ILAND = Object.fromEntries(
    (Object.keys(LAND) as Land[]).map((l) => [
        l,
        REISEN.filter((b) => STED[b.i].land === l || (l === 'dal' && !b.i)).map((b) => b.i),
    ])
) as Record<Land, number[]>;
/** Hvor langt det er til den nærmeste basen i et annet land som har lavere nivå enn base nummer `i`. */
const LAVERE = BASER.map((b) =>
    BASER.filter(
        (q) =>
            q.fra < b.fra && STED[q.i].land !== STED[b.i].land && (q.i || STED[b.i].land !== 'dal')
    ).map((q) => STED[q.i])
);
const fraLavere = (i: number, x: number, z: number) =>
    LAVERE[i].reduce((d, s) => Math.min(d, Math.hypot(s.x - x, s.z - z)), 1e5);
/**
 * Lavest ved basen og langs veien, og høyest langt ute. Mellom to baser i det samme landet går nivået jevnt over.
 * Mellom to land er det en tydelig grense. Til havs er det som i Dalen.
 */
export const nivaVed = (x: number, z: number) => {
    const her = landsdel(x, z),
        land = !her || her === 'hav' ? 'dal' : her,
        // Langs veien er det folk og lys, og de sterkeste holder seg unna.
        vei = 0.65 + 0.35 * jevn(veiVed(x, z).d, 25, 150);
    let sum = 0,
        vekt = 0;
    for (const i of ILAND[land]) {
        const { fra, til } = BASER[i],
            d = Math.max(1, Math.hypot(STED[i].x - x, STED[i].z - z)),
            // Mot et land med lavere nivå er de svakest. Der kommer du inn for første gang.
            forbi = fraLavere(i, x, z),
            ut = jevn(d, i ? NAERT : BYRADIUS + 60, LANGT) * vei * jevn(forbi - d, -200, 600),
            // Den nærmeste bestemmer nesten alt.
            v = 1 / d ** 5;
        sum += (fra + (til - fra) * ut) * v;
        vekt += v;
    }
    // Rundt en festning er de nesten like sterke som de som bor i den.
    const borg = festningNaer(x, z, 450);
    if (borg)
        return Math.round(
            bland(borg.niva - 2, sum / vekt, jevn(Math.hypot(borg.x - x, borg.z - z), 110, 450))
        );
    return Math.round(sum / vekt);
};
/** «Nivå 13 til 30», slik det står på kartet og når du kommer inn i landet. */
export const nivaene = (land: Land) => `Nivå ${LAND[land].fra} til ${LAND[land].til}`;
