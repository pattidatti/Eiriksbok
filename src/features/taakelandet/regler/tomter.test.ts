import { describe, expect, it } from 'vitest';
import { BRUA } from './brutroll';
import { STED } from './kart';
import { flokkI, reirI } from './reir';
import { TEIGSIDE } from './teig';
import { NYBYGGERTOMTER, hvorforIkkeTa, kanLigge, ledigeTomter, paaFeltet } from './tomter';

describe('Nybyggerfeltet', () => {
    it('har plass til alle, og ingen tomt ligger på en vei, i vann eller der det skjer en historie', () => {
        expect(NYBYGGERTOMTER.length).toBeGreaterThan(150);
        for (const t of NYBYGGERTOMTER) expect(kanLigge(t.x, t.z), `${t.x}, ${t.z}`).toBe(true);
    });
    it('har luft mellom tomtene, så alle kan bli tatt', () => {
        const tatt: { x: number; z: number }[] = [];
        for (const t of NYBYGGERTOMTER) {
            expect(hvorforIkkeTa(t.x, t.z, tatt), `${t.x}, ${t.z}`).toBe('');
            tatt.push(t);
        }
        expect(ledigeTomter(tatt, 8)).toEqual([]);
    });
    it('sier nei alle andre steder, også ved trollbrua og basene', () => {
        for (const [x, z] of [
            [BRUA.x, BRUA.z],
            [BRUA.x + 28, BRUA.z],
            [NYBYGGERTOMTER[0].x + 1, NYBYGGERTOMTER[0].z],
            ...STED.map((s) => [s.x, s.z]),
        ])
            expect(hvorforIkkeTa(x, z, [])).toContain('Nybyggerfeltet');
    });
    it('går utenom dem som bodde på feltet fra før', () => {
        const [a] = NYBYGGERTOMTER,
            gammel = { x: a.x + 17, z: a.z - 11 };
        for (const t of ledigeTomter([gammel], 8))
            expect(
                Math.max(Math.abs(t.x - gammel.x), Math.abs(t.z - gammel.z))
            ).toBeGreaterThanOrEqual(TEIGSIDE);
    });
    it('har ingen monsterleirer der de første tomtene ligger', () => {
        for (let i = -12; i <= 12; i++)
            for (let j = -12; j <= 12; j++)
                for (const r of [reirI(i, j), flokkI(i, j)])
                    if (r) expect(paaFeltet(r.x, r.z, 10), r.id).toBe(false);
    });
});
