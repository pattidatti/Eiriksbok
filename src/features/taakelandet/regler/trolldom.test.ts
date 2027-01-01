// Formlene og rutene på linja: hva du kan, hva det koster, og at ingenting blir liggende der du ikke kan bruke det.

import { describe, expect, it } from 'vitest';
import { nySpiller } from './spiller';
import { OPPSKRIFTER, TING, antall, legg, xpTil, type Tingen } from './ting';
import {
    FORMLENE,
    FORMLER,
    harRuna,
    kanFormel,
    krukka,
    leggI,
    linja,
    nyFormel,
    rutevalg,
    velgKrukke,
} from './trolldom';

const elev = (trolldom = 1, bok = true) => {
    const s = nySpiller('Rask rev', 0);
    if (bok) s.gjort.svartbok = 1;
    s.xp.trolldom = xpTil('trolldom', trolldom);
    return s;
};
/** Alt en rune er laget av, helt ned til det du henter selv. */
const oppskrift = (t: Tingen) => OPPSKRIFTER.find((o) => 'ting' in o.ut && o.ut.ting === t)!;

describe('formlene', () => {
    it('er låst til du har Svartboka', () => {
        const s = elev(99, false);
        expect(FORMLENE.filter((f) => kanFormel(s, f))).toEqual([]);
    });
    it('åpner seg en etter en når Trolldom vokser', () => {
        expect(FORMLENE.filter((f) => kanFormel(elev(1), f))).toEqual(['gnist', 'hjemgang']);
        let for_ = 0;
        for (const n of [4, 8, 12, 18, 25, 35, 45]) {
            const na = FORMLENE.filter((f) => kanFormel(elev(n), f)).length;
            expect(na, `nivå ${n}`).toBeGreaterThan(for_);
            for_ = na;
        }
        expect(for_).toBe(FORMLENE.length);
    });
    it('krever en rune som kan risses på det nivået formelen har', () => {
        for (const f of FORMLENE) {
            const { rune, niva } = FORMLER[f];
            if (!rune) continue;
            const s = elev(99);
            expect(harRuna(s, f), f).toBe(false);
            legg(s.sekk, rune, 1);
            expect(harRuna(s, f), f).toBe(true);
            const o = oppskrift(rune);
            expect(o.niva, f).toBeLessThanOrEqual(niva);
            expect(o.benk).toBe(
                rune === 'leirrune' || rune === 'skinnrune' ? 'runestein' : 'toppstein'
            );
            for (const [t] of o.inn) expect(TING[t].navn).toBeTruthy();
        }
    });
});

describe('rutene på linja', () => {
    it('tar imot nye formler i den første tomme ruta', () => {
        const s = elev(1);
        nyFormel(s, 'gnist');
        nyFormel(s, 'hjemgang');
        nyFormel(s, 'gnist');
        expect(linja(s)).toEqual(['gnist', 'hjemgang', null]);
    });
    it('bytter plass når du legger samme formel i en annen rute', () => {
        const s = elev(20);
        leggI(s, 0, 'gnist');
        leggI(s, 1, 'trollvind');
        leggI(s, 0, 'trollvind');
        expect(linja(s)).toEqual(['trollvind', 'gnist', null]);
        leggI(s, 0, null);
        expect(linja(s)).toEqual([null, 'gnist', null]);
    });
    it('viser aldri noe du ikke kan, eller noe rart fra lagringen', () => {
        const s = elev(1);
        s.linje = ['lynslag', 'toString' as never, 'gnist'];
        expect(linja(s)).toEqual([null, null, 'gnist']);
    });
    it('lar deg velge mellom det du kan', () => {
        const s = elev(4);
        expect(rutevalg(s, 5)).toEqual(['gnist', 'hjemgang', 'trollvind']);
        leggI(s, 0, 'gnist');
        expect(rutevalg(s, 5)).toContain('tom');
    });
    it('bytter krukke av seg selv når du har kastet den siste', () => {
        const s = elev();
        for (const t of ['ild', 'is', 'olje'] as const)
            s.sekk.forEach((p, i) => p?.t === t && (s.sekk[i] = null));
        expect(krukka(s)).toBeNull();
        legg(s.sekk, 'ild', 1);
        legg(s.sekk, 'is', 2);
        velgKrukke(s, 'is');
        expect(krukka(s)).toBe('is');
        s.sekk.forEach((p, i) => p?.t === 'is' && (s.sekk[i] = null));
        expect(antall(s.sekk, 'is')).toBe(0);
        expect(krukka(s)).toBe('ild');
    });
});
