import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Filmens 3D-verden. «kaka»: to venner ved et bord, den ene deler kakestykket og den andre
 * velger. «sloret»: du står foran et nytt samfunn, og et slør faller mellom deg og stedet du
 * skal havne. «posisjon»: lyset leter etter hvor du havner, og ender hos alle. «fotball»: en
 * bane der begge lag starter likt og spiller etter de samme reglene.
 */

type Modus = 'kaka' | 'sloret' | 'posisjon' | 'fotball';

interface Kam {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kameraFor(modus: Modus, beat: number, t: number): Kam {
    if (modus === 'kaka') {
        switch (beat) {
            case 0:
                return { pos: v(6 - rolig(t) * 0.12, 4.2, 7), se: v(0, 1.2, 0) };
            case 1:
                return { pos: v(-3.2, 3.6, 4.6), se: v(0, 1.4, 0) };
            case 2:
                return { pos: v(3.4, 3.4, 4.6), se: v(0.6, 1.4, 0) };
            case 3:
                return { pos: v(0.2, 4.6, 3.4), se: v(0, 1.1, 0) };
            default:
                return { pos: v(-4.6, 2.9, 3.2), se: v(-0.6, 1.5, 0) };
        }
    }
    if (modus === 'fotball') {
        switch (beat) {
            case 0:
                return { pos: v(-4 + rolig(t) * 0.4, 16, 26), se: v(0, 0, 0) };
            case 1:
                return { pos: v(0, 10, 22), se: v(0, 0, 0) };
            case 2:
                return { pos: v(4, 4.5, 9), se: v(0, 1.4, 0) };
            default:
                return { pos: v(0, 32, 9), se: v(0, 0, 0) };
        }
    }
    if (modus === 'sloret') {
        switch (beat) {
            case 0:
                return { pos: v(5, 6, 15), se: v(0, 2, -6) };
            case 1:
                return { pos: v(3.2, 4.2, 11.5), se: v(0, 2.4, -2) };
            case 2:
                return { pos: v(-2, 4.5, 12), se: v(0, 2.5, -4) };
            case 3:
                return { pos: v(0, 9, 8), se: v(0, 0.5, -9) };
            default:
                return { pos: v(-3, 10, 6), se: v(0, 0, -9) };
        }
    }
    // posisjon
    switch (beat) {
        case 0:
            return { pos: v(13 - rolig(t) * 0.2, 9, 14), se: v(0, 1.5, -5) };
        case 1:
            return { pos: v(-2.6, 3.2, 10.5), se: v(0, 2, 5) };
        case 2:
            return { pos: v(9, 5, -1), se: v(6, 0.6, -8) };
        case 3:
            return { pos: v(0, 12, 0), se: v(0, 0, -9) };
        default:
            return { pos: v(3.4, 3.4, 11), se: v(0, 1.2, 6) };
    }
}

/** Menneskefigur av primitiver, med føttene i origo. */
function Figur({ farge, skala = 1 }: { farge: string; skala?: number }) {
    return (
        <group scale={skala}>
            <mesh position={[0, 0.75, 0]}>
                <capsuleGeometry args={[0.32, 0.8, 4, 12]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.62, 0]}>
                <sphereGeometry args={[0.26, 32, 24]} />
                <meshStandardMaterial color="#e0b98a" />
            </mesh>
        </group>
    );
}

/* ----------------------------- Kaka ----------------------------- */

function Kakebit({ x }: { x: number }) {
    return (
        <group position={[x, 0, 0]}>
            <mesh position={[0, 0.18, 0]}>
                <boxGeometry args={[0.7, 0.36, 1.1]} />
                <meshStandardMaterial color="#c58b4e" />
            </mesh>
            <mesh position={[0, 0.39, 0]}>
                <boxGeometry args={[0.7, 0.06, 1.1]} />
                <meshStandardMaterial color="#fdf2f8" />
            </mesh>
            <mesh position={[0, 0.56, 0]}>
                <boxGeometry args={[0.7, 0.3, 1.1]} />
                <meshStandardMaterial color="#c58b4e" />
            </mesh>
            <mesh position={[0, 0.76, 0]}>
                <boxGeometry args={[0.72, 0.1, 1.12]} />
                <meshStandardMaterial color="#f9a8d4" />
            </mesh>
        </group>
    );
}

