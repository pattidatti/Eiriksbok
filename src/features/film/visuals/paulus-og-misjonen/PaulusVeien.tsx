import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './felles';
import { damp, useKamera, v } from './felles3d';

/**
 * Paulus-filmens 3D-scener.
 * - `veien`: Saul går langs veien mot Damaskus, og et lys kommer ned over ham.
 * - `problem`: menigheten bak muren, med jøder (rav) og ikke-jøder (indigo) i samme rom.
 * - `svar`: døra inn til menigheten og de tre mulige svarene fra artikkelens oppgave.
 */

type Modus = 'veien' | 'problem' | 'svar';

const RAV = '#d97706';
const INDIGO = '#4f46e5';

// ---------- Figurer ----------

/** En enkel figur. Står med ansiktet (øynene) mot +z når rotasjonen er 0. */
function Figur({ farge, stav = false }: { farge: string; stav?: boolean }) {
    return (
        <group>
            <mesh position={[0, 0.62, 0]}>
                <cylinderGeometry args={[0.24, 0.38, 1.24, 20]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.46, 0]}>
                <sphereGeometry args={[0.24, 32, 24]} />
                <meshStandardMaterial color="#e0b48a" />
            </mesh>
            <mesh position={[-0.09, 1.5, 0.21]}>
                <sphereGeometry args={[0.04, 12, 8]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[0.09, 1.5, 0.21]}>
                <sphereGeometry args={[0.04, 12, 8]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            {stav && (
                <mesh position={[0.42, 0.85, 0.1]}>
                    <cylinderGeometry args={[0.035, 0.035, 1.7, 8]} />
                    <meshStandardMaterial color="#5b3f24" />
                </mesh>
            )}
        </group>
    );
}

// ---------- Veien til Damaskus ----------

const VANDRER_Z = [10, 5, 3, 3];

const TRAER: [number, number][] = [
    [-4.2, 14],
    [6.8, 12],
    [-5, 2],
    [5.2, -6],
    [-4.6, -14],
    [4.4, -22],
    [-5.4, -32],
    [5, -42],
];

const ASER: { pos: [number, number, number]; skala: [number, number, number]; farge: string }[] = [
    { pos: [-38, -3, -70], skala: [30, 10, 16], farge: '#c9a874' },
    { pos: [30, -3, -80], skala: [34, 12, 18], farge: '#c19e69' },
    { pos: [-12, -4, -100], skala: [40, 12, 14], farge: '#b89463' },
    { pos: [40, -2, -30], skala: [16, 6, 20], farge: '#cdb07e' },
    { pos: [-36, -2, -20], skala: [16, 6, 18], farge: '#cdb07e' },
];

function kameraVeien(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(7, 3.6, 21), se: v(0, 1.5, -20) };
        case 1:
            return { pos: v(-2.6, 2.3, 10.8), se: v(0, 1.6, -40) };
        case 2:
            return { pos: v(9, 3.2, 13), se: v(0, 3.6, 2) };
        default:
            return { pos: v(3.2, 1.9, -0.6), se: v(0, 1.3, 3.2) };
    }
}

function Vandrer({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const mal = VANDRER_Z[Math.min(beat, VANDRER_Z.length - 1)];
    const [start] = useState(mal);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        g.position.z = damp(g.position.z, mal, 1.6, dt);
    });
    return (
        <group ref={ref} position={[0, 0, start]} rotation={[0, Math.PI, 0]}>
            <Figur farge="#8b6b4a" stav />
        </group>
    );
}

function Lyset({ beat }: { beat: number }) {
    if (beat < 2) return null;
    return (
        <group position={[0, 0, 3]}>
            <mesh position={[0, 15, 0]}>
                <cylinderGeometry args={[0.9, 2.3, 30, 32, 1, true]} />
                <meshBasicMaterial
                    color="#fffbe6"
                    transparent
                    opacity={0.38}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[2.3, 40]} />
                <meshBasicMaterial color="#fff7cc" transparent opacity={0.7} />
            </mesh>
            <pointLight position={[0, 4, 0]} intensity={18} distance={14} color="#fff3c4" />
        </group>
    );
}

function Damaskus() {
    return (
        <group position={[0, 0, -66]}>
            <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[26, 3.2, 1.2]} />
                <meshStandardMaterial color="#d9c7a3" />
            </mesh>
            {[-11, -4, 4, 11].map((x) => (
                <mesh key={x} position={[x, 2.4, 0]}>
                    <boxGeometry args={[2.2, 4.8, 2.2]} />
                    <meshStandardMaterial color="#cdb892" />
                </mesh>
            ))}
            {[-8, -2, 2.5, 7.5].map((x, i) => (
                <mesh key={x} position={[x, 2 + (i % 2), -3]}>
                    <boxGeometry args={[3.4, 4 + (i % 2) * 2, 3]} />
                    <meshStandardMaterial color="#e3d3b2" />
                </mesh>
            ))}
        </group>
    );
}

