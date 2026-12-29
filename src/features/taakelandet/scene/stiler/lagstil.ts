// Setter en stil sammen: egne deler der stilen har dem, og spillets egne ting (våpen og verktøy) ellers.

import type * as T from 'three';
import { ny, type Bygg } from '../bygg';
import { figurdeler, type Figurdel } from '../folkdeler';
import type { Rolle, Rolledel } from '../roller';
import { brettUt, lagFor } from './maling';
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
            0.14,
            (k) => (k.endsWith('hode') ? 'skaut' : k)
        ),
        lant = new Map<Figurdel, T.BufferGeometry>();
    let tom: T.BufferGeometry | null = null;
    return {
        id,
        maal,
        rolle: (r, d) => drakt(r + d),
        del: (k, enkel) => {
            const g = egen(k, enkel);
            if (g) return g;
            // Fuglemasken er ikke laget i de nye stilene ennå, og skinnvesten bare i noen.
            if (k === 'vest1' || k === 'maske') return (tom ??= ny().geo());
            if (!lant.has(k)) {
                // Våpnene fra spillet får metall på det som farges.
                const g = kanter(figurdeler(true)[k].clone(), knekk),
                    t = g.attributes.tint;
                brettUt(
                    g,
                    Array.from({ length: t.count }, (_, i) => lagFor(k, t.getX(i) > 0 ? '!' : ''))
                );
                lant.set(k, g);
            }
            return lant.get(k)!;
        },
        ...mer,
    };
};
