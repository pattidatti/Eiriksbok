import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './felles';
import { useKamera, v } from './felles3d';
import { Akasie, Dukk, Geit, Merke, Person } from './figurer';

/**
 * En landsby i et fattig land, i 3D: et lite sykehus, runde hus med stråtak, akasietrær.
 * «klinikk»: sykepleieren med kjølebagen og køen av barn (åpningen).
 * «typer»: nødhjelp (telt, mat, medisiner) og utviklingshjelp (en skole, en lege).
 * «telle»: én vaksine, én jobb, og en tavle der barna telles.
 * «kontanter»: forsøket i Kenya. To grupper hus; den ene får penger på mobilen og bytter
 * stråtak med metalltak, kjøper husdyr og mat.
 */

type Modus = 'klinikk' | 'typer' | 'telle' | 'kontanter';

const BAKKE = '#c98a55';
const LEIRE = '#a9673f';
const STRA = '#d4b45c';
const METALL = '#9aa5b1';
const KLAER = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#ca8a04'];

/** Husene i forsøket: gruppe A (venstre) får penger, gruppe B (høyre) får ikke. */
const HUS: { x: number; z: number; gruppe: 'a' | 'b'; nyttTak: boolean }[] = [
    { x: -17, z: 7, gruppe: 'a', nyttTak: true },
    { x: -12.5, z: 11, gruppe: 'a', nyttTak: false },
    { x: -8.5, z: 6.5, gruppe: 'a', nyttTak: true },
    { x: -15.5, z: 15, gruppe: 'a', nyttTak: true },
    { x: -9.5, z: 15.5, gruppe: 'a', nyttTak: false },
    { x: 8.5, z: 6.5, gruppe: 'b', nyttTak: false },
    { x: 12.5, z: 11, gruppe: 'b', nyttTak: false },
    { x: 17, z: 7, gruppe: 'b', nyttTak: false },
    { x: 9.5, z: 15.5, gruppe: 'b', nyttTak: false },
    { x: 15.5, z: 15, gruppe: 'b', nyttTak: false },
];

function Hus({
    x,
    z,
    metall,
    playing,
}: {
    x: number;
    z: number;
    metall: boolean;
    playing: boolean;
}) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.75, 0]}>
                <cylinderGeometry args={[1.4, 1.5, 1.5, 20]} />
                <meshStandardMaterial color={LEIRE} />
            </mesh>
            <mesh position={[-0.0, 0.6, 1.45]}>
                <boxGeometry args={[0.6, 1.0, 0.1]} />
                <meshStandardMaterial color="#3f2a1d" />
            </mesh>
            <Dukk vis={!metall} playing={playing} position={[0, 2.15, 0]}>
                <mesh>
                    <coneGeometry args={[2.0, 1.4, 20]} />
                    <meshStandardMaterial color={STRA} />
                </mesh>
            </Dukk>
            <Dukk vis={metall} playing={playing} position={[0, 2.0, 0]}>
                <mesh rotation={[0, Math.PI / 4, 0]}>
                    <coneGeometry args={[2.2, 1.1, 4]} />
                    <meshStandardMaterial
                        color={METALL}
                        metalness={0.5}
                        roughness={0.35}
                        flatShading
                        emissive="#475569"
                        emissiveIntensity={0.25}
                    />
                </mesh>
            </Dukk>
        </group>
    );
}

