import { describe, expect, it } from 'vitest';
import { BASER, BASERADIUS } from './baser';
import { BYRADIUS, STED, linjene, veiVed } from './kart';
import { Reirvakt } from './reir';
import { FORAN, STREIFTID, streifRundt } from './streif';
import { GRENDER, HISTORIESTEDER } from './tomter';
import type { Kryp } from './kryp';

const alle = () => [...streifRundt(0, 0, 1400)].map((g) => g.s);
/** Kjører vakta der eleven står, og gir de små gruppene den har fylt. */
const kjor = (vakt: Reirvakt, liste: Kryp[], naa: number, p: { x: number; z: number }) =>
    vakt.steg(
        naa,
        [p],
        liste,
        () => 1,
        (k) => liste.push(k),
        (l) => liste.splice(0, liste.length, ...liste.filter((k) => !l.includes(k)))
    );
const smaa = (liste: Kryp[]) => liste.filter((k) => k.bo?.[0] === 'S');

describe('smågruppene', () => {
    it('står aldri i Byen, i en base, på en tomt, på veien eller i en historie', () => {
        const l = alle(),
            historier = HISTORIESTEDER();
        expect(l.length).toBeGreaterThan(500);
        for (const s of l) {
            expect(Math.hypot(s.x, s.z)).toBeGreaterThan(BYRADIUS + 17);
            expect(veiVed(s.x, s.z).d).toBeGreaterThanOrEqual(19);
            for (const b of BASER)
                if (b.i)
                    expect(Math.hypot(STED[b.i].x - s.x, STED[b.i].z - s.z)).toBeGreaterThan(
                        BASERADIUS + 20
                    );
            for (const g of GRENDER)
                for (const t of g.tomter)
                    expect(Math.hypot(t.x - s.x, t.z - s.z)).toBeGreaterThanOrEqual(34);
            for (const [p, r] of historier)
                expect(Math.hypot(p.x - s.x, p.z - s.z)).toBeGreaterThan(r * 0.7);
            expect(s.n).toBeGreaterThan(0);
            expect(s.n).toBeLessThanOrEqual(3);
        }
    }, 30_000);
    it('finnes rett utenfor Byen, og er få og svake der', () => {
        for (let a = 0; a < 8; a++) {
            const x = Math.sin(a * 0.785) * 120,
                z = Math.cos(a * 0.785) * 120,
                naere = [...streifRundt(x, z, 65)];
            expect(naere.length).toBeGreaterThan(0);
            for (const { s } of naere) if (s.niva < 3) expect(s.n).toBeLessThanOrEqual(2);
        }
    });
    it('går det greit å finne noen langs veien', () => {
        let ute = 0,
            med = 0;
        for (const v of linjene().veier.slice(0, 3))
            for (let k = 10; k < v.x.length; k += 10) {
                if (STED.some((q) => Math.hypot(q.x - v.x[k], q.z - v.z[k]) < 130)) continue;
                ute++;
                if (streifRundt(v.x[k], v.z[k], 60).next().value) med++;
            }
        expect(med / ute).toBeGreaterThan(0.8);
    });
    it('dukker ikke opp rett foran deg, og kommer tilbake en stund etter at de er slått', () => {
        const [g] = streifRundt(120, 0, 200),
            p = { x: g.s.x + 50, z: g.s.z },
            vakt = new Reirvakt(),
            liste: Kryp[] = [];
        kjor(vakt, liste, 0, p);
        expect(smaa(liste).some((k) => k.bo === g.id)).toBe(true);
        for (const k of smaa(liste))
            expect(Math.hypot(k.x - p.x, k.z - p.z)).toBeGreaterThan(FORAN - 4);
        liste.length = 0;
        kjor(vakt, liste, 1, p);
        kjor(vakt, liste, 2, p);
        expect(liste.some((k) => k.bo === g.id)).toBe(false);
        kjor(vakt, liste, STREIFTID + 5, p);
        expect(liste.some((k) => k.bo === g.id)).toBe(true);
    });
});
