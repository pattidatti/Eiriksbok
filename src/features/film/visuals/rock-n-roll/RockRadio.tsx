import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { FARGE, damp, useBeatTid, v } from './felles';
import { RockKort, RockOverskrift } from './RockOverskrift';

/**
 * Radioen og byen, i 3D.
 *
 * «radio»: en radio fra 1950-tallet. Nålen går til kanal 1 (rhythm and blues, oransje ringer)
 * og kanal 2 (country, grønnblå ringer), og til slutt står de to kanalene side om side.
 * «grense»: en by delt i to av en mur (Jim Crow-lovene). Skoler, busser, sykehus, kinoer og
 * parker på hver side, egen hitliste, og til slutt radiobølger som går over muren.
 * «blanding»: bølgene fra begge sider møtes over muren og blir én farge (rock'n'roll).
 * «kafe»: en kafé med jukeboks der en ny ungdomskultur danser. TV, radio, mikrofon og
 * plater dukker opp, og foreldrene står i døra.
 */

type Modus = 'radio' | 'grense' | 'blanding' | 'kafe';

interface Kamera {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kamera(modus: Modus, beat: number, t: number): Kamera {
    const s = Math.min(t, 8);
    if (modus === 'radio') {
        switch (beat) {
            case 0:
                return { pos: v(0.4, 1.9, 7.2 - s * 0.15), se: v(0, 1.0, 0) };
            case 1:
                return { pos: v(-1.2, 1.6, 5.4), se: v(-0.5, 1.1, 0) };
            case 2:
                return { pos: v(1.2, 1.6, 5.4), se: v(0.5, 1.1, 0) };
            default:
                return { pos: v(0, 2.0, 8.2), se: v(0, 1.2, 0) };
        }
    }
    if (modus === 'grense') {
        switch (beat) {
            case 0:
                return { pos: v(0, 17 - s * 0.2, 24), se: v(0, 0, 0) };
            case 1:
                return { pos: v(7, 5, 15), se: v(0, 1.5, 4) };
            case 2:
                return { pos: v(-17, 11, 12), se: v(-5, 0.5, -1) };
            case 3:
                return { pos: v(-11, 4.5, 14), se: v(-5.5, 1.5, 4) };
            default:
                return { pos: v(0, 10, 23), se: v(0, 3.5, 5) };
        }
    }
    if (modus === 'blanding') {
        switch (beat) {
            case 0:
                return { pos: v(0, 9, 22), se: v(0, 3.5, 7) };
            case 1:
                return { pos: v(0, 7, 22), se: v(0, 3.5, 7) };
            case 2:
                return { pos: v(6, 8, 22), se: v(3, 3, 6) };
            default:
                return { pos: v(0, 12, 25), se: v(0, 3.5, 4) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0, 3.4, 9.5), se: v(0, 1.2, 0) };
        case 1:
            return { pos: v(1.5, 2.8, 7.5), se: v(0, 1.1, 0) };
        case 2:
            return { pos: v(-2.2, 2.6, 5.5), se: v(-2.6, 1.4, -2.5) };
        case 3:
            return { pos: v(-0.6, 2.8, 6.2), se: v(-2.2, 1.3, -2.4) };
        default:
            return { pos: v(3.2, 3, 8.5), se: v(-1.5, 1.2, 0) };
    }
}

function Kamerastyring({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const klokke = useBeatTid(beat);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        const t = klokke(dt);
        const mal = kamera(modus, beat, t);
        if (forste.current) {
            camera.position.copy(mal.pos);
            se.current.copy(mal.se);
            forste.current = false;
        } else {
            camera.position.x = damp(camera.position.x, mal.pos.x, 1.5, dt);
            camera.position.y = damp(camera.position.y, mal.pos.y, 1.5, dt);
            camera.position.z = damp(camera.position.z, mal.pos.z, 1.5, dt);
            se.current.x = damp(se.current.x, mal.se.x, 1.5, dt);
            se.current.y = damp(se.current.y, mal.se.y, 1.5, dt);
            se.current.z = damp(se.current.z, mal.se.z, 1.5, dt);
        }
        camera.lookAt(se.current);
    });
    return null;
}

