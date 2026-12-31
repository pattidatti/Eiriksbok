import { describe, expect, it } from 'vitest';
import {
    BAALET,
    BENKEN,
    BJELLA,
    BOLGER,
    BOLGETEKST,
    BREDDE,
    BRUA,
    BRUPORTER,
    ENDE,
    FELT,
    GRUPPER,
    HALV,
    HORNET,
    HULL,
    INNE,
    KISTA,
    KLART,
    RINGT,
    ROPER,
    SENGA,
    SIER,
    SPERRET,
    SPRUKKET,
    STIEN,
    VEDEN,
    aapen,
    brukant,
    feltVed,
    feltmidte,
    foranHornet,
    harSperring,
    iKamp,
    lagBrua,
    nyBolgestand,
    nyBukk,
    paaStokken,
    slaatteBolger,
    stegBolger,
    videre,
    kanBegynne,
    visesVei,
} from './brutroll';
import { BUKKER, GJOR, henger, spredBukker, type Bukkeslag } from './bukk';
import { inne, kolliderI, lagHule, romVed, veienI, type Hule } from './hule';
import { AAPNINGER, HULER, TROLLBRUA, huletall } from './huler';
import { bakke, vannflate, veiVed } from './kart';
import { skad, stegKryp, VERV, type Kryp, type Mal, type Omgivelse, type Treff } from './kryp';
import { pakkKryp, pakkUt } from '../nett/pakker';
import { nyttKryp } from './kryp';
import { synligOppskrift } from './oppdragsting';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';
import { OPPSKRIFTER, TING } from './ting';

const hula = () => lagHule(huletall(TROLLBRUA, 20900));
const aapne = (h: Hule) => (id: number) => void (h.porter.find((p) => p.id === id)!.aapen = true);
const deg = (x: number, z: number): Mal => ({ id: 0, x, z, r: 0.35, ute: false, skjult: false });
const rundt = (h: Hule, mal: Mal[], stoffer = new Stoffer(() => false)): Omgivelse => ({
    stoffer,
    mal,
    r: lagTilfeldig(5),
    kolliderer: (p, r) => kolliderI(h, p, r),
    veien: (a, b, c, d, r) => veienI(h, a, b, c, d, r),
    lengst: 70,
    bru: lagBrua(h, aapne(h)),
});
const paa = (slag: Bukkeslag, x: number, z: number) =>
    Object.assign(nyBukk(slag, 0, 1), { x, z, t: 'jag', vei: null, ladd: 9 }) as Kryp;
const gaa = (k: Kryp, o: Omgivelse, sek: number, stopp: () => boolean = () => false) => {
    const hendt: Treff[] = [];
    for (let i = 0; i < sek * 30 && !stopp(); i++) stegKryp(k, 1 / 30, o, hendt);
    return hendt;
};

