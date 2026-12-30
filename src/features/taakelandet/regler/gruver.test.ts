import { describe, expect, it } from 'vitest';
import { belonninger, kan } from './evner';
import { GRUVER, GRUVERAD, GRUVETING, gruveVed } from './gruver';
import { STED, bakke, elvVed, hoyde, vannflate, veiVed } from './kart';
import { MERMALM } from './malm';
import { BREDDE, HENT, KRONE, RUTE, erStein, lagRute, type Ting } from './natur';
import { nivaVed } from './nivaer';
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
            expect(hoy - lav, g.id).toBeLessThan(6);
            expect(veiVed(g.x, g.z).d, g.id).toBeLessThan(85);
            expect(veiVed(g.x, g.z).d, g.id).toBeGreaterThan(GRUVERAD);
            expect(elvVed(g.x, g.z).d, g.id).toBeGreaterThan(20);
        }
    });
    it('har steinene sine, med plass til å gå mellom dem og uten trær oppå', () => {
        for (const g of GRUVER) {
            const alle = rundt(g.x, g.z),
                steiner = alle.filter(
                    (t) => erStein(t.slag) && Math.hypot(t.x - g.x, t.z - g.z) < GRUVERAD
                );
            expect(steiner.filter((t) => t.slag === g.malm).length, g.id).toBeGreaterThan(5);
            for (const a of steiner)
                for (const b of steiner)
                    if (a !== b)
                        expect(
                            Math.hypot(a.x - b.x, a.z - b.z) -
                                BREDDE[a.slag] * a.s -
                                BREDDE[b.slag] * b.s,
                            g.id
                        ).toBeGreaterThan(0.75);
            if (g.ring.length)
                for (const t of alle)
                    if (KRONE[t.slag] && t.slag !== 'blokk')
                        expect(
                            Math.hypot(t.x - g.x, t.z - g.z) - KRONE[t.slag]! * t.s,
                            `${g.id} ${t.slag}`
                        ).toBeGreaterThan(9);
        }
        const lagt = [...GRUVETING, ...MERMALM];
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
        expect(gruveVed(STED[0].x, STED[0].z, 40)).toBeNull();
    });
    it('gir jern der en med kobberutstyr kan ferdes', () => {
        const g = GRUVER.find((q) => q.id === 'jern')!;
        expect(Math.hypot(g.x, g.z)).toBeLessThan(700);
        expect(nivaVed(g.x, g.z)).toBeLessThan(8);
    });
    it('holder deg i gang: ringen er nesten fylt når du er rundt', () => {
        // Slik en på nivået gruva er laget for, går fra stein til stein.
        const hakke = { kobber: 1, jern: 2, glo: 3, stjerne: 4, edelstein: 4, frost: 3 } as const;
        for (const g of GRUVER) {
            const ring = g.ring.length
                    ? g.ring
                    : (['kobber', 'kobber', 'kobber', 'kobber', 'kobber', 'kobber'] as const),
                kan_ = ring.filter((s) => (HENT[s]!.niva ?? 1) <= g.niva);
            let runde = 0;
            for (const s of kan_) runde += hakketid(s, hakke[g.id as 'jern'], g.niva) + 1.5;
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
            tid = Math.max(...g.ring.map((s) => HENT[s]!.tilbake)),
            xp = g.ring.reduce((a, s) => a + HENT[s]!.xp, 0),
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
