import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Lapp } from './felles';
import { damp, frø, glatt, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Babylon i 3D: tempelet (gudens hus) og zigguraten ved siden av.
 *
 * Moduser:
 * - `tempel`: åkre og regn, prester som bærer mat inn, tempelet i snitt med statuen,
 *   bordet, kongen og kongens datter.
 * - `ziggurat`: tårnet bygges trinn for trinn til sju, høyden, snitt som viser at det er
 *   massivt, helligdommen på toppen.
 * - `fest`: akitu. En prosesjon med Marduk og Nabu, gyllent lys, og folket utenfor tempeldøra.
 * - `slutt`: skumring uten folk, det tomme bordet, og tavlene som ligger i leira.
 *
 * Koordinater: bakken er y = 0. Zigguraten står rundt (0, 0, -4), tempelet rundt (-15, 0, 8).
 */

type Modus = 'tempel' | 'ziggurat' | 'fest' | 'slutt';

const TRINN_H = 1.3;
const ZIG_Z = -4;
const TEMPEL = { x: -15, z: 8, b: 9, h: 4.5, d: 7 };
const MURSTEIN = '#c9a06a';
const MURSTEIN_MORK = '#a57c4a';
const SNITT = '#7a5532';

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'tempel') {
            switch (beat) {
                case 0:
                    return { pos: v(-2 + rolig(t) * 0.15, 9, 30), se: v(-6, 3, 0) };
                case 1:
                    return { pos: v(14, 15, 42), se: v(4, 2, 8) };
                case 2:
                    return { pos: v(-15, 4.6, 22), se: v(-15, 2.2, 7) };
                case 3:
                    return { pos: v(-15, 3.2, 15.8), se: v(-15, 1.8, 6.5) };
                default:
                    return { pos: v(-12.8, 3.8, 18), se: v(-15, 1.6, 7.5) };
            }
        }
        if (modus === 'ziggurat') {
            switch (beat) {
                case 0:
                    return { pos: v(18, 8, 26), se: v(0, 3, ZIG_Z) };
                case 1:
                    return { pos: v(24, 10, 32), se: v(0, 4.5, ZIG_Z) };
                case 2:
                    return { pos: v(15, 6, 7), se: v(0, 3.6, ZIG_Z) };
                case 3:
                    return { pos: v(5.5, 12.6, 5), se: v(0, 9.6, ZIG_Z) };
                default:
                    return { pos: v(-20 + rolig(t) * 0.2, 9, 32), se: v(0, 5, ZIG_Z) };
            }
        }
        if (modus === 'fest') {
            switch (beat) {
                case 0:
                    return { pos: v(24, 11, 52), se: v(2, 2, 18) };
                case 1:
                    return { pos: v(11, 4.5, 27), se: v(3, 1.5, 16) };
                case 2:
                    return { pos: v(18, 12, 36), se: v(0, 6, -2) };
                default:
                    return { pos: v(-8, 4.5, 23), se: v(-15, 2, 11) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(20, 9, 32), se: v(-4, 4, -2) };
            case 1:
                return { pos: v(-15, 3.2, 15.8), se: v(-15, 1.8, 6.5) };
            case 2:
                return { pos: v(8, -3, 26), se: v(8, -3, 15) };
            default:
                return { pos: v(8, -3, 23), se: v(8, -3, 15) };
        }
    };
}

/** Merkelapp over 3D (drei-Html), minst text-2xl (guiden §3c punkt 32). */
function Merke({
    pos,
    tekst,
    farge = 'bg-white',
}: {
    pos: [number, number, number];
    tekst: string;
    farge?: string;
}) {
    return (
        <Html center position={pos} zIndexRange={[10, 0]}>
            <div
                className={`px-3 py-1 rounded-xl ${farge} text-slate-900 font-black text-2xl whitespace-nowrap shadow-xl`}
            >
                {tekst}
            </div>
        </Html>
    );
}

