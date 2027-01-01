import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ettAar, fall, GAVER, lojale, NOK, SOLDATER } from './regler';
import { EMNER } from './emner';
import { REPUBLIKKEN as SAK } from './romerriket';

describe('makten', () => {
    it('holder når alle har litt og ingen har over halvparten', () => {
        expect(ettAar({ konsul1: 3, konsul2: 3, senat: 2, folk: 2 }).holdt).toBe(true);
        expect(ettAar({ konsul1: 1, konsul2: 1, senat: 5, folk: 3 }).holdt).toBe(true);
    });
    it('faller når én får for mye, eller noen ikke får noe', () => {
        expect(ettAar({ konsul1: 7, konsul2: 1, senat: 1, folk: 1 }).hva).toBe('krone');
        expect(ettAar({ konsul1: 3, konsul2: 3, senat: 4, folk: 0 }).hva).toBe('gaar');
        expect(ettAar({ konsul1: 5, konsul2: 0, senat: 3, folk: 2 }).hvem).toBe('konsul1');
        expect(ettAar({ konsul1: 3, konsul2: 3, senat: 0, folk: 4 }).holdt).toBe(false);
    });
});

describe('hæren', () => {
    it('følger deg først når de har fått tre ting, og talen er ikke nok', () => {
        expect(lojale(['loenn', 'bytte', 'jord'])).toBeGreaterThanOrEqual(NOK);
        expect(lojale(['tale', 'bytte', 'jord'])).toBeLessThan(NOK);
        expect(lojale(GAVER.map((g) => g.id))).toBeLessThanOrEqual(SOLDATER);
    });
});

describe('dominoen', () => {
    const { brikker } = SAK.dommen;
    it('faller helt bare i riktig rekkefølge', () => {
        expect(fall(brikker)).toBe(brikker.length);
        expect(fall([...brikker].reverse())).toBe(0);
        expect(fall([brikker[0], brikker[2], brikker[1], brikker[3], brikker[4]])).toBe(1);
    });
});

describe('innholdet', () => {
    const skjermer = SAK.stopp.flatMap((s) => s.skjermer);
    it('gir hvert spor én gang, og før det skal brukes', () => {
        const faatt: string[] = [];
        for (const s of skjermer) {
            if (s.type === 'laert') faatt.push(s.spor);
            if (s.type === 'bruk') expect(Object.keys(s.svar).sort()).toEqual([...faatt].sort());
        }
        expect(faatt).toEqual(SAK.spor.map((s) => s.id));
    });
    it('har et bevis hos hvert vitne, og et svar på hvert spor fra motstanderen', () => {
        for (const s of skjermer)
            if (s.type === 'vitne') expect(s.setninger.some((x) => x.bevis)).toBe(true);
        for (const m of SAK.dommen.mistenkte) {
            expect(Object.keys(m.svar)).toEqual(SAK.spor.map((s) => s.id));
            expect(Object.values(m.svar).some((x) => x.treff)).toBe(true);
        }
    });
    it('har et svar på hvert spørsmål i avhøret', () => {
        for (const s of skjermer)
            if (s.type === 'avhoer')
                for (const q of s.spoersmaal) expect(s.avsnitt[q.avsnitt]).toBeTruthy();
    });
    it('har plass til hver artikkel i emnet, én gang', () => {
        for (const e of EMNER) {
            const planer = [...e.saker, e.storsak];
            const brukt = [...planer.flatMap((p) => p.artikler), ...e.sidespor].sort();
            const finnes = readdirSync(`public/content/historie/${e.mappe}`)
                .filter((f) => f.endsWith('.json') && !f.endsWith('-sti.json'))
                .map((f) => f.replace('.json', ''))
                .sort();
            expect(brukt).toEqual(finnes);
            for (const b of [e.bilde, ...planer.map((p) => p.bilde)])
                expect(existsSync(`public/images/${b}.webp`), b).toBe(true);
        }
    });
    it('har alle bildene og artiklene', () => {
        const bilder = [
            SAK.bilde,
            SAK.dommen.bilde,
            ...SAK.dommen.mistenkte.map((m) => m.bilde),
            ...SAK.stopp.map((s) => s.bilde),
            ...[...SAK.aapning, ...skjermer].flatMap((s) => ('bilde' in s ? [s.bilde] : [])),
        ];
        for (const b of bilder) expect(existsSync(`public/images/${b}.webp`), b).toBe(true);
        for (const a of SAK.artikler) expect(existsSync(`public/content${a.url}.json`)).toBe(true);
    });
});
