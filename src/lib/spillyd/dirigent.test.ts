import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import FELTHERREN from '../../features/feltherren/musikkplan.json';
import KJOPMANNEN from '../../games/nettverk/musikkplan.json';
import { LAG, nesteTakt, velgBit, velgMelodi, type Melodi, type Musikkplan } from './dirigent';

const STYKKER = (
    [
        ['kjopmannen', KJOPMANNEN],
        ['feltherren', FELTHERREN],
    ] as [string, Musikkplan<string>][]
).flatMap(([spill, plan]) =>
    Object.entries(plan).map(([navn, { deler }]) => ({ spill, navn, deler }))
);

describe('dirigenten', () => {
    it('har en lydfil for hvert lag i hver bit', () => {
        for (const { spill, navn, deler } of STYKKER)
            for (const d of deler)
                for (const l of LAG) {
                    const fil = `public/audio/${spill}/musikk/${navn}-${d}-${l}.mp3`;
                    expect(existsSync(fil), fil).toBe(true);
                }
    });
    it('begynner med den første biten, spiller alle bitene og gjentar aldri den forrige', () => {
        for (const { deler } of STYKKER) {
            const spilt: string[] = [];
            for (let i = 0; i < 60; i++) spilt.push(velgBit(deler, spilt, ((i * 37) % 100) / 100));
            expect(spilt[0]).toBe(deler[0]);
            expect(new Set(spilt).size).toBe(deler.length);
            spilt.forEach((d, i) => expect(d).not.toBe(spilt[i - 1]));
        }
    });
    it('lar flere spille melodien når det skjer mye, og gir tomrom når det er rolig', () => {
        const kjor = (styrke: number) => {
            const ut: Melodi[] = [];
            for (let i = 0; i < 100; i++)
                ut.push(velgMelodi(i, ut[i - 1] ?? 'ingen', styrke, ((i * 37) % 100) / 100));
            return ut;
        };
        expect(kjor(0.1)[0]).toBe('tema');
        expect(kjor(0.1)).toContain('ingen');
        expect(kjor(0.1)).not.toContain('begge');
        expect(kjor(0.9)).toContain('begge');
        expect(kjor(0.9)).not.toContain('ingen');
    });
    it('skifter på taktstreken', () => {
        expect(nesteTakt(10, 2, 13)).toBe(14);
        expect(nesteTakt(10, 2, 13.95)).toBe(16);
    });
});
