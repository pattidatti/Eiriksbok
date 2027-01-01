import { describe, expect, it, vi } from 'vitest';
import {
    ARTER,
    nyttKryp,
    skad,
    stegKryp,
    type Dyr,
    type Kryp,
    type Mal,
    type Omgivelse,
    type Treff,
} from './regler/kryp';
import { Reirvakt, reirI, reirvend } from './regler/reir';
import { nyeste } from './lagring';
import { nyKamp, nySpiller } from './regler/spiller';
import { STED, bakke, hoyde, linjene, vannflate } from './regler/kart';
import { RUTE, lagRute } from './regler/natur';
import {
    ANTALLROM,
    beboere,
    gulvI,
    inne,
    kolliderI,
    lagHule,
    romVed,
    seerI,
    veienI,
} from './regler/hule';
import {
    HANDEL,
    leirenForDeg,
    nyVerden,
    prisPaa,
    solgtTil,
    stegVerden,
    startVerden,
    taTilbake,
    veiene,
    type Verden,
} from './regler/verden';
import { PAR, Stoffer } from './regler/stoffer';
import { lagTilfeldig } from './regler/tall';
import {
    antall,
    kampnivaFor,
    kampxpFor,
    KRUKKER,
    lag,
    legg,
    livAv,
    MAKSSEKK,
    nivaFor,
    nullXp,
    OPPSKRIFTER,
    plassTil,
    raadTilSekk,
    SEKKENE,
    SEKKSALG,
    skadeAv,
    slaatteFor,
    ta,
    TING,
    tomSekk,
    TOMT,
    vernAv,
    xpFor,
} from './regler/ting';

// Mange tusen steg i hver prøve. På en travel maskin tar det mer enn de fem sekundene som er vanlig.
vi.setConfig({ testTimeout: 60_000 });

const stein = () => new Stoffer(() => false);
const gaa = (s: Stoffer, tid: number) => {
    for (let t = 0; t < tid; t += 0.1) s.steg(0.1);
};
const verden = (s: Stoffer, mal: Mal[] = []): Omgivelse => ({
    stoffer: s,
    mal,
    r: lagTilfeldig(5),
    kolliderer: () => {},
    lengst: 40,
});
const kjor = (k: Kryp, o: Omgivelse, tid: number, stopp?: (h: Treff[]) => boolean) => {
    const alt: Treff[] = [];
    for (let t = 0; t < tid; t += 1 / 30) {
        const h: Treff[] = [];
        o.stoffer.steg(1 / 30);
        stegKryp(k, 1 / 30, o, h);
        alt.push(...h);
        if (stopp?.(h)) break;
    }
    return alt;
};
const elev = (x: number, z: number): Mal => ({ id: 1, x, z, r: 0.35, ute: false, skjult: false });

describe('kartet', () => {
    it('har alle steder på land, og veiene går aldri under vann uten bru', () => {
        for (const s of STED) expect(hoyde(s.x, s.z), s.navn).toBeGreaterThan(1);
        for (const v of linjene().veier)
            for (let i = 0; i < v.x.length; i += 6) expect(v.h[i]).toBeGreaterThan(0.5);
    });
    it('gir samme bakke hver gang, og byen er flat nok til å gå i', () => {
        expect(bakke(31.4, -12)).toBe(bakke(31.4, -12));
        for (let a = 0; a < 6; a += 0.7)
            expect(Math.abs(bakke(Math.cos(a) * 50, Math.sin(a) * 50) - bakke(0, 0))).toBeLessThan(
                1.2
            );
        expect(vannflate(0, 0)).toBeLessThan(bakke(0, 0));
    });
    it('legger ut like mange trær hver gang, og ingen i byen', () => {
        expect(lagRute(4, 7)).toEqual(lagRute(4, 7));
        for (const t of [...lagRute(0, 0), ...lagRute(-1, -1)])
            expect(Math.hypot(t.x, t.z)).toBeGreaterThan(65);
    });
    it('legger alt inni ruta si, så du når det fra alle sider', () => {
        for (let i = -8; i <= 8; i++)
            for (let j = -8; j <= 8; j++)
                for (const t of lagRute(i, j))
                    expect([Math.floor(t.x / RUTE), Math.floor(t.z / RUTE)], t.id).toEqual([i, j]);
    });
});

