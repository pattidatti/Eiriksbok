// De nye brettene på Militærskolen, der eleven styrer selv. Den som bruker det skolen nettopp
// lærte bort, skal vinne nesten alltid. Den som sender alle rett fram, skal oftest tape.

import { describe, expect, it, vi } from 'vitest';
import { prisPaa } from './enheter';
import { jevn } from './formasjon';
import { KAPITLER, LEKSJONER, SKOLEN } from './ovelser';
import { giHold, giOrdre, giVei, kampklar, lagSlag, stegSlag, type Slag } from './sim';
import { stillOpp } from './slagene';
import { avstand, framkommelig, KART, type KartId } from './terreng';
import type { Enhet, EnhetType, Oppstilt, Punkt } from './typer';

vi.setConfig({ testTimeout: 30_000 });

const FROE = [1, 2, 3, 4, 5, 6, 7, 8];
type Styr = (s: Slag, mine: Enhet[], deres: Enhet[]) => void;

const mange = (type: EnhetType, n: number): EnhetType[] => Array(n).fill(type);
const til = (e: Enhet, blant: Enhet[]) =>
    [...blant].sort((a, b) => avstand(a, e) - avstand(b, e))[0] as Enhet | undefined;
const ta = (s: Slag, e: Enhet, t?: Enhet) => {
    if (t && !(e.ordre.slag === 'angrip' && e.ordre.id === t.id))
        giOrdre(s, e, { slag: 'angrip', id: t.id });
};
const er =
    (...t: EnhetType[]) =>
    (e: Enhet) =>
        t.includes(e.type);

/** Alle rett på den nærmeste. Slik spiller den som ikke tenker. */
const rettFram: Styr = (s, mine, deres) => {
    for (const e of mine) if (e.tilstand !== 'kamp') ta(s, e, til(e, deres));
};
/** Hver tar den de er gode mot. */
const MOT: Record<EnhetType, EnhetType[]> = {
    spyd: ['rytter'],
    sverd: ['spyd'],
    rytter: ['bue'],
    bue: [],
};
const hverSin: Styr = (s, mine, deres) => {
    for (const e of mine) {
        if (e.tilstand === 'kamp' || e.type === 'bue') continue;
        ta(s, e, til(e, deres.filter(er(...MOT[e.type]))) ?? til(e, deres));
    }
};
/** Fotfolket holder stand. Når de slåss, rir rytterne rundt på `side` og inn bakfra. */
const holdOgRiRundt =
    (vei: Punkt[]): Styr =>
    (s, mine, deres) => {
        for (const e of mine.filter(er('spyd', 'sverd'))) if (!e.holder) giHold(s, e);
        if (!mine.some((e) => e.type !== 'rytter' && e.tilstand === 'kamp')) return;
        for (const e of mine.filter(er('rytter'))) {
            if (e.tilstand !== 'klar') continue;
            const maal =
                til(
                    e,
                    deres.filter((t) => t.tilstand === 'kamp')
                ) ?? til(e, deres);
            if (!maal) continue;
            if (s.regnskap[0].stot) ta(s, e, maal);
            else
                giVei(
                    s,
                    e,
                    jevn(
                        [e, ...vei, maal].map(({ x, y }) => ({ x, y })),
                        34
                    ).slice(1),
                    Infinity,
                    maal.id
                );
        }
    };

const kjor = (s: Slag, styr: Styr) => {
    for (let n = 0; s.vinner === null; n++) {
        if (n % 10 === 0) {
            const levende = s.enheter.filter(kampklar);
            styr(
                s,
                levende.filter((e) => e.side === 0),
                levende.filter((e) => e.side === 1 && !e.skjult)
            );
        }
        stegSlag(s);
    }
    return s.vinner === 0;
};
const andel = (navn: string, lag: (froe: number) => Slag, styr: Styr) => {
    const slag = FROE.map(lag);
    const vant = slag.filter((s) => kjor(s, styr)).length;
    if (process.env.VIS) process.stderr.write(`${navn} ${vant}/8 ${Math.round(slag[0].tid)}s\n`);
    return vant / FROE.length;
};

const ovelse = (id: string, navn: string, styr: Styr) => {
    const l = LEKSJONER.find((q) => q.id === id)!;
    return andel(
        `${id} ${navn}`,
        (froe) => lagSlag({ ...l, hjelpNabo: true, tidsgrense: 300, vedTid: 1, froe }),
        styr
    );
};
const slag = (
    id: string,
    navn: string,
    haer: EnhetType[] | Oppstilt[],
    styr: Styr,
    kart?: KartId,
    x = 380
) => {
    const data = SKOLEN.find((b) => b.data?.id === id)!.data!;
    const sted = data.steder.find((q) => q.kart === (kart ?? data.steder[0].kart))!;
    const typer = haer.map((h) => (typeof h === 'string' ? h : h.type));
    expect(prisPaa(typer), id).toBeLessThanOrEqual(data.budsjett);
    return andel(
        `${id} ${navn}`,
        (froe) =>
            lagSlag({
                kart: KART[sted.kart],
                egne: haer.every((h) => typeof h === 'string')
                    ? stillOpp(typer, 0, x, sted.kart)
                    : (haer as Oppstilt[]),
                fiender: stillOpp(data.fiender, 1, sted.fiendeX, sted.kart),
                plan: sted.plan,
                hjelpNabo: true,
                tidsgrense: data.tidsgrense,
                vedTid: data.vedTid,
                froe,
            }),
        styr
    );
};
const nord = [
    { x: 520, y: 80 },
    { x: 760, y: 120 },
];
/** En halvsirkel rundt enden av brua, slik øvelsen «Brua» lærte bort. */
const vedBrua = (typer: EnhetType[]): Oppstilt[] =>
    typer.map((type, i) => {
        const v = Math.PI * (0.6 + (0.8 * i) / (typer.length - 1));
        return { type, x: 565 + Math.cos(v) * 95, y: 320 + Math.sin(v) * 119 };
    });
