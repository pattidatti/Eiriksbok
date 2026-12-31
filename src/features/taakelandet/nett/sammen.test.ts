// Den første timen med flere elever på en gang: tyvene, gårdene, hulene, og det å hjelpe hverandre.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { BAKHOLDTID, bakholdene, iBakhold } from '../regler/bakhold';
import { GARDER } from '../regler/gardene';
import { beboere, lagHule } from '../regler/hule';
import type { Kryp } from '../regler/kryp';
import { KLART, RINGT } from '../regler/brutroll';
import { KRIMSHULA, TROLLBRUA, huletall } from '../regler/huler';
import { DALGROTTA } from '../regler/kart';
import { ENGTYVER } from '../regler/scener';
import type { Manus } from '../regler/manus';
import { gardrute } from '../regler/reir';
import { FLAGG, lesVend, medVend, pakkUt, type Ut } from './pakker';
import { nyttKryp } from '../regler/kryp';
import { elev, kjor, ny } from './testhjelp';
import type { Tjener } from './tjener';

// Mange tusen steg i hver prøve. På en travel maskin tar det mer enn de fem sekundene som er vanlig.
vi.setConfig({ testTimeout: 60_000 });

type Elev = ReturnType<typeof elev>;
const SOL = GARDER[0],
    HULA = 5;
/** Eleven har et lagret spill med dette i `gjort`. */
const med = (e: Elev, gjort: Record<string, number>) => {
    const s = e.siste('hei')![2]!;
    e.si(['lagre', { ...s, gjort: { ...s.gjort, buen: 1, ...gjort } }]);
};
const kryp = (e: Elev): Kryp[] =>
    (e.siste('k')?.[1] ?? []).map((d) => {
        const k = nyttKryp('ulv', d[2] / 20, d[3] / 20, 1, d[0]);
        pakkUt(d, k);
        return k;
    });
/** Svarer på «du styrer ikke lenger» slik nettleseren gjør. */
const svar = (e: Elev, l: Kryp[] = []) => {
    if (e.siste('styrer')?.[1]) e.si(['kryp', l]);
};
const slaaAlle = (t: Tjener, e: Elev, l = kryp(e)) => {
    for (const k of l)
        for (let i = 0; i < 60 && kryp(e).some((q) => q.id === k.id && q.liv > 0); i++) {
            const n = kryp(e).find((q) => q.id === k.id)!;
            e.gaa(n.x + 1, n.z);
            e.si(['t', k.id, 90, e.id, 0, 0]);
            kjor(t, 0.25);
        }
};
/** Hulene tjeneren holder styr på akkurat nå. */
const hulene = (t: Tjener) =>
    [...(t as unknown as { felt: Map<string, { liste: Kryp[] }> }).felt]
        .filter(([rom]) => rom.startsWith('h:'))
        .map(([, f]) => f);
const nede = (e: Elev, x: number, z: number, ja = true) =>
    e.si(['p', x, z, 0, 0, ja ? FLAGG.nede : 0]);

