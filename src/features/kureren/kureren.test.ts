import { describe, expect, it } from 'vitest';
import { By, midt } from './by';
import { alleFaar, faarAvis, hvorforIkke, LITEN, STOR, tattMed, verst, type Strek } from './gruppa';
import { BYEN, STEDER, type StedId } from './kart';
import { kjennerDeg, nattbrett, roptAv, type Nett } from './netter';
import { forsiktig, rettFram } from './robot';
import { kanSe, lagNatt, steg, TALL, type Brett, type Natt } from './sim';
import { SKOLEN } from './skolen';

const ALLE = STEDER.map((s) => s.id);
const nett = (...levert: StedId[]): Nett => ({ levert });
const stille = { dx: 0, dy: 0, lop: false };
const brettet = (id: string) => SKOLEN.find((l) => l.id === id)!.brett!;
const gaaTil = (n: Natt, x: number, y: number) => {
    for (const p of n.brett.by.finnVei(n.spiller, midt(x, y)))
        for (let i = 0; i < 60 && Math.hypot(p.x - n.spiller.x, p.y - n.spiller.y) > 0.06; i++)
            steg(n, { dx: p.x - n.spiller.x, dy: p.y - n.spiller.y, lop: false });
};

describe('Kurerskolen', () => {
    const ute = SKOLEN.filter((l) => l.brett);

    it('den som løper rett fram, klarer ingen av brettene', () => {
        for (const l of ute) expect(rettFram(l.brett!, true).slutt, l.id).not.toBe('klart');
    });

    it('vaktene går aldri gjennom hus eller trær', () => {
        const alle = [
            ...ute.map((l) => l.brett!),
            nattbrett(nett()),
            nattbrett(nett('kari')),
            nattbrett(nett('kari', 'trapp')),
            nattbrett(nett('olav', 'baat')),
        ];
        for (const { by, vakter } of alle)
            for (const { runde } of vakter)
                runde.forEach((p, i) => {
                    expect(by.erHus(p.x, p.y)).toBe(false);
                    expect(by.friSikt(p, runde[(i + 1) % runde.length])).toBe(true);
                });
    });

    it('den som gjør det brettet handler om, klarer det', () => {
        const feil: string[] = [];
        for (const l of ute.filter((l) => l.id !== 'stein')) {
            const n = forsiktig(l.brett!, undefined, l.id === 'vent' ? 0.05 : 0.25);
            if (process.env.VIS) console.log(l.id, n?.slutt, n?.tid.toFixed(0), 's');
            if (n?.slutt !== 'klart') feil.push(l.id);
        }
        expect(feil).toEqual([]);
    }, 30000);

    it('å gå i månelyset avslører deg i Mørket', () => {
        const n = lagNatt(brettet('morke'));
        gaaTil(n, 9, 4);
        for (let i = 0; i < 90; i++) steg(n, stille);
        expect(n.slutt).toBe('fanget');
    });

    it('Lyden kan ikke løses uten stein, men lett med', () => {
        const brett = brettet('stein');
        expect(forsiktig(brett, undefined, 0)).toBeNull();
        const n = lagNatt(brett);
        gaaTil(n, 14, 1);
        n.spiller.vinkel = Math.PI / 2;
        steg(n, { ...stille, stein: true });
        for (let i = 0; i < 40; i++) steg(n, stille);
        gaaTil(n, 14, 4);
        for (let i = 0; i < 45; i++) steg(n, stille);
        expect(n.slutt).toBe('klart');
    });

    it('i To kurerer bytter eleven person midt i', () => {
        const n = forsiktig(brettet('gjemmested'), undefined, 0.25)!;
        expect(n.brukt).toEqual(['trapp', 'trapp', 'aud']);
    });

    it('beskjedene er korte nok til en mobil', () => {
        for (const l of ute)
            for (const e of l.brett!.etapper)
                expect(e.tekst.length, e.tekst).toBeLessThanOrEqual(34);
    });
});

describe('Gruppa', () => {
    const stjerne = (b: typeof LITEN): Strek[] =>
        b.ledd.filter((l) => !l.gjemmested && l.id !== b.start).map((l) => [b.start, l.id]);

    it('kjenner alle hverandre, ryker alle', () => {
        for (const b of [LITEN, STOR]) {
            expect(alleFaar(b, stjerne(b))).toBe(true);
            expect(verst(b, stjerne(b)).length).toBe(b.ledd.filter((l) => !l.gjemmested).length);
        }
    });

    it('gjemmestedet stopper avsløringen, men ikke avisa', () => {
        const s: Strek[] = [
            ['trykker', 'gjem'],
            ['kari', 'gjem'],
            ['aud', 'gjem'],
            ['kari', 'nils'],
            ['aud', 'olav'],
        ];
        expect(alleFaar(LITEN, s)).toBe(true);
        expect(tattMed(LITEN, s, 'nils').sort()).toEqual(['kari', 'nils']);
        expect(verst(LITEN, s).length).toBeLessThanOrEqual(LITEN.maksTatt);
        expect(hvorforIkke(LITEN, s, 'nils', 'gjem')).toBeTruthy();
    });

    it('den store gruppa kan løses', () => {
        const s: Strek[] = [
            ['trykker', 'gjem1'],
            ['kari', 'gjem1'],
            ['nils', 'gjem1'],
            ['kari', 'aud'],
            ['nils', 'liv'],
            ['trykker', 'gjem2'],
            ['arne', 'gjem2'],
            ['olav', 'gjem2'],
            ['olav', 'ruth'],
        ];
        expect(faarAvis(STOR, s).length).toBe(8);
        expect(verst(STOR, s).length).toBeLessThanOrEqual(STOR.maksTatt);
    });
});

