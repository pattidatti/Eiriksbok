import * as THREE from 'three';

/** Felles hjelpere for 3D-visualene i filmen «Hva er etikk?». */

export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const FONT = { fontFamily: 'Outfit, Inter, sans-serif' };

export const TONE = {
    lys: 'bg-white/95 text-slate-900',
    rod: 'bg-red-700/95 text-white',
    bla: 'bg-blue-700/95 text-white',
    gronn: 'bg-teal-700/95 text-white',
    gull: 'bg-amber-600/95 text-white',
} as const;

export type Tone = keyof typeof TONE;

export interface Merke {
    id: string;
    tekst: string;
    tone?: Tone;
}
