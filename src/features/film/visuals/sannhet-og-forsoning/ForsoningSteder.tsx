import { useCallback, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Stedene i filmen om Sannhets- og forsoningskommisjonen, i 3D.
 *
 * «kjokken»: en bestemor i Finnmark snakker samisk med venninnene og norsk med barnebarna.
 * «kommisjonen»: bordet med mappene (samer, kvener, skogfinner), lederen og de elleve andre.
 * «skole»: skolehuset i snøen, klasserommet med norsk på tavla, og internatskolen langt hjemmefra.
 * «lavvo»: Stortinget 12. november 2024, med lavvoen og bålet på Eidsvolls plass.
 *
 * Ingen vold vises: at noen fikk straff, står bare i teksten.
 */

type Modus = 'kjokken' | 'kommisjonen' | 'skole' | 'lavvo';
type Plasser = (id: string, x: number, y: number, synlig: boolean) => void;

const ROD = '#b91c1c';
const BLA = '#1d4ed8';
const GRONN = '#0f766e';
const GRAA = '#334155';
const BRUN = '#78350f';

interface Merke {
    tekst: string;
    pos: THREE.Vector3;
    farge: string;
    /** Snakkeboble: farget bakgrunn og hvit tekst. */
    boble?: boolean;
}

const MERKER: Record<string, Merke> = {
    // kjøkkenet
    bSamisk: { tekst: 'samisk', pos: v(-2.3, 3.5, 0), farge: ROD, boble: true },
    v1Samisk: { tekst: 'samisk', pos: v(0.2, 3.5, -1.7), farge: ROD, boble: true },
    v2Samisk: { tekst: 'samisk', pos: v(0.2, 3.5, 1.7), farge: ROD, boble: true },
    bNorsk: { tekst: 'norsk', pos: v(-2.3, 3.5, 0), farge: BLA, boble: true },
    bb1: { tekst: '?', pos: v(2.9, 3.4, 1.1), farge: GRAA, boble: true },
    bb2: { tekst: '?', pos: v(2.9, 3.4, -0.9), farge: GRAA, boble: true },
    bestemor: { tekst: 'Bestemor', pos: v(-2.3, 3.5, 0), farge: GRAA },
    // kommisjonen
    samer: { tekst: 'Samer', pos: v(-2.2, 2.3, 0), farge: ROD },
    kvener: { tekst: 'Kvener', pos: v(0, 2.3, 0), farge: BLA },
    skogfinner: { tekst: 'Skogfinner (fra 2019)', pos: v(2.4, 2.3, 0), farge: GRONN },
    leder: { tekst: 'Dagfinn Høybråten, leder', pos: v(-5.4, 3.7, 0), farge: GRAA },
    // skolen
    tavle: { tekst: 'Norsk', pos: v(0, 2.1, -2.85), farge: '#14532d', boble: true },
    elevSamisk: { tekst: 'samisk', pos: v(-1.5, 2.55, 1.2), farge: ROD, boble: true },
    kryss: { tekst: '✕ ikke lov', pos: v(1.4, 2.55, 1.2), farge: ROD },
    internat: { tekst: 'Internatskole', pos: v(17.4, 4.2, -9), farge: BRUN },
    hjem: { tekst: 'Hjemme', pos: v(-22, 4, -46), farge: GRONN },
    internat2: { tekst: 'Internatskolen', pos: v(24, 7.6, -10), farge: BRUN },
    // Stortinget
    sal: { tekst: 'Stortinget', pos: v(-9, 5.5, -11.6), farge: BLA },
    lavvo: { tekst: 'Lavvo, et samisk telt', pos: v(5.6, 2.6, 2), farge: ROD },
    plass: { tekst: 'Eidsvolls plass', pos: v(5.2, 0.2, 7.5), farge: GRAA },
};

interface BeatSpek {
    tittel?: string;
    merker: string[];
    kort?: { tekst: string; farge: string };
}

const BEATS: Record<Modus, BeatSpek[]> = {
    kjokken: [
        { tittel: 'Et kjøkken i Finnmark', merker: ['bestemor'] },
        { tittel: 'Med venninnene: samisk', merker: ['bSamisk', 'v1Samisk', 'v2Samisk'] },
        { tittel: 'Med barnebarna: norsk', merker: ['bNorsk'] },
        {
            tittel: 'Ikke fordi hun vil',
            merker: [],
            kort: { tekst: 'Som barn lærte hun: samisk var noe å skamme seg over', farge: ROD },
        },
        {
            tittel: 'Bare norsk på skolen',
            merker: [],
            kort: {
                tekst: 'Med sine egne barn snakket hun norsk, så de skulle slippe det samme',
                farge: BLA,
            },
        },
        { tittel: 'Barnebarna forstår ikke språket', merker: ['bSamisk', 'bb1', 'bb2'] },
    ],
    kommisjonen: [
        {
            tittel: 'Oppdraget: granske fornorskingen',
            merker: ['samer', 'kvener'],
        },
        {
            tittel: 'Kvener, også kalt norskfinner',
            merker: ['kvener'],
            kort: {
                tekst: 'Nasjonal minoritet med finsk bakgrunn. I nord på norsk side av grensen fra 1700-tallet',
                farge: BLA,
            },
        },
        {
            tittel: '2019: også skogfinnene',
            merker: ['samer', 'kvener', 'skogfinner'],
            kort: { tekst: 'En annen nasjonal minoritet', farge: GRONN },
        },
        { tittel: 'Lederen', merker: ['leder'] },
        {
            tittel: 'Og elleve andre medlemmer',
            merker: ['leder'],
            kort: { tekst: 'Valgt ut av Stortinget', farge: GRAA },
        },
    ],
    skole: [
        {
            tittel: 'Fornorskingen: 1850-årene til 1960-årene',
            merker: [],
            kort: {
                tekst: 'Statens plan: samer og kvener skulle slutte med språket og kulturen sin',
                farge: ROD,
            },
        },
        { tittel: 'Skolen: statens viktigste verktøy', merker: [] },
        {
            tittel: 'Fra 1898: undervisning på norsk',
            merker: ['tavle'],
            kort: {
                tekst: 'Samisk og kvensk: bare som hjelp når det var helt nødvendig',
                farge: GRAA,
            },
        },
        {
            tittel: 'Mange steder: ikke lov å snakke samisk',
            merker: ['elevSamisk', 'kryss'],
            kort: { tekst: 'Noen elever fikk fysisk straff', farge: ROD },
        },
        {
            tittel: 'Fra 1901: internatskoler i Finnmark',
            merker: ['internat'],
            kort: { tekst: 'Skoler der elevene bor, langt hjemmefra', farge: BRUN },
        },
        { tittel: 'Uten språket og kulturen hjemmefra', merker: ['internat2', 'hjem'] },
    ],
    lavvo: [
        {
            tittel: 'Over ett år med rapporten',
            merker: ['sal'],
            kort: { tekst: 'Stortinget går gjennom rapporten', farge: BLA },
        },
        { tittel: '12. november 2024', merker: ['sal'] },
        { tittel: 'Utenfor: en lavvo og et bål', merker: ['lavvo', 'plass'] },
        {
            tittel: 'Samme dag: en unnskyldning',
            merker: [],
            kort: {
                tekst: 'Stortinget ber om unnskyldning for den aktive rollen tidligere storting spilte i fornorskingen',
                farge: ROD,
            },
        },
        {
            tittel: 'Erkjenner ansvar',
            merker: [],
            kort: {
                tekst: 'Erkjenne: innrømme. Stortinget innrømmer ansvar for følgene',
                farge: BLA,
            },
        },
        {
            tittel: 'Arbeidet er ikke slutt',
            merker: [],
            kort: {
                tekst: 'Stortingspresident Masud Gharahkhani: «Innsatsen for forsoning skal fortsette»',
                farge: GRONN,
            },
        },
    ],
};

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'kjokken') {
        switch (beat) {
            case 0:
                return { pos: v(7 - rolig(t) * 0.12, 5.5, 9), se: v(-0.5, 1.6, 0) };
            case 1:
                return { pos: v(3.2, 4.6, 6.6), se: v(-0.8, 2.2, 0) };
            case 2:
                return { pos: v(6.5, 4.6, 6.2), se: v(0.6, 2.1, 0) };
            case 3:
                return { pos: v(-1.6, 3.8, 5.6), se: v(-2.1, 2.2, 0) };
            case 4:
                return { pos: v(-4, 4.2, 6.2), se: v(-1.6, 2, -0.4) };
            default:
                return { pos: v(5, 4.4, 6), se: v(0.4, 2.3, 0) };
        }
    }
    if (modus === 'kommisjonen') {
        switch (beat) {
            case 0:
                return { pos: v(0, 7, 8), se: v(0, 1.5, 0) };
            case 1:
                return { pos: v(1, 5, 5.2), se: v(0, 1.8, 0) };
            case 2:
                return { pos: v(2.6, 6.2, 6.8), se: v(0.8, 1.6, 0) };
            case 3:
                return { pos: v(-1.2, 4.6, 6.4), se: v(-4.6, 2.3, 0) };
            default:
                return { pos: v(1.5, 10, 12), se: v(0, 1.4, 0) };
        }
    }
    if (modus === 'skole') {
        switch (beat) {
            case 0:
                return { pos: v(16 - rolig(t) * 0.2, 10, 26), se: v(2, 1.5, -6) };
            case 1:
                return { pos: v(6, 5, 12), se: v(0, 2, 0) };
            case 2:
                return { pos: v(0, 3.2, 7.6), se: v(0, 1.9, -2.5) };
            case 3:
                return { pos: v(1.2, 3.4, 7), se: v(0, 1.6, 0.6) };
            case 4:
                return { pos: v(31, 9, 12), se: v(23, 3, -10) };
            default:
                return { pos: v(14, 28, 30), se: v(0, 0, -22) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0, 8, 25), se: v(0, 4, -8) };
        case 1:
            return { pos: v(-5, 5, 6), se: v(-1, 6, -14) };
        case 2:
            return { pos: v(6, 4.5, 13.5), se: v(1, 2.2, 3) };
        case 3:
            return { pos: v(13, 7, 17), se: v(0, 3.5, -6) };
        case 4:
            return { pos: v(-13, 6.5, 16), se: v(0, 4, -8) };
        default:
            return { pos: v(0, 3 + Math.min(t, 8) * 0.25, 17), se: v(0, 4, -6) };
    }
}

