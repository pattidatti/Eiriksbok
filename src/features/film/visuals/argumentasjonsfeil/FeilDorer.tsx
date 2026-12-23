import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { boks, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera } from '../../stil/kamera';
import { Merke } from './FeilDeler';
import { damp, useBeatTid, v } from './felles3d';

/**
 * Falskt valg i 3D: en gang med to dører. Den tredje er skjult bak et panel i veggen. Panelet
 * glir opp, døra åpner seg, og bak den ligger naturen eleven kan være glad i.
 */

const TITLER = ['Falskt valg', 'Bare to muligheter?', 'En tredje dør', 'Finnes det en tredje mulighet?'];

const kamera = (beat: number, t: number) => {
    const glid = Math.min(t, 8) * 0.06;
    if (beat === 0) return { pos: v(-1.6 + glid, 2.3, 11), se: v(0, 2.1, 0) };
    if (beat === 1) return { pos: v(0, 2.2, 10), se: v(0, 2.2, 0) };
    if (beat === 2) return { pos: v(1.2, 2.3, 9.5), se: v(0, 2.2, 0) };
    return { pos: v(0, 2.1, 6.4 - glid * 3), se: v(0, 1.9, -4) };
};

const X = [-4, 0, 4];
const B = 1.9;
const H = 3.4;

function gangDeler(): Del[] {
    const d: Del[] = [];
    const vegg = '#e6d9c0';
    // Veggen er bygd i felt rundt de tre døråpningene.
    for (const [x, b] of [
        [-9.5, 9.1],
        [-2, 2.1],
        [2, 2.1],
        [9.5, 9.1],
    ])
        d.push({ g: boks(b, 9, 0.4), farge: vegg, p: [x, 4.5, 0] });
    for (const x of X) {
        d.push({ g: boks(B + 0.2, 9 - H, 0.4), farge: vegg, p: [x, H + (9 - H) / 2, 0] });
    }
    d.push({ g: boks(30, 0.2, 14), farge: '#c2a27a', p: [0, -0.1, 6.8] });
    for (let i = 0; i < 9; i++)
        d.push({ g: boks(30, 0.02, 0.05), farge: '#a88a63', p: [0, 0.01, 1 + i * 1.3] });
    // Naturen bak den midterste døra
    d.push({ g: boks(60, 0.2, 50), farge: '#8fbf62', p: [0, -0.12, -25.2] });
    for (let i = 0; i < 14; i++) {
        const x = -9 + i * 1.4;
        const z = -13 - ((i * 7) % 5) * 1.6;
        if (Math.abs(x) < 1) continue;
        d.push({ g: sylinder(0.12, 0.16, 1, 7), farge: '#6b4a2c', p: [x, 0.5, z] });
        d.push({ g: kjegle(1, 2.8, 9), farge: i % 2 ? '#4f8a4c' : '#5f9a52', p: [x, 2.2, z] });
    }
    for (const [x, z, s] of [
        [-9, -36, 9],
        [3, -40, 11],
        [14, -36, 8],
    ])
        d.push({
            g: new THREE.SphereGeometry(1, 24, 16),
            farge: '#7fa3b8',
            p: [x, -1, z],
            s: [s, s * 0.7, s * 0.6],
        });
    d.push({ g: boks(1.1, 0.03, 34), farge: '#d9c08a', p: [0, 0.01, -17.5] });
    return d;
}

function karmDeler(): Del[] {
    const f = '#7a5534';
    return [
        { g: boks(0.18, H + 0.18, 0.6), farge: f, p: [-B / 2 - 0.05, H / 2 + 0.05, 0] },
        { g: boks(0.18, H + 0.18, 0.6), farge: f, p: [B / 2 + 0.05, H / 2 + 0.05, 0] },
        { g: boks(B + 0.28, 0.18, 0.6), farge: f, p: [0, H + 0.05, 0] },
    ];
}