/** Zigguraten: sju trinn, hvert delt i to halvdeler så den kan vises i snitt. */
function Ziggurat({
    trinn,
    snitt,
    lys,
    playing,
}: {
    trinn: number;
    snitt: boolean;
    lys: boolean;
    playing: boolean;
}) {
    const deler = useRef<(THREE.Group | null)[]>([]);
    const helligdom = useRef<THREE.Group>(null);
    const vist = useRef(trinn);
    const forste = useRef(true);
    const snittMat = useMemo(() => {
        const vanlig = new THREE.MeshStandardMaterial({ color: MURSTEIN, flatShading: true });
        const kutt = new THREE.MeshStandardMaterial({ color: SNITT, flatShading: true });
        return [kutt, vanlig, vanlig, vanlig, vanlig, vanlig];
    }, []);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        vist.current = forste.current ? trinn : damp(vist.current, trinn, 1.6, dt);
        forste.current = false;
        deler.current.forEach((g, i) => {
            if (!g) return;
            const f = Math.min(1, Math.max(0, vist.current - i));
            g.scale.y = Math.max(0.001, f);
            g.visible = f > 0.01;
        });
        if (helligdom.current) {
            helligdom.current.position.y = Math.min(7, vist.current) * TRINN_H;
            helligdom.current.visible = vist.current > 6.5;
        }
    });
    return (
        <group position={[0, 0, ZIG_Z]}>
            {Array.from({ length: 7 }, (_, i) => {
                const b = 16 - i * 2;
                const d = 14 - i * 2;
                return (
                    <group
                        key={i}
                        position={[0, i * TRINN_H, 0]}
                        ref={(g) => {
                            deler.current[i] = g;
                        }}
                    >
                        <mesh position={[-b / 4, TRINN_H / 2, 0]} material={snittMat}>
                            <boxGeometry args={[b / 2, TRINN_H, d]} />
                        </mesh>
                        <mesh position={[b / 4, TRINN_H / 2, 0]} visible={!snitt}>
                            <boxGeometry args={[b / 2, TRINN_H, d]} />
                            <meshStandardMaterial
                                color={i % 2 ? MURSTEIN : MURSTEIN_MORK}
                                flatShading
                            />
                        </mesh>
                    </group>
                );
            })}
            {/* Trappa opp foran */}
            <mesh position={[0, 1.95, 9.8]} rotation={[0.435, 0, 0]} visible={!snitt}>
                <boxGeometry args={[1.8, 0.4, 9.3]} />
                <meshStandardMaterial color="#b48a57" flatShading />
            </mesh>
            {/* Helligdommen på toppen */}
            <group ref={helligdom}>
                <mesh position={[0, 0.8, 0]}>
                    <boxGeometry args={[2.4, 1.6, 2]} />
                    <meshStandardMaterial
                        color="#1e4fa3"
                        emissive="#3b82f6"
                        emissiveIntensity={lys ? 0.9 : 0.15}
                        flatShading
                    />
                </mesh>
                <mesh position={[0, 1.75, 0]}>
                    <boxGeometry args={[2.7, 0.3, 2.3]} />
                    <meshStandardMaterial
                        color="#d4a017"
                        emissive="#b45309"
                        emissiveIntensity={lys ? 0.6 : 0.1}
                    />
                </mesh>
            </group>
        </group>
    );
}

/** En enkel person: kjortel og hode. */
function Folk({
    farge,
    krone = false,
    skala = 1,
}: {
    farge: string;
    krone?: boolean;
    skala?: number;
}) {
    return (
        <group scale={skala}>
            <mesh position={[0, 0.65, 0]}>
                <capsuleGeometry args={[0.28, 0.8, 4, 10]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.38, 0]}>
                <sphereGeometry args={[0.2, 24, 16]} />
                <meshStandardMaterial color="#b07a4f" />
            </mesh>
            {krone && (
                <mesh position={[0, 1.62, 0]}>
                    <cylinderGeometry args={[0.18, 0.22, 0.22, 10]} />
                    <meshStandardMaterial
                        color="#eab308"
                        emissive="#a16207"
                        emissiveIntensity={0.5}
                    />
                </mesh>
            )}
        </group>
    );
}

