import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { damp, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Landskapet i 3D, filmens bærende scener.
 * «slag»: Solferino 1859 etter slaget. Kirka med de sårede, Henry Dunant som henter vann.
 * «leir»: jus in bello. En hærleir og en landsby: soldater kan angripes, sivile skal ikke være mål.
 * «dobbel»: læren om dobbel virkning. Målet er hærleiren, men husene like ved ligger innenfor.
 * «telt»: Genève 1864. Et Røde Kors-telt der sårede fra begge sider får hjelp.
 */

type Modus = 'slag' | 'leir' | 'dobbel' | 'telt';

const BLA = '#1d4ed8';
const GRONN = '#15803d';
const ORANSJE = '#c2410c';
const SIVILE = ['#a21caf', '#0e7490', '#ca8a04', '#be123c', '#4d7c0f'];

const KIRKE = v(5, 0, -6);
const BRONN = v(-1.5, 0, -3.5);
const DUNANT_START = v(-12, 0, 3);
const DUNANT_SLUTT = v(2.2, 0, -3.2);

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'slag') {
        switch (beat) {
            case 0:
                return { pos: v(-14 + rolig(t) * 0.4, 9, 26), se: v(0, 2, -10) };
            case 1:
                return { pos: v(-4, 4.5, 9), se: v(3, 1, -5) };
            case 2:
                return { pos: v(-10, 4, 12), se: v(-2, 1, -1) };
            default:
                return { pos: v(-2, 3.4, 5), se: v(3.5, 0.8, -4.5) };
        }
    }
    if (modus === 'leir') {
        switch (beat) {
            case 0:
                return { pos: v(0, 16, 26), se: v(0, 0, 0) };
            case 1:
                return { pos: v(0, 24, 18), se: v(0, 0, 0) };
            case 2:
                return { pos: v(-8, 14, 14), se: v(-8, 0, 0) };
            case 3:
                return { pos: v(4 + rolig(t) * 0.3, 18, 24), se: v(0, 0, 0) };
            default:
                return { pos: v(1, 6, 15), se: v(-1, 0.6, 6.5) };
        }
    }
    if (modus === 'dobbel') {
        switch (beat) {
            case 0:
                return { pos: v(0.5, 22, 15), se: v(0.5, 0, 0) };
            case 1:
                return { pos: v(0.5, 26, 10), se: v(0.5, 0, 0) };
            case 2:
                return { pos: v(0.5, 26, 10), se: v(0.5, 0, 0) };
            default:
                return { pos: v(17, 6, 15), se: v(3, 0.5, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0, 12, 24), se: v(0, 1, 0) };
        case 1:
            return { pos: v(0, 7, 17), se: v(0, 1, 0) };
        case 2:
            return { pos: v(7, 5, 15), se: v(0, 1.5, 0) };
        default:
            return { pos: v(0, 15, 20), se: v(0, 0, 0) };
    }
}

