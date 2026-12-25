import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { boks, slaSammen, sylinder, type Del } from '../../stil/former';

/** Felles hjelpere for Angkor-filmen: tid per beat, figurer, trær, hus og lotustårn. */

export type P3 = [number, number, number];

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/** Myk overgang fra 0 til 1 når t går fra a til b. */
export function glatt(t: number, a: number, b: number) {
    const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
}

/** Tilfeldig tall med frø, så scenen ser lik ut hver gang. */
export function tilfeldig(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

/** Kaller `gjor(t, dt)` hver ramme, der t er sekunder siden beaten startet. Står på pause. */
export function useBeatTid(beat: number, playing: boolean, gjor: (t: number, dt: number) => void) {
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, raDt) => {
        const dt = playing ? Math.min(raDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        gjor(tid.current, dt);
    });
}

/** En stang fra a til b (arm, stokk). */
export function stang(a: P3, b: P3, r: number, farge: string, r2 = r, n = 10): Del {
    const fra = v(...a);
    const til = v(...b);
    const retning = til.clone().sub(fra);
    const q = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), retning.clone().normalize());
    const e = new THREE.Euler().setFromQuaternion(q);
    const m = fra.add(til).multiplyScalar(0.5);
    return {
        g: sylinder(r2, r, retning.length(), n),
        farge,
        p: [m.x, m.y, m.z],
        r: [e.x, e.y, e.z],
    };
}

const kule = (r: number) => new THREE.SphereGeometry(r, 28, 20);

export interface Figurmal {
    drakt: string;
    /** Bar skulder og snauklipt hode. */
    munk?: boolean;
    /** Bar overkropp med skjørt, slik folk er tegnet på relieffene. */
    bar?: boolean;
    har?: string;
    hud?: string;
    bukser?: string;
    hender?: [P3, P3];
    ekstra?: Del[];
}

/** En figur på ca. 1,75 meter som ser mot +z. */
export function figurDeler(m: Figurmal): Del[] {
    const hud = m.hud ?? '#b98258';
    const over = m.bar ? hud : m.drakt;
    const arm = m.munk || m.bar ? hud : m.drakt;
    const [vh, hh] = m.hender ?? [
        [0.32, 0.84, 0.08],
        [-0.32, 0.84, 0.08],
    ];
    const deler: Del[] = [
        { g: sylinder(0.19, 0.22, 0.5, 18), farge: over, p: [0, 1.16, 0], s: [1, 1, 0.75] },
        { g: kule(0.2), farge: over, p: [0, 1.38, 0], s: [1.15, 0.5, 0.75] },
        { g: sylinder(0.065, 0.075, 0.14, 12), farge: hud, p: [0, 1.49, 0] },
        { g: kule(0.155), farge: hud, p: [0, 1.65, 0], s: [0.94, 1.12, 1] },
        { g: kule(0.028), farge: hud, p: [0, 1.635, 0.155] },
        { g: kule(0.019), farge: '#1f2937', p: [0.056, 1.675, 0.143] },
        { g: kule(0.019), farge: '#1f2937', p: [-0.056, 1.675, 0.143] },
        stang([0.21, 1.4, 0], vh, 0.058, arm, 0.045),
        stang([-0.21, 1.4, 0], hh, 0.058, m.munk ? m.drakt : arm, 0.045),
        { g: kule(0.055), farge: hud, p: vh },
        { g: kule(0.055), farge: hud, p: hh },
    ];
    if (m.bukser)
        for (const x of [0.1, -0.1])
            deler.push(
                { g: sylinder(0.1, 0.08, 0.85, 12), farge: m.bukser, p: [x, 0.5, 0] },
                { g: boks(0.13, 0.1, 0.28), farge: '#3b2716', p: [x, 0.05, 0.05] }
            );
    else {
        deler.push({ g: sylinder(0.2, 0.27, 0.78, 18), farge: m.drakt, p: [0, 0.55, 0] });
        for (const x of [0.1, -0.1])
            deler.push({ g: boks(0.1, 0.16, 0.22), farge: hud, p: [x, 0.08, 0.05] });
    }
    if (m.munk)
        deler.push({
            g: new THREE.TorusGeometry(0.24, 0.05, 10, 28),
            farge: '#c2570c',
            p: [0, 1.2, 0],
            r: [0, 0, 0.75],
            s: [1, 1, 3.4],
        });
    if (m.har) deler.push({ g: kule(0.165), farge: m.har, p: [0, 1.71, -0.035], s: [1, 1, 0.95] });
    return [...deler, ...(m.ekstra ?? [])];
}

