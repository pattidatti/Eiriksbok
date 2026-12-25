import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { boks, slaSammen, sylinder, type Del } from '../../stil/former';

/** Felles hjelpere for Doggerland-filmen: tid per beat, glidning, figurer og dyr av enkle former. */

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
    har?: string;
    skjegg?: boolean;
    /** Kort hår: ingen lokker nedover nakken. */
    kort?: boolean;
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
    return [...deler, ...(m.ekstra ?? [])];
}

/** Figurens geometri. `mal` må være en konstant på modulnivå. */
export function useFigur(mal: Figurmal) {
    return useMemo(() => slaSammen(figurDeler(mal)), [mal]);
}

export interface Dyremal {
    /** Skulderhøyde i meter. */
    h: number;
    farge: string;
    mork: string;
    gevir?: 'hjort' | 'elg' | 'horn' | 'tenner';
    /** Hvor tykk kroppen er i forhold til høyden. */
    tykk: number;
    /** Kort hals og lavt hode (villsvin, urokse). */
    lav?: boolean;
}

/** Et firbeint dyr som ser mot +x. */
export function dyrDeler({ h, farge, mork, gevir, tykk, lav }: Dyremal): Del[] {
    const r = h * tykk;
    const kropp = h * 0.72;
    const hode: P3 = lav ? [h * 0.86, h * 0.74, 0] : [h * 0.86, h * 1.22, 0];
    const horn = '#e9dcc0';
    const deler: Del[] = [
        { g: kule(1), farge, p: [0, kropp, 0], s: [h * 0.62, r, r * 0.8] },
        { g: kule(1), farge: mork, p: [h * 0.34, kropp + r * 0.18, 0], s: [h * 0.3, r, r * 0.82] },
        stang([h * 0.42, kropp + r * 0.2, 0], hode, r * 0.55, farge, r * 0.34, 14),
        {
            g: kule(1),
            farge,
            p: [hode[0] + h * 0.1, hode[1] - h * 0.02, 0],
            s: [h * 0.2, h * 0.1, h * 0.09],
        },
        { g: kule(0.05 * h), farge: mork, p: [hode[0] + h * 0.29, hode[1] - h * 0.04, 0] },
    ];
    for (const s of [1, -1]) {
        deler.push(
            stang(
                [hode[0], hode[1] + h * 0.05, s * h * 0.07],
                [hode[0] - h * 0.06, hode[1] + h * 0.13, s * h * 0.17],
                h * 0.035,
                mork,
                h * 0.012
            ),
            {
                g: kule(0.016 * h),
                farge: '#111111',
                p: [hode[0] + h * 0.14, hode[1] + h * 0.03, s * h * 0.075],
            }
        );
        for (const x of [h * 0.4, -h * 0.42])
            deler.push(
                stang([x, kropp, s * r * 0.45], [x, 0, s * r * 0.45], h * 0.055, mork, h * 0.032)
            );
        const rot: P3 = [hode[0] - h * 0.01, hode[1] + h * 0.07, s * h * 0.05];
        if (gevir === 'hjort') {
            const topp: P3 = [rot[0] - h * 0.18, rot[1] + h * 0.5, s * h * 0.3];
            deler.push(stang(rot, topp, h * 0.022, horn, h * 0.012));
            for (const u of [0.3, 0.6, 0.85]) {
                const p: P3 = [
                    rot[0] + (topp[0] - rot[0]) * u,
                    rot[1] + (topp[1] - rot[1]) * u,
                    rot[2] + (topp[2] - rot[2]) * u,
                ];
                deler.push(
                    stang(
                        p,
                        [p[0] + h * 0.15, p[1] + h * 0.13, p[2] + s * h * 0.05],
                        h * 0.015,
                        horn,
                        h * 0.006
                    )
                );
            }
        } else if (gevir === 'elg') {
            deler.push(stang(rot, [rot[0], rot[1] + h * 0.06, s * h * 0.24], h * 0.025, horn), {
                g: kule(1),
                farge: horn,
                p: [rot[0] - h * 0.06, rot[1] + h * 0.16, s * h * 0.36],
                s: [h * 0.2, h * 0.13, h * 0.03],
                r: [s * 0.7, 0, 0],
            });
        } else if (gevir === 'horn') {
            deler.push(
                stang(
                    rot,
                    [rot[0] + h * 0.05, rot[1] + h * 0.03, s * h * 0.32],
                    h * 0.05,
                    horn,
                    h * 0.042
                ),
                stang(
                    [rot[0] + h * 0.05, rot[1] + h * 0.03, s * h * 0.32],
                    [rot[0] + h * 0.22, rot[1] + h * 0.26, s * h * 0.34],
                    h * 0.042,
                    horn,
                    h * 0.006
                )
            );
        } else if (gevir === 'tenner') {
            deler.push(
                stang(
                    [hode[0] + h * 0.22, hode[1] - h * 0.05, s * h * 0.05],
                    [hode[0] + h * 0.25, hode[1] + h * 0.05, s * h * 0.08],
                    h * 0.018,
                    '#fffbea',
                    h * 0.006
                )
            );
        }
    }
    return deler;
}

