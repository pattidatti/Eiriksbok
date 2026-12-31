import { describe, expect, it } from 'vitest';
import { BRUA } from './brutroll';
import { flyttTeig } from './flytting';
import { STED, bakke } from './kart';
import { bunn, pakk, pakkOpp, plass, yFor, type Kloss } from './klosser';
import { flokkI, reirI } from './reir';
import { GRENDEMIDT } from './skog';
import { TEIGSIDE, nyTeig } from './teig';
import {
    GRENDER,
    NYBYGGERTOMTER,
    forsteGrend,
    hvorforIkkeTa,
    kanLigge,
    ledigeI,
    paaFeltet,
} from './tomter';

const ALLE = GRENDER.flatMap((g) => g.tomter);
describe('tomtene', () => {
    it('ligger ikke på en vei, i vann eller der det skjer en historie', () => {
        for (const t of ALLE) expect(kanLigge(t.x, t.z), `${t.x}, ${t.z}`).toBe(true);
    });
    it('er få ved Byen, og grendene ligger ved basen sin', () => {
        expect(NYBYGGERTOMTER.length).toBe(16);
        const ved = GRENDER.filter((g) => g.base !== undefined);
        expect(ved.map((g) => g.base)).toEqual([2, 1, 3]);
        ved.forEach((g, i) => {
            const s = STED[g.base!];
            expect(g.tomter.length).toBe(12);
            for (const t of g.tomter) {
                expect(Math.hypot(t.x - s.x, t.z - s.z), g.navn).toBeLessThan(280);
                expect(Math.hypot(t.x - GRENDEMIDT[i].x, t.z - GRENDEMIDT[i].z)).toBeLessThan(115);
            }
        });
    });
    it('har luft mellom seg, og når det er fullt ved Byen, åpner neste grend', () => {
        const tatt: { x: number; z: number }[] = [];
        expect(forsteGrend(tatt).id).toBe('byen');
        for (const t of ALLE) {
            expect(hvorforIkkeTa(t.x, t.z, tatt), `${t.x}, ${t.z}`).toBe('');
            tatt.push(t);
            if (tatt.length === NYBYGGERTOMTER.length) expect(forsteGrend(tatt).id).toBe('nord');
        }
        for (const g of GRENDER) expect(ledigeI(g, tatt)).toEqual([]);
    });
    it('finnes ikke andre steder, heller ikke ved trollbrua og midt i basene', () => {
        for (const [x, z] of [
            [BRUA.x, BRUA.z],
            [BRUA.x + 28, BRUA.z],
            [NYBYGGERTOMTER[0].x + 1, NYBYGGERTOMTER[0].z],
            ...STED.map((s) => [s.x, s.z]),
        ])
            expect(hvorforIkkeTa(x, z, [])).toContain('Velg en ledig tomt');
    });
    it('går utenom dem som bodde der fra før', () => {
        const [a] = NYBYGGERTOMTER,
            gammel = { x: a.x + 17, z: a.z - 11 };
        for (const t of ledigeI(GRENDER[0], [gammel]))
            expect(
                Math.max(Math.abs(t.x - gammel.x), Math.abs(t.z - gammel.z))
            ).toBeGreaterThanOrEqual(TEIGSIDE);
    });
    it('har ingen monsterleirer på feltet ved Byen eller i grendene ved basene', () => {
        for (let i = -36; i <= 20; i++)
            for (let j = -8; j <= 12; j++)
                for (const r of [reirI(i, j), flokkI(i, j)])
                    if (r) expect(paaFeltet(r.x, r.z, 10), r.id).toBe(false);
    });
});
describe('å flytte', () => {
    it('tar med alt, og ingen gulv havner under jorda', () => {
        const fra = nyTeig(1, 133, 'Solhaugen'),
            // Et hus som står pent på bakken der det ble bygd.
            l: Kloss[] = [];
        for (let i = 2; i < 6; i++)
            for (let j = 3; j < 7; j++) l.push({ t: 'gulv', i, j, h: 0, r: 0 });
        const topp = Math.max(
                ...l.map((k) => {
                    const p = plass(fra, k);
                    return bakke(p.x, p.z);
                })
            ),
            h = Math.ceil((topp + 0.8 - bunn(fra)) * 2);
        for (const k of l) k.h = h;
        l.push({ t: 'vegg', i: 2, j: 3, h: h + 6, r: 0 });
        fra.klosser = pakk(l);
        fra.kasse = 7;
        fra.bygg = [
            { t: 'telt', x: 10, z: 140, r: 1 },
            { t: 'seng', x: -5, z: 130, r: 0, y: yFor(fra, h) },
        ];
        const for_ = JSON.stringify(fra);
        for (const t of ALLE) {
            const ny = flyttTeig(fra, t.x, t.z),
                k = pakkOpp(ny.klosser);
            expect(ny).toMatchObject({ navn: 'Solhaugen', kasse: 7, x: t.x, z: t.z });
            expect(pakk(k)).toBe(ny.klosser);
            expect(k.length).toBe(l.length);
            // Formen er den samme, og senga står fortsatt på gulvet.
            expect(k.at(-1)!.h - k[0].h).toBe(6);
            expect(ny.bygg[1].y).toBeCloseTo(yFor(ny, k[0].h));
            expect(ny.bygg[0]).toMatchObject({ x: t.x + 9, z: t.z + 7 });
            for (const q of k.slice(0, -1)) {
                const p = plass(ny, q);
                expect(p.y, `${t.x}, ${t.z}`).toBeGreaterThan(bakke(p.x, p.z));
            }
        }
        expect(JSON.stringify(fra)).toBe(for_);
    });
});
