import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { damp, REGNBUE, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Lys i 3D, i tre modus:
 * - prisme: en hvit stråle treffer et prisme og blir til mange farger.
 * - telle: én lysende gud over landskapet (monoteisme), så et gudeselskap i ring (polyteisme).
 * - brahman: de mange gudene, så lyset bak dem (brahman), atman i mennesket, og prismet.
 */

type Modus = 'prisme' | 'telle' | 'brahman';

const TEKST: Record<Modus, (string | null)[]> = {
    prisme: ['Ett hvitt lys', 'Prismet: mange farger', 'Ett lys, eller mange?'],
    telle: [
        'Hvor mange guder?',
        'Monoteisme: én gud',
        'Monoteisme: én gud',
        'Polyteisme: mange guder',
        'Panteon: et gudeselskap',
        'Ingen av dem kan alt',
    ],
    brahman: [
        'Hinduismen: mange guder?',
        'Brahman: bak alle gudene',
        'Atman: brahman i mennesket',
        'Uten form og med form',
        'Noen mener: én gud, tusen former',
    ],
};

/** Prismet står i origo. Strålen kommer fra venstre, fargene går ut til høyre. */
const PRISME = v(0, 3, 0);
const VIFTE = REGNBUE.map((_, i) => -0.33 + (i / (REGNBUE.length - 1)) * 0.66);
const VIFTE_LENGDE = 16;

/** Gudene i brahman-modus står der fargene ender. */
const GUDEPLASS = VIFTE.map((a) =>
    v(PRISME.x + Math.cos(a) * VIFTE_LENGDE, 0, PRISME.z - Math.sin(a) * VIFTE_LENGDE)
);

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'prisme') {
        switch (beat) {
            case 0:
                return { pos: v(-12, 5, 16), se: v(-6, 3, 0) };
            case 1:
                return { pos: v(2, 6, 20), se: v(4, 3, 0) };
            default:
                return { pos: v(-2 + rolig(t) * 0.15, 12, 30), se: v(2, 2, 0) };
        }
    }
    if (modus === 'telle') {
        switch (beat) {
            case 0:
                return { pos: v(0, 4, 26), se: v(0, 6, 0) };
            case 1:
            case 2:
                return { pos: v(-3, 5, 24), se: v(0, 10, 0) };
            case 3:
                return { pos: v(0, 9, 22), se: v(0, 2, 0) };
            case 4:
                return { pos: v(Math.sin(rolig(t) * 0.08) * 10, 11, 20), se: v(0, 2, 0) };
            default:
                return { pos: v(0, 7, 17), se: v(0, 2.5, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(4, 6, 18), se: v(15, 2, 0) };
        case 1:
            return { pos: v(-1, 11, 34), se: v(-1, 2, 0) };
        case 2:
            return { pos: v(-12, 7, 27), se: v(-5, 2.5, 6) };
        case 3:
            return { pos: v(-1, 12, 36), se: v(-1, 2, 0) };
        default:
            return { pos: v(-3 + rolig(t) * 0.15, 17, 40), se: v(-1, 1, 0) };
    }
}

function Kamera({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const tid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(v(0, 0, 0));
    const forste = useRef(true);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const mal = kameraFor(modus, beat, tid.current);
        if (forste.current) {
            camera.position.copy(mal.pos);
            se.current.copy(mal.se);
            forste.current = false;
        } else {
            const k = 1 - Math.exp(-1.3 * dt);
            camera.position.lerp(mal.pos, k);
            se.current.lerp(mal.se, k);
        }
        camera.lookAt(se.current);
    });
    return null;
}

/** En stråle fra a til b som vokser fram etter `andel` (0-1). */
function Straale({
    fra,
    til,
    farge,
    synlig,
    tykkelse = 0.18,
}: {
    fra: THREE.Vector3;
    til: THREE.Vector3;
    farge: string;
    synlig: boolean;
    tykkelse?: number;
}) {
    const ref = useRef<THREE.Group>(null);
    const { lengde, quat } = useMemo(() => {
        const d = til.clone().sub(fra);
        const q = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), d.clone().normalize());
        return { lengde: d.length(), quat: q };
    }, [fra, til]);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = Math.max(rawDt, 0.001);
        const s = damp(g.scale.y, synlig ? 1 : 0.001, 2.2, dt);
        g.scale.set(1, s, 1);
        g.visible = s > 0.01;
    });
    return (
        <group position={fra} quaternion={quat}>
            <group ref={ref} scale={[1, 0.001, 1]}>
                <mesh position={[0, lengde / 2, 0]}>
                    <cylinderGeometry args={[tykkelse, tykkelse, lengde, 10]} />
                    <meshBasicMaterial color={farge} toneMapped={false} />
                </mesh>
            </group>
        </group>
    );
}

