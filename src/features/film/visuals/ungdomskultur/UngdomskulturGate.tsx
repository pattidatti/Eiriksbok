import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { glatt, useBeatTid, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Byen i 3D, der ungdomskulturen skjer. Fire moduser:
 * - sko: skolegården. Ett par røde sko, så fire, så nesten alle. Til slutt du, og butikken.
 * - stil: en punker med grønn hanekam og en råner med en gammel amerikansk bil.
 * - reise: den tenkte trendreisen. Tre skatere med vide bukser, videoen, butikken, læreren.
 * - russ: russebussen en vårkveld, og firmaene som selger til russen.
 */

type Modus = 'sko' | 'stil' | 'reise' | 'russ';

const ROD = '#dc2626';
const VID = '#60a5fa';
const NY = '#facc15';
const HUD = ['#f1c27d', '#c68642', '#e0ac69', '#8d5524', '#ffdbac'];
const GENSER = [
    '#475569',
    '#0f766e',
    '#7c3aed',
    '#be123c',
    '#1e40af',
    '#65a30d',
    '#a16207',
    '#334155',
];

/* ------------------------------------------------------------------ */
/* Mennesket                                                            */
/* ------------------------------------------------------------------ */

interface P {
    x: number;
    z: number;
    ry?: number;
    genser: string;
    bukse?: string;
    sko?: string;
    hud?: string;
    har?: 'hanekam' | 'lue' | 'gra' | 'student';
    bred?: boolean;
    ring?: string;
    jakke?: boolean;
}

function Menneske({ p }: { p: P }) {
    const bein = p.bred ? 0.42 : 0.28;
    return (
        <group position={[p.x, 0, p.z]} rotation={[0, p.ry ?? 0, 0]}>
            <mesh position={[0, 0.44, 0]}>
                <boxGeometry args={[0.34, 0.8, bein]} />
                <meshStandardMaterial color={p.bukse ?? '#334155'} />
            </mesh>
            <mesh position={[0.06, 0.06, 0]}>
                <boxGeometry args={[0.46, 0.13, bein + 0.08]} />
                <meshStandardMaterial color={p.sko ?? '#f8fafc'} />
            </mesh>
            <mesh position={[0, 1.13, 0]}>
                <capsuleGeometry args={[p.jakke ? 0.25 : 0.22, 0.42, 6, 16]} />
                <meshStandardMaterial color={p.genser} />
            </mesh>
            <mesh position={[0, 1.66, 0]}>
                <sphereGeometry args={[0.2, 32, 24]} />
                <meshStandardMaterial color={p.hud ?? '#e0ac69'} />
            </mesh>
            {p.har === 'hanekam' && (
                <mesh position={[0, 1.9, 0]}>
                    <boxGeometry args={[0.34, 0.26, 0.07]} />
                    <meshStandardMaterial color="#22c55e" />
                </mesh>
            )}
            {(p.har === 'lue' || p.har === 'student') && (
                <group position={[0, 1.83, 0]}>
                    <mesh>
                        <cylinderGeometry args={[0.2, 0.21, 0.12, 20]} />
                        <meshStandardMaterial color={p.har === 'lue' ? ROD : '#111827'} />
                    </mesh>
                    <mesh position={[0.16, -0.04, 0]}>
                        <boxGeometry args={[0.2, 0.03, 0.3]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                </group>
            )}
            {p.har === 'gra' && (
                <mesh position={[0, 1.74, 0]} scale={[1, 0.6, 1]}>
                    <sphereGeometry args={[0.215, 24, 16]} />
                    <meshStandardMaterial color="#cbd5e1" />
                </mesh>
            )}
            {p.ring && (
                <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.5, 0.64, 36]} />
                    <meshBasicMaterial color={p.ring} />
                </mesh>
            )}
        </group>
    );
}

/* ------------------------------------------------------------------ */
/* Byen rundt                                                           */
/* ------------------------------------------------------------------ */

function Hus({
    x,
    z,
    b,
    h,
    farge,
    kveld = false,
}: {
    x: number;
    z: number;
    b: number;
    h: number;
    farge: string;
    kveld?: boolean;
}) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, 3]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {Array.from({ length: Math.floor(h / 2.2) }, (_, i) => (
                <mesh key={i} position={[0, 1.6 + i * 2.2, 1.51]}>
                    <planeGeometry args={[b - 1, 0.7]} />
                    <meshStandardMaterial
                        color={kveld ? '#fde68a' : '#bfdbfe'}
                        emissive={kveld ? '#fbbf24' : '#000000'}
                        emissiveIntensity={kveld ? 0.6 : 0}
                    />
                </mesh>
            ))}
        </group>
    );
}