describe('brua', () => {
    it('har alt du skal bruke, på steder du kan stå ved', () => {
        for (const p of [BJELLA, BENKEN, SENGA, BAALET, VEDEN, INNE, STIEN, KISTA])
            expect(brukant(null, p.x, p.z), JSON.stringify(p)).toBeLessThan(-0.3);
    });
    it('når over elva, og ligger over bakken i begge ender', () => {
        expect(vannflate(BRUA.x, BRUA.z)).toBeGreaterThan(0);
        for (let x = -ENDE; x <= ENDE; x += 1.5)
            for (let z = -8; z <= 8; z += 2)
                expect(bakke(BRUA.x + x, BRUA.z + z), `${x},${z}`).toBeLessThan(BRUA.y);
        expect(veiVed(BRUA.x, BRUA.z).d).toBeGreaterThan(20);
        for (const h of HULER)
            if (h !== TROLLBRUA)
                expect(Math.hypot(h.x - BRUA.x, h.z - BRUA.z), h.id).toBeGreaterThan(60);
        expect(AAPNINGER).not.toContain(TROLLBRUA);
    });
    it('kjenner feltene sine', () => {
        for (let n = 0; n < FELT.lang * FELT.bred; n++) {
            const m = feltmidte(n);
            expect(feltVed(m.x, m.z)).toBe(n);
        }
        expect(feltVed(HALV + 1, 0)).toBe(-1);
        expect(feltVed(0, BREDDE + 0.1)).toBe(-1);
        expect(new Set(BRUPORTER).size).toBe(BRUPORTER.length);
    });
    it('kan alltid gås over, også når alt som kan ryke, er borte', () => {
        const h = hula();
        for (let n = 0; n < FELT.lang * FELT.bred; n++) if (!paaStokken(n)) aapne(h)(HULL + n);
        for (let x = -ENDE + 1.2; x < ENDE - 1; x += 0.25)
            expect(inne(h, x, 0)).toBeLessThan(-0.99);
        for (let x = -HALV + 0.6; x < HALV - 0.6; x += 1) {
            expect(brukant(h, x, 3.5)).toBeGreaterThan(0);
            expect(brukant(h, x, -5.6)).toBeGreaterThan(0);
        }
    });
    it('sprekker først og ryker så, men aldri på stokken', () => {
        const h = hula(),
            b = lagBrua(h, aapne(h)),
            m = feltmidte(3),
            s = feltmidte(FELT.lang + 3);
        b.landet(m.x, m.z);
        expect(aapen(h, SPRUKKET + 3)).toBe(true);
        expect(brukant(h, m.x, m.z)).toBeLessThan(0);
        b.landet(m.x, m.z);
        expect(brukant(h, m.x, m.z)).toBeGreaterThan(0.5);
        for (let i = 0; i < 4; i++) b.landet(s.x, s.z);
        expect(brukant(h, s.x, s.z)).toBeLessThan(0);
    });
    it('lar en sperring stå i veien til noen knuser den', () => {
        const h = hula(),
            n = FELT.lang + 4,
            m = feltmidte(n),
            p = { x: m.x + 0.1, z: m.z };
        aapne(h)(SPERRET + n);
        kolliderI(h, p, 0.35);
        expect(Math.hypot(p.x - m.x, p.z - m.z)).toBeGreaterThan(0.5);
        const b = lagBrua(h, aapne(h));
        expect(b.sperring(m.x - 1.2, m.z, 0.5)).toBe(n);
        b.knus(n);
        expect(harSperring(h, n)).toBe(false);
        expect(b.sperring(m.x, m.z, 0.5)).toBe(-1);
    });
});

describe('bukkene', () => {
    it('går over nettet med navnet sitt', () => {
        expect(VERV.length).toBeLessThanOrEqual(15);
        for (const v of ['kje', 'bukk', 'bruse'] as const) {
            const k = nyttKryp('ulv', 0, 0, 1);
            pakkUt(pakkKryp(paa(v, 3, 2)), k);
            expect(k.verv).toBe(v);
        }
    });
    it('stanger deg når du står stille', () => {
        const h = hula(),
            k = Object.assign(paa('kje', -4, 0), { ladd: 0 }),
            hendt = gaa(k, rundt(h, [deg(0, 0)]), 4),
            t = hendt.find((q) => q.slag === 'treff');
        expect(t && 'kast' in t && t.kast).toBeGreaterThan(8);
    });
    it('kan lures: den som stormer mot en kant og bommer, havner i elva', () => {
        const h = hula(),
            k = Object.assign(paa('kje', 0, 1), { ladd: 0 }),
            m = deg(0, BREDDE - 0.6),
            o = rundt(h, [m]);
        gaa(k, o, 4, () => k.t === 'slag');
        // Du hopper unna.
        m.x = 6;
        gaa(k, o, 1.2);
        expect(k.t).toBe('dod');
        expect(k.z).toBeGreaterThan(BREDDE - 0.6);
    });
    it('går aldri i elva av seg selv', () => {
        const h = hula(),
            m = deg(0, 0),
            o = rundt(h, [m]);
        for (let i = 0; i < 24; i++) if (i % 3 === 0 && !paaStokken(i)) aapne(h)(HULL + i);
        for (let f = 0; f < 6; f++) {
            const k = Object.assign(paa('kje', -14 + f * 4, 0), { id: 900 + f });
            for (let i = 0; i < 30 * 12; i++) {
                k.ladd = 9;
                m.x = Math.sin(i / 60) * 15;
                stegKryp(k, 1 / 30, o, []);
            }
            expect(k.t).not.toBe('dod');
        }
    });
    it('flyr utfor av hornet, og de små av et par slag', () => {
        const h = hula(),
            o = rundt(h, []);
        for (const slag of ['kje', 'bukk'] as const) {
            const k = paa(slag, 0, 1.5);
            skad(k, HORNET.skade, 0, -2, HORNET.dytt, []);
            gaa(k, o, 2);
            expect(k.t, slag).toBe('dod');
        }
        const k = paa('kje', 0, 3.4);
        skad(k, 8, 0, 2, 4, []);
        gaa(k, o, 0.6);
        skad(k, 8, 0, k.z - 1.5, 4, []);
        gaa(k, o, 1);
        expect(k.t).toBe('dod');
    });
    it('knekker plankene når mellombukken lander', () => {
        const h = hula(),
            m = feltmidte(4),
            k = Object.assign(paa('bukk', m.x - 7, m.z), { ladd: 0 });
        gaa(k, rundt(h, [deg(m.x, m.z)]), 3, () => k.t === 'pust');
        expect(aapen(h, SPRUKKET + 4)).toBe(true);
        // I lufta når du ham ikke.
        const q = Object.assign(paa('bukk', 0, 0), { t: 'slag', slag: 30 });
        expect(skad(q, 50, 1, 0, 9, [])).toBe(0);
    });
});

