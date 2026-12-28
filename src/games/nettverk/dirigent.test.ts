import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LAG, nesteTakt, type Stykke, velgBit, velgMelodi, type Melodi } from './dirigent';
import PLAN from './musikkplan.json';

const STYKKER = Object.keys(PLAN) as Stykke[];

describe('dirigenten', () => {
    it('har en lydfil for hvert lag i hver bit', () => {
        for (const s of STYKKER)
            for (const d of PLAN[s].deler)
                for (const l of LAG)
                    expect(
                        existsSync(`public/audio/kjopmannen/musikk/${s}-${d}-${l}.mp3`),
                        `${s}-${d}-${l}`
                    ).toBe(true);
    });
    it('begynner med hovedtemaet, spiller alle bitene og gjentar aldri den forrige', () => {
        for (const s of STYKKER) {
            const spilt: string[] = [];
            for (let i = 0; i < 60; i++) spilt.push(velgBit(s, spilt, ((i * 37) % 100) / 100));
            expect(spilt[0]).toBe('tema-a');
            expect(new Set(spilt).size).toBe(PLAN[s].deler.length);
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
