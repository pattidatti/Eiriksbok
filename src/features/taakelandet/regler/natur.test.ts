import { describe, expect, it } from 'vitest';
import { STED, elvVed, hoyde, veiVed } from './kart';
import { BREDDE, KRONE, RUTE, hentingAv, lagRute, type Ting } from './natur';

const rundt = (x: number, z: number, r: number) => {
    const ut: Ting[] = [],
        i0 = Math.floor(x / RUTE),
        j0 = Math.floor(z / RUTE);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) ut.push(...lagRute(i0 + i, j0 + j));
    return ut;
};
const HOYE = ['lauv', 'bjork', 'gran', 'furu', 'gammel', 'dod', 'taake'];

describe('naturen', () => {
    it('lar det første svevet fra stupet til enga være fritt', () => {
        const vei: [number, number][] = [
                [26, 322],
                [26, 298],
                [22, 196],
                [6, 178],
                [-24, 160],
                [-128, 152],
            ],
            ting = rundt(-50, 230, 3).filter((t) => HOYE.includes(t.slag));
        expect(ting.length).toBeGreaterThan(20);
        let minst = 1e9;
        for (let i = 1; i < vei.length; i++)
            for (let u = 0; u <= 1; u += 0.04) {
                const x = vei[i - 1][0] + (vei[i][0] - vei[i - 1][0]) * u,
                    z = vei[i - 1][1] + (vei[i][1] - vei[i - 1][1]) * u;
                for (const t of ting)
                    minst = Math.min(minst, Math.hypot(t.x - x, t.z - z) - KRONE[t.slag]! * t.s);
            }
        expect(minst).toBeGreaterThan(9);
    });
    it('holder enga der du lander åpen, med små trær like ved', () => {
        const ting = rundt(-128, 152, 2),
            d = (t: Ting) => Math.hypot(t.x + 128, t.z - 152);
        for (const t of ting)
            if (HOYE.includes(t.slag)) expect(d(t) - KRONE[t.slag]! * t.s).toBeGreaterThan(28);
        expect(ting.filter((t) => t.slag === 'ung' && d(t) < 90).length).toBeGreaterThan(5);
    });
    it('holder veier, elver og steder fri for stammer', () => {
        const feil: Ting[] = [];
        for (const [x, z] of [
            [600, 100],
            [-2600, 60],
            [-300, 1700],
        ])
            for (const t of rundt(x, z, 2)) {
                if (!HOYE.includes(t.slag)) continue;
                const e = elvVed(t.x, t.z);
                if (
                    veiVed(t.x, t.z).d < 3.5 + BREDDE[t.slag] * t.s * 0.9 ||
                    e.d < e.bred ||
                    hoyde(t.x, t.z) < 1 ||
                    STED.some((s) => s.i && Math.max(Math.abs(s.x - t.x), Math.abs(s.z - t.z)) < 28)
                )
                    feil.push(t);
            }
        expect(feil).toEqual([]);
    });
    it('gir store trær mer ved, men de tar lengre tid å felle', () => {
        const tre = (s: number): Ting => ({ id: '0,0,0', slag: 'gran', x: 0, y: 0, z: 0, r: 0, s });
        const [liten, stor] = [hentingAv(tre(0.7)), hentingAv(tre(1.3))];
        expect(stor.liv).toBeGreaterThan(liten.liv);
        expect(stor.ut[0][1]).toBeGreaterThan(liten.ut[0][1]);
        const ung = hentingAv({ ...tre(1), slag: 'ung' });
        expect(ung.liv).toBeLessThan(liten.liv);
    });
});
