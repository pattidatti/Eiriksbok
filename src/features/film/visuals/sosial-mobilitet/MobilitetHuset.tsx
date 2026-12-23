import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './felles';
import { myk, useKamera, v, type KameraMal } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Samfunnet som et hus med fem etasjer og en heis på siden. Fire moduser:
 * - kyst: fiskeren og sønnen på kaia, barnebarnet (lege) i øverste etasje.
 * - etasjer: opp, ned og sidelengs (vertikal og horisontal mobilitet).
 * - klissete: barn og foreldre. Gulvet og taket blir klissete.
 * - generasjoner: fem generasjoner som trapper seg opp til vanlig inntekt.
 */

type Modus = 'kyst' | 'etasjer' | 'klissete' | 'generasjoner';
type P3 = [number, number, number];

const H = 2.4; // etasjehøyde
const BREDDE = 12;
const DYBDE = 4;
const SJAKT_X = 7;
const HUD = '#f1c27d';
const ETASJE_FARGE = ['#cbd5e1', '#c7d2fe', '#bfdbfe', '#bbf7d0', '#fde68a'];
const KLISTER = '#d97706';

const gulv = (i: number) => i * H + 0.08;

function Person({
    pos,
    farge,
    skala = 1,
    hode = HUD,
}: {
    pos: P3;
    farge: string;
    skala?: number;
    hode?: string;
}) {
    return (
        <group position={pos} scale={skala}>
            <mesh position={[0, 0.55, 0]}>
                <cylinderGeometry args={[0.22, 0.3, 1.1, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.34, 0]}>
                <sphereGeometry args={[0.26, 32, 24]} />
                <meshStandardMaterial color={hode} />
            </mesh>
        </group>
    );
}

/** En figur som går langs en sti. `k` (0-1) er hvor langt den har kommet. */
function langsSti(sti: P3[], k: number): P3 {
    const lengder: number[] = [];
    let sum = 0;
    for (let i = 1; i < sti.length; i++) {
        const d = Math.hypot(
            sti[i][0] - sti[i - 1][0],
            sti[i][1] - sti[i - 1][1],
            sti[i][2] - sti[i - 1][2]
        );
        lengder.push(d);
        sum += d;
    }
    let igjen = Math.min(1, Math.max(0, k)) * sum;
    for (let i = 0; i < lengder.length; i++) {
        if (igjen <= lengder[i] || i === lengder.length - 1) {
            const f = lengder[i] > 0 ? Math.min(1, igjen / lengder[i]) : 1;
            const a = sti[i];
            const b = sti[i + 1];
            return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
        }
        igjen -= lengder[i];
    }
    return sti[sti.length - 1];
}

/** Sti fra én etasje til en annen via heisen. */
function viaHeis(fraX: number, fraE: number, tilX: number, tilE: number, z = 1.2): P3[] {
    return [
        [fraX, gulv(fraE), z],
        [SJAKT_X, gulv(fraE), z],
        [SJAKT_X, gulv(tilE), z],
        [tilX, gulv(tilE), z],
    ];
}

/** En figur som går en sti på sin beat og blir stående ved målet etterpå. */
function Vandrer({
    sti,
    startBeat,
    beat,
    tid,
    farge,
    varighet = 4.5,
    heisRef,
}: {
    sti: P3[];
    startBeat: number;
    beat: number;
    tid: React.MutableRefObject<number>;
    farge: string;
    varighet?: number;
    heisRef?: React.MutableRefObject<number>;
}) {
    const ref = useRef<THREE.Group>(null);
    useFrame(() => {
        const g = ref.current;
        if (!g) return;
        const k = beat < startBeat ? 0 : beat > startBeat ? 1 : myk(tid.current / varighet);
        const p = langsSti(sti, k);
        g.position.set(p[0], p[1], p[2]);
        if (heisRef && beat === startBeat && Math.abs(p[0] - SJAKT_X) < 0.05)
            heisRef.current = p[1];
    });
    return (
        <group ref={ref} position={sti[0]}>
            <Person pos={[0, 0, 0]} farge={farge} />
        </group>
    );
}

