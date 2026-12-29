import { describe, expect, it } from 'vitest';
import { Hoyder } from './flater';
import {
    ETASJE,
    KLOSS,
    RUTE,
    STEG,
    STIGNING,
    bunn,
    finnPlass,
    formene,
    gyldig,
    opptatt,
    pakk,
    pakkOpp,
    plass,
    takene,
    x0,
    yFor,
    z0,
    type Kloss,
    type Klosslag,
} from './klosser';
import { bakke } from './kart';

const T = { x: -128, z: 118 };
const H = Math.ceil((bakke(T.x, T.z) + 1 - bunn(T)) / STEG);
const k = (t: Klosslag, i: number, j: number, h = H, r = 0): Kloss => ({ t, i, j, h, r });
const midt = (i: number, j: number) => ({
    x: x0(T) + (i + 0.5) * RUTE,
    z: z0(T) + (j + 0.5) * RUTE,
});
const pek = (x: number, z: number, y: number, paa: 'bakke' | 'gulv' | 'vegg', dx = 0, dz = 1) => ({
    x,
    y,
    z,
    fx: x - dx * 0.2,
    fz: z - dz * 0.2,
    paa,
    dx,
    dz,
});
/** Et hus på to ganger to ruter, med dør mot sør. */
const HUS = [
    ...[0, 1].flatMap((i) => [0, 1].map((j) => k('gulv', 4 + i, 4 + j))),
    k('vegg', 4, 4),
    k('vegg', 5, 4),
    k('dor', 4, 6, H, 2),
    k('vegg', 5, 6, H, 2),
    k('vegg', 4, 4, H, 1),
    k('vegg', 4, 5, H, 1),
    k('vindu', 6, 4, H, 3),
    k('vegg', 6, 5, H, 3),
];

describe('byggeklossene', () => {
    it('pakkes til en kort tekst og tilbake', () => {
        expect(pakkOpp(pakk(HUS))).toEqual(HUS);
        expect(pakk(HUS).length / HUS.length).toBeLessThan(7);
        expect(gyldig(pakk(HUS))).toBe(true);
        expect(gyldig('<b>')).toBe(false);
        expect(pakkOpp('zzzzzzzzzzz.0.')).toBeInstanceOf(Array);
    });
    it('legger det første gulvet på bakken, og det neste inntil', () => {
        const a = midt(4, 4),
            g = finnPlass(T, [], 'gulv', pek(a.x, a.z, bakke(a.x, a.z), 'bakke'), 0)!;
        expect([g.i, g.j]).toEqual([4, 4]);
        expect(yFor(T, g.h)).toBeGreaterThan(bakke(a.x, a.z) - 0.3);
        const b = midt(5, 4),
            n = finnPlass(T, [g], 'gulv', pek(b.x, b.z, bakke(b.x, b.z), 'bakke'), 0)!;
        expect(n.h).toBe(g.h);
    });
    it('setter veggen på kanten av gulvet du peker mot, med utsiden ut', () => {
        const g = k('gulv', 4, 4),
            m = midt(4, 4),
            v = finnPlass(T, [g], 'vegg', pek(m.x, m.z + 1.2, yFor(T, H), 'gulv'), 0)!;
        expect(v).toMatchObject({ i: 4, j: 5, h: H, r: 2 });
        expect(opptatt([g, v], { ...v, t: 'dor' })).toBe(true);
    });
    it('vender en vegg på bar bakke mot den som bygger', () => {
        const m = midt(6, 6),
            y = bakke(m.x, m.z);
        expect(finnPlass(T, [], 'vegg', pek(m.x + 0.3, m.z, y, 'bakke', 0, 1), 0)!.r % 2).toBe(0);
        expect(finnPlass(T, [], 'vegg', pek(m.x, m.z + 0.3, y, 'bakke', 1, 0), 0)!.r % 2).toBe(1);
    });
    it('legger taket oppå veggene, men ikke i løse lufta', () => {
        const m = midt(4, 4),
            t = finnPlass(T, HUS, 'tak', pek(m.x, m.z, yFor(T, H), 'gulv'), 0)!;
        expect(t).toMatchObject({ i: 4, j: 4, h: H + ETASJE });
        const u = midt(9, 9);
        expect(finnPlass(T, HUS, 'tak', pek(u.x, u.z, bakke(u.x, u.z), 'bakke'), 0)).toBeNull();
    });
    it('gir taket møne på midten og like høye kanter', () => {
        const tak = [0, 1].flatMap((i) => [0, 1].map((j) => k('tak', 4 + i, 4 + j, H + ETASJE))),
            [f] = takene(tak),
            alle = [...f.hoyder.values()].flat();
        expect(f.halve.size).toBe(16);
        expect(Math.min(...alle)).toBe(0);
        expect(Math.max(...alle)).toBeCloseTo(2 * STIGNING);
    });
    it('kan gås i: gulvet bærer, veggen stopper, døra slipper deg inn', () => {
        const h = new Hoyder();
        h.sett('hus', formene(T, HUS));
        const y = yFor(T, H),
            m = midt(4, 5);
        expect(h.stotte(m.x, m.z, y + 0.3)).toBeCloseTo(y);
        const vegg = { x: midt(5, 5).x, z: midt(5, 5).z + 1.4 },
            for_ = vegg.z;
        h.skyvUt(vegg, 0.35, y);
        expect(vegg.z).toBeLessThan(for_ - 0.1);
        const dor = { x: m.x, z: m.z + 1.4 };
        h.skyvUt(dor, 0.35, y);
        expect(dor.z).toBeCloseTo(m.z + 1.4);
    });
    it('lar en ny elev bygge fra første stund', () => {
        for (const t of ['gulv', 'vegg', 'dor', 'tak'] as const) {
            expect(KLOSS[t].niva).toBe(1);
            expect(KLOSS[t].koster).toEqual([['tre', 1]]);
        }
        expect(plass(T, k('gulv', 0, 0)).x).toBe(T.x - 16.5);
    });
});
