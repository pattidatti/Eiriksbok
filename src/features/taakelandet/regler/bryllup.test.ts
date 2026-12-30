import { describe, expect, it } from 'vitest';
import * as B from './bryllup';
import { beboere, inne, lagHule } from './hule';
import { AAPNINGER, HULDREBERGET, HULER, huletall } from './huler';
import { erHulesjef, tilpassSjef } from './kryp';
import { synligOppskrift } from './oppdragsting';
import { OPPSKRIFTER, TING } from './ting';

const h = lagHule(huletall(HULDREBERGET, 3));

describe('Huldreberget', () => {
    it('har seks rom, fem dører og ingen åpning på kartet', () => {
        expect(h.rom.filter((q) => q.i < 100).map((q) => q.i)).toEqual([1, 2, 3, 4, 5, 6]);
        expect(h.porter.map((p) => p.id).sort()).toEqual(Object.values(B.DOR).sort());
        expect(AAPNINGER.some((q) => q.id === 'bryllup')).toBe(false);
        for (const q of HULER)
            if (q.id !== 'bryllup')
                expect(Math.hypot(q.x - B.BERGET.x, q.z - B.BERGET.z), q.id).toBeGreaterThan(40);
    });
    it('har plass til alt som står der', () => {
        const alt = {
            ...{ d: B.DORVAKT, s: B.SPILLEMANN, k: B.KAKA, v: B.VAKTA, so: B.SOVEPLASS },
            ...{ kokk: B.KOKKA, g: B.GRYTA, gr: B.GRYNSEKK, grim: B.GRIMEN, h: B.HESTEN },
            ...{ kv: B.KVAEN, b: B.BENKEN, a: B.ASTRID, br: B.BRUDGOM, bb: B.BRUDEBUR },
            ...{ sp: B.SPEILET, ki: B.BRUDEKISTA, b0: B.BLOMSTER[0], b1: B.BLOMSTER[1] },
            b2: B.BLOMSTER[2],
        };
        for (const [navn, p] of Object.entries(alt))
            expect(inne(h, p.x, p.z), navn).toBeLessThan(-0.5);
    });
    it('har bare brudgommen å slåss mot, og han har det livet han skal ha', () => {
        const l = beboere(h);
        expect(l.length).toBe(1);
        expect(l[0].verv).toBe('brud');
        expect(erHulesjef(l[0])).toBe(true);
        expect(l[0].maks).toBe(B.GYLLEN.liv);
        l[0].t = 'ro';
        tilpassSjef(l[0], 1, HULDREBERGET.sjef!.liv);
        expect(l[0].maks).toBe(B.GYLLEN.liv);
        tilpassSjef(l[0], 2, HULDREBERGET.sjef!.liv);
        expect(l[0].maks).toBe(Math.round(B.GYLLEN.liv * 1.35));
    });
});

describe('takta', () => {
    it('dømmer likt før og etter slaget', () => {
        for (const bpm of [B.TEMPO.dans, ...B.TEMPO.kamp])
            for (const s of [-1, 1]) {
                const ved = (sek: number) =>
                    B.traff(B.avstandTilSlag(8 + (s * sek * bpm) / 60, bpm));
                expect(ved(0.05)).toBe('midt');
                expect(ved(0.15)).toBe('nesten');
                expect(ved(0.2)).toBe('utenfor');
            }
    });
    it('kan ikke vinnes ved å trykke så fort du kan', () => {
        // Vinduet er aldri hele slaget, heller ikke når det går fortest.
        for (const bpm of B.TEMPO.kamp) expect(B.VINDU.nesten * 2).toBeLessThan(60 / bpm);
        expect(B.taktfaktor('midt', 1)).toBeGreaterThan(B.taktfaktor('utenfor', 0) * 2);
        expect(B.dansepoeng(3, 'utenfor')).toBeLessThanOrEqual(3);
        expect(B.dansepoeng(3, 'midt')).toBeGreaterThan(3);
        expect(B.dansepoeng(0, 'utenfor')).toBe(0);
    });
    it('lar varslene slutte på et slag, og aldri for tidlig', () => {
        for (const bpm of B.TEMPO.kamp)
            for (const slag of [0, 3.3, 7.8])
                for (const tid of [0.95, 1.6, 1.9]) {
                    const t = B.paaSlaget(tid, slag, bpm);
                    expect(Math.abs(B.avstandTilSlag(slag + (t * bpm) / 60, bpm))).toBeLessThan(
                        0.001
                    );
                    expect(t).toBeGreaterThan(tid * 0.7);
                }
    });
    it('går fortere to ganger', () => {
        expect([1, 0.5, 0.1].map((u) => B.kampdel(u * 100, 100))).toEqual([0, 1, 2]);
    });
    it('tåler at lyden kommer sent ut av telefonen, men ikke at du spiller noe annet', () => {
        for (const f of B.VENDINGER)
            expect(
                B.riktigVending(
                    f,
                    f.map((t) => t + 0.5)
                )
            ).toBe(true);
        expect(B.riktigVending(B.VENDINGER[2], [0, 1, 2])).toBe(false);
    });
    it('tåler én feil i slåtten, men ikke to', () => {
        for (const f of B.VENDINGER) {
            expect(f.at(-1)!).toBeLessThan(B.SLAATT);
            expect(
                B.riktigVending(
                    f,
                    f.map((t, i) => t + (i % 2 ? 0.12 : -0.1)).map((t) => Math.max(0, t))
                )
            ).toBe(true);
            expect(B.riktigVending(f, f.slice(2))).toBe(false);
            expect(B.riktigVending(f, [...f, 3.9, 3.95])).toBe(false);
            expect(B.riktigVending(f, [])).toBe(false);
        }
    });
});

describe('historien', () => {
    it('begynner etter haugen, og går bare framover', () => {
        const s = { gjort: { iland: 1, haug: 3 } as Record<string, number> };
        expect(B.kanBegynne(s)).toBe(false);
        s.gjort.haug = 4;
        expect(B.kanBegynne(s)).toBe(true);
        expect(B.videre(s, B.TRINN.hale)).toBe(true);
        expect(B.kanBegynne(s)).toBe(false);
        expect(B.videre(s, B.TRINN.hale)).toBe(false);
        expect(B.iGang(s)).toBe(true);
        B.videre(s, B.TRINN.ferdig);
        expect(B.iGang(s)).toBe(false);
    });
    it('viser oppskriftene først når du trenger dem, og alle kan lages', () => {
        for (const id of ['falskhale', 'sovegrot', 'felestreng']) {
            expect(
                OPPSKRIFTER.some((o) => o.id === id),
                id
            ).toBe(true);
            expect(synligOppskrift({ gjort: {} }, id)).toBe(false);
            expect(synligOppskrift({ gjort: { bryllup: B.TRINN.inne } }, id)).toBe(true);
        }
        for (const t of B.BRYLLUPSTING) expect(TING[t].navn).toBeTruthy();
    });
    it('er åpent hele natta, og stengt om dagen', () => {
        expect([21, 23.9, 0, 4.9].every(B.erFest)).toBe(true);
        expect([5, 12, 20].some(B.erFest)).toBe(false);
    });
    it('sier høyst ti ord om gangen', () => {
        const alt = [
            ...Object.values(B.SIER).flat(2),
            ...Object.values(B.ROPER).flat(),
            ...Object.values(B.ROMTEKST).flat(),
        ].filter((t): t is string => typeof t === 'string');
        for (const t of alt) expect(t.split(' ').length, t).toBeLessThanOrEqual(10);
    });
});
