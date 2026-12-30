// Det sekken og benkene sier om utstyr: hva du kan få i neste omgang, hvor du lager det, og hva det gir.

import { describe, expect, it } from 'vitest';
import { eies, hvor, navnPaa, veien } from '../oppskrift';
import {
    PLASSER,
    gevinsten,
    neste,
    oppskriften,
    utstyrFra,
    verdien,
    type Utstyrsplass,
} from './neste';
import { har, gi, lesPaa, pakkPaa, rensPaa } from './skatter';
import { nySpiller, paaOya } from './spiller';
import { OPPSKRIFTER, SEKKENE, settet, TOMT, tomSekk, xpFor, type Trinn } from './ting';

const toppen = (k: Utstyrsplass) => (k === 'sekk' ? SEKKENE.length - 1 : 5),
    ny = () => nySpiller('Rask rev', 0);

describe('det neste du kan få', () => {
    it('har med hver plass, akkurat én gang', () => {
        expect([...PLASSER].sort()).toEqual(Object.keys(TOMT).sort());
    });
    it('finnes på hver plass, hele veien til toppen', () => {
        for (const k of PLASSER) {
            for (let n = 1; n <= toppen(k); n++) {
                const op = neste({ ...TOMT, [k]: n - 1 }, k)!;
                expect(op, `${k} ${n}`).toBeTruthy();
                expect(utstyrFra(op)).toEqual([k, n]);
                expect(op).toBe(oppskriften(k, n));
                expect(navnPaa(op).length).toBeGreaterThan(3);
            }
            expect(neste({ ...TOMT, [k]: toppen(k) }, k)).toBeNull();
        }
    });
    it('sier alltid hva det gir, i forhold til det du har', () => {
        const u = { ...TOMT, klaer: 1 as Trinn, oks: 1 as Trinn, vaapen: 1 as Trinn };
        expect(gevinsten(u, 'klaer', 2, 1)).toBe('Vern 16 → 30 (+14)');
        expect(gevinsten(u, 'hjelm', 2, 1)).toBe('Vern 0 → 9 (+9)');
        expect(gevinsten(u, 'vaapen', 2, 1)).toBe('Skade 6 → 8 (+2)');
        expect(gevinsten(u, 'oks', 2, 1)).toBe('Halvannen gang så rask som steinøksa');
        expect(gevinsten(u, 'hakke', 1, 1)).toBe('Da kan du hakke i stein');
        expect(gevinsten(u, 'sekk', 1, 1)).toBe('10 plasser, nå 4');
        for (const k of PLASSER)
            for (let n = 0; n <= toppen(k); n++) {
                expect(verdien({ ...TOMT, [k]: n }, k, 5).length, `${k} ${n}`).toBeLessThan(48);
                if (n) expect(gevinsten({ ...TOMT, [k]: n - 1 }, k, n, 5).length).toBeLessThan(48);
            }
    });
    it('viser at tallet på skade går opp for hvert våpen, også når det er rundet av', () => {
        for (const slaas of [1, 8, 20, 40])
            for (let n = 1; n <= 5; n++) {
                const [b, a] = gevinsten({ ...TOMT, vaapen: (n - 1) as Trinn }, 'vaapen', n, slaas)
                    .match(/\d+/g)!
                    .map(Number);
                expect(a, `våpen ${n} på nivå ${slaas}`).toBeGreaterThan(b);
            }
    });
    it('sier hvem som har benken, på øya og i byen', () => {
        const s = ny();
        expect(paaOya(s)).toBe(true);
        expect(hvor(s, 'arbeidsbenk')).toBe('hos Runa');
        s.gjort.iland = 1;
        expect(hvor(s, 'arbeidsbenk')).toContain('ved arbeidsbenken');
        expect(hvor(s, 'smie')).toBe('hos Embla i smia');
    });
    it('vet hva du alt har, også når det du har, er bedre', () => {
        const s = ny();
        expect(eies(s, oppskriften('hjelm', 1)!)).toBe(false);
        s.utstyr.hjelm = 3;
        expect(eies(s, oppskriften('hjelm', 1)!)).toBe(true);
        expect(eies(s, oppskriften('hjelm', 4)!)).toBe(false);
        // Handelsmannen selger sekker. Har du en stor nok fra før, trenger du ikke sy den.
        s.sekk = tomSekk(SEKKENE[2].plasser);
        expect(eies(s, oppskriften('sekk', 2)!)).toBe(true);
        expect(eies(s, oppskriften('sekk', 3)!)).toBe(false);
        expect(
            eies(
                s,
                OPPSKRIFTER.find((o) => o.id === 'barre')!
            )
        ).toBe(false);
    });
    it('sier hva du kan gjøre når du ikke er god nok ennå', () => {
        const s = ny(),
            bryne = oppskriften('klaer', 2)!;
        for (const xp of [0, 60, xpFor(bryne.niva) - 1]) {
            s.xp.smi = xp;
            expect(veien(s, bryne)).toMatch(/^(Lag|Øv) .+/);
            expect(veien(s, bryne).length).toBeLessThan(70);
        }
        // Heller noe du får bruk for, enn mange barrer.
        const oks = oppskriften('oks', 3)!;
        s.xp.smi = xpFor(oks.niva) - 400;
        expect(veien(s, oks)).toBe('Øv på å smi: lag mer utstyr i smia først');
        const barre = OPPSKRIFTER.find((o) => o.id === 'jernbarre')!;
        s.xp.smi = xpFor(barre.niva) - 400;
        // Noen oppskrifter må en mester lære bort. Da er det det du får vite først.
        expect(veien(s, barre)).toBe('Embla kan lære deg det');
        s.gjort['laert:alt'] = 1;
        expect(veien(s, barre)).toBe('Øv på å smi: lag mer utstyr i smia først');
        s.xp.smi = xpFor(oks.niva) - 300;
        expect(veien(s, oks)).toBe('Øv på å smi: lag kobberbrynje og kobberskjold først');
        s.xp.smi = xpFor(oks.niva) - 200;
        expect(veien(s, oks)).toBe('Øv på å smi: lag kobberbrynje først');
        s.xp.smi = xpFor(bryne.niva) - 10;
        s.utstyr = { ...TOMT, vaapen: 2, oks: 2, hakke: 2, hjelm: 2, skjold: 2 };
        expect(veien(s, bryne)).toBe('Øv på å smi: lag 1 kobberbarre i ovnen først');
    });
});

