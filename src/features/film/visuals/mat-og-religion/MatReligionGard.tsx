import { useMemo, useRef, type MutableRefObject, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { damp, FARGE, useBeatTid, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Fire steder i 3D der maten møter troen.
 *
 * «grill»: skolegården i friminuttet. Læreren deler ut pølser, og én elev rister på hodet.
 * «ku»: kua på beitet. Melkespannet, og et fat med grønnsaker for ahimsa.
 * «kantine»: tre stasjoner etter hverandre, kantina, butikkhylla og restauranten, med merkene.
 * «bord»: middag for tre venner med ulik tro. Hva hver av dem ikke spiser, og retten alle kan spise.
 */

type Modus = 'grill' | 'ku' | 'kantine' | 'bord';

interface Mal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kamera(modus: Modus, beat: number, t: number): Mal {
    if (modus === 'grill') {
        switch (beat) {
            case 0:
                return { pos: v(11 - rolig(t) * 0.25, 7, 14), se: v(0, 1, 0) };
            case 1:
                return { pos: v(-6, 4.5, 9), se: v(0.5, 1.2, 1.5) };
            case 2:
                return { pos: v(5, 2.5, 6.2), se: v(2.3, 1.5, 2.4) };
            default:
                return { pos: v(7.5 - rolig(t) * 0.15, 3.6, 10), se: v(1.6, 1.4, 2) };
        }
    }
    if (modus === 'ku') {
        switch (beat) {
            case 0:
                return { pos: v(9 - rolig(t) * 0.2, 4, 10), se: v(0, 1.2, 0) };
            case 1:
                return { pos: v(-2, 2.6, 7.5), se: v(0.6, 1, 0.5) };
            case 2:
                return { pos: v(7, 3.4, 6), se: v(0, 1.3, 0) };
            case 3:
                return { pos: v(-7, 4, 8), se: v(-2.6, 1, 1.5) };
            default:
                return { pos: v(0, 7, 15 - rolig(t) * 0.2), se: v(-1, 1, 0) };
        }
    }
    if (modus === 'kantine') {
        switch (beat) {
            case 0:
                return { pos: v(0, 9, 22), se: v(0, 1.5, 0) };
            case 1:
                return { pos: v(-12, 4, 9), se: v(-12, 1.5, 0) };
            case 2:
                return { pos: v(0, 4, 9), se: v(0, 2, 0) };
            default:
                return { pos: v(12, 4, 9), se: v(12, 1.8, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0, 8, 11 - rolig(t) * 0.2), se: v(0, 0.8, 0) };
        case 1:
            return { pos: v(-5.5, 4, 5.5), se: v(-1.6, 1.3, -1) };
        case 2:
            return { pos: v(0, 4.6, 7.5), se: v(0, 1.5, -0.8) };
        case 3:
            return { pos: v(0, 6.5, 6.5), se: v(0, 0.8, 0) };
        default:
            return { pos: v(0, 7, 9.5 - rolig(t) * 0.15), se: v(0, 0.9, 0) };
    }
}

function KameraRigg({
    modus,
    beat,
    tid,
    hopp,
}: {
    modus: Modus;
    beat: number;
    tid: MutableRefObject<number>;
    hopp: MutableRefObject<boolean>;
}) {
    const { camera } = useThree();
    const se = useRef(new THREE.Vector3());
    useFrame((_, rawDt) => {
        const mal = kamera(modus, beat, tid.current);
        const k = hopp.current ? 1 : damp(1.3, Math.min(rawDt, 0.05));
        camera.position.lerp(mal.pos, k);
        se.current.lerp(mal.se, k);
        camera.lookAt(se.current);
    });
    return null;
}

/* ----------------------------------- FELLES ----------------------------------- */

/** Et merke festet til et punkt i 3D. Stor skrift (guiden §3c punkt 32). */
function Merke({
    pos,
    children,
    farge = '#0f172a',
    kant,
}: {
    pos: [number, number, number];
    children: ReactNode;
    farge?: string;
    kant?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[20, 0]}>
            <div
                className="px-4 py-1.5 rounded-xl shadow-lg font-display font-bold text-2xl bg-white/95 text-center"
                style={{
                    color: farge,
                    border: kant ? `4px solid ${kant}` : undefined,
                    whiteSpace: 'nowrap',
                }}
            >
                {children}
            </div>
        </Html>
    );
}

/** En person av enkle former. `nikk` er en ref til hodet, så det kan riste. */
function Person({
    pos,
    farge,
    hud = '#e0b48a',
    hoyde = 1,
    rot = 0,
    hodeRef,
    children,
}: {
    pos: [number, number, number];
    farge: string;
    hud?: string;
    hoyde?: number;
    rot?: number;
    hodeRef?: (g: THREE.Group | null) => void;
    children?: ReactNode;
}) {
    return (
        <group position={pos} rotation={[0, rot, 0]} scale={hoyde}>
            {[-0.17, 0.17].map((x) => (
                <mesh key={x} position={[x, 0.4, 0]}>
                    <cylinderGeometry args={[0.12, 0.12, 0.8, 12]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
            ))}
            <mesh position={[0, 1.15, 0]}>
                <capsuleGeometry args={[0.32, 0.6, 8, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <group ref={hodeRef} position={[0, 1.85, 0]}>
                <mesh>
                    <sphereGeometry args={[0.27, 32, 24]} />
                    <meshStandardMaterial color={hud} />
                </mesh>
                <mesh position={[0, 0.08, -0.04]}>
                    <sphereGeometry args={[0.29, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2.2]} />
                    <meshStandardMaterial color="#3f2a1d" />
                </mesh>
            </group>
            {children}
        </group>
    );
}

/** En pølse: rosa-brun kapsel som ligger ned. */
function Polse({ pos, rot = 0 }: { pos: [number, number, number]; rot?: number }) {
    return (
        <mesh position={pos} rotation={[0, rot, Math.PI / 2]}>
            <capsuleGeometry args={[0.07, 0.36, 6, 12]} />
            <meshStandardMaterial color="#b45a3c" />
        </mesh>
    );
}

/* ----------------------------------- GRILL ----------------------------------- */

const ELEVER: { x: number; z: number; farge: string }[] = [
    { x: -2.6, z: 2.2, farge: '#f59e0b' },
    { x: -1.3, z: 2.9, farge: '#0ea5e9' },
    { x: 0, z: 3.2, farge: '#22c55e' },
    { x: 1.3, z: 3, farge: '#ef4444' },
    { x: 2.5, z: 2.4, farge: '#a855f7' },
];
const HENNE = 4;

function Grill({ beat, tid }: { beat: number; tid: MutableRefObject<number> }) {
    const hode = useRef<THREE.Group | null>(null);
    useFrame(() => {
        const h = hode.current;
        if (!h) return;
        // Ett hoderist per beat, så det ender rett fram (guiden §3c punkt 49).
        const t = tid.current;
        h.rotation.y = beat === 2 && t < 1.8 ? Math.sin(t * 10) * 0.55 * (1 - t / 1.8) : 0;
    });
    const deltUt = beat >= 1;
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[80, 80]} />
                <meshStandardMaterial color="#9aa3ad" roughness={1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14, 0.01, 4]}>
                <planeGeometry args={[14, 30]} />
                <meshStandardMaterial color="#7fb069" roughness={1} />
            </mesh>
            {/* Skolen bak */}
            <mesh position={[0, 3, -12]}>
                <boxGeometry args={[30, 6, 4]} />
                <meshStandardMaterial color="#b9594a" />
            </mesh>
            {Array.from({ length: 8 }, (_, i) => (
                <mesh key={i} position={[-12.25 + i * 3.5, 3.4, -9.97]}>
                    <boxGeometry args={[2, 1.6, 0.05]} />
                    <meshStandardMaterial
                        color="#dbeafe"
                        emissive="#93c5fd"
                        emissiveIntensity={0.2}
                    />
                </mesh>
            ))}
            {/* Grillen */}
            <group position={[0, 0, 0]}>
                {[0, 1, 2].map((i) => {
                    const a = (i / 3) * Math.PI * 2;
                    return (
                        <mesh key={i} position={[Math.sin(a) * 0.35, 0.45, Math.cos(a) * 0.35]}>
                            <cylinderGeometry args={[0.04, 0.04, 0.9, 8]} />
                            <meshStandardMaterial color="#1f2937" />
                        </mesh>
                    );
                })}
                <mesh position={[0, 0.95, 0]}>
                    <cylinderGeometry args={[0.6, 0.4, 0.3, 24]} />
                    <meshStandardMaterial color="#111827" />
                </mesh>
                <mesh position={[0, 1.08, 0]}>
                    <cylinderGeometry args={[0.58, 0.58, 0.02, 24]} />
                    <meshStandardMaterial
                        color="#f97316"
                        emissive="#ea580c"
                        emissiveIntensity={0.6}
                    />
                </mesh>
                {!deltUt &&
                    [-0.3, -0.1, 0.1, 0.3].map((x) => (
                        <Polse key={x} pos={[x, 1.15, 0]} rot={Math.PI / 2} />
                    ))}
            </group>
            {/* Læreren deler ut */}
            <Person pos={[-0.9, 0, 0.6]} farge="#475569" hoyde={1.12} rot={0.5}>
                {deltUt && <Polse pos={[0.55, 1.3, 0.3]} rot={0} />}
            </Person>
            {ELEVER.map((e, i) => (
                <Person
                    key={i}
                    pos={[e.x, 0, e.z]}
                    farge={e.farge}
                    hud={i === HENNE ? '#a47148' : i % 2 ? '#f1c7a1' : '#d6a374'}
                    hoyde={0.92}
                    rot={Math.atan2(-e.x, -e.z)}
                    hodeRef={
                        i === HENNE
                            ? (g) => {
                                  hode.current = g;
                              }
                            : undefined
                    }
                >
                    {deltUt && i !== HENNE && <Polse pos={[0.38, 1.05, 0.25]} />}
                </Person>
            ))}
            {beat === 2 && (
                <Merke pos={[ELEVER[HENNE].x, 2.2, ELEVER[HENNE].z]} farge={FARGE.forbudt}>
                    Nei takk
                </Merke>
            )}
            {beat >= 3 && (
                <Merke pos={[ELEVER[HENNE].x + 0.3, 2.2, ELEVER[HENNE].z + 0.3]} kant="#475569">
                    Troen hennes: ikke svinekjøtt
                </Merke>
            )}
        </group>
    );
}

/* ------------------------------------- KU ------------------------------------- */

function Kua() {
    const kropp = '#f5f0e6';
    return (
        <group position={[0, 0, 0]}>
            <mesh position={[0, 1.2, 0]}>
                <boxGeometry args={[2.3, 1.05, 1]} />
                <meshStandardMaterial color={kropp} />
            </mesh>
            {[
                [-0.5, 1.45, 0.51],
                [0.4, 1.0, 0.51],
                [0.2, 1.5, -0.51],
            ].map((p, i) => (
                <mesh key={i} position={p as [number, number, number]}>
                    <boxGeometry args={[0.55, 0.4, 0.02]} />
                    <meshStandardMaterial color="#57534e" />
                </mesh>
            ))}
            {[
                [-0.85, 0.35],
                [0.85, 0.35],
                [-0.85, -0.35],
                [0.85, -0.35],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.35, z]}>
                    <cylinderGeometry args={[0.12, 0.12, 0.7, 10]} />
                    <meshStandardMaterial color={kropp} />
                </mesh>
            ))}
            <mesh position={[1.45, 1.55, 0]}>
                <boxGeometry args={[0.7, 0.6, 0.6]} />
                <meshStandardMaterial color={kropp} />
            </mesh>
            <mesh position={[1.82, 1.42, 0]}>
                <boxGeometry args={[0.1, 0.32, 0.46]} />
                <meshStandardMaterial color="#e7a3a3" />
            </mesh>
            {[-0.24, 0.24].map((z) => (
                <mesh key={z} position={[1.4, 1.98, z]} rotation={[z > 0 ? 0.5 : -0.5, 0, 0]}>
                    <coneGeometry args={[0.06, 0.32, 8]} />
                    <meshStandardMaterial color="#d6c7a1" />
                </mesh>
            ))}
            {[-0.3, 0.3].map((z) => (
                <mesh key={z} position={[1.7, 1.66, z]}>
                    <sphereGeometry args={[0.05, 16, 12]} />
                    <meshStandardMaterial color="#111827" />
                </mesh>
            ))}
            <mesh position={[-0.2, 0.62, 0]}>
                <sphereGeometry args={[0.22, 24, 16]} />
                <meshStandardMaterial color="#f9a8d4" />
            </mesh>
        </group>
    );
}

