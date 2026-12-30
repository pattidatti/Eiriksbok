import { describe, expect, it } from 'vitest';
import { markdel } from './kart';
import { HENT, lagRute, RUTE, type Vekst } from './natur';
import {
    BRUA,
    FYRET,
    KAIA,
    OYA,
    OYSTED,
    OYTING,
    RASET,
    SKAR,
    SKYLT,
    START,
    TAARNET,
    TRENGER,
    aapne,
    delen,
    innPaaLand,
    oyhoyde,
    paa,
    ryggen,
    sundet,
    vedOya,
    type Del,
} from './oya';
import { ELLERS, ETTER, KLOKKA, OYFOLK, ROPER, SIER, TUSSEPRAT } from './oyprat';
import { MAAL, gjor, naaMaal, nySpiller, paaOya } from './spiller';
import { LOMMER, OPPSKRIFTER } from './ting';

const R = OYA.r,
    nr = (u: number, v: number) => (u + R) * (2 * R + 1) + v + R,
    minne = new Map<number, number>(),
    /** Høyden på øya, husket på hver fjerdedels meter. Prøven spør om de samme punktene igjen og igjen. */
    h = (u: number, v: number) => {
        const a = Math.round((u + R) * 4),
            b = Math.round((v + R) * 4),
            n = a * 10000 + b;
        let q = minne.get(n);
        if (q === undefined)
            minne.set(n, (q = oyhoyde(OYA.x + a / 4 - R, OYA.z + b / 4 - R) ?? -24));
        return q;
    },
    helling = (u: number, v: number) =>
        Math.hypot(h(u + 1, v) - h(u - 1, v), h(u, v + 1) - h(u, v - 1)) / 2,
    VEIER = [-2, -1, 0, 1, 2].flatMap((a) =>
        [-2, -1, 0, 1, 2].filter((b) => (a || b) && (a % 2 || b % 2)).map((b) => [a, b])
    );
/**
 * Alle rutene du kommer til fra stranda: til fots med de samme reglene som i kropp.ts, og svømmende der
 * strømmen ikke tar deg. `sprek` klatrer litt brattere enn spillet lar deg, så et hull som så vidt er tett,
 * også blir funnet. Uten den er det motsatt: litt slappere enn spillet, så alt nås med god margin.
 */
const naadd = (gjort: Record<string, number>, sprek: boolean) => {
    const [rett, skraa] = sprek ? [1.1, 1.4] : [0.9, 1.15],
        sett = new Set<number>(),
        fra = [Math.round(START.x - OYA.x), Math.round(START.z - OYA.z)],
        ko = [fra],
        aapent = aapne(gjort),
        ras = !gjort['oy:ras'],
        paaBrua = (u: number, v: number) =>
            !!gjort['oy:bru'] && Math.abs(u - BRUA.u) <= 1 && v < BRUA.sor + 1 && v > BRUA.nord - 1,
        golv = (u: number, v: number) => (paaBrua(u, v) ? BRUA.hoyde : h(u, v)),
        stengt = (u: number, v: number) => {
            if (ras) {
                if (RASET.some(([a, b]) => Math.hypot(u - a, v - b + 1.1) < 2.1)) return true;
                if (
                    [-1, 1].some((k) => Math.abs(u - SKAR - k * 6.3) < 2.95) &&
                    Math.abs(v + 30) < 5.3
                )
                    return true;
            }
            if (golv(u, v) > -0.95) return false;
            // Her tar strømmen deg.
            const { x, z } = paa(u, v),
                d = delen(x, z);
            return (
                (Math.abs(v - sundet(u)) < 19 && Math.abs(u) < 150) ||
                innPaaLand(x, z) < -16 ||
                !d ||
                !aapent.includes(d)
            );
        };
    sett.add(nr(fra[0], fra[1]));
    while (ko.length) {
        const [u, v] = ko.pop()!,
            // Fra vannet kommer du opp der det er grunt.
            her = Math.max(golv(u, v), -1),
            bratt = !paaBrua(u, v) && helling(u, v) > skraa;
        for (const [a, b] of VEIER) {
            const p = u + a,
                q = v + b,
                n = nr(p, q);
            if (Math.hypot(p, q) > R || sett.has(n)) continue;
            const stigning = (golv(p, q) - her) / Math.hypot(a, b);
            if (stigning > rett || (bratt && stigning > 0.1) || stengt(p, q)) continue;
            sett.add(n);
            ko.push([p, q]);
        }
    }
    return {
        ved: (x: number, z: number, d = 2) => {
            const u = Math.round(x - OYA.x),
                v = Math.round(z - OYA.z);
            for (let a = -d; a <= d; a++)
                for (let b = -d; b <= d; b++) if (sett.has(nr(u + a, v + b))) return true;
            return false;
        },
        /** Så mange kvadratmeter land du når i denne delen. */
        i: (d: Del) => {
            let n = 0;
            for (let u = -R; u <= R; u++)
                for (let v = -R; v <= R; v++) {
                    if (!sett.has(nr(u, v)) || h(u, v) < 0.3) continue;
                    // Rett ved grensa sier ikke noe.
                    if (Math.abs(v - sundet(u)) < 8 || Math.abs(v - ryggen(u)) < 6) continue;
                    if (delen(OYA.x + u, OYA.z + v) === d) n++;
                }
            return n;
        },
    };
};
const BRU = { 'oy:bru': 1 },
    ALT = { 'oy:bru': 1, 'oy:ras': 1 },
    STEG = [naadd({}, false), naadd(BRU, false), naadd(ALT, false)];
