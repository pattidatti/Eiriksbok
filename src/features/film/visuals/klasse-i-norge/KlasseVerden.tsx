import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke, Lapp } from './felles';
import { FARGE } from './farger';
import { damp, fro, useKamera, v, type KameraMal } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Klasse i 3D. Fire moduser:
 * - hjem: Maja og Sander sine hjem side om side, som et dukkehus uten forvegg.
 * - lag: folk deles i grupper, og så står gruppene på hvert sitt lag i en kake.
 * - familier: to familier med like mye penger, men ulikt med bøker og kontakter.
 * - skole: skolen i midten. Majas hjem ligner skolen, Sanders hjem er et annet «land».
 */

type Modus = 'hjem' | 'lag' | 'familier' | 'skole';

const HUD = '#f1c27d';

/** Pinnefigur: kropp og hode. Hodet har mange segmenter, så det ser glatt ut i nærbilde. */
function Person({
    pos,
    farge,
    skala = 1,
    rot = 0,
}: {
    pos: [number, number, number];
    farge: string;
    skala?: number;
    rot?: number;
}) {
    return (
        <group position={pos} scale={skala} rotation={[0, rot, 0]}>
            <mesh position={[0, 0.55, 0]}>
                <cylinderGeometry args={[0.2, 0.28, 1.1, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.32, 0]}>
                <sphereGeometry args={[0.24, 32, 24]} />
                <meshStandardMaterial color={HUD} />
            </mesh>
        </group>
    );
}

/** Bokhylle med `antall` bøker (instanser). */
function Hylle({
    pos,
    antall,
    bredde = 3,
}: {
    pos: [number, number, number];
    antall: number;
    bredde?: number;
}) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const hyller = 4;
    const perHylle = 16;
    useEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        const farger = ['#b91c1c', '#1d4ed8', '#15803d', '#a16207', '#7c3aed', '#0f766e'];
        for (let i = 0; i < antall; i++) {
            const h = Math.floor(i / perHylle);
            const k = i % perHylle;
            const hoyde = 0.42 + fro(i + 3) * 0.12;
            o.position.set(
                -bredde / 2 + 0.2 + k * ((bredde - 0.4) / perHylle),
                0.12 + h * 0.62 + hoyde / 2,
                0
            );
            o.scale.set(1, hoyde / 0.5, 1);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
            m.setColorAt(i, new THREE.Color(farger[Math.floor(fro(i + 7) * farger.length)]));
        }
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }, [antall, bredde]);
    return (
        <group position={pos}>
            {/* Ramme og hyllebrett */}
            <mesh position={[0, 1.25, -0.22]}>
                <boxGeometry args={[bredde, 2.6, 0.08]} />
                <meshStandardMaterial color="#8b5e34" />
            </mesh>
            {Array.from({ length: hyller + 1 }, (_, h) => (
                <mesh key={h} position={[0, 0.1 + h * 0.62, 0]}>
                    <boxGeometry args={[bredde, 0.06, 0.45]} />
                    <meshStandardMaterial color="#a0522d" />
                </mesh>
            ))}
            {antall > 0 && (
                <instancedMesh
                    ref={ref}
                    args={[undefined, undefined, antall]}
                    frustumCulled={false}
                >
                    <boxGeometry args={[0.12, 0.5, 0.34]} />
                    <meshStandardMaterial />
                </instancedMesh>
            )}
        </group>
    );
}

function Bord({ pos }: { pos: [number, number, number] }) {
    return (
        <group position={pos}>
            <mesh position={[0, 0.78, 0]}>
                <boxGeometry args={[2, 0.1, 1.2]} />
                <meshStandardMaterial color="#d6a46a" />
            </mesh>
            {[
                [-0.9, -0.5],
                [0.9, -0.5],
                [-0.9, 0.5],
                [0.9, 0.5],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.37, z]}>
                    <boxGeometry args={[0.08, 0.74, 0.08]} />
                    <meshStandardMaterial color="#a0703f" />
                </mesh>
            ))}
        </group>
    );
}

