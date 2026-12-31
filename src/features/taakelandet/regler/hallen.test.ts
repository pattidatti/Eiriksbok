import { describe, expect, it } from 'vitest';
import {
    etterAvgift,
    gyldigHallbud,
    hvaKoster,
    leggUt,
    taNed,
    tomHall,
    tomKassa,
    type Hall,
} from './hallen';
import { lagTilfeldig } from './tall';

const bud = (eier: number, slag: 'selg' | 'kjop', n: number, pris: number) => ({
    eier,
    slag,
    t: 'jern' as const,
    n,
    pris,
    dag: 0,
});
describe('Handelshallen', () => {
    it('handler til prisen som alt ligger ute, den billigste først, og gir deg resten tilbake', () => {
        const h = tomHall();
        leggUt(h, bud(1, 'selg', 5, 12), false);
        leggUt(h, bud(2, 'selg', 5, 10), false);
        expect(hvaKoster(h.bud, 'kjop', 'jern', 7)).toEqual({ n: 7, kobber: 74, tak: 12 });
        const { faar } = leggUt(h, bud(3, 'kjop', 7, 12), true);
        expect(faar).toEqual({ varer: [{ t: 'jern', n: 7 }], penger: 7 * 12 - 74 });
        expect(h.kasser[2].penger).toBe(etterAvgift(50));
        expect(h.kasser[1].penger).toBe(etterAvgift(24));
        expect(h.bud).toMatchObject([{ eier: 1, n: 3 }]);
    });
    it('lar et kjøpsønske ligge til noen selger, og handler aldri med deg selv', () => {
        const h = tomHall();
        leggUt(h, bud(1, 'kjop', 4, 9), false);
        expect(leggUt(h, bud(1, 'selg', 4, 9), true).faar.varer).toEqual([{ t: 'jern', n: 4 }]);
        expect(leggUt(h, bud(2, 'selg', 6, 8), false).faar.penger).toBe(etterAvgift(36));
        expect(h.kasser[1].varer).toEqual([{ t: 'jern', n: 4 }]);
        expect(h.bud).toMatchObject([{ eier: 2, slag: 'selg', n: 2, pris: 8 }]);
    });
    it('sier nei til tull', () => {
        for (const [t, n, p] of [
            ['halsbaand', 1, 5],
            ['toString', 1, 5],
            ['jern', 0, 5],
            ['jern', 1.5, 5],
            ['jern', 5, 0],
            ['jern', 5, 1e7],
        ])
            expect(gyldigHallbud('selg', t, n, p)).toBe(false);
        expect(gyldigHallbud('selg', 'jern', 5, 5)).toBe(true);
    });
    it('har alltid like mange varer og penger, bortsett fra avgiften', () => {
        const alt = (h: Hall) => ({
            varer:
                h.bud.reduce((a, b) => a + (b.slag === 'selg' ? b.n : 0), 0) +
                Object.values(h.kasser).reduce((a, k) => a + (k.varer[0]?.n ?? 0), 0),
            penger:
                h.bud.reduce((a, b) => a + (b.slag === 'kjop' ? b.n * b.pris : 0), 0) +
                Object.values(h.kasser).reduce((a, k) => a + k.penger, 0),
        });
        for (let fro = 1; fro <= 200; fro++) {
            const r = lagTilfeldig(fro * 7919),
                n = (m: number) => Math.floor(r() * m),
                h = tomHall();
            let varer = 0,
                penger = 0,
                avgift = 0;
            for (let i = 0; i < 60; i++) {
                const q = r();
                if (q < 0.75) {
                    const b = bud(n(5), r() < 0.5 ? 'selg' : 'kjop', 1 + n(30), 1 + n(40)),
                        foer = alt(h),
                        { faar, handlet } = leggUt(h, b, r() < 0.3);
                    if (b.slag === 'selg') varer += b.n;
                    else penger += b.n * b.pris;
                    varer -= faar.varer.reduce((a, p) => a + p.n, 0);
                    penger -= faar.penger;
                    const tatt = penger - avgift - alt(h).penger;
                    expect(tatt).toBeGreaterThanOrEqual(0);
                    if (!handlet.length) expect(tatt).toBe(0);
                    expect(foer).toBeDefined();
                    avgift += tatt;
                } else if (q < 0.88 && h.bud.length) taNed(h, h.bud[n(h.bud.length)]);
                else {
                    const k = tomKassa(h, n(5), 8);
                    varer -= k.varer.reduce((a, p) => a + p.n, 0);
                    penger -= k.penger;
                }
                expect(alt(h).varer).toBe(varer);
                expect(alt(h).penger).toBe(penger - avgift);
                expect(h.bud.every((b) => b.n > 0)).toBe(true);
            }
            expect(avgift).toBeLessThan(5000);
        }
    });
});
