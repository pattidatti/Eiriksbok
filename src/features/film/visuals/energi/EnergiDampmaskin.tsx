import { useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { frø, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * En dampmaskin med vippebjelke, sett fra siden i 3D: kjelen med ilden, sylinderen,
 * bjelken som vipper og pumpestanga ned i sjakta. Fra beat 2 kommer Watts kondensator,
 * et eget rom der dampen kjøles ned. Beat 3 viser dampen per slag før og etter.
 */

const PIVOT = v(2.5, 7.2, 0);
const SYL = v(-1.6, 0, 0);
const KJELE = v(-5.6, 0, 0);
const KOND = v(-1.6, 0, 3.2);
const SJAKT = v(6.6, 0, 0);
const HALV = 4.1;

const mat = {
    stein: new THREE.MeshStandardMaterial({ color: '#a39a8c', roughness: 1, flatShading: true }),
    tegl: new THREE.MeshStandardMaterial({ color: '#a4482f', roughness: 0.9 }),
    jern: new THREE.MeshStandardMaterial({ color: '#4b5563', metalness: 0.5, roughness: 0.45 }),
    messing: new THREE.MeshStandardMaterial({ color: '#b08d3c', metalness: 0.5, roughness: 0.4 }),
    tre: new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.9 }),
    glod: new THREE.MeshStandardMaterial({
        color: '#f97316',
        emissive: '#ea580c',
        emissiveIntensity: 1.4,
    }),
    kald: new THREE.MeshStandardMaterial({
        color: '#2563eb',
        emissive: '#1d4ed8',
        emissiveIntensity: 0.35,
        roughness: 0.4,
    }),
    vann: new THREE.MeshStandardMaterial({
        color: '#7fb3d5',
        emissive: '#2d6a92',
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.75,
    }),
    kull: new THREE.MeshStandardMaterial({ color: '#1f1f22', roughness: 0.7, flatShading: true }),
    hull: new THREE.MeshStandardMaterial({ color: '#2a2420', roughness: 1 }),
};

function Damp({
    pos,
    mengde,
    playing,
}: {
    pos: [number, number, number];
    mengde: number;
    playing: boolean;
}) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    useFrame((_, dt) => {
        tid.current += playing ? Math.min(dt, 0.05) : 0;
        refs.current.forEach((m, i) => {
            if (!m) return;
            const f = (tid.current * 0.35 + i / 6) % 1;
            m.position.set(Math.sin(i * 2.1) * 0.6 * f, f * 4, Math.cos(i * 1.7) * 0.4 * f);
            const s = (0.35 + f * 0.9) * mengde;
            m.scale.set(s, s, s);
            (m.material as THREE.MeshStandardMaterial).opacity = 0.85 * (1 - f);
        });
    });
    return (
        <group position={pos}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                >
                    <sphereGeometry args={[1, 12, 10]} />
                    <meshStandardMaterial
                        color="#ffffff"
                        transparent
                        opacity={0.7}
                        depthWrite={false}
                    />
                </mesh>
            ))}
        </group>
    );
}

/** Bjelken som vipper, med stempelstanga og pumpestanga. */
function Bjelke({ playing }: { playing: boolean }) {
    const bjelke = useRef<THREE.Group>(null);
    const venstre = useRef<THREE.Mesh>(null);
    const hoyre = useRef<THREE.Mesh>(null);
    const tid = useRef(0);
    useFrame((_, dt) => {
        tid.current += playing ? Math.min(dt, 0.05) : 0;
        const a = Math.sin(tid.current * 1.6) * 0.16;
        if (bjelke.current) bjelke.current.rotation.z = a;
        // Endene av bjelken går opp og ned; stengene henger loddrett fra dem.
        const yV = PIVOT.y - Math.sin(a) * HALV;
        const yH = PIVOT.y + Math.sin(a) * HALV;
        if (venstre.current) {
            const topp = yV;
            const bunn = 3.2;
            venstre.current.position.set(SYL.x, (topp + bunn) / 2, 0);
            venstre.current.scale.set(1, topp - bunn, 1);
        }
        if (hoyre.current) {
            const topp = yH;
            const bunn = 0.2;
            hoyre.current.position.set(SJAKT.x, (topp + bunn) / 2, 0);
            hoyre.current.scale.set(1, topp - bunn, 1);
        }
    });
    return (
        <>
            <group ref={bjelke} position={PIVOT.toArray()}>
                <mesh material={mat.tre}>
                    <boxGeometry args={[HALV * 2 + 0.8, 0.55, 0.6]} />
                </mesh>
                {[-1, 1].map((s) => (
                    <mesh key={s} material={mat.jern} position={[s * HALV, 0, 0]}>
                        <boxGeometry args={[0.5, 0.8, 0.75]} />
                    </mesh>
                ))}
            </group>
            <mesh ref={venstre} material={mat.jern}>
                <cylinderGeometry args={[0.1, 0.1, 1, 8]} />
            </mesh>
            <mesh ref={hoyre} material={mat.jern}>
                <cylinderGeometry args={[0.12, 0.12, 1, 8]} />
            </mesh>
        </>
    );
}

