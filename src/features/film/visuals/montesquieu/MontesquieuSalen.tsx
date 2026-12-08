import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { damp, useKamera, v } from './felles3d';
import { DOM, LOV, UTOV } from './felles2d';

/**
 * Salen: Montesquieus tanke i 3D. Tre ting står for de tre maktene: boka (lovgivende), sverdet
 * (utøvende) og vekta (dømmende).
 * «kongen»: kongen på tronen holder alle tre.
 * «tre»: den store boka på lesepulten, og de tre tingene som flytter ut på hver sin sokkel.
 * «balanse»: sokkelen som vokser, og tauene mellom soklene som holder den igjen.
 * «norge»: Grunnloven på bordet, og Stortinget, kongen og Høyesterett som tre bygg.
 */

type Modus = 'kongen' | 'tre' | 'balanse' | 'norge';

const FARGER = [LOV, UTOV, DOM];
/** Soklene står i en trekant, så tauene mellom dem blir en trekant. */
const SOKKEL: [number, number][] = [
    [-6, -1],
    [0, -7],
    [6, -1],
];
const GRUNN = 2;
const KONGE_Z = -5;

interface Maal {
    pos: THREE.Vector3;
    s: number;
}

/** Høyden på soklene per beat (0 = skjult). */
function hoyder(modus: Modus, beat: number): number[] {
    if (modus === 'kongen') return [0, 0, 0];
    if (modus === 'tre')
        return [beat >= 2 ? GRUNN : 0, beat >= 3 ? GRUNN : 0, beat >= 4 ? GRUNN : 0];
    if (modus === 'balanse') {
        if (beat === 0) return [GRUNN, 5.5, GRUNN];
        if (beat === 3) return [GRUNN, GRUNN, 3];
        return [GRUNN, GRUNN, GRUNN];
    }
    return [beat >= 1 ? GRUNN : 0, beat >= 2 ? GRUNN : 0, beat >= 3 ? GRUNN : 0];
}

/** Hvor boka, sverdet og vekta er, og hvor store de er. */
function symboler(modus: Modus, beat: number): Maal[] {
    if (modus === 'kongen') {
        return [
            { pos: v(-2.0, 3.1, KONGE_Z + 1.4), s: beat >= 2 ? 1 : 0 },
            { pos: v(2.0, 3.1, KONGE_Z + 1.4), s: beat >= 3 ? 1 : 0 },
            { pos: v(0, 6.0, KONGE_Z + 0.8), s: beat >= 4 ? 1.3 : 0 },
        ];
    }
    const h = hoyder(modus, beat);
    const paSokkel = (i: number) => v(SOKKEL[i][0], h[i] + 1.1, SOKKEL[i][1]);
    if (modus === 'tre') {
        const over = [v(-1.9, 4.6, 2.5), v(0, 5.2, 2.5), v(1.9, 4.6, 2.5)];
        return [0, 1, 2].map((i) => {
            if (beat < 1) return { pos: over[i], s: 0 };
            if (h[i] > 0) return { pos: paSokkel(i), s: 1 };
            return { pos: over[i], s: 0.7 };
        });
    }
    if (modus === 'norge') {
        return [0, 1, 2].map((i) => ({
            pos: v(SOKKEL[i][0], 4.1, SOKKEL[i][1]),
            s: h[i] > 0 ? 0.9 : 0,
        }));
    }
    return [0, 1, 2].map((i) => ({ pos: paSokkel(i), s: 1 }));
}

