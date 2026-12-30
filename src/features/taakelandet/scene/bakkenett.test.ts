import { describe, expect, it } from 'vitest';
import { lagTilfeldig } from '../regler/tall';
import { bakkenett } from './bakkenett';

/** Hver kant inne i biten skal ha en trekant på begge sider. Ellers er det en sprekk i bakken. */
const sjekk = (n: number, ix: number[]) => {
    const kanter = new Map<string, number>(),
        m = n + 1;
    let flate = 0;
    for (let i = 0; i < ix.length; i += 3) {
        const t = ix.slice(i, i + 3),
            [a, b, c] = t.map((k) => [k % m, Math.floor(k / m)]),
            // Positiv når trekanten vender opp.
            f = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
        expect(f).toBeGreaterThan(0);
        flate += f / 2;
        t.forEach((p, k) => {
            const q = t[(k + 1) % 3],
                navn = p < q ? `${p},${q}` : `${q},${p}`;
            kanter.set(navn, (kanter.get(navn) ?? 0) + (p < q ? 1 : -1));
        });
    }
    expect(flate).toBe(n * n);
    for (const [navn, sum] of kanter) {
        if (!sum) continue;
        const [p, q] = navn.split(',').map(Number),
            ytterst = (v: number) => v === 0 || v === n;
        expect(
            (p % m === q % m && ytterst(p % m)) ||
                (Math.floor(p / m) === Math.floor(q / m) && ytterst(Math.floor(p / m)))
        ).toBe(true);
    }
};

describe('trekantene i bakken', () => {
    it('er to per rute når ingenting kan slås sammen, og to per storrute når alt er flatt', () => {
        expect(bakkenett(24, () => false).ix).toHaveLength(24 * 24 * 6);
        expect(bakkenett(24, () => true).ix).toHaveLength(9 * 6);
        expect(bakkenett(32, () => true).ix).toHaveLength(16 * 6);
    });
    it.each([24, 32])('dekker hele biten på %i ruter uten en eneste sprekk', (n) => {
        const r = lagTilfeldig(7);
        for (let i = 0; i < 40; i++) {
            const hvor = r();
            sjekk(n, bakkenett(n, () => r() < hvor).ix);
        }
    });
});
