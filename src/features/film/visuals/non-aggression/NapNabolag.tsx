import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { QuadraticBezierLine } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, inn, v } from './felles3d';
import { Merkelapper } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Nabolaget i filmen om NAP. Tre hus på hver sin tomt langs en vei.
 * «dora»: naboen ringer på og krever 5000 kroner til en lekeplass, og truer med kjelleren.
 * «uniform»: samme nabo i uniform med skilt, og staten (et stort bygg) dukker opp bak.
 * «staten»: Rothbard: staten har monopol på å gå inn på alle tomtene, og så forsvinner den.
 * «eiendom»: tomtene med gjerder, en konflikt om treet mellom to tomter, og røyk fra en
 * fabrikk som driver inn over din tomt.
 */

type Modus = 'dora' | 'uniform' | 'staten' | 'eiendom';

interface Kam {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kameraFor(modus: Modus, beat: number, t: number): Kam {
    if (modus === 'dora') {
        switch (beat) {
            case 0:
                return { pos: v(5.5 - rolig(t) * 0.1, 3.2, 8.5), se: v(0, 1.4, 0.8) };
            case 1:
                return { pos: v(4, 7, 18), se: v(-2.5, 0.5, 5) };
            case 2:
                return { pos: v(3.6, 2.6, 6.6), se: v(0.4, 1.2, 2) };
            case 3:
                return { pos: v(-1.5, 3.6, 10), se: v(-4, 1, 1.2) };
            default:
                return { pos: v(5, 8, 17), se: v(-2, 1, 0) };
        }
    }
    if (modus === 'uniform') {
        switch (beat) {
            case 0:
                return { pos: v(3.4, 2.5, 7.4), se: v(0.4, 1.3, 2.4) };
            case 1:
                return { pos: v(-3.5, 2.8, 8), se: v(0.2, 1.3, 2.2) };
            case 2:
                return { pos: v(0.2, 2.6, 9.4), se: v(-0.8, 1.2, 2.4) };
            default:
                return { pos: v(6, 9, 18), se: v(0, 2.5, -6) };
        }
    }
    if (modus === 'staten') {
        switch (beat) {
            case 0:
                return { pos: v(-2 + rolig(t) * 0.15, 22, 21), se: v(0, 0, -5) };
            case 1:
                return { pos: v(2, 17, 15), se: v(0, 1, -7) };
            case 2:
                return { pos: v(0, 22, 21), se: v(0, 0, -5) };
            default:
                return { pos: v(12, 14, 18), se: v(0, 0, -2) };
        }
    }
    // eiendom
    switch (beat) {
        case 0:
            return { pos: v(0, 20, 16), se: v(0, 0, -1.5) };
        case 1:
            return { pos: v(-4.5, 6.5, 10), se: v(-4.5, 1, -1) };
        case 2:
            return { pos: v(-4.5, 10, 11), se: v(-4.5, 0.5, -1.5) };
        case 3:
            return { pos: v(18, 9, 9), se: v(9, 4, -8) };
        default:
            return { pos: v(8, 13, 15), se: v(4, 2.5, -4) };
    }
}

/* ----------------------------- Byggeklosser ----------------------------- */

const TOMTER = [
    { x: -9, vegg: '#fde68a', tak: '#c2410c' },
    { x: 0, vegg: '#f8fafc', tak: '#2563eb' },
    { x: 9, vegg: '#e2e8f0', tak: '#475569' },
];

function Hus({ x, vegg, tak }: { x: number; vegg: string; tak: string }) {
    return (
        <group position={[x, 0, -1.5]}>
            <mesh position={[0, 1.3, 0]}>
                <boxGeometry args={[4, 2.6, 3.5]} />
                <meshStandardMaterial color={vegg} />
            </mesh>
            <mesh position={[0, 3.35, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.9]}>
                <coneGeometry args={[3.2, 1.5, 4]} />
                <meshStandardMaterial color={tak} flatShading />
            </mesh>
            {/* Dør og vinduer */}
            <mesh position={[0, 0.8, 1.77]}>
                <boxGeometry args={[0.9, 1.6, 0.06]} />
                <meshStandardMaterial color="#7c4a1e" />
            </mesh>
            {[-1.25, 1.25].map((wx) => (
                <mesh key={wx} position={[wx, 1.6, 1.77]}>
                    <boxGeometry args={[0.8, 0.7, 0.06]} />
                    <meshStandardMaterial color="#bfdbfe" emissive="#1e3a8a" emissiveIntensity={0.15} />
                </mesh>
            ))}
        </group>
    );
}

/** Menneskefigur av primitiver, med føttene i origo. */
function Figur({ farge, lue = false }: { farge: string; lue?: boolean }) {
    return (
        <group>
            <mesh position={[0, 0.75, 0]}>
                <capsuleGeometry args={[0.32, 0.8, 4, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.62, 0]}>
                <sphereGeometry args={[0.26, 32, 24]} />
                <meshStandardMaterial color="#e0b98a" />
            </mesh>
            {lue && (
                <>
                    <mesh position={[0, 1.86, 0]}>
                        <cylinderGeometry args={[0.27, 0.27, 0.16, 24]} />
                        <meshStandardMaterial color="#0f172a" />
                    </mesh>
                    <mesh position={[0, 1.79, 0.16]}>
                        <boxGeometry args={[0.4, 0.04, 0.24]} />
                        <meshStandardMaterial color="#0f172a" />
                    </mesh>
                </>
            )}
        </group>
    );
}

function Gjerde({ x, z, b, d }: { x: number; z: number; b: number; d: number }) {
    return (
        <mesh position={[x, 0.35, z]}>
            <boxGeometry args={[b, 0.7, d]} />
            <meshStandardMaterial color="#f5f5f4" />
        </mesh>
    );
}

/** Gjerdet rundt en tomt på 7,5 x 8 med midten i (x, -1). */
function TomtGjerde({ x }: { x: number }) {
    return (
        <group>
            <Gjerde x={x} z={-5} b={7.5} d={0.12} />
            <Gjerde x={x - 2.4} z={3} b={2.7} d={0.12} />
            <Gjerde x={x + 2.4} z={3} b={2.7} d={0.12} />
            <Gjerde x={x - 3.75} z={-1} b={0.12} d={8} />
            <Gjerde x={x + 3.75} z={-1} b={0.12} d={8} />
        </group>
    );
}

/** En lekeplass som bare finnes som plan: gjennomsiktig. */
function Lekeplass() {
    const mat = (
        <meshStandardMaterial color="#facc15" transparent opacity={0.6} depthWrite={false} />
    );
    return (
        <group position={[-5, 0, 9.5]}>
            {[-1.6, 1.6].map((x) => (
                <group key={x} position={[x, 0, 0]}>
                    <mesh position={[0, 1.2, 0.5]} rotation={[0.35, 0, 0]}>
                        <cylinderGeometry args={[0.08, 0.08, 2.6, 10]} />
                        {mat}
                    </mesh>
                    <mesh position={[0, 1.2, -0.5]} rotation={[-0.35, 0, 0]}>
                        <cylinderGeometry args={[0.08, 0.08, 2.6, 10]} />
                        {mat}
                    </mesh>
                </group>
            ))}
            <mesh position={[0, 2.4, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.08, 0.08, 3.4, 10]} />
                {mat}
            </mesh>
            {[-0.7, 0.7].map((x) => (
                <mesh key={x} position={[x, 0.7, 0]}>
                    <boxGeometry args={[0.6, 0.08, 0.3]} />
                    {mat}
                </mesh>
            ))}
            {/* Sklie */}
            <mesh position={[3.6, 1, 0]} rotation={[0, 0, -0.6]}>
                <boxGeometry args={[3, 0.12, 0.8]} />
                {mat}
            </mesh>
            <mesh position={[2.5, 0.9, 0]}>
                <boxGeometry args={[0.2, 1.8, 0.8]} />
                {mat}
            </mesh>
        </group>
    );
}

/** Staten: et stort bygg med søyler bak husene. */
function Statsbygg({ synlig, rod, playing }: { synlig: boolean; rod: boolean; playing: boolean }) {
    const g = useRef<THREE.Group>(null);
    const kropp = useRef<THREE.MeshStandardMaterial>(null);
    const forste = useRef(true);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (!g.current) return;
        const mal = synlig ? 0 : -8;
        g.current.position.y = forste.current ? mal : damp(g.current.position.y, mal, 2.2, dt);
        forste.current = false;
        g.current.visible = g.current.position.y > -7.8;
        if (kropp.current) kropp.current.color.set(rod ? '#fca5a5' : '#e7e5e4');
    });
    return (
        <group ref={g} position={[0, -8, -14]}>
            <mesh position={[0, 0.3, 0]}>
                <boxGeometry args={[11, 0.6, 6]} />
                <meshStandardMaterial color="#d6d3d1" />
            </mesh>
            <mesh position={[0, 2.8, -0.6]}>
                <boxGeometry args={[9.6, 4.4, 4]} />
                <meshStandardMaterial ref={kropp} color="#e7e5e4" />
            </mesh>
            {[-4.2, -2.5, -0.85, 0.85, 2.5, 4.2].map((x) => (
                <mesh key={x} position={[x, 2.8, 2]}>
                    <cylinderGeometry args={[0.32, 0.36, 4.4, 16]} />
                    <meshStandardMaterial color="#fafaf9" />
                </mesh>
            ))}
            <mesh position={[0, 5.3, 0.4]}>
                <boxGeometry args={[10.4, 0.6, 5.4]} />
                <meshStandardMaterial color="#d6d3d1" />
            </mesh>
            <mesh position={[0, 6.2, 0.4]} rotation={[0, Math.PI / 4, 0]} scale={[1.5, 1, 0.8]}>
                <coneGeometry args={[4.6, 1.3, 4]} />
                <meshStandardMaterial color="#a8a29e" flatShading />
            </mesh>
        </group>
    );
}

