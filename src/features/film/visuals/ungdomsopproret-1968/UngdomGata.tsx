import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, frø, lerretTekstur, tegnSkilt, useKamera, v, type Kameramål } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Gata i 1968, i tre modus. Ingen vold vises, bare folk som står, går og holder skilt.
 * «paris»: universitetet okkupert, slagord på muren, fabrikkene i bakgrunnen som står stille.
 * «hippie»: fargerike hus og en malt buss i San Francisco, høyttalere, banner og en plate.
 * «blindern»: et rolig universitetsområde i Oslo, studenter med plakater og et nytt studium.
 */

type Modus = 'paris' | 'hippie' | 'blindern';
const FOLK = 64;

const KAMERA: Record<Modus, Kameramål> = {
    paris: (beat, t) => {
        switch (beat) {
            case 0:
                return { pos: v(-6 + rolig(t) * 0.4, 9, 46), se: v(0, 6, 0) };
            case 1:
                return { pos: v(-26, 5, 30), se: v(-22, 4, 14) };
            case 2:
                return { pos: v(26, 26, 70), se: v(16, 4, -10) };
            default:
                return { pos: v(44, 20, 34 + rolig(t) * 0.3), se: v(34, 5, -24) };
        }
    },
    hippie: (beat, t) => {
        switch (beat) {
            case 0:
                return { pos: v(0, 7, 44 + rolig(t) * 0.2), se: v(0, 4, 0) };
            case 1:
                return { pos: v(10, 4, 26), se: v(2, 2, 10) };
            case 2:
                return { pos: v(-20, 10, 34), se: v(-6, 6, 0) };
            case 3:
                return { pos: v(6, 6, 34), se: v(2, 7, 4) };
            default:
                return { pos: v(18, 8, 30), se: v(14, 5, 12) };
        }
    },
    blindern: (beat, t) => {
        switch (beat) {
            case 0:
                return { pos: v(-30 + rolig(t) * 0.4, 22, 62), se: v(0, 4, 0) };
            case 1:
                return { pos: v(-14, 10, 46), se: v(-4, 3, 12) };
            case 2:
                return { pos: v(2, 7, 38), se: v(0, 3.5, 12) };
            default:
                return { pos: v(0, 10, 40), se: v(0, 8, 0) };
        }
    },
};

const HIMMEL: Record<Modus, string> = {
    paris: '#dbe7f0',
    hippie: '#fde9c8',
    blindern: '#dfe9f2',
};

/** Et vanlig hus: kropp, tak og vindusrader. */
function Hus({
    pos,
    str,
    farge,
    tak = '#7c6f64',
}: {
    pos: [number, number, number];
    str: [number, number, number];
    farge: string;
    tak?: string;
}) {
    const [b, h, d] = str;
    return (
        <group position={pos}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, d]} />
                <meshStandardMaterial
                    color={farge}
                    emissive="#57534e"
                    emissiveIntensity={0.08}
                    flatShading
                />
            </mesh>
            <mesh position={[0, h + 0.4, 0]}>
                <boxGeometry args={[b + 0.6, 0.8, d + 0.6]} />
                <meshStandardMaterial color={tak} flatShading />
            </mesh>
            {Array.from({ length: Math.max(1, Math.floor(h / 3.2)) }, (_, i) => (
                <mesh key={i} position={[0, 2 + i * 3.2, d / 2 + 0.02]}>
                    <planeGeometry args={[b - 1.4, 1.1]} />
                    <meshStandardMaterial color="#475569" />
                </mesh>
            ))}
        </group>
    );
}

/** Et skilt eller banner med tekst. */
function Skilt({
    linjer,
    pos,
    str,
    bakgrunn = '#ffffff',
    farge = '#111827',
    rot = 0,
}: {
    linjer: string[];
    pos: [number, number, number];
    str: [number, number];
    bakgrunn?: string;
    farge?: string;
    rot?: number;
}) {
    const tek = useMemo(
        () =>
            lerretTekstur(
                512,
                Math.round((512 * str[1]) / str[0]),
                tegnSkilt(linjer, bakgrunn, farge, 512, Math.round((512 * str[1]) / str[0]))
            ),
        [linjer, bakgrunn, farge, str]
    );
    useEffect(() => () => tek.dispose(), [tek]);
    return (
        <mesh position={pos} rotation={[0, rot, 0]}>
            <planeGeometry args={str} />
            <meshStandardMaterial
                map={tek}
                emissive="#ffffff"
                emissiveMap={tek}
                emissiveIntensity={0.35}
                side={THREE.DoubleSide}
            />
        </mesh>
    );
}

