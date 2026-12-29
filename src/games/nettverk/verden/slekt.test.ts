import { describe, expect, it } from 'vitest';
import { erSyk, PTALL } from './pest';
import { hendelse, sagt } from './regi';
import { LYNNER, spill } from './robot';
import { alder, arvinger, giSeg, kanGiSeg, taOver, trekk, TREKK, VOKSEN } from './slekt';
import { Verden } from './verden';

let g0!: Verden;
spill(LYNNER[0], 7, 8, 0.2, (x) => (g0 = x));
const start = JSON.stringify(g0.s);
const ny = () => new Verden(JSON.parse(start));
/** Spiller videre, og svarer alltid med det samme valget. */
function gaa(g: Verden, aar: number, valg = 0) {
    const til = g.s.tid + aar * 84;
    while (g.s.tid < til) {
        g.s.mark = Math.max(g.s.mark, 5000);
        if (g.kort) [valg, 0, 1, 2].some((n) => g.svar(n) !== null);
        if (g.velger) g.velgAmbisjon(g.v.tilbud[0]);
        g.steg(0.2);
        g.hendelser.length = 0;
    }
}

describe('Slekta', () => {
    it('har en leder som er god til noe', () => {
        const s = ny().v.slekt!;
        expect(s.leder.lynne).toBeTruthy();
        expect(trekk(s.leder.lynne!).evne).toBeTruthy();
    });
    it('får barn som lærer noe, og går i arv', () => {
        const g = ny();
        gaa(g, 60);
        const s = g.v.slekt!;
        expect(s.tidligere.length).toBeGreaterThan(0);
        const [forste] = s.tidligere;
        expect(forste.til - forste.fodt).toBeGreaterThan(50);
        expect(s.leder.navn).not.toBe(forste.navn);
        for (const b of s.barn) if (alder(g, b) > 18) expect(b.lynne).toBeTruthy();
    });
    it('gir alltid tre arvinger med ulike navn og ulike evner, også uten barn', () => {
        const g = ny();
        g.v.slekt!.make = null;
        g.v.slekt!.barn = [];
        const l = arvinger(g);
        expect(new Set(l.map((p) => p.navn)).size).toBe(3);
        expect(new Set(l.map((p) => p.lynne)).size).toBe(3);
        for (const p of l) expect(alder(g, p)).toBeGreaterThanOrEqual(VOKSEN);
    });
    it('lar lederen gi seg når et barn er voksent', () => {
        const g = ny();
        expect(kanGiSeg(g)).toBe(false);
        const s = g.v.slekt!;
        s.leder.fodt = g.aar - 50;
        s.barn = [{ navn: 'Tale', k: true, fodt: g.aar - 20, fro: 3, lynne: 'lur' }];
        expect(giSeg(g)).toBe(true);
        if (g.v.hendelse) g.v.hendelse = null;
        gaa(g, 0.1);
        expect(s.leder.navn).toBe('Tale');
    });
    it('gjør at evnen til den nye lederen virker med en gang', () => {
        const g = ny();
        g.v.slekt!.make = null;
        g.v.slekt!.leder.lynne = 'lur';
        g.regnPaaNytt();
        const foer = g.virker('bygg');
        taOver(g, { ...arvinger(g)[0], lynne: 'sparsom' });
        expect(g.virker('bygg')).toBeCloseTo(foer * 0.92);
    });
    it('har hele setninger i alle kortene', () => {
        const g = ny();
        const folk = arvinger(g);
        for (const id of ['arv', 'bryllup', 'laeretid']) {
            const d = hendelse(id);
            const h = { id, folk, trekk: TREKK.slice(0, 3).map((t) => t.id), fra: 0, til: 1 };
            const alt = [
                sagt(d.tittel, h),
                d.tekst(g, h),
                ...d.valg.flatMap((v) => [
                    sagt(v.knapp, h),
                    typeof v.hjelp === 'string' ? v.hjelp : v.hjelp(g, h),
                    sagt(v.svar, h),
                ]),
            ].join(' ');
            expect(alt).not.toMatch(/undefined|null|\[object|NaN/);
        }
    });
});

describe('Jubileet', () => {
    it('kommer etter 50 år og i år 1500, og bare én gang hver', () => {
        const g = ny();
        const sett: number[] = [];
        for (const aar of [49, 51, 52, 99, 101, 151, 161, 162, 170]) {
            g.s.tid = aar * 84 + 20;
            const h = hendelse('jubileum');
            const hvor = h.sted(g);
            if (!hvor) continue;
            sett.push(hvor.tall!);
            const p = { id: h.id, ...hvor, fra: 0, til: 1 };
            expect(`${sagt(h.tittel, p)} ${h.tekst(g, p)} ${h.logg(g, p)}`).not.toMatch(
                /undefined/
            );
            h.valg[2].gjor?.(g, p);
        }
        expect(sett).toEqual([50, 100, 150, 160]);
    });
});

describe('Pesten', () => {
    const syk = (valg: number, n: number) => {
        const g = ny();
        g.v.fro += n;
        g.v.hendelse = null;
        g.v.neste = g.s.tid;
        g.v.pest!.neste = 0;
        gaa(g, 0.1, valg);
        expect(g.v.hendelse).toMatchObject({ id: 'pesten', valg });
        const foerst = Object.keys(g.v.pest!.syk);
        expect(foerst.length).toBeGreaterThan(0);
        expect(erSyk(g, foerst[0])).toBe(true);
        gaa(g, 5.2, valg);
        return g;
    };
    it('når færre byer når skipene holdes igjen', () => {
        const snitt = (valg: number) => {
            let sum = 0;
            for (let i = 0; i < 6; i++) sum += syk(valg, i).v.pest!.hatt.length;
            return sum / 6;
        };
        expect(snitt(0)).toBeLessThan(snitt(2));
    });
    it('går over, og kommer igjen etter mange år', () => {
        const g = syk(2, 1);
        expect(Object.keys(g.v.pest!.syk)).toHaveLength(0);
        expect(g.v.pest!.neste).toBeGreaterThanOrEqual(g.aar + PTALL.igjen[0] - 6);
    });
});
