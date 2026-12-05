import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Felles hjelpere for filmen om mat og religion. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Dempet glidning mot et mål: andelen av avstanden som tas igjen denne rammen. */
export const damp = (fart: number, dt: number) => 1 - Math.exp(-fart * dt);

/** Fargen til hver tro, brukt likt i alle visualene. */
export const FARGE = {
    jodisk: '#2563eb',
    islam: '#059669',
    hindu: '#db2777',
    kristen: '#7c3aed',
    lov: '#16a34a',
    forbudt: '#dc2626',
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