/**
 * Folkemengden: enkle figurer (kropp og hode). `mål` gir hvor figur i skal stå; figurene
 * glir dit. `farge` gir klesfargen.
 */
function Folk({
    mål,
    farge,
    playing,
    beat,
}: {
    mål: (i: number) => [number, number];
    farge: (i: number) => string;
    playing: boolean;
    beat: number;
}) {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const pos = useRef<[number, number][]>([]);
    const forste = useRef(true);
    const m = useMemo(() => new THREE.Matrix4(), []);
    const c = useMemo(() => new THREE.Color(), []);
    useEffect(() => {
        for (let i = 0; i < FOLK; i++) {
            c.set(farge(i));
            kropp.current?.setColorAt(i, c);
        }
        if (kropp.current?.instanceColor) kropp.current.instanceColor.needsUpdate = true;
    }, [farge, c, beat]);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        for (let i = 0; i < FOLK; i++) {
            const [mx, mz] = mål(i);
            if (forste.current || !pos.current[i]) pos.current[i] = [mx, mz];
            else {
                pos.current[i][0] = damp(pos.current[i][0], mx, 1.4, dt);
                pos.current[i][1] = damp(pos.current[i][1], mz, 1.4, dt);
            }
            const [x, z] = pos.current[i];
            m.makeTranslation(x, 0.9, z);
            kropp.current?.setMatrixAt(i, m);
            m.makeTranslation(x, 2.15, z);
            hode.current?.setMatrixAt(i, m);
        }
        forste.current = false;
        if (kropp.current) kropp.current.instanceMatrix.needsUpdate = true;
        if (hode.current) hode.current.instanceMatrix.needsUpdate = true;
    });
    return (
        <>
            <instancedMesh ref={kropp} args={[undefined, undefined, FOLK]} frustumCulled={false}>
                <capsuleGeometry args={[0.45, 0.9, 4, 10]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh ref={hode} args={[undefined, undefined, FOLK]} frustumCulled={false}>
                <sphereGeometry args={[0.36, 24, 16]} />
                <meshStandardMaterial color="#e9c7a6" />
            </instancedMesh>
        </>
    );
}

/** Røyk fra fabrikkpipene. Slutter når streiken stanser fabrikkene. */
function Røyk({
    på,
    playing,
    piper,
}: {
    på: boolean;
    playing: boolean;
    piper: [number, number, number][];
}) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const m = useMemo(() => new THREE.Matrix4(), []);
    const tid = useRef(0);
    const styrke = useRef(på ? 1 : 0);
    const N = piper.length * 6;
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        tid.current += dt;
        styrke.current = damp(styrke.current, på ? 1 : 0, 2, dt || 0.016);
        for (let i = 0; i < N; i++) {
            const p = piper[Math.floor(i / 6)];
            const u = (tid.current * 0.15 + frø(i)) % 1;
            const s = (0.8 + u * 2.2) * styrke.current + 0.001;
            m.makeScale(s, s, s).setPosition(p[0] + u * 4, p[1] + u * 10, p[2]);
            ref.current?.setMatrixAt(i, m);
        }
        if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#9ca3af" transparent opacity={0.6} flatShading />
        </instancedMesh>
    );
}

const PIPER: [number, number, number][] = [
    [26, 14, -30],
    [36, 14, -30],
    [46, 14, -30],
];

