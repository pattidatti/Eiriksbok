import { describe, expect, it } from 'vitest';
import { RIDEDYR, REKKA } from './ridedyr';
import { lagTilfeldig } from './tall';
import { balanse, nyBalanse, nyVakt, vokt } from './temming';

const ville = REKKA.filter((id) => RIDEDYR[id].tem).map((id) => ({ id, ...RIDEDYR[id].tem! })),
    DT = 1 / 30;
/** En elev som ser hvor hen henger, men reagerer litt sent og bare holder tasten helt inne eller slipper. */
const ri = (q: { tid: number; vill: number }, fro: number, sen: number, rolig: number) => {
    const r = lagTilfeldig(fro),
        b = nyBalanse(),
        sett: number[] = [];
    let feil = -2 * r();
    for (;;) {
        sett.push(b.b + b.v * 0.12);
        // Av og til trykker alle feil.
        if ((feil -= DT) < -4) feil = 0.25 + 0.2 * r();
        const s = sett[Math.max(0, sett.length - 1 - Math.round(sen / DT))],
            inn = Math.abs(s) > rolig ? -Math.sign(s) : 0,
            ut = balanse(b, DT, feil > 0 ? -inn : inn, q, r);
        if (ut) return ut === 'tam';
    }
};
const andel = (q: { tid: number; vill: number }, sen: number, rolig = 0.14) => {
    let n = 0;
    for (let i = 1; i <= 300; i++) if (ri(q, i * 77, sen, rolig)) n++;
    return n / 300;
};
describe('å temme et dyr', () => {
    it('går for en vanlig elev, og de villeste er vanskeligst', () => {
        const l = [...ville].sort((a, b) => a.vill - b.vill).map((q) => andel(q, 0.3));
        for (const a of l) expect(a).toBeGreaterThan(0.4);
        expect(l[0]).toBeGreaterThan(0.85);
        expect(l[0]).toBeGreaterThan(l[l.length - 1]);
    });
    it('går ikke av seg selv', () => {
        for (const q of ville)
            for (const inn of [0, 1, -1]) {
                let klarte = 0;
                for (let i = 1; i <= 100; i++) {
                    const r = lagTilfeldig(i * 31),
                        b = nyBalanse();
                    let ut: ReturnType<typeof balanse> = null;
                    while (!ut) ut = balanse(b, DT, inn, q, r);
                    if (ut === 'tam') klarte++;
                }
                expect(klarte, `${q.id} ${inn}`).toBeLessThan(4);
            }
    });
    it('lar deg komme helt fram hvis du går når den spiser og stopper når den lytter', () => {
        for (const q of ville)
            for (let i = 1; i < 60; i++) {
                const r = lagTilfeldig(i * 13),
                    v = nyVakt();
                let a = 24,
                    tid = 0;
                while (a > 2) {
                    const gaar = v.t === 'spiser';
                    expect(vokt(v, DT, gaar ? 6 : 0, q.vill, r)).toBe(false);
                    if (gaar) a -= 6 * DT;
                    tid += DT;
                }
                expect(tid).toBeLessThan(25);
            }
    });
    it('skremmer den som bare løper', () => {
        for (const q of ville) {
            const r = lagTilfeldig(5),
                v = nyVakt();
            let skremt = false;
            for (let t = 0; t < 12 && !skremt; t += DT) skremt = vokt(v, DT, 6, q.vill, r);
            expect(skremt).toBe(true);
        }
    });
});