/** Det lille sykehuset: hvite vegger, bølgeblikktak og et rødt kors over døra. */
function Sykehus() {
    return (
        <group position={[0, 0, -4]}>
            <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[9, 3, 5]} />
                <meshStandardMaterial color="#f1ede4" />
            </mesh>
            <mesh position={[0, 3.25, 0]} rotation={[0, 0, 0]}>
                <boxGeometry args={[9.8, 0.3, 5.8]} />
                <meshStandardMaterial color={METALL} metalness={0.4} roughness={0.5} />
            </mesh>
            <mesh position={[1.5, 1.05, 2.52]}>
                <boxGeometry args={[1.2, 2.1, 0.06]} />
                <meshStandardMaterial color="#3f3f46" />
            </mesh>
            {[-3, -1.2].map((x) => (
                <mesh key={x} position={[x, 1.8, 2.52]}>
                    <boxGeometry args={[1.0, 0.8, 0.06]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
            ))}
            <mesh position={[1.5, 2.6, 2.56]}>
                <boxGeometry args={[0.7, 0.2, 0.05]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh position={[1.5, 2.6, 2.57]}>
                <boxGeometry args={[0.2, 0.7, 0.05]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
        </group>
    );
}

/** Kjølebagen med vaksinene. Får et lite norsk flagg når stemmen nevner Norge. */
function Kjolebag({ flagg, playing }: { flagg: boolean; playing: boolean }) {
    return (
        <group position={[2.9, 0, 0.4]}>
            <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[1.1, 0.8, 0.7]} />
                <meshStandardMaterial color="#f8fafc" emissive="#94a3b8" emissiveIntensity={0.2} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
                <boxGeometry args={[1.16, 0.12, 0.76]} />
                <meshStandardMaterial color="#0ea5e9" />
            </mesh>
            <Dukk vis={flagg} playing={playing} position={[0, 0.5, 0.36]}>
                <mesh>
                    <boxGeometry args={[0.66, 0.46, 0.02]} />
                    <meshStandardMaterial color="#ba0c2f" />
                </mesh>
                <mesh position={[-0.08, 0, 0.012]}>
                    <boxGeometry args={[0.14, 0.46, 0.02]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0, 0, 0.012]}>
                    <boxGeometry args={[0.66, 0.12, 0.02]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[-0.08, 0, 0.024]}>
                    <boxGeometry args={[0.07, 0.46, 0.02]} />
                    <meshStandardMaterial color="#00205b" />
                </mesh>
                <mesh position={[0, 0, 0.024]}>
                    <boxGeometry args={[0.66, 0.06, 0.02]} />
                    <meshStandardMaterial color="#00205b" />
                </mesh>
            </Dukk>
        </group>
    );
}

/** Køen av barn foran sykehuset. */
const KO: [number, number][] = [
    [4.4, 1.0],
    [5.4, 1.3],
    [6.4, 1.6],
    [7.4, 1.9],
    [8.4, 2.2],
    [9.4, 2.5],
];

function Telt({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[1.6, 1.8, 4]} />
                <meshStandardMaterial color="#e2e8f0" flatShading />
            </mesh>
            <mesh position={[0, 1.95, 0]}>
                <boxGeometry args={[0.5, 0.14, 0.02]} />
                <meshStandardMaterial color="#2563eb" />
            </mesh>
        </group>
    );
}

function Sekker({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            {[
                [0, 0.3, 0],
                [0.7, 0.3, 0.1],
                [0.35, 0.85, 0.05],
                [-0.7, 0.3, 0.1],
            ].map(([a, b, c], i) => (
                <mesh key={i} position={[a, b, c]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.3, 0.3, 0.7, 12]} />
                    <meshStandardMaterial color="#e7dcc0" />
                </mesh>
            ))}
        </group>
    );
}

/** Skolen som bygges: gule vegger, tak, ei tavle utenfor. */
function Skole() {
    return (
        <group position={[-12, 0, -5]}>
            <mesh position={[0, 1.3, 0]}>
                <boxGeometry args={[7, 2.6, 4]} />
                <meshStandardMaterial color="#facc15" />
            </mesh>
            <mesh position={[0, 2.8, 0]}>
                <boxGeometry args={[7.6, 0.3, 4.6]} />
                <meshStandardMaterial color="#b91c1c" />
            </mesh>
            {[-2.2, 0, 2.2].map((x) => (
                <mesh key={x} position={[x, 1.5, 2.02]}>
                    <boxGeometry args={[1.0, 0.9, 0.06]} />
                    <meshStandardMaterial color="#1e3a8a" />
                </mesh>
            ))}
            {[-1.2, 0, 1.2, 2.4].map((x, i) => (
                <Person key={x} position={[x - 0.6, 0, 3.4]} farge={KLAER[i + 2]} barn />
            ))}
        </group>
    );
}

