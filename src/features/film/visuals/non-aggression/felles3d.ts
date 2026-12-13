import * as THREE from 'three';

/** Felles 3D-hjelpere for NapNabolag og NapBlyant. */

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Myk overgang 0 -> 1 fra tid a til tid b. */
export function inn(t: number, a: number, b: number) {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
}
