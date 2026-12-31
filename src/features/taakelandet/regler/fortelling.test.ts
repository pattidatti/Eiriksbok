import { describe, expect, it } from 'vitest';
import { falt, mildere, slo } from './fortelling';

describe('den som sliter', () => {
    it('får svakere slag etter fall, og vanlige slag igjen når det går bra', () => {
        const s = { gjort: {} as Record<string, number> };
        expect(mildere(s)).toBe(1);
        falt(s);
        expect(mildere(s)).toBeCloseTo(0.84);
        for (let i = 0; i < 9; i++) falt(s);
        expect(mildere(s)).toBeCloseTo(0.5, 1);
        for (let i = 0; i < 50; i++) slo(s);
        expect(mildere(s)).toBe(1);
    });
});