function Bakke({ farge, kveld = false }: { farge: string; kveld?: boolean }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[90, 60]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <Hus x={-11} z={-13} b={7} h={9} farge="#e7c9a9" kveld={kveld} />
            <Hus x={-3} z={-14} b={8} h={11} farge="#d6d3d1" kveld={kveld} />
            <Hus x={5.5} z={-13} b={7} h={8} farge="#f2d7b6" kveld={kveld} />
            <Hus x={13} z={-14} b={7} h={10} farge="#cbd5e1" kveld={kveld} />
        </group>
    );
}

function Tre({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 1, 0]}>
                <cylinderGeometry args={[0.15, 0.2, 2, 8]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0, 2.6, 0]}>
                <sphereGeometry args={[1.2, 20, 14]} />
                <meshStandardMaterial color="#65a30d" />
            </mesh>
        </group>
    );
}

/** En butikk med stort vindu. Innholdet i vinduet kommer som barn. */
function Butikk({
    x,
    z,
    farge,
    lys,
    children,
}: {
    x: number;
    z: number;
    farge: string;
    lys: boolean;
    children?: React.ReactNode;
}) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 2, 0]}>
                <boxGeometry args={[5, 4, 2.4]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.5, 1.21]}>
                <planeGeometry args={[3.8, 2]} />
                <meshStandardMaterial
                    color="#f8fafc"
                    emissive="#fef9c3"
                    emissiveIntensity={lys ? 0.55 : 0.1}
                />
            </mesh>
            <mesh position={[0, 3.4, 1.25]}>
                <boxGeometry args={[4.4, 0.5, 0.1]} />
                <meshStandardMaterial color="#0f172a" />
            </mesh>
            {children}
        </group>
    );
}

/** Pengestabel av gylne mynter. Antall mynter sier ikke noe tall, bare «penger». */
function Mynter({ x, z, n = 5 }: { x: number; z: number; n?: number }) {
    return (
        <group position={[x, 0, z]}>
            {Array.from({ length: n }, (_, i) => (
                <mesh key={i} position={[0, 0.08 + i * 0.16, 0]}>
                    <cylinderGeometry args={[0.32, 0.32, 0.13, 24]} />
                    <meshStandardMaterial color="#eab308" metalness={0.3} roughness={0.4} />
                </mesh>
            ))}
        </group>
    );
}

