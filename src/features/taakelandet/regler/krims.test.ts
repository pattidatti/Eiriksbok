import { describe, expect, it } from 'vitest';
import { beboere, inne, kolliderI, lagHule, romVed, seerI } from './hule';
import { KRIMSHULA, huletall } from './huler';
import {
    ERTER,
    FREMMEDE,
    HULLET,
    KLOKKER,
    KONGEN,
    KURVEN,
    LUNTESTART,
    NISJER,
    OYNE,
    ROM,
    RULL,
    RUNDER,
    SIER,
    SPEIL,
    TONNER,
    TRINN,
    aapnePorter,
    huskPort,
    kanBegynne,
    lysveien,
    melodien,
    spilte,
    truffetAvStein,
    videre,
} from './krims';
import {
    STUP,
    harGryta,
    kongenRoper,
    saarbar,
    skad,
    stegKryp,
    type Kryp,
    type Omgivelse,
    type Treff,
} from './kryp';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';

const hula = (dag = 20820) => lagHule(huletall(KRIMSHULA, dag));
/** Alle rutene du kan gå til fra `fra`, med portene slik de er. */
const naar = (h: ReturnType<typeof hula>, fra: { x: number; z: number }) => {
    const sett = new Set<string>(),
        ko: [number, number][] = [[Math.round(fra.x), Math.round(fra.z)]];
    sett.add(ko[0].join());
    while (ko.length) {
        const [x, z] = ko.pop()!;
        for (const [a, b] of [
            [x + 1, z],
            [x - 1, z],
            [x, z + 1],
            [x, z - 1],
        ] as [number, number][]) {
            const n = `${a},${b}`,
                p = { x: a, z: b };
            if (sett.has(n) || inne(h, a, b) > -0.35 || !seerI(h, x, z, a, b)) continue;
            kolliderI(h, p, 0.35);
            if (Math.hypot(p.x - a, p.z - b) > 0.9) continue;
            sett.add(n);
            ko.push([a, b]);
        }
    }
    return (p: { x: number; z: number }) =>
        [0, 1, -1].some((a) =>
            [0, 1, -1].some((b) => sett.has(`${Math.round(p.x) + a},${Math.round(p.z) + b}`))
        );
};

