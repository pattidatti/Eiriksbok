import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface Kameramal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

/** Kameraet glir mot målet for beaten. `t` er sekunder siden beaten startet. */
export function useBeatKamera(
    beat: number,
    playing: boolean,
    mal: (beat: number, t: number) => Kameramal
) {
    const tid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const m = mal(beat, tid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
        // Håndholdt: kameraet svaier så vidt, så bildet aldri står helt stille.
        const s = performance.now() / 1000;
        if (playing) {
            camera.translateX(Math.sin(s * 0.5) * 0.04);
            camera.translateY(Math.sin(s * 0.73) * 0.025);
        }
    });
}
