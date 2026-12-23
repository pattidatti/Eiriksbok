import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v } from './felles3d';
import { StorbritanniaBrikke } from './StorbritanniaBrikke';
import { rolig } from '../../stil/kamera';

/**
 * Slaget om Storbritannia i 3D, bygd av enkle former:
 * - flyplass: piloten i gresset, Spitfiren, telefonen i brakka og flyet som tar av.
 * - kanalen: havna i Frankrike med lekterne, den britiske marinen og lufta over Kanalen.
 * - radar: Chain Home-mastene på kysten, radiobølgene, ekkoet og hytta med skjermene.
 * - defaa: de unge pilotene foran flyene om kvelden.
 * Filmen viser ingen luftkamp og ingen som blir skutt ned.
 */

type Modus = 'flyplass' | 'kanalen' | 'radar' | 'defaa';

const SPIT = '#5f6f45';
const SPIT_BUK = '#b8c2c9';
const TYSK_FLY = '#4b5563';
const GRESS = '#86a85a';

const LAPPER: Record<Modus, string[]> = {
    flyplass: [
        'Sør-England, sommeren 1940',
        'En Spitfire, klar til å ta av',
        'Telefonen ringer i brakka',
        'På vei mot de tyske bombeflyene',
        'Hvem vet hvor de kommer?',
    ],
    kanalen: [
        'Hitlers plan: en invasjon fra havet',
        'Kodenavn: Seelöwe, Sjøløve',
        'Havnene ved Den engelske kanal',
        'Den britiske marinen: mye sterkere',
        'Først måtte Tyskland eie lufta',
        'Luftherredømme',
    ],
    radar: [
        'Dowdings system: varsling først',
        'Jagerflyene venter på bakken',
        'Første ledd: radar sender radiobølger',
        'Ekkoet viser hvor langt unna flyene er',
        'Ved radarskjermene',
    ],
    defaa: [
        'Pilotene: de fleste svært unge',
        'Frivillige fra mange land',
        'Norske jagerflygere: ikke klare ennå',
        'Churchill hyller pilotene',
        'De få',
    ],
};

const HIMMEL: Record<Modus, string> = {
    flyplass: '#a9cbe6',
    kanalen: '#b9cfe0',
    radar: '#b4cbe0',
    defaa: '#f0c49a',
};

/* ------------------------------------------------------------------ kamera */

/** Spitfiren tar av langs rullebanen (x) og ender i lufta. Samme funksjon styrer kameraet. */
function avgang(t: number) {
    const u = Math.min(t / 5, 1);
    const e = u * u * (3 - 2 * u);
    return v(4 + e * 70, 0.9 + Math.max(0, e - 0.35) * 22, -2 - e * 4);
}

function kameraFor(modus: Modus, beat: number, t: number) {
    const s = rolig(t) * 0.25;
    if (modus === 'flyplass') {
        switch (beat) {
            case 0:
                return { pos: v(-9 + s * 0.3, 2.4, 9), se: v(-1, 0.9, 0) };
            case 1:
                return { pos: v(9 - s * 0.3, 2.6, 7.5), se: v(3, 1.1, -2) };
            case 2:
                return { pos: v(-1 - s * 0.2, 3.2, 7), se: v(-11, 1.8, -7) };
            case 3: {
                const f = avgang(t);
                return { pos: v(f.x - 14, f.y + 3, f.z + 14), se: f };
            }
            default:
                return { pos: v(44 + s * 0.3, 4, 20), se: v(80, 18, -20) };
        }
    }
    if (modus === 'kanalen') {
        switch (beat) {
            case 0:
                return { pos: v(-s, 16, 62), se: v(0, 2, -20) };
            case 1:
                return { pos: v(18 - s, 12, 54), se: v(0, 2, -10) };
            case 2:
                return { pos: v(-20 + s, 14, 44), se: v(0, 0, 18) };
            case 3:
                return { pos: v(30 - s, 22, 40), se: v(0, 2, -30) };
            case 4:
                return { pos: v(-s * 0.5, 8, 50), se: v(0, 26, -20) };
            default:
                return { pos: v(10 - s * 0.5, 40, 70), se: v(0, 8, -20) };
        }
    }
    if (modus === 'radar') {
        switch (beat) {
            case 0:
                return { pos: v(44 - s, 14, 54), se: v(-2, 11, -6) };
            case 1:
                return { pos: v(-4 - s * 0.4, 6, 50), se: v(-20, 1, 34) };
            case 2:
                return { pos: v(40 - s * 0.4, 34, 54), se: v(-4, 6, -50) };
            case 3:
                return { pos: v(34, 36, 50), se: v(-4, 8, -60) };
            default:
                return { pos: v(18 - s * 0.2, 3.2, 17), se: v(13, 1.4, 8) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-s * 0.4, 2.2, 9), se: v(0, 1.6, 0) };
        case 1:
            return { pos: v(3 - s * 0.3, 2.2, 8), se: v(1.5, 1.6, 0) };
        case 2:
            return { pos: v(6.5 - s * 0.2, 2.4, 7.5), se: v(5.5, 1.2, 0) };
        case 3:
            return { pos: v(0, 2.6, 11), se: v(0, 1.8, 0) };
        default:
            return { pos: v(-s * 0.5, 5, 17), se: v(0, 2, -2) };
    }
}