describe('gårdene når én har gjort dem og en annen ikke', () => {
    const start = (ferdig: Record<string, number>) => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        med(a, ferdig);
        med(b, {});
        a.gaa(SOL.x + 40, SOL.z);
        b.gaa(SOL.x + 38, SOL.z);
        kjor(t, 1);
        svar(a);
        svar(b);
        kjor(t, 3);
        return { t, a, b };
    };
    it('setter tussene tilbake når en av dem trenger det, og begge ser de samme', () => {
        const { a, b } = start({ 'gard:solbakken': 1 }),
            bo = (e: Elev) => kryp(e).map((k) => k.id);
        expect(bo(a).length).toBeGreaterThanOrEqual(SOL.n);
        expect(bo(b)).toEqual(bo(a));
    });
    it('gir gården til den nye, og sier takk til den som hjalp', () => {
        const { t, a, b } = start({ 'gard:solbakken': 1 });
        slaaAlle(t, a);
        kjor(t, 1);
        const navn = b.siste('hei')![2]!.navn;
        for (const e of [a, b]) {
            const u = e.siste('sammen')!;
            expect(u.slice(1, 3)).toEqual(['gard', 0]);
            expect(u[3]).toHaveLength(2);
            expect(u[4]).toEqual([navn]);
        }
    });
    it('er i fred når alle er ferdige', () => {
        const { t, a, b } = start({ 'gard:solbakken': 1 });
        slaaAlle(t, a);
        med(b, { 'gard:solbakken': 1 });
        kjor(t, 40);
        expect(kryp(a).filter((k) => Math.hypot(k.hx - SOL.x, k.hz - SOL.z) < 20)).toHaveLength(0);
    });
    it('sender dem tilbake til den neste som kommer og trenger det', () => {
        const { t, a, b } = start({});
        slaaAlle(t, a);
        for (const e of [a, b]) med(e, { 'gard:solbakken': 1 });
        const c = elev(t, 3);
        med(c, {});
        c.gaa(SOL.x + 36, SOL.z);
        kjor(t, 2);
        svar(c);
        // Smågruppene i nærheten teller ikke, bare de på tunet.
        expect(
            kryp(c).filter((k) => Math.hypot(k.x - SOL.x, k.z - SOL.z) < 45)
        ).toHaveLength(0);
        kjor(t, 40);
        expect(kryp(c).length).toBeGreaterThanOrEqual(SOL.n);
    });
    it('teller den som falt på veien, også når hen er langt unna', () => {
        const { t, a, b } = start({ 'gard:solbakken': 1 }),
            forste = kryp(b)[0];
        slaaAlle(t, b, [forste]);
        b.gaa(0, 0);
        kjor(t, 2);
        // Nå er den andre alene om resten, og sier fra når det er gjort.
        expect(a.siste('styrer')![1]).toBe(0);
        a.gaa(SOL.x + 5, SOL.z);
        a.si(['gard', 0]);
        kjor(t, 1);
        expect(b.siste('sammen')?.slice(1, 3)).toEqual(['gard', 0]);
        expect(b.siste('sammen')?.[4]).toEqual([b.siste('hei')![2]!.navn]);
        a.si(['gard', 0]);
        kjor(t, 1);
        expect(b.alle('sammen')).toHaveLength(1);
    });
    it('legger ikke tusser på en gård der noen bor', () => {
        expect(gardrute(SOL)).toBe('4,1');
    });
});

describe('å reise opp en venn', () => {
    it('virker når du står ved siden av, og bare én gang', () => {
        const { t } = ny(),
            [a, b, c] = [1, 2, 3].map((i) => elev(t, i));
        nede(a, 100, 300);
        b.gaa(101, 301);
        c.gaa(99, 300);
        b.si(['opp', 1]);
        c.si(['opp', 1]);
        kjor(t, 0.5);
        expect(a.alle('opp')).toEqual([['opp', 2]]);
    });
    it('virker ikke på avstand, på en som står, eller fra en som selv ligger', () => {
        const { t } = ny(),
            [a, b] = [1, 2].map((i) => elev(t, i));
        nede(a, 100, 300);
        b.gaa(120, 300);
        b.si(['opp', 1]);
        nede(b, 101, 300);
        b.si(['opp', 1]);
        a.gaa(100, 300);
        b.gaa(101, 300);
        b.si(['opp', 1]);
        b.si(['opp', 99], ['opp', 2]);
        kjor(t, 0.5);
        expect(a.alle('opp')).toEqual([]);
        expect(b.alle('opp')).toEqual([]);
    });
});

