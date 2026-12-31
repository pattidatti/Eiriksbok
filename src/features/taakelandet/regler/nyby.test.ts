import { describe, expect, it } from 'vitest';
import { bakke, elvFraByen, hoyde } from './kart';
import {
    BYMIDT,
    NYBY,
    PORTER,
    byhusene,
    nybyhoyde,
    tilGate,
    utAvByen,
    utenfor,
    vedNyby,
    PLASSER,
    nybystein,
    nybyOpptatt,
} from './nyby';

describe('prøvebyen Lyktestad', () => {
    it('ligger i landet, og kan slås av', () => {
        expect(NYBY).toEqual({ paa: true, prove: false, ekte: false, natt: false });
        NYBY.paa = false;
        expect(vedNyby(BYMIDT.x, BYMIDT.z, 60)).toBe(false);
        const foer = hoyde(BYMIDT.x, BYMIDT.z);
        expect(nybyhoyde(BYMIDT.x, BYMIDT.z, foer)).not.toBe(foer);
        NYBY.paa = true;
        expect(bakke(BYMIDT.x, BYMIDT.z)).not.toBe(foer);
    });
    it('rører ikke landet et stykke utenfor muren', () => {
        for (let a = 0; a < 6.28; a += 0.3)
            expect(nybyhoyde(BYMIDT.x + Math.sin(a) * 290, BYMIDT.z + Math.cos(a) * 290, 7)).toBe(
                7
            );
    });
    it('har mange hus, alle innenfor muren og utenfor gatene', () => {
        const hus = byhusene(elvFraByen);
        expect(hus.length).toBeGreaterThan(150);
        const aapne = hus.filter((h) => h.aapen).length;
        expect(aapne).toBeGreaterThan(40);
        for (const h of hus) {
            expect(utenfor(h.x, h.z)).toBeLessThan(-5);
            // Døra vender ut mot luft, ikke inn i et annet hus.
            const x = h.x + Math.sin(h.r) * (h.b / 2 + 1.6),
                z = h.z + Math.cos(h.r) * (h.b / 2 + 1.6);
            for (const o of hus) {
                if (o === h) continue;
                const dx = x - o.x,
                    dz = z - o.z,
                    c = Math.cos(o.r),
                    s = Math.sin(o.r);
                expect(
                    Math.abs(dx * c - dz * s) < o.l / 2 && Math.abs(dx * s + dz * c) < o.b / 2
                ).toBe(false);
            }
        }
    });
    it('har gata gjennom begge portene', () => {
        for (const p of PORTER) expect(tilGate(p.x, p.z)).toBeLessThan(0);
    });
    it('flytter den som står i et hus ut i gata, og lar resten være', () => {
        for (const h of byhusene(elvFraByen).slice(0, 40)) {
            const ut = utAvByen(h.x + BYMIDT.x, h.z + BYMIDT.z, elvFraByen)!;
            expect(tilGate(ut.x - BYMIDT.x, ut.z - BYMIDT.z)).toBeLessThan(0);
            expect(utAvByen(ut.x, ut.z, elvFraByen)).toBeNull();
        }
        expect(utAvByen(0, 0, elvFraByen)).toBeNull();
    });
});

describe('plassene foran det du bruker', () => {
    it('er steinlagt og uten trær', () => {
        for (const p of PLASSER) {
            const [x, z] = [BYMIDT.x + p.x, BYMIDT.z + p.z];
            expect(nybystein(x, z)).toBeGreaterThan(0.9);
            expect(nybyOpptatt(x, z, 0, () => Infinity)).toBe(true);
        }
    });
});
