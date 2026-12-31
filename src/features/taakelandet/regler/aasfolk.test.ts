import { describe, expect, it } from 'vitest';
import * as A from './aasfolk';
import { BASERADIUS } from './baser';
import { erFerdig, ferdige, iGang, lettere, trinnet, videre } from './fortelling';
import { STED, bakke, leirplass, vannflate } from './kart';
import { loggen, stortFra } from './logg';
import { gyldigManus, harManus, stegManus, type Bane, type Manus } from './manus';
import { synligOppskrift, tilOppdrag } from './oppdragsting';
import { REIR, reirI } from './reir';
import * as K from './scener';
import { MAAL, fornyMaal, naaMaal, nySpiller } from './spiller';
import { OPPSKRIFTER, TING } from './ting';

type P = { x: number; z: number };
const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    M = STED[A.AASENE],
    B = A.AASBOKA,
    TRINN = { varde: A.V, ulv: A.U, halvard: A.H } as const,
    KAMPER = K.EGNE_KORT.filter((k) => k.id.startsWith('aas') || k.id === 'gneisten');

describe('stedene i Åsene', () => {
    it('ligger tørt, og unna den store monsterleiren', () => {
        const alle = { ...A } as Record<string, unknown>;
        for (const n of 'VOGNA STORVARDEN FALSK LEIR LOKKEVARDEN GRINDA BEITET HIET TROLLPLASS'.split(
            ' '
        )) {
            const p = alle[n] as P;
            expect(vannflate(p.x, p.z), n).toBeLessThan(bakke(p.x, p.z) - 0.4);
            expect(L(p, leirplass(A.AASENE)), n).toBeGreaterThan(55);
        }
        for (const p of [A.STORVARDEN, A.FALSK, A.LEIR, A.HIET])
            expect(L(p, M)).toBeGreaterThan(BASERADIUS + 20);
    });
    it('har ingen vanlige monstre der historien skjer', () => {
        for (const p of [A.STORVARDEN, A.FALSK, A.LEIR, A.HIET, A.VOGNA]) {
            const [a, b] = [Math.floor(p.x / REIR), Math.floor(p.z / REIR)];
            for (let i = a - 2; i <= a + 2; i++)
                for (let k = b - 2; k <= b + 2; k++) {
                    const r = reirI(i, k, 2.4);
                    if (r) expect(L(r, p)).toBeGreaterThan(28);
                }
        }
    });
});

describe('oppdragene i Åsene', () => {
    it('går bare framover, og har ett skritt i boka for hvert trinn', () => {
        const s = nySpiller('Rask rev', 0);
        for (const [o, t] of Object.entries(TRINN)) {
            expect(Math.max(...Object.values(t))).toBe(t.ferdig);
            expect(B.oppdrag[o as A.Aasoppdrag].skritt).toHaveLength(t.ferdig);
            for (let n = 1; n <= t.ferdig; n++) {
                expect(videre(s, B, o, n)).toBe(true);
                expect(videre(s, B, o, n)).toBe(false);
                expect(iGang(s, B, o)).toBe(n < t.ferdig);
            }
            expect(erFerdig(s, B, o)).toBe(true);
        }
        expect(ferdige(s, B)).toBe(3);
    });
    it('viser oppskriften bare mens du trenger den', () => {
        const naar: Record<string, [A.Aasoppdrag, number]> = {
            solspeil: ['varde', A.V.plan],
            halsbaand: ['ulv', A.U.flokk],
            baerestol: ['halvard', A.H.spurt],
        };
        for (const t of A.AASTING) {
            const [o, n] = naar[t],
                s = nySpiller('Rask rev', 0);
            expect(TING[t].navn).toBeTruthy();
            expect(OPPSKRIFTER.some((q) => q.id === t) && tilOppdrag(t)).toBe(true);
            expect(synligOppskrift(s, t)).toBe(false);
            videre(s, B, o, n);
            expect(synligOppskrift(s, t), t).toBe(true);
            videre(s, B, o, n + 1);
            expect(synligOppskrift(s, t)).toBe(false);
        }
    });
    it('sier høyst ti ord om gangen', () => {
        const ut: string[] = [];
        const les = (v: unknown): void => {
            if (typeof v === 'string') ut.push(v);
            else if (Array.isArray(v)) v.forEach(les);
        };
        Object.values(A.SIER).forEach(les);
        expect(ut.length).toBeGreaterThan(80);
        for (const t of ut) expect(t.split(' ').length, t).toBeLessThanOrEqual(10);
    });
    it('står i oppdragsboka, og historien er et eventyr', () => {
        const s = nySpiller('Rask rev', 0);
        Object.assign(s.gjort, { iland: 1, 'her:2': 1, 'sett:2': 1, 'aas:varde': 3 });
        const l = loggen(s).filter((p) => p.gruppe === 'aas');
        expect(l.map((p) => p.id)).toContain('aas:varde');
        expect(l.find((p) => p.id === 'aas:varde')!.steg.at(-1)).toMatchObject({
            tekst: 'Løp opp til varden som brenner',
            naa: true,
        });
        expect(stortFra('aas:varde:4')).toBe(6);
    });
});

