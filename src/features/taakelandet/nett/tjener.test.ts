import { pakk } from '../regler/klosser';
import { OYA } from '../regler/oya';
import { PROVER } from '../regler/prover';
import { paaOya } from '../regler/spiller';
import { lesPaa, pakkPaa, skatt } from '../regler/skatter';
import { pakkUtseende } from '../regler/utseende';
import { describe, expect, it, vi } from 'vitest';
import { DALGROTTA, STED } from '../regler/kart';
import { beboere, lagHule } from '../regler/hule';
import { FESTNINGER, dagnummer, fyllRing } from '../regler/festninger';
import { jonsFiender } from '../regler/jonsflokk';
import { VERV, livFor, nyttKryp, type Kryp } from '../regler/kryp';
import { fyllStor, storleirVed } from '../regler/storleirer';
import { MERMAKS, type Manus } from '../regler/manus';
import { EGNE_KORT, KORT } from '../regler/scener';
import { FLAGG, pakkKryp, pakkUt, vervI } from './pakker';
import { kampnivaFor, legg, tomSekk } from '../regler/ting';
import { BRUA } from '../regler/brutroll';
import { BERGET } from '../regler/bryllup';
import { flyttTeig } from '../regler/flytting';
import { NYBYGGERTOMTER, forsteGrend, fulleGrender, iVeienFor, ledigeI } from '../regler/tomter';
import { erFolkenavn } from '../regler/navn';
import type { Inn, Krypdata } from './pakker';
import { Tjener } from './tjener';
import { elev, kjor, ny } from './testhjelp';

// Mange tusen steg i hver prøve. På en travel maskin tar det mer enn de fem sekundene som er vanlig.
vi.setConfig({ testTimeout: 60_000 });

const TAAKE = STED.find((s) => s.land === 'taake')!;

