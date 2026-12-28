// Felttoget skal kunne vinnes med det eleven har lært, og ikke uten å tenke. En robot spiller
// hele veien med hæren den faktisk har igjen.

import { describe, expect, it, vi } from 'vitest';
import { ENHETER } from './enheter';
import {
    ETAPPER,
    etterSeier,
    kanVelge,
    medHaer,
    nyttFelttog,
    slagFor,
    velgVei,
    type Felttog,
} from './felttog';
import { fiendeVed, flokkTil, langsStrek, treigestFart } from './formasjon';
import { giHold, giOrdre, kampklar, lagSlag, samleFlokk, stegSlag, type Slag } from './sim';
import { stillOpp, stillOppFiender, type Sted } from './slagene';
import { avstand, framkommelig, KART } from './terreng';
import type { Enhet, EnhetType, Kart, Oppstilt } from './typer';

vi.setConfig({ testTimeout: 60_000 });

const rapport = (...deler: unknown[]) =>
    process.env.VIS && process.stderr.write(`${deler.join(' ')}\n`);
const FROE = [1, 2, 3, 4, 5, 6];

const nest = (e: Enhet, blant: Enhet[]) =>
    blant.reduce<Enhet | undefined>(
        (b, t) => (!b || avstand(e, t) < avstand(e, b) ? t : b),
        undefined
    );
const angrip = (s: Slag, e: Enhet, t?: Enhet) => {
    if (t && !(e.ordre.slag === 'angrip' && e.ordre.id === t.id))
        giOrdre(s, e, { slag: 'angrip', id: t.id });
};
type Styr = (s: Slag, mine: Enhet[], deres: Enhet[]) => void;

const rettFram: Styr = (s, mine, deres) => {
    for (const e of mine) if (e.tilstand !== 'kamp') angrip(s, e, nest(e, deres));
};

/** Én strek mot fienden med hele hæren, og en ny når alle står stille. */
const enStrek: Styr = (s, mine, deres) => {
    if (!deres.length || !mine.every((e) => e.tilstand === 'klar')) return;
    const midt = (hvem: Enhet[]) => ({
        x: hvem.reduce((a, e) => a + e.x, 0) / hvem.length,
        y: hvem.reduce((a, e) => a + e.y, 0) / hvem.length,
    });
    for (const { id, x, y } of flokkTil(s.kart, mine, midt(mine), midt(deres)))
        giOrdre(s, s.enheter[id], { slag: 'gaa', x, y }, treigestFart(mine));
    samleFlokk(mine);
};

/** Fotfolket holder stand. Rytterne tar andre ryttere, og så dem som er opptatt framme. */
const holdOgOmgaa: Styr = (s, mine, deres) => {
    const bundet = deres.filter((t) => t.tilstand === 'kamp' && t.type !== 'rytter');
    for (const e of mine) {
        if (e.type === 'bue') continue;
        if (e.type !== 'rytter') {
            // Er det rolig ved dem, hjelper de den nærmeste som slåss.
            const t = nest(e, deres);
            if (t && e.tilstand !== 'kamp' && t.tilstand === 'kamp' && avstand(e, t) < 190)
                angrip(s, e, t);
            else if (!e.holder && e.ordre.slag === 'staa') giHold(s, e);
            else if (s.tid > 120 && !bundet.length) angrip(s, e, t);
            continue;
        }
        if (e.tilstand === 'kamp') continue;
        const r = nest(
            e,
            deres.filter((t) => t.type === 'rytter' || t.type === 'bue')
        );
        if (r && avstand(e, r) < 170) angrip(s, e, r);
        else if (e.ordre.slag === 'staa') {
            const t = nest(e, bundet);
            if (t && e.x < t.x + 60)
                giOrdre(s, e, { slag: 'gaa', x: Math.min(1150, t.x + 150), y: e.y });
            else if (t) angrip(s, e, t);
        }
    }
};
/** Alle ligger skjult til kolonna er rett nedenfor. */
const bakhold: Styr = (s, mine, deres) => {
    if (s.tid > 60 || deres.some((t) => t.x < 420 || t.tilstand === 'kamp'))
        rettFram(s, mine, deres);
};
const lokk: Styr = (s, mine, deres) => {
    const jagere = deres.filter((t) => t.x < 760);
    for (const e of mine) {
        if (e.type === 'bue') {
            if (e.ordre.slag === 'staa' && e.x < 600)
                giOrdre(s, e, { slag: 'gaa', x: 715, y: e.y });
        } else if (jagere.length) angrip(s, e, nest(e, jagere));
        else if (e.type === 'rytter' || s.tid < 60) continue;
        else if (e.tilstand === 'kamp') {
            if (e.styrke < 88 && s.tid < 260) giOrdre(s, e, { slag: 'gaa', x: 560, y: e.y });
        } else if (e.ordre.slag === 'staa' && e.mot > 75) angrip(s, e, nest(e, deres));
    }
};