/** Tempelet: gudens hus. Forveggen kan tas bort, så vi ser inn. */
function Tempel({
    snitt,
    kledd,
    mat,
    dor,
    svak,
}: {
    snitt: boolean;
    kledd: boolean;
    mat: boolean;
    dor: boolean;
    svak: boolean;
}) {
    const { x, z, b, h, d } = TEMPEL;
    const vegg = (
        <meshStandardMaterial
            color="#d8b98a"
            emissive="#4a3520"
            emissiveIntensity={0.2}
            flatShading
        />
    );
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[b, d]} />
                <meshStandardMaterial color="#b9925e" emissive="#3a2a18" emissiveIntensity={0.3} />
            </mesh>
            <mesh position={[0, h / 2, -d / 2]}>
                <boxGeometry args={[b, h, 0.4]} />
                {vegg}
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[(s * b) / 2, h / 2, 0]}>
                    <boxGeometry args={[0.4, h, d]} />
                    {vegg}
                </mesh>
            ))}
            <mesh position={[0, h + 0.2, 0]} visible={!snitt}>
                <boxGeometry args={[b + 0.6, 0.4, d + 0.6]} />
                <meshStandardMaterial color="#b48a57" flatShading />
            </mesh>
            {/* Forveggen med døråpning */}
            {!snitt &&
                [-1, 1].map((s) => (
                    <mesh key={s} position={[s * (b / 4 + 0.5), h / 2, d / 2]}>
                        <boxGeometry args={[b / 2 - 1, h, 0.4]} />
                        {vegg}
                    </mesh>
                ))}
            {!snitt && (
                <mesh position={[0, h - 0.6, d / 2]}>
                    <boxGeometry args={[2, 1.2, 0.4]} />
                    {vegg}
                </mesh>
            )}
            {!snitt && dor && (
                <mesh position={[0, (h - 1.2) / 2, d / 2]}>
                    <boxGeometry args={[2, h - 1.2, 0.3]} />
                    <meshStandardMaterial color="#6b3f1d" />
                </mesh>
            )}
            {/* Statuen: guden er til stede i den */}
            <group position={[0, 0, -d / 2 + 1.4]}>
                <mesh position={[0, 0.4, 0]}>
                    <boxGeometry args={[1.6, 0.8, 1.2]} />
                    <meshStandardMaterial color="#8a7458" flatShading />
                </mesh>
                <mesh position={[0, 1.75, 0]}>
                    <cylinderGeometry args={[0.35, 0.6, 1.9, 16]} />
                    <meshStandardMaterial
                        color={kledd ? '#b91c1c' : '#a8977c'}
                        emissive={kledd ? '#7f1d1d' : '#000000'}
                        emissiveIntensity={svak ? 0 : 0.3}
                    />
                </mesh>
                <mesh position={[0, 2.95, 0]}>
                    <sphereGeometry args={[0.34, 24, 16]} />
                    <meshStandardMaterial color="#a8977c" />
                </mesh>
                <mesh position={[0, 3.45, 0]}>
                    <cylinderGeometry args={[0.28, 0.36, 0.45, 12]} />
                    <meshStandardMaterial
                        color="#d4a017"
                        emissive="#a16207"
                        emissiveIntensity={svak ? 0 : 0.5}
                    />
                </mesh>
            </group>
            {/* Bordet foran statuen */}
            <mesh position={[0, 0.45, -d / 2 + 3.2]}>
                <boxGeometry args={[2.6, 0.9, 1.1]} />
                <meshStandardMaterial color="#7c5a36" flatShading />
            </mesh>
            {mat &&
                [-0.8, 0, 0.8].map((bx) => (
                    <group key={bx} position={[bx, 0.95, -d / 2 + 3.2]}>
                        <mesh>
                            <cylinderGeometry args={[0.32, 0.22, 0.16, 14]} />
                            <meshStandardMaterial color="#9a3412" />
                        </mesh>
                        <mesh position={[0, 0.12, 0]}>
                            <sphereGeometry args={[0.2, 14, 10]} />
                            <meshStandardMaterial color={bx === 0 ? '#ca8a04' : '#65a30d'} />
                        </mesh>
                    </group>
                ))}
            {mat && (
                <mesh position={[1.5, 0.45, -d / 2 + 3.2]}>
                    <cylinderGeometry args={[0.22, 0.3, 0.9, 12]} />
                    <meshStandardMaterial color="#0e7490" />
                </mesh>
            )}
        </group>
    );
}