describe('tjeneren', () => {
    it('gir nye elever et navn fra lista og husker dem', () => {
        const { L, t, klokke } = ny(),
            a = elev(t, 11);
        const s = a.siste('hei')![2]!;
        expect(erFolkenavn(s.navn)).toBe(true);
        a.si(['lagre', { ...s, penger: 70, navn: 'Et stygt navn' }]);
        t.gikk(11);
        const t2 = new Tjener(L, klokke),
            b = elev(t2, 11);
        expect(b.siste('hei')![2]).toMatchObject({ penger: 70, navn: s.navn });
    });
    it('husker eleven når siden lastes på nytt med en gang', () => {
        const { t } = ny(),
            a = elev(t, 1),
            s = a.siste('hei')![2]!;
        a.si(['lagre', { ...s, penger: 44 }]);
        expect(elev(t, 1).siste('hei')![2]).toMatchObject({ navn: s.navn, penger: 44 });
    });
    it('viser formlene dine til dem som er nær, og husker hvor de ligger på linja', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            s = a.siste('hei')![2]!,
            { x, z } = NYBYGGERTOMTER[0];
        a.gaa(x, z);
        b.gaa(x + 12, z);
        kjor(t, 1.2);
        a.si(['f', 'gnist', x + 6, z, x, z]);
        kjor(t, 0.2);
        expect(b.siste('f')!.slice(0, 5)).toEqual(['f', 1, 'gnist', x + 6, z]);
        // Det som ikke finnes, og det som er for langt unna, blir ikke sendt videre.
        a.si(['f', 'toString' as never, x, z, x, z], ['f', 'gnist', x + 400, z, x, z]);
        kjor(t, 0.2);
        expect(b.siste('f')![3]).toBe(x + 6);
        a.si(['lagre', { ...s, gjort: { ...s.gjort, svartbok: 1 }, linje: [null, 'gnist', null] }]);
        t.gikk(1);
        expect(elev(t, 1).siste('hei')![2]).toMatchObject({
            gjort: { svartbok: 1 },
            linje: [null, 'gnist', null],
        });
    });
    it('tar ikke imot rikdom ingen kan ha tjent', () => {
        const { t } = ny(),
            a = elev(t, 1),
            s = a.siste('hei')![2]!;
        a.si(['lagre', { ...s, penger: 1e6, xp: { ...s.xp, slaas: 1e6 } }]);
        t.gikk(1);
        const b = elev(t, 1).siste('hei')![2]!;
        expect(b.penger).toBeLessThan(300);
        // Mange slåtte på kort tid er greit, men ikke mer enn de første nivåene.
        expect(kampnivaFor(b.xp.slaas)).toBeLessThan(11);
    });
    it('lar deg begynne helt på nytt, og gjør tomta ledig for andre', () => {
        const { L, t, klokke } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            s = a.siste('hei')![2]!;
        const { x, z } = NYBYGGERTOMTER[0];
        a.si(
            ['lagre', { ...s, penger: 90, gjort: { trinn: 1, iland: 1 } }],
            ['teig', x, z, 'Solhaugen']
        );
        b.gaa(x + 30, z);
        kjor(t, 1.2);
        expect(b.siste('teig')![1].navn).toBe('Solhaugen');
        a.si(['forfra']);
        kjor(t, 1.2);
        expect(a.siste('forfra')).toBeDefined();
        expect(b.siste('teigborte')![1]).toBe(1);
        // Alt er borte hos tjeneren også, men navnet er det samme.
        const frisk = (hei: unknown) =>
            expect(hei).toMatchObject({ navn: s.navn, penger: 0, gjort: { trinn: 1 }, teig: null });
        frisk(elev(t, 1).siste('hei')![2]);
        b.si(['teig', x, z, 'Reveborga']);
        kjor(t, 1.2);
        expect(t.teiger.get(2)!.navn).toBe('Reveborga');
        t.gikk(1);
        t.gikk(2);
        const t2 = new Tjener(L, klokke);
        expect([...t2.teiger.keys()]).toEqual([2]);
        frisk(elev(t2, 1).siste('hei')![2]);
    });
    it('flytter figuren til en annen maskin med en kode som virker én gang', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            nokkel = 'en-hemmelig-nokkel-til-elev-en';
        a.si(['flytt', nokkel]);
        kjor(t, 0.5);
        const kode = a.siste('kode')![1];
        expect(kode).toMatch(/^[A-Z0-9]{6}$/);
        b.si(['flyttet', 'AAAAAA']);
        kjor(t, 0.5);
        expect(b.siste('nokkel')).toBeUndefined();
        expect(b.siste('nei')).toBeDefined();
        b.si(['flyttet', kode]);
        kjor(t, 0.5);
        expect(b.siste('nokkel')![1]).toBe(nokkel);
        const c = elev(t, 3);
        c.si(['flyttet', kode]);
        kjor(t, 0.5);
        expect(c.siste('nokkel')).toBeUndefined();
    });
    it('lar ingen gjette seg fram til en kode', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        a.si(['flytt', 'en-hemmelig-nokkel-til-elev-en']);
        kjor(t, 0.5);
        for (let i = 0; i < 8; i++) b.si(['flyttet', `AAAAA${i}`]);
        b.si(['flyttet', a.siste('kode')![1]]);
        kjor(t, 0.5);
        expect(b.siste('nokkel')).toBeUndefined();
    });
    it('forteller hvem som er inne og hvor, men ikke hvem som er i Tåkelandet', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            c = elev(t, 3);
        kjor(t, 0.5);
        expect(a.siste('antall')).toEqual(['antall', 3, c.siste('hei')![2]!.navn]);
        a.gaa(0, 40);
        b.gaa(0, 0);
        c.gaa(TAAKE.x, TAAKE.z);
        a.si(['inne']);
        kjor(t, 0.5);
        expect(a.siste('inne')![1].map(([id, , , sted]) => [id, sted])).toEqual([
            [2, 'by'],
            [3, ''],
        ]);
        t.gikk(3);
        kjor(t, 0.5);
        expect(a.siste('antall')).toEqual(['antall', 2]);
    });
    it('lar to slå følge på avstand, og da ser de hverandre overalt', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        a.gaa(0, 40);
        b.gaa(900, 700);
        kjor(t, 1);
        expect(a.siste('hvem')).toBeUndefined();
        a.si(['spor', 2]);
        a.si(['spor', 2]);
        kjor(t, 0.5);
        expect(b.alle('spor')).toHaveLength(1);
        b.si(['ja', 1]);
        kjor(t, 0.5);
        expect(a.siste('hvem')![1]).toBe(2);
        // Den du går sammen med, kjenner du igjen i tåka også.
        b.gaa(TAAKE.x, TAAKE.z);
        a.gaa(TAAKE.x + 10, TAAKE.z);
        kjor(t, 0.5);
        expect(a.siste('hvem')![2]).toBe(b.siste('hei')![2]!.navn);
    });
    it('sier fra om nei takk, og viser liv og sted for dem du går med', () => {
        const { t } = ny(),
            [a, b] = [1, 2].map((id) => elev(t, id));
        a.si(['spor', b.id]);
        b.si(['neitakk', a.id]);
        kjor(t, 0.5);
        expect(a.siste('neitakk')![1]).toBe(b.id);
        kjor(t, 9);
        a.si(['spor', b.id]);
        b.si(['ja', a.id]);
        b.si(['helse', 40]);
        kjor(t, 1);
        const [id, , sted, liv] = a.siste('flokk')![1][0];
        expect([id, liv]).toEqual([b.id, 40]);
        expect(typeof sted).toBe('string');
        b.si(['forlat']);
        kjor(t, 1);
        expect(a.siste('folge')![1]).toHaveLength(0);
    });
    it('samler følger, og svarer ja når to spør hverandre', () => {
        const { t } = ny(),
            [a, b, c, d] = [1, 2, 3, 4].map((id) => elev(t, id)),
            slaa = (x: typeof a, y: typeof a) => {
                x.si(['spor', y.id]);
                y.si(['spor', x.id]);
                kjor(t, 0.5);
            };
        slaa(a, b);
        expect(a.siste('folge')![1].map(([id]) => id)).toEqual([1, 2]);
        slaa(c, d);
        slaa(d, a);
        for (const e of [a, b, c, d]) expect(e.siste('folge')![1]).toHaveLength(4);
    });
    it('holder på følget når en telefon låser seg, og løser det opp når ingen kommer tilbake', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        a.si(['spor', 2]);
        b.si(['spor', 1]);
        kjor(t, 0.5);
        t.gikk(2);
        kjor(t, 60);
        expect(a.siste('folge')![1]).toHaveLength(0);
        const hilst = a.alle('antall').filter((u) => u[2]).length,
            b2 = elev(t, 2);
        kjor(t, 0.5);
        expect(a.siste('folge')![1]).toHaveLength(2);
        expect(b2.siste('folge')![1]).toHaveLength(2);
        expect(a.alle('antall').filter((u) => u[2])).toHaveLength(hilst);
        t.gikk(2);
        kjor(t, 640);
        const b3 = elev(t, 2);
        kjor(t, 0.5);
        expect(b3.siste('folge')![1]).toHaveLength(0);
        // Den som går av seg selv, blir ikke dratt inn igjen.
        a.si(['spor', 2]);
        b3.si(['spor', 1]);
        b3.si(['forlat']);
        t.gikk(2);
        elev(t, 2);
        kjor(t, 0.5);
        expect(a.siste('folge')![1]).toHaveLength(0);
    });
    it('blir aldri mer enn åtte, selv om en som mistet kontakten, kommer tilbake', () => {
        const { t } = ny(),
            l = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => elev(t, i)),
            spor = (til: number) => {
                l[0].si(['spor', til]);
                l[til - 1].si(['ja', 1]);
            };
        for (const i of [2, 3, 4, 5, 6, 7, 8]) spor(i);
        t.gikk(8);
        spor(9);
        const b = elev(t, 8);
        kjor(t, 0.5);
        expect(l[0].siste('folge')![1]).toHaveLength(8);
        expect(b.siste('folge')![1]).toHaveLength(0);
    });
    it('lar én spørre alle på én gang, og alle som sier ja, havner i samme følge', () => {
        const { t } = ny(),
            l = [1, 2, 3, 4, 5, 6].map((i) => elev(t, i));
        for (const i of [2, 3, 4, 5, 6]) l[0].si(['spor', i]);
        kjor(t, 0.5);
        for (const e of l.slice(1)) {
            expect(e.siste('spor')![1]).toBe(1);
            e.si(['ja', 1]);
        }
        kjor(t, 0.5);
        for (const e of l) expect(e.siste('folge')![1]).toHaveLength(6);
    });
    it('gir ikke to som er inne, samme navn', () => {
        const { t } = ny(),
            navn = Array.from({ length: 60 }, (_, i) => elev(t, i + 1).siste('hei')![2]!.navn);
        expect(new Set(navn).size).toBe(60);
    });
    it('lar deg velge navn før du går inn, men ikke et som er tatt, og ikke etterpå', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            s = a.siste('hei')![2]!;
        a.gaa(0, 0);
        b.gaa(8, 0);
        kjor(t, 1);
        a.si(['navn', 'Lur Rev']);
        kjor(t, 1);
        expect(a.siste('navn')![1]).toBe('Lur Rev');
        expect(b.siste('hvem')![2]).toBe('Lur Rev');
        b.si(['navn', 'Lur Rev']);
        kjor(t, 1);
        expect(b.siste('navn')![1]).not.toBe('Lur Rev');
        a.si(['navn', 'Dumme Fitte']);
        kjor(t, 1);
        expect(a.siste('navn')![1]).toBe('Lur Rev');
        a.si(['lagre', { ...s, gjort: { ...s.gjort, vinge: 1 } }], ['navn', 'Glad Oter']);
        kjor(t, 1);
        expect(a.siste('navn')![1]).toBe('Lur Rev');
    });
    it('viser nye klær til de andre, men ikke en kappe ingen har tjent', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            s = a.siste('hei')![2]!,
            klaer = { kjole: 4, haar: 7, hode: 2, hud: 1, bukse: 0, kappe: 0 };
        a.gaa(0, 0);
        b.gaa(8, 0);
        kjor(t, 1);
        a.si(['lagre', { ...s, utseende: pakkUtseende(klaer) }]);
        kjor(t, 1);
        expect(b.siste('hvem')![3]).toBe(pakkUtseende(klaer));
        a.si(['lagre', { ...s, utseende: pakkUtseende({ ...klaer, kappe: 1 }) }]);
        kjor(t, 1);
        expect(b.siste('hvem')![3]).toBe(pakkUtseende(klaer));
        const gjort = { ...s.gjort, 'kjempe:dal': 1 };
        a.si(['lagre', { ...s, gjort, utseende: pakkUtseende({ ...klaer, kappe: 1 }) }]);
        kjor(t, 1);
        expect(b.siste('hvem')![3]).toBe(pakkUtseende({ ...klaer, kappe: 1 }));
    });
    it('viser det du har på fra samlingen, men bare det du har funnet', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            s = a.siste('hei')![2]!,
            krone = pakkPaa({ ...lesPaa(0), hatt: skatt('krone')!.nr });
        a.gaa(0, 0);
        b.gaa(8, 0);
        kjor(t, 1);
        // Den som ikke har noe på, koster ikke en byte.
        expect(b.siste('hvem')).toHaveLength(5);
        a.si(['lagre', { ...s, paa: krone }]);
        kjor(t, 1);
        expect(b.siste('hvem')![5] ?? 0).toBe(0);
        a.si(['lagre', { ...s, paa: krone, gjort: { ...s.gjort, 'skatt:krone': 1 } }]);
        kjor(t, 1);
        expect(b.siste('hvem')![5]).toBe(krone);
    });
    it('viser rangen din for de andre, men ikke bak masken i Tåkelandet', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            s = a.siste('hei')![2]!;
        a.gaa(0, 0);
        b.gaa(8, 0);
        kjor(t, 1);
        expect(b.siste('hvem')).toHaveLength(5);
        a.si(['lagre', { ...s, gjort: { ...s.gjort, prove: 6 } }]);
        kjor(t, 1);
        // Har du ingenting på fra samlingen, er plassen foran null.
        expect(b.siste('hvem')!.slice(5)).toEqual([0, 2]);
        a.gaa(TAAKE.x, TAAKE.z);
        b.gaa(TAAKE.x + 8, TAAKE.z);
        kjor(t, 1);
        expect(b.siste('hvem')![2]).toBe('');
        expect(b.siste('hvem')).toHaveLength(5);
    });
    it('godtar lønna for en stor prøve, men bare én gang', () => {
        const { t } = ny(),
            a = elev(t, 1),
            s = a.siste('hei')![2]!,
            stor = [...PROVER].sort((p, q) => q.lonn.mynter - p.lonn.mynter)[0],
            ferdig = { ...s.gjort, prove: 1, [`prove:${stor.id}`]: 1 },
            penger = () => elev(t, 1).siste('hei')![2]!.penger;
        expect(stor.lonn.mynter).toBeGreaterThan(400);
        a.si(['lagre', { ...s, penger: s.penger + stor.lonn.mynter, gjort: ferdig }]);
        const fikk = penger();
        expect(fikk).toBe(s.penger + stor.lonn.mynter);
        a.si(['lagre', { ...s, penger: fikk + stor.lonn.mynter, gjort: ferdig }]);
        expect(penger()).toBeLessThan(fikk + 200);
    });
    it('viser elevene for hverandre når de er nær, og ikke ellers', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        a.gaa(0, 0);
        b.gaa(900, 0);
        kjor(t, 1);
        expect(a.alle('folk').length).toBe(0);
        b.gaa(40, 0);
        kjor(t, 1);
        expect(a.siste('hvem')![1]).toBe(2);
        expect(a.siste('folk')![1][0].slice(0, 3)).toEqual([2, 400, 0]);
        b.si(['rop', 1]);
        kjor(t, 0.5);
        expect(a.siste('rop')).toEqual(['rop', 2, 1]);
        t.gikk(2);
        kjor(t, 0.5);
        expect(a.siste('borte')).toEqual(['borte', 2]);
    });
    it('lar vakten i en stor leir blåse i horn, så begge hører det og alle kommer', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            l = storleirVed(1, 14)!,
            leir = fyllStor(l);
        a.gaa(l.x, l.z + 32);
        b.gaa(l.x + 8, l.z + 34);
        kjor(t, 0.6);
        a.si(['kryp', leir]);
        kjor(t, 0.4);
        const verv = (a.siste('k')![1] as Krypdata[]).map((d) => (d[9] >> 5) & 3);
        expect(verv.filter((v) => v === 1).length).toBe(l.vakter);
        a.gaa(l.x + Math.sin(l.vend) * 24, l.z + Math.cos(l.vend) * 24);
        kjor(t, 3);
        for (const e of [a, b]) expect(e.alle('h').some((h) => h[1] === 'horn')).toBe(true);
        // Bare de i leiren: smågruppene utenfor hører ikke hornet.
        const ro = (a.siste('k')![1] as Krypdata[]).filter(
            (d) => d[7] === 0 && Math.hypot(d[2] / 20 - l.x, d[3] / 20 - l.z) < 36
        ).length;
        expect(ro).toBeLessThan(4);
    });
    it('fyller festningen så lenge én av dere mangler den i dag, og gjør sjefen seigere for to', () => {
        const f = FESTNINGER[0],
            besok = (tatt: boolean[]) => {
                const { t } = ny(),
                    l = tatt.map((har, i) => {
                        const e = elev(t, i + 1),
                            s = e.siste('hei')![2]!;
                        if (har)
                            e.si([
                                'lagre',
                                { ...s, gjort: { ...s.gjort, 'festdag:skog': dagnummer() } },
                            ]);
                        e.gaa(f.x + 50 + i * 4, f.z);
                        return e;
                    });
                kjor(t, 0.6);
                for (const e of l) e.si(['kryp', []]);
                kjor(t, 1);
                // Den som kommer med en tatt ring, får den ikke igjen med det samme. Gå bort og kom tilbake.
                for (const e of l) e.gaa(f.x + 400, f.z);
                kjor(t, 640);
                l.forEach((e, i) => e.gaa(f.x + 50 + i * 4, f.z));
                kjor(t, 2);
                return (l[0].siste('k')?.[1] ?? []) as Krypdata[];
            },
            sjef = (l: Krypdata[]) => l.find((d) => vervI(d[9]) === 4);
        const en = sjef(besok([false, true]))!;
        expect(en).toBeTruthy();
        expect(en[6]).toBe(Math.round(livFor(fyllRing(f, 2)[0]) * 1.35));
        expect(sjef(besok([true, true]))).toBeUndefined();
    });
    it('sender verv og konge hver for seg', () => {
        for (const verv of [undefined, ...VERV])
            for (const konge of [undefined, true]) {
                const k = { ...nyttKryp('troll', 5, 6, 2), verv, konge },
                    ut = nyttKryp('ulv', 0, 0, 1);
                pakkUt(pakkKryp(k), ut);
                expect([ut.verv, ut.konge]).toEqual([verv, konge]);
            }
    });
    it('lar et slag mot sjefen telle fullt også når dere er flere', () => {
        // Sjefen har alt fått mer liv for hver av dere. Da skal ikke slagene bli svakere i tillegg.
        const f = FESTNINGER[0],
            { t } = ny(),
            l = [1, 2, 3].map((n) => elev(t, n)),
            sjef = () => (l[0].siste('k')![1] as Krypdata[]).find((d) => vervI(d[9]) === 4)!;
        // Borgen fylles når noen kommer dit utenfra.
        for (const e of l) e.gaa(f.x + 50, f.z);
        kjor(t, 0.6);
        for (const e of l) e.si(['kryp', []]);
        kjor(t, 1);
        for (const e of l) e.gaa(f.x + 400, f.z);
        kjor(t, 640);
        for (const e of l) e.gaa(f.x + 50, f.z);
        kjor(t, 2);
        const foer = sjef();
        expect(foer[6]).toBe(Math.round(livFor(fyllRing(f, 2)[0]) * 1.7));
        const [x, z] = [foer[2] / 20, foer[3] / 20];
        for (const e of l) e.gaa(x, z);
        kjor(t, 0.2);
        l[0].si(['t', foer[0], 60, x, z, 0]);
        kjor(t, 0.2);
        expect(foer[5] - sjef()[5]).toBe(60);
    });
    it('tar over monstrene når to møtes, og gir dem tilbake etterpå', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            x = 700,
            z = -500;
        a.gaa(x, z);
        b.gaa(x + 12, z);
        kjor(t, 0.6);
        expect(a.siste('styrer')!.slice(0, 2)).toEqual(['styrer', 1]);
        const u = nyttKryp('ulv', x + 6, z, 1);
        u.bo = '7,-6';
        a.si(['kryp', [u]]);
        b.si(['kryp', [{ ...u, x: x + 7 }]]);
        kjor(t, 0.3);
        const syn = (l: Krypdata[]) => l.filter((k) => k[1] === 0).length;
        expect(syn(a.siste('k')![1])).toBe(1);
        expect(a.siste('k')![1]).toEqual(b.siste('k')![1]);
        /* begge slår, og begge får lønn */
        const id = a.siste('k')![1][0][0];
        a.si(['t', id, 3, x, z, 0]);
        b.si(['t', id, 90, x, z, 0]);
        kjor(t, 0.3);
        expect(a.alle('h').find((h) => h[1] === 'dod')).toEqual(['h', 'dod', id, 1]);
        expect(b.alle('h').find((h) => h[1] === 'dod')).toEqual(['h', 'dod', id, 1]);
        b.gaa(x + 400, z);
        kjor(t, 1);
        expect(a.siste('styrer')![1]).toBe(0);
    });
    it('gir følget den samme hula, og andre som kommer samtidig, men ikke de som kommer sent', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            c = elev(t, 3),
            d = elev(t, 4);
        for (const e of [a, b, c, d]) e.gaa(DALGROTTA.x, DALGROTTA.z + 5);
        kjor(t, 1);
        a.si(['spor', 2]);
        kjor(t, 0.3);
        expect(b.siste('spor')![1]).toBe(1);
        b.si(['ja', 1]);
        kjor(t, 0.3);
        expect(a.siste('folge')![1].map((f) => f[0])).toEqual([1, 2]);
        const h = lagHule(5);
        for (const e of [a, b, c]) {
            e.gaa(h.rom[0].x, h.rom[0].z);
            e.si(['hule', 5]);
        }
        kjor(t, 1);
        a.si(['kryp', beboere(h).slice(0, 9)]);
        kjor(t, 0.5);
        expect(b.siste('styrer')!.slice(0, 3)).toEqual(['styrer', 1, 1]);
        expect(t.inne.get(1)!.rom).toBe(t.inne.get(2)!.rom);
        // c kjenner dem ikke, men gikk inn i den samme hula samtidig.
        expect(t.inne.get(3)!.rom).toBe(t.inne.get(1)!.rom);
        kjor(t, 125);
        d.gaa(h.rom[0].x, h.rom[0].z);
        d.si(['hule', 5]);
        kjor(t, 0.5);
        expect(t.inne.get(4)!.rom).not.toBe(t.inne.get(1)!.rom);
    });
    it('slipper løs flokken når Jon roper, men aldri to flokker samtidig', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            h = lagHule(5);
        for (const e of [a, b]) e.gaa(DALGROTTA.x, DALGROTTA.z + 5);
        kjor(t, 1);
        // Ute kommer ingen.
        a.si(['jon', 0, 9]);
        for (const e of [a, b]) {
            e.gaa(h.rom[0].x, h.rom[0].z);
            e.si(['hule', 5]);
        }
        kjor(t, 1);
        a.si(['kryp', beboere(h).slice(0, 2)]);
        kjor(t, 0.3);
        const felt = () =>
            (t as unknown as { felt: Map<string, { liste: Kryp[] }> }).felt.get(
                t.inne.get(1)!.rom!
            )!;
        a.si(['jon', 0, 9]);
        kjor(t, 0.2);
        const n = jonsFiender(h, felt().liste).length;
        expect(n).toBe(3);
        a.si(['jon', 1, 9], ['jon', 1, 9]);
        kjor(t, 0.2);
        expect(jonsFiender(h, felt().liste).length).toBe(n);
    });
    it('lar ingen miste noe annet enn sekken, og bare én gang om dagen', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            sekk = tomSekk();
        legg(sekk, 'leire', 4);
        a.gaa(TAAKE.x, TAAKE.z);
        b.gaa(TAAKE.x + 2, TAAKE.z);
        kjor(t, 1);
        expect(a.siste('hvem')![2]).toBe('');
        b.si(['pvp', 1, 999]);
        kjor(t, 0.3);
        expect(a.siste('au')!.slice(0, 3)).toEqual(['au', -2, 32]);
        a.si(['fall', TAAKE.x, TAAKE.z, sekk]);
        kjor(t, 1.2);
        const h = b.siste('haug')!;
        b.si(['ta', h[1]]);
        kjor(t, 0.3);
        expect(b.siste('gi')![1].find((p) => p)).toEqual({ t: 'leire', n: 4 });
        a.si(['fall', TAAKE.x, TAAKE.z, sekk]);
        kjor(t, 0.3);
        expect(a.siste('beholdt')![1]).toEqual(sekk);
        /* i Dalen går det ikke an å slå noen */
        a.gaa(300, 0);
        b.gaa(302, 0);
        const n = a.alle('au').filter((u) => u[1] < 0).length;
        b.si(['pvp', 1, 20]);
        kjor(t, 0.3);
        expect(a.alle('au').filter((u) => u[1] < 0).length).toBe(n);
    });
    it('gir teigen til den som var først, og lar andre betale for benken', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        const { x, z } = NYBYGGERTOMTER[0];
        a.si(['teig', x, z, 'Solhaugen']);
        b.gaa(x + 30, z);
        b.si(['teig', x + 10, z, 'Reveborga']);
        kjor(t, 1.2);
        expect(b.siste('nei')![1]).toContain('Velg en ledig tomt');
        b.si(['teig', BRUA.x + 28, BRUA.z, 'Reveborga']);
        kjor(t, 1.2);
        expect(t.teiger.has(2)).toBe(false);
        b.si(['teig', x, z, 'Reveborga']);
        kjor(t, 1.2);
        expect(a.siste('teig')![1].navn).toBe('Solhaugen');
        expect(b.siste('nei')![1]).toContain('Noen andre');
        a.si(['bygg', [{ t: 'ovn', x, z, r: 0 }]], ['hvem', 'betaling', 3]);
        kjor(t, 1.2);
        expect(b.siste('teig')![1]).toMatchObject({ pris: 3, hvem: 'betaling' });
        const for_ = t.teiger.get(1)!.kasse;
        b.si(['bruk', 1]);
        expect(t.teiger.get(1)!.kasse).toBeCloseTo(for_ + 3);
        a.si(['bygg', [{ t: 'ovn', x: x + 500, z, r: 0 }]]);
        expect(t.teiger.get(1)!.bygg[0].x).toBe(x);
    });
    it('gir 150 elever hver sin tomt på rad, og sier fra når en grend er full', () => {
        const { L, t, klokke } = ny();
        let fulle: string[] = [];
        for (let id = 1; id <= 150; id++) {
            // Eleven kjenner bare det tjeneren har sagt om de fulle grendene, ikke hvem som bor langt unna.
            const a = elev(t, id);
            fulle = a.siste('fulle')?.[1] ?? [];
            const g = forsteGrend([], fulle)!,
                bor = [...t.teiger.values()],
                [p] = ledigeI(g, bor);
            expect(p, `elev ${id} i ${g.navn}`).toBeDefined();
            a.si(['teig', p.x, p.z, 'Solhaugen']);
            expect(t.teiger.get(id), `elev ${id}`).toMatchObject(p);
            t.gikk(id);
        }
        expect(fulle).toContain('byen');
        // Tjeneren husker det når den starter på nytt.
        expect(elev(new Tjener(L, klokke), 200).siste('fulle')![1]).toEqual(
            fulleGrender([...t.teiger.values()])
        );
    });
    it('flytter tomta med huset til en grend, men ikke oppå noen andre eller uten penger', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            [p, q, r] = NYBYGGERTOMTER;
        a.si(['teig', p.x, p.z, 'Solhaugen']);
        b.si(['teig', q.x, q.z, 'Reveborga']);
        a.si(['bygg', [{ t: 'ovn', x: p.x + 3, z: p.z, r: 0 }]]);
        kjor(t, 1.2);
        a.si(['flytttomt', r.x, r.z]);
        kjor(t, 1.2);
        expect(a.siste('nei')![1]).toContain('råd');
        const l = t.inne.get(1)!.l.s;
        l.penger = 100;
        a.si(['flytttomt', q.x, q.z]);
        kjor(t, 1.2);
        expect(a.siste('nei')![1]).toContain('Noen andre');
        expect(l.penger).toBe(100);
        a.si(['flytttomt', r.x, r.z]);
        kjor(t, 1.2);
        expect(l.penger).toBe(40);
        expect(a.siste('teig')![1]).toMatchObject({ x: r.x, z: r.z, bygg: [{ x: r.x + 3 }] });
        // Den gamle plassen er ledig, og huset kan bygges videre på.
        const c = elev(t, 3);
        c.si(['teig', p.x, p.z, 'Ulvelia']);
        a.si(['bygg', [{ t: 'ovn', x: r.x, z: r.z, r: 0 }]]);
        kjor(t, 1.2);
        expect(t.teiger.get(3)!.navn).toBe('Ulvelia');
        expect(t.teiger.get(1)!.bygg[0].x).toBe(r.x);
    });
    it('flytter gamle hus som står i veien når den starter, og gir eieren alt med seg', () => {
        const { L, t, klokke } = ny(),
            a = elev(t, 1),
            [p] = NYBYGGERTOMTER;
        a.si(['teig', p.x, p.z, 'Stjernelia']);
        a.si(['bygg', [{ t: 'ovn', x: p.x + 3, z: p.z, r: 0 }]]);
        kjor(t, 1.2);
        t.gikk(1);
        // Sånn kunne en gammel tomt ligge: oppå berget til huldrene.
        const gammel = flyttTeig(t.teiger.get(1)!, BERGET.x, BERGET.z);
        L.skriv([{ tabell: 'teig', id: 1, d: JSON.stringify(gammel) }]);
        const eleven = L.spiller(1);
        const neste = new Tjener(L, klokke),
            flyttet = neste.teiger.get(1)!;
        expect(iVeienFor(flyttet.x, flyttet.z)).toBe('');
        expect(flyttet.bygg[0].x - flyttet.x).toBeCloseTo(3);
        expect(L.spiller(1)).toBe(eleven);
        kjor(neste, 1.2);
        // Tomta slik den var, er gjemt.
        expect(JSON.parse(L.d.get('teigfor1')!.d)).toEqual(gammel);
        // Den er lagret, så den flyttes ikke en gang til.
        expect(new Tjener(L, klokke).teiger.get(1)).toMatchObject({ x: flyttet.x, z: flyttet.z });
    });
    it('sender huset til de andre, men ikke rot', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        const { x, z } = NYBYGGERTOMTER[0];
        a.si(['teig', x, z, 'Solhaugen']);
        b.gaa(x + 30, z);
        const hus = pakk([
            { t: 'gulv', i: 3, j: 3, h: 28, r: 0 },
            { t: 'dor', i: 3, j: 3, h: 28, r: 0 },
        ]);
        a.si(['bygg', [{ t: 'seng', x, z, r: 0, y: 14.5 }], hus]);
        kjor(t, 1.2);
        expect(b.siste('teig')![1]).toMatchObject({ klosser: hus, bygg: [{ y: 14.5 }] });
        a.si(['bygg', [], '<script>']);
        a.si(['bygg', [], 'x'.repeat(9999)]);
        expect(t.teiger.get(1)!.klosser).toBe(hus);
    });
    it('forteller de andre at du svever', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        a.gaa(20, 300);
        b.gaa(24, 300);
        a.si(['p', 20, 300, 0, 9, 64, 71.5]);
        kjor(t, 1.2);
        const f = b.siste('folk')![1].find((q) => q[0] === 1)!;
        expect(f[5] & 64).toBe(64);
        expect(f[6]).toBe(715);
    });
    it('åpner stedet når leiren er slått, og alle får vite det', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            i = 2;
        t.w.stengt[i] = 1;
        t.w.m[i] = 9;
        t.w.leir[i] = 1;
        a.gaa(STED[i].x, STED[i].z);
        for (let n = 7; n >= 0; n--) {
            a.si(['leir', i, n / 8]);
            kjor(t, 1);
        }
        kjor(t, 5);
        a.si(['leir', i, 0]);
        kjor(t, 1.2);
        expect(t.w.stengt[i]).toBe(0);
        // Monstrene flykter til det andre stedet i Dalen, og alle får vite det.
        expect(b.siste('verden')![1].stengt[1]).toBeGreaterThan(0);
    });
    it('står stille i ferien, og skriver lite', () => {
        const { L, t, fram, klokke } = ny();
        elev(t, 1);
        kjor(t, 60);
        t.gikk(1);
        const dag = t.w.dag;
        fram(60 * 86_400_000);
        const t2 = new Tjener(L, klokke);
        expect(t2.w.dag - dag).toBeCloseTo(1, 1);
        expect(L.n).toBeLessThan(12);
    });
    it('tåler rot uten å krasje', () => {
        const { t } = ny(),
            a = elev(t, 1);
        const rot = [
            ['p'],
            ['p', 'x', null, {}, 1, 1],
            ['t', 1],
            ['k', 'bombe', 1, 1, 1, 1],
            ['lagre', null],
            ['lagre', { v: 1 }],
            ['bygg', [{}]],
            ['bygg', 'x'],
            ['kryp', 'x'],
            ['kryp', [null, {}]],
            ['hule', 'x'],
            ['ja', 9],
            ['ta', 1],
            ['fall', 0, 0, 'x'],
            ['solgt', 'x', 1],
            ['leir', 99, 0],
            ['jakt', NaN, NaN],
            ['hvem', 'x', 'y'],
            ['bruk', 4],
            ['rop', 'x'],
            ['finnesikke'],
            'x',
            null,
        ];
        for (const r of rot) expect(() => a.si(r as unknown as Inn)).not.toThrow();
        kjor(t, 1);
        expect(t.inne.size).toBe(1);
    });
});

