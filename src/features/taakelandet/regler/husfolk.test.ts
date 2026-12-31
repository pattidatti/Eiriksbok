import { kampxpFor } from './ting';
import { HUSNIVA } from './husfolk';
import { describe, expect, it } from 'vitest';
import * as A from './husfolk';
import { BASERADIUS } from './baser';
import { erFerdig, videre } from './fortelling';
import { STED, bakke, leirplass, vannflate } from './kart';
import { SJEFER, VERV } from './kryp';
import { loggen, stortFra } from './logg';
import { gyldigManus, harManus, stegManus, type Bane, type Manus } from './manus';
import { synligOppskrift, tilOppdrag } from './oppdragsting';
import { REIR, reirI } from './reir';
import * as K from './scener';
import { MAAL, naaMaal, nySpiller } from './spiller';
import { BELTE, OPPSKRIFTER, STORSTABEL } from './ting';

type P = { x: number; z: number };
const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    M = STED[3],
    KAMPER = [K.HUSPORT, K.HUSHULL, K.HUSSTI, K.HUSSNELLE, K.NOSTEMOR],
    STEDER = [A.PORTPLASSEN, A.HULLET, A.HALVVEIS, A.SNELLA, A.DAGSLYSET];

describe('stedene i historien om huset', () => {
    it('ligger tørt, og unna den store monsterleiren', () => {
        for (const p of [...STEDER, ...A.TRAADEN, A.NYHUSET]) {
            expect(vannflate(p.x, p.z)).toBeLessThan(bakke(p.x, p.z) - 0.3);
            expect(L(p, leirplass(3))).toBeGreaterThan(48);
        }
        // Rett utenfor palisaden, men så nær at Gunnhild ser røyken fra pipa.
        expect(L(A.NYHUSET, M)).toBeGreaterThan(38);
        expect(L(A.NYHUSET, M)).toBeLessThan(BASERADIUS + 10);
    });
    it('har en tråd du kan gå langs, og en slak plass til kampene', () => {
        A.TRAADEN.slice(1).forEach((p, i) => {
            const q = A.TRAADEN[i],
                n = Math.ceil(L(p, q) / 2);
            for (let k = 0; k < n; k++) {
                const h = (u: number) => bakke(q.x + (p.x - q.x) * u, q.z + (p.z - q.z) * u);
                expect(Math.abs(h((k + 1) / n) - h(k / n)) / (L(p, q) / n), `${i}`).toBeLessThan(
                    0.75
                );
            }
        });
        for (const p of STEDER)
            for (let a = 0; a < 6.28; a += 0.7)
                expect(
                    Math.abs(bakke(p.x + Math.sin(a) * 9, p.z + Math.cos(a) * 9) - bakke(p.x, p.z)),
                    `${Math.round(p.x - M.x)},${Math.round(p.z - M.z)} ${a.toFixed(1)}`
                ).toBeLessThan(4.5);
    });
    it('har ingen vanlige monstre der historien skjer', () => {
        for (const p of STEDER) {
            const [a, b] = [Math.floor(p.x / REIR), Math.floor(p.z / REIR)];
            for (let i = a - 2; i <= a + 2; i++)
                for (let k = b - 2; k <= b + 2; k++) {
                    const r = reirI(i, k, 2.4);
                    if (r) expect(L(r, p)).toBeGreaterThan(28);
                }
        }
    });
});

