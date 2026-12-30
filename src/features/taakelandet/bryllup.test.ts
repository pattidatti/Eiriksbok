import { describe, expect, it, vi } from 'vitest';
import { Bryllup } from './bryllup';

describe('slagknappen i berget', () => {
    const trykk = (deg: object, holdt: boolean) =>
        Bryllup.prototype.slag.call({ scene: {}, ...deg } as unknown as Bryllup, holdt);
    it('gir ett strøk på fela, selv om fingeren ligger på knappen i mange bilder', () => {
        const svarer = vi.fn();
        expect(trykk({ laerer: {}, svarer }, false)).toBe(true);
        for (let i = 0; i < 6; i++) expect(trykk({ laerer: {}, svarer }, true)).toBe(true);
        expect(svarer).toHaveBeenCalledTimes(1);
    });
    it('gir ikke nye dansetrinn når knappen holdes inne', () => {
        const trinn = vi.fn();
        expect(trykk({ danser: true, trinn }, true)).toBe(true);
        expect(trinn).not.toHaveBeenCalled();
    });
});
