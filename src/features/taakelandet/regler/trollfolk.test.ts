import { describe, expect, it } from 'vitest';
import { BASERADIUS } from './baser';
import { erFerdig, videre } from './fortelling';
import { STED, bakke, leirplass, vannflate } from './kart';
import { KLATREVEIER } from './klatreveier';
import { loggen, stortFra, ANNET } from './logg';
import { gyldigManus, harManus, stegManus, type Bane, type Manus } from './manus';
import { REIR, reirI } from './reir';
import { EGNE_KORT } from './scener';
import { MAAL, MAALNIVA, nySpiller } from './spiller';
import { OPPSKRIFTER } from './ting';
import * as A from './trollfolk';

type P = { x: number; z: number };
const KAMPER = EGNE_KORT.filter((k) => k.id.startsWith('bok')),
    L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    M = STED[1],
    STEDER = {
        hytta: A.HYTTA,
        baalet: A.BRENNBAALET,
        graven: A.GRAVHAUGEN,
        haanda: A.STEINHAANDA,
        ringen: A.STEINRINGEN,
    };

describe('stedene i historien om Svartboka', () => {
    it('ligger tørt, utenfor basen og unna den store leiren', () => {
        for (const [n, p] of Object.entries(STEDER)) {
            expect(vannflate(p.x, p.z), n).toBeLessThan(bakke(p.x, p.z) - 0.4);
            expect(L(p, M), n).toBeGreaterThan(BASERADIUS + 20);
            expect(L(p, leirplass(1)), n).toBeGreaterThan(55);
        }
    });
    it('har ingen vanlige monstre der det skjer', () => {
        for (const [n, p] of Object.entries(STEDER)) {
            const [a, b] = [Math.floor(p.x / REIR), Math.floor(p.z / REIR)];
            for (let i = a - 2; i <= a + 2; i++)
                for (let k = b - 2; k <= b + 2; k++) {
                    const r = reirI(i, k, 2.4);
                    if (r) expect(L(r, p), n).toBeGreaterThan(28);
                }
        }
    });
    it('har steinhånda som en egen klatrevei', () => {
        expect(KLATREVEIER.some((k) => L(k, A.STEINHAANDA) < 1)).toBe(true);
    });
});

describe('oppdraget om Svartboka', () => {
    it('går bare framover, og har ett skritt i boka for hvert trinn', () => {
        const s = nySpiller('Rask rev', 0),
            B = A.SVARTBOKA;
        expect(B.oppdrag.boka.skritt).toHaveLength(A.S.ferdig);
        for (let n = 1; n <= A.S.ferdig; n++) {
            expect(videre(s, B, 'boka', n)).toBe(true);
            expect(videre(s, B, 'boka', n)).toBe(false);
        }
        expect(erFerdig(s, B, 'boka')).toBe(true);
    });
    it('sier høyst ti ord om gangen', () => {
        const ut: string[] = [];
        const les = (v: unknown): void => {
            if (typeof v === 'string') ut.push(v);
            else if (Array.isArray(v)) v.forEach(les);
        };
        Object.values(A.SIER).forEach(les);
        for (const t of ut) expect(t.split(' ').length, t).toBeLessThanOrEqual(10);
    });
    it('står i oppdragsboka først når du er sterk nok', () => {
        const s = nySpiller('Rask rev', 0);
        Object.assign(s.gjort, { iland: 1, 'her:1': 1 });
        const har = () => loggen(s).find((p) => p.id === 'svart:boka');
        expect(har()).toBeUndefined();
        s.gjort['svart:klar'] = 1;
        expect(har()?.status).toBe('ny');
        s.gjort['svart:boka'] = A.S.bok;
        expect(har()?.status).toBe('paagaar');
        expect(stortFra('svart:boka:5')).toBe(10);
        expect(stortFra('svart:boka:5')).not.toBe(ANNET);
    });
    it('er et mål i eventyret, fra nivået Haldis roper på deg', () => {
        const m = MAAL.find((q) => q.id === 'svartboka')!;
        expect(m.n).toEqual(['svart:boka', A.S.ferdig]);
        expect(MAALNIVA.svartboka).toBe(A.BOKNIVA);
    });
    it('bruker ting du finner tidlig til den første runa', () => {
        const o = OPPSKRIFTER.find((q) => q.id === 'leirrune')!;
        expect(o.inn.map(([t]) => t).sort()).toEqual(['leire', 'stein', 'urt']);
        expect(o.niva).toBe(1);
    });
});

describe('kampene om Svartboka', () => {
    it('kan vinnes, og blir aldri vunnet mellom to flokker', () => {
        expect(KAMPER).toHaveLength(5);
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
                    styrke: 1.4,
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