function Maskin({ beat, playing }: { beat: number; playing: boolean }) {
    const kondensator = beat >= 2;
    return (
        <>
            {/* Murveggen bjelken hviler på */}
            <mesh material={mat.stein} position={[PIVOT.x, PIVOT.y / 2 - 0.2, -0.6]}>
                <boxGeometry args={[1.6, PIVOT.y - 0.4, 1.2]} />
            </mesh>
            <Bjelke playing={playing} />

            {/* Sylinderen */}
            <mesh material={mat.messing} position={[SYL.x, 2.2, 0]}>
                <cylinderGeometry args={[0.95, 0.95, 2.4, 20]} />
            </mesh>
            <mesh material={mat.stein} position={[SYL.x, 0.5, 0]}>
                <boxGeometry args={[2.4, 1, 2.4]} />
            </mesh>

            {/* Kjelen over ilden */}
            <mesh material={mat.tegl} position={[KJELE.x, 0.8, 0]}>
                <boxGeometry args={[3.2, 1.6, 2.8]} />
            </mesh>
            <mesh material={mat.glod} position={[KJELE.x, 0.6, 1.42]}>
                <planeGeometry args={[1.4, 0.8]} />
            </mesh>
            <mesh material={mat.jern} position={[KJELE.x, 2.3, 0]} scale={[1, 0.8, 1]}>
                <sphereGeometry args={[1.45, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <mesh material={mat.jern} position={[KJELE.x, 1.75, 0]}>
                <cylinderGeometry args={[1.45, 1.45, 1.1, 24]} />
            </mesh>
            {/* Damprør fra kjelen til sylinderen */}
            <mesh
                material={mat.jern}
                position={[(KJELE.x + SYL.x) / 2, 2.9, 0]}
                rotation={[0, 0, Math.PI / 2]}
            >
                <cylinderGeometry args={[0.16, 0.16, SYL.x - KJELE.x, 8]} />
            </mesh>

            {/* Kullhaugen ved kjelen */}
            {Array.from({ length: 12 }, (_, i) => (
                <mesh
                    key={i}
                    material={mat.kull}
                    position={[
                        KJELE.x - 0.4 + (frø(i) - 0.5) * 2.2,
                        0.3 + (i % 3) * 0.22,
                        2.6 + (frø(i + 7) - 0.5) * 1.4,
                    ]}
                >
                    <dodecahedronGeometry args={[0.35, 0]} />
                </mesh>
            ))}

            {/* Sjakta pumpestanga går ned i */}
            <mesh material={mat.hull} position={[SJAKT.x, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.9, 20]} />
            </mesh>
            <mesh material={mat.stein} position={[SJAKT.x, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.95, 0.18, 8, 20]} />
            </mesh>

            {kondensator && (
                <>
                    <mesh material={mat.vann} position={[KOND.x, 0.8, KOND.z]}>
                        <boxGeometry args={[2, 1.6, 2]} />
                    </mesh>
                    <mesh material={mat.kald} position={[KOND.x, 1.1, KOND.z]}>
                        <cylinderGeometry args={[0.5, 0.5, 1.6, 16]} />
                    </mesh>
                    <mesh
                        material={mat.jern}
                        position={[KOND.x, 1.2, (KOND.z + 0.9) / 2]}
                        rotation={[Math.PI / 2, 0, 0]}
                    >
                        <cylinderGeometry args={[0.13, 0.13, KOND.z - 0.9, 8]} />
                    </mesh>
                </>
            )}

            <Damp
                pos={[SYL.x, 3.6, 0]}
                mengde={beat >= 3 ? 0.55 : beat === 2 ? 0.75 : 1}
                playing={playing}
            />
        </>
    );
}

function Skilt({
    children,
    tone = 'lys',
}: {
    children: ReactNode;
    tone?: 'lys' | 'bla' | 'oransje';
}) {
    const stil =
        tone === 'bla'
            ? { background: '#1d4ed8', color: '#ffffff' }
            : tone === 'oransje'
              ? { background: '#c2410c', color: '#ffffff' }
              : { background: 'rgba(255,255,255,0.95)', color: '#0f172a' };
    return (
        <div
            className="px-4 py-1.5 rounded-xl shadow-lg font-bold text-2xl whitespace-nowrap"
            style={{ ...stil, pointerEvents: 'none' }}
        >
            {children}
        </div>
    );
}

function Lapp({
    pos,
    children,
    tone,
}: {
    pos: [number, number, number];
    children: ReactNode;
    tone?: 'lys' | 'bla' | 'oransje';
}) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <Skilt tone={tone}>{children}</Skilt>
        </Html>
    );
}