function Figur({
    farge,
    hud = '#e0b98a',
    sitter = false,
    bandasje = false,
    hatt = false,
}: {
    farge: string;
    hud?: string;
    sitter?: boolean;
    bandasje?: boolean;
    hatt?: boolean;
}) {
    const y0 = sitter ? -0.45 : 0;
    return (
        <group>
            <mesh position={[0, 0.75 + y0, 0]}>
                <capsuleGeometry args={[0.32, sitter ? 0.5 : 0.8, 6, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.62 + y0 * 1.3, 0]}>
                <sphereGeometry args={[0.26, 32, 24]} />
                <meshStandardMaterial color={hud} />
            </mesh>
            {bandasje && (
                <mesh position={[0, 1.7 + y0 * 1.3, 0]}>
                    <cylinderGeometry args={[0.275, 0.275, 0.12, 24]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
            )}
            {hatt && (
                <group position={[0, 1.86, 0]}>
                    <mesh position={[0, 0.02, 0]}>
                        <cylinderGeometry args={[0.36, 0.36, 0.04, 24]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                    <mesh position={[0, 0.24, 0]}>
                        <cylinderGeometry args={[0.22, 0.22, 0.44, 24]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                </group>
            )}
        </group>
    );
}

function Hus({ farge = '#efe2c4', tak = '#b45309' }: { farge?: string; tak?: string }) {
    return (
        <group>
            <mesh position={[0, 0.9, 0]}>
                <boxGeometry args={[2, 1.8, 1.8]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[1.6, 0.9, 4]} />
                <meshStandardMaterial color={tak} flatShading />
            </mesh>
        </group>
    );
}

function Kirke() {
    return (
        <group>
            <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[5, 3.2, 3]} />
                <meshStandardMaterial color="#eadcc0" />
            </mesh>
            <mesh position={[0, 3.6, 0]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[2.6, 2.6, 3.05]} />
                <meshStandardMaterial color="#9a3412" />
            </mesh>
            <mesh position={[2.9, 3, -0.4]}>
                <boxGeometry args={[1.3, 6, 1.3]} />
                <meshStandardMaterial color="#e2d2b2" />
            </mesh>
            <mesh position={[2.9, 6.5, -0.4]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[1.05, 1.4, 4]} />
                <meshStandardMaterial color="#9a3412" flatShading />
            </mesh>
            <mesh position={[-0.8, 1, 1.51]}>
                <planeGeometry args={[1.1, 2]} />
                <meshStandardMaterial color="#4a3020" />
            </mesh>
        </group>
    );
}

function Telt({ farge = '#f1ead8', skala = 1 }: { farge?: string; skala?: number }) {
    return (
        <group scale={skala}>
            <mesh position={[0, 0.8, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[0.95, 1.6, 4]} />
                <meshStandardMaterial color={farge} flatShading />
            </mesh>
        </group>
    );
}

/** Røde Kors-teltet: vegger, tak og et rødt kors på forsiden. */
function Lasarett() {
    return (
        <group position={[0, 0, -1]}>
            <mesh position={[0, 1.2, 0]}>
                <boxGeometry args={[4.4, 2.4, 3.2]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 3, 0]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[2.3, 2.3, 3.22]} />
                <meshStandardMaterial color="#f1f5f9" />
            </mesh>
            <group position={[0, 1.4, 1.62]}>
                <mesh>
                    <planeGeometry args={[1.5, 0.45]} />
                    <meshStandardMaterial color="#dc2626" />
                </mesh>
                <mesh>
                    <planeGeometry args={[0.45, 1.5]} />
                    <meshStandardMaterial color="#dc2626" />
                </mesh>
            </group>
        </group>
    );
}

function Flagg({ farge, kors = false }: { farge: string; kors?: boolean }) {
    return (
        <group>
            <mesh position={[0, 2, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 4, 8]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            <mesh position={[0.75, 3.5, 0]}>
                <boxGeometry args={[1.5, 1, 0.04]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {kors && (
                <group position={[0.75, 3.5, 0.03]}>
                    <mesh>
                        <boxGeometry args={[0.7, 0.2, 0.02]} />
                        <meshStandardMaterial color="#dc2626" />
                    </mesh>
                    <mesh>
                        <boxGeometry args={[0.2, 0.7, 0.02]} />
                        <meshStandardMaterial color="#dc2626" />
                    </mesh>
                </group>
            )}
        </group>
    );
}

function Kanon() {
    return (
        <group>
            <mesh position={[0, 0.7, 0]} rotation={[0, 0, Math.PI / 2 - 0.2]}>
                <cylinderGeometry args={[0.22, 0.3, 2.4, 16]} />
                <meshStandardMaterial color="#374151" />
            </mesh>
            {[-0.5, 0.5].map((z) => (
                <mesh key={z} position={[-0.2, 0.5, z]}>
                    <torusGeometry args={[0.45, 0.08, 8, 20]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
            ))}
        </group>
    );
}

/** Flat ring som ligger på bakken. */
function Ring({
    r,
    farge,
    pos,
    refFn,
    tykk = 0.35,
}: {
    r: number;
    farge: string;
    pos: [number, number, number];
    refFn: (m: THREE.Mesh | null) => void;
    tykk?: number;
}) {
    return (
        <mesh ref={refFn} position={pos} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r - tykk, r, 64]} />
            <meshStandardMaterial color={farge} transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>
    );
}

function Skive({
    r,
    farge,
    pos,
    refFn,
}: {
    r: number;
    farge: string;
    pos: [number, number, number];
    refFn: (m: THREE.Mesh | null) => void;
}) {
    return (
        <mesh ref={refFn} position={pos} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[r, 64]} />
            <meshStandardMaterial
                color={farge}
                transparent
                opacity={0}
                depthWrite={false}
                side={THREE.DoubleSide}
            />
        </mesh>
    );
}

/** Hærleir: telt i rader, flagg, kanoner og soldater. */
function Leir({
    x,
    z,
    farge,
    soldater = 3,
}: {
    x: number;
    z: number;
    farge: string;
    soldater?: number;
}) {
    return (
        <group position={[x, 0, z]}>
            {[-2.2, 0, 2.2].flatMap((tx) =>
                [-1.6, 1.6].map((tz) => (
                    <group key={`${tx}-${tz}`} position={[tx, 0, tz]}>
                        <Telt farge="#e7dcc0" />
                    </group>
                ))
            )}
            <group position={[0, 0, -3.4]}>
                <Flagg farge={farge} />
            </group>
            <group position={[3.6, 0, 0]}>
                <Kanon />
            </group>
            {Array.from({ length: soldater }, (_, i) => (
                <group key={i} position={[-3.6, 0, -1.4 + i * 1.4]}>
                    <Figur farge={farge} />
                </group>
            ))}
        </group>
    );
}

function Landsby({ x, z, figurer = true }: { x: number; z: number; figurer?: boolean }) {
    const hus: [number, number, number][] = [
        [-2.4, -2.2, 0.2],
        [1.2, -2.6, -0.3],
        [3.4, 0.4, 0.5],
        [-2, 1.6, -0.2],
        [0.9, 2.4, 0.1],
    ];
    return (
        <group position={[x, 0, z]}>
            {hus.map(([hx, hz, r], i) => (
                <group key={i} position={[hx, 0, hz]} rotation={[0, r, 0]}>
                    <Hus farge={['#efe2c4', '#f3e7d3', '#e9d6b4'][i % 3]} />
                </group>
            ))}
            {figurer &&
                SIVILE.slice(0, 4).map((f, i) => (
                    <group
                        key={i}
                        position={[-0.6 + (i % 2) * 1.3, 0, -0.4 + Math.floor(i / 2) * 1.3]}
                    >
                        <Figur farge={f} hud={['#e0b98a', '#c68e5f', '#f0c9a0', '#a8754f'][i]} />
                    </group>
                ))}
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const forste = useRef(true);
    const sistBeat = useRef(beat);
    const beatTid = useRef(0);
    const kamSe = useRef(new THREE.Vector3(0, 1, 0));
    const dunant = useRef<THREE.Group>(null);
    const venstre = useRef<THREE.Group>(null);
    const hoyre = useRef<THREE.Group>(null);
    const ringer = useRef<(THREE.Mesh | null)[]>([]);
    const settRing = (i: number) => (m: THREE.Mesh | null) => {
        ringer.current[i] = m;
    };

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

        // Dunant går inn på beat 2 og står ved de sårede på beat 3.
        if (dunant.current) {
            const g = dunant.current;
            if (beat === 2) {
                const f = hopp ? 1 : Math.min(1, t / 3.5);
                g.position.lerpVectors(DUNANT_START, BRONN.clone().add(v(-0.9, 0, 0.6)), f);
            } else {
                g.position.copy(beat >= 3 ? DUNANT_SLUTT : DUNANT_START);
            }
        }

        // Sårede soldater fra begge sider går mot teltet fra beat 1.
        const mal = beat >= 1 ? 1 : 0;
        [venstre.current, hoyre.current].forEach((g, i) => {
            if (!g) return;
            const fra = i === 0 ? -13 : 13;
            const til = i === 0 ? -3.4 : 3.4;
            const x = fra + (til - fra) * mal;
            g.position.x = hopp || beat !== 1 ? x : damp(g.position.x, x, 1.1, dt);
        });

        // Ringer og skiver på bakken: [soldater, sivile, mål, rekkevidde, mål (dobbel)].
        const synlig = [
            modus === 'leir' && beat === 1,
            modus === 'leir' && beat === 1,
            modus === 'leir' && beat === 2,
            modus === 'dobbel' && beat >= 1 && beat <= 2,
            modus === 'dobbel',
        ];
        ringer.current.forEach((r, i) => {
            if (!r) return;
            const m = r.material as THREE.MeshStandardMaterial;
            const topp = i === 3 ? 0.45 : 0.95;
            const mal = synlig[i] ? topp : 0;
            m.opacity = hopp ? mal : damp(m.opacity, mal, 3, dt);
            r.visible = m.opacity > 0.02;
        });

        const kam = kameraFor(modus, beat, t);
        camera.position.lerp(kam.pos, k);
        kamSe.current.lerp(kam.se, k);
        camera.lookAt(kamSe.current);
        forste.current = false;
    });

    const himmel = { slag: '#f0d2ae', leir: '#cfe6f2', dobbel: '#d6e8f0', telt: '#dcefe6' }[modus];
    const bakke = { slag: '#b9a26a', leir: '#a8c07a', dobbel: '#b4c88a', telt: '#9fc07c' }[modus];

    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 40, 110]} />
            <hemisphereLight args={['#ffffff', '#8a7a5a', modus === 'slag' ? 1.3 : 1.6]} />
            <directionalLight
                position={modus === 'slag' ? [-20, 10, 10] : [10, 20, 8]}
                intensity={modus === 'slag' ? 1.6 : 1.4}
                color={modus === 'slag' ? '#ffd2a0' : '#ffffff'}
            />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[160, 160]} />
                <meshStandardMaterial color={bakke} />
            </mesh>

            {modus === 'slag' && (
                <>
                    {/* Åsen med landsbyen og tårnet bak. */}
                    <mesh position={[-4, -2, -26]} scale={[20, 7, 10]}>
                        <sphereGeometry args={[1, 32, 24]} />
                        <meshStandardMaterial color="#a8955f" />
                    </mesh>
                    {[
                        [-10, 3.2, -24],
                        [-6, 4.2, -25],
                        [-1.5, 4.4, -25.5],
                        [3, 3.6, -24],
                    ].map(([x, y, z], i) => (
                        <group key={i} position={[x, y, z]}>
                            <Hus />
                        </group>
                    ))}
                    <mesh position={[-3.8, 8.6, -27]}>
                        <boxGeometry args={[1.6, 7, 1.6]} />
                        <meshStandardMaterial color="#d9c7a2" />
                    </mesh>
                    <group position={[KIRKE.x, 0, KIRKE.z]}>
                        <Kirke />
                    </group>
                    {/* De sårede sitter langs kirkeveggen. */}
                    {[0, 1, 2, 3, 4].map((i) => (
                        <group
                            key={i}
                            position={[KIRKE.x - 2 + i * 1.05, 0, KIRKE.z + 2.1]}
                            rotation={[0, (i % 2) * 0.3 - 0.15, 0]}
                        >
                            <Figur
                                farge={i % 2 ? '#1e3a8a' : '#e5e7eb'}
                                hud={['#e0b98a', '#f0c9a0', '#c68e5f', '#e0b98a', '#f0c9a0'][i]}
                                sitter
                                bandasje
                            />
                        </group>
                    ))}
                    {/* Det som er igjen på slagmarka. */}
                    <group position={[-7, 0, 1]} rotation={[0, 0.7, 0]}>
                        <Kanon />
                    </group>
                    <group position={[-3, 0, 4]} rotation={[0, 0, 1.4]}>
                        <Flagg farge="#e5e7eb" />
                    </group>
                    <group position={[-9, 0, 5]} rotation={[0.2, 0.4, -1.45]}>
                        <Flagg farge="#1e3a8a" />
                    </group>
                    {/* Brønnen. */}
                    <group position={[BRONN.x, 0, BRONN.z]}>
                        <mesh position={[0, 0.45, 0]}>
                            <cylinderGeometry args={[0.7, 0.7, 0.9, 24]} />
                            <meshStandardMaterial color="#a8a29e" />
                        </mesh>
                        <mesh position={[0, 0.91, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                            <circleGeometry args={[0.55, 24]} />
                            <meshStandardMaterial color="#3b82f6" />
                        </mesh>
                    </group>
                    {beat >= 2 && (
                        <group ref={dunant} position={[DUNANT_START.x, 0, DUNANT_START.z]}>
                            <Figur farge="#111827" hud="#f0c9a0" hatt />
                        </group>
                    )}
                </>
            )}

            {modus === 'leir' && (
                <>
                    <Leir x={-8} z={-1} farge={BLA} />
                    <Landsby x={9} z={-1} />
                    <Ring r={6.2} farge="#dc2626" pos={[-8, 0.05, -1]} refFn={settRing(0)} />
                    <Ring r={6.2} farge="#16a34a" pos={[9, 0.05, -1]} refFn={settRing(1)} />
                    <Ring
                        r={2.4}
                        farge="#991b1b"
                        pos={[-4.4, 0.06, -1]}
                        refFn={settRing(2)}
                        tykk={0.3}
                    />
                    {/* Krigsfanger bak et gjerde, med mat. Kommer først når stemmen nevner dem. */}
                    <group position={[-1, 0, 6.5]} visible={beat >= 4}>
                        {[
                            [-1.8, -1.8],
                            [1.8, -1.8],
                            [1.8, 1.8],
                            [-1.8, 1.8],
                        ].map(([x, z], i) => (
                            <mesh key={i} position={[x, 0.6, z]}>
                                <cylinderGeometry args={[0.08, 0.08, 1.2, 8]} />
                                <meshStandardMaterial color="#78350f" />
                            </mesh>
                        ))}
                        {[0, 1, 2].map((i) => (
                            <group key={i} position={[-0.9 + i * 0.9, 0, 0.2]}>
                                <Figur
                                    farge={ORANSJE}
                                    sitter
                                    hud={['#e0b98a', '#c68e5f', '#f0c9a0'][i]}
                                />
                            </group>
                        ))}
                        {beat >= 4 && (
                            <>
                                <group position={[2.6, 0, 0.6]} rotation={[0, -1.2, 0]}>
                                    <Figur farge={BLA} />
                                </group>
                                <mesh position={[0, 0.2, 1.1]}>
                                    <boxGeometry args={[1.6, 0.4, 0.5]} />
                                    <meshStandardMaterial color="#d6a35c" />
                                </mesh>
                            </>
                        )}
                    </group>
                </>
            )}

            {modus === 'dobbel' && (
                <>
                    <Leir x={-3} z={0} farge={BLA} soldater={2} />
                    <Landsby x={5.5} z={0} figurer={beat < 3} />
                    <Skive r={8.5} farge="#f97316" pos={[-3, 0.04, 0]} refFn={settRing(3)} />
                    <Ring
                        r={4.6}
                        farge="#dc2626"
                        pos={[-3, 0.07, 0]}
                        refFn={settRing(4)}
                        tykk={0.45}
                    />
                </>
            )}

            {modus === 'telt' && (
                <>
                    <Lasarett />
                    <group position={[2.2, 0, -3]}>
                        <Flagg farge="#ffffff" kors />
                    </group>
                    <group position={[-16, 0, -4]}>
                        <Leir x={0} z={0} farge={BLA} soldater={0} />
                    </group>
                    <group position={[16, 0, -4]}>
                        <Leir x={0} z={0} farge={GRONN} soldater={0} />
                    </group>
                    <group ref={venstre} position={[-13, 0, 2.6]}>
                        {[0, 1].map((i) => (
                            <group
                                key={i}
                                position={[-i * 1.2, 0, i * 0.9]}
                                rotation={[0, Math.PI / 2, 0]}
                            >
                                <Figur farge={BLA} bandasje={i === 0} />
                            </group>
                        ))}
                    </group>
                    <group ref={hoyre} position={[13, 0, 2.6]}>
                        {[0, 1].map((i) => (
                            <group
                                key={i}
                                position={[i * 1.2, 0, i * 0.9]}
                                rotation={[0, -Math.PI / 2, 0]}
                            >
                                <Figur farge={GRONN} bandasje={i === 0} hud="#c68e5f" />
                            </group>
                        ))}
                    </group>
                    {beat >= 3 &&
                        [
                            [-6, 5, '#1d4ed8'],
                            [-2, 6.5, '#0e7490'],
                            [2, 6.5, '#ca8a04'],
                            [6, 5, '#be123c'],
                        ].map(([x, z, f], i) => (
                            <group key={i} position={[x as number, 0, z as number]}>
                                <mesh position={[0, 0.7, 0]}>
                                    <cylinderGeometry args={[0.07, 0.07, 1.4, 8]} />
                                    <meshStandardMaterial color="#57534e" />
                                </mesh>
                                <mesh position={[0, 1.5, 0]}>
                                    <boxGeometry args={[1.4, 0.9, 0.08]} />
                                    <meshStandardMaterial color={f as string} />
                                </mesh>
                            </group>
                        ))}
                </>
            )}
        </>
    );
}

