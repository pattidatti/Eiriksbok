// Det sekken og benkene sier om utstyr: hva du kan få i neste omgang, hvor du lager det, og hva det gir.

import { describe, expect, it } from 'vitest';
import { bedre, eies, hvor, navnPaa, veien } from '../oppskrift';
import {
    PLASSER,
    eid,
    eide,
    harSaaGod,
    nesteI,
    gevinsten,
    neste,
    oppskriften,
    taPaa,
    utstyrFra,
    verdien,
} from './neste';
import { har, gi, lesPaa, pakkPaa, rensPaa } from './skatter';
import { fornyMaal, nySpiller, paaOya } from './spiller';
import {
    antall,
    BELTE,
    heltUtstyr,
    legg,
    OPPSKRIFTER,
    plassTil,
    SEKKENE,
    settet,
    spennBelte,
    STORSTABEL,
    TOMT,
    RUSTPLASSER,
    SYDD,
    erRustplass,
    klatrepust,
    skuddAv,
    vernAv,
    tomSekk,
    toppen,
    xpTil,
    type Trinn,
    type Utstyr,
} from './ting';

const ny = () => nySpiller('Rask rev', 0);

describe('det neste du kan få', () => {
    it('har med hver plass, akkurat én gang', () => {
        expect([...PLASSER].sort()).toEqual(Object.keys(TOMT).sort());
    });
    it('finnes på hver plass, hele veien til toppen', () => {
        for (const k of PLASSER) {
            for (let n = 1; n <= toppen(k); n++) {
                // Den sydde stigen begynner rett over skinnet.
                const op =
                    n === 6
                        ? nesteI({ utstyr: { ...TOMT, [k]: 1 } }, k, true)!
                        : neste({ ...TOMT, [k]: n - 1 }, k)!;
                // Nøstebeltet får du i historien om huset som forsvant. Det kan ikke lages.
                if (k === 'belte' && n === 2) {
                    expect(op).toBeNull();
                    continue;
                }
                expect(op, `${k} ${n}`).toBeTruthy();
                expect(utstyrFra(op)).toEqual([k, n]);
                expect(op).toBe(oppskriften(k, n));
                expect(navnPaa(op).length).toBeGreaterThan(3);
            }
            expect(neste({ ...TOMT, [k]: toppen(k) }, k)).toBeNull();
            if (erRustplass(k)) expect(neste({ ...TOMT, [k]: 5 }, k)).toBeNull();
        }
    });
    it('har et sydd motstykke til hver smidde del, med litt mindre vern og full bueskade', () => {
        for (const k of RUSTPLASSER)
            for (let n = 2; n <= 5; n++) {
                const smidd = { ...TOMT, bue: 1 as Trinn, [k]: n },
                    sydd = { ...TOMT, bue: 1 as Trinn, [k]: n + 4 };
                expect(vernAv(sydd)).toBe(Math.round(vernAv(smidd) * SYDD.vern));
                expect(skuddAv(sydd)).toBe(skuddAv({ bue: 1 }));
                expect(skuddAv(smidd)).toBeLessThan(skuddAv(sydd));
                expect(klatrepust(sydd)).toBeLessThan(klatrepust(smidd));
            }
    });
    it('holder de to stigene fra hverandre', () => {
        // Glosydd brynje skal ikke stenge for kobberbrynja, og omvendt.
        const s = { utstyr: { ...TOMT, klaer: 8 as Trinn }, garderobe: {} };
        expect(harSaaGod(s, 'klaer', 2)).toBe(false);
        expect(harSaaGod(s, 'klaer', 7)).toBe(true);
        expect(nesteI(s, 'klaer', false)?.id).toBe('klaer1');
        expect(nesteI(s, 'klaer', true)?.id).toBe('klaersy5');
        taPaa(s, 'klaer', 3);
        expect(nesteI(s, 'klaer', false)?.id).toBe('klaerglo');
        expect(eid(s, 'klaer')).toBe(8);
        expect(eide(s, 'klaer')).toEqual([8, 3]);
    });
    it('sier alltid hva det gir, i forhold til det du har', () => {
        const u = { ...TOMT, klaer: 1 as Trinn, oks: 1 as Trinn, vaapen: 1 as Trinn };
        expect(gevinsten(u, 'klaer', 2, 1)).toBe('Vern 8 → 15 (+7)');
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
        for (const xp of [0, 60, xpTil('smi', bryne.niva) - 1]) {
            s.xp.smi = xp;
            expect(veien(s, bryne)).toMatch(/^(Lag|Øv) .+/);
            expect(veien(s, bryne).length).toBeLessThan(70);
        }
        // Heller noe du får bruk for, enn mange barrer.
        const oks = oppskriften('oks', 3)!;
        s.xp.smi = xpTil('smi', oks.niva) - 400;
        expect(veien(s, oks)).toBe('Øv på å smi: lag mer utstyr i smia først');
        const barre = OPPSKRIFTER.find((o) => o.id === 'jernbarre')!;
        s.xp.smi = xpTil('smi', barre.niva) - 400;
        // Noen oppskrifter må en mester lære bort. Da er det det du får vite først.
        expect(veien(s, barre)).toBe('Embla kan lære deg det');
        s.gjort['laert:alt'] = 1;
        expect(veien(s, barre)).toBe('Øv på å smi: lag mer utstyr i smia først');
        s.xp.smi = xpTil('smi', oks.niva) - 250;
        expect(veien(s, oks)).toBe('Øv på å smi: lag kobberskjold og kobberbrynje først');
        s.xp.smi = xpTil('smi', oks.niva) - 130;
        expect(veien(s, oks)).toBe('Øv på å smi: lag kobberskjold først');
        s.xp.smi = xpTil('smi', bryne.niva) - 10;
        s.utstyr = {
            ...TOMT,
            vaapen: 2,
            oks: 2,
            hakke: 2,
            hjelm: 2,
            skjold: 2,
            bukser: 2,
            skuldre: 2,
        };
        expect(veien(s, bryne)).toBe('Øv på å smi: lag 1 kobberbarre i ovnen først');
    });
});

