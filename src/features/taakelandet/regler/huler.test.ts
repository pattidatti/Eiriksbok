// De små hulene: alle skal kunne gås gjennom, og ligge der en elev kan komme til dem.

import { describe, expect, it, vi } from 'vitest';
import {
    ANTALLROM,
    PORTEN,
    TROLLROM,
    beboere,
    hvilerom,
    inne,
    lagHule,
    nedgang,
    seerI,
} from './hule';
import { TING } from './ting';
import { AAPNINGER, HULER, huletall, smaahule } from './huler';
import { bakke, vannflate } from './kart';
import { LISTEFART, URO, ARTER, saarbar, skad, stegKryp, type Kryp, type Treff } from './kryp';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';
import { hvorforIkke } from './teig';

// Mange tusen steg i hver prøve. På en travel maskin tar det mer enn de fem sekundene som er vanlig.
vi.setConfig({ testTimeout: 60_000 });

describe('de hemmelige hulene', () => {
    it('har ett tall hver, og Dalgrotta blir aldri en av dem', () => {
        for (const h of HULER)
            for (const dag of [0, 20816, 20999, 21000])
                expect(smaahule(huletall(h, dag))?.id).toBe(h.id);
        expect(smaahule(9972)).toBeNull();
        expect(lagHule(1).antall).toBe(ANTALLROM);
        expect(new Set(HULER.map((h) => h.id)).size).toBe(HULER.length);
    });
    it('har stige, monstre og en stor kiste du kommer fram til', () => {
        for (const s of HULER)
            for (let dag = 20816; dag < 20828; dag++) {
                const h = lagHule(huletall(s, dag)),
                    kiste = h.skatter.find((q) => q.id === 'kH');
                expect(h.antall).toBe(s.hvem.length);
                expect(h.pynt.filter((p) => p.slag === 'stige')).toHaveLength(1);
                expect(kiste, `${s.id} ${dag}`).toBeTruthy();
                expect(inne(h, kiste!.x, kiste!.z)).toBeLessThan(-1);
                const n = s.hvem.flat().reduce((a, [, k]) => a + k, 0);
                expect(beboere(h).length, `${s.id} ${dag}`).toBeGreaterThanOrEqual(n * 0.75);
            }
    });
    it('har en åpning på tørt land, med plass foran og fjell bak', () => {
        for (const h of AAPNINGER) {
            const y = bakke(h.x, h.z),
                ux = Math.sin(h.r),
                uz = Math.cos(h.r);
            expect(vannflate(h.x, h.z), h.id).toBeLessThan(y);
            // En haug har ikke noe berg bak seg. Den er sitt eget berg.
            if (!h.haug) expect(bakke(h.x - ux * 8, h.z - uz * 8) - y, h.id).toBeGreaterThan(4);
            expect(Math.abs(bakke(h.x + ux * 5, h.z + uz * 5) - y), h.id).toBeLessThan(3);
            expect(hvorforIkke(h.x + ux * 8, h.z + uz * 8), h.id).not.toBe('');
        }
    });
    it('har en kjempe innerst i de to farligste, og de tåler sitt eget', () => {
        for (const [id, slag] of [
            ['ishall', 'is'],
            ['glo', 'ild'],
        ] as const) {
            const h = lagHule(
                    huletall(
                        HULER.find((q) => q.id === id)!,
                        3
                    )
                ),
                sjefer = beboere(h).filter((k) => k.dyr === 'kjempe');
            expect(sjefer).toHaveLength(1);
            expect(sjefer[0].taaler).toBe(slag);
        }
    });
    it('har et bål ved inngangen, piler videre og en stige ut fra siste rom', () => {
        for (const s of AAPNINGER)
            for (let dag = 20816; dag < 20828; dag++) {
                const h = lagHule(huletall(s, dag)),
                    hvem = `${s.id} ${dag}`,
                    baal = h.pynt.find((p) => p.slag === 'baal' && p.rom === 1);
                expect(baal, hvem).toBeTruthy();
                expect(inne(h, baal!.x, baal!.z), hvem).toBeLessThan(-0.8);
                expect(
                    h.dorer.map((d) => d.rom),
                    hvem
                ).toEqual(Array.from({ length: h.antall - 1 }, (_, i) => i + 1));
                expect(h.snarvei?.rom, hvem).toBe(h.antall);
                expect(inne(h, h.snarvei!.x, h.snarvei!.z), hvem).toBeLessThan(-0.8);
                // Du skal ikke lande oppi kista når du tar stigen.
                const k = h.skatter.find((q) => q.id === 'kH')!;
                expect(Math.hypot(k.x - h.snarvei!.x, k.z - h.snarvei!.z), hvem).toBeGreaterThan(
                    1.8
                );
            }
    });
});

