import { describe, expect, it } from 'vitest';
import { BASERADIUS } from './baser';
import { baseplan } from './baseplan';
import { funnIVeien } from './funn';
import { bakke, hoyde, leirplass, vannflate, veiVed } from './kart';
import { gyldigManus, harManus, stegManus, type Bane, type Manus } from './manus';
import { synligOppskrift } from './oppdragsting';
import { REIR, reirI } from './reir';
import { EGNE_KORT, VEVVAKT } from './scener';
import * as S from './skogfolk';
import { OPPSKRIFTER, TING, type Tingen } from './ting';
import { startVerden, oppdragene } from './verden';

const L = (a: S.P, b: S.P) => Math.hypot(a.x - b.x, a.z - b.z),
    M = S.ved(0, 0),
    ny = () => ({ gjort: { iland: 1, 'her:3': 1 } as Record<string, number> });

describe('stedene rundt Skogkanten', () => {
    it('ligger tørt og åpent, og langt nok fra veien og monsterleiren', () => {
        for (const p of [S.VEVET, S.HUSET, S.LYKTA, S.DORA, S.RUSK, ...S.TRAADER]) {
            expect(vannflate(p.x, p.z), JSON.stringify(p)).toBeLessThan(bakke(p.x, p.z) - 0.5);
            expect(L(p, leirplass(3))).toBeGreaterThan(60);
        }
        for (const p of [S.VEVET, S.HUSET]) {
            expect(funnIVeien(p.x, p.z, 9)).toBe(false);
            expect(veiVed(p.x, p.z).d).toBeGreaterThan(15);
            // Bakken er slak nok til et hus.
            const h = [0, 1, 2, 3].map((i) =>
                hoyde(p.x + Math.sin(i * 1.57) * 4, p.z + Math.cos(i * 1.57) * 4)
            );
            expect(Math.max(...h) - Math.min(...h)).toBeLessThan(3.2);
            expect(L(p, M)).toBeGreaterThan(BASERADIUS + 20);
        }
    });
    it('har ingen monstre på døra, uansett hvor mange det er i skogen', () => {
        for (const p of [S.VEVET, S.HUSET]) {
            const [a, b] = [Math.floor(p.x / REIR), Math.floor(p.z / REIR)];
            for (let i = a - 2; i <= a + 2; i++)
                for (let k = b - 2; k <= b + 2; k++) {
                    const r = reirI(i, k, 2.4);
                    if (r) expect(L(r, p)).toBeGreaterThan(37);
                }
        }
    });
    it('går ut gjennom portene, og ikke gjennom gjerdet', () => {
        const veier = baseplan(3).veier;
        for (const l of [S.LOPER, S.SLEPET]) {
            for (let i = 1; i < l.length; i++)
                for (let u = 0; u <= 1; u += 0.05) {
                    const x = l[i - 1].x + (l[i].x - l[i - 1].x) * u - M.x,
                        z = l[i - 1].z + (l[i].z - l[i - 1].z) * u - M.z,
                        d = Math.hypot(x, z);
                    if (Math.abs(d - 31.5) > 1) continue;
                    const fra = Math.min(
                        ...veier.map((a) => Math.abs(x * Math.cos(a) - z * Math.sin(a)))
                    );
                    expect(fra, `${x.toFixed(1)}, ${z.toFixed(1)}`).toBeLessThan(4);
                }
        }
        // Barnet som kom om natta, gikk aldri inn.
        for (const p of S.SMAASPOR) expect(L(p, M)).toBeGreaterThan(33);
    });
});

