import { describe, expect, it } from 'vitest';
import { veiVed } from './kart';
import { KLATREVEIER, NAALR, vedKlatrevei } from './klatreveier';
import { reirI } from './reir';

describe('klatreveiene', () => {
    it('står ved siden av veien, ikke i den', () => {
        for (const k of KLATREVEIER) expect(veiVed(k.x, k.z).d).toBeGreaterThan(NAALR + 5);
    });
    it('har ingen fiendeleir helt inntil', () => {
        for (const k of KLATREVEIER)
            for (let i = -3; i <= 3; i++)
                for (let j = -3; j <= 3; j++) {
                    const r = reirI(Math.floor(k.x / 92) + i, Math.floor(k.z / 92) + j);
                    if (r) expect(Math.hypot(r.x - k.x, r.z - k.z), k.id).toBeGreaterThan(18);
                }
    });
    it('tar imot deg bare helt inntil nåla', () => {
        const k = KLATREVEIER[0];
        expect(vedKlatrevei(k.x + 5, k.z)).toBe(k);
        expect(vedKlatrevei(k.x + 30, k.z)).toBeNull();
    });
});