function dorDeler(farge: string, lys: string): Del[] {
    return [
        { g: boks(B, H, 0.14), farge, p: [B / 2, H / 2, 0] },
        { g: boks(B - 0.5, 1.15, 0.17), farge: lys, p: [B / 2, 0.95, 0] },
        { g: boks(B - 0.5, 1.15, 0.17), farge: lys, p: [B / 2, 2.4, 0] },
        { g: new THREE.SphereGeometry(0.09, 20, 16), farge: '#e8b54a', p: [B - 0.2, 1.65, 0.16] },
    ];
}

function Karm() {
    const g = useSamlet(karmDeler);
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

function Dor({
    x,
    farge,
    lys,
    apen,
    beat,
    playing,
}: {
    x: number;
    farge: string;
    lys: string;
    apen: number;
    beat: number;
    playing: boolean;
}) {
    const g = useSamlet(() => dorDeler(farge, lys));
    const ref = useRef<THREE.Group>(null);
    useBeatTid(beat, playing, (t, dt) => {
        if (ref.current && t > 0.9)
            ref.current.rotation.y = damp(ref.current.rotation.y, apen, 1.8, dt);
    });
    return (
        <group ref={ref} position={[x - B / 2, 0, 0]}>
            <mesh geometry={g}>
                <meshLambertMaterial vertexColors />
            </mesh>
        </group>
    );
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const gang = useSamlet(gangDeler);
    const panel = useRef<THREE.Mesh>(null);
    useBeatTid(beat, playing, (_, dt) => {
        const p = panel.current;
        if (!p) return;
        p.scale.y = damp(p.scale.y, beat >= 2 ? 0.001 : 1, 2.6, dt);
        p.visible = p.scale.y > 0.02;
    });
    return (
        <>
            <color attach="background" args={['#bfe3f5']} />
            <hemisphereLight args={['#ffffff', '#c9b28c', 2]} />
            <directionalLight position={[-6, 9, 10]} intensity={1.3} color="#fff0d2" />
            <mesh geometry={gang}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {X.map((x) => (
                <group key={x} position={[x, 0, 0]} visible={x !== 0 || beat >= 2}>
                    <Karm />
                </group>
            ))}
            {/* Panelet som skjuler den tredje døra. Krymper oppover, inn i veggen. */}
            <group position={[0, H + 0.4, 0]}>
                <mesh
                    ref={(m) => {
                        panel.current = m;
                    }}
                >
                    <primitive attach="geometry" object={PANEL} />
                    <meshLambertMaterial color="#e6d9c0" />
                </mesh>
            </group>
            <Dor x={-4} farge="#2f7d74" lys="#3f938a" apen={0} beat={beat} playing={playing} />
            <Dor x={4} farge="#a63a35" lys="#bb4d47" apen={0} beat={beat} playing={playing} />
            <Dor
                x={0}
                farge="#d79a34"
                lys="#e6b04e"
                apen={beat >= 2 ? 1.75 : 0}
                beat={beat}
                playing={playing}
            />
            {beat <= 1 && (
                <>
                    <Merke pos={[-4, 4.05, 0.4]} farge="#22655d">
                        {beat === 0 ? 'Enten' : 'Gi penger til gruppa'}
                    </Merke>
                    <Merke pos={[4, 4.05, 0.4]} farge="#a63a35">
                        {beat === 0 ? 'Eller' : 'Ødelegge naturen'}
                    </Merke>
                </>
            )}
            {beat === 2 && (
                <Merke pos={[0, 4.1, 0.4]} farge="#8a5a0c">
                    Glad i naturen, men gir ikke penger til gruppa
                </Merke>
            )}
        </>
    );
}

/** Panelet har toppen i origo, så skaleringen trekker det opp. */
const PANEL = (() => {
    const g = new THREE.PlaneGeometry(B + 1.6, H + 0.5);
    g.translate(0, -(H + 0.5) / 2, 0.36);
    return g;
})();

export function FeilDorer({ beat, playing }: VisualProps<Record<string, never>>) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={TITLER[beat] ?? ''} />
        </div>
    );
}