export function ForsoningSteder({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'kjokken';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = BEATS[modus];
    const spek = liste[Math.min(beat, liste.length - 1)];
    const merkeRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const plasser = useCallback<Plasser>((id, x, y, synlig) => {
        const el = merkeRefs.current[id];
        if (!el) return;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.opacity = synlig ? '1' : '0';
    }, []);

    const himmel =
        modus === 'skole'
            ? '#c9d8e6'
            : modus === 'lavvo'
              ? '#8b9bb0'
              : modus === 'kjokken'
                ? '#e9dcc4'
                : '#ddd3c0';

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: himmel }}>
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [7, 5.5, 9], near: 0.1, far: 400 }}
            >
                <Scene
                    modus={modus}
                    beat={beat}
                    playing={playing}
                    merker={spek.merker}
                    plasser={plasser}
                    himmel={himmel}
                />
            </Canvas>

            {spek.merker.map((id) => {
                const m = MERKER[id];
                return (
                    <div
                        key={`${modus}-${beat}-${id}`}
                        ref={(el) => {
                            merkeRefs.current[id] = el;
                        }}
                        className="absolute pointer-events-none"
                        style={{ left: 0, top: 0, opacity: 0, transition: 'opacity 0.4s' }}
                    >
                        {m.boble ? (
                            <div
                                className="px-4 py-1.5 rounded-2xl text-white font-bold text-2xl shadow-xl whitespace-nowrap"
                                style={{ transform: 'translate(-50%, -100%)', background: m.farge }}
                            >
                                {m.tekst}
                            </div>
                        ) : (
                            <div
                                className="px-4 py-2 rounded-xl bg-white/95 text-slate-900 font-bold text-2xl shadow-xl whitespace-nowrap border-l-[8px]"
                                style={{
                                    transform: 'translate(-50%, -100%)',
                                    borderColor: m.farge,
                                }}
                            >
                                {m.tekst}
                            </div>
                        )}
                    </div>
                );
            })}

            {modus === 'kjokken' && (
                <Oversiktskart
                    utsnitt={[
                        [21.5, 68.8],
                        [31, 71.2],
                    ]}
                    omrade={[
                        [3, 57.5],
                        [33, 71.5],
                    ]}
                    plassering="nede-venstre"
                    synlig={beat === 0}
                    etikett="Finnmark"
                />
            )}
            {modus === 'lavvo' && (
                <Oversiktskart
                    utsnitt={[
                        [10.5, 59.8],
                        [11, 60.05],
                    ]}
                    omrade={[
                        [3, 57.5],
                        [33, 71.5],
                    ]}
                    plassering="nede-venstre"
                    synlig={beat === 2}
                    etikett="Oslo"
                />
            )}

            <AnimatePresence mode="wait">
                {spek.tittel && (
                    <div className="absolute top-[5%] inset-x-0 flex justify-center pointer-events-none">
                        <motion.div
                            key={spek.tittel}
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl"
                        >
                            {spek.tittel}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                {spek.kort && (
                    <div
                        className="absolute left-[4%] bottom-[7%] pointer-events-none"
                        style={{ maxWidth: '46%' }}
                    >
                        <motion.div
                            key={spek.kort.tekst}
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.4 }}
                            className="px-5 py-3 rounded-2xl bg-white/95 text-slate-900 font-bold text-2xl shadow-xl border-l-[10px]"
                            style={{ borderColor: spek.kort.farge }}
                        >
                            {spek.kort.tekst}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

function Scene({
    modus,
    beat,
    playing,
    merker,
    plasser,
    himmel,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
    merker: string[];
    plasser: Plasser;
    himmel: string;
}) {
    const beatTid = useKamera((bt, t) => kameraFor(modus, bt, t), beat, playing);
    const { camera, size } = useThree();
    const tmp = useMemo(() => new THREE.Vector3(), []);

    useFrame(() => {
        for (const id of merker) {
            tmp.copy(MERKER[id].pos).project(camera);
            const x = ((tmp.x + 1) / 2) * size.width;
            const y = ((1 - tmp.y) / 2) * size.height;
            plasser(id, x, y, tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05);
        }
    });

    if (modus === 'kjokken') {
        return (
            <>
                <color attach="background" args={[himmel]} />
                <hemisphereLight args={['#fff4e2', '#7a6044', 1.3]} />
                <directionalLight position={[6, 10, 8]} intensity={0.9} color="#fff1d6" />
                <Kjokken beat={beat} />
            </>
        );
    }
    if (modus === 'kommisjonen') {
        return (
            <>
                <color attach="background" args={[himmel]} />
                <hemisphereLight args={['#fff6e6', '#6b5a44', 1.4]} />
                <directionalLight position={[4, 12, 8]} intensity={0.9} color="#fff1d6" />
                <Kommisjonen beat={beat} beatTid={beatTid} />
            </>
        );
    }
    if (modus === 'skole') {
        return (
            <>
                <color attach="background" args={[himmel]} />
                <fog attach="fog" args={['#d6e2ec', 50, 160]} />
                <hemisphereLight args={['#eef4fb', '#8a96a6', 1.3]} />
                <directionalLight position={[-20, 30, 20]} intensity={0.8} color="#fff6e8" />
                <Skole beat={beat} />
            </>
        );
    }
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={['#9aa8ba', 40, 120]} />
            <hemisphereLight args={['#dfe6f0', '#5a5f68', 1.25]} />
            <directionalLight position={[-10, 20, 20]} intensity={0.7} color="#eef2f8" />
            <Stortinget beat={beat} />
        </>
    );
}

/* -------------------------------- Felles -------------------------------- */

function Figur({
    pos,
    farge,
    hode = '#e8c4a0',
    har,
    skala = 1,
    sitter = false,
    belte,
}: {
    pos: [number, number, number];
    farge: string;
    hode?: string;
    /** Hårfarge. Grått hår for bestemor. */
    har?: string;
    skala?: number;
    sitter?: boolean;
    /** Et farget bånd rundt livet (kofte). */
    belte?: string;
}) {
    const kropp = sitter ? 1.5 : 2.4;
    const bunn = sitter ? 0.75 : 0;
    return (
        <group position={pos} scale={skala}>
            <mesh position={[0, bunn + kropp / 2, 0]}>
                <cylinderGeometry args={[0.42, 0.58, kropp, 20]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {belte && (
                <mesh position={[0, bunn + kropp * 0.55, 0]}>
                    <cylinderGeometry args={[0.52, 0.53, 0.18, 20]} />
                    <meshStandardMaterial color={belte} />
                </mesh>
            )}
            <mesh position={[0, bunn + kropp + 0.45, 0]}>
                <sphereGeometry args={[0.42, 32, 24]} />
                <meshStandardMaterial color={hode} />
            </mesh>
            {har && (
                <mesh position={[0, bunn + kropp + 0.6, -0.05]}>
                    <sphereGeometry args={[0.44, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color={har} />
                </mesh>
            )}
        </group>
    );
}

function Stol({ pos, rot = 0 }: { pos: [number, number, number]; rot?: number }) {
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh position={[0, 0.7, 0]}>
                <boxGeometry args={[0.9, 0.12, 0.9]} />
                <meshStandardMaterial color="#8b5a2b" />
            </mesh>
            <mesh position={[0, 0.35, 0]}>
                <boxGeometry args={[0.7, 0.7, 0.7]} />
                <meshStandardMaterial color="#7a4e25" />
            </mesh>
        </group>
    );
}

/* ------------------------------- Kjøkkenet ------------------------------- */

function Kjokken({ beat }: { beat: number }) {
    const barnebarn = beat >= 2;
    const lys = useRef<THREE.MeshStandardMaterial>(null);
    useFrame((_, raw) => {
        const dt = Math.min(raw, 0.05);
        if (lys.current) {
            // Litt mørkere i minnet om skolen (beat 3-4).
            const mal = beat === 3 || beat === 4 ? 0.35 : 0.9;
            lys.current.emissiveIntensity = damp(lys.current.emissiveIntensity, mal, 2, dt);
        }
    });
    return (
        <>
            {/* Gulv og vegger */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[14, 12]} />
                <meshStandardMaterial color="#b08a5a" />
            </mesh>
            <mesh position={[0, 3, -4]}>
                <boxGeometry args={[14, 6, 0.2]} />
                <meshStandardMaterial color="#d9c9a6" />
            </mesh>
            <mesh position={[-5, 3, 0]}>
                <boxGeometry args={[0.2, 6, 12]} />
                <meshStandardMaterial color="#cdbd99" />
            </mesh>
            {/* Vinduet med kveldslys */}
            <mesh position={[0.5, 3.2, -3.88]}>
                <boxGeometry args={[2.6, 1.8, 0.05]} />
                <meshStandardMaterial
                    ref={lys}
                    color="#ffe3a3"
                    emissive="#ffcf6b"
                    emissiveIntensity={0.9}
                />
            </mesh>
            {/* Kjøkkenbenk */}
            <mesh position={[3.5, 0.9, -3.4]}>
                <boxGeometry args={[4, 1.8, 1]} />
                <meshStandardMaterial color="#5f7f6a" />
            </mesh>
            {/* Bordet */}
            <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[3.4, 0.15, 2.2]} />
                <meshStandardMaterial color="#8b5a2b" />
            </mesh>
            {[-1.5, 1.5].map((x) =>
                [-0.9, 0.9].map((z) => (
                    <mesh key={`${x}${z}`} position={[x, 0.72, z]}>
                        <boxGeometry args={[0.14, 1.45, 0.14]} />
                        <meshStandardMaterial color="#6b4423" />
                    </mesh>
                ))
            )}
            {/* Kaffekopper */}
            {[
                [-1.2, 0],
                [0.2, -0.6],
                [0.2, 0.6],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 1.7, z]}>
                    <cylinderGeometry args={[0.13, 0.11, 0.25, 16]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
            ))}
            <Stol pos={[-2.3, 0, 0]} />
            <Stol pos={[0.2, 0, -1.7]} />
            <Stol pos={[0.2, 0, 1.7]} />
            <Figur pos={[-2.3, 0, 0]} farge="#7c2d12" har="#d4d4d8" sitter />
            <Figur pos={[0.2, 0, -1.7]} farge="#365314" har="#a8a29e" sitter />
            <Figur pos={[0.2, 0, 1.7]} farge="#1e3a8a" har="#e7e5e4" sitter />
            {barnebarn && (
                <>
                    <Figur pos={[2.9, 0, 1.1]} farge="#0e7490" har="#3f2a1a" skala={0.95} />
                    <Figur pos={[2.9, 0, -0.9]} farge="#a16207" har="#78350f" skala={0.92} />
                </>
            )}
        </>
    );
}

