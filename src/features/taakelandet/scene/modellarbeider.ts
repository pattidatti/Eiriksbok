// Lager modellene i en egen tråd, så spillet aldri hakker når noe nytt dukker opp i det fjerne.

import type * as T from 'three';
import type { Funnslag } from '../regler/funn';
import { dyreform, type Dyreslag } from './dyremodeller';
import { S, settStil } from './stil';
import { enkelMal, malen, type Mal } from './funnmodeller';

/** Tallene i en form, uten noe annet. Slik kan den sendes mellom trådene. */
export type Tall = { navn: string; l: Float32Array; n: number }[];
export type Bestilling = ({ funn: Funnslag; celle: number } | { dyr: Dyreslag; enkel: boolean }) & {
    stil?: string;
};
export type Levering =
    | {
          funn: Funnslag;
          mal: Omit<Mal, 'geo' | 'skallgeo' | 'skall' | 'roter'>;
          geo: Tall;
          skall: Tall | null;
          enkel: Tall;
          roter?: Omit<NonNullable<Mal['roter']>, 'geo'> & { tall: Tall };
      }
    | { dyr: Dyreslag; enkel: boolean; geo: Tall };

const tall = (g: T.BufferGeometry, alle: ArrayBuffer[]): Tall =>
    Object.entries(g.attributes).map(([navn, a]) => {
        const l = new Float32Array(a.array);
        alle.push(l.buffer);
        return { navn, l, n: a.itemSize };
    });

self.onmessage = (e: MessageEvent<Bestilling>) => {
    const b = e.data,
        alle: ArrayBuffer[] = [];
    // Tråden har sin egen utgave av stilen. Den må vite hvilken som gjelder før noe bygges.
    if ((S.v?.id ?? undefined) !== b.stil) settStil(b.stil);
    let ut: Levering;
    if ('dyr' in b) ut = { dyr: b.dyr, enkel: b.enkel, geo: tall(dyreform(b.dyr, b.enkel), alle) };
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