describe('sekken', () => {
    it('begynner som fire lommer med plass til ti av hver ting', () => {
        const s = tomSekk();
        expect(s.length).toBe(4);
        expect(plassTil(s, 'tre')).toBe(40);
        expect(legg(s, 'tre', 45)).toBe(5);
        expect(s.every((p) => p?.n === 10)).toBe(true);
    });
    it('sier fra om det som ikke fikk plass', () => {
        const s = tomSekk(16);
        expect(legg(s, 'leire', 640)).toBe(0);
        expect(s.every((p) => p?.n === 40)).toBe(true);
        expect(legg(s, 'tre', 2)).toBe(2);
        expect(ta(s, 'leire', 7)).toBe(true);
        expect(antall(s, 'leire')).toBe(633);
        expect(ta(s, 'jern', 1)).toBe(false);
    });
    it('mister ingenting hvis det du lager ikke får plass', () => {
        const s = tomSekk(16);
        legg(s, 'leire', 600);
        legg(s, 'tre', 5);
        const op = OPPSKRIFTER.find((o) => o.id === 'krukke')!;
        expect(lag(s, op)).toBe(false);
        expect(antall(s, 'leire')).toBe(600);
        ta(s, 'leire', 40);
        expect(lag(s, op)).toBe(true);
        expect(antall(s, 'krukke')).toBe(3);
    });
    it('bruker sekken først og banken etterpå når du lager noe i byen', () => {
        const s = tomSekk(),
            bank = tomSekk(40),
            op = OPPSKRIFTER.find((o) => o.id === 'krukke')!,
            trengs = op.inn.find(([t]) => t === 'leire')![1];
        legg(s, 'leire', 1);
        legg(bank, 'leire', trengs);
        legg(bank, 'tre', 1);
        expect(lag(s, op)).toBe(false);
        expect(lag(s, op, bank)).toBe(true);
        expect(antall(s, 'leire')).toBe(0);
        expect(antall(bank, 'leire')).toBe(1);
        expect(antall(bank, 'tre')).toBe(0);
        // Full sekk: da skal ikke banken miste noe.
        const full = tomSekk();
        legg(full, 'stein', 999);
        legg(bank, 'leire', trengs);
        legg(bank, 'tre', 1);
        expect(lag(full, op, bank)).toBe(false);
        expect(antall(bank, 'tre')).toBe(1);
    });
    it('selger den største sekken du har råd til, og aldri en du alt har', () => {
        expect(raadTilSekk(tomSekk(10), 89)).toBeNull();
        expect(raadTilSekk(tomSekk(10), 90)?.plasser).toBe(16);
        expect(raadTilSekk(tomSekk(10), 550)?.plasser).toBe(MAKSSEKK);
        expect(raadTilSekk(tomSekk(20), 549)).toBeNull();
        expect(raadTilSekk(tomSekk(MAKSSEKK), 9999)).toBeNull();
        // Den som syr selv, får de samme sekkene.
        const sydd = OPPSKRIFTER.flatMap((o) =>
            'sekk' in o.ut ? [SEKKENE[o.ut.sekk].plasser] : []
        );
        // Den aller første må du flette selv.
        expect(SEKKSALG.map((q) => q.plasser)).toEqual(sydd.slice(1));
    });
    it('gir alltid mer verdi å lage noe enn å selge råvarene', () => {
        for (const o of OPPSKRIFTER)
            if ('ting' in o.ut)
                expect(TING[o.ut.ting].pris * o.ut.n, o.id).toBeGreaterThan(
                    o.inn.reduce((a, [t, n]) => a + TING[t].pris * n, 0)
                );
    });
});