describe('huler med to', () => {
    /** To i Dalgrotta, helt inne ved kjempa. */
    const inne = () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            H = lagHule(HULA),
            kjempe = beboere(H).find((k) => k.dyr === 'kjempe'),
            p = kjempe ?? beboere(H)[0];
        for (const e of [a, b]) {
            e.gaa(DALGROTTA.x, DALGROTTA.z);
            e.si(['hule', HULA]);
            e.gaa(p.hx + 3, p.hz);
        }
        kjor(t, 1);
        svar(a, beboere(H));
        kjor(t, 1);
        return { t, a, b, p, H };
    };
    it('tar med alle som bor der når dere går inn sammen, også kjempa innerst', () => {
        for (const fro of [1, 2, 3, 4, 5]) {
            const { t } = ny(),
                a = elev(t, 1),
                b = elev(t, 2),
                alle = beboere(lagHule(fro));
            for (const e of [a, b]) e.si(['hule', fro], ['p', 0, 2, 0, 0, 0]);
            kjor(t, 1);
            svar(a, alle);
            kjor(t, 1);
            expect(hulene(t)[0].liste).toHaveLength(alle.length);
            expect(hulene(t)[0].liste.some((k) => k.dyr === 'kjempe')).toBe(true);
        }
    });
    it('lar den som falt, komme tilbake til den som slåss videre', () => {
        const { t, a, b, p } = inne(),
            for_ = kryp(a).map((k) => k.id);
        expect(for_.length).toBeGreaterThan(0);
        expect(kryp(b).map((k) => k.id)).toEqual(for_);
        b.si(['ut']);
        b.gaa(DALGROTTA.x, DALGROTTA.z);
        kjor(t, 2);
        expect(a.siste('styrer')![1]).toBe(0);
        // Lenge nok til at de ikke lenger «går inn samtidig».
        kjor(t, 150);
        b.si(['hule', HULA]);
        b.gaa(p.hx + 3, p.hz);
        kjor(t, 1);
        expect(a.siste('styrer')![1]).toBe(1);
        expect(b.siste('styrer')![1]).toBe(1);
    });
    it('gir ikke kjempa livet tilbake når begge faller samtidig', () => {
        const { t, a, b, p } = inne(),
            k = kryp(a).sort((q, r) => r.maks - q.maks)[0];
        for (let i = 0; i < 4; i++) {
            const n = kryp(a).find((q) => q.id === k.id)!;
            a.gaa(n.x + 1, n.z);
            a.si(['t', k.id, 60, 1, 0, 0]);
            kjor(t, 0.25);
        }
        const saaret = kryp(a).find((q) => q.id === k.id)!.liv;
        expect(saaret).toBeLessThan(k.maks);
        nede(a, p.hx + 3, p.hz);
        nede(b, p.hx + 3, p.hz);
        kjor(t, 14);
        const etter = kryp(a).find((q) => q.id === k.id)!;
        expect(etter.liv).toBeLessThan(saaret + (k.maks - saaret) / 2);
    });
    it('husker hula et øyeblikk når begge går ut og inn på likt', () => {
        const { t, a, b, p, H } = inne(),
            igjen = () => hulene(t).reduce((n, f) => n + f.liste.length, 0),
            n = igjen();
        slaaAlle(t, a, [kryp(a)[0]]);
        kjor(t, 1);
        expect(igjen()).toBe(n - 1);
        for (const e of [a, b]) e.si(['ut'], ['hule', HULA], ['p', p.hx + 3, p.hz, 0, 0, 0]);
        kjor(t, 1.5);
        // Nettleserne sender det de har, men tjeneren husker best.
        svar(a, beboere(H));
        kjor(t, 1);
        expect(igjen()).toBe(n - 1);
    });
    it('gir begge æren for kjempa, også den som bare sto der', () => {
        const { t, a, b } = inne(),
            k = kryp(a).find((q) => q.dyr === 'kjempe');
        if (!k) throw new Error('Det skal bo en kjempe her');
        slaaAlle(t, a, [k]);
        kjor(t, 0.5);
        for (const e of [a, b]) {
            expect(e.alle('h').some((u) => u[1] === 'dod' && u[2] === k.id && u[3] === 1)).toBe(
                true
            );
            expect(e.siste('sammen')?.[1]).toBe('kjempe');
        }
    });
    it('rydder hula når alle har gått', () => {
        const { t, a, b } = inne();
        for (const e of [a, b]) e.si(['ut']);
        kjor(t, 6);
        expect(hulene(t)).toEqual([]);
    });
    it('lar den som lukker fanen midt i kampen, komme rett tilbake', () => {
        const { t, a, b, p } = inne(),
            n = kryp(a).length;
        t.gikk(2);
        kjor(t, 1);
        expect(a.siste('styrer')![1]).toBe(0);
        const b2 = elev(t, 2);
        b2.si(['hule', HULA]);
        b2.gaa(p.hx + 3, p.hz);
        kjor(t, 1);
        svar(a, beboere(lagHule(HULA)));
        kjor(t, 1);
        expect(kryp(b2)).toHaveLength(n);
        void b;
    });
});