/* ------------------------------------------------------------------ fly */

function Spitfire({ farge = SPIT, enkel }: { farge?: string; enkel?: boolean }) {
    return (
        <group>
            {/* Kroppen smalner mot halen (-x) */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.16, 0.36, 4, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[2.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.3, 0.5, 16]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[2.42, 0, 0]}>
                <boxGeometry args={[0.05, 1.9, 0.14]} />
                <meshStandardMaterial color="#111827" />
            </mesh>
            {/* Vingene: en flat, oval skive */}
            <mesh position={[0.6, -0.15, 0]} scale={[0.95, 1, 2.9]}>
                <cylinderGeometry args={[1, 1, 0.08, 28]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {/* Merkene på vingene: blå, hvit og rød ring */}
            {!enkel && [-1.9, 1.9].map((z) => (
                <group key={z} position={[0.6, -0.1, z]}>
                    <mesh>
                        <cylinderGeometry args={[0.34, 0.34, 0.02, 20]} />
                        <meshStandardMaterial color="#1e3a8a" />
                    </mesh>
                    <mesh position={[0, 0.005, 0]}>
                        <cylinderGeometry args={[0.22, 0.22, 0.02, 20]} />
                        <meshStandardMaterial color="#f8fafc" />
                    </mesh>
                    <mesh position={[0, 0.01, 0]}>
                        <cylinderGeometry args={[0.11, 0.11, 0.02, 20]} />
                        <meshStandardMaterial color="#b91c1c" />
                    </mesh>
                </group>
            ))}
            <mesh position={[-1.85, 0.05, 0]} scale={[0.42, 1, 1.05]}>
                <cylinderGeometry args={[1, 1, 0.06, 20]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[-1.85, 0.45, 0]}>
                <boxGeometry args={[0.6, 0.75, 0.06]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0.25, 0.32, 0]} scale={[0.6, 0.28, 0.24]}>
                <sphereGeometry args={[1, 24, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.2} roughness={0.3} />
            </mesh>
            {!enkel && (
                <mesh position={[0.6, -0.22, 0]} scale={[0.9, 0.1, 0.5]}>
                    <sphereGeometry args={[1, 16, 8]} />
                    <meshStandardMaterial color={SPIT_BUK} />
                </mesh>
            )}
        </group>
    );
}

/** Tysk bombefly med to motorer, nesa mot +x. */
function Bombefly() {
    return (
        <group>
            <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.25, 0.5, 5, 12]} />
                <meshStandardMaterial color={TYSK_FLY} />
            </mesh>
            <mesh position={[2.6, 0, 0]} scale={[0.6, 0.5, 0.5]}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshStandardMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[0.5, 0, 0]}>
                <boxGeometry args={[1.3, 0.12, 8.5]} />
                <meshStandardMaterial color={TYSK_FLY} />
            </mesh>
            {[-1.8, 1.8].map((z) => (
                <mesh key={z} position={[1.1, -0.1, z]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.28, 0.32, 1.6, 10]} />
                    <meshStandardMaterial color="#374151" />
                </mesh>
            ))}
            <mesh position={[-2.3, 0.1, 0]}>
                <boxGeometry args={[0.7, 0.08, 2.6]} />
                <meshStandardMaterial color={TYSK_FLY} />
            </mesh>
            <mesh position={[-2.4, 0.5, 0]}>
                <boxGeometry args={[0.6, 0.8, 0.08]} />
                <meshStandardMaterial color={TYSK_FLY} />
            </mesh>
        </group>
    );
}

