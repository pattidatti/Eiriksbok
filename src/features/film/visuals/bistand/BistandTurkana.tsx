import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { Brikke } from './felles';
import { useKamera, v } from './felles3d';
import { Dukk, Geit, Merke, Person } from './figurer';

/**
 * Fiskefabrikken ved Turkanasjøen, i 3D: ørken, en stor grønnblå innsjø og fabrikken på bredden.
 * «tom»: fabrikken står tom, med litt tørket fisk ved døra (åpningen).
 * «plan»: hvor sjøen ligger, fabrikken som ny, og planen: båter på sjøen.
 * «problem»: gjetere med dyr, båtene ligger på land, aggregatet, og regnestykket som ikke går opp.
 */

type Modus = 'tom' | 'plan' | 'problem';

const SAND = '#d8b47c';
const SJO = '#3aa39a';

/** Fabrikken på bredden. `ny` gir lyse vegger og lys i vinduene; ellers er den gråere og mørk. */
function Fabrikk({ ny }: { ny: boolean }) {
    const vegg = ny ? '#f1f5f9' : '#b8b2a6';
    return (
        <group position={[0, 0, 0]}>
            <mesh position={[0, 2, 0]}>
                <boxGeometry args={[12, 4, 6]} />
                <meshStandardMaterial color={vegg} />
            </mesh>
            <mesh position={[0, 4.15, 0]}>
                <boxGeometry args={[12.6, 0.3, 6.6]} />
                <meshStandardMaterial color={ny ? '#64748b' : '#78716c'} />
            </mesh>
            {/* Kjølerommet på taket */}
            <mesh position={[-3.5, 4.9, 0]}>
                <boxGeometry args={[3, 1.2, 2.4]} />
                <meshStandardMaterial color={ny ? '#e2e8f0' : '#a8a29e'} />
            </mesh>
            {[-4, -1.5, 1, 3.5].map((x) => (
                <mesh key={x} position={[x, 2.6, 3.02]}>
                    <boxGeometry args={[1.4, 1.0, 0.06]} />
                    <meshStandardMaterial
                        color={ny ? '#bae6fd' : '#27272a'}
                        emissive={ny ? '#7dd3fc' : '#000000'}
                        emissiveIntensity={ny ? 0.5 : 0}
                    />
                </mesh>
            ))}
            <mesh position={[5, 1.2, 3.02]}>
                <boxGeometry args={[1.6, 2.4, 0.06]} />
                <meshStandardMaterial color={ny ? '#475569' : '#18181b'} />
            </mesh>
            {/* Brygga ut i sjøen */}
            <mesh position={[2, 0.35, 8]}>
                <boxGeometry args={[1.6, 0.25, 9]} />
                <meshStandardMaterial color="#8b6b4a" />
            </mesh>
        </group>
    );
}

/** Tørket fisk på et stativ ved døra. */
function Torkefisk() {
    return (
        <group position={[7.6, 0, 4.4]}>
            {[-0.9, 0.9].map((x) => (
                <mesh key={x} position={[x, 0.7, 0]}>
                    <boxGeometry args={[0.1, 1.4, 0.1]} />
                    <meshStandardMaterial color="#5b4636" />
                </mesh>
            ))}
            <mesh position={[0, 1.35, 0]}>
                <boxGeometry args={[2, 0.08, 0.08]} />
                <meshStandardMaterial color="#5b4636" />
            </mesh>
            {[-0.6, -0.2, 0.2, 0.6].map((x) => (
                <mesh key={x} position={[x, 1.0, 0]}>
                    <boxGeometry args={[0.18, 0.6, 0.05]} />
                    <meshStandardMaterial color="#a16207" />
                </mesh>
            ))}
        </group>
    );
}

function Bat({ position, rotasjon }: { position: [number, number, number]; rotasjon: number }) {
    return (
        <group position={position} rotation={[0, rotasjon, 0]}>
            <mesh position={[0, 0.25, 0]} scale={[1, 0.6, 1]}>
                <boxGeometry args={[1.1, 0.6, 3.2]} />
                <meshStandardMaterial color="#c2410c" />
            </mesh>
            <mesh position={[0, 0.48, 0]}>
                <boxGeometry args={[0.9, 0.06, 2.8]} />
                <meshStandardMaterial color="#7c2d12" />
            </mesh>
        </group>
    );
}

