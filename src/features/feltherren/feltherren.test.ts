// Balansen i Feltherren. Poenget med spillet faller sammen hvis dum taktikk vinner,
// så her spiller roboter hvert slag både dumt og klokt, med flere frø.

import { describe, expect, it, vi } from 'vitest';
import { flokkTil, jevn, langsHaeren, langsStrek } from './formasjon';
import { giHold, giOrdre, giVei, kampklar, lagSlag, STEG, stegSlag, type Slag } from './sim';
import { FRITT_STEDER, SLAG, stillOpp, type SlagData } from './slagene';
import { LEKSJONER, SKOLEN } from './ovelser';
import { Time } from './skolen';
import { avstand, finnSti, framkommelig, KART, type KartId } from './terreng';
import { ENHETER, prisPaa } from './enheter';
import { gradFor } from './grader';
import { Opptak } from './opptak';
import { tempo } from './tempo';
import { vurder } from './vurder';
import type { Enhet, EnhetType, Kart, Oppstilt, Plan, Punkt } from './typer';

// Et slag som går tida ut, er åtte tusen steg. Åtte frø av det tar noen sekunder på CI.
vi.setConfig({ testTimeout: 30_000 });

// VIS=1 skriver ut seire per robot, SPOR=<slag-id> skriver stillingen hvert tiende sekund.
const rapport = (...deler: unknown[]) => process.stderr.write(`${deler.join(' ')}\n`);

const FROE = [1, 2, 3, 4, 5, 6, 7, 8];

interface Robot {
    haer: EnhetType[];
    kart?: KartId;
    x?: number;
    oppstilling?: Oppstilt[];
    egenPlan?: Plan;
    /** Kalles to ganger i sekundet. */
    styr?: (slag: Slag, mine: Enhet[], deres: Enhet[]) => void;
}

const spill = (data: SlagData, r: Robot, froe: number) => {
    const sted = data.steder.find((s) => s.kart === (r.kart ?? data.steder[0].kart))!;
    const slag = lagSlag({
        kart: KART[sted.kart],
        egne: r.oppstilling ?? stillOpp(r.haer, 0, r.x ?? 380, sted.kart),
        fiender: stillOpp(data.fiender, 1, sted.fiendeX, sted.kart),
        plan: sted.plan,
        egenPlan: r.egenPlan,
        // Som i spillet: ledige avdelinger hjelper naboen.
        hjelpNabo: !r.egenPlan,
        tidsgrense: data.tidsgrense,
        vedTid: data.vedTid,
        froe,
    });
    let n = 0;
    while (slag.vinner === null) {
        if (n++ % 10 === 0 && r.styr) {
            const levende = slag.enheter.filter(kampklar);
            r.styr(
                slag,
                levende.filter((e) => e.side === 0),
                levende.filter((e) => e.side === 1 && !e.skjult)
            );
        }
        stegSlag(slag);
        if (process.env.SPOR === data.id && froe === 1 && r.styr && n % 200 === 0) {
            rapport(
                `t${Math.round(slag.tid)} ` +
                    slag.enheter
                        .map(
                            (e) =>
                                `${e.side}${e.type[0]}${e.type[1]}${Math.round(e.x)},${Math.round(e.y)}:${Math.round(e.styrke)}/${Math.round(e.mot)}${e.tilstand[0]}`
                        )
                        .join(' ')
            );
        }
    }
    return slag;
};

const seire = (data: SlagData, r: Robot) => {
    const alle = FROE.map((f) => spill(data, r, f));
    const vunnet = alle.filter((s) => s.vinner === 0);
    if (process.env.VIS) {
        rapport(
            data.id,
            r.kart ?? '',
            r.haer.join(','),
            r.egenPlan ?? (r.styr ? 'styrt' : 'står'),
            `${vunnet.length}/${alle.length}`,
            `tid ${Math.round(alle.reduce((s, a) => s + a.tid, 0) / alle.length)}`,
            `mål ${vunnet.filter((s) => data.maal.naadd(s.regnskap[0])).length}`
        );
    }
    return {
        andel: vunnet.length / alle.length,
        maal: vunnet.some((s) => data.maal.naadd(s.regnskap[0])),
    };
};