function Kaka({ beat, playing }: { beat: number; playing: boolean }) {
    const venstre = useRef<THREE.Group>(null);
    const hoyre = useRef<THREE.Group>(null);
    const kniv = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const sist = useRef(beat);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (sist.current !== beat) {
            sist.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const t = tid.current;
        // Halvdelene skilles når kaka er delt.
        const delt = beat >= 3;
        const glipe = delt
            ? beat === 3
                ? Math.min(1, Math.max(0, (t - 1.1) / 0.8)) * 0.35
                : 0.35
            : 0;
        if (venstre.current) venstre.current.position.x = -0.35 - glipe;
        if (hoyre.current) hoyre.current.position.x = 0.35 + glipe;
        if (kniv.current) {
            const synlig = beat >= 1 && beat <= 3;
            kniv.current.visible = synlig;
            // Kniven står over midten, og skjærer ned på beat 3.
            const ned = beat === 3 ? Math.min(1, t / 1) : 0;
            kniv.current.position.y = (beat === 3 ? 2.95 : 2.35) - ned * 0.9;
        }
    });
    return (
        <>
            <color attach="background" args={['#e8dcc6']} />
            <fog attach="fog" args={['#e8dcc6', 14, 40]} />
            <ambientLight intensity={0.9} />
            <directionalLight position={[4, 9, 6]} intensity={1.4} />
            <hemisphereLight args={['#fff7e6', '#8a6f52', 0.5]} />
            {/* Gulv og vegg */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[40, 40]} />
                <meshStandardMaterial color="#b98b5e" />
            </mesh>
            <mesh position={[0, 5, -6]}>
                <planeGeometry args={[40, 10]} />
                <meshStandardMaterial color="#efe4cf" />
            </mesh>
            {/* Bordet */}
            <mesh position={[0, 1, 0]}>
                <boxGeometry args={[3.6, 0.16, 2.2]} />
                <meshStandardMaterial color="#8b5a2b" />
            </mesh>
            {[
                [-1.6, -0.9],
                [1.6, -0.9],
                [-1.6, 0.9],
                [1.6, 0.9],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.46, z]}>
                    <boxGeometry args={[0.14, 0.92, 0.14]} />
                    <meshStandardMaterial color="#6b4220" />
                </mesh>
            ))}
            {/* Fat */}
            <mesh position={[0, 1.1, 0]}>
                <cylinderGeometry args={[1.15, 1.15, 0.05, 40]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <group position={[0, 1.13, 0]}>
                <group ref={venstre} position={[-0.35, 0, 0]}>
                    <Kakebit x={0} />
                </group>
                <group ref={hoyre} position={[0.35, 0, 0]}>
                    <Kakebit x={0} />
                </group>
            </group>
            {/* Kniven */}
            <group ref={kniv} position={[0, 2.95, 0]}>
                <mesh position={[0, -0.3, 0]}>
                    <boxGeometry args={[0.04, 0.8, 1.3]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.25, 0.25]}>
                    <boxGeometry args={[0.12, 0.3, 0.7]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
            </group>
            {/* De to vennene */}
            <group position={[-2.6, 0, 0.2]} rotation={[0, Math.PI / 2, 0]}>
                <Figur farge="#2563eb" />
            </group>
            <group position={[2.6, 0, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
                <Figur farge="#db2777" />
            </group>
        </>
    );
}

/* ------------------------- Samfunnet bak sløret ------------------------- */

interface Person {
    x: number;
    z: number;
    farge: string;
    gruppe: 'rik' | 'fattig' | 'syk' | 'flertall' | 'mindretall';
}

const FOLK: Person[] = [
    { x: -5.2, z: -7.4, farge: '#ca8a04', gruppe: 'rik' },
    { x: -4.2, z: -7.0, farge: '#ca8a04', gruppe: 'rik' },
    { x: 5.6, z: -6.0, farge: '#78716c', gruppe: 'fattig' },
    { x: 6.6, z: -6.6, farge: '#78716c', gruppe: 'fattig' },
    { x: -1.6, z: -6.2, farge: '#0d9488', gruppe: 'flertall' },
    { x: -0.6, z: -5.4, farge: '#0d9488', gruppe: 'flertall' },
    { x: 0.6, z: -6.4, farge: '#0d9488', gruppe: 'flertall' },
    { x: 1.6, z: -5.6, farge: '#0d9488', gruppe: 'flertall' },
    { x: -2.6, z: -4.8, farge: '#0d9488', gruppe: 'flertall' },
    { x: 2.8, z: -4.6, farge: '#0d9488', gruppe: 'flertall' },
    { x: -0.2, z: -3.8, farge: '#0d9488', gruppe: 'flertall' },
    { x: 1.2, z: -12.0, farge: '#ea580c', gruppe: 'mindretall' },
    { x: 2.0, z: -12.6, farge: '#ea580c', gruppe: 'mindretall' },
];

/** Hvor lyset leter: [x, z]. */
const LYS_RIK: [number, number] = [-4.7, -7.2];
const LYS_FATTIG: [number, number] = [6.1, -6.3];
const LYS_SYK: [number, number] = [-1.2, -12.2];
const LYS_MINDRE: [number, number] = [1.6, -12.3];

function Hus({
    x,
    z,
    b,
    h,
    d,
    farge,
    tak,
}: {
    x: number;
    z: number;
    b: number;
    h: number;
    d: number;
    farge: string;
    tak: string;
}) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, d]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, h + 0.5, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[Math.max(b, d) * 0.78, 1, 4]} />
                <meshStandardMaterial color={tak} flatShading />
            </mesh>
        </group>
    );
}