/** Mobilen med reklamen eller videoen. */
function Mobil({
    x,
    y,
    z,
    ry = 0,
    skala = 1,
    innhold,
}: {
    x: number;
    y: number;
    z: number;
    ry?: number;
    skala?: number;
    innhold: 'sko' | 'video';
}) {
    return (
        <group position={[x, y, z]} rotation={[0, ry, 0]} scale={skala}>
            <mesh>
                <boxGeometry args={[1.5, 2.8, 0.14]} />
                <meshStandardMaterial color="#111827" />
            </mesh>
            <mesh position={[0, 0, 0.08]}>
                <planeGeometry args={[1.3, 2.5]} />
                <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
            </mesh>
            {innhold === 'sko' ? (
                <group position={[0, -0.1, 0.1]}>
                    <mesh position={[0.05, 0, 0]}>
                        <boxGeometry args={[0.95, 0.32, 0.05]} />
                        <meshStandardMaterial color={ROD} />
                    </mesh>
                    <mesh position={[-0.22, 0.26, 0]}>
                        <boxGeometry args={[0.42, 0.3, 0.05]} />
                        <meshStandardMaterial color={ROD} />
                    </mesh>
                    <mesh position={[0.05, -0.2, 0]}>
                        <boxGeometry args={[1.0, 0.08, 0.05]} />
                        <meshStandardMaterial color="#f8fafc" />
                    </mesh>
                </group>
            ) : (
                <group position={[0, 0.1, 0.1]}>
                    <mesh position={[0, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                        <circleGeometry args={[0.36, 3]} />
                        <meshBasicMaterial color={VID} />
                    </mesh>
                    <mesh position={[0, -0.8, 0]}>
                        <boxGeometry args={[1.1, 0.08, 0.04]} />
                        <meshBasicMaterial color="#cbd5e1" />
                    </mesh>
                </group>
            )}
        </group>
    );
}

/** En gammel amerikansk bil: lang, lav, med finner bak og krom foran. */
function Bil({ x, z, farge, ry = 0 }: { x: number; z: number; farge: string; ry?: number }) {
    return (
        <group position={[x, 0, z]} rotation={[0, ry, 0]}>
            <mesh position={[0, 0.62, 0]}>
                <boxGeometry args={[4.8, 0.55, 1.9]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[-0.3, 1.12, 0]}>
                <boxGeometry args={[2.1, 0.5, 1.7]} />
                <meshStandardMaterial color="#e0f2fe" />
            </mesh>
            {[-0.8, 0.8].map((z2) => (
                <mesh key={z2} position={[-2.15, 1.0, z2]}>
                    <boxGeometry args={[0.8, 0.3, 0.1]} />
                    <meshStandardMaterial color={farge} />
                </mesh>
            ))}
            <mesh position={[2.45, 0.5, 0]}>
                <boxGeometry args={[0.14, 0.2, 1.95]} />
                <meshStandardMaterial color="#e5e7eb" metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[-2.45, 0.5, 0]}>
                <boxGeometry args={[0.14, 0.2, 1.95]} />
                <meshStandardMaterial color="#e5e7eb" metalness={0.6} roughness={0.25} />
            </mesh>
            {[-1.5, 1.5].flatMap((x2) =>
                [-0.95, 0.95].map((z2) => (
                    <mesh
                        key={`${x2}${z2}`}
                        position={[x2, 0.36, z2]}
                        rotation={[Math.PI / 2, 0, 0]}
                    >
                        <cylinderGeometry args={[0.36, 0.36, 0.22, 18]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                ))
            )}
        </group>
    );
}

/** En skaterampe: en skrå flate opp til en plattform. */
function Rampe({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.7, 0]} rotation={[0, 0, 0.42]}>
                <boxGeometry args={[3.4, 0.15, 3]} />
                <meshStandardMaterial color="#a8a29e" />
            </mesh>
            <mesh position={[2.1, 0.7, 0]}>
                <boxGeometry args={[1.2, 1.4, 3]} />
                <meshStandardMaterial color="#78716c" />
            </mesh>
            <mesh position={[1.6, 1.5, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 3, 8]} />
                <meshStandardMaterial color="#e5e7eb" />
            </mesh>
        </group>
    );
}

/** Russebussen: rød buss med lysstripe og høyttalere på taket. */
function Russebuss({ beat, playing }: { beat: number; playing: boolean }) {
    const tid = useBeatTid(beat, playing);
    const noter = useRef<THREE.Group>(null);
    useFrame(() => {
        const g = noter.current;
        if (!g) return;
        // Notene stiger opp fra høyttalerne og blir stående (ingen loop, se guiden §3c 49).
        const k = glatt(tid.current, 0.2, 2.2);
        g.position.y = 3.6 + k * 1.6;
        g.visible = beat >= 3;
    });
    const lys = beat >= 2;
    // Bussen hører til «etter år 2000» (beat 2). Før det står bare russen og universitetet.
    if (beat < 2) return null;
    return (
        <group position={[0, 0, -1]}>
            <mesh position={[0, 1.7, 0]}>
                <boxGeometry args={[10, 2.8, 2.6]} />
                <meshStandardMaterial color="#b91c1c" />
            </mesh>
            <mesh position={[0, 2.25, 1.31]}>
                <planeGeometry args={[9.2, 0.9]} />
                <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0.75, 1.32]}>
                <planeGeometry args={[9.6, 0.18]} />
                <meshStandardMaterial
                    color={lys ? '#a5f3fc' : '#475569'}
                    emissive={lys ? '#22d3ee' : '#000000'}
                    emissiveIntensity={lys ? 1.2 : 0}
                />
            </mesh>
            <mesh position={[0, 3.12, 1.32]}>
                <planeGeometry args={[9.6, 0.16]} />
                <meshStandardMaterial
                    color={lys ? '#f5d0fe' : '#475569'}
                    emissive={lys ? '#e879f9' : '#000000'}
                    emissiveIntensity={lys ? 1.2 : 0}
                />
            </mesh>
            {[-3.6, 3.6].flatMap((x) =>
                [-1.32, 1.32].map((z) => (
                    <mesh key={`${x}${z}`} position={[x, 0.45, z]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.45, 0.45, 0.25, 20]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                ))
            )}
            {beat >= 3 &&
                [-2.5, 2.5].map((x) => (
                    <mesh key={x} position={[x, 3.5, 0]}>
                        <boxGeometry args={[1.2, 0.9, 1.0]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                ))}
            <group ref={noter}>
                {[-3, -1.6, 1.8, 3.1].map((x, i) => (
                    <group key={x} position={[x, i % 2 === 0 ? 0 : 0.5, 0.6]}>
                        <mesh>
                            <sphereGeometry args={[0.2, 16, 12]} />
                            <meshStandardMaterial
                                color="#facc15"
                                emissive="#facc15"
                                emissiveIntensity={0.4}
                            />
                        </mesh>
                        <mesh position={[0.17, 0.42, 0]}>
                            <boxGeometry args={[0.06, 0.8, 0.06]} />
                            <meshStandardMaterial
                                color="#facc15"
                                emissive="#facc15"
                                emissiveIntensity={0.4}
                            />
                        </mesh>
                    </group>
                ))}
            </group>
        </group>
    );
}