/** Merkelapp over 3D. Rendres betinget (guiden §3c punkt 21). */
function Lapp({ pos, children }: { pos: [number, number, number]; children: ReactNode }) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div className="pointer-events-none" style={{ whiteSpace: 'nowrap' }}>
                {children}
            </div>
        </Html>
    );
}

function Chip({ tekst, farge }: { tekst: string; farge: string }) {
    return (
        <div className="px-4 py-1.5 rounded-xl shadow-lg font-display font-black text-2xl" style={{ background: farge, color: '#fff' }}>
            {tekst}
        </div>
    );
}

/* ----------------------------------------------------------------- Lydringer */

/**
 * Ringer som vokser fram én etter én når de monteres, og blir stående (ikke i loop, så
 * skjermbildet er likt hver gang, guiden §3c punkt 49).
 */
function Ringer({
    pos,
    farge,
    antall = 3,
    start = 0.4,
    avstand = 0.5,
    retning = 'fram',
    playing,
}: {
    pos: [number, number, number];
    farge: string;
    antall?: number;
    start?: number;
    avstand?: number;
    retning?: 'fram' | 'opp';
    playing: boolean;
}) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    useFrame((_, raw) => {
        tid.current += playing ? Math.min(raw, 0.05) : 0.05;
        refs.current.forEach((m, i) => {
            if (!m) return;
            const k = THREE.MathUtils.clamp((tid.current - 0.3 - i * 0.35) / 0.6, 0, 1);
            const r = start + i * avstand;
            m.scale.setScalar(r * (0.6 + 0.4 * k));
            (m.material as THREE.MeshBasicMaterial).opacity = k * (0.95 - i * 0.12);
        });
    });
    return (
        <group position={pos} rotation={retning === 'opp' ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
            {Array.from({ length: antall }, (_, i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                    position={retning === 'opp' ? [0, 0, -i * 0.7] : [0, 0, i * 0.12]}
                >
                    <torusGeometry args={[1, retning === 'opp' ? 0.06 : 0.05, 8, 48]} />
                    <meshBasicMaterial color={farge} transparent opacity={0} />
                </mesh>
            ))}
        </group>
    );
}

/* ----------------------------------------------------------------- Radioen */

