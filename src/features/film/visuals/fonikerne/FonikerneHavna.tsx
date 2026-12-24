import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Hav, Himmel, Kontaktskygge, Skyer } from '../../stil/Natur';
import { boks, sylinder, useSamlet, type Del } from '../../stil/former';
import { rolig, useBeatKamera } from '../../stil/kamera';
import { Duver, Skum } from '../../stil/Liv';
import { Figur, Gli, Handelsskip } from './deler';
import { husDeler, useBeatTid, useKrukke, v } from './felles';

/** Åpningen: havna i Tyros like før sola står opp. Gutten, faren og skipet som går vestover. */

function kameraFor(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(-15 + rolig(t) * 0.5, 7, 21), se: v(0, 3, -1) };
        case 1:
            return { pos: v(-4.9 + rolig(t) * 0.12, 2.9, 3), se: v(-0.3, 2.2, -2) };
        case 2:
            return { pos: v(-8.8, 2.7, 2.9), se: v(-8.6, 2.3, -2.5) };
        default:
            return { pos: v(-7.6, 4.1, -4.6), se: v(7, 2.8, 22) };
    }
}

function Kai() {
    const krukke = useKrukke();
    const faste = useSamlet(() => {
        const d: Del[] = [
            { g: boks(52, 2, 16), farge: '#8d7a60', p: [-2, 0.2, -8] },
            { g: boks(52, 0.2, 0.7), farge: '#a89273', p: [-2, 1.24, -0.3] },
            ...husDeler(
                [
                    [-22, -10, 6, 4, 5, 0],
                    [-15, -11, 6, 5.4, 5, 0],
                    [-8, -10.5, 5, 3.6, 4, 0],
                    [-2, -11, 5.5, 5, 5, 0],
                    [5, -10.5, 5, 4, 4, 0],
                    [12, -11, 7, 6, 5, 0],
                    [20, -10.5, 6, 4.2, 5, 0],
                    [-12, -16, 7, 8, 5, 0],
                    [2, -17, 7, 9.5, 5, 0],
                    [17, -17, 6, 8, 5, 0],
                ],
                1.2
            ),
        ];
        for (const i of [0, 1, 2, 3, 5, 6, 7, 8])
            d.push({ g: sylinder(0.2, 0.24, 1.7, 10), farge: '#4d3825', p: [-22 + i * 5, 1, 0.2] });
        for (const [x, z] of [
            [-11.2, -3.4],
            [-10.6, -3.9],
            [-10.4, -3.1],
            [-6.6, -3.6],
            [-6.1, -3],
            [-5.9, -3.9],
            [8, -2.6],
            [8.7, -2.9],
            [8.3, -3.5],
        ])
            d.push({
                g: krukke,
                farge: x > 0 ? '#b4572f' : '#c66a3d',
                p: [x, 1.2, z],
                s: [1.2, 1.2, 1.2],
            });
        // Landgang til skipet
        d.push({ g: boks(1.3, 0.12, 3.2), farge: '#9a7044', p: [1.5, 1.24, 1.1] });
        return d;
    });
    const lys = useSamlet(() =>
        [
            [-15, -8.46, 3.4],
            [-2, -8.46, 3.3],
            [12, -8.46, 4],
            [-8, -8.46, 2.9],
            [5, -8.46, 3],
        ].map(([x, z, y]): Del => ({ g: boks(0.7, 0.9, 0.08), farge: '#ffc860', p: [x, y, z] }))
    );
    return (
        <>
            <mesh geometry={faste}>
                <meshLambertMaterial vertexColors />
            </mesh>
            <mesh geometry={lys}>
                <meshBasicMaterial vertexColors />
            </mesh>
            <pointLight position={[-7, 4.4, -2]} color="#ffb45e" intensity={26} distance={16} />
            <pointLight position={[3, 4.6, -3]} color="#ffb45e" intensity={26} distance={16} />
        </>
    );
}

/** Gutten går langs kaia med en krukke og stopper ved landgangen. På siste beat ser han utover. */
function Gutt({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useBeatTid(beat, playing, (t) => {
        const g = ref.current;
        if (!g) return;
        if (beat === 3) {
            g.position.set(-5, 1.2, -1.1);
            g.rotation.y = 0.45;
            return;
        }
        if (beat === 1) {
            const u = Math.min(1, t / 6);
            g.position.set(-5 + u * 5, 1.2 + Math.abs(Math.sin(u * 22)) * 0.05, -1.7);
            g.rotation.y = 1.1;
            return;
        }
        g.position.set(beat === 0 ? -5 : 0, 1.2, -1.7);
        g.rotation.y = 1.1;
    });
    return (
        <group ref={ref}>
            <Figur key={beat === 3 ? 'uten' : 'med'} s={0.92} kjortel="#d9c9a2" baerer={beat < 3} />
        </group>
    );
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kameraFor);
    return (
        <>
            <Himmel type="kveld" />
            <Skyer />
            <Hav playing={playing} type="kveld" />
            <Kai />
            <Kontaktskygge pos={[-2, 0.05, 1]} bredde={60} dybde={5} styrke={0.7} />
            <Gutt beat={beat} playing={playing} />
            <Figur
                pos={[-8.6, 1.2, -2.4]}
                rot={beat === 3 ? 0.5 : 0.1}
                s={1.12}
                kjortel="#b98a5a"
                kappe="#46608a"
                skjegg
            />
            <Figur pos={[4.4, 1.2, -3]} rot={-1} s={1.08} kjortel="#9c8a6a" />
            <Gli
                pos={beat === 3 ? [13, 0, 27] : [3, 0, 3.9]}
                rot={beat === 3 ? -0.75 : 0}
                fart={0.7}
            >
                <Skum playing={playing} pos={[0, 0.06, 0]} bredde={17} dybde={7} />
                <Duver playing={playing}>
                    <Handelsskip key={beat === 3 ? 'ute' : 'kai'} seil={beat === 3} last />
                </Duver>
            </Gli>
        </>
    );
}

const OVERSKRIFT = ['Havna i Tyros', 'Krukker til skipet', 'Faren er kjøpmann', 'Langt mot vest'];

export function FonikerneHavna({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, position: [-15, 7, 21] }}
            >
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[Math.min(beat, 3)]} />
        </div>
    );
}
