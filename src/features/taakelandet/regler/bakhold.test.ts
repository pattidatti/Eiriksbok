import { describe, expect, it } from 'vitest';
import {
    BAKHOLDTID,
    FOLGE,
    SLIPPER,
    bakholdene,
    fyllBakhold,
    iBakhold,
    passerBakhold,
    type Bakhold,
} from './bakhold';
import { trygtHer } from './baser';
import { BYRADIUS, VEI, bakke, vannflate, veiVed } from './kart';
import {
    alarm,
    erFlokkleder,
    lederFalt,
    nivaAv,
    stegKryp,
    type Kryp,
    type Mal,
    type Treff,
} from './kryp';
import { Reirvakt } from './reir';
import { nySpiller } from './spiller';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';

const TIDER = Array.from({ length: 8 }, (_, i) => i * BAKHOLDTID * 1000),
    alle = TIDER.flatMap((t) => bakholdene(t)),
    finn = (slag: Bakhold['slag'], niva = 0) =>
        TIDER.map((t) => ({
            tid: t,
            b: bakholdene(t).find((q) => q.slag === slag && q.niva >= niva)!,
        })).find((q) => q.b)!;

/** Går langs veien gjennom bakholdet i `sek` sekunder, med tjenerens egne regler. */
const gaa = (tid: number, b: Bakhold, sek: number, klar = true, fart = 6.3, forbi = 0) => {
    const v = new Reirvakt(() => tid),
        J: Mal = { id: 0, x: 0, z: 0, r: 0.35, fart: 5, ute: false, skjult: false },
        o = {
            stoffer: new Stoffer(() => false),
            mal: [J],
            r: lagTilfeldig(3),
            kolliderer: () => {},
            lengst: 42,
        },
        hendt: Treff[] = [];
    let l: Kryp[] = [],
        forst = -1;
    for (let t = 0; t < sek; t += 0.05) {
        Object.assign(J, iBakhold(b, Math.min(-60 + t * fart, forbi), 0));
        if (Math.round(t * 20) % 10 === 0)
            v.steg(
                t,
                [J],
                l,
                () => 0,
                (k) => l.push(k),
                (q) => (l = l.filter((k) => !q.includes(k))),
                () => true,
                () => klar
            );
        const na: Treff[] = [];
        for (const k of l) stegKryp(k, 0.05, o, na);
        for (const h of na) if (h.slag === 'horn') alarm(l, h.fra);
        if (forst < 0 && na.some((h) => h.slag === 'treff')) forst = t;
        hendt.push(...na);
    }
    return { l: l.filter((k) => k.bo === b.id), hendt, forst, v };
};

