import * as THREE from 'three';

/** Felles hjelpere for filmen om gudsbilder. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/** Fargen til hver tradisjon, lik i alle visualene (samme som i artikkelens rutenett). */
export const FARGE = {
    jodedom: '#2563eb',
    kristendom: '#4f46e5',
    islam: '#059669',
    sikhisme: '#ea580c',
    hinduisme: '#db2777',
    norron: '#0e7490',
    buddhisme: '#d97706',
} as const;

/** Regnbuen fra prismet, fra rødt til fiolett. */
export const REGNBUE = [
    '#ef4444',
    '#f97316',
    '#facc15',
    '#22c55e',
    '#06b6d4',
    '#3b82f6',
    '#a855f7',
];