describe('et helt sett', () => {
    it('er alt som gir vern, av det samme', () => {
        expect(settet(TOMT)).toBe(0);
        for (const n of [1, 2, 3, 4, 5] as Trinn[]) {
            const helt = { ...TOMT, klaer: n, bukser: n, skuldre: n, hjelm: n, skjold: n };
            expect(settet(helt)).toBe(n);
            for (const k of ['klaer', 'bukser', 'skuldre', 'hjelm', 'skjold'] as const)
                expect(settet({ ...helt, [k]: n - 1 }), k).toBe(0);
        }
    });
});

describe('de nye plassene på kroppen', () => {
    /** Vernet i klær, hjelm og skjold før klærne ble delt i brynje, bukse og skuldre. */
    const FOR = [
        [0, 16, 30, 53, 75, 109],
        [0, 4, 9, 17, 25, 37],
        [0, 5, 10, 19, 27, 40],
    ];
    it('gir ingen lavere tall enn før, uansett hva de hadde på seg', () => {
        for (let k = 0; k < 6; k++)
            for (let h = 0; h < 6; h++)
                for (let s = 0; s < 6; s++) {
                    const gammel = { ...ny(), gjort: { trinn: 1, iland: 1 } },
                        u = { vaapen: 1, oks: 1, hakke: 1, klaer: k, hjelm: h, skjold: s, sekk: 0 };
                    gammel.utstyr = u as Utstyr;
                    fornyMaal(gammel);
                    expect(vernAv(gammel.utstyr)).toBe(FOR[0][k] + FOR[1][h] + FOR[2][s]);
                    expect(gammel.utstyr.bukser).toBe(k);
                    // Én gang er nok. Bytter du bukse etterpå, blir den stående.
                    gammel.utstyr.bukser = 0;
                    fornyMaal(gammel);
                    expect(gammel.utstyr.bukser).toBe(0);
                }
    });
    it('leser en elev som sender utstyr fra en eldre side', () => {
        const u = heltUtstyr({ klaer: 3, hjelm: 2 });
        expect(u).toEqual({ ...TOMT, klaer: 3, bukser: 3, skuldre: 3, hjelm: 2 });
        expect(heltUtstyr({ ...TOMT, klaer: 3 }).bukser).toBe(0);
    });
    it('koster til sammen det samme som da klærne var én ting', () => {
        const pris = (trinn: number) => {
            const ut: Record<string, number> = {};
            for (const k of ['klaer', 'bukser', 'skuldre'] as const)
                for (const [t, n] of oppskriften(k, trinn)!.inn) ut[t] = (ut[t] ?? 0) + n;
            return ut;
        };
        expect(pris(1)).toEqual({ skinn: 4 });
        expect(pris(2)).toEqual({ barre: 7, skinn: 3 });
        expect(pris(3)).toEqual({ jernbarre: 7, skinn: 4 });
        expect(pris(4)).toEqual({ varmestein: 12, jernbarre: 6 });
        expect(pris(5)).toEqual({ stjernemalm: 10, jernbarre: 6 });
    });
    it('tar vare på det du hadde, så du kan bytte tilbake', () => {
        const s = ny();
        taPaa(s, 'hjelm', 1);
        expect(s.garderobe).toEqual({});
        taPaa(s, 'hjelm', 3);
        expect(eide(s, 'hjelm')).toEqual([3, 1]);
        taPaa(s, 'hjelm', 1);
        expect(s.utstyr.hjelm).toBe(1);
        expect(eid(s, 'hjelm')).toBe(3);
        expect(eide(s, 'hjelm')).toEqual([3, 1]);
        // Det neste er bedre enn det beste du eier, ikke bare enn det du har på deg.
        expect(utstyrFra(bedre(s, 'hjelm')!)).toEqual(['hjelm', 4]);
        expect(eies(s, oppskriften('hjelm', 3)!)).toBe(true);
    });
    it('gir plass til flere krukker med belte, men ikke flere enn tjeneren godtar', () => {
        const s = tomSekk(1);
        legg(s, 'ild', 40);
        expect(antall(s, 'ild')).toBe(10);
        spennBelte(s, 1);
        expect(plassTil(s, 'ild')).toBe(BELTE[1].stabel - 10);
        legg(s, 'ild', 40);
        expect(antall(s, 'ild')).toBe(BELTE[1].stabel);
        expect(BELTE.every((b) => b.stabel <= STORSTABEL)).toBe(true);
        // Tar du av beltet, mister du ingenting.
        spennBelte(s, 0);
        expect(plassTil(s, 'ild')).toBe(0);
        expect(antall(s, 'ild')).toBe(BELTE[1].stabel);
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