function kameraFor(modus: Modus, beat: number) {
    if (modus === 'kongen') {
        return [
            { pos: v(0, 6, 17), se: v(0, 2.6, KONGE_Z) },
            { pos: v(0, 4, 5.5), se: v(0, 3.4, KONGE_Z) },
            { pos: v(-4.5, 4, 4.5), se: v(-1.2, 3.1, KONGE_Z) },
            { pos: v(5.5, 4.5, 7.5), se: v(2, 2.6, KONGE_Z + 1) },
            { pos: v(0, 5, 9.5), se: v(0, 3.7, KONGE_Z) },
        ][Math.min(beat, 4)];
    }
    if (modus === 'tre') {
        return [
            { pos: v(0, 5.6, 10), se: v(0, 2.6, 2.5) },
            { pos: v(0, 6.5, 13), se: v(0, 4, 2) },
            { pos: v(0, 10, 18), se: v(0, 2.2, -2.5) },
            { pos: v(0, 10, 18), se: v(0, 2.2, -2.5) },
            { pos: v(0, 10, 18), se: v(0, 2.2, -2.5) },
        ][Math.min(beat, 4)];
    }
    if (modus === 'balanse') {
        return [
            { pos: v(0, 7, 15), se: v(0, 3.2, -3.5) },
            { pos: v(-3, 11, 15), se: v(0, 1.5, -3) },
            { pos: v(5, 9, 14), se: v(2, 1.5, -3) },
            { pos: v(0, 9, 15), se: v(1, 2, -3) },
            { pos: v(0, 13, 14), se: v(0, 1, -3) },
        ][Math.min(beat, 4)];
    }
    return [
        { pos: v(0, 5, 9), se: v(0, 1, 2.2) },
        { pos: v(-8, 8, 12), se: v(-4, 1.8, -2) },
        { pos: v(0, 9, 11), se: v(0, 2.2, -6) },
        { pos: v(8, 8, 12), se: v(4, 1.8, -2) },
        { pos: v(0, 11, 16), se: v(0, 1.5, -3) },
    ][Math.min(beat, 4)];
}

function Bok() {
    return (
        <group rotation={[0.5, 0, 0]}>
            <mesh>
                <boxGeometry args={[1.5, 0.34, 1.1]} />
                <meshStandardMaterial color={LOV} />
            </mesh>
            <mesh position={[0.05, 0, 0]}>
                <boxGeometry args={[1.42, 0.26, 1.04]} />
                <meshStandardMaterial color="#fefce8" />
            </mesh>
        </group>
    );
}

function Sverd() {
    return (
        <group>
            <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[0.18, 1.7, 0.06]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.45, 0]}>
                <boxGeometry args={[0.9, 0.14, 0.16]} />
                <meshStandardMaterial color={UTOV} />
            </mesh>
            <mesh position={[0, -0.75, 0]}>
                <cylinderGeometry args={[0.08, 0.08, 0.5, 12]} />
                <meshStandardMaterial color="#7c2d12" />
            </mesh>
            <mesh position={[0, -1.05, 0]}>
                <sphereGeometry args={[0.13, 16, 12]} />
                <meshStandardMaterial color={UTOV} />
            </mesh>
        </group>
    );
}

function Vekt() {
    return (
        <group>
            <mesh>
                <cylinderGeometry args={[0.06, 0.06, 1.7, 10]} />
                <meshStandardMaterial color="#ca8a04" metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.82, 0]}>
                <boxGeometry args={[2, 0.09, 0.09]} />
                <meshStandardMaterial color="#ca8a04" metalness={0.4} />
            </mesh>
            {[-0.95, 0.95].map((x) => (
                <group key={x} position={[x, 0, 0]}>
                    <mesh position={[0, 0.48, 0]}>
                        <cylinderGeometry args={[0.02, 0.02, 0.7, 6]} />
                        <meshStandardMaterial color="#57534e" />
                    </mesh>
                    <mesh position={[0, 0.12, 0]}>
                        <cylinderGeometry args={[0.42, 0.3, 0.08, 24]} />
                        <meshStandardMaterial color={DOM} />
                    </mesh>
                </group>
            ))}
            <mesh position={[0, -0.85, 0]}>
                <cylinderGeometry args={[0.45, 0.5, 0.12, 24]} />
                <meshStandardMaterial color={DOM} />
            </mesh>
        </group>
    );
}