function Hus({ klissete = false, merket = -1 }: { klissete?: boolean; merket?: number }) {
    return (
        <group>
            {/* Etasjeskiller (gulv) */}
            {Array.from({ length: 6 }, (_, i) => {
                const klister = klissete && (i === 0 || i === 4 || i === 5);
                const farge = merket === i ? '#f59e0b' : i < 5 ? ETASJE_FARGE[i] : '#94a3b8';
                return (
                    <mesh key={i} position={[0, i * H, 0]}>
                        <boxGeometry args={[BREDDE, 0.16, DYBDE]} />
                        <meshStandardMaterial
                            color={klister ? KLISTER : farge}
                            emissive={merket === i ? '#b45309' : klister ? '#92400e' : '#000000'}
                            emissiveIntensity={merket === i ? 0.5 : klister ? 0.35 : 0}
                        />
                    </mesh>
                );
            })}
            {/* Bakvegg og sidevegger */}
            <mesh position={[0, 2.5 * H, -DYBDE / 2]}>
                <boxGeometry args={[BREDDE, 5 * H, 0.15]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[(s * BREDDE) / 2, 2.5 * H, 0]}>
                    <boxGeometry args={[0.15, 5 * H, DYBDE]} />
                    <meshStandardMaterial color="#e2e8f0" />
                </mesh>
            ))}
            {/* Fargebånd på bakveggen for hver etasje */}
            {ETASJE_FARGE.map((f, i) => (
                <mesh key={f} position={[0, i * H + 1.3, -DYBDE / 2 + 0.1]}>
                    <boxGeometry args={[BREDDE - 0.4, 0.3, 0.02]} />
                    <meshStandardMaterial color={f} />
                </mesh>
            ))}
            {/* Klister som drypper fra taket og ligger på gulvet */}
            {klissete &&
                [-4.5, -2, 0.5, 3, 5].map((x, i) => (
                    <group key={x}>
                        <mesh position={[x, 5 * H - 0.5 - (i % 2) * 0.3, 1.2 - (i % 3) * 0.8]}>
                            <cylinderGeometry args={[0.12, 0.05, 1 + (i % 2) * 0.6, 12]} />
                            <meshStandardMaterial
                                color={KLISTER}
                                emissive="#92400e"
                                emissiveIntensity={0.3}
                            />
                        </mesh>
                        <mesh position={[x, 4 * H - 0.35, 1.0 - (i % 3) * 0.7]}>
                            <cylinderGeometry args={[0.1, 0.04, 0.6, 12]} />
                            <meshStandardMaterial
                                color={KLISTER}
                                emissive="#92400e"
                                emissiveIntensity={0.3}
                            />
                        </mesh>
                    </group>
                ))}
        </group>
    );
}

/** Glassjakta og heisvogna på høyre side. */
function Heis({ y }: { y: React.MutableRefObject<number> }) {
    const ref = useRef<THREE.Mesh>(null);
    useFrame(() => {
        if (ref.current) ref.current.position.y = y.current + 1.05;
    });
    return (
        <group>
            <mesh position={[SJAKT_X, 2.5 * H, 1.2]}>
                <boxGeometry args={[1.8, 5 * H, 1.8]} />
                <meshStandardMaterial color="#bae6fd" transparent opacity={0.25} />
            </mesh>
            <mesh ref={ref} position={[SJAKT_X, 1.05, 1.2]}>
                <boxGeometry args={[1.5, 2.1, 1.5]} />
                <meshStandardMaterial color="#38bdf8" transparent opacity={0.45} />
            </mesh>
        </group>
    );
}

