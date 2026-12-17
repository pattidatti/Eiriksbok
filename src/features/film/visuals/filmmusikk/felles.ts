import * as THREE from 'three';

/** Felles hjelpere for filmen om filmmusikk. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/** Fargene som går igjen i hele filmen: lys melodi, mørk melodi, og personen i gangen. */
export const FARGE = {
    lys: '#f59e0b',
    mork: '#7c3aed',
    fare: '#dc2626',
    person: '#2563eb',
    musikk: '#0d9488',
    tale: '#475569',
} as const;
