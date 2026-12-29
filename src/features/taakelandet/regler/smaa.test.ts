import { describe, expect, it } from 'vitest';
import { FUNNSLAG, funnRundt } from './funn';
import { elvVed, veiVed } from './kart';
import { SMAARAD, gravd, smaaI, smaaRundt } from './smaa';
import { TING } from './ting';

describe('de små tingene', () => {
    const naer = smaaRundt(-128, 152, 500);
    it('ligger tett rundt enga og på veien til byen', () => {
        expect(naer.length).toBeGreaterThan(90);
        expect(new Set(naer.map((f) => f.slag)).size).toBe(10);
        // Fra nesten hvert sted er det noe innen 90 meter.
        let uten = 0;
        for (let k = 0; k < 60; k++) {
            const x = -128 + Math.sin(k * 2.4) * k * 6,
                z = 152 + Math.cos(k * 2.4) * k * 6;
            if (Math.hypot(x, z) < 130) continue;
            if (!smaaRundt(x, z, 90).length && !funnRundt(x, z, 90).length) uten++;
        }
        expect(uten).toBeLessThan(4);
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