/** En formasjon bombefly i V. */
function Formasjon({ posisjon, retning = 0, skala = 1 }: { posisjon: [number, number, number]; retning?: number; skala?: number }) {
    const plasser: [number, number, number][] = [
        [0, 0, 0],
        [-5, 0.4, -5],
        [-5, 0.4, 5],
        [-10, 0.8, -10],
        [-10, 0.8, 10],
        [-15, 1.2, -4],
        [-15, 1.2, 4],
    ];
    return (
        <group position={posisjon} rotation={[0, retning, 0]} scale={skala}>
            {plasser.map((p, i) => (
                <group key={i} position={p}>
                    <Bombefly />
                </group>
            ))}
        </group>
    );
}

/* ------------------------------------------------------------------ figurer */

function Person({
    farge = '#6b5a3e',
    sitter,
    hode = '#e8c4a0',
    har = '#4b3621',
}: {
    farge?: string;
    sitter?: boolean;
    hode?: string;
    har?: string;
}) {
    return (
        <group>
            {sitter ? (
                <>
                    <mesh position={[0.25, 0.15, -0.12]} rotation={[0, 0, Math.PI / 2]}>
                        <capsuleGeometry args={[0.1, 0.45, 6, 12]} />
                        <meshStandardMaterial color="#3f3a33" />
                    </mesh>
                    <mesh position={[0.25, 0.15, 0.12]} rotation={[0, 0, Math.PI / 2]}>
                        <capsuleGeometry args={[0.1, 0.45, 6, 12]} />
                        <meshStandardMaterial color="#3f3a33" />
                    </mesh>
                    <mesh position={[0, 0.5, 0]}>
                        <capsuleGeometry args={[0.2, 0.45, 8, 16]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                    <mesh position={[0.03, 1.02, 0]}>
                        <sphereGeometry args={[0.16, 32, 24]} />
                        <meshStandardMaterial color={hode} />
                    </mesh>
                    <mesh position={[-0.01, 1.08, 0]} scale={[1, 0.6, 1]}>
                        <sphereGeometry args={[0.17, 32, 24]} />
                        <meshStandardMaterial color={har} />
                    </mesh>
                </>
            ) : (
                <>
                    <mesh position={[0, 0.42, -0.1]}>
                        <capsuleGeometry args={[0.09, 0.62, 6, 12]} />
                        <meshStandardMaterial color="#3f3a33" />
                    </mesh>
                    <mesh position={[0, 0.42, 0.1]}>
                        <capsuleGeometry args={[0.09, 0.62, 6, 12]} />
                        <meshStandardMaterial color="#3f3a33" />
                    </mesh>
                    <mesh position={[0, 1.15, 0]}>
                        <capsuleGeometry args={[0.21, 0.5, 8, 16]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                    <mesh position={[0, 1.72, 0]}>
                        <sphereGeometry args={[0.16, 32, 24]} />
                        <meshStandardMaterial color={hode} />
                    </mesh>
                    <mesh position={[-0.02, 1.78, 0]} scale={[1, 0.6, 1]}>
                        <sphereGeometry args={[0.17, 32, 24]} />
                        <meshStandardMaterial color={har} />
                    </mesh>
                </>
            )}
        </group>
    );
}

function Brakke({ lys }: { lys: boolean }) {
    const tak = useMemo(() => {
        const f = new THREE.Shape();
        f.moveTo(-3.3, 0);
        f.lineTo(0, 1.4);
        f.lineTo(3.3, 0);
        f.closePath();
        return new THREE.ExtrudeGeometry(f, { depth: 8.4, bevelEnabled: false });
    }, []);
    return (
        <group>
            <mesh position={[0, 1.3, 0]}>
                <boxGeometry args={[6, 2.6, 8]} />
                <meshStandardMaterial color="#8a7f6a" />
            </mesh>
            <mesh geometry={tak} position={[0, 2.6, -4.2]}>
                <meshStandardMaterial color="#4b5563" />
            </mesh>
            {[-2, 0.5, 2.8].map((z) => (
                <mesh key={z} position={[3.02, 1.5, z]}>
                    <boxGeometry args={[0.05, 0.8, 1.1]} />
                    <meshStandardMaterial
                        color={lys ? '#fde68a' : '#334155'}
                        emissive={lys ? '#f59e0b' : '#000000'}
                        emissiveIntensity={lys ? 0.9 : 0}
                    />
                </mesh>
            ))}
            <mesh position={[3.02, 1.0, -3.4]}>
                <boxGeometry args={[0.06, 2, 1]} />
                <meshStandardMaterial color="#3f3a33" />
            </mesh>
        </group>
    );
}

/** Merkelapp i 3D, som DOM. Bare når beaten trenger den. */
function Lapp({ pos, children }: { pos: [number, number, number]; children: ReactNode }) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div
                className="px-3 py-1 rounded-xl text-2xl font-black shadow-lg whitespace-nowrap"
                style={{ background: '#ffffffee', color: '#0f172a' }}
            >
                {children}
            </div>
        </Html>
    );
}