function Prismet({ synlig = true }: { synlig?: boolean }) {
    if (!synlig) return null;
    return (
        <group position={PRISME}>
            <mesh rotation={[0, Math.PI / 2, 0]}>
                <cylinderGeometry args={[2, 2, 3.2, 3]} />
                <meshStandardMaterial
                    color="#e0f2fe"
                    emissive="#7dd3fc"
                    emissiveIntensity={0.35}
                    transparent
                    opacity={0.6}
                    roughness={0.1}
                />
            </mesh>
            <mesh position={[0, -2.4, 0]}>
                <cylinderGeometry args={[1.2, 1.5, 1.4, 16]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
        </group>
    );
}

function Gulv({ farge = '#1e293b' }: { farge?: string }) {
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
            <circleGeometry args={[60, 48]} />
            <meshStandardMaterial color={farge} emissive="#0f172a" emissiveIntensity={0.4} />
        </mesh>
    );
}

/** En enkel figur: kropp og hode. Høyden skiller dem. */
function Figur({
    farge,
    hoyde = 1,
    lys = false,
    emissiv = 0.25,
}: {
    farge: string;
    hoyde?: number;
    lys?: boolean;
    emissiv?: number;
}) {
    return (
        <group scale={hoyde}>
            <mesh position={[0, 1.2, 0]}>
                <cylinderGeometry args={[0.45, 0.8, 2.4, 20]} />
                <meshStandardMaterial color={farge} emissive={farge} emissiveIntensity={emissiv} />
            </mesh>
            <mesh position={[0, 2.95, 0]}>
                <sphereGeometry args={[0.55, 32, 24]} />
                <meshStandardMaterial color={farge} emissive={farge} emissiveIntensity={emissiv} />
            </mesh>
            {lys && (
                <mesh position={[0, 1.7, 0.6]}>
                    <sphereGeometry args={[0.28, 24, 16]} />
                    <meshBasicMaterial color="#ffffff" toneMapped={false} />
                </mesh>
            )}
        </group>
    );
}

function Etikett({
    pos,
    children,
    farge = '#0f172a',
}: {
    pos: [number, number, number];
    children: string;
    farge?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div
                className="px-4 py-1.5 rounded-xl bg-white/95 shadow-lg font-display font-black text-2xl whitespace-nowrap"
                style={{ color: farge }}
            >
                {children}
            </div>
        </Html>
    );
}

function PrismeScene({ beat }: { beat: number }) {
    const fra = useMemo(() => v(-30, 3, 0), []);
    const ender = useMemo(
        () =>
            VIFTE.map((a) =>
                v(
                    PRISME.x + Math.cos(a) * VIFTE_LENGDE,
                    3 - 1.4,
                    PRISME.z - Math.sin(a) * VIFTE_LENGDE
                )
            ),
        []
    );
    return (
        <>
            <Gulv />
            <Straale fra={fra} til={PRISME} farge="#ffffff" synlig tykkelse={0.22} />
            <Prismet />
            {REGNBUE.map((f, i) => (
                <Straale key={f} fra={PRISME} til={ender[i]} farge={f} synlig={beat >= 1} />
            ))}
            {/* Fargeflekker på veggen der strålene ender */}
            {beat >= 1 &&
                REGNBUE.map((f, i) => (
                    <mesh
                        key={f}
                        position={[ender[i].x, 0.02, ender[i].z]}
                        rotation={[-Math.PI / 2, 0, 0]}
                    >
                        <circleGeometry args={[0.9, 24]} />
                        <meshBasicMaterial
                            color={f}
                            transparent
                            opacity={0.55}
                            toneMapped={false}
                        />
                    </mesh>
                ))}
            {beat >= 2 && <Etikett pos={[-14, 5.5, 0]}>Ett lys</Etikett>}
            {beat >= 2 && <Etikett pos={[15, 6, 0]}>Mange farger</Etikett>}
        </>
    );
}

