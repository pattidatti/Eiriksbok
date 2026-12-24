import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { boks, type Del } from '../../stil/former';

export type V3 = [number, number, number];

export const PURPUR = '#7b1f5c';
export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/** Kaller `bruk` hvert bilde med sekunder siden beaten startet. Står stille på pause. */
export function useBeatTid(beat: number, playing: boolean, bruk: (t: number, dt: number) => void) {
    const t = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, raa) => {
        const dt = playing ? Math.min(raa, 0.05) : 0;
        if (forrige.current !== beat) {
            forrige.current = beat;
            t.current = 0;
        }
        t.current += dt;
        bruk(t.current, dt);
    });
}

/**
 * Et buet skrog, bygd av tverrsnitt fra akter til baug. `flat` gir en elvebåt med flat bunn og
 * lave sider.
 */
export function lagSkrog(lengde: number, bredde: number, flat = false) {
    const N = 28;
    const M = 12;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= N; i++) {
        const u = (i / N) * 2 - 1;
        const a = Math.abs(u);
        const halv = (bredde / 2) * (flat ? 1 - a ** 8 * 0.35 : Math.sqrt(1 - a ** 3 * 0.98));
        const kjol = flat ? -0.25 + a ** 6 * 0.5 : -0.8 + a ** 4 * 2.1;
        const rekke = flat ? 0.55 + a ** 6 * 0.25 : 1.15 + a ** 4 * 2;
        for (let j = 0; j <= M; j++) {
            const s = (j / M) * 2 - 1;
            const as = Math.abs(s);
            const z = flat
                ? Math.sign(s) * Math.min(1, as * 1.35) * halv
                : Math.sin((s * Math.PI) / 2) * halv;
            const h = flat ? Math.max(0, (as - 0.74) / 0.26) : 1 - Math.cos((as * Math.PI) / 2);
            pos.push((u * lengde) / 2, kjol + (rekke - kjol) * h, z);
        }
    }
    for (let i = 0; i < N; i++)
        for (let j = 0; j < M; j++) {
            const a = i * (M + 1) + j;
            const b = a + M + 1;
            idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
    // Elvebåten har lukkede ender: en vegg fra kant til kant.
    if (flat)
        for (const i of [0, N])
            for (let j = 0; j < M / 2; j++) {
                const a = i * (M + 1) + j;
                const b = i * (M + 1) + M - j;
                idx.push(a, a + 1, b, b, a + 1, b - 1);
            }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
}

/** Krukke (amfora) dreid av en profil. Høyde ca. 1. */
export function lagKrukke() {
    return new THREE.LatheGeometry(
        [
            [0.02, 0],
            [0.14, 0.06],
            [0.27, 0.34],
            [0.29, 0.55],
            [0.2, 0.74],
            [0.1, 0.82],
            [0.1, 0.94],
            [0.15, 1],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        14
    );
}

export function useKrukke() {
    return useMemo(() => lagKrukke(), []);
}

/** Hus med flate tak i sandfarge: [x, z, bredde, høyde, dybde, løft]. */
export function husDeler(liste: [number, number, number, number, number, number][], y0: number) {
    const farger = ['#dcc59a', '#cfb183', '#e6d4b0', '#c5a577'];
    const d: Del[] = [];
    liste.forEach(([x, z, b, h, dy, y], i) => {
        const f = farger[i % 4];
        d.push({ g: boks(b, h, dy), farge: f, p: [x, y0 + y + h / 2, z] });
        d.push({ g: boks(b + 0.24, 0.24, dy + 0.24), farge: '#a98a5e', p: [x, y0 + y + h, z] });
        for (const k of [-0.28, 0.28])
            d.push({
                g: boks(0.42, 0.62, 0.06),
                farge: '#4a3322',
                p: [x + k * b, y0 + y + h * 0.62, z + dy / 2 + 0.02],
            });
    });
    return d;
}