describe('bakholdene på veiene', () => {
    it('ligger på veien, på tørr grunn og langt fra basene', () => {
        expect(alle.length).toBeGreaterThan(300);
        for (const b of alle) {
            expect(veiVed(b.x, b.z).d, b.id).toBeLessThan(1);
            expect(vannflate(b.x, b.z), b.id).toBeLessThan(bakke(b.x, b.z));
            expect(trygtHer(b.x, b.z), b.id).toBe(false);
            expect(Math.hypot(b.x, b.z), b.id).toBeGreaterThan(BYRADIUS + 200);
        }
    });
    it('gir to til tre kamper på en vanlig vei, og aldri to oppå hverandre', () => {
        for (let v = 0; v < VEI.length; v++) {
            const n = alle.filter((b) => +b.id.split(':')[1] === v).length / TIDER.length;
            expect(n, `vei ${v}`).toBeGreaterThan(1.4);
            expect(n, `vei ${v}`).toBeLessThan(8);
        }
        for (const t of TIDER) {
            const l = bakholdene(t);
            for (const a of l)
                for (const b of l)
                    if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(150);
        }
    });
    it('bytter plass, men er likt for alle på samme tid', () => {
        const a = bakholdene(0).map((b) => [b.x, b.z]);
        expect(bakholdene(BAKHOLDTID * 1000).map((b) => [b.x, b.z])).not.toEqual(a);
        expect(bakholdene(60_000).map((b) => [b.x, b.z])).toEqual(a);
    });
    it('er små nær Byen, og større når dere er flere', () => {
        const { b } = finn('stokk');
        expect(fyllBakhold({ ...b, niva: 2 }, b)).toHaveLength(2);
        expect(fyllBakhold({ ...b, niva: 6 }, b)).toHaveLength(3);
        expect(fyllBakhold({ ...b, niva: 20 }, b, 3)).toHaveLength(6);
    });
    it('lar den som er ny, gå i fred', () => {
        const { tid, b } = finn('ulver');
        expect(gaa(tid, b, 20, false).l).toHaveLength(0);
    });
    it('lar den som er helt ny, og den som er for svak, gå i fred', () => {
        const s = nySpiller('Test', 0);
        expect(passerBakhold(s, { niva: 1 })).toBe(false);
        Object.assign(s.gjort, { iland: 1, sovet: 1 });
        expect(passerBakhold(s, { niva: 3 })).toBe(true);
        expect(passerBakhold(s, { niva: 4 })).toBe(false);
    });
    it('lar tussene vente på den andre siden av stokken, med skjoldet foran', () => {
        const { b } = finn('stokk', 12);
        for (const fram of [-60, 60]) {
            const l = fyllBakhold(b, iBakhold(b, fram, 0));
            expect(l.map((k) => k.verv)).toEqual(['skjold', undefined, undefined, 'kaster']);
            for (const k of l)
                expect(
                    ((k.x - b.x) * Math.sin(b.r) + (k.z - b.z) * Math.cos(b.r)) * fram
                ).toBeLessThan(0);
        }
    });
    it('lar ulvene følge deg en stund før de angriper', () => {
        // Fra nivå 9 er flokken stor nok til å telle.
        const { tid, b } = finn('ulver', 9),
            // Eleven går forbi og videre langs veien.
            r = gaa(tid, b, 34, true, 5, 90);
        expect(r.l.length).toBeGreaterThan(2);
        expect(r.forst).toBeGreaterThan(FOLGE.tid * 0.8);
    });
    it('slipper ikke edderkoppene ned før du er rett under dem', () => {
        const { tid, b } = finn('spinn');
        expect(gaa(tid, b, 20, true, 6, -SLIPPER - 3).l).toHaveLength(0);
        expect(gaa(tid, b, 20).l.length).toBeGreaterThan(1);
    });
    it('dukker ikke opp rett foran deg', () => {
        const { tid, b } = finn('stokk'),
            v = new Reirvakt(() => tid),
            nye: Kryp[] = [],
            steg = (d: number) =>
                v.steg(
                    0,
                    [iBakhold(b, d, 0)],
                    [],
                    () => 0,
                    (k) => k.bo === b.id && nye.push(k),
                    () => {},
                    () => true,
                    () => true
                );
        steg(20);
        expect(nye).toHaveLength(0);
        steg(60);
        expect(nye.length).toBeGreaterThan(1);
    });
    it('kommer ikke igjen etter at du har slått dem', () => {
        const { tid, b } = finn('troll'),
            { l, v } = gaa(tid, b, 14);
        expect(l).toHaveLength(1);
        const nye: Kryp[] = [],
            steg = (t: number) =>
                v.steg(
                    t,
                    [b],
                    [],
                    () => 0,
                    (k) => nye.push(k),
                    () => {},
                    () => true,
                    () => true
                );
        steg(15);
        steg(60);
        steg(600);
        expect(nye.filter((k) => k.bo === b.id)).toHaveLength(0);
    });
});

describe('ulveflokken', () => {
    it('har en leder som er tre nivåer over de andre, og nøler når den faller', () => {
        const { b } = finn('ulver', 12),
            l = fyllBakhold(b, { x: b.x + 40, z: b.z });
        expect(l.map(erFlokkleder)).toEqual([true, false, false, false]);
        expect(nivaAv(l[0])).toBe(b.niva + 3);
        for (const k of l) k.t = 'jag';
        l[0].t = 'dod';
        expect(lederFalt(l, l[0])).toBe(true);
        expect(l.slice(1).every((k) => k.t === 'pust' && k.tid > 1.5)).toBe(true);
        expect(lederFalt(l, l[1])).toBe(false);
    });
});