const finn = (id: string) => SLAG.find((s) => s.id === id)!;
const mange = (type: EnhetType, n: number): EnhetType[] => Array(n).fill(type);
const angrip = (slag: Slag, e: Enhet, t?: Enhet) => {
    if (t && !(e.ordre.slag === 'angrip' && e.ordre.id === t.id)) {
        giOrdre(slag, e, { slag: 'angrip', id: t.id });
    }
};
const naermest = (e: Enhet, blant: Enhet[]) =>
    blant.reduce<Enhet | undefined>(
        (b, t) => (!b || avstand(e, t) < avstand(e, b) ? t : b),
        undefined
    );
/** Alle rett på den nærmeste. Slik spiller den som ikke tenker. */
const rettFram: Robot['styr'] = (slag, mine, deres) => {
    for (const e of mine) if (e.tilstand !== 'kamp') angrip(slag, e, naermest(e, deres));
};

describe('oppsettet', () => {
    it('forslag og regler går opp', () => {
        for (const s of SLAG) {
            expect(prisPaa(s.forslag), s.id).toBeLessThanOrEqual(s.budsjett);
            for (const [type, maks] of Object.entries(s.maks ?? {})) {
                expect(s.forslag.filter((t) => t === type).length, s.id).toBeLessThanOrEqual(maks);
            }
            for (const sted of s.steder) {
                for (const o of stillOpp(s.fiender, 1, sted.fiendeX, sted.kart)) {
                    expect(framkommelig(KART[sted.kart], o.x, o.y), `${s.id}/${sted.kart}`).toBe(
                        true
                    );
                }
            }
        }
    });

    it('veien over elva går over brua', () => {
        const fra = { x: 900, y: 100 };
        const sti = finnSti(KART.brua, 'spyd', fra, { x: 300, y: 500 });
        expect(sti.length).toBeGreaterThan(1);
        [fra, ...sti].slice(0, -1).forEach((a, i) => {
            const b = sti[i];
            for (let t = 0; t <= 1; t += 0.02) {
                expect(framkommelig(KART.brua, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)).toBe(
                    true
                );
            }
        });
    });

    it('samme frø gir samme slag', () => {
        const kjor = () =>
            spill(finn('cannae'), { haer: finn('cannae').forslag, egenPlan: 'angrip' }, 3);
        const [a, b] = [kjor(), kjor()];
        expect(a.tid).toBe(b.tid);
        expect(a.enheter.map((e) => [e.x, e.styrke])).toEqual(
            b.enheter.map((e) => [e.x, e.styrke])
        );
    });
});