const GUDER_RING = [
    { farge: '#dc2626', h: 1.35 },
    { farge: '#2563eb', h: 1.0 },
    { farge: '#16a34a', h: 1.1 },
    { farge: '#ca8a04', h: 0.9 },
    { farge: '#9333ea', h: 1.05 },
    { farge: '#0891b2', h: 0.95 },
    { farge: '#ea580c', h: 1.15 },
    { farge: '#db2777', h: 0.85 },
];

function TelleScene({ beat }: { beat: number }) {
    const sol = useRef<THREE.Mesh>(null);
    const ring = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const dt = Math.max(rawDt, 0.001);
        const s = sol.current;
        if (s) {
            const mal = beat === 1 || beat === 2 ? 1 : 0.001;
            const k = damp(s.scale.x, mal, 2.4, dt);
            s.scale.setScalar(k);
            s.visible = k > 0.02;
        }
        const r = ring.current;
        if (r) {
            const mal = beat >= 3 ? 1 : 0.001;
            const k = damp(r.scale.x, mal, 2.4, dt);
            r.scale.setScalar(k);
            r.visible = k > 0.02;
        }
    });
    return (
        <>
            {/* Landskapet */}
            <mesh position={[0, -40, -10]} scale={[2.4, 1, 1.4]}>
                <sphereGeometry args={[40, 40, 20]} />
                <meshStandardMaterial color="#365314" emissive="#1a2e05" emissiveIntensity={0.5} />
            </mesh>
            <mesh ref={sol} position={[0, 13, -6]} scale={0.001}>
                <sphereGeometry args={[2.6, 32, 24]} />
                <meshBasicMaterial color="#fef9c3" toneMapped={false} />
            </mesh>
            {(beat === 1 || beat === 2) && (
                <mesh position={[0, 13, -6.5]}>
                    <circleGeometry args={[5.5, 40]} />
                    <meshBasicMaterial
                        color="#fde68a"
                        transparent
                        opacity={0.3}
                        toneMapped={false}
                    />
                </mesh>
            )}
            <group ref={ring} scale={0.001}>
                {/* Plattformen gudene står på */}
                <mesh position={[0, 0.3, 0]}>
                    <cylinderGeometry args={[7.5, 8, 0.6, 40]} />
                    <meshStandardMaterial
                        color="#e7e5e4"
                        emissive="#78716c"
                        emissiveIntensity={0.2}
                    />
                </mesh>
                {GUDER_RING.map((g, i) => {
                    const a = (i / GUDER_RING.length) * Math.PI * 2;
                    return (
                        <group key={i} position={[Math.sin(a) * 5.5, 0.6, Math.cos(a) * 5.5]}>
                            <Figur farge={g.farge} hoyde={g.h} />
                        </group>
                    );
                })}
                {/* Linjer mellom dem: de henger sammen som en familie */}
                {beat >= 4 &&
                    GUDER_RING.map((_, i) => {
                        const a = (i / GUDER_RING.length) * Math.PI * 2;
                        const b = ((i + 1) / GUDER_RING.length) * Math.PI * 2;
                        const p1 = v(Math.sin(a) * 5.5, 4.4, Math.cos(a) * 5.5);
                        const p2 = v(Math.sin(b) * 5.5, 4.4, Math.cos(b) * 5.5);
                        return (
                            <Straale
                                key={i}
                                fra={p1}
                                til={p2}
                                farge="#fbbf24"
                                synlig
                                tykkelse={0.07}
                            />
                        );
                    })}
            </group>
            {beat === 5 && (
                <>
                    <Etikett pos={[0, 5.8, 5.5]} farge="#b91c1c">
                        Tor: kan bli lurt
                    </Etikett>
                    <Etikett pos={[-5.5, 5.4, 0]} farge="#c2410c">
                        Zevs: kan bli sint
                    </Etikett>
                </>
            )}
        </>
    );
}

