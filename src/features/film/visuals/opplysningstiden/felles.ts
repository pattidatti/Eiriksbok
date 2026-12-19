import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Felles hjelpere for 3D-scenene i opplysningstiden-filmen. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/** Går fra 0 til 1 over `varighet` sekunder og blir stående på 1. */
export function andel(t: number, varighet: number, forsinkelse = 0) {
    const x = Math.min(Math.max((t - forsinkelse) / varighet, 0), 1);
    return x * x * (3 - 2 * x);
}

export interface Kameramaal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

/** Kameraet glir mot målet for beaten. Første bilde hopper rett dit. Gir sekunder i beaten. */
export function useKamera(
    maal: (beat: number, t: number) => Kameramaal,
    beat: number,
    playing: boolean
) {
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const m = maal(beat, beatTid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return beatTid;
}