/** Det gamle universitetet: søyler og gavl. */
function Universitet({ lys }: { lys: boolean }) {
    return (
        <group position={[-12, 0, -5]} rotation={[0, 0.5, 0]}>
            <mesh position={[0, 0.3, 0]}>
                <boxGeometry args={[6, 0.6, 3]} />
                <meshStandardMaterial color="#e7e5e4" />
            </mesh>
            {[-2.2, -0.75, 0.75, 2.2].map((x) => (
                <mesh key={x} position={[x, 2.1, 1]}>
                    <cylinderGeometry args={[0.25, 0.25, 3, 14]} />
                    <meshStandardMaterial
                        color="#fafaf9"
                        emissive="#fde68a"
                        emissiveIntensity={lys ? 0.35 : 0}
                    />
                </mesh>
            ))}
            <mesh position={[0, 2.1, -0.6]}>
                <boxGeometry args={[6, 3, 1.6]} />
                <meshStandardMaterial color="#d6d3d1" />
            </mesh>
            <mesh position={[0, 3.9, 0]} scale={[3.2, 0.7, 1.6]} rotation={[0, 0, 0]}>
                <cylinderGeometry args={[0, 1, 1, 4, 1, false, Math.PI / 4]} />
                <meshStandardMaterial color="#e7e5e4" />
            </mesh>
        </group>
    );
}

/** En salgsbod for russen, med farget tak. */
function Bod({ x, z, farge }: { x: number; z: number; farge: string }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.6, 0]}>
                <boxGeometry args={[2.2, 1.2, 1.2]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 2.1, 0.2]}>
                <boxGeometry args={[2.6, 0.18, 1.8]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {[-1.1, 1.1].map((x2) => (
                <mesh key={x2} position={[x2, 1.5, -0.5]}>
                    <boxGeometry args={[0.08, 1.2, 0.08]} />
                    <meshStandardMaterial color="#475569" />
                </mesh>
            ))}
            <Mynter x={0.5} z={0.95} n={4} />
        </group>
    );
}

/* ------------------------------------------------------------------ */
/* Folk per modus                                                       */
/* ------------------------------------------------------------------ */

/** Skolegården: tolv elever i små grupper. Nummer 11 er deg. */
const GARDEN: [number, number][] = [
    [-5.5, 1.5],
    [-4.6, 2.4],
    [-6.2, 2.6],
    [-4.9, 0.6],
    [-1.2, 3.2],
    [-0.2, 2.4],
    [0.8, 3.4],
    [3.2, 1.0],
    [4.2, 1.8],
    [3.4, 2.8],
    [5.4, 0.8],
    [1.0, 5.6],
];
const DEG = 11;

function folkSko(beat: number): P[] {
    return GARDEN.map(([x, z], i) => {
        const rod = i === DEG ? false : beat === 0 ? i === 0 : beat === 1 ? i <= 3 : i !== DEG;
        return {
            x,
            z,
            ry: i === DEG ? Math.PI / 2 : Math.atan2(x - 0, z + 4) * 0.4 + Math.PI / 2,
            genser: i === DEG ? '#f97316' : GENSER[i % GENSER.length],
            hud: HUD[i % HUD.length],
            sko: rod ? ROD : '#f8fafc',
            ring: i === DEG && beat >= 3 ? '#f97316' : beat === 0 && i === 0 ? ROD : undefined,
        };
    });
}

