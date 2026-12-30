import { describe, expect, it } from 'vitest';
import { BITSLAG, bitI, biterRundt } from './biter';
import { bakke, vannflate, veiVed } from './kart';

describe('de små funnene', () => {
    it('ligger likt hver gang', () => {
        for (let i = -4; i < 4; i++) expect(bitI(i, 3)).toEqual(bitI(i, 3));
    });
    it('har minst ti slag, og alle finnes rundt Dalen', () => {
        expect(Object.keys(BITSLAG).length).toBeGreaterThanOrEqual(10);
        const slag = new Set(biterRundt(0, 0, 1800).map((b) => b.slag));
        expect(slag.size).toBe(Object.keys(BITSLAG).length);
    });
    it('ligger tørt og ikke i veien', () => {
        for (const b of biterRundt(-60, 170, 500)) {
            expect(vannflate(b.x, b.z)).toBeLessThan(bakke(b.x, b.z));
            expect(veiVed(b.x, b.z).d).toBeGreaterThan(5);
        }
    });
    it('er få nok til at hvert av dem er noe å stoppe for, og de fleste gjør noe', () => {
        const l = biterRundt(0, 0, 1000),
            nyttig = l.filter((b) =>
                ['rune', 'flaske', 'baalplass', 'snare', 'bikube', 'soppring'].includes(b.slag)
            );
        expect(l.length).toBeLessThan(750);
        expect(nyttig.length / l.length).toBeGreaterThan(0.7);
    });
});