/* ---------- hendelsene dere opplever sammen ---------- */
const manus = (id: string, x: number, z: number, o: Partial<Manus> = {}): Manus => ({
    id,
    nr: 4001,
    x,
    z,
    r: 0,
    fro: 12,
    t: 0,
    fase: 0,
    ft: 0,
    styrke: 1,
    mer: 1,
    flagg: 0,
    n: -1,
    d: [],
    ...o,
});
/** Et stykke tørt og åpent land uten reir, så bare hendelsen har monstre. */
const X = 268,
    Z = 60;
/** To elever som går sammen, og alt som er i nærheten fra før, er ryddet bort. */
const sammen = () => {
    const q = ny(),
        a = elev(q.t, 1),
        b = elev(q.t, 2);
    a.gaa(X, Z);
    b.gaa(X + 6, Z);
    kjor(q.t, 1);
    a.si(['kryp', []]);
    b.si(['kryp', []]);
    kjor(q.t, 7);
    const kryp = (e: typeof a, nr = 4001) => e.siste('k')![1].filter((k) => k[16] === nr);
    return { ...q, a, b, kryp };
};

describe('hendelser sammen', () => {
    it('gir alle i nærheten den samme hendelsen med de samme monstrene', () => {
        const { t, a, b, kryp } = sammen();
        a.si(['scene', manus('tyvene', X, Z + 45)]);
        kjor(t, 0.5);
        expect(b.siste('scene')![1]).toMatchObject({ id: 'tyvene', nr: 4001, fro: 12, n: 4 });
        expect(a.siste('scene')![1].nr).toBe(4001);
        expect(kryp(a)).toHaveLength(4);
        expect(kryp(a)).toEqual(kryp(b));
        expect(
            kryp(a)
                .map((k) => k[17])
                .sort()
        ).toEqual([0, 1, 2, 3]);
        // De krangler om kista til noen tar den, og da får den andre vite det.
        b.gaa(X, Z + 43);
        b.si(['valg', 4001, 'kiste'], ['valg', 4001, 'kiste']);
        kjor(t, 0.5);
        expect(a.alle('valg')).toEqual([['valg', 4001, 'kiste']]);
        expect(b.alle('valg')).toEqual([]);
        expect(a.siste('scene')![1].over).toBe(true);
    });
    it('sier nei til det som ikke kan stemme', () => {
        const { t, a, b } = sammen(),
            nei = () => a.alle('ikkescene').length;
        a.si(['scene', manus('finnesikke', X, Z + 40)]);
        a.si(['scene', manus('tyvene', X, Z + 240)]);
        a.si(['scene', manus('tyvene', X, Z + 40, { mer: 400 })]);
        a.si(['scene', manus('tyvene', X, Z + 40, { t: 90 })]);
        a.si(['scene', null as unknown as Manus]);
        kjor(t, 0.5);
        expect(nei()).toBe(4);
        expect(b.alle('scene')).toEqual([]);
        // Én går bra. Den neste kommer for fort.
        a.si(['scene', manus('flokken', X, Z + 40)]);
        a.si(['scene', manus('tyvene', X, Z + 40, { nr: 4002 })]);
        b.si(['scene', manus('tyvene', X, Z + 40, { nr: 4003 })]);
        kjor(t, 0.5);
        expect(nei()).toBe(5);
        expect(b.alle('ikkescene')).toHaveLength(1);
        expect(new Set(b.alle('scene').map((u) => u[1].nr))).toEqual(new Set([4001]));
    });
    it('lar alle få kampen sin i historien, også når klassen står samlet', () => {
        const { t, a, b } = sammen(),
            id = EGNE_KORT[0].id;
        a.si(['scene', manus(id, X, Z + 40, { mer: MERMAKS })]);
        kjor(t, 0.5);
        b.si(['scene', manus(id, X, Z + 42, { nr: 4002, mer: MERMAKS })]);
        kjor(t, 0.5);
        expect([...a.alle('ikkescene'), ...b.alle('ikkescene')]).toEqual([]);
        expect(new Set(a.alle('scene').map((u) => u[1].nr))).toEqual(new Set([4001, 4002]));
    });
    it('setter ikke ut flere monstre når det er trangt', () => {
        const { t, a } = sammen();
        a.si(['kryp', Array.from({ length: 40 }, (_, i) => nyttKryp('ulv', X + 40 + i, Z + 60))]);
        a.si(['scene', manus('krigen', X, Z + 45)]);
        kjor(t, 0.5);
        expect(a.siste('ikkescene')![1]).toBe(4001);
    });
    it('lar hendelsen leve videre når dere møtes, og når dere skiller lag', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        a.gaa(X, Z);
        b.gaa(X + 6, Z);
        kjor(t, 1);
        // a var midt i en hendelse da b kom.
        const ulver = [0, 1, 2].map((i): Kryp => ({
                ...nyttKryp('ulv', X + 24 + i * 2, Z + 20),
                lag: 'jegere',
                vaken: 0.45,
                rolle: [4001, i],
            })),
            m = manus('jakten', X, Z + 30, { t: 9, ft: 9, n: 3, d: [X + 12, Z + 20, 40, 1, 1, 0] });
        a.si(['kryp', ulver, m]);
        b.si(['kryp', []]);
        kjor(t, 1);
        expect(b.siste('scene')![1]).toMatchObject({ id: 'jakten', n: 3, fase: 0 });
        expect(b.siste('scene')![1].t).toBeGreaterThan(9.5);
        expect(b.siste('k')![1].filter((k) => k[16] === 4001)).toHaveLength(3);
        // Ulvene går etter hjorten hos tjeneren også.
        kjor(t, 24);
        const na = a.siste('scene')![1];
        expect(na.d[2] < 40 || na.fase > 0).toBe(true);
        // b går. Hendelsen og ulvene blir med a.
        b.gaa(X + 700, Z);
        kjor(t, 1);
        const s = a.siste('styrer')!;
        expect(s[1]).toBe(0);
        const med = b.siste('styrer')![4] ?? [];
        expect(med).toEqual([]);
        if (!na.over) {
            expect(s[4]!.map((q) => q.nr)).toEqual([4001]);
            expect(s[3]!.filter((k) => k.rolle?.[0] === 4001).length).toBeGreaterThan(0);
        }
    });
    it('gir flere monstre når dere er flere', () => {
        const n = [0, 3].map((mer) => {
            const { t, a, kryp } = sammen();
            a.si(['scene', manus('overfallet', X, Z + 45, { mer })]);
            kjor(t, 0.5);
            return kryp(a).length;
        });
        expect(n).toEqual([3, 6]);
    });
    it('lar kortene i scener.ts og manusene henge sammen', () => {
        for (const k of KORT.filter((q) => q.monstre)) {
            const { t, a, b, kryp } = sammen();
            a.si(['scene', manus(k.id, X, Z + 45)]);
            // Raset og følgeren kommer ikke med en gang.
            kjor(t, k.id === 'folgeren' ? 20 : 5);
            expect([k.id, kryp(b).length > 0]).toEqual([k.id, true]);
        }
    });
    it('holder de små monstrene unna den som sitter ved et bål', () => {
        const naermest = (flagg: number) => {
            const { t, a, b } = sammen();
            b.gaa(X + 60, Z);
            a.si(['p', X, Z, 0, 0, flagg]);
            b.si(['p', X + 60, Z, 0, 0, flagg]);
            kjor(t, 0.5);
            a.si(['kryp', [nyttKryp('ulv', X, Z + 14), nyttKryp('ulv', X + 3, Z + 15)]]);
            let d = 99;
            for (let i = 0; i < 20; i++) {
                kjor(t, 0.5);
                for (const k of a.siste('k')![1])
                    if (k[7] !== 10) d = Math.min(d, Math.hypot(k[2] / 20 - X, k[3] / 20 - Z));
            }
            return { d, au: a.alle('au').length };
        };
        const morkt = naermest(0),
            lyst = naermest(FLAGG.lys);
        expect(morkt.au).toBeGreaterThan(0);
        expect(lyst.au).toBe(0);
        expect(lyst.d).toBeGreaterThan(6);
    });
    it('sender følgeren etter den som går i mørket', () => {
        const { t, a, b, kryp } = sammen();
        a.si(['p', X, Z, 0, 0, FLAGG.lys]);
        b.gaa(X + 30, Z);
        a.si(['scene', manus('folgeren', X, Z + 25)]);
        kjor(t, 45);
        expect(kryp(b).length + b.alle('h').length).toBeGreaterThan(0);
        expect(a.alle('au').length).toBe(0);
        expect(b.alle('au').length).toBeGreaterThan(0);
    });
    it('viser bålet du tente til de andre, også til dem som kommer etterpå', () => {
        const { t, a, b } = sammen();
        a.si(['tent', X + 2, Z, 1.1]);
        a.si(['tent', X + 4, Z, 1.1]);
        kjor(t, 1.5);
        expect(b.alle('tent')).toHaveLength(1);
        expect(b.siste('tent')!.slice(0, 4)).toEqual(['tent', X + 2, Z, 1.1]);
        expect(a.alle('tent')).toHaveLength(0);
        kjor(t, 60);
        const c = elev(t, 3);
        c.gaa(X, Z);
        kjor(t, 1.5);
        expect(c.siste('tent')![4]).toBeLessThan(242);
    });
    it('sier hva himmelklokka er hos den andre én gang, og med en gang når noen har sovet', () => {
        // Den med høyest nummer retter seg etter den andre. Det avgjør nettleseren selv.
        const { t, a, b } = sammen();
        a.si(['tid', 12, 0]);
        b.si(['tid', 21, 0]);
        kjor(t, 4);
        expect(b.alle('tid')).toHaveLength(1);
        expect(b.siste('tid')![1]).toBe(a.id);
        expect(b.siste('tid')![2]).toBeCloseTo(12, 0);
        expect(a.siste('tid')![1]).toBe(b.id);
        b.si(['tid', 6.5, 1]);
        kjor(t, 0.5);
        expect(a.siste('tid')).toEqual(['tid', b.id, 6.5, 1]);
    });
    it('sier hva klokka er flere ganger i starten, og sjelden etterpå', () => {
        const { t } = ny(),
            a = elev(t, 1);
        a.gaa(X, Z);
        kjor(t, 30);
        const n = a.alle('ur').length;
        expect(n).toBeGreaterThan(6);
        kjor(t, 300);
        expect(a.alle('ur').length - n).toBeLessThan(5);
    });
});

