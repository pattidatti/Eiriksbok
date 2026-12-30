import { describe, expect, it } from 'vitest';
import { nykommer, solfart } from './rolig';
import { nySpiller } from './spiller';

const paaLand = (gjort: Record<string, number> = {}) => {
    const s = nySpiller('Test', 0);
    Object.assign(s.gjort, { iland: 1, ...gjort });
    return s;
};
/** Klokka etter så mange minutter, når eleven gikk i land klokka åtte. */
const etter = (min: number, gjort: Record<string, number> = {}) => {
    let kl = 8,
        holdt = 0;
    for (let t = 0; t < min * 60; t++) {
        const f = solfart(paaLand(gjort), kl, holdt);
        if (f < 1) holdt++;
        kl = (kl + (24 * f) / (16 * 60)) % 24;
    }
    return kl;
};
describe('den første dagen', () => {
    it('gjelder på øya, og fra du går i land til du har sovet', () => {
        expect(nykommer(nySpiller('Test', 0))).toBe(true);
        expect(nykommer(paaLand())).toBe(true);
        expect(nykommer(paaLand({ sovet: 1 }))).toBe(false);
        expect(nykommer(paaLand({ dager: 2 }))).toBe(false);
    });
    it('varer til du har et sted å bo, også for den som ser seg om', () => {
        for (const min of [10, 20, 35]) {
            expect(etter(min)).toBeGreaterThan(9);
            expect(etter(min)).toBeLessThan(16);
            expect(etter(min, { teig: 1 })).toBeLessThan(17.5);
        }
    });
    it('tar slutt til slutt, og med en gang bålet er tent', () => {
        expect(solfart(paaLand(), 15.6, 41 * 60)).toBe(1);
        expect(solfart(paaLand({ teig: 1, baal: 1 }), 16, 0)).toBe(1);
        expect(solfart(paaLand({ sovet: 1 }), 16, 0)).toBe(1);
    });
    it('holder ikke igjen natta når den først er kommet', () => {
        expect(solfart(paaLand(), 21, 0)).toBe(1);
        expect(solfart(paaLand(), 3, 0)).toBe(1);
    });
});
