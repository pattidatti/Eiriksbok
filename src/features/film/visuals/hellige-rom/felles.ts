import * as THREE from 'three';

/** Felles hjelpere for filmen om hellige rom. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Tilfeldig tall med frø, så scenen ser lik ut hver gang. */
export function frø(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

/** Fargen til hver tradisjon, brukt likt i alle visualene. */
export const FARGE = {
    islam: '#059669',
    kristen: '#4f46e5',
    jodisk: '#2563eb',
    hindu: '#db2777',
    buddhist: '#d97706',
    sikh: '#ea580c',
    bahai: '#7c3aed',
    mormon: '#0891b2',
    jehova: '#475569',
    samisk: '#b91c1c',
} as const;
