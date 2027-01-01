// Søket i ferdighetene: det finner alt som står i listene, også på det du trenger, og tåler vanlige skrivefeil.

import { describe, expect, it } from 'vitest';
import { belonninger } from './evner';
import { enkel, sok, trengsTil } from './ferdsok';
import { tilOppdrag } from './oppdragsting';
import { FERDIGHET, OPPSKRIFTER, type Ferdighet } from './ting';

const FERDIGHETER = Object.keys(FERDIGHET) as Ferdighet[],
    navnene = (q: string) => sok(q).treff.map((t) => t.b.navn);

describe('søket i ferdighetene', () => {
    it('finner alt du kan lære, på navnet', () => {
        for (const f of FERDIGHETER)
            for (const b of belonninger(f))
                expect(
                    sok(b.navn).treff.some((t) => t.b === b),
                    b.navn
                ).toBe(true);
    });
    it('har med hver oppskrift som ikke hører til et oppdrag, og det den trenger', () => {
        const alle = FERDIGHETER.flatMap(belonninger);
        for (const o of OPPSKRIFTER.filter((q) => !tilOppdrag(q.id))) {
            const b = alle.find((q) => q.op === o);
            expect(b, o.id).toBeDefined();
            expect(trengsTil(b!)).toBe(o.inn);
        }
    });
    it('leter i alle ferdighetene på én gang', () => {
        expect(new Set(sok('stein').treff.map((t) => t.f)).size).toBeGreaterThan(2);
    });
    it('setter navnet foran det som bare trenger tingen', () => {
        const { treff } = sok('jernbarre');
        expect(treff[0].b.navn).toBe('Jernbarre');
        expect(treff[0].trenger).toBeUndefined();
        expect(treff.find((t) => t.b.navn === 'Jernhjelm')?.trenger).toBe('Jernbarre');
    });
    it('virker uten æ, ø og å, og med store bokstaver', () => {
        expect(enkel('Kobberøks')).toBe(enkel('KOBBEROEKS'));
        expect(navnene('kobberoks')).toContain('Kobberøks');
        expect(navnene('aate')).toContain('Åte');
    });
    it('finner ferdigheten når du skriver navnet på den', () => {
        expect(sok('smi').ferdigheter).toContain('smi');
        expect(sok('kampnivå').ferdigheter).toEqual(['slaas']);
        expect(sok('nærkamp').ferdigheter).toEqual(['naerkamp']);
    });
    it('tåler en skrivefeil, og sier fra når ingenting passer', () => {
        const feil = sok('jernhjlem');
        expect(feil.ligner).toBe(true);
        expect(feil.treff[0].b.navn).toBe('Jernhjelm');
        expect(sok('qqqq')).toEqual({ ferdigheter: [], treff: [], ligner: false });
        expect(sok('  ').treff).toEqual([]);
    });
});
