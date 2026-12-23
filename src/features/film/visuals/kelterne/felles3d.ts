import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { boks, kjegle, slaSammen, sylinder, type Del } from '../../stil/former';

/** Felles hjelpere for Kelterne-filmen: tid per beat, glidning og figurer av enkle former. */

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

/** En stang fra a til b (arm, spyd, stokk). */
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

const kule = (r: number) => new THREE.SphereGeometry(r, 32, 24);

export interface Figurmal {
    tunikk: string;
    kappe?: string;
    har?: string;
    skjegg?: boolean;
    /** Kort hår: ingen lokker nedover nakken. */
    kort?: boolean;
    /** Hette over hodet i stedet for hår (druide). */
    hette?: string;
    /** Romersk hjelm. */
    hjelm?: boolean;
    /** Hendene: venstre (+x) og høyre (-x), i figurens egne mål. */
    hender?: [P3, P3];
    sitter?: boolean;
    hud?: string;
    /** Ting i hendene, tegnet i figurens egne mål. */
    ekstra?: Del[];
}

/** En figur på ca. 1,75 meter som ser mot +z. */
export function figurDeler(m: Figurmal): Del[] {
    const hud = m.hud ?? '#e0b08a';
    const dy = m.sitter ? -0.42 : 0;
    const [vh, hh] = m.hender ?? [
        [0.36, 0.82, 0.1],
        [-0.36, 0.82, 0.1],
    ];
    const deler: Del[] = [
        { g: sylinder(0.2, 0.3, 0.86, 16), farge: m.tunikk, p: [0, 0.93 + dy, 0] },
        { g: kule(0.21), farge: m.tunikk, p: [0, 1.34 + dy, 0], s: [1.12, 0.6, 0.85] },
        { g: sylinder(0.07, 0.08, 0.14, 12), farge: hud, p: [0, 1.48 + dy, 0] },
        { g: kule(0.17), farge: hud, p: [0, 1.65 + dy, 0], s: [0.94, 1.1, 1] },
        { g: kule(0.021), farge: '#1f2937', p: [0.062, 1.68 + dy, 0.158] },
        { g: kule(0.021), farge: '#1f2937', p: [-0.062, 1.68 + dy, 0.158] },
        { g: kule(0.03), farge: hud, p: [0, 1.635 + dy, 0.17] },
        {
            g: sylinder(0.275, 0.285, 0.07, 16),
            farge: '#4a2f1b',
            p: [0, 0.98 + dy, 0],
            s: [0.93, 1, 0.93],
        },
        stang([0.21, 1.36 + dy, 0], vh, 0.065, m.tunikk, 0.05),
        stang([-0.21, 1.36 + dy, 0], hh, 0.065, m.tunikk, 0.05),
        { g: kule(0.062), farge: hud, p: vh },
        { g: kule(0.062), farge: hud, p: hh },
    ];
    if (m.sitter) {
        deler.push(
            stang([0.12, 0.2, 0.05], [0.24, 0.16, 0.5], 0.1, '#5b4632'),
            stang([-0.12, 0.2, 0.05], [-0.24, 0.16, 0.5], 0.1, '#5b4632')
        );
    } else {
        for (const x of [0.12, -0.12])
            deler.push(
                { g: sylinder(0.085, 0.075, 0.55, 10), farge: '#5b4632', p: [x, 0.28, 0] },
                { g: boks(0.13, 0.09, 0.27), farge: '#3b2716', p: [x, 0.045, 0.05] }
            );
    }
    if (m.har)
        deler.push({ g: kule(0.182), farge: m.har, p: [0, 1.715 + dy, -0.04], s: [1, 0.98, 0.95] });
    if (m.har && !m.kort)
        deler.push({ g: kule(0.15), farge: m.har, p: [0, 1.52 + dy, -0.1], s: [1.1, 1.2, 0.6] });
    if (m.skjegg)
        deler.push({
            g: kule(0.115),
            farge: m.har ?? '#8a8a8a',
            p: [0, 1.53 + dy, 0.105],
            s: [1, 1.15, 0.7],
        });
    if (m.kappe)
        deler.push(
            {
                g: sylinder(0.23, 0.42, 1.15, 18),
                farge: m.kappe,
                p: [0, 0.82 + dy, -0.1],
                s: [1, 1, 0.72],
            },
            { g: kule(0.25), farge: m.kappe, p: [0, 1.38 + dy, -0.06], s: [1.15, 0.5, 0.95] }
        );
    if (m.hette)
        deler.push(
            { g: kule(0.215), farge: m.hette, p: [0, 1.69 + dy, -0.06], s: [1, 1.12, 0.92] },
            { g: kule(0.19), farge: m.hette, p: [0, 1.48 + dy, -0.07], s: [1.2, 0.8, 1] }
        );
    if (m.hjelm)
        deler.push(
            {
                g: new THREE.SphereGeometry(0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
                farge: '#aab2bd',
                p: [0, 1.69 + dy, 0],
            },
            { g: boks(0.05, 0.13, 0.36), farge: '#b91c1c', p: [0, 1.92 + dy, 0] }
        );
    return [...deler, ...(m.ekstra ?? [])];
}

/** Figurens geometri. `mal` må være en konstant på modulnivå. */
export function useFigur(mal: Figurmal) {
    return useMemo(() => slaSammen(figurDeler(mal)), [mal]);
}

/** En hest som ser mot +z, ca. 1,5 meter til ryggen. */
export function hestDeler(farge = '#4b2e1c'): Del[] {
    const mork = '#2a1a10';
    return [
        { g: kule(0.42), farge, p: [0, 1.2, 0], s: [0.85, 0.9, 1.9] },
        stang([0, 1.35, 0.6], [0, 1.95, 1.05], 0.25, farge, 0.16),
        stang([0, 2.02, 0.98], [0, 1.72, 1.48], 0.16, farge, 0.1),
        stang([0, 1.62, 0.55], [0, 2.14, 0.92], 0.07, mork),
        kjegleDel(0.06, 0.18, farge, [0.08, 2.2, 0.98]),
        kjegleDel(0.06, 0.18, farge, [-0.08, 2.2, 0.98]),
        { g: kule(0.028), farge: '#0f0a06', p: [0.13, 1.95, 1.16] },
        { g: kule(0.028), farge: '#0f0a06', p: [-0.13, 1.95, 1.16] },
        stang([0, 1.35, -0.75], [0, 0.65, -1.02], 0.05, mork, 0.11),
        ...[
            [0.2, 0.55],
            [-0.2, 0.55],
            [0.2, -0.55],
            [-0.2, -0.55],
        ].flatMap(([x, z]) => [
            stang([x, 1.1, z], [x, 0.12, z + 0.03], 0.11, farge, 0.065),
            { g: sylinder(0.08, 0.095, 0.13, 10), farge: mork, p: [x, 0.065, z + 0.03] as P3 },
        ]),
    ];
}

function kjegleDel(r: number, h: number, farge: string, p: P3): Del {
    return { g: kjegle(r, h, 10), farge, p };
}

/** Rundt keltisk hus: flettede vegger og høyt stråtak. */
export function rundhusDeler(x: number, z: number, s = 1): Del[] {
    return [
        { g: sylinder(1.7 * s, 1.75 * s, 1.3 * s, 20), farge: '#b08a5a', p: [x, 0.65 * s, z] },
        { g: kjegle(2.4 * s, 2.3 * s, 22), farge: '#c9a35c', p: [x, 2.35 * s, z] },
        { g: kjegle(1.1 * s, 1.07 * s, 22), farge: '#a98343', p: [x, 3.04 * s, z] },
        { g: boks(0.8 * s, 1.15 * s, 0.3 * s), farge: '#3b2716', p: [x, 0.58 * s, z + 1.66 * s] },
    ];
}
