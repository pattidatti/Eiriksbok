import { useRef } from 'react';
import * as THREE from 'three';

/** Felles hjelpere for filmen om rock'n'roll. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/**
 * Fargene som går igjen i hele filmen: rhythm and blues (kanal 1), country (kanal 2) og
 * blandingen, rock'n'roll. Samme farge betyr samme kanal i alle scener.
 */
export const FARGE = {
    rnb: '#d97706',
    country: '#0d9488',
    rock: '#7c3aed',
    fare: '#dc2626',
    norge: '#1d4ed8',
    tekst: '#0f172a',
    dempet: '#475569',
} as const;

/** Sekunder siden beaten startet. Kalles hver frame med dt (0 på pause). */
export function useBeatTid(beat: number) {
    const tid = useRef(0);
    const forrige = useRef(beat);
    return (dt: number) => {
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        return tid.current;
    };
}