/** Prester som bærer mat fra veien og inn i tempelet. */
function Prester({ playing }: { playing: boolean }) {
    const refs = useRef<(THREE.Group | null)[]>([]);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        refs.current.forEach((g, i) => {
            if (!g) return;
            const s = glatt(tid.current, i * 0.5, 4.5);
            g.position.set(
                THREE.MathUtils.lerp(-2 + i * 1.4, TEMPEL.x + (i - 1) * 1.2, s),
                0,
                THREE.MathUtils.lerp(20 + i * 0.8, TEMPEL.z + TEMPEL.d / 2 + 1.5, s)
            );
        });
    });
    return (
        <>
            {[0, 1, 2].map((i) => (
                <group
                    key={i}
                    ref={(g) => {
                        refs.current[i] = g;
                    }}
                    position={[-2 + i * 1.4, 0, 20 + i * 0.8]}
                >
                    <Folk farge="#f1f5f9" />
                    <mesh position={[0, 1.75, 0]}>
                        <cylinderGeometry args={[0.32, 0.22, 0.18, 12]} />
                        <meshStandardMaterial color="#9a3412" />
                    </mesh>
                </group>
            ))}
        </>
    );
}

/** Prosesjonen på akitu: folk og to båreplattformer med Marduk og Nabu. */
function Prosesjon({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        if (ref.current) ref.current.position.z = 6 * (1 - glatt(tid.current, 0, 4));
    });
    const folk = useMemo(
        () =>
            Array.from({ length: 12 }, (_, i) => ({
                x: (i % 2 ? 1 : -1) * (1.2 + frø(i) * 0.3),
                z: 20 + Math.floor(i / 2) * 2.2,
                farge: ['#f1f5f9', '#b45309', '#0f766e', '#7c2d12'][i % 4],
            })),
        []
    );
    return (
        <group ref={ref} position={[2, 0, 6]}>
            {folk.map((f, i) => (
                <group key={i} position={[f.x, 0, f.z]}>
                    <Folk farge={f.farge} />
                </group>
            ))}
            {/* Marduk og Nabu på bårer */}
            {[
                { z: 14, s: 1.3 },
                { z: 18, s: 1 },
            ].map((b, i) => (
                <group key={i} position={[0, 0, b.z]}>
                    <mesh position={[0, 1.2, 0]}>
                        <boxGeometry args={[1.8, 0.2, 2.4]} />
                        <meshStandardMaterial color="#78350f" />
                    </mesh>
                    <mesh position={[0, 1.3 + 0.75 * b.s, 0]}>
                        <cylinderGeometry args={[0.25 * b.s, 0.45 * b.s, 1.5 * b.s, 14]} />
                        <meshStandardMaterial
                            color="#eab308"
                            emissive="#a16207"
                            emissiveIntensity={0.6}
                        />
                    </mesh>
                    <mesh position={[0, 1.3 + 1.75 * b.s, 0]}>
                        <sphereGeometry args={[0.28 * b.s, 20, 14]} />
                        <meshStandardMaterial
                            color="#eab308"
                            emissive="#a16207"
                            emissiveIntensity={0.6}
                        />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

/** Folk som står utenfor tempeldøra. */
function Folkemengde() {
    const folk = useMemo(
        () =>
            Array.from({ length: 10 }, (_, i) => ({
                x: TEMPEL.x - 3.5 + (i % 5) * 1.7 + frø(i) * 0.4,
                z: TEMPEL.z + TEMPEL.d / 2 + 2.2 + Math.floor(i / 5) * 1.6,
                farge: ['#b45309', '#0f766e', '#7c2d12', '#64748b', '#9d174d'][i % 5],
            })),
        []
    );
    return (
        <>
            {folk.map((f, i) => (
                <group key={i} position={[f.x, 0, f.z]}>
                    <Folk farge={f.farge} />
                </group>
            ))}
        </>
    );
}

/** Omgivelsene: sandbakke, elv, palmer, åkre og noen små hus. */
function Landskap({ gronn, skyer }: { gronn: boolean; skyer: boolean }) {
    const palmer = useMemo(
        () =>
            Array.from({ length: 7 }, (_, i) => ({
                x: -26 + frø(i) * 4,
                z: -12 + i * 6 + frø(i + 4) * 2,
                h: 3 + frø(i + 8) * 1.5,
            })),
        []
    );
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[140, 140]} />
                <meshStandardMaterial color="#d9bf8c" emissive="#4a3a20" emissiveIntensity={0.25} />
            </mesh>
            <mesh position={[-33, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[8, 140]} />
                <meshStandardMaterial color="#3b82b8" emissive="#1e4f7a" emissiveIntensity={0.4} />
            </mesh>
            {palmer.map((p, i) => (
                <group key={i} position={[p.x, 0, p.z]}>
                    <mesh position={[0, p.h / 2, 0]}>
                        <cylinderGeometry args={[0.15, 0.22, p.h, 6]} />
                        <meshStandardMaterial color="#7c5a36" />
                    </mesh>
                    <mesh position={[0, p.h + 0.2, 0]}>
                        <coneGeometry args={[1.4, 0.8, 7]} />
                        <meshStandardMaterial color="#3f7d3a" flatShading />
                    </mesh>
                </group>
            ))}
            {[
                [16, 8],
                [24, 8],
                [16, 16],
                [24, 16],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.04, z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[7, 7]} />
                    <meshStandardMaterial
                        color={gronn ? '#65a30d' : '#c2a46e'}
                        emissive={gronn ? '#2f5a0b' : '#000000'}
                        emissiveIntensity={0.3}
                    />
                </mesh>
            ))}
            {skyer &&
                [
                    [16, 9, 8],
                    [23, 9.5, 13],
                    [19, 8.5, 17],
                ].map(([x, y, z], i) => (
                    <group key={i} position={[x, y, z]}>
                        <mesh>
                            <sphereGeometry args={[2.2, 16, 12]} />
                            <meshStandardMaterial color="#94a3b8" />
                        </mesh>
                        {[-1, 0, 1].map((k) => (
                            <mesh key={k} position={[k * 1.1, -4, 0]}>
                                <cylinderGeometry args={[0.06, 0.06, 6, 4]} />
                                <meshBasicMaterial color="#60a5fa" />
                            </mesh>
                        ))}
                    </group>
                ))}
            {[
                [26, -6],
                [30, 0],
                [-8, -22],
                [8, -24],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 1, z]}>
                    <boxGeometry args={[3, 2, 3]} />
                    <meshStandardMaterial color="#d6b98c" flatShading />
                </mesh>
            ))}
        </group>
    );
}

