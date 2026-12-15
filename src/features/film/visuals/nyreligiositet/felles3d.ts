import * as THREE from 'three';

/** Dempet glidning mot et mål (uavhengig av bildefrekvens). */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
