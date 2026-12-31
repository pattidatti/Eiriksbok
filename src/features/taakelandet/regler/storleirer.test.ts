import { describe, expect, it } from 'vitest';
import {
    ARTER,
    alarm,
    erLeder,
    nivaAv,
    nyttKryp,
    skad,
    stegKryp,
    type Kryp,
    type Mal,
    type Treff,
} from './kryp';
import { bakke, vannflate, veiVed, type Land } from './kart';
import { gardVed } from './gardene';
import { Reirvakt, reirI } from './reir';
import { sperretUte, utAvMurene, veienUte } from './murer';
import { Stoffer } from './stoffer';
import {
    LEIRTID,
    PALISADE,
    REIR,
    antallI,
    fyllStor,
    palisaden,
    storleirVed,
    type Storleir,
} from './storleirer';
import { lagTilfeldig } from './tall';
import { pakkKryp, pakkUt } from '../nett/pakker';

const alle: Storleir[] = [];
for (let i = -60; i < 60; i += 10)
    for (let j = -60; j < 60; j += 10) {
        const l = storleirVed(i, j);
        if (l) alle.push(l);
    }
const steg = (l: Kryp[], mal: Mal[], s: number, underveis?: (t: number) => void) => {
    const hendt: Treff[] = [],
        r = lagTilfeldig(5),
        stoffer = new Stoffer(() => false);
    for (let t = 0; t < s; t += 0.05) {
        const na: Treff[] = [];
        for (const k of l)
            stegKryp(
                k,
                0.05,
                {
                    stoffer,
                    mal,
                    r,
                    kolliderer: utAvMurene,
                    veien: veienUte,
                    sperret: sperretUte,
                    lengst: 42,
                },
                na
            );
        for (const h of na) if (h.slag === 'horn') alarm(l, h.fra);
        hendt.push(...na);
        underveis?.(t);
    }
    return hendt;
};
const maal = (x: number, z: number): Mal => ({
    id: 0,
    x,
    z,
    r: 0.35,
    fart: 5,
    ute: false,
    skjult: false,
});
const tusse = (verv: Kryp['verv'], x = 0, z = 0) => {
    const k = nyttKryp('tusse', x, z, 1);
    k.verv = verv;
    k.bo = 'a';
    return k;
};