describe('hula til Kong Krimskrams', () => {
    it('stopper deg ved hver port, og slipper deg videre når den åpnes', () => {
        const h = hula(),
            rom = (i: number) => h.rom.find((q) => q.i === i)!,
            rekke: [number, number, number][] = [
                // Port, siste rommet du når før den, og det neste.
                [ROM.klokker, 2, 3],
                [ROM.bakhold, 3, 4],
                [ROM.speil, 4, 5],
                [ROM.lunta, 6, 7],
            ];
        for (const [id, her, neste] of rekke) {
            let n = naar(h, rom(1));
            expect(n(rom(her)), `rom ${her}`).toBe(true);
            expect(n(rom(neste)), `rom ${neste}`).toBe(false);
            h.porter.find((p) => p.id === id)!.aapen = true;
            n = naar(h, rom(1));
            expect(n(rom(neste)), `rom ${neste} etter porten`).toBe(true);
        }
        expect(naar(h, rom(1))(rom(104))).toBe(false);
        h.porter.find((p) => p.id === 104)!.aapen = true;
        expect(naar(h, rom(1))(rom(104))).toBe(true);
    });
    it('har plass rundt alt du skal bruke, hver dag', () => {
        for (let dag = 20816; dag < 20828; dag++) {
            const h = hula(dag);
            for (const p of [...KLOKKER, ...SPEIL, ...NISJER, KURVEN, LUNTESTART, TONNER, HULLET])
                expect(inne(h, p.x, p.z), `${p.x} ${p.z}`).toBeLessThan(-0.9);
            expect(h.skatter.some((s) => s.id === 'k104')).toBe(true);
            expect(h.skatter.some((s) => s.id === `k${ROM.bakhold}`)).toBe(true);
            // Ingen av dem du skal slåss med, står i et rom med en gåte om lyd eller lys.
            for (const k of beboere(h)) expect([3, 5, 6, 7]).toContain(romVed(h, k.hx, k.hz).i);
        }
    });
    it('har en ny melodi hver dag, der alle klokkene er med', () => {
        const alle = new Set<string>();
        for (let d = 0; d < 30; d++) {
            const m = melodien(huletall(KRIMSHULA, d));
            expect([...m].sort()).toEqual([0, 1, 2, 3]);
            expect(m.length).toBeGreaterThanOrEqual(Math.max(...RUNDER));
            alle.add(m.join());
        }
        expect(alle.size).toBeGreaterThan(8);
        expect(spilte([2, 0, 1, 3], 0, [2])).toBeNull();
        expect(spilte([2, 0, 1, 3], 0, [2, 0])).toBe('riktig');
        expect(spilte([2, 0, 1, 3], 1, [2, 1])).toBe('feil');
    });
    it('har én vei for lyset til porten, og en hemmelig til skattkammeret', () => {
        const vegg = () => 12,
            losninger: Record<number, string[]> = {};
        for (let a = 0; a < 8; a++)
            for (let b = 0; b < 8; b++)
                for (let c = 0; c < 8; c++) {
                    const { oye } = lysveien([a, b, c], vegg);
                    if (oye >= 0) (losninger[OYNE[oye].port] ??= []).push([a, b, c].join());
                }
        expect(
            lysveien(
                SPEIL.map((s) => s.vei),
                vegg
            ).oye
        ).toBe(-1);
        expect(losninger[ROM.speil].length).toBeGreaterThan(0);
        expect(losninger[104].length).toBeGreaterThan(0);
        // Alle tre statuene må være med på veien til porten.
        for (const l of losninger[ROM.speil]) {
            const v = l.split(',').map(Number);
            expect(lysveien(v, vegg).punkter).toHaveLength(4);
        }
    });
    it('gir deg ly for steinene i nisjene, men ikke midt i gangen', () => {
        for (const n of NISJER) expect(truffetAvStein(n.z, n)).toBe(false);
        expect(truffetAvStein(-50, { x: RULL.x, z: -50 })).toBe(true);
        // Du rekker fra den ene nisjen til den neste mellom to steiner.
        for (let i = 1; i < NISJER.length; i++)
            expect(
                Math.hypot(NISJER[i].x - NISJER[i - 1].x, NISJER[i].z - NISJER[i - 1].z) / 6
            ).toBeLessThan(RULL.hvert);
    });
    it('slipper deg inn i hver nisje, hver dag', () => {
        const feil: string[] = [];
        for (let dag = 0; dag < 1000; dag++) {
            const h = hula(dag);
            NISJER.forEach((n, i) => {
                // Rett sidelengs fra midten av gangen, i små skritt.
                const p = { x: RULL.x, z: n.z };
                for (let k = 0; k < 60; k++) {
                    p.x += Math.sign(n.x - RULL.x) * 0.1;
                    kolliderI(h, p, 0.35);
                }
                if (truffetAvStein(p.z, p) || Math.abs(p.x - RULL.x) < 3.5)
                    feil.push(`dag ${dag}, nisje ${i}: ${p.x.toFixed(2)}`);
            });
        }
        expect(feil).toEqual([]);
    }, 200_000);
    it('har ei lunte som bare brenner helt fram når hullet er fylt', () => {
        const brenn = (fyll: boolean) => {
            const h = hula(),
                st = new Stoffer(() => false);
            for (const [x, z, d] of h.olje) st.dam(x, z, d, 'olje');
            if (fyll) st.olje(HULLET.x, HULLET.z);
            st.ild(LUNTESTART.x, LUNTESTART.z);
            for (let t = 0; t < 25; t += 0.05) {
                st.steg(0.05);
                if ((st.rute(TONNER.x, TONNER.z)?.ild ?? 0) > 0) return true;
            }
            return false;
        };
        expect(brenn(false)).toBe(false);
        expect(brenn(true)).toBe(true);
    });
    it('husker portene du har åpnet i dag', () => {
        const s = { gjort: {} as Record<string, number> };
        huskPort(s, 30001, ROM.klokker);
        huskPort(s, 30001, 104);
        expect(aapnePorter(s, 30001)).toEqual([ROM.klokker, 104]);
        expect(aapnePorter(s, 30002)).toEqual([]);
    });
});

