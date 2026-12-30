// Gresset skal tynnes jevnt ut: regnestykket her må gi det samme som i skyggeleggeren.
import { describe, expect, it } from 'vitest';
import { antallMed, delVed, etterRang, merk, rang, sorter } from './skift';

const straa = (n: number) => {
    const m: number[] = [];
    for (let i = 0; i < n; i++) {
        const l = new Array<number>(16).fill(0);
        l[12] = Math.sin(i * 12.9) * 6 + 300;
        l[14] = Math.cos(i * 78.2) * 6 - 900;
        m.push(...l);
    }
    return m;
};

describe('tynning', () => {
    const t = { fra: 10, til: 40, naer: 0.9, fjern: 0.3 };
    it('går jevnt fra tett til glissent', () => {
        expect(delVed(t, 0)).toBeCloseTo(0.9);
        expect(delVed(t, 100)).toBeCloseTo(0.3);
        for (let d = 0; d < 50; d++) expect(delVed(t, d + 1)).toBeLessThanOrEqual(delVed(t, d));
    });
    it('tar med alle stråene som kan synes, og nesten ingen andre', () => {
        const l = straa(500),
            m = sorter(l, etterRang(l), 16);
        for (const del of [0.2, 0.5, 0.8]) {
            const n = antallMed(m, del);
            for (let i = n; i < 500; i++)
                expect(rang(m[i * 16 + 12], m[i * 16 + 14])).toBeGreaterThan(del + 0.07);
            expect(n / 500).toBeLessThan(del + 0.15);
        }
        expect(antallMed(m, 1)).toBe(500);
        expect(antallMed(m, 0)).toBe(0);
    });
    it('gjemmer tida i et tall som ellers er null', () => {
        const m = new Float32Array(straa(3));
        merk(m, 12.5);
        expect([m[3], m[19], m[35]]).toEqual([12.5, 12.5, 12.5]);
        expect(m[12]).not.toBe(12.5);
    });
});