describe('porten til Haugkallen', () => {
    const dager = Array.from({ length: 60 }, (_, i) => (20816 + i) % 9973);
    it('har bål, gryte, stige og kiste, og ingen som bor der', () => {
        for (const dag of dager) {
            const h = lagHule(dag),
                her = (slag: string) => h.pynt.find((p) => p.slag === slag && p.rom === PORTEN);
            for (const slag of ['baal', 'gryte', 'stige', 'totem'])
                expect(her(slag), `${slag} ${dag}`).toBeTruthy();
            expect(h.skatter.find((k) => k.id === `k${PORTEN}`)?.innhold).toContainEqual([
                'ild',
                3,
            ]);
            const rom = h.rom[PORTEN - 1];
            for (const k of beboere(h))
                expect(Math.hypot(k.x - rom.x, k.z - rom.z), `${k.dyr} ${dag}`).toBeGreaterThan(
                    rom.r
                );
        }
    });
    it('ligger rett foran ham: du går forbi bålet, og er framme på noen sekunder', () => {
        for (const dag of dager) {
            const h = lagHule(dag),
                [fra, her, sal] = [h.rom[PORTEN - 2], h.rom[PORTEN - 1], h.rom[ANTALLROM - 1]],
                b = h.pynt.find((p) => p.slag === 'baal' && p.rom === PORTEN)!,
                // Så langt fra bålet er du på det nærmeste når du går midt gjennom rommet.
                naer = Math.min(
                    ...[fra, sal].flatMap((m) =>
                        Array.from({ length: 50 }, (_, i) => {
                            const u = i / 49;
                            return Math.hypot(
                                her.x + (m.x - her.x) * u - b.x,
                                her.z + (m.z - her.z) * u - b.z
                            );
                        })
                    )
                );
            expect(naer, `dag ${dag}`).toBeLessThan(3.3);
            // Fra bålet til kanten av salen, i rett linje. Du løper 6 meter i sekundet.
            expect(Math.hypot(sal.x - b.x, sal.z - b.z) - sal.r, `dag ${dag}`).toBeLessThan(27);
            // Stigen står lenger fra porten enn midten av rommet, så den ikke dekker for den.
            const st = h.pynt.find((p) => p.slag === 'stige' && p.rom === PORTEN)!;
            expect(Math.hypot(st.x - sal.x, st.z - sal.z), `stige ${dag}`).toBeGreaterThan(
                Math.hypot(her.x - sal.x, her.z - sal.z)
            );
            // Han ser deg ikke mens du spiser.
            expect(
                Math.hypot(sal.x - b.x, sal.z - b.z) > 21 || !seerI(h, sal.x, sal.z, b.x, b.z)
            ).toBe(true);
        }
    });
    it('er der du kommer ned igjen til Haugkallen er slått', () => {
        expect(nedgang({})).toBe(1);
        expect(nedgang({ rom: 5 })).toBe(1);
        expect(nedgang({ rom: 9 })).toBe(6);
        expect(nedgang({ rom: 11 })).toBe(PORTEN);
        expect(nedgang({ rom: 12 })).toBe(PORTEN);
        expect(nedgang({ rom: 12, 'kjempe:dal': 1 })).toBe(6);
        expect(hvilerom(12)).toBe(PORTEN);
    });
});