function Kyst() {
    return (
        <group>
            {/* Havet */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-30, -0.35, 0]}>
                <planeGeometry args={[40, 80]} />
                <meshStandardMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={0.25} />
            </mesh>
            {/* Kaia */}
            <mesh position={[-12, 0.4, 1]}>
                <boxGeometry args={[4, 1.0, 6]} />
                <meshStandardMaterial color="#8b5e34" />
            </mesh>
            {/* Fiskebåten */}
            <group position={[-16.5, 0, 1]}>
                <mesh position={[0, 0.1, 0]}>
                    <boxGeometry args={[2.2, 0.9, 5]} />
                    <meshStandardMaterial color="#b91c1c" />
                </mesh>
                <mesh position={[0, 1.0, -0.8]}>
                    <boxGeometry args={[1.4, 1.0, 1.4]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
                <mesh position={[0, 2.2, 1]}>
                    <cylinderGeometry args={[0.07, 0.07, 3.2, 8]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
            </group>
        </group>
    );
}

/* ---------- kameraer ---------- */

const KAMERA: Record<Modus, KameraMal> = {
    kyst: (beat, t) => {
        if (beat <= 1) return { pos: v(-6 - rolig(t) * 0.05, 4.2, 10), se: v(-12.5, 1.4, 0.5) };
        if (beat === 2) return { pos: v(-2, 9, 29), se: v(-3, 7.2, 0) };
        return { pos: v(-3, 9.5, 32), se: v(-3.5, 7.4, 0) };
    },
    etasjer: (beat, t) => {
        if (beat === 0) return { pos: v(-2 + rolig(t) * 0.08, 6.5, 25), se: v(0.5, 6.2, 0) };
        return { pos: v(0.5, 6.5, 25), se: v(0.5, 6.2, 0) };
    },
    klissete: (_b, t) => ({ pos: v(-1 + rolig(t) * 0.05, 6.5, 25), se: v(0, 6.2, 0) }),
    generasjoner: (beat, t) => {
        if (beat <= 1) return { pos: v(-1 + rolig(t) * 0.06, 6.5, 25), se: v(0.5, 6.2, 0) };
        return { pos: v(0, 4.2, 18), se: v(0, 3.4, 0) };
    },
};

const BAKGRUNN: Record<Modus, string> = {
    kyst: '#dbeafe',
    etasjer: '#e0f2fe',
    klissete: '#fef3c7',
    generasjoner: '#ecfeff',
};

/* ---------- moduser ---------- */

/** Faste beboere i huset: to per etasje. */
const BEBOERE: { pos: P3; farge: string }[] = [
    { pos: [-4.8, gulv(0), 0.2], farge: '#64748b' },
    { pos: [4.5, gulv(0), -0.4], farge: '#78716c' },
    { pos: [-1.2, gulv(1), -0.6], farge: '#6366f1' },
    { pos: [4.8, gulv(1), 0.3], farge: '#64748b' },
    { pos: [-4.9, gulv(2), -0.3], farge: '#0ea5e9' },
    { pos: [1.8, gulv(2), -0.7], farge: '#64748b' },
    { pos: [-1.5, gulv(3), -0.5], farge: '#16a34a' },
    { pos: [4.6, gulv(3), 0.1], farge: '#78716c' },
    { pos: [-4.4, gulv(4), 0.2], farge: '#ca8a04' },
    { pos: [3.6, gulv(4), -0.6], farge: '#64748b' },
];

function Etasjer({
    beat,
    tid,
    heisRef,
}: {
    beat: number;
    tid: React.MutableRefObject<number>;
    heisRef: React.MutableRefObject<number>;
}) {
    const opp = viaHeis(-3, 0, -0.5, 3);
    const ned = viaHeis(2.4, 3, 1, 1);
    const side: P3[] = [
        [-4.2, gulv(2), 1.2],
        [4.2, gulv(2), 1.2],
    ];
    return (
        <group>
            {BEBOERE.map((b, i) => (
                <Person key={i} pos={b.pos} farge={b.farge} />
            ))}
            <Vandrer
                sti={opp}
                startBeat={2}
                beat={beat}
                tid={tid}
                farge="#ea580c"
                heisRef={heisRef}
            />
            <Vandrer
                sti={ned}
                startBeat={3}
                beat={beat}
                tid={tid}
                farge="#7c3aed"
                heisRef={heisRef}
            />
            <Vandrer
                sti={side}
                startBeat={4}
                beat={beat}
                tid={tid}
                farge="#0d9488"
                varighet={3.5}
            />
            {beat >= 2 && (
                <Line
                    points={opp.map((p) => [p[0], p[1] + 0.06, p[2] + 0.6] as P3)}
                    color="#ea580c"
                    lineWidth={4}
                    dashed
                    dashSize={0.35}
                    gapSize={0.2}
                />
            )}
            {beat >= 3 && (
                <Line
                    points={ned.map((p) => [p[0], p[1] + 0.06, p[2] + 0.75] as P3)}
                    color="#7c3aed"
                    lineWidth={4}
                    dashed
                    dashSize={0.35}
                    gapSize={0.2}
                />
            )}
            {beat >= 4 && (
                <Line
                    points={side.map((p) => [p[0], p[1] + 0.06, p[2] + 0.6] as P3)}
                    color="#0d9488"
                    lineWidth={4}
                    dashed
                    dashSize={0.35}
                    gapSize={0.2}
                />
            )}
        </group>
    );
}

/** Foreldre og barn. Barna flytter seg på beat 1, og de klissete etasjene holder på dem. */
const PAR = [0, 1, 2, 3, 4];
const BARN_SPREDT = [2, 3, 0, 4, 1];

function barnEtasje(i: number, beat: number) {
    if (beat === 0) return i;
    if (beat >= 3 && (i === 0 || i === 4)) return i;
    return BARN_SPREDT[i];
}

function Klissete({ beat }: { beat: number }) {
    return (
        <group>
            {PAR.map((i) => {
                const e = barnEtasje(i, beat);
                const forelder: P3 = [-3.5, gulv(i), 0.4];
                const barn: P3 = [e === i ? -2.2 : 2.5, gulv(e), 0.6];
                return (
                    <group key={i}>
                        <Person pos={forelder} farge="#475569" />
                        <Person pos={barn} farge="#f97316" skala={0.7} />
                        {beat >= 1 && (
                            <Line
                                points={[
                                    [forelder[0] + 0.3, forelder[1] + 0.9, forelder[2]],
                                    [barn[0] - 0.2, barn[1] + 0.6, barn[2]],
                                ]}
                                color={e === i ? KLISTER : '#94a3b8'}
                                lineWidth={e === i ? 5 : 2.5}
                                dashed={e !== i}
                                dashSize={0.3}
                                gapSize={0.2}
                            />
                        )}
                    </group>
                );
            })}
        </group>
    );
}

/** Fem generasjoner som trapper seg opp fra nederste etasje til midten (vanlig inntekt). */
function Generasjoner({ beat, tid }: { beat: number; tid: React.MutableRefObject<number> }) {
    const grupper = useRef<(THREE.Group | null)[]>([]);
    useFrame(() => {
        grupper.current.forEach((g, i) => {
            if (!g) return;
            const synlig = beat > 2 || (beat === 2 && tid.current > 0.4 + i * 0.9);
            g.visible = synlig;
        });
    });
    return (
        <group>
            {[0, 1, 2, 3, 4].map((i) => {
                const x = -4.4 + i * 2.2;
                const y = (i / 4) * 2 * H;
                return (
                    <group
                        key={i}
                        ref={(g) => {
                            grupper.current[i] = g;
                        }}
                    >
                        {y > 0.1 && (
                            <mesh position={[x, y / 2, 0.8]}>
                                <boxGeometry args={[1.6, y, 1.6]} />
                                <meshStandardMaterial color="#a8a29e" />
                            </mesh>
                        )}
                        <Person
                            pos={[x, y + 0.08, 0.8]}
                            farge={['#64748b', '#78716c', '#0ea5e9', '#16a34a', '#ea580c'][i]}
                        />
                    </group>
                );
            })}
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const tid = useKamera(KAMERA[modus], beat, playing);
    const heisRef = useRef(0);
    return (
        <>
            <color attach="background" args={[BAKGRUNN[modus]]} />
            <fog attach="fog" args={[BAKGRUNN[modus], 45, 110]} />
            <hemisphereLight args={['#ffffff', '#cbd5e1', 1.5]} />
            <directionalLight position={[6, 14, 10]} intensity={1.3} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6, -0.1, 0]}>
                <planeGeometry args={[60, 80]} />
                <meshStandardMaterial color="#bbf7d0" />
            </mesh>
            <Hus
                klissete={modus === 'klissete' && beat >= 2}
                merket={modus === 'generasjoner' && beat >= 1 ? 2 : -1}
            />
            <Heis y={heisRef} />
            {modus === 'kyst' && (
                <>
                    <Kyst />
                    <Person pos={[-12.6, 0.9, 1.6]} farge="#eab308" />
                    {beat >= 1 && <Person pos={[-11.2, 0.9, 0.4]} farge="#facc15" />}
                    {beat >= 2 && <Person pos={[-3.5, gulv(4), 1]} farge="#ffffff" skala={1.25} />}
                    {beat >= 2 && (
                        <Line
                            points={[
                                [-11.2, 1.0, 1.8],
                                [-9, 0.1, 1.8],
                                [SJAKT_X, 0.1, 1.8],
                                [SJAKT_X, gulv(4), 1.8],
                                [-3, gulv(4), 1.8],
                            ]}
                            color="#0f766e"
                            lineWidth={4}
                            dashed
                            dashSize={0.45}
                            gapSize={0.25}
                        />
                    )}
                    {beat >= 2 && (
                        <Html position={[-8.6, gulv(4) + 1.0, 1]} center zIndexRange={[10, 0]}>
                            <div
                                className="px-4 py-1.5 rounded-xl bg-white/95 shadow-lg font-black whitespace-nowrap"
                                style={{ color: '#0f766e', fontSize: 26 }}
                            >
                                Barnebarnet: lege
                            </div>
                        </Html>
                    )}
                    {beat >= 2 && (
                        <Html position={[-12, -0.6, 1.5]} center zIndexRange={[10, 0]}>
                            <div
                                className="px-4 py-1.5 rounded-xl bg-white/95 shadow-lg font-black whitespace-nowrap"
                                style={{ color: '#a16207', fontSize: 26 }}
                            >
                                Fisker og sønn
                            </div>
                        </Html>
                    )}
                </>
            )}
            {modus === 'etasjer' && <Etasjer beat={beat} tid={tid} heisRef={heisRef} />}
            {modus === 'klissete' && <Klissete beat={beat} />}
            {modus === 'klissete' && beat >= 3 && (
                <>
                    <Html position={[-10.8, gulv(0) + 0.9, 0]} center zIndexRange={[10, 0]}>
                        <div
                            className="px-4 py-1.5 rounded-xl bg-white/95 shadow-lg font-black text-center"
                            style={{ color: '#92400e', fontSize: 24, width: 210 }}
                        >
                            Fast nederst: mangler ressurser
                        </div>
                    </Html>
                    <Html position={[-10.8, gulv(4) + 0.9, 0]} center zIndexRange={[10, 0]}>
                        <div
                            className="px-4 py-1.5 rounded-xl bg-white/95 shadow-lg font-black text-center"
                            style={{ color: '#92400e', fontSize: 24, width: 210 }}
                        >
                            Fast øverst: mye å ta av
                        </div>
                    </Html>
                </>
            )}
            {modus === 'generasjoner' && <Generasjoner beat={beat} tid={tid} />}
            {modus === 'generasjoner' &&
                beat <= 1 &&
                BEBOERE.map((p, i) => <Person key={i} pos={p.pos} farge={p.farge} />)}
            {modus === 'generasjoner' && beat >= 1 && (
                <Html position={[-9.6, gulv(2) + 0.9, 1]} center zIndexRange={[10, 0]}>
                    <div
                        className="px-4 py-1.5 rounded-xl bg-white/95 shadow-lg font-black text-center"
                        style={{ color: '#a16207', fontSize: 24, width: 170 }}
                    >
                        Vanlig inntekt
                    </div>
                </Html>
            )}
            {modus === 'generasjoner' &&
                beat >= 2 &&
                [0, 1, 2, 3, 4].map((i) => (
                    <Html
                        key={i}
                        position={[-4.4 + i * 2.2, (i / 4) * 2 * H - 0.55, 1.7]}
                        center
                        zIndexRange={[10, 0]}
                    >
                        <div
                            className="w-12 h-12 rounded-full bg-white shadow-lg font-black flex items-center justify-center"
                            style={{ color: '#0f172a', fontSize: 26 }}
                        >
                            {i + 1}
                        </div>
                    </Html>
                ))}
        </>
    );
}