describe('veien fra Byen til Åsene', () => {
    const til = (id: string) => {
        const s = nySpiller('Rask rev', 0);
        s.xp.slaas = 1500;
        for (const m of MAAL) {
            if (m.id === id) break;
            const [k, n] = m.n;
            s.gjort[k.replace('*', 'solbakken')] = Math.max(
                s.gjort[k.replace('*', 'solbakken')] ?? 0,
                n
            );
        }
        return s;
    };
    it('er neste mål for en ny spiller', () => {
        expect(naaMaal(til('aasene'))?.id).toBe('aasene');
        // Er du for svak ennå, tar pila deg til noe annet først.
        const s = til('aasene');
        s.xp.slaas = 0;
        expect(naaMaal(s)?.id).not.toBe('aasene');
    });
    it('sender ingen bakover i en gammel lagring', () => {
        const s = til('skogkanten');
        for (const k of Object.keys(s.gjort))
            if (/^(aas|elv|forbi):|^nyeveien$/.test(k)) delete s.gjort[k];
        s.gjort['kjempe:dal'] = 1;
        fornyMaal(s);
        expect(['aasene', 'elva']).not.toContain(naaMaal(s)?.id);
        // Men oppdraget er der fortsatt.
        expect(trinnet(s, B, 'varde')).toBe(0);
        expect(B.oppdrag.varde.kan({ gjort: { iland: 1 } })).toBe(true);
    });
});

describe('kampene i Åsene', () => {
    it('kan vinnes, og blir aldri vunnet mellom to flokker', () => {
        expect(KAMPER).toHaveLength(9);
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

    it('er ikke over når de to siste i en flokk faller samtidig', () => {
        const m: Manus = {
            id: K.AASSPEIL.id,
            nr: 7,
            x: M.x,
            z: M.z,
            r: 0,
            fro: 5,
            t: 0,
            fase: 0,
            ft: 0,
            styrke: 1,
            mer: 0,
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
        for (let i = 0; i < 100 && !m.over; i++) {
            for (const k of b.liste) k.liv = 0;
            stegManus(m, 0.1, b);
        }
        expect(m.over).toBe(true);
        expect(m.tomt).toBe(true);
        expect(b.liste.length).toBe(10);
    });
    it('lar ikke noen sove videre når trollet i sivet er slått', () => {
        const m: Manus = {
            id: 'elvtroll',
            nr: 7,
            x: M.x,
            z: M.z,
            r: 0,
            fro: 5,
            t: 0,
            fase: 0,
            ft: 0,
            styrke: 1,
            mer: 1,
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
        stegManus(m, 0.1, b);
        expect(b.liste.every((k) => k.sover)).toBe(true);
        expect(b.liste.length).toBe(2);
        b.liste.find((k) => k.dyr === 'troll')!.liv = 0;
        for (let i = 0; i < 3; i++) stegManus(m, 0.1, b);
        expect(b.liste.filter((k) => k.liv > 0 && k.sover)).toEqual([]);
        expect(b.liste.length).toBeGreaterThan(2);
    });
    it('blir lettere for den som taper', () => {
        expect(lettere()).toBe(1);
        expect(lettere(2)).toBeLessThan(lettere(1));
        expect(lettere(50)).toBeGreaterThan(0.4);
    });
});