/** Furu, bjørk eller hasselbusk med foten i (x, y, z). */
export function treDeler(
    type: 'furu' | 'bjork' | 'hassel',
    x: number,
    y: number,
    z: number,
    s = 1
): Del[] {
    const krone = (r: number, dx: number, dy: number, dz: number, farge: string): Del => ({
        g: new THREE.SphereGeometry(1, 10, 8),
        farge,
        p: [x + dx * s, y + dy * s, z + dz * s],
        s: [r * s, r * s * 0.85, r * s],
    });
    if (type === 'furu')
        return [
            {
                g: sylinder(0.12 * s, 0.22 * s, 6.4 * s, 7),
                farge: '#a5653a',
                p: [x, y + 3.2 * s, z],
            },
            krone(1.5, 0, 6.6, 0, '#3f6b45'),
            krone(1.1, 1, 5.7, 0.3, '#365f3f'),
            krone(1.15, -0.9, 5.4, -0.3, '#2f563a'),
        ];
    if (type === 'bjork')
        return [
            { g: sylinder(0.08 * s, 0.15 * s, 5 * s, 7), farge: '#f1eee4', p: [x, y + 2.5 * s, z] },
            {
                g: sylinder(0.13 * s, 0.14 * s, 0.16 * s, 7),
                farge: '#3a3a36',
                p: [x, y + 1.3 * s, z],
            },
            {
                g: sylinder(0.115 * s, 0.125 * s, 0.12 * s, 7),
                farge: '#3a3a36',
                p: [x, y + 2.3 * s, z],
            },
            krone(1.25, 0, 5.2, 0, '#8fb356'),
            krone(0.95, 0.5, 4, 0.3, '#7fa54b'),
            krone(0.9, -0.5, 4.2, -0.2, '#9dbe63'),
        ];
    return [
        krone(1, 0, 0.9, 0, '#6d8f3c'),
        krone(0.8, 0.8, 0.8, 0.2, '#7c9d47'),
        krone(0.8, -0.7, 0.75, 0.1, '#5f8136'),
        krone(0.7, 0.1, 1.6, 0, '#86a850'),
    ];
}

/** Telt av stenger og skinn. */
export function teltDeler(s = 1): Del[] {
    const deler: Del[] = [
        { g: sylinder(0.12 * s, 1.75 * s, 2.7 * s, 18), farge: '#a77b4d', p: [0, 1.35 * s, 0] },
        { g: sylinder(1.27 * s, 1.33 * s, 0.1 * s, 18), farge: '#7f5933', p: [0, 0.72 * s, 0] },
        { g: sylinder(0.72 * s, 0.78 * s, 0.1 * s, 18), farge: '#7f5933', p: [0, 1.6 * s, 0] },
        {
            g: sylinder(0.02, 0.62 * s, 1.6 * s, 3),
            farge: '#2e2016',
            p: [0, 0.8 * s, 0.98 * s],
            r: [-0.55, 0, 0],
            s: [1, 1, 0.5],
        },
    ];
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        deler.push(
            stang(
                [0, 2.5 * s, 0],
                [Math.cos(a) * 0.4 * s, 3.2 * s, Math.sin(a) * 0.4 * s],
                0.04 * s,
                '#5d4026'
            )
        );
    }
    return deler;
}
