import { pakk } from '../regler/klosser';
import { lesPaa, pakkPaa, skatt } from '../regler/skatter';
import { pakkUtseende } from '../regler/utseende';
import { describe, expect, it } from 'vitest';
import { DALGROTTA, STED } from '../regler/kart';
import { beboere, lagHule } from '../regler/hule';
import { nyttKryp } from '../regler/kryp';
import { legg, tomSekk } from '../regler/ting';
import { hvorforIkke } from '../regler/teig';
import { erFolkenavn } from '../regler/navn';
import type { Inn, Krypdata, Ut } from './pakker';
import { Tjener, type Lager, type Rad } from './tjener';

const minne = () => {
    const d = new Map<string, Rad>(),
        L: Lager & { d: typeof d; n: number } = {
            d,
            n: 0,
            spiller: (id) => d.get(`spiller${id}`)?.d ?? null,
            teiger: () => [...d.values()].filter((r) => r.tabell === 'teig'),
            verden: () => d.get('verden1')?.d ?? null,
            skriv: (l) => {
                L.n += l.length;
                for (const r of l) d.set(r.tabell + r.id, JSON.parse(JSON.stringify(r)));
            },
        };
    return L;
};
/** En elev i testen: husker alt tjeneren sa. */
const elev = (t: Tjener, id: number) => {
    const sagt: Ut[] = [];
    t.kom(id, (l) => sagt.push(...(JSON.parse(JSON.stringify(l)) as Ut[])));
    return {
        id,
        sagt,
        si: (...l: Inn[]) => t.inn(id, l),
        gaa: (x: number, z: number) => t.inn(id, [['p', x, z, 0, 0, 0]]),
        siste: <K extends Ut[0]>(k: K) =>
            sagt.filter((u) => u[0] === k).at(-1) as Extract<Ut, [K, ...unknown[]]> | undefined,
        alle: <K extends Ut[0]>(k: K) =>
            sagt.filter((u) => u[0] === k) as Extract<Ut, [K, ...unknown[]]>[],
    };
};
const kjor = (t: Tjener, sek: number) => {
    for (let i = 0; i < sek * 8; i++) t.steg();
};
const ny = () => {
    let tid = 1_800_000_000_000;
    const L = minne(),
        t = new Tjener(L, () => tid);
    return { L, t, fram: (ms: number) => (tid += ms), klokke: () => tid };
};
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
    it('tar ikke imot rikdom ingen kan ha tjent', () => {
        const { t } = ny(),
            a = elev(t, 1),
            s = a.siste('hei')![2]!;
        a.si(['lagre', { ...s, penger: 1e6, xp: { ...s.xp, slaas: 1e6 } }]);
        t.gikk(1);
        const b = elev(t, 1).siste('hei')![2]!;
        expect(b.penger).toBeLessThan(300);
        expect(b.xp.slaas).toBeLessThan(1000);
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
        a.si(['navn', 'Dumme Deg']);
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
        let x = 0,
            z = 0;
        ut: for (x = 200; x < 900; x += 25)
            for (z = -600; z < 600; z += 25) if (!hvorforIkke(x, z)) break ut;
        a.si(['teig', x, z, 'Solhaugen']);
        b.gaa(x + 30, z);
        b.si(['teig', x + 10, z, 'Reveborga']);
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
    it('sender huset til de andre, men ikke rot', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        let x = 0,
            z = 0;
        ut: for (x = 200; x < 900; x += 25)
            for (z = -600; z < 600; z += 25) if (!hvorforIkke(x, z)) break ut;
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
        // Først hvem som tok stedet, så hvor monstrene flyktet.
        const [tok, flukt] = b.siste('verden')![1].nyheter.slice(-2);
        expect(tok.tekst).toContain(t.inne.get(1)!.l.s.navn);
        expect(flukt.sted).toBe(1);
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
