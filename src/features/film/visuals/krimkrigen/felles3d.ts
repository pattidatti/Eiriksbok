import * as THREE from 'three';
import { boks, sylinder, type Del } from '../../stil/former';

/** Hjelpere som 3D-scenene i Krimkrigen-filmen deler. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

export const FARGE = {
    russland: '#3f6212',
    britisk: '#b91c1c',
    fransk: '#1d4ed8',
    osmansk: '#b45309',
    osterrike: '#7e22ce',
};

const HUD = '#d9a582';

/** Et enkelt, stående menneske av primitiver. `y` er bakken under føttene. */
export function soldat(x: number, z: number, jakke: string, y = 0, hatt = '#1f2937'): Del[] {
    return [
        { g: boks(0.36, 0.8, 0.26), farge: '#334155', p: [x, y + 0.4, z] },
        { g: sylinder(0.23, 0.28, 0.8, 14), farge: jakke, p: [x, y + 1.15, z] },
        { g: boks(0.13, 0.68, 0.15), farge: jakke, p: [x - 0.33, y + 1.16, z], r: [0, 0, -0.12] },
        { g: boks(0.13, 0.68, 0.15), farge: jakke, p: [x + 0.33, y + 1.16, z], r: [0, 0, 0.12] },
        { g: new THREE.SphereGeometry(0.2, 24, 18), farge: HUD, p: [x, y + 1.76, z] },
        { g: sylinder(0.2, 0.22, 0.18, 18), farge: hatt, p: [x, y + 1.94, z] },
    ];
}

/** En sykepleier i lang kjole med hvitt forkle og hette. */
export function pleier(x: number, z: number, kjole = '#475569', y = 0): Del[] {
    return [
        { g: sylinder(0.2, 0.46, 1.45, 18), farge: kjole, p: [x, y + 0.72, z] },
        { g: boks(0.36, 0.95, 0.08), farge: '#f8fafc', p: [x, y + 0.72, z + 0.33], r: [-0.17, 0, 0] },
        { g: boks(0.12, 0.6, 0.14), farge: kjole, p: [x - 0.27, y + 1.12, z], r: [0, 0, -0.15] },
        { g: boks(0.12, 0.6, 0.14), farge: kjole, p: [x + 0.27, y + 1.12, z], r: [0, 0, 0.15] },
        { g: new THREE.SphereGeometry(0.19, 24, 18), farge: HUD, p: [x, y + 1.62, z] },
        { g: new THREE.SphereGeometry(0.21, 24, 18), farge: '#f8fafc', p: [x, y + 1.68, z - 0.06] },
    ];
}

/** Tilfeldig, men likt hver gang. */
export function fro(n: number) {
    const x = Math.sin(n * 127.1) * 43758.5453;
    return x - Math.floor(x);
}