/* ------------------------------------------------------------------ flyplass */

function Flyplass({ beat, playing }: { beat: number; playing: boolean }) {
    const fly = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const g = fly.current;
        if (!g) return;
        const p = beat < 3 ? v(4, 0.9, -2) : beat === 3 ? avgang(tid.current) : avgang(99);
        g.position.copy(p);
        g.rotation.z = beat === 3 && p.y > 1.2 ? 0.18 : beat >= 4 ? 0.12 : 0.1;
    });
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, 0, 0]}>
                <planeGeometry args={[260, 160]} />
                <meshStandardMaterial color={GRESS} />
            </mesh>
            {/* Slitt stripe i gresset der flyene tar av */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[40, 0.01, -2]}>
                <planeGeometry args={[90, 5]} />
                <meshStandardMaterial color="#9bb36e" />
            </mesh>
            <group position={[-11, 0, -7]}>
                <Brakke lys={beat === 2} />
            </group>
            <group ref={fly} position={[4, 0.9, -2]}>
                <Spitfire />
            </group>
            {/* Flere fly lenger borte */}
            <group position={[14, 0.9, -12]} rotation={[0, 0.3, 0.1]}>
                <Spitfire enkel />
            </group>
            <group position={[-2, 0.9, -16]} rotation={[0, -0.2, 0.1]}>
                <Spitfire enkel />
            </group>
            {/* Piloten: sitter i gresset, reiser seg når telefonen ringer, er borte når flyet tar av */}
            {beat <= 1 && (
                <group position={[-1.5, 0, 1.2]} rotation={[0, 0.5, 0]}>
                    <Person farge="#7a6a4a" sitter />
                </group>
            )}
            {beat === 2 && (
                <group position={[-1.5, 0, 1.2]} rotation={[0, 0.5, 0]}>
                    <Person farge="#7a6a4a" />
                </group>
            )}
            {beat >= 3 && <Formasjon posisjon={[150, 16, -70]} retning={Math.PI * 0.85} skala={1.4} />}
            {[
                [-40, -40],
                [-60, 10],
                [-30, 40],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 3, z]}>
                    <sphereGeometry args={[4 + frø(i) * 2, 16, 12]} />
                    <meshStandardMaterial color="#5d7a3e" />
                </mesh>
            ))}
            {beat === 2 && <Lapp pos={[-8, 4.6, -3]}>Noen roper!</Lapp>}
        </>
    );
}

/* ------------------------------------------------------------------ kanalen */

const LEKTERE = 1000;