function Beitet({ beat }: { beat: number }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[80, 80]} />
                <meshStandardMaterial color="#86b86a" roughness={1} />
            </mesh>
            {/* Mykt lys under kua: hun er hellig */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.02, 0]}>
                <circleGeometry args={[2.4, 40]} />
                <meshStandardMaterial
                    color="#fde68a"
                    emissive="#fbbf24"
                    emissiveIntensity={0.35}
                    transparent
                    opacity={0.85}
                />
            </mesh>
            <Kua />
            {/* Gjerde bak */}
            {Array.from({ length: 11 }, (_, i) => (
                <mesh key={i} position={[-10 + i * 2, 0.6, -5]}>
                    <boxGeometry args={[0.15, 1.2, 0.15]} />
                    <meshStandardMaterial color="#8b6b4a" />
                </mesh>
            ))}
            <mesh position={[0, 0.9, -5]}>
                <boxGeometry args={[20, 0.1, 0.08]} />
                <meshStandardMaterial color="#8b6b4a" />
            </mesh>
            {/* Trær */}
            {[-9, -6, 7, 10].map((x, i) => (
                <group key={x} position={[x, 0, -9 - (i % 2) * 2]}>
                    <mesh position={[0, 1, 0]}>
                        <cylinderGeometry args={[0.2, 0.25, 2, 8]} />
                        <meshStandardMaterial color="#7c5a3a" />
                    </mesh>
                    <mesh position={[0, 2.8, 0]}>
                        <sphereGeometry args={[1.4, 24, 16]} />
                        <meshStandardMaterial color="#4d7c3a" />
                    </mesh>
                </group>
            ))}
            {/* Melkespannet */}
            {beat >= 1 && (
                <group position={[0.4, 0, 1.3]}>
                    <mesh position={[0, 0.35, 0]}>
                        <cylinderGeometry args={[0.28, 0.24, 0.7, 24]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.4} />
                    </mesh>
                    <mesh position={[0, 0.69, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.25, 24]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                </group>
            )}
            {/* Grønnsaker på et fat: vegetarmat */}
            {beat >= 3 && (
                <group position={[-2.8, 0, 1.6]}>
                    <mesh position={[0, 0.4, 0]}>
                        <cylinderGeometry args={[0.7, 0.7, 0.8, 24]} />
                        <meshStandardMaterial color="#a16207" />
                    </mesh>
                    <mesh position={[0, 0.83, 0]}>
                        <cylinderGeometry args={[0.6, 0.5, 0.06, 32]} />
                        <meshStandardMaterial color="#fafaf9" />
                    </mesh>
                    {[
                        [0.2, 0.15, '#16a34a'],
                        [-0.2, 0.1, '#65a30d'],
                        [0, -0.22, '#dc2626'],
                        [0.25, -0.15, '#f59e0b'],
                        [-0.25, -0.15, '#22c55e'],
                    ].map(([x, z, f], i) => (
                        <mesh key={i} position={[x as number, 0.95, z as number]}>
                            <sphereGeometry args={[0.13, 20, 14]} />
                            <meshStandardMaterial color={f as string} />
                        </mesh>
                    ))}
                </group>
            )}
            {beat === 1 && (
                <Merke pos={[0.4, 2.9, 0]} kant={FARGE.hindu}>
                    Melk hele livet: som en slags mor
                </Merke>
            )}
            {beat === 2 && (
                <Merke pos={[0, 2.6, 0]} farge={FARGE.forbudt} kant={FARGE.hindu}>
                    Hinduer spiser aldri kukjøtt
                </Merke>
            )}
            {beat === 3 && (
                <Merke pos={[-2.8, 1.65, 1.6]} kant={FARGE.lov}>
                    Mange hinduer er vegetarianere
                </Merke>
            )}
        </group>
    );
}