const kjop = (f: Felttog, liste: EnhetType[]) => {
    const typer = f.haer.map((a) => a.type);
    let { gull } = f;
    for (const t of [...liste, ...liste, ...liste]) {
        if (typer.length >= 14 || ENHETER[t].kost > gull) continue;
        gull -= ENHETER[t].kost;
        typer.push(t);
    }
    return typer;
};

const spill = (
    f: Felttog,
    stedNr: number,
    styr: Styr,
    liste: EnhetType[],
    froe: number,
    iSkogen = styr === bakhold
) => {
    const data = slagFor(f);
    const sted: Sted = data.steder[stedNr];
    const typer = kjop(f, liste);
    let egne: Oppstilt[] = stillOpp(typer, 0, Math.min(430, sted.soneX - 60), sted.kart);
    if (iSkogen)
        egne = typer.map((type, i) => ({ type, x: 160 + (i % 7) * 92, y: 95 + (i >= 7 ? 62 : 0) }));
    // Som i trikset: fotfolket langt bak og rytterne samlet på den åpne siden.
    if (sted.kart === 'cannae' && styr === holdOgOmgaa) {
        const fot = typer.filter((t) => t !== 'rytter');
        egne = [
            ...stillOpp(fot, 0, 230, 'cannae', 390),
            ...typer
                .filter((t) => t === 'rytter')
                .map((type, i) => ({ type, x: 60 + (i % 3) * 58, y: 55 + Math.floor(i / 3) * 52 })),
        ];
    }
    const s = lagSlag({
        kart: KART[sted.kart],
        egne: medHaer(egne, data.haer),
        fiender: stillOppFiender(data.fiender, sted),
        plan: sted.plan,
        hjelpNabo: true,
        tidsgrense: data.tidsgrense,
        vedTid: data.vedTid,
        froe,
    });
    for (let n = 0; s.vinner === null; n++) {
        if (n % 10 === 0) {
            const lever = s.enheter.filter(kampklar);
            styr(
                s,
                lever.filter((e) => e.side === 0),
                lever.filter((e) => e.side === 1 && !e.skjult)
            );
        }
        stegSlag(s);
    }
    return { s, data };
};

const MIKS: EnhetType[] = ['spyd', 'rytter', 'sverd'];
/** [valg, sted, taktikk, innkjøp] for hver etappe. */
type Trekk = [number, number, Styr, EnhetType[]];
const MODIG: Trekk[] = [
    [0, 0, holdOgOmgaa, MIKS],
    [0, 0, holdOgOmgaa, MIKS],
    [0, 0, bakhold, ['sverd', 'spyd', 'rytter']],
    [0, 0, holdOgOmgaa, MIKS],
    [0, 0, holdOgOmgaa, ['spyd', 'spyd', 'rytter']],
];
const TRYGG: Trekk[] = [
    [1, 0, holdOgOmgaa, MIKS],
    [1, 0, holdOgOmgaa, MIKS],
    [1, 0, lokk, ['bue', 'bue', 'sverd']],
    [1, 0, holdOgOmgaa, MIKS],
    [1, 0, holdOgOmgaa, ['spyd', 'spyd', 'rytter']],
];

/** Spiller hele felttoget. Taper den et slag, prøver den igjen, slik eleven kan. */
const gjennom = (trekk: Trekk[], froe: number) => {
    let f = nyttFelttog();
    const forsok: number[] = [];
    trekk.forEach(([valg, stedNr, styr, liste], i) => {
        f = velgVei(f, kanVelge(f, valg) ? valg : 0);
        for (let n = 1; ; n++) {
            const { s, data } = spill(f, stedNr, styr, liste, froe * 100 + n);
            if (s.vinner !== 0 && n < 8) continue;
            forsok.push(s.vinner === 0 ? n : 99);
            const maal = data.maal.naadd(s.regnskap[0]);
            const [neste, bytte] = etterSeier(f, s, maal ? 2 : 1);
            if (process.env.VIS === '2')
                rapport(
                    `frø${froe} etappe${i + 1}`,
                    `forsøk ${n}`,
                    s.vinner === 0 ? 'seier' : 'TAP',
                    `${Math.round(s.tid)}s mål ${maal}`,
                    `falt ${bytte.falt} vet ${bytte.veteraner} gull ${neste.gull} mat ${neste.mat}`,
                    neste.haer
                        .map((a) => `${a.type[0]}${a.type[1]}${a.styrke}/${a.erfaring}`)
                        .join(' ')
                );
            f = neste;
            return;
        }
    });
    return { f, forsok };
};