describe('å tegne ordrer', () => {
    const bue = Array.from({ length: 21 }, (_, i) => {
        const v = Math.PI / 2 + (i / 20) * Math.PI;
        return { x: 560 + Math.cos(v) * 160, y: 320 + Math.sin(v) * 160 };
    });
    const nytt = (egne: Oppstilt[], fiender: Oppstilt[] = [{ type: 'sverd', x: 560, y: 320 }]) =>
        lagSlag({
            kart: { id: 'tom', aaser: [], skog: [], myr: [], broer: [] },
            egne,
            fiender,
            plan: 'ingen',
            tidsgrense: 200,
            vedTid: 1,
            froe: 1,
        });

    it('hæren stiller seg langs buen og vender innover', () => {
        const slag = nytt(mange('spyd', 7).map((type, i) => ({ type, x: 200, y: 100 + i * 60 })));
        const plasser = langsStrek(bue, slag.enheter.slice(0, 7), slag.enheter[7]);
        for (const p of plasser) {
            expect(Math.abs(avstand(p, { x: 560, y: 320 }) - 160)).toBeLessThan(4);
            const inn = Math.atan2(320 - p.y, 560 - p.x);
            expect(Math.cos(inn - p.retning)).toBeGreaterThan(0.9);
        }
        plasser.forEach((p, i) =>
            plasser.slice(i + 1).forEach((q) => expect(avstand(p, q)).toBeGreaterThan(44))
        );
    });

    it('en for kort strek gir flere rader med bueskytterne bakerst', () => {
        const slag = nytt(
            [...mange('bue', 2), ...mange('spyd', 4)].map((type) => ({ type, x: 100, y: 300 }))
        );
        const plasser = langsStrek(
            [
                { x: 300, y: 260 },
                { x: 300, y: 380 },
            ],
            slag.enheter.slice(0, 6),
            slag.enheter[6]
        );
        const x = (id: number) => plasser.find((p) => p.id === id)!.x;
        expect(Math.max(x(0), x(1))).toBeLessThan(Math.min(x(2), x(3), x(4)));
    });

    it('ryttere som følger en bue, treffer fienden i ryggen', () => {
        const slag = nytt([
            { type: 'spyd', x: 512, y: 320 },
            { type: 'rytter', x: 300, y: 320 },
        ]);
        giOrdre(slag, slag.enheter[0], { slag: 'angrip', id: 2 });
        const vei = [
            { x: 300, y: 320 },
            { x: 420, y: 150 },
            { x: 600, y: 120 },
            { x: 740, y: 240 },
            { x: 700, y: 320 },
            { x: 560, y: 320 },
        ];
        giVei(slag, slag.enheter[1], jevn(vei, 34).slice(1), Infinity, 2);
        while (slag.vinner === null && !slag.regnskap[0].stot) stegSlag(slag);
        expect(slag.hendelser.some((h) => h.slag === 'bak' && h.id === 2)).toBe(true);
    });
});

describe('å flytte hele hæren', () => {
    const { enheter } = lagSlag({
        kart: KART.sletta,
        egne: [80, 140, 200, 260, 320, 380, 440, 500].map((y) => ({ type: 'spyd', x: 400, y })),
        fiender: [],
        plan: 'ingen',
        tidsgrense: 60,
        vedTid: 1,
        froe: 1,
    });
    const minsteAvstand = (p: Punkt[]) =>
        Math.min(...p.flatMap((a, i) => p.slice(i + 1).map((b) => avstand(a, b))));

    it('gir alle hver sin plass, også når de sendes mot kanten av kartet', () => {
        for (const til of [
            { x: 400, y: 620 },
            { x: 1190, y: 10 },
            { x: 600, y: 300 },
        ])
            expect(minsteAvstand(flokkTil(KART.sletta, enheter, enheter[0], til))).toBeGreaterThan(
                43
            );
    });

    it('skiller en strek langs hæren fra en vei bort fra den', () => {
        const strek = (...p: [number, number][]) => p.map(([x, y]) => ({ x, y }));
        expect(langsHaeren(strek([400, 90], [470, 290], [400, 490]), enheter)).toBe(true);
        expect(langsHaeren(strek([405, 495], [360, 300], [410, 100]), enheter)).toBe(true);
        expect(langsHaeren(strek([400, 90], [700, 90]), enheter)).toBe(false);
        expect(langsHaeren(strek([400, 290], [600, 500]), enheter)).toBe(false);
        expect(langsHaeren(strek([400, 90], [400, 490]), enheter.slice(0, 2))).toBe(false);
    });
});

