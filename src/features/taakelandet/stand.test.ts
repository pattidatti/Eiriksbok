import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Tavle } from './stand';

const tekster = (t: Tavle) => t.s.meldinger.map((m) => m.tekst);

describe('beskjedene nederst', () => {
    beforeEach(() => void vi.useFakeTimers());
    afterEach(() => void vi.useRealTimers());

    it('venter mens du ser i speilet', () => {
        const t = new Tavle();
        t.sett({ vindu: 'speil' });
        t.si('Noen har mistet mynter her.');
        vi.advanceTimersByTime(9000);
        expect(tekster(t)).toEqual([]);
        t.sett({ vindu: null });
        vi.advanceTimersByTime(500);
        expect(tekster(t)).toEqual(['Noen har mistet mynter her.']);
    });
    it('viser svaret på det du trykket på, og varsler, med en gang', () => {
        const t = new Tavle();
        t.sett({ vindu: 'speil' });
        vi.advanceTimersByTime(5000);
        t.trykk();
        t.si('Du er ikke sulten.');
        expect(tekster(t)).toEqual(['Du er ikke sulten.']);
        vi.advanceTimersByTime(8000);
        t.si('Du mistet de andre.', 'varsel');
        expect(tekster(t)).toEqual(['Du mistet de andre.']);
    });
    it('tar bort en beskjed når du ser i speilet, og viser den igjen etterpå', () => {
        const t = new Tavle();
        t.si('Følg pila til Embla.');
        expect(tekster(t)).toHaveLength(1);
        t.sett({ vindu: 'speil' });
        expect(tekster(t)).toEqual([]);
        vi.advanceTimersByTime(20000);
        t.sett({ vindu: null });
        vi.advanceTimersByTime(500);
        expect(tekster(t)).toEqual(['Følg pila til Embla.']);
    });
    it('kommer som vanlig med et lite vindu oppe', () => {
        const t = new Tavle();
        t.sett({ vindu: 'sekk' });
        t.si('Noen har mistet mynter her.');
        expect(tekster(t)).toEqual(['Noen har mistet mynter her.']);
    });
});
