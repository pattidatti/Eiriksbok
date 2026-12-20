import { useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { FARGE, damp, useBeatTid, v } from './felles';
import { RockKort, RockOverskrift } from './RockOverskrift';

/**
 * Det lille studioet til Sun Records i Memphis, i 3D. Ingen person står i studioet: mikrofonen
 * er hovedpersonen.
 *
 * «rockabilly»: mikrofonen, den akustiske gitaren og kontrabassen. Ekko rundt mikrofonen, bassen
 * som klasker, og til slutt elgitaren (twang).
 * «elvis»: mikrofonen i lyskjeglen (1954), en plate over den, to strømmer (rhythm and blues og
 * country) som går inn i mikrofonen, plater som flyr ut i verden (1956), og en stjerne.
 */

type Modus = 'rockabilly' | 'elvis';

interface Kamera {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kamera(modus: Modus, beat: number, t: number): Kamera {
    const s = Math.min(t, 8);
    if (modus === 'rockabilly') {
        switch (beat) {
            case 0:
                return { pos: v(0.5, 2.6, 8.6 - s * 0.15), se: v(0, 1.4, -1) };
            case 1:
                return { pos: v(-0.6, 2.2, 6.6), se: v(0, 1.4, -0.6) };
            case 2:
                return { pos: v(-1.2, 1.8, 4.6), se: v(-1.3, 1.1, -0.8) };
            case 3:
                return { pos: v(0.3, 1.8, 3.4), se: v(0, 1.6, 0) };
            case 4:
                return { pos: v(2.9, 1.8, 3.6), se: v(1.7, 1.3, -0.8) };
            default:
                return { pos: v(1.2, 1.7, 4.4), se: v(0.6, 1.0, 0.6) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0.4, 1.9, 4.8 - s * 0.1), se: v(0, 1.5, 0) };
        case 1:
            return { pos: v(0, 2.6, 6.2), se: v(0, 2.1, 0) };
        case 2:
            return { pos: v(0, 2.5, 7.4), se: v(0, 1.6, 0) };
        case 3:
            return { pos: v(0, 3.4, 10), se: v(0, 2.6, 0) };
        default:
            return { pos: v(0, 2.4, 6.2), se: v(0, 2.3, 0) };
    }
}

function Kamerastyring({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const klokke = useBeatTid(beat);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        const t = klokke(dt);
        const mal = kamera(modus, beat, t);
        if (forste.current) {
            camera.position.copy(mal.pos);
            se.current.copy(mal.se);
            forste.current = false;
        } else {
            camera.position.x = damp(camera.position.x, mal.pos.x, 1.6, dt);
            camera.position.y = damp(camera.position.y, mal.pos.y, 1.6, dt);
            camera.position.z = damp(camera.position.z, mal.pos.z, 1.6, dt);
            se.current.x = damp(se.current.x, mal.se.x, 1.6, dt);
            se.current.y = damp(se.current.y, mal.se.y, 1.6, dt);
            se.current.z = damp(se.current.z, mal.se.z, 1.6, dt);
        }
        camera.lookAt(se.current);
    });
    return null;
}

function Lapp({ pos, children }: { pos: [number, number, number]; children: ReactNode }) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div className="pointer-events-none" style={{ whiteSpace: 'nowrap' }}>
                {children}
            </div>
        </Html>
    );
}

function Chip({ tekst, farge }: { tekst: string; farge: string }) {
    return (
        <div className="px-4 py-1.5 rounded-xl shadow-lg font-display font-black text-2xl" style={{ background: farge, color: '#fff' }}>
            {tekst}
        </div>
    );
}

/* ----------------------------------------------------------------- Rommet */

