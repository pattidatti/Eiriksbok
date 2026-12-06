import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Felles hjelpere for filmen om høytider og fridager. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Dempet glidning mot et mål: andelen av avstanden som tas igjen denne rammen. */
export const damp = (fart: number, dt: number) => 1 - Math.exp(-fart * dt);

/** Fargene brukes likt i alle visualene. */
export const FARGE = {
    rod: '#dc2626',
    verdslig: '#2563eb',
    kristen: '#b91c1c',
    jodisk: '#1d4ed8',
    islam: '#059669',
    hindu: '#d97706',
    gra: '#94a3b8',
    gull: '#f59e0b',
} as const;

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
