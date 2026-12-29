// De små hulene: alle skal kunne gås gjennom, og ligge der en elev kan komme til dem.

import { describe, expect, it } from 'vitest';
import { ANTALLROM, beboere, inne, lagHule } from './hule';
import { HULER, huletall, smaahule } from './huler';
import { bakke, vannflate } from './kart';
import { ARTER, saarbar, skad, stegKryp, type Kryp, type Treff } from './kryp';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';
import { hvorforIkke } from './teig';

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
        for (const h of HULER) {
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
        for (const s of HULER)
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

describe('Snorkehaugen', () => {
    const sted = HULER.find((q) => q.id === 'snork')!,
        troll = () => beboere(lagHule(huletall(sted, 20820))).find((k) => k.dyr === 'troll')!,
        steg = (k: Kryp, avstand: number, sek: number) => {
            const h: Treff[] = [];
            for (let i = 0; i < sek * 20; i++)
                stegKryp(
                    k,
                    1 / 20,
                    {
                        stoffer: new Stoffer(() => false),
                        mal: [
                            { id: 1, x: k.x + avstand, z: k.z, r: 0.4, ute: false, skjult: false },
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
    it('har et ungt troll som sover til du har stått for lenge ved det', () => {
        const k = troll();
        expect(k.sover).toBe(true);
        expect(k.maks).toBeLessThan(ARTER.troll.liv);
        expect(k.styrke).toBeLessThan(0.8);
        steg(k, 14, 20);
        expect(k.sover).toBe(true);
        expect(steg(k, 3, 3).some((q) => q.slag === 'oppdaget')).toBe(true);
        expect(k.sover).toBe(false);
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
