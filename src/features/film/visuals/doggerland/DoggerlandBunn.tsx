import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { rolig, useBeatKamera } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { boks, slaSammen, sylinder, useSamlet, type Del } from '../../stil/former';
import { glatt, stang, tilfeldig, useBeatTid, v, type P3 } from './felles3d';
import { Brikke, Klump, Merke } from './felles';

/**
 * Havbunnen i dag: en druknet boplass, funnet ved Hummervikholmen, beinkroken og til slutt en
 * fjernstyrt undervannsfarkost som leter videre.
 */

const OVERSKRIFT = [
    'Boplasser ligger der ennå',
    'Hummervikholmen i Søgne',
    'Eldste daterte menneskerester i Norge',
    'Mat fra havet',
    'En krok av bein',
    'Forskerne leter videre',
];

const SKALLE: P3 = [20, 0.12, 0];
const KROK: P3 = [40.03, 0, 0];
const FARKOST: P3 = [62, 3.2, -1];

function kamera(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(-1 + rolig(t) * 0.35, 3.6, 11), se: v(0.5, 0.7, 0) };
        case 1:
            return { pos: v(19.4, 2, 5.6), se: v(18.9, 0.35, 0) };
        case 2:
            return { pos: v(20.7, 1.1, 2.9), se: v(20, 0.35, 0) };
        case 3:
            return { pos: v(20.8, 1.7, 4.4), se: v(20.2, -0.35, 0) };
        case 4:
            return { pos: v(39.95, 5.1, 0.5), se: v(39.95, 0.1, 0.3) };
        default:
            return { pos: v(57, 4.6, 11), se: v(61, 1.9, -1) };
    }
}

const kule = new THREE.SphereGeometry(1, 32, 24);
const SAND = '#7fa08c';

function bunnDeler(): Del[] {
    const g = new THREE.PlaneGeometry(150, 70, 150, 60);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const z = p.getZ(i);
        p.setY(
            i,
            Math.sin(x * 0.5 + z * 0.3) * 0.08 +
                Math.sin(z * 0.9) * 0.05 +
                (z < -8 ? (-8 - z) * 0.08 : 0)
        );
    }
    g.computeVertexNormals();
    const d: Del[] = [{ g, farge: SAND, p: [32, 0, -10] }];
    for (let i = 0; i < 90; i++) {
        const x = -22 + tilfeldig(i) * 104;
        const z = -14 + tilfeldig(i + 100) * 18;
        const s = 0.1 + tilfeldig(i + 50) * 0.3;
        if ([20, 40].some((m) => Math.hypot(x - m, z) < 3.4)) continue;
        d.push({
            g: new THREE.SphereGeometry(1, 10, 8),
            farge: i % 2 ? '#64786f' : '#8a9a8e',
            p: [x, 0.03, z],
            s: [s * 1.4, s * 0.7, s],
        });
    }
    return d;
}

/** Ildsted, stubber og stolper fra leiren. */
function boplassDeler(): Del[] {
    const d: Del[] = [];
    for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2;
        d.push({
            g: kule,
            farge: '#b3ada0',
            p: [Math.cos(a) * 0.95, 0.12, 2 + Math.sin(a) * 0.95],
            s: [0.27, 0.2, 0.24],
        });
    }
    d.push({ g: sylinder(0.8, 0.8, 0.06, 20), farge: '#2b2f2d', p: [0, 0.08, 2] });
    for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.05 + (i / 6) * 0.9);
        const x = 4.2 + Math.cos(a) * 1.8;
        const z = -1.4 - Math.sin(a) * 1.8;
        d.push(
            stang(
                [x, -0.2, z],
                [x + (4.2 - x) * 0.3, 1.1 + tilfeldig(i) * 0.9, z + (-1.4 - z) * 0.3],
                0.1,
                '#5a4634',
                0.06
            )
        );
    }
    for (const [x, z, s] of [
        [-4.6, -1.6, 1],
        [-7.4, -4.6, 1.3],
        [-2.2, -6, 1.1],
        [8.6, -5, 1.2],
    ]) {
        d.push(
            { g: sylinder(0.34 * s, 0.5 * s, 1.1 * s, 12), farge: '#5a4634', p: [x, 0.5 * s, z] },
            { g: sylinder(0.3 * s, 0.3 * s, 0.04, 12), farge: '#8a6f52', p: [x, 1.06 * s, z] }
        );
        for (let i = 0; i < 5; i++) {
            const a = i * 1.26;
            d.push(
                stang(
                    [x, 0.3 * s, z],
                    [x + Math.cos(a) * 1.1 * s, 0, z + Math.sin(a) * 1.1 * s],
                    0.14 * s,
                    '#4c3a2b',
                    0.05
                )
            );
        }
    }
    for (const [x, z, r] of [
        [2, 3, 0.4],
        [2.5, 2.4, 1.4],
        [1.7, 1.9, 2.3],
    ])
        d.push({
            g: new THREE.OctahedronGeometry(0.2),
            farge: '#3f4a55',
            p: [x, 0.14, z],
            r: [0.2, r, 0],
            s: [1.7, 0.35, 0.7],
        });
    return d;
}

