import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Den øde øya i 3D, filmens tankeeksperiment.
 * «oy»: en skipbrudden på en øy uten lover. Finnes det lover her?
 * «hensikt»: Aquinas. Planten som vokser mot sola, geita med kje, folk rundt bålet.
 * «hus»: Locke. Kroppen din, arbeidet ditt, treet du feller og huset du bygger.
 * «sfaere»: Robinson og Fredag med hver sin sone av rettigheter, og staten rundt dem.
 */

type Modus = 'oy' | 'hensikt' | 'hus' | 'sfaere';

const ROBINSON = v(4, 0.3, 5);
const FREDAG_START = v(-7, 0.3, 6.5);
const FREDAG = v(-1.6, 0.3, 5.2);
const HYTTE = v(7, 0.3, 2);
const TRE = v(-1, 0.3, -2.5);
const HUS = v(3, 0.3, -2);
const PLANTE = v(1.5, 0.3, 5.5);
const GEIT = v(-6, 0.3, 1.5);
const BAL = v(6.5, 0.3, -3.5);

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'oy') {
        switch (beat) {
            case 0:
                return { pos: v(18 - rolig(t) * 0.4, 9, 30 - rolig(t) * 0.5), se: v(1, 0.5, 2) };
            case 1:
                return { pos: v(-10, 4, 18), se: v(2, 1, 2) };
            case 2:
                return { pos: v(2, 26, 24), se: v(0, 0, 0) };
            default:
                return { pos: v(0, 6, 19), se: v(0, 1, 3) };
        }
    }
    if (modus === 'hensikt') {
        switch (beat) {
            case 0:
                return { pos: v(-16 + rolig(t) * 0.3, 10, 26), se: v(0, 1, 0) };
            case 1:
                return { pos: v(3.5, 2.2, 10.5), se: v(1.5, 1.4, 5.5) };
            case 2:
                return { pos: v(-3, 2.8, 8.5), se: v(-6, 0.8, 1.5) };
            case 3:
                return { pos: v(2.5, 3.2, 1.5), se: v(6.5, 1.1, -3.5) };
            default:
                return { pos: v(0, 14, 24), se: v(0, 1, 0) };
        }
    }
    if (modus === 'hus') {
        switch (beat) {
            case 0:
                return { pos: v(14, 8, 22), se: v(1, 1, 0) };
            case 1:
                return { pos: v(6.5, 2.4, 11.5), se: v(4, 1.3, 5) };
            case 2:
                return { pos: v(5, 2.6, 10.5), se: v(2, 1.3, 3) };
            case 3:
                return { pos: v(-8, 6, 10), se: v(0.5, 1, -1.5) };
            default:
                return { pos: v(10, 7, 13), se: v(3, 1.4, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(1, 3.5, 17), se: v(1, 1.2, 5) };
        case 1:
            return { pos: v(-2, 5, 16), se: v(3, 1, 3.5) };
        case 2:
            return { pos: v(1, 13, 18), se: v(1.5, 0, 3.5) };
        case 3:
            return { pos: v(-14 + rolig(t) * 0.3, 12, 22), se: v(1, 0, 2) };
        default:
            return { pos: v(1, 24, 22), se: v(1.5, 0, 2) };
    }
}

function Figur({
    farge,
    hud = '#e0b98a',
    oks = false,
}: {
    farge: string;
    hud?: string;
    oks?: boolean;
}) {
    return (
        <group>
            <mesh position={[0, 0.75, 0]}>
                <capsuleGeometry args={[0.32, 0.8, 6, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.62, 0]}>
                <sphereGeometry args={[0.26, 32, 24]} />
                <meshStandardMaterial color={hud} />
            </mesh>
            {oks && (
                <group position={[0.42, 0.9, 0.15]} rotation={[0, 0, -0.5]}>
                    <mesh>
                        <cylinderGeometry args={[0.04, 0.04, 1, 8]} />
                        <meshStandardMaterial color="#7c4a1e" />
                    </mesh>
                    <mesh position={[0.1, 0.45, 0]}>
                        <boxGeometry args={[0.26, 0.18, 0.05]} />
                        <meshStandardMaterial color="#94a3b8" metalness={0.4} />
                    </mesh>
                </group>
            )}
        </group>
    );
}

function Palme({ x, z, h = 3.4, vri = 0 }: { x: number; z: number; h?: number; vri?: number }) {
    return (
        <group position={[x, 0.3, z]} rotation={[0, vri, 0.12]}>
            <mesh position={[0, h / 2, 0]}>
                <cylinderGeometry args={[0.14, 0.22, h, 8]} />
                <meshStandardMaterial color="#8b6a43" />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => (
                <mesh
                    key={i}
                    position={[
                        Math.cos((i * 2 * Math.PI) / 5) * 0.8,
                        h,
                        Math.sin((i * 2 * Math.PI) / 5) * 0.8,
                    ]}
                    rotation={[
                        Math.sin((i * 2 * Math.PI) / 5) * 0.9,
                        0,
                        -Math.cos((i * 2 * Math.PI) / 5) * 0.9,
                    ]}
                >
                    <boxGeometry args={[1.8, 0.06, 0.5]} />
                    <meshStandardMaterial color="#3f8f3a" />
                </mesh>
            ))}
        </group>
    );
}