describe('tyvene på enga', () => {
    const tyver = (nr: number, x: number, z: number): Manus => ({
        id: ENGTYVER.id,
        nr,
        fro: 5,
        x,
        z,
        r: 0,
        t: 0,
        fase: 0,
        ft: 0,
        styrke: 1,
        mer: 1,
        flagg: 0,
        n: -1,
        d: [],
    });
    it('kommer til begge når to er der sammen', () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        a.gaa(60, 240);
        b.gaa(64, 240);
        kjor(t, 1);
        svar(a);
        svar(b);
        kjor(t, 2);
        a.si(['scene', tyver(77, 62, 230)]);
        kjor(t, 2);
        for (const e of [a, b]) {
            expect((e.siste('scene')?.[1] as Manus | undefined)?.id).toBe(ENGTYVER.id);
            expect(kryp(e).filter((k) => k.rolle?.[0] === 77).length).toBeGreaterThanOrEqual(3);
        }
        expect(a.siste('ikkescene')).toBeUndefined();
    });
});

describe('det de andre ser', () => {
    it('sier hvilken vei kroppen er vendt uten å røre resten av tallet', () => {
        const flagg = FLAGG.lys | FLAGG.rull | (3 << 8);
        for (const v of [0, 0.8, -0.8, 1.5, -1.5, 3.1, -3.1]) {
            const alt = medVend(flagg, v);
            expect(alt & 0x1fff).toBe(flagg);
            expect(
                Math.abs(Math.atan2(Math.sin(lesVend(alt) - v), Math.cos(lesVend(alt) - v)))
            ).toBeLessThan(0.06);
        }
        expect(lesVend(flagg)).toBe(0);
    });
    it('viser treet du felte og den store om natta til dem som er nær', () => {
        const { t } = ny(),
            [a, b, c] = [1, 2, 3].map((i) => elev(t, i));
        a.gaa(100, 300);
        b.gaa(110, 300);
        c.gaa(400, 300);
        a.si(['tre', 101, 300, 1], ['tre', 180, 300, 1], ['stor', [0, 300, 100, 330, 200, 300]]);
        a.si(['stor', [0, 300, 100, 330, 200, 300]], ['stor', ['x'] as unknown as number[]]);
        kjor(t, 0.5);
        const fikk = (e: Elev) =>
            e.sagt.filter((u: Ut) => u[0] === 'tre' || u[0] === 'stor').map((u) => u[0]);
        expect(fikk(b)).toEqual(['tre', 'stor']);
        expect(fikk(c)).toEqual([]);
        expect(fikk(a)).toEqual([]);
    });
});

describe('hula til Kong Krimskrams med to', () => {
    const nede = () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            fro = huletall(KRIMSHULA, 20820),
            H = lagHule(fro);
        for (const e of [a, b]) {
            e.gaa(KRIMSHULA.x, KRIMSHULA.z);
            e.si(['hule', fro]);
            e.gaa(0, 2);
        }
        kjor(t, 1);
        svar(a, beboere(H));
        kjor(t, 1);
        return { t, a, b, H, konge: beboere(H).find((k) => k.konge)! };
    };
    it('åpner porten for begge når en av dem har løst gåta', () => {
        const { t, a, b, H } = nede(),
            { id } = H.porter[0];
        a.si(['port', id]);
        kjor(t, 0.3);
        expect(b.alle('port')).toEqual([['port', id]]);
        // En gang til gjør ingenting, og en port som ikke finnes, blir ikke sendt.
        a.si(['port', id], ['port', 999]);
        kjor(t, 0.3);
        expect(b.alle('port')).toHaveLength(1);
    });
    it('viser kongen til begge, og de små stikker når han faller', () => {
        const { t, a, b, konge } = nede();
        for (const e of [a, b]) e.gaa(konge.hx + 3, konge.hz);
        kjor(t, 1);
        const k = kryp(b).find((q) => q.konge)!;
        expect(k).toBeTruthy();
        slaaAlle(t, a, [k]);
        kjor(t, 1);
        expect(kryp(b).some((q) => q.konge)).toBe(false);
        const { x, z } = konge,
            naere = () => hulene(t)[0].liste.filter((q) => Math.hypot(q.x - x, q.z - z) < 12);
        kjor(t, 5);
        expect(naere()).toEqual([]);
    });
});

