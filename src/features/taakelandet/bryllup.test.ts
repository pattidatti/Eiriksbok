import { describe, expect, it, vi } from 'vitest';
import { Bryllup } from './bryllup';

describe('slagknappen i berget', () => {
    const trykk = (deg: object, holdt: boolean) =>
        Bryllup.prototype.slag.call({ scene: {}, ...deg } as unknown as Bryllup, holdt);
    it('gir ikke nye dansetrinn når knappen holdes inne', () => {
        const trinn = vi.fn();
        expect(trykk({ danser: true, trinn }, true)).toBe(true);
        expect(trinn).not.toHaveBeenCalled();
    });
});
