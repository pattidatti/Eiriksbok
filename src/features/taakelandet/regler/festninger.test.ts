import { describe, expect, it } from 'vitest';
import {
    FESTNINGER,
    PORT,
    RINGER,
    RINGTID,
    dagnummer,
    erRyddet,
    fyllRing,
    iFestning,
    ringbo,
    tattIDag,
} from './festninger';
import { bakke, elvVed, landsdel, vannflate, veiVed } from './kart';
import {
    ARTER,
    STOKKLANG,
    VERV,
    erLeder,
    livFor,
    nedslag,
    nivaAv,
    nyttKryp,
    roter,
    ruller,
    sjefen,
    skad,
    stegKryp,
    tilpassSjef,
    treffesAv,
    varseltid,
    type Kryp,
    type Mal,
    type Treff,
} from './kryp';
import { sperretUte, utAvMurene, veienUte } from './murer';
import { nivaVed } from './nivaer';
import { Reirvakt, reirI } from './reir';
import { Stoffer } from './stoffer';
import { REIR, storleirVed } from './storleirer';
import { lagTilfeldig } from './tall';
import { pakkKryp, pakkUt } from '../nett/pakker';

const maal = (x: number, z: number): Mal => ({
    id: 0,
    x,
    z,
    r: 0.35,
    fart: 5,
    ute: false,
    skjult: false,
});
const steg = (l: Kryp[], mal: Mal[], s: number, underveis?: () => void) => {
    const hendt: Treff[] = [],
        r = lagTilfeldig(5),
        stoffer = new Stoffer(() => false);
    for (let t = 0; t < s; t += 0.05) {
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
                hendt
            );
        underveis?.();
    }
    return hendt;
};
const F = FESTNINGER[0];

