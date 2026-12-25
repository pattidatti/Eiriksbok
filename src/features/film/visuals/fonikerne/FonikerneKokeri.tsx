import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Himmel, Kontaktskygge, Skyer } from '../../stil/Natur';
import { boks, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import { rolig, useBeatKamera } from '../../stil/kamera';
import { Royk } from '../../stil/Liv';
import { Figur } from './deler';
import { husDeler, damp, PURPUR, useBeatTid, v } from './felles';

/** Purpurkokeriet: sneglene, gryta, stoffet som blir lilla, kongen og arbeiderne. */

function kameraFor(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(-6.6 + rolig(t) * 0.08, 2.5, 4.4), se: v(-6.2, 1.15, 0.6) };
        case 1:
            return { pos: v(0.6, 5, 6.8), se: v(0.8, 1.3, 0) };
        case 2:
            return { pos: v(6.9, 2.7, 6.4), se: v(6.5, 1.65, -0.6) };
        case 3:
            return { pos: v(-0.9, 2.9, 2.9), se: v(-1.25, 1.6, 0) };
        default:
            return { pos: v(-1, 5.2, 13), se: v(-0.6, 1.5, -1) };
    }
}

/** Et spiralhus med lang spiss, trapper i spiralen og pigger, som en purpursnegl. */
function snegl(p: [number, number, number], r: number, s: number): Del[] {
    const profil: [number, number][] = [
        [0.05, -1.35],
        [0.09, -0.8],
        [0.2, -0.45],
        [0.46, -0.2],
        [0.54, 0.02],
        [0.47, 0.2],
        [0.35, 0.26],
        [0.37, 0.4],
        [0.3, 0.52],
        [0.23, 0.56],
        [0.24, 0.68],
        [0.18, 0.77],
        [0.13, 0.8],
        [0.13, 0.9],
        [0.02, 1.06],
    ];
    const hus = new THREE.LatheGeometry(
        profil.map(([x, y]) => new THREE.Vector2(x, y)),
        28
    );
    // Aksen til skallet ligger langs x, og så dreies det rundt y.
    const legg = (g: THREE.BufferGeometry, x: number, y: number, z: number, farge: string): Del => {
        const c = Math.cos(r);
        const n = Math.sin(r);
        return {
            g,
            farge,
            p: [p[0] + (x * c + z * n) * s, p[1] + y * s, p[2] + (z * c - x * n) * s],
            r: [0, r, 0],
            s: [s, s, s],
        };
    };
    hus.rotateZ(-Math.PI / 2);
    const munn = new THREE.SphereGeometry(1, 20, 14).scale(0.3, 0.2, 0.09);
    const d: Del[] = [legg(hus, 0, 0, 0, '#d8b98c'), legg(munn, -0.16, -0.08, 0.45, '#8d2168')];
    for (const [x, rad, h] of [
        [0.02, 0.52, 0.26],
        [0.4, 0.35, 0.16],
    ])
        for (let i = 0; i < 7; i++) {
            const v0 = (i / 7) * Math.PI * 2 + 0.3;
            const pigg = kjegle(0.07, h, 8);
            pigg.rotateX(v0);
            d.push(
                legg(pigg, x, Math.cos(v0) * (rad + h / 3), Math.sin(v0) * (rad + h / 3), '#efdcb8')
            );
        }
    return d;
}

const GRYTER = [-0.4, 2.1];