/* ------------------------------ Kommisjonen ------------------------------ */

const MEDLEMMER: [number, number, number][] = [
    [-3.2, 0, -2],
    [-1.6, 0, -2],
    [0, 0, -2],
    [1.6, 0, -2],
    [3.2, 0, -2],
    [-3.2, 0, 2],
    [-1.6, 0, 2],
    [0, 0, 2],
    [1.6, 0, 2],
    [3.2, 0, 2],
    [5.4, 0, 0],
];
const MEDLEMSFARGER = ['#475569', '#0f766e', '#7c2d12', '#334155', '#1e3a8a', '#64748b'];

function Mappe({
    pos,
    farge,
    loftet,
    synlig = true,
}: {
    pos: [number, number, number];
    farge: string;
    loftet: boolean;
    synlig?: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, raw) => {
        const dt = Math.min(raw, 0.05);
        const g = ref.current;
        if (!g) return;
        g.position.y = damp(g.position.y, pos[1] + (loftet ? 0.45 : 0), 4, dt);
        g.rotation.x = damp(g.rotation.x, loftet ? 0.6 : 0, 4, dt);
    });
    const [start] = useState(pos);
    if (!synlig) return null;
    return (
        <group ref={ref} position={start}>
            <mesh>
                <boxGeometry args={[1.2, 0.1, 1.5]} />
                <meshStandardMaterial
                    color={farge}
                    emissive={farge}
                    emissiveIntensity={loftet ? 0.35 : 0.1}
                />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
                <boxGeometry args={[1.0, 0.04, 1.3]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
        </group>
    );
}

