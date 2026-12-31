import { describe, expect, it } from 'vitest';
import { belonninger, kan } from './evner';
import { GRUVER, GRUVERAD, GRUVETING, gruveVed, iBerget, iGruva, tilTraakk } from './gruver';
import { BASELAND } from './baser';
import { funnIVeien } from './funn';
import { AAPNINGER } from './huler';
import { STED, bakke, elvVed, hoyde, landsdel, leirplass, vannflate, veiVed } from './kart';
import { BREDDE, HENT, KRONE, RUTE, lagRute, type Ting } from './natur';
import { reirI } from './reir';
import { nySpiller, tren } from './spiller';
import { REIR } from './storleirer';
import { REDSKAP, TING, xpFor } from './ting';

const rundt = (x: number, z: number): Ting[] => {
    const ut: Ting[] = [],
        i0 = Math.floor(x / RUTE),
        j0 = Math.floor(z / RUTE);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) ut.push(...lagRute(i0 + i, j0 + j));
    return ut;
};
/** Et hakk tar 0,42 sekunder, og det tredje slår halvannen gang så hardt. */
const hakketid = (slag: Ting['slag'], hakke: 1 | 2 | 3 | 4 | 5, niva: number) =>
    Math.ceil(HENT[slag]!.liv / (REDSKAP[hakke].kraft * (1 + niva * 0.012) * 1.17)) * 0.42;

const lagt = GRUVETING;
describe('gruvene', () => {
    it('står på tørt og ganske flatt land, nær en vei', () => {
        for (const g of GRUVER) {
            let lav = 1e9,
                hoy = -1e9;
            for (let k = 0; k < 16; k++) {
                const x = g.x + Math.sin(k * 0.39) * (k % 2 ? 11 : 6),
                    z = g.z + Math.cos(k * 0.39) * (k % 2 ? 11 : 6);
                lav = Math.min(lav, hoyde(x, z));
                hoy = Math.max(hoy, hoyde(x, z));
                expect(vannflate(x, z), g.id).toBeLessThan(bakke(x, z));
            }
            expect(hoy - lav, g.id).toBeLessThan(14);
            expect(veiVed(g.x, g.z).d, g.id).toBeLessThan(90);
            expect(veiVed(g.x, g.z).d, g.id).toBeGreaterThan(GRUVERAD);
            expect(elvVed(g.x, g.z).d, g.id).toBeGreaterThan(20);
        }
    });
    it('har malmen i berget, der du når den, uten trær i veien', () => {
        for (const g of GRUVER) {
            const alle = rundt(g.x, g.z),
                mine = alle.filter((t) =>
                    lagt.some(([slag, x, z]) => t.slag === slag && t.x === x && t.z === z)
                );
            expect(mine.length, g.id).toBe(g.aarer.length);
            mine.forEach((t, i) => {
                const hvem = `${g.id} ${t.slag} ${i}`;
                // Den stikker ut av ett berg, og er ikke gjemt inne i et annet.
                expect(iBerget(g, t.x, t.z, 0.4), hvem).toBe(true);
                expect(
                    g.fjell.filter(([a, b, r]) => {
                        const [x, z] = iGruva(g, a, b);
                        return Math.hypot(x - t.x, z - t.z) < r * 0.62;
                    }).length,
                    hvem
                ).toBe(0);
                // Du kan stå rett foran den.
                const b = BREDDE[t.slag] * t.s + 0.5,
                    x = t.x + Math.sin(t.r) * b,
                    z = t.z + Math.cos(t.r) * b;
                expect(iBerget(g, x, z, 0.3), hvem).toBe(false);
                expect(tilTraakk(g, x, z), hvem).toBeLessThan(0);
                expect(Math.abs(bakke(x, z) - t.y), hvem).toBeLessThan(2.6);
                for (const q of mine)
                    if (q !== t)
                        expect(Math.hypot(q.x - t.x, q.z - t.z), hvem).toBeGreaterThan(1.7);
            });
            for (const t of alle)
                if (KRONE[t.slag] && !mine.includes(t))
                    expect(tilTraakk(g, t.x, t.z), `${g.id} ${t.slag}`).toBeGreaterThan(
                        KRONE[t.slag]! * t.s
                    );
        }
        for (const [slag, x, z] of lagt)
            expect(
                lagRute(Math.floor(x / RUTE), Math.floor(z / RUTE)).filter(
                    (t) => t.slag === slag && t.x === x && t.z === z
                ).length
            ).toBe(1);
    });
    it('er fri for monstre, så du får hakke i fred', () => {
        for (const g of GRUVER)
            for (let a = -2; a <= 2; a++)
                for (let b = -2; b <= 2; b++) {
                    const r = reirI(Math.floor(g.x / REIR) + a, Math.floor(g.z / REIR) + b);
                    if (r) expect(Math.hypot(r.x - g.x, r.z - g.z), g.id).toBeGreaterThan(55);
                }
        // Heller ikke oppå noe annet som ligger i landet.
        for (const g of GRUVER) {
            expect(funnIVeien(g.x, g.z, GRUVERAD), g.id).toBe(false);
            for (const h of AAPNINGER)
                expect(Math.hypot(h.x - g.x, h.z - g.z), g.id).toBeGreaterThan(36);
        }
        expect(gruveVed(STED[0].x, STED[0].z, 40)).toBeNull();
    });
    it('ligger ved den første basen som trenger malmen', () => {
        // Se VERDENSPLAN.md, del 3. Jern er grunnen til å dra til Fjellet, og skal ikke finnes i Dalen.
        const BASE: Record<string, number> = {
            ...{ kobber: 0, jern: 8, frost: 10, glo: 11, edelstein: 13, stjerne: 16 },
            ...{ trappene: 2, dammen: 1, stillaset: 9, lavaroret: 12, geoden: 13 },
            ...{ krystallene: 14, beina: 15, stubben: 17 },
        };
        for (const g of GRUVER) {
            const s = STED[BASE[g.id]],
                d = Math.hypot(g.x - s.x, g.z - s.z);
            // Lavarøret ligger ved veien, halvveis til Krateret.
            expect(d, g.id).toBeLessThan(g.id === 'lavaroret' ? 900 : 380);
            if (!s.i) continue;
            expect(landsdel(g.x, g.z), g.id).toBe(s.land);
            expect(d - GRUVERAD, g.id).toBeGreaterThan(BASELAND);
            for (const q of STED)
                if (q.i)
                    expect(
                        Math.hypot(leirplass(q.i).x - g.x, leirplass(q.i).z - g.z),
                        g.id
                    ).toBeGreaterThan(95);
        }
        expect(lagt.some(([slag, x, z]) => slag === 'jern' && landsdel(x, z) === 'dal')).toBe(
            false
        );
    });
    it('holder deg i gang: den første er nesten tilbake når du er rundt', () => {
        // Slik en på nivået gruva er laget for, går fra stein til stein.
        const hakke: Partial<Record<Ting['slag'], 1 | 2 | 3 | 4>> = {
            ...{ kobber: 1, jern: 2, varmestein: 3, stjernemalm: 4, edelstein: 4, is: 3 },
        } as const;
        for (const g of GRUVER) {
            const ring = g.aarer.map((q) => q[0]),
                kan_ = ring.filter((s) => (HENT[s]!.niva ?? 1) <= g.niva);
            let runde = 0;
            for (const s of kan_) runde += hakketid(s, hakke[g.malm]!, g.niva) + 1.5;
            const vent = HENT[g.malm]!.tilbake - runde;
            expect(vent, g.id).toBeLessThan(15);
        }
    });
});