function Lektere({ synlig, playing }: { synlig: boolean; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const gruppe = useRef<THREE.Group>(null);
    const [start] = useState<[number, number, number]>([1, synlig ? 1 : 0.001, 1]);
    useLayoutEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        for (let i = 0; i < LEKTERE; i++) {
            const rad = Math.floor(i / 50);
            const kol = i % 50;
            o.position.set(-60 + kol * 2.45 + (frø(i) - 0.5) * 0.6, 0.25, 12 + rad * 0.95);
            o.rotation.set(0, (frø(i + 9) - 0.5) * 0.12, 0);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
    }, []);
    useFrame((_, rawDt) => {
        const g = gruppe.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const s = damp(g.scale.y, synlig ? 1 : 0.001, 3, dt);
        g.scale.set(1, s, 1);
        g.visible = s > 0.02;
    });
    return (
        <group ref={gruppe} scale={start}>
            <instancedMesh ref={ref} args={[undefined, undefined, LEKTERE]} frustumCulled={false}>
                <boxGeometry args={[2.0, 0.5, 0.7]} />
                <meshStandardMaterial color="#6b4f35" />
            </instancedMesh>
        </group>
    );
}

function Krigsskip() {
    return (
        <group>
            <mesh position={[0, 0.9, 0]}>
                <boxGeometry args={[16, 1.8, 2.6]} />
                <meshStandardMaterial color="#6b7280" />
            </mesh>
            <mesh position={[8.3, 0.9, 0]} rotation={[0, Math.PI / 4, 0]}>
                <boxGeometry args={[1.84, 1.8, 1.84]} />
                <meshStandardMaterial color="#6b7280" />
            </mesh>
            <mesh position={[-1, 2.6, 0]}>
                <boxGeometry args={[4, 1.8, 1.8]} />
                <meshStandardMaterial color="#9ca3af" />
            </mesh>
            <mesh position={[-1.5, 4.2, 0]}>
                <cylinderGeometry args={[0.45, 0.55, 1.8, 12]} />
                <meshStandardMaterial color="#4b5563" />
            </mesh>
            {[4.5, -5.5].map((x) => (
                <group key={x} position={[x, 2.1, 0]}>
                    <mesh>
                        <boxGeometry args={[1.6, 0.6, 1.4]} />
                        <meshStandardMaterial color="#4b5563" />
                    </mesh>
                    <mesh position={[x > 0 ? 1.4 : -1.4, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.1, 0.1, 2, 8]} />
                        <meshStandardMaterial color="#374151" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function Kanalen({ beat, playing }: { beat: number; playing: boolean }) {
    const kupl = useRef<THREE.Mesh>(null);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const m = kupl.current;
        if (!m) return;
        const s = damp(m.scale.x, beat >= 5 ? 1 : 0.001, 2.5, dt);
        m.scale.set(s, s, s);
        m.visible = s > 0.02;
    });
    return (
        <>
            {/* Havet */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
                <planeGeometry args={[400, 260]} />
                <meshStandardMaterial color="#4f86a8" emissive="#1d4a66" emissiveIntensity={0.4} />
            </mesh>
            {/* Fransk kyst og kai i forgrunnen */}
            <mesh position={[0, 0.6, 46]}>
                <boxGeometry args={[220, 1.2, 30]} />
                <meshStandardMaterial color="#b9b083" />
            </mesh>
            {[-68, 68].map((x) => (
                <mesh key={x} position={[x, 0.6, 20]}>
                    <boxGeometry args={[6, 1.2, 24]} />
                    <meshStandardMaterial color="#a8a08a" />
                </mesh>
            ))}
            {/* De hvite klippene i England på den andre siden */}
            <mesh position={[0, 4, -112]}>
                <boxGeometry args={[260, 8, 20]} />
                <meshStandardMaterial color="#eef0ea" />
            </mesh>
            <mesh position={[0, 8.2, -128]}>
                <boxGeometry args={[260, 0.6, 20]} />
                <meshStandardMaterial color="#7f9a5a" />
            </mesh>
            <Lektere synlig={beat >= 2} playing={playing} />
            {beat >= 3 &&
                [
                    [-40, -60],
                    [-8, -52],
                    [26, -64],
                    [56, -55],
                ].map(([x, z], i) => (
                    <group key={i} position={[x, 0, z]} rotation={[0, 0.1 * (i - 1.5), 0]}>
                        <Krigsskip />
                    </group>
                ))}
            {/* Ruta over Kanalen: stiplet linje av små klosser */}
            {beat <= 1 &&
                Array.from({ length: 14 }, (_, i) => (
                    <mesh key={i} position={[0, 0.4, 20 - i * 9]}>
                        <boxGeometry args={[1.2, 0.3, 4.2]} />
                        <meshStandardMaterial color="#fbbf24" emissive="#b45309" emissiveIntensity={0.5} />
                    </mesh>
                ))}
            {beat >= 4 && <Formasjon posisjon={[-6, 30, -40]} retning={Math.PI / 2} skala={1.3} />}
            <mesh ref={kupl} position={[0, 0, -40]} scale={0.001}>
                <sphereGeometry args={[70, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#f59e0b" transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            {beat <= 2 && <Lapp pos={[44, 3, 34]}>Frankrike</Lapp>}
            {beat <= 3 && <Lapp pos={[-50, 12, -112]}>England</Lapp>}
        </>
    );
}

/* ------------------------------------------------------------------ radar */

const MASTER = [-14, -5, 4];
const MAST_H = 22;

function Mast() {
    return (
        <group>
            {[
                [-1, -1],
                [1, -1],
                [-1, 1],
                [1, 1],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x * 0.6, MAST_H / 2, z * 0.6]} rotation={[z * 0.04, 0, -x * 0.04]}>
                    <boxGeometry args={[0.18, MAST_H, 0.18]} />
                    <meshStandardMaterial color="#374151" />
                </mesh>
            ))}
            {[4, 9, 14, 19].map((y) => (
                <mesh key={y} position={[0, y, 0]}>
                    <boxGeometry args={[2.6 - y * 0.05, 0.14, 2.6 - y * 0.05]} />
                    <meshStandardMaterial color="#4b5563" />
                </mesh>
            ))}
            <mesh position={[0, MAST_H - 1, 0]}>
                <boxGeometry args={[5, 0.12, 0.12]} />
                <meshStandardMaterial color="#374151" />
            </mesh>
        </group>
    );
}

/** En bue i bakkeplanet som vokser ut fra midten og blir stående. */
function Bue({
    radius,
    farge,
    retning,
    forsinkelse,
    playing,
}: {
    radius: number;
    farge: string;
    retning: 1 | -1;
    forsinkelse: number;
    playing: boolean;
}) {
    const ref = useRef<THREE.Mesh>(null);
    const tid = useRef(0);
    const geo = useMemo(() => new THREE.TorusGeometry(radius, 0.35, 6, 48, Math.PI), [radius]);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        tid.current += dt;
        const m = ref.current;
        if (!m) return;
        const u = Math.min(Math.max((tid.current - forsinkelse) / 1.4, 0), 1);
        const s = Math.max(u, 0.001);
        m.scale.set(s, s, s);
        m.visible = u > 0.01;
    });
    return (
        <mesh ref={ref} geometry={geo} rotation={[retning * (Math.PI / 2), 0, 0]} scale={0.001}>
            <meshStandardMaterial color={farge} emissive={farge} emissiveIntensity={0.6} transparent opacity={0.85} />
        </mesh>
    );
}

function Radar({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -120]}>
                <planeGeometry args={[400, 240]} />
                <meshStandardMaterial color="#4f86a8" emissive="#1d4a66" emissiveIntensity={0.4} />
            </mesh>
            {/* Landet bak kysten */}
            <mesh position={[0, -1.5, 50]}>
                <boxGeometry args={[400, 5, 100]} />
                <meshStandardMaterial color={GRESS} />
            </mesh>
            {MASTER.map((x) => (
                <group key={x} position={[x, 1, 6]}>
                    <Mast />
                </group>
            ))}
            {/* Hytta med radarskjermene. Åpen mot kameraet. */}
            <group position={[13, 1, 8]}>
                <mesh position={[0, 1.4, -1.6]}>
                    <boxGeometry args={[5, 2.8, 0.2]} />
                    <meshStandardMaterial color="#9a8f78" />
                </mesh>
                {[-2.5, 2.5].map((x) => (
                    <mesh key={x} position={[x, 1.4, 0]}>
                        <boxGeometry args={[0.2, 2.8, 3.4]} />
                        <meshStandardMaterial color="#9a8f78" />
                    </mesh>
                ))}
                <mesh position={[0, 2.9, 0]}>
                    <boxGeometry args={[5.4, 0.2, 3.6]} />
                    <meshStandardMaterial color="#4b5563" />
                </mesh>
                <mesh position={[0, 0.75, -1.0]}>
                    <boxGeometry args={[3.6, 0.1, 0.9]} />
                    <meshStandardMaterial color="#6b4f35" />
                </mesh>
                <mesh position={[-0.6, 1.25, -1.3]}>
                    <boxGeometry args={[0.9, 0.8, 0.4]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
                <mesh position={[-0.6, 1.3, -1.08]}>
                    <circleGeometry args={[0.3, 24]} />
                    <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={1.2} />
                </mesh>
                <group position={[-0.6, 0, -0.3]} rotation={[0, Math.PI, 0]}>
                    <Person farge="#1e3a8a" sitter har="#6b3e1f" />
                </group>
                <group position={[1.0, 0, -0.3]} rotation={[0, Math.PI, 0]}>
                    <Person farge="#1e3a8a" sitter har="#2b1d10" />
                </group>
            </group>
            {/* Jagerfly som venter på bakken inne i landet */}
            {[
                [-26, 36],
                [-18, 40],
                [-10, 36],
            ].map(([x, z], i) => (
                <group key={i} position={[x, 1.9, z]} rotation={[0, Math.PI / 2, 0.1]}>
                    <Spitfire enkel />
                </group>
            ))}
            {beat >= 2 && beat <= 3 &&
                [24, 48, 72, 96].map((r, i) => (
                    <group key={r} position={[-5, MAST_H - 1, 6]}>
                        <Bue radius={r} farge="#22c55e" retning={-1} forsinkelse={i * 0.5} playing={playing} />
                    </group>
                ))}
            {beat === 3 && <Formasjon posisjon={[-4, 10, -112]} retning={Math.PI / 2} skala={1.5} />}
            {beat === 3 &&
                [20, 45, 70].map((r, i) => (
                    <group key={r} position={[-4, 10, -112]}>
                        <Bue radius={r} farge="#facc15" retning={1} forsinkelse={1 + i * 0.5} playing={playing} />
                    </group>
                ))}
            {beat === 1 && <Lapp pos={[-18, 5, 38]}>Venter på varsel</Lapp>}
        </>
    );
}