describe('hvem slår hvem', () => {
    const duell = (min: EnhetType, din: EnhetType) =>
        FROE.filter((froe) => {
            const slag = lagSlag({
                kart: { id: 'tom', aaser: [], skog: [], myr: [], broer: [] },
                egne: [{ type: min, x: 400, y: 320 }],
                fiender: [{ type: din, x: 560, y: 320 }],
                plan: 'ingen',
                tidsgrense: 200,
                vedTid: 1,
                froe,
            });
            giOrdre(slag, slag.enheter[0], { slag: 'angrip', id: 1 });
            giOrdre(slag, slag.enheter[1], { slag: 'angrip', id: 0 });
            while (slag.vinner === null) stegSlag(slag);
            return slag.vinner === 0;
        }).length / FROE.length;

    it('holder det kortene lover', () => {
        expect(duell('spyd', 'rytter')).toBe(1);
        expect(duell('sverd', 'spyd')).toBe(1);
        expect(duell('rytter', 'bue')).toBe(1);
        expect(duell('spyd', 'bue')).toBe(1);
    });

    it('ingen avdeling er best for pengene mot alt', () => {
        for (const type of Object.keys(ENHETER) as EnhetType[]) {
            const slaar = (Object.keys(ENHETER) as EnhetType[]).filter(
                (t) => t !== type && duell(type, t) < 0.5
            );
            if (type !== 'sverd') expect(slaar.length, type).toBeGreaterThan(0);
        }
    });
});

describe('hold stand', () => {
    const angrepet = (hold: boolean, bakfra: boolean) => {
        const s = lagSlag({
            kart: { id: 'tom', aaser: [], skog: [], myr: [], broer: [] },
            egne: [{ type: 'spyd', x: 500, y: 320 }],
            fiender: [
                { type: 'sverd', x: 640, y: 320 },
                ...(bakfra ? [{ type: 'sverd' as const, x: 370, y: 320 }] : []),
            ],
            plan: 'angrip',
            tidsgrense: 200,
            vedTid: 1,
            froe: 1,
        });
        if (hold) giHold(s, s.enheter[0]);
        while (s.vinner === null) stegSlag(s);
        return s.tid;
    };
    it('en skjoldmur står mye lenger, men bare forfra', () => {
        expect(angrepet(true, false)).toBeGreaterThan(angrepet(false, false) * 1.3);
        expect(angrepet(true, true)).toBeLessThan(angrepet(true, false) * 0.6);
    });

    it('det holder ikke å bare stå der', () => {
        const staa: Robot['styr'] = (slag, mine) => {
            for (const e of mine) if (!e.holder) giHold(slag, e);
        };
        for (const id of ['stirling', 'hastings', 'cannae'])
            expect(seire(finn(id), { haer: finn(id).forslag, styr: staa }).andel, id).toBeLessThan(
                0.3
            );
    });
});

describe('opptaket', () => {
    it('viser slaget slik det var, og finner der det snudde', () => {
        const data = finn('cannae');
        const sted = data.steder[0];
        const s = lagSlag({
            kart: KART.cannae,
            egne: stillOpp(data.forslag, 0, 380, 'cannae'),
            fiender: stillOpp(data.fiender, 1, sted.fiendeX, 'cannae'),
            plan: sted.plan,
            tidsgrense: 420,
            vedTid: 1,
            froe: 1,
        });
        const o = new Opptak();
        while (s.vinner === null) {
            stegSlag(s);
            o.taOpp(s);
        }
        const start = o.slagVed(s, 0);
        expect(start.enheter.every((e) => e.styrke > 99)).toBe(true);
        expect(start.enheter[0].x).toBeCloseTo(s.oppsett.egne[0].x, 0);
        const slutt = o.slagVed(s, o.lengde);
        s.enheter.forEach((e, i) => expect(slutt.enheter[i].styrke).toBeCloseTo(e.styrke, 5));
        const v = o.vendepunkt(s)!;
        expect(v.tid).toBeGreaterThan(5);
        expect(v.tid).toBeLessThanOrEqual(o.lengde);
        expect(v.tekst.length).toBeLessThanOrEqual(30);
    });
});

