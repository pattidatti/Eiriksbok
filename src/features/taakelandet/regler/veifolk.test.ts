import { describe, expect, it } from 'vitest';
import { biterRundt } from './biter';
import { funnRundt, opptatt } from './funn';
import { DALGROTTA, bakke, vannflate, veiVed } from './kart';
import { smaaRundt } from './smaa';
import { KONGEVEIEN, veiposter } from './veifolk';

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
    it('har folk på begge turene eleven tar for å gjøre seg klar til Haugkallen', () => {
        for (const q of Object.values(KONGEVEIEN)) {
            expect(opptatt(q.x, q.z, 5)).toBe(false);
            expect(funnRundt(q.x, q.z, 24)).toEqual([]);
            expect(biterRundt(q.x, q.z, 7)).toEqual([]);
            expect(smaaRundt(q.x, q.z, 9)).toEqual([]);
            expect(vannflate(q.x, q.z)).toBeLessThan(bakke(q.x, q.z) - 0.4);
            for (let k = 0; k < 8; k++)
                expect(
                    Math.abs(bakke(q.x + Math.sin(k) * 6, q.z + Math.cos(k) * 6) - bakke(q.x, q.z))
                ).toBeLessThan(0.7);
        }
        // Fra porten til Dalgrotta er det aldri mer enn 200 meter mellom to av dem.
        const { leir, konge } = KONGEVEIEN,
            d = (a: { x: number; z: number }, b: { x: number; z: number }) =>
                Math.hypot(a.x - b.x, a.z - b.z);
        expect(d(leir, { x: 50, z: -35 })).toBeLessThan(200);
        expect(d(leir, konge)).toBeLessThan(200);
        expect(d(konge, DALGROTTA)).toBeLessThan(120);
    });
});