function SceneVeien({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(kameraVeien, beat, playing);
    return (
        <>
            <color attach="background" args={['#f4d7a1']} />
            <fog attach="fog" args={['#f4d7a1', 40, 140]} />
            <hemisphereLight args={['#fff4dc', '#b89a6a', 1.5]} />
            <directionalLight position={[-20, 18, 10]} intensity={1.4} color="#ffe2b0" />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}>
                <planeGeometry args={[200, 220]} />
                <meshStandardMaterial color="#d8c39b" />
            </mesh>
            <mesh position={[0, 0.03, -25]}>
                <boxGeometry args={[2.6, 0.05, 90]} />
                <meshStandardMaterial color="#b6a283" />
            </mesh>
            {ASER.map((a, i) => (
                <mesh key={i} position={a.pos} scale={a.skala}>
                    <sphereGeometry args={[1, 32, 16]} />
                    <meshStandardMaterial color={a.farge} />
                </mesh>
            ))}
            {TRAER.map(([x, z]) => (
                <group key={`${x}-${z}`} position={[x, 0, z]}>
                    <mesh position={[0, 0.7, 0]}>
                        <cylinderGeometry args={[0.14, 0.22, 1.4, 8]} />
                        <meshStandardMaterial color="#6b4f32" />
                    </mesh>
                    <mesh position={[0, 1.9, 0]} scale={[1.3, 0.9, 1.3]}>
                        <sphereGeometry args={[1, 20, 14]} />
                        <meshStandardMaterial color="#7d8f5a" />
                    </mesh>
                </group>
            ))}
            <Damaskus />
            <Vandrer beat={beat} playing={playing} />
            <Lyset beat={beat} />
            {beat <= 1 && (
                <Html position={[0, 7.5, -66]} center zIndexRange={[10, 0]}>
                    <div className="px-4 py-1 rounded-xl bg-white/95 shadow-lg font-display font-black text-3xl text-slate-900 whitespace-nowrap">
                        Damaskus
                    </div>
                </Html>
            )}
        </>
    );
}

// ---------- Døra inn til menigheten ----------

/** Plassene i en gruppe, rundt et midtpunkt. */
const FLOKK: [number, number][] = [
    [-1.1, 0],
    [0, 0],
    [1.1, 0],
    [-0.55, 1.1],
    [0.55, 1.1],
];

interface GruppeMal {
    /** 0 = ute foran døra, 1 = inne i rommet. */
    inne: number;
    /** Snur ryggen til døra (går sin vei). */
    snur: boolean;
}

interface DorMal {
    dor: number;
    rav: GruppeMal;
    indigo: GruppeMal;
}

const UTE: GruppeMal = { inne: 0, snur: false };
const INNE: GruppeMal = { inne: 1, snur: false };
const SNUR: GruppeMal = { inne: 0, snur: true };

function dorMal(modus: Modus, beat: number): DorMal {
    if (modus === 'problem') {
        if (beat === 0) return { dor: 0, rav: UTE, indigo: UTE };
        return { dor: 1.8, rav: INNE, indigo: INNE };
    }
    switch (beat) {
        case 1:
            return { dor: 0.38, rav: INNE, indigo: UTE };
        case 2:
            return { dor: 1.8, rav: SNUR, indigo: INNE };
        case 4:
        case 5:
            return { dor: 1.8, rav: INNE, indigo: INNE };
        default:
            return { dor: 0, rav: UTE, indigo: UTE };
    }
}

