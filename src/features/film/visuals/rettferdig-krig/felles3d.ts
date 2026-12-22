import * as THREE from 'three';

/** Felles hjelpere for 3D-landskapet i filmen om rettferdig krig. */

export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