function Slor({ synlig, tetthet, playing }: { synlig: number; tetthet: number; playing: boolean }) {
    const flate = useRef<THREE.Mesh>(null);
    const base = useRef<Float32Array | null>(null);
    const mat = useRef<THREE.MeshStandardMaterial>(null);
    const tid = useRef(0);
    const fall = useRef(synlig);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        tid.current += dt;
        fall.current = damp(fall.current, synlig, 2.2, dt);
        const g = flate.current?.geometry;
        if (!g) return;
        const pos = g.attributes.position as THREE.BufferAttribute;
        if (!base.current) base.current = Float32Array.from(pos.array as Float32Array);
        const b = base.current;
        for (let i = 0; i < pos.count; i++) {
            const x = b[i * 3];
            const y = b[i * 3 + 1];
            pos.setZ(i, Math.sin(x * 0.7 + tid.current * 1.2) * 0.25 * (1 - (y + 4) / 10));
            // Sløret rulles ned ovenfra.
            pos.setY(i, 4 - (4 - y) * Math.max(0.02, fall.current));
        }
        pos.needsUpdate = true;
        if (mat.current)
            mat.current.opacity = damp(
                mat.current.opacity,
                tetthet * Math.min(1, fall.current * 1.4),
                3,
                dt
            );
    });
    return (
        <mesh ref={flate} position={[0, 4, 1]}>
            <planeGeometry args={[22, 8, 44, 8]} />
            <meshStandardMaterial
                ref={mat}
                color="#8b7fd1"
                emissive="#3b2f7a"
                transparent
                opacity={0}
                side={THREE.DoubleSide}
                depthWrite={false}
            />
        </mesh>
    );
}