const BRIKKER: Record<Modus, ({ tekst: string; mork?: boolean } | null)[]> = {
    kyst: [
        { tekst: 'En fisker, for hundre år siden' },
        { tekst: 'Sønnen: også fisker' },
        { tekst: 'Tre generasjoner: langt opp' },
        { tekst: 'Flaks? Talent? Landet?', mork: true },
    ],
    etasjer: [
        { tekst: 'Samfunnet som et hus' },
        { tekst: 'Blant annet: utdanning, penger, status, kontakter' },
        { tekst: 'Vertikal mobilitet: opp (klassereise)' },
        { tekst: 'Vertikal mobilitet: ned' },
        { tekst: 'Horisontal mobilitet: sidelengs' },
    ],
    klissete: [
        { tekst: 'Foreldre og barn: kan vi gjette?' },
        { tekst: 'Lite å gjette: mye mobilitet' },
        { tekst: 'Stickiness = klistrete', mork: true },
        { tekst: 'Klissete gulv og klissete tak', mork: true },
    ],
    generasjoner: [
        { tekst: 'SSB: Norge blant landene med stor inntektsmobilitet' },
        { tekst: 'OECD-rapporten, 2018' },
        { tekst: 'Vanlig OECD-land: kan ta fem generasjoner' },
        { tekst: 'Fem generasjoner: over hundre år', mork: true },
    ],
};

export function MobilitetHuset({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'etasjer';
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
                camera={{ fov: 42, near: 0.3, far: 200, position: [0, 7, 25] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                {b && <Brikke key={`${modus}-${beat}`} tekst={b.tekst} mork={b.mork} />}
            </AnimatePresence>
            {modus === 'generasjoner' && beat >= 3 && (
                <div
                    className="absolute inset-x-0 flex justify-center pointer-events-none"
                    style={{ bottom: '5%' }}
                >
                    <div className="flex items-center gap-3 rounded-2xl bg-white/95 shadow-xl px-6 py-3 font-display font-black text-3xl text-slate-900">
                        <span>1. generasjon</span>
                        <span
                            style={{
                                display: 'inline-block',
                                width: 260,
                                height: 8,
                                background: '#f59e0b',
                                borderRadius: 4,
                            }}
                        />
                        <span>5. generasjon: over hundre år</span>
                    </div>
                </div>
            )}
        </div>
    );
}