describe('nivåene', () => {
    it('går fram og tilbake uten feil', () => {
        for (let n = 1; n <= 99; n++) expect(nivaFor(xpFor(n))).toBe(n);
        expect(nivaFor(1e12)).toBe(99);
    });
    it('gir ørlite mer skade, liv og vern for hvert kampnivå, alltid like mye', () => {
        for (let n = 2; n <= 99; n++) {
            expect(skadeAv(1, n) - skadeAv(1, n - 1)).toBeCloseTo(skadeAv(1, 1) * 0.01);
            expect(livAv(n) - livAv(n - 1)).toBe(2);
            expect(vernAv(TOMT, n) - vernAv(TOMT, n - 1)).toBe(1);
        }
    });
    it('har en egen stige for Slåss som går fram og tilbake uten feil', () => {
        for (let n = 1; n <= 99; n++) {
            expect(kampnivaFor(kampxpFor(n))).toBe(n);
            if (n > 1) expect(kampnivaFor(kampxpFor(n) - 1)).toBe(n - 1);
        }
        expect(kampnivaFor(1e12)).toBe(99);
    });
    it('tar minst 300 timer til toppen med 120 slåtte i timen, men de første nivåene kommer fort', () => {
        const timer = (til: number) => {
            let n = 0;
            for (let i = 1; i < til; i++) n += slaatteFor(i);
            return n / 120;
        };
        expect(timer(99)).toBeGreaterThan(300);
        // Eirik ville ha 70 % mer XP per nivå.
        expect(timer(10)).toBeLessThan(5);
        // Ikke noe enkelt nivå er en hel jobb.
        expect(slaatteFor(98) / 120).toBeLessThan(14);
    });
    it('flytter dem som hadde den forrige stigen, uten at de mister nivået', () => {
        // Nivå 6 på den forrige stigen begynte på 1690.
        const s = { xp: { ...nullXp(), slaas: 1690 }, gjort: { kampxp: 1 } };
        nyKamp(s);
        expect(s.xp.slaas).toBe(kampxpFor(6));
        nyKamp(s);
        expect(s.xp.slaas).toBe(kampxpFor(6));
    });
    it('lar den som spilte før stigen ble 70 % seigere, stå på samme nivå', () => {
        // Nivå 2 begynte på 60, og 170 av 200 på vei til nivå 3 var 230.
        const s = { xp: { ...nullXp(), slaas: 230, naerkamp: 230 }, gjort: { kampxp: 2, seig: 1 } };
        nyKamp(s);
        expect(kampnivaFor(s.xp.slaas)).toBe(2);
        expect(kampnivaFor(s.xp.naerkamp)).toBe(2);
        const del = (s.xp.slaas - kampxpFor(2)) / (kampxpFor(3) - kampxpFor(2));
        expect(del).toBeCloseTo(0.85, 1);
    });
    it('lar den som spilte før, beholde nivået sitt', () => {
        for (const xp of [0, 10, 340, 2000, 6776, 5e6]) {
            const s = { xp: { ...nullXp(), slaas: xp }, gjort: {} };
            nyKamp(s);
            expect(kampnivaFor(s.xp.slaas)).toBe(nivaFor(xp));
            const for_ = s.xp.slaas;
            nyKamp(s);
            expect(s.xp.slaas).toBe(for_);
        }
    });
});