/** Tavlene i leira: et snitt gjennom bakken. */
function Leira({ lyser }: { lyser: boolean }) {
    return (
        <group position={[8, 0, 13]}>
            <mesh position={[0, -3.5, 0]}>
                <boxGeometry args={[16, 7, 4]} />
                <meshStandardMaterial color="#6b4f35" emissive="#2a1d12" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0, -0.1, 0]}>
                <boxGeometry args={[16.1, 0.3, 4.1]} />
                <meshStandardMaterial color="#d9bf8c" />
            </mesh>
            {[
                [-5, -2.2, 0.3],
                [-1.8, -4.6, -0.2],
                [1.5, -2.8, 0.15],
                [4.6, -5, -0.3],
                [5.8, -2, 0.4],
            ].map(([x, y, r], i) => (
                <group key={i} position={[x, y, 2.05]} rotation={[0, 0, r]}>
                    <mesh>
                        <boxGeometry args={[1.6, 2, 0.2]} />
                        <meshStandardMaterial
                            color="#c9a273"
                            emissive="#f59e0b"
                            emissiveIntensity={lyser ? 0.6 : 0.05}
                        />
                    </mesh>
                    {[0, 1, 2, 3, 4].map((rad) => (
                        <mesh key={rad} position={[0, 0.7 - rad * 0.35, 0.11]}>
                            <boxGeometry args={[1.2, 0.08, 0.02]} />
                            <meshBasicMaterial color={lyser ? '#7c2d12' : '#5b4630'} />
                        </mesh>
                    ))}
                </group>
            ))}
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const mal = useMemo(() => kameraFor(modus), [modus]);
    useKamera(mal, beat, playing);

    const trinn = modus === 'ziggurat' ? (beat === 0 ? 3 : 7) : 7;
    const snitt = modus === 'ziggurat' && beat === 2;
    const gyllen = modus === 'fest' && beat >= 2;
    const skumring = modus === 'slutt';
    const under = modus === 'slutt' && beat >= 2;
    const himmel = under ? '#1c140d' : gyllen ? '#f3c27a' : skumring ? '#c98d63' : '#bcd7ee';
    const tempelSnitt = (modus === 'tempel' && beat >= 2) || (modus === 'slutt' && beat === 1);

    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 45, 120]} />
            <ambientLight intensity={skumring ? 0.55 : 0.75} />
            <hemisphereLight args={['#fff4de', '#8a6a44', 0.7]} />
            <directionalLight
                position={[18, 30, 20]}
                intensity={skumring ? 0.6 : 1.1}
                color={skumring || gyllen ? '#ffc58a' : '#fff6e5'}
            />
            {tempelSnitt && (
                <pointLight
                    position={[TEMPEL.x, 3.5, TEMPEL.z + 2]}
                    intensity={skumring ? 2 : 6}
                    distance={10}
                    color="#ffd9a0"
                />
            )}
            <Landskap
                gronn={modus === 'tempel' && beat >= 1}
                skyer={modus === 'tempel' && beat === 1}
            />
            <Ziggurat
                trinn={trinn}
                snitt={snitt}
                lys={(modus === 'ziggurat' && beat === 3) || gyllen}
                playing={playing}
            />
            <Tempel
                snitt={tempelSnitt}
                kledd={modus === 'tempel' ? beat >= 3 : modus === 'fest'}
                mat={modus === 'tempel' && beat >= 3}
                dor={modus === 'fest' && beat >= 3}
                svak={modus === 'slutt'}
            />
            {modus === 'tempel' && beat === 1 && <Prester playing={playing} />}
            {modus === 'tempel' && beat >= 4 && (
                <>
                    <group position={[TEMPEL.x + 1.9, 0, TEMPEL.z + 1.6]}>
                        <Folk farge="#1e3a8a" krone />
                    </group>
                    <group position={[TEMPEL.x - 1.9, 0, TEMPEL.z + 1.6]}>
                        <Folk farge="#9d174d" skala={0.9} />
                    </group>
                    <Merke
                        pos={[TEMPEL.x + 3.4, 2.6, TEMPEL.z + 1.6]}
                        tekst="Kongen: øverste prest"
                    />
                    <Merke
                        pos={[TEMPEL.x - 3.4, 2.2, TEMPEL.z + 1.6]}
                        tekst="Døtrene kunne bli prester"
                        farge="bg-pink-100"
                    />
                </>
            )}
            {modus === 'tempel' && beat === 1 && (
                <Merke pos={[20, 4, 12]} tekst="Regn og avlinger" farge="bg-lime-100" />
            )}
            {modus === 'tempel' && beat === 3 && (
                <Merke
                    pos={[TEMPEL.x + 2.6, 1.9, TEMPEL.z - 1.6]}
                    tekst="Vasket, kledd og gitt mat"
                    farge="bg-amber-100"
                />
            )}
            {modus === 'ziggurat' && beat === 1 && (
                <>
                    <mesh position={[9.5, (7 * TRINN_H) / 2, ZIG_Z + 7]}>
                        <boxGeometry args={[0.2, 7 * TRINN_H, 0.2]} />
                        <meshBasicMaterial color="#b91c1c" />
                    </mesh>
                    <Merke
                        pos={[9.5, 7 * TRINN_H + 1.2, ZIG_Z + 7]}
                        tekst="Nesten 90 meter"
                        farge="bg-red-100"
                    />
                    <Merke pos={[-10.5, 2, ZIG_Z + 7]} tekst="Opptil sju trinn" />
                </>
            )}
            {modus === 'ziggurat' && beat === 2 && (
                <Merke pos={[1, 2.2, ZIG_Z + 4]} tekst="Massiv: ingen rom inni" />
            )}
            {modus === 'ziggurat' && beat === 3 && (
                <Merke pos={[3.4, 11.8, ZIG_Z]} tekst="Helligdommen" farge="bg-sky-100" />
            )}
            {modus === 'fest' && <Prosesjon playing={playing} />}
            {modus === 'fest' && beat === 1 && (
                <>
                    <Merke pos={[3.8, 4.2, 14]} tekst="Marduk" farge="bg-amber-100" />
                    <Merke pos={[3.8, 3.6, 18]} tekst="Nabu, sønnen" farge="bg-amber-100" />
                </>
            )}
            {modus === 'fest' && beat >= 3 && <Folkemengde />}
            {modus === 'fest' && beat === 2 && (
                <Merke pos={[0, 13, ZIG_Z]} tekst="Gudene bestemmer året" farge="bg-amber-100" />
            )}
            {modus === 'slutt' && beat === 1 && (
                <Merke pos={[TEMPEL.x, 1.9, TEMPEL.z]} tekst="Ingen mat på bordet" />
            )}
            {modus === 'slutt' && <Leira lyser={beat >= 3} />}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    tempel: [
        'Guder og mennesker trengte hverandre',
        'Mennesker: regn og avlinger. Guder: mat.',
        'Tempelet ble regnet som gudens bolig',
        'De troende: guden var i statuen',
        'Religion og styre hørte sammen',
    ],
    ziggurat: [
        'Zigguraten: et tempeltårn som en trapp',
        'Opptil sju trinn, nesten 90 meter',
        'Massiv: et fjell å gå opp',
        'Der gudene og menneskene kunne nå hverandre',
        'Etemenanki i Babylon: trolig bak fortellingen om Babels tårn',
    ],
    fest: [
        'Akitu: nyttårsfest i tolv dager',
        'Marduk og sønnen Nabu i sentrum',
        'Verden på et vis skapt på nytt',
        'Folket: sjelden inn i tempelet',
    ],
    slutt: [
        '539 før vår tid: perserne tar Babylon',
        'Ingen brakte lenger mat til Marduk',
        'Over 2000 år i leira',
        'Skrevet for nesten 3000 år siden',
    ],
};

export function MesoZiggurat({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'tempel';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const lapper = LAPPER[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 45, near: 0.1, far: 300, position: [20, 10, 30] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            {modus === 'fest' && (
                <div className="absolute pointer-events-none" style={{ left: 24, bottom: 24 }}>
                    <div className="px-4 py-3 rounded-2xl bg-white/95 shadow-xl">
                        <div className="font-black text-slate-900" style={{ fontSize: 22 }}>
                            Tolv dager
                        </div>
                        <div className="flex gap-1.5 mt-2">
                            {Array.from({ length: 12 }, (_, i) => (
                                <div
                                    key={i}
                                    className="rounded-md"
                                    style={{
                                        width: 22,
                                        height: 30,
                                        background:
                                            i < [3, 6, 9, 12][Math.min(beat, 3)]
                                                ? '#d97706'
                                                : '#e2e8f0',
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
            <Lapp tekst={lapp} />
        </div>
    );
}
