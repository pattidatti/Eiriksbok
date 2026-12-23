import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, halvmaneForm, trekantForm, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Bussen i 3D. «bussen»: åpningen, skaut, kors i kjede og turban. «klaer»: kameraet går fra
 * sete til sete (hijab, kippa, turban, nonnedrakt). «gata»: bussen kjører forbi kirke, moské
 * og synagoge. «fellesskap»: tegnene lyser opp, og to med samme tegn får en lysbue mellom seg.
 * Bussen har ikke tak inni, så kameraet ser ned i den som i et dukkehus.
 */

type Modus = 'bussen' | 'klaer' | 'gata' | 'fellesskap';
type Plagg = 'hijab' | 'kors' | 'turban' | 'kippa' | 'nonne' | 'ingen';

interface Person {
    id: string;
    x: number;
    z: number;
    star?: boolean;
    plagg: Plagg;
    kropp: string;
    hud: string;
}

const FOLK: Person[] = [
    { id: 'jente', x: 1.5, z: -1.25, plagg: 'hijab', kropp: '#f59e0b', hud: '#c68e6a' },
    { id: 'gutt', x: 1.5, z: -0.7, plagg: 'kors', kropp: '#2563eb', hud: '#f1c9a5' },
    {
        id: 'turban',
        x: 4.6,
        z: 0.05,
        star: true,
        plagg: 'turban',
        kropp: '#334155',
        hud: '#a9765a',
    },
    { id: 'kippa', x: -2.5, z: 0.7, plagg: 'kippa', kropp: '#0f766e', hud: '#efc6a3' },
    { id: 'nonne', x: -0.5, z: -1.25, plagg: 'nonne', kropp: '#1f2937', hud: '#f3d2b6' },
    { id: 'kvinne', x: -2.5, z: -1.25, plagg: 'kors', kropp: '#be185d', hud: '#e8b896' },
    { id: 'p1', x: -0.5, z: 0.7, plagg: 'ingen', kropp: '#65a30d', hud: '#d9a37c' },
    { id: 'p2', x: -4.5, z: -0.7, plagg: 'ingen', kropp: '#7c3aed', hud: '#f1c9a5' },
    { id: 'p3', x: 3.5, z: 1.25, plagg: 'ingen', kropp: '#0891b2', hud: '#8d5a3f' },
];

const RADER = [3.5, 1.5, -0.5, -2.5, -4.5];
const SETER_Z = [-1.25, -0.7, 0.7, 1.25];

/** Hvor symbolet på hver person sitter (til lysringene). */
function symbolPunkt(p: Person): [number, number, number] {
    const hode = p.star ? 1.72 : 1.35;
    if (p.plagg === 'kors') return [p.x + 0.2, p.star ? 1.4 : 1.02, p.z];
    if (p.plagg === 'kippa' || p.plagg === 'turban') return [p.x, hode + 0.12, p.z];
    return [p.x, hode, p.z];
}

