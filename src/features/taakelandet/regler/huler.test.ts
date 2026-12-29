// De små hulene: alle skal kunne gås gjennom, og ligge der en elev kan komme til dem.

import { describe, expect, it } from 'vitest';
import { ANTALLROM, beboere, inne, lagHule } from './hule';
import { HULER, huletall, smaahule } from './huler';
import { bakke, vannflate } from './kart';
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
            expect(bakke(h.x - ux * 8, h.z - uz * 8) - y, h.id).toBeGreaterThan(4);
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
});