describe('oppdraget om huset', () => {
    const s0 = () => {
        const s = nySpiller('Rask rev', 0);
        Object.assign(s.gjort, { iland: 1, 'her:3': 1, 'skog:vev': 3, 'skog:dor': 3 });
        return s;
    };
    it('begynner når Vetle og døra er i orden, og går bare framover', () => {
        const s = s0(),
            b = A.HUSBOKA;
        expect(A.klarForHuset(s)).toBe(true);
        expect(A.klarForHuset({ gjort: { 'skog:vev': 3 } })).toBe(false);
        expect(b.oppdrag.hus.skritt).toHaveLength(A.H.ferdig);
        for (let n = 1; n <= A.H.ferdig; n++) {
            expect(videre(s, b, 'hus', n)).toBe(true);
            expect(videre(s, b, 'hus', n)).toBe(false);
            // Snella må kunne lages helt til du har satt den opp, også om du mister den.
            expect(synligOppskrift(s, 'snelle')).toBe(n >= A.H.hullet && n < A.H.snelle);
            expect(A.traadNede(s)).toBe(n === A.H.sti);
        }
        expect(erFerdig(s, b, 'hus')).toBe(true);
        expect(tilOppdrag('snelle') && OPPSKRIFTER.some((q) => q.id === 'snelle')).toBe(true);
    });
    it('sier høyst ti ord om gangen', () => {
        const ut: string[] = [];
        const les = (v: unknown): void => {
            if (typeof v === 'string') ut.push(v);
            else if (Array.isArray(v)) v.forEach(les);
        };
        Object.values(A.SIER).forEach(les);
        expect(ut.length).toBeGreaterThan(60);
        for (const t of ut) expect(t.split(' ').length, t).toBeLessThanOrEqual(10);
    });
    it('står på siden til Skogkanten i oppdragsboka', () => {
        const s = s0();
        s.gjort['hus:hus'] = 3;
        const p = loggen(s).find((q) => q.id === 'hus:hus')!;
        expect(p.gruppe).toBe('skog');
        expect(p.steg.at(-1)).toMatchObject({ tekst: 'Følg tråden gjennom skogen', naa: true });
        expect(stortFra('hus:hus:4')).toBe(8);
        expect(stortFra('')).toBe(null);
    });
    it('er det neste målet etter Skogkanten når du er sterk nok', () => {
        const s = s0();
        for (const m of MAAL) {
            if (m.id === 'huset') break;
            const k = m.n[0].replace('*', 'solbakken');
            s.gjort[k] = Math.max(s.gjort[k] ?? 0, m.n[1]);
        }
        expect(naaMaal(s)?.id).not.toBe('huset');
        s.xp.slaas = kampxpFor(HUSNIVA);
        expect(naaMaal(s)?.id).toBe('huset');
        s.gjort['hus:hus'] = A.H.ferdig;
        expect(naaMaal(s)?.id).toBe('ridedyr');
    });
    it('gir et belte tjeneren godtar', () => {
        expect(BELTE[2].stabel).toBeGreaterThan(BELTE[1].stabel);
        expect(BELTE[2].stabel).toBeLessThanOrEqual(STORSTABEL);
    });
});

describe('kampene om huset', () => {
    it('kan vinnes, og blir aldri vunnet mellom to flokker', () => {
        expect(VERV.indexOf(SJEFER.noste ? 'noste' : 'vakt') + 1).toBeLessThanOrEqual(15);
        for (const kort of KAMPER)
            for (const mer of [0, 5]) {
                expect(harManus(kort.id), kort.id).toBe(true);
                const m: Manus = {
                    id: kort.id,
                    nr: 7,
                    x: M.x,
                    z: M.z,
                    r: 0,
                    fro: 5,
                    t: 0,
                    fase: 0,
                    ft: 0,
                    styrke: 2,
                    mer,
                    flagg: 0,
                    n: -1,
                    d: [],
                };
                const b: Bane = {
                    liste: [],
                    folk: [{ id: 0, x: m.x, z: m.z, r: 0, fart: 0, borte: false, lys: false }],
                    kolliderer: () => {},
                    ny: (k) => void b.liste.push(k),
                    fjern: () => {},
                };
                let felt = 0;
                for (let i = 0; i < 600 && !m.over; i++) {
                    stegManus(m, 0.1, b);
                    if (m.over) break;
                    expect(gyldigManus(m), kort.id).toBe(true);
                    expect(b.liste.filter((k) => k.liv > 0).length).toBeLessThanOrEqual(12);
                    // Ingen tusser her, heller ikke når dere er mange.
                    expect(b.liste.some((k) => k.dyr === 'tusse')).toBe(false);
                    const k = b.liste.find((q) => q.liv > 0);
                    if (k) {
                        k.liv = 0;
                        felt++;
                    }
                }
                expect(m.over, kort.id).toBe(true);
                expect(m.fase, kort.id).not.toBe(9);
                expect(felt, kort.id).toBeGreaterThanOrEqual(1);
            }
    });
});

describe('veien videre fra Skogkanten', () => {
    it('går til Byen, men først når huset er ferdig hvis du er sterk nok til det', () => {
        const s = { gjort: {} as Record<string, number> };
        expect(A.ferdigISkogen(s, 14)).toBe(false);
        Object.assign(s.gjort, { 'skog:vev': 3, 'skog:dor': 3, 'skog:stovel': 5, 'skog:gryte': 2 });
        expect(A.ferdigISkogen(s, A.HUSNIVA - 1)).toBe(true);
        expect(A.ferdigISkogen(s, A.HUSNIVA)).toBe(false);
        s.gjort['hus:hus'] = A.H.ferdig;
        expect(A.ferdigISkogen(s, A.HUSNIVA)).toBe(true);
    });
});
