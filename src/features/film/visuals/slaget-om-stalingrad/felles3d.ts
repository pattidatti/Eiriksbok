import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** 3D-hjelpere for Stalingrad-filmen: dempet glidning, kameraet per beat og frøet tilfeldighet. */

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}
export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Enkelt tilfeldig tall med frø, så byen ser lik ut hver gang. */
export function fro(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

/** Kameraet glir mot målet for beaten. Første bilde hopper rett dit. */
export function useKamera(
    mal: (beat: number, t: number) => { pos: THREE.Vector3; se: THREE.Vector3 },
    beat: number,
    playing: boolean,
    nokkel: string
) {
    const beatTid = useRef(0);
    const forrige = useRef('');
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const id = `${nokkel}:${beat}`;
        if (id !== forrige.current) {
            // Ny modus: hopp rett dit. Ny beat i samme modus: gli.
            if (!forrige.current.startsWith(`${nokkel}:`)) forste.current = true;
            forrige.current = id;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const m = mal(beat, beatTid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return beatTid;
}
