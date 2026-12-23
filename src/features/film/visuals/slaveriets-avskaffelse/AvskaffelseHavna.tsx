import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Teller } from '../shared';
import { Overskrift } from '../../stil/Plakat';
import { Hav, Himmel, Kontaktskygge, Skyer } from '../../stil/Natur';
import { boks, flate, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Duver, Flagg, Maker, Royk, Skum } from '../../stil/Liv';

/**
 * En havn i Europa rundt 1800, i 3D. To moduser:
 * - kapplop: skipene går tettere og tettere før forbudet 1. januar 1803
 * - norge: Norges del: slavefort, sild og tørrfisk, sukkerraffineri, skipet Fredensborg
 * Ingen mennesker i bildet. Merkelapper og tall ligger som DOM over lerretet.
 */

type Modus = 'kapplop' | 'norge';
type V3 = [number, number, number];

function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'kapplop') {
        switch (beat) {
            case 0:
                return { pos: v(-30 + rolig(t) * 0.5, 13, 34), se: v(0, 1, 2) };
            case 1:
                return { pos: v(-6, 7, 28), se: v(0, 2, 3) };
            case 2:
                return { pos: v(18, 5, 20), se: v(4, 2.5, 6) };
            case 3:
                return { pos: v(-34, 18, 30), se: v(4, 0, 10) };
            default:
                return { pos: v(-20, 30, 52), se: v(8, 0, 18) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-30, 14, 34), se: v(0, 1, 2) };
        case 1:
            return { pos: v(43, 10, 34), se: v(62, 4.2, 10) };
        case 2:
            return { pos: v(-20, 5, 12), se: v(-13, 1.5, -1) };
        case 3:
            return { pos: v(18, 8, 20), se: v(11, 4, -3) };
        default:
            return { pos: v(-4, 5, 28), se: v(5, 2.5, 14) };
    }
}

interface SkipMal {
    pos: V3;
    rot: number;
    synlig: boolean;
}

/** Hvor hvert av de sju skipene skal være. Skip 0-2 ligger ved kaia, 3-6 er ute på havet. */
function skipFor(modus: Modus, beat: number): SkipMal[] {
    const kai: SkipMal[] = [
        { pos: [-9, 0, 4], rot: 0, synlig: true },
        { pos: [0, 0, 4], rot: 0, synlig: true },
        { pos: [9, 0, 4], rot: 0, synlig: true },
    ];
    const ute: SkipMal[] = [
        { pos: [6, 0, 16], rot: -0.5, synlig: true },
        { pos: [16, 0, 24], rot: -0.6, synlig: true },
        { pos: [-4, 0, 26], rot: -0.4, synlig: true },
        { pos: [26, 0, 34], rot: -0.6, synlig: true },
    ];
    if (modus === 'norge') {
        return [
            kai[0],
            beat === 4 ? { pos: [5, 0, 14], rot: -0.25, synlig: true } : kai[1],
            kai[2],
            { ...ute[0], synlig: beat === 0 },
            { ...ute[1], synlig: beat === 0 },
            { ...ute[2], synlig: false },
            { ...ute[3], synlig: false },
        ];
    }
    if (beat <= 2) {
        return [
            kai[0],
            kai[1],
            kai[2],
            ute[0],
            { ...ute[1], synlig: beat === 0 },
            { ...ute[2], synlig: false },
            { ...ute[3], synlig: false },
        ];
    }
    // Beat 3-4: skipene ved kaia legger ut, og nye kommer til.
    return [
        { pos: [2, 0, 12], rot: -0.4, synlig: true },
        { pos: [12, 0, 18], rot: -0.5, synlig: true },
        { pos: [9, 0, 4], rot: 0, synlig: true },
        { pos: [20, 0, 28], rot: -0.55, synlig: true },
        { pos: [30, 0, 36], rot: -0.6, synlig: true },
        { pos: [-2, 0, 30], rot: -0.4, synlig: beat >= 4 },
        { pos: [40, 0, 44], rot: -0.6, synlig: beat >= 4 },
    ];
}

function useSkrog() {
    return useMemo(() => {
        const s = new THREE.Shape();
        s.moveTo(-4.2, 2.4);
        s.lineTo(4.8, 2.0);
        s.quadraticCurveTo(4.2, 0.3, 3.2, 0);
        s.lineTo(-3.4, 0);
        s.quadraticCurveTo(-4.1, 0.5, -4.2, 2.4);
        const g = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false });
        g.translate(0, -0.7, -1.2);
        return g;
    }, []);
}