function Paris({ beat, playing }: { beat: number; playing: boolean }) {
    // Folk foran universitetet. Fra beat 2 strømmer en del av dem mot fabrikkene.
    const mål = useMemo(
        () => (i: number) => {
            const gx = (i % 11) - 5;
            const gz = Math.floor(i / 11);
            const x0 = gx * 2.2 + (frø(i) - 0.5) * 1.2;
            const z0 = 12 + gz * 2 + (frø(i + 9) - 0.5) * 1.2;
            if (beat >= 2 && i % 2 === 0) {
                return [30 + (i % 8) * 2.2, -16 + Math.floor(i / 16) * 2.4] as [number, number];
            }
            return [x0, z0] as [number, number];
        },
        [beat]
    );
    const farge = useMemo(
        () => (i: number) =>
            beat >= 2 && i % 2 === 0
                ? '#1e3a8a'
                : ['#4b5563', '#7f1d1d', '#374151', '#78716c'][i % 4],
        [beat]
    );
    return (
        <>
            {/* Universitetet med søyler og banner */}
            <Hus pos={[0, 0, 0]} str={[30, 14, 12]} farge="#efe6d2" tak="#64748b" />
            {[-6, -2, 2, 6].map((x) => (
                <mesh key={x} position={[x, 5, 6.8]}>
                    <cylinderGeometry args={[0.5, 0.5, 10, 12]} />
                    <meshStandardMaterial color="#fafaf9" />
                </mesh>
            ))}
            <Skilt
                linjer={['UNIVERSITETET', 'ER OKKUPERT']}
                pos={[0, 11.5, 6.4]}
                str={[14, 3.2]}
                bakgrunn="#b91c1c"
                farge="#ffffff"
            />
            {/* Byhus på sidene */}
            <Hus pos={[-28, 0, 4]} str={[18, 16, 12]} farge="#e7dcc6" />
            <Hus pos={[28, 0, 4]} str={[18, 16, 12]} farge="#e7dcc6" />
            {/* Muren med slagordet, til venstre i gata */}
            <mesh position={[-22, 3, 14]}>
                <boxGeometry args={[12, 6, 0.6]} />
                <meshStandardMaterial color="#d6d3d1" flatShading />
            </mesh>
            {beat >= 1 && (
                <Skilt
                    linjer={['FANTASIEN', 'TIL MAKTEN']}
                    pos={[-22, 3.2, 14.32]}
                    str={[11, 4.6]}
                    bakgrunn="#d6d3d1"
                    farge="#991b1b"
                />
            )}
            {/* Fabrikkene bak til høyre */}
            {[26, 38].map((x) => (
                <Hus
                    key={x}
                    pos={[x + 4, 0, -34]}
                    str={[12, 8, 14]}
                    farge="#a8a29e"
                    tak="#57534e"
                />
            ))}
            {PIPER.map((p) => (
                <mesh key={p[0]} position={[p[0], 7, p[2]]}>
                    <cylinderGeometry args={[0.8, 1, 14, 10]} />
                    <meshStandardMaterial color="#7c2d12" flatShading />
                </mesh>
            ))}
            <Røyk på={beat < 3} playing={playing} piper={PIPER} />
            {beat >= 3 && (
                <Skilt
                    linjer={['STREIK']}
                    pos={[36, 6, -26.6]}
                    str={[10, 2.6]}
                    bakgrunn="#b91c1c"
                    farge="#ffffff"
                />
            )}
            <Folk mål={mål} farge={farge} playing={playing} beat={beat} />
        </>
    );
}

