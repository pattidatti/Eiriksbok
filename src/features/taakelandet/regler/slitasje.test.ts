import { describe, expect, it } from 'vitest';
import { nySpiller, medVern } from './spiller';
import { klespris } from './utseende';
import { helhet, prisForAlt, reparasjoner, reparer, slit, slitAvFall, virkning } from './slitasje';

const med = () => {
    const s = nySpiller('Test', 1);
    s.utstyr.vaapen = 2;
    s.utstyr.hjelm = 2;
    return s;
};

describe('slitasje', () => {
    it('sliter ikke på det de nye har laget selv', () => {
        const s = med();
        s.utstyr.vaapen = 1;
        expect(slit(s, 'vaapen', 10000)).toBeNull();
        expect(reparasjoner(s)).toEqual([]);
    });
    it('sier fra når delen blir slitt og utslitt, og virker da halvt', () => {
        const s = med();
        expect(slit(s, 'vaapen', 399)).toBeNull();
        expect(slit(s, 'vaapen', 1)).toBe('slitt');
        expect(virkning(s, 'vaapen')).toBe(1);
        expect(slit(s, 'vaapen', 500)).toBe('utslitt');
        expect(slit(s, 'vaapen', 1)).toBeNull();
        expect(virkning(s, 'vaapen')).toBe(0.5);
        expect(s.utstyr.vaapen).toBe(2);
    });
    it('utslitte klær stopper ingen slag', () => {
        const s = med();
        slit(s, 'hjelm', 999);
        expect(medVern(s).hjelm).toBe(0);
        expect(s.utstyr.hjelm).toBe(2);
    });
    it('et fall tar en tidel', () => {
        const s = med();
        slitAvFall(s);
        expect(helhet(s, 'vaapen')).toBeCloseTo(0.9);
        expect(helhet(s, 'hjelm')).toBeCloseTo(0.9);
    });
    it('koster mynter å reparere, og bare når du har råd', () => {
        const s = med();
        slit(s, 'vaapen', 500);
        slit(s, 'hjelm', 100);
        const l = reparasjoner(s);
        expect(prisForAlt(l)).toBe(50);
        s.penger = 49;
        expect(reparer(s, l)).toBe(false);
        s.penger = 60;
        expect(reparer(s, l)).toBe(true);
        expect(s.penger).toBe(10);
        expect(reparasjoner(s)).toEqual([]);
    });
});

describe('nye klær', () => {
    it('blir dyrere for hver gang, opp til et tak', () => {
        expect([0, 1, 2, 3, 10].map((n) => klespris({ nyklaer: n }))).toEqual([
            25, 50, 100, 200, 1600,
        ]);
        expect(klespris({})).toBe(25);
    });
});
