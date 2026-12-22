/**
 * Bygg ting av mange deler uten at hver del koster et eget tegnekall: delene får hver sin
 * farge og slås sammen til ÉN geometri. Det er det som holder en 3D-scene lett nok for en
 * Chromebook. Tegn resultatet med `<mesh geometry={g}><meshLambertMaterial vertexColors /></mesh>`.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface Del {
    g: THREE.BufferGeometry;
    farge: string;
    p?: [number, number, number];
    r?: [number, number, number];
    s?: [number, number, number];
}

export const boks = (b: number, h: number, d: number) => new THREE.BoxGeometry(b, h, d);
export const sylinder = (topp: number, bunn: number, h: number, n = 8) =>
    new THREE.CylinderGeometry(topp, bunn, h, n);
export const kjegle = (radius: number, h: number, n = 12) => new THREE.ConeGeometry(radius, h, n);
export const flate = (b: number, h: number) => new THREE.PlaneGeometry(b, h);

export function slaSammen(deler: Del[]) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const ferdige = deler.map((d) => {
        const g = d.g.index ? d.g.toNonIndexed() : d.g.clone();
        g.deleteAttribute('uv');
        q.setFromEuler(e.set(...(d.r ?? [0, 0, 0])));
        m.compose(
            new THREE.Vector3(...(d.p ?? [0, 0, 0])),
            q,
            new THREE.Vector3(...(d.s ?? [1, 1, 1]))
        );
        g.applyMatrix4(m);
        const c = new THREE.Color(d.farge);
        const n = g.attributes.position.count;
        const farger = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) farger.set([c.r, c.g, c.b], i * 3);
        g.setAttribute('color', new THREE.BufferAttribute(farger, 3));
        return g;
    });
    return mergeGeometries(ferdige)!;
}

/** `slaSammen` bufret for komponenten. `lag` må ikke avhenge av noe som endrer seg. */
export function useSamlet(lag: () => Del[]) {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    return useMemo(() => slaSammen(lag()), []);
}
