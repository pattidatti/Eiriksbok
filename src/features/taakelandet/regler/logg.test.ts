import { describe, expect, it } from 'vitest';
import { loggen, stortFra, type Side } from './logg';
import { fornyMaal, MAAL, nySpiller } from './spiller';

const ingen = () => 0;
const finn = (l: Side[], id: string) => l.find((p) => p.id === id);
/** En som har kommet til fastlandet. */
const iByen = () => {
    const s = nySpiller('Prøve', 1);
    Object.assign(s.gjort, { iland: 1, landet: 1, hilst: 1 });
    return s;
};

describe('oppdragsboka', () => {
    it('viser bare øya for en helt ny elev', () => {
        const l = loggen(nySpiller('Ny', 1), ingen);
        expect(l.map((p) => p.id)).toEqual(['kap:oya']);
        expect(l[0].steg).toEqual([{ tekst: MAAL[0].tekst, gjort: false, naa: true }]);
        expect(l[0].skjult).toBeGreaterThan(5);
    });
    it('røper ikke navnet på et eventyr du ikke kan begynne på', () => {
        const haugen = finn(loggen(iByen(), ingen), 'haugen')!;
        expect(haugen.tittel).toBe('Et ukjent eventyr');
        expect(haugen.laast).toContain('Tyven i byen');
        expect(haugen.vei).toBeUndefined();
    });
    it('viser hva du har gjort, og steget du står på', () => {
        const s = iByen();
        Object.assign(s.gjort, { 'lagd:sverd1': 1, krims: 1, 'krims:klesbod': 1 });
        const p = finn(loggen(s, ingen), 'tyven')!;
        expect(p.status).toBe('paagaar');
        expect(p.steg.map((q) => [q.gjort, !!q.naa])).toEqual([
            [true, false],
            [false, true],
            [true, false],
        ]);
        expect(p.steg[1].tekst).toBe('Se etter spor hos Oda ved gryta');
        expect(p.skjult).toBe(5);
    });
    it('har hele historien til den som alt er ferdig', () => {
        const s = iByen();
        Object.assign(s.gjort, { krims: 6, haug: 4, bryllup: 4, brutroll: 3, vinge: 1 });
        const l = loggen(s, ingen);
        for (const id of ['tyven', 'haugen', 'bryllupet', 'brutrollet', 'vinge', 'kap:oya']) {
            const p = finn(l, id)!;
            expect(p.status).toBe('ferdig');
            expect(p.steg.every((q) => q.gjort)).toBe(true);
            expect(p.skjult).toBe(0);
        }
    });
    it('tåler en gammel lagring', () => {
        const s = nySpiller('Gammel', 1);
        s.gjort = { hogd: 40, teig: 1, 'kjempe:dal': 1, oppdrag: 3 };
        delete s.oppdragene;
        fornyMaal(s);
        const l = loggen(s, ingen);
        expect(finn(l, 'kap:oya')!.status).toBe('ferdig');
        expect(finn(l, 'tavla:ferdige')!.tittel).toBe('3 oppdrag gjort');
        expect(finn(l, 'tavla:ferdige')!.skjult).toBe(3);
        expect(finn(l, 'tyven')!.status).toBe('ny');
    });
    it('følger oppdragene fra tavla', () => {
        const s = iByen();
        const o = { id: 'leire1', slag: 'lever', ting: 'leire', n: 10, lonn: 26 } as const;
        s.oppdragene = [{ o: { ...o, tekst: 'Ti leire', om: 'Grav ved elva.' }, fra: 0 }];
        const p = finn(
            loggen(s, () => 4),
            'tavla:leire1'
        )!;
        expect(p.steg[1]).toMatchObject({ har: 4, av: 10, naa: true });
    });
    it('vet hvilket eventyr et mål hører til', () => {
        expect(stortFra('haug:krok')).toBe(2);
        expect(stortFra('prove:smed1')).toBeNull();
    });
});
