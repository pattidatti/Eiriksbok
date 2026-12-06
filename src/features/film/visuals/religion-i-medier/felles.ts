import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Felles hjelpere for filmen om religion i medier. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Dempet glidning mot et mål: andelen av avstanden som tas igjen denne rammen. */
export const damp = (fart: number, dt: number) => 1 - Math.exp(-fart * dt);

/** Mykt steg fra 0 til 1 mellom a og b sekunder. */
export const steg = (t: number, a: number, b: number) => {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
};

/** Fargene i filmen: populærkulturen i lilla, det religiøse opphavet i gull. */
export const FARGE = {
    pop: '#7c3aed',
    opphav: '#b45309',
    gull: '#f59e0b',
    kristen: '#4f46e5',
    hindu: '#db2777',
    buddhist: '#d97706',
    islam: '#059669',
    rod: '#dc2626',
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