/* ------------------------------------------------------------------ de få */

const PILOTER = [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5];

function Flagg({ farger, trekant }: { farger: [string, string]; trekant?: string }) {
    return (
        <group>
            <mesh position={[0, 1.1, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 2.2, 8]} />
                <meshStandardMaterial color="#e5e7eb" />
            </mesh>
            <mesh position={[0.4, 2.0, 0]}>
                <boxGeometry args={[0.8, 0.25, 0.02]} />
                <meshStandardMaterial color={farger[0]} />
            </mesh>
            <mesh position={[0.4, 1.75, 0]}>
                <boxGeometry args={[0.8, 0.25, 0.02]} />
                <meshStandardMaterial color={farger[1]} />
            </mesh>
            {trekant && (
                <mesh position={[0.12, 1.875, 0.015]} rotation={[0, 0, -Math.PI / 2]}>
                    <circleGeometry args={[0.29, 3]} />
                    <meshStandardMaterial color={trekant} />
                </mesh>
            )}
        </group>
    );
}

function DeFaa({ beat }: { beat: number }) {
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[200, 120]} />
                <meshStandardMaterial color="#8aa35c" />
            </mesh>
            {[-9, -3, 3, 9].map((x, i) => (
                <group key={x} position={[x, 0.9, -6 - (i % 2)]} rotation={[0, Math.PI / 2, 0.1]}>
                    <Spitfire enkel />
                </group>
            ))}
            {PILOTER.map((x, i) => {
                if (i === 5 && beat === 2) return null;
                return (
                    <group key={x} position={[x, 0, 0]}>
                        <Person farge={i % 2 ? '#6b5a3e' : '#7a6a4a'} har={['#4b3621', '#2b1d10', '#a16207', '#4b3621', '#6b3e1f', '#2b1d10'][i]} />
                    </group>
                );
            })}
            {beat >= 1 && (
                <>
                    <group position={[-1.6, 0, 0.4]}>
                        <Flagg farger={['#f8fafc', '#dc2626']} />
                    </group>
                    <group position={[0.2, 0, 0.4]}>
                        <Flagg farger={['#f8fafc', '#dc2626']} trekant="#1d4ed8" />
                    </group>
                </>
            )}
            {beat === 2 && (
                <mesh position={[4.5, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.45, 0.6, 32]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
            )}
            {beat === 1 && <Lapp pos={[-1.2, 2.6, 0.4]}>Polen</Lapp>}
            {beat === 1 && <Lapp pos={[1.2, 3.1, 0.4]}>Tsjekkoslovakia</Lapp>}
        </>
    );
}

