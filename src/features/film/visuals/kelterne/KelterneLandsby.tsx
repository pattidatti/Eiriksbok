import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel, Skyer } from '../../stil/Natur';
import { useBeatKamera } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { boks, slaSammen, sylinder, useSamlet, type Del } from '../../stil/former';
import {
    glatt,
    rundhusDeler,
    tilfeldig,
    useBeatTid,
    useFigur,
    v,
    type Figurmal,
    type P3,
} from './felles3d';
import { Brikke, Klump, Merke } from './felles';
import { KelterneKart } from './KelterneKart';

/** Landsbyen i Gallia som blir romersk: språket, så husene og templet, og til slutt et kart over området. */

const OVERSKRIFT = ['Gallia lærer latin', 'Romerske hus og guder'];

const MANN: Figurmal = {
    tunikk: '#5f7a4a',
    kappe: '#2f5d50',
    har: '#b5652b',
    skjegg: true,
    hender: [
        [0.36, 1.2, 0.36],
        [-0.36, 0.85, 0.12],
    ],
};
const KVINNE: Figurmal = {
    tunikk: '#a8763e',
    har: '#6b4423',
    hender: [
        [0.36, 0.85, 0.12],
        [-0.34, 1.2, 0.36],
    ],
};

const HUS: [number, number, number][] = [
    [-7, -4, 1.1],
    [-1.6, -7.4, 1.15],
    [4.4, -5, 1.1],
    [-10.5, -10, 1],
    [9.6, -9.6, 1],
];

function kamera(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(0.4, 2.6, 9.6), se: v(-0.6, 1.8, 0) };
        default:
            return { pos: v(3.4, 6.2, 15.5), se: v(-0.6, 1.6, -5) };
    }
}

function romerhus(x: number, z: number, s: number): Del[] {
    const tak = (dz: number, r: number): Del => ({
        g: boks(5 * s, 0.16, 2.1 * s),
        farge: '#b4532f',
        p: [x, 2.65 * s, z + dz * s],
        r: [r, 0, 0],
    });
    return [
        { g: boks(4.6 * s, 2.2 * s, 3 * s), farge: '#f0e6d2', p: [x, 1.1 * s, z] },
        { g: boks(4.62 * s, 0.5 * s, 3.02 * s), farge: '#a63d2f', p: [x, 0.25 * s, z] },
        tak(0.9, 0.5),
        tak(-0.9, -0.5),
        { g: boks(0.8 * s, 1.5 * s, 0.1), farge: '#5b3a21', p: [x, 0.75 * s, z + 1.53 * s] },
        ...[-1.5, 1.5].map((dx) => ({
            g: boks(0.55 * s, 0.6 * s, 0.1),
            farge: '#4b5563',
            p: [x + dx * s, 1.35 * s, z + 1.52 * s] as P3,
        })),
    ];
}

function tempel(x: number, z: number): Del[] {
    const gavl = new THREE.Shape();
    gavl.moveTo(-3.1, 0);
    gavl.lineTo(3.1, 0);
    gavl.lineTo(0, 1.4);
    gavl.closePath();
    const hvit = '#f5f1e6';
    return [
        { g: boks(7, 0.35, 6), farge: '#ddd5c3', p: [x, 0.18, z] },
        { g: boks(6.4, 0.35, 5.4), farge: '#e8e1d1', p: [x, 0.52, z] },
        { g: boks(4.2, 3.2, 3), farge: '#e6d9bd', p: [x, 2.3, z - 0.9] },
        ...[-2.5, -0.85, 0.85, 2.5].map((dx) => ({
            g: sylinder(0.24, 0.29, 3.2, 16),
            farge: hvit,
            p: [x + dx, 2.3, z + 2] as P3,
        })),
        { g: boks(6.2, 0.4, 5), farge: hvit, p: [x, 4.1, z] },
        {
            g: new THREE.ExtrudeGeometry(gavl, { depth: 5, bevelEnabled: false }),
            farge: '#c96b45',
            p: [x, 4.3, z - 2.5],
        },
        { g: boks(1, 2, 0.1), farge: '#5b3a21', p: [x, 1.7, z + 0.62] },
    ];
}