describe('den store bukken', () => {
    const svimmel = (k: Kryp) => k.t === 'nede' && k.slag === GJOR.svimmel;
    it('står støtt til han har løpt inn i en sperring', () => {
        const h = hula(),
            n = FELT.lang + 5,
            m = feltmidte(n);
        aapne(h)(SPERRET + n);
        const k = Object.assign(paa('bruse', -12, 0), { ladd: 0 }),
            o = rundt(h, [deg(m.x + 3, 0)]);
        skad(k, 40, -14, 0, 12, []);
        expect(k.vx).toBe(0);
        const hendt = gaa(k, o, 8, () => svimmel(k));
        expect(svimmel(k)).toBe(true);
        expect(hendt.some((q) => q.slag === 'svimmel')).toBe(true);
        expect(harSperring(h, n)).toBe(false);
    });
    it('må dyttes utfor tre ganger, og henger etter klauvene de to første', () => {
        const h = hula(),
            k = paa('bruse', 0, 0),
            o = rundt(h, []);
        let hang = 0;
        for (let i = 0; i < 3 && k.t !== 'dod'; i++) {
            Object.assign(k, { t: 'nede', slag: GJOR.svimmel, tid: 5, x: 0, z: 2.5 });
            skad(k, 6, 0, -3, 12, []);
            gaa(k, o, 1, () => henger(k) || k.t === 'dod');
            if (!henger(k)) continue;
            hang++;
            expect(skad(k, 100, 0, 0, 9, [])).toBe(0);
            gaa(k, o, 4);
            expect(brukant(h, k.x, k.z)).toBeLessThan(0);
        }
        expect(hang).toBe(2);
        expect(k.t).toBe('dod');
    });
    it('faller ikke for sverdet alene', () => {
        const k = paa('bruse', 0, 0);
        k.t = 'nede';
        k.slag = GJOR.svimmel;
        for (let i = 0; i < 80; i++) skad(k, 60, 1, 0, 0, []);
        expect(k.t).not.toBe('dod');
        expect(k.liv).toBe(1);
    });
    it('vakler på kanten når han ikke rekker å stoppe', () => {
        const h = hula(),
            m = deg(2, BREDDE - 0.5),
            k = Object.assign(paa('bruse', -2, -3), { ladd: 0 }),
            o = rundt(h, [m]);
        gaa(k, o, 5, () => k.t === 'slag');
        m.x = 14;
        gaa(k, o, 1.5, () => k.t === 'nede');
        expect(k.slag).toBe(GJOR.vakler);
        expect(brukant(h, k.x, k.z)).toBeLessThan(0);
    });
});