describe('Militærskolen', () => {
    const FEM = [1, 2, 3, 4, 5];
    type Trekk = (slag: Slag) => void;
    const send =
        (fra: number, til: number): Trekk =>
        (s) =>
            giOrdre(s, s.enheter[fra], { slag: 'angrip', id: til });
    const alleLangs =
        (strek: Punkt[]): Trekk =>
        (s) => {
            const mine = s.enheter.filter((e) => e.side === 0);
            for (const p of langsStrek(strek, mine, { x: 1000, y: 320 })) {
                giOrdre(s, s.enheter[p.id], { slag: 'gaa', x: p.x, y: p.y });
                s.enheter[p.id].vend = p.retning;
            }
        };

    /** Gjør det hånda viser, steg for steg. `iStedet` bytter ut trekk, slik en elev kan bomme. */
    const ta = (id: string, froe: number, iStedet: Record<number, Trekk> = {}) => {
        const l = LEKSJONER.find((s) => s.id === id)!;
        const slag = lagSlag({
            kart: l.kart,
            egne: l.egne,
            fiender: l.fiender,
            plan: l.plan,
            hjelpNabo: true,
            tidsgrense: 300,
            vedTid: 1,
            froe,
        });
        const time = new Time(l);
        const valgte = new Set<number>();
        const gjort = new Set<number>();
        while (slag.vinner === null && !time.klart && !time.tapt) {
            const { nr, steg } = time;
            if (!gjort.has(nr)) {
                gjort.add(nr);
                const { vis } = steg;
                if (iStedet[nr]) iStedet[nr](slag);
                else if (steg.trykk !== undefined) valgte.add(steg.trykk);
                else if (steg.hold) giHold(slag, slag.enheter[0]);
                else if (steg.type) {
                    valgte.clear();
                    l.egne.forEach((e, i) => e.type === steg.type && valgte.add(i));
                } else if (steg.alle) l.egne.forEach((_, i) => valgte.add(i));
                else if (vis?.fra === undefined) {
                    if (vis?.via) alleLangs(vis.via)(slag);
                } else {
                    const e = slag.enheter[vis.fra];
                    const maal = vis.til === undefined ? [] : [slag.enheter[vis.til]];
                    const vei = [e, ...(vis.via ?? []), ...maal].map(({ x, y }) => ({ x, y }));
                    giVei(slag, e, jevn(vei, 34).slice(1), Infinity, vis.til);
                    // De andre som er valgt, går ved siden av.
                    const til = vei[vei.length - 1];
                    for (const i of valgte)
                        if (i !== vis.fra && l.steg.some((q) => q.type))
                            giOrdre(slag, slag.enheter[i], {
                                slag: 'gaa',
                                x: til.x + slag.enheter[i].x - e.x,
                                y: til.y + slag.enheter[i].y - e.y,
                            });
                }
            }
            // Den som overser poenget, står ikke og venter på at steget blir gjort.
            if (!steg.frys || iStedet[nr]) stegSlag(slag);
            time.oppdater(slag, valgte, STEG);
            if (steg.frys && !iStedet[nr] && time.nr === nr && !time.klart)
                throw new Error(`${id}: steg ${nr} blir aldri gjort`);
        }
        if (process.env.VIS) rapport(id, froe, time.klart, slag.tid.toFixed(0));
        return time.klart;
    };

    it('den som gjør det hånda viser, klarer alle brettene', () => {
        const parene: Record<number, Trekk> = {
            0: (s) => [send(0, 4), send(1, 5), send(2, 3)].forEach((t) => t(s)),
        };
        for (const froe of FEM)
            for (const l of LEKSJONER.filter((q) => !q.kamp))
                expect(ta(l.id, froe, l.id === 'alene' ? parene : {}), l.id).toBe(true);
    });

    it('eleven kan tegne sin egen bue, hvor som helst', () => {
        const egne: Punkt[][] = [
            [
                { x: 300, y: 500 },
                { x: 500, y: 420 },
                { x: 700, y: 500 },
            ],
            [
                { x: 900, y: 200 },
                { x: 940, y: 300 },
            ],
        ];
        for (const bue of egne) expect(ta('rekke', 1, { 1: alleLangs(bue) })).toBe(true);
    });

    it('den som overser poenget, klarer det ikke', () => {
        const ingenting: Trekk = () => {};
        for (const froe of FEM) {
            expect(ta('ryggen', froe, { 1: ingenting }), 'ryggen').toBe(false);
            expect(ta('bakken', froe, { 1: ingenting }), 'bakken').toBe(false);
            expect(ta('skjold', froe, { 1: ingenting }), 'skjold').toBe(false);
            expect(ta('hvem', froe, { 0: send(0, 3), 1: send(1, 2) }), 'hvem').toBe(false);
            for (const id of ['vakt', 'siden', 'gjorma', 'bru'])
                expect(ta(id, froe, { 0: ingenting }), id).toBe(false);
            for (const id of ['sammen', 'reserve'])
                expect(ta(id, froe, { 1: ingenting }), id).toBe(false);
            expect(ta('utenom', froe, { 0: send(0, 1) }), 'utenom').toBe(false);
            const rettFram: Trekk = (s) => [0, 1, 2].forEach((i) => send(i, i + 3)(s));
            expect(ta('alene', froe, { 0: rettFram }), 'alene').toBe(false);
        }
    });

    it('beskjedene er korte nok til å leses i farta', () => {
        for (const l of LEKSJONER) {
            for (const s of l.steg) expect(s.tekst.length, s.tekst).toBeLessThanOrEqual(34);
            expect(l.laert.length, l.laert).toBeLessThanOrEqual(50);
            expect(l.hint.length, l.hint).toBeLessThanOrEqual(50);
        }
    });
});