interface Merke {
    id: string;
    tekst: string;
    tone?: 'lys' | 'rod' | 'gronn' | 'bla' | 'gull';
}

function merkerFor(modus: Modus, beat: number): Merke[] {
    const tabell: Record<Modus, Merke[][]> = {
        slag: [
            [{ id: 's0', tekst: 'Solferino, Nord-Italia, 1859' }],
            [{ id: 's1', tekst: 'Etter slaget: sårede soldater ligger igjen' }],
            [{ id: 's2', tekst: 'Henry Dunant, forretningsmann fra Sveits', tone: 'bla' }],
            [{ id: 's3', tekst: 'Dunant begynner å hjelpe de sårede', tone: 'bla' }],
        ],
        leir: [
            [
                { id: 'l0', tekst: 'Jus in bello: rett i krig', tone: 'gull' },
                { id: 'l0b', tekst: 'Reglene gjelder offiserer og soldater' },
            ],
            [
                { id: 'l1', tekst: 'Soldater: kan angripes', tone: 'rod' },
                { id: 'l1b', tekst: 'Sivile: skal ikke være mål', tone: 'gronn' },
            ],
            [
                { id: 'l2', tekst: 'Bare det som hjelper til å nå målet', tone: 'gull' },
                { id: 'l2b', tekst: 'Ikke mer vold enn målet krever' },
            ],
            [{ id: 'l3', tekst: 'Alltid forbudt', tone: 'rod' }],
            [{ id: 'l4', tekst: 'Krigsfanger skal behandles skikkelig', tone: 'gronn' }],
        ],
        dobbel: [
            [{ id: 'd0', tekst: 'Et angrep på en fiendtlig hærleir?' }],
            [
                { id: 'd1', tekst: 'Målet: hærleiren', tone: 'rod' },
                { id: 'd1b', tekst: 'Uønsket bivirkning: sivile like ved' },
            ],
            [{ id: 'd2', tekst: 'Læren om dobbel virkning', tone: 'gull' }],
            [{ id: 'd3', tekst: 'Mange: en farlig unnskyldning' }],
        ],
        telt: [
            [{ id: 't0', tekst: 'Fra tanker til lover' }],
            [
                { id: 't1', tekst: 'Genèvekonvensjonen, 1864', tone: 'rod' },
                { id: 't1b', tekst: 'Hærer må ta seg av sårede, uansett side' },
            ],
            [{ id: 't2', tekst: '1901: Dunant får den første Nobels fredspris', tone: 'gull' }],
            [{ id: 't3', tekst: '1949: fire nye Genèvekonvensjoner', tone: 'rod' }],
            [{ id: 't4', tekst: '2020: 196 stater er med', tone: 'rod' }],
        ],
    };
    const liste = tabell[modus];
    return liste[Math.min(beat, liste.length - 1)];
}