/** Aggregatet: en grønn motorkasse med eksosrør og litt mørk røyk. */
function Aggregat({ playing }: { playing: boolean }) {
    const roykRef = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        const g = roykRef.current;
        if (!g) return;
        t.current += playing ? Math.min(rawDt, 0.05) : 0;
        g.children.forEach((c, i) => {
            const f = (t.current * 0.35 + i / 3) % 1;
            c.position.set(f * 0.8, f * 2.6, 0);
            c.scale.setScalar(0.4 + f * 0.9);
        });
    });
    return (
        <group position={[-8.6, 0, 1.5]}>
            <mesh position={[0, 0.7, 0]}>
                <boxGeometry args={[2.4, 1.4, 1.4]} />
                <meshStandardMaterial color="#15803d" />
            </mesh>
            <mesh position={[0.8, 1.8, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 0.9, 10]} />
                <meshStandardMaterial color="#3f3f46" />
            </mesh>
            {/* Dieselfat */}
            {[-1.8, -2.6].map((x) => (
                <mesh key={x} position={[x, 0.55, 0.2]}>
                    <cylinderGeometry args={[0.35, 0.35, 1.1, 16]} />
                    <meshStandardMaterial color="#b91c1c" />
                </mesh>
            ))}
            <group ref={roykRef} position={[0.8, 2.3, 0]}>
                {[0, 1, 2].map((i) => (
                    <mesh key={i}>
                        <sphereGeometry args={[0.35, 12, 10]} />
                        <meshStandardMaterial color="#52525b" transparent opacity={0.55} />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

/** Gjeterne med dyrene sine, på vei bort fra sjøen. Går sakte langs x. */
function Flokk({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        t.current += playing ? Math.min(rawDt, 0.05) : 0;
        // Ett kort stykke per beat, så kameraet aldri mister dem.
        g.position.x = -14 - Math.min(t.current, 8) * 0.25;
    });
    const dyr: [number, number, number, string][] = [
        [0, 0, 0.2, '#f5f5f4'],
        [1.4, 1.1, -0.3, '#78716c'],
        [-1.2, 1.4, 0.1, '#f5f5f4'],
        [0.6, 2.6, 0.4, '#a8a29e'],
        [2.4, -0.6, 0, '#f5f5f4'],
        [-0.4, -1.4, -0.2, '#57534e'],
        [2.8, 2.0, 0.3, '#f5f5f4'],
        [-2.2, 0.2, 0.2, '#a8a29e'],
    ];
    return (
        <group ref={ref} position={[-14, 0, -8]}>
            {dyr.map(([x, z, r, f], i) => (
                <Geit key={i} position={[x, 0, z]} rotasjon={Math.PI + r} farge={f} />
            ))}
            <Person position={[4.0, 0, 0.8]} farge="#b91c1c" />
            <Person position={[-3.6, 0, 1.6]} farge="#7c3aed" />
        </group>
    );
}

function kameraFor(modus: Modus) {
    return (beat: number) => {
        if (modus === 'tom') {
            if (beat === 0) return { pos: v(-30, 16, 46), se: v(0, 0, 10) };
            if (beat === 1) return { pos: v(-6, 7, 20), se: v(1, 2, 0) };
            return { pos: v(11.5, 2.6, 8.5), se: v(7, 1, 3.6) };
        }
        if (modus === 'plan') {
            if (beat === 0) return { pos: v(-30, 18, 48), se: v(0, 0, 10) };
            if (beat === 1) return { pos: v(-8, 7, 18), se: v(1, 2, 0) };
            return { pos: v(-14, 12, 30), se: v(4, 0, 14) };
        }
        // problem
        if (beat === 0) return { pos: v(-6, 6, 8), se: v(-16, 0.5, -8) };
        if (beat === 1) return { pos: v(16, 9, 28), se: v(5, 0, 9) };
        if (beat === 2) return { pos: v(-15, 6, 10), se: v(-8, 1.2, 0) };
        return { pos: v(-14, 12, 26), se: v(-2, 1, 2) };
    };
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const kamera = useMemo(() => kameraFor(modus), [modus]);
    useKamera(kamera, beat, playing);
    const ny = modus === 'plan' && beat >= 1;
    const batPaSjoen = modus === 'plan' && beat >= 2;
    const batPaLand = modus === 'problem';
    const fiskere = modus === 'plan' && beat >= 2;
    const gjetere = modus === 'problem' && beat <= 1;
    const aggregat = modus === 'problem' && beat >= 2;
    return (
        <>
            <color attach="background" args={['#e7dcc4']} />
            <fog attach="fog" args={['#e7dcc4', 60, 160]} />
            <ambientLight intensity={0.9} />
            <hemisphereLight args={['#fff7ed', '#8a6a44', 0.5]} />
            <directionalLight position={[-20, 30, 20]} intensity={1.5} />
            {/* Ørkenen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]}>
                <planeGeometry args={[400, 100]} />
                <meshStandardMaterial color={SAND} />
            </mesh>
            {/* Stranda */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]}>
                <planeGeometry args={[400, 15]} />
                <meshStandardMaterial color="#cfa66d" />
            </mesh>
            {/* Sjøen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 115]}>
                <planeGeometry args={[400, 200]} />
                <meshStandardMaterial color={SJO} emissive="#1b5e58" emissiveIntensity={0.35} />
            </mesh>
            {/* Vulkanske åser */}
            {[
                [-45, -40, 12],
                [-15, -55, 16],
                [20, -45, 10],
                [50, -50, 14],
            ].map(([x, z, r], i) => (
                <mesh key={i} position={[x, 0, z]}>
                    <coneGeometry args={[r, r * 0.7, 9]} />
                    <meshStandardMaterial color="#8a6a52" flatShading />
                </mesh>
            ))}
            {/* Den dårlige veien: et smalt, bulkete spor inn i ørkenen */}
            <mesh rotation={[-Math.PI / 2, 0, 0.25]} position={[-14, 0.02, -14]}>
                <planeGeometry args={[1.6, 30]} />
                <meshStandardMaterial color="#b08a58" />
            </mesh>
            <Fabrikk ny={ny} />
            <Dukk vis={modus === 'tom' && beat >= 2} playing={playing}>
                <Torkefisk />
            </Dukk>
            {/* Båtene ute på sjøen, med fiskere */}
            {[
                [6, 0.05, 20, 0.4],
                [-4, 0.05, 24, -0.2],
                [14, 0.05, 26, 0.9],
            ].map(([x, y, z, r], i) => (
                <Dukk key={i} vis={batPaSjoen} playing={playing} position={[x, y, z]}>
                    <Bat position={[0, 0, 0]} rotasjon={r} />
                    <Person position={[0, 0.4, 0]} farge="#1d4ed8" />
                </Dukk>
            ))}
            {/* Båtene dratt opp på land, ubrukt */}
            {[
                [3, 11, 1.4],
                [6, 12, 1.2],
                [9, 11.5, 1.6],
            ].map(([x, z, r], i) => (
                <Dukk key={i} vis={batPaLand} playing={playing} position={[x, 0, z]}>
                    <Bat position={[0, 0, 0]} rotasjon={r} />
                </Dukk>
            ))}
            {/* Folk ved fabrikken som skal lære å fiske */}
            {[
                [-1, 4.5],
                [0.5, 5],
                [-2.5, 5.2],
            ].map(([x, z], i) => (
                <Dukk key={i} vis={fiskere} playing={playing} position={[x, 0, z]}>
                    <Person position={[0, 0, 0]} farge={['#b91c1c', '#7c3aed', '#ca8a04'][i]} />
                </Dukk>
            ))}
            <Dukk vis={gjetere} playing={playing}>
                <Flokk playing={playing} />
            </Dukk>
            <Dukk vis={aggregat} playing={playing}>
                <Aggregat playing={playing} />
            </Dukk>
            <Merker modus={modus} beat={beat} />
        </>
    );
}

function Merker({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'tom' && beat === 0) return <Merke pos={[0, 7, 0]} tekst="Fabrikken" />;
    if (modus === 'plan' && beat === 0) return <Merke pos={[0, 7, 0]} tekst="Fabrikken" />;
    if (modus === 'problem' && beat === 2) {
        return <Merke pos={[-8.6, 4.2, 1.5]} tekst="Aggregat: strøm av diesel" farge="mork" />;
    }
    return null;
}

const BRIKKER: Record<Modus, { tekst: string; farge?: 'rod' | 'mork' | 'bla' }[]> = {
    tom: [
        { tekst: 'Ved en stor innsjø i Kenya', farge: 'mork' },
        { tekst: 'En fabrikk for å fryse fisk. Betalt av Norge.', farge: 'bla' },
        { tekst: 'I dag: tom. Bare tørket fisk av og til.', farge: 'rod' },
    ],
    plan: [
        { tekst: 'Turkanasjøen, nord i Kenya', farge: 'mork' },
        { tekst: 'Bygd av Norge på 1980-tallet', farge: 'bla' },
        { tekst: 'Planen: turkanaene skal fiske og tjene penger', farge: 'bla' },
    ],
    problem: [
        { tekst: 'Turkanaene var gjetere, ikke fiskere', farge: 'mork' },
        { tekst: 'Mange turkanaer: fisking = fattig' },
        { tekst: 'Dårlige veier og nesten ikke strøm', farge: 'mork' },
        { tekst: 'Det kostet mer å drive enn den tjente', farge: 'rod' },
        { tekst: 'Norge i Turkana: om lag én milliard kroner', farge: 'rod' },
    ],
};

/** Regnestykket: to stolper, utgifter større enn inntekter. Ingen tall, bare forholdet. */
function Regnestykke({ milliard }: { milliard: boolean }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute rounded-2xl bg-white/95 shadow-xl px-6 py-4 font-display"
            style={{ right: '4%', bottom: '7%', width: 430 }}
        >
            {milliard ? (
                <>
                    <div className="text-2xl font-bold text-slate-500">Norge brukte i Turkana</div>
                    <div className="text-5xl font-black text-red-700">om lag 1 milliard kr</div>
                    <div className="text-2xl font-bold text-slate-600">over 20 år</div>
                </>
            ) : (
                <>
                    <div className="text-2xl font-black text-slate-900">Å drive fabrikken</div>
                    {(
                        [
                            ['Kostet', '#dc2626', 100],
                            ['Tjente', '#0d9488', 55],
                        ] as const
                    ).map(([navn, farge, b]) => (
                        <div key={navn} className="flex items-center gap-3 mt-2">
                            <div
                                className="text-2xl font-bold text-slate-700"
                                style={{ width: 90 }}
                            >
                                {navn}
                            </div>
                            <div className="relative flex-1" style={{ height: 34 }}>
                                <motion.div
                                    className="absolute left-0 top-0 bottom-0 rounded-md"
                                    style={{ background: farge }}
                                    initial={{ width: '0%' }}
                                    animate={{ width: `${b}%` }}
                                    transition={{ duration: 1.2, delay: 0.7 }}
                                />
                            </div>
                        </div>
                    ))}
                    <div className="text-lg font-semibold text-slate-500 mt-2">
                        Skisse: ingen tall, bare at det kostet mer enn den tjente
                    </div>
                </>
            )}
        </motion.div>
    );
}

export function BistandTurkana({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'tom';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = BRIKKER[modus];
    const b = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 400, position: [-30, 16, 46] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}-${beat}`} {...b} />
            </AnimatePresence>
            {modus === 'plan' && beat === 0 && (
                <Oversiktskart
                    utsnitt={[
                        [35.5, 2.3],
                        [36.8, 4.6],
                    ]}
                    omrade={[
                        [26, -6],
                        [48, 10],
                    ]}
                    plassering="nede-hoyre"
                    etikett="Kenya og nabolandene"
                />
            )}
            {modus === 'problem' && beat >= 3 && <Regnestykke milliard={beat >= 4} />}
        </div>
    );
}