describe('Kong Krimskrams', () => {
    const kongen = () => {
        const h = hula(),
            k = beboere(h).find((q) => q.dyr === 'kjempe')!;
        for (const p of h.porter) p.aapen = true;
        return { h, k };
    };
    const steg = (
        h: ReturnType<typeof hula>,
        k: Kryp,
        jeg: { x: number; z: number },
        sek: number
    ) => {
        const hendt: Treff[] = [],
            o: Omgivelse = {
                stoffer: new Stoffer(() => false),
                mal: [{ id: 0, ...jeg, r: 0.35, ute: false, skjult: false, fart: 0 }],
                r: lagTilfeldig(4),
                kolliderer: (p, r) => kolliderI(h, p, r),
                lengst: 70,
            };
        for (let t = 0; t < sek && !hendt.some((q) => q.slag === 'svimmel'); t += 1 / 60) {
            stegKryp(k, 1 / 60, o, hendt);
        }
        return hendt;
    };
    it('løper i veggen når du flytter deg, og da tåler han lite', () => {
        const { h, k } = kongen(),
            jeg = { x: k.x + 11, z: k.z },
            hendt: Treff[] = [];
        // Du står stille til han tar sats, og så går du til siden.
        for (let i = 0; i < 40 && !hendt.some((q) => q.slag === 'svimmel'); i++) {
            if (k.t === 'slag' && k.slag === 2) jeg.z = k.z + 6;
            hendt.push(...steg(h, k, jeg, 0.25));
        }
        expect(hendt.some((q) => q.slag === 'svimmel')).toBe(true);
        expect(k.t).toBe('nede');
        expect(k.tid).toBeGreaterThan(STUP.svimmel - 0.5);
        expect(saarbar(k)).toBe(2);
    });
    it('tar fart og løper et godt stykke før veggen stopper ham', () => {
        const { h, k } = kongen(),
            jeg = { x: k.x + 11, z: k.z };
        for (let i = 0; i < 900 && !(k.t === 'slag' && k.slag === 2); i++) steg(h, k, jeg, 1 / 60);
        expect(k.slag).toBe(2);
        const fra = { x: k.x, z: k.z };
        jeg.z += 6;
        steg(h, k, jeg, STUP.tid);
        expect(Math.hypot(k.x - fra.x, k.z - fra.z)).toBeGreaterThan(5);
    });
    it('tåler mer så lenge han har gryta på hodet', () => {
        const { k } = kongen();
        k.t = 'jag';
        expect(harGryta(k)).toBe(true);
        expect(skad(k, 20, k.x + 1, k.z, 4, [])).toBe(10);
        k.liv = k.maks * 0.5;
        expect(skad(k, 20, k.x + 1, k.z, 4, [])).toBe(20);
    });
    it('roper på hjelp to ganger, og aldri mer', () => {
        const { h, k } = kongen(),
            l = [k];
        expect(kongenRoper(l)).toHaveLength(0);
        k.liv = k.maks * 0.6;
        const nye = kongenRoper(l);
        expect(nye).toHaveLength(2);
        for (const t of nye) expect(inne(h, t.x, t.z)).toBeLessThan(-0.6);
        expect(kongenRoper(l)).toHaveLength(0);
        k.liv = k.maks * 0.2;
        expect(kongenRoper(l)).toHaveLength(2);
        expect(kongenRoper(l)).toHaveLength(0);
    });
});

describe('historien om tyven', () => {
    it('begynner når du har det første sverdet, og går bare framover', () => {
        const s = { gjort: { iland: 1 } as Record<string, number> };
        expect(kanBegynne(s)).toBe(false);
        // Sverdet er ikke nok: Rolf venter til du har hjulpet Sigrun.
        s.gjort['lagd:sverd1'] = 1;
        expect(kanBegynne(s)).toBe(false);
        s.gjort['prove:vaktsjef1'] = 1;
        expect(kanBegynne(s)).toBe(true);
        expect(kanBegynne({ gjort: { 'prove:vaktsjef1': 1 } })).toBe(false);
        expect(videre(s, TRINN.spor)).toBe(true);
        expect(kanBegynne(s)).toBe(false);
        videre(s, TRINN.hule);
        expect(videre(s, TRINN.finn)).toBe(false);
        expect(s.gjort.krims).toBe(TRINN.hule);
    });
    it('har korte replikker', () => {
        const alle = [
            ...Object.values(SIER).flatMap((v) =>
                typeof v === 'string'
                    ? [v]
                    : (v as (string | [string, string])[]).map((q) =>
                          typeof q === 'string' ? q : q[1]
                      )
            ),
            ...ERTER,
            ...FREMMEDE.flatMap((f) => [...f.prat, f.nei]),
            ...Object.values(KONGEN).flat(),
        ];
        expect(alle.length).toBeGreaterThan(30);
        for (const t of alle) expect(t.split(' ').length, t).toBeLessThanOrEqual(10);
    });
});

describe('haugene i hula', () => {
    it('stopper både deg og kongen, men sperrer aldri veien innover', () => {
        for (let dag = 20820; dag < 20850; dag++) {
            const h = hula(dag);
            expect(h.hauger.length).toBeGreaterThan(8);
            for (const q of h.hauger) {
                const p = { x: q.x + 0.1, z: q.z };
                kolliderI(h, p, 0.4);
                expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeGreaterThan(q.r * 0.6);
                // Ingen haug i døra til en gang.
                for (const d of h.porter)
                    expect(Math.hypot(d.x - q.x, d.z - q.z)).toBeGreaterThan(q.r + 1.6);
            }
        }
    });
    it('kan kvele ilden uten at oljen tenner den igjen', () => {
        const st = new Stoffer(() => false);
        for (let i = 0; i < 6; i++) st.dam(i, 0, 0.95, 'olje');
        st.ild(0, 0, 1.3);
        for (let i = 0; i < 60; i++) st.steg(0.1);
        expect(st.rute(4, 0)!.ild).toBeGreaterThan(0);
        for (let i = 0; i < 6; i++) st.kvel(i, 0, 2.6);
        for (let i = 0; i < 40; i++) st.steg(0.1);
        for (let i = 0; i < 6; i++) expect(st.rute(i, 0)!.ild).toBe(0);
    });
});