function Stol({ pos, lys = false }: { pos: [number, number, number]; lys?: boolean }) {
    return (
        <group position={pos}>
            <mesh position={[0, 0.48, 0]}>
                <boxGeometry args={[0.6, 0.08, 0.6]} />
                <meshStandardMaterial
                    color="#64748b"
                    emissive={lys ? '#fde68a' : '#000000'}
                    emissiveIntensity={0.5}
                />
            </mesh>
            <mesh position={[0, 0.9, -0.28]}>
                <boxGeometry args={[0.6, 0.8, 0.06]} />
                <meshStandardMaterial
                    color="#64748b"
                    emissive={lys ? '#fde68a' : '#000000'}
                    emissiveIntensity={0.5}
                />
            </mesh>
            {[
                [-0.25, -0.25],
                [0.25, -0.25],
                [-0.25, 0.25],
                [0.25, 0.25],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.22, z]}>
                    <boxGeometry args={[0.06, 0.44, 0.06]} />
                    <meshStandardMaterial color="#475569" />
                </mesh>
            ))}
        </group>
    );
}

/** Lekser på bordet: ei bok og en skrivebok. */
function Lekser({ pos }: { pos: [number, number, number] }) {
    return (
        <group position={pos}>
            <mesh position={[-0.3, 0.86, 0.1]}>
                <boxGeometry args={[0.55, 0.06, 0.4]} />
                <meshStandardMaterial color="#2563eb" />
            </mesh>
            <mesh position={[0.35, 0.85, 0.05]} rotation={[0, 0.3, 0]}>
                <boxGeometry args={[0.5, 0.03, 0.36]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
        </group>
    );
}

/** Ett rom i dukkehuset: gulv, bakvegg, sidevegg. */
function Rom({ x, vegg, gulv }: { x: number; vegg: string; gulv: string }) {
    return (
        <group position={[x, 0, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
                <planeGeometry args={[7.4, 5]} />
                <meshStandardMaterial color={gulv} />
            </mesh>
            <mesh position={[0, 1.6, -2.55]}>
                <boxGeometry args={[7.4, 3.2, 0.1]} />
                <meshStandardMaterial color={vegg} />
            </mesh>
        </group>
    );
}

function Hjem({ beat }: { beat: number }) {
    const natt = beat === 3;
    return (
        <>
            <Rom x={-3.9} vegg="#f3e4c6" gulv="#d9c09a" />
            <Rom x={3.9} vegg="#e2e8f0" gulv="#cbd5e1" />
            {/* Skilleveggen */}
            <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[0.2, 3.2, 5.1]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            {/* Maja: full bokhylle, mamma ved bordet fra beat 2 */}
            <Hylle pos={[-5.4, 0, -2.25]} antall={64} />
            <Hylle pos={[-2.4, 0, -2.25]} antall={56} bredde={2.4} />
            <Bord pos={[-3.9, 0, 0.5]} />
            <Person pos={[-4.6, 0, 1.4]} farge={FARGE.maja} skala={0.85} />
            {beat >= 2 && <Person pos={[-2.8, 0, 1.2]} farge="#7c3aed" rot={-0.6} />}
            {/* Sander: nesten tom hylle, vindu, farens tomme stol */}
            <Hylle pos={[5.6, 0, -2.25]} antall={2} bredde={2.2} />
            <mesh position={[2.9, 1.9, -2.48]}>
                <boxGeometry args={[1.8, 1.2, 0.05]} />
                <meshStandardMaterial
                    color={natt ? '#1e293b' : '#93c5fd'}
                    emissive={natt ? '#0f172a' : '#60a5fa'}
                    emissiveIntensity={0.4}
                />
            </mesh>
            {natt && (
                <mesh position={[3.4, 2.2, -2.44]}>
                    <circleGeometry args={[0.18, 24]} />
                    <meshBasicMaterial color="#fef9c3" />
                </mesh>
            )}
            <Bord pos={[3.9, 0, 0.5]} />
            <Person pos={[3.2, 0, 1.4]} farge={FARGE.sander} skala={0.85} />
            <Stol pos={[4.9, 0, 1.4]} lys={beat === 3} />
            {beat >= 1 && <Lekser pos={[-3.9, 0, 0.5]} />}
            {beat >= 1 && <Lekser pos={[3.9, 0, 0.5]} />}
        </>
    );
}

const hjemKamera: KameraMal = (beat, t) => {
    switch (beat) {
        case 2:
            return { pos: v(-3.9, 3.6, 7.2), se: v(-3.9, 1.3, -0.8) };
        case 3:
            return { pos: v(3.9, 3.6, 7.2), se: v(3.9, 1.3, -0.8) };
        default:
            return { pos: v(0, 5.4 + rolig(t) * 0.03, 11.6), se: v(0, 1.2, -0.3) };
    }
};

/* ---------- lag: folk i grupper, så lagkaka ---------- */

const GRUPPE_FARGE = ['#0d9488', '#ca8a04', '#7c3aed'];
const PER_GRUPPE = 6;
const LAG = [
    { r: 5.2, y0: 0 },
    { r: 3.7, y0: 1 },
    { r: 2.2, y0: 2 },
];

function lagMal(beat: number, g: number, i: number): [number, number, number] {
    if (beat === 0) {
        const n = g * PER_GRUPPE + i;
        return [(fro(n + 1) - 0.5) * 14, 0, (fro(n + 40) - 0.5) * 7];
    }
    if (beat <= 2) {
        // Beat 2: forskerne er uenige, så grensene mellom gruppene viskes ut.
        const cx = (g - 1) * (beat === 2 ? 2.2 : 5);
        const a = (i / PER_GRUPPE) * Math.PI * 2;
        return [cx + Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2];
    }
    // På kaka: gruppe 0 nederst, 2 øverst. Foran på ringen, så alle synes.
    const lag = LAG[g];
    const neste = LAG[g + 1];
    const r = neste ? (lag.r + neste.r) / 2 : lag.r * 0.55;
    const a = Math.PI * (0.15 + (0.7 * i) / (PER_GRUPPE - 1));
    return [Math.cos(a) * r, lag.y0 + 1, Math.sin(a) * r];
}

function LagFolk({ beat, playing }: { beat: number; playing: boolean }) {
    const refs = useRef<(THREE.Group | null)[]>([]);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        refs.current.forEach((gr, n) => {
            if (!gr) return;
            const g = Math.floor(n / PER_GRUPPE);
            const [x, y, z] = lagMal(beat, g, n % PER_GRUPPE);
            if (forste.current) {
                gr.position.set(x, y, z);
            } else {
                gr.position.x = damp(gr.position.x, x, 2.4, dt);
                gr.position.y = damp(gr.position.y, y, 2.4, dt);
                gr.position.z = damp(gr.position.z, z, 2.4, dt);
            }
        });
        forste.current = false;
    });
    const [start] = useState(() =>
        Array.from({ length: PER_GRUPPE * 3 }, (_, n) =>
            lagMal(beat, Math.floor(n / PER_GRUPPE), n % PER_GRUPPE)
        )
    );
    return (
        <>
            {start.map((p, n) => (
                <group
                    key={n}
                    ref={(g) => {
                        refs.current[n] = g;
                        if (g && forste.current) g.position.set(p[0], p[1], p[2]);
                    }}
                >
                    <Person
                        pos={[0, 0, 0]}
                        farge={beat === 0 ? '#64748b' : GRUPPE_FARGE[Math.floor(n / PER_GRUPPE)]}
                        skala={0.75}
                    />
                </group>
            ))}
        </>
    );
}

function Kake({ beat }: { beat: number }) {
    if (beat < 3) return null;
    return (
        <>
            {LAG.map((l, i) => {
                const gull = beat >= 4 ? [0, 0.35, 0.95][i] : 0;
                return (
                    <group key={i}>
                        <mesh position={[0, l.y0 + 0.5, 0]}>
                            <cylinderGeometry args={[l.r, l.r, 1, 48]} />
                            <meshStandardMaterial
                                color={['#f5e6c8', '#f3d9a4', '#f0c96d'][i]}
                                emissive="#f59e0b"
                                emissiveIntensity={gull}
                            />
                        </mesh>
                        {/* Kremkant */}
                        <mesh position={[0, l.y0 + 1, 0]} rotation={[Math.PI / 2, 0, 0]}>
                            <torusGeometry args={[l.r, 0.08, 8, 64]} />
                            <meshStandardMaterial color="#ffffff" />
                        </mesh>
                    </group>
                );
            })}
        </>
    );
}

const lagKamera: KameraMal = (beat, t) => {
    if (beat >= 3) return { pos: v(0, 7.5, 12.5 - rolig(t) * 0.05), se: v(0, 1.6, 0) };
    return { pos: v(0, 9 + rolig(t) * 0.03, 11), se: v(0, 0, 0) };
};

/* ---------- familier: like mye penger, ulik kultur og kontakter ---------- */

function Hus({ farge, tak }: { farge: string; tak: string }) {
    return (
        <group>
            <mesh position={[0, 1.1, 0]}>
                <boxGeometry args={[2.6, 2.2, 2.2]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[2.1, 1.1, 4]} />
                <meshStandardMaterial color={tak} flatShading />
            </mesh>
            <mesh position={[0, 0.6, 1.11]}>
                <boxGeometry args={[0.6, 1.2, 0.02]} />
                <meshStandardMaterial color="#7c4a2a" />
            </mesh>
        </group>
    );
}

function Mynter({ pos, antall }: { pos: [number, number, number]; antall: number }) {
    return (
        <group position={pos}>
            {Array.from({ length: antall }, (_, i) => (
                <mesh key={i} position={[0, 0.08 + i * 0.17, 0]}>
                    <cylinderGeometry args={[0.42, 0.42, 0.15, 24]} />
                    <meshStandardMaterial
                        color="#eab308"
                        emissive="#a16207"
                        emissiveIntensity={0.25}
                    />
                </mesh>
            ))}
        </group>
    );
}

function Familie({
    x,
    beat,
    rik,
    playing,
}: {
    x: number;
    beat: number;
    rik: boolean;
    playing: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = beat >= 3 && rik ? 1.6 : 0;
        g.position.y = damp(g.position.y, mal, 3, dt);
    });
    const kontakter = rik ? 6 : 0;
    return (
        <group ref={ref} position={[x, 0, 0]}>
            {/* Platå */}
            <mesh position={[0, -0.25, 0]}>
                <boxGeometry args={[6.4, 0.5, 5.6]} />
                <meshStandardMaterial
                    color={beat >= 3 ? (rik ? '#f0c96d' : '#f5e6c8') : '#e2e8f0'}
                />
            </mesh>
            <group position={[0, 0, -1.2]}>
                <Hus farge={rik ? '#fef3c7' : '#dbeafe'} tak={rik ? '#b45309' : '#475569'} />
            </group>
            <group position={[-2.6, 0, -1.2]}>
                <Person pos={[0, 0, 0.9]} farge={rik ? FARGE.maja : FARGE.sander} skala={0.8} />
            </group>
            {beat >= 1 && <Mynter pos={[2.2, 0, 1.2]} antall={8} />}
            {beat >= 2 && rik && <Hylle pos={[-0.9, 0, 0.6]} antall={40} bredde={2} />}
            {beat >= 2 &&
                Array.from({ length: kontakter }, (_, i) => {
                    return (
                        <Person
                            key={i}
                            pos={[-2.7 + i * 0.62, 0, 2.3 + (i % 2) * 0.3]}
                            farge={FARGE.kontakter}
                            skala={0.6}
                        />
                    );
                })}
        </group>
    );
}