describe('Grave fra 1 til 99', () => {
    it('gir noe nytt hele veien', () => {
        const l = belonninger('grave').map((b) => b.niva);
        for (let i = 1; i < l.length; i++)
            expect(l[i] - l[i - 1], `${l[i]}`).toBeLessThanOrEqual(10);
        expect(Math.max(...l)).toBe(99);
        for (const b of belonninger('grave')) expect(b.om.split(' ').length).toBeLessThan(13);
    });
    it('sier hvor malmen er', () => {
        const jern = belonninger('grave').find((b) => b.ikon === 'jern' && !b.evne)!;
        expect(jern.om).toContain('Jerngruva');
    });
    it('tar lang tid til toppen, men ikke for evig', () => {
        // Beste jevne tempo: 10 steiner i ringen, omtrent slik ringen er lagt opp.
        const g = GRUVER.find((q) => q.id === 'edelstein')!,
            tid = Math.max(...g.aarer.map((q) => HENT[q[0]]!.tilbake)),
            xp = g.aarer.reduce((a, q) => a + HENT[q[0]]!.xp, 0),
            timer = xpFor(99) / ((xp / tid) * 3600);
        expect(timer).toBeGreaterThan(40);
        expect(timer).toBeLessThan(110);
        // Tjeneren godtar 20 i sekundet. Ingen ærlig spiller skal være i nærheten av det.
        expect(xp / tid).toBeLessThan(17);
    });
    it('åpner evnene på nivået sitt', () => {
        const s = nySpiller('Prøve', 1);
        tren(s, 'grave', xpFor(50));
        expect(kan(s, 'jordskjelv')).toBe(true);
        expect(kan(s, 'skarptblikk')).toBe(false);
        expect(TING.edelstein.pris).toBeGreaterThan(TING.stjernemalm.pris);
    });
});