/** Røde buer fra staten inn på hver tomt. */
function Buer() {
    return (
        <group>
            {TOMTER.map((t) => (
                <group key={t.x}>
                    <QuadraticBezierLine
                        start={[t.x * 0.3, 5.5, -12]}
                        end={[t.x, 0.6, -1]}
                        mid={[t.x * 0.7, 10, -7]}
                        color="#dc2626"
                        lineWidth={5}
                    />
                    <mesh position={[t.x, 0.9, -1]} rotation={[Math.PI, 0, 0]}>
                        <coneGeometry args={[0.6, 1.2, 16]} />
                        <meshStandardMaterial color="#dc2626" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function Fabrikk() {
    return (
        <group position={[13, 0, -11]}>
            <mesh position={[0, 1.8, 0]}>
                <boxGeometry args={[6, 3.6, 4]} />
                <meshStandardMaterial color="#78716c" />
            </mesh>
            {[-2, 0, 2].map((x) => (
                <mesh key={x} position={[x, 3.9, 0]} rotation={[0, 0, 0.5]}>
                    <boxGeometry args={[1.6, 0.9, 4]} />
                    <meshStandardMaterial color="#57534e" />
                </mesh>
            ))}
            <mesh position={[-2.2, 4.6, 1]}>
                <cylinderGeometry args={[0.45, 0.6, 5.6, 16]} />
                <meshStandardMaterial color="#9a3412" />
            </mesh>
        </group>
    );
}

const SKORSTEIN = v(10.8, 7.5, -10);
const ANTALL_ROYK = 44;

/** Røyken fra fabrikken. Banen avhenger av beaten: opp, inn over tomta di, eller stoppet. */
function Royk({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const tid = useRef(0);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        tid.current += dt;
        const m = ref.current;
        if (!m) return;
        const mal = beat <= 3 ? v(9.5, 14, -12) : beat === 4 ? v(0, 3.2, -1.2) : v(4.6, 3, -2.5);
        for (let i = 0; i < ANTALL_ROYK; i++) {
            const p = (tid.current * 0.12 + i / ANTALL_ROYK) % 1;
            const s = Math.sin(i * 12.9898) * 0.5;
            const c = Math.cos(i * 78.233) * 0.5;
            const pos = SKORSTEIN.clone().lerp(mal, p);
            pos.y += Math.sin(p * Math.PI) * (beat <= 3 ? 0 : 3);
            pos.x += s * (0.4 + p * 2.2);
            pos.z += c * (0.4 + p * 2.2);
            dummy.position.copy(pos);
            const stopp = beat === 5 ? 1 - inn(p, 0.85, 1) : 1;
            dummy.scale.setScalar((0.45 + p * 0.9) * stopp);
            dummy.updateMatrix();
            m.setMatrixAt(i, dummy.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, ANTALL_ROYK]} frustumCulled={false}>
            <sphereGeometry args={[0.6, 16, 12]} />
            <meshStandardMaterial color="#57534e" transparent opacity={0.75} depthWrite={false} />
        </instancedMesh>
    );
}

/** Stopp-skilt ved kanten av tomta di. */
function Stopp() {
    return (
        <group position={[3.9, 0, -2.6]}>
            <mesh position={[0, 1.2, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 2.4, 8]} />
                <meshStandardMaterial color="#64748b" />
            </mesh>
            <mesh position={[0, 2.7, 0]} rotation={[Math.PI / 2, Math.PI / 8, 0]}>
                <cylinderGeometry args={[0.8, 0.8, 0.1, 8]} />
                <meshStandardMaterial color="#dc2626" emissive="#7f1d1d" emissiveIntensity={0.3} />
            </mesh>
        </group>
    );
}

function Tre({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.9, 0]}>
                <cylinderGeometry args={[0.2, 0.28, 1.8, 10]} />
                <meshStandardMaterial color="#7c4a1e" />
            </mesh>
            <mesh position={[0, 2.4, 0]} scale={[1, 0.9, 1]}>
                <sphereGeometry args={[1.2, 24, 16]} />
                <meshStandardMaterial color="#15803d" />
            </mesh>
            {[
                [0.6, 2.5, 0.8],
                [-0.7, 2.2, 0.7],
                [0.1, 2.9, 0.9],
            ].map(([ax, ay, az], i) => (
                <mesh key={i} position={[ax, ay, az]}>
                    <sphereGeometry args={[0.16, 16, 12]} />
                    <meshStandardMaterial color="#dc2626" />
                </mesh>
            ))}
        </group>
    );
}

/* ----------------------------- Scenen ----------------------------- */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const dora = modus === 'dora';
    const uniform = modus === 'uniform';
    const eiendom = modus === 'eiendom';
    const staten = modus === 'staten';
    const iUniform = uniform;
    // Naboen står ved døra i dora og uniform, og ved treet i eiendom.
    const naboPos: [number, number, number] =
        eiendom ? [-6.2, 0, 1.6] : uniform && beat === 2 ? [0.6, 0, 2.8] : [0.4, 0, 2.8];
    const duPos: [number, number, number] = eiendom ? [-2.8, 0, 1.6] : [-0.1, 0, 0.9];
    const visFolk = dora || uniform || (eiendom && beat <= 2);
    const statenSynlig = (uniform && beat === 3) || (staten && beat <= 1);
    return (
        <>
            <color attach="background" args={['#bfe0f5']} />
            <fog attach="fog" args={['#bfe0f5', 40, 95]} />
            <ambientLight intensity={0.85} />
            <directionalLight position={[8, 18, 10]} intensity={1.5} />
            <hemisphereLight args={['#f0f9ff', '#4d7c0f', 0.6]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <planeGeometry args={[140, 120]} />
                <meshStandardMaterial color="#8fbf6a" />
            </mesh>
            {/* Veien */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 5.6]}>
                <planeGeometry args={[80, 2.8]} />
                <meshStandardMaterial color="#a8a29e" />
            </mesh>
            {/* Tomtene. Din tomt lyser i eiendom beat 0. */}
            {TOMTER.map((t) => {
                const din = t.x === 0;
                const lys = eiendom && din && beat === 0;
                return (
                    <mesh key={t.x} rotation={[-Math.PI / 2, 0, 0]} position={[t.x, 0.02, -1]}>
                        <planeGeometry args={[7.5, 8]} />
                        <meshStandardMaterial
                            color={lys ? '#4ade80' : '#a3cf7f'}
                            emissive={lys ? '#166534' : '#000000'}
                            emissiveIntensity={lys ? 0.4 : 0}
                        />
                    </mesh>
                );
            })}
            {TOMTER.map((t) => (
                <Hus key={t.x} {...t} />
            ))}
            {(eiendom || staten) && TOMTER.map((t) => <TomtGjerde key={t.x} x={t.x} />)}

            {/* Kjellerluka i naboens hus, med lås når han truer */}
            {dora && beat >= 3 && (
                <group position={[-7.2, 0, 0.75]}>
                    <mesh position={[0, 0.35, 0]} rotation={[-0.6, 0, 0]}>
                        <boxGeometry args={[1.6, 0.1, 1.2]} />
                        <meshStandardMaterial color="#44403c" />
                    </mesh>
                    <mesh position={[0, 0.75, 0.25]}>
                        <boxGeometry args={[0.5, 0.42, 0.2]} />
                        <meshStandardMaterial color="#dc2626" emissive="#7f1d1d" emissiveIntensity={0.5} />
                    </mesh>
                    <mesh position={[0, 1.02, 0.25]}>
                        <torusGeometry args={[0.17, 0.05, 10, 24, Math.PI]} />
                        <meshStandardMaterial color="#9ca3af" metalness={0.5} />
                    </mesh>
                </group>
            )}

            {dora && beat >= 1 && <Lekeplass />}

            {/* 5000 kroner: en stabel med fem mynter, en for hver tusenlapp */}
            {dora && beat === 2 && (
                <group position={[1.5, 0, 2.6]}>
                    <mesh position={[0, 0.45, 0]}>
                        <boxGeometry args={[0.9, 0.9, 0.9]} />
                        <meshStandardMaterial color="#a16207" />
                    </mesh>
                    {[0, 1, 2, 3, 4].map((i) => (
                        <mesh key={i} position={[0, 0.98 + i * 0.13, 0]}>
                            <cylinderGeometry args={[0.32, 0.32, 0.11, 32]} />
                            <meshStandardMaterial color="#facc15" metalness={0.4} roughness={0.4} />
                        </mesh>
                    ))}
                </group>
            )}

            {visFolk && (
                <>
                    <group position={duPos}>
                        <Figur farge="#2563eb" />
                    </group>
                    <group position={naboPos}>
                        <Figur farge={iUniform ? '#1e3a8a' : '#ea580c'} lue={iUniform} />
                    </group>
                </>
            )}
            {/* Samme nabo uten uniform, til sammenligning */}
            {uniform && beat === 2 && (
                <group position={[-1.6, 0, 2.8]}>
                    <Figur farge="#ea580c" />
                </group>
            )}
            {/* Skiltet ved naboen i uniform */}
            {uniform && beat <= 1 && (
                <group position={[1.6, 0, 3]}>
                    <mesh position={[0, 0.8, 0]}>
                        <cylinderGeometry args={[0.05, 0.05, 1.6, 8]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                    <mesh position={[0, 1.7, 0]}>
                        <boxGeometry args={[1.2, 0.6, 0.06]} />
                        <meshStandardMaterial color="#1e3a8a" />
                    </mesh>
                </group>
            )}

            <Statsbygg synlig={statenSynlig} rod={staten && beat === 1} playing={playing} />
            {staten && beat <= 1 && <Buer />}

            {eiendom && beat >= 1 && beat <= 2 && (
                <>
                    <Tre x={-4.5} z={-1} />
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.5, 0.03, -1]}>
                        <planeGeometry args={[1.5, 8]} />
                        <meshStandardMaterial color={beat === 1 ? '#f87171' : '#a3cf7f'} />
                    </mesh>
                    {beat === 2 && <Gjerde x={-4.5} z={-1} b={0.14} d={8} />}
                </>
            )}
            {eiendom && beat >= 3 && (
                <>
                    <Fabrikk />
                    <Royk beat={beat} playing={playing} />
                </>
            )}
            {eiendom && beat === 5 && <Stopp />}
        </>
    );
}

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

interface Merke {
    linjer: string[];
    rad?: string[];
}

const MERKER: Record<Modus, Merke[]> = {
    dora: [
        { linjer: ['Det ringer på døra'] },
        { linjer: ['Naboen: en ny lekeplass'] },
        { linjer: ['Din del: 5000 kroner'] },
        { linjer: ['Naboen truer: betal, ellers kjelleren'] },
        { linjer: ['De fleste: en raner'] },
    ],
    uniform: [
        { linjer: ['Samme nabo, nå i uniform', 'Skatteetaten'] },
        { linjer: ['Da kaller vi det skatt', 'De fleste: en plikt å betale'] },
        { linjer: ['NAP spør: Hva er forskjellen?'], rad: ['Naboen: ran', 'Skatteetaten: skatt'] },
        { linjer: ['NAP spør: greit når politikere bestemmer?'] },
    ],
    staten: [
        { linjer: ['Rothbard: staten har monopol', 'på å gå inn på andres eiendom'] },
        { linjer: ['Rothbard: staten strider mot friheten'] },
        { linjer: ['Rothbard: et samfunn uten stat'] },
        { linjer: ['Anarkokapitalisme', 'Anarki: samfunn uten stat'] },
    ],
    eiendom: [
        { linjer: ['NAP: gjør som du vil,', 'men bare på din egen eiendom'] },
        { linjer: ['Konflikt: hvem får bruke ressursen?'] },
        { linjer: ['Rothbard: tydeligere eiendomsrett'] },
        { linjer: ['En fabrikk slipper ut røyk'] },
        { linjer: ['NAP: et eiendomsproblem', 'Søppel inn i lungene dine'] },
        { linjer: ['NAP: du har rett til å stoppe det'] },
    ],
};

export function NapNabolag({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'dora';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = MERKER[modus];
    const merke = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 220, position: [6, 4, 9] }}
                gl={{ antialias: true }}
            >
                <Kamera modus={modus} beat={beat} playing={playing} />
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Merkelapper nokkel={`${modus}-${beat}`} linjer={merke.linjer} rad={merke.rad} />
        </div>
    );
}
