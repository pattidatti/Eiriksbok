import { useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { rolig } from '../../stil/kamera';

/**
 * Rommene i 3D. «turing»: du skriver med noen bak en vegg, et menneske eller en maskin.
 * «kinesisk»: Searles kinesiske rom, med lapper som kommer inn gjennom en luke, personen med
 * regelboka og lappen som går ut igjen. «ansvar»: samme rom, men med en maskin der personen satt.
 */

type Modus = 'turing' | 'kinesisk' | 'ansvar';

function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'turing') {
        switch (beat) {
            case 0:
                return { pos: v(8 - rolig(t) * 0.15, 6.5, 9.5), se: v(0, 0.9, -0.8) };
            case 1:
                return { pos: v(2.2, 3.2, 8.2), se: v(0, 1.4, 3.4) };
            case 2:
                return { pos: v(0, 12, 4), se: v(0, 0, -2.8) };
            default:
                return { pos: v(5.8, 3.4, 0.4), se: v(2.4, 1, -3.3) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(10 - rolig(t) * 0.15, 5.5, 13), se: v(0, 1.2, 0) };
        case 1:
            return { pos: v(-4, 10, 8), se: v(-1, 0.4, 0) };
        case 2:
            return { pos: v(2, 3.6, 4.2), se: v(0, 0.9, 0) };
        case 3:
            return { pos: v(0, 8, 13), se: v(0, 0.8, 0) };
        default: {
            const a = 0.4 + rolig(t) * 0.05;
            return { pos: v(Math.sin(a) * 16, 9, Math.cos(a) * 16), se: v(0, 1, 0) };
        }
    }
}

/** Menneskefigur av primitiver. Står på (0, 0, 0). */
function Person({ farge, sitter = false }: { farge: string; sitter?: boolean }) {
    const y = sitter ? -0.35 : 0;
    return (
        <group position={[0, y, 0]}>
            <mesh position={[0, 0.75, 0]}>
                <capsuleGeometry args={[0.3, 0.8, 4, 12]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.6, 0]}>
                <sphereGeometry args={[0.25, 32, 24]} />
                <meshStandardMaterial color="#e0b98a" />
            </mesh>
        </group>
    );
}

/** Pult med skjerm som lyser. Fronten vender mot +z. */
function PultMedSkjerm({ skjerm = '#7dd3fc' }: { skjerm?: string }) {
    return (
        <group>
            <mesh position={[0, 0.75, 0]}>
                <boxGeometry args={[1.8, 0.1, 0.9]} />
                <meshStandardMaterial color="#92400e" />
            </mesh>
            {[-0.8, 0.8].map((x) => (
                <mesh key={x} position={[x, 0.35, 0]}>
                    <boxGeometry args={[0.08, 0.7, 0.8]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
            ))}
            <mesh position={[0, 1.3, -0.25]}>
                <boxGeometry args={[1.1, 0.7, 0.06]} />
                <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0, 1.3, -0.215]}>
                <planeGeometry args={[1.0, 0.6]} />
                <meshStandardMaterial color={skjerm} emissive={skjerm} emissiveIntensity={0.8} />
            </mesh>
        </group>
    );
}

/** Datamaskin: et tårn med lys. */
function Maskin({ lys }: { lys: number }) {
    return (
        <group>
            <mesh position={[0, 0.9, 0]}>
                <boxGeometry args={[1, 1.8, 0.9]} />
                <meshStandardMaterial color="#1e293b" />
            </mesh>
            {[0, 1, 2, 3].map((i) => (
                <mesh key={i} position={[0, 0.4 + i * 0.38, 0.46]}>
                    <boxGeometry args={[0.7, 0.08, 0.02]} />
                    <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={lys} />
                </mesh>
            ))}
        </group>
    );
}

/** En lapp med tegn, liggende flatt. */
function Lapp() {
    return (
        <group>
            <mesh>
                <boxGeometry args={[0.6, 0.02, 0.42]} />
                <meshStandardMaterial color="#ffffff" emissive="#64748b" emissiveIntensity={0.3} />
            </mesh>
            {[
                [-0.15, -0.08],
                [0.12, -0.08],
                [-0.15, 0.1],
                [0.12, 0.1],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.02, z]}>
                    <boxGeometry args={[0.16, 0.01, i % 2 ? 0.04 : 0.12]} />
                    <meshBasicMaterial color="#b91c1c" />
                </mesh>
            ))}
        </group>
    );
}