const TONE: Record<NonNullable<Merke['tone']>, { background: string; color: string }> = {
    lys: { background: 'rgba(255,255,255,0.93)', color: '#0f172a' },
    rod: { background: 'rgba(185,28,28,0.93)', color: '#ffffff' },
    gronn: { background: 'rgba(21,128,61,0.93)', color: '#ffffff' },
    bla: { background: 'rgba(30,58,138,0.93)', color: '#ffffff' },
    gull: { background: 'rgba(180,83,9,0.93)', color: '#ffffff' },
};

const FORBUDT = ['Kjemiske våpen', 'Biologiske våpen', 'Folkemord', 'Voldtekt'];
const FIRE = [
    'Sårede og syke på land',
    'Sårede og skipbrudne på sjøen',
    'Krigsfanger',
    'Sivile i krig',
];
const FIRE_FARGE = ['#1d4ed8', '#0e7490', '#a16207', '#be123c'];

export function RettferdigKrigSolferino({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'slag';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const merker = merkerFor(modus, beat);
    const liste =
        modus === 'leir' && beat === 3 ? FORBUDT : modus === 'telt' && beat === 3 ? FIRE : null;
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 300, position: [-14, 9, 26] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            {liste && (
                <div
                    className="absolute inset-0"
                    style={{ background: modus === 'leir' ? 'rgba(15,23,42,0.45)' : 'transparent' }}
                />
            )}
            <div className="absolute top-[6%] left-0 right-0 flex flex-col items-center gap-3 pointer-events-none">
                <AnimatePresence mode="popLayout">
                    {merker.map((m, i) => (
                        <motion.div
                            key={m.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: i * 0.6 }}
                            className="px-5 py-2 rounded-2xl font-display font-bold text-3xl shadow-xl whitespace-nowrap"
                            style={TONE[m.tone ?? 'lys']}
                        >
                            {m.tekst}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            {liste && (
                <div
                    className="absolute left-0 right-0 flex justify-center pointer-events-none"
                    style={{ bottom: '7%' }}
                >
                    <div
                        className="grid gap-3"
                        style={{
                            gridTemplateColumns: 'repeat(2, auto)',
                        }}
                    >
                        {liste.map((tekst, i) => (
                            <motion.div
                                key={tekst}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 + i * 0.35 }}
                                className="flex items-center gap-3 px-5 py-3 rounded-2xl font-display font-bold shadow-xl"
                                style={{
                                    background: '#ffffff',
                                    color: '#0f172a',
                                    fontSize: modus === 'leir' ? 30 : 26,
                                    borderLeft: `10px solid ${modus === 'leir' ? '#dc2626' : FIRE_FARGE[i]}`,
                                }}
                            >
                                {modus === 'leir' && (
                                    <span style={{ color: '#dc2626', fontSize: 34, lineHeight: 1 }}>
                                        ✕
                                    </span>
                                )}
                                <span>{tekst}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
            {modus === 'telt' && beat >= 4 && (
                <div
                    className="absolute left-0 right-0 flex justify-center pointer-events-none"
                    style={{ bottom: '8%' }}
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                        className="flex items-baseline gap-4 px-8 py-4 rounded-3xl shadow-xl font-display font-bold"
                        style={{ background: '#ffffff', color: '#0f172a' }}
                    >
                        <span style={{ fontSize: 72, color: '#b91c1c', lineHeight: 1 }}>196</span>
                        <span style={{ fontSize: 32 }}>stater, nesten alle land i verden</span>
                    </motion.div>
                </div>
            )}
            {modus === 'slag' && (
                <Oversiktskart
                    utsnitt={[
                        [10.3, 45.25],
                        [10.8, 45.5],
                    ]}
                    omrade={[
                        [-2, 38],
                        [22, 52],
                    ]}
                    plassering="nede-hoyre"
                    etikett="Solferino"
                    synlig={beat === 0}
                    stor
                />
            )}
        </div>
    );
}
