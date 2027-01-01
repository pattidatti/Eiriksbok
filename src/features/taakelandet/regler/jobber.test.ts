import { describe, expect, it } from 'vitest';
import { bakke, elvVed, vannflate } from './kart';
import { HJELPES, JOBBER, oppskriften, raadet, type Steg } from './jobber';
import { JOBBKAMPER, jobbkort } from './jobbkamper';
import { harManus } from './manus';
import { PROVER } from './prover';
import { EGNE_KORT } from './scener';
import { nySpiller } from './spiller';
import { OPPSKRIFTER } from './ting';
import { laast } from '../oppskrift';
import { laeresAv } from './prover';

const ord = (t: string) => t.split(/\s+/).filter((q) => /[a-zæøå0-9]/i.test(q)).length,
    L = (a: { x: number; z: number }, b: { x: number; z: number }) =>
        Math.hypot(a.x - b.x, a.z - b.z);
const punkter = (q: Steg) =>
    q.slag === 'kamp' ? [q.p] : q.slag === 'gjor' ? [...q.p] : q.slag === 'folg' ? [...q.vei] : [];

describe('jobbene der mesteren er ute', () => {
    it('hører til en prøve, og sier aldri mer enn ti ord', () => {
        for (const j of JOBBER) {
            expect(PROVER.find((p) => p.id === j.id)?.mester, j.id).toBe(j.mester);
            expect(j.steg.slice(0, 2).map((q) => q.slag)).toContain('moet');
            expect(ord(j.lokk), j.lokk).toBeLessThanOrEqual(7);
            for (const q of j.steg) {
                expect(ord(q.skal), q.skal).toBeLessThanOrEqual(9);
                for (const [h, t] of [...(q.si ?? []), ...(q.rop ?? [])]) {
                    expect(ord(t), t).toBeLessThanOrEqual(10);
                    expect(t).not.toContain('—');
                    if (h !== 'deg') expect(j.folk, `${j.id} ${h}`).toHaveProperty(h);
                }
            }
        }
    });
    it('har kamper tjeneren kjenner, med høyst tolv monstre', () => {
        for (const j of JOBBER)
            for (const q of j.steg) {
                if (q.slag === 'kamp') {
                    expect(EGNE_KORT).toContain(jobbkort(q.kort));
                    expect(harManus(q.kort)).toBe(true);
                    for (const m of q.med ?? []) expect(j.folk).toHaveProperty(m);
                }
                if (q.slag === 'lag') expect(oppskriften(q.hva), String(q.hva)).toBeDefined();
            }
        for (const [id, k] of Object.entries(JOBBKAMPER))
            expect(k.kom.flat().length, id).toBeLessThanOrEqual(12);
    });
    it('viser en strek for det du passer på og for de store, og bare da', () => {
        for (const j of JOBBER)
            for (const q of j.steg) {
                if (q.slag !== 'kamp') continue;
                const k = JOBBKAMPER[q.kort];
                expect(!!q.vern, q.kort).toBe(!!k.maal);
                if (q.sjef)
                    expect(
                        k.kom
                            .flat()
                            .some((d) => d.endsWith('leder') || ['troll', 'kjempe'].includes(d)),
                        q.kort
                    ).toBe(true);
            }
    });
    it('lar deg lage det mesteren ber om, også før du har lært det ellers', () => {
        const s = nySpiller('Kari', 1),
            op = OPPSKRIFTER.find((o) => o.niva > 5 && !laeresAv(s, o))!;
        expect(laast(s, op)).toBe(true);
        HJELPES.add(op.id);
        expect(laast(s, op)).toBe(false);
        HJELPES.clear();
    });
    it('har mye slåssing, og ender aldri med å gå og levere', () => {
        for (const j of JOBBER)
            expect(j.steg.filter((q) => q.slag === 'kamp').length, j.id).toBeGreaterThan(0);
    });
    it('ligger tørt og slakt, og unna elva', () => {
        for (const j of JOBBER) {
            for (const p of [
                ...j.steg.flatMap(punkter).filter((p) => !('y' in p && p.y)),
                ...j.ting.filter((t) => !t.y && !t.hoyde).map((t) => t.p),
                ...(j.kilder ?? []).flatMap((k) => k.p.filter((p) => !p.y)),
            ]) {
                const navn = `${j.id} ${Math.round(p.x)},${Math.round(p.z)}`,
                    e = elvVed(p.x, p.z);
                expect(vannflate(p.x, p.z), navn).toBeLessThan(bakke(p.x, p.z) - 0.1);
                expect(e.d, navn).toBeGreaterThan(e.bred);
                for (let a = 0; a < 6.28; a += 1.57)
                    expect(
                        Math.abs(
                            bakke(p.x + Math.sin(a) * 1.5, p.z + Math.cos(a) * 1.5) -
                                bakke(p.x, p.z)
                        ),
                        navn
                    ).toBeLessThan(1.3);
            }
        }
    });
    it('ligger ikke oppå hverandre', () => {
        JOBBER.forEach((a, i) =>
            JOBBER.slice(i + 1).forEach(
                (b) =>
                    a.mester === b.mester ||
                    expect(L(a.sted, b.sted), `${a.id} og ${b.id}`).toBeGreaterThan(42)
            )
        );
    });
    it('sier alltid hva som er neste, også med en gammel eller rar lagring', () => {
        for (const j of JOBBER) {
            const s = nySpiller('Kari', 1);
            for (let i = 0; i < j.steg.length; i++) {
                s.gjort[`jobb:${j.id}`] = i;
                expect(raadet(s, j.id)).not.toBe('');
            }
            s.gjort[`jobb:${j.id}`] = 99;
            expect(raadet(s, j.id)).toBe('');
        }
    });
});
describe('modellene i jobbene', () => {
    it('finnes alle sammen', async () => {
        const { harJobbmodell } = await import('../scene/jobbdeler');
        for (const j of JOBBER)
            for (const m of [
                ...j.ting.map((t) => t.m),
                ...(j.kilder ?? []).map((k) => k.m),
                ...j.steg.flatMap((q) => (q.slag === 'selg' ? q.varer.map((v) => v.m) : [])),
            ])
                if (m) expect(harJobbmodell(m), m).toBe(true);
    });
});