function Samfunn({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const lys = useRef<THREE.Group>(null);
    const lysMat = useRef<THREE.MeshBasicMaterial>(null);
    const ring = useRef<THREE.Mesh>(null);
    const amb = useRef<THREE.AmbientLight>(null);
    const tid = useRef(0);
    const sist = useRef(beat);
    const forste = useRef(true);

    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (sist.current !== beat) {
            sist.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const t = tid.current;
        // Hvor lyskjeglen står: den hopper mellom stedene og blir stående på det siste.
        let mal: [number, number] | null = null;
        if (modus === 'sloret' && beat === 3) {
            const steg = [LYS_RIK, LYS_FATTIG, LYS_SYK];
            mal = steg[Math.min(2, Math.floor(t / 1.4))];
        } else if (modus === 'sloret' && beat === 4) mal = LYS_MINDRE;
        else if (modus === 'posisjon' && beat === 2) mal = LYS_FATTIG;
        const hopp = forste.current || (modus === 'posisjon' && beat === 2 && t < 0.1);
        forste.current = false;
        if (lys.current) {
            lys.current.visible = mal !== null;
            if (mal) {
                const k = hopp ? 1 : 1 - Math.exp(-6 * dt);
                lys.current.position.x = THREE.MathUtils.lerp(lys.current.position.x, mal[0], k);
                lys.current.position.z = THREE.MathUtils.lerp(lys.current.position.z, mal[1], k);
            }
        }
        if (lysMat.current) lysMat.current.opacity = 0.22;
        if (ring.current) ring.current.visible = mal !== null;
        // «Tenk på alle»: hele samfunnet lyser opp.
        if (amb.current) {
            const alle = modus === 'posisjon' && beat === 3;
            const m = alle ? 1.5 : mal ? 0.6 : 0.85;
            amb.current.intensity = damp(amb.current.intensity, m, 2.5, dt) || m;
        }
    });

    const slorSynlig = modus === 'posisjon' ? 1 : beat >= 1 ? 1 : 0;
    const visKake = modus === 'posisjon' && beat === 4;
    const rolle = modus === 'posisjon' && beat === 1;

    return (
        <>
            <color attach="background" args={['#a49dc9']} />
            <fog attach="fog" args={['#a49dc9', 30, 70]} />
            <ambientLight ref={amb} intensity={0.85} color="#e4dcff" />
            <hemisphereLight args={['#e4dfff', '#4a4468', 1.4]} />
            <directionalLight position={[-6, 14, 8]} intensity={1.1} color="#fff3dc" />

            {/* Grunnen samfunnet står på, og din lille plattform */}
            <mesh position={[0, -0.25, -8]}>
                <cylinderGeometry args={[10, 10.4, 0.5, 48]} />
                <meshStandardMaterial color="#7fa27a" emissive="#1f2f1c" />
            </mesh>
            <mesh position={[0, -0.25, 6]}>
                <cylinderGeometry args={[2.4, 2.6, 0.5, 32]} />
                <meshStandardMaterial color="#d6cfee" emissive="#3a3460" />
            </mesh>

            {/* Husene: en stor villa, små hus, et sykehus */}
            <Hus x={-5} z={-9.6} b={3.6} h={2.6} d={2.6} farge="#fde68a" tak="#b45309" />
            <Hus x={5.4} z={-8.4} b={1.6} h={1.2} d={1.4} farge="#a8a29e" tak="#57534e" />
            <Hus x={7.2} z={-8.8} b={1.4} h={1.1} d={1.3} farge="#a8a29e" tak="#57534e" />
            <group position={[-1.2, 0, -13]}>
                <mesh position={[0, 1.2, 0]}>
                    <boxGeometry args={[3, 2.4, 2]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
                <mesh position={[0, 1.6, 1.01]}>
                    <planeGeometry args={[0.9, 0.28]} />
                    <meshBasicMaterial color="#dc2626" />
                </mesh>
                <mesh position={[0, 1.6, 1.02]}>
                    <planeGeometry args={[0.28, 0.9]} />
                    <meshBasicMaterial color="#dc2626" />
                </mesh>
            </group>
            {/* En syk i seng foran sykehuset */}
            <group position={[-1.2, 0, -11.2]}>
                <mesh position={[0, 0.35, 0]}>
                    <boxGeometry args={[1.8, 0.3, 0.9]} />
                    <meshStandardMaterial color="#e2e8f0" />
                </mesh>
                <mesh position={[-0.6, 0.62, 0]}>
                    <sphereGeometry args={[0.22, 32, 24]} />
                    <meshStandardMaterial color="#e0b98a" />
                </mesh>
                <mesh position={[0.25, 0.56, 0]}>
                    <boxGeometry args={[1.2, 0.14, 0.86]} />
                    <meshStandardMaterial color="#93c5fd" />
                </mesh>
            </group>

            {FOLK.map((p, i) => (
                <group key={i} position={[p.x, 0, p.z]} rotation={[0, (i % 3) * 0.4, 0]}>
                    <Figur farge={p.farge} skala={0.9} />
                </group>
            ))}

            {/* Du */}
            <group position={[0, 0, 6]} rotation={[0, Math.PI, 0]}>
                <Figur farge="#f8fafc" skala={1.1} />
            </group>
            {/* Regelboka du skriver i: ved deg i «posisjon» */}
            {rolle && (
                <mesh position={[0.6, 1.3, 5.3]} rotation={[-0.5, 0, 0]}>
                    <boxGeometry args={[0.9, 0.08, 0.65]} />
                    <meshStandardMaterial color="#b91c1c" />
                </mesh>
            )}
            {visKake && (
                <group position={[1.2, 0, 4.4]}>
                    <mesh position={[0, 0.5, 0]}>
                        <cylinderGeometry args={[0.7, 0.7, 1, 20]} />
                        <meshStandardMaterial color="#8b5a2b" />
                    </mesh>
                    <group position={[0, 1, 0]} scale={0.6}>
                        <Kakebit x={-0.4} />
                        <Kakebit x={0.4} />
                    </group>
                </group>
            )}

            <Slor
                synlig={slorSynlig}
                tetthet={modus === 'sloret' && beat >= 3 ? 0.32 : 0.6}
                playing={playing}
            />

            {/* Lyskjeglen som leter */}
            <group ref={lys} position={[LYS_RIK[0], 0, LYS_RIK[1]]}>
                <mesh position={[0, 4, 0]}>
                    <coneGeometry args={[1.8, 8, 32, 1, true]} />
                    <meshBasicMaterial
                        ref={lysMat}
                        color="#fff7c2"
                        transparent
                        opacity={0.22}
                        depthWrite={false}
                        side={THREE.DoubleSide}
                    />
                </mesh>
                <mesh ref={ring} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[1.8, 40]} />
                    <meshBasicMaterial
                        color="#fff3a3"
                        transparent
                        opacity={0.55}
                        depthWrite={false}
                    />
                </mesh>
                <pointLight position={[0, 4, 0]} intensity={12} distance={9} color="#fff1b8" />
            </group>
        </>
    );
}

