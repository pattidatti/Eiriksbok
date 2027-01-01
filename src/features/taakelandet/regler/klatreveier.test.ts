import { describe, expect, it } from 'vitest';
import { veiVed } from './kart';
import { framsida, KLATREVEIER, ute, vedKlatrevei, type Del } from './klatreveier';
import { reirI } from './reir';
import { GANGFART } from './ridedyr';

/** Et langt hopp fra `a`, landet på vei ned i høyden `opp`. Tallene er fra kropp.ts. */
const rekker = (opp: number, v = 8.6) => {
    const topp = (v * v) / (2 * 24 * 0.62);
    return opp > topp ? 0 : GANGFART * (v / (24 * 0.62) + Math.sqrt((2 * (topp - opp)) / 24));
};
/** Der steinen kan være når du hopper. */
const steder = (q: Del) =>
    q.glir
        ? [-1, 1].map((s) => ({
              ...q,
              u: q.u + q.glir![0] * s,
              v: q.v + q.glir![1] * s,
              y: q.y + q.glir![2] * s,
              y0: q.y0 + q.glir![2] * s,
          }))
        : [q];
const luke = (a: Del, b: Del) => Math.max(0, Math.hypot(a.u - b.u, a.v - b.v) - a.r - b.r);

describe('klatreveiene', () => {
    it('står ved siden av veien, ikke i den', () => {
        for (const k of KLATREVEIER) expect(veiVed(k.x, k.z).d, k.id).toBeGreaterThan(k.rad + 3);
    });
    it('har ingen fiendeleir helt inntil', () => {
        for (const k of KLATREVEIER)
            for (let i = -3; i <= 3; i++)
                for (let j = -3; j <= 3; j++) {
                    const r = reirI(Math.floor(k.x / 92) + i, Math.floor(k.z / 92) + j);
                    if (r)
                        expect(Math.hypot(r.x - k.x, r.z - k.z), k.id).toBeGreaterThan(k.rad + 14);
                }
    });
    it('tar imot deg bare helt inntil trollet', () => {
        const k = KLATREVEIER[0];
        expect(vedKlatrevei(k.x + 5, k.z)).toBe(k);
        expect(vedKlatrevei(k.x + 30, k.z)).toBeNull();
    });
    it('holder alt innenfor plassen sin', () => {
        for (const k of KLATREVEIER)
            for (const q of [...k.kropp, ...k.rute])
                expect(Math.hypot(q.u, q.v), k.id).toBeLessThan(k.rad);
    });
    it('kan hoppes hele veien med god margin', () => {
        for (const k of KLATREVEIER) {
            expect(k.rute.at(-1)!.y).toBe(k.h);
            for (let i = 1; i < k.rute.length; i++) {
                const a = k.rute[i - 1],
                    b = k.rute[i],
                    navn = `${k.id} ${i}`;
                if (a.slag === 'sopp') {
                    expect(a.sprett! ** 2 / 48 + a.y - b.y, navn).toBeGreaterThan(0.6);
                    continue;
                }
                // Minst én stilling der hoppet går med en fjerdedel å gå på.
                const best = Math.max(
                    ...steder(a).flatMap((p) =>
                        steder(b).map((q) => {
                            // Et sted å klatre tar du tak i nederst.
                            const opp = q.slag === 'tak' ? Math.max(0, q.y0 - p.y) : q.y - p.y;
                            return rekker(opp) * 0.75 - luke(p, q);
                        })
                    )
                );
                expect(best, navn).toBeGreaterThan(0);
            }
        }
    });
    it('har fri himmel over hver stein', () => {
        for (const k of KLATREVEIER)
            for (const q of k.rute)
                for (const o of [...k.kropp, ...k.rute])
                    if (o !== q && o.y0 > q.y - 0.5 && o.y0 < q.y + 4 && q.slag !== 'kropp')
                        expect(
                            Math.hypot(o.u - q.u, o.v - q.v),
                            `${k.id} ${q.y} ${o.y0}`
                        ).toBeGreaterThan(o.r + 0.35);
    });
    it('setter deg ned på fri bakke', () => {
        for (const k of KLATREVEIER)
            for (const q of [...k.kropp, ...k.rute])
                if (q.y0 < 2)
                    for (const [u, v] of [[q.u, q.v], q.fot ?? [q.u, q.v]])
                        expect(Math.hypot(u - k.ned[0], v - k.ned[1]), k.id).toBeGreaterThan(
                            q.r + 0.5
                        );
        const k = KLATREVEIER[1],
            p = ute(k, framsida(k), 3, 4);
        expect(Math.hypot(p.x - k.x, p.z - k.z)).toBeCloseTo(5);
    });
});