/** Hodeskalle som ligger halvt i sanden og ser mot kameraet. */
function skalleDeler(): Del[] {
    const bein = '#e6d9b8';
    const mork = '#3d382d';
    return [
        { g: kule, farge: bein, p: [0, 0.32, -0.06], s: [0.34, 0.33, 0.42] },
        { g: kule, farge: bein, p: [0, 0.13, 0.2], s: [0.22, 0.2, 0.2] },
        { g: kule, farge: mork, p: [0.115, 0.27, 0.31], s: [0.078, 0.07, 0.06] },
        { g: kule, farge: mork, p: [-0.115, 0.27, 0.31], s: [0.078, 0.07, 0.06] },
        { g: new THREE.ConeGeometry(0.045, 0.1, 3), farge: mork, p: [0, 0.15, 0.39] },
        stang([0.9, 0.06, 0.5], [1.75, 0.08, 0.2], 0.055, bein),
        { g: kule, farge: bein, p: [0.9, 0.07, 0.5], s: [0.1, 0.08, 0.1] },
        { g: kule, farge: bein, p: [1.75, 0.09, 0.2], s: [0.1, 0.08, 0.1] },
        stang([-1.5, 0.05, 0.3], [-0.85, 0.06, 0.75], 0.045, bein),
        { g: kule, farge: bein, p: [-1.5, 0.06, 0.3], s: [0.08, 0.07, 0.08] },
    ];
}

/** Kroken ligger flatt i sanden: en lang legg med en bøy og en spiss. */
function krokDeler(): Del[] {
    const bein = '#eadcb6';
    const kurve = new THREE.CatmullRomCurve3([
        v(-1.45, 0.14, -0.1),
        v(-0.4, 0.14, -0.14),
        v(0.75, 0.14, -0.1),
        v(1.3, 0.14, 0.12),
        v(1.38, 0.14, 0.5),
        v(1.05, 0.14, 0.76),
        v(0.55, 0.14, 0.72),
    ]);
    return [
        { g: new THREE.TubeGeometry(kurve, 60, 0.085, 12), farge: bein },
        stang([0.57, 0.14, 0.72], [0.12, 0.14, 0.6], 0.085, bein, 0.008),
        { g: kule, farge: bein, p: [-1.45, 0.14, -0.1], s: [0.13, 0.1, 0.13] },
    ];
}

/** Linjal på 30 centimeter i samme målestokk som kroken (293 millimeter = 3,17). */
const CM = 3.17 / 29.3;
function linjalDeler(): Del[] {
    const d: Del[] = [{ g: boks(CM * 30, 0.05, 0.5), farge: '#f6c945', p: [CM * 15, 0, 0] }];
    for (let i = 0; i <= 30; i++) {
        const l = i % 10 === 0 ? 0.34 : i % 5 === 0 ? 0.24 : 0.14;
        d.push({
            g: boks(i % 10 === 0 ? 0.028 : 0.016, 0.02, l),
            farge: '#3b2716',
            p: [Math.min(CM * 30 - 0.015, Math.max(0.015, i * CM)), 0.03, -0.25 + l / 2],
        });
    }
    return d;
}

