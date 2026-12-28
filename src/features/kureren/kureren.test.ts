import { describe, expect, it } from 'vitest';
import { BREDDE, erHus, erPortrom, HOYDE, STEDER, type StedId } from './kart';
import { forsiktig, rettFram } from './robot';
import { kanSe, kjennerDeg, lagNatt, roptAv, steg, TALL, type Nett } from './sim';

const ALLE = STEDER.map((s) => s.id);
const nett = (...levert: StedId[]): Nett => ({ levert });
const stille = { dx: 0, dy: 0, lop: false };

describe('Kureren', () => {
    it('å løpe korteste vei blir du tatt av', () => {
        for (const id of ALLE) expect(rettFram(nett(), id, true).slutt, id).toBe('fanget');
    });

    it('den som ser an vaktene, kommer fram til alle steder', () => {
        for (const id of ALLE) {
            const n = forsiktig(nett(), id);
            expect(n?.slutt, id).toBe('levert');
            if (process.env.VIS) console.log('natt 1', id, n!.tid.toFixed(0), 's');
        }
    }, 30000);

    it('natt to og tre kan klares uansett hva eleven har valgt før', () => {
        const for2 = ALLE.map((a) => nett(a));
        const for3 = ALLE.flatMap((a) => ALLE.map((b) => nett(a, b)));
        const stengt: string[] = [];
        for (const foer of [...for2, ...for3]) {
            const tider = ALLE.map((id) => {
                const n = forsiktig(foer, id, 0.2);
                return n?.slutt === 'levert' ? n.tid : null;
            });
            if (process.env.VIS)
                console.log(
                    foer.levert.join('+'),
                    tider.map((t) => t?.toFixed(0))
                );
            // Minst to steder må alltid være mulige, ellers er det ikke noe valg.
            if (tider.filter(Boolean).length < 2) stengt.push(foer.levert.join('+'));
        }
        expect(stengt).toEqual([]);
    }, 60000);

    it('det lønner seg å bytte sted', () => {
        for (const id of ALLE) {
            const bytte = ALLE.filter((annet) => annet !== id);
            const igjen = forsiktig(nett(id, id), id, 0.2)?.tid ?? Infinity;
            const andre = bytte.map((b) => forsiktig(nett(id, id), b, 0.2)?.tid ?? Infinity);
            expect(igjen, id).toBeGreaterThan(Math.min(...andre) + 5);
        }
    }, 30000);

    it('bare de som har sett deg, kan røpe deg', () => {
        expect(roptAv(nett('trapp', 'baat'))).toBeNull();
        expect(roptAv(nett('kari'))).toBeNull();
        expect(roptAv(nett('trapp', 'olav'))?.id).toBe('olav');
        expect(kjennerDeg(nett('kari', 'baat', 'kari')).map((s) => s.id)).toEqual(['kari']);
        const vakter = (n: Nett) => lagNatt(n).vakter.length;
        expect(vakter(nett('kari', 'baat'))).toBeGreaterThan(vakter(nett('trapp', 'baat')));
    });

    it('hjemme er trygt, også når vaktene leter der', () => {
        for (const foer of [nett(), nett('trapp'), nett('kari', 'baat')]) {
            const n = lagNatt(foer);
            for (let i = 0; i < 30 * 90; i++) steg(n, stille);
            expect(n.slutt, foer.levert.join('+')).toBeNull();
            expect(n.vakter.every((v) => v.tilstand === 'rolig')).toBe(true);
        }
    });

    it('månelys er farligere enn skygge, og portrommet er tryggest', () => {
        const v = { x: 2.5, y: 8.5, vinkel: 0 };
        expect(kanSe(v, { x: 8.5, y: 9.5 })).toBe(true);
        expect(kanSe(v, { x: 8.5, y: 8.5 })).toBe(false);
        expect(TALL.synPortrom).toBeLessThan(TALL.synSkygge);
    });

    it('en stein lokker vakta bort, og den går tilbake etterpå', () => {
        const n = lagNatt(nett());
        n.spiller = { x: 12.5, y: 9.5, vinkel: Math.PI, lop: false };
        n.vakter = [n.vakter[0]];
        steg(n, { ...stille, stein: true });
        expect(n.vakter[0].tilstand).toBe('sjekker');
        n.spiller.x = 1.5;
        n.spiller.y = 16.5;
        for (let i = 0; i < 30 * 15; i++) steg(n, stille);
        expect(n.vakter[0].tilstand).toBe('rolig');
    });

    it('du kan løpe fra en vakt og gjemme deg i et portrom', () => {
        expect(TALL.lop).toBeGreaterThan(TALL.vaktJakt);
        expect(TALL.gaa).toBeLessThan(TALL.vaktJakt);
    });

    it('portrommene kan nås fra gata', () => {
        for (let y = 0; y < HOYDE; y++)
            for (let x = 0; x < BREDDE; x++)
                if (erPortrom(x, y))
                    expect(
                        [
                            [1, 0],
                            [-1, 0],
                            [0, 1],
                            [0, -1],
                        ].some(([a, b]) => !erHus(x + a, y + b)),
                        `${x},${y}`
                    ).toBe(true);
    });
});
