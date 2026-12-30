// Hver base skal ha det du trenger, og god plass rundt det. Se docs/eventyrmarka/VERDENSPLAN.md, del 5.

import * as T from 'three';
import { describe, expect, it, vi } from 'vitest';
import { BASELAND, BASER, LYKTESTAD, REISEN, naermesteBase, trygtHer } from './regler/baser';
import { DAGLIG, UTEN_TAVLE, ankomst, baseplan } from './regler/baseplan';
import { funnIVeien } from './regler/funn';
import {
    LAND,
    LEIRRADIUS,
    STED,
    bakke,
    hoyde,
    landsdel,
    leirplass,
    vannflate,
    veiVed,
    type Land,
} from './regler/kart';
import { nivaVed } from './regler/nivaer';
import { REIR, lagLeir, reirI, type Reir } from './regler/reir';
import { nivaAv } from './regler/kryp';
import { hvorforIkke } from './regler/teig';
import { naermesteSted, nyVerden, oppdragene } from './regler/verden';
import type { Vegg } from './scene/by';
import { lagBase } from './scene/basetegning';

vi.mock('./lyd', () => ({ lyd: () => {} }));
vi.mock('./scene/tegninger', async (hent) => ({
    ...(await hent<object>()),
    bladark: () => new T.Texture(),
    stoyark: () => new T.Texture(),
}));
const UTE = BASER.filter((b) => b.i);
/** Så langt går du på tre minutter. */
const NAER = 1130;
const reirene = (i: number) => {
    const s = STED[i],
        ut: Reir[] = [],
        n = Math.ceil(NAER / REIR),
        [a, b] = [Math.floor(s.x / REIR), Math.floor(s.z / REIR)];
    for (let x = a - n; x <= a + n; x++)
        for (let z = b - n; z <= b + n; z++) {
            const r = reirI(x, z);
            // Bare de som holder til nærmest denne basen.
            if (r && naermesteSted(r.x, r.z) === i && Math.hypot(r.x - s.x, r.z - s.z) < NAER)
                ut.push(r);
        }
    return ut;
};

/** Det som står nærmere punktet enn `r` meter. */
const iVeien = (l: Vegg[], x: number, z: number, r: number) =>
    l.filter((v) => {
        const dx = x - v.x,
            dz = z - v.z,
            c = Math.cos(v.r),
            e = Math.sin(v.r);
        return Math.abs(dx * c - dz * e) < v.hl + r && Math.abs(dx * e + dz * c) < v.hb + r;
    });

/** Hvor du kan gå fra bålet, i et rutenett på en halv meter. Du er en drøy meter bred. */
const naarFram = (vegger: Vegg[], s: { x: number; z: number }) => {
    const N = 120,
        fri = (a: number, b: number) =>
            iVeien(vegger, s.x + (a - N / 2) / 2, s.z + (b - N / 2) / 2, 0.55).length === 0,
        sett = new Uint8Array(N * N),
        ko = [
            [4, 4],
            [-4, 4],
            [4, -4],
            [-4, -4],
        ].map(([a, b]) => [N / 2 + a * 2, N / 2 + b * 2]);
    while (ko.length) {
        const [a, b] = ko.pop()!;
        if (a < 0 || b < 0 || a >= N || b >= N || sett[a * N + b] || !fri(a, b)) continue;
        sett[a * N + b] = 1;
        ko.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
    }
    return (x: number, z: number) =>
        sett[Math.round((x - s.x) * 2 + N / 2) * N + Math.round((z - s.z) * 2 + N / 2)] === 1;
};

describe('reisen fra base til base', () => {
    it('går innom alle stedene, og nivåene henger sammen', () => {
        expect(REISEN.map((b) => b.i).sort((a, b) => a - b)).toEqual(STED.map((s) => s.i));
        BASER.forEach((b, i) => expect(b.i).toBe(i));
        for (const b of REISEN)
            for (const n of b.neste) {
                // Du kan dra litt før eller litt etter, men det er aldri et hull.
                expect(BASER[n].fra, `${b.navn} til ${BASER[n].navn}`).toBeLessThanOrEqual(b.til);
                expect(BASER[n].til).toBeGreaterThan(b.til);
            }
    });
    it('har ett sted med smie i hvert land, og nivåene på kartet stemmer', () => {
        for (const l of Object.keys(LAND) as Land[]) {
            const her = BASER.filter((b) => STED[b.i].land === l || (l === 'dal' && !b.i));
            expect(her.filter((b) => b.verksted).length, l).toBe(1);
            expect(LAND[l].fra).toBe(Math.min(...her.map((b) => b.fra)));
            expect(LAND[l].til).toBe(Math.max(...her.map((b) => b.til)));
        }
    });
});