/** Et seil som buler i vinden. */
function useSeil() {
    return useMemo(() => {
        const g = new THREE.PlaneGeometry(1, 1, 8, 6);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i);
            const y = p.getY(i);
            p.setZ(i, 0.28 * (1 - 4 * x * x) * (1 - 2 * y * y));
        }
        g.computeVertexNormals();
        return g;
    }, []);
}

function Skip({
    mal,
    skrog,
    navn,
    playing,
    nr,
}: {
    playing: boolean;
    nr: number;
    mal: SkipMal;
    skrog: THREE.ExtrudeGeometry;
    navn?: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(mal);
    const forste = useRef(true);
    const seil = useSeil();
    const kropp = useSamlet(() => {
        const d: Del[] = [
            { g: skrog, farge: '#6d4126' },
            { g: boks(8.4, 0.12, 2.2), farge: '#c8a06a', p: [0.2, 1.25, 0] },
            { g: boks(1.8, 1.4, 2.4), farge: '#7d4c2b', p: [-3.2, 2, 0] },
            { g: sylinder(0.05, 0.1, 2.6, 5), farge: '#4a3222', p: [5.4, 1.9, 0], r: [0, 0, -1.2] },
        ];
        for (const z of [-1.23, 1.23])
            d.push({
                g: boks(8.6, 0.22, 0.08),
                farge: '#e3b355',
                p: [0.25, 1.05, z],
                r: [0, 0, -0.044],
            });
        [-2.2, 0.4, 2.8].forEach((x, i) => {
            d.push({ g: sylinder(0.07, 0.13, 6.4, 5), farge: '#4a3222', p: [x, 4.2, 0] });
            for (const [y, h, b] of [
                [3.5, 1.9, 2.9 - i * 0.3],
                [5.6, 1.5, 2.2 - i * 0.2],
            ])
                d.push({
                    g: sylinder(0.05, 0.05, b + 0.3, 4),
                    farge: '#4a3222',
                    p: [x + 0.12, y + h / 2 + 0.05, 0],
                    r: [Math.PI / 2, 0, 0],
                });
        });
        return d;
    });
    const alleSeil = useSamlet(() =>
        [-2.2, 0.4, 2.8].flatMap((x, i) =>
            [
                [3.5, 1.9, 2.9 - i * 0.3],
                [5.6, 1.5, 2.2 - i * 0.2],
            ].map(([y, h, b]): Del => ({
                g: seil,
                farge: '#fbf1da',
                p: [x + 0.14, y, 0],
                r: [0, Math.PI / 2, 0],
                s: [b, h, 1.5],
            }))
        )
    );
    const lys = useSamlet(() =>
        [-1.22, 1.22].map((z): Del => ({
            g: boks(1.2, 0.35, 0.04),
            farge: '#ffd27a',
            p: [-3.2, 2.15, z],
        }))
    );

    const kjolvann = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = Math.min(rawDt, 0.05);
        const k = forste.current ? 100 : 1;
        forste.current = false;
        g.position.x = damp(g.position.x, mal.pos[0], 0.9 * k, dt);
        g.position.z = damp(g.position.z, mal.pos[2], 0.9 * k, dt);
        g.rotation.y = damp(g.rotation.y, mal.rot, 0.9 * k, dt);
        const s = damp(g.scale.x, mal.synlig ? 1 : 0.001, 3 * k, dt);
        g.scale.setScalar(s);
        g.visible = s > 0.02;
        const fart = Math.hypot(mal.pos[0] - g.position.x, mal.pos[2] - g.position.z);
        if (kjolvann.current) kjolvann.current.visible = fart > 0.6;
    });
    return (
        <group ref={ref} position={start.pos} rotation={[0, start.rot, 0]}>
            <Skum playing={playing} pos={[0.3, 0.06, 0]} bredde={11.5} dybde={4.4} />
            <group ref={kjolvann} visible={false}>
                {[0, 1, 2].map((i) => (
                    <Skum
                        key={i}
                        playing={playing}
                        pos={[-6.5 - i * 3.2, 0.07, 0]}
                        bredde={5.5}
                        dybde={2.6 + i * 1.3}
                    />
                ))}
            </group>
            <Duver playing={playing} fase={nr * 1.9}>
                <Kontaktskygge pos={[0.2, 0.03, 0]} bredde={13} dybde={5.5} styrke={0.6} />
                <mesh geometry={kropp}>
                    <meshLambertMaterial vertexColors />
                </mesh>
                <mesh geometry={alleSeil}>
                    <meshLambertMaterial
                        vertexColors
                        emissive="#6b5a3c"
                        emissiveIntensity={0.25}
                        side={THREE.DoubleSide}
                    />
                </mesh>
                <mesh geometry={lys}>
                    <meshBasicMaterial vertexColors />
                </mesh>
                {[-2.2, 0.4, 2.8].map((x) => (
                    <Flagg
                        key={x}
                        playing={playing}
                        pos={[x + 0.05, 7.5, 0]}
                        bredde={1.5}
                        hoyde={0.34}
                    />
                ))}
                {navn && (
                    <mesh position={[-3.2, 2.1, 1.22]}>
                        <boxGeometry args={[1.6, 0.5, 0.04]} />
                        <meshStandardMaterial color="#f4efe2" />
                    </mesh>
                )}
            </Duver>
        </group>
    );
}