/** Platen som snurrer på et lite podium. */
function Plate({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        if (ref.current) ref.current.rotation.z -= playing ? Math.min(rawDt, 0.05) * 0.8 : 0;
    });
    return (
        <group position={[21, 5.5, 14]} rotation={[0, -0.1, 0]}>
            <group ref={ref}>
                <mesh>
                    <circleGeometry args={[3.2, 48]} />
                    <meshStandardMaterial color="#111827" side={THREE.DoubleSide} />
                </mesh>
                {/* Etiketten midt på platen, delt i fargefelt så snurringen synes */}
                {['#f59e0b', '#ec4899', '#22c55e', '#3b82f6'].map((f, i) => (
                    <mesh key={f} position={[0, 0, 0.02]}>
                        <circleGeometry args={[1.15, 16, (i * Math.PI) / 2, Math.PI / 2]} />
                        <meshStandardMaterial color={f} side={THREE.DoubleSide} />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

function Hippie({ beat, playing }: { beat: number; playing: boolean }) {
    const mål = useMemo(
        () => (i: number) => {
            const x = ((i % 13) - 6) * 2.1 + (frø(i) - 0.5);
            const z = 8 + Math.floor(i / 13) * 2.2 + (frø(i + 3) - 0.5);
            return [x, z] as [number, number];
        },
        []
    );
    const fargerik = ['#f97316', '#ec4899', '#a855f7', '#eab308', '#10b981', '#06b6d4'];
    const farge = useMemo(
        () => (i: number) =>
            beat >= 1 ? fargerik[i % fargerik.length] : ['#6b7280', '#4b5563', '#78716c'][i % 3],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [beat]
    );
    const husfarger = ['#f472b6', '#facc15', '#60a5fa', '#34d399', '#fb923c'];
    return (
        <>
            {husfarger.map((f, i) => (
                <Hus
                    key={f}
                    pos={[-24 + i * 12, 0, -4]}
                    str={[10, 11 + (i % 2) * 2, 10]}
                    farge={f}
                    tak="#7c2d12"
                />
            ))}
            {beat >= 2 && (
                <Skilt
                    linjer={['KOLLEKTIV']}
                    pos={[-12, 8, 1.1]}
                    str={[8, 1.8]}
                    bakgrunn="#fef3c7"
                    farge="#7c2d12"
                />
            )}
            {/* Bussen, malt i mange farger */}
            <group position={[-14, 0, 14]}>
                <mesh position={[0, 2, 0]}>
                    <boxGeometry args={[9, 3.4, 3.6]} />
                    <meshStandardMaterial color={beat >= 1 ? '#a3e635' : '#9ca3af'} flatShading />
                </mesh>
                {beat >= 1 &&
                    [-3, 0, 3].map((x, i) => (
                        <mesh key={x} position={[x, 2.2, 1.82]}>
                            <circleGeometry args={[0.9, 20]} />
                            <meshStandardMaterial color={fargerik[i + 1]} />
                        </mesh>
                    ))}
                {[-3, 3].map((x) => (
                    <mesh key={x} position={[x, 0.6, 1.9]} rotation={[0, 0, 0]}>
                        <cylinderGeometry args={[0.6, 0.6, 0.4, 16]} />
                        <meshStandardMaterial color="#1f2937" />
                    </mesh>
                ))}
            </group>
            {/* Høyttalere: elektrisk rock */}
            {beat >= 1 &&
                [-4, 4].map((x) => (
                    <mesh key={x} position={[x, 1.8, 4]}>
                        <boxGeometry args={[2.2, 3.6, 1.6]} />
                        <meshStandardMaterial color="#111827" flatShading />
                    </mesh>
                ))}
            {beat >= 3 && (
                <Skilt
                    linjer={['MAKE LOVE,', 'NOT WAR']}
                    pos={[2, 9.5, 2]}
                    str={[12, 4]}
                    bakgrunn="#fde68a"
                    farge="#be185d"
                />
            )}
            {beat >= 4 && <Plate playing={playing} />}
            <Folk mål={mål} farge={farge} playing={playing} beat={beat} />
        </>
    );
}

function Blindern({ beat, playing }: { beat: number; playing: boolean }) {
    // Beat 0: plassen er nesten tom. Fra beat 1 kommer studentene gående inn fra venstre.
    const mål = useMemo(
        () => (i: number) => {
            if (beat === 0)
                return [-60 - (i % 8) * 2, 10 + Math.floor(i / 8) * 2] as [number, number];
            const x = ((i % 11) - 5) * 2 + (frø(i) - 0.5);
            const z = 10 + Math.floor(i / 11) * 2.1 + (frø(i + 5) - 0.5);
            return [x, z] as [number, number];
        },
        [beat]
    );
    const farge = useMemo(
        () => (i: number) => ['#1e40af', '#b45309', '#4b5563', '#be123c', '#065f46'][i % 5],
        []
    );
    return (
        <>
            <Hus pos={[0, 0, 0]} str={[34, 12, 12]} farge="#e9d8a6" tak="#9a3412" />
            <Hus pos={[-30, 0, 2]} str={[14, 9, 10]} farge="#e9d8a6" tak="#9a3412" />
            <Hus pos={[30, 0, 2]} str={[14, 9, 10]} farge="#e9d8a6" tak="#9a3412" />
            {/* Trær */}
            {[-40, -20, 20, 40].map((x) => (
                <group key={x} position={[x, 0, 22]}>
                    <mesh position={[0, 1.5, 0]}>
                        <cylinderGeometry args={[0.3, 0.4, 3, 8]} />
                        <meshStandardMaterial color="#78350f" />
                    </mesh>
                    <mesh position={[0, 4.2, 0]}>
                        <sphereGeometry args={[2.2, 24, 16]} />
                        <meshStandardMaterial color="#4d7c0f" />
                    </mesh>
                </group>
            ))}
            {/* Beat 1: slagordene fra Paris og San Francisco dukker opp i Oslo */}
            {beat >= 1 && (
                <>
                    <Skilt
                        linjer={['FANTASIEN', 'TIL MAKTEN']}
                        pos={[-13, 4.2, 6.1]}
                        str={[6.4, 2.8]}
                        bakgrunn="#fef2f2"
                        farge="#991b1b"
                    />
                    <Skilt
                        linjer={['MAKE LOVE,', 'NOT WAR']}
                        pos={[13, 4.2, 6.1]}
                        str={[6.4, 2.8]}
                        bakgrunn="#fde68a"
                        farge="#be185d"
                    />
                </>
            )}
            {beat >= 2 && (
                <>
                    <Skilt linjer={['MED PÅ', 'PENSUM']} pos={[-4, 4.6, 14]} str={[4.4, 2.6]} />
                    <Skilt linjer={['MED PÅ', 'EKSAMEN']} pos={[3, 4.6, 14]} str={[4.4, 2.6]} />
                </>
            )}
            {beat >= 3 && (
                <Skilt
                    linjer={['NYTT STUDIUM:', 'SOSIALPEDAGOGIKK']}
                    pos={[0, 9, 6.1]}
                    str={[18, 3.6]}
                    bakgrunn="#1e3a8a"
                    farge="#ffffff"
                />
            )}
            <Folk mål={mål} farge={farge} playing={playing} beat={beat} />
        </>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera(KAMERA[modus], beat, playing);
    const himmel = HIMMEL[modus];
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 80, 220]} />
            <ambientLight intensity={0.8} />
            <hemisphereLight args={['#ffffff', '#a8a29e', 1.2]} />
            <directionalLight position={[-30, 40, 40]} intensity={1.2} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color={modus === 'blindern' ? '#a3b18a' : '#cbc5b8'} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 16]}>
                <planeGeometry args={[120, 20]} />
                <meshStandardMaterial color={modus === 'blindern' ? '#d6d3c4' : '#b5aea2'} />
            </mesh>
            {modus === 'paris' && <Paris beat={beat} playing={playing} />}
            {modus === 'hippie' && <Hippie beat={beat} playing={playing} />}
            {modus === 'blindern' && <Blindern beat={beat} playing={playing} />}
        </>
    );
}

