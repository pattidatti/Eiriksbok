import { describe, expect, it } from 'vitest';
import { VERDENSBYER } from './data';
import { DELTEGN, OPPSKRIFTER } from './storbyer';
import { passer, STORBYER, verkdef, type Verkslag } from './storby';
import { inneI, STORPLAN } from './storbyPlan';

const tilStrek = (p: [number, number][], x: number, y: number) =>
    Math.min(
        ...p.slice(1).map(([bx, by], i) => {
            const [ax, ay] = p[i];
            const l = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
            const u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l));
            return Math.hypot(ax + (bx - ax) * u - x, ay + (by - ay) * u - y);
        })
    );

describe('storbyene', () => {
    it('finnes for alle byene i den åpne verdenen', () => {
        expect(Object.keys(STORBYER).sort()).toEqual(Object.keys(VERDENSBYER).sort());
    });

    describe.each(Object.keys(STORBYER))('%s', (id) => {
        const by = STORBYER[id];
        const plan = STORPLAN[id];

        it('har tomter til alle trinnene, og de ligger på tørt land utenfor gatene', () => {
            expect(by.tomter.length).toBe(by.aapner[3]);
            for (const [x, y] of plan.tomter) {
                for (const e of plan.elver ?? [])
                    expect(tilStrek(e.p, x, y)).toBeGreaterThan(e.b / 2 + 40);
                for (const g of plan.gater) expect(tilStrek(g.p, x, y)).toBeGreaterThan(38);
                const land = plan.land ?? [];
                if (inneI(plan.sjo ?? [], x, y)) expect(inneI(land, x, y)).toBe(true);
            }
        });
        it('har ingen tomter eller byggverk oppå hverandre', () => {
            plan.tomter.forEach(([x, y], i) =>
                plan.tomter.slice(i + 1).forEach(([a, b]) => {
                    expect(Math.abs(a - x) >= 112 || Math.abs(b - y) >= 84).toBe(true);
                })
            );
        });
        it('har plass til alt byen kan bygge, fra første dag', () => {
            const { bygg, kanskje } = VERDENSBYER[id];
            for (const slag of [...bygg, ...kanskje]) {
                const forste = by.tomter.findIndex((_, i) => passer(id, i, slag));
                expect(forste, `${slag} i ${id}`).toBeGreaterThanOrEqual(0);
                expect(forste, `${slag} i ${id}`).toBeLessThan(by.aapner[id === 'lubeck' ? 3 : 1]);
            }
        });
        it('har navn på alle trinnene i byggverkene', () => {
            for (const slag of Object.keys(by.verk) as Verkslag[]) {
                const v = verkdef(id, slag);
                expect(v.tekst.length).toBeGreaterThan(30);
                expect(v.tekst.length).toBeLessThan(140);
                for (const t of v.trinn) expect(t.navn).toBeTruthy();
                const o = OPPSKRIFTER[id]?.verk[slag]?.trinn;
                if (o) expect(o.length).toBe(v.trinn.length);
            }
        });
    });
    it('bruker bare bydeler som finnes', () => {
        for (const o of Object.values(OPPSKRIFTER))
            for (const t of o.tomter.replace(/ /g, '')) expect(DELTEGN[t]).toBeTruthy();
    });
});
