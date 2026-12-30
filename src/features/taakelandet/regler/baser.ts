// Basene: stedene eleven bor og jobber fra på vei gjennom landet. Rekkefølgen og nivåene er bestemt i
// docs/eventyrmarka/VERDENSPLAN.md, del 3. Småjobbene, monstrene, skyssen og kartet leser herfra. `baser.test.ts` passer
// på at hver base har det den skal ha.

import { BYRADIUS, STED } from './kart';
import type { Tingen } from './ting';

export type Base = {
    /** Nummeret i `STED`. */
    i: number;
    navn: string;
    /** «på Skogkanten», «i Havna». */
    paa: string;
    /** Nivåene på fiendene rundt basen. */
    fra: number;
    til: number;
    /** Det du henter her, og som folk der ber deg om. */
    varer: Tingen[];
    /** Har den ovn og smie? Det er én slik i hvert land, så elevene får bruk for hverandre. */
    verksted: boolean;
    /** Hvor du drar etterpå. Etter Tårnskogen velger du selv. */
    neste: number[];
};
// prettier-ignore
const RADER: [i: number, paa: string, fra: number, til: number, varer: Tingen[], neste: number[], verksted?: 1][] = [
    [0,  'i Byen',         1,  6,  ['leire', 'kobbermalm'],  [2], 1],
    [2,  'i Åsene',        5,  10, ['kobbermalm', 'skinn'],  [1]],
    [1,  'ved Elva',       9,  14, ['siv', 'urt'],           [3]],
    [3,  'på Skogkanten',  13, 18, ['silke', 'skinn'],       [4], 1],
    [4,  'i Tårnskogen',   17, 23, ['silke', 'urt'],         [5, 6]],
    [5,  'i Rotdypet',     22, 30, ['silke', 'skinn'],       [7]],
    [6,  'i Havna',        22, 30, ['fett', 'fisk'],         [7], 1],
    [7,  'på Revet',       29, 36, ['fett', 'fisk'],         [8]],
    [8,  'på Passet',      35, 45, ['jern', 'kobbermalm'],   [9], 1],
    [9,  'ved Fossen',     44, 52, ['jern', 'skinn'],        [10]],
    [10, 'på Isen',        51, 59, ['iskrystall', 'jern'],   [11]],
    [11, 'på Askeveien',   57, 65, ['varmestein', 'fett'],   [12], 1],
    [12, 'ved Krateret',   64, 72, ['varmestein', 'fett'],   [13]],
    [13, 'i Glohavna',     71, 79, ['varmestein', 'fett'],   [16]],
    [16, 'i Sørtåka',      78, 85, ['stjernemalm', 'silke'], [15], 1],
    [15, 'i Østtåka',      84, 90, ['stjernemalm', 'silke'], [14]],
    [14, 'i Nordtåka',     89, 95, ['stjernemalm', 'silke'], [17]],
    [17, 'i Vesttåka',     94, 99, ['stjernemalm', 'silke'], []],
];
/** Basene i den rekkefølgen du møter dem. */
export const REISEN: Base[] = RADER.map(([i, paa, fra, til, varer, neste, verksted]) => ({
    i,
    navn: STED[i].navn,
    paa,
    fra,
    til,
    varer,
    neste,
    verksted: !!verksted,
}));
/** De samme basene etter nummeret i `STED`. */
export const BASER: Base[] = [...REISEN].sort((a, b) => a.i - b.i);

/** Så langt fra midten står gjerdet rundt en base, i meter. */
export const BASERADIUS = 45;
/** Så mye land rundt en base holdes fritt for tomter. Der kommer grenda, og der ligger leirplassen. */
export const BASELAND = 170;
/** Basen du står i, eller -1. */
export const baseVed = (x: number, z: number, kant = 0) => {
    for (const s of STED)
        if (Math.hypot(s.x - x, s.z - z) < (s.i ? BASERADIUS : BYRADIUS) + kant) return s.i;
    return -1;
};
/** Så langt ut er bakken på plassen tråkket hard av alle som går der. */
export const PLASSEN = 18;
/** Hvor langt det er til midten av den nærmeste basen utenfor Byen. */
export const tilBasen = (x: number, z: number) => {
    let d = 1e18;
    for (const s of STED) if (s.i) d = Math.min(d, (s.x - x) ** 2 + (s.z - z) ** 2);
    return Math.sqrt(d);
};
/** Her får ingen monstre tak i deg. */
export const trygtHer = (x: number, z: number) => baseVed(x, z, 6) >= 0;
/** Den nærmeste av basene i `kjente`. */
export const naermesteBase = (x: number, z: number, kjente: readonly number[]) => {
    let best = 0,
        d = Math.hypot(x, z);
    for (const i of kjente) {
        const s = STED[i],
            a = s ? Math.hypot(s.x - x, s.z - z) : 1e9;
        if (a < d) {
            d = a;
            best = i;
        }
    }
    return { base: BASER[best], d };
};

/** Tomta til Lyktestad, den nye byen. Ingen nye elever skal bygge der. Se PLAN-byen.md. */
export const LYKTESTAD = { x: -690, z: 330, r: 250 };