describe('krukkene virker på hverandre', () => {
    it('har en regel for alle femten par', () => {
        const par = new Set(PAR.map(([a, b]) => [a, b].sort().join()));
        expect(par.size).toBe(15);
        for (const a of KRUKKER)
            for (const b of KRUKKER) if (a < b) expect(par.has([a, b].join()), a + b).toBe(true);
    });
    it('ild sprer seg i olje og varer lenger der', () => {
        const s = stein();
        s.olje(0, 0);
        s.olje(4, 0);
        s.ild(-2, 0, 0.8);
        gaa(s, 2.5);
        expect(s.rute(4.5, 0.5)!.ild).toBeGreaterThan(0);
        const t = stein();
        t.ild(0, 0);
        gaa(t, 4);
        expect(t.ruter.size).toBe(0);
    });
    it('ild smelter is til vann, og vann fryser igjen', () => {
        const s = stein();
        s.is(0, 0);
        s.ild(0, 0);
        expect(s.rute(0, 0)!.vann).toBeGreaterThan(0);
        expect(s.rute(0, 0)!.ild).toBe(0);
        s.is(0, 0, 0.8);
        expect(
            [...s.ruter.values()].filter((r) => r.is > 0 && Math.hypot(r.x, r.z) > 1.2).length
        ).toBeGreaterThan(0);
    });
    it('is oppå olje holder lenger', () => {
        const s = stein();
        s.olje(0, 0);
        s.is(0, 0);
        s.is(20, 0);
        gaa(s, 16);
        expect(s.rute(0, 0)!.is).toBeGreaterThan(0);
        expect(s.rute(20, 0)).toBeUndefined();
    });
    it('røyk i olje blir til sot, og ild løfter røyken bort', () => {
        const s = stein();
        s.olje(0, 0, 3.4);
        s.royk(0, 0);
        s.royk(20, 0);
        gaa(s, 12);
        expect(s.rute(0, 0)!.royk).toBeGreaterThan(0);
        expect(s.rute(20, 0)).toBeUndefined();
        s.ild(0, 0);
        gaa(s, 3);
        expect(s.rute(0, 0)?.royk ?? 0).toBe(0);
    });
    it('tau brenner som en lunte bort til oljen', () => {
        const s = stein();
        s.leggTau(0, 0.5, 9, 0.5);
        s.olje(9.5, 0.5, 1.2);
        s.ild(0, 0.5, 0.8);
        gaa(s, 2);
        expect([...s.ruter.values()].some((r) => r.x >= 8 && r.ild > 0)).toBe(true);
    });
    it('gressbrann dør ut av seg selv', () => {
        const s = new Stoffer(() => true);
        s.ild(0, 0);
        gaa(s, 40);
        const svidd = [...s.ruter.values()];
        expect(svidd.every((r) => r.ild <= 0)).toBe(true);
        expect(Math.max(...svidd.map((r) => Math.hypot(r.x, r.z)))).toBeLessThan(9);
    });
});