function folkStil(beat: number): P[] {
    const punker: P = {
        x: -3.2,
        z: 1.2,
        ry: Math.PI / 2 - 0.3,
        genser: '#111827',
        jakke: true,
        bukse: '#1f2937',
        sko: '#111827',
        har: 'hanekam',
        hud: '#ffdbac',
        ring: beat >= 2 ? '#22c55e' : undefined,
    };
    const raner: P = {
        x: 2.2,
        z: 2.0,
        ry: Math.PI / 2 + 0.3,
        genser: '#f8fafc',
        bukse: '#1e3a8a',
        sko: '#111827',
        hud: '#e0ac69',
        ring: beat >= 2 ? '#0ea5e9' : undefined,
    };
    const ut: P[] = [punker, raner];
    if (beat >= 2) {
        ut.push(
            { ...punker, x: -4.4, z: 0.2, hud: '#f1c27d', ring: '#22c55e' },
            { ...punker, x: -4.6, z: 2.0, hud: '#c68642', ring: '#22c55e' },
            { ...raner, x: 3.6, z: -1.6, genser: '#0f172a', ring: '#0ea5e9' },
            { ...raner, x: 1.2, z: -1.2, genser: '#be123c', hud: '#ffdbac', ring: '#0ea5e9' }
        );
    }
    return ut;
}

const SKATERE: [number, number][] = [
    [-5.2, 1.8],
    [-4.2, 2.6],
    [-6.0, 3.0],
];
const ANDRE: [number, number][] = [
    [0.6, 2.4],
    [1.6, 3.4],
    [2.6, 2.0],
    [3.4, 3.4],
    [0.2, 4.4],
    [4.4, 1.6],
    [2.0, 5.0],
];
const LAERER: [number, number] = [-1.6, 3.8];

function folkReise(beat: number): P[] {
    const skatere: P[] = SKATERE.map(([x, z], i) => ({
        x,
        z,
        ry: Math.PI / 2 + 0.2,
        genser: GENSER[(i + 2) % GENSER.length],
        hud: HUD[i],
        bukse: beat >= 5 ? NY : VID,
        bred: true,
        ring: beat === 1 || beat === 4 || beat === 5 ? '#f97316' : undefined,
    }));
    const har = beat >= 3 ? 5 : 0;
    const andre: P[] = ANDRE.map(([x, z], i) => ({
        x,
        z,
        ry: Math.PI / 2 - 0.2,
        genser: GENSER[(i + 4) % GENSER.length],
        hud: HUD[(i + 1) % HUD.length],
        bukse: i < har ? VID : '#334155',
        bred: i < har,
    }));
    const ut = [...skatere, ...andre];
    if (beat >= 3) {
        ut.push({
            x: LAERER[0],
            z: LAERER[1],
            ry: Math.PI / 2,
            genser: '#92400e',
            jakke: true,
            har: 'gra',
            hud: '#f1c27d',
            bukse: VID,
            bred: true,
            ring: beat === 4 ? '#0f172a' : undefined,
        });
    }
    return ut;
}

const RUSS: [number, number][] = [
    [-3.4, 2.4],
    [-2.2, 3.0],
    [-0.8, 2.6],
    [0.6, 3.2],
    [2.0, 2.5],
    [3.3, 3.1],
];

function folkRuss(): P[] {
    return RUSS.map(([x, z], i) => ({
        x,
        z,
        ry: Math.PI / 2 + (i % 2 === 0 ? 0.25 : -0.25),
        genser: ROD,
        bukse: ROD,
        sko: '#f8fafc',
        hud: HUD[i % HUD.length],
        har: 'lue',
    }));
}

