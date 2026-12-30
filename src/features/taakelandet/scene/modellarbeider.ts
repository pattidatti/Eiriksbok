// Lager modellene i en egen tråd, så spillet aldri hakker når noe nytt dukker opp i det fjerne.

import type * as T from 'three';
import type { Funnslag } from '../regler/funn';
import { dyreform, type Dyreslag } from './dyremodeller';
import { enkelMal, malen, type Mal } from './funnmodeller';
import type { Ridedyrid } from '../regler/ridedyr';
import type { Dyreform } from './ridedyrmodeller';
import type { Trinn } from '../regler/ting';
import { rideform } from './ridedyrmodeller';
import { salform } from './salmodeller';

/** Tallene i en form, uten noe annet. Slik kan den sendes mellom trådene. */
export type Tall = { navn: string; l: Float32Array; n: number }[];
/** Et ridedyr, eller salen til det når `sal` er med. */
export type Ridebestilling = { ride: Dyreform; sal: Trinn | null; fin: number };
export type Bestilling =
    { funn: Funnslag; celle: number } | { dyr: Dyreslag; enkel: boolean } | Ridebestilling;
export type Levering =
    | {
          funn: Funnslag;
          mal: Omit<Mal, 'geo' | 'skallgeo' | 'skall' | 'roter'>;
          geo: Tall;
          skall: Tall | null;
          enkel: Tall;
          roter?: Omit<NonNullable<Mal['roter']>, 'geo'> & { tall: Tall };
      }
    | { dyr: Dyreslag; enkel: boolean; geo: Tall }
    | (Ridebestilling & { geo: Tall });

const tall = (g: T.BufferGeometry, alle: ArrayBuffer[]): Tall =>
    Object.entries(g.attributes).map(([navn, a]) => {
        const l = new Float32Array(a.array);
        alle.push(l.buffer);
        return { navn, l, n: a.itemSize };
    });

self.onmessage = (e: MessageEvent<Bestilling>) => {
    const b = e.data,
        alle: ArrayBuffer[] = [];
    let ut: Levering;
    if ('dyr' in b) ut = { ...b, geo: tall(dyreform(b.dyr, b.enkel), alle) };
    else if ('ride' in b)
        ut = {
            ...b,
            geo: tall(
                b.sal === null
                    ? rideform(b.ride, b.fin)
                    : salform(b.ride as Ridedyrid, b.sal, b.fin),
                alle
            ),
        };
    else {
        const { geo, skallgeo, skall: _, roter, ...mal } = malen(b.funn);
        ut = {
            funn: b.funn,
            mal,
            geo: tall(geo, alle),
            skall: skallgeo && tall(skallgeo, alle),
            enkel: tall(enkelMal(b.funn, b.celle), alle),
        };
        if (roter) {
            const { geo: g, ...resten } = roter;
            ut.roter = { ...resten, tall: tall(g, alle) };
        }
    }
    self.postMessage(ut, { transfer: alle });
};