describe('trollbrua med to', () => {
    const paaBrua = () => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2);
        for (const e of [a, b]) {
            e.gaa(TROLLBRUA.x, TROLLBRUA.z);
            e.si(['hule', huletall(TROLLBRUA, 20820)]);
            e.gaa(20, 0);
        }
        kjor(t, 1);
        svar(a);
        kjor(t, 1);
        return { t, a, b };
    };
    it('sender bukkene til begge når en av dem ringer', () => {
        const { t, a, b } = paaBrua();
        expect(kryp(b)).toEqual([]);
        a.si(['port', RINGT + 1]);
        kjor(t, 5);
        expect(b.alle('port')).toContainEqual(['port', RINGT + 1]);
        for (const e of [a, b]) {
            expect(kryp(e).length).toBeGreaterThanOrEqual(2);
            expect(kryp(e).every((k) => k.verv === 'kje')).toBe(true);
        }
    });
    it('sender storebukken også når noen små er igjen', () => {
        const { t, a, b } = paaBrua();
        a.si(['port', RINGT + 1]);
        kjor(t, 5);
        a.si(['port', KLART + 1], ['port', RINGT + 2], ['port', KLART + 2], ['port', RINGT + 3]);
        kjor(t, 6);
        expect(kryp(b).some((k) => k.verv === 'bruse')).toBe(true);
        expect(b.alle('port')).not.toContainEqual(['port', KLART + 3]);
    });
});

describe('bakhold med to', () => {
    afterEach(() => void vi.restoreAllMocks());
    const gaa = (gjortB: Record<string, number>) => {
        const { t } = ny(),
            a = elev(t, 1),
            b = elev(t, 2),
            // Lavt nok nivå til at to nye elever kan møte det. Hvor de er, bytter, så vi stiller klokka.
            lett = (tid: number) => bakholdene(tid).find((q) => q.slag === 'stokk' && q.niva <= 3),
            tid = Array.from({ length: 40 }, (_, i) => i * BAKHOLDTID * 1000).find(lett)!,
            sted = lett(tid)!,
            p = iBakhold(sted, -60, 0),
            borte = iBakhold(sted, -140, 0);
        vi.spyOn(Date, 'now').mockReturnValue(tid);
        med(a, { iland: 1, sovet: 1 });
        med(b, { iland: 1, ...gjortB });
        // De kommer gående langs veien sammen.
        a.gaa(borte.x, borte.z);
        b.gaa(borte.x + 3, borte.z);
        kjor(t, 1);
        svar(a);
        svar(b);
        kjor(t, 3);
        a.gaa(p.x, p.z);
        b.gaa(p.x + 3, p.z);
        kjor(t, 2);
        const her = (e: Elev) =>
            kryp(e).filter((k) => Math.hypot(k.x - sted.x, k.z - sted.z) < 14 && k.dyr === 'tusse');
        return [her(a), her(b)];
    };
    it('gir begge de samme tussene bak stokken', () => {
        const [a, b] = gaa({ sovet: 1 });
        expect(a.length).toBeGreaterThan(1);
        expect(b.map((k) => k.id)).toEqual(a.map((k) => k.id));
    });
    it('lar dem gå i fred når den ene er helt ny', () => {
        expect(gaa({})[0]).toHaveLength(0);
    });
});