function Gran({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0.3, z]}>
            <mesh position={[0, 0.6, 0]}>
                <cylinderGeometry args={[0.15, 0.2, 1.2, 7]} />
                <meshStandardMaterial color="#5b3d22" />
            </mesh>
            <mesh position={[0, 2.1, 0]}>
                <coneGeometry args={[1, 2.6, 10]} />
                <meshStandardMaterial color="#2f6b3a" />
            </mesh>
        </group>
    );
}

function Geit({ skala = 1 }: { skala?: number }) {
    return (
        <group scale={skala}>
            <mesh position={[0, 0.7, 0]}>
                <boxGeometry args={[1, 0.5, 0.45]} />
                <meshStandardMaterial color="#f1ece2" />
            </mesh>
            <mesh position={[0.6, 1.05, 0]}>
                <boxGeometry args={[0.35, 0.35, 0.3]} />
                <meshStandardMaterial color="#e8e1d3" />
            </mesh>
            {[
                [-0.35, -0.15],
                [-0.35, 0.15],
                [0.35, -0.15],
                [0.35, 0.15],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.25, z]}>
                    <boxGeometry args={[0.1, 0.5, 0.1]} />
                    <meshStandardMaterial color="#6b5a45" />
                </mesh>
            ))}
        </group>
    );
}

/** Ring som ligger flatt på bakken (torus ligger i XY-planet, se guiden §3c punkt 25). */
function Ring({
    r,
    farge,
    refFn,
}: {
    r: number;
    farge: string;
    refFn?: (m: THREE.Mesh | null) => void;
}) {
    return (
        <mesh ref={refFn} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
            <torusGeometry args={[r, 0.12, 8, 64]} />
            <meshStandardMaterial
                color={farge}
                emissive={farge}
                emissiveIntensity={0.6}
                transparent
                opacity={0}
            />
        </mesh>
    );
}

