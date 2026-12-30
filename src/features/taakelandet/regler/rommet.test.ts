import { describe, expect, it } from 'vitest';
import {
    RUTE,
    bunn,
    finnPlass,
    oppaaVegg,
    pakk,
    vedSiden,
    x0,
    yFor,
    z0,
    type Kloss,
    type Klosslag,
} from './klosser';
import { huset } from './rommet';
import { BYGG } from './teig';

const k = (t: Klosslag, i: number, j: number, r = 0, h = 20): Kloss => ({ t, i, j, h, r });
const paa = (...l: Kloss[]) => huset(pakk(l));
/** Veggene rundt to ganger to ruter. Døra er den siste. */
const RUNDT = [
    k('vegg', 4, 4),
    k('vegg', 5, 4),
    k('vegg', 4, 4, 1),
    k('vegg', 4, 5, 1),
    k('vegg', 6, 4, 1),
    k('vindu', 6, 5, 3),
    k('vegg', 4, 6, 2),
    k('dor', 5, 6, 2),
];
const TAKET = [4, 5].flatMap((i) => [4, 5].map((j) => k('tak', i, j, 0, 26)));

describe('huset', () => {
    it('er ferdig når rommet er tett, og ikke før', () => {
        expect(paa(...RUNDT, ...TAKET)).toMatchObject({ vegger: 4, dor: 1, tak: 1, tett: true });
        for (const uten of RUNDT)
            expect(paa(...RUNDT.filter((q) => q !== uten), ...TAKET).tett).toBe(false);
        for (const uten of TAKET)
            expect(paa(...RUNDT, ...TAKET.filter((q) => q !== uten)).tett).toBe(false);
    });
    it('kan være så lite som én rute', () => {
        const lite = [k('vegg', 2, 2), k('vegg', 2, 2, 1), k('vegg', 3, 2, 1), k('dor', 2, 3)];
        expect(paa(...lite).tett).toBe(false);
        expect(paa(...lite, k('tak', 2, 2, 0, 26)).tett).toBe(true);
    });
    it('en løs dør eller en vegg oppå en annen er ikke et hus', () => {
        expect(paa(k('dor', 9, 9))).toMatchObject({ dor: 0, tak: 0 });
        expect(paa(k('vegg', 4, 4), k('vegg', 4, 4, 0, 26)).vegger).toBe(1);
    });
    it('tre halve skur blir ikke ett helt', () => {
        const skur = [1, 5, 9].flatMap((i) => [
            k('vegg', i, 4),
            k('vegg', i, 4, 1),
            k('dor', i + 1, 4, 1),
            k('tak', i, 4, 0, 26),
        ]);
        const h = paa(...skur);
        expect(h.vegger).toBe(3);
        expect(h.dor + h.tak).toBe(0);
        expect(h.tett).toBe(false);
    });
    it('sier hva som mangler på slutten', () => {
        expect(paa(...RUNDT.slice(2), ...TAKET).raad).toBe('Tett hullene i veggen: 2 igjen');
        const stort = [
            k('vegg', 4, 4),
            k('vegg', 5, 4),
            k('vegg', 6, 4),
            ...[4, 5].flatMap((j) => [k('vegg', 4, j, 1), k('vegg', 7, j, 1)]),
            k('vegg', 4, 6),
            k('dor', 5, 6),
            k('vegg', 6, 6),
        ];
        expect(paa(...stort, ...TAKET).raad).toBe('Legg tak over hele rommet: 2 igjen');
    });
    it('to etasjer med døra nederst er også et hus', () => {
        const opp = RUNDT.map((q) => ({ ...q, t: 'vegg' as const, h: q.h + 6 }));
        expect(paa(...RUNDT, ...opp, ...TAKET.map((q) => ({ ...q, h: 32 }))).tett).toBe(true);
    });
    it('tallene går aldri ned når du bygger noe', () => {
        let frø = 7;
        const tilf = (n: number) => (frø = (frø * 48271) % 2147483647) % n;
        for (let runde = 0; runde < 60; runde++) {
            const l: Kloss[] = [];
            let sist = [0, 0, 0, 0];
            for (let n = 0; n < 45; n++) {
                const t = (['vegg', 'vegg', 'vegg', 'dor', 'tak', 'tak', 'gulv'] as const)[tilf(7)],
                    i = 3 + tilf(3),
                    j = 3 + tilf(3),
                    r = tilf(2);
                if (
                    l.some(
                        (q) =>
                            q.i === i &&
                            q.j === j &&
                            (t === 'tak' || t === 'gulv'
                                ? q.t === t
                                : q.r === r && q.t !== 'tak' && q.t !== 'gulv')
                    )
                )
                    continue;
                l.push(k(t, i, j, t === 'tak' || t === 'gulv' ? 0 : r, t === 'tak' ? 26 : 20));
                const h = paa(...l),
                    naa = [h.vegger, h.dor, h.tak, +h.tett].map((v, q) =>
                        Math.min(v, [4, 1, 4, 1][q])
                    );
                naa.forEach((v, q) => expect(v).toBeGreaterThanOrEqual(sist[q]));
                sist = naa;
            }
        }
    });
});
describe('neste vegg', () => {
    it('går rundt gulvet til rommet er helt', () => {
        const l = [4, 5].flatMap((i) => [4, 5].map((j) => k('gulv', i, j)));
        l.push(k('vegg', 4, 4));
        for (let n = 0; n < 7; n++) l.push(vedSiden(l, k('vegg', 4, 4, 0, 26))!);
        const kanter = new Set(l.slice(4).map((q) => `${q.i},${q.j},${q.r % 2}`));
        expect(kanter.size).toBe(8);
        expect(l.slice(4).every((q) => q.h === 20)).toBe(true);
        // Nå er det tett, og da er det bare oppover igjen.
        expect(vedSiden(l, k('vegg', 4, 4, 0, 26))).toBeNull();
        l[5] = { ...l[5], t: 'dor' };
        expect(paa(...l.slice(4), ...TAKET).tett).toBe(true);
    });
    it('går rett fram på gresset', () => {
        const l = [k('vegg', 4, 4)];
        for (let n = 0; n < 3; n++) l.push(vedSiden(l, k('vegg', 4, 4, 0, 26))!);
        expect(l.every((q) => q.j === 4 && q.r === 0 && q.h === 20)).toBe(true);
        expect(new Set(l.map((q) => q.i)).size).toBe(4);
    });
});
describe('siktet på huset', () => {
    const T = { x: -128, z: 118 },
        gulv = [4, 5].flatMap((i) => [4, 5].map((j) => k('gulv', i, j))),
        pek = (y: number, paa: 'bakke' | 'vegg') => ({
            x: x0(T) + 4.5 * RUTE,
            z: z0(T) + 4 * RUTE - 0.1,
            fx: x0(T) + 4.5 * RUTE,
            fz: z0(T) + 4 * RUTE - 0.3,
            y: yFor(T, y),
            paa,
            dx: 0,
            dz: 1,
        });
    it('peker du på foten av en vegg, får du plassen ved siden av', () => {
        expect(bunn(T)).toBeLessThan(yFor(T, 20));
        const l = [...gulv, k('vegg', 4, 4)],
            svar = finnPlass(T, l, 'vegg', pek(18, 'vegg'), 0)!;
        expect(oppaaVegg(l, svar)).toBe(true);
        expect(vedSiden(l, svar)).toMatchObject({ h: 20 });
    });
    it('taket dekker rommet bak veggen før gresset foran', () => {
        const l = [...gulv, k('vegg', 4, 4), k('vegg', 5, 4), k('vegg', 4, 6)];
        for (const j of [4, 5]) {
            const tak = finnPlass(T, l, 'tak', pek(21, 'vegg'), 0)!;
            expect(tak).toMatchObject({ i: 4, j, h: 26 });
            l.push(tak);
        }
    });
});
describe('det første teltet', () => {
    it('trenger ikke skinnet du nettopp fikk av Tyra', () => {
        expect(BYGG.telt.koster).toEqual([['tre', 4]]);
    });
});