describe('oppdragene på Skogkanten', () => {
    it('går bare framover, og hvert for seg', () => {
        const s = ny();
        for (const [o, t] of Object.entries(S.TRINN) as [S.Skogoppdrag, Record<string, number>][]) {
            expect(S.iGang(s, o)).toBe(false);
            for (const n of Object.values(t)) {
                expect(S.videre(s, o, n)).toBe(true);
                expect(S.videre(s, o, n)).toBe(false);
                expect(S.iGang(s, o)).toBe(n < t.ferdig);
            }
        }
        expect(Object.keys(s.gjort).filter((k) => k.startsWith('skog:'))).toHaveLength(4);
    });
    it('har noe du lager selv i alle fire', () => {
        const trinn: Record<string, [S.Skogoppdrag, number]> = {
            fakkel: ['vev', 1],
            husdor: ['dor', 2],
            barnelykt: ['stovel', 2],
            hoggergryte: ['gryte', 1],
        };
        for (const [id, [o, t]] of Object.entries(trinn)) {
            expect(
                OPPSKRIFTER.some((q) => q.id === id),
                id
            ).toBe(true);
            expect(synligOppskrift(ny(), id)).toBe(false);
            const s = ny();
            S.videre(s, o, t);
            expect(synligOppskrift(s, id), id).toBe(true);
            S.videre(s, o, S.TRINN[o].ferdig);
            expect(synligOppskrift(s, id), id).toBe(false);
        }
        for (const t of S.SKOGTING) expect(TING[t].navn).toBeTruthy();
    });
    it('mister støvelen én gang, bare i denne skogen, og bare fra en edderkopp', () => {
        const s = ny(),
            k = { dyr: 'edderkopp', ...S.ved(80, 60) };
        expect(S.misterStovelen(s, k)).toBe(true);
        expect(S.misterStovelen(s, { ...k, dyr: 'ulv' })).toBe(false);
        expect(S.misterStovelen(s, { ...k, x: 100, z: 300 })).toBe(false);
        expect(S.misterStovelen({ gjort: { iland: 1 } }, k)).toBe(false);
        S.videre(s, 'stovel', 1);
        expect(S.misterStovelen(s, k)).toBe(false);
    });
    it('sier høyst ti ord om gangen', () => {
        const alt = (v: unknown): string[] =>
            typeof v === 'string'
                ? [v]
                : Array.isArray(v)
                  ? typeof v[0] === 'string' && v.length >= 2 && /^[a-z]+$/.test(v[0])
                      ? [v[1] as string]
                      : v.flatMap(alt)
                  : v && typeof v === 'object'
                    ? Object.values(v).flatMap(alt)
                    : [];
        const l = alt(S.SIER);
        expect(l.length).toBeGreaterThan(70);
        for (const t of l) expect(t.split(' ').length, t).toBeLessThanOrEqual(10);
    });
});

describe('småjobbene uten tavle', () => {
    it('får hver sin person, og ingen skal slå åtte monstre', () => {
        for (let fro = 1; fro < 30; fro++) {
            const w = startVerden(fro, 34);
            for (const niva of [13, 16, 18, 25]) {
                const alle = oppdragene(w, niva, 3),
                    l = S.jobbene(alle);
                expect(l.some((q) => q.o.slag === 'jakt')).toBe(false);
                expect(new Set(l.map((q) => q.hvem)).size).toBe(l.length);
                expect(l).toHaveLength(alle.filter((o) => o.slag !== 'jakt').length);
                for (const { o } of l)
                    expect(S.jobbtekst(o, o.ting ? TING[o.ting as Tingen].navn : '')).not.toContain(
                        'undefined'
                    );
            }
        }
    });
});

describe('edderkoppene som passer på Vetle', () => {
    const manus = (mer: number): Manus => ({
        id: VEVVAKT.id,
        nr: 7,
        x: S.VEVET.x,
        z: S.VEVET.z,
        r: 0,
        fro: 5,
        t: 0,
        fase: 0,
        ft: 0,
        styrke: 1.4,
        mer,
        flagg: 0,
        n: -1,
        d: [],
    });
    it('er tre når du er alene, fem når dere er mange, og ferdig når alle er slått', () => {
        expect(EGNE_KORT).toContain(VEVVAKT);
        expect(harManus(VEVVAKT.id)).toBe(true);
        for (const [mer, n] of [
            [0, 3],
            [5, 5],
        ]) {
            const m = manus(mer),
                b: Bane = {
                    liste: [],
                    folk: [{ id: 0, x: m.x, z: m.z, r: 0, fart: 0, borte: false, lys: false }],
                    kolliderer: () => {},
                    ny: (k) => void b.liste.push(k),
                    fjern: () => {},
                };
            expect(gyldigManus(m)).toBe(true);
            stegManus(m, 0.1, b);
            expect(b.liste).toHaveLength(n);
            expect(b.liste.every((k) => k.dyr === 'edderkopp')).toBe(true);
            stegManus(m, 0.1, b);
            expect(m.over).toBeFalsy();
            for (const k of b.liste) k.liv = 0;
            stegManus(m, 0.1, b);
            expect(m.over).toBe(true);
        }
    });
});
