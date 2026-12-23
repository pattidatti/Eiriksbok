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
        const k = forste.current ? 1 : 1 - Math.exp(-0.8 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
}

/**
 * Tid for kamerabevegelser: starter i samme fart som `t` og bremser mykt til ro ved `ro`.
 * Bruk `rolig(t) * 0.4` i stedet for `t * 0.4`, så kameraet aldri driver eller svaier videre.
 */
export function rolig(t: number, ro = 6) {
    return ro * (1 - Math.exp(-t / ro));
}
