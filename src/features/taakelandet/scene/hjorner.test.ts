import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { delteHjorner, slaaSammen } from './hjorner';

const firkant = () => {
    // To trekanter som deler to hjørner.
    const g = new T.BufferGeometry();
    g.setAttribute(
        'position',
        new T.BufferAttribute(
            new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0]),
            3
        )
    );
    g.setAttribute('tint', new T.BufferAttribute(new Float32Array([0, 0, 0, 0, 0, 0]), 1));
    return g;
};
const trekanter = (g: T.BufferGeometry) => {
    const p = g.attributes.position,
        ut: number[] = [];
    for (let i = 0; i < (g.index?.count ?? p.count); i++) {
        const k = g.index ? g.index.getX(i) : i;
        ut.push(p.getX(k), p.getY(k), p.getZ(k));
    }
    return ut;
};

describe('delte hjørner', () => {
    it('gir de samme trekantene i samme rekkefølge med færre hjørner', () => {
        const g = firkant(),
            ut = slaaSammen(g)!;
        expect(ut.attributes.position.count).toBe(4);
        expect(ut.index!.count).toBe(6);
        expect(trekanter(ut)).toEqual(trekanter(g));
    });
    it('deler ikke hjørner som er ulike i noe annet enn plassen', () => {
        const g = firkant();
        (g.attributes.tint.array as Float32Array)[3] = 1;
        expect(slaaSammen(g, 1)!.attributes.position.count).toBe(5);
    });
    it('lar formen være når lite er spart, eller den har tall per ting', () => {
        const g = firkant();
        (g.attributes.tint.array as Float32Array).set([0, 1, 2, 3, 4, 5]);
        expect(delteHjorner(g)).toBe(g);
        const h = firkant();
        h.setAttribute('liv', new T.InstancedBufferAttribute(new Float32Array(4), 4));
        expect(delteHjorner(h)).toBe(h);
    });
    it('husker svaret og tar med hvor mye som skal tegnes', () => {
        const g = firkant();
        g.setDrawRange(0, 3);
        const ut = delteHjorner(g);
        expect(delteHjorner(g)).toBe(ut);
        expect(ut.drawRange.count).toBe(3);
    });
});
