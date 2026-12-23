import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { boks, kjegle, slaSammen, sylinder, type Del } from '../../stil/former';

/** Felles 3D-hjelpere for filmen om argumentasjonsfeil. */

export type V3 = [number, number, number];

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/** Myk overgang fra 0 til 1. */
export function myk(x: number) {
    const k = Math.min(1, Math.max(0, x));
    return k * k * (3 - 2 * k);
}

/** Kaller `bruk(t, dt)` hvert bilde. `t` er sekunder siden beaten startet. */
export function useBeatTid(
    beat: number,
    playing: boolean,
    bruk: (t: number, dt: number) => void
) {
    const tid = useRef(0);
    const forrige = useRef(beat);
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        bruk(tid.current, dt);
    });
}

export interface FigurValg {
    kvinne: boolean;
    drakt: string;
    har: string;
    hud?: string;
    /** Forkle på kvinner, vest på menn. */
    detalj?: string;
    lue?: string;
    /** Hengende armer som en del av kroppen. Hovedpersonene har egne, bevegelige armer. */
    armer?: boolean;
    trist?: boolean;
}

const lathe = (p: [number, number][]) =>
    new THREE.LatheGeometry(
        p.map(([r, y]) => new THREE.Vector2(r, y)),
        24
    );

/** En person på ca. 2,2 enheter som ser mot +z, som deler til `slaSammen`. */
export function figurDeler(f: FigurValg): Del[] {
    const hud = f.hud ?? '#efc6a4';
    const kule = (r: number) => new THREE.SphereGeometry(r, 32, 24);
    const d: Del[] = [];
    if (f.kvinne) {
        d.push({
            g: lathe([
                [0.62, 0],
                [0.6, 0.08],
                [0.46, 0.6],
                [0.27, 1.12],
                [0.33, 1.42],
                [0.26, 1.6],
                [0.1, 1.68],
            ]),
            farge: f.drakt,
        });
        if (f.detalj)
            d.push({
                g: new THREE.CylinderGeometry(0.31, 0.63, 0.98, 12, 1, true, -0.62, 1.24),
                farge: f.detalj,
                p: [0, 0.6, 0.02],
            });
    } else {
        for (const x of [-0.14, 0.14]) {
            d.push({ g: sylinder(0.1, 0.085, 0.7, 14), farge: '#f1ece0', p: [x, 0.42, 0] });
            d.push({ g: boks(0.17, 0.11, 0.34), farge: '#2b2320', p: [x, 0.055, 0.06] });
        }
        d.push({
            g: lathe([
                [0.46, 0.55],
                [0.42, 0.75],
                [0.29, 1.12],
                [0.35, 1.42],
                [0.27, 1.6],
                [0.1, 1.68],
            ]),
            farge: f.drakt,
        });
        if (f.detalj)
            d.push({
                g: new THREE.CylinderGeometry(0.33, 0.33, 0.62, 12, 1, true, -0.38, 0.76),
                farge: f.detalj,
                p: [0, 1.22, 0.035],
            });
        d.push({ g: boks(0.18, 0.2, 0.07), farge: '#ffffff', p: [0, 1.56, 0.27] });
    }
    d.push({ g: sylinder(0.09, 0.1, 0.16, 14), farge: hud, p: [0, 1.7, 0] });
    d.push({ g: kule(0.24), farge: hud, p: [0, 1.95, 0], s: [0.95, 1.08, 0.98] });
    d.push({ g: kule(0.04), farge: hud, p: [0, 1.93, 0.245] });
    for (const x of [-0.085, 0.085]) {
        d.push({ g: kule(0.028), farge: '#241c1a', p: [x, 2.0, 0.21] });
        d.push({
            g: boks(0.085, 0.018, 0.02),
            farge: f.har,
            p: [x, 2.075, 0.215],
            r: [0, 0, f.trist ? (x < 0 ? 0.4 : -0.4) : 0],
        });
    }
    d.push({
        g: new THREE.TorusGeometry(0.055, 0.012, 8, 16, Math.PI),
        farge: '#a14a44',
        p: [0, f.trist ? 1.82 : 1.86, 0.215],
        r: [0, 0, f.trist ? 0 : Math.PI],
    });
    d.push({ g: kule(0.255), farge: f.lue ?? f.har, p: [0, 2.03, -0.055], s: [1, 0.98, 0.95] });
    if (f.lue && !f.kvinne)
        d.push({ g: sylinder(0.36, 0.36, 0.03, 24), farge: f.lue, p: [0, 2.16, 0] });
    if (f.armer)
        for (const s of [-1, 1]) {
            d.push({
                g: new THREE.CapsuleGeometry(0.085, 0.5, 6, 12),
                farge: f.drakt,
                p: [s * 0.39, 1.24, 0.04],
                r: [-0.12, 0, s * 0.16],
            });
            d.push({ g: kule(0.08), farge: hud, p: [s * 0.45, 0.9, 0.08] });
        }
    return d;
}

/** Tar alle delene og gir dem en ny plass i scenen. */
export function flyttDeler(deler: Del[], pos: V3, rotY: number, skala = 1): Del[] {
    const g = slaSammen(deler);
    const farge = g.getAttribute('color');
    // Fargene ligger allerede i geometrien, så delen kan ikke farges på nytt av slaSammen.
    // Del opp per farge i stedet: behold trekantene, gruppert på fargen de har.
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const grupper = new Map<string, { p: number[]; n: number[] }>();
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
        const hex = `#${c.setRGB(farge.getX(i), farge.getY(i), farge.getZ(i)).getHexString()}`;
        let gr = grupper.get(hex);
        if (!gr) grupper.set(hex, (gr = { p: [], n: [] }));
        gr.p.push(p.getX(i), p.getY(i), p.getZ(i));
        gr.n.push(n.getX(i), n.getY(i), n.getZ(i));
    }
    return [...grupper].map(([hex, gr]) => {
        const ny = new THREE.BufferGeometry();
        ny.setAttribute('position', new THREE.Float32BufferAttribute(gr.p, 3));
        ny.setAttribute('normal', new THREE.Float32BufferAttribute(gr.n, 3));
        return { g: ny, farge: hex, p: pos, r: [0, rotY, 0], s: [skala, skala, skala] } as Del;
    });
}

/** Pil med spissen mot -z og midten av skaftet i origo. */
export function pilDeler(): Del[] {
    return [
        { g: sylinder(0.045, 0.045, 1.9, 12), farge: '#8a5a2b', r: [Math.PI / 2, 0, 0] },
        { g: kjegle(0.12, 0.34, 14), farge: '#334155', p: [0, 0, -1.08], r: [-Math.PI / 2, 0, 0] },
        { g: boks(0.02, 0.42, 0.5), farge: '#dc2626', p: [0, 0, 0.78] },
        { g: boks(0.42, 0.02, 0.5), farge: '#f8fafc', p: [0, 0, 0.78] },
    ];
}