describe('øya der alle begynner', () => {
    it('tar vare på en elev som er midt i, og blander ikke inn de andres trær', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            x = OYA.x,
            z = OYA.z + 80;
        const s = a.siste('hei')![2]!,
            sekk = [{ t: 'tre' as const, n: 3 }, ...s.sekk.slice(1)],
            gjort = { ...s.gjort, 'oy:planke': 2, 'lagd:oks1': 1, hogd: 4 };
        a.gaa(x, z);
        b.gaa(x + 2, z);
        a.si(['lagre', { ...s, x, z, liv: 27, sekk, gjort }]);
        kjor(t, 3);
        // Tussene på øya er dine egne, så ingen av dem får styre for den andre.
        expect(a.alle('styrer').some((u) => u[1])).toBe(false);
        expect(b.alle('styrer').some((u) => u[1])).toBe(false);
        t.gikk(1);
        kjor(t, 40);
        const igjen = elev(t, 1).siste('hei')![2]!;
        expect(igjen.gjort).toMatchObject({ 'oy:planke': 2, 'lagd:oks1': 1, hogd: 4 });
        expect(igjen.sekk[0]).toMatchObject({ t: 'tre', n: 3 });
        expect(igjen.liv).toBe(27);
        expect(paaOya(igjen)).toBe(true);
        expect(Math.hypot(igjen.x - x, igjen.z - z)).toBeLessThan(1);
    });
});