const TEKST: Record<Modus, string[]> = {
    paris: [
        'Paris, mai 1968: universitetene er okkupert',
        'Slagord på veggene',
        'Opprøret sprer seg til fabrikkene',
        'Arbeiderne streiker',
    ],
    hippie: [
        'Først kom musikken og klærne',
        'Elektrisk rock, farger, langt hår',
        'San Francisco: hippier i kollektiv',
        'Et kjent slagord',
        'Sommeren 1967: Sergeant Pepper',
    ],
    blindern: [
        'Norge og Norden: mindre styrt ovenfra',
        'Opprøret ble delvis hentet hjem fra utlandet',
        'Krav: være med og bestemme',
        'Blindern i Oslo: et nytt studium',
    ],
};

export function UngdomGata({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'paris';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const linjer = TEKST[modus];
    const tekst = linjer[Math.min(beat, linjer.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 500, position: [0, 9, 46] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute top-[6%] inset-x-0 flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${modus}-${beat}`}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: 0.3 }}
                        className="px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-3xl text-slate-900"
                        style={{ background: 'rgba(255,255,255,0.92)' }}
                    >
                        {tekst}
                    </motion.div>
                </AnimatePresence>
            </div>
            {modus === 'paris' && beat >= 3 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 }}
                    className="absolute left-[5%] bottom-[10%] px-6 py-4 rounded-3xl shadow-2xl text-center"
                    style={{ background: 'rgba(255,255,255,0.95)' }}
                >
                    <div className="font-display font-black text-5xl text-red-700">
                        8-10 millioner
                    </div>
                    <div className="text-xl font-semibold text-slate-600 mt-1">
                        streiker på det meste
                    </div>
                    <div className="text-xl font-semibold text-slate-600">
                        Frankrike står nesten stille
                    </div>
                </motion.div>
            )}
        </div>
    );
}
