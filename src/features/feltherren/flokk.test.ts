// En elev drar ofte én strek med hele hæren. Da skal de gå sammen og hjelpe hverandre,
// men det skal fortsatt ikke være nok til å vinne slagene.

import { describe, expect, it, vi } from 'vitest';
import { flokkTil, treigestFart } from './formasjon';
import { LEKSJONER, SKOLEN } from './ovelser';
import { giOrdre, giVei, kampklar, lagSlag, samleFlokk, stegSlag, type Slag } from './sim';
import { SLAG, stillOpp, stillOppFiender } from './slagene';
import { avstand, KART } from './terreng';
import type { Enhet, Kart, Oppstilt, Punkt } from './typer';

vi.setConfig({ testTimeout: 60_000 });

const TOM: Kart = { id: 'tom', aaser: [], skog: [], myr: [], broer: [] };
const FROE = [1, 2, 3, 4, 5, 6];

/** Hele hæren går `til`, slik en strek i spillet gir ordren. */
const gaaSammen = (s: Slag, hvem: Enhet[], til: Punkt, sammen = true) => {
    const fra = {
        x: hvem.reduce((a, e) => a + e.x, 0) / hvem.length,
        y: hvem.reduce((a, e) => a + e.y, 0) / hvem.length,
    };
    for (const { id, x, y } of flokkTil(s.kart, hvem, fra, til))
        giOrdre(s, s.enheter[id], { slag: 'gaa', x, y }, treigestFart(hvem));
    if (sammen) samleFlokk(hvem);
};
const oppsett = (egne: Oppstilt[], fiender: Oppstilt[]) =>
    lagSlag({
        kart: TOM,
        egne,
        fiender,
        plan: 'ingen',
        hjelpNabo: true,
        tidsgrense: 300,
        vedTid: 1,
        froe: 1,
    });
const steg = (s: Slag, sek: number, til = () => false) => {
    for (let i = 0; i < sek * 20 && s.vinner === null && !til(); i++) stegSlag(s);
};

describe('hæren på marsj', () => {
    const tre: Oppstilt[] = [260, 320, 380].map((y) => ({ type: 'spyd', x: 300, y }));
    /** Den bakerste gjør at slaget ikke er over når den første flykter. */
    const to: Oppstilt[] = [
        { type: 'sverd', x: 500, y: 320 },
        { type: 'sverd', x: 1150, y: 40 },
    ];

    it('hjelper den som blir stoppet, og går så videre', () => {
        const s = oppsett(tre, to);
        const mine = s.enheter.slice(0, 3);
        gaaSammen(s, mine, { x: 800, y: 320 });
        steg(s, 60, () => mine.every((e) => e.tilstand === 'kamp'));
        expect(mine.every((e) => e.motstander === 3)).toBe(true);
        steg(s, 200, () => !kampklar(s.enheter[3]));
        steg(s, 60);
        const lever = mine.filter(kampklar);
        expect(lever.length).toBeGreaterThan(1);
        for (const e of lever) expect(e.x).toBeGreaterThan(770);
    });

    it('bueskytterne venter bak til det er over', () => {
        const s = oppsett([...tre, { type: 'bue', x: 250, y: 320 }], to);
        const bue = s.enheter[3];
        gaaSammen(s, s.enheter.slice(0, 4), { x: 800, y: 320 });
        steg(s, 60, () => s.enheter[1].tilstand === 'kamp');
        steg(s, 8);
        expect(bue.tilstand).toBe('klar');
        expect(bue.x).toBeLessThan(s.enheter[4].x);
    });

    it('den som har sin egen vei, følger den', () => {
        const s = oppsett([...tre, { type: 'rytter', x: 300, y: 200 }], to);
        gaaSammen(s, s.enheter.slice(0, 3), { x: 800, y: 320 });
        const [r] = s.enheter.slice(3);
        giVei(s, r, [
            { x: 520, y: 220 },
            { x: 700, y: 220 },
        ]);
        steg(s, 25);
        expect(avstand(r, { x: 700, y: 220 })).toBeLessThan(20);
    });

    it('de som trekker seg tilbake, snur ikke', () => {
        const s = oppsett(tre, [{ type: 'sverd', x: 345, y: 320 }, to[1]]);
        const mine = s.enheter.slice(0, 3);
        gaaSammen(s, mine, { x: 100, y: 320 });
        steg(s, 12);
        for (const e of [mine[0], mine[2]]) expect(e.x).toBeLessThan(150);
    });
});

/** Én strek mot fienden, og en ny hver gang alle står stille. Mer tenker ikke denne eleven. */
const enStrek = (s: Slag, sammen: boolean) => {
    for (let n = 0; s.vinner === null; n++) {
        const lever = s.enheter.filter(kampklar);
        const mine = lever.filter((e) => e.side === 0);
        const deres = lever.filter((e) => e.side === 1 && !e.skjult);
        if (n % 40 === 0 && deres.length && mine.every((e) => e.tilstand === 'klar'))
            gaaSammen(
                s,
                mine,
                {
                    x: deres.reduce((a, e) => a + e.x, 0) / deres.length,
                    y: deres.reduce((a, e) => a + e.y, 0) / deres.length,
                },
                sammen
            );
        stegSlag(s);
    }
    return s.vinner === 0;
};
const slagene = [
    ...LEKSJONER.filter((l) => l.kamp).map((l) => ({
        id: l.id,
        lag: (froe: number) => lagSlag({ ...l, hjelpNabo: true, tidsgrense: 300, vedTid: 1, froe }),
    })),
    ...[...SKOLEN.flatMap((b) => (b.data ? [b.data] : [])), ...SLAG].flatMap((d) =>
        d.steder.map((sted) => ({
            id: `${d.id}/${sted.kart}`,
            lag: (froe: number) =>
                lagSlag({
                    kart: KART[sted.kart],
                    egne: stillOpp(d.forslag, 0, Math.min(460, sted.soneX - 60), sted.kart),
                    fiender: stillOppFiender(d.fiender, sted),
                    plan: sted.plan,
                    hjelpNabo: true,
                    tidsgrense: d.tidsgrense,
                    vedTid: d.vedTid,
                    froe,
                }),
        }))
    ),
];

/**
 * Her er det greit at det går: det aller første slaget skal være lett, og på Stirling bru er
 * det lure valget alt tatt når eleven har valgt brua.
 */
const LETTE = ['forste', 'stirling/brua'];

describe('én strek med hele hæren', () => {
    it.each(slagene.filter((s) => !LETTE.includes(s.id)))('er ikke nok i $id', ({ id, lag }) => {
        const vant = FROE.filter((f) => enStrek(lag(f), true)).length;
        if (process.env.VIS) {
            const foer = FROE.filter((f) => enStrek(lag(f), false)).length;
            process.stderr.write(`${id} før ${foer}/6 nå ${vant}/6\n`);
        }
        expect(vant).toBeLessThanOrEqual(2);
    });
});
