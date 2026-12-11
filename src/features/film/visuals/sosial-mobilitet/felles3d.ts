import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Felles 3D-hjelpere for filmen om sosial mobilitet. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Myk overgang 0 → 1. */
export function myk(x: number) {
    const k = Math.min(1, Math.max(0, x));
    return k * k * (3 - 2 * k);
}

export type KameraMal = (beat: number, t: number) => { pos: THREE.Vector3; se: THREE.Vector3 };

/** Kameraet glir mot målet for beaten. Første bilde hopper rett dit. Gir beat-tida. */
export function useKamera(mal: KameraMal, beat: number, playing: boolean) {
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
        const m = mal(beat, beatTid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.6 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return beatTid;
}
