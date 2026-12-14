import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Felles 3D-hjelpere for gata og stua i 1968-filmen. */

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}
export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Tilfeldig tall med frø, så scenen ser lik ut hver gang. */
export function frø(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

export type Kameramål = (beat: number, t: number) => { pos: THREE.Vector3; se: THREE.Vector3 };

/** Kameraet glir mot målet for beaten. Første bilde hopper rett dit. */
export function useKamera(mål: Kameramål, beat: number, playing: boolean) {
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
        const m = mål(beat, beatTid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return beatTid;
}

/** Lager en tekstur fra et 2D-lerret (skilt, bannere, TV-bilder). */
export function lerretTekstur(b: number, h: number, tegn: (g: CanvasRenderingContext2D) => void) {
    const c = document.createElement('canvas');
    c.width = b;
    c.height = h;
    tegn(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

/** Et skilt eller banner med tekst i én eller flere linjer, sentrert. */
export function tegnSkilt(linjer: string[], bakgrunn: string, farge: string, b: number, h: number) {
    return (g: CanvasRenderingContext2D) => {
        g.fillStyle = bakgrunn;
        g.fillRect(0, 0, b, h);
        g.fillStyle = farge;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const lengst = Math.max(...linjer.map((l) => l.length));
        const str = Math.min((h / linjer.length) * 0.72, (b * 0.9) / (lengst * 0.76));
        g.font = `900 ${Math.round(str)}px sans-serif`;
        linjer.forEach((l, i) => {
            g.fillText(l, b / 2, (h / (linjer.length + 1)) * (i + 1) + (linjer.length > 1 ? 0 : 0));
        });
    };
}
