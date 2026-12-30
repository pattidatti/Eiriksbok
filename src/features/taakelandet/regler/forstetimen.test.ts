import { describe, expect, it } from 'vitest';
import { GARDER, GARDSRAD } from './gardene';
import { TROLLHULA } from './huler';
import { BYRADIUS, DALGROTTA, LEIRTAKET, STED, bakke, hoyde, vannflate, veiVed } from './kart';
import { reirI, REIR } from './reir';
import {
    MAAL,
    fornyMaal,
    harFaatt,
    naaMaal,
    nySpiller,
    paaOya,
    teller,
    type Skjermting,
    type Spiller,
} from './spiller';
import { hvorforIkke } from './teig';
import { LOMMER, MAKSSEKK, OPPSKRIFTER, TOMT, legg } from './ting';

const spiller = (o: Partial<Spiller> = {}) => ({ ...nySpiller('Test', 1), ...o });
/** Slik lå sekken i lagringene før den ble større. */
const gammelSekk = (n: number) => Array.from({ length: n }, () => null);

describe('eventyret i den første timen', () => {
    it('begynner på stranda uten noe, og leder deg via øya og byen til den første natta', () => {
        const s = spiller();
        fornyMaal(s);
        // Sterk nok til alt i historien, så ingen mål blir hoppet over.
        s.xp.slaas = 1e9;
        expect(s.utstyr).toEqual(TOMT);
        expect(s.penger).toBe(0);
        expect(paaOya(s)).toBe(true);
        expect(naaMaal(s)?.id).toBe('tora');
        const rekke: string[] = [];
        for (let i = 0; i < MAAL.length; i++) {
            const m = naaMaal(s);
            if (!m) break;
            rekke.push(m.id);
            const [k, n] = m.n;
            if (k.endsWith('*')) for (let q = 0; q < n; q++) s.gjort[`${k.slice(0, -1)}x${q}`] = 1;
            else s.gjort[k] = n;
            if (m.id === 'teig')
                s.teig = {
                    x: 0,
                    z: 0,
                    navn: 'x',
                    bygg: [],
                    hvem: 'venner',
                    pris: 3,
                    kasse: 0,
                } as never;
        }
        // Hvert mål kommer, og det kommer bare én gang.
        expect(rekke).toEqual(MAAL.map((m) => m.id));
        const nr = (id: string) => rekke.indexOf(id);
        // Du lager redskapen før du trenger den, og verden åpner seg etterpå.
        for (const [a, b] of [
            ['oks', 'hogg'],
            ['hogg', 'bru'],
            ['sekk', 'fisk'],
            ['hakke', 'ras'],
            ['skjold', 'seil'],
            ['reis', 'by'],
            ['prover', 'skjote'],
            ['skjote', 'teig'],
            ['sov', 'trollhule'],
            ['gard', 'hule'],
            ['ridedyr', 'vinge'],
            ['kjempe', 'skogkanten'],
            ['skogkanten', 'lysene'],
        ])
            expect(nr(a), `${a} før ${b}`).toBeLessThan(nr(b));
    });
    it('hopper over det du er for svak til, og tar det igjen når du er klar', () => {
        const s = spiller();
        for (const m of MAAL) if (m.id !== 'kjempe') s.gjort[m.n[0].replace('*', 'x')] = m.n[1];
        delete s.gjort['her:3'];
        delete s.gjort.ri;
        expect(naaMaal(s)?.id).toBe('ridedyr');
        expect(naaMaal(s, true)?.id).toBe('kjempe');
        s.xp.slaas = 1e9;
        expect(naaMaal(s)?.id).toBe('kjempe');
    });
    it('lar ingen gammel lagring stå fast eller miste noe', () => {
        for (const n of [12, 15, 18]) {
            const s = spiller({ sekk: gammelSekk(n), gjort: { vinge: 1 } });
            s.sekk[3] = { t: 'tre', n: 7 };
            fornyMaal(s);
            expect(s.sekk.length).toBeGreaterThan(n);
            expect(s.sekk.length).toBeLessThanOrEqual(MAKSSEKK);
            expect(s.sekk[3]).toEqual({ t: 'tre', n: 7 });
            const foer = s.sekk.length;
            fornyMaal(s);
            expect(s.sekk.length).toBe(foer);
        }
        expect(nySpiller('Ny', 2).sekk.length).toBe(LOMMER);
        // Småjobbene fra før er borte, og en lagring som har dem, virker like fullt.
        const t = { o: { id: 'silke9.3', slag: 'lever', n: 6, lonn: 22 }, fra: 0 },
            s = spiller({ gjort: { hogd: 4, ifred: 0, oppdrag: 3 } });
        Object.assign(s, { oppdrag: t, oppdragene: [t] });
        fornyMaal(s);
        expect(s).not.toHaveProperty('oppdrag');
        expect(s).not.toHaveProperty('oppdragene');
        expect(s.gjort.oppdrag).toBe(3);
        // Den som alt har slått Haugkallen, blir ikke sendt tilbake til enga.
        const langt = spiller({
            gjort: { vinge: 1, hogd: 90, hule: 5, rom: 6, 'kjempe:dal': 1, 'lagd:sverd1': 1 },
        });
        fornyMaal(langt);
        // Uten tomt får hen lov til å hente skjøtet først. Med tomt er det rett videre.
        expect(naaMaal(langt)?.id).toBe('skjote');
        langt.gjort.teig = langt.gjort.skjote = 1;
        expect(naaMaal(langt)?.id).toBe('ridedyr');
    });
    it('gir de som spilte før, det samme utstyret i den nye rekka', () => {
        const s = spiller({
            utstyr: { vaapen: 3, oks: 1, hakke: 0, klaer: 2 } as never,
            sekk: gammelSekk(15),
            gjort: { vinge: 1, hogd: 40 },
            x: 12,
            z: 9,
        });
        fornyMaal(s);
        expect(s.utstyr).toEqual({
            ...TOMT,
            ...{ vaapen: 5, oks: 2, hakke: 1, klaer: 3, bukser: 3, skuldre: 3, sekk: 3 },
        });
        expect(paaOya(s)).toBe(false);
        expect([s.x, s.z]).toEqual([12, 9]);
        fornyMaal(s);
        expect(s.utstyr.vaapen).toBe(5);
    });
    it('gir deg skjermen bit for bit', () => {
        const s = spiller(),
            alt: Skjermting[] = ['sekk', 'evner', 'mat', 'kart', 'penger', 'klokke', 'belte'];
        expect(alt.filter((d) => harFaatt(s, d))).toEqual([]);
        s.gjort.plukk = 1;
        expect(alt.filter((d) => harFaatt(s, d))).toEqual(['sekk']);
        s.gjort.iland = 1;
        expect(alt.filter((d) => harFaatt(s, d))).toEqual(alt.filter((d) => d !== 'belte'));
        // Krukkeboka kommer når du har noe å legge i den.
        legg(s.sekk, 'ild', 1);
        expect(harFaatt(s, 'belte')).toBe(true);
    });
    it('har et første sverd du får til med det Embla gir deg', () => {
        const op = OPPSKRIFTER.find((o) => o.id === 'sverd1')!;
        expect(op.niva).toBe(1);
        expect(op.inn.find(([t]) => t === 'barre')?.[1]).toBeLessThanOrEqual(3);
    });
});

