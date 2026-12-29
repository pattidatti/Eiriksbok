// Bygger tingene i samlingen i en egen tråd, så spillet aldri hakker når noen dukker opp med en ny hatt.

import type { Tall } from './modellarbeider';
import { formnavn, stasform, type Stasdel, type Utgave } from './stasdeler';

export type Stasbestilling = { del: Stasdel; utgave: Utgave };
export type Staslevering = { navn: string; geo: Tall };

self.onmessage = (e: MessageEvent<Stasbestilling>) => {
    const { del, utgave } = e.data,
        alle: ArrayBuffer[] = [],
        geo: Tall = Object.entries(stasform(del, utgave).attributes).map(([navn, a]) => {
            const l = new Float32Array(a.array);
            alle.push(l.buffer);
            return { navn, l, n: a.itemSize };
        });
    self.postMessage({ navn: formnavn(del, utgave), geo } satisfies Staslevering, {
        transfer: alle,
    });
};
