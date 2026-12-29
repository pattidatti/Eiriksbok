import { describe, expect, it } from 'vitest';
import { BITSLAG, bitI, biterRundt } from './biter';
import { bakke, vannflate, veiVed } from './kart';

describe('de små funnene', () => {
    it('ligger likt hver gang', () => {
        for (let i = -4; i < 4; i++) expect(bitI(i, 3)).toEqual(bitI(i, 3));
    });
    it('har minst ti slag, og alle finnes i Dalen eller ved vannet der', () => {
        expect(Object.keys(BITSLAG).length).toBeGreaterThanOrEqual(10);
        const slag = new Set(biterRundt(0, 0, 900).map((b) => b.slag));
        expect(slag.size).toBe(Object.keys(BITSLAG).length);
    });
    it('ligger tørt og ikke i veien', () => {
        for (const b of biterRundt(-60, 170, 500)) {
            expect(vannflate(b.x, b.z)).toBeLessThan(bakke(b.x, b.z));
            expect(veiVed(b.x, b.z).d).toBeGreaterThan(5);
        }
    });
    it('ligger så tett at du alltid har noe foran deg rundt enga', () => {
        // Fem veier ut fra enga, to minutter hver.
        for (let k = 0; k < 5; k++) {
            const v = k * 1.257;
            let sist = 0,
                verst = 0;
            for (let m = 0; m < 420; m += 4) {
                const x = -128 + Math.sin(v) * m,
                    z = 152 + Math.cos(v) * m;
                if (Math.hypot(x, z) < 110) sist = m;
                if (biterRundt(x, z, 30).length) sist = m;
                verst = Math.max(verst, m - sist);
            }
            expect(verst).toBeLessThan(110);
        }
    });
});