describe('monstrene', () => {
    it('ulven varsler før den biter, så du rekker å rulle', () => {
        const k = nyttKryp('ulv', 0, 8),
            alt: [number, string][] = [];
        const o = verden(stein(), [elev(0, 0)]);
        for (let t = 0; t < 6; t += 1 / 30) {
            const h: Treff[] = [];
            stegKryp(k, 1 / 30, o, h);
            for (const q of h) alt.push([t, q.slag]);
            if (alt.some((a) => a[1] === 'treff')) break;
        }
        const v = alt.find((a) => a[1] === 'varsel')![0],
            t = alt.find((a) => a[1] === 'treff')![0];
        expect(t - v).toBeGreaterThan(0.45);
    });
    it('trollet går etter åta selv om du står der, og tar fyr av oljen den spiste', () => {
        const s = stein(),
            k = nyttKryp('troll', 0, 9);
        s.leggAate(8, 9);
        s.olje(8, 9);
        const h = kjor(k, verden(s, [elev(0, -4)]), 9, (q) => q.some((v) => v.slag === 'spiser'));
        expect(h.some((v) => v.slag === 'spiser')).toBe(true);
        kjor(k, verden(s), 1);
        s.ild(k.x, k.z);
        const for_ = k.liv;
        kjor(k, verden(s), 5);
        expect(for_ - k.liv).toBeGreaterThan(45);
    });
    it('snubler i tauet én gang, men i røyk hver gang', () => {
        const prov = (royk: boolean) => {
            const s = stein(),
                k = nyttKryp('ulv', 0, 10),
                o = verden(s, [elev(0, -3)]);
            s.leggTau(-3, 5, 3, 5);
            if (royk) s.royk(0, 5, 2);
            k.t = 'jag';
            const h = kjor(k, o, 3, (q) => q.some((v) => v.slag === 'snublet'));
            return h.filter((v) => v.slag === 'snublet').length;
        };
        expect(prov(false)).toBe(1);
        const k = nyttKryp('ulv', 0, 7),
            s = stein();
        s.leggTau(-3, 5, 3, 5);
        k.lart.push(s.tau[0].id);
        expect(kjor(k, verden(s, [elev(0, -3)]), 2).some((v) => v.slag === 'snublet')).toBe(false);
    });
    it('mister deg av syne i røyk', () => {
        const s = stein(),
            k = nyttKryp('ulv', 0, 4);
        s.royk(0, 4);
        kjor(k, verden(s, [elev(0, -4)]), 1);
        expect(k.t).not.toBe('jag');
    });
    it('trollet faller når det slår på is, og tåler mindre når det ligger', () => {
        const s = stein(),
            k = nyttKryp('troll', 0, 3);
        s.is(0, 3, 4);
        const h = kjor(k, verden(s, [elev(0, 0)]), 5, (q) => q.some((v) => v.slag === 'sklir'));
        expect(h.some((v) => v.slag === 'sklir')).toBe(true);
        expect(skad(k, 10, 0, 0, 0, [])).toBe(15);
    });
    it('går hjem og blir frisk hvis du løper langt nok', () => {
        const k = nyttKryp('ulv', 0, 0);
        skad(k, 10, 1, 0, 0, []);
        k.x = 60;
        kjor(k, verden(stein(), [elev(75, 0)]), 40);
        expect(k.liv).toBe(k.maks);
        expect(Math.hypot(k.x, k.z)).toBeLessThan(9);
    });
    it('en ny elev som ruller unna, kan slå alle dyrene uten krukker', () => {
        // Roboten slår når dyret puster ut, og ruller unna når det varsler.
        const tid: Partial<Record<Dyr, number>> = {};
        for (const dyr of Object.keys(ARTER) as Dyr[]) {
            const k = nyttKryp(dyr, 0, 5),
                m = elev(0, 0),
                o = verden(stein(), [m]);
            let t = 0,
                ro = 0,
                truffet = 0;
            for (; t < 400 && k.t !== 'dod'; t += 1 / 30) {
                const h: Treff[] = [],
                    d = Math.hypot(k.x - m.x, k.z - m.z) || 1;
                stegKryp(k, 1 / 30, o, h);
                truffet += h.filter((q) => q.slag === 'treff').length;
                const vekk = k.t === 'varsel' || k.t === 'slag';
                if (vekk) {
                    m.x -= ((k.x - m.x) / d) * 0.2;
                    m.z -= ((k.z - m.z) / d) * 0.2;
                } else if (d > ARTER[dyr].r + 1.3) {
                    m.x += ((k.x - m.x) / d) * 0.19;
                    m.z += ((k.z - m.z) / d) * 0.19;
                } else if ((ro -= 1 / 30) <= 0) {
                    skad(k, skadeAv(1, 1), m.x, m.z, 3, h);
                    ro = 0.42;
                }
            }
            tid[dyr] = Math.round(t);
            expect(k.t, dyr).toBe('dod');
            expect(truffet, dyr).toBeLessThan(6);
        }
        expect(tid.ulv!).toBeLessThan(15);
        expect(tid.kjempe!).toBeGreaterThan(60);
        expect(tid.kjempe!).toBeLessThan(300);
    });
});