const MAPPE_SAMER: [number, number, number] = [-2.2, 1.62, 0];
const MAPPE_KVENER: [number, number, number] = [0, 1.62, 0];
const MAPPE_SKOG: [number, number, number] = [2.4, 1.62, 0];

function Kommisjonen({ beat, beatTid }: { beat: number; beatTid: React.MutableRefObject<number> }) {
    const gruppe = useRef<THREE.Group>(null);
    useFrame(() => {
        // De elleve dukker opp litt etter at beaten starter.
        if (gruppe.current) {
            const t = beatTid.current;
            const s = beat >= 4 ? Math.min(1, 0.4 + t * 0.8) : 0;
            gruppe.current.scale.setScalar(Math.max(0.001, s));
        }
    });
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[40, 30]} />
                <meshStandardMaterial color="#a8916f" />
            </mesh>
            <mesh position={[0, 5, -6]}>
                <boxGeometry args={[40, 10, 0.4]} />
                <meshStandardMaterial color="#e2d4b8" />
            </mesh>
            {/* Langbordet */}
            <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[9.6, 0.2, 2.6]} />
                <meshStandardMaterial color="#5b3f22" />
            </mesh>
            {[-4.4, 4.4].map((x) =>
                [-1.1, 1.1].map((z) => (
                    <mesh key={`${x}${z}`} position={[x, 0.7, z]}>
                        <boxGeometry args={[0.25, 1.4, 0.25]} />
                        <meshStandardMaterial color="#4a3220" />
                    </mesh>
                ))
            )}
            <Mappe pos={MAPPE_SAMER} farge={ROD} loftet={false} />
            <Mappe pos={MAPPE_KVENER} farge={BLA} loftet={beat === 1} />
            <Mappe pos={MAPPE_SKOG} farge={GRONN} loftet={beat === 2} synlig={beat >= 2} />
            {/* Lederen ved enden av bordet */}
            {beat >= 3 && <Figur pos={[-5.4, 0, 0]} farge="#1f2937" har="#9ca3af" />}
            <group ref={gruppe}>
                {MEDLEMMER.map((p, i) => (
                    <Figur
                        key={i}
                        pos={p}
                        farge={MEDLEMSFARGER[i % MEDLEMSFARGER.length]}
                        har={frø(i + 3) > 0.5 ? '#3f2a1a' : '#a8a29e'}
                    />
                ))}
            </group>
        </>
    );
}

