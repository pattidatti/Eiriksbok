import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** 3D-hjelpere for grunnmuren i Nihilisme-filmen: dempet glidning, kamera og tekst på flater. */

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Tilfeldig tall med frø, så scenen ser lik ut hver gang. */
export function fro(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

/** Kameraet glir mot målet for beaten. Første bilde hopper rett dit. */
export function useKamera(
    mal: (beat: number) => { pos: THREE.Vector3; se: THREE.Vector3 },
    beat: number,
    playing: boolean
) {
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const m = mal(beat);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
}

/** Tekst på en flate: et 2D-lerret som tekstur. `loddrett` skriver nedenfra og opp. */
export function tekstTekstur(
    linjer: string[],
    {
        b = 1024,
        h = 256,
        bakgrunn = '#f5f5f4',
        farge = '#1c1917',
        str = 64,
        loddrett = false,
    }: { b?: number; h?: number; bakgrunn?: string; farge?: string; str?: number; loddrett?: boolean } = {}
) {
    const c = document.createElement('canvas');
    c.width = b;
    c.height = h;
    const g = c.getContext('2d')!;
    g.fillStyle = bakgrunn;
    g.fillRect(0, 0, b, h);
    g.fillStyle = farge;
    g.font = `800 ${str}px Outfit, Inter, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (loddrett) {
        g.translate(b / 2, h / 2);
        g.rotate(-Math.PI / 2);
        linjer.forEach((l, i) => g.fillText(l, 0, (i - (linjer.length - 1) / 2) * str * 1.15));
    } else {
        linjer.forEach((l, i) => g.fillText(l, b / 2, h / 2 + (i - (linjer.length - 1) / 2) * str * 1.2));
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
}