/* ------------------------------------------------------------------ scene */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b, t) => kameraFor(modus, b, t), beat, playing);
    const fjern = modus === 'kanalen' || modus === 'radar' ? 340 : 220;
    return (
        <>
            <color attach="background" args={[HIMMEL[modus]]} />
            <fog attach="fog" args={[HIMMEL[modus], 60, fjern]} />
            <hemisphereLight args={['#ffffff', '#6b7a4b', 1.4]} />
            <directionalLight position={modus === 'defaa' ? [-30, 20, 30] : [30, 50, 20]} intensity={modus === 'defaa' ? 1.4 : 1.8} color={modus === 'defaa' ? '#ffd2a0' : '#ffffff'} />
            {modus === 'flyplass' && <Flyplass beat={beat} playing={playing} />}
            {modus === 'kanalen' && <Kanalen beat={beat} playing={playing} />}
            {modus === 'radar' && <Radar beat={beat} playing={playing} />}
            {modus === 'defaa' && <DeFaa beat={beat} />}
        </>
    );
}

export function StorbritanniaFlyplass({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'flyplass';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const liste = LAPPER[modus];
    const lapp = liste[Math.min(beat, liste.length - 1)];
    const sitat = modus === 'defaa' && beat === 3;
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 600, position: [-9, 2.4, 9] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>

            {sitat && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0"
                    style={{ background: 'rgba(15, 23, 42, 0.62)' }}
                />
            )}
            {!sitat && <StorbritanniaBrikke tekst={lapp} />}

            <AnimatePresence>
                {sitat && (
                    <motion.div
                        key="sitat"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex items-center justify-center"
                    >
                        <div className="rounded-3xl bg-white px-10 py-8 shadow-2xl text-center" style={{ width: '70%' }}>
                            <div className="text-2xl font-bold" style={{ color: '#475569' }}>
                                Winston Churchill i en tale, 20. august 1940:
                            </div>
                            <div className="text-5xl font-black mt-4 leading-tight" style={{ color: '#0f172a' }}>
                                «Aldri har så mange skyldt så meget til så få»
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {modus === 'kanalen' && beat === 2 && (
                <Kort tittel="over 1000" tekst="elvelektere og andre båter, samlet i havnene" />
            )}
            {modus === 'flyplass' && beat === 2 && <Kort tittel="Ring, ring!" tekst="Telefonen i brakka" />}
            {modus === 'radar' && beat === 3 && (
                <Kort tittel="Ekko" tekst="Tiden ekkoet bruker, viser hvor langt unna flyene er" />
            )}
            {modus === 'radar' && beat === 4 && (
                <Kort tittel="Mange unge kvinner" tekst="fra kvinneavdelingen i flyvåpenet satt ved skjermene" />
            )}
            {modus === 'defaa' && beat === 0 && <Kort tittel="Svært unge" tekst="Få var eldre enn 22 år" />}
            {modus === 'defaa' && beat === 2 && (
                <Kort tittel="Våren 1941" tekst="De første norske kom fra Little Norway i Canada" />
            )}
            {modus === 'defaa' && beat === 4 && <Kort tittel="«De få»" tekst="kallenavnet på pilotene i slaget" />}
            {modus === 'kanalen' && beat === 5 && (
                <Kort tittel="Luftherredømme" tekst="så stor kontroll over himmelen at fienden ikke klarer å stoppe deg" />
            )}
        </div>
    );
}

function Kort({ tittel, tekst }: { tittel: string; tekst: string }) {
    return (
        <motion.div
            key={tittel}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute rounded-2xl bg-white px-5 py-4 shadow-xl"
            style={{ right: '4%', bottom: '7%', width: '38%' }}
        >
            <div className="text-3xl font-black" style={{ color: '#0f172a' }}>
                {tittel}
            </div>
            <div className="text-xl font-semibold" style={{ color: '#475569' }}>
                {tekst}
            </div>
        </motion.div>
    );
}
