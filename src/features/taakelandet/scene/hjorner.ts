// Formene våre er løse trekanter, så et hjørne som tre trekanter møtes i, ligger der tre ganger og regnes ut tre
// ganger. Her slås like hjørner sammen, så skjermkortet regner hvert av dem én gang. Bildet blir helt likt, for
// bare hjørner som er like i alt (plass, retning, farge) deles. Trekantene står i samme rekkefølge som før, så
// den som tegner bare de første, kan gjøre det som før.

import * as T from 'three';

type Tall = Float32Array | Uint8Array | Uint16Array | Int8Array | Int16Array | Uint32Array;

/** Samme form med delte hjørner. Svarer med null når den ikke kan deles, eller når lite er spart. */
export const slaaSammen = (geo: T.BufferGeometry, minst = 0.8) => {
    const navn = Object.keys(geo.attributes),
        a = navn.map((k) => geo.attributes[k] as T.BufferAttribute);
    if (
        geo.index ||
        !navn.length ||
        Object.keys(geo.morphAttributes).length ||
        a.some(
            (q) =>
                (q as unknown as T.InstancedBufferAttribute).isInstancedBufferAttribute ||
                (q as unknown as T.InterleavedBufferAttribute).isInterleavedBufferAttribute
        )
    )
        return null;
    const n = a[0].count,
        // Hjørnene sammenlignes byte for byte. Da er to like bare når skjermkortet ville fått helt samme tall.
        bytes = a.map((q) => {
            const l = q.array as Tall;
            return new Uint8Array(l.buffer, l.byteOffset, l.byteLength);
        }),
        steg = a.map((q) => q.itemSize * (q.array as Tall).BYTES_PER_ELEMENT);
    let plass = 4;
    while (plass < n * 2) plass *= 2;
    const tabell = new Int32Array(plass).fill(-1),
        forste = new Uint32Array(n),
        ix = new Uint32Array(n);
    let unike = 0;
    for (let i = 0; i < n; i++) {
        let h = 2166136261;
        for (let k = 0; k < bytes.length; k++) {
            const b = bytes[k],
                s = steg[k];
            for (let j = i * s, til = j + s; j < til; j++) h = Math.imul(h ^ b[j], 16777619);
        }
        let p = (h >>> 0) & (plass - 1);
        for (;;) {
            const u = tabell[p];
            if (u < 0) {
                tabell[p] = unike;
                forste[unike] = i;
                ix[i] = unike++;
                break;
            }
            const f = forste[u];
            let lik = true;
            for (let k = 0; k < bytes.length && lik; k++) {
                const b = bytes[k],
                    s = steg[k];
                for (let j = 0; j < s; j++)
                    if (b[i * s + j] !== b[f * s + j]) {
                        lik = false;
                        break;
                    }
            }
            if (lik) {
                ix[i] = u;
                break;
            }
            p = (p + 1) & (plass - 1);
        }
    }
    if (unike > n * minst) return null;
    const ut = new T.BufferGeometry();
    a.forEach((q, k) => {
        const l = q.array as Tall,
            ny = new (l.constructor as new (n: number) => Tall)(unike * q.itemSize);
        for (let u = 0; u < unike; u++) {
            const f = forste[u] * q.itemSize;
            for (let j = 0; j < q.itemSize; j++) ny[u * q.itemSize + j] = l[f + j];
        }
        ut.setAttribute(navn[k], new T.BufferAttribute(ny, q.itemSize, q.normalized));
    });
    ut.setIndex(new T.BufferAttribute(unike > 65535 ? ix : new Uint16Array(ix), 1));
    ut.setDrawRange(geo.drawRange.start, geo.drawRange.count);
    for (const g of geo.groups) ut.addGroup(g.start, g.count, g.materialIndex);
    ut.boundingSphere = geo.boundingSphere?.clone() ?? null;
    ut.boundingBox = geo.boundingBox?.clone() ?? null;
    ut.userData = geo.userData;
    ut.name = geo.name;
    return ut;
};

const delte = new WeakMap<T.BufferGeometry, T.BufferGeometry>();
/** Formen med delte hjørner. Den samme formen gir det samme svaret, så den slås bare sammen én gang. */
export const delteHjorner = (geo: T.BufferGeometry) => {
    let g = delte.get(geo);
    if (!g) {
        g = slaaSammen(geo) ?? geo;
        delte.set(geo, g);
    }
    return g;
};
