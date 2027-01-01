// De aktive evnene: fienden skal bli stående eller liggende, også når du slår videre, og sjefene står imot.

import { describe, expect, it } from 'vitest';
import { EVNESLAG } from './aktiv';
import { nyttKryp, skad, stegKryp, type Kryp, type Mal, type Treff } from './kryp';
import { Stoffer } from './stoffer';
import { lagTilfeldig } from './tall';

const elev: Mal = { id: 0, x: 0, z: 0, r: 0.35, ute: false, skjult: false };
const steg = (k: Kryp, sek: number) => {
    const o = {
        stoffer: new Stoffer(() => false),
        mal: [elev],
        r: lagTilfeldig(4),
        kolliderer: () => {},
        lengst: 42,
    };
    for (let t = 0; t < sek; t += 1 / 30) stegKryp(k, 1 / 30, o, []);
};
const tusse = () => {
    const k = nyttKryp('tusse', 0, 2);
    k.liv = k.maks = 500;
    return k;
};

describe('aktive evner', () => {
    for (const [navn, e] of Object.entries(EVNESLAG)) {
        it(`${navn} holder, og et tungt slag vekker ikke`, () => {
            const k = tusse(),
                hendt: Treff[] = [];
            skad(k, 10, 0, 0, e.dytt, hendt);
            expect(k.t).toBe(e.t);
            skad(k, 10, 0, 0, 9, hendt);
            steg(k, e.tid - 0.3);
            expect(k.t).toBe(e.t);
            steg(k, 0.6);
            expect(k.t).not.toBe(e.t);
        });
    }
    it('går forbi skjoldet', () => {
        const k = tusse();
        k.verv = 'skjold';
        k.t = 'jag';
        k.r = Math.PI;
        expect(skad(k, 20, 0, 0, EVNESLAG.stormlop.dytt, [])).toBeGreaterThan(10);
        expect(k.t).toBe('nede');
    });
    it('vekker den som sover, og den blir liggende', () => {
        const k = tusse();
        k.sover = true;
        k.t = 'nede';
        skad(k, 10, 0, 0, EVNESLAG.bakkesmell.dytt, []);
        steg(k, 1);
        expect(k.t).toBe('nede');
    });
    it('stopper ikke sjefene', () => {
        const k = nyttKryp('troll', 0, 2);
        k.verv = 'barke';
        k.liv = k.maks = 500;
        k.t = 'jag';
        skad(k, 10, 0, 0, EVNESLAG.bakkesmell.dytt, []);
        expect(k.t).toBe('jag');
    });
});
