import { describe, expect, it } from 'vitest';
import { delbarAdresse, erPublisert, visVert } from './adresse';

describe('adresse', () => {
    it('viser den adressen eleven er på', () => {
        expect(visVert('xn--lrmeg-sra.no')).toBe('lærmeg.no');
        expect(visVert('bok.haaland.de')).toBe('bok.haaland.de');
        expect(delbarAdresse('/spill', 'xn--lrmeg-sra.no')).toBe('https://xn--lrmeg-sra.no/spill');
        expect(delbarAdresse('/spill', 'localhost')).toBe('https://bok.haaland.de/spill');
    });

    it('skriver lærmeg.no slik nettleseren gjør', () => {
        expect(new URL('https://lærmeg.no').hostname).toBe('xn--lrmeg-sra.no');
    });

    it('kjenner bare de to adressene boken ligger på', () => {
        expect(erPublisert('bok.haaland.de')).toBe(true);
        expect(erPublisert('xn--lrmeg-sra.no')).toBe(true);
        expect(erPublisert('laermeg.no')).toBe(false);
        expect(erPublisert('localhost')).toBe(false);
    });
});
