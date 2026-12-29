import { describe, expect, it } from 'vitest';
import { bakke, vannflate, veiVed } from './kart';
import { veiposter } from './veifolk';

describe('folkene langs veien', () => {
    const p = veiposter();
    it('står ved veien, på tørt land, og ikke oppå hverandre', () => {
        expect(p.length).toBeGreaterThan(30);
        for (const a of p) {
            const d = veiVed(a.x, a.z).d;
            expect(d).toBeGreaterThan(2.9);
            expect(d).toBeLessThan(9);
            expect(vannflate(a.x, a.z)).toBeLessThan(bakke(a.x, a.z));
            // Ansiktet er vendt mot veien.
            const n = veiVed(a.x + Math.sin(a.r) * 2, a.z + Math.cos(a.r) * 2).d;
            expect(n).toBeLessThan(d);
            for (const b of p)
                if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(80);
        }
    });
    it('gir den som går i mørket et bål å gå mot nær byen', () => {
        const naere = p.filter((q) => Math.hypot(q.x, q.z) < 520);
        expect(naere.length).toBeGreaterThan(6);
        expect(new Set(p.map((q) => q.yrke)).size).toBe(4);
    });
});
