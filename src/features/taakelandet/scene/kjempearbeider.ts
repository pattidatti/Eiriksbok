// Lager de store skapningene i en egen tråd, så spillet aldri hakker når en av dem kommer over åsen.

import type { Kjempeslag } from '../regler/kjemper';
import { kjempeform, type Kjempeutgave } from './kjempemodeller';
import type { Tall } from './modellarbeider';

export type Kjempebestilling = { slag: Kjempeslag; utgave: Kjempeutgave };
export type Kjempelevering = Kjempebestilling & { geo: Tall; si: Uint8Array };

self.onmessage = (e: MessageEvent<Kjempebestilling>) => {
    const g = kjempeform(e.data.slag, e.data.utgave),
        alle: ArrayBuffer[] = [],
        geo: Tall = [];
    for (const [navn, a] of Object.entries(g.attributes)) {
        if (navn === 'skinIndex') continue;
        const l = new Float32Array(a.array);
        alle.push(l.buffer);
        geo.push({ navn, l, n: a.itemSize });
    }
    const si = new Uint8Array(g.attributes.skinIndex.array);
    alle.push(si.buffer);
    self.postMessage({ ...e.data, geo, si } satisfies Kjempelevering, { transfer: alle });
};