/** Rommet med fire vegger. Frontveggen kan bli gjennomsiktig. */
function Rom({ front }: { front: RefObject<THREE.MeshStandardMaterial | null> }) {
    const vegg = '#d6cfc2';
    return (
        <group>
            <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[8, 6]} />
                <meshStandardMaterial color="#a8a29e" />
            </mesh>
            <mesh position={[0, 1.5, -3]}>
                <boxGeometry args={[8, 3, 0.2]} />
                <meshStandardMaterial color={vegg} />
            </mesh>
            {/* Sideveggene med en luke midt på */}
            {[-4, 4].map((x) => (
                <group key={x}>
                    <mesh position={[x, 1.5, -1.8]}>
                        <boxGeometry args={[0.2, 3, 2.4]} />
                        <meshStandardMaterial color={vegg} />
                    </mesh>
                    <mesh position={[x, 1.5, 1.8]}>
                        <boxGeometry args={[0.2, 3, 2.4]} />
                        <meshStandardMaterial color={vegg} />
                    </mesh>
                    <mesh position={[x, 0.5, 0]}>
                        <boxGeometry args={[0.2, 1, 1.2]} />
                        <meshStandardMaterial color={vegg} />
                    </mesh>
                    <mesh position={[x, 2.3, 0]}>
                        <boxGeometry args={[0.2, 1.4, 1.2]} />
                        <meshStandardMaterial color={vegg} />
                    </mesh>
                    <mesh position={[x * 1.03, 1.3, 0]}>
                        <boxGeometry args={[0.1, 0.6, 1.2]} />
                        <meshStandardMaterial color="#facc15" emissive="#a16207" emissiveIntensity={0.4} />
                    </mesh>
                </group>
            ))}
            <mesh position={[0, 1.5, 3]}>
                <boxGeometry args={[8, 3, 0.2]} />
                <meshStandardMaterial ref={front} color={vegg} transparent opacity={1} depthWrite={false} />
            </mesh>
        </group>
    );
}

/** Regelboka: tjukk, med gylden rygg. */
function Regelbok({ glod }: { glod: RefObject<THREE.MeshStandardMaterial | null> }) {
    return (
        <group position={[0.35, 0.92, 0.2]} rotation={[0, -0.3, 0]}>
            <mesh>
                <boxGeometry args={[0.8, 0.32, 1]} />
                <meshStandardMaterial ref={glod} color="#7c2d12" emissive="#f59e0b" emissiveIntensity={0} />
            </mesh>
            <mesh position={[0.02, 0, 0]}>
                <boxGeometry args={[0.78, 0.26, 0.96]} />
                <meshStandardMaterial color="#fef3c7" />
            </mesh>
        </group>
    );
}

const INN = [v(-6.6, 1.3, 0), v(-4, 1.3, 0), v(-0.6, 0.86, 0.3)];
const UT = [v(0.9, 0.86, 0.6), v(4, 1.3, 0), v(6.4, 1.3, 0)];

