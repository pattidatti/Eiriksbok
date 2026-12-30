import { describe, expect, it } from 'vitest';
import { FUNNSLAG, funnRundt } from './funn';
import { elvVed, veiVed } from './kart';
import { SMAARAD, gravd, smaaI, smaaRundt } from './smaa';
import { TING } from './ting';

describe('de små tingene', () => {
    const naer = smaaRundt(-128, 152, 500);
    it('er noen få rundt enga, og mest slike du kan leke med eller følge', () => {
        expect(naer.length).toBeGreaterThan(15);
        expect(naer.length).toBeLessThan(80);
        const lek = naer.filter((f) => ['hoppesopp', 'vindhull', 'peker'].includes(f.slag));
        expect(lek.length / naer.length).toBeGreaterThan(0.5);
    });
    it('legger ikke ut løse mynter noe sted', () => {
        const slag = new Set(smaaRundt(0, 0, 2500).map((f) => f.slag));
        for (const s of ['myntbue', 'reirstolpe', 'stubbe'] as const)
            expect(slag.has(s)).toBe(false);
    });
    it('ligger ikke i vann, på veien eller oppå de store funnene', () => {
        for (const f of [...naer, ...smaaRundt(-1500, 900, 700), ...smaaRundt(1800, -600, 700)]) {
            const e = elvVed(f.x, f.z);
            expect(e.d).toBeGreaterThan(e.bred + 4);
            expect(veiVed(f.x, f.z).d).toBeGreaterThan(SMAARAD[f.slag] + 2);
            for (const g of funnRundt(f.x, f.z, 40))
                expect(Math.hypot(f.x - g.x, f.z - g.z)).toBeGreaterThan(FUNNSLAG[g.slag].rad + 6);
            const q = gravd(f);
            expect(q.kobber).toBeGreaterThan(2);
            if (q.ting) expect(TING[q.ting[0]]).toBeDefined();
        }
        expect(smaaI(3, 4)).toBe(smaaI(3, 4));
    });
});