interface Kamera {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

const GATA = { kirke: 12, moske: 32, synagoge: 52 };

function bussX(beat: number, t: number) {
    const start = [-8, 4, 24, 44, 62][Math.min(beat, 4)];
    return start + Math.min(t, 14) * (beat === 0 ? 1.4 : 0.7);
}

function kameraFor(modus: Modus, beat: number, t: number): Kamera {
    if (modus === 'bussen') {
        switch (beat) {
            case 0:
                return { pos: v(2.8 - rolig(t) * 0.02, 1.6, -0.25), se: v(1.5, 1.3, -1.2) };
            case 1:
                return { pos: v(2.6, 1.35, 0.25), se: v(1.5, 1.05, -0.75) };
            case 2:
                return { pos: v(5.9, 1.9, 1.15), se: v(4.6, 1.7, 0.05) };
            case 3:
                return { pos: v(-2.8 + rolig(t) * 0.05, 4.3, 4.9), se: v(2.6, 1.0, -0.5) };
            default:
                return { pos: v(-7 - rolig(t) * 0.1, 6.2, 7.5), se: v(0.5, 0.6, -0.2) };
        }
    }
    if (modus === 'klaer') {
        switch (beat) {
            case 0:
                return { pos: v(8.2, 4.4, 4.4), se: v(-0.5, 0.9, -0.3) };
            case 1:
                return { pos: v(2.6, 1.55, -0.35), se: v(1.5, 1.33, -1.22) };
            case 2:
                return { pos: v(-1.35, 1.8, 0.85), se: v(-2.5, 1.35, 0.7) };
            case 3:
                return { pos: v(5.85, 1.95, 1.1), se: v(4.6, 1.85, 0.05) };
            case 4:
                return { pos: v(0.65, 1.55, -0.3), se: v(-0.5, 1.28, -1.2) };
            default:
                return { pos: v(-8.5, 5.2, 4.6), se: v(1.2, 0.8, -0.2) };
        }
    }
    if (modus === 'fellesskap') {
        switch (beat) {
            case 0:
                return { pos: v(2.45, 1.95, 0.35), se: v(1.5, 1.32, -1.22) };
            case 1:
                return { pos: v(0.6, 7.2, 6.2), se: v(0.6, 0.7, -0.3) };
            default:
                return { pos: v(-0.4, 3.3, 3.9), se: v(-0.4, 1.0, -0.95) };
        }
    }
    // gata
    const bx = bussX(beat, t);
    switch (beat) {
        case 0:
            return { pos: v(bx - 11, 5, 17), se: v(bx + 8, 3, -6) };
        case 1:
            return { pos: v(GATA.kirke - 3, 4.5, 19), se: v(GATA.kirke, 6.8, -10) };
        case 2:
            return { pos: v(GATA.moske + 2, 5.5, 19), se: v(GATA.moske + 4, 6, -10) };
        case 3:
            return { pos: v(GATA.synagoge + 2, 6, 19), se: v(GATA.synagoge + 4, 6.5, -10) };
        default:
            return { pos: v(32, 24, 44), se: v(32, 3, -8) };
    }
}

function KameraRigg({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const m = kameraFor(modus, beat, beatTid.current);
        // Gata følger bussen: samme tidsfunksjon, så kameraet aldri mister den.
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return null;
}

/* ---------- Menneskene ---------- */

function Plaggdel({ p, hode }: { p: Person; hode: number }) {
    if (p.plagg === 'hijab') {
        return (
            <group position={[0, hode, 0]}>
                {/* Åpning mot ansiktet (+x): phi = PI er +x. */}
                <mesh>
                    <sphereGeometry
                        args={[0.19, 32, 24, Math.PI + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.8]}
                    />
                    <meshStandardMaterial color="#0f766e" side={THREE.DoubleSide} roughness={0.8} />
                </mesh>
                <mesh position={[0, -0.2, 0]}>
                    <cylinderGeometry args={[0.15, 0.27, 0.22, 24]} />
                    <meshStandardMaterial color="#0f766e" roughness={0.8} />
                </mesh>
            </group>
        );
    }
    if (p.plagg === 'kippa') {
        return (
            <mesh position={[-0.03, hode + 0.07, 0]}>
                <sphereGeometry args={[0.168, 32, 12, 0, Math.PI * 2, 0, 0.55]} />
                <meshStandardMaterial color="#38bdf8" side={THREE.DoubleSide} />
            </mesh>
        );
    }
    if (p.plagg === 'turban') {
        return (
            <group position={[0, hode, 0]}>
                <mesh position={[-0.01, 0.09, 0]} scale={[1, 0.78, 1]}>
                    <sphereGeometry args={[0.2, 32, 24]} />
                    <meshStandardMaterial color="#ea580c" roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.175, 0.035, 12, 32]} />
                    <meshStandardMaterial color="#c2410c" roughness={0.7} />
                </mesh>
                {/* Skjegg */}
                <mesh position={[0.08, -0.11, 0]} scale={[0.8, 1, 1.1]}>
                    <sphereGeometry args={[0.1, 24, 16]} />
                    <meshStandardMaterial color="#1c1917" roughness={0.9} />
                </mesh>
            </group>
        );
    }
    if (p.plagg === 'nonne') {
        return (
            <group position={[0, hode, 0]}>
                <mesh>
                    <sphereGeometry
                        args={[0.178, 32, 24, Math.PI + 0.9, Math.PI * 2 - 1.8, 0, Math.PI * 0.85]}
                    />
                    <meshStandardMaterial color="#f8fafc" side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[-0.02, 0.01, 0]}>
                    <sphereGeometry
                        args={[0.2, 32, 24, Math.PI + 1.3, Math.PI * 2 - 2.6, 0, Math.PI * 0.62]}
                    />
                    <meshStandardMaterial color="#111827" side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[-0.12, -0.2, 0]}>
                    <boxGeometry args={[0.1, 0.4, 0.36]} />
                    <meshStandardMaterial color="#111827" />
                </mesh>
            </group>
        );
    }
    if (p.plagg === 'kors') {
        const y = p.star ? 1.4 : 1.02;
        return (
            <group>
                <mesh position={[0.02, hode - 0.2, 0]} rotation={[Math.PI / 2, 0.35, 0]}>
                    <torusGeometry args={[0.12, 0.008, 8, 32]} />
                    <meshStandardMaterial color="#e5e7eb" metalness={0.8} roughness={0.25} />
                </mesh>
                <group position={[0.205, y, 0]}>
                    <mesh>
                        <boxGeometry args={[0.03, 0.15, 0.03]} />
                        <meshStandardMaterial
                            color="#f1f5f9"
                            emissive="#94a3b8"
                            emissiveIntensity={0.6}
                            metalness={0.8}
                            roughness={0.2}
                        />
                    </mesh>
                    <mesh position={[0, 0.018, 0]}>
                        <boxGeometry args={[0.03, 0.03, 0.1]} />
                        <meshStandardMaterial
                            color="#f1f5f9"
                            emissive="#94a3b8"
                            emissiveIntensity={0.6}
                            metalness={0.8}
                            roughness={0.2}
                        />
                    </mesh>
                </group>
            </group>
        );
    }
    return null;
}