describe('kistene til trollene', () => {
    it('står i hvert rom med troll, og er verdt slagene', () => {
        for (let i = 0; i < 60; i++) {
            const h = lagHule((20816 + i) % 9973),
                verdi = (id: string) => {
                    const k = h.skatter.find((q) => q.id === id);
                    expect(k, `${id} dag ${i}`).toBeTruthy();
                    return k!.kobber + k!.innhold.reduce((a, [t, n]) => a + TING[t].pris * n, 0);
                };
            // En vanlig kiste er verdt 40 til 60 kobber.
            expect(verdi('k5')).toBeGreaterThan(85);
            expect(verdi(`k${TROLLROM}`)).toBeGreaterThan(140);
        }
    });
});

describe('Snorkehaugen', () => {
    const sted = HULER.find((q) => q.id === 'snork')!,
        troll = () => beboere(lagHule(huletall(sted, 20820))).find((k) => k.dyr === 'troll')!,
        steg = (k: Kryp, avstand: number, sek: number, fart = 0) => {
            const h: Treff[] = [];
            for (let i = 0; i < sek * 20; i++)
                stegKryp(
                    k,
                    1 / 20,
                    {
                        stoffer: new Stoffer(() => false),
                        mal: [
                            {
                                id: 1,
                                x: k.x + avstand,
                                z: k.z,
                                r: 0.4,
                                ute: false,
                                skjult: false,
                                fart,
                            },
                        ],
                        r: lagTilfeldig(1),
                        kolliderer: () => {},
                        lengst: 40,
                    },
                    h
                );
            return h;
        };
    it('ligger på veien mellom enga og byen, og er kort', () => {
        expect(sted.hvem.length).toBeLessThanOrEqual(4);
        expect(Math.hypot(sted.x, sted.z)).toBeLessThan(130);
        expect(sted.hvem.at(-1)).toEqual([['troll', 1]]);
    });
    it('har et ungt troll som sover til du løper for nær', () => {
        const k = troll();
        expect(k.sover).toBe(true);
        expect(k.maks).toBeLessThan(ARTER.troll.liv);
        expect(k.styrke).toBeLessThan(0.8);
        steg(k, 14, 20, 6.3);
        expect(k.sover).toBe(true);
        // Du kan stå helt inntil, og gå sakte, så lenge du vil.
        steg(k, 3, 20);
        steg(k, 5, 20, LISTEFART - 0.2);
        expect(k.sover).toBe(true);
        expect(steg(k, 5, 1.5, 6.3).some((q) => q.slag === 'oppdaget')).toBe(true);
        expect(k.sover).toBe(false);
    });
    it('trollet grynter før det våkner, så du rekker å stå stille', () => {
        // Rett på: det grynter mens du er langt unna, og våkner før du er framme.
        const rett = (stopp: boolean) => {
            const k = troll();
            let d = 16,
                grynt = 0,
                venter = 0;
            for (let t = 0; t < 30 && d > 3 && k.sover; t += 1 / 20) {
                if (stopp && !venter && k.teller > URO.grynt) venter = 1.5;
                // Det tar et halvt sekund før du reagerer.
                const gaar = !venter || venter > 1;
                venter = Math.max(0, venter - 1 / 20);
                if (gaar) d -= 6.3 / 20;
                steg(k, d, 1 / 20, gaar ? 6.3 : 0);
                if (!grynt && k.teller > URO.grynt) grynt = d;
            }
            return { d, grynt, sover: k.sover };
        };
        const a = rett(false),
            b = rett(true);
        expect(a.sover).toBe(false);
        expect(a.grynt).toBeGreaterThan(7);
        expect(a.d).toBeGreaterThan(3.4);
        // Den som stopper hver gang det grynter, kommer helt fram.
        expect(b.sover).toBe(true);
        expect(b.d).toBeLessThan(3.1);
    });
    it('gir deg et ekstra hardt første slag når trollet sover', () => {
        const k = troll(),
            foer = k.liv;
        expect(skad(k, 6, k.x + 1, k.z, 4, [])).toBe(24);
        expect(k.liv).toBe(foer - 24);
        steg(k, 3, 0.1);
        expect(k.sover).toBe(false);
        // Det har bare råd til å gjøre det én gang.
        expect(saarbar(k)).toBeLessThan(2);
    });
});