/* ------------------------------------------------------------------ */
/* Kamera                                                               */
/* ------------------------------------------------------------------ */

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'sko') {
            switch (beat) {
                case 0:
                    return { pos: v(-2.5 + rolig(t) * 0.06, 3.2, 7.5), se: v(-5.5, 0.6, 1.5) };
                case 1:
                    return { pos: v(-1, 4.2, 9), se: v(-5.2, 0.6, 1.6) };
                case 2:
                    return { pos: v(0 + rolig(t) * 0.08, 9, 16), se: v(-0.5, 1, 0) };
                case 3:
                    return { pos: v(4.2, 2.6, 9.8), se: v(1, 0.8, 5.2) };
                default:
                    return { pos: v(-2, 8.5, 17), se: v(2.5, 1.2, -0.5) };
            }
        }
        if (modus === 'stil') {
            switch (beat) {
                case 0:
                    return { pos: v(-0.5 + rolig(t) * 0.06, 4.5, 12), se: v(0, 1, 0.5) };
                case 1:
                    return { pos: v(0, 2.8, 8.5), se: v(0.4, 1.0, 1.2) };
                default:
                    return { pos: v(0.5, 6.5, 14), se: v(0, 0.8, 0) };
            }
        }
        if (modus === 'reise') {
            switch (beat) {
                case 0:
                    return { pos: v(-1.5 + rolig(t) * 0.06, 3.2, 8.5), se: v(-5.2, 0.9, 1.8) };
                case 1:
                    return { pos: v(-2.6, 2.4, 6.6), se: v(-5.2, 1.0, 2.4) };
                case 2:
                    return { pos: v(-2, 4.5, 11), se: v(-3.5, 2.5, 0) };
                case 3:
                    return { pos: v(1.5, 7, 16), se: v(2, 1.2, 0) };
                case 4:
                    return { pos: v(-4.5, 3.6, 11), se: v(-3.0, 1.0, 2.6) };
                default:
                    return { pos: v(0 + rolig(t) * 0.06, 7, 15.5), se: v(1, 1, 0) };
            }
        }
        // russ
        switch (beat) {
            case 0:
                return { pos: v(-2 + rolig(t) * 0.08, 5, 15), se: v(0, 1.8, 0) };
            case 1:
                return { pos: v(-4, 4, 11), se: v(-7, 1.8, -1.5) };
            case 2:
                return { pos: v(4, 3.2, 10), se: v(0, 1.6, 0) };
            case 3:
                return { pos: v(2, 6, 12), se: v(0, 3, -1) };
            case 4:
                return { pos: v(4, 6.5, 15), se: v(4, 1.2, 1) };
            default:
                return { pos: v(0, 9.5, 21), se: v(0, 1.5, 0) };
        }
    };
}

/* ------------------------------------------------------------------ */
/* Scenen                                                               */
/* ------------------------------------------------------------------ */

