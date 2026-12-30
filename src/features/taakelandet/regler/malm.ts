// Kobberknausen rett utenfor vestporten. Den ligger på veien fra brygga til byen, så den som er ny, ser den før
// smia. Her finner alle malm til det første sverdet, uten å lete.

import type { Vekst } from './natur';

export const KNAUSEN = { x: -100, z: 18 };
/** Alt som står der: hva det er, hvor, og hvor stort. */
export const MALMTING: [Vekst, number, number, number][] = [
    ['blokk', -104.5, 23, 2.1],
    ['blokk', -98.5, 26, 1.4],
    ['blokk', -109.5, 18.5, 1.2],
    ['kobber', -100, 20.5, 1.2],
    ['kobber', -105, 16.5, 1.05],
    ['kobber', -95.5, 23, 0.95],
    ['kobber', -94.5, 15.5, 1.1],
    ['kobber', -100, 12.5, 0.9],
    ['kobber', -108.5, 12.5, 1],
    ['stein', -91.5, 20.5, 0.9],
];
/** Mer malm, så du rekker rundt før den første er tom. Og en jernstein du kan komme tilbake til. */
export const MERMALM: [Vekst, number, number, number][] = [
    ['kobber', -89, 26, 1],
    ['kobber', -104, 7.5, 1.1],
    ['jern', -113, 24, 1.15],
];