/* -------------------------------- Skolen --------------------------------- */

const INTERNAT = v(24, 0, -10);
const HJEM = v(-22, 0, -46);

function Takprisme({
    bredde,
    hoyde,
    lengde,
    farge,
}: {
    bredde: number;
    hoyde: number;
    lengde: number;
    farge: string;
}) {
    const geo = useMemo(() => {
        const s = new THREE.Shape();
        s.moveTo(-bredde / 2, 0);
        s.lineTo(bredde / 2, 0);
        s.lineTo(0, hoyde);
        s.closePath();
        return new THREE.ExtrudeGeometry(s, { depth: lengde, bevelEnabled: false });
    }, [bredde, hoyde, lengde]);
    return (
        <mesh geometry={geo} rotation={[0, Math.PI / 2, 0]} position={[-lengde / 2, 0, 0]}>
            <meshStandardMaterial color={farge} side={THREE.DoubleSide} />
        </mesh>
    );
}

function Skole({ beat }: { beat: number }) {
    const fjell = useMemo(
        () =>
            Array.from({ length: 9 }, (_, i) => ({
                x: -90 + i * 24 + frø(i) * 10,
                z: -95 - frø(i + 20) * 20,
                h: 10 + frø(i + 40) * 10,
                r: 16 + frø(i + 60) * 10,
            })),
        []
    );
    const visInternat = beat >= 4;
    return (
        <>
            {/* Snøen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}>
                <planeGeometry args={[400, 300]} />
                <meshStandardMaterial color="#eef3f8" emissive="#c9d6e3" emissiveIntensity={0.35} />
            </mesh>
            {fjell.map((f, i) => (
                <mesh key={i} position={[f.x, f.h / 2, f.z]}>
                    <coneGeometry args={[f.r, f.h, 7]} />
                    <meshStandardMaterial color="#dfe7ef" flatShading />
                </mesh>
            ))}

            {/* Skolehuset, åpent foran så vi ser inn */}
            <group>
                <mesh position={[0, 0.05, 0]}>
                    <boxGeometry args={[9, 0.1, 6.4]} />
                    <meshStandardMaterial color="#9a7348" />
                </mesh>
                <mesh position={[0, 1.6, -3.1]}>
                    <boxGeometry args={[9, 3.2, 0.2]} />
                    <meshStandardMaterial color="#9b3b2e" />
                </mesh>
                {[-4.4, 4.4].map((x) => (
                    <mesh key={x} position={[x, 1.6, 0]}>
                        <boxGeometry args={[0.2, 3.2, 6.4]} />
                        <meshStandardMaterial color="#8f3528" />
                    </mesh>
                ))}
                <group position={[0, 3.2, 0]}>
                    <Takprisme bredde={7.2} hoyde={2.2} lengde={9.6} farge="#3f3f46" />
                </group>
                {/* Tavla */}
                <mesh position={[0, 1.9, -2.96]}>
                    <boxGeometry args={[3.4, 1.4, 0.06]} />
                    <meshStandardMaterial color="#1f4d33" />
                </mesh>
                {/* Læreren */}
                <Figur pos={[-2.6, 0, -2]} farge="#1f2937" har="#3f2a1a" />
                {/* Pultene og elevene */}
                {[-0.3, 1.2].map((z) =>
                    [-1.5, 0, 1.5].map((x) => (
                        <group key={`${x}${z}`}>
                            <mesh position={[x, 0.75, z - 0.55]}>
                                <boxGeometry args={[1.1, 0.1, 0.6]} />
                                <meshStandardMaterial color="#7a4e25" />
                            </mesh>
                            <Figur
                                pos={[x, 0, z]}
                                farge={['#0e7490', '#a16207', '#7c2d12'][(x + 1.5) / 1.5]}
                                har="#3f2a1a"
                                skala={0.65}
                            />
                        </group>
                    ))
                )}
            </group>

            {/* Internatskolen */}
            {visInternat && (
                <group position={INTERNAT}>
                    <mesh position={[0, 2.8, 0]}>
                        <boxGeometry args={[14, 5.6, 6]} />
                        <meshStandardMaterial color="#e5d3b3" />
                    </mesh>
                    <group position={[0, 5.6, 0]}>
                        <Takprisme bredde={6.8} hoyde={2.4} lengde={14.6} farge="#4b5563" />
                    </group>
                    {[1.4, 3.9].map((y) =>
                        [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5].map((x) => (
                            <mesh key={`${x}${y}`} position={[x, y, 3.03]}>
                                <boxGeometry args={[1, 1.2, 0.05]} />
                                <meshStandardMaterial
                                    color="#ffe3a3"
                                    emissive="#ffcf6b"
                                    emissiveIntensity={0.5}
                                />
                            </mesh>
                        ))
                    )}
                    <mesh position={[0, 1, 3.03]}>
                        <boxGeometry args={[1.4, 2, 0.06]} />
                        <meshStandardMaterial color="#5b3f22" />
                    </mesh>
                </group>
            )}

            {/* Hjemme: et lite hus langt borte, med lys i vinduet */}
            {beat >= 5 && (
                <group position={HJEM}>
                    <mesh position={[0, 1.3, 0]}>
                        <boxGeometry args={[4, 2.6, 3]} />
                        <meshStandardMaterial color="#7c5a3a" />
                    </mesh>
                    <group position={[0, 2.6, 0]}>
                        <Takprisme bredde={3.6} hoyde={1.4} lengde={4.4} farge="#3f3f46" />
                    </group>
                    <mesh position={[0.8, 1.4, 1.53]}>
                        <boxGeometry args={[0.9, 0.8, 0.05]} />
                        <meshStandardMaterial
                            color="#ffe3a3"
                            emissive="#ffcf6b"
                            emissiveIntensity={1}
                        />
                    </mesh>
                </group>
            )}
        </>
    );
}

