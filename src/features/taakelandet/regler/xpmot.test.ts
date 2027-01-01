import { describe, expect, it } from 'vitest';
import { nivaAv, xpAv, xpMot, type Kryp } from './kryp';

describe('XP mot fiender under deg', () => {
    const k = { dyr: 'ulv', styrke: 3, stor: 0 } as Kryp;
    it('gir alt når fienden er på ditt nivå eller over', () => {
        expect(xpMot(k, nivaAv(k))).toBe(xpAv(k));
        expect(xpMot(k, 1)).toBe(xpAv(k));
    });
    it('gir nesten ingenting når du har vokst fra stedet', () => {
        expect(xpMot(k, nivaAv(k) + 2)).toBeLessThan(xpAv(k) * 0.6);
        expect(xpMot(k, nivaAv(k) + 9)).toBeLessThanOrEqual(Math.ceil(xpAv(k) * 0.05));
        expect(xpMot(k, nivaAv(k) + 9)).toBeGreaterThan(0);
    });
});