describe('hula', () => {
    it('har tolv rom i alle frø, og du kan gå hele veien ned', () => {
        for (let fro = 1; fro <= 24; fro++) {
            const h = lagHule(fro);
            expect(h.rom.filter((r) => r.i <= ANTALLROM).length).toBe(ANTALLROM);
            const p = { x: h.rom[0].x, z: h.rom[0].z },
                maal = h.rom[ANTALLROM - 1];
            let y = 0;
            for (let k = 0; k < 6000 && Math.hypot(p.x - maal.x, p.z - maal.z) > 1; k++) {
                const m = veienI(h, p.x, p.z, maal.x, maal.z),
                    d = Math.hypot(m.x - p.x, m.z - p.z) || 1;
                p.x += ((m.x - p.x) / d) * 0.15;
                p.z += ((m.z - p.z) / d) * 0.15;
                kolliderI(h, p, 0.35);
                const n = gulvI(h, p.x, p.z);
                expect(Math.abs(n - y), `hopp i gulvet, frø ${fro}`).toBeLessThan(0.35);
                y = n;
            }
            expect(romVed(h, p.x, p.z).i, `frø ${fro}`).toBe(ANTALLROM);
            for (const s of [...h.skatter, ...h.pynt]) expect(inne(h, s.x, s.z)).toBeLessThan(0);
        }
    }, 30000);
    it('kjempa når deg også når du står inntil veggen', () => {
        const fast: string[] = [];
        for (let fro = 1; fro <= 6; fro++) {
            const h = lagHule(fro),
                sal = h.rom[ANTALLROM - 1];
            for (let v = 0; v < 6.28; v += 0.12)
                for (const id of [1, 4, 6]) {
                    const p = { x: sal.x + Math.sin(v) * 30, z: sal.z + Math.cos(v) * 30 };
                    while (inne(h, p.x, p.z) > -0.4) {
                        p.x -= Math.sin(v) * 0.1;
                        p.z -= Math.cos(v) * 0.1;
                    }
                    if (Math.hypot(p.x - sal.x, p.z - sal.z) > sal.r + 1) continue;
                    const k = nyttKryp('kjempe', sal.x, sal.z, 1, id),
                        o: Omgivelse = {
                            ...verden(stein(), [elev(p.x, p.z)]),
                            seer: (a, b, c, d) => seerI(h, a, b, c, d),
                            veien: (a, b, c, d) => veienI(h, a, b, c, d),
                            kolliderer: (q, r) => void kolliderI(h, q, r),
                        };
                    if (
                        !kjor(k, o, 14, (q) => q.some((s) => s.slag === 'varsel')).some(
                            (s) => s.slag === 'varsel'
                        )
                    )
                        fast.push(`frø ${fro} vinkel ${v.toFixed(2)} id ${id}`);
                }
        }
        expect(fast).toEqual([]);
    });
    it('blir farligere for hvert rom, og kjempa bor nederst', () => {
        const h = lagHule(7),
            b = beboere(h);
        expect(b.filter((k) => k.dyr === 'kjempe').length).toBe(1);
        expect(romVed(h, b.at(-1)!.x, b.at(-1)!.z).i).toBe(ANTALLROM);
        expect(seerI(h, h.rom[0].x, h.rom[0].z, h.rom[5].x, h.rom[5].z)).toBe(false);
    });
});

describe('eleven på maskinen og hos tjeneren', () => {
    const elev = (navn: string, xp: number) => {
        const s = nySpiller(navn, 5);
        s.xp.hogge += xp;
        return s;
    };
    it('velger den som har spilt mest, men aldri en annen elev', () => {
        const tjener = elev('Glad Tiur', 100);
        expect(nyeste(tjener, elev('Glad Tiur', 300)).xp.hogge).toBeGreaterThan(tjener.xp.hogge);
        expect(nyeste(tjener, elev('Glad Tiur', 50))).toBe(tjener);
        expect(nyeste(tjener, elev('Lur Hjort', 900))).toBe(tjener);
        // Brukes figuren på to maskiner, er det tjeneren som vet best når alt er likt.
        const lik = elev(tjener.navn, tjener.xp.hogge);
        expect(nyeste(tjener, lik).penger).toBe(lik.penger);
        expect(nyeste(tjener, lik, null, true)).toBe(tjener);
    });
    it('velger riktig kopi når bare den ene har fått den nye stigen i Slåss', () => {
        const lag = (gammelXp: number) => {
            const s = elev('Glad Tiur', 100);
            delete s.gjort.kampxp;
            s.xp.slaas = gammelXp;
            return s;
        };
        const tjener = lag(3000),
            her = lag(3400);
        nyKamp(tjener);
        const valgt = nyeste(tjener, her);
        expect(valgt.xp).toBe(her.xp);
        expect(kampnivaFor(valgt.xp.slaas)).toBe(nivaFor(3400));
        // Og motsatt: den nye hos tjeneren vinner over en eldre her.
        const foran = lag(3400);
        nyKamp(foran);
        expect(nyeste(foran, lag(3000))).toBe(foran);
    });
    it('tar med figuren når du har spilt alene først, med skjøte for teigen', () => {
        const alene = { ...elev('Elev', 400), teig: { navn: 'Hjemme' } as never },
            s = nyeste(elev('Glad Tiur', 0), null, alene);
        expect(s.navn).toBe('Glad Tiur');
        expect(s.xp.hogge).toBe(alene.xp.hogge);
        expect(s.teig).toBeNull();
        expect(s.skjote).toBe(true);
        const kjent = elev('Glad Tiur', 20);
        expect(nyeste(kjent, null, alene)).toBe(kjent);
    });
});