function Kongen() {
    return (
        <group position={[0, 0, KONGE_Z]}>
            {/* Podiet og tronen */}
            <mesh position={[0, 0.4, 0]}>
                <boxGeometry args={[7, 0.8, 5]} />
                <meshStandardMaterial color="#9f1239" />
            </mesh>
            <mesh position={[0, 3.2, -1.3]}>
                <boxGeometry args={[2.6, 4.8, 0.5]} />
                <meshStandardMaterial color="#b45309" />
            </mesh>
            <mesh position={[0, 3.4, -1.02]}>
                <boxGeometry args={[2.0, 3.8, 0.1]} />
                <meshStandardMaterial color="#be123c" />
            </mesh>
            <mesh position={[0, 1.4, -0.6]}>
                <boxGeometry args={[2.6, 1.2, 1.6]} />
                <meshStandardMaterial color="#b45309" />
            </mesh>
            {/* Kongen: kappe, hode og krone */}
            <mesh position={[0, 2.2, 0]}>
                <cylinderGeometry args={[0.5, 1.0, 2.8, 32]} />
                <meshStandardMaterial color="#1e3a8a" />
            </mesh>
            <mesh position={[0, 2.0, 0.02]}>
                <cylinderGeometry args={[0.52, 1.02, 0.25, 32]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 4.0, 0]}>
                <sphereGeometry args={[0.5, 32, 24]} />
                <meshStandardMaterial color="#e8c39e" />
            </mesh>
            <mesh position={[0, 4.55, 0]}>
                <cylinderGeometry args={[0.44, 0.44, 0.3, 24]} />
                <meshStandardMaterial
                    color="#facc15"
                    emissive="#facc15"
                    emissiveIntensity={0.4}
                    metalness={0.5}
                />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => {
                const a = (i / 5) * Math.PI * 2;
                return (
                    <mesh key={i} position={[Math.sin(a) * 0.4, 4.85, Math.cos(a) * 0.4]}>
                        <coneGeometry args={[0.1, 0.3, 8]} />
                        <meshStandardMaterial color="#facc15" metalness={0.5} />
                    </mesh>
                );
            })}
        </group>
    );
}

function Lesepult() {
    return (
        <group position={[0, 0, 2.5]}>
            <mesh position={[0, 1.1, 0]}>
                <boxGeometry args={[0.9, 2.2, 0.9]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0, 2.3, 0]} rotation={[0.25, 0, 0]}>
                <boxGeometry args={[3.4, 0.2, 2.4]} />
                <meshStandardMaterial color="#92400e" />
            </mesh>
            {/* Mursteinen: Lovenes ånd */}
            <group position={[0, 2.85, 0.05]} rotation={[0.25, 0, 0]}>
                <mesh>
                    <boxGeometry args={[3, 0.85, 2.1]} />
                    <meshStandardMaterial color="#7f1d1d" />
                </mesh>
                <mesh position={[0.08, 0, 0]}>
                    <boxGeometry args={[2.9, 0.72, 2.02]} />
                    <meshStandardMaterial color="#fef9c3" />
                </mesh>
                <mesh position={[-1.48, 0, 0]}>
                    <boxGeometry args={[0.1, 0.9, 2.12]} />
                    <meshStandardMaterial color="#facc15" metalness={0.4} />
                </mesh>
            </group>
        </group>
    );
}

function Grunnloven({ gloder }: { gloder: boolean }) {
    return (
        <group position={[0, 0, 2.2]}>
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[4.4, 1, 2.6]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0, 1.04, 0]} rotation={[0, 0.12, 0]}>
                <boxGeometry args={[2.2, 0.06, 1.6]} />
                <meshStandardMaterial
                    color="#fef3c7"
                    emissive="#facc15"
                    emissiveIntensity={gloder ? 0.6 : 0.1}
                />
            </mesh>
            {[-0.45, -0.15, 0.15, 0.45].map((z) => (
                <mesh key={z} position={[0, 1.08, z]} rotation={[0, 0.12, 0]}>
                    <boxGeometry args={[1.6, 0.02, 0.07]} />
                    <meshBasicMaterial color="#57534e" />
                </mesh>
            ))}
            <mesh position={[1.4, 1.2, 0.3]} rotation={[0, 0, -0.9]}>
                <cylinderGeometry args={[0.03, 0.06, 1.2, 8]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
        </group>
    );
}