const iDel = (d: Del) => OYTING.filter(([, x, z]) => delen(x, z) === d);

describe('øya der alle begynner', () => {
    it('slipper deg videre når brua er hel og raset er borte', () => {
        expect(STEG.map((s) => s.i('sor') > 4000)).toEqual([true, true, true]);
        expect(STEG[1].i('tun')).toBeGreaterThan(4000);
        expect(STEG[2].i('nord')).toBeGreaterThan(4000);
    });
    it('slipper ingen forbi før det, heller ikke den som prøver hver skrent', () => {
        const [a, b] = [naadd({}, true), naadd(BRU, true)];
        expect([a.i('tun'), a.i('nord')]).toEqual([0, 0]);
        // Helt vest er det en liten flekk med strand på baksida av berget. Derfra kommer du ingen vei.
        expect(b.i('nord')).toBeLessThan(12);
    });
    it('har alle stedene du skal til der du kommer deg fram', () => {
        const [sor, tun, nord] = STEG;
        for (const n of ['tora', 'stubbe', 'skog', 'ask', 'bru'])
            expect([n, sor.ved(OYSTED[n].x, OYSTED[n].z)]).toEqual([n, true]);
        for (const n of ['siv', 'runa', 'benk', 'nils', 'tjernbrygge', 'baal', 'vaakne', 'fyr'])
            expect([n, tun.ved(OYSTED[n].x, OYSTED[n].z, 3)]).toEqual([n, true]);
        for (const n of ['sverre', 'sverrebenk', 'dukker', 'leir'])
            expect([n, nord.ved(OYSTED[n].x, OYSTED[n].z)]).toEqual([n, true]);
        const kai = paa(KAIA.u, KAIA.fra + 2);
        expect(nord.ved(kai.x, kai.z, 1)).toBe(true);
        for (const p of [FYRET, TAARNET])
            expect(nord.ved(paa(p.u, p.v).x, paa(p.u, p.v).z, 4)).toBe(true);
    });
    it('skyller deg i land på et tørt sted i riktig del', () => {
        for (const d of ['sor', 'tun', 'nord'] as const) {
            const p = SKYLT[d];
            expect(delen(p.x, p.z)).toBe(d);
            expect(oyhoyde(p.x, p.z)!).toBeGreaterThan(0.2);
        }
    });
    it('lar deg nå alt du kan hogge, hakke og plukke', () => {
        const feil = OYTING.filter(([s, x, z]) => HENT[s] && !STEG[2].ved(x, z)).map(
            ([s, x, z]) => [s, x - OYA.x, z - OYA.z]
        );
        expect(feil).toEqual([]);
    });
    it('har mer enn nok av alt oppskriftene krever, i den delen du er i', () => {
        const n = (d: Del, ...s: Vekst[]) => iDel(d).filter(([q]) => s.includes(q)).length,
            TRE: Vekst[] = ['lauv', 'bjork', 'gran', 'furu', 'ung'];
        expect(n('sor', 'pinne')).toBeGreaterThanOrEqual(6);
        expect(n('sor', 'smaastein')).toBeGreaterThanOrEqual(3);
        expect(n('sor', ...TRE)).toBeGreaterThan(8);
        expect(n('tun', 'siv')).toBeGreaterThanOrEqual(6);
        expect(n('tun', 'smaastein')).toBeGreaterThanOrEqual(2);
        expect(n('tun', ...TRE)).toBeGreaterThan(8);
        expect(n('nord', ...TRE)).toBeGreaterThan(8);
        // Skjoldet trenger siv. Den som har brukt opp sitt, finner mer på nordsida også.
        expect(n('nord', 'siv')).toBeGreaterThan(1);
    });
    it('vet hva oppskriftene krever', () => {
        for (const [maal, op] of [
            ['oks', 'oks1'],
            ['sekk', 'sekk1'],
            ['hakke', 'hakke1'],
            ['klubbe', 'klubbe'],
            ['skjold', 'skjold1'],
        ]) {
            const o = OPPSKRIFTER.find((q) => q.id === op)!;
            expect([maal, TRENGER[maal]]).toEqual([maal, o.inn]);
            expect(o.niva).toBe(1);
        }
        // Ved, stein, skinn og siv: da er lommene fulle akkurat når du trenger sekken.
        expect(LOMMER).toBe(4);
    });
    it('gir det samme på alle maskiner, og bare det som er satt der', () => {
        const [i, j] = [Math.floor(START.x / RUTE), Math.floor(START.z / RUTE)],
            a = lagRute(i, j),
            b = lagRute(i, j);
        expect(a.length).toBeGreaterThan(3);
        expect(a.map((t) => [t.id, t.slag, t.x, t.z])).toEqual(
            b.map((t) => [t.id, t.slag, t.x, t.z])
        );
        for (const t of a.filter((q) => vedOya(q.x, q.z)))
            expect(
                OYTING.some(([s, x, z]) => s === t.slag && Math.hypot(x - t.x, z - t.z) < 1)
            ).toBe(true);
        expect(markdel(START.x, START.z)).toBe('kyst');
    });
});

