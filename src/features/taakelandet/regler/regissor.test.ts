import { describe, expect, it } from 'vitest';
import { KORT } from './scener';
import { NAADE, Regissor, farlighet, type Kort, type Situasjon, TRAPP, morkere } from './regissor';
import { lagTilfeldig } from './tall';

const SIT: Situasjon = {
    naa: 0,
    utetid: 900,
    natt: 0,
    vei: 20,
    land: 'dal',
    fare: 0,
    liv: 1,
    styrt: false,
    ny: false,
};
/** Spiller `min` minutter på vandring. Hver scene varer et halvt minutt. */
const vandre = (fro: number, min: number, s: Partial<Situasjon> = {}) => {
    const r = new Regissor(KORT, lagTilfeldig(fro)),
        ut: { k: Kort; t: number }[] = [];
    let i = -1;
    for (let t = 0; t < min * 60; t++) {
        const q = { ...SIT, vei: 20 + (t % 240), ...s, naa: t, utetid: (s.utetid ?? 0) + t };
        if (i >= 0) {
            if (t - ut[i].t > 30) {
                r.slutt(ut[i].k, q);
                i = -1;
            }
            continue;
        }
        const k = r.steg(1, q, true);
        if (!k) continue;
        r.startet(k, t);
        ut.push({ k, t });
        i = ut.length - 1;
    }
    return ut;
};

describe('hendelseslederen', () => {
    it('har minst femten scener, og nok av dem passer om dagen og om natta', () => {
        expect(KORT.length).toBeGreaterThanOrEqual(15);
        expect(new Set(KORT.map((k) => k.id)).size).toBe(KORT.length);
        for (const natt of [0, 1])
            expect(
                KORT.filter((k) => new Regissor(KORT, () => 0.5).passer(k, { ...SIT, natt }) > 0)
                    .length
            ).toBeGreaterThan(7);
    });
    it('lar det aldri gå mer enn halvannet minutt mellom to scener', () => {
        for (let fro = 1; fro < 40; fro++)
            for (const natt of [0, 1]) {
                const l = vandre(fro, 45, { natt, utetid: 600 });
                for (let i = 1; i < l.length; i++) expect(l[i].t - l[i - 1].t).toBeLessThan(92);
            }
    });
    it('gjentar ikke de fire siste, og veksler mellom ulike stemninger', () => {
        for (let fro = 1; fro < 30; fro++) {
            const l = vandre(fro, 60, { utetid: 600 });
            for (let i = 1; i < l.length; i++)
                expect(
                    l
                        .slice(Math.max(0, i - 4), i)
                        .map((q) => q.k.id)
                        .includes(l[i].k.id)
                ).toBe(false);
            expect(new Set(l.map((q) => q.k.id)).size).toBeGreaterThan(9);
            expect(new Set(l.map((q) => q.k.stemning)).size).toBeGreaterThanOrEqual(4);
        }
    });
    it('gir bare fredelige scener til den som er ny', () => {
        for (let fro = 1; fro < 20; fro++)
            for (const { k } of vandre(fro, 20, { ny: true }))
                expect(['rolig', 'lokkende', 'belonning']).toContain(k.stemning);
    });
    it('bruker ingen monstre når tjeneren styrer dem', () => {
        for (let fro = 1; fro < 20; fro++)
            for (const { k } of vandre(fro, 30, { styrt: true })) expect(k.monstre).toBeFalsy();
    });
    it('gir fred etter at eleven er slått ned', () => {
        const r = new Regissor(KORT, lagTilfeldig(4));
        r.slaatt();
        for (const k of KORT)
            if (k.stemning === 'kamp' || k.stemning === 'skummel')
                expect(r.passer(k, { ...SIT, natt: 1 })).toBe(0);
        for (let i = 0; i < NAADE + 1; i++) r.steg(1, SIT, false);
        expect(r.fredet).toBe(false);
    });
    it('er farligere om natta og langt fra veien', () => {
        expect(farlighet({ ...SIT, natt: 1 })).toBeGreaterThan(farlighet(SIT));
        expect(farlighet({ ...SIT, vei: 200 })).toBeGreaterThan(farlighet(SIT));
        const del = (s: Partial<Situasjon>) => {
            let farlig = 0,
                alle = 0;
            for (let fro = 1; fro < 60; fro++)
                for (const { k } of vandre(fro, 30, { utetid: 1500, ...s })) {
                    alle++;
                    if (k.stemning === 'kamp' || k.stemning === 'skummel') farlig++;
                }
            return farlig / alle;
        };
        expect(del({ natt: 1, vei: 200 })).toBeGreaterThan(del({ natt: 0, vei: 5 }) + 0.12);
    });
});

describe('nattas trapp', () => {
    const gaa = (sek: number, vei: number, lys = false, fra = 0) => {
        let t = fra;
        for (let i = 0; i < sek * 10; i++) t = morkere(t, 0.1, { mork: true, lys, vei });
        return t;
    };
    it('sender noe etter deg innen et minutt i mørket utenfor veien', () => {
        expect(gaa(20, 80)).toBeGreaterThanOrEqual(TRAPP.oyne);
        expect(gaa(60, 80)).toBeGreaterThan(TRAPP.folger);
        // Langs veien får du dobbelt så god tid.
        expect(gaa(60, 3)).toBeLessThan(TRAPP.folger);
    });
    it('gir seg fort ved et bål, og finnes ikke om dagen', () => {
        expect(gaa(5, 80, true, TRAPP.folger)).toBe(0);
        expect(morkere(10, 5, { mork: false, lys: false, vei: 80 })).toBe(0);
    });
});
