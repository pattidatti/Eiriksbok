import { describe, expect, it } from 'vitest';
import { glir, Hjulvakt, rettUt, type Hjul } from './peker';

const h = (deltaX: number, deltaY: number, o: Partial<Hjul> = {}): Hjul => ({
    deltaX,
    deltaY,
    deltaMode: 0,
    timeStamp: 0,
    wheelDeltaX: -3 * deltaX,
    wheelDeltaY: -3 * deltaY,
    ...o,
});
describe('mus eller trackpad', () => {
    it('kjenner igjen et musehjul', () => {
        expect(glir(h(0, 100, { wheelDeltaY: -120 }))).toBe(false);
        expect(glir(h(0, 53, { wheelDeltaY: -240 }))).toBe(false);
        expect(glir(h(0, 3, { deltaMode: 1 }))).toBe(false);
        expect(glir(h(0, 4.0002), true)).toBe(false);
    });
    it('kjenner igjen to fingre', () => {
        expect(glir(h(0, 7))).toBe(true);
        expect(glir(h(-12, 0))).toBe(true);
        expect(glir(h(40, 40))).toBe(true);
    });
    it('lar seg ikke lure midt i en bevegelse, eller av ett enkelt hakk', () => {
        const v = new Hjulvakt();
        expect(v.fingre(h(0, 7))).toBe(true);
        expect(v.fingre(h(0, 40, { timeStamp: 16 }))).toBe(true);
        expect(v.fingre(h(0, 100, { wheelDeltaY: -120, timeStamp: 900 }))).toBe(false);
        expect(v.erMus).toBe(false);
        v.fingre(h(0, 100, { wheelDeltaY: -120, timeStamp: 960 }));
        expect(v.erMus).toBe(true);
    });
    it('retter ut en bevegelse som er nesten rett', () => {
        expect(rettUt(20, 4)).toEqual([20, 0]);
        expect(rettUt(2, 20)).toEqual([0, 20]);
        expect(rettUt(20, 20)).toEqual([20, 20]);
    });
});
