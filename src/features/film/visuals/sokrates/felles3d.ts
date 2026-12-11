import * as THREE from 'three';

/** Felles 3D-hjelpere for Sokrates-filmen. */

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/** Myk overgang fra 0 til 1. */
export function myk(x: number) {
    const k = Math.min(1, Math.max(0, x));
    return k * k * (3 - 2 * k);
}

/** Avtar mot slutten, som en kule som ruller ut. */
export function rullUt(x: number) {
    const k = Math.min(1, Math.max(0, x));
    return 1 - (1 - k) * (1 - k) * (1 - k);
}