function kameraDor(modus: Modus) {
    return (beat: number) => {
        if (modus === 'problem') {
            switch (beat) {
                case 0:
                    return { pos: v(0, 8, 17), se: v(0, 1, -2) };
                case 1:
                    return { pos: v(0, 9.5, 5), se: v(0, 0, -5) };
                case 2:
                    return { pos: v(0, 3.4, -2.6), se: v(0, 1, -7.6) };
                case 3:
                    return { pos: v(6.5, 5, -0.5), se: v(3.6, 0.8, -5) };
                default:
                    return { pos: v(-6.5, 5, -0.5), se: v(-3.6, 0.8, -5) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(0, 7.5, 17), se: v(0, 1.2, -1) };
            case 3:
                return { pos: v(0, 11, 15), se: v(0, 0, 0) };
            case 5:
                return { pos: v(0, 9.5, 4.5), se: v(0, 0, -5) };
            default:
                // Høyt nok til å se over muren og inn i rommet.
                return { pos: v(0, 16, 11), se: v(0, 0, -0.8) };
        }
    };
}

/** Posisjon langs veien ute -> døråpningen -> inne. */
function langsVeien(
    ute: THREE.Vector3,
    inne: THREE.Vector3,
    dorX: number,
    s: number,
    ut: THREE.Vector3
) {
    // Til høyre i åpningen, så figurene går klar av døra når den bare står på gløtt.
    const dor = new THREE.Vector3(dorX, 0, 0);
    if (s < 0.5) return ut.lerpVectors(ute, dor, s * 2);
    return ut.lerpVectors(dor, inne, (s - 0.5) * 2);
}

function Gruppe({
    farge,
    side,
    mal,
    playing,
}: {
    farge: string;
    side: -1 | 1;
    mal: GruppeMal;
    playing: boolean;
}) {
    const refs = useRef<(THREE.Group | null)[]>([]);
    const [start] = useState(mal);
    const tilstand = useRef({
        s: start.inne,
        rot: start.snur ? 0 : Math.PI,
        bak: start.snur ? 1 : 0,
    });
    const tmp = useMemo(() => new THREE.Vector3(), []);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const t = tilstand.current;
        t.s = damp(t.s, mal.inne, 2.4, dt);
        t.rot = damp(t.rot, mal.snur ? 0 : Math.PI, 3, dt);
        t.bak = damp(t.bak, mal.snur ? 1 : 0, 2.4, dt);
        FLOKK.forEach(([dx, dz], i) => {
            const g = refs.current[i];
            if (!g) return;
            const ute = new THREE.Vector3(side * 3.4 + dx, 0, 3.4 + dz + t.bak * 1.2);
            const inne = new THREE.Vector3(side * 3.6 + dx, 0, -5.2 + dz);
            // Hver figur går litt etter den foran, så de ikke går gjennom hverandre i døra.
            const s = THREE.MathUtils.clamp(t.s * 1.25 - i * 0.06, 0, 1);
            langsVeien(ute, inne, 0.42 + dx * 0.1, s, tmp);
            g.position.copy(tmp);
            g.rotation.y = t.rot;
        });
    });
    return (
        <>
            {FLOKK.map((_, i) => (
                <group
                    key={i}
                    ref={(g) => {
                        refs.current[i] = g;
                    }}
                >
                    <Figur farge={farge} />
                </group>
            ))}
        </>
    );
}

function Dor({ vinkel, playing }: { vinkel: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(vinkel);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        g.rotation.y = damp(g.rotation.y, vinkel, 2.2, dt);
    });
    return (
        <group ref={ref} position={[-1, 0, 0]} rotation={[0, start, 0]}>
            <mesh position={[1, 1.5, 0]}>
                <boxGeometry args={[2, 3, 0.16]} />
                <meshStandardMaterial color="#8a5a32" />
            </mesh>
            {/* Loddrette planker, ingen tverrligger */}
            {[0.5, 1, 1.5].map((x) => (
                <mesh key={x} position={[x, 1.5, 0.09]}>
                    <boxGeometry args={[0.05, 2.9, 0.02]} />
                    <meshStandardMaterial color="#6b4324" />
                </mesh>
            ))}
            <mesh position={[1.75, 1.4, 0.12]}>
                <sphereGeometry args={[0.08, 12, 8]} />
                <meshStandardMaterial color="#facc15" />
            </mesh>
        </group>
    );
}

function Skriftruller() {
    return (
        <group position={[0, 0, -7.6]}>
            <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[3.6, 0.9, 1.2]} />
                <meshStandardMaterial color="#9a6b42" />
            </mesh>
            {[-1.3, -0.65, 0, 0.65, 1.3].map((x) => (
                <mesh key={x} position={[x, 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.22, 0.22, 0.9, 20]} />
                    <meshStandardMaterial color="#f3e4bf" />
                </mesh>
            ))}
        </group>
    );
}