describe('felttoget', () => {
    it('kan vinnes på begge veiene med det eleven har lært', () => {
        for (const trekk of [MODIG, TRYGG]) {
            const alle = FROE.map((froe) => gjennom(trekk, froe));
            rapport('forsøk', JSON.stringify(alle.map((a) => a.forsok)));
            for (const { f, forsok } of alle) {
                expect(f.etappe).toBe(ETAPPER.length);
                expect(Math.max(...forsok)).toBeLessThan(8);
            }
            ETAPPER.forEach((_, i) => {
                const snitt = alle.reduce((s, a) => s + a.forsok[i], 0) / alle.length;
                expect(snitt, `etappe ${i + 1}`).toBeLessThan(2.5);
            });
        }
    });

    it('rett fram taper nesten alltid', () => {
        for (const trekk of [MODIG, TRYGG]) {
            let f = nyttFelttog();
            trekk.forEach(([valg, stedNr, klok, liste], i) => {
                f = velgVei(f, kanVelge(f, valg) ? valg : 0);
                const vunnet = FROE.filter(
                    (froe) => spill(f, stedNr, rettFram, liste, froe).s.vinner === 0
                ).length;
                const strek = FROE.filter(
                    (froe) => spill(f, stedNr, enStrek, liste, froe).s.vinner === 0
                ).length;
                rapport(
                    'dumt',
                    trekk === MODIG ? 'modig' : 'trygg',
                    i + 1,
                    `${vunnet}/6`,
                    `strek ${strek}/6`
                );
                expect(strek, `én strek, etappe ${i + 1}`).toBeLessThanOrEqual(2);
                expect(vunnet, `etappe ${i + 1}`).toBeLessThanOrEqual(2);
                // Videre med hæren til den som gjorde det riktig.
                for (let n = 1; n < 9; n++) {
                    const { s } = spill(f, stedNr, klok, liste, n);
                    if (s.vinner !== 0 && n < 8) continue;
                    [f] = etterSeier(f, s, 1);
                    break;
                }
            });
        }
    });
});

describe('bakholdet ved sjøen', () => {
    it('vinnes med én strek tvers over kolonna, når eleven venter i skogen', () => {
        const haer = [
            ...Array<EnhetType>(5).fill('spyd'),
            ...Array<EnhetType>(4).fill('sverd'),
            ...Array<EnhetType>(4).fill('rytter'),
        ].map((type) => ({ type, styrke: 88, erfaring: 1 }));
        const f = velgVei({ ...nyttFelttog(), etappe: 2, haer }, 0);
        let gjort = false;
        const { s } = spill(
            f,
            0,
            (slag, mine, deres) => {
                if (gjort || slag.tid < 12) return;
                gjort = true;
                const xs = deres.map((e) => e.x);
                const strek = [Math.min(...xs) - 60, Math.max(...xs) - 60].map((x) => ({
                    x,
                    y: 420,
                }));
                for (const p of langsStrek(strek, mine, { x: strek[0].x, y: 430 })) {
                    const e = mine.find((m) => m.id === p.id)!;
                    const t = fiendeVed(p, deres);
                    giOrdre(slag, e, t ? { slag: 'angrip', id: t.id } : { slag: 'gaa', ...p });
                }
            },
            [],
            1,
            true
        );
        expect(s.vinner).toBe(0);
        expect(s.regnskap[0].omgaatt.size).toBeGreaterThanOrEqual(5);
    });
});

describe('oppsettet i felttoget', () => {
    it('alle slag har plass til fienden og korte tekster', () => {
        for (const e of ETAPPER) {
            expect(e.tekst.length, e.tekst).toBeLessThanOrEqual(50);
            for (const v of e.valg) {
                expect(v.tekst.length, v.tekst).toBeLessThanOrEqual(48);
                expect(v.slag.start.length, v.slag.start).toBeLessThanOrEqual(52);
                expect(v.vei[v.vei.length - 1]).toEqual(e.valg[0].vei[e.valg[0].vei.length - 1]);
                for (const t of v.slag.triks!) expect(t.tekst.length).toBeLessThanOrEqual(36);
                for (const sted of v.slag.steder)
                    for (const o of stillOppFiender(v.slag.fiender, sted))
                        expect(
                            framkommelig(KART[sted.kart] as Kart, o.x, o.y),
                            `${v.slag.id} ${o.x},${o.y}`
                        ).toBe(true);
            }
        }
    });

    it('valgene koster det de sier, og sult gjør hæren svakere', () => {
        const f = velgVei(nyttFelttog(), 0);
        expect(f.mat).toBe(2);
        expect(f.haer.every((a) => a.styrke === 92)).toBe(true);
        const sulten = velgVei({ ...nyttFelttog(), mat: 1 }, 0);
        expect(sulten.haer[0].styrke).toBe(82);
        expect(slagFor(sulten).haer![0].mot).toBeLessThan(100);
    });

    it('avdelingene beholder arrene sine når de stilles opp på nytt', () => {
        const haer = [
            { type: 'spyd' as const, styrke: 60, erfaring: 2, mot: 100 },
            { type: 'bue' as const, styrke: 80, erfaring: 1, mot: 100 },
        ];
        const ut = medHaer(stillOpp(['spyd', 'spyd', 'bue'], 0, 380, 'sletta'), haer);
        expect(ut.map((o) => o.styrke)).toEqual([60, undefined, 80]);
    });
});
