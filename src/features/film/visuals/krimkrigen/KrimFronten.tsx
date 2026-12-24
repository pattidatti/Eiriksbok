import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Hav, Himmel } from '../../stil/Natur';
import { Overskrift } from '../../stil/Plakat';
import { boks, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Merke } from './felles';
import { damp, fro, soldat, v } from './felles3d';

/**
 * Fronten utenfor Sevastopol vinteren 1854-55: byen på høyden, skyttergraven med snø og gjørme,
 * det nye geværet, og jernbanen fra havnen. Ingen skudd og ingen døde.
 */

const OVERSKRIFT = [
    'Beleiringen: nesten et år',
    'Skyttergraver i kulde og gjørme',
    'Seksti år senere: første verdenskrig',
    'Nytt: geværer som traff bedre',
    'Nytt: en jernbane bygd for krig',
];

const GROP = -1.5; // bunnen av skyttergraven

function kameraFor(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(-8 + rolig(t) * 0.4, 9, 17), se: v(0, 3, -26) };
        case 1:
            return { pos: v(-7.5, 2.7, 7), se: v(1.5, -0.6, 0.4) };
        case 2:
            return { pos: v(-15, 12, 17), se: v(3, -1, -6) };
        case 3:
            return { pos: v(9.6, 1.95, 2.5), se: v(5.4, 0.8, -2.2) };
        default:
            return { pos: v(-7, 9.5, 27), se: v(12, 0.6, 7) };
    }
}