/** Tavla som teller barna med streker, fem og fem. */
function Tavle({ streker, playing }: { streker: number; playing: boolean }) {
    return (
        <group position={[-3.2, 0, 1.6]} rotation={[0, 0.35, 0]}>
            <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[3.2, 2, 0.12]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            {[-1.3, 1.3].map((x) => (
                <mesh key={x} position={[x, 0.6, 0]}>
                    <boxGeometry args={[0.12, 1.2, 0.12]} />
                    <meshStandardMaterial color="#5b4636" />
                </mesh>
            ))}
            {Array.from({ length: 15 }, (_, i) => {
                const gruppe = Math.floor(i / 5);
                const iGruppe = i % 5;
                const x0 = -1.15 + gruppe * 0.85;
                const skraa = iGruppe === 4;
                return (
                    <Dukk
                        key={i}
                        vis={i < streker}
                        playing={playing}
                        position={[skraa ? x0 + 0.27 : x0 + iGruppe * 0.14, 1.6, 0.08]}
                        rotation={[0, 0, skraa ? -1.0 : 0]}
                    >
                        <mesh>
                            <boxGeometry args={[0.05, skraa ? 1.0 : 0.8, 0.02]} />
                            <meshStandardMaterial
                                color="#f8fafc"
                                emissive="#f8fafc"
                                emissiveIntensity={0.4}
                            />
                        </mesh>
                    </Dukk>
                );
            })}
        </group>
    );
}

/** En grønn ring rundt barnet som har fått vaksinen: beskyttet. */
function Skjold({ vis, playing }: { vis: boolean; playing: boolean }) {
    return (
        <Dukk vis={vis} playing={playing} position={[4.4, 0.05, 1.0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.8, 0.07, 10, 40]} />
                <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, 0.7, 0]}>
                <cylinderGeometry args={[0.8, 0.8, 1.4, 32, 1, true]} />
                <meshStandardMaterial color="#5eead4" transparent opacity={0.22} />
            </mesh>
        </Dukk>
    );
}

