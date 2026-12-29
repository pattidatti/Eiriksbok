import * as T from 'three';
import { beforeEach, describe, expect, it } from 'vitest';
import { settSyn, syn, synes } from './syn';

/** Setter kameraet på et sted og lar det se mot et annet. */
const se = (fra: [number, number, number], mot: [number, number, number]) => {
    const k = new T.PerspectiveCamera(56, 1, 0.1, 5000);
    k.position.set(...fra);
    k.lookAt(...mot);
    k.updateProjectionMatrix();
    settSyn(k, true);
};

describe('det kameraet ser', () => {
    beforeEach(() => {
        // Én port rett sør, der x = 0 og z er størst.
        syn.mur = { r: 62, topp: 21, porter: [0] };
        syn.minst = 0.0025;
    });
    it('tar med det som er foran, og ikke det som er bak', () => {
        se([0, 18, 0], [0, 18, 20]);
        expect(synes(0, 17, 20, 1)).toBe(true);
        expect(synes(0, 17, -20, 1)).toBe(false);
        expect(synes(40, 17, 2, 1)).toBe(false);
    });
    it('tar med det som kan kaste skygge inn i bildet', () => {
        se([0, 18, 0], [0, 18, 20]);
        expect(synes(0, 17, -3, 1)).toBe(false);
        expect(synes(0, 17, -3, 1, 5)).toBe(true);
    });
    it('skjuler det som står bak bymuren, men ikke det du ser gjennom porten', () => {
        se([0, 18, 0], [30, 18, 30]);
        expect(synes(70, 17, 70, 1)).toBe(false);
        expect(synes(30, 17, 30, 1)).toBe(true);
        se([0, 18, 0], [0, 18, 30]);
        expect(synes(0, 17, 100, 1)).toBe(true);
    });
    it('viser det som rager over muren', () => {
        se([0, 18, 0], [30, 18, 30]);
        expect(synes(70, 40, 70, 6)).toBe(true);
    });
    it('ser over muren når kameraet er høyt oppe', () => {
        se([0, 60, 0], [70, 17, 70]);
        expect(synes(70, 17, 70, 1)).toBe(true);
    });
    it('skjuler det som er inne i byen når du står utenfor', () => {
        se([90, 18, 90], [0, 18, 0]);
        expect(synes(20, 17, 20, 1)).toBe(false);
        expect(synes(20, 30, 20, 3)).toBe(true);
    });
    it('dropper det som bare er et par piksler', () => {
        se([0, 18, 200], [0, 18, 400]);
        expect(synes(0, 18, 800, 1)).toBe(false);
        expect(synes(0, 18, 800, 10)).toBe(true);
    });
});