/** Ett av de tre byggene i Norge: Stortinget, kongens slott, Høyesterett. */
function Bygg({ i }: { i: number }) {
    if (i === 0) {
        return (
            <group>
                <mesh position={[0, 1.2, -0.4]}>
                    <boxGeometry args={[4.4, 2.4, 2.4]} />
                    <meshStandardMaterial color="#e5c98f" />
                </mesh>
                <mesh position={[0, 1.4, 0.8]}>
                    <cylinderGeometry args={[1.3, 1.3, 2.8, 32]} />
                    <meshStandardMaterial color="#d9b56f" />
                </mesh>
                <mesh position={[0, 2.95, 0.8]}>
                    <cylinderGeometry args={[1.1, 1.35, 0.3, 32]} />
                    <meshStandardMaterial color={LOV} />
                </mesh>
            </group>
        );
    }
    if (i === 1) {
        return (
            <group>
                <mesh position={[0, 1.3, 0]}>
                    <boxGeometry args={[5.4, 2.6, 2.2]} />
                    <meshStandardMaterial color="#f1e6cf" />
                </mesh>
                <mesh position={[0, 2.75, 0]}>
                    <boxGeometry args={[5.6, 0.3, 2.4]} />
                    <meshStandardMaterial color={UTOV} />
                </mesh>
                {[-1.2, -0.4, 0.4, 1.2].map((x) => (
                    <mesh key={x} position={[x, 1.2, 1.3]}>
                        <cylinderGeometry args={[0.16, 0.16, 2.4, 16]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                ))}
            </group>
        );
    }
    return (
        <group>
            <mesh position={[0, 1.3, 0]}>
                <boxGeometry args={[3.8, 2.6, 2.6]} />
                <meshStandardMaterial color="#d6d3d1" />
            </mesh>
            <mesh position={[0, 2.75, 0]}>
                <boxGeometry args={[4.2, 0.3, 3]} />
                <meshStandardMaterial color={DOM} />
            </mesh>
            {[-1.3, -0.45, 0.45, 1.3].map((x) => (
                <mesh key={x} position={[x, 1.2, 1.45]}>
                    <cylinderGeometry args={[0.17, 0.17, 2.4, 16]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
            ))}
        </group>
    );
}

function Tau({ a, b, y, farge }: { a: number; b: number; y: number; farge: string }) {
    const punkter = useMemo(
        () => [v(SOKKEL[a][0], y, SOKKEL[a][1]), v(SOKKEL[b][0], y, SOKKEL[b][1])],
        [a, b, y]
    );
    return <Line points={punkter} color={farge} lineWidth={5} />;
}

const MERKE: Record<Modus, [string, string][]> = {
    kongen: [],
    tre: [
        ['Lovgivende', 'lager reglene'],
        ['Utøvende', 'passer på reglene'],
        ['Dømmende', 'avgjør brudd og straff'],
    ],
    balanse: [
        ['Lovgivende', 'Stortinget'],
        ['Utøvende', 'regjeringen'],
        ['Dømmende', 'domstolene'],
    ],
    norge: [
        ['Stortinget', '§ 49'],
        ['Kongen', '§ 3'],
        ['Høyesterett', '§ 88'],
    ],
};

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const beatTid = useKamera((b) => kameraFor(modus, b), beat, playing);
    const sokler = useRef<(THREE.Group | null)[]>([]);
    const ting = useRef<(THREE.Group | null)[]>([]);
    const borger = useRef<THREE.Group>(null);
    const forste = useRef(true);
    const h = hoyder(modus, beat);
    const sym = symboler(modus, beat);

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        // Første bilde hopper rett til målet; ellers glir alt, og på pause står det stille.
        const hopp = forste.current;
        forste.current = false;
        const glid = (a: number, b: number, l: number) => (hopp ? b : damp(a, b, l, dt));
        const t = beatTid.current;
        sokler.current.forEach((g, i) => {
            if (!g) return;
            const maal = modus === 'norge' ? (h[i] > 0 ? 1 : 0.001) : Math.max(h[i], 0.001);
            g.scale.set(1, glid(g.scale.y, maal, 2.5), 1);
            g.visible = g.scale.y > 0.02;
        });
        ting.current.forEach((g, i) => {
            if (!g) return;
            const m = sym[i];
            g.position.set(
                glid(g.position.x, m.pos.x, 2.5),
                glid(g.position.y, m.pos.y, 2.5),
                glid(g.position.z, m.pos.z, 2.5)
            );
            g.scale.setScalar(glid(g.scale.x, Math.max(m.s, 0.001), 3));
            g.visible = g.scale.x > 0.02;
            g.rotation.y = Math.sin(t * 0.8 + i) * 0.35;
        });
        if (borger.current) {
            const mal = beat === 2 ? Math.min(t / 2.5, 1) : 0;
            borger.current.position.set(
                THREE.MathUtils.lerp(0.6, 4.2, mal),
                0,
                THREE.MathUtils.lerp(-4.4, 0.4, mal)
            );
        }
    });

    const bakgrunn = modus === 'kongen' ? '#efe2c9' : '#eef0f2';
    const tauFarge = (a: number, b: number) => {
        if (modus !== 'balanse') return '#475569';
        if (beat === 4) return '#16a34a';
        if (beat === 2 && a === 1 && b === 2) return '#dc2626';
        if (beat === 3 && a === 0 && b === 2) return '#dc2626';
        return '#475569';
    };
    const visTau = modus === 'balanse' && beat >= 1;
    const lag = modus === 'balanse' && beat === 4 ? [0.6, 1.3, 2.0] : [1.3];
    const merker = MERKE[modus];

    return (
        <>
            <color attach="background" args={[bakgrunn]} />
            <fog attach="fog" args={[bakgrunn, 30, 70]} />
            <hemisphereLight args={['#ffffff', '#b9a98a', 1.5]} />
            <directionalLight position={[8, 16, 12]} intensity={1.1} />

            {/* Gulvet, bakveggen og søylene i salen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[40, 48]} />
                <meshStandardMaterial color="#d2c2a6" />
            </mesh>
            <mesh position={[0, 6, -14]}>
                <boxGeometry args={[46, 12, 0.6]} />
                <meshStandardMaterial color="#e7dcc6" />
            </mesh>
            {[-16, -11, 11, 16].map((x) => (
                <mesh key={x} position={[x, 5, -12.5]}>
                    <cylinderGeometry args={[0.7, 0.8, 10, 24]} />
                    <meshStandardMaterial color="#f5efe2" />
                </mesh>
            ))}
            {modus === 'kongen' && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 4]}>
                    <planeGeometry args={[3, 14]} />
                    <meshStandardMaterial color="#9f1239" />
                </mesh>
            )}

            {modus === 'kongen' && <Kongen />}
            {modus === 'kongen' &&
                beat >= 3 &&
                [4.2, 5.4, 6.6].map((x, i) => (
                    <group key={x} position={[x, 0, -1.2 - i * 0.6]}>
                        <mesh position={[0, 0.75, 0]}>
                            <cylinderGeometry args={[0.3, 0.38, 1.5, 24]} />
                            <meshStandardMaterial color="#1e3a8a" />
                        </mesh>
                        <mesh position={[0, 1.8, 0]}>
                            <sphereGeometry args={[0.3, 32, 24]} />
                            <meshStandardMaterial color="#e8c39e" />
                        </mesh>
                        <mesh position={[0, 2.08, 0]}>
                            <cylinderGeometry args={[0.24, 0.32, 0.3, 24]} />
                            <meshStandardMaterial color={UTOV} />
                        </mesh>
                        <mesh position={[0.42, 1.2, 0]}>
                            <cylinderGeometry args={[0.04, 0.04, 2.2, 8]} />
                            <meshStandardMaterial color="#57534e" />
                        </mesh>
                    </group>
                ))}
            {modus === 'kongen' && beat === 1 && (
                <mesh position={[0, 0.83, KONGE_Z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[1.3, 1.8, 48]} />
                    <meshBasicMaterial color="#facc15" />
                </mesh>
            )}
            {modus === 'tre' && beat <= 1 && <Lesepult />}
            {modus === 'norge' && <Grunnloven gloder={beat === 0 || beat === 4} />}

            {SOKKEL.map(([x, z], i) => (
                <group key={i} position={[x, 0, z]}>
                    <group
                        ref={(g) => {
                            sokler.current[i] = g;
                        }}
                        scale={[1, 0.001, 1]}
                    >
                        {modus === 'norge' ? (
                            <Bygg i={i} />
                        ) : (
                            <>
                                <mesh position={[0, 0.5, 0]}>
                                    <boxGeometry args={[2.6, 1, 2.6]} />
                                    <meshStandardMaterial color="#f8fafc" />
                                </mesh>
                                <mesh position={[0, 1.0, 0]}>
                                    <boxGeometry args={[2.8, 0.06, 2.8]} />
                                    <meshStandardMaterial
                                        color={FARGER[i]}
                                        emissive={
                                            modus === 'balanse' && beat === 0 && i === 1
                                                ? '#dc2626'
                                                : '#000000'
                                        }
                                        emissiveIntensity={0.5}
                                    />
                                </mesh>
                            </>
                        )}
                    </group>
                </group>
            ))}

            {[Bok, Sverd, Vekt].map((Ting, i) => (
                <group
                    key={i}
                    ref={(g) => {
                        ting.current[i] = g;
                    }}
                    scale={0.001}
                >
                    <Ting />
                </group>
            ))}

            {visTau &&
                lag.map((y) =>
                    (
                        [
                            [0, 1],
                            [1, 2],
                            [0, 2],
                        ] as const
                    ).map(([a, b]) => (
                        <Tau key={`${a}${b}${y}`} a={a} b={b} y={y} farge={tauFarge(a, b)} />
                    ))
                )}

            {merker.map(([navn, under], i) =>
                h[i] > 0 && (modus !== 'norge' || beat >= 4 || i === beat - 1) ? (
                    <Html
                        key={`${modus}-${i}`}
                        position={[SOKKEL[i][0], 0, SOKKEL[i][1] + (modus === 'norge' ? 2.1 : 1.9)]}
                        center
                        zIndexRange={[10, 0]}
                    >
                        <div
                            className="rounded-xl bg-white/95 shadow-lg px-3 py-1 text-center select-none"
                            style={{ borderBottom: `6px solid ${FARGER[i]}`, whiteSpace: 'nowrap' }}
                        >
                            <div className="text-2xl font-black text-slate-900 leading-tight">
                                {navn}
                            </div>
                            <div className="text-lg font-bold text-slate-600 leading-tight">
                                {under}
                            </div>
                        </div>
                    </Html>
                ) : null
            )}
        </>
    );
}

interface Kort {
    over: string;
    tekst: string;
    farge?: string;
}

const KORT: Record<Modus, Kort[]> = {
    kongen: [
        { over: 'Frankrike, 1700-tallet', tekst: 'Kongen er alt' },
        { over: 'Ludvig 14. skal ha sagt:', tekst: '«Staten, det er meg»', farge: '#ca8a04' },
        { over: 'Kongen', tekst: 'lager lovene', farge: LOV },
        {
            over: 'Kongen',
            tekst: 'sender soldatene for å sørge for at lovene blir fulgt',
            farge: UTOV,
        },
        { over: 'Kongen', tekst: 'bestemmer hvem som skal dømmes', farge: DOM },
    ],
    tre: [
        { over: '1748, etter nesten tjue års arbeid', tekst: 'Lovenes ånd' },
        { over: 'Montesquieu:', tekst: 'I et fritt samfunn må makten deles i tre' },
        { over: 'Den lovgivende makten', tekst: 'lager reglene alle må følge', farge: LOV },
        { over: 'Den utøvende makten', tekst: 'passer på at reglene blir fulgt', farge: UTOV },
        {
            over: 'Den dømmende makten',
            tekst: 'avgjør om en regel er brutt, og hva straffen blir',
            farge: DOM,
        },
    ],
    balanse: [
        { over: 'Montesquieu:', tekst: 'Den som har makt, misbruker den lett', farge: '#dc2626' },
        { over: 'Derfor:', tekst: 'Makt må stanse makt' },
        {
            over: 'Regjeringen kan ikke straffe noen',
            tekst: 'før en uavhengig domstol har avgjort skylden',
            farge: DOM,
        },
        {
            over: 'Domstolen kan ikke finne på nye regler',
            tekst: 'Den må følge lovene Stortinget har vedtatt',
            farge: LOV,
        },
        { over: 'Det kalles:', tekst: 'Balansen mellom maktene', farge: '#16a34a' },
    ],
    norge: [
        { over: 'Eidsvoll, 1814', tekst: 'Grunnloven blir skrevet' },
        {
            over: 'Grunnloven § 49',
            tekst: 'Folket utøver den lovgivende makt ved Stortinget',
            farge: LOV,
        },
        { over: 'Grunnloven § 3', tekst: 'Den utøvende makt ligger hos kongen', farge: UTOV },
        { over: 'Grunnloven § 88', tekst: 'Høyesterett dømmer i siste instans', farge: DOM },
        {
            over: 'Montesquieu døde 59 år før Eidsvoll',
            tekst: 'Maktfordelingen: selve hjertet i Grunnloven',
        },
    ],
};

export function MontesquieuSalen({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'kongen';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = KORT[modus];
    const kort = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 6, 17] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-0 pointer-events-none">
                <Flate>
                    <div className="absolute" style={{ left: 24, top: 22, width: 380 }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`${modus}-${beat}`}
                                initial={{ opacity: 0, x: -24 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -12 }}
                                transition={{ type: 'spring', stiffness: 170, damping: 22 }}
                                className="rounded-2xl bg-white/95 shadow-xl px-5 py-3"
                                style={{ borderLeft: `10px solid ${kort.farge ?? '#334155'}` }}
                            >
                                <div className="text-lg font-bold text-slate-500">{kort.over}</div>
                                <div className="text-2xl font-black text-slate-900 leading-tight">
                                    {kort.tekst}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </Flate>
            </div>
        </div>
    );
}