/** Figurens geometri. `mal` må være en konstant på modulnivå. */
export function useFigur(mal: Figurmal) {
    return useMemo(() => slaSammen(figurDeler(mal)), [mal]);
}

/** Løvtre med foten i (x, y, z). `s` 1 er ca. 9 enheter høyt. */
export function treDeler(x: number, y: number, z: number, s: number, fro: number): Del[] {
    const farger = ['#3f6b35', '#4d7a3a', '#35602f', '#5b8740'];
    const krone = (r: number, dx: number, dy: number, dz: number, i: number): Del => ({
        g: new THREE.SphereGeometry(1, 10, 8),
        farge: farger[Math.floor(tilfeldig(fro + i) * 4)],
        p: [x + dx * s, y + dy * s, z + dz * s],
        s: [r * s, r * s * 0.75, r * s],
    });
    return [
        { g: sylinder(0.2 * s, 0.42 * s, 6 * s, 7), farge: '#7a6248', p: [x, y + 3 * s, z] },
        krone(2.3, 0, 7.4, 0, 1),
        krone(1.8, 1.6, 6.4, 0.5, 2),
        krone(1.8, -1.5, 6.6, -0.4, 3),
        krone(1.5, 0.2, 5.8, 1.4, 4),
        krone(1.5, -0.6, 5.3, 0.9, 5),
    ];
}

/** Lite trehus på stolper med bratt stråtak. */
export function husDeler(x: number, y: number, z: number, s = 1, yaw = 0): Del[] {
    const c = Math.cos(yaw);
    const n = Math.sin(yaw);
    const ut = (dx: number, dy: number, dz: number): P3 => [
        x + (dx * c + dz * n) * s,
        y + dy * s,
        z + (-dx * n + dz * c) * s,
    ];
    const deler: Del[] = [
        {
            g: boks(2.4 * s, 1.1 * s, 1.7 * s),
            farge: '#a87b4c',
            p: ut(0, 1.35, 0),
            r: [0, yaw, 0],
        },
        {
            // Firkantet kjegle gir valmtak.
            g: new THREE.ConeGeometry(2 * s, 1.5 * s, 4),
            farge: '#cfa85f',
            p: ut(0, 2.6, 0),
            r: [0, yaw + Math.PI / 4, 0],
        },
    ];
    for (const a of [1, -1])
        for (const b of [0.65, -0.65])
            deler.push({
                g: sylinder(0.07 * s, 0.07 * s, 0.9 * s, 6),
                farge: '#5d4026',
                p: ut(a, 0.4, b),
            });
    return deler;
}

/** Steintårn formet som en lukket lotusblomst. Foten i (x, y, z), høyde `h`. */
export function lotusDeler(x: number, y: number, z: number, h: number, r: number): Del[] {
    const profil: [number, number][] = [
        [1, 0],
        [1, 0.16],
        [1.12, 0.17],
        [1.12, 0.21],
        [0.98, 0.22],
        [1.02, 0.31],
        [1.13, 0.32],
        [1.1, 0.35],
        [0.93, 0.36],
        [0.95, 0.45],
        [1.03, 0.46],
        [0.99, 0.49],
        [0.82, 0.5],
        [0.82, 0.58],
        [0.88, 0.59],
        [0.83, 0.62],
        [0.67, 0.63],
        [0.66, 0.7],
        [0.7, 0.71],
        [0.64, 0.74],
        [0.48, 0.75],
        [0.45, 0.81],
        [0.47, 0.82],
        [0.41, 0.85],
        [0.27, 0.86],
        [0.24, 0.91],
        [0.12, 0.92],
        [0.09, 0.97],
        [0, 1],
    ];
    const deler: Del[] = [
        {
            g: new THREE.LatheGeometry(
                profil.map(([a, b]) => new THREE.Vector2(a * r, b * h)),
                16
            ),
            farge: '#9c907a',
            p: [x, y, z],
        },
    ];
    // Spisse steinblader rundt hver etasje, som kronblader.
    const etasjer: [number, number][] = [
        [1.08, 0.22],
        [1.06, 0.36],
        [0.96, 0.5],
        [0.8, 0.63],
        [0.6, 0.75],
        [0.38, 0.86],
    ];
    etasjer.forEach(([er, eh], e) => {
        for (let i = 0; i < 12; i++) {
            const a = ((i + (e % 2) / 2) / 12) * Math.PI * 2;
            deler.push({
                g: new THREE.ConeGeometry(0.15 * r * (0.5 + er / 2), 0.1 * h, 4),
                farge: i % 2 ? '#b0a48c' : '#877b67',
                p: [x + Math.cos(a) * er * r, y + (eh + 0.03) * h, z + Math.sin(a) * er * r],
            });
        }
    });
    return deler;
}
