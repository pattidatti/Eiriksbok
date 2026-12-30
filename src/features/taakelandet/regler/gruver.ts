// Gruvene. I hver av dem står steinene i en ring, så du kan hakke deg rundt: når du er framme ved den
// første igjen, er den tilbake. Hver gruve ligger ved den basen der du trenger malmen, se VERDENSPLAN.md, del 3. De ligger fast, så alle finner dem på samme sted. Samme kode i spillet
// og på tjeneren.

import { KNAUSEN } from './malm';
import type { Vekst } from './natur';
import { rutetall } from './tall';

export type Gruve = {
    id: string;
    navn: string;
    /** Hvor den er, sagt slik at du finner den. */
    hvor: string;
    x: number;
    z: number;
    /** Retningen til veien. Der er ringen åpen. */
    vend: number;
    /** Det du kommer for, og nivået i Grave det krever. */
    malm: Vekst;
    niva: number;
    /** Steinene i ringen, i rekkefølge. Den ved vestporten er lagt ut for hånd, se malm.ts. */
    ring: Vekst[];
};
/** Så langt ut går den tråkkede bakken, og det som hører til gruva. */
export const GRUVERAD = 15;
const INGEN: Vekst[] = [];
// prettier-ignore
export const GRUVER: Gruve[] = [
    { id: 'kobber', navn: 'Kobbergruva', hvor: 'rett utenfor vestporten', ...KNAUSEN, vend: 5.1, malm: 'kobber', niva: 1, ring: INGEN },
    { id: 'jern', navn: 'Jerngruva', hvor: 'ved Passet på Fjellet', x: -94, z: -1540, vend: 2.95, malm: 'jern', niva: 12,
        ring: ['jern', 'jern', 'kobber', 'jern', 'jern', 'stein', 'jern', 'jern', 'kobber', 'jern', 'jern'] },
    { id: 'glo', navn: 'Glogruva', hvor: 'ved Askeveien i Ildlandet', x: 2899, z: -170, vend: 2.8, malm: 'varmestein', niva: 24,
        ring: ['varmestein', 'varmestein', 'jern', 'varmestein', 'varmestein', 'jern', 'varmestein', 'varmestein', 'jern', 'varmestein', 'varmestein'] },
    { id: 'stjerne', navn: 'Stjernegruva', hvor: 'ved Sørtåka', x: 5772, z: 2532, vend: 2.85, malm: 'stjernemalm', niva: 32,
        ring: ['stjernemalm', 'stjernemalm', 'jern', 'stjernemalm', 'stjernemalm', 'edelstein', 'stjernemalm', 'stjernemalm', 'jern', 'stjernemalm', 'stjernemalm'] },
    { id: 'edelstein', navn: 'Edelsteingruva', hvor: 'ved Glohavna i Ildlandet', x: 4530, z: 480, vend: 2.55, malm: 'edelstein', niva: 40,
        ring: ['edelstein', 'edelstein', 'jern', 'edelstein', 'jern', 'edelstein', 'edelstein', 'jern', 'edelstein', 'jern', 'edelstein'] },
    { id: 'frost', navn: 'Frostgruva', hvor: 'ved Isen på Fjellet', x: 1814, z: -2620, vend: 0.29, malm: 'is', niva: 8,
        ring: ['is', 'is', 'jern', 'is', 'edelstein', 'is', 'jern', 'is', 'edelstein', 'is', 'is'] },
];
const RING = 7.6;
/** Alt som står i gruvene: hva det er, hvor, og hvor stort. */
export const GRUVETING: [Vekst, number, number, number][] = GRUVER.flatMap((g, k) => [
    ...g.ring.map((slag, i): [Vekst, number, number, number] => {
        // Åpningen mot veien er en stein bred.
        const v = g.vend + ((i + 1) / (g.ring.length + 1)) * Math.PI * 2,
            d = RING + (rutetall(i, k, 311) - 0.5) * 2.4;
        return [
            slag,
            g.x + Math.sin(v) * d,
            g.z + Math.cos(v) * d,
            0.95 + rutetall(i, k, 312) * 0.25,
        ];
    }),
    // Ryggen av store steiner bak, så du kjenner igjen stedet på avstand.
    ...(g.ring.length ? [-0.95, -0.5, 0, 0.5, 0.95] : []).map(
        (a, i): [Vekst, number, number, number] => {
            const v = g.vend + Math.PI + a,
                d = 13.2 + (i % 2) * 0.8;
            return [
                'blokk',
                g.x + Math.sin(v) * d,
                g.z + Math.cos(v) * d,
                1.35 + rutetall(i, k, 313) * 0.75,
            ];
        }
    ),
]);
/** Gruva du er i eller nær, `d` meter fra midten eller mindre. */
export const gruveVed = (x: number, z: number, d: number) => {
    for (const g of GRUVER)
        if (Math.abs(g.x - x) < d && Math.abs(g.z - z) < d && Math.hypot(g.x - x, g.z - z) < d)
            return g;
    return null;
};
/** Der det er mest av en slags malm. */
export const gruveMed = (malm: string) => GRUVER.find((g) => g.malm === malm) ?? null;