const familieKamera: KameraMal = (beat, t) => {
    if (beat >= 3) return { pos: v(0, 7.6, 15.5), se: v(0, 1.4, 0) };
    return { pos: v(0, 7 + rolig(t) * 0.03, 14.5), se: v(0, 0.8, 0) };
};

/* ---------- skole: hjem og skole ---------- */

const SKOLE = '#fde68a';
const SKOLE_TAK = '#b45309';

function Skole() {
    return (
        <group position={[0, 0, -4.5]}>
            <mesh position={[0, 1.8, 0]}>
                <boxGeometry args={[8, 3.6, 3]} />
                <meshStandardMaterial color={SKOLE} />
            </mesh>
            <mesh position={[0, 3.75, 0]}>
                <boxGeometry args={[8.4, 0.3, 3.4]} />
                <meshStandardMaterial color={SKOLE_TAK} />
            </mesh>
            {[-3, -1.5, 1.5, 3].map((x) =>
                [1.2, 2.6].map((y) => (
                    <mesh key={`${x}-${y}`} position={[x, y, 1.51]}>
                        <boxGeometry args={[0.8, 0.7, 0.02]} />
                        <meshStandardMaterial color="#93c5fd" />
                    </mesh>
                ))
            )}
            <mesh position={[0, 0.75, 1.51]}>
                <boxGeometry args={[1.2, 1.5, 0.02]} />
                <meshStandardMaterial color="#7c4a2a" />
            </mesh>
        </group>
    );
}