function farkostDeler(): Del[] {
    const d: Del[] = [
        { g: boks(2.6, 0.8, 1.7), farge: '#f2b01e', p: [0, 0.75, 0] },
        { g: boks(2.4, 0.14, 1.5), farge: '#1f2937', p: [0, 0.3, 0] },
        { g: boks(0.9, 0.5, 1.2), farge: '#334155', p: [-1, -0.05, 0] },
        { g: kule, farge: '#e2e8f0', p: [-1.45, 0.1, 0.35], s: [0.17, 0.17, 0.17] },
        { g: kule, farge: '#e2e8f0', p: [-1.45, 0.1, -0.35], s: [0.17, 0.17, 0.17] },
        stang([-1.2, -0.2, 0.5], [-2, -0.75, 0.55], 0.07, '#94a3b8'),
        stang([-2, -0.75, 0.55], [-2.4, -1.15, 0.4], 0.055, '#94a3b8'),
        stang([1, 1.1, 0], [4, 9, -3], 0.05, '#e2e8f0'),
    ];
    for (const z of [0.8, -0.8]) {
        d.push(stang([-1.3, -0.6, z], [1.3, -0.6, z], 0.08, '#1f2937'));
        for (const x of [-0.8, 0.8]) d.push(stang([x, -0.6, z], [x, 0.4, z], 0.06, '#1f2937'));
    }
    return d;
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const bunn = useSamlet(bunnDeler);
    const boplass = useSamlet(boplassDeler);
    const skalle = useSamlet(skalleDeler);
    const krok = useSamlet(krokDeler);
    const linjal = useSamlet(linjalDeler);
    const farkost = useMemo(() => slaSammen(farkostDeler()), []);
    const ref = useRef<THREE.Group>(null);
    useBeatTid(beat, playing, (t) => {
        // Farkosten kommer inn fra høyre og stopper over stubbene.
        if (ref.current)
            ref.current.position.set(
                FARKOST[0] + 5 * (1 - glatt(t, 0, 3.5)),
                FARKOST[1],
                FARKOST[2]
            );
    });
    return (
        <>
            <color attach="background" args={['#2f8088']} />
            <fog attach="fog" args={['#2f8088', 9, 34]} />
            <hemisphereLight args={['#c9f2ea', '#3c6a62', 2.1]} />
            <directionalLight color="#e6fff6" position={[6, 16, 8]} intensity={1.5} />
            <Klump g={bunn} />
            <Klump g={boplass} />
            <Klump g={skalle} pos={SKALLE} yaw={0.25} />
            <Klump g={krok} pos={KROK} s={1.03} />
            {beat === 5 && (
                <>
                    <group ref={ref} position={FARKOST}>
                        <Klump g={farkost} />
                        <mesh position={[-3.1, -1.5, 0]} rotation={[0, 0, -0.85]}>
                            <coneGeometry args={[1.5, 4.2, 28, 1, true]} />
                            <meshBasicMaterial
                                color="#fff7cf"
                                transparent
                                opacity={0.2}
                                depthWrite={false}
                                side={THREE.DoubleSide}
                            />
                        </mesh>
                    </group>
                    <Klump g={boplass} pos={[57.5, 0, -1.5]} />
                </>
            )}
            {beat === 4 && (
                <>
                    <mesh position={[39.99, 0.16, -0.5]}>
                        <boxGeometry args={[3.17, 0.03, 0.05]} />
                        <meshBasicMaterial color="#ffffff" />
                    </mesh>
                    {[-1.595, 1.575].map((x) => (
                        <mesh key={x} position={[40 + x, 0.16, -0.5]}>
                            <boxGeometry args={[0.05, 0.03, 0.3]} />
                            <meshBasicMaterial color="#ffffff" />
                        </mesh>
                    ))}
                    <Klump g={linjal} pos={[38.405, 0.16, 1.12]} />
                    <Merke pos={[39.9, 0.16, 1.66]} farge="#7a4b0c">
                        Linjal: 30 centimeter
                    </Merke>
                    <Merke pos={[40, 0.16, -0.85]} farge="#0f172a">
                        293 millimeter
                    </Merke>
                </>
            )}
        </>
    );
}

export function DoggerlandBunn({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
            <Oversiktskart
                stor
                synlig={beat === 1}
                utsnitt={[
                    [7.6, 57.95],
                    [8, 58.2],
                ]}
                omrade={[
                    [3, 56.6],
                    [14, 62.5],
                ]}
                etikett="Søgne på Sørlandet"
            />
            {beat === 0 && <Brikke>Slik kan en boplass se ut (tegning)</Brikke>}
            {beat === 1 && (
                <div className="absolute" style={{ right: '4%', bottom: '6%' }}>
                    <div
                        className="px-5 py-3 rounded-2xl font-bold shadow-xl"
                        style={{ background: '#fffdf7', color: '#1e293b', fontSize: 28 }}
                    >
                        To, kanskje tre mennesker
                    </div>
                </div>
            )}
            {beat === 2 && <Brikke>Rundt 8 600 år gamle</Brikke>}
            {beat === 3 && <Matstolpe />}
            {beat === 5 && (
                <div className="absolute" style={{ right: '3%', bottom: '6%' }}>
                    <div
                        className="px-5 py-3 rounded-2xl font-bold shadow-xl"
                        style={{ background: '#fffdf7', color: '#1e293b', fontSize: 28 }}
                    >
                        50 til 70 meters dyp (tegning)
                    </div>
                </div>
            )}
        </div>
    );
}

/** Maten som én stolpe: over 80 prosent er blå. */
function Matstolpe() {
    return (
        <div className="absolute inset-x-0" style={{ bottom: '7%' }}>
            <div
                className="mx-auto rounded-2xl p-5 shadow-xl"
                style={{ width: 820, background: '#fffdf7' }}
            >
                <div
                    className="font-bold mb-3 text-center"
                    style={{ fontSize: 28, color: '#1e293b' }}
                >
                    Over 80 prosent av maten kom fra havet
                </div>
                <div
                    className="relative overflow-hidden rounded-xl"
                    style={{ height: 62, background: '#d6b98a' }}
                >
                    <motion.div
                        className="absolute inset-y-0 left-0 flex items-center justify-center font-bold"
                        style={{
                            background: '#0e7490',
                            color: '#ffffff',
                            fontSize: 26,
                            whiteSpace: 'nowrap',
                        }}
                        initial={{ width: '0%' }}
                        animate={{ width: '82%' }}
                        transition={{ duration: 1.6, delay: 0.3 }}
                    >
                        Skjell, fisk og sjøpattedyr
                    </motion.div>
                    <div
                        className="absolute inset-y-0 right-0 flex items-center justify-center font-bold"
                        style={{ width: '18%', color: '#4a2f1b', fontSize: 24 }}
                    >
                        Annet
                    </div>
                </div>
            </div>
        </div>
    );
}