function Menneske({ p }: { p: Person }) {
    const hode = p.star ? 1.72 : 1.35;
    const kroppY = p.star ? 1.25 : 0.88;
    const kroppFarge = p.plagg === 'nonne' ? '#111827' : p.kropp;
    return (
        <group position={[p.x, 0, p.z]}>
            {/* Kropp */}
            <mesh position={[-0.04, kroppY, 0]}>
                <capsuleGeometry args={[0.19, p.star ? 0.5 : 0.32, 8, 16]} />
                <meshStandardMaterial color={kroppFarge} roughness={0.8} />
            </mesh>
            {p.star ? (
                <>
                    <mesh position={[0, 0.48, 0.09]}>
                        <boxGeometry args={[0.15, 0.95, 0.13]} />
                        <meshStandardMaterial color="#1e293b" />
                    </mesh>
                    <mesh position={[0, 0.48, -0.09]}>
                        <boxGeometry args={[0.15, 0.95, 0.13]} />
                        <meshStandardMaterial color="#1e293b" />
                    </mesh>
                    {/* Armen opp mot stanga */}
                    <mesh position={[0.02, 1.75, 0.2]} rotation={[0.25, 0, 0]}>
                        <capsuleGeometry args={[0.055, 0.45, 6, 10]} />
                        <meshStandardMaterial color={kroppFarge} />
                    </mesh>
                </>
            ) : (
                <>
                    <mesh position={[0.2, 0.55, 0]}>
                        <boxGeometry args={[0.45, 0.14, 0.32]} />
                        <meshStandardMaterial color={p.plagg === 'nonne' ? '#111827' : '#334155'} />
                    </mesh>
                    <mesh position={[0.42, 0.28, 0]}>
                        <boxGeometry args={[0.13, 0.5, 0.3]} />
                        <meshStandardMaterial color={p.plagg === 'nonne' ? '#111827' : '#334155'} />
                    </mesh>
                </>
            )}
            {/* Hode */}
            <mesh position={[0, hode, 0]}>
                <sphereGeometry args={[0.16, 32, 24]} />
                <meshStandardMaterial color={p.hud} roughness={0.7} />
            </mesh>
            {/* Øyne, så eleven ser hvor ansiktet er */}
            {[-0.055, 0.055].map((z) => (
                <mesh key={z} position={[0.148, hode + 0.02, z]}>
                    <sphereGeometry args={[0.018, 12, 8]} />
                    <meshBasicMaterial color="#1f2937" />
                </mesh>
            ))}
            {p.plagg !== 'hijab' && p.plagg !== 'nonne' && p.plagg !== 'turban' && (
                <mesh position={[-0.02, hode + 0.04, 0]}>
                    <sphereGeometry args={[0.165, 32, 12, 0, Math.PI * 2, 0, 0.9]} />
                    <meshStandardMaterial color={p.id === 'kvinne' ? '#78350f' : '#292524'} />
                </mesh>
            )}
            <Plaggdel p={p} hode={hode} />
        </group>
    );
}

