import { describe, expect, it } from 'vitest';
import { lagSlag, type Slag } from './sim';
import { Stemningsmaaler, type Situasjon } from './stemning';
import { KART } from './terreng';

const nytt = () =>
    lagSlag({
        kart: KART.sletta,
        egne: [0, 1, 2].map((i) => ({ type: 'spyd' as const, x: 200, y: 200 + i * 80 })),
        fiender: [0, 1, 2].map((i) => ({ type: 'sverd' as const, x: 900, y: 200 + i * 80 })),
        plan: 'ingen',
        hjelpNabo: true,
        tidsgrense: 300,
        vedTid: 1,
        froe: 1,
    });
const kamp: Situasjon = {
    fase: 'kamp',
    vant: false,
    pause: false,
    tegner: false,
    skole: false,
    oldtid: false,
};
const slaass = (s: Slag, paa: boolean) =>
    s.enheter.forEach((e) => (e.tilstand = paa ? 'kamp' : 'klar'));

describe('stemningen i Feltherren', () => {
    it('følger slaget fra leiren til seieren', () => {
        const m = new Stemningsmaaler();
        const s = nytt();
        const les = (o: Partial<Situasjon>, t: number) => m.les(s, { ...kamp, ...o }, t).stykker[0];
        expect(les({ fase: 'oppstilling' }, 0)).toBe('leir');
        expect(les({}, 1)).toBe('marsj');
        expect(les({ oldtid: true }, 1)).toBe('legion');
        expect(les({ vaer: 'snoe' }, 1)).toBe('frost');
        slaass(s, true);
        expect(les({}, 2)).toBe('kamp');
        expect(les({ skole: true }, 2)).toBe('skole');
        expect(les({ fase: 'ferdig', vant: true }, 3)).toBe('seier');
        expect(les({ fase: 'ferdig' }, 3)).toBe('tap');
    });

    it('hopper ikke fram og tilbake når kampen stilner et øyeblikk', () => {
        const m = new Stemningsmaaler();
        const s = nytt();
        slaass(s, true);
        m.les(s, kamp, 10);
        slaass(s, false);
        expect(m.les(s, kamp, 13).stykker).toEqual(['kamp']);
        expect(m.les(s, kamp, 18).stykker).toEqual(['marsj']);
    });

    it('blir mørk når eleven taper terreng, men ikke når begge er like slitne', () => {
        const m = new Stemningsmaaler();
        const s = nytt();
        slaass(s, true);
        const styrke = (egen: number, fiende: number) =>
            s.enheter.forEach((e) => (e.styrke = e.side ? fiende : egen));
        styrke(50, 50);
        expect(m.les(s, kamp, 1).stykker).toEqual(['kamp']);
        styrke(50, 95);
        expect(m.les(s, kamp, 2).stykker).toEqual(['knipe']);
        // Litt bedre er ikke nok til å slippe unna
        styrke(66, 95);
        expect(m.les(s, kamp, 3).stykker).toEqual(['knipe']);
        styrke(85, 80);
        expect(m.les(s, kamp, 4).stykker).toEqual(['kamp']);
    });

    it('lar marka være stille i pausen', () => {
        const s = nytt();
        slaass(s, true);
        const { dempet, miljo } = new Stemningsmaaler().les(s, { ...kamp, pause: true }, 1);
        expect(dempet).toBe(true);
        expect(miljo.kamp).toBe(0);
    });
});
