import { describe, expect, it } from 'vitest';
import { gang, nyttGanglag, takt, type Beinmaal } from './ganglag';

const HEST: Beinmaal = {
        foran: { hofte: 1.02, kne: 0.55, z: 0.5 },
        bak: { hofte: 1.06, kne: 0.6, z: -0.54 },
    },
    fothoyde = (m: Beinmaal, ut: ReturnType<typeof nyttGanglag>, i: number) => {
        const q = i < 2 ? m.foran : m.bak;
        return (
            q.hofte -
            (q.hofte - q.kne) * Math.cos(ut.bein[i]) -
            q.kne * Math.cos(ut.bein[i] + ut.kne[i]) +
            ut.loft
        );
    };
describe('ganglaget', () => {
    it('setter alltid minst én fot på bakken når dyret går eller traver', () => {
        const ut = nyttGanglag();
        for (const fart of [0, 0.5, 1.5, 3, 5])
            for (let f = 0; f < 1; f += 0.02) {
                gang(ut, HEST, f, fart);
                const h = [0, 1, 2, 3].map((i) => fothoyde(HEST, ut, i));
                expect(Math.min(...h), `${fart} ${f}`).toBeGreaterThan(-0.01);
                expect(Math.min(...h), `${fart} ${f}`).toBeLessThan(0.05);
            }
    });
    it('svever litt i galopp, og aldri under bakken', () => {
        const ut = nyttGanglag();
        let hoyest = 0;
        for (let f = 0; f < 1; f += 0.01) {
            gang(ut, HEST, f, 12);
            const h = Math.min(...[0, 1, 2, 3].map((i) => fothoyde(HEST, ut, i)));
            expect(h).toBeGreaterThan(-0.01);
            hoyest = Math.max(hoyest, h);
        }
        expect(hoyest).toBeGreaterThan(0.08);
        expect(hoyest).toBeLessThan(0.4);
    });
    it('går mykt fra runde til runde, uten hopp i beina', () => {
        const a = nyttGanglag(),
            b = nyttGanglag();
        for (const fart of [1.5, 3, 5, 7, 12])
            for (let f = 0; f < 2; f += 0.005) {
                gang(a, HEST, f, fart);
                gang(b, HEST, f + 0.005, fart);
                for (let i = 0; i < 4; i++) {
                    expect(Math.abs(a.bein[i] - b.bein[i]), `${fart} ${f}`).toBeLessThan(0.09);
                    expect(Math.abs(a.kne[i] - b.kne[i]), `${fart} ${f}`).toBeLessThan(0.16);
                }
                expect(Math.abs(a.loft - b.loft), `loft ${fart} ${f}`).toBeLessThan(0.03);
            }
    });
    it('tar lengre steg jo fortere det går', () => {
        const steg = [1, 3, 5, 9, 13].map((v) => v / takt(v, HEST));
        for (let i = 1; i < steg.length; i++) expect(steg[i]).toBeGreaterThanOrEqual(steg[i - 1]);
        // Og beina går aldri så fort at de blir uklare.
        expect(takt(14, HEST)).toBeLessThan(3.4);
    });
});
