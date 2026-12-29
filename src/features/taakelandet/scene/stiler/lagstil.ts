// Setter en stil sammen: egne deler der stilen har dem, og spillets egne ting (våpen og verktøy) ellers.

import type * as T from 'three';
import { ny, type Bygg } from '../bygg';
import { figurdeler, type Figurdel } from '../folkdeler';
import type { Rolle, Rolledel } from '../roller';
import { kanter, samling, type Maal, type Stil } from './felles';

export type Deler = Partial<Record<Figurdel, (b: Bygg) => unknown>>;
export type Drakter = Partial<Record<Rolle, Partial<Record<Rolledel, (b: Bygg) => unknown>>>>;

/** `knekk` er hvor bratt to flater må møtes før det blir en skarp kant. 0 gir bare flate flater. */
export const lagStil = (
    id: string,
    maal: Maal,
    deler: Deler,
    drakter: Drakter,
    knekk: number,
    mer: Partial<Stil> = {}
): Stil => {
    const egen = samling(deler, knekk, 0.15),
        drakt = samling(
            Object.fromEntries(
                Object.entries(drakter).flatMap(([r, d]) =>
                    Object.entries(d!).map(([k, f]) => [r + k, f])
                )
            ),
            knekk,
            0.14
        ),
        lant = new Map<Figurdel, T.BufferGeometry>();
    let tom: T.BufferGeometry | null = null;
    return {
        id,
        maal,
        rolle: (r, d) => drakt(r + d),
        del: (k) => {
            const g = egen(k);
            if (g) return g;
            // Skinnvesten og fuglemasken er ikke laget i de nye stilene ennå.
            if (k === 'vest1' || k === 'maske') return (tom ??= ny().geo());
            if (!lant.has(k)) lant.set(k, kanter(figurdeler(true)[k].clone(), knekk));
            return lant.get(k)!;
        },
        ...mer,
    };
};
