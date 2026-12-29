import { describe, expect, it } from 'vitest';
import { hviletid, kosen, mangler } from './kos';
import { naboene } from './naboer';

describe('kos', () => {
    it('et tomt hjem er ikke koselig, men du blir litt uthvilt', () => {
        const t = { bygg: [], klosser: undefined };
        expect(kosen(t)).toBe(0);
        expect(hviletid(0)).toBe(180);
        expect(mangler(t)).toContain('peis');
    });
    it('hver ting teller bare én gang', () => {
        const b = (t: 'stol' | 'peis') => ({ t, x: 0, z: 0, r: 0, tid: 0 });
        expect(kosen({ bygg: [b('stol'), b('stol'), b('peis')], klosser: undefined })).toBe(2);
    });
    it('Bjørkestua er koselig', () => {
        expect(kosen(naboene()[0])).toBeGreaterThanOrEqual(7);
    });
});