describe('festningene', () => {
    it('står på tørr og flat grunn i riktig land, langt fra alt annet', () => {
        for (const f of FESTNINGER) {
            expect(landsdel(f.x, f.z)).toBe(f.land);
            expect(Math.abs(nivaVed(f.x, f.z) - f.niva)).toBeLessThanOrEqual(3);
            expect(veiVed(f.x, f.z).d).toBeGreaterThan(55);
            expect(elvVed(f.x, f.z).d).toBeGreaterThan(55);
            const h: number[] = [];
            for (const q of RINGER)
                for (let v = 0; v < 6.28; v += 0.3) {
                    const p = iFestning(f, v, q.r);
                    h.push(bakke(p.x, p.z));
                    expect(vannflate(p.x, p.z)).toBeLessThan(bakke(p.x, p.z));
                }
            expect(Math.max(...h) - Math.min(...h)).toBeLessThan(8);
            const i = Math.floor(f.x / REIR),
                j = Math.floor(f.z / REIR);
            for (let a = -2; a <= 2; a++)
                for (let b = -2; b <= 2; b++) {
                    const r = reirI(i + a, j + b, 9),
                        l = storleirVed(i + a * 5, j + b * 5);
                    if (r) expect(Math.hypot(r.x - f.x, r.z - f.z)).toBeGreaterThan(90);
                    if (l) expect(Math.hypot(l.x - f.x, l.z - f.z)).toBeGreaterThan(145);
                }
        }
    });
    it('har en åpen sti uten trær inn mot den ytterste porten', () => {
        for (const f of FESTNINGER) {
            for (let d = 0; d <= 72; d += 2) {
                const p = iFestning(f, RINGER[0].port, d);
                expect(erRyddet(p.x, p.z)).toBe(true);
            }
            const bak = iFestning(f, Math.PI, 60);
            expect(erRyddet(bak.x, bak.z)).toBe(false);
        }
    });
    it('har 25 til 35 fiender i tre ringer, og en sjef med eget navn', () => {
        for (const f of FESTNINGER) {
            const alle = RINGER.map((_, n) => fyllRing(f, n)),
                l = alle.flat(),
                sjef = l.filter(sjefen);
            expect(l.length).toBeGreaterThanOrEqual(25);
            expect(l.length).toBeLessThanOrEqual(35);
            expect(sjef).toEqual([alle[2][0]]);
            expect(nivaAv(sjef[0])).toBe(f.niva + 5);
            expect(sjef[0].maks).toBe(livFor(sjef[0]));
            expect(alle[1].filter(erLeder).length).toBe(1);
            for (const [n, r] of alle.entries())
                for (const k of r) {
                    expect(k.bo).toBe(ringbo(f, n));
                    const d = Math.hypot(k.x - f.x, k.z - f.z),
                        p = { x: k.x, z: k.z };
                    if (n) expect(d).toBeLessThan(RINGER[n].r);
                    if (n < 2) expect(d).toBeGreaterThan(RINGER[n + 1].r);
                    utAvMurene(p, ARTER[k.dyr].r);
                    expect(Math.hypot(p.x - k.x, p.z - k.z)).toBeLessThan(0.01);
                }
        }
    });
    it('har én vei inn: gjennom de tre portene, og den finner monstrene også', () => {
        // Fra langt utenfor på feil side og helt inn, og ut igjen.
        const ute = iFestning(F, Math.PI, 50),
            inne = iFestning(F, 1, 2),
            gaa = (fra: { x: number; z: number }, til: { x: number; z: number }) => {
                const p = { x: fra.x, z: fra.z },
                    porter = new Set<number>();
                for (let n = 0; n < 4000; n++) {
                    const m = veienUte(p.x, p.z, til.x, til.z),
                        d = Math.hypot(m.x - p.x, m.z - p.z);
                    if (Math.hypot(til.x - p.x, til.z - p.z) < 0.4) return porter.size;
                    const f = { ...p };
                    p.x += ((m.x - p.x) / d) * 0.15;
                    p.z += ((m.z - p.z) / d) * 0.15;
                    utAvMurene(p, 1.4);
                    RINGER.forEach((q, i) => {
                        const a = Math.hypot(f.x - F.x, f.z - F.z) < q.r,
                            b = Math.hypot(p.x - F.x, p.z - F.z) < q.r;
                        if (a === b) return;
                        const port = iFestning(F, q.port, q.r);
                        expect(Math.hypot(port.x - p.x, port.z - p.z)).toBeLessThan(PORT);
                        porter.add(i);
                    });
                }
                return -1;
            };
        expect(gaa(ute, inne)).toBe(3);
        expect(gaa(inne, ute)).toBe(3);
    });
    it('holder en tatt ring tom mens du er der, og fyller den igjen når du har vært borte', () => {
        const v = new Reirvakt();
        let l: Kryp[] = [],
            tatt = false;
        const gaa = (naa: number, d: number) =>
                v.steg(
                    naa,
                    [{ x: F.x + d, z: F.z }],
                    l,
                    () => 0,
                    (k) => l.push(k),
                    (b) => (l = l.filter((k) => !b.includes(k))),
                    () => tatt
                ),
            i = (n: number) => l.filter((k) => k.bo === ringbo(F, n)).length;
        gaa(0, 20);
        expect([i(0) > 9, i(1) > 7, i(2)]).toEqual([true, true, 5]);
        l = l.filter((k) => k.bo !== ringbo(F, 0));
        for (let t = 1; t < 3 * RINGTID; t += 100) gaa(t, 20);
        expect(i(0)).toBe(0);
        expect(i(1)).toBeGreaterThan(7);
        // Borte en liten stund går bra. Etter ti minutter er de tilbake.
        const t = 3 * RINGTID;
        gaa(t, 600);
        gaa(t + 60, 20);
        expect([i(0), i(1) > 7]).toEqual([0, true]);
        gaa(t + 100, 600);
        gaa(t + 100 + RINGTID + 60, 20);
        expect(i(0)).toBeGreaterThan(9);
        // Er sjefen slått i dag, er alt tomt til i morgen.
        l = [];
        tatt = true;
        gaa(9 * RINGTID, 20);
        gaa(12 * RINGTID, 20);
        expect(l.length).toBe(0);
        tatt = false;
        gaa(12 * RINGTID + 1, 20);
        expect(i(2)).toBe(5);
    });
    it('blir full igjen ved midnatt i Norge', () => {
        const for_ = Date.parse('2026-12-30T22:59:00Z'),
            etter = Date.parse('2026-12-30T23:01:00Z'),
            g = { [`festdag:${F.id}`]: dagnummer(for_) };
        expect(tattIDag(g, F, dagnummer(for_))).toBe(true);
        expect(tattIDag(g, F, dagnummer(etter))).toBe(false);
        expect(tattIDag({}, F)).toBe(false);
    });
});
describe('Barkekallen', () => {
    const sjef = () => {
        const k = fyllRing(F, 2)[0];
        k.sint = 30;
        return k;
    };
    it('bruker både røtter og stokk, og oftere når han er halvveis slått', () => {
        const slag = (halv: boolean) => {
            const k = sjef(),
                sett = { rot: 0, stokk: 0 },
                m = maal(F.x, F.z);
            let for_ = '';
            if (halv) k.liv = k.maks * 0.4;
            steg([k], [m], 24, () => {
                const na = k.t === 'varsel' ? (roter(k) ? 'rot' : ruller(k) ? 'stokk' : '') : '';
                if (na && na !== for_) sett[na as 'rot']++;
                for_ = na;
            });
            return sett;
        };
        const hel = slag(false),
            halv = slag(true);
        expect(hel.rot).toBeGreaterThan(0);
        expect(hel.stokk).toBeGreaterThan(0);
        expect(halv.rot + halv.stokk).toBeGreaterThan(hel.rot + hel.stokk);
    });
    it('gir deg tid til å komme deg unna begge', () => {
        const k = nyttKryp('troll', 0, 0, 1);
        k.r = 0;
        k.slag = 100 + 40;
        expect(nedslag(k)).toHaveLength(5);
        expect(treffesAv(k, 0, 10)).toBe(true);
        expect(treffesAv(k, 2.6, 10)).toBe(false);
        k.slag = 3;
        expect(treffesAv(k, 0, STOKKLANG - 1)).toBe(true);
        expect(treffesAv(k, 0, -3)).toBe(false);
        expect(treffesAv(k, 2, 8)).toBe(false);
        // Du går 5 meter i sekundet, og må høyst flytte deg et par.
        k.t = 'varsel';
        expect(varseltid(k)).toBeGreaterThan(1.2);
    });
    it('tåler mer når dere er flere, men aldri midt i kampen', () => {
        const k = fyllRing(F, 2)[0],
            maks = k.maks;
        tilpassSjef(k, 3);
        expect(k.maks).toBe(Math.round(maks * 1.7));
        k.t = 'jag';
        k.liv = 100;
        tilpassSjef(k, 1);
        expect([k.maks, k.liv]).toEqual([Math.round(maks * 1.7), 100]);
    });
    it('blir i hallen sin, og treffer ingen utenfor', () => {
        const k = sjef(),
            p = iFestning(F, RINGER[2].port, RINGER[2].r + 6),
            h = steg([k], [maal(p.x, p.z)], 12);
        expect(Math.hypot(k.x - F.x, k.z - F.z)).toBeLessThan(RINGER[2].r + 3);
        expect(h.length).toBeLessThan(40);
    });
    it('følger med over nettet, også med alt livet sitt', () => {
        const k = sjef(),
            ut = nyttKryp('ulv', 0, 0, 1);
        k.t = 'varsel';
        k.slag = 140;
        pakkUt(pakkKryp(k), ut);
        expect(ut.verv).toBe('barke');
        expect(ut.maks).toBe(k.maks);
        expect(roter(ut)).toBe(true);
        expect(VERV.length).toBeLessThanOrEqual(7);
        expect(skad(k, 10, F.x, F.z, 4, [])).toBe(10);
    });
});
