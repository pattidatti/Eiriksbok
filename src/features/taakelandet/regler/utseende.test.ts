import { describe, expect, it } from 'vitest';
import {
    DELER,
    FARGER,
    FRISYRER,
    KAPPER,
    lesUtseende,
    lovligUtseende,
    pakkUtseende,
} from './utseende';

describe('utseendet', () => {
    it('kan pakkes i ett tall og leses igjen', () => {
        for (let kjole = 0; kjole < FARGER.kjole.length; kjole++)
            for (let haar = 0; haar < FARGER.haar.length; haar++)
                for (let hode = 0; hode < FRISYRER.length; hode++) {
                    const v = {
                        kjole,
                        haar,
                        hode,
                        hud: haar % 6,
                        bukse: kjole % 6,
                        kappe: hode % 4,
                    };
                    expect(lesUtseende(pakkUtseende(v))).toEqual(v);
                }
        for (const d of DELER)
            if (d !== 'hode' && d !== 'kappe') expect(FARGER[d].length).toBeLessThan(17);
    });
    it('lar tilfeldige figurer være tilfeldige, og avviser tull', () => {
        for (const n of [0, 12345, 999999, 1e7 + 15, 1e7 + 16 ** 6, NaN, -4, 1.5, Infinity])
            expect(lesUtseende(n)).toBeNull();
    });
    it('gir bare kapper til dem som har slått kjempa', () => {
        const utseende = pakkUtseende({ kjole: 1, haar: 1, hode: 1, hud: 1, bukse: 1, kappe: 2 });
        expect(lovligUtseende({ utseende, gjort: {} })).toBe(false);
        expect(lovligUtseende({ utseende, gjort: { [KAPPER[1].krever]: 1 } })).toBe(true);
    });
});