/* ----------------------------------- KANTINE ----------------------------------- */

function Stasjoner({ beat }: { beat: number }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[80, 40]} />
                <meshStandardMaterial color="#cbb89d" roughness={1} />
            </mesh>
            <mesh position={[0, 4, -3]}>
                <boxGeometry args={[44, 8, 0.3]} />
                <meshStandardMaterial color="#f1f5f9" />
            </mesh>
            {/* Skillevegger mellom de tre stedene */}
            {[-6, 6].map((x) => (
                <mesh key={x} position={[x, 2.5, -1.5]}>
                    <boxGeometry args={[0.3, 5, 3]} />
                    <meshStandardMaterial color="#94a3b8" />
                </mesh>
            ))}
            {/* Kantina: disk med tre former */}
            <group position={[-12, 0, 0]}>
                <mesh position={[0, 0.5, 0]}>
                    <boxGeometry args={[7, 1, 1.6]} />
                    <meshStandardMaterial color="#64748b" />
                </mesh>
                {[
                    [-2.2, '#ca8a04'],
                    [0, '#16a34a'],
                    [2.2, '#b45309'],
                ].map(([x, f]) => (
                    <group key={x as number} position={[x as number, 1.05, 0]}>
                        <mesh>
                            <boxGeometry args={[1.8, 0.14, 1.1]} />
                            <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
                        </mesh>
                        <mesh position={[0, 0.08, 0]}>
                            <boxGeometry args={[1.6, 0.06, 0.9]} />
                            <meshStandardMaterial color={f as string} />
                        </mesh>
                    </group>
                ))}
            </group>
            {/* Butikken: hylle med pakker */}
            <group position={[0, 0, -1.6]}>
                <mesh position={[0, 2, 0]}>
                    <boxGeometry args={[6, 4, 1]} />
                    <meshStandardMaterial color="#e5e7eb" />
                </mesh>
                {[0.7, 1.7, 2.7, 3.7].map((y, r) =>
                    Array.from({ length: 7 }, (_, i) => (
                        <mesh key={`${r}-${i}`} position={[-2.4 + i * 0.8, y, 0.4]}>
                            <boxGeometry args={[0.6, 0.55, 0.4]} />
                            <meshStandardMaterial
                                color={['#ef4444', '#f87171', '#fca5a5', '#dc2626'][(i + r) % 4]}
                            />
                        </mesh>
                    ))
                )}
            </group>
            {/* Restauranten: bord og meny */}
            <group position={[12, 0, 0]}>
                <mesh position={[0, 0.75, 0.4]}>
                    <boxGeometry args={[3, 0.1, 1.8]} />
                    <meshStandardMaterial color="#92400e" />
                </mesh>
                {[
                    [-1.3, -0.3],
                    [1.3, -0.3],
                    [-1.3, 1.1],
                    [1.3, 1.1],
                ].map(([x, z], i) => (
                    <mesh key={i} position={[x, 0.37, z]}>
                        <cylinderGeometry args={[0.06, 0.06, 0.75, 8]} />
                        <meshStandardMaterial color="#451a03" />
                    </mesh>
                ))}
                <mesh position={[0, 3.2, -2.8]}>
                    <boxGeometry args={[3.6, 2.6, 0.1]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
            </group>
            {beat === 0 && (
                <>
                    <Merke pos={[-12, 3.2, 0]}>Kantina</Merke>
                    <Merke pos={[0, 5, -1.5]}>Butikken</Merke>
                    <Merke pos={[12, 5, -2.8]}>Restauranten</Merke>
                </>
            )}
            {beat === 1 && (
                <>
                    <Merke pos={[-14.2, 2.2, 0]} kant={FARGE.islam}>
                        Halal
                    </Merke>
                    <Merke pos={[-12, 2.2, 0]} kant={FARGE.lov}>
                        Vegetar
                    </Merke>
                </>
            )}
            {beat === 2 && (
                <Merke pos={[3.3, 3.3, -1.2]} kant={FARGE.islam}>
                    Halal-kjøtt
                </Merke>
            )}
            {beat >= 3 && (
                <Html position={[12, 3.2, -2.7]} center zIndexRange={[20, 0]}>
                    <div
                        className="px-5 py-3 rounded-xl bg-slate-800 text-white font-display font-bold text-2xl"
                        style={{ whiteSpace: 'nowrap', lineHeight: 1.5 }}
                    >
                        <div>Meny</div>
                        <div>
                            Rett 1 <span style={{ color: '#4ade80' }}>vegetar</span>
                        </div>
                        <div>
                            Rett 2 <span style={{ color: '#34d399' }}>halal</span>
                        </div>
                    </div>
                </Html>
            )}
        </group>
    );
}

