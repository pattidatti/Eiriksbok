import { describe, expect, it } from 'vitest';
import { KJEMPEMODELL } from './kjempemodeller';
import type { Kjempeslag } from '../regler/kjemper';

describe('de store dyra', () => {
    it.each(Object.keys(KJEMPEMODELL) as Kjempeslag[])(
        'har hvert hjørne av %s festet til et bein, både grovt og fint',
        (slag) => {
            for (const grov of [true, false]) {
                const g = KJEMPEMODELL[slag].geo(grov),
                    v = g.attributes.skinWeight.array;
                // Et hjørne uten bein havner nede mellom føttene, og blir en lang, svart kile.
                let lose = 0;
                for (let i = 0; i < v.length; i += 4)
                    if (Math.abs(v[i] + v[i + 1] + v[i + 2] + v[i + 3] - 1) > 0.01) lose++;
                expect(lose).toBe(0);
            }
        },
        60_000
    );
});
