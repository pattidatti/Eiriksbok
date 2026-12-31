import { describe, expect, it } from 'vitest';
import {
    FESTNINGER,
    RINGTID,
    dagnummer,
    delVed,
    erRyddet,
    fyllRing,
    iFestning,
    rekkevidde,
    ringbo,
    salen,
    tattIDag,
    ytterporter,
} from './festninger';
import { BORGPLASSER, borgloft, fraPlan, planSperret, planUt } from './borgplan';
import { bakke, elvVed, gulv, landsdel, vannflate, veiVed } from './kart';
import {
    ARTER,
    SJEFER,
    STOKKLANG,
    STORSLAG,
    VERV,
    erLeder,
    livFor,
    nivaAv,
    nyttKryp,
    sjefen,
    skad,
    slagkode,
    soner,
    storslag,
    stegKryp,
    tilpassSjef,
    treffesAv,
    tryggeSoner,
    varseltid,
    type Kryp,
    type Mal,
    type Storslag,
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
            for (let d = 4; d <= rekkevidde(f) + 3; d += 9)
                for (let v = 0; v < 6.28; v += 0.3) {
                    const p = iFestning(f, v, d);
                    h.push(bakke(p.x, p.z));
                    expect(vannflate(p.x, p.z)).toBeLessThan(bakke(p.x, p.z));
                }
            // Under borgene med gulv og ramper er det helt flatt.
            expect(Math.max(...h) - Math.min(...h)).toBeLessThan(f.borg ? 0.3 : 8);
            for (const q of ytterporter(f))
                for (const d of [6, 14, 22, 30])
                    expect(
                        Math.abs(
                            bakke(q.x + Math.sin(q.r) * d, q.z + Math.cos(q.r) * d) -
                                bakke(q.x, q.z)
                        )
                    ).toBeLessThan(1 + d * 0.3);
            const i = Math.floor(f.x / REIR),
                j = Math.floor(f.z / REIR);
            for (let a = -2; a <= 2; a++)
                for (let b = -2; b <= 2; b++) {
                    const r = reirI(i + a, j + b, 9),
                        l = storleirVed(i + a * 5, j + b * 5);
                    if (r) expect(Math.hypot(r.x - f.x, r.z - f.z)).toBeGreaterThan(95);
                    if (l) expect(Math.hypot(l.x - f.x, l.z - f.z)).toBeGreaterThan(145);
                }
        }
    });
    it('har en åpen sti uten trær inn mot hver port ytterst', () => {
        for (const f of FESTNINGER)
            for (const q of ytterporter(f))
                for (let d = -8; d <= 32; d += 2)
                    expect(erRyddet(q.x + Math.sin(q.r) * d, q.z + Math.cos(q.r) * d)).toBe(true);
        const bak = iFestning(F, Math.PI, 60);
        expect(erRyddet(bak.x, bak.z)).toBe(false);
    });
    it('er fem ulike: hver har sin egen sjef, sine egne slag, sin egen grunnplan og sitt eget nivå', () => {
        const ulike = (l: unknown[]) => new Set(l.map((q) => JSON.stringify(q))).size;
        expect(FESTNINGER.length).toBe(5);
        expect(ulike(FESTNINGER.map((f) => f.land))).toBe(5);
        expect(ulike(FESTNINGER.map((f) => f.sjef))).toBe(5);
        expect(ulike(FESTNINGER.map((f) => [f.palisader, f.borg?.plan.porter]))).toBe(5);
        expect(FESTNINGER.filter((f) => f.borg).length).toBe(4);
        expect(ulike(FESTNINGER.map((f) => f.niva))).toBe(5);
        // To slag til hver av de fem, og to til hver av sjefene i historiene.
        expect(ulike(Object.values(SJEFER).flatMap((q) => q.slag))).toBe(
            2 * Object.keys(SJEFER).length
        );
        for (const f of FESTNINGER) expect(f.niva + 5).toBeLessThan(99);
    });
    it('har 25 til 35 fiender i tre ringer, og en sjef med eget navn', () => {
        for (const f of FESTNINGER) {
            const alle = f.deler.map((_, n) => fyllRing(f, n)),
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
                    const p = { x: k.x, z: k.z },
                        // Vaktene ytterst står utenfor porten.
                        inni = delVed(f, k.x, k.z);
                    expect([f.id, n, k.dyr, inni === n || (!n && inni < 0)]).toEqual([
                        f.id,
                        n,
                        k.dyr,
                        true,
                    ]);
                    utAvMurene(p, ARTER[k.dyr].r);
                    expect([f.id, n, k.dyr, Math.hypot(p.x - k.x, p.z - k.z) < 0.01]).toEqual([
                        f.id,
                        n,
                        k.dyr,
                        true,
                    ]);
                }
            // Det står en vakt ved hver port ytterst.
            for (const p of ytterporter(f)) {
                const q = { x: p.x + Math.sin(p.r) * 4, z: p.z + Math.cos(p.r) * 4 };
                expect(
                    alle[0].some((k) => k.verv === 'vakt' && Math.hypot(k.x - q.x, k.z - q.z) < 6)
                ).toBe(true);
            }
        }
    });
    it('har bare én vei inn, og den finner monstrene også', () => {
        for (const f of FESTNINGER) {
            const h = salen(f),
                R = rekkevidde(f),
                /** Går dit, og gir delene i den rekkefølgen den var i dem. */
                gaa = (
                    fra: { x: number; z: number },
                    til: { x: number; z: number },
                    rad: number
                ) => {
                    const p = { x: fra.x, z: fra.z },
                        deler: number[] = [];
                    for (let n = 0; n < 6000; n++) {
                        const m = veienUte(p.x, p.z, til.x, til.z),
                            d = Math.hypot(m.x - p.x, m.z - p.z) || 1,
                            naa = delVed(f, p.x, p.z);
                        if (!deler.includes(naa)) deler.push(naa);
                        if (Math.hypot(til.x - p.x, til.z - p.z) < 0.4) return deler.join();
                        p.x += ((m.x - p.x) / d) * 0.15;
                        p.z += ((m.z - p.z) / d) * 0.15;
                        utAvMurene(p, rad);
                    }
                    return `fast ${deler.join()} ${p.x - f.x} ${p.z - f.z}`;
                };
            // Fra langt utenfor på alle kanter og helt inn, og ut igjen. Trollene er bredest.
            for (const v of [0.6, 2, Math.PI, 4.8]) {
                const ute = iFestning(f, v, R + 12);
                expect([f.id, v, gaa(ute, h, 1.3)]).toEqual([f.id, v, '-1,0,1,2']);
                expect([f.id, v, gaa(h, ute, 0.6)]).toEqual([f.id, v, '2,1,0,-1']);
            }
            // Rett linje inn i salen er stengt fra alle kanter utenfor.
            for (let v = 0; v < 6.28; v += 0.1) {
                const p = iFestning(f, v, R + 6);
                expect(sperretUte(p.x, p.z, h.x, h.z)).toBe(true);
            }
        }
    });
    it('har gulv uten sprang der du går, og høye kanter bare der det er vegg', () => {
        for (const b of BORGPLASSER)
            for (let x = -b.plan.r; x < b.plan.r; x += 0.9)
                for (let z = -b.plan.r; z < b.plan.r; z += 0.9)
                    for (const [dx, dz] of [
                        [0.5, 0],
                        [0, 0.5],
                    ]) {
                        const sprang = Math.abs(b.plan.loft(x, z) - b.plan.loft(x + dx, z + dz));
                        if (sprang < 0.62) continue;
                        const [ux, uz] = planUt(b.plan, [x, z], 0.35);
                        expect([
                            b.id,
                            +x.toFixed(1),
                            +z.toFixed(1),
                            ux !== x || uz !== z || planSperret(b.plan, [x, z], [x + dx, z + dz]),
                        ]).toEqual([b.id, +x.toFixed(1), +z.toFixed(1), true]);
                    }
        const t = BORGPLASSER[3],
            topp = fraPlan(t, 0, 0);
        expect(borgloft(topp.x, topp.z)).toBe(22);
        expect(gulv(topp.x, topp.z) - bakke(topp.x, topp.z)).toBe(22);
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
const sjefI = (f: (typeof FESTNINGER)[0]) => {
    const k = fyllRing(f, 2)[0];
    k.sint = 30;
    return k;
};
describe.each(FESTNINGER.map((f) => [SJEFER[f.sjef].navn, f] as const))('%s', (_, f) => {
    it('bruker begge slagene sine, og oftere når han er halvveis slått', () => {
        const slag = (halv: boolean) => {
            const k = sjefI(f),
                sett: Partial<Record<Storslag, number>> = {};
            let sist: Storslag | undefined;
            if (halv) k.liv = k.maks * 0.4;
            steg([k], [maal(salen(f).x, salen(f).z)], 26, () => {
                const na = k.t === 'varsel' ? storslag(k)?.navn : undefined;
                if (na && na !== sist) sett[na] = (sett[na] ?? 0) + 1;
                sist = na;
            });
            return sett;
        };
        const hel = slag(false),
            halv = slag(true),
            sum = (q: object) => Object.values(q).reduce((a, b) => a + b, 0);
        expect(Object.keys(hel).sort()).toEqual([...SJEFER[f.sjef].slag].sort());
        expect(sum(halv)).toBeGreaterThan(sum(hel));
    });
    it('har alltid et trygt sted du rekker fram til, uansett hvor i hallen du står', () => {
        const h = salen(f);
        for (const navn of SJEFER[f.sjef].slag)
            for (let d = 1.6; d < 14; d += 1.4)
                for (let v = 0; v < 6.28; v += 0.4) {
                    const k = sjefI(f),
                        x = k.x + Math.sin(v) * d,
                        z = k.z + Math.cos(v) * d,
                        iHallen = (a: number, b: number) =>
                            Math.hypot(a - h.x, b - h.z) < h.r - 0.7;
                    if (!iHallen(x, z)) continue;
                    k.r = v;
                    k.slag = slagkode(navn, d);
                    k.t = 'varsel';
                    // Du ser det etter et halvt sekund, og løper fem meter i sekundet. I tillegg kan du rulle.
                    const rekker = (varseltid(k) - 0.5) * 5 + 2.5;
                    let fri = false;
                    for (let a = 0; a < 6.28 && !fri; a += 0.2)
                        for (let q = 0; q <= rekker && !fri; q += 0.5) {
                            const px = x + Math.sin(a) * q,
                                pz = z + Math.cos(a) * q;
                            fri = iHallen(px, pz) && !treffesAv(k, px, pz, 0.35);
                        }
                    expect([navn, +d.toFixed(1), +v.toFixed(1), fri]).toEqual([
                        navn,
                        +d.toFixed(1),
                        +v.toFixed(1),
                        true,
                    ]);
                }
    });
    it('treffer den som blir stående', () => {
        for (const navn of SJEFER[f.sjef].slag) {
            const k = sjefI(f),
                m = maal(k.x, k.z);
            m.x = k.x + Math.sin(k.r) * 6;
            m.z = k.z + Math.cos(k.r) * 6;
            k.t = 'varsel';
            k.slag = slagkode(navn, 6);
            k.tid = varseltid(k);
            const h = steg([k], [m], varseltid(k) + 0.3).filter((q) => q.slag === 'treff');
            expect([navn, h.length]).toEqual([navn, 1]);
            expect(h[0]).toMatchObject({ kast: STORSLAG[navn].kast });
        }
    });
    it('blir i hallen sin', () => {
        const k = sjefI(f),
            q = salen(f),
            p = { x: q.x + Math.sin(q.dor) * (q.r + 6), z: q.z + Math.cos(q.dor) * (q.r + 6) };
        steg([k], [maal(p.x, p.z)], 12);
        expect(Math.hypot(k.x - q.x, k.z - q.z)).toBeLessThan(q.r + 3);
    });
    it('følger med over nettet, også med alt livet sitt, og lar seg ikke dytte eller skremme', () => {
        const k = sjefI(f),
            ut = nyttKryp('ulv', 0, 0, 1);
        k.t = 'varsel';
        k.slag = slagkode(SJEFER[f.sjef].slag[0], 7);
        pakkUt(pakkKryp(k), ut);
        expect(ut.verv).toBe(f.sjef);
        expect(ut.maks).toBe(k.maks);
        expect(storslag(ut)).toEqual(storslag(k));
        expect(skad(k, 10, k.x + 3, k.z, 9, [])).toBe(10);
        expect(k.t).toBe('varsel');
        expect(Math.hypot(k.vx, k.vz)).toBeLessThan(2);
        expect(VERV.length).toBeLessThanOrEqual(15);
    });
    it('tåler mer når dere er flere, men aldri midt i kampen', () => {
        const k = fyllRing(f, 2)[0],
            maks = k.maks;
        tilpassSjef(k, 3);
        expect(k.maks).toBe(Math.round(maks * 1.7));
        k.t = 'jag';
        k.liv = 100;
        tilpassSjef(k, 1);
        expect([k.maks, k.liv]).toEqual([Math.round(maks * 1.7), 100]);
    });
});
describe('de store slagene', () => {
    const lader = (navn: Storslag, d = 10) => {
        const k = nyttKryp('troll', 0, 0, 1);
        k.slag = slagkode(navn, d);
        return k;
    };
    it('treffer der formene ligger, og ingen andre steder', () => {
        const rot = lader('rot');
        expect(soner(rot)).toHaveLength(5);
        expect(treffesAv(rot, 0, 10)).toBe(true);
        expect(treffesAv(rot, 2.6, 10)).toBe(false);
        const stokk = lader('stokk');
        expect(treffesAv(stokk, 0, STOKKLANG - 1)).toBe(true);
        expect(treffesAv(stokk, 0, -3)).toBe(false);
        expect(treffesAv(stokk, 2, 8)).toBe(false);
        // Ankeret går over hodet på den som står tett inntil.
        const anker = lader('anker');
        expect([2, 8, 13].map((d) => treffesAv(anker, d, 0))).toEqual([false, true, false]);
        // Mellom de to bølgene til Anders er det tørt, og kulpene kan du gå rundt.
        const flom = lader('flom');
        expect([0, 3.4, -3.4, 7].map((x) => treffesAv(flom, x, 9))).toEqual([
            false,
            true,
            true,
            false,
        ]);
        const kulper = lader('kulper');
        expect(treffesAv(kulper, 0, 7)).toBe(true);
        expect(treffesAv(kulper, 4, 7)).toBe(false);
        // I mørket er du bare trygg i de tre lyse flekkene.
        const skjul = lader('skjul');
        expect(tryggeSoner(skjul)).toHaveLength(3);
        for (const q of tryggeSoner(skjul)) expect(treffesAv(skjul, q.x, q.z)).toBe(false);
        expect(treffesAv(skjul, 0, 14)).toBe(true);
    });
    it('lar Fimbulven lande der ringen lå', () => {
        const k = sjefI(FESTNINGER[2]);
        k.t = 'varsel';
        k.slag = slagkode('sprang', 8);
        k.tid = varseltid(k);
        const [q] = soner(k);
        steg([k], [maal(k.x + 60, k.z)], varseltid(k) + 0.05);
        expect(Math.hypot(k.x - q.x, k.z - q.z)).toBeLessThan(1);
    });
});