function Gard() {
    const g = useSamlet(() => {
        const d: Del[] = [
            { g: boks(60, 0.4, 40), farge: '#cdb68c', p: [0, -0.2, -6] },
            { g: boks(36, 3, 0.5), farge: '#dcc59a', p: [0, 1.5, -6] },
            ...husDeler(
                [
                    [-13, -10, 7, 5.5, 5, 0],
                    [-4, -11, 7, 4.6, 5, 0],
                    [5, -10.5, 6, 6, 5, 0],
                    [14, -11, 8, 5, 5, 0],
                ],
                0
            ),
            // Heller arbeiderne står på
            { g: boks(1, 0.5, 1.3), farge: '#a08b6c', p: [-1.95, 0.25, 0] },
            { g: boks(1, 0.5, 1.3), farge: '#a08b6c', p: [3.65, 0.25, 0] },
            // Benk med snegler
            { g: boks(3.4, 0.16, 1.5), farge: '#8a5a34', p: [-6.2, 0.9, 0.6] },
            ...[-7.6, -4.8].flatMap((x) =>
                [0.1, 1.1].map((z): Del => ({
                    g: boks(0.14, 0.85, 0.14),
                    farge: '#6b4326',
                    p: [x, 0.43, z],
                }))
            ),
            ...snegl([-6.5, 1.38, 0.75], 0.25, 0.85),
            ...snegl([-5.2, 1.16, 0.95], -0.6, 0.42),
            ...snegl([-7.4, 1.14, 0.35], 2.6, 0.4),
        ];
        // Haug med tomme sneglehus ved muren
        for (let i = 0; i < 34; i++) {
            const a = i * 2.4;
            const r = 1.7 * Math.sqrt(i / 34);
            d.push({
                g: kjegle(0.16, 0.5, 8),
                farge: i % 2 ? '#d8bd97' : '#b89a72',
                p: [-9.6 + Math.cos(a) * r, 0.15 + (1.7 - r) * 0.55, -3 + Math.sin(a) * r],
                r: [a, a * 2, 1.2],
            });
        }
        for (const x of GRYTER) {
            d.push({ g: sylinder(0.98, 0.72, 0.95, 26), farge: '#4b4640', p: [x, 0.95, 0] });
            d.push({
                g: new THREE.TorusGeometry(0.98, 0.08, 10, 30),
                farge: '#5e5850',
                p: [x, 1.42, 0],
                r: [Math.PI / 2, 0, 0],
            });
            for (let k = 0; k < 7; k++) {
                const a = (k / 7) * Math.PI * 2;
                d.push({
                    g: new THREE.DodecahedronGeometry(0.27, 0),
                    farge: '#9a8a74',
                    p: [x + Math.cos(a) * 0.98, 0.16, Math.sin(a) * 0.98],
                });
                d.push({
                    g: kjegle(0.13, 0.5, 8),
                    farge: k % 2 ? '#ff9a3c' : '#ffc857',
                    p: [x + Math.cos(a) * 0.55, 0.32, Math.sin(a) * 0.55],
                });
            }
        }
        // Tørkestativ
        for (const x of [3.4, 8.2])
            d.push({ g: sylinder(0.07, 0.09, 3, 8), farge: '#6b4326', p: [x, 1.5, -2.2] });
        d.push({
            g: sylinder(0.05, 0.05, 5, 8),
            farge: '#6b4326',
            p: [5.8, 2.9, -2.2],
            r: [0, 0, Math.PI / 2],
        });
        return d;
    });
    const vaeske = useRef<(THREE.Mesh | null)[]>([]);
    const t = useRef(0);
    useFrame((_, dt) => {
        t.current += Math.min(dt, 0.05);
        vaeske.current.forEach(
            (m, i) => m && (m.position.y = 1.47 + Math.sin(t.current * 2 + i) * 0.015)
        );
    });
    return (
        <>
            <mesh geometry={g}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {GRYTER.map((x, i) => (
                <mesh
                    key={x}
                    ref={(m) => {
                        vaeske.current[i] = m;
                    }}
                    position={[x, 1.47, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                >
                    <circleGeometry args={[0.93, 30]} />
                    <meshBasicMaterial color="#8d2168" />
                </mesh>
            ))}
        </>
    );
}

/** Stoffet på stativet: ufarget først, så stiger purpuren nedenfra og opp. */
function Stoff({ farget }: { farget: boolean }) {
    const geo = useMemo(() => {
        const g = new THREE.PlaneGeometry(4.2, 2.1, 36, 14);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 4.4) * 0.12);
        g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(p.count * 3), 3));
        g.computeVertexNormals();
        return g;
    }, []);
    const ref = useRef<THREE.Mesh>(null);
    const h = useRef(farget ? 0.2 : 0);
    useFrame((_, raa) => {
        const g = ref.current?.geometry;
        if (!g) return;
        h.current = damp(h.current, farget ? 1.15 : 0, 0.9, Math.min(raa, 0.05));
        const lys = new THREE.Color('#efe3c6');
        const lilla = new THREE.Color(PURPUR);
        const c = g.attributes.color;
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const y = (p.getY(i) + 1.05) / 2.1;
            const k = THREE.MathUtils.clamp((h.current - y) * 8, 0, 1);
            c.setXYZ(
                i,
                lys.r + (lilla.r - lys.r) * k,
                lys.g + (lilla.g - lys.g) * k,
                lys.b + (lilla.b - lys.b) * k
            );
        }
        c.needsUpdate = true;
    });
    return (
        <mesh ref={ref} geometry={geo} position={[5.8, 1.82, -2.15]}>
            <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
        </mesh>
    );
}