const staa: Styr = () => {};

describe('skolen', () => {
    it('har tretti brett, og alle har hver sin id', () => {
        expect(SKOLEN).toHaveLength(30);
        expect(KAPITLER.every((k) => k.brett.length === 6)).toBe(true);
        expect(new Set(SKOLEN.map((b) => b.id)).size).toBe(30);
    });
    it('ingen står i vann når øvelsen begynner, og forslagene går opp', () => {
        for (const l of LEKSJONER)
            for (const o of [...l.egne, ...l.fiender])
                expect(framkommelig(l.kart, o.x, o.y), l.id).toBe(true);
        for (const { data } of SKOLEN) {
            if (!data) continue;
            expect(prisPaa(data.forslag), data.id).toBeLessThanOrEqual(data.budsjett);
            for (const s of data.steder)
                for (const o of stillOpp(data.fiender, 1, s.fiendeX, s.kart))
                    expect(framkommelig(KART[s.kart], o.x, o.y), data.id).toBe(true);
        }
    });
    it('tekstene er korte nok til å leses i farta', () => {
        for (const { data } of SKOLEN) {
            if (!data) continue;
            expect(data.start.length, data.start).toBeLessThanOrEqual(46);
            expect(data.skole!.laert.length, data.skole!.laert).toBeLessThanOrEqual(50);
            expect(data.skole!.hint.length, data.skole!.hint).toBeLessThanOrEqual(50);
        }
    });
});

/** [lurt vinner, dumt taper] */
const proev = (lurt: number, dumt: number) => {
    expect(lurt).toBeGreaterThan(0.8);
    expect(dumt).toBeLessThan(0.3);
};

describe('de små slagene', () => {
    it('Første slag: hver tar den de er gode mot', () =>
        proev(ovelse('forste', 'hver sin', hverSin), ovelse('forste', 'rett', rettFram)));
    it('Fire mot fire: hold framme, ri rundt', () =>
        proev(ovelse('fire', 'hold', holdOgRiRundt(nord)), ovelse('fire', 'rett', rettFram)));
    it('Bruk marka: bli på bakken, og ri ut av skogen', () =>
        proev(
            ovelse('fem', 'hold', holdOgRiRundt([{ x: 700, y: 560 }])),
            ovelse('fem', 'rett', rettFram)
        ));
    it('Still opp: hæren er god nok for den som tenker', () => {
        const haer: EnhetType[] = ['spyd', 'spyd', 'sverd', 'bue'];
        proev(
            slag('stillopp', 'hver sin', haer, hverSin),
            slag('stillopp', 'rett', haer, rettFram)
        );
    });
    it('Kjøp soldater: spyd stopper hestene, sverd gjør det ikke', () =>
        proev(
            slag('kjop', 'spyd', mange('spyd', 4), staa),
            slag('kjop', 'sverd', mange('sverd', 3), rettFram)
        ));
    it('Bruk gullet: få sverdmenn slår mange spydmenn', () => {
        proev(
            slag('gull', 'sverd', mange('sverd', 3), rettFram),
            slag('gull', 'spyd', mange('spyd', 4), rettFram)
        );
        expect(slag('gull', 'rytter', mange('rytter', 2), hverSin)).toBeLessThan(0.3);
    });
    it('Velg sted: den samme hæren vinner ved brua og taper på sletta', () => {
        const fot: EnhetType[] = ['spyd', 'spyd', 'sverd', 'spyd', 'spyd'];
        const bru: Oppstilt[] = [...vedBrua(fot), { type: 'bue', x: 420, y: 320 }];
        proev(
            slag('sted', 'brua', bru, staa, 'brua'),
            slag('sted', 'sletta', [...fot, 'bue'], staa)
        );
        expect(slag('sted', 'sletta rett', [...fot, 'bue'], rettFram)).toBeLessThan(0.3);
    });
    it('Slaget på åsen: vent på toppen, og slå til når de er slitne', () => {
        const venter: Styr = (s, m, d) => (s.tid < 60 ? holdOgRiRundt([]) : rettFram)(s, m, d);
        proev(
            slag('aas', 'topp', [...mange('spyd', 5), ...mange('bue', 2)], venter, 'aasen', 330),
            slag('aas', 'rett', [...mange('spyd', 4), 'sverd'], rettFram)
        );
    });
    it('Eksamen: åsen vinner, skogen er vanskelig', () => {
        const alt: EnhetType[] = [...mange('spyd', 3), 'sverd', 'sverd', 'bue', 'rytter'];
        proev(
            slag('eksamen', 'åsen', alt, holdOgRiRundt(nord), 'aasen', 330),
            slag('eksamen', 'rett', alt, rettFram)
        );
        expect(slag('eksamen', 'sverd', mange('sverd', 7), rettFram)).toBeLessThan(0.3);
    });
});