/* ---------- Bussen inni ---------- */

function Seter() {
    const pute = useRef<THREE.InstancedMesh>(null);
    const rygg = useRef<THREE.InstancedMesh>(null);
    const plasser = useMemo(() => RADER.flatMap((x) => SETER_Z.map((z) => [x, z] as const)), []);
    useEffect(() => {
        const m = new THREE.Matrix4();
        plasser.forEach(([x, z], i) => {
            m.makeTranslation(x, 0.45, z);
            pute.current?.setMatrixAt(i, m);
            m.makeTranslation(x - 0.27, 0.85, z);
            rygg.current?.setMatrixAt(i, m);
        });
        if (pute.current) pute.current.instanceMatrix.needsUpdate = true;
        if (rygg.current) rygg.current.instanceMatrix.needsUpdate = true;
    }, [plasser]);
    return (
        <>
            <instancedMesh
                ref={pute}
                args={[undefined, undefined, plasser.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[0.5, 0.12, 0.5]} />
                <meshStandardMaterial color="#1d4ed8" />
            </instancedMesh>
            <instancedMesh
                ref={rygg}
                args={[undefined, undefined, plasser.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[0.08, 0.72, 0.5]} />
                <meshStandardMaterial color="#1e40af" />
            </instancedMesh>
        </>
    );
}

function BussInni() {
    return (
        <group>
            <mesh position={[0, -0.05, 0]}>
                <boxGeometry args={[12.6, 0.1, 3.3]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            {/* Bakre langvegg med vinduer */}
            <mesh position={[0, 0.48, -1.62]}>
                <boxGeometry args={[12.6, 0.96, 0.08]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh position={[0, 1.45, -1.63]}>
                <boxGeometry args={[12.6, 0.98, 0.02]} />
                <meshStandardMaterial color="#bae6fd" transparent opacity={0.45} />
            </mesh>
            <mesh position={[0, 2.0, -1.62]}>
                <boxGeometry args={[12.6, 0.14, 0.1]} />
                <meshStandardMaterial color="#b91c1c" />
            </mesh>
            {[-6, -3, 0, 3, 6].map((x) => (
                <mesh key={x} position={[x, 1.45, -1.6]}>
                    <boxGeometry args={[0.1, 0.98, 0.1]} />
                    <meshStandardMaterial color="#b91c1c" />
                </mesh>
            ))}
            {/* Nære vegg: bare den lave delen, så kameraet ser inn */}
            <mesh position={[0, 0.45, 1.62]}>
                <boxGeometry args={[12.6, 0.9, 0.08]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            {/* Endeveggene */}
            <mesh position={[-6.28, 1.0, 0]}>
                <boxGeometry args={[0.08, 2.1, 3.3]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh position={[6.28, 0.5, 0]}>
                <boxGeometry args={[0.08, 1.0, 3.3]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            {/* Stenger */}
            {[5.2, 2.5, -1.5].map((x) => (
                <mesh key={x} position={[x, 1.05, 0.38]}>
                    <cylinderGeometry args={[0.03, 0.03, 2.1, 10]} />
                    <meshStandardMaterial color="#facc15" />
                </mesh>
            ))}
            <Seter />
            {FOLK.map((p) => (
                <Menneske key={p.id} p={p} />
            ))}
        </group>
    );
}

/* ---------- Lysringer (fellesskap) ---------- */

function Lysring({ pos, synlig }: { pos: [number, number, number]; synlig: boolean }) {
    const ref = useRef<THREE.Mesh>(null);
    const mat = useRef<THREE.MeshBasicMaterial>(null);
    useFrame((_, dt) => {
        if (!ref.current || !mat.current) return;
        const mal = synlig ? 1 : 0.2;
        const s = damp(ref.current.scale.x, mal, 3, Math.min(dt, 0.05));
        ref.current.scale.setScalar(s);
        mat.current.opacity = damp(mat.current.opacity, synlig ? 0.38 : 0, 3, Math.min(dt, 0.05));
        ref.current.visible = mat.current.opacity > 0.01;
    });
    return (
        <mesh ref={ref} position={pos} scale={0.2}>
            <sphereGeometry args={[0.3, 24, 16]} />
            <meshBasicMaterial
                ref={mat}
                color="#fde047"
                transparent
                opacity={0}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </mesh>
    );
}

function Lysbue({ synlig }: { synlig: boolean }) {
    const gutt = FOLK.find((p) => p.id === 'gutt')!;
    const kvinne = FOLK.find((p) => p.id === 'kvinne')!;
    const geo = useMemo(() => {
        const a = new THREE.Vector3(...symbolPunkt(gutt));
        const b = new THREE.Vector3(...symbolPunkt(kvinne));
        const c = new THREE.Vector3((a.x + b.x) / 2, 2.6, (a.z + b.z) / 2 + 0.2);
        return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, b), 48, 0.03, 8);
    }, [gutt, kvinne]);
    const mat = useRef<THREE.MeshBasicMaterial>(null);
    useFrame((_, dt) => {
        if (!mat.current) return;
        mat.current.opacity = damp(mat.current.opacity, synlig ? 0.95 : 0, 3, Math.min(dt, 0.05));
    });
    return (
        <mesh geometry={geo}>
            <meshBasicMaterial ref={mat} color="#facc15" transparent opacity={synlig ? 0.95 : 0} />
        </mesh>
    );
}

/* ---------- Gata ---------- */

function Kirke({ x }: { x: number }) {
    const tak = useMemo(() => {
        const s = new THREE.Shape();
        s.moveTo(-3.4, 0);
        s.lineTo(3.4, 0);
        s.lineTo(0, 3);
        s.closePath();
        return s;
    }, []);
    return (
        <group position={[x, 0, -14]}>
            <mesh position={[0, 2.5, 0]}>
                <boxGeometry args={[6, 5, 9]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 5, -4.7]}>
                <extrudeGeometry args={[tak, { depth: 9.4, bevelEnabled: false }]} />
                <meshStandardMaterial color="#9f1239" />
            </mesh>
            <mesh position={[0, 4.5, 5.6]}>
                <boxGeometry args={[2.4, 9, 2.4]} />
                <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[0, 10.75, 5.6]}>
                <coneGeometry args={[1.6, 3.5, 4]} />
                <meshStandardMaterial color="#9f1239" />
            </mesh>
            <group position={[0, 13.4, 5.6]}>
                <mesh>
                    <boxGeometry args={[0.28, 1.8, 0.28]} />
                    <meshStandardMaterial
                        color="#fbbf24"
                        emissive="#b45309"
                        emissiveIntensity={0.5}
                    />
                </mesh>
                <mesh position={[0, 0.3, 0]}>
                    <boxGeometry args={[1.1, 0.28, 0.28]} />
                    <meshStandardMaterial
                        color="#fbbf24"
                        emissive="#b45309"
                        emissiveIntensity={0.5}
                    />
                </mesh>
            </group>
            <mesh position={[0, 1.2, 6.82]}>
                <boxGeometry args={[1, 2.2, 0.05]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
        </group>
    );
}

function Moske({ x }: { x: number }) {
    const mane = useMemo(() => halvmaneForm(0.75), []);
    return (
        <group position={[x, 0, -14]}>
            <mesh position={[0, 2, 0]}>
                <boxGeometry args={[8, 4, 7]} />
                <meshStandardMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[0, 4, 0]}>
                <sphereGeometry args={[2.7, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#0d9488" />
            </mesh>
            <mesh position={[0, 7.2, 0]}>
                <cylinderGeometry args={[0.08, 0.08, 1.2, 8]} />
                <meshStandardMaterial color="#fbbf24" />
            </mesh>
            {/* Halvmånen åpner seg oppover, med forsiden mot gata */}
            <mesh position={[0, 8.45, 0]} rotation={[0, 0, Math.PI / 2]}>
                <extrudeGeometry args={[mane, { depth: 0.18, bevelEnabled: false }]} />
                <meshStandardMaterial
                    color="#fbbf24"
                    emissive="#b45309"
                    emissiveIntensity={0.5}
                    side={THREE.DoubleSide}
                />
            </mesh>
            <mesh position={[5.4, 5.5, 2]}>
                <cylinderGeometry args={[0.6, 0.7, 11, 16]} />
                <meshStandardMaterial color="#fef9c3" />
            </mesh>
            <mesh position={[5.4, 8.6, 2]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.8, 0.12, 8, 24]} />
                <meshStandardMaterial color="#0d9488" />
            </mesh>
            <mesh position={[5.4, 11.8, 2]}>
                <coneGeometry args={[0.7, 1.6, 16]} />
                <meshStandardMaterial color="#0d9488" />
            </mesh>
            <mesh position={[0, 1.3, 3.53]}>
                <boxGeometry args={[1.4, 2.6, 0.05]} />
                <meshStandardMaterial color="#115e59" />
            </mesh>
        </group>
    );
}

function Synagoge({ x }: { x: number }) {
    const opp = useMemo(() => trekantForm(1.4, true), []);
    const ned = useMemo(() => trekantForm(1.4, false), []);
    return (
        <group position={[x, 0, -14]}>
            <mesh position={[0, 3, 0]}>
                <boxGeometry args={[8, 6, 7]} />
                <meshStandardMaterial color="#e7d3b0" />
            </mesh>
            <mesh position={[0, 6.15, 0]}>
                <boxGeometry args={[8.6, 0.3, 7.6]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
            <mesh position={[0, 6.45, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 0.6, 8]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
            <group position={[0, 7.75, 0]}>
                <mesh>
                    <extrudeGeometry args={[opp, { depth: 0.12, bevelEnabled: false }]} />
                    <meshStandardMaterial
                        color="#1d4ed8"
                        emissive="#1e3a8a"
                        emissiveIntensity={0.4}
                    />
                </mesh>
                <mesh>
                    <extrudeGeometry args={[ned, { depth: 0.12, bevelEnabled: false }]} />
                    <meshStandardMaterial
                        color="#1d4ed8"
                        emissive="#1e3a8a"
                        emissiveIntensity={0.4}
                    />
                </mesh>
            </group>
            <mesh position={[0, 1.3, 3.53]}>
                <boxGeometry args={[1.6, 2.6, 0.05]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
        </group>
    );
}

function BussUte({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            t.current = 0;
        }
        t.current += dt;
        if (ref.current) ref.current.position.x = bussX(beat, t.current);
    });
    return (
        <group ref={ref} position={[bussX(beat, 0), 0, 3]}>
            <mesh position={[0, 1.75, 0]}>
                <boxGeometry args={[12, 2.9, 3]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[0, 2.2, s * 1.51]}>
                    <boxGeometry args={[11, 1, 0.02]} />
                    <meshStandardMaterial
                        color="#1e293b"
                        emissive="#334155"
                        emissiveIntensity={0.3}
                    />
                </mesh>
            ))}
            <mesh position={[6.01, 2.1, 0]}>
                <boxGeometry args={[0.02, 1.4, 2.6]} />
                <meshStandardMaterial color="#1e293b" />
            </mesh>
            {[-4, 4].flatMap((x) =>
                [-1, 1].map((s) => (
                    <mesh
                        key={`${x}${s}`}
                        position={[x, 0.45, s * 1.45]}
                        rotation={[Math.PI / 2, 0, 0]}
                    >
                        <cylinderGeometry args={[0.5, 0.5, 0.3, 20]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                ))
            )}
        </group>
    );
}

function Gata({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, 0, 0]}>
                <planeGeometry args={[200, 120]} />
                <meshStandardMaterial color="#86a86b" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, 0.02, 3]}>
                <planeGeometry args={[200, 7]} />
                <meshStandardMaterial color="#4b5563" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, 0.03, -2.5]}>
                <planeGeometry args={[200, 4]} />
                <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            <Kirke x={GATA.kirke} />
            <Moske x={GATA.moske} />
            <Synagoge x={GATA.synagoge} />
            <BussUte beat={beat} playing={playing} />
        </group>
    );
}