/* ----------------------------- Fotball ----------------------------- */

function Linje({ x, z, b, d }: { x: number; z: number; b: number; d: number }) {
    return (
        <mesh position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[b, d]} />
            <meshBasicMaterial color="#f8fafc" />
        </mesh>
    );
}

function Mal({ x }: { x: number }) {
    return (
        <group position={[x, 0, 0]}>
            <mesh position={[0, 1.2, -1.8]}>
                <boxGeometry args={[0.15, 2.4, 0.15]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 1.2, 1.8]}>
                <boxGeometry args={[0.15, 2.4, 0.15]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 2.4, 0]}>
                <boxGeometry args={[0.15, 0.15, 3.75]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
        </group>
    );
}

const LAG_START: [number, number][] = [
    [3, 0],
    [5.5, -4],
    [5.5, 4],
    [9, -2],
    [9, 2],
];
const LAG_SPREDT: [number, number][] = [
    [2.2, 2.5],
    [7, -6],
    [4, 6.5],
    [11, -3],
    [8.5, 4.5],
];

function Fotball({ beat, playing }: { beat: number; playing: boolean }) {
    const spillere = useRef<(THREE.Group | null)[]>([]);
    const halv = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
    const forste = useRef(true);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        const k = forste.current ? 1 : 1 - Math.exp(-2.5 * dt);
        forste.current = false;
        // Beat 0 viser lagene spredt på banen, så stiller de opp speilvendt likt.
        const oppstilt = beat >= 1;
        spillere.current.forEach((g, i) => {
            if (!g) return;
            const side = i < 5 ? -1 : 1;
            const [x, z] = (oppstilt ? LAG_START : LAG_SPREDT)[i % 5];
            const mx = side * x;
            const mz = oppstilt ? z : side * z;
            g.position.x = THREE.MathUtils.lerp(g.position.x, mx, k);
            g.position.z = THREE.MathUtils.lerp(g.position.z, mz, k);
        });
        halv.current.forEach((m) => {
            if (m) m.opacity = damp(m.opacity, beat >= 3 ? 0.4 : 0, 2.5, dt);
        });
    });
    return (
        <>
            <color attach="background" args={['#a9d1ec']} />
            <fog attach="fog" args={['#a9d1ec', 50, 110]} />
            <ambientLight intensity={0.9} />
            <directionalLight position={[8, 20, 10]} intensity={1.4} />
            <hemisphereLight args={['#e0f2fe', '#3f6212', 0.5]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <planeGeometry args={[80, 60]} />
                <meshStandardMaterial color="#4d7c3a" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[28, 17]} />
                <meshStandardMaterial color="#5fa046" />
            </mesh>
            {/* Like store halvdeler som lyser opp til slutt */}
            {[-7, 7].map((x, i) => (
                <mesh key={x} position={[x, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[13.6, 16.6]} />
                    <meshBasicMaterial
                        ref={(m) => {
                            halv.current[i] = m;
                        }}
                        color={i === 0 ? '#3b82f6' : '#ef4444'}
                        transparent
                        opacity={0}
                        depthWrite={false}
                    />
                </mesh>
            ))}
            <Linje x={0} z={-8.5} b={28} d={0.15} />
            <Linje x={0} z={8.5} b={28} d={0.15} />
            <Linje x={-14} z={0} b={0.15} d={17} />
            <Linje x={14} z={0} b={0.15} d={17} />
            <Linje x={0} z={0} b={0.15} d={17} />
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[2.4, 2.56, 48]} />
                <meshBasicMaterial color="#f8fafc" />
            </mesh>
            <Mal x={-14} />
            <Mal x={14} />
            {Array.from({ length: 10 }, (_, i) => {
                const side = i < 5 ? -1 : 1;
                const [x, z] = LAG_SPREDT[i % 5];
                return (
                    <group
                        key={i}
                        ref={(g) => {
                            spillere.current[i] = g;
                        }}
                        position={[side * x, 0, side * z]}
                    >
                        <Figur farge={side < 0 ? '#2563eb' : '#dc2626'} />
                    </group>
                );
            })}
            {/* Dommeren med regelboka */}
            <group position={[0, 0, 1.2]}>
                <Figur farge="#111827" />
                {beat >= 2 && (
                    <mesh position={[0.45, 1.25, 0.25]} rotation={[0, 0, 0.2]}>
                        <boxGeometry args={[0.5, 0.65, 0.12]} />
                        <meshStandardMaterial
                            color="#facc15"
                            emissive="#a16207"
                            emissiveIntensity={0.4}
                        />
                    </mesh>
                )}
            </group>
            <mesh position={[0.6, 0.22, -0.6]}>
                <sphereGeometry args={[0.22, 32, 24]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
        </>
    );
}

