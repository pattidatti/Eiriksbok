import { describe, expect, it } from 'vitest';
import { bakke, landsdel, vannflate } from './kart';
import { KJEMPER, foten, gaatt, kjempeVed, kommerOm, paaRunden } from './kjemper';

const ENGA = { x: -128, z: 152 };

describe('de store', () => {
    it('er på samme sted for alle når klokka er lik', () => {
        for (const k of KJEMPER) expect(kjempeVed(k, 1.7e9)).toEqual(kjempeVed(k, 1.7e9));
    });
    it('går jevnt, også når runden begynner på nytt', () => {
        for (const k of KJEMPER)
            for (let t = 0; t < (k.rute.lengde / k.fart) * 1.1; t += 1) {
                const a = kjempeVed(k, t),
                    b = kjempeVed(k, t + 1);
                expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(k.fart * 1.25);
            }
    });
    it('setter foten samme sted så lenge den står', () => {
        const k = KJEMPER[0],
            s = gaatt(k, 5000),
            f = foten(s, k.steg, 0);
        let staatt = 0;
        for (let d = 0; d < k.steg * 2; d += 0.1) {
            const q = foten(s + d, k.steg, 0);
            if (q.nr === f.nr && q.loft === 0) {
                expect(q.s).toBeCloseTo(foten(s + d + 0.01, k.steg, 0).s, 1);
                staatt++;
            }
        }
        expect(staatt).toBeGreaterThan(0);
    });
    it('viser et bergtroll fra enga innen ti minutter, men på trygg avstand', () => {
        const t = KJEMPER.filter((k) => k.slag === 'troll');
        for (let start = 0; start < 900; start += 60) {
            const venter = t.map((k) => kommerOm(k, start, ENGA.x, ENGA.z, 215) ?? 1e9);
            expect(Math.min(...venter)).toBeLessThan(600);
        }
        for (const k of t)
            for (let s = 0; s < k.rute.lengde; s += 4) {
                const p = paaRunden(k, s);
                expect(Math.hypot(p.x - ENGA.x, p.z - ENGA.z)).toBeGreaterThan(110);
            }
    });
    it('holder seg på land, og ormen i sjøen', () => {
        for (const k of KJEMPER)
            for (let s = 0; s < k.rute.lengde; s += 6) {
                const p = paaRunden(k, s),
                    dybde = vannflate(p.x, p.z) - bakke(p.x, p.z);
                if (k.slag === 'orm') expect(dybde).toBeGreaterThan(1.5);
                else {
                    expect(landsdel(p.x, p.z)).not.toBe('hav');
                    expect(dybde).toBeLessThan(5);
                }
            }
    });
});
