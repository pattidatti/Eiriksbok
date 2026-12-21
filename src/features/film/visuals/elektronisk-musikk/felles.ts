import { useRef } from 'react';
import * as THREE from 'three';

/** Felles hjelpere for filmen om elektronisk musikk. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/**
 * Fargene i filmen. Samme farge betyr det samme i alle scener: strøm og elektronikk er
 * turkis, ekte lyder (konkret musikk) er oransje, dansemusikken er lilla.
 */
export const FARGE = {
    strom: '#0d9488',
    ekte: '#ea580c',
    dans: '#7c3aed',
    norge: '#1d4ed8',
    fare: '#dc2626',
    tekst: '#0f172a',
    dempet: '#475569',
} as const;

/** Sekunder siden beaten startet. Kalles hver frame med dt (0 på pause). */
export function useBeatTid(beat: number) {
    const tid = useRef(0);
    const forrige = useRef(beat);
    return (dt: number) => {
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        return tid.current;
    };
}

/** Punktene til en bølgeform, som SVG-sti. Form: sinus, firkant eller sagtann. */
export function bolgeSti(
    form: 'sinus' | 'firkant' | 'sagtann',
    x0: number,
    y0: number,
    bredde: number,
    hoyde: number,
    perioder: number
) {
    const n = 240;
    const pts: string[] = [];
    for (let i = 0; i <= n; i++) {
        const u = i / n;
        const fase = (u * perioder) % 1;
        let y: number;
        if (form === 'sinus') y = Math.sin(u * perioder * Math.PI * 2);
        else if (form === 'firkant') y = fase < 0.5 ? 1 : -1;
        else y = 1 - 2 * fase;
        pts.push(`${(x0 + u * bredde).toFixed(1)} ${(y0 - y * hoyde).toFixed(1)}`);
    }
    return `M ${pts.join(' L ')}`;
}
