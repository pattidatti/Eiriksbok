import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Felles for sakramentfilmen: farger, dempet glidning og kameraet per beat. */

export const FARGE = {
    tekst: '#0f172a',
    dempet: '#334155',
    katolsk: '#b45309',
    luther: '#4338ca',
    zwingli: '#0369a1',
    calvin: '#7c3aed',
    reformert: '#7c3aed',
    gull: '#ca8a04',
    vann: '#0284c7',
    vin: '#7f1d1d',
    rod: '#dc2626',
    gronn: '#0d9488',
    brod: '#fef3c7',
} as const;

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Kameraet glir mot målet for beaten. Første bilde hopper rett dit. */
export function useKamera(
    mål: (beat: number) => { pos: THREE.Vector3; se: THREE.Vector3 },
    beat: number,
    playing: boolean
) {
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const m = mål(beat);
        const k = forste.current ? 1 : 1 - Math.exp(-1.6 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
}