function Scene({ beat, playing, modus }: { beat: number; playing: boolean; modus: Modus }) {
    const kamera = useMemo(() => kameraFor(modus), [modus]);
    useKamera(kamera, beat, playing);
    const folk = useMemo(() => {
        if (modus === 'sko') return folkSko(beat);
        if (modus === 'stil') return folkStil(beat);
        if (modus === 'reise') return folkReise(beat);
        return folkRuss();
    }, [modus, beat]);
    const kveld = modus === 'russ';
    const himmel = kveld ? '#c7d2fe' : '#dbeafe';
    const bakke = modus === 'reise' ? '#b5cf8a' : kveld ? '#d6d3d1' : '#e7e5e4';
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 30, 80]} />
            <hemisphereLight args={['#ffffff', '#94a3b8', kveld ? 1.3 : 1.5]} />
            <directionalLight position={[6, 14, 8]} intensity={kveld ? 1.0 : 1.3} />
            <Bakke farge={bakke} kveld={kveld} />
            {modus === 'sko' && (
                <>
                    {/* Skolen bak gården */}
                    <mesh position={[0, 2.2, -5]}>
                        <boxGeometry args={[18, 4.4, 2]} />
                        <meshStandardMaterial color="#b45309" />
                    </mesh>
                    <mesh position={[0, 2.6, -3.99]}>
                        <planeGeometry args={[16, 1]} />
                        <meshStandardMaterial color="#bfdbfe" />
                    </mesh>
                    <Tre x={-9} z={-1} />
                    {beat >= 2 && (
                        <>
                            {/* Bussen og treningen der skoene også dukker opp */}
                            <mesh position={[-10.5, 1.5, 4]}>
                                <boxGeometry args={[2.4, 2.6, 7]} />
                                <meshStandardMaterial color="#2563eb" />
                            </mesh>
                            <mesh position={[9.2, 0.02, 4]} rotation={[-Math.PI / 2, 0, 0]}>
                                <planeGeometry args={[6, 5]} />
                                <meshStandardMaterial color="#16a34a" />
                            </mesh>
                            {[
                                [8.2, 3.2],
                                [10, 4.6],
                            ].map(([x, z]) => (
                                <Menneske
                                    key={x}
                                    p={{
                                        x,
                                        z,
                                        genser: '#f8fafc',
                                        bukse: '#1e40af',
                                        sko: ROD,
                                        ry: Math.PI / 2,
                                    }}
                                />
                            ))}
                            <Menneske
                                p={{
                                    x: -9.2,
                                    z: 6.4,
                                    genser: '#7c3aed',
                                    sko: ROD,
                                    ry: Math.PI / 2,
                                }}
                            />
                            <Mobil x={6.6} y={3.6} z={-2.6} skala={1.5} innhold="sko" />
                        </>
                    )}
                    {beat >= 4 && (
                        <Butikk x={7} z={-2.2} farge="#0f766e" lys>
                            <Mynter x={-2.9} z={1.6} n={7} />
                            <Mynter x={-2.2} z={1.9} n={5} />
                            <mesh position={[0, 1.2, 1.3]}>
                                <boxGeometry args={[1, 0.34, 0.1]} />
                                <meshStandardMaterial color={ROD} />
                            </mesh>
                        </Butikk>
                    )}
                </>
            )}
            {modus === 'stil' && (
                <>
                    <mesh position={[0, 0.01, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
                        <planeGeometry args={[60, 4]} />
                        <meshStandardMaterial color="#57534e" />
                    </mesh>
                    <Bil x={5} z={0.6} farge="#0e7490" ry={0.15} />
                    {beat >= 2 && <Bil x={4} z={-3} farge="#b45309" ry={0.1} />}
                    <Tre x={-8} z={-4} />
                    <Tre x={9.5} z={-5} />
                </>
            )}
            {modus === 'reise' && (
                <>
                    <Rampe x={-10} z={0.5} />
                    <Tre x={-10} z={4} />
                    <Tre x={-1} z={-4} />
                    {beat === 2 && <Mobil x={-3.4} y={2.6} z={0.8} skala={1.4} innhold="video" />}
                    {beat >= 3 && (
                        <Butikk x={6} z={-3} farge="#7c2d12" lys>
                            {[-0.7, 0.7].map((x) => (
                                <mesh key={x} position={[x, 1.4, 1.3]}>
                                    <boxGeometry args={[0.6, 1.3, 0.08]} />
                                    <meshStandardMaterial color={VID} />
                                </mesh>
                            ))}
                            {beat >= 5 && (
                                <mesh position={[0, 2.85, 1.3]}>
                                    <boxGeometry args={[2.4, 0.5, 0.08]} />
                                    <meshStandardMaterial
                                        color={ROD}
                                        emissive={ROD}
                                        emissiveIntensity={0.4}
                                    />
                                </mesh>
                            )}
                        </Butikk>
                    )}
                </>
            )}
            {modus === 'russ' && (
                <>
                    <Russebuss beat={beat} playing={playing} />
                    <Universitet lys={beat === 1} />
                    {beat >= 4 && (
                        <>
                            <Bod x={7.5} z={2.5} farge="#2563eb" />
                            <Bod x={10.5} z={0} farge="#16a34a" />
                            <Bod x={7.5} z={-2.8} farge="#9333ea" />
                        </>
                    )}
                </>
            )}
            {folk.map((p, i) => (
                <Menneske key={`${modus}${i}`} p={p} />
            ))}
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Merkelappene                                                         */
/* ------------------------------------------------------------------ */

const BRIKKER: Record<Modus, string[]> = {
    sko: [
        'Nye sko i parallellklassen',
        'Uka etter: tre til',
        'Etter en måned: overalt',
        'Må du ha dem du også?',
        'Hvem bestemte at de var kule?',
    ],
    stil: ['Hver gruppe har sine kjennetegn', 'Punker og råner', 'Begge hører til en gruppe'],
    reise: [
        'Tenkt eksempel: tre skatere i parken',
        'Å skille seg ut, og høre til',
        'En venn legger ut en video',
        'Buksene henger i alle butikker',
        'Flest har dem: minst kule for skaterne',
        'Skaterne finner noe nytt',
    ],
    russ: [
        'Russen: fra tradisjon til bransje',
        'Røtter i 1800-tallet. Russeluen: 1905',
        'Etter år 2000: russebussen',
        '2010-tallet: russemusikk',
        'Bedrifter selger til russen',
        'Unges tradisjon, voksnes forretning',
    ],
};

function Brikke({ tekst }: { tekst: string }) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: '5%' }}
        >
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.3 }}
                className="px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-4xl text-center bg-white/95 text-slate-900"
                style={{ maxWidth: '88%' }}
            >
                {tekst}
            </motion.div>
        </div>
    );
}