/** Vei fra et hjem til skoledøra, lagt som fliser. */
function Vei({ fra, farge, synlig }: { fra: [number, number]; farge: string; synlig: boolean }) {
    if (!synlig) return null;
    const til: [number, number] = [fra[0] > 0 ? 0.9 : -0.9, -2.6];
    const n = 9;
    return (
        <>
            {Array.from({ length: n }, (_, i) => {
                const k = (i + 0.5) / n;
                const x = fra[0] + (til[0] - fra[0]) * k;
                const z = fra[1] + (til[1] - fra[1]) * k;
                return (
                    <mesh key={i} position={[x, 0.03, z]} rotation={[-Math.PI / 2, 0, 0]}>
                        <planeGeometry args={[0.9, 0.55]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                );
            })}
        </>
    );
}

/** Grense med bom mellom Sanders vei og skolen. Bommen står oppe: han kan gå inn. */
function Grense() {
    return (
        <group position={[3.4, 0, -0.9]} rotation={[0, -0.5, 0]}>
            {Array.from({ length: 7 }, (_, i) => (
                <mesh key={i} position={[(i - 3) * 0.55, 0.3, 0]}>
                    <boxGeometry args={[0.5, 0.6, 0.12]} />
                    <meshStandardMaterial color={i % 2 === 0 ? '#dc2626' : '#ffffff'} />
                </mesh>
            ))}
            <mesh position={[2.0, 0.8, 0]}>
                <boxGeometry args={[0.2, 1.6, 0.2]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
        </group>
    );
}

function SkoleScene({ beat }: { beat: number }) {
    const majaHus: [number, number] = [-5.4, 3];
    const sanderHus: [number, number] = [5.4, 3];
    return (
        <>
            <Skole />
            <group position={[majaHus[0], 0, majaHus[1]]}>
                <Hus farge={SKOLE} tak={SKOLE_TAK} />
                <Person pos={[1.1, 0, 1.7]} farge={FARGE.maja} skala={0.8} />
                {beat >= 2 && <Hylle pos={[2.4, 0, 0.2]} antall={24} bredde={1.4} />}
            </group>
            <group position={[sanderHus[0], 0, sanderHus[1]]}>
                <Hus farge="#bfdbfe" tak="#334155" />
                <Person pos={[-1.1, 0, 1.7]} farge={FARGE.sander} skala={0.8} />
            </group>
            {beat === 1 && (
                <group position={[0, 0, 1.5]}>
                    <Mynter pos={[0, 0, 0]} antall={6} />
                    <mesh position={[0, 1.4, 0.5]} rotation={[0, 0, Math.PI / 4]}>
                        <boxGeometry args={[2.2, 0.3, 0.1]} />
                        <meshStandardMaterial color="#dc2626" />
                    </mesh>
                    <mesh position={[0, 1.4, 0.5]} rotation={[0, 0, -Math.PI / 4]}>
                        <boxGeometry args={[2.2, 0.3, 0.1]} />
                        <meshStandardMaterial color="#dc2626" />
                    </mesh>
                </group>
            )}
            <Vei fra={[-4.4, 2.4]} farge={SKOLE} synlig={beat >= 3} />
            <Vei fra={[4.4, 2.4]} farge="#94a3b8" synlig={beat >= 3} />
            {beat >= 4 && <Grense />}
        </>
    );
}

const skoleKamera: KameraMal = (beat, t) => {
    if (beat === 4) return { pos: v(1, 9, 15), se: v(0.5, 0.8, -1) };
    return { pos: v(0, 8.5 + rolig(t) * 0.03, 14), se: v(0, 0.8, -0.8) };
};

/* ---------- felles ---------- */

const KAMERA: Record<Modus, KameraMal> = {
    hjem: hjemKamera,
    lag: lagKamera,
    familier: familieKamera,
    skole: skoleKamera,
};

const BAKGRUNN: Record<Modus, string> = {
    hjem: '#e0f2fe',
    lag: '#eef2ff',
    familier: '#ecfdf5',
    skole: '#e0f2fe',
};

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera(KAMERA[modus], beat, playing);
    return (
        <>
            <color attach="background" args={[BAKGRUNN[modus]]} />
            <fog attach="fog" args={[BAKGRUNN[modus], 30, 70]} />
            <hemisphereLight args={['#ffffff', '#cbd5e1', 1.5]} />
            <directionalLight position={[5, 12, 8]} intensity={1.3} />
            {modus !== 'hjem' && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.51, 0]}>
                    <planeGeometry args={[80, 80]} />
                    <meshStandardMaterial
                        color={
                            modus === 'skole'
                                ? '#bbf7d0'
                                : modus === 'familier'
                                  ? '#bbf7d0'
                                  : '#e2e8f0'
                        }
                    />
                </mesh>
            )}
            {modus === 'hjem' && <Hjem beat={beat} />}
            {modus === 'lag' && (
                <>
                    <Kake beat={beat} />
                    <LagFolk beat={beat} playing={playing} />
                </>
            )}
            {modus === 'familier' && (
                <>
                    <Familie x={-4} beat={beat} rik playing={playing} />
                    <Familie x={4} beat={beat} rik={false} playing={playing} />
                </>
            )}
            {modus === 'skole' && <SkoleScene beat={beat} />}
        </>
    );
}