describe('natta på brua', () => {
    /** Alle bukkene havner i elva så fort de kommer. */
    const natt = (folk: number) => {
        const h = hula(),
            b = nyBolgestand(),
            l: Kryp[] = [],
            antall: number[] = [];
        for (let n = 1; n <= BOLGER; n++) {
            aapne(h)(RINGT + n);
            let av = 0;
            expect(iKamp(h)).toBe(true);
            for (let i = 0; i < 30 * 90 && iKamp(h); i++) {
                const nye = stegBolger(h, b, l, 1 / 30, folk, aapne(h));
                av += nye.length;
                l.push(...nye);
                if (i % 40) continue;
                const k = l.find((q) => q.t !== 'dod');
                if (k && k.verv === 'bruse' && k.liv > 300) k.liv -= 300;
                else if (k) k.t = 'dod';
            }
            expect(slaatteBolger(h)).toBe(n);
            antall.push(av);
        }
        return antall;
    };
    it('har tre bølger som alltid tar slutt', () => {
        expect(natt(1)).toEqual([9, 11, 5]);
        const flere = natt(4);
        expect(flere[0]).toBeGreaterThan(15);
    });
    it('sender ingen før det ringer, og ingen etter at bølgen er slått', () => {
        const h = hula(),
            b = nyBolgestand();
        for (let i = 0; i < 300; i++)
            expect(stegBolger(h, b, [], 1 / 30, 1, aapne(h))).toHaveLength(0);
        aapne(h)(RINGT + 1);
        aapne(h)(KLART + 1);
        for (let i = 0; i < 300; i++)
            expect(stegBolger(h, b, [], 1 / 30, 1, aapne(h))).toHaveLength(0);
    });
    it('begynner ikke forfra når en venn kommer til midt i', () => {
        const h = hula(),
            b = nyBolgestand(),
            l = [paa('bruse', 0, 0)];
        aapne(h)(RINGT + 3);
        for (let i = 0; i < 300; i++) l.push(...stegBolger(h, b, l, 1 / 30, 2, aapne(h)));
        expect(l.filter((k) => k.verv === 'bruse')).toHaveLength(1);
    });
    it('slipper bukkene inn på brua, i rommet kista står i', () => {
        const h = hula();
        for (const g of GRUPPER.flat(2) as [Bukkeslag, number][])
            for (let i = 0; i < g[1]; i++) {
                const k = nyBukk(g[0], i, g[1]);
                expect(brukant(null, k.x, k.z)).toBeLessThan(0);
                expect(romVed(h, k.x, k.z).i).toBe(2);
                expect(feltVed(k.vei!.x, k.vei!.z)).toBeGreaterThanOrEqual(0);
            }
    });
    it('retter hornet framover', () => {
        const j = { x: 0, z: 0 };
        expect(foranHornet(j, 0, { x: 0, z: 7 }, 0.5)).toBe(true);
        expect(foranHornet(j, 0, { x: 0, z: -7 }, 0.5)).toBe(false);
        expect(foranHornet(j, 0, { x: 0, z: 12 }, 0.5)).toBe(false);
        expect(foranHornet(j, 0, { x: 0, z: -1 }, 0.5)).toBe(true);
    });
});

describe('bukker som står tett', () => {
    it('flytter seg fra hverandre uten å gå utfor', () => {
        const l = [nyBukk('kje', 0, 1), nyBukk('kje', 0, 1), nyBukk('bukk', 0, 1)];
        for (const k of l) Object.assign(k, { x: 2, z: BREDDE - 0.7 });
        for (let i = 0; i < 60; i++) spredBukker(l, BREDDE);
        const d = (a: Kryp, b: Kryp) => Math.hypot(a.x - b.x, a.z - b.z);
        expect(d(l[0], l[1])).toBeGreaterThan(BUKKER.kje.r * 1.8);
        expect(d(l[0], l[2])).toBeGreaterThan(BUKKER.kje.r + BUKKER.bukk.r * 0.8);
        for (const k of l) expect(brukant(null, k.x, k.z)).toBeLessThan(0);
    });
});

describe('historien om brutrollet', () => {
    it('går bare framover', () => {
        const s = { gjort: { iland: 1, landet: 1 } as Record<string, number> };
        expect(kanBegynne(s)).toBe(true);
        expect(videre(s, 1)).toBe(true);
        expect(kanBegynne(s)).toBe(false);
        expect(videre(s, 1)).toBe(false);
    });
    it('sender deg ikke til brua før du er på vei til Elva', () => {
        const s = { gjort: { iland: 1, landet: 1 } as Record<string, number> };
        expect(kanBegynne(s)).toBe(true);
        expect(visesVei(s)).toBe(false);
        s.gjort['lagd:sverd1'] = 1;
        expect(visesVei(s)).toBe(false);
        s.gjort['aas:varde'] = 12;
        expect(visesVei(s)).toBe(true);
        videre(s, 1);
        expect(visesVei(s)).toBe(false);
    });
    it('viser oppskriftene først når du trenger dem', () => {
        for (const id of ['trollhorn', 'sperring']) {
            const o = OPPSKRIFTER.find((q) => q.id === id)!;
            expect(synligOppskrift({ gjort: {} }, id)).toBe(false);
            expect(synligOppskrift({ gjort: { brutroll: 1 } }, id)).toBe(true);
            for (const [t] of o.inn) expect(TING[t]).toBeTruthy();
        }
    });
    it('sier korte ting', () => {
        const alt = [
            ...Object.values(SIER)
                .flat()
                .map((q) => (typeof q === 'string' ? q : q[1])),
            ...Object.values(ROPER).flat(),
            ...BOLGETEKST.flat(),
        ];
        for (const t of alt) expect(t.split(' ').length, t).toBeLessThanOrEqual(10);
    });
});