function Rommet({ mork }: { mork: boolean }) {
    const vegg = mork ? '#c9bfae' : '#f1ead9';
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[12, 10]} />
                <meshStandardMaterial color={mork ? '#9c7f5c' : '#c9a77c'} />
            </mesh>
            <mesh position={[0, 2.5, -4]}>
                <planeGeometry args={[12, 5]} />
                <meshStandardMaterial color={vegg} />
            </mesh>
            {/* Lydplater på bakveggen. */}
            {[-3.6, -1.2, 1.2, 3.6].map((x) =>
                [1.6, 3.2].map((y) => (
                    <mesh key={`${x}-${y}`} position={[x, y, -3.97]}>
                        <planeGeometry args={[2, 1.3]} />
                        <meshStandardMaterial color={mork ? '#b5aa97' : '#e5dcc6'} />
                    </mesh>
                ))
            )}
            <mesh position={[-5, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[10, 5]} />
                <meshStandardMaterial color={vegg} />
            </mesh>
            {/* Vinduet til kontrollrommet, med båndopptakeren bak. */}
            <mesh position={[-4.95, 1.9, -1]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[2.8, 1.3]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            {[-1.6, -0.4].map((z) => (
                <mesh key={z} position={[-4.9, 2.0, z]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.32, 0.32, 0.05, 28]} />
                    <meshStandardMaterial color="#e2e8f0" />
                </mesh>
            ))}
        </group>
    );
}

function Mikrofon() {
    return (
        <group>
            <mesh position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.3, 0.34, 0.06, 28]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[0, 0.8, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 1.6, 10]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.72, 0]}>
                <capsuleGeometry args={[0.11, 0.2, 8, 20]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.25} />
            </mesh>
            {[-0.05, 0.03, 0.11].map((y) => (
                <mesh key={y} position={[0, 1.72 + y, 0]}>
                    <torusGeometry args={[0.112, 0.012, 6, 24]} />
                    <meshStandardMaterial color="#64748b" />
                </mesh>
            ))}
        </group>
    );
}

/** Gitarkropp: to flate skiver (nedre og øvre del), sett forfra. */
function Kropp({ nedre, ovre, avstand, farge, tykk }: { nedre: number; ovre: number; avstand: number; farge: string; tykk: number }) {
    return (
        <group>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[nedre, nedre, tykk, 40]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, avstand, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[ovre, ovre, tykk, 40]} />
                <meshStandardMaterial color={farge} />
            </mesh>
        </group>
    );
}

function AkustiskGitar() {
    return (
        <group position={[-1.8, 0, -0.9]} rotation={[0, 0.25, 0.08]}>
            <group position={[0, 0.55, 0]}>
                <Kropp nedre={0.42} ovre={0.32} avstand={0.45} farge="#c8862f" tykk={0.18} />
                <mesh position={[0, 0.35, 0.1]}>
                    <circleGeometry args={[0.12, 28]} />
                    <meshBasicMaterial color="#1c1917" />
                </mesh>
            </group>
            <mesh position={[0, 1.55, 0]}>
                <boxGeometry args={[0.1, 1.0, 0.07]} />
                <meshStandardMaterial color="#5b3a1e" />
            </mesh>
            <mesh position={[0, 2.12, 0]}>
                <boxGeometry args={[0.16, 0.22, 0.06]} />
                <meshStandardMaterial color="#3f2a1d" />
            </mesh>
            {/* Stativet. */}
            <mesh position={[0, 0.06, 0.15]}>
                <boxGeometry args={[0.6, 0.12, 0.4]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
        </group>
    );
}

function Kontrabass({ klask }: { klask: boolean }) {
    const strenger = useRef<THREE.Group>(null);
    const tid = useRef(0);
    useFrame((_, raw) => {
        tid.current += Math.min(raw, 0.05);
        if (strenger.current) strenger.current.position.z = 0.16 + (klask ? Math.max(0, Math.sin(tid.current * 9)) * 0.04 : 0);
    });
    return (
        <group position={[1.8, 0, -0.9]} rotation={[0, -0.25, -0.06]}>
            <group position={[0, 0.85, 0]}>
                <Kropp nedre={0.62} ovre={0.47} avstand={0.75} farge="#7c2d12" tykk={0.32} />
            </group>
            <mesh position={[0, 2.35, 0]}>
                <boxGeometry args={[0.12, 1.5, 0.1]} />
                <meshStandardMaterial color="#1c1917" />
            </mesh>
            <mesh position={[0, 3.15, 0]}>
                <sphereGeometry args={[0.1, 24, 16]} />
                <meshStandardMaterial color="#451a03" />
            </mesh>
            <group ref={strenger} position={[0, 0, 0.16]}>
                {[-0.045, -0.015, 0.015, 0.045].map((x) => (
                    <mesh key={x} position={[x, 1.85, 0.02]}>
                        <boxGeometry args={[0.008, 2.3, 0.008]} />
                        <meshBasicMaterial color="#e5e7eb" />
                    </mesh>
                ))}
            </group>
            <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.15, 8]} />
                <meshStandardMaterial color="#94a3b8" />
            </mesh>
        </group>
    );
}