/* ---------- Merkelapper ---------- */

interface Merke {
    pos: [number, number, number];
    tekst: string;
    side?: 'venstre' | 'hoyre';
}

/** Merke over hodet. `hoyde` løfter det (vekslende rader), `naer` legger det på brystet i nærbilder. */
function personMerke(id: string, tekst: string, hoyde = 0, naer = false): Merke {
    const p = FOLK.find((f) => f.id === id)!;
    if (naer) return { pos: [p.x + 0.3, p.star ? 1.3 : 1.12, p.z], tekst };
    return { pos: [p.x, (p.star ? 2.25 : 1.85) + hoyde, p.z], tekst };
}

function merkerFor(modus: Modus, beat: number): Merke[] {
    if (modus === 'bussen') {
        if (beat === 0) return [personMerke('jente', 'skaut', 0, true)];
        if (beat === 1) return [{ pos: [1.75, 0.9, -0.55], tekst: 'kors i kjede' }];
        if (beat === 2) return [personMerke('turban', 'turban')];
        if (beat === 3)
            return [
                personMerke('jente', 'skaut', 0.55),
                personMerke('gutt', 'kors', -0.25),
                personMerke('turban', 'turban'),
            ];
        return [];
    }
    if (modus === 'klaer') {
        if (beat === 1) return [personMerke('jente', 'hijab', 0, true)];
        if (beat === 2) return [personMerke('kippa', 'kippa', 0, true)];
        if (beat === 3) return [personMerke('turban', 'turban')];
        if (beat === 4) return [personMerke('nonne', 'drakt og slør', 0, true)];
        if (beat === 5)
            return [
                personMerke('jente', 'hijab', 0.5),
                personMerke('kippa', 'kippa'),
                personMerke('turban', 'turban'),
                personMerke('nonne', 'nonne'),
            ];
        return [];
    }
    if (modus === 'gata') {
        if (beat === 1)
            return [
                {
                    pos: [GATA.kirke - 1.6, 9, -8.4],
                    tekst: 'Kirke: gjerne kors på tårnet',
                    side: 'venstre',
                },
            ];
        if (beat === 2)
            return [
                {
                    pos: [GATA.moske + 1.2, 9.2, -14],
                    tekst: 'Moské: ofte halvmåne over kuppelen',
                    side: 'hoyre',
                },
            ];
        if (beat === 3)
            return [
                {
                    pos: [GATA.synagoge + 1.2, 8.2, -14],
                    tekst: 'Synagoge: kan bære davidsstjernen',
                    side: 'hoyre',
                },
            ];
        if (beat >= 4)
            return [
                { pos: [GATA.kirke, 16, -8.4], tekst: 'Kirke' },
                { pos: [GATA.moske, 10.5, -14], tekst: 'Moské' },
                { pos: [GATA.synagoge, 10.4, -14], tekst: 'Synagoge' },
            ];
        return [];
    }
    if (modus === 'fellesskap' && beat === 2) {
        return [personMerke('gutt', 'kors'), personMerke('kvinne', 'kors')];
    }
    return [];
}