const BRIKKER: Record<Modus, ({ tekst: string; mork?: boolean } | null)[]> = {
    hjem: [
        { tekst: 'Samme klasse' },
        { tekst: 'Samme lekser, samme timeplan' },
        { tekst: 'Maja: mamma kan forklare likninger' },
        { tekst: 'Sander: pappa jobber skift', mork: true },
        { tekst: 'Like smarte. Like muligheter?' },
    ],
    lag: [
        { tekst: 'Klasse: å dele folk inn i grupper' },
        { tekst: 'Inntekt · yrke · utdanning · eiendom' },
        { tekst: 'Forskerne er uenige om ordet', mork: true },
        { tekst: 'Sosial lagdeling: en kake med lag' },
        { tekst: 'Noen lag har mer av godene' },
    ],
    familier: [
        { tekst: 'Bourdieu: like mye av alle tre typene' },
        { tekst: 'Tjener like mye penger' },
        { tekst: 'Én familie: mye utdanning og mange kontakter' },
        { tekst: 'Ifølge Bourdieu: hver sin klasse' },
    ],
    skole: [
        { tekst: 'Hvem gjør det bra på skolen?' },
        { tekst: 'Bourdieu: ikke pengene forklarte best' },
        { tekst: 'Språket og kulturen hjemmefra' },
        { tekst: 'Skolen bekrefter det noen lærer hjemme' },
        { tekst: 'For Sander: nesten et nytt land', mork: true },
    ],
};