/* ------------------------------ Stortinget ------------------------------- */

const MUR = '#d6bf85';
const MUR_MORK = '#b9a06a';
const VINDU = '#ffd98a';

function Stortinget({ beat }: { beat: number }) {
    const vindu = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const flamme = useRef<THREE.Mesh>(null);
    const bålLys = useRef<THREE.PointLight>(null);
    const tid = useRef(0);
    useFrame((_, raw) => {
        const dt = Math.min(raw, 0.05);
        tid.current += dt;
        const mal = beat === 1 ? 1.4 : 0.55;
        for (const m of vindu.current) {
            if (m) m.emissiveIntensity = damp(m.emissiveIntensity, mal, 2, dt);
        }
        // Bålet blafrer litt, men står alltid i samme høyde (bildene tas på tilfeldig tid).
        const f = 1 + Math.sin(tid.current * 9) * 0.05;
        if (flamme.current) flamme.current.scale.set(1, f, 1);
        if (bålLys.current) bålLys.current.intensity = 14 * f;
    });
    const vinduer = useMemo(() => {
        const ut: { pos: [number, number, number]; rot: number }[] = [];
        // Fløyene
        for (const cx of [-9.5, 9.5]) {
            for (const y of [2, 4.6]) {
                for (const dx of [-2.6, -0.9, 0.9, 2.6]) {
                    ut.push({ pos: [cx + dx, y, -11.94], rot: 0 });
                }
            }
        }
        // Den runde midtdelen
        for (let i = 0; i < 7; i++) {
            const a = -Math.PI / 2 - 0.9 + (i / 6) * 1.8;
            for (const y of [3, 6]) {
                ut.push({
                    pos: [Math.cos(a) * 5.05, y, -14 - Math.sin(a) * 5.05],
                    rot: -a - Math.PI / 2,
                });
            }
        }
        return ut;
    }, []);
    const folk: { pos: [number, number, number]; farge: string; belte?: string }[] = [
        { pos: [-3.4, 0, 3.2], farge: '#1e3a8a', belte: ROD },
        { pos: [-2.6, 0, 5.4], farge: '#1e3a8a', belte: '#facc15' },
        { pos: [0.6, 0, 5.6], farge: '#1f2937' },
        { pos: [1, 0, 3.8], farge: '#1e3a8a', belte: ROD },
        { pos: [-0.4, 0, 1.8], farge: '#334155' },
    ];
    return (
        <>
            {/* Plassen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}>
                <planeGeometry args={[160, 120]} />
                <meshStandardMaterial color="#7d8590" />
            </mesh>
            {/* Fløyene */}
            {[-9.5, 9.5].map((x) => (
                <group key={x}>
                    <mesh position={[x, 3.6, -15]}>
                        <boxGeometry args={[7.6, 7.2, 6]} />
                        <meshStandardMaterial color={MUR} />
                    </mesh>
                    <mesh position={[x, 7.6, -15]}>
                        <boxGeometry args={[8, 0.8, 6.4]} />
                        <meshStandardMaterial color={MUR_MORK} />
                    </mesh>
                </group>
            ))}
            {/* Midtbygget mellom fløyene */}
            <mesh position={[0, 3.2, -17]}>
                <boxGeometry args={[12, 6.4, 6]} />
                <meshStandardMaterial color={MUR_MORK} />
            </mesh>
            {/* Den runde delen med salen */}
            <mesh position={[0, 4, -14]}>
                <cylinderGeometry args={[5, 5, 8, 32]} />
                <meshStandardMaterial color={MUR} />
            </mesh>
            <mesh position={[0, 8.6, -14]}>
                <cylinderGeometry args={[3.2, 5.2, 1.4, 32]} />
                <meshStandardMaterial color="#6f9a8a" />
            </mesh>
            {vinduer.map((w, i) => (
                <mesh key={i} position={w.pos} rotation={[0, w.rot, 0]}>
                    <boxGeometry args={[0.9, 1.5, 0.08]} />
                    <meshStandardMaterial
                        ref={(m) => {
                            vindu.current[i] = m;
                        }}
                        color={VINDU}
                        emissive={VINDU}
                        emissiveIntensity={0.6}
                    />
                </mesh>
            ))}
            {/* Lavvoen, bålet og folket: bare 12. november (fra beat 2) */}
            {beat >= 2 && (
                <>
                    <group position={[3, 0, 2]}>
                        <mesh position={[0, 2.2, 0]}>
                            <coneGeometry args={[2.5, 4.4, 24, 1, true]} />
                            <meshStandardMaterial color="#e9e1cc" side={THREE.DoubleSide} />
                        </mesh>
                        {Array.from({ length: 6 }, (_, i) => {
                            const a = (i / 6) * Math.PI * 2;
                            return (
                                <mesh
                                    key={i}
                                    position={[Math.cos(a) * 0.25, 4.6, Math.sin(a) * 0.25]}
                                    rotation={[Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]}
                                >
                                    <cylinderGeometry args={[0.05, 0.05, 1.6, 6]} />
                                    <meshStandardMaterial color="#6b4423" />
                                </mesh>
                            );
                        })}
                        {/* Døra */}
                        <mesh position={[0.2, 0.8, 2.05]} rotation={[-0.5, 0, 0]}>
                            <planeGeometry args={[0.9, 1.6]} />
                            <meshStandardMaterial color="#3f2a1a" side={THREE.DoubleSide} />
                        </mesh>
                    </group>
                    {/* Bålet */}
                    <group position={[-1.3, 0, 3.8]}>
                        {Array.from({ length: 8 }, (_, i) => {
                            const a = (i / 8) * Math.PI * 2;
                            return (
                                <mesh
                                    key={i}
                                    position={[Math.cos(a) * 0.7, 0.12, Math.sin(a) * 0.7]}
                                >
                                    <sphereGeometry args={[0.2, 12, 8]} />
                                    <meshStandardMaterial color="#57534e" />
                                </mesh>
                            );
                        })}
                        <mesh ref={flamme} position={[0, 0.55, 0]}>
                            <coneGeometry args={[0.45, 1.1, 12]} />
                            <meshStandardMaterial
                                color="#fb923c"
                                emissive="#f97316"
                                emissiveIntensity={1.6}
                            />
                        </mesh>
                        <pointLight
                            ref={bålLys}
                            position={[0, 1.4, 0]}
                            color="#fb923c"
                            intensity={14}
                            distance={10}
                        />
                    </group>
                    {folk.map((f, i) => (
                        <Figur key={i} pos={f.pos} farge={f.farge} belte={f.belte} har="#3f2a1a" />
                    ))}
                </>
            )}
        </>
    );
}
