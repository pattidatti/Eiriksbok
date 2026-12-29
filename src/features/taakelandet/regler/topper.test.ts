import { describe, expect, it } from 'vitest';
import { bakke } from './kart';
import { fotvind, ruteFra, topperNaer } from './topper';

describe('toppene', () => {
    const alle = topperNaer(0, 0, 1400);
    it('er mange, og ligger høyt', () => {
        expect(alle.length).toBeGreaterThan(20);
        for (const t of alle) expect(t.y).toBeGreaterThan(5);
    });
    it('har ringer som faller slakt og aldri henger i bakken', () => {
        const ruter = alle.map(ruteFra).filter((r) => !!r);
        expect(ruter.length).toBeGreaterThan(alle.length * 0.5);
        for (const r of ruter)
            r.ringer.forEach(([x, y, z], k) => {
                expect(y - bakke(x, z)).toBeGreaterThan(3.2);
                if (!k || r.vind) return;
                expect(y).toBeLessThan(r.ringer[k - 1][1]);
            });
    });
    it('har vind ved foten av de høyeste', () => {
        const v = alle.filter((t) => t.h > 17).map(fotvind);
        expect(v.filter(Boolean).length).toBeGreaterThan(v.length * 0.4);
    });
});