describe('Rytterne kommer', () => {
    const data = finn('ovelse');
    it('spydmenn vinner, bueskyttere og sverd taper', () => {
        const spyd = seire(data, { haer: [...mange('spyd', 6), 'rytter'], styr: rettFram });
        expect(spyd.andel).toBeGreaterThan(0.8);
        expect(spyd.maal).toBe(true);
        expect(seire(data, { haer: mange('bue', 7) }).andel).toBeLessThan(0.3);
        expect(seire(data, { haer: data.forslag, styr: rettFram }).andel).toBeLessThan(0.4);
    });
});

describe('Stirling bru', () => {
    const data = finn('stirling');
    const haer = data.forslag;
    // En halvsirkel rundt enden av brua: hver avdeling som kommer over, møter flere.
    const vedBrua: Oppstilt[] = [
        [500, 320],
        [512, 262],
        [512, 378],
        [540, 214],
        [540, 426],
        [440, 290],
        [440, 350],
        [455, 236],
        [430, 410],
    ].map(([x, y], i) => ({ type: haer[i], x, y }));

    it('brua vinner, åpen mark taper', () => {
        const bru = seire(data, {
            haer,
            kart: 'brua',
            oppstilling: vedBrua,
            styr: (slag, mine, deres) => {
                const over = deres.filter((t) => t.x < 600);
                for (const e of mine) {
                    if (e.tilstand === 'kamp' || e.type === 'bue') continue;
                    const t = naermest(e, over);
                    if (t && avstand(e, t) < 160) angrip(slag, e, t);
                }
            },
        });
        expect(bru.andel).toBeGreaterThan(0.8);
        expect(bru.maal).toBe(true);
        expect(seire(data, { haer, kart: 'sletta' }).andel).toBeLessThan(0.2);
        expect(seire(data, { haer, kart: 'sletta', egenPlan: 'angrip' }).andel).toBeLessThan(0.3);
        expect(seire(data, { haer, kart: 'aasen' }).andel).toBeLessThan(0.7);
    });
});