function Terreng() {
    const g = useSamlet(() => {
        const d: Del[] = [];
        const jord = '#8b7a63';
        const morkJord = '#6a563f';
        // Bakken foran og bak graven, og selve gropa
        d.push({ g: boks(70, 3, 32), farge: jord, p: [-1, -1.5, 19.5] });
        d.push({ g: boks(160, 3, 70), farge: '#93866f', p: [0, -1.5, -35.5] });
        d.push({ g: boks(160, 0.2, 5), farge: morkJord, p: [0, GROP - 0.1, 1.5] });
        d.push({ g: boks(160, 1.5, 0.06), farge: morkJord, p: [0, GROP / 2, -0.46] });
        // Brystvernet av jordsekker
        for (let r = 0; r < 2; r++)
            for (let i = 0; i < 46; i++)
                d.push({
                    g: boks(0.95, 0.34, 0.6),
                    farge: (i + r) % 3 ? '#b9a27a' : '#a68f69',
                    p: [-22 + i + (r ? 0.5 : 0), 0.17 + r * 0.33, -0.95 + r * 0.06],
                    r: [0, (fro(i + r * 60) - 0.5) * 0.14, 0],
                });
        // Vannpytter i gjørma
        for (let i = 0; i < 12; i++)
            d.push({
                g: sylinder(1, 1, 0.04, 24),
                farge: '#8f8a80',
                p: [-20 + i * 3.7, GROP + 0.02, 1.2 + (fro(i + 3) - 0.5) * 2.4],
                s: [1 + fro(i) * 0.8, 1, 0.4],
            });
        // Snøflekker
        for (let i = 0; i < 46; i++) {
            const foran = i % 3 === 0;
            const x = (fro(i) - 0.5) * 62;
            const z = foran ? 6 + fro(i + 70) * 14 : -4 - fro(i + 70) * 34;
            d.push({
                g: sylinder(1, 1, 0.05, 20),
                farge: '#f1f5f9',
                p: [x, 0.02, z],
                s: [1.2 + fro(i + 9) * 2.6, 1, 0.6 + fro(i + 19) * 1.1],
            });
        }
        // Soldatene i graven
        [-9, -6.4, -1.6, 0.6, 3, 10.5].forEach((x, i) =>
            d.push(...soldat(x, 0.7 + (i % 2) * 1.2, i % 3 === 2 ? '#1d4ed8' : '#b91c1c', GROP))
        );
        // Skytteren står på et trinn bak geværet
        d.push({ g: boks(1.4, 0.8, 1), farge: '#5b4632', p: [6.7, GROP + 0.4, 1] });
        d.push(...soldat(6.75, 1.05, '#b91c1c', GROP + 0.8));
        return d;
    });
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

/** Sevastopol på høyden bak fronten, med festningsmur. */
function Byen() {
    const g = useSamlet(() => {
        const d: Del[] = [];
        const kuppel = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
        d.push({ g: kuppel, farge: '#8c846f', p: [0, -0.4, -48], s: [42, 6, 15] });
        for (let i = 0; i < 30; i++) {
            const x = -24 + i * 1.65;
            const rad = i % 3;
            const h = 2 + fro(i) * 2.2;
            const y = 5.6 - (x / 42) ** 2 * 7 - rad * 0.9;
            const z = -46 + rad * 3.2;
            d.push({ g: boks(1.9, h, 1.8), farge: i % 2 ? '#efe7d4' : '#e2d3b4', p: [x, y + h / 2 - 1, z] });
            d.push({ g: kjegle(1.5, 1, 4), farge: '#8f5a43', p: [x, y + h - 0.5, z], r: [0, Math.PI / 4, 0] });
        }
        // Kirke med grønn kuppel
        d.push({ g: boks(4, 4, 3.4), farge: '#f5efe0', p: [2, 7, -47] });
        d.push({ g: sylinder(1.2, 1.2, 1.6, 20), farge: '#f5efe0', p: [2, 9.7, -47] });
        d.push({ g: kuppel, farge: '#3f7d5b', p: [2, 10.4, -47], s: [1.5, 1.7, 1.5] });
        // Festningsmuren med tårn
        d.push({ g: boks(58, 2.4, 1), farge: '#cdbf9f', p: [0, 1.6, -34] });
        for (const x of [-28, -14, 0, 14, 28]) {
            d.push({ g: sylinder(2.1, 2.4, 4.4, 20), farge: '#c2b28e', p: [x, 2.2, -33.5] });
            d.push({ g: sylinder(2.4, 2.4, 0.4, 20), farge: '#a8987a', p: [x, 4.5, -33.5] });
        }
        return d;
    });
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

/** Flere skyttergraver på rekke, vist bare i beaten om første verdenskrig. */
function FlereGraver() {
    const g = useSamlet(() => {
        const d: Del[] = [];
        [-5, -10, -15.5, -21.5].forEach((z, r) => {
            for (let i = 0; i < 24; i++) {
                const x = -42 + i * 3.6;
                const dz = i % 2 ? 0.9 : 0;
                d.push({ g: boks(3.7, 0.05, 1.5), farge: '#3f3122', p: [x, 0.05, z + dz] });
                d.push({
                    g: sylinder(0.45, 0.6, 3.7, 10),
                    farge: r % 2 ? '#a68f69' : '#b9a27a',
                    p: [x, 0.1, z + dz - 1.1],
                    r: [0, 0, Math.PI / 2],
                });
            }
        });
        return d;
    });
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

/** Geværet på brystvernet, med løpet mot byen. */
function Gevaer() {
    const g = useSamlet(() => [
        { g: sylinder(0.045, 0.055, 2.2, 16), farge: '#334155', p: [0, 0.05, -0.9], r: [Math.PI / 2, 0, 0] },
        { g: boks(0.13, 0.13, 1.7), farge: '#7c4a21', p: [0, -0.05, -0.35] },
        { g: boks(0.13, 0.26, 0.75), farge: '#7c4a21', p: [0, -0.16, 0.75], r: [-0.22, 0, 0] },
        { g: boks(0.06, 0.16, 0.2), farge: '#94a3b8', p: [0.09, 0.08, 0.2] },
        { g: boks(0.03, 0.12, 0.03), farge: '#94a3b8', p: [0, 0.14, -1.9] },
    ]);
    return (
        <group position={[6.2, 0.86, -0.2]} rotation={[0, -0.25, 0]} scale={1.25}>
            <mesh geometry={g}>
                <meshLambertMaterial vertexColors />
            </mesh>
        </group>
    );
}

/** Havnen til høyre, skinnene, og vognene som ruller mot fronten. */
function Jernbane({ beat, playing }: { beat: number; playing: boolean }) {
    const faste = useSamlet(() => {
        const d: Del[] = [];
        for (let i = 0; i < 44; i++)
            d.push({ g: boks(0.3, 0.08, 2), farge: '#5b4632', p: [-9 + i, 0.06, 9] });
        for (const z of [8.4, 9.6]) d.push({ g: boks(44, 0.12, 0.1), farge: '#475569', p: [12.5, 0.16, z] });
        // Kaia og et skip ved havnen
        d.push({ g: boks(3, 2.2, 14), farge: '#7a6a55', p: [35, -1, 9] });
        d.push({ g: boks(3.4, 2.9, 10), farge: '#5a3a24', p: [39.5, -0.2, 9] });
        d.push({ g: boks(3.5, 0.25, 10.1), farge: '#e3b355', p: [39.5, 1.2, 9] });
        for (const z of [6, 9, 12]) {
            d.push({ g: sylinder(0.1, 0.14, 8, 8), farge: '#3f2a1a', p: [39.5, 5, z] });
            d.push({ g: boks(0.1, 0.1, 2.6), farge: '#3f2a1a', p: [39.5, 6.8, z] });
        }
        return d;
    });
    const vogner = useSamlet(() => {
        const d: Del[] = [];
        for (const x of [0, 4.3, 8.6]) {
            d.push({ g: boks(3.5, 0.3, 1.7), farge: '#7c4a21', p: [x, 0.95, 0] });
            for (const z of [-0.85, 0.85]) d.push({ g: boks(3.5, 0.6, 0.1), farge: '#935c2e', p: [x, 1.35, z] });
            for (const k of [-1.1, 1.1])
                for (const z of [-0.6, 0.6])
                    d.push({
                        g: sylinder(0.42, 0.42, 0.14, 24),
                        farge: '#1f2937',
                        p: [x + k, 0.62, z],
                        r: [Math.PI / 2, 0, 0],
                    });
            for (const k of [-1, 0, 1])
                d.push(
                    x === 4.3
                        ? { g: boks(0.9, 0.9, 1.2), farge: '#c49a62', p: [x + k * 1.05, 1.55, 0] }
                        : { g: sylinder(0.42, 0.42, 1, 18), farge: '#a16207', p: [x + k * 1.05, 1.6, 0] }
                );
        }
        d.push({ g: boks(0.9, 0.1, 0.1), farge: '#1f2937', p: [2.15, 0.95, 0] });
        d.push({ g: boks(0.9, 0.1, 0.1), farge: '#1f2937', p: [6.45, 0.95, 0] });
        return d;
    });
    const ref = useRef<THREE.Group>(null);
    useFrame((_, raw) => {
        const g = ref.current;
        if (g && playing) g.position.x = damp(g.position.x, beat === 4 ? 4 : 24, 0.6, Math.min(raw, 0.05));
    });
    const [start] = useMemo(() => [new THREE.Vector3(24, 0, 9)], []);
    return (
        <>
            <mesh geometry={faste}>
                <meshLambertMaterial vertexColors />
            </mesh>
            <group ref={ref} position={start}>
                <mesh geometry={vogner}>
                    <meshLambertMaterial vertexColors />
                </mesh>
            </group>
        </>
    );
}

function Sno({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Points>(null);
    const geo = useMemo(() => {
        const p: number[] = [];
        for (let i = 0; i < 260; i++)
            for (const lag of [0, 12])
                p.push((fro(i) - 0.5) * 50, fro(i + 300) * 12 + lag, 14 - fro(i + 600) * 34);
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        return g;
    }, []);
    useFrame((_, raw) => {
        const m = ref.current;
        if (!m || !playing) return;
        m.position.y -= Math.min(raw, 0.05) * 1.3;
        if (m.position.y < -12) m.position.y += 12;
    });
    return (
        <points ref={ref} geometry={geo} frustumCulled={false}>
            <pointsMaterial color="#ffffff" size={0.11} />
        </points>
    );
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kameraFor);
    return (
        <>
            <Himmel />
            <group position={[0, -1.75, 0]}>
                <Hav playing={playing} />
            </group>
            <Terreng />
            <Byen />
            <Gevaer />
            {beat === 2 && <FlereGraver />}
            {beat === 4 && <Jernbane beat={beat} playing={playing} />}
            {beat === 1 && <Sno playing={playing} />}
            {beat === 0 && <Merke pos={[-15, 11, -45]} tekst="Sevastopol" farge="#3f6212" />}
            {beat === 0 && <Merke pos={[3, -0.9, 3.5]} tekst="Britene og franskmennene" />}
            {beat === 2 && <Merke pos={[2, 2.6, -8]} tekst="Slike skyttergraver kom igjen" />}
            {beat === 3 && <Merke pos={[6.2, 1.9, -1.4]} tekst="Traff mye bedre enn de gamle" />}
            {beat === 4 && <Merke pos={[33, 4.4, 9]} tekst="Havnen" />}
            {beat === 4 && <Merke pos={[3, 2.4, 0]} tekst="Fronten" />}
        </>
    );
}

export function KrimFronten({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
        </div>
    );
}