function kameraFor(modus: Modus) {
    return (beat: number) => {
        if (modus === 'klinikk') {
            if (beat === 0) return { pos: v(8, 4.5, 12), se: v(1.5, 1.4, -1) };
            if (beat === 1) return { pos: v(14, 6, 14), se: v(5, 1, 0) };
            return { pos: v(6.5, 2.6, 5.5), se: v(2.9, 0.8, 0.3) };
        }
        if (modus === 'typer') {
            if (beat === 0) return { pos: v(0, 18, 34), se: v(0, 0, 4) };
            if (beat === 1) return { pos: v(18, 9, 9), se: v(11, 0.5, -5) };
            if (beat === 2) return { pos: v(-6, 8, 8), se: v(-11, 1, -4) };
            return { pos: v(0, 24, 38), se: v(0, 0, 0) };
        }
        if (modus === 'telle') {
            if (beat === 0) return { pos: v(7.5, 2.8, 5.5), se: v(4.2, 0.9, 0.8) };
            return { pos: v(2.5, 4, 11), se: v(-1, 1.4, 0) };
        }
        // kontanter
        if (beat === 0) return { pos: v(0, 24, 36), se: v(0, 0, 9) };
        if (beat === 1) return { pos: v(-6, 9, 25), se: v(-12.5, 1, 10) };
        if (beat === 2) return { pos: v(-4, 11, 27), se: v(-12.5, 0, 10) };
        return { pos: v(0, 22, 36), se: v(0, 0, 9) };
    };
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const kamera = useMemo(() => kameraFor(modus), [modus]);
    useKamera(kamera, beat, playing);
    const ko = modus === 'klinikk' ? beat >= 1 : modus === 'telle';
    const nod = modus === 'typer' && beat === 1;
    const skole = modus === 'typer' && beat >= 2;
    const lege = modus === 'typer' && beat >= 2;
    const penger = modus === 'kontanter' && beat >= 1;
    const kjopt = modus === 'kontanter' && beat >= 2;
    const strek = modus === 'telle' ? (beat === 0 ? 0 : beat === 1 ? 12 : 15) : 0;
    return (
        <>
            <color attach="background" args={['#cfe3ef']} />
            <fog attach="fog" args={['#cfe3ef', 50, 130]} />
            <ambientLight intensity={0.85} />
            <hemisphereLight args={['#fff7ed', '#7c4a2d', 0.55]} />
            <directionalLight position={[20, 30, 18]} intensity={1.5} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color={BAKKE} />
            </mesh>
            {/* Åsene i bakgrunnen */}
            {[
                [-40, -60, 14],
                [-10, -70, 18],
                [25, -64, 12],
                [55, -58, 16],
            ].map(([x, z, r], i) => (
                <mesh key={i} position={[x, 0, z]} scale={[1, 0.35, 1]}>
                    <sphereGeometry args={[r, 20, 12]} />
                    <meshStandardMaterial color="#9c7a52" />
                </mesh>
            ))}
            <Akasie position={[-6, 0, -9]} s={1.3} />
            <Akasie position={[14, 0, -10]} s={1.1} />
            <Akasie position={[-22, 0, 2]} s={1.2} />
            <Akasie position={[22, 0, 20]} s={1.0} />
            <Sykehus />
            <Person position={[2.0, 0, 0.6]} farge="#38bdf8" />
            <Kjolebag flagg={modus === 'klinikk' && beat >= 2} playing={playing} />
            {KO.map(([x, z], i) => (
                <Dukk key={i} vis={ko} playing={playing} position={[x, 0, z]}>
                    <Person position={[0, 0, 0]} farge={KLAER[i % KLAER.length]} barn />
                </Dukk>
            ))}
            <Skjold vis={modus === 'telle'} playing={playing} />
            <Dukk vis={modus === 'telle'} playing={playing}>
                <Tavle streker={strek} playing={playing} />
            </Dukk>
            {/* Husene. Gruppe B står også i de andre modusene, gruppe A likeså. */}
            {HUS.map((h, i) => (
                <Hus
                    key={i}
                    x={h.x}
                    z={h.z}
                    metall={kjopt && h.gruppe === 'a' && h.nyttTak}
                    playing={playing}
                />
            ))}
            {/* Folk ved husene, med mobil i gruppe A når pengene kommer */}
            {HUS.filter((_, i) => i % 2 === 0).map((h, i) => (
                <group key={i} position={[h.x + 1.9, 0, h.z + 1.2]}>
                    <Person position={[0, 0, 0]} farge={KLAER[(i + 3) % KLAER.length]} />
                    <Dukk
                        vis={penger && h.gruppe === 'a'}
                        playing={playing}
                        position={[0.35, 1.0, 0.35]}
                    >
                        <mesh>
                            <boxGeometry args={[0.34, 0.56, 0.08]} />
                            <meshStandardMaterial
                                color="#22c55e"
                                emissive="#22c55e"
                                emissiveIntensity={1.2}
                            />
                        </mesh>
                    </Dukk>
                </group>
            ))}
            {/* Det familiene kjøpte: geiter og mat */}
            {[
                [-14, 9.4, 0.4],
                [-13, 9.0, -0.6],
                [-6.5, 9.2, 2.2],
                [-12, 18, 1.2],
            ].map(([x, z, r], i) => (
                <Dukk key={i} vis={kjopt} playing={playing} position={[x, 0, z]}>
                    <Geit position={[0, 0, 0]} rotasjon={r} farge={i % 2 ? '#78716c' : '#f5f5f4'} />
                </Dukk>
            ))}
            <Dukk vis={kjopt} playing={playing} position={[-10.5, 0, 9]}>
                <Sekker x={0} z={0} />
            </Dukk>
            {/* Skillelinja mellom de to gruppene i forsøket */}
            <Dukk vis={modus === 'kontanter'} playing={playing} position={[0, 0.03, 11]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.35, 16]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
            </Dukk>
            {/* Nødhjelp */}
            {[
                [9, -6],
                [12.5, -7],
                [16, -6],
                [10.5, -2.5],
                [14.5, -2.5],
            ].map(([x, z], i) => (
                <Dukk key={i} vis={nod} playing={playing} position={[x, 0, z]}>
                    <Telt x={0} z={0} />
                </Dukk>
            ))}
            <Dukk vis={nod} playing={playing} position={[7, 0, -1]}>
                <Sekker x={0} z={0} />
                <mesh position={[1.6, 0.35, 0.4]}>
                    <boxGeometry args={[0.9, 0.7, 0.7]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
                <mesh position={[1.6, 0.35, 0.76]}>
                    <boxGeometry args={[0.4, 0.12, 0.02]} />
                    <meshStandardMaterial color="#dc2626" />
                </mesh>
                <mesh position={[1.6, 0.35, 0.76]}>
                    <boxGeometry args={[0.12, 0.4, 0.02]} />
                    <meshStandardMaterial color="#dc2626" />
                </mesh>
            </Dukk>
            {/* Utviklingshjelp: skolen og en lege i hvitt */}
            <Dukk vis={skole} playing={playing} position={[0, 0, 0]}>
                <Skole />
            </Dukk>
            <Dukk vis={lege} playing={playing} position={[-7.5, 0, -1.5]}>
                <Person position={[0, 0, 0]} farge="#f8fafc" hvit />
            </Dukk>
            <Merker modus={modus} beat={beat} />
        </>
    );
}

function Merker({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'kontanter' && beat === 0) {
        return (
            <>
                <Merke pos={[-12.5, 4.5, 11]} tekst="Gruppe 1: får hjelp" farge="gronn" />
                <Merke pos={[12.5, 4.5, 11]} tekst="Gruppe 2: får ikke" farge="mork" />
            </>
        );
    }
    if (modus === 'kontanter' && beat === 3) {
        return (
            <>
                <Merke pos={[-12.5, 4.5, 11]} tekst="Fikk penger" farge="gronn" />
                <Merke pos={[12.5, 4.5, 11]} tekst="Fikk ikke" farge="mork" />
            </>
        );
    }
    if (modus === 'klinikk' && beat === 0) {
        return <Merke pos={[2.9, 2.1, 0.4]} tekst="Kjølebag med vaksiner" />;
    }
    if (modus === 'kontanter' && beat === 1) {
        return <Merke pos={[-15.1, 2.9, 8.2]} tekst="Penger på mobilen" farge="gronn" />;
    }
    if (modus === 'typer' && beat === 2) {
        return <Merke pos={[-7.5, 2.9, -1.5]} tekst="Lege" />;
    }
    return null;
}

const BRIKKER: Record<Modus, { tekst: string; farge?: 'rod' | 'mork' | 'bla' }[]> = {
    klinikk: [
        { tekst: 'Et lite sykehus i et fattig land', farge: 'mork' },
        { tekst: 'Vaksiner mot sykdommer som drepte mange barn' },
        { tekst: 'Betalt av land langt unna, også Norge', farge: 'bla' },
    ],
    typer: [
        { tekst: 'Bistand: hjelp fra rike land til fattigere land', farge: 'mork' },
        { tekst: 'Nødhjelp: redde liv med en gang', farge: 'rod' },
        { tekst: 'Utviklingshjelp: sterkere over mange år', farge: 'bla' },
        { tekst: 'Det vanligste målet: færre i fattigdom', farge: 'mork' },
    ],
    telle: [
        { tekst: 'Én vaksine, én tydelig jobb', farge: 'bla' },
        { tekst: 'Lett å telle hvor mange som har fått den' },
        { tekst: 'Lett å måle = lettere å se om pengene gjør nytte', farge: 'mork' },
    ],
    kontanter: [
        { tekst: 'Forskerne: to grupper, valgt tilfeldig', farge: 'mork' },
        { tekst: 'Kenya: penger rett til mobilen, uten krav', farge: 'bla' },
        { tekst: 'Mer mat og husdyr. Mange fikk metalltak.' },
        { tekst: 'Ikke mer alkohol og tobakk. Mer fornøyde.', farge: 'mork' },
    ],
};

export function BistandLandsby({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'klinikk';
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
                camera={{ fov: 42, near: 0.3, far: 400, position: [8, 4.5, 12] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}-${beat}`} {...b} />
            </AnimatePresence>
            {modus === 'telle' && beat >= 1 && (
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="absolute rounded-2xl bg-white/95 shadow-xl px-6 py-3 font-display"
                    style={{ right: '4%', bottom: '8%' }}
                >
                    <div className="text-2xl font-bold text-slate-500">
                        Barn som har fått vaksinen
                    </div>
                    <div className="text-5xl font-black text-teal-700">
                        {beat === 1 ? 'Telles ett og ett' : 'Gjør pengene nytte? Lettere å se.'}
                    </div>
                </motion.div>
            )}
        </div>
    );
}
