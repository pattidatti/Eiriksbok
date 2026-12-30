import { describe, expect, it } from 'vitest';
import { gjorLeder, nyttKryp, skad, type Treff } from './kryp';
import { VAKLER, VAKLER_STOR, VERNDYTT, dekkerVern } from './motvern';

describe('vern', () => {
    it('får monsteret til å vakle, uten å sende det langt av gårde', () => {
        const k = nyttKryp('ulv', 0, 1, 1),
            hendt: Treff[] = [];
        k.t = 'slag';
        skad(k, 1, 0, 0, VERNDYTT, hendt);
        expect(k.t).toBe('pust');
        expect(k.tid).toBe(VAKLER);
        expect(Math.hypot(k.vx, k.vz)).toBeLessThan(3);
        expect(k.liv).toBe(k.maks - 1);
    });
    it('gjelder kortere for de store', () => {
        const k = nyttKryp('troll', 0, 1, 1);
        gjorLeder(k);
        k.t = 'slag';
        skad(k, 1, 0, 0, VERNDYTT, []);
        expect(k.tid).toBe(VAKLER_STOR);
    });
    it('dekker forfra og fra sidene, men ikke ryggen', () => {
        expect(dekkerVern(0, 0, 0, 0, 3)).toBe(true);
        expect(dekkerVern(0, 0, 0, 3, 0)).toBe(true);
        expect(dekkerVern(0, 0, 0, 0, -3)).toBe(false);
    });
});
