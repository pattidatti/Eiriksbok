import { describe, expect, it } from 'vitest';
import { Hoyder, type Vegg } from './flater';

const kloss = (o: Partial<Vegg> = {}): Vegg => ({
    x: 0,
    z: 0,
    hl: 1,
    hb: 1,
    r: 0,
    y0: 0,
    y1: 6,
    ...o,
});

describe('hva du kan klatre i', () => {
    it('berg og ruiner, men ikke det folk har bygd', () => {
        const h = new Hoyder(),
            ved = { x: 1.3, z: 0 };
        h.sett('funn:1', { vegger: [kloss()] });
        expect(h.naer(ved, 0.5, 1)?.topp).toBe(6);
        h.sett('funn:1', null);
        for (const navn of ['by', 'sted', 'teig:3,4', 'leir:0,1']) {
            h.sett(navn, { vegger: [kloss()] });
            expect(h.naer(ved, 0.5, 1)).toBeNull();
            // Du støter borti veggen likevel.
            expect(h.skyvUt({ ...ved }, 0.4, 1)).toBe(true);
            h.sett(navn, null);
        }
    });
    it('sier fra når en vegg er for glatt', () => {
        const h = new Hoyder();
        h.sett('funn:1', { vegger: [kloss({ glatt: true })] });
        expect(h.naer({ x: 1.3, z: 0 }, 0.5, 1)).toBeNull();
        expect(h.forGlatt({ x: 1.3, z: 0 }, 1)).toBe(true);
        expect(h.forGlatt({ x: 3, z: 0 }, 1)).toBe(false);
    });
});
describe('hva som stenger for kameraet', () => {
    it('vegger og golv, men ikke stolper og gjerder', () => {
        const h = new Hoyder();
        h.sett('a', {
            vegger: [
                kloss(),
                kloss({ x: 5, hl: 0.15, hb: 0.15 }),
                kloss({ x: 5, z: 5, hl: 2, hb: 0.1, y1: 1 }),
            ],
            flater: [{ x: 5, z: -5, r: 0, hl: 2, hb: 2, y: 3 }],
        });
        expect(h.sperrer(0, 2, 0, 1)).toBe(true);
        expect(h.sperrer(0, 7, 0, 6.5)).toBe(false);
        expect(h.sperrer(5, 2, 0, 1)).toBe(false);
        expect(h.sperrer(5, 0.8, 5, 0.8)).toBe(false);
        expect(h.sperrer(5, 3.2, -5, 2.8)).toBe(true);
        expect(h.sperrer(5, 2.8, -5, 2.4)).toBe(false);
    });
});