describe('gårdene', () => {
    it('ligger på tørr, slak mark, nær byen og utenfor veien', () => {
        for (const g of GARDER) {
            for (let a = 0; a < 12; a++)
                for (const d of [0, 12, 24]) {
                    const x = g.x + Math.sin(a * 0.5236) * d,
                        z = g.z + Math.cos(a * 0.5236) * d;
                    expect(vannflate(x, z), g.navn).toBeLessThan(bakke(x, z));
                    expect(Math.abs(hoyde(x, z) - hoyde(g.x, g.z)), g.navn).toBeLessThan(6);
                }
            expect(veiVed(g.x, g.z).d).toBeGreaterThan(8);
            for (const s of STED)
                if (s.i) expect(Math.hypot(s.x - g.x, s.z - g.z)).toBeGreaterThan(120);
        }
        const d = Math.hypot(GARDER[0].x, GARDER[0].z) - BYRADIUS;
        expect(d).toBeGreaterThan(200);
        expect(d).toBeLessThan(500);
        // Fra den første gården er det kort til den første store hula.
        expect(Math.hypot(GARDER[0].x - DALGROTTA.x, GARDER[0].z - DALGROTTA.z)).toBeLessThan(450);
    });
    it('har akkurat de monstrene som teller, og ingen andre rett ved', () => {
        for (const g of GARDER) {
            const i = Math.floor(g.x / REIR),
                j = Math.floor(g.z / REIR);
            expect(reirI(i, j)).toMatchObject({ dyr: g.dyr, n: g.n, gard: true });
            expect(reirI(i, j, 0)).toBeNull();
            for (let a = -1; a <= 1; a++)
                for (let b = -1; b <= 1; b++) {
                    const r = reirI(i + a, j + b);
                    if (r && !r.gard) expect(Math.hypot(r.x - g.x, r.z - g.z)).toBeGreaterThan(45);
                }
        }
    });
    it('kan ikke bygges på', () => {
        for (const g of GARDER) expect(hvorforIkke(g.x + GARDSRAD * 0.5, g.z, [])).not.toBe('');
    });
    it('ligger ikke der hula eller leirtaket er', () => {
        for (const g of GARDER)
            for (const q of [TROLLHULA, LEIRTAKET])
                expect(Math.hypot(q.x - g.x, q.z - g.z)).toBeGreaterThan(80);
    });
    it('teller som det du har gjort', () => {
        const s = spiller({ gjort: { 'gard:solbakken': 1 } });
        expect(teller(s, 'gard:*')).toBe(1);
    });
});
