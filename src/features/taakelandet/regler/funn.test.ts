import { describe, expect, it } from 'vitest';
import {
    FRO,
    FUNNSLAG,
    KISTE,
    alleFunn,
    funnI,
    funnIVeien,
    funnMed,
    funnRundt,
    harGjort,
    innhold,
    merkGjort,
} from './funn';
import { BYRADIUS, UTKIKKEN, elvVed, veiVed } from './kart';
import { vedOya } from './oya';
import { TING } from './ting';

describe('severdighetene', () => {
    const alle = alleFunn();
    it('ligger tett nok, og det er nesten alle slag av dem', () => {
        const slag = new Set(alle.map((f) => f.slag));
        expect(alle.length).toBeGreaterThan(500);
        expect(slag.size).toBeGreaterThan(27);
        // Fra et tilfeldig sted i Dalen er det alltid noe innen fem minutter å gå.
        for (const [x, z] of [
            [300, 100],
            [-500, 300],
            [900, 0],
            [-900, 500],
            [500, 600],
        ])
            expect(funnRundt(x, z, 260).length).toBeGreaterThan(1);
    });
    it('ligger aldri i veien, i elva, i byen eller på Utkikken', () => {
        for (const f of alle) {
            const rad = FUNNSLAG[f.slag].rad,
                e = elvVed(f.x, f.z);
            expect(Math.hypot(f.x, f.z)).toBeGreaterThan(BYRADIUS + rad + 20);
            expect(Math.hypot(f.x - UTKIKKEN.x, f.z - UTKIKKEN.z)).toBeGreaterThan(40 + rad);
            expect(veiVed(f.x, f.z).d).toBeGreaterThan(rad + 2);
            expect(e.d).toBeGreaterThan(e.bred + 4);
            expect(Number.isFinite(f.y)).toBe(true);
        }
    });
    it('ligger ikke oppå hverandre', () => {
        for (const f of alle)
            for (const g of funnRundt(f.x, f.z, 46))
                expect(g.id === f.id || g.id < f.id).toBe(g.id === f.id);
    });
    it('er de samme hver gang, og kan finnes igjen etter navn', () => {
        for (const f of alle.slice(0, 40)) expect(funnMed(f.id)).toBe(f);
        expect(funnMed('tull')).toBeNull();
        expect(funnI(0, 0)).toBe(funnI(0, 0));
    });
    it('har kister med noe i', () => {
        for (const f of alle) {
            const q = innhold(f);
            expect(q.kobber).toBeGreaterThan(24);
            expect(q.kobber).toBeLessThan(120);
            for (const [t, n] of q.ting) {
                expect(TING[t]).toBeDefined();
                expect(n).toBeGreaterThan(0);
            }
            // På øya har du ennå ikke lært om krukker. Der ligger det noe å lage av.
            if (vedOya(f.x, f.z)) continue;
            // Alltid minst to ulike ting du kan bruke nå, og aldri noe skrap.
            const nyttig = q.ting.filter(([t]) => ['krukke', 'mat'].includes(TING[t].slag));
            expect(new Set(nyttig.map(([t]) => t)).size).toBeGreaterThan(1);
            expect(q.ting.some(([t]) => ['krukke', 'fett', 'stek'].includes(t))).toBe(false);
        }
    });
    it('husker hva eleven har gjort', () => {
        const s = { gjort: {} as Record<string, number> },
            f = alle[0];
        merkGjort(s, f, KISTE);
        expect(harGjort(s, f, KISTE)).toBe(true);
        expect(harGjort(s, f, FRO)).toBe(false);
    });
    it('sier fra når noe er i veien for en teig', () => {
        expect(funnIVeien(alle[9].x + 5, alle[9].z, 18)).toBe(true);
    });
});