function BrahmanScene({ beat }: { beat: number }) {
    const kilde = useMemo(() => v(-17, 3, 0), []);
    const tilGud = useMemo(() => GUDEPLASS.map((p) => v(p.x, 2.4, p.z)), []);
    return (
        <>
            <Gulv farge="#292524" />
            {/* Gudene med form */}
            {GUDEPLASS.map((p, i) => (
                <group key={i} position={p}>
                    <Figur farge={REGNBUE[i]} hoyde={0.85} emissiv={beat >= 1 ? 0.6 : 0.3} />
                </group>
            ))}
            {/* Brahman: lyset bak alt */}
            {beat >= 1 && (
                <mesh position={kilde}>
                    <sphereGeometry args={[2.2, 32, 24]} />
                    <meshBasicMaterial color="#ffffff" toneMapped={false} />
                </mesh>
            )}
            <Straale fra={kilde} til={PRISME} farge="#ffffff" synlig={beat >= 1} tykkelse={0.22} />
            <Prismet synlig={beat >= 1} />
            {REGNBUE.map((f, i) => (
                <Straale key={f} fra={PRISME} til={tilGud[i]} farge={f} synlig={beat >= 1} />
            ))}
            {/* Tusen former: flere guder kommer fram bak de første */}
            {beat >= 4 &&
                Array.from({ length: 21 }, (_, i) => {
                    const vinkel = -0.5 + (i / 20) * 1.0;
                    const r = 21 + (i % 3) * 2.2;
                    return (
                        <group
                            key={`ekstra-${i}`}
                            position={[Math.cos(vinkel) * r, 0, -Math.sin(vinkel) * r]}
                        >
                            <Figur farge={REGNBUE[i % REGNBUE.length]} hoyde={0.7} emissiv={0.5} />
                        </group>
                    );
                })}
            {/* Mennesket med atman */}
            <group position={[-8, 0, 9]}>
                <Figur farge="#a8a29e" hoyde={0.9} lys={beat >= 2} emissiv={0.15} />
            </group>
            {beat === 2 && <Etikett pos={[-8, 4.4, 9]}>Atman</Etikett>}
            {beat === 1 && <Etikett pos={[-17, 6.6, 0]}>Brahman</Etikett>}
            {beat >= 3 && <Etikett pos={[-17, 6.6, 0]}>Brahman uten form</Etikett>}
            {beat >= 3 && <Etikett pos={[16, 5.6, 0]}>Brahman med form</Etikett>}
        </>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const bakgrunn = modus === 'telle' ? (beat >= 3 ? '#1e3a5f' : '#1e293b') : '#0b1020';
    return (
        <>
            <color attach="background" args={[bakgrunn]} />
            <fog attach="fog" args={[bakgrunn, 40, 110]} />
            <ambientLight intensity={0.7} />
            <hemisphereLight args={['#e0f2fe', '#1e293b', 0.8]} />
            <directionalLight position={[10, 20, 12]} intensity={1.3} />
            <Kamera modus={modus} beat={beat} playing={playing} />
            {modus === 'prisme' && <PrismeScene beat={beat} />}
            {modus === 'telle' && <TelleScene beat={beat} />}
            {modus === 'brahman' && <BrahmanScene beat={beat} />}
        </>
    );
}

const TREKK = ['hellig', 'kan alt', 'vet alt', 'god', 'har skapt verden', 'blander seg inn'];

export function GudsbildeLys({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'prisme';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 300, position: [0, 6, 26] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence>
                {modus === 'telle' && beat === 0 && (
                    <motion.div
                        key="tell"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-0 top-[28%] flex justify-center items-center gap-10"
                    >
                        <span
                            className="font-display font-black text-white"
                            style={{ fontSize: '7rem' }}
                        >
                            1
                        </span>
                        <span
                            className="font-display font-black text-amber-300"
                            style={{ fontSize: '7rem' }}
                        >
                            ?
                        </span>
                        <span
                            className="font-display font-black text-white"
                            style={{ fontSize: '5rem' }}
                        >
                            mange
                        </span>
                    </motion.div>
                )}
                {modus === 'telle' && beat === 2 && (
                    <motion.div
                        key="trekk"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-0 bottom-[7%] flex justify-center"
                    >
                        <div
                            className="flex flex-wrap justify-center gap-3"
                            style={{ maxWidth: '82%' }}
                        >
                            {TREKK.map((t, i) => (
                                <motion.div
                                    key={t}
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.25 * i }}
                                    className="px-5 py-2 rounded-2xl bg-amber-100 text-amber-900 font-display font-black text-3xl shadow-lg"
                                >
                                    {t}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
                {modus === 'telle' && beat === 3 && (
                    <motion.div
                        key="eksempler"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-0 bottom-[7%] flex justify-center"
                    >
                        <div className="flex gap-3">
                            {['norrøn', 'gresk', 'romersk', 'egyptisk'].map((t, i) => (
                                <motion.div
                                    key={t}
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 * i }}
                                    className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-black text-3xl shadow-lg"
                                >
                                    {t}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <Brikke tekst={tekst} nokkel={`${modus}-${tekst}`} />
        </div>
    );
}