function bakke(): Del[] {
    const deler: Del[] = [
        {
            g: new THREE.PlaneGeometry(320, 260),
            farge: '#8b9a58',
            p: [0, 0, -60],
            r: [-Math.PI / 2, 0, 0],
        },
        {
            g: new THREE.CircleGeometry(7, 40),
            farge: '#b9a273',
            p: [-0.6, 0.015, 0],
            r: [-Math.PI / 2, 0, 0],
            s: [1.4, 0.8, 1],
        },
    ];
    for (let i = 0; i < 40; i++) {
        const x = -60 + tilfeldig(i) * 124;
        const z = -17 - tilfeldig(i + 70) * 55;
        const s = 1.1 + tilfeldig(i + 9) * 0.9;
        deler.push({
            g: new THREE.SphereGeometry(1, 12, 9),
            farge: i % 2 ? '#5f7a42' : '#6f8a4c',
            p: [x, s, z],
            s: [s, s * 1.3, s],
        });
    }
    return deler;
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const land = useSamlet(bakke);
    const mann = useFigur(MANN);
    const kvinne = useFigur(KVINNE);
    const runde = useMemo(
        () => HUS.map(([x, z, s]) => ({ x, z, g: slaSammen(rundhusDeler(0, 0, s)) })),
        []
    );
    const firkant = useMemo(
        () => HUS.map(([x, z, s]) => ({ x, z, g: slaSammen(romerhus(0, 0, s * 0.92)) })),
        []
    );
    const tempelG = useSamlet(() => tempel(0, 0));
    const rRef = useRef<(THREE.Group | null)[]>([]);
    const fRef = useRef<(THREE.Group | null)[]>([]);
    const tRef = useRef<THREE.Group>(null);
    useBeatTid(beat, playing, (t) => {
        const k = (i: number) => (beat === 0 ? 0 : glatt(t, 0.3 + i * 0.45, 1.1 + i * 0.45));
        // Under 1 % skjules bygget helt, ellers ligger det igjen som en flat flekk på bakken.
        const reis = (g: THREE.Group | null, h: number) => {
            if (!g) return;
            g.visible = h > 0.01;
            g.scale.set(1, Math.max(0.01, h), 1);
        };
        rRef.current.forEach((g, i) => reis(g, 1 - k(i)));
        fRef.current.forEach((g, i) => reis(g, k(i)));
        reis(tRef.current, k(5));
    });
    return (
        <>
            <Himmel />
            <Skyer />
            <Klump g={land} />
            {runde.map((h, i) => (
                <group
                    key={`r${i}`}
                    position={[h.x, 0, h.z]}
                    ref={(m) => {
                        rRef.current[i] = m;
                    }}
                >
                    <Klump g={h.g} />
                </group>
            ))}
            {firkant.map((h, i) => (
                <group
                    key={`f${i}`}
                    position={[h.x, 0, h.z]}
                    ref={(m) => {
                        fRef.current[i] = m;
                    }}
                >
                    <Klump g={h.g} />
                </group>
            ))}
            <group ref={tRef} position={[2, 0, -14.5]}>
                <Klump g={tempelG} s={1.25} />
            </group>
            <Klump g={mann} pos={[-1.6, 0, 3]} yaw={1} />
            <Klump g={kvinne} pos={[0.5, 0, 3]} yaw={-1} />
            {beat === 0 && (
                <Merke pos={[-0.55, 2.55, 3]} farge="#b91c1c">
                    De snakker latin
                </Merke>
            )}
            {beat === 1 && (
                <Merke pos={[9.5, 6.6, -13]} farge="#b91c1c">
                    Romersk tempel
                </Merke>
            )}
        </>
    );
}

export function KelterneLandsby({ beat, playing }: VisualProps) {
    if (beat >= 2) return <KelterneKart beat={0} playing={playing} props={{ modus: 'romersk' }} />;
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
            {beat === 1 && <Brikke>Druidene er borte</Brikke>}
        </div>
    );
}