describe('hver base', () => {
    it.each(UTE.map((b) => [b.navn, b] as const))('%s har det daglige, og god plass', (_, b) => {
        for (const leir of [false, true]) {
            const p = lagBase(b.i, 3, leir),
                s = STED[b.i],
                navn = (q: (typeof p.soner)[number]) => (q.slag === 'benk' ? q.benk : q.slag);
            expect(p.soner.map(navn).sort()).toEqual(
                [
                    ...DAGLIG.filter((q) => q !== 'tavle' || !UTEN_TAVLE.includes(b.i)),
                    ...(b.verksted ? ['smie', 'ovn'] : []),
                ].sort()
            );
            const naas = naarFram(p.vegger, s);
            for (const q of p.soner) {
                // Du kan stå der, og du kan gå dit fra bålet.
                expect(iVeien(p.vegger, q.x, q.z, 0.8), `foran ${navn(q)}`).toEqual([]);
                expect(naas(q.x, q.z), `veien til ${navn(q)}`).toBe(true);
                for (const o of p.soner)
                    if (o !== q)
                        expect(
                            Math.hypot(o.x - q.x, o.z - q.z),
                            `${navn(q)} og ${navn(o)}`
                        ).toBeGreaterThan(5.5);
            }
            // Folk står ikke oppå hverandre, og ikke der du skal stå.
            p.folk.forEach((f, k) => {
                for (const o of p.folk.slice(k + 1))
                    expect(
                        Math.hypot(o.x - f.x, o.z - f.z),
                        `${f.rolle ?? f.slag} og ${o.rolle ?? o.slag} ved ${(f.x - s.x).toFixed(1)}, ${(f.z - s.z).toFixed(1)}`
                    ).toBeGreaterThan(f.rolle && o.rolle ? 3 : 1.4);
                for (const q of p.soner)
                    expect(
                        Math.hypot(q.x - f.x, q.z - f.z),
                        `${f.rolle ?? f.slag} foran ${navn(q)}`
                    ).toBeGreaterThan(1.1);
                if (f.slag !== 'sitte' && f.slag !== 'selge')
                    expect(
                        iVeien(p.vegger, f.x, f.z, 0.15),
                        `${f.rolle ?? f.slag} inni noe`
                    ).toEqual([]);
            });
            // Ingen går gjennom noe på vei inn.
            for (const a of baseplan(b.i).veier)
                for (let d = 8; d < 60; d++) {
                    const x = s.x + Math.sin(a) * d,
                        z = s.z + Math.cos(a) * d;
                    expect(iVeien(p.vegger, x, z, 2.4), `veien ${a.toFixed(2)}, ${d} m`).toEqual(
                        []
                    );
                }
            expect(p.folk.filter((f) => f.rolle).length).toBeGreaterThanOrEqual(6);
            const a = ankomst(b.i);
            expect(p.vegger.some((v) => Math.hypot(v.x - a.x, v.z - a.z) < 2.5)).toBe(false);
            expect(trygtHer(a.x, a.z)).toBe(true);
        }
    });
    it('er større når mange går forbi', () => {
        for (const b of UTE) {
            const antall = (n: number) => lagBase(b.i, n, false).piper.length;
            if (STED[b.i].land === 'taake') expect(antall(3)).toBe(0);
            else {
                expect(antall(0), b.navn).toBeGreaterThanOrEqual(2);
                expect(antall(3), b.navn).toBeGreaterThan(antall(0));
            }
        }
    });
    it('har monsterleiren ved siden av seg, på tørr og ledig mark', () => {
        for (const b of UTE) {
            const p = leirplass(b.i),
                s = STED[b.i],
                d = Math.hypot(p.x - s.x, p.z - s.z);
            expect(d, b.navn).toBeGreaterThan(80);
            expect(d, b.navn).toBeLessThan(BASELAND);
            expect(veiVed(p.x, p.z).d, b.navn).toBeLessThan(45);
            expect(funnIVeien(p.x, p.z, LEIRRADIUS), b.navn).toBe(false);
            const h: number[] = [];
            for (let k = 0; k < 12; k++) {
                const x = p.x + Math.sin(k * 0.524) * 14,
                    z = p.z + Math.cos(k * 0.524) * 14;
                h.push(hoyde(x, z));
                expect(vannflate(x, z), b.navn).toBeLessThan(bakke(x, z));
            }
            expect(Math.max(...h) - Math.min(...h), b.navn).toBeLessThan(8);
            for (const k of lagLeir(b.i, 1)) {
                expect(trygtHer(k.x, k.z), b.navn).toBe(false);
                expect(nivaAv(k)).toBeLessThanOrEqual(b.fra + 6);
            }
        }
    });
    it('har monstre på riktig nivå rundt seg', () => {
        for (const b of UTE) {
            const her = reirene(b.i).filter((r) => r.land === STED[b.i].land && !r.gard);
            for (const r of her) {
                expect(r.niva, b.navn).toBeGreaterThanOrEqual(b.fra - 3);
                expect(trygtHer(r.x, r.z)).toBe(false);
            }
            const passer = her.filter((r) => r.niva <= b.til + 1).length;
            // Målet er 25. Passet og Fossen har for få til Fjellet er bygd ferdig, se del 10 i planen.
            expect(passer, b.navn).toBeGreaterThanOrEqual(b.i === 8 || b.i === 9 ? 20 : 25);
        }
    });
});