function Elgitar() {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, raw) => {
        if (ref.current) ref.current.scale.setScalar(damp(ref.current.scale.x, 1, 4, Math.min(raw, 0.05)));
    });
    return (
        <group ref={ref} position={[0.75, 0, 0.7]} rotation={[0, -0.1, 0.12]} scale={0.01}>
            <group position={[0, 0.6, 0]}>
                <Kropp nedre={0.34} ovre={0.26} avstand={0.36} farge="#dc2626" tykk={0.1} />
                <mesh position={[0, 0.05, 0.06]}>
                    <circleGeometry args={[0.2, 28]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
            </group>
            <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[0.08, 1.0, 0.06]} />
                <meshStandardMaterial color="#e7c48b" />
            </mesh>
            <mesh position={[0, 2.06, 0]}>
                <boxGeometry args={[0.15, 0.22, 0.05]} />
                <meshStandardMaterial color="#e7c48b" />
            </mesh>
            <mesh position={[0, 0.06, 0.1]}>
                <boxGeometry args={[0.5, 0.12, 0.35]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
        </group>
    );
}

/** Ekko: ringer rundt mikrofonhodet som vokser fram og blir stående. */
function Ekko({ playing }: { playing: boolean }) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    useFrame((_, raw) => {
        tid.current += playing ? Math.min(raw, 0.05) : 0.05;
        refs.current.forEach((m, i) => {
            if (!m) return;
            const k = THREE.MathUtils.clamp((tid.current - 0.3 - i * 0.4) / 0.7, 0, 1);
            m.scale.setScalar((0.3 + i * 0.22) * (0.5 + 0.5 * k));
            (m.material as THREE.MeshBasicMaterial).opacity = k * (0.9 - i * 0.15);
        });
    });
    return (
        <group position={[0, 1.72, 0.05]}>
            {[0, 1, 2, 3, 4].map((i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                >
                    <torusGeometry args={[1, 0.025, 8, 48]} />
                    <meshBasicMaterial color={FARGE.rock} transparent opacity={0} />
                </mesh>
            ))}
        </group>
    );
}

/** Kuler som strømmer langs en linje inn mot mikrofonen. */
function Strom({ fra, farge, playing }: { fra: [number, number, number]; farge: string; playing: boolean }) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    const mal = useMemo(() => new THREE.Vector3(0, 1.72, 0), []);
    const start = useMemo(() => new THREE.Vector3(...fra), [fra]);
    useFrame((_, raw) => {
        tid.current += playing ? Math.min(raw, 0.05) : 0;
        refs.current.forEach((m, i) => {
            if (!m) return;
            const f = (tid.current * 0.35 + i / 8) % 1;
            m.position.lerpVectors(start, mal, f);
            m.position.y += Math.sin(f * Math.PI) * 0.6;
            m.scale.setScalar(1 - f * 0.6);
        });
    });
    return (
        <group>
            {Array.from({ length: 8 }, (_, i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                >
                    <sphereGeometry args={[0.13, 20, 14]} />
                    <meshBasicMaterial color={farge} />
                </mesh>
            ))}
        </group>
    );
}

const PLATE_MAL: [number, number, number][] = [
    [-3.4, 3.6, -1],
    [-2.2, 4.6, -1.5],
    [-0.8, 5.1, -1.6],
    [0.8, 5.1, -1.6],
    [2.2, 4.6, -1.5],
    [3.4, 3.6, -1],
    [-4.2, 2.3, -0.6],
    [4.2, 2.3, -0.6],
];

function Plate({ mal, forsinkelse, playing, stor = false }: { mal: [number, number, number]; forsinkelse: number; playing: boolean; stor?: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0.05;
        tid.current += dt;
        const g = ref.current;
        if (!g) return;
        if (tid.current < forsinkelse) {
            g.visible = false;
            return;
        }
        g.visible = true;
        g.position.x = damp(g.position.x, mal[0], 2.2, dt);
        g.position.y = damp(g.position.y, mal[1], 2.2, dt);
        g.position.z = damp(g.position.z, mal[2], 2.2, dt);
        g.rotation.z += dt * 1.5;
    });
    const s = stor ? 1.6 : 1;
    return (
        <group ref={ref} position={[0, 1.8, 0]} scale={s}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.45, 0.45, 0.03, 40]} />
                <meshStandardMaterial color="#111827" />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
                <circleGeometry args={[0.16, 28]} />
                <meshBasicMaterial color={stor ? '#f59e0b' : '#dc2626'} />
            </mesh>
        </group>
    );
}