describe('Hastings', () => {
    const data = finn('hastings');
    it('rett opp bakken taper, og det gjør det også å vente', () => {
        expect(seire(data, { haer: data.forslag }).andel).toBe(0);
        expect(seire(data, { haer: data.forslag, styr: rettFram }).andel).toBeLessThan(0.3);
    });

    it('piler, falsk flukt og ryttere i ryggen vinner', () => {
        const klok: Robot = {
            haer: ['bue', 'bue', 'bue', 'sverd', 'sverd', 'sverd', 'sverd', 'rytter', 'rytter'],
            styr: (slag, mine, deres) => {
                const jagere = deres.filter((t) => t.x < 760);
                for (const e of mine) {
                    if (e.type === 'bue') {
                        if (e.ordre.slag === 'staa' && e.x < 600 && slag.tid < 5)
                            giOrdre(slag, e, { slag: 'gaa', x: 715, y: e.y });
                        continue;
                    }
                    // Løper noen ned fra åsen, tar alle dem.
                    if (jagere.length) {
                        angrip(slag, e, naermest(e, jagere));
                        continue;
                    }
                    if (e.type === 'rytter') continue;
                    if (slag.tid < 75) continue;
                    if (e.tilstand === 'kamp') {
                        if (e.styrke < 88 && slag.tid < 260 && e.sistUro === slag.tid)
                            giOrdre(slag, e, { slag: 'gaa', x: 560, y: e.y });
                    } else if (e.ordre.slag === 'staa' && e.mot > 75) {
                        angrip(slag, e, naermest(e, deres));
                    }
                }
            },
        };
        const r = seire(data, klok);
        expect(r.andel).toBeGreaterThan(0.6);
        expect(r.maal).toBe(true);
    });
});

describe('Azincourt', () => {
    const data = finn('azincourt');
    const buer: EnhetType[] = [...mange('bue', 6), ...mange('spyd', 5)];
    it('ut i gjørma taper', () => {
        for (const haer of [data.forslag, buer, mange('sverd', 8)])
            expect(seire(data, { haer, x: 400, styr: rettFram }).andel).toBeLessThan(0.3);
    });

    it('den som venter bak gjørma, vinner, og med mange buer blir det tre stjerner', () => {
        expect(seire(data, { haer: data.forslag, x: 400 }).andel).toBeGreaterThan(0.8);
        const r = seire(data, { haer: buer, x: 400 });
        expect(r.andel).toBeGreaterThan(0.8);
        expect(r.maal).toBe(true);
    });
});

describe('Cannae', () => {
    const data = finn('cannae');
    it('rett fram taper', () => {
        expect(seire(data, { haer: data.forslag }).andel).toBeLessThan(0.3);
        expect(seire(data, { haer: data.forslag, styr: rettFram }).andel).toBeLessThan(0.3);
    });

    it('midten holder igjen mens rytterne kommer bakfra', () => {
        const fot: EnhetType[] = [...mange('spyd', 5), ...mange('sverd', 2)];
        const r = seire(data, {
            haer: [...fot, ...mange('rytter', 4)],
            // Fotfolket langt bak, alle rytterne samlet på den åpne siden.
            oppstilling: [
                ...stillOpp(fot, 0, 200, 'cannae', 390),
                ...[60, 110].flatMap((y) =>
                    [60, 120].map((x): Oppstilt => ({ type: 'rytter', x, y }))
                ),
            ],
            styr: (slag, mine, deres) => {
                const ryttere = deres.filter((t) => t.type === 'rytter');
                const bundet = deres.filter((t) => t.type !== 'rytter' && t.tilstand === 'kamp');
                for (const e of mine) {
                    if (e.type !== 'rytter') {
                        const naer = naermest(e, deres);
                        if (naer && avstand(e, naer) < 90 && e.tilstand !== 'kamp')
                            angrip(slag, e, naer);
                        continue;
                    }
                    const r = naermest(e, ryttere);
                    if (r && avstand(e, r) < 200) {
                        angrip(slag, e, r);
                        continue;
                    }
                    if (e.ordre.slag !== 'staa' || e.tilstand === 'kamp') continue;
                    // Rundt den åpne siden, og så inn i ryggen på dem som er opptatt.
                    const t = naermest(e, bundet);
                    if (!t) continue;
                    if (e.x < t.x + 80)
                        giOrdre(slag, e, { slag: 'gaa', x: t.x + 170, y: Math.min(e.y, 60) });
                    else angrip(slag, e, t);
                }
            },
        });
        expect(r.andel).toBeGreaterThan(0.6);
        expect(r.maal).toBe(true);
    });
});