describe('landet rundt', () => {
    it('er lavest ved basen, og går jevnt over mellom to baser', () => {
        for (const b of UTE) {
            const s = STED[b.i];
            expect(nivaVed(s.x + 60, s.z), b.navn).toBeLessThanOrEqual(b.fra + 1);
            for (const n of b.neste) {
                const t = STED[n];
                let for_ = nivaVed(s.x, s.z);
                for (let k = 0; k <= 100; k++) {
                    const x = s.x + ((t.x - s.x) * k) / 100,
                        z = s.z + ((t.z - s.z) * k) / 100;
                    if (landsdel(x, z) !== s.land) break;
                    const na = nivaVed(x, z);
                    expect(Math.abs(na - for_), `${b.navn} mot ${t.navn}`).toBeLessThanOrEqual(3);
                    for_ = na;
                }
            }
        }
    });
    it('holdes fritt for tomter, og det gjør plassen til den nye byen også', () => {
        for (const b of UTE) {
            const p = leirplass(b.i);
            expect(hvorforIkke(p.x, p.z), b.navn).not.toBe('');
        }
        expect(hvorforIkke(LYKTESTAD.x + 40, LYKTESTAD.z - 60)).toBe(
            'Her skal det bygges en ny by.'
        );
    });
    it('lar deg våkne på den nærmeste basen du har vært på', () => {
        const { x, z } = STED[12];
        expect(naermesteBase(x + 300, z, [0, 3, 11]).base.i).toBe(11);
        expect(naermesteBase(x + 300, z, [0]).base.i).toBe(0);
    });
});

describe('tavla', () => {
    const w = nyVerden(5);
    it('spør etter det som finnes ved basen', () => {
        for (const b of UTE) {
            const o = oppdragene(w, b.fra, b.i);
            for (const t of b.varer)
                expect(
                    o.some((q) => q.ting === t),
                    b.navn
                ).toBe(true);
            expect(o.some((q) => q.slag === 'jakt' && q.sted === b.i)).toBe(true);
            expect(o.some((q) => q.slag === 'reis')).toBe(false);
            expect(new Set(o.map((q) => q.id)).size).toBe(o.length);
        }
    });
    it('sender deg videre når du er ferdig, men ikke til et sted du kjenner', () => {
        for (const b of REISEN) {
            const videre = (kjente: number[]) =>
                oppdragene(w, b.til, b.i, kjente)
                    .filter((q) => q.slag === 'reis')
                    .map((q) => q.sted);
            expect(videre([]), b.navn).toEqual(b.neste);
            expect(videre(b.neste)).toEqual([]);
        }
    });
    it('ber aldri en nybegynner om noe fra den andre siden av landet', () => {
        w.pris.jern = 40;
        w.pris.stjernemalm = 90;
        expect(oppdragene(w, 2).map((q) => q.ting)).not.toContain('jern');
        expect(oppdragene(w, 36).map((q) => q.ting)).toContain('jern');
    });
});
