import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { Stas, type Stasdel } from './stas';

type Tegning = {
    _multiDrawStarts: Int32Array;
    _multiDrawCounts: Int32Array;
    _multiDrawCount: number;
};
/** Tegner et bilde med disse delene, og svarer med hvilken bit av bufferet hver av dem ble tegnet med. */
const bilde = (s: Stas, til: T.Group, deler: Stasdel[]) => {
    s.tom();
    deler.forEach((k, i) => s.legg(k, new T.Matrix4().makeTranslation(i, 0, 0)));
    s.ferdig();
    const m = til.children.find((o) => (o as T.BatchedMesh).isBatchedMesh) as T.BatchedMesh,
        t = m as unknown as Tegning;
    m.onBeforeRender(
        null as never,
        null as never,
        new T.PerspectiveCamera(),
        m.geometry,
        m.material as T.Material,
        null as never
    );
    return Array.from({ length: t._multiDrawCount }, (_, i) => [
        t._multiDrawStarts[i],
        t._multiDrawCounts[i],
    ]);
};

describe('det du har på deg fra samlingen', () => {
    it('sitter der det skal når du får noe nytt og følget står ved siden av', () => {
        const til = new T.Group(),
            s = new Stas(til, true),
            [holme, tre] = ['holme', 'trollskog'] as Stasdel[],
            // I stunden tegnes øya først og hatten etterpå. Når hatten er på, er det omvendt.
            [a, b] = bilde(s, til, [holme, tre]),
            snudd = bilde(s, til, [tre, holme]);
        expect(a).not.toEqual(b);
        expect(snudd).toEqual([b, a]);
        s.dispose();
    });
});