/* ------------------------------------ BORD ------------------------------------ */

const GJESTER: {
    navn: string;
    tro: string;
    nei: string;
    farge: string;
    pos: [number, number, number];
    rot: number;
    merke: [number, number, number];
}[] = [
    {
        navn: 'Amir',
        tro: 'muslim',
        nei: 'ikke svin, ikke alkohol',
        farge: FARGE.islam,
        pos: [-2.1, 0, -0.6],
        rot: Math.PI / 2,
        merke: [-2.1, 2.45, -0.6],
    },
    {
        navn: 'Sara',
        tro: 'jødisk',
        nei: 'ikke svin, ikke skalldyr',
        farge: FARGE.jodisk,
        pos: [0, 0, -1.7],
        rot: 0,
        merke: [0, 3.6, -1.7],
    },
    {
        navn: 'Priya',
        tro: 'hindu',
        nei: 'vegetarianer: ikke kjøtt, ikke fisk',
        farge: FARGE.hindu,
        pos: [2.1, 0, -0.6],
        rot: -Math.PI / 2,
        merke: [2.9, 2.3, -0.6],
    },
];

function Middag({ beat }: { beat: number }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[60, 60]} />
                <meshStandardMaterial color="#b7895a" roughness={1} />
            </mesh>
            <mesh position={[0, 5, -6]}>
                <boxGeometry args={[30, 10, 0.3]} />
                <meshStandardMaterial color="#f5e6d3" />
            </mesh>
            {/* Bordet */}
            <mesh position={[0, 0.78, -0.4]}>
                <boxGeometry args={[3.4, 0.1, 2]} />
                <meshStandardMaterial color="#7c4a1e" />
            </mesh>
            <mesh position={[0, 0.84, -0.4]}>
                <boxGeometry args={[3.2, 0.02, 1.8]} />
                <meshStandardMaterial color="#fafaf9" />
            </mesh>
            {[
                [-1.5, -1.25],
                [1.5, -1.25],
                [-1.5, 0.45],
                [1.5, 0.45],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.39, z]}>
                    <cylinderGeometry args={[0.07, 0.07, 0.78, 8]} />
                    <meshStandardMaterial color="#451a03" />
                </mesh>
            ))}
            {/* Verten: deg */}
            <Person pos={[0, 0, 1.4]} farge="#f59e0b" rot={Math.PI} hoyde={0.95} />
            {GJESTER.map((g) => (
                <Person key={g.navn} pos={g.pos} farge={g.farge} rot={g.rot} hoyde={0.95} />
            ))}
            {/* Tallerkener */}
            {[
                [0, 0.3],
                [-1.1, -0.4],
                [0, -1.0],
                [1.1, -0.4],
            ].map(([x, z], i) => (
                <group key={i} position={[x, 0.87, z]}>
                    <mesh>
                        <cylinderGeometry args={[0.24, 0.2, 0.03, 24]} />
                        <meshStandardMaterial color="#e2e8f0" />
                    </mesh>
                    {/* Til slutt: curry på alle fire tallerkenene */}
                    {beat >= 4 && (
                        <mesh position={[0, 0.03, 0]} scale={[1, 0.35, 1]}>
                            <sphereGeometry args={[0.15, 20, 14]} />
                            <meshStandardMaterial color="#eab308" />
                        </mesh>
                    )}
                </group>
            ))}
            {/* Svinekotelettene: står på kanten, går ikke */}
            {beat >= 3 && (
                <group position={[-0.8, 0.88, 0.1]}>
                    <mesh>
                        <cylinderGeometry args={[0.32, 0.28, 0.04, 24]} />
                        <meshStandardMaterial color="#fafaf9" />
                    </mesh>
                    {[-0.1, 0.1].map((x) => (
                        <mesh key={x} position={[x, 0.05, 0]} scale={[1, 0.4, 0.7]}>
                            <sphereGeometry args={[0.15, 20, 14]} />
                            <meshStandardMaterial color="#c08465" />
                        </mesh>
                    ))}
                </group>
            )}
            {/* Grønnsakscurry midt på bordet: alle kan spise den */}
            {beat >= 3 && (
                <group position={[0.4, 0.88, -0.4]}>
                    <mesh position={[0, 0.12, 0]}>
                        <cylinderGeometry args={[0.36, 0.28, 0.24, 28]} />
                        <meshStandardMaterial color="#b45309" />
                    </mesh>
                    <mesh position={[0, 0.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.32, 28]} />
                        <meshStandardMaterial color="#eab308" />
                    </mesh>
                    {[
                        [0.1, 0.05, '#16a34a'],
                        [-0.12, -0.04, '#dc2626'],
                        [0.02, -0.14, '#65a30d'],
                    ].map(([x, z, f], i) => (
                        <mesh key={i} position={[x as number, 0.26, z as number]}>
                            <sphereGeometry args={[0.06, 16, 12]} />
                            <meshStandardMaterial color={f as string} />
                        </mesh>
                    ))}
                </group>
            )}
            {beat === 0 && <Merke pos={[0, 2.75, 1.4]}>Du er vert</Merke>}
            {beat >= 1 && beat <= 2 && (
                <>
                    {GJESTER.filter((_, i) => (beat === 1 ? i === 0 : i > 0)).map((g) => (
                        <Merke key={g.navn} pos={g.merke} kant={g.farge}>
                            <div style={{ color: g.farge }}>
                                {g.navn}, {g.tro}
                            </div>
                            <div className="text-xl text-slate-700">{g.nei}</div>
                        </Merke>
                    ))}
                </>
            )}
            {beat === 3 && (
                <>
                    <Merke pos={[-1.3, 1.6, 0.6]} farge={FARGE.forbudt}>
                        <span style={{ color: FARGE.forbudt }}>✕</span> Svinekoteletter
                    </Merke>
                    <Merke pos={[1.0, 1.85, -0.4]} farge={FARGE.lov} kant={FARGE.lov}>
                        Grønnsakscurry: alle tre
                    </Merke>
                </>
            )}
        </group>
    );
}

