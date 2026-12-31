import { describe, expect, it } from 'vitest';
import { erEkteBesok } from './skalMales';

const elev = {
    vert: 'bok.haaland.de',
    ua: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36',
    webdriver: false,
    slaattAv: false,
};

describe('erEkteBesok', () => {
    it('teller en elev på Chromebook', () => {
        expect(erEkteBesok(elev)).toBe(true);
    });

    it('teller elever på den nye adressen også', () => {
        expect(erEkteBesok({ ...elev, vert: 'xn--lrmeg-sra.no' })).toBe(true);
    });

    it('teller ikke lokal utvikling, automatisering eller avslått enhet', () => {
        expect(erEkteBesok({ ...elev, vert: 'localhost' })).toBe(false);
        expect(erEkteBesok({ ...elev, webdriver: true })).toBe(false);
        expect(erEkteBesok({ ...elev, slaattAv: true })).toBe(false);
    });

    it.each(['HeadlessChrome/149.0', 'Mediapartners-Google', 'ClaudeBot/1.0', 'Googlebot/2.1'])(
        'teller ikke %s',
        (ua) => {
            expect(erEkteBesok({ ...elev, ua })).toBe(false);
        }
    );
});