/** Rører i gryta med en stav. */
function Stav({ beat, playing, x }: { beat: number; playing: boolean; x: number }) {
    const ref = useRef<THREE.Group>(null);
    useBeatTid(beat, playing, (t) => {
        const g = ref.current;
        if (!g) return;
        const a = Math.min(t, 7) * 1.4;
        g.position.set(x + Math.cos(a) * 0.15, 1.3, Math.sin(a) * 0.12);
    });
    return (
        <group ref={ref}>
            <mesh position={[0, 0.6, -0.3]} rotation={[-0.45, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
                <meshLambertMaterial color="#7a5433" />
            </mesh>
        </group>
    );
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kameraFor);
    const hud = beat >= 3 ? '#8a2c6c' : '#a8714a';
    return (
        <>
            <Himmel />
            <Skyer />
            <Gard />
            <Stoff farget={beat >= 2} />
            {GRYTER.map((x) => (
                <Kontaktskygge key={x} pos={[x, 0.03, 0]} bredde={3.4} dybde={3.2} />
            ))}
            {beat !== 3 && <Royk playing={playing} pos={[2.1, 1.7, -0.2]} />}
            <Stav beat={beat} playing={playing} x={-1.05} />
            <Figur
                key={`a${hud}`}
                pos={[-1.85, 0.5, 0]}
                rot={1.57}
                kjortel="#d9c9a2"
                hender={hud}
                arbeid
            />
            <Figur
                key={`b${hud}`}
                pos={[3.55, 0.5, 0]}
                rot={-1.57}
                kjortel="#b7a57e"
                hender={hud}
                arbeid
            />
            {beat === 2 && (
                <Figur
                    pos={[6.4, 0, 0.6]}
                    rot={0.15}
                    s={1.15}
                    kjortel="#efe3c6"
                    kappe={PURPUR}
                    krone
                />
            )}
        </>
    );
}

const OVERSKRIFT = [
    'Purpursneglen',
    'En hemmelig oppskrift',
    'Tyrisk purpur',
    'Purpurfolket',
    'Navnet kom trolig fra fargen',
];

export function FonikerneKokeri({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, position: [-6.6, 2.5, 4.4] }}
            >
                <Scene beat={beat} playing={playing} />
            </Canvas>
            {beat >= 4 && (
                <div className="absolute inset-x-0 flex justify-center" style={{ bottom: '8%' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        className="rounded-2xl flex items-center gap-6 font-black"
                        style={{
                            background: 'rgba(255,253,246,0.97)',
                            padding: '14px 32px',
                            fontSize: 40,
                            color: PURPUR,
                            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
                        }}
                    >
                        <span>phoinikes</span>
                        <span style={{ color: '#475569' }}>→</span>
                        <span>fønikere</span>
                    </motion.div>
                </div>
            )}
            <Overskrift tekst={OVERSKRIFT[Math.min(beat, 4)]} />
        </div>
    );
}