describe('de store leirene', () => {
    it('er noen få i Dalen og flere lenger ute', () => {
        const n: Partial<Record<Land, number>> = {};
        for (const l of alle) n[l.land] = (n[l.land] ?? 0) + 1;

        expect(n.dal).toBeGreaterThanOrEqual(2);
        expect(n.dal).toBeLessThanOrEqual(4);
        expect(alle.length).toBeGreaterThan(8);
    });
    it('står på tørr grunn, unna vei og gårder, og har ingen andre reir tett på', () => {
        for (const l of alle) {
            expect(veiVed(l.x, l.z).d).toBeGreaterThan(30);
            expect(gardVed(l.x, l.z, 100)).toBeFalsy();
            for (const p of palisaden(l)) expect(vannflate(p.x, p.z)).toBeLessThan(bakke(p.x, p.z));
            for (let a = -1; a <= 1; a++)
                for (let b = -1; b <= 1; b++) {
                    const r = reirI(l.i + a, l.j + b, 0.9);
                    if ((a || b) && r) expect(Math.hypot(r.x - l.x, r.z - l.z)).toBeGreaterThan(59);
                }
        }
    });
    it('har 8 til 14 fiender, og høvdingen er fem nivåer over de andre', () => {
        for (const l of alle) {
            const k = fyllStor(l),
                sjef = k.filter(erLeder);
            expect(k.length).toBe(antallI(l));
            // Orkene er større enn tussene, så det er litt færre av dem.
            expect(k.length).toBeGreaterThanOrEqual(l.folk === 'ork' ? 8 : 10);
            if (['fjell', 'ild', 'taake'].includes(l.land))
                expect(k.some((q) => q.dyr === 'tusse')).toBe(false);
            expect(k.length).toBeLessThanOrEqual(14);
            expect(sjef.length).toBe(1);
            expect(nivaAv(sjef[0])).toBe(l.niva + 5);
            for (const v of ['vakt', 'kaster', 'skjold'])
                expect(k.some((q) => q.verv === v)).toBe(true);
            // Ingen står inne i palisaden.
            for (const q of k) {
                const p = { x: q.x, z: q.z };
                utAvMurene(p, ARTER[q.dyr].r);
                expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeLessThan(0.01);
            }
        }
    });
    it('er tom i 20 minutter, også når du går fra resten etter at høvdingen falt', () => {
        const l = alle[0],
            fyll = (v: Reirvakt, liste: Kryp[], naa: number, x: number) =>
                v.steg(
                    naa,
                    [{ x, z: l.z }],
                    liste,
                    () => 0.9,
                    (k) => liste.push(k),
                    (b) => {
                        for (const k of b) liste.splice(liste.indexOf(k), 1);
                    }
                ),
            bo = `${l.i},${l.j}`;
        for (const bareSjefen of [true, false]) {
            const v = new Reirvakt();
            let liste: Kryp[] = [];
            fyll(v, liste, 0, l.x);
            expect(liste.filter((k) => k.bo === bo).length).toBe(antallI(l));
            liste = liste.filter((k) => k.bo !== bo || (bareSjefen && !erLeder(k)));
            fyll(v, liste, 10, l.x + 3 * REIR);
            fyll(v, liste, 20, l.x);
            expect(liste.some((k) => k.bo === bo)).toBe(false);
            expect(v.tom(bo, LEIRTID - 20)).toBe(true);
            fyll(v, liste, LEIRTID + 30, l.x);
            expect(liste.filter((k) => k.bo === bo).length).toBe(antallI(l));
        }
    });
    it('har en palisade ingen ser eller slår gjennom', () => {
        const l = alle[0],
            p = (v: number, d: number) =>
                [l.x + Math.sin(l.vend + v) * d, l.z + Math.cos(l.vend + v) * d] as const,
            inne = tusse(undefined, ...p(0.785, PALISADE - 0.8));
        expect(sperretUte(...p(0.785, 12), ...p(0.785, 15))).toBe(true);
        expect(sperretUte(...p(0, 12), ...p(0, 15))).toBe(false);
        expect(sperretUte(...p(0.785, 3), ...p(0.785, 10))).toBe(false);
        inne.sint = 30;
        const h = steg([inne], [maal(...p(0.785, PALISADE + 0.8))], 1);
        expect(h.some((q) => q.slag === 'treff')).toBe(false);
    });
    it('har en palisade du bare kommer gjennom i åpningene, og tussene finner veien', () => {
        const l = alle[0],
            v = l.vend + Math.PI / 4,
            p = {
                x: l.x + Math.sin(v) * (PALISADE - 0.2),
                z: l.z + Math.cos(v) * (PALISADE - 0.2),
            };
        utAvMurene(p, 0.4);
        expect(Math.hypot(p.x - l.x, p.z - l.z)).toBeCloseTo(PALISADE - 0.75, 1);
        const k = tusse(undefined, l.x + Math.sin(v) * 6, l.z + Math.cos(v) * 6),
            m = maal(l.x + Math.sin(v) * 20, l.z + Math.cos(v) * 20);
        // Akkurat som når hornet har gått.
        Object.assign(k, { t: 'let', tid: 9, sint: 14, mx: m.x, mz: m.z });
        steg([k], [m], 9);
        expect(Math.hypot(k.x - m.x, k.z - m.z)).toBeLessThan(4);
    });
});
describe('vakten', () => {
    it('blåser i hornet, og da kommer alle i leiren', () => {
        const v = tusse('vakt'),
            andre = [tusse(undefined, 0, -25), tusse('skjold', 4, -25)],
            fremmed = tusse(undefined, 0, -26);
        fremmed.bo = 'b';
        const h = steg([v, ...andre, fremmed], [maal(0, 12)], 3);
        expect(h.some((q) => q.slag === 'horn')).toBe(true);
        for (const k of andre) expect(k.t).not.toBe('ro');
        expect(fremmed.t).toBe('ro');
    });
    it('rekker det ikke hvis du slår den først', () => {
        const v = tusse('vakt'),
            m = maal(0, 5);
        const h = steg([v], [m], 3, (t) => {
            if (v.t === 'varsel' && t < 2 && v.liv > 1) skad(v, 1, 0, 5, 4, []);
        });
        expect(h.some((q) => q.slag === 'horn')).toBe(false);
    });
});
describe('skjoldtussen', () => {
    it('tar av for vanlige slag forfra, men ikke bakfra eller mot det tunge', () => {
        const slag = (z: number, dytt: number) => {
            const k = tusse('skjold'),
                h: Treff[] = [];
            k.r = 0;
            k.t = 'jag';
            const f = k.liv;
            skad(k, 10, 0, z, dytt, h);
            return [f - k.liv, h.some((q) => q.slag === 'blokk')];
        };
        expect(slag(2, 4)).toEqual([2, true]);
        expect(slag(-2, 4)).toEqual([10, false]);
        expect(slag(2, 9)).toEqual([10, false]);
        // Ild bryr seg ikke om skjold.
        expect(slag(2, 0)).toEqual([10, false]);
    });
});
describe('steinkasteren', () => {
    const kast = (flytt: boolean) => {
        const k = tusse('kaster'),
            m = maal(0, 10);
        return steg([k], [m], 1.9, () => {
            if (flytt && k.t === 'varsel') m.x = 3;
        }).filter((h) => h.slag === 'treff').length;
    };
    it('treffer deg på avstand hvis du står stille, men ikke hvis du flytter deg', () => {
        expect(kast(false)).toBeGreaterThan(0);
        expect(kast(true)).toBe(0);
    });
});
describe('på nett', () => {
    it('følger oppgaven med i pakka', () => {
        for (const v of [undefined, 'vakt', 'kaster', 'skjold'] as const) {
            const k = tusse(v);
            k.sover = true;
            const ut = nyttKryp('ulv', 0, 0, 1);
            pakkUt(pakkKryp(k), ut);
            expect(ut.verv).toBe(v);
            expect(ut.sover).toBe(true);
        }
    });
});