const OYMAAL = MAAL.slice(0, MAAL.findIndex((m) => m.id === 'reis') + 1);
describe('målene på øya', () => {
    it('kan gjøres i rekkefølge, og slutter på fastlandet', () => {
        const s = nySpiller('x', 7),
            tatt: string[] = [];
        for (let k = 0; k < 60 && paaOya(s); k++) {
            const m = naaMaal(s)!;
            if (tatt.at(-1) !== m.id) tatt.push(m.id);
            // Eleven gjør akkurat det målet ber om, én gang til.
            gjor(s, m.n[0]);
        }
        expect(tatt).toEqual(OYMAAL.map((m) => m.id));
        expect(paaOya(s)).toBe(false);
        expect(naaMaal(s)!.id).toBe('by');
    });
    it('står aldri i veien for den som alt er på fastlandet', () => {
        const s = nySpiller('x', 7);
        s.gjort.iland = 1;
        for (const m of OYMAAL) expect([m.id, m.ferdig(s)]).toEqual([m.id, true]);
    });
    it('peker på steder som finnes', () => {
        for (const m of OYMAAL)
            expect([
                m.id,
                !!OYSTED[m.sted!.slice(3)] || ['oy:pinner', 'oy:dupp'].includes(m.sted!),
            ]).toEqual([m.id, true]);
    });
});

describe('det folk sier på øya', () => {
    const alt = [...Object.values(SIER).flat(), ...Object.values(ETTER)].map((l) => l[1]);
    alt.push(...Object.values(ROPER), ...TUSSEPRAT, ...Object.values(ELLERS).flat());
    it('er korte linjer uten forklaringer', () => {
        for (const t of alt) {
            expect([t, t.split(/\s+/).length <= 10]).toEqual([t, true]);
            expect(t).toMatch(/[.!?]$/);
            expect(t).not.toMatch(/trykk|klikk|knapp|tast|oppdrag/i);
        }
    });
    it('hører til mål som finnes, og folk som bor der', () => {
        const id = OYMAAL.map((m) => m.id);
        for (const l of [SIER, ETTER, ROPER, KLOKKA])
            for (const k of Object.keys(l)) expect(id).toContain(k);
        for (const m of id) expect(KLOKKA[m]).toBeGreaterThan(5);
        for (const [hvem] of Object.values(SIER).flat())
            expect(OYFOLK.some((q) => q.id === hvem)).toBe(true);
        // Dagen går bare én vei.
        const t = id.map((m) => KLOKKA[m]);
        expect(t).toEqual([...t].sort((a, b) => a - b));
    });
});
