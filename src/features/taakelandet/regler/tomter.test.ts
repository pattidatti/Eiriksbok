import { describe, expect, it } from 'vitest';
import { BRUA } from './brutroll';
import { flyttBort, flyttTeig } from './flytting';
import { STED, bakke } from './kart';
import { bunn, pakk, pakkOpp, plass, yFor, type Kloss } from './klosser';
import { flokkI, reirI } from './reir';
import { GRENDEMIDT } from './skog';
import { naaMaal, nySpiller } from './spiller';
import { TEIGSIDE, nyTeig } from './teig';
import {
    GRENDER,
    NYBYGGERTOMTER,
    forsteGrend,
    hvorforIkkeTa,
    kanLigge,
    ledigeI,
    iVeienFor,
    paaFeltet,
} from './tomter';

const ALLE = GRENDER.flatMap((g) => g.tomter);
// Alt reglene har av faste steder. Skoglysningene i grendene skal ligge på tomtene.
const REGLER: Record<string, object> = import.meta.glob(
    ['./*.ts', '!./*.test.ts', '!./tomter.ts'],
    { eager: true }
);
const FOR_TOMTENE = ['FELTET', 'GRENDEMIDT', 'NABOTOMT'];
describe('tomtene', () => {
    it('ligger ikke på en vei, i vann eller der det skjer en historie', () => {
        for (const t of ALLE) expect(kanLigge(t.x, t.z), `${t.x}, ${t.z}`).toBe(true);
    });
    it('får ikke noe nytt oppå seg', () => {
        const sett = new Set<unknown>(),
            treff: string[] = [];
        const gaa = (o: unknown, navn: string, dybde: number) => {
            if (!o || typeof o !== 'object' || dybde > 4 || sett.has(o)) return;
            sett.add(o);
            const { x, z } = o as { x?: unknown; z?: unknown };
            if (typeof x === 'number' && typeof z === 'number')
                for (const t of ALLE)
                    if (Math.abs(x - t.x) < TEIGSIDE / 2 && Math.abs(z - t.z) < TEIGSIDE / 2)
                        treff.push(`${navn} ${x}, ${z} ligger på tomta ${t.x}, ${t.z}`);
            for (const v of Object.values(o)) gaa(v, navn, dybde + 1);
        };
        for (const mod of Object.values(REGLER))
            for (const [navn, v] of Object.entries(mod))
                if (!FOR_TOMTENE.includes(navn)) gaa(v, navn, 0);
        expect(treff).toEqual([]);
    });
    it('flytter en gammel tomt som står i veien, med alt på, og bare én gang', () => {
        const gammel = {
            ...nyTeig(BRUA.x, BRUA.z, 'Stjernelia'),
            bygg: [{ t: 'telt' as const, x: BRUA.x + 3, z: BRUA.z, r: 0 }],
            klosser: pakk([{ t: 'vegg', i: 1, j: 1, h: 0, r: 0 }]),
            kasse: 40,
        };
        expect(iVeienFor(gammel.x, gammel.z)).not.toBe('');
        const ny = flyttBort(gammel, [])!;
        expect(iVeienFor(ny.x, ny.z)).toBe('');
        expect(ny).toMatchObject({ navn: 'Stjernelia', kasse: 40, fra: { x: BRUA.x, z: BRUA.z } });
        expect(ny.bygg[0].x - ny.x).toBeCloseTo(3);
        expect(pakkOpp(ny.klosser).length).toBe(1);
        expect(flyttBort(ny, [])).toBeNull();
        // To naboer får hver sin plass.
        const to = flyttBort(gammel, [ny])!;
        expect([to.x, to.z]).not.toEqual([ny.x, ny.z]);
    });
    it('er få ved Byen, og grendene ligger ved basen sin', () => {
        expect(NYBYGGERTOMTER.length).toBe(16);
        const ved = GRENDER.filter((g) => g.base !== undefined);
        expect(ved.map((g) => g.base).sort()).toEqual([1, 2, 3]);
        ved.forEach((g) => {
            const s = STED[g.base!];
            expect(g.tomter.length).toBe(12);
            for (const t of g.tomter) {
                expect(Math.hypot(t.x - s.x, t.z - s.z), g.navn).toBeLessThan(280);
                expect(
                    Math.min(...GRENDEMIDT.map((m) => Math.hypot(t.x - m.x, t.z - m.z)))
                ).toBeLessThan(115);
            }
        });
    });
    it('har luft mellom seg, og når det er fullt ved Byen, åpner neste grend', () => {
        const tatt: { x: number; z: number }[] = [];
        expect(forsteGrend(tatt)!.id).toBe('byen');
        for (const t of ALLE) {
            expect(hvorforIkkeTa(t.x, t.z, tatt), `${t.x}, ${t.z}`).toBe('');
            tatt.push(t);
            if (tatt.length === NYBYGGERTOMTER.length)
                expect(forsteGrend(tatt)!.id).toBe(GRENDER[1].id);
        }
        expect(forsteGrend(tatt)).toBeNull();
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
describe('når det er fullt', () => {
    it('har plass til flere klasser, og ingen ny grend ligger nær Byen', () => {
        expect(ALLE.length).toBeGreaterThanOrEqual(240);
        expect(new Set(GRENDER.map((g) => g.id)).size).toBe(GRENDER.length);
        for (const g of GRENDER.slice(1))
            for (const t of g.tomter) expect(Math.hypot(t.x, t.z), g.navn).toBeGreaterThan(380);
    });
    it('går historien videre uten tomt, og målet kommer tilbake når noe blir ledig', () => {
        const s = nySpiller('Test', 1);
        s.xp.slaas = 1e9;
        s.skjote = true;
        Object.assign(s.gjort, { iland: 1, hilst: 1, 'lagd:sverd1': 1, prove: 3, skjote: 1 });
        expect(naaMaal(s)!.id).toBe('teig');
        s.gjort.tomtfull = 1;
        expect(naaMaal(s)!.id).toBe('kast');
        delete s.gjort.tomtfull;
        expect(naaMaal(s)!.id).toBe('teig');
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