function Merkelapper({ modus, beat }: { modus: Modus; beat: number }) {
    const merker = merkerFor(modus, beat);
    return (
        <>
            {merker.map((m) => (
                <Html
                    key={`${beat}-${m.tekst}-${m.pos.join()}`}
                    position={m.pos}
                    zIndexRange={[20, 0]}
                >
                    <div
                        style={{
                            transform:
                                m.side === 'venstre'
                                    ? 'translate(-100%, -50%)'
                                    : m.side === 'hoyre'
                                      ? 'translate(0, -50%)'
                                      : 'translate(-50%, -100%)',
                        }}
                        className="whitespace-nowrap rounded-xl bg-white/95 px-3 py-1 text-2xl font-bold text-slate-900 shadow-lg"
                    >
                        {m.tekst}
                    </div>
                </Html>
            ))}
        </>
    );
}

/* ---------- Scenen ---------- */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const lys = (id: string) => {
        if (modus !== 'fellesskap') return false;
        if (beat === 0) return id === 'jente';
        if (beat === 1) return FOLK.find((p) => p.id === id)!.plagg !== 'ingen';
        return id === 'gutt' || id === 'kvinne';
    };
    const ute = modus === 'gata';
    return (
        <>
            <color attach="background" args={[ute ? '#bfdbfe' : '#e0e7ff']} />
            <fog attach="fog" args={[ute ? '#dbeafe' : '#e0e7ff', ute ? 60 : 25, ute ? 140 : 60]} />
            <ambientLight intensity={0.75} />
            <hemisphereLight args={['#ffffff', '#64748b', 0.6]} />
            <directionalLight position={[8, 14, 10]} intensity={1.3} />
            <KameraRigg modus={modus} beat={beat} playing={playing} />
            {ute ? (
                <Gata beat={beat} playing={playing} />
            ) : (
                <>
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
                        <planeGeometry args={[80, 60]} />
                        <meshStandardMaterial color="#94a3b8" />
                    </mesh>
                    <BussInni />
                    {modus === 'fellesskap' &&
                        FOLK.filter((p) => p.plagg !== 'ingen').map((p) => (
                            <Lysring key={p.id} pos={symbolPunkt(p)} synlig={lys(p.id)} />
                        ))}
                    {modus === 'fellesskap' && <Lysbue synlig={beat >= 2} />}
                </>
            )}
            <Merkelapper modus={modus} beat={beat} />
        </>
    );
}

export function Symbolbuss3D({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const modus = props.modus ?? 'bussen';
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [8, 5, 8], near: 0.05, far: 400 }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
        </div>
    );
}
