// De to kroppsbygningene: Hogd til dem som slåss, og Rank til alle som bor i landet.

import { hogd } from './hogd';
import { rank } from './rank';
import type { Stil } from './felles';

export type Bygning = 'hogd' | 'rank';
export const STILER: Record<Bygning, Stil> = { hogd, rank };
/** Bygger delene mens ingen venter på dem, så spillet ikke hakker når du møter folk. */
export const forberedFolk = function* () {
    for (const enkel of [true, false])
        for (const s of Object.values(STILER)) for (const k of s.deler) yield s.del(k, enkel);
};