function SceneDor({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const kamera = useMemo(() => kameraDor(modus), [modus]);
    useKamera(kamera, beat, playing);
    const mal = dorMal(modus, beat);
    const MUR = '#b9a27e';
    return (
        <>
            <color attach="background" args={['#efe4cc']} />
            <fog attach="fog" args={['#efe4cc', 35, 90]} />
            <hemisphereLight args={['#fffaf0', '#b49a72', 1.5]} />
            <directionalLight position={[8, 16, 12]} intensity={1.3} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[120, 120]} />
                <meshStandardMaterial color="#d2c2a6" />
            </mesh>
            {/* Gulvet i rommet */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -4.8]}>
                <planeGeometry args={[17.4, 9.2]} />
                <meshStandardMaterial color="#efe3c9" />
            </mesh>
            {/* Muren med døråpningen */}
            <mesh position={[-5, 2, 0]}>
                <boxGeometry args={[8, 4, 0.5]} />
                <meshStandardMaterial color={MUR} />
            </mesh>
            <mesh position={[5, 2, 0]}>
                <boxGeometry args={[8, 4, 0.5]} />
                <meshStandardMaterial color={MUR} />
            </mesh>
            <mesh position={[0, 3.5, 0]}>
                <boxGeometry args={[2, 1, 0.5]} />
                <meshStandardMaterial color={MUR} />
            </mesh>
            {/* De andre veggene i rommet, lavere */}
            <mesh position={[0, 1, -9.5]}>
                <boxGeometry args={[18, 2, 0.4]} />
                <meshStandardMaterial color="#c8b38f" />
            </mesh>
            <mesh position={[-9, 1, -4.8]}>
                <boxGeometry args={[0.4, 2, 9.6]} />
                <meshStandardMaterial color="#c8b38f" />
            </mesh>
            <mesh position={[9, 1, -4.8]}>
                <boxGeometry args={[0.4, 2, 9.6]} />
                <meshStandardMaterial color="#c8b38f" />
            </mesh>
            <pointLight position={[0, 4, -5]} intensity={8} distance={14} color="#fff1cf" />
            <Dor vinkel={mal.dor} playing={playing} />
            {modus === 'problem' && beat >= 2 && <Skriftruller />}
            {(modus === 'svar' || beat >= 1) && (
                <>
                    <Gruppe farge={RAV} side={-1} mal={mal.rav} playing={playing} />
                    <Gruppe farge={INDIGO} side={1} mal={mal.indigo} playing={playing} />
                </>
            )}
        </>
    );
}

// ---------- Tekst over bildet ----------

const BRIKKER: Record<Modus, { tekst: string; farge?: 'mork' | 'gull' | 'lys' }[]> = {
    veien: [
        { tekst: 'Rundt år 35: på vei mot Damaskus' },
        { tekst: 'Saul leter etter dem som tror på Jesus' },
        { tekst: 'Han opplever at Jesus viser seg for ham', farge: 'gull' },
        { tekst: 'Livet og tenkningen snus rundt', farge: 'mork' },
    ],
    problem: [
        { tekst: 'Et problem ingen hadde regnet med', farge: 'mork' },
        { tekst: 'Jøder og ikke-jøder i samme menighet' },
        { tekst: 'Moseloven: de fem første bøkene i Bibelen' },
        { tekst: 'Loven: menn skal omskjæres' },
        { tekst: 'Eller skal jødene slutte med loven?', farge: 'mork' },
    ],
    svar: [
        { tekst: 'Døra inn til menigheten: tre mulige svar', farge: 'mork' },
        { tekst: 'Svar 1: Ikke-jødene må følge Moseloven' },
        { tekst: 'Svar 2: Jødene må slutte med loven' },
        { tekst: 'Svar 1 og 2: én gruppe må gi opp noe', farge: 'mork' },
        { tekst: 'Svar 3: Begge deler, med hensyn', farge: 'gull' },
        { tekst: 'Frie, men med hensyn til hverandre', farge: 'gull' },
    ],
};

function Forklaring() {
    return (
        <div
            className="absolute inset-x-0 flex justify-center gap-4 pointer-events-none"
            style={{ bottom: '4%' }}
        >
            <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-white/95 shadow-xl font-display font-bold text-2xl text-slate-900">
                <span
                    className="inline-block rounded-full"
                    style={{ width: 22, height: 22, background: RAV }}
                />
                Jøder som tror på Jesus
            </div>
            <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-white/95 shadow-xl font-display font-bold text-2xl text-slate-900">
                <span
                    className="inline-block rounded-full"
                    style={{ width: 22, height: 22, background: INDIGO }}
                />
                Ikke-jøder som tror på Jesus
            </div>
        </div>
    );
}

export function PaulusVeien({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'veien';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = BRIKKER[modus];
    const b = liste[Math.min(beat, liste.length - 1)];
    const visForklaring = modus === 'svar' || (modus === 'problem' && beat >= 1 && beat !== 2);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 300, position: [0, 8, 17] }}
            >
                {modus === 'veien' ? (
                    <SceneVeien beat={beat} playing={playing} />
                ) : (
                    <SceneDor modus={modus} beat={beat} playing={playing} />
                )}
            </Canvas>
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}-${beat}`} {...b} />
            </AnimatePresence>
            {visForklaring && <Forklaring />}
        </div>
    );
}