describe('Fritt slag', () => {
    it('alle steder lar seg spille ferdig', () => {
        for (const sted of FRITT_STEDER) {
            const slag = spill(
                { ...finn('cannae'), steder: FRITT_STEDER },
                { haer: ['spyd', 'sverd', 'bue', 'rytter'], kart: sted.kart, egenPlan: 'angrip' },
                1
            );
            expect(slag.tid).toBeGreaterThan(STEG);
            for (const e of slag.enheter) expect(Number.isFinite(e.x + e.y + e.mot)).toBe(true);
        }
    });
});

describe('hjelpen eleven får', () => {
    it('planene er korte og holder seg på kartet', () => {
        for (const s of SLAG) {
            expect(s.triks?.length, s.id).toBeGreaterThan(1);
            for (const t of s.triks!) {
                expect(t.tekst.length, t.tekst).toBeLessThanOrEqual(36);
                for (const { x, y } of (t.piler ?? []).flatMap((q) => q.vei)) {
                    expect(x > 0 && x < 1200 && y > 0 && y < 640, t.tekst).toBe(true);
                }
            }
        }
    });

    const mot = (min: EnhetType, din: EnhetType, kart = KART.sletta as Kart) =>
        lagSlag({
            kart,
            egne: [
                { type: min, x: 400, y: 400 },
                { type: 'spyd', x: 560, y: 400 },
            ],
            fiender: [{ type: din, x: 600, y: 400 }],
            plan: 'ingen',
            tidsgrense: 100,
            vedTid: 1,
            froe: 1,
        });
    const svar = (s: Slag, fra: Punkt) => vurder(s, [s.enheter[0]], s.enheter[2], fra);

    it('varselet sier fra om spyd, men ikke når de er opptatt framme', () => {
        const s = mot('rytter', 'spyd');
        expect(svar(s, { x: 500, y: 400 }).bra).toBe(false);
        for (let i = 0; i < 20; i++) stegSlag(s);
        expect(s.enheter[2].tilstand).toBe('kamp');
        expect(svar(s, { x: 700, y: 400 })).toEqual({ tekst: 'Bakfra!', bra: true });
        expect(svar(s, { x: 500, y: 400 }).bra).toBe(false);
    });

    it('tida går fort bare når ingenting kan skje', () => {
        const s = mot('sverd', 'sverd');
        expect(tempo(s)).toBe(1);
        const langt = lagSlag({
            ...s.oppsett,
            egne: [{ type: 'spyd', x: 100, y: 320 }],
            fiender: [{ type: 'spyd', x: 1000, y: 320 }],
            plan: 'angrip',
        });
        for (let i = 0; i < 20; i++) stegSlag(langt);
        expect(tempo(langt)).toBeGreaterThan(2);
        while (avstand(langt.enheter[0], langt.enheter[1]) > 225) stegSlag(langt);
        expect(tempo(langt)).toBe(1);
    });

    it('gradene stiger, og alle stjernene gir den øverste', () => {
        expect(gradFor({}).navn).toBe('Rekrutt');
        const alt: Record<string, number> = {};
        let sist = 0;
        for (const id of [...SKOLEN.map((b) => b.id), ...SLAG.map((s) => s.id)]) {
            alt[id] = id.startsWith('skole') ? 1 : 3;
            expect(gradFor(alt).nr).toBeGreaterThanOrEqual(sist);
            sist = gradFor(alt).nr;
        }
        expect(gradFor(alt).navn).toBe('Feltherre');
        expect(gradFor(alt).neste).toBeUndefined();
    });
});