function kameraFor(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(9 - rolig(t) * 0.2, 6.5, 19), se: v(0.6, 3.6, 0) };
        case 1:
            return { pos: v(-1, 4.6, 12.5), se: v(-3.4, 2.2, 0) };
        case 2:
            return { pos: v(-6.5, 5.5, 11), se: v(-1.6, 1.4, 1.8) };
        case 3:
            return { pos: v(-2, 6, 18), se: v(-8.5, 3.4, 0) };
        default:
            return { pos: v(11, 7, 19), se: v(0.4, 3.6, 0) };
    }
}

const OVERSKRIFTER = [
    'Newcomen, 1712',
    'Damp gir bevegelse',
    'Watt, 1769: kondensatoren',
    'Mindre enn halvparten så mye damp',
    'Kull gir bevegelse, ikke bare varme',
];

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(kameraFor, beat, playing);
    return (
        <>
            <color attach="background" args={['#e9e2d4']} />
            <fog attach="fog" args={['#e9e2d4', 30, 80]} />
            <ambientLight intensity={0.7} />
            <directionalLight position={[10, 20, 14]} intensity={1.2} color="#fff4e2" />
            <hemisphereLight args={['#fffaf0', '#8a7a62', 1.5]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[120, 120]} />
                <meshStandardMaterial color="#d2c2a6" roughness={1} />
            </mesh>
            <mesh material={mat.stein} position={[0, 6, -4]}>
                <boxGeometry args={[30, 12, 0.6]} />
            </mesh>
            <Maskin beat={beat} playing={playing} />

            {beat === 0 && (
                <Lapp pos={[1, -0.3, 3.4]}>Den første dampmaskinen som virket i praksis</Lapp>
            )}
            {beat === 1 && (
                <>
                    <Lapp pos={[SYL.x - 0.3, 4.6, 0.8]}>Damp</Lapp>
                </>
            )}
            {beat === 2 && (
                <Lapp pos={[KOND.x, 2.6, KOND.z + 0.6]} tone="bla">
                    Kondensator: dampen kjøles ned
                </Lapp>
            )}
            {beat === 4 && (
                <>
                    <Lapp pos={[KJELE.x - 0.4, 1.6, 3]}>Kull</Lapp>
                    <Lapp pos={[SJAKT.x, 3.2, 1.4]} tone="oransje">
                        Bevegelse
                    </Lapp>
                </>
            )}
        </>
    );
}

/** Dampen per slag, før og etter kondensatoren. Ingen tall: bare «mindre enn halvparten». */
function DampKort() {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute"
            style={{ left: '3%', top: '22%', width: '38%' }}
        >
            <div
                className="rounded-2xl shadow-xl px-5 py-4"
                style={{ background: 'rgba(255,255,255,0.96)' }}
            >
                <div className="font-bold text-3xl text-slate-900 mb-3">
                    Damp som maskinen bruker
                </div>
                {[
                    { navn: 'Før Watt', bredde: 100, farge: '#94a3b8' },
                    { navn: 'Med kondensator', bredde: 44, farge: '#2563eb' },
                ].map((r, i) => (
                    <div key={r.navn} className="mb-3">
                        <div className="text-2xl font-semibold" style={{ color: '#334155' }}>
                            {r.navn}
                        </div>
                        <div className="rounded-lg" style={{ height: 30, background: '#f1f5f9' }}>
                            <motion.div
                                initial={{ width: '0%' }}
                                animate={{ width: `${r.bredde}%` }}
                                transition={{ duration: 1.1, delay: 0.3 + i * 0.6 }}
                                className="rounded-lg"
                                style={{ height: 30, background: r.farge }}
                            />
                        </div>
                    </div>
                ))}
                <div className="text-2xl font-bold" style={{ color: '#1d4ed8' }}>
                    Mindre enn halvparten
                </div>
            </div>
        </motion.div>
    );
}

export function EnergiDampmaskin({ beat, playing }: VisualProps) {
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const overskrift = OVERSKRIFTER[Math.min(beat, OVERSKRIFTER.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [9, 6.5, 19] }}
            >
                <Scene beat={beat} playing={playing} />
            </Canvas>
            {beat === 3 && <DampKort />}
            <AnimatePresence mode="wait">
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none"
                >
                    <div className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl whitespace-nowrap">
                        {overskrift}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