/** Saltak: et trekantprisme med møne på tvers av kaia. */
function useTak() {
    return useMemo(() => {
        const s = new THREE.Shape();
        s.moveTo(-0.56, 0);
        s.lineTo(0, 0.55);
        s.lineTo(0.56, 0);
        const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
        g.translate(0, 0, -0.5);
        return g;
    }, []);
}

const HUS = [
    { x: -15, z: -6, b: 5, h: 4, farge: '#d8c4a0' },
    { x: -8, z: -7, b: 5, h: 5, farge: '#c9a77c' },
    { x: -1, z: -6, b: 5, h: 4.4, farge: '#e2d2b5' },
    { x: 5, z: -7, b: 4, h: 5.4, farge: '#b99a72' },
];

/** Husene, åsene bak, pælene langs kaia og tønnene. Alt står stille og er slått sammen. */
function Havneland() {
    const tak = useTak();
    const faste = useSamlet(() => {
        const d: Del[] = [];
        for (const { x, z, b, h, farge } of HUS) {
            d.push({ g: boks(b, h, 4), farge, p: [x, 1.2 + h / 2, z] });
            d.push({ g: tak, farge: '#a4452f', p: [x, 1.2 + h, z], s: [b, b * 0.8, 4.5] });
            d.push({
                g: boks(0.55, 1.3, 0.55),
                farge: '#7a3a2a',
                p: [x + b * 0.24, 1.2 + h + b * 0.36, z - 0.6],
            });
        }
        for (let i = 0; i < 15; i++)
            d.push({
                g: sylinder(0.24, 0.28, 1.9, 6),
                farge: '#5a4330',
                p: [-21 + i * 3, 0.75, 1.15],
            });
        for (const [x, z] of [
            [-19, 0],
            [-18, -0.4],
            [15, 0],
            [16.1, -0.2],
            [17, 0.3],
        ])
            d.push({ g: sylinder(0.4, 0.4, 1.1, 8), farge: '#9a6a36', p: [x, 1.75, z] });
        const kuppel = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
        for (const [x, z, r, h, farge] of [
            [-34, -44, 30, 11, '#6f8f6a'],
            [8, -56, 40, 16, '#7d9a86'],
            [46, -48, 26, 9, '#6f8f6a'],
        ] as const)
            d.push({ g: kuppel, farge, p: [x, 0, z], s: [r, h, r * 0.5] });
        return d;
    });
    const vinduer = useSamlet(() =>
        HUS.flatMap(({ x, z, b, h }) => {
            const d: Del[] = [{ g: flate(0.85, 1.3), farge: '#4a2f20', p: [x, 1.85, z + 2.02] }];
            for (let r = 0; r < Math.floor((h - 1.2) / 1.3); r++)
                for (const k of [-1, 0, 1])
                    d.push({
                        g: flate(0.6, 0.75),
                        farge: (r + k) % 2 ? '#ffd98a' : '#3d5566',
                        p: [x + k * b * 0.29, 3.3 + r * 1.3, z + 2.02],
                    });
            return d;
        })
    );
    return (
        <>
            <mesh geometry={faste}>
                <meshLambertMaterial vertexColors />
            </mesh>
            <mesh geometry={vinduer}>
                <meshBasicMaterial vertexColors />
            </mesh>
            {HUS.map(({ x, z, b }) => (
                <Kontaktskygge
                    key={x}
                    pos={[x + 0.8, 1.23, z + 0.8]}
                    bredde={b * 1.9}
                    dybde={7.5}
                />
            ))}
        </>
    );
}

