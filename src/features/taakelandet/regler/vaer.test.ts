import { describe, expect, it } from 'vitest';
import { BOLK, byge, vaerVed } from './vaer';

const DAL = [1, 0, 0, 0, 0, 0],
    FJELL = [0, 0, 0, 1, 0, 0],
    ILD = [0, 0, 0, 0, 1, 0],
    TAAKE = [0, 0, 0, 0, 0, 1];
/** Tre døgn, målt hvert fjerde sekund. */
const tider = Array.from({ length: (3 * 86400) / 4 }, (_, i) => 1.79e9 + i * 4);

describe('været', () => {
    it('er likt for alle som er på samme sted til samme tid', () => {
        for (let t = 1.79e9; t < 1.79e9 + 9000; t += 77)
            expect(vaerVed(t, DAL, 16, 12)).toEqual(vaerVed(t, DAL, 16, 12));
    });
    it('er pent det meste av tida, men det regner av og til', () => {
        for (const land of [0, 1, 2]) {
            const del = tider.filter((t) => byge(t, land).regn > 0.05).length / tider.length;
            expect(del).toBeGreaterThan(0.04);
            expect(del).toBeLessThan(0.15);
        }
    });
    it('endrer seg aldri brått', () => {
        // Ett tall per felt, for 270 000 kall til expect er tregt på en travel maskin.
        const mest = { regn: 0, sky: 0, vaat: 0, bue: 0 };
        for (const land of [0, 1, 2, 3, 4]) {
            const f = { ...byge(1.79e9, land) };
            for (let t = 1.79e9 + 1; t < 1.79e9 + 60 * BOLK; t++) {
                const n = byge(t, land);
                for (const k of ['regn', 'sky', 'vaat', 'bue'] as const) {
                    mest[k] = Math.max(mest[k], Math.abs(n[k] - f[k]));
                    f[k] = n[k];
                }
            }
        }
        for (const v of Object.values(mest)) expect(v).toBeLessThan(0.12);
    });
    it('gir regnbue først når regnet gir seg', () => {
        let sett = 0;
        for (const t of tider) {
            const { regn, bue } = byge(t, 0);
            if (bue < 0.6) continue;
            sett++;
            expect(regn).toBeLessThan(0.3);
        }
        expect(sett).toBeGreaterThan(50);
    });
    it('passer til landet: snø høyt i fjellet, aske i Ildlandet og dotter i Tåka', () => {
        const t = 1.79e9;
        expect(vaerVed(t, FJELL, 300, 12).sno).toBeGreaterThan(0.2);
        expect(vaerVed(t, FJELL, 20, 12).sno).toBe(0);
        expect(vaerVed(t, ILD, 60, 12).aske).toBeGreaterThan(0.3);
        expect(vaerVed(t, TAAKE, 20, 12).dotter).toBeGreaterThan(0.9);
        for (const q of tider.slice(0, 5000)) {
            expect(vaerVed(q, FJELL, 300, 12).regn).toBe(0);
            expect(vaerVed(q, TAAKE, 20, 12).regn).toBe(0);
        }
    });
    it('har dis i dalen om morgenen, ikke midt på dagen', () => {
        expect(vaerVed(1.79e9, DAL, 16, 6.5).dotter).toBeGreaterThan(0.3);
        expect(vaerVed(1.79e9, DAL, 16, 12).dotter).toBe(0);
    });
});