function Radio({ beat, playing }: { beat: number; playing: boolean }) {
    const nal = useRef<THREE.Mesh>(null);
    const lampe = useRef<THREE.MeshBasicMaterial>(null);
    const [start] = useState(0.7);
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0.05;
        const mal = beat === 1 ? 0.25 : beat === 2 ? 1.15 : 0.7;
        if (nal.current) nal.current.position.x = damp(nal.current.position.x, mal, 3, dt);
        if (lampe.current) lampe.current.color.set(beat >= 1 ? '#fde047' : '#57534e');
    });
    return (
        <group>
            {/* Bordet og veggen. */}
            <mesh position={[0, -0.15, 0.2]}>
                <boxGeometry args={[7, 0.3, 3]} />
                <meshStandardMaterial color="#8b5a2b" />
            </mesh>
            <mesh position={[0, 2, -1.6]}>
                <planeGeometry args={[30, 10]} />
                <meshStandardMaterial color="#efe1c6" />
            </mesh>
            {/* Kassa. */}
            <mesh position={[0, 0.95, 0]}>
                <boxGeometry args={[3.2, 1.9, 1.3]} />
                <meshStandardMaterial color="#7c4a24" />
            </mesh>
            <mesh position={[0, 0.95, 0.66]}>
                <boxGeometry args={[2.9, 1.6, 0.04]} />
                <meshStandardMaterial color="#f5e6c4" />
            </mesh>
            {/* Høyttaleren. */}
            <mesh position={[-0.75, 0.95, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.6, 0.6, 0.04, 40]} />
                <meshStandardMaterial color="#6b4423" />
            </mesh>
            {[-0.3, -0.1, 0.1, 0.3].map((y) => (
                <mesh key={y} position={[-0.75, 0.95 + y, 0.73]}>
                    <boxGeometry args={[1.0, 0.04, 0.02]} />
                    <meshStandardMaterial color="#d6b98c" />
                </mesh>
            ))}
            {/* Skala med to kanaler og nålen. */}
            <mesh position={[0.7, 1.35, 0.7]}>
                <boxGeometry args={[1.25, 0.38, 0.03]} />
                <meshStandardMaterial color="#fffbeb" />
            </mesh>
            <mesh position={[0.25, 1.35, 0.72]}>
                <boxGeometry args={[0.16, 0.3, 0.02]} />
                <meshBasicMaterial color={FARGE.rnb} />
            </mesh>
            <mesh position={[1.15, 1.35, 0.72]}>
                <boxGeometry args={[0.16, 0.3, 0.02]} />
                <meshBasicMaterial color={FARGE.country} />
            </mesh>
            <mesh ref={nal} position={[start, 1.35, 0.75]}>
                <boxGeometry args={[0.04, 0.42, 0.02]} />
                <meshBasicMaterial color="#b91c1c" />
            </mesh>
            {/* Knapper og lampe. */}
            {[0.35, 1.05].map((x) => (
                <mesh key={x} position={[x, 0.6, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.16, 0.16, 0.12, 24]} />
                    <meshStandardMaterial color="#3f2a1d" />
                </mesh>
            ))}
            <mesh position={[0.7, 0.95, 0.72]}>
                <sphereGeometry args={[0.07, 16, 12]} />
                <meshBasicMaterial ref={lampe} color="#57534e" />
            </mesh>
            {/* Ringene fra høyttaleren. */}
            {beat === 1 && <Ringer key="r1" pos={[-0.75, 0.95, 0.9]} farge={FARGE.rnb} start={0.75} avstand={0.35} playing={playing} />}
            {beat === 2 && <Ringer key="r2" pos={[-0.75, 0.95, 0.9]} farge={FARGE.country} start={0.75} avstand={0.35} playing={playing} />}
            {beat >= 3 && (
                <>
                    <Ringer key="r3a" pos={[-3.3, 1.2, 0.4]} farge={FARGE.rnb} start={0.35} avstand={0.3} playing={playing} />
                    <Ringer key="r3b" pos={[3.3, 1.2, 0.4]} farge={FARGE.country} start={0.35} avstand={0.3} playing={playing} />
                </>
            )}
        </group>
    );
}

/* ----------------------------------------------------------------- Byen */

type Bygg = 'skole' | 'sykehus' | 'kino' | 'buss' | 'park' | 'restaurant';

const BYGG: { type: Bygg; x: number; z: number }[] = [
    { type: 'skole', x: 6.5, z: -7 },
    { type: 'sykehus', x: 11, z: -3 },
    { type: 'kino', x: 6, z: -1.5 },
    { type: 'buss', x: 3, z: 2 },
    { type: 'park', x: 10.5, z: 3 },
    { type: 'restaurant', x: 6.5, z: 5 },
];

const BYGG_NAVN: Record<Bygg, string> = {
    skole: 'Skoler',
    sykehus: 'Sykehus',
    kino: 'Kinoer',
    buss: 'Busser og tog',
    park: 'Parker',
    restaurant: 'Restauranter',
};

