import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Felles hjelpere for filmen om mat og renhet. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Dempet glidning mot et mål: andelen av avstanden som tas igjen denne rammen. */
export const damp = (fart: number, dt: number) => 1 - Math.exp(-fart * dt);

/** Fargen til hver tradisjon, brukt likt i alle visualene (samme som i artikkelens matbord). */
export const FARGE = {
    jodisk: '#2563eb',
    kristen: '#4f46e5',
    islam: '#059669',
    hindu: '#db2777',
    buddhist: '#d97706',
    sikh: '#ea580c',
    bahai: '#0d9488',
    mormon: '#7c3aed',
    jehova: '#0284c7',
} as const;

export const JA = '#16a34a';
export const NEI = '#dc2626';

/**
 * Tiden siden beaten startet, og om bildet skal hoppe rett på plass. På pause står klokka
 * stille, og første bilde etter et beat-hopp hopper (guiden §3c punkt 43).
 */
export function useBeatTid(beat: number, playing: boolean) {
    const tid = useRef(0);
    const sist = useRef(-1);
    const hopp = useRef(true);
    useFrame((_, rawDt) => {
        if (sist.current !== beat) {
            sist.current = beat;
            tid.current = 0;
            hopp.current = true;
        } else {
            hopp.current = false;
        }
        if (playing) tid.current += Math.min(rawDt, 0.05);
    });
    return { tid, hopp };
}
