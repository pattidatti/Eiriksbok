import { describe, expect, it } from 'vitest';
import { gjettBilde, nivaAv } from './grafikk';
import { STANDARD, ryddFinvalg } from '../bildevalg';
import { Fartsvakt, SPARETID, Skjermfart, type Dom } from './grafikkfart';

const M = { kort: '', flyt: true, kjerner: 8, minne: 8, finger: false };
const RASK = () => 0.8,
    gjett = (m: Parameters<typeof gjettBilde>[0], prove = RASK) => gjettBilde(m, prove);
describe('det første bildevalget', () => {
    it('er enkelt på en svak skolemaskin', () => {
        expect(gjett({ ...M, kjerner: 4, minne: 4 })).toBe('enkel');
        expect(gjett({ ...M, kort: 'Google SwiftShader' })).toBe('enkel');
    });
    it('er høyt bare med et kort laget for spill', () => {
        const kort = 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)';
        expect(gjett({ ...M, kort })).toBe('hoy');
        expect(gjett({ ...M, kort, flyt: false })).toBe('vanlig');
        expect(gjett({ ...M, kort: 'ANGLE (Intel, Intel(R) UHD Graphics 620)' })).toBe('vanlig');
    });
    it('stoler ikke på navnet når nettleseren skjuler det', () => {
        const kort = 'ANGLE (Intel, Intel(R) Arc(TM) A750 Graphics Direct3D11 vs_5_0 ps_5_0)';
        expect(gjett({ ...M, kort })).toBe('hoy');
        expect(gjett({ ...M, kort: `${kort}, or similar` })).toBe('vanlig');
    });
    it('er enkelt når maskinen er tregere enn den ser ut til', () => {
        expect(gjett({ ...M, kort: 'ANGLE (Intel, Intel(R) UHD Graphics 620)' }, () => 4)).toBe(
            'enkel'
        );
    });
    it('er vanlig på telefon og brett', () => {
        expect(gjett({ ...M, kort: 'Adreno (TM) 740', finger: true })).toBe('vanlig');
    });
    it('har fem trinn i rekkefølge', () => {
        expect((['enkel', 'vanlig', 'hoy', 'ultra', 'pluss'] as const).map(nivaAv)).toEqual([
            0, 1, 2, 3, 4,
        ]);
    });
});

/** Kjører vakta i `sek` sekunder. `ms` er tida per bilde, eller en regel for den ut fra hvor skarpt det er. */
const kjor = (
    v: Fartsvakt,
    ms: number | ((skala: number, sek: number) => number),
    sek: number,
    kort: number | ((skala: number) => number) = 0
) => {
    const ut: (Dom & { sek: number })[] = [];
    let skala = 1;
    for (let t = 0; t < sek * 1000;) {
        const tid = typeof ms === 'number' ? ms : ms(skala, t / 1000),
            d = v.maal(tid, typeof kort === 'number' ? kort : kort(skala), skala, 1);
        t += tid;
        if (d) {
            ut.push({ ...d, sek: t / 1000 });
            skala = d.skala;
        }
    }
    return ut;
};
const RIK = { maks: 1, rik: true },
    VANLIG = { maks: 1, rik: false },
    ENKEL = { maks: 1, rik: false, enkel: true };