function Lapper({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'hjem') {
        if (beat === 2) return <Lapp x={50} tekst="Majas hjem" farge={FARGE.maja} />;
        if (beat === 3) return <Lapp x={50} tekst="Sanders hjem" farge={FARGE.sander} />;
        return (
            <>
                <Lapp x={27} tekst="Maja" farge={FARGE.maja} />
                <Lapp x={73} tekst="Sander" farge={FARGE.sander} />
            </>
        );
    }
    if (modus === 'familier') {
        return (
            <>
                <Lapp x={27} tekst="Familie 1" farge={FARGE.maja} bunn={4} />
                <Lapp x={73} tekst="Familie 2" farge={FARGE.sander} bunn={4} />
            </>
        );
    }
    if (modus === 'skole') {
        return (
            <>
                {<Lapp x={18} tekst="Majas hjem" farge={FARGE.maja} bunn={5} />}
                <Lapp x={82} tekst="Sanders hjem" farge={FARGE.sander} bunn={5} />
            </>
        );
    }
    return null;
}

export function KlasseVerden({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'hjem';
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
                camera={{ fov: 42, near: 0.3, far: 200, position: [0, 7, 15] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                {b && <Brikke key={`${modus}-${beat}`} tekst={b.tekst} mork={b.mork} />}
            </AnimatePresence>
            <Lapper modus={modus} beat={beat} />
        </div>
    );
}