function langs(punkter: THREE.Vector3[], f: number) {
    const s = Math.min(1, Math.max(0, f));
    if (s < 0.5) return punkter[0].clone().lerp(punkter[1], s * 2);
    return punkter[1].clone().lerp(punkter[2], (s - 0.5) * 2);
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const forste = useRef(true);
    const sistBeat = useRef(beat);
    const beatTid = useRef(0);
    const kamSe = useRef(new THREE.Vector3());
    const front = useRef<THREE.MeshStandardMaterial>(null);
    const glod = useRef<THREE.MeshStandardMaterial>(null);
    const lappInn = useRef<THREE.Group>(null);
    const lappUt = useRef<THREE.Group>(null);
    const maskinGlod = useRef<THREE.MeshStandardMaterial>(null);

    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (sistBeat.current !== beat) {
            sistBeat.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const t = beatTid.current;
        const hopp = forste.current;
        const k = hopp ? 1 : 1 - Math.exp(-1.3 * dt);

        if (front.current) {
            const lukket = beat === 0 || (modus === 'kinesisk' && beat === 4);
            const mal = lukket ? 1 : 0.12;
            front.current.opacity = hopp ? mal : damp(front.current.opacity, mal, 3, dt);
        }
        if (glod.current) {
            const mal = modus === 'kinesisk' && beat === 2 ? 0.7 : 0;
            glod.current.emissiveIntensity = hopp ? mal : damp(glod.current.emissiveIntensity, mal, 3, dt);
        }
        if (maskinGlod.current) {
            const mal = modus === 'turing' && beat === 3 ? 1.2 : 0;
            maskinGlod.current.emissiveIntensity = hopp
                ? mal
                : damp(maskinGlod.current.emissiveIntensity, mal, 3, dt);
        }
        // Lappen inn: fra hånda utenfor, gjennom luka, til pulten. Ferdig etter 2 sekunder.
        if (lappInn.current) {
            const f = modus !== 'kinesisk' ? 1 : beat === 1 ? t / 2 : beat === 0 ? 0 : 1;
            lappInn.current.position.copy(langs(INN, f));
        }
        if (lappUt.current) {
            const f = modus !== 'kinesisk' || beat < 3 ? 0 : beat === 3 ? t / 2 : 1;
            lappUt.current.position.copy(langs(UT, f));
            lappUt.current.visible = modus === 'kinesisk' ? beat >= 2 : true;
        }

        const kam = kameraFor(modus, beat, t);
        camera.position.lerp(kam.pos, k);
        kamSe.current.lerp(kam.se, k);
        camera.lookAt(kamSe.current);
        forste.current = false;
    });

    const turing = modus === 'turing';
    return (
        <>
            <color attach="background" args={['#1e293b']} />
            <fog attach="fog" args={['#1e293b', 25, 60]} />
            <ambientLight intensity={0.9} />
            <hemisphereLight args={['#e0f2fe', '#334155', 0.7]} />
            <directionalLight position={[6, 12, 8]} intensity={1.2} />
            <pointLight position={[0, 3.2, 0]} color="#fde68a" intensity={6} distance={10} />

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[60, 60]} />
                <meshStandardMaterial color="#475569" />
            </mesh>

            {turing ? (
                <>
                    {/* Du, foran veggen */}
                    <group position={[0, 0, 3.6]}>
                        <PultMedSkjerm />
                        <group position={[0, 0, 0.9]} rotation={[0, Math.PI, 0]}>
                            <Person farge="#0d9488" sitter />
                        </group>
                    </group>
                    {/* Veggen ingen kan se gjennom */}
                    <mesh position={[0, 1.6, 1]}>
                        <boxGeometry args={[12, 3.2, 0.25]} />
                        <meshStandardMaterial color="#cbd5e1" />
                    </mesh>
                    {/* Skillevegg mellom de to båsene */}
                    <mesh position={[0, 1.2, -2.6]}>
                        <boxGeometry args={[0.2, 2.4, 4.6]} />
                        <meshStandardMaterial color="#94a3b8" />
                    </mesh>
                    {/* Bås 1: et menneske */}
                    <group position={[-3, 0, -3]} rotation={[0, Math.PI, 0]}>
                        <PultMedSkjerm skjerm="#bae6fd" />
                        <group position={[0, 0, 0.9]} rotation={[0, Math.PI, 0]}>
                            <Person farge="#b45309" sitter />
                        </group>
                    </group>
                    {/* Bås 2: en maskin */}
                    <group position={[3, 0, -3.4]}>
                        <group>
                            <mesh position={[0, 0.9, 0]}>
                                <boxGeometry args={[1.2, 1.8, 1]} />
                                <meshStandardMaterial ref={maskinGlod} color="#1e293b" emissive="#0ea5e9" emissiveIntensity={0} />
                            </mesh>
                            {[0, 1, 2, 3].map((i) => (
                                <mesh key={i} position={[0, 0.4 + i * 0.38, 0.51]}>
                                    <boxGeometry args={[0.8, 0.08, 0.02]} />
                                    <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1} />
                                </mesh>
                            ))}
                        </group>
                    </group>
                    {beat === 2 && (
                        <>
                            <Html position={[-3, 3.2, -3]} center zIndexRange={[10, 0]}>
                                <Skilt tekst="Menneske?" />
                            </Html>
                            <Html position={[3, 3.2, -3.4]} center zIndexRange={[10, 0]}>
                                <Skilt tekst="Maskin?" />
                            </Html>
                        </>
                    )}
                    {beat === 1 && (
                        <Html position={[0, 2.25, 3.35]} center zIndexRange={[10, 0]}>
                            <Skilt tekst="Hei! Hvem er du?" tone="bla" />
                        </Html>
                    )}
                </>
            ) : (
                <>
                    <Rom front={front} />
                    {/* Pulten midt i rommet */}
                    <mesh position={[0, 0.75, 0.3]}>
                        <boxGeometry args={[2.6, 0.1, 1.4]} />
                        <meshStandardMaterial color="#92400e" />
                    </mesh>
                    {[-1.2, 1.2].map((x) => (
                        <mesh key={x} position={[x, 0.35, 0.3]}>
                            <boxGeometry args={[0.1, 0.7, 1.2]} />
                            <meshStandardMaterial color="#78350f" />
                        </mesh>
                    ))}
                    {modus === 'kinesisk' ? (
                        <>
                            <group position={[0, 0, -0.9]}>
                                <Person farge="#4338ca" sitter />
                            </group>
                            <Regelbok glod={glod} />
                        </>
                    ) : (
                        <group position={[0, 0, -1]}>
                            <Maskin lys={1.2} />
                        </group>
                    )}
                    {/* Folk utenfor rommet */}
                    <group position={[-7.2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                        <Person farge="#be123c" />
                    </group>
                    <group position={[7.2, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
                        <Person farge="#047857" />
                    </group>
                    <group ref={lappInn}>
                        <Lapp />
                    </group>
                    <group ref={lappUt}>
                        <Lapp />
                    </group>
                </>
            )}
        </>
    );
}

const TONE = {
    lys: 'bg-white/95 text-slate-900',
    rod: 'bg-red-700/95 text-white',
    bla: 'bg-sky-700/95 text-white',
} as const;

function Skilt({ tekst, tone = 'lys' }: { tekst: string; tone?: keyof typeof TONE }) {
    return (
        <div className={`px-4 py-1.5 rounded-xl font-display font-bold text-3xl shadow-xl whitespace-nowrap ${TONE[tone]}`}>
            {tekst}
        </div>
    );
}

interface Merke {
    id: string;
    tekst: string;
    tone?: keyof typeof TONE;
}

function merkerFor(modus: Modus, beat: number): Merke[] {
    if (modus === 'turing') {
        return [
            [{ id: 't0', tekst: 'Alan Turing, 1950: Kan maskiner tenke?' }],
            [{ id: 't1', tekst: 'Du skriver med noen du ikke ser' }],
            [{ id: 't2', tekst: 'Klarer du ikke å avgjøre det: like intelligent' }],
            [{ id: 't3', tekst: 'Mange chatboter i dag ville nok klart testen', tone: 'bla' as const }],
        ][Math.min(beat, 3)];
    }
    if (modus === 'kinesisk') {
        return [
            [{ id: 'k0', tekst: 'John Searle: det kinesiske rommet' }],
            [{ id: 'k1', tekst: 'Inn: lapper med kinesiske tegn' }],
            [{ id: 'k2', tekst: 'Regelboka sier hvilke tegn som skal ut' }],
            [
                { id: 'k3a', tekst: 'Utenfra: rommet ser ut til å forstå' },
                { id: 'k3b', tekst: 'Inne: personen følger bare regler', tone: 'rod' as const },
            ],
            [{ id: 'k4', tekst: 'Searle: Slik er det med en KI' }],
        ][Math.min(beat, 4)];
    }
    return [
        [{ id: 'a0', tekst: 'KI-en selv kan ikke ta ansvaret', tone: 'rod' as const }],
        [{ id: 'a1', tekst: 'Den forstår ikke hva den gjør' }],
        [
            { id: 'a2a', tekst: 'Ingen hensikt' },
            { id: 'a2b', tekst: 'Ingen samvittighet' },
        ],
        [
            { id: 'a3a', tekst: 'Kan ikke straffes', tone: 'rod' as const },
            { id: 'a3b', tekst: 'Kan ikke be om en ekte unnskyldning', tone: 'rod' as const },
        ],
    ][Math.min(beat, 3)];
}

export function KiEtikkRommet({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'turing';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const merker = merkerFor(modus, beat);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 120, position: [11, 9, 13] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute top-[6%] left-0 right-0 flex flex-col items-center gap-3 pointer-events-none">
                <AnimatePresence mode="popLayout">
                    {merker.map((m, i) => (
                        <motion.div
                            key={m.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: i * 0.6 }}
                            className={`px-5 py-2 rounded-2xl font-display font-bold text-3xl shadow-xl whitespace-nowrap ${TONE[m.tone ?? 'lys']}`}
                        >
                            {m.tekst}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