describe('Tre netter', () => {
    it('å løpe korteste vei blir du tatt av', () => {
        for (const id of ALLE)
            expect(rettFram(nattbrett(nett()), true, id).slutt, id).toBe('fanget');
    });

    it('den som ser an vaktene, kommer fram til alle steder', () => {
        for (const id of ALLE) expect(forsiktig(nattbrett(nett()), id)?.slutt, id).toBe('klart');
    }, 30000);

    it('minst to steder er alltid mulige, og det lønner seg å bytte', () => {
        const feil: string[] = [];
        const for3 = ALLE.flatMap((a) => ALLE.map((b) => nett(a, b)));
        for (const foer of [...ALLE.map((a) => nett(a)), ...for3]) {
            const tider = ALLE.map((id) => {
                const n = forsiktig(nattbrett(foer), id, 0.2);
                return n?.slutt === 'klart' ? n.tid : Infinity;
            });
            const navn = foer.levert.join('+');
            if (process.env.VIS) console.log(navn, tider.map((t) => t.toFixed(0)).join(' '));
            if (tider.filter(Number.isFinite).length < 2) feil.push(`${navn} stengt`);
            const [a, b] = foer.levert;
            if (a === b && tider[ALLE.indexOf(a)] < Math.min(...tider) + 5)
                feil.push(`${navn} lønner seg`);
        }
        expect(feil).toEqual([]);
    }, 60000);

    it('bare de som har sett deg, kan røpe deg', () => {
        expect(roptAv(nett('trapp', 'baat'))).toBeNull();
        expect(roptAv(nett('kari'))).toBeNull();
        expect(roptAv(nett('trapp', 'olav'))?.id).toBe('olav');
        expect(kjennerDeg(nett('kari', 'baat', 'kari')).map((s) => s.id)).toEqual(['kari']);
    });
});

describe('Reglene', () => {
    const start: [string, Brett][] = [
        ...SKOLEN.flatMap((l): [string, Brett][] => (l.brett ? [[l.id, l.brett]] : [])),
        ['natt 1', nattbrett(nett())],
        ['natt 3', nattbrett(nett('kari', 'baat'))],
    ];
    it('der du starter, er det trygt å stå og se', () => {
        const feil = start.filter(([, b]) => {
            const n = lagNatt(b);
            for (let i = 0; i < 30 * 60; i++) steg(n, stille);
            return n.slutt || n.vakter.some((v) => v.tilstand !== 'rolig');
        });
        expect(feil.map(([id]) => id)).toEqual([]);
    });

    it('månelys er farligere enn skygge', () => {
        const v = { x: 2.5, y: 8.5, vinkel: 0 };
        expect(kanSe(BYEN, v, { x: 8.5, y: 9.5 })).toBe(true);
        expect(kanSe(BYEN, v, { x: 8.5, y: 8.5 })).toBe(false);
    });

    it('vakta går tilbake til posten etter en lyd', () => {
        const n = lagNatt(brettet('stein'));
        gaaTil(n, 14, 1);
        n.spiller.vinkel = Math.PI / 2;
        steg(n, { ...stille, stein: true });
        expect(n.vakter[0].tilstand).toBe('sjekker');
        gaaTil(n, 1, 1);
        for (let i = 0; i < 30 * 15; i++) steg(n, stille);
        expect(n.vakter[0].tilstand).toBe('rolig');
        expect(n.vakter[0].y).toBeCloseTo(4.5, 0);
    });

    it('du kan løpe fra en vakt, men ikke gå fra den', () => {
        expect(TALL.lop).toBeGreaterThan(TALL.vaktJakt);
        expect(TALL.gaa).toBeLessThan(TALL.vaktJakt);
    });

    it('følget holder seg bak deg', () => {
        const by = new By(['#######', '#.....#', '#######']);
        const n = lagNatt({
            by,
            start: midt(1, 1),
            vakter: [],
            etapper: [{ steder: [], tekst: '' }],
            steiner: 0,
            folge: true,
        });
        gaaTil(n, 5, 1);
        expect(n.spiller.x - n.folge!.x).toBeGreaterThan(0.9);
        expect(n.spiller.x - n.folge!.x).toBeLessThan(1.5);
    });
});