function Stjerne() {
    const geo = useMemo(() => {
        const s = new THREE.Shape();
        for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 0.9 : 0.38;
            const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
            if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        s.closePath();
        return new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false });
    }, []);
    const ref = useRef<THREE.Mesh>(null);
    useFrame((_, raw) => {
        if (ref.current) ref.current.scale.setScalar(damp(ref.current.scale.x, 1, 3, Math.min(raw, 0.05)));
    });
    return (
        <mesh ref={ref} geometry={geo} position={[0, 3.3, 0]} scale={0.01}>
            <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.35} />
        </mesh>
    );
}

/** Lyskjeglen over mikrofonen: en flekk på gulvet (ikke glød på tingene, §3c punkt 77). */
function Lysflekk() {
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <circleGeometry args={[1.3, 40]} />
            <meshBasicMaterial color="#fef3c7" transparent opacity={0.85} />
        </mesh>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const elvis = modus === 'elvis';
    const farge = elvis ? '#d6cbb8' : '#f1ead9';
    return (
        <>
            <color attach="background" args={[farge]} />
            <fog attach="fog" args={[farge, 30, 80]} />
            <hemisphereLight args={['#fffaf0', '#8b7d6b', elvis ? 1.2 : 1.5]} />
            <directionalLight position={[4, 9, 7]} intensity={1.1} />
            <Kamerastyring modus={modus} beat={beat} playing={playing} />
            <Rommet mork={elvis} />
            <Mikrofon />
            {!elvis && <AkustiskGitar />}
            {!elvis && <Kontrabass klask={beat === 4 && playing} />}
            {!elvis && beat >= 5 && <Elgitar />}
            {!elvis && beat === 3 && <Ekko playing={playing} />}
            {elvis && <Lysflekk />}
            {elvis && beat === 1 && <Plate mal={[0, 2.75, 0]} forsinkelse={0.3} playing={playing} stor />}
            {elvis && beat === 2 && (
                <>
                    <Strom fra={[-4, 1.5, 0.5]} farge={FARGE.rnb} playing={playing} />
                    <Strom fra={[4, 1.5, 0.5]} farge={FARGE.country} playing={playing} />
                </>
            )}
            {elvis && beat === 3 && PLATE_MAL.map((m, i) => <Plate key={i} mal={m} forsinkelse={0.3 + i * 0.25} playing={playing} />)}
            {elvis && beat >= 4 && <Stjerne />}

            {/* Merkelapper over 3D. */}
            {!elvis && beat === 4 && (
                <>
                    <Lapp pos={[1.75, 0.55, -0.4]}>
                        <Chip tekst="kontrabass = ståbass" farge="#7c2d12" />
                    </Lapp>
                    <Lapp pos={[2.55, 1.75, -0.6]}>
                        <div className="px-3 py-1 rounded-xl font-display font-black text-3xl shadow-lg" style={{ background: '#fde047', color: '#0f172a' }}>
                            klask!
                        </div>
                    </Lapp>
                    <Lapp pos={[-1.15, 1.75, -0.9]}>
                        <Chip tekst="akustisk gitar" farge="#a16207" />
                    </Lapp>
                </>
            )}
            {!elvis && beat >= 5 && (
                <Lapp pos={[2.1, 1.0, 0.7]}>
                    <RockKort tittel="Elgitar: twang" tekst="lys og klirrende" farge="#dc2626" />
                </Lapp>
            )}
            {elvis && beat === 2 && (
                <>
                    <Lapp pos={[-2.5, 2.9, 0.5]}>
                        <RockKort tittel="Rhythm and blues" tekst="sang og scenestil fra svarte artister" farge={FARGE.rnb} />
                    </Lapp>
                    <Lapp pos={[2.5, 2.9, 0.5]}>
                        <RockKort tittel="Country" tekst="blandet inn" farge={FARGE.country} />
                    </Lapp>
                </>
            )}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    rockabilly: ['Sun Records i Memphis', 'Rockabilly', 'Carl Perkins, gitarist', 'Produsenten Sam Phillips', 'Akustisk gitar og kontrabass', 'Senere: elgitaren'],
    elvis: ['1954: Elvis Presley', 'Store norske leksikon', 'Sang og scenestil lært av svarte artister', 'Plateselskapet RCA', 'Popmusikkens første superstjerne'],
};

function Bunnkort({ k, children }: { k: string; children: ReactNode }) {
    return (
        <motion.div
            key={k}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute inset-x-0 flex justify-center"
            style={{ bottom: '6%' }}
        >
            {children}
        </motion.div>
    );
}

export function RockStudio({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'rockabilly';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const liste = OVERSKRIFT[modus];
    return (
        <div className="absolute inset-0">
            <Canvas resize={{ offsetSize: true }} dpr={dpr} camera={{ fov: 45, near: 0.1, far: 200, position: [0, 2.4, 8] }}>
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence>
                {modus === 'rockabilly' && beat === 0 && (
                    <Bunnkort k="sun">
                        <RockKort tittel="Et lite studio i Memphis" tekst="plateselskapet Sun Records, i sørstatene" farge={FARGE.rnb} />
                    </Bunnkort>
                )}
                {modus === 'rockabilly' && beat === 1 && (
                    <Bunnkort k="navn">
                        <div className="px-6 py-3 rounded-2xl shadow-xl text-center" style={{ background: '#fff', border: `4px solid ${FARGE.rock}` }}>
                            <div className="font-display font-black text-4xl" style={{ color: '#0f172a' }}>
                                rock + hillbilly = <span style={{ color: FARGE.rock }}>rockabilly</span>
                            </div>
                            <div className="text-xl font-semibold" style={{ color: '#334155' }}>
                                hillbilly: et gammelt ord for country fra landsbygda
                            </div>
                        </div>
                    </Bunnkort>
                )}
                {modus === 'rockabilly' && beat === 2 && (
                    <Bunnkort k="perkins">
                        <RockKort tittel="«countrymusikk med et beat»" tekst="slik beskrev Carl Perkins rockabilly" farge={FARGE.country} stor />
                    </Bunnkort>
                )}
                {modus === 'rockabilly' && beat === 3 && (
                    <Bunnkort k="ekko">
                        <div className="flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl" style={{ background: '#fff', border: `4px solid ${FARGE.rock}` }}>
                            <div className="font-display font-black text-2xl" style={{ color: FARGE.rock }}>
                                Mye ekko på stemmen. Tekstene handlet mest om:
                            </div>
                            {['jenter', 'biler', 'klær'].map((o) => (
                                <Chip key={o} tekst={o} farge={FARGE.rock} />
                            ))}
                        </div>
                    </Bunnkort>
                )}
                {modus === 'elvis' && beat === 0 && (
                    <Bunnkort k="1954">
                        <RockKort tittel="1954: «That's All Right»" tekst="Elvis Presley, i studioet til Sun Records" farge={FARGE.rock} stor />
                    </Bunnkort>
                )}
                {modus === 'elvis' && beat === 1 && (
                    <Bunnkort k="snl">
                        <RockKort tittel="En av de mest innflytelsesrike" tekst="hendelsene i rockens historie, ifølge leksikonet" farge="#b45309" />
                    </Bunnkort>
                )}
                {modus === 'elvis' && beat === 3 && (
                    <Bunnkort k="rca">
                        <RockKort tittel="RCA, 1956: «Heartbreak Hotel»" tekst="gjennombrudd over hele verden" farge="#dc2626" stor />
                    </Bunnkort>
                )}
                {modus === 'elvis' && beat >= 4 && (
                    <Bunnkort k="stjerne">
                        <RockKort tittel="Popmusikkens første superstjerne" tekst="ifølge Store norske leksikon" farge="#ca8a04" stor />
                    </Bunnkort>
                )}
            </AnimatePresence>
            {modus === 'rockabilly' && (
                <Oversiktskart
                    utsnitt={[
                        [-91, 34.4],
                        [-89, 35.8],
                    ]}
                    omrade={[
                        [-126, 23],
                        [-64, 51],
                    ]}
                    plassering="oppe-hoyre"
                    synlig={beat === 0}
                    etikett="Memphis, USA"
                />
            )}
            <RockOverskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