function Hytte() {
    return (
        <group>
            <mesh position={[0, 0.9, 0]}>
                <boxGeometry args={[2.2, 1.8, 1.8]} />
                <meshStandardMaterial color="#a47a4c" />
            </mesh>
            <mesh position={[0, 2.2, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[1.8, 1.2, 4]} />
                <meshStandardMaterial color="#c9b26b" />
            </mesh>
            <mesh position={[0, 0.6, 0.91]}>
                <planeGeometry args={[0.6, 1.2]} />
                <meshStandardMaterial color="#4a3020" />
            </mesh>
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const forste = useRef(true);
    const sistBeat = useRef(beat);
    const beatTid = useRef(0);
    const kamSe = useRef(new THREE.Vector3(0, 1, 0));
    const fredag = useRef<THREE.Group>(null);
    const plante = useRef<THREE.Group>(null);
    const tre = useRef<THREE.Group>(null);
    const vegger = useRef<THREE.Group>(null);
    const tak = useRef<THREE.Group>(null);
    const ringer = useRef<(THREE.Mesh | null)[]>([]);
    const palisade = useRef<THREE.Group>(null);
    const [fredagStart] = useState(() => FREDAG_START.clone());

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

        // Fredag går bort til Robinson på beat 0, og står der etterpå.
        if (fredag.current) {
            if (modus === 'sfaere' && beat === 0 && !hopp) {
                const f = Math.min(1, t / 3.5);
                fredag.current.position.lerpVectors(FREDAG_START, FREDAG, f);
            } else {
                fredag.current.position.copy(FREDAG);
            }
        }

        // Planten vokser mot sola.
        if (plante.current) {
            const mal = modus === 'hensikt' && beat >= 1 ? 1 : 0.35;
            const s = hopp || beat !== 1 ? mal : damp(plante.current.scale.y, mal, 1.2, dt);
            plante.current.scale.setScalar(s);
        }

        // Treet faller på beat 3.
        if (tre.current) {
            const felt = modus === 'hus' && beat >= 3;
            const mal = felt ? Math.PI / 2 - 0.05 : 0;
            tre.current.rotation.z =
                hopp || beat !== 3 ? mal : damp(tre.current.rotation.z, mal, 2.2, dt);
        }

        // Huset: vegger på beat 3, ferdig med tak på beat 4.
        if (vegger.current && tak.current) {
            const hoyde = modus === 'hus' ? (beat >= 4 ? 1 : beat === 3 ? 0.45 : 0.001) : 0.001;
            vegger.current.scale.y = hopp ? hoyde : damp(vegger.current.scale.y, hoyde, 2.5, dt);
            vegger.current.visible = vegger.current.scale.y > 0.01;
            tak.current.visible = modus === 'hus' && beat >= 4;
        }

        // Ringene: 0 = kroppen (hus), 1 = kropp og hus (hus), 2 = Robinson, 3 = Fredag.
        const synlig = [
            modus === 'hus' && (beat === 1 || beat === 2),
            modus === 'hus' && beat >= 4,
            modus === 'sfaere' && beat >= 2,
            modus === 'sfaere' && beat >= 2,
        ];
        ringer.current.forEach((r, i) => {
            if (!r) return;
            const m = r.material as THREE.MeshStandardMaterial;
            const mal = synlig[i] ? 0.95 : 0;
            m.opacity = hopp ? mal : damp(m.opacity, mal, 3, dt);
            r.visible = m.opacity > 0.02;
        });

        if (palisade.current) {
            const mal = modus === 'sfaere' && beat >= 4 ? 1 : 0.001;
            palisade.current.scale.y = hopp ? mal : damp(palisade.current.scale.y, mal, 2, dt);
            palisade.current.visible = palisade.current.scale.y > 0.01;
        }

        const kam = kameraFor(modus, beat, t);
        camera.position.lerp(kam.pos, k);
        kamSe.current.lerp(kam.se, k);
        camera.lookAt(kamSe.current);
        forste.current = false;
    });

    const visFredag = (modus === 'oy' && beat >= 3) || modus === 'sfaere';
    const visHytte = modus === 'sfaere';
    const visGeit = modus === 'oy' ? beat >= 3 : modus === 'hensikt';
    const visKje = modus === 'hensikt' && beat >= 2;
    const visBal = modus === 'hensikt' && beat >= 3;
    const visGran = modus === 'hus';
    const merk = modus === 'sfaere' && beat <= 1;

    return (
        <>
            <color attach="background" args={['#cfe6f2']} />
            <fog attach="fog" args={['#d7ebf4', 40, 110]} />
            <hemisphereLight args={['#ffffff', '#c2a77a', 1.4]} />
            <directionalLight position={[15, 25, 10]} intensity={1.2} color="#fff4dc" />

            {/* Havet */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[260, 260]} />
                <meshStandardMaterial color="#3d9cc4" emissive="#1d6b8f" emissiveIntensity={0.35} />
            </mesh>
            {/* Øya: sand og et grønt felt */}
            <mesh position={[0, 0.05, 0]} scale={[1, 1, 0.78]}>
                <cylinderGeometry args={[13, 14, 0.5, 48]} />
                <meshStandardMaterial color="#ead9a7" />
            </mesh>
            <mesh position={[-1, 0.31, -2.5]} scale={[1, 1, 0.6]}>
                <cylinderGeometry args={[8.5, 8.5, 0.04, 40]} />
                <meshStandardMaterial color="#9cc46a" />
            </mesh>

            {/* Sola */}
            <mesh position={[30, 34, -70]}>
                <sphereGeometry args={[4, 24, 16]} />
                <meshBasicMaterial color="#ffe7a0" />
            </mesh>

            <Palme x={-8} z={-3} h={3.6} />
            <Palme x={-5} z={-6.5} h={3.1} vri={1} />
            <Palme x={8.5} z={-1} h={3.8} vri={2} />
            <Palme x={9.5} z={-5} h={3.2} vri={0.5} />
            {!visGran && <Palme x={0} z={-7} h={3.4} vri={1.5} />}

            {visGran && (
                <>
                    <Gran x={-3.5} z={-4} />
                    <Gran x={-2.5} z={-6} />
                    <Gran x={0.5} z={-5.5} />
                    <Gran x={-4.5} z={-1.5} />
                    {/* Treet som felles */}
                    <group position={[TRE.x, TRE.y, TRE.z]}>
                        <group ref={tre}>
                            <mesh position={[0, 1.2, 0]}>
                                <cylinderGeometry args={[0.18, 0.24, 2.4, 8]} />
                                <meshStandardMaterial color="#6b4423" />
                            </mesh>
                            <mesh position={[0, 3.3, 0]}>
                                <coneGeometry args={[1.1, 2.8, 10]} />
                                <meshStandardMaterial color="#357a42" />
                            </mesh>
                        </group>
                    </group>
                    {/* Huset av tømmer */}
                    <group position={[HUS.x, HUS.y, HUS.z]}>
                        <group ref={vegger} scale={[1, 0.001, 1]}>
                            {[0, 1, 2, 3, 4].map((i) => (
                                <mesh key={i} position={[0, 0.2 + i * 0.4, 0]}>
                                    <boxGeometry args={[3, 0.36, 2.4]} />
                                    <meshStandardMaterial color={i % 2 ? '#9a6b3c' : '#86592f'} />
                                </mesh>
                            ))}
                        </group>
                        <group ref={tak} visible={false}>
                            <mesh position={[0, 2.6, 0]} rotation={[0, Math.PI / 4, 0]}>
                                <coneGeometry args={[2.4, 1.3, 4]} />
                                <meshStandardMaterial color="#5b3a20" />
                            </mesh>
                            <mesh position={[0, 0.65, 1.21]}>
                                <planeGeometry args={[0.7, 1.3]} />
                                <meshStandardMaterial color="#3b2416" />
                            </mesh>
                        </group>
                        <group position={[0, 0, 0]}>
                            <Ring
                                r={4.2}
                                farge="#d97706"
                                refFn={(m) => {
                                    ringer.current[1] = m;
                                }}
                            />
                        </group>
                    </group>
                </>
            )}

            {/* Den skipbrudne (du, Locke-personen, Robinson) */}
            <group position={[ROBINSON.x, ROBINSON.y, ROBINSON.z]}>
                <group rotation={[0, -0.4, 0]}>
                    <Figur farge="#b45309" oks={modus === 'hus' && beat >= 2 && beat <= 3} />
                </group>
                {modus === 'hus' && (
                    <Ring
                        r={1.1}
                        farge="#d97706"
                        refFn={(m) => {
                            ringer.current[0] = m;
                        }}
                    />
                )}
                {merk && (
                    <Html center position={[0, -0.5, 0.6]} zIndexRange={[10, 0]}>
                        <div className="px-3 py-1 rounded-xl bg-white/90 text-slate-900 font-display font-bold text-2xl whitespace-nowrap shadow">
                            Robinson
                        </div>
                    </Html>
                )}
            </group>
            {modus === 'sfaere' && (
                <group position={[5.2, 0.3, 3.6]}>
                    <Ring
                        r={3.3}
                        farge="#2563eb"
                        refFn={(m) => {
                            ringer.current[2] = m;
                        }}
                    />
                </group>
            )}

            {visFredag && (
                <group ref={fredag} position={[fredagStart.x, fredagStart.y, fredagStart.z]}>
                    <group rotation={[0, 0.5, 0]}>
                        <Figur farge="#0f766e" hud="#a87452" />
                    </group>
                    {modus === 'sfaere' && (
                        <Ring
                            r={2.1}
                            farge="#ea580c"
                            refFn={(m) => {
                                ringer.current[3] = m;
                            }}
                        />
                    )}
                    {merk && (
                        <Html center position={[0, -0.5, 0.6]} zIndexRange={[10, 0]}>
                            <div className="px-3 py-1 rounded-xl bg-white/90 text-slate-900 font-display font-bold text-2xl whitespace-nowrap shadow">
                                Fredag
                            </div>
                        </Html>
                    )}
                </group>
            )}

            {visHytte && (
                <group position={[HYTTE.x, HYTTE.y, HYTTE.z]} rotation={[0, -0.5, 0]}>
                    <Hytte />
                </group>
            )}

            {/* Staten: en palisade rundt begge */}
            {modus === 'sfaere' && (
                <group ref={palisade} position={[2, 0.3, 3.4]} scale={[1, 0.001, 1]}>
                    {Array.from({ length: 44 }, (_, i) => {
                        const a = (i / 44) * Math.PI * 2;
                        return (
                            <mesh key={i} position={[Math.cos(a) * 8.6, 0.7, Math.sin(a) * 5.4]}>
                                <cylinderGeometry args={[0.16, 0.16, 1.4, 6]} />
                                <meshStandardMaterial color="#7c5a36" />
                            </mesh>
                        );
                    })}
                </group>
            )}

            {modus === 'hensikt' && (
                <group position={[PLANTE.x, PLANTE.y, PLANTE.z]}>
                    <group ref={plante} scale={0.35}>
                        <mesh position={[0, 0.6, 0]} rotation={[0, 0, 0.15]}>
                            <cylinderGeometry args={[0.05, 0.07, 1.2, 8]} />
                            <meshStandardMaterial color="#3f8f3a" />
                        </mesh>
                        <mesh
                            position={[0.28, 1.15, 0]}
                            rotation={[0, 0, -0.6]}
                            scale={[1, 0.35, 0.6]}
                        >
                            <sphereGeometry args={[0.35, 16, 12]} />
                            <meshStandardMaterial color="#5cb54a" />
                        </mesh>
                        <mesh
                            position={[-0.2, 1.0, 0]}
                            rotation={[0, 0, 0.7]}
                            scale={[1, 0.35, 0.6]}
                        >
                            <sphereGeometry args={[0.3, 16, 12]} />
                            <meshStandardMaterial color="#5cb54a" />
                        </mesh>
                    </group>
                </group>
            )}

            {visGeit && (
                <group position={[GEIT.x, GEIT.y, GEIT.z]} rotation={[0, 0.6, 0]}>
                    <Geit />
                    {visKje && (
                        <group position={[0.9, 0, 0.9]}>
                            <Geit skala={0.5} />
                        </group>
                    )}
                </group>
            )}

            {visBal && (
                <group position={[BAL.x, BAL.y, BAL.z]}>
                    <mesh position={[0, 0.3, 0]}>
                        <coneGeometry args={[0.4, 0.8, 8]} />
                        <meshStandardMaterial
                            color="#f97316"
                            emissive="#f97316"
                            emissiveIntensity={0.8}
                        />
                    </mesh>
                    <pointLight position={[0, 1, 0]} color="#ffb366" intensity={4} distance={6} />
                    {[0, 1, 2].map((i) => {
                        const a = (i / 3) * Math.PI * 2 + 0.4;
                        return (
                            <group
                                key={i}
                                position={[Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5]}
                                rotation={[0, -a - Math.PI / 2, 0]}
                            >
                                <Figur
                                    farge={['#7c3aed', '#be123c', '#1d4ed8'][i]}
                                    hud={['#e0b98a', '#c68e5f', '#f0c9a0'][i]}
                                />
                            </group>
                        );
                    })}
                </group>
            )}
        </>
    );
}