/** Et lite kort nederst i bildet. */
function Lapp({
    tekst,
    farge,
    side,
}: {
    tekst: string;
    farge: string;
    side: 'venstre' | 'hoyre' | 'midt';
}) {
    const plass =
        side === 'venstre'
            ? { left: '3%' }
            : side === 'hoyre'
              ? { right: '3%' }
              : { left: '50%', marginLeft: '-9rem', width: '18rem' };
    return (
        <div className="absolute" style={{ bottom: '6%', ...plass }}>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="flex items-center justify-center gap-2 rounded-2xl bg-white/95 shadow-xl px-4 py-2 font-display font-bold text-2xl text-slate-900"
            >
                <span
                    className="inline-block rounded-full shrink-0"
                    style={{ width: 22, height: 22, background: farge }}
                />
                <span>{tekst}</span>
            </motion.div>
        </div>
    );
}

/** Målerne i trendreisen: hvor mange som har buksene, og hvor kule de er for skaterne. */
const HAR = [0.08, 0.08, 0.2, 0.7, 0.9, 0.9];
const KUL = [0.85, 0.95, 0.85, 0.4, 0.08, 0.08];

function Maler({ etikett, verdi, farge }: { etikett: string; verdi: number; farge: string }) {
    return (
        <div className="mb-2 last:mb-0">
            <div className="font-display font-bold text-xl text-slate-800 mb-1">{etikett}</div>
            <div
                className="rounded-full bg-slate-200 overflow-hidden"
                style={{ width: 250, height: 18 }}
            >
                <motion.div
                    className="h-full rounded-full"
                    style={{ background: farge, width: 250 }}
                    initial={false}
                    animate={{ width: Math.max(8, verdi * 250) }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                />
            </div>
        </div>
    );
}

function Malere({ beat }: { beat: number }) {
    const ny = beat >= 5;
    return (
        <div
            className="absolute rounded-2xl bg-white/95 shadow-xl px-4 py-3"
            style={{ right: '3%', bottom: '6%' }}
        >
            <Maler
                etikett={ny ? 'Det gamle: på salg' : 'Har buksene'}
                verdi={HAR[beat] ?? 0.9}
                farge={VID}
            />
            <Maler
                etikett={ny ? 'Skaterne: ny stil' : 'Kule for skaterne'}
                verdi={ny ? 0.85 : (KUL[beat] ?? 0.1)}
                farge={ny ? NY : '#f97316'}
            />
        </div>
    );
}

export function UngdomskulturGate({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'sko';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = BRIKKER[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [-2, 4, 9] }}
            >
                <Scene beat={beat} playing={playing} modus={modus} />
            </Canvas>
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}${beat}`} tekst={tekst} />
            </AnimatePresence>
            {modus === 'sko' && beat <= 2 && <Lapp tekst="Røde sko" farge={ROD} side="venstre" />}
            {modus === 'sko' && beat === 3 && <Lapp tekst="Deg" farge="#f97316" side="venstre" />}
            {modus === 'sko' && beat >= 4 && (
                <>
                    <Lapp tekst="Ungdommene selv?" farge="#f97316" side="venstre" />
                    <Lapp tekst="Noen som tjener penger?" farge="#eab308" side="hoyre" />
                </>
            )}
            {modus === 'stil' && beat >= 1 && (
                <>
                    <Lapp tekst="Punker: grønn hanekam" farge="#22c55e" side="venstre" />
                    <Lapp tekst="Råner: gammel amerikansk bil" farge="#0ea5e9" side="hoyre" />
                </>
            )}
            {modus === 'reise' && <Malere beat={beat} />}
            {modus === 'reise' && beat <= 1 && (
                <Lapp tekst="Vide bukser fra bruktbutikken" farge={VID} side="venstre" />
            )}
            {modus === 'reise' && beat === 2 && (
                <Lapp tekst="Delt tusenvis av ganger" farge={VID} side="venstre" />
            )}
            {modus === 'reise' && (beat === 3 || beat === 4) && (
                <Lapp tekst="Halve klassen og en lærer" farge={VID} side="venstre" />
            )}
            {modus === 'russ' && beat >= 4 && (
                <div
                    className="absolute inset-x-0 flex justify-center gap-3"
                    style={{ bottom: '6%' }}
                >
                    {[
                        ['Busser', '#2563eb'],
                        ['Dresser', '#16a34a'],
                        ['Russekort', '#9333ea'],
                    ].map(([t, f], i) => (
                        <motion.div
                            key={t}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.3 }}
                            className="flex items-center gap-2 rounded-2xl bg-white/95 shadow-xl px-4 py-2 font-display font-bold text-2xl text-slate-900"
                        >
                            <span
                                className="inline-block rounded-full"
                                style={{ width: 22, height: 22, background: f }}
                            />
                            {t}
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