function Raffineri({ synlig }: { synlig: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => {
        const g = ref.current;
        if (!g) return;
        const s = damp(g.scale.y, synlig ? 1 : 0.001, 3, Math.min(dt, 0.05));
        g.scale.set(1, s, 1);
        g.visible = s > 0.02;
    });
    return (
        <group ref={ref} position={[11, 1.2, -4]}>
            <mesh position={[0, 3, 0]}>
                <boxGeometry args={[7, 6, 5]} />
                <meshStandardMaterial color="#9a3f2b" />
            </mesh>
            {[-2, 0, 2].map((x) => (
                <mesh key={x} position={[x, 3.6, 2.52]}>
                    <boxGeometry args={[0.9, 1.4, 0.05]} />
                    <meshStandardMaterial color="#fde68a" />
                </mesh>
            ))}
            <mesh position={[2.4, 8, -1]}>
                <cylinderGeometry args={[0.5, 0.7, 5, 10]} />
                <meshStandardMaterial color="#7c2d12" />
            </mesh>
            {/* Sukkersekker på kaia */}
            {[-2.5, -1.5, -0.5].map((x, i) => (
                <mesh key={x} position={[x, 0.45 + (i === 1 ? 0.6 : 0), 3.4]}>
                    <boxGeometry args={[0.9, 0.7, 0.7]} />
                    <meshStandardMaterial color="#f1e7cf" />
                </mesh>
            ))}
        </group>
    );
}

/** Tønner med saltet sild og en hjell med tørrfisk på kaia. */
function Fisk({ synlig }: { synlig: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => {
        const g = ref.current;
        if (!g) return;
        const s = damp(g.scale.x, synlig ? 1 : 0.001, 3, Math.min(dt, 0.05));
        g.scale.setScalar(s);
        g.visible = s > 0.02;
    });
    const tonner: V3[] = [
        [-16, 1.75, 1.2],
        [-15, 1.75, 1.2],
        [-14, 1.75, 1.2],
        [-15.5, 2.85, 1.2],
        [-14.5, 2.85, 1.2],
        [-12, 1.75, 1.6],
        [-11, 1.75, 1.6],
    ];
    const fisk: V3[] = [];
    for (let i = 0; i < 9; i++) fisk.push([-14.4 + i * 0.5, 3.2, -2.2]);
    return (
        <group ref={ref} position={[0, 0, 0]}>
            {tonner.map((p, i) => (
                <mesh key={i} position={p}>
                    <cylinderGeometry args={[0.42, 0.42, 1.1, 14]} />
                    <meshStandardMaterial color="#8b5a2b" />
                </mesh>
            ))}
            {/* Hjell: to stativ og en stang med fisk */}
            {[-14.8, -10].map((x) => (
                <mesh key={x} position={[x, 2.4, -2.2]}>
                    <cylinderGeometry args={[0.08, 0.08, 2.4, 6]} />
                    <meshStandardMaterial color="#6b4f33" />
                </mesh>
            ))}
            <mesh position={[-12.4, 3.55, -2.2]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 5, 6]} />
                <meshStandardMaterial color="#6b4f33" />
            </mesh>
            {fisk.map((p, i) => (
                <mesh key={`f${i}`} position={p} scale={[0.16, 0.6, 0.08]}>
                    <sphereGeometry args={[1, 10, 8]} />
                    <meshStandardMaterial color="#cdbb92" />
                </mesh>
            ))}
        </group>
    );
}

function Palme({ x, z, h, playing }: { x: number; z: number; h: number; playing: boolean }) {
    const stamme = useSamlet(() => [
        { g: sylinder(0.16, 0.32, h, 6), farge: '#8a6538', p: [0, h / 2, 0], r: [0, 0, -0.07] },
    ]);
    const krone = useSamlet(() => {
        const blad = new THREE.SphereGeometry(1, 6, 4);
        return Array.from({ length: 7 }, (_, i): Del => {
            const a = (i / 7) * Math.PI * 2;
            return {
                g: blad,
                farge: i % 2 ? '#2f7d3a' : '#469446',
                p: [Math.cos(a) * 1.3, -0.15, -Math.sin(a) * 1.3],
                r: [0, a, -0.35],
                s: [1.6, 0.09, 0.45],
            };
        });
    });
    return (
        <group position={[x, 0.7, z]}>
            <mesh geometry={stamme}>
                <meshLambertMaterial vertexColors />
            </mesh>
            <group position={[h * 0.035, h, 0]}>
                <Duver playing={playing} fase={x}>
                    <mesh geometry={krone}>
                        <meshLambertMaterial vertexColors />
                    </mesh>
                </Duver>
            </group>
        </group>
    );
}