/* ------------------------------------ SCENE ------------------------------------ */

const HIMMEL: Record<Modus, string> = {
    grill: '#bfe3f5',
    ku: '#cfe8f7',
    kantine: '#e2e8f0',
    bord: '#fde7c8',
};

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { tid, hopp } = useBeatTid(beat, playing);
    return (
        <>
            <KameraRigg modus={modus} beat={beat} tid={tid} hopp={hopp} />
            {/* Bakgrunn og tåke må ligge rett i scenen, ikke i en gruppe. */}
            <color attach="background" args={[HIMMEL[modus]]} />
            <fog attach="fog" args={[HIMMEL[modus], 30, 70]} />
            <ambientLight intensity={0.75} />
            <hemisphereLight args={['#ffffff', '#a8a29e', 0.6]} />
            <directionalLight position={[8, 14, 10]} intensity={1.3} />
            {modus === 'grill' && <Grill beat={beat} tid={tid} />}
            {modus === 'ku' && <Beitet beat={beat} />}
            {modus === 'kantine' && <Stasjoner beat={beat} />}
            {modus === 'bord' && <Middag beat={beat} />}
        </>
    );
}

const OVERSKRIFT: Record<Modus, (string | null)[]> = {
    grill: ['Grilling i friminuttet', 'Pølser til alle', null, 'Ikke smaken, men troen'],
    ku: [
        'Kua er hellig i hinduismen',
        null,
        null,
        'Ahimsa: ikke skade levende vesener',
        'Samme tanke: buddhismen og jainismen',
    ],
    kantine: ['Matregler møter du hver dag', 'Kantina', 'Butikken', 'Restauranten'],
    bord: [
        'Middag for tre venner',
        null,
        null,
        'En rett alle kan spise',
        'Spør hva vennen ikke spiser',
    ],
};

export function MatReligionGard({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'grill';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = OVERSKRIFT[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 200, position: [10, 6, 14] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