describe('farten', () => {
    it('lar bildet være i fred når det går fint', () => {
        const ut = kjor(new Fartsvakt(RIK), 16.7, 60, 9);
        expect(ut.every((d) => d.skala === 1 && !d.spar && !d.ned && !d.opp)).toBe(true);
    });
    it('tar pynten før bildet blir grovt, og blir enklere', () => {
        const ut = kjor(new Fartsvakt(RIK), 45, 90);
        expect(ut.filter((d) => d.spar)).toHaveLength(3);
        const forste = ut.findIndex((d) => d.spar);
        expect(ut[forste].skala).toBeGreaterThan(0.7);
        expect(ut.filter((d) => d.ned)).toHaveLength(1);
    });
    it('gir en svak maskin et enklere bilde innen få sekunder', () => {
        for (const ms of [60, 90, 150, 300, 700]) {
            const d = kjor(new Fartsvakt(VANLIG), ms, 60).filter((q) => q.ned);
            expect(d).toHaveLength(1);
            expect(d[0].ned).toBe(2);
            expect(d[0].sek).toBeLessThan(ms < 400 ? 5 : 8);
        }
    });
    it('laster ikke på nytt for en elev som har spilt lenge', () => {
        const ut = kjor(new Fartsvakt(VANLIG), (_, sek) => (sek < 90 ? 16.7 : 80), 120);
        expect(ut.filter((d) => d.ned).map((d) => d.ned)).toEqual([1]);
    });
    it('har ingenting å bytte til på det enkleste bildet, men sier fra om at det er nød', () => {
        const ut = kjor(new Fartsvakt(ENKEL), 120, 30);
        expect(ut.some((d) => d.ned || d.spar)).toBe(false);
        expect(ut.filter((d) => d.nod)).toHaveLength(1);
    });
    it('hopper ikke fram og tilbake når maskinen er midt imellom', () => {
        // Fort nok med litt færre piksler, for tregt med alle. Sånn vil det være på mange maskiner.
        const ut = kjor(new Fartsvakt(VANLIG), (skala) => (skala > 0.9 ? 30 : 16.7), 600);
        let bytter = 0;
        for (let i = 1; i < ut.length; i++) if (ut[i].skala !== ut[i - 1].skala) bytter++;
        expect(bytter).toBeLessThan(20);
        expect(ut.some((d) => d.ned)).toBe(false);
    });
    it('blir ikke grovere av ett og annet tregt bilde', () => {
        let n = 0;
        const ut = kjor(new Fartsvakt(VANLIG), () => (++n % 12 ? 16.7 : 180), 60);
        expect(ut.every((d) => d.skala === 1 && !d.ned)).toBe(true);
    });
    it('foreslår et finere bilde én gang, og bare når vi vet at kortet har lite å gjøre', () => {
        const opp = (kort: number) =>
            kjor(new Fartsvakt(ENKEL), 16.7, 120, kort).filter((d) => d.opp);
        expect(opp(2.5)).toHaveLength(1);
        expect(opp(0)).toHaveLength(0);
        expect(opp(9)).toHaveLength(0);
    });
    it('sikter på seksti, ikke bare på at det ikke hakker', () => {
        // Skjermkortet bruker 22 ms på et helt skarpt bilde. Skjermen viser et nytt hvert 16,7. ms.
        const kort = (skala: number) => 22 * skala * skala,
            ut = kjor(new Fartsvakt(VANLIG), (skala) => Math.max(16.7, kort(skala)), 30, kort);
        expect(ut.at(-1)!.skala).toBeGreaterThanOrEqual(0.75);
        expect(kort(ut.at(-1)!.skala)).toBeLessThan(16.7);
        expect(ut.some((d) => d.ned || d.spar)).toBe(false);
    });
    it('gir pikslene tilbake når det ikke var dem det sto på', () => {
        const ut = kjor(new Fartsvakt(VANLIG), 24, 50);
        expect(Math.min(...ut.map((d) => d.skala))).toBeLessThan(1);
        expect(ut.at(-1)!.skala).toBe(1);
    });
    it('gir pikslene tilbake når det hakker like mye med færre av dem', () => {
        // Prosessoren bruker 32 ms på hvert bilde, uansett hvor skarpt det er.
        const ut = kjor(new Fartsvakt(VANLIG), 32, 60);
        expect(ut.at(-1)!.skala).toBe(1);
        expect(Math.min(...ut.map((d) => d.skala))).toBeGreaterThan(0.7);
    });
    it('gjør ikke bildet grovt når nettleseren sparer strøm', () => {
        const ut = kjor(new Fartsvakt(RIK), 33.3, 60, 8);
        expect(ut.every((d) => d.skala === 1 && !d.spar && !d.ned)).toBe(true);
    });
    it('sikter høyere når skjermen er rask og eleven vil ha flere bilder', () => {
        // Kortet bruker 11 ms på et skarpt bilde. Det holder til 60, men ikke til 120.
        const kort = (skala: number) => 11 * skala * skala,
            naa = (hz: number) => {
                const v = new Fartsvakt(VANLIG);
                v.maalet = hz;
                return kjor(v, (skala) => Math.max(8.33, kort(skala)), 40, kort).at(-1)!.skala;
            };
        expect(naa(60)).toBe(1);
        expect(naa(120)).toBeLessThan(0.9);
        expect(naa(120)).toBeGreaterThanOrEqual(0.75);
    });
    it('bruker det en rask skjerm viser at maskinen har å gå på, også når kortet ikke sier noe', () => {
        // En telefon med 120 bilder i sekundet på skjermen. Vi sikter på 60, og bildet koster 9 ms med alle pikslene.
        const tid = (skala: number) => Math.max(8.33, 9 * skala * skala),
            v = new Fartsvakt(VANLIG);
        // Først var det for tungt, så bildet ble grovt og vakta husker det.
        const tungt = (skala: number) => 44 * skala * skala;
        kjor(v, tungt, 6);
        const lav = kjor(v, tungt, 3).at(-1)!.skala;
        expect(lav).toBeLessThan(0.8);
        let skala = lav;
        for (let t = 0; t < 20_000;) {
            const ms = tid(skala);
            skala = v.maal(ms, 0, skala, 1)?.skala ?? skala;
            t += ms;
        }
        expect(skala).toBe(1);
    });
    it('regner ikke 30 som tregt når eleven har bedt om 30', () => {
        const v = new Fartsvakt(RIK);
        v.maalet = 30;
        const ut = kjor(v, 33.3, 60, 12);
        expect(ut.every((d) => d.skala === 1 && !d.spar && !d.ned)).toBe(true);
    });
    it('gir 30 til 40 bilder på alle skjermer når eleven sparer batteri', () => {
        for (const hz of [60, 72, 75, 90, 100, 120, 144, 165, 180, 240]) {
            const ms = Math.ceil((SPARETID * hz) / 1000) * (1000 / hz);
            expect(1000 / ms, `${hz} Hz`).toBeGreaterThan(29.9);
            expect(1000 / ms, `${hz} Hz`).toBeLessThan(40);
        }
    });
    it('rører ikke skarpheten eleven har valgt selv', () => {
        const ut = kjor(new Fartsvakt({ ...RIK, fast: true }), 40, 60);
        expect(ut.every((d) => d.skala === 1 && !d.spar)).toBe(true);
    });
    it('bryr seg ikke om at fanen har ligget i bakgrunnen', () => {
        const v = new Fartsvakt(RIK);
        for (let i = 0; i < 300; i++) {
            expect(v.maal(30000, 0, 1, 1)).toBeNull();
            for (let k = 0; k < 4; k++) expect(v.maal(16.7, 0, 1, 1)).toBeNull();
        }
    });
});

describe('skjermen', () => {
    const maalt = (ms: (i: number) => number) => {
        const s = new Skjermfart();
        for (let i = 0; i < 600; i++) s.maal(ms(i));
        return s.hz;
    };
    it('finner farten til skjermen, også når noen bilder kommer for sent', () => {
        expect(maalt(() => 16.7)).toBe(60);
        expect(maalt((i) => (i % 3 ? 8.4 : 16.6))).toBe(120);
        expect(maalt((i) => 6.94 + (i % 5) * 0.05)).toBe(144);
    });
    it('tror ikke at skjermen er treg når det er spillet som er det', () => {
        expect(maalt((i) => (i < 200 ? 8.33 : 25))).toBe(120);
        expect(maalt(() => 25)).toBe(60);
    });
});

describe('det eleven stiller på', () => {
    it('slipper bare gjennom verdier vi kjenner', () => {
        expect(ryddFinvalg(null)).toEqual(STANDARD);
        expect(ryddFinvalg({ fart: 0, skarphet: 7, natur: '4', luft: 0, tull: 1 })).toEqual({
            ...STANDARD,
            fart: 0,
            luft: 0,
        });
    });
});
