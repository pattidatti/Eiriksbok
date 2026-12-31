// Chatten og navnene hos tjeneren: hvem som ser hva, og hva som blir stoppet.

import { describe, expect, it } from 'vitest';
import { elev, kjor, ny } from './testhjelp';

describe('chatten', () => {
    it('når bare dem som er nær og i samme rom', () => {
        const { t } = ny(),
            [a, b, c, d] = [1, 2, 3, 4].map((i) => elev(t, i));
        a.gaa(0, 0);
        b.gaa(20, 0);
        c.gaa(90, 0);
        d.gaa(5, 0);
        d.si(['hule', 7]);
        a.si(['sa', '  hei   der ']);
        kjor(t, 1);
        expect(b.siste('sa')).toEqual(['sa', 1, 'hei der']);
        expect(c.siste('sa')).toBeUndefined();
        expect(d.siste('sa')).toBeUndefined();
        expect(a.siste('sagt')).toEqual(['sagt', 'hei der', 1]);
    });
    it('sender aldri noe stygt videre, og gir pause etter tre', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        for (let i = 0; i < 3; i++) {
            a.si(['sa', 'din f1tte']);
            kjor(t, 3);
        }
        expect(a.alle('ikkesagt').map((u) => u[1])).toEqual(['ord', 'ord', 'stum']);
        // Ny side hjelper ikke.
        t.gikk(1);
        const a2 = elev(t, 1);
        a2.si(['sa', 'hei']);
        kjor(t, 1);
        expect(a2.siste('ikkesagt')).toEqual(['ikkesagt', 'stum']);
        expect(b.siste('sa')).toBeUndefined();
        kjor(t, 120);
        a2.si(['sa', 'hei']);
        kjor(t, 1);
        expect(b.siste('sa')).toEqual(['sa', 1, 'hei']);
    });
    it('stopper den som skriver for fort', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        a.si(...Array.from({ length: 12 }, (_, i) => ['sa', `hei ${i}`] as ['sa', string]));
        kjor(t, 1);
        expect(b.alle('sa')).toHaveLength(5);
        expect(a.siste('ikkesagt')).toEqual(['ikkesagt', 'fort']);
    });
    it('tåler tull, og er stille når den er slått av', () => {
        const { t } = ny();
        t.chat = false;
        const a = elev(t, 1),
            b = elev(t, 2);
        expect(a.siste('chat')).toBeUndefined();
        a.si(['sa', 'hei']);
        t.chat = true;
        a.si(['sa', null as never], ['sa', {} as never], ['sa', '   ']);
        kjor(t, 1);
        expect(b.siste('sa')).toBeUndefined();
    });
    it('lagrer ingenting av det som blir sagt', () => {
        const { t, L } = ny(),
            a = elev(t, 1);
        a.si(['sa', 'hemmelig hilsen']);
        kjor(t, 1);
        t.lagre();
        expect(JSON.stringify([...L.d.values()])).not.toContain('hemmelig');
    });
});
describe('eget navn', () => {
    it('kan velges fritt før du går inn, men ikke stygt og ikke likt en annens', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            navn = (e: typeof a, n: unknown) => {
                e.si(['navn', n as string]);
                kjor(t, 0.5);
                return e.siste('navn')![1];
            };
        expect(navn(a, ' ragna  stein')).toBe('Ragna stein');
        expect(navn(a, 'F1tte')).toBe('Ragna stein');
        expect(navn(a, 'Fi tte')).toBe('Ragna stein');
        expect(navn(a, null)).toBe('Ragna stein');
        expect(navn(b, 'RAGNA STEIN')).not.toBe('RAGNA STEIN');
        // Bare stor bokstav på sitt eget navn er greit.
        expect(navn(a, 'Ragna Stein')).toBe('Ragna Stein');
        t.inne.get(1)!.l.s.gjort.iland = 1;
        expect(navn(a, 'Per')).toBe('Ragna Stein');
    });
    it('blir byttet når ordet siden er kommet på lista', () => {
        const { t } = ny();
        elev(t, 1);
        t.inne.get(1)!.l.s.navn = 'Fitte';
        t.gikk(1);
        const a = elev(t, 1);
        expect(a.siste('hei')![2]!.navn).not.toBe('Fitte');
    });
});