function Bygning({ type }: { type: Bygg }) {
    switch (type) {
        case 'skole':
            return (
                <group>
                    <mesh position={[0, 1.1, 0]}>
                        <boxGeometry args={[4, 2.2, 2.4]} />
                        <meshStandardMaterial color="#d9a477" />
                    </mesh>
                    <mesh position={[0, 2.5, 0]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 1]}>
                        <boxGeometry args={[1.2, 1.2, 2.5]} />
                        <meshStandardMaterial color="#7f1d1d" />
                    </mesh>
                    <mesh position={[0, 3.6, 0]}>
                        <boxGeometry args={[0.5, 0.8, 0.5]} />
                        <meshStandardMaterial color="#fef3c7" />
                    </mesh>
                </group>
            );
        case 'sykehus':
            return (
                <mesh position={[0, 1.6, 0]}>
                    <boxGeometry args={[3, 3.2, 2.6]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
            );
        case 'kino':
            return (
                <group>
                    <mesh position={[0, 1.2, 0]}>
                        <boxGeometry args={[3.4, 2.4, 2.4]} />
                        <meshStandardMaterial color="#9f1239" />
                    </mesh>
                    <mesh position={[0, 1.9, 1.3]}>
                        <boxGeometry args={[3, 0.6, 0.3]} />
                        <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={0.3} />
                    </mesh>
                </group>
            );
        case 'buss':
            return (
                <group rotation={[0, Math.PI / 2, 0]}>
                    <mesh position={[0, 0.75, 0]}>
                        <boxGeometry args={[3.2, 1.1, 1.2]} />
                        <meshStandardMaterial color="#facc15" />
                    </mesh>
                    <mesh position={[0, 1.05, 0]}>
                        <boxGeometry args={[2.9, 0.35, 1.22]} />
                        <meshStandardMaterial color="#1e293b" />
                    </mesh>
                    {[-1, 1].map((x) => (
                        <mesh key={x} position={[x, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
                            <cylinderGeometry args={[0.25, 0.25, 1.3, 16]} />
                            <meshStandardMaterial color="#111827" />
                        </mesh>
                    ))}
                </group>
            );
        case 'park':
            return (
                <group>
                    {[
                        [-0.9, 0],
                        [0.9, 0.4],
                    ].map(([x, z]) => (
                        <group key={x} position={[x, 0, z]}>
                            <mesh position={[0, 0.6, 0]}>
                                <cylinderGeometry args={[0.15, 0.2, 1.2, 10]} />
                                <meshStandardMaterial color="#78350f" />
                            </mesh>
                            <mesh position={[0, 1.7, 0]}>
                                <sphereGeometry args={[0.9, 24, 16]} />
                                <meshStandardMaterial color="#15803d" />
                            </mesh>
                        </group>
                    ))}
                </group>
            );
        default:
            return (
                <group>
                    <mesh position={[0, 0.8, 0]}>
                        <boxGeometry args={[2.8, 1.6, 2]} />
                        <meshStandardMaterial color="#fca5a5" />
                    </mesh>
                    <mesh position={[0, 1.7, 1.05]}>
                        <boxGeometry args={[2.9, 0.25, 0.5]} />
                        <meshStandardMaterial color="#dc2626" />
                    </mesh>
                </group>
            );
    }
}

/** Huset med radioantenne nærmest kameraet, ett på hver side. */
function RadioHus({ x }: { x: number }) {
    return (
        <group position={[x, 0, 9]}>
            <mesh position={[0, 0.9, 0]}>
                <boxGeometry args={[2.4, 1.8, 2]} />
                <meshStandardMaterial color="#e7e5e4" />
            </mesh>
            <mesh position={[0, 2.1, 0]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[1.25, 1.25, 2.1]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            <mesh position={[0, 3.6, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 2, 8]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[0, 4.6, 0]}>
                <sphereGeometry args={[0.15, 16, 12]} />
                <meshBasicMaterial color={x < 0 ? FARGE.rnb : FARGE.country} />
            </mesh>
        </group>
    );
}

function Byen({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const visHitliste = modus === 'grense' && beat >= 3;
    const bolger = (modus === 'grense' && beat >= 4) || (modus === 'blanding' && beat === 0);
    const blandet = modus === 'blanding' && beat >= 1;
    const spredt = modus === 'blanding' && beat >= 2;
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[60, 40]} />
                <meshStandardMaterial color="#cdd6a8" />
            </mesh>
            {/* Muren. */}
            <mesh position={[0, 0.8, 0]}>
                <boxGeometry args={[0.4, 1.6, 26]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            {/* Samme bygg på begge sider. */}
            {[-1, 1].map((side) =>
                BYGG.map((b) => (
                    <group key={`${side}-${b.type}`} position={[side * b.x, 0, b.z]}>
                        <Bygning type={b.type} />
                    </group>
                ))
            )}
            <RadioHus x={-3.5} />
            <RadioHus x={3.5} />
            {visHitliste && (
                <group position={[-6.5, 0, 9.5]}>
                    {[-1.2, 1.2].map((x) => (
                        <mesh key={x} position={[x, 0.9, 0]}>
                            <boxGeometry args={[0.12, 1.8, 0.12]} />
                            <meshStandardMaterial color="#44403c" />
                        </mesh>
                    ))}
                    <mesh position={[0, 2.1, 0]}>
                        <boxGeometry args={[3, 1.4, 0.12]} />
                        <meshStandardMaterial color={FARGE.rnb} />
                    </mesh>
                </group>
            )}
            {bolger && (
                <>
                    <Ringer key="bv" pos={[-3.5, 4.8, 9]} farge={FARGE.rnb} antall={4} start={1} avstand={1.3} retning="opp" playing={playing} />
                    <Ringer key="bh" pos={[3.5, 4.8, 9]} farge={FARGE.country} antall={4} start={1} avstand={1.3} retning="opp" playing={playing} />
                </>
            )}
            {blandet && (
                <Ringer
                    key={spredt ? 'spredt' : 'mot'}
                    pos={spredt ? [4, 4.2, 7] : [0, 4.2, 8]}
                    farge={FARGE.rock}
                    antall={4}
                    start={1.2}
                    avstand={1.4}
                    retning="opp"
                    playing={playing}
                />
            )}
            {/* Merkelapper. */}
            {modus === 'grense' && beat === 1 && (
                <Lapp pos={[0, 2.4, 6]}>
                    <RockKort tittel="Jim Crow-lovene" tekst="svarte og hvite holdes atskilt" farge={FARGE.fare} />
                </Lapp>
            )}
            {modus === 'grense' && beat === 2 &&
                BYGG.map((b) => (
                    <Lapp key={b.type} pos={[-b.x, b.type === 'sykehus' ? 3.6 : 3, b.z]}>
                        <Chip tekst={BYGG_NAVN[b.type]} farge="#334155" />
                    </Lapp>
                ))}
            {visHitliste && beat === 3 && (
                <Lapp pos={[-6.5, 3.5, 9.5]}>
                    <RockKort tittel="Egen hitliste" tekst="for svarte artister" farge={FARGE.rnb} />
                </Lapp>
            )}
        </group>
    );
}

/* ----------------------------------------------------------------- Kafeen */

function Figur({
    pos,
    farge,
    hud,
    danser,
    hoyde = 1,
    playing,
    fase = 0,
}: {
    pos: [number, number, number];
    farge: string;
    hud: string;
    danser: boolean;
    hoyde?: number;
    playing: boolean;
    fase?: number;
}) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(fase);
    useFrame((_, raw) => {
        tid.current += playing ? Math.min(raw, 0.05) : 0;
        if (!ref.current) return;
        ref.current.position.y = danser ? Math.abs(Math.sin(tid.current * 3.2)) * 0.14 : 0;
        ref.current.rotation.z = danser ? Math.sin(tid.current * 3.2) * 0.08 : 0;
    });
    return (
        <group position={pos}>
            <group ref={ref} scale={hoyde}>
                <mesh position={[0, 1.1, 0]}>
                    <cylinderGeometry args={[0.22, 0.28, 0.8, 20]} />
                    <meshStandardMaterial color={farge} />
                </mesh>
                <mesh position={[0, 1.72, 0]}>
                    <sphereGeometry args={[0.2, 32, 24]} />
                    <meshStandardMaterial color={hud} />
                </mesh>
                {[-0.1, 0.1].map((x) => (
                    <mesh key={x} position={[x, 0.36, 0]}>
                        <boxGeometry args={[0.14, 0.72, 0.16]} />
                        <meshStandardMaterial color="#1e3a8a" />
                    </mesh>
                ))}
                {[-0.32, 0.32].map((x) => (
                    <mesh key={x} position={[x, 1.2, 0]} rotation={[0, 0, danser ? (x < 0 ? 2.3 : -2.3) : 0]}>
                        <boxGeometry args={[0.1, 0.6, 0.12]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

const FLISER = (() => {
    const lys: [number, number][] = [];
    const mork: [number, number][] = [];
    for (let i = -5; i < 5; i++)
        for (let j = -4; j < 4; j++) ((i + j) % 2 === 0 ? lys : mork).push([i + 0.5, j + 0.5]);
    return { lys, mork };
})();

function Fliser({ liste, farge }: { liste: [number, number][]; farge: string }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useFrame(() => {
        const m = ref.current;
        if (!m || m.userData.ferdig) return;
        const o = new THREE.Object3D();
        liste.forEach(([x, z], i) => {
            o.position.set(x, 0.001, z);
            o.rotation.set(-Math.PI / 2, 0, 0);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
        m.userData.ferdig = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, liste.length]} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshStandardMaterial color={farge} />
        </instancedMesh>
    );
}

function Kafe({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <group>
            <Fliser liste={FLISER.lys} farge="#f8fafc" />
            <Fliser liste={FLISER.mork} farge="#334155" />
            <mesh position={[0, 2.5, -4]}>
                <planeGeometry args={[14, 5]} />
                <meshStandardMaterial color="#fde2e4" />
            </mesh>
            <mesh position={[-5, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[8, 5]} />
                <meshStandardMaterial color="#fbcfe8" />
            </mesh>
            {/* Disken langs bakveggen. */}
            <mesh position={[-2.4, 0.55, -3.2]}>
                <boxGeometry args={[4.6, 1.1, 0.9]} />
                <meshStandardMaterial color="#e11d48" />
            </mesh>
            <mesh position={[-2.4, 1.13, -3.2]}>
                <boxGeometry args={[4.8, 0.08, 1.0]} />
                <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            {[-4, -2.8, -1.6, -0.4].map((x) => (
                <group key={x} position={[x, 0, -2.3]}>
                    <mesh position={[0, 0.4, 0]}>
                        <cylinderGeometry args={[0.05, 0.05, 0.8, 8]} />
                        <meshStandardMaterial color="#94a3b8" />
                    </mesh>
                    <mesh position={[0, 0.82, 0]}>
                        <cylinderGeometry args={[0.28, 0.28, 0.12, 20]} />
                        <meshStandardMaterial color="#dc2626" />
                    </mesh>
                </group>
            ))}
            {/* Jukeboksen. */}
            <group position={[3.4, 0, -3.1]}>
                <mesh position={[0, 0.95, 0]}>
                    <boxGeometry args={[1.5, 1.9, 0.9]} />
                    <meshStandardMaterial color="#7c2d12" />
                </mesh>
                <mesh position={[0, 1.9, 0]} scale={[0.75, 0.55, 0.45]}>
                    <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.25} />
                </mesh>
                {[
                    ['#ef4444', 1.4],
                    ['#22c55e', 1.0],
                    ['#3b82f6', 0.6],
                ].map(([f, y]) => (
                    <mesh key={String(y)} position={[0, Number(y), 0.46]}>
                        <boxGeometry args={[1.2, 0.14, 0.02]} />
                        <meshBasicMaterial color={String(f)} />
                    </mesh>
                ))}
            </group>
            {/* Penger på disken. */}
            {beat === 0 &&
                [0, 1, 2, 3, 4].map((i) => (
                    <mesh key={i} position={[-1.2, 1.2 + i * 0.07, -3.1]}>
                        <cylinderGeometry args={[0.2, 0.2, 0.06, 24]} />
                        <meshStandardMaterial color="#eab308" metalness={0.3} roughness={0.4} />
                    </mesh>
                ))}
            {/* Ungdommene. */}
            {beat >= 1 && (
                <>
                    <Figur pos={[-0.8, 0, 0.6]} farge="#2563eb" hud="#f1c9a5" danser playing={playing} />
                    <Figur pos={[0.4, 0, 0.2]} farge="#f472b6" hud="#8d5524" danser playing={playing} fase={0.9} />
                    <Figur pos={[1.5, 0, 0.9]} farge="#16a34a" hud="#c68642" danser playing={playing} fase={1.7} />
                    <Figur pos={[-0.1, 0, 1.8]} farge="#f59e0b" hud="#f1c9a5" danser playing={playing} fase={2.4} />
                </>
            )}
            {/* TV og kinolerret. */}
            {beat >= 2 && (
                <group position={[-3.6, 1.17, -3.2]}>
                    <mesh position={[0, 0.4, 0]}>
                        <boxGeometry args={[0.9, 0.8, 0.6]} />
                        <meshStandardMaterial color="#57534e" />
                    </mesh>
                    <mesh position={[0, 0.42, 0.31]}>
                        <planeGeometry args={[0.66, 0.5]} />
                        <meshBasicMaterial color="#cbd5e1" />
                    </mesh>
                </group>
            )}
            {beat >= 2 && (
                <mesh position={[-2, 3.4, -3.95]}>
                    <planeGeometry args={[3, 1.5]} />
                    <meshBasicMaterial color="#e0f2fe" />
                </mesh>
            )}
            {/* Radio, mikrofon og platespiller. */}
            {beat >= 3 && (
                <>
                    <mesh position={[-2.4, 1.42, -3.2]}>
                        <boxGeometry args={[0.7, 0.5, 0.4]} />
                        <meshStandardMaterial color="#92400e" />
                    </mesh>
                    <group position={[-1.2, 1.17, -3.15]}>
                        <mesh position={[0, 0.1, 0]}>
                            <boxGeometry args={[0.8, 0.2, 0.6]} />
                            <meshStandardMaterial color="#1f2937" />
                        </mesh>
                        <mesh position={[0, 0.22, 0]}>
                            <cylinderGeometry args={[0.27, 0.27, 0.03, 32]} />
                            <meshStandardMaterial color="#0f172a" />
                        </mesh>
                    </group>
                    <group position={[1.6, 0, -1.6]}>
                        <mesh position={[0, 0.8, 0]}>
                            <cylinderGeometry args={[0.03, 0.03, 1.6, 8]} />
                            <meshStandardMaterial color="#94a3b8" />
                        </mesh>
                        <mesh position={[0, 1.7, 0]}>
                            <capsuleGeometry args={[0.09, 0.18, 8, 16]} />
                            <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
                        </mesh>
                    </group>
                </>
            )}
            {/* Foreldrene i døra. */}
            {beat >= 4 && (
                <>
                    <mesh position={[-4.95, 1.2, 2.2]} rotation={[0, Math.PI / 2, 0]}>
                        <planeGeometry args={[2.2, 2.4]} />
                        <meshStandardMaterial color="#78350f" />
                    </mesh>
                    <Figur pos={[-4.3, 0, 1.7]} farge="#64748b" hud="#e0ac69" danser={false} hoyde={1.12} playing={playing} />
                    <Figur pos={[-4.3, 0, 2.7]} farge="#475569" hud="#f1c9a5" danser={false} hoyde={1.12} playing={playing} />
                </>
            )}
            {/* Merkelapper. */}
            {beat === 0 && (
                <Lapp pos={[-1.2, 2.1, -3.1]}>
                    <RockKort tittel="Penger" tekst="gode år for økonomien" farge="#ca8a04" />
                </Lapp>
            )}
            {beat === 1 && (
                <Lapp pos={[0.3, 2.8, 0.8]}>
                    <RockKort tittel="Ny ungdomskultur" tekst="tenåringene får sin egen musikk" farge={FARGE.rock} />
                </Lapp>
            )}
            {beat === 2 && (
                <>
                    <Lapp pos={[-3.6, 2.45, -3.2]}>
                        <Chip tekst="TV" farge="#334155" />
                    </Lapp>
                    <Lapp pos={[-1.1, 3.4, -3.9]}>
                        <Chip tekst="film" farge="#334155" />
                    </Lapp>
                </>
            )}
            {beat === 3 && (
                <>
                    <Lapp pos={[-2.6, 2.5, -3.2]}>
                        <Chip tekst="radio" farge="#92400e" />
                    </Lapp>
                    <Lapp pos={[-0.9, 1.3, -2.2]}>
                        <Chip tekst="plateselskaper og discjockeyer" farge="#1f2937" />
                    </Lapp>
                    <Lapp pos={[1.6, 2.3, -1.6]}>
                        <Chip tekst="elektrisk mikrofon" farge="#475569" />
                    </Lapp>
                </>
            )}
            {beat === 4 && (
                <Lapp pos={[-4.3, 0.55, 2.2]}>
                    <RockKort tittel="Mange foreldre" tekst="likte ikke musikken" farge={FARGE.dempet} />
                </Lapp>
            )}
        </group>
    );
}

/* ----------------------------------------------------------------- Hele visualen */

function bakgrunn(modus: Modus) {
    if (modus === 'radio') return '#efe1c6';
    if (modus === 'kafe') return '#fde2e4';
    return '#cfe3f1';
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const farge = bakgrunn(modus);
    return (
        <>
            <color attach="background" args={[farge]} />
            <fog attach="fog" args={[farge, 40, 110]} />
            <hemisphereLight args={['#fffaf0', '#8b7d6b', 1.5]} />
            <directionalLight position={[6, 12, 8]} intensity={1.1} />
            <Kamerastyring modus={modus} beat={beat} playing={playing} />
            {modus === 'radio' && <Radio beat={beat} playing={playing} />}
            {(modus === 'grense' || modus === 'blanding') && <Byen modus={modus} beat={beat} playing={playing} />}
            {modus === 'kafe' && <Kafe beat={beat} playing={playing} />}
            {modus === 'radio' && beat === 1 && (
                <Lapp pos={[-2.9, 2.35, 0]}>
                    <RockKort tittel="Kanal 1" tekst="tunge trommer og piano" farge={FARGE.rnb} />
                </Lapp>
            )}
            {modus === 'radio' && beat === 2 && (
                <Lapp pos={[2.9, 2.35, 0]}>
                    <RockKort tittel="Kanal 2" tekst="sang, fele og gitar" farge={FARGE.country} />
                </Lapp>
            )}
            {modus === 'radio' && beat >= 3 && (
                <>
                    <Lapp pos={[-3.3, 2.75, 0.4]}>
                        <RockKort tittel="Rhythm and blues" tekst="laget av svarte amerikanere" farge={FARGE.rnb} />
                    </Lapp>
                    <Lapp pos={[3.3, 2.75, 0.4]}>
                        <RockKort tittel="Country" tekst="mest laget av hvite" farge={FARGE.country} />
                    </Lapp>
                </>
            )}
            {modus === 'blanding' && beat >= 3 && (
                <Lapp pos={[6, 1.2, 9]}>
                    <RockKort tittel="Nytt publikum" tekst="hvite tenåringer" farge={FARGE.rock} />
                </Lapp>
            )}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    radio: ['Tidlig på 1950-tallet', 'Kanal 1', 'Kanal 2', 'To verdener'],
    grense: ['Hver for seg', 'Sørstatene: Jim Crow-lovene', 'Atskilt nesten overalt', 'Musikken også', 'Radioen kjente ingen grense'],
    blanding: ['Kanalene møtes', 'En blanding', 'Nytt navn for å selge', 'Samme musikk, nytt navn'],
    kafe: ['Hvorfor akkurat da?', 'Gode år', 'Unge idoler å selge', 'Ny teknologi sprer musikken', 'Foreldrene'],
};

export function RockRadio({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'radio';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const liste = OVERSKRIFT[modus];
    return (
        <div className="absolute inset-0">
            <Canvas resize={{ offsetSize: true }} dpr={dpr} camera={{ fov: 45, near: 0.1, far: 200, position: [0, 3, 10] }}>
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            {modus === 'blanding' && beat === 1 && (
                <div className="absolute inset-x-0 flex justify-center" style={{ bottom: '6%' }}>
                    <RockKort tittel="Rock'n'roll" tekst="country + rhythm and blues" farge={FARGE.rock} stor />
                </div>
            )}
            {modus === 'blanding' && beat === 2 && (
                <div className="absolute inset-x-0 flex justify-center" style={{ bottom: '6%' }}>
                    <div className="px-5 py-3 rounded-2xl shadow-xl text-center" style={{ background: '#fff', border: `4px solid ${FARGE.rock}` }}>
                        <div className="text-xl font-bold" style={{ color: '#475569' }}>
                            samme musikk, nytt navn:
                        </div>
                        <div className="font-display font-black text-3xl">
                            <span style={{ color: FARGE.rnb }}>rhythm and blues</span>
                            <span style={{ color: '#475569' }}>{' '}blir{' '}</span>
                            <span style={{ color: FARGE.rock }}>rock'n'roll</span>
                        </div>
                    </div>
                </div>
            )}
            <RockOverskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