/* ----------------------------- Kamera og ramme ----------------------------- */

function Kamera({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const forste = useRef(true);
    const sist = useRef(beat);
    const tid = useRef(0);
    const se = useRef(new THREE.Vector3());
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (sist.current !== beat) {
            sist.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const m = kameraFor(modus, beat, tid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return null;
}

const MERKER: Record<Modus, string[][]> = {
    kaka: [
        ['Det siste kakestykket'],
        ['Den blå deler kaka'],
        ['Den rosa velger stykke først'],
        ['Delt helt likt'],
        ['Den blå: Hvilket stykke blir mitt?'],
    ],
    sloret: [
        ['Du skal lage reglene', 'for et nytt samfunn'],
        ['Uvitenhetens slør'],
        ['Hvem blir du?'],
        ['Gutt eller jente?', 'Rik eller fattig?', 'Frisk eller syk?'],
        ['De fleste,', 'eller en liten minoritet?'],
    ],
    posisjon: [
        ['Den opprinnelige posisjonen'],
        ['Regler bare for deg selv?', 'Ikke når du ikke vet hvem du blir'],
        ['Hva om du havner her?'],
        ['Tenk på alle'],
        ['Samme triks som med kaka'],
    ],
    fotball: [
        ['Rettferdighet som rimelighet'],
        ['Rimelig utgangspunkt for alle'],
        ['Samme regler for begge lag'],
        ['Reglene valgt uten juks på forhånd'],
    ],
};

export function RettferdighetVerden({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'kaka';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = MERKER[modus];
    const merker = liste[Math.min(beat, liste.length - 1)];
    const rad = modus === 'sloret' && beat === 3;
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [6, 4, 7] }}
                gl={{ antialias: true }}
            >
                <Kamera modus={modus} beat={beat} playing={playing} />
                {modus === 'kaka' && <Kaka beat={beat} playing={playing} />}
                {(modus === 'sloret' || modus === 'posisjon') && (
                    <Samfunn modus={modus} beat={beat} playing={playing} />
                )}
                {modus === 'fotball' && <Fotball beat={beat} playing={playing} />}
            </Canvas>
            <div
                className={`absolute top-[6%] left-0 right-0 flex ${rad ? 'flex-row justify-center gap-4' : 'flex-col items-center gap-2'} pointer-events-none`}
            >
                <AnimatePresence mode="popLayout">
                    {merker.map((m, i) => (
                        <motion.div
                            key={`${modus}-${beat}-${i}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: rad ? i * 1.4 : i * 0.5 }}
                            className="px-5 py-2 rounded-2xl font-display font-bold text-3xl shadow-xl whitespace-nowrap bg-white/90 text-slate-900"
                        >
                            {m}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
