import { describe, expect, it } from 'vitest';
import { gjettBilde, nivaAv } from './grafikk';
import { Fartsvakt, type Dom } from './grafikkfart';

const M = { kort: '', flyt: true, kjerner: 8, minne: 8, finger: false };
describe('det første bildevalget', () => {
    it('er enkelt på en svak skolemaskin', () => {
        expect(gjettBilde({ ...M, kjerner: 4, minne: 4 })).toBe('enkel');
        expect(gjettBilde({ ...M, kort: 'Google SwiftShader' })).toBe('enkel');
    });
    it('er høyt bare med et kort laget for spill', () => {
        const kort = 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)';
        expect(gjettBilde({ ...M, kort })).toBe('hoy');
        expect(gjettBilde({ ...M, kort, flyt: false })).toBe('vanlig');
        expect(gjettBilde({ ...M, kort: 'ANGLE (Intel, Intel(R) UHD Graphics 620)' })).toBe(
            'vanlig'
        );
    });
    it('er vanlig på telefon og brett', () => {
        expect(gjettBilde({ ...M, kort: 'Adreno (TM) 740', finger: true })).toBe('vanlig');
    });
    it('har fire trinn i rekkefølge', () => {
        expect((['enkel', 'vanlig', 'hoy', 'ultra'] as const).map(nivaAv)).toEqual([0, 1, 2, 3]);
    });
});

/** Kjører vakta i `sek` sekunder der hvert bilde tar `ms`. */
const kjor = (v: Fartsvakt, ms: number, sek: number, kort = 0, fra = 0, skala = 1) => {
    const ut: Dom[] = [];
    for (let t = 0; t < sek * 1000; t += ms) {
        const d = v.maal(ms, kort, skala, 1, fra + t / 1000);
        if (d) {
            ut.push(d);
            skala = d.skala;
        }
    }
    return ut;
};
describe('farten', () => {
    it('lar bildet være i fred når det går fint', () => {
        const ut = kjor(new Fartsvakt({ maks: 1, rik: true }), 16.7, 60, 9);
        expect(ut.every((d) => d.skala === 1 && !d.spar && !d.ned && !d.opp)).toBe(true);
    });
    it('tar pynten før bildet blir grovt, og blir enklere neste gang', () => {
        const ut = kjor(new Fartsvakt({ maks: 1, rik: true }), 45, 90);
        expect(ut.filter((d) => d.spar)).toHaveLength(3);
        const forste = ut.findIndex((d) => d.spar);
        expect(ut[forste].skala).toBeGreaterThan(0.7);
        expect(ut.some((d) => d.ned === 1)).toBe(true);
        expect(ut.some((d) => d.ned === 2)).toBe(false);
    });
    it('bytter med en gang når det nesten står stille', () => {
        const ut = kjor(new Fartsvakt({ maks: 1, rik: true }), 120, 30);
        expect(ut.some((d) => d.ned === 2)).toBe(true);
        // Et enkelt bilde har ingenting å bytte til.
        const lavt = kjor(new Fartsvakt({ maks: 1, rik: false }), 120, 30);
        expect(lavt.some((d) => d.ned === 2 || d.spar)).toBe(false);
    });
    it('foreslår et finere bilde én gang, og bare når vi vet at kortet har lite å gjøre', () => {
        const opp = (kort: number) =>
            kjor(new Fartsvakt({ maks: 1, rik: false }), 16.7, 120, kort).filter((d) => d.opp);
        expect(opp(2.5)).toHaveLength(1);
        expect(opp(0)).toHaveLength(0);
        expect(opp(9)).toHaveLength(0);
    });
    it('bryr seg ikke om at fanen har ligget i bakgrunnen', () => {
        const v = new Fartsvakt({ maks: 1, rik: true });
        for (let i = 0; i < 300; i++) expect(v.maal(30000, 0, 1, 1, 100)).toBeNull();
    });
});