interface Merke {
    id: string;
    tekst: string;
    tone?: 'lys' | 'rod' | 'bla' | 'gull';
}

function merkerFor(modus: Modus, beat: number): Merke[] {
    const tabell: Record<Modus, Merke[][]> = {
        oy: [
            [{ id: 'o0', tekst: 'En øde øy uten mennesker' }],
            [{ id: 'o1', tekst: 'Ingen konge, ingen politi, ingen lovbok' }],
            [{ id: 'o2', tekst: 'Juristen: bare vedtatte lover finnes', tone: 'rod' }],
            [
                { id: 'o3', tekst: 'Naturrettsfilosofen: noe er galt også her', tone: 'bla' },
                { id: 'o3b', tekst: 'Å drepe en annen, å plage dyr' },
            ],
        ],
        hensikt: [
            [{ id: 'h0', tekst: 'Aquinas: Aristoteles + kristen tro', tone: 'gull' }],
            [
                { id: 'h1', tekst: 'Aquinas: Gud skapte alt med en hensikt', tone: 'gull' },
                { id: 'h1b', tekst: 'Planter søker næring' },
            ],
            [{ id: 'h2', tekst: 'Dyr søker å få unger' }],
            [{ id: 'h3', tekst: 'Mennesket søker sannhet og fellesskap' }],
            [{ id: 'h4', tekst: 'Aquinas: med fornuften finner vi det rette', tone: 'gull' }],
        ],
        hus: [
            [{ id: 'l0', tekst: 'Locke, 1600-tallet: Hva eier du?', tone: 'gull' }],
            [{ id: 'l1', tekst: 'Locke: du eier din egen kropp' }],
            [{ id: 'l2', tekst: 'Locke: da eier du også arbeidet ditt' }],
            [{ id: 'l3', tekst: 'En skog som ingen eier' }],
            [{ id: 'l4', tekst: 'Locke: arbeid blandet med natur blir ditt', tone: 'gull' }],
        ],
        sfaere: [
            [{ id: 's0', tekst: 'Robinson møter Fredag' }],
            [{ id: 's1', tekst: 'Ingen stat, ingen skrevne lover' }],
            [{ id: 's2', tekst: 'Naturretten: hver sin sone av rettigheter', tone: 'bla' }],
            [{ id: 's3', tekst: 'Før-politisk tilstand: før det finnes en stat' }],
            [{ id: 's4', tekst: 'Naturretten: staten skal beskytte rettighetene', tone: 'bla' }],
        ],
    };
    const liste = tabell[modus];
    return liste[Math.min(beat, liste.length - 1)];
}

const TONE = {
    lys: 'bg-white/90 text-slate-900',
    rod: 'bg-red-700/90 text-white',
    bla: 'bg-blue-700/90 text-white',
    gull: 'bg-amber-700/90 text-white',
} as const;

export function NaturrettOya({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'oy';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const merker = merkerFor(modus, beat);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 300, position: [18, 9, 30] }}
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
