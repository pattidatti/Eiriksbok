import { describe, expect, it } from 'vitest';
import { MUNNINGER, foran, iSteinen, motAapningen, paaVeiInn, vedMunning } from './munning';

/** Et punkt `ut` meter foran åpningen og `side` meter til siden. */
const ved = (m: (typeof MUNNINGER)[number], ut: number, side = 0) => ({
    x: m.x + Math.sin(m.r) * ut + Math.cos(m.r) * side,
    z: m.z + Math.cos(m.r) * ut - Math.sin(m.r) * side,
});
describe('åpningene inn til hulene', () => {
    it('slipper deg inn når du går rett mot dem, og bare da', () => {
        for (const m of MUNNINGER) {
            const p = ved(m, 1.8),
                inn = [-Math.sin(m.r) * 5, -Math.cos(m.r) * 5] as const;
            expect(paaVeiInn(m, p.x, p.z, ...inn)).toBe(true);
            // På vei ut, på vei forbi, og helt stille.
            expect(paaVeiInn(m, p.x, p.z, -inn[0], -inn[1])).toBe(false);
            expect(paaVeiInn(m, p.x, p.z, inn[1], -inn[0])).toBe(false);
            expect(paaVeiInn(m, p.x, p.z, 0, 0)).toBe(false);
            const q = ved(m, 5);
            expect(paaVeiInn(m, q.x, q.z, ...inn)).toBe(false);
        }
    });
    it('leder den som går i berget ved siden av, bort til åpningen', () => {
        for (const m of MUNNINGER)
            for (const side of [-3.5, 3.5]) {
                const p = ved(m, 0.5, side);
                for (let k = 0; k < 60; k++) {
                    const v = motAapningen(m, p.x, p.z);
                    if (!v) break;
                    p.x += v.x * 0.1;
                    p.z += v.z * 0.1;
                }
                expect(Math.abs(foran(m, p.x, p.z).side)).toBeLessThan(m.bred);
            }
    });
    it('holder kameraet ute av steinen, men ikke unna der du kommer ut', () => {
        for (const m of MUNNINGER) {
            const inni = ved(m, 0.5),
                ute = ved(m, 6);
            expect(iSteinen(inni.x, inni.z, 2)).toBe(true);
            expect(iSteinen(ute.x, ute.z, 2)).toBe(false);
            expect(vedMunning(ute.x, ute.z)).toBe(m);
        }
    });
});