/** Et slavefort på kysten i Vest-Afrika: hvitkalkede murer, tårn og kanoner. Ingen mennesker. */
function Fort({ playing }: { playing: boolean }) {
    const faste = useSamlet(() => {
        const mur = '#f3ead2';
        const d: Del[] = [
            { g: sylinder(1, 1.08, 0.8, 32), farge: '#e8c988', p: [0, 0.3, 0], s: [18, 1, 12] },
            { g: boks(14, 3, 8.6), farge: mur, p: [0, 2.2, 0] },
            { g: boks(6, 2.6, 3.4), farge: '#efe4c8', p: [0, 4.9, -1] },
            {
                g: kjegle(2.7, 1.5, 4),
                farge: '#a4452f',
                p: [0, 6.6, -1],
                r: [0, Math.PI / 4, 0],
                s: [1.6, 1, 1],
            },
            { g: sylinder(0.07, 0.07, 3, 5), farge: '#4a3222', p: [0, 8.6, -1] },
        ];
        const tind = boks(0.55, 0.55, 0.55);
        for (let x = -7; x <= 7.01; x += 14 / 12)
            for (const z of [-4.3, 4.3]) d.push({ g: tind, farge: mur, p: [x, 3.95, z] });
        for (let z = -3.1; z < 3.7; z += 1.2)
            for (const x of [-7, 7]) d.push({ g: tind, farge: mur, p: [x, 3.95, z] });
        for (const x of [-7, 7])
            for (const z of [-4.3, 4.3]) {
                d.push({ g: sylinder(1.5, 1.8, 4.8, 14), farge: mur, p: [x, 3.1, z] });
                d.push({ g: kjegle(1.8, 1.6, 14), farge: '#a4452f', p: [x, 6.2, z] });
            }
        for (const x of [-4.5, -1.8, 1.8, 4.5])
            d.push({
                g: sylinder(0.2, 0.3, 1.8, 8),
                farge: '#2a2a2e',
                p: [x, 1.1, 6],
                r: [Math.PI / 2 - 0.08, 0, 0],
            });
        return d;
    });
    const apninger = useSamlet(() => [
        { g: flate(1.5, 2), farge: '#3a2a1c', p: [0, 1.7, 4.32] },
        ...[-5, -3, 3, 5].map((x): Del => ({
            g: flate(0.45, 0.75),
            farge: '#4a3a2a',
            p: [x, 2.5, 4.32],
        })),
        ...[-2, -0.7, 0.7, 2].map((x): Del => ({
            g: flate(0.6, 0.9),
            farge: '#3d5566',
            p: [x, 5, 0.72],
        })),
    ]);
    return (
        <group position={[62, 0, 8]}>
            <mesh geometry={faste}>
                <meshLambertMaterial vertexColors />
            </mesh>
            <mesh geometry={apninger}>
                <meshBasicMaterial vertexColors />
            </mesh>
            <Skum playing={playing} pos={[0, 0.08, 0]} bredde={46} dybde={31} />
            <Kontaktskygge pos={[1.5, 0.72, 1.5]} bredde={24} dybde={15} />
            <Flagg playing={playing} pos={[0.05, 9.7, -1]} bredde={2.4} hoyde={1.2} />
            <Palme x={-13} z={3} h={6.5} playing={playing} />
            <Palme x={-11} z={-4} h={4.8} playing={playing} />
            <Palme x={12} z={-3} h={5.8} playing={playing} />
            <Palme x={13.5} z={3} h={4.4} playing={playing} />
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const skrog = useSkrog();
    useBeatKamera(beat, playing, (b, t) => kameraFor(modus, b, t));
    const skip = skipFor(modus, beat);
    return (
        <>
            <Himmel />
            <Skyer />
            <Hav playing={playing} />
            <Havneland />
            <Maker
                playing={playing}
                midt={modus === 'norge' && beat === 1 ? [58, 9, 8] : [-2, 9, 5]}
            />
            <Royk playing={playing} pos={[-13.8, 8.2, -6.6]} />
            <Kontaktskygge pos={[0, 0.04, 1.6]} bredde={52} dybde={4} styrke={0.7} />
            {/* Kaia og land bak */}
            <mesh position={[0, 0.6, -1]}>
                <boxGeometry args={[44, 1.2, 4]} />
                <meshStandardMaterial color="#8a7a66" />
            </mesh>
            <mesh position={[0, 0.5, -14]}>
                <boxGeometry args={[60, 1, 22]} />
                <meshStandardMaterial color="#8fa468" />
            </mesh>
            {modus === 'norge' && <Raffineri synlig={beat >= 3} />}
            {modus === 'norge' && <Fisk synlig={beat >= 2} />}
            {modus === 'norge' && beat === 1 && <Fort playing={playing} />}
            {skip.map((m, i) => (
                <Skip
                    key={i}
                    nr={i}
                    playing={playing}
                    mal={m}
                    skrog={skrog}
                    navn={modus === 'norge' && i === 1}
                />
            ))}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    kapplop: [
        'En havn i Europa, 1802',
        'Snart forbudt',
        'Slavebundne',
        'Kjøpmennene skynder seg',
        'Ti år før forbudet',
    ],
    norge: [
        'Norge var med',
        'Vest-Afrika: et slavefort',
        'Saltet sild og tørrfisk',
        'Sukkerraffinerier',
        'Slaveskipet Fredensborg',
    ],
};

export function AvskaffelseHavna({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'kapplop';
    const tittel = OVERSKRIFT[modus][Math.min(beat, 4)];
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, position: [-30, 13, 34] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={tittel} />
            <Info modus={modus} beat={beat} />
        </div>
    );
}

function Kortboks({
    children,
    side = 'venstre',
}: {
    children: ReactNode;
    side?: 'venstre' | 'hoyre';
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="absolute px-6 py-4 rounded-2xl shadow-xl"
            style={{
                background: 'rgba(255,255,255,0.96)',
                bottom: '6%',
                ...(side === 'venstre' ? { left: '4%' } : { right: '4%' }),
                maxWidth: '46%',
            }}
        >
            {children}
        </motion.div>
    );
}

function Info({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'kapplop') {
        if (beat === 1)
            return (
                <Kortboks key="k1">
                    <div className="text-3xl font-black text-slate-900">1. januar 1803:</div>
                    <div className="text-2xl font-semibold text-slate-700">
                        forbudt for dansk-norske skip å frakte slavebundne
                    </div>
                </Kortboks>
            );
        if (beat === 2)
            return (
                <Kortboks key="k2">
                    <div className="text-3xl font-black text-slate-900">Slavebundne:</div>
                    <div className="text-2xl font-semibold text-slate-700">
                        mennesker som ble eid av andre
                    </div>
                </Kortboks>
            );
        if (beat === 4)
            return (
                <div key="k4" className="absolute" style={{ left: '4%', bottom: '6%' }}>
                    <Teller
                        verdi={30000}
                        prefiks="over "
                        etikett="mennesker fraktet de ti siste årene"
                        tone="rod"
                    />
                </div>
            );
        return null;
    }
    if (beat === 0)
        return (
            <div key="n0" className="absolute" style={{ left: '4%', bottom: '6%' }}>
                <Teller
                    verdi={100000}
                    prefiks="ca. "
                    etikett="mennesker fraktet på dansk-norske skip"
                    tone="rod"
                />
            </div>
        );
    if (beat === 1)
        return (
            <Kortboks key="n1" side="hoyre">
                <div className="text-2xl font-black text-slate-900">
                    Ni av dem som styrte fortene, var nordmenn
                </div>
                <div className="text-xl font-semibold text-slate-700">
                    Her ble mennesker holdt innelåst til skipene kom
                </div>
            </Kortboks>
        );
    if (beat === 2)
        return (
            <Kortboks key="n2" side="hoyre">
                <div className="text-2xl font-black text-slate-900">Solgt fra norske havner</div>
                <div className="text-xl font-semibold text-slate-700">
                    brukt som mat til de slavebundne
                </div>
            </Kortboks>
        );
    if (beat === 3)
        return (
            <Kortboks key="n3">
                <div className="text-2xl font-black text-slate-900">Bergen, Trondheim, Halden</div>
                <div className="text-xl font-semibold text-slate-700">
                    sukkeret fra plantasjene ble gjort ferdig her
                </div>
            </Kortboks>
        );
    return (
        <Kortboks key="n4" side="hoyre">
            <div className="text-2xl font-black text-slate-900">Fredensborg</div>
            <div className="text-xl font-semibold text-slate-700">
                norske navn på mannskapslistene
            </div>
        </Kortboks>
    );
}