describe('et helt sett', () => {
    it('er klær, hjelm og skjold av det samme', () => {
        expect(settet(TOMT)).toBe(0);
        for (const n of [1, 2, 3, 4, 5] as Trinn[]) {
            expect(settet({ ...TOMT, klaer: n, hjelm: n, skjold: n })).toBe(n);
            expect(settet({ ...TOMT, klaer: n, hjelm: n, skjold: (n - 1) as Trinn })).toBe(0);
        }
    });
});

describe('å gjemme hjelmen', () => {
    it('huskes, og ødelegger ikke det du har på deg fra samlingen', () => {
        const s = ny();
        gi(s, 'krone');
        const paa = lesPaa(s.paa);
        s.paa = pakkPaa({ ...paa, bar: 1 });
        expect(lesPaa(s.paa)).toEqual({ ...paa, bar: 1 });
        // Tjeneren vasker det eleven sender. Valget skal overleve det.
        expect(lesPaa(rensPaa(s)).bar).toBe(1);
        s.paa = pakkPaa({ ...lesPaa(s.paa), bar: 0 });
        expect(lesPaa(s.paa).bar).toBeUndefined();
        expect(har(s, 'krone')).toBe(true);
    });
    it('er av hos alle som har spilt før', () => {
        for (const gammel of [undefined, 0, 7, 63 + 64 * 31])
            expect(lesPaa(gammel).bar).toBeUndefined();
    });
});