describe('verden som lever', () => {
    const gaaDager = (fro: number, dager: number, folk: number, dt = 1 / 12) => {
        const w = nyVerden(fro),
            tell = { nytt: 0, stengt: 0, dyrt: 0, bygd: 0 };
        let sist = 0,
            stille = 0,
            foer = {
                kjent: [...w.kjent],
                stengt: [...w.stengt],
                hus: [...w.hus],
                pris: { ...w.pris },
            };
        for (let t = 0; t < dager; t += dt) {
            stegVerden(w, dt, folk);
            const nye = {
                nytt: w.kjent.filter((k, i) => k && !foer.kjent[i]).length,
                stengt: w.stengt.filter((k, i) => k && !foer.stengt[i]).length,
                // Det samme som får «dyrt nå» i butikken.
                dyrt: HANDEL.filter(
                    (g) => w.pris[g] > TING[g].pris * 1.15 && foer.pris[g] <= TING[g].pris * 1.15
                ).length,
                bygd: w.hus.filter((k, i) => k > foer.hus[i]).length,
            };
            foer = {
                kjent: [...w.kjent],
                stengt: [...w.stengt],
                hus: [...w.hus],
                pris: { ...w.pris },
            };
            if (Object.values(nye).some((n) => n)) sist = w.dag;
            stille = Math.max(stille, w.dag - sist);
            for (const k of Object.keys(tell) as (keyof typeof tell)[]) tell[k] += nye[k];
        }
        return { w, stille, tell };
    };
    const midt = (a: number[]) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
    it('lager hendelser hele tida, uten at noen har skrevet dem', () => {
        const v = Array.from({ length: 12 }, (_, i) => gaaDager(i + 1, 90, 34));
        const nytt = midt(v.map((q) => q.tell.nytt)),
            stengt = midt(v.map((q) => q.tell.stengt)),
            dyrt = midt(v.map((q) => q.tell.dyrt)),
            stille = midt(v.map((q) => q.stille));
        expect(nytt).toBeGreaterThan(8);
        expect(stengt).toBeGreaterThan(4);
        expect(dyrt).toBeGreaterThan(2);
        expect(stille).toBeLessThan(11);
    });
    it('blir farligere når ingen jakter', () => {
        const uten = gaaDager(3, 30, 0);
        expect(uten.w.stengt.filter((s) => s).length).toBeGreaterThan(13);
        for (const g of HANDEL) expect(uten.w.pris[g]).toBeLessThan(TING[g].pris * 5.01);
    });
    it('gir samme verden med samme frø, og eleven kan ta tilbake et sted', () => {
        const a = gaaDager(5, 12, 30).w,
            b = gaaDager(5, 12, 30).w;
        expect(a).toEqual(b);
        const i = a.stengt.findIndex((s) => s > 0);
        taTilbake(a, i);
        expect(a.stengt[i]).toBe(0);
        expect(a.m[i]).toBeLessThan(3);
    });
    it('har alltid et tatt sted i Dalen å jage monstrene fra', () => {
        const dalen = STED.filter((s) => s.land === 'dal').map((s) => s.i),
            tatt = (w: Verden) => dalen.filter((i) => w.stengt[i]);
        for (let fro = 1; fro <= 20; fro++) {
            const w = startVerden(fro, 34);
            for (let d = 0; d < 20; d += 1 / 12) {
                stegVerden(w, 1 / 12, 34);
                expect(tatt(w).length, `frø ${fro}`).toBeGreaterThan(0);
            }
            // Tar en elev det ene, flytter monstrene til det andre. Slik er det nok til en hel klasse.
            const i = tatt(w)[0];
            w.stengt[dalen.find((q) => q !== i)!] = 0;
            taTilbake(w, i);
            expect(w.stengt[i]).toBe(0);
            expect(tatt(w)).toEqual([dalen.find((q) => q !== i)]);
        }
        // En gammel lagring uten tatt sted får ett ved neste steg.
        const w = nyVerden(3);
        expect(tatt(w)).toEqual([]);
        stegVerden(w, 0.004, 34);
        expect(tatt(w).length).toBe(1);
    });
    it('lar folk gå rundt leirene i Dalen', () => {
        const w = nyVerden(4);
        w.stengt[1] = w.stengt[2] = 1;
        w.stengt[3] = w.stengt[11] = 0;
        const v = veiene(w);
        expect(v[3]).toEqual([1, 3]);
        expect(v[11]).toEqual([2, 11]);
        w.stengt[3] = 1;
        expect(veiene(w)[5]).toBeNull();
    });
    it('sender deg til en leir i nærheten, og aldri til en som er mye for sterk', () => {
        const w = nyVerden(4);
        w.stengt = w.stengt.map((_, i) => +(i === 2 || i > 3));
        for (const n of [6, 10, 14]) expect(leirenForDeg(w, n).i).toBe(2);
        w.stengt[3] = 1;
        expect(leirenForDeg(w, 14).i).toBe(3);
        for (let n = 5; n < 90; n++) expect(leirenForDeg(w, n).fra).toBeLessThan(n + 5);
    });
    it('betaler mindre når du selger mye', () => {
        const w = nyVerden(2),
            p = prisPaa(w, 'silke');
        solgtTil(w, 'silke', 20);
        expect(prisPaa(w, 'silke')).toBeLessThan(p);
    });
});

describe('monstre som blir stående', () => {
    it('kommer seg rundt et hjørne i stedet for å glo', () => {
        // Et hjørne av mur midt mellom trollet og eleven.
        const mur = (p: { x: number; z: number }, r: number) => {
                if (Math.abs(p.x) < 1.6 + r && Math.abs(p.z) < 0.6 + r)
                    p.z = p.z > 0 ? 0.6 + r : -0.6 - r;
            },
            j = elev(0, 9),
            o = { ...verden(stein(), [j]), kolliderer: mur },
            k = nyttKryp('troll', 0, -4);
        k.t = 'jag';
        const h = kjor(k, o, 14, (q) => q.some((v) => v.slag === 'varsel'));
        expect(h.some((v) => v.slag === 'varsel')).toBe(true);
    });
    it('finner veien rundt et helt hus, samme hvilken side den prøver først', () => {
        const hus = (p: { x: number; z: number }, r: number) => {
            const x = 5 + r - Math.abs(p.x),
                z = 3.5 + r - Math.abs(p.z);
            if (x <= 0 || z <= 0) return;
            if (x < z) p.x += p.x > 0 ? x : -x;
            else p.z += p.z > 0 ? z : -z;
        };
        for (const [id, x] of [
            [1, 0],
            [2, 0],
            [3, 2.5],
            [4, -3],
        ]) {
            const o = { ...verden(stein(), [elev(0.4, 6.5)]), kolliderer: hus },
                k = nyttKryp('ulv', x, -6, 1, id);
            k.t = 'jag';
            const h = kjor(k, o, 14, (q) => q.some((v) => v.slag === 'varsel'));
            expect(h.some((v) => v.slag === 'varsel')).toBe(true);
        }
    });
});
describe('ulvehiene', () => {
    it('har ulvene foran åpningen, ikke inne i steinene', () => {
        const vakt = new Reirvakt();
        let sett = 0;
        for (let i = -12; i < 12; i++)
            for (let j = -12; j < 12; j++) {
                const r = reirI(i, j);
                // På gårdene går de fritt mellom husene.
                if (r?.dyr !== 'ulv' || r.gard) continue;
                const l: Kryp[] = [],
                    v = reirvend(i, j);
                vakt.glem();
                vakt.steg(
                    0,
                    [r],
                    l,
                    () => 1,
                    (k) => l.push(k),
                    () => {}
                );
                for (const k of l.filter((q) => q.bo === r.id)) {
                    sett++;
                    // Hvor langt foran midten den ligger. Steinene er bak.
                    const foran = (k.x - r.x) * Math.sin(v) + (k.z - r.z) * Math.cos(v);
                    expect(foran).toBeGreaterThan(-0.1);
                }
            }
        expect(sett).toBeGreaterThan(5);
    });
});
