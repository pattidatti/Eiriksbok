import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Lapp } from './felles';
import { damp, frø, glatt, useKamera, v } from './felles3d';

/**
 * Flommen i Gilgamesj-eposet, i 3D.
 *
 * Moduser:
 * - `flom`: landsbyen ved elva, mørke skyer, drømmen, båten som en kasse med seks dekk,
 *   folk og dyr i kø, og vannet som stiger i sju dager til båten strander på Nimush.
 * - `fugler`: båten på fjellet. Duen og svalen flyr ut og kommer tilbake, ravnen blir borte,
 *   bålet med røyken, og evig liv.
 *
 * Fjellet Nimush er en kjegle med topp i (-34, 16, -40). Båten strander på skråningen.
 */

type Modus = 'flom' | 'fugler';

const FJELL = { x: -34, z: -40, r: 18, h: 16 };
const STRAND = { x: -31.1, y: 11.3, z: -36.6 };

/** Høyden på fjellet i et punkt. */
function hoyde(x: number, z: number) {
    const r = Math.hypot(x - FJELL.x, z - FJELL.z);
    return Math.max(0, FJELL.h * (1 - r / FJELL.r));
}

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'flom') {
            switch (beat) {
                case 0:
                    return { pos: v(16, 7, 24), se: v(-4, 6, -8) };
                case 1:
                    return { pos: v(7, 3.2, 10), se: v(1, 1.6, 1.5) };
                case 2:
                    return { pos: v(9, 5, 11), se: v(0, 2.4, 0) };
                case 3:
                    return { pos: v(13, 6, 14), se: v(3, 1.5, 3) };
                default: {
                    // Kameraet følger båten fra landsbyen til fjellet.
                    const s = glatt(t, 2.2, 3.2);
                    const se = v(STRAND.x * s, 3 + 9 * s, STRAND.z * s);
                    return { pos: se.clone().add(v(20, 10, 26)), se };
                }
            }
        }
        switch (beat) {
            case 4:
                return { pos: v(-19.5, 16, -24), se: v(-29.5, 13, -34.5) };
            case 3:
                return { pos: v(-17, 18, -22), se: v(-28, 14, -34) };
            case 2:
                return { pos: v(-6, 22, -12), se: v(-22, 16, -36) };
            default:
                return { pos: v(-13, 18, -20), se: v(-26, 16, -38) };
        }
    };
}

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

/** Båten: en kasse med seks dekk og høyt tak. */
function Baten() {
    return (
        <group>
            <mesh position={[0, 2, 0]}>
                <boxGeometry args={[4, 4, 4]} />
                <meshStandardMaterial color="#8b5a2b" flatShading />
            </mesh>
            {Array.from({ length: 6 }, (_, i) => (
                <mesh key={i} position={[0, 0.35 + i * 0.66, 0]}>
                    <boxGeometry args={[4.12, 0.1, 4.12]} />
                    <meshStandardMaterial color="#4a2e14" />
                </mesh>
            ))}
            <mesh position={[0, 5, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[3, 2, 4]} />
                <meshStandardMaterial color="#6b4423" flatShading />
            </mesh>
        </group>
    );
}

function Folk({ farge, skala = 1 }: { farge: string; skala?: number }) {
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
        </group>
    );
}

function Dyr({ farge, stor = false }: { farge: string; stor?: boolean }) {
    const s = stor ? 1.4 : 1;
    return (
        <group scale={s}>
            <mesh position={[0, 0.6, 0]}>
                <boxGeometry args={[1, 0.5, 0.45]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0.6, 0.85, 0]}>
                <boxGeometry args={[0.35, 0.35, 0.3]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {[-0.35, 0.35].map((x) =>
                [-0.15, 0.15].map((z) => (
                    <mesh key={`${x}${z}`} position={[x, 0.2, z]}>
                        <boxGeometry args={[0.1, 0.4, 0.1]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                ))
            )}
        </group>
    );
}

/** Køen mot båten: folk og dyr som går fram og stiller seg opp. */
const KO: { type: 'folk' | 'dyr'; farge: string; stor?: boolean }[] = [
    { type: 'folk', farge: '#1e3a8a' },
    { type: 'folk', farge: '#9d174d' },
    { type: 'folk', farge: '#0f766e' },
    { type: 'dyr', farge: '#f5f5f4' },
    { type: 'dyr', farge: '#78350f', stor: true },
    { type: 'folk', farge: '#b45309' },
    { type: 'dyr', farge: '#a16207', stor: true },
    { type: 'dyr', farge: '#57534e' },
];

function Ko({ playing }: { playing: boolean }) {
    const refs = useRef<(THREE.Group | null)[]>([]);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        refs.current.forEach((g, i) => {
            if (!g) return;
            const s = glatt(tid.current, i * 0.15, 3);
            // Mål: en rekke fra rampa og utover
            const mx = 1.2 + i * 1.3;
            const mz = 4.2 + i * 0.5;
            g.position.set(
                THREE.MathUtils.lerp(mx + 7, mx, s),
                0,
                THREE.MathUtils.lerp(mz + 5, mz, s)
            );
        });
    });
    return (
        <>
            {KO.map((k, i) => (
                <group
                    key={i}
                    ref={(g) => {
                        refs.current[i] = g;
                    }}
                    rotation={[0, Math.PI * 0.85, 0]}
                >
                    {k.type === 'folk' ? (
                        <Folk farge={k.farge} />
                    ) : (
                        <Dyr farge={k.farge} stor={k.stor} />
                    )}
                </group>
            ))}
            {/* Mat og olje til offer */}
            {[0, 1, 2].map((i) => (
                <mesh key={i} position={[-2.6 + i * 0.7, 0.4, 3]}>
                    <cylinderGeometry args={[0.25, 0.32, 0.8, 10]} />
                    <meshStandardMaterial color="#b45309" />
                </mesh>
            ))}
            <mesh position={[-2.4, 0.4, 4.2]}>
                <boxGeometry args={[1, 0.8, 0.8]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
        </>
    );
}

/** Regn: punkter som faller. */
function Regn({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Points>(null);
    const [geo] = useState(() => {
        const g = new THREE.BufferGeometry();
        const p = new Float32Array(900 * 3);
        for (let i = 0; i < 900; i++) {
            p[i * 3] = -40 + frø(i) * 70;
            p[i * 3 + 1] = frø(i + 999) * 30;
            p[i * 3 + 2] = -50 + frø(i + 1999) * 75;
        }
        g.setAttribute('position', new THREE.BufferAttribute(p, 3));
        return g;
    });
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const a = geo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < a.count; i++) {
            let y = a.getY(i) - dt * 22;
            if (y < 0) y += 30;
            a.setY(i, y);
        }
        a.needsUpdate = true;
        if (ref.current) ref.current.visible = true;
    });
    return (
        <points ref={ref} geometry={geo} frustumCulled={false}>
            <pointsMaterial color="#cbd5e1" size={0.18} />
        </points>
    );
}

/** Banen til en fugl: en sløyfe ut og tilbake, eller en rett linje bort. */
function banePunkt(start: THREE.Vector3, s: number, tilbake: boolean) {
    const ut = new THREE.Vector3(0.76, 0, -0.65);
    const side = new THREE.Vector3(0.65, 0, 0.76);
    if (tilbake) {
        const a = Math.PI * s;
        return start
            .clone()
            .addScaledVector(ut, Math.sin(a) * 11)
            .addScaledVector(side, (1 - Math.cos(a)) * 2.5)
            .add(new THREE.Vector3(0, Math.sin(a) * 2.5, 0));
    }
    return start
        .clone()
        .addScaledVector(ut, s * 22)
        .add(new THREE.Vector3(0, s * 4, 0));
}

/** Fugl: kropp og to vinger. */
function Fugl({ farge }: { farge: string }) {
    return (
        <group>
            <mesh rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.22, 0.9, 10]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
                <boxGeometry args={[0.35, 0.05, 1.5]} />
                <meshStandardMaterial color={farge} />
            </mesh>
        </group>
    );
}

/** En fugl som flyr ut. `tilbake`: kommer tilbake og setter seg på taket. */
function Flukt({
    farge,
    tilbake,
    playing,
    plass,
    navn,
}: {
    farge: string;
    tilbake: boolean;
    playing: boolean;
    plass: number;
    navn: string;
}) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const bane = useMemo(() => {
        const start = new THREE.Vector3(STRAND.x + plass, STRAND.y + 6.2, STRAND.z);
        return Array.from({ length: 31 }, (_, i) =>
            banePunkt(start, tilbake ? i / 30 : (i / 30) * 1.4, tilbake)
        );
    }, [plass, tilbake]);
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        const g = ref.current;
        if (!g) return;
        const start = new THREE.Vector3(STRAND.x + plass, STRAND.y + 6.2, STRAND.z);
        // Due og svale: ut og på vei tilbake (stopper på 80 % av runden). Ravnen: langt ut.
        const s = tilbake ? 0.8 * glatt(tid.current, 0.2, 3) : 0.5 * glatt(tid.current, 0.2, 3);
        g.position.copy(banePunkt(start, s, tilbake));
    });
    return (
        <>
            <Line
                points={bane}
                color={tilbake ? '#f8fafc' : '#111827'}
                lineWidth={3}
                dashed
                dashSize={0.5}
                gapSize={0.4}
            />
            <group ref={ref} position={[STRAND.x + plass, STRAND.y + 6.2, STRAND.z]}>
                <group scale={3}>
                    <Fugl farge={farge} />
                </group>
                <Html center position={[0, tilbake ? 1.6 : -1.6, 0]} zIndexRange={[10, 0]}>
                    <div className="px-3 py-1 rounded-xl bg-white text-slate-900 font-black text-2xl whitespace-nowrap shadow-xl">
                        {navn}
                    </div>
                </Html>
            </group>
        </>
    );
}

/** Røyken fra bålet, og gudene som lys rundt den. */
function Balet({ playing }: { playing: boolean }) {
    const guder = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    const bx = -27.5;
    const bz = -39.5;
    const by = hoyde(bx, bz);
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        guder.current.forEach((m, i) => {
            if (!m) return;
            const a = (i / 6) * Math.PI * 2 + tid.current * 0.25;
            const inn = 1 - 0.4 * glatt(tid.current, 0, 3);
            m.position.set(
                bx + Math.cos(a) * 2.6 * inn,
                by + 3.5 + (i % 3) * 0.9,
                bz + Math.sin(a) * 2.6 * inn
            );
        });
    });
    return (
        <group>
            <mesh position={[bx, by + 0.4, bz]}>
                <coneGeometry args={[0.5, 1.1, 10]} />
                <meshBasicMaterial color="#f97316" />
            </mesh>
            <pointLight position={[bx, by + 1.5, bz]} color="#fb923c" intensity={6} distance={10} />
            {Array.from({ length: 7 }, (_, i) => (
                <mesh key={i} position={[bx + i * 0.12, by + 1.4 + i * 0.85, bz - i * 0.05]}>
                    <sphereGeometry args={[0.45 + i * 0.12, 14, 10]} />
                    <meshStandardMaterial color="#9ca3af" transparent opacity={0.75 - i * 0.07} />
                </mesh>
            ))}
            {Array.from({ length: 6 }, (_, i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        guder.current[i] = m;
                    }}
                >
                    <sphereGeometry args={[0.28, 16, 12]} />
                    <meshBasicMaterial color="#fde047" />
                </mesh>
            ))}
        </group>
    );
}

function Landsby({ husBorte }: { husBorte: boolean }) {
    const hus = useMemo(
        () =>
            Array.from({ length: 6 }, (_, i) => ({
                x: -12 + (i % 3) * 5 + frø(i) * 1.5,
                z: -6 + Math.floor(i / 3) * 6 + frø(i + 6),
            })),
        []
    );
    return (
        <group>
            {hus.map((h, i) => (
                <mesh key={i} position={[h.x, 1, h.z]}>
                    <boxGeometry args={[2.6, 2, 2.6]} />
                    <meshStandardMaterial color="#d6b98c" flatShading />
                </mesh>
            ))}
            {!husBorte && (
                <group position={[0, 0, 0]}>
                    <mesh position={[0, 1.2, 0]}>
                        <boxGeometry args={[3, 2.4, 3]} />
                        <meshStandardMaterial color="#c9a06a" flatShading />
                    </mesh>
                    <mesh position={[0, 2.55, 0]}>
                        <boxGeometry args={[3.3, 0.3, 3.3]} />
                        <meshStandardMaterial color="#a57c4a" />
                    </mesh>
                </group>
            )}
        </group>
    );
}

function Scene({
    modus,
    beat,
    playing,
    settDag,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
    settDag: (d: number) => void;
}) {
    const mal = useMemo(() => kameraFor(modus), [modus]);
    const beatTid = useKamera(mal, beat, playing);
    const vann = useRef<THREE.Mesh>(null);
    const bat = useRef<THREE.Group>(null);
    const batSkala = useRef(modus === 'flom' && beat < 2 ? 0 : 1);
    const dag = useRef(0);

    const flom = modus === 'flom';
    const natt = flom && beat === 1;
    const morkt = flom && (beat === 0 || beat === 4);
    const himmel = natt ? '#1e2a4a' : morkt ? '#6b7280' : flom ? '#a9c4dc' : '#c7dcef';

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const t = beatTid.current;
        let nivå = -0.5;
        if (flom && beat === 4) nivå = THREE.MathUtils.lerp(-0.5, 12.4, glatt(t, 0.5, 4.5));
        if (!flom) nivå = [11, 10.6, 7.5, 7, 6.5][Math.min(beat, 4)];
        if (vann.current) {
            vann.current.position.y = flom
                ? nivå
                : damp(vann.current.position.y, nivå, 1.2, dt === 0 ? 1 : dt);
            vann.current.visible = nivå > -0.4;
        }
        if (bat.current) {
            const mål = flom && beat < 2 ? 0 : 1;
            batSkala.current = damp(batSkala.current, mål, 2.2, dt === 0 && beat !== 2 ? 1 : dt);
            bat.current.scale.set(1, Math.max(0.001, batSkala.current), 1);
            if (flom && beat === 4) {
                const s = glatt(t, 2.2, 3.2);
                bat.current.position.set(
                    THREE.MathUtils.lerp(0, STRAND.x, s),
                    Math.max(0, Math.min(nivå - 1.1, STRAND.y + 0.0001 + (1 - s) * 20)),
                    THREE.MathUtils.lerp(0, STRAND.z, s)
                );
            } else if (flom) {
                bat.current.position.set(0, 0, 0);
            } else {
                bat.current.position.set(STRAND.x, STRAND.y, STRAND.z);
            }
            bat.current.rotation.y = flom ? 0 : 0.6;
        }
        if (flom && beat === 4) {
            const d = 1 + Math.floor(6 * glatt(t, 0.5, 4.5));
            if (d !== dag.current) {
                dag.current = d;
                settDag(d);
            }
        }
    });

    const holmer = useMemo(
        () => [
            [-14, -24, 3.2, 9.6],
            [-20, -14, 2.6, 9.3],
            [-6, -32, 2.8, 9.4],
        ],
        []
    );

    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 40, 130]} />
            <ambientLight intensity={natt ? 0.35 : 0.7} />
            <hemisphereLight args={['#eef4ff', '#6b5a3f', natt ? 0.3 : 0.7]} />
            <directionalLight position={[20, 30, 15]} intensity={natt ? 0.25 : morkt ? 0.6 : 1.1} />
            {/* Bakken */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[160, 160]} />
                <meshStandardMaterial color="#b9b07a" emissive="#3a3520" emissiveIntensity={0.25} />
            </mesh>
            <mesh position={[14, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[6, 160]} />
                <meshStandardMaterial color="#3b82b8" emissive="#1e4f7a" emissiveIntensity={0.4} />
            </mesh>
            {/* Fjellet Nimush og noen åser */}
            <mesh position={[FJELL.x, FJELL.h / 2, FJELL.z]}>
                <coneGeometry args={[FJELL.r, FJELL.h, 24]} />
                <meshStandardMaterial color="#7d8b6a" flatShading />
            </mesh>
            {!flom &&
                holmer.map(([x, z, r, h], i) => (
                    <mesh key={i} position={[x, h / 2, z]}>
                        <coneGeometry args={[r * 2, h, 12]} />
                        <meshStandardMaterial color="#8a9a6e" flatShading />
                    </mesh>
                ))}
            {flom && <Landsby husBorte={beat >= 2} />}
            {/* Vannet */}
            <mesh ref={vann} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
                <planeGeometry args={[200, 200]} />
                <meshStandardMaterial
                    color="#4a7fa8"
                    emissive="#1e3a5a"
                    emissiveIntensity={0.45}
                    transparent
                    opacity={0.92}
                />
            </mesh>
            <group ref={bat}>
                <Baten />
            </group>
            {/* Skyer */}
            {flom &&
                beat <= 1 &&
                Array.from({ length: 8 }, (_, i) => (
                    <mesh key={i} position={[-20 + i * 6, 18 + frø(i) * 3, -16 + frø(i + 3) * 10]}>
                        <sphereGeometry args={[4 + frø(i + 5) * 2, 14, 10]} />
                        <meshStandardMaterial color={natt ? '#334155' : '#4b5563'} />
                    </mesh>
                ))}
            {flom &&
                beat === 0 &&
                [0, 1, 2, 3, 4].map((i) => (
                    <mesh key={i} position={[-12 + i * 5, 11.5, -10]}>
                        <sphereGeometry args={[0.6, 16, 12]} />
                        <meshBasicMaterial color="#fde047" />
                    </mesh>
                ))}
            {flom && beat === 0 && (
                <>
                    <Merke pos={[-12, 13, -10]} tekst="An" farge="bg-amber-100" />
                    <Merke pos={[-7, 13, -10]} tekst="Enlil" farge="bg-amber-100" />
                </>
            )}
            {/* Drømmen */}
            {flom && beat === 1 && (
                <>
                    <group position={[2.2, 0, 2.4]}>
                        <Folk farge="#1e3a8a" />
                    </group>
                    <mesh position={[0.4, 3.0, 2.4]}>
                        <sphereGeometry args={[0.5, 20, 14]} />
                        <meshBasicMaterial color="#7dd3fc" />
                    </mesh>
                    <pointLight
                        position={[0.4, 3.0, 2.4]}
                        color="#7dd3fc"
                        intensity={8}
                        distance={8}
                    />
                    <Merke pos={[-2.2, 3.0, 2.4]} tekst="Ea advarer i en drøm" farge="bg-sky-100" />
                    <Merke pos={[3.6, 2.1, 2.4]} tekst="Utnapisjtim" />
                </>
            )}
            {flom && beat === 2 && (
                <Merke pos={[4.4, 2.6, 1.6]} tekst="Seks dekk, ni rom" farge="bg-amber-100" />
            )}
            {flom && beat === 3 && <Ko playing={playing} />}
            {flom && beat === 4 && <Regn playing={playing} />}
            {flom && beat === 4 && (
                <Merke pos={[FJELL.x, FJELL.h + 2.5, FJELL.z]} tekst="Fjellet Nimush" />
            )}
            {/* Fuglene */}
            {!flom && beat === 0 && (
                <Flukt farge="#f8fafc" tilbake playing={playing} plass={-0.8} navn="Duen" />
            )}
            {!flom && beat === 1 && (
                <Flukt farge="#1e3a8a" tilbake playing={playing} plass={0.8} navn="Svalen" />
            )}
            {!flom && beat === 2 && (
                <Flukt farge="#111827" tilbake={false} playing={playing} plass={0} navn="Ravnen" />
            )}
            {!flom && beat === 3 && <Balet playing={playing} />}
            {!flom && beat === 3 && (
                <Merke
                    pos={[-24.5, 12.5, -39.5]}
                    tekst="Bål av sedertre og myrra"
                    farge="bg-amber-100"
                />
            )}
            {!flom && beat === 4 && (
                <>
                    {[
                        [-29.6, -33.4, '#1e3a8a'],
                        [-28.8, -33.0, '#9d174d'],
                    ].map(([x, z, f], i) => (
                        <group
                            key={i}
                            position={[x as number, hoyde(x as number, z as number), z as number]}
                        >
                            <Folk farge={f as string} />
                        </group>
                    ))}
                    <pointLight
                        position={[-29.2, 15.5, -33]}
                        color="#fde047"
                        intensity={10}
                        distance={8}
                    />
                    <mesh position={[-29.2, hoyde(-29.2, -33.2) + 2.3, -33.2]}>
                        <torusGeometry args={[0.9, 0.08, 10, 32]} />
                        <meshBasicMaterial color="#fde047" />
                    </mesh>
                    <Merke
                        pos={[-29.2, hoyde(-29.2, -33.2) + 3.4, -33.2]}
                        tekst="Evig liv"
                        farge="bg-yellow-100"
                    />
                </>
            )}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    flom: [
        'Gudene bestemmer: menneskene skal utslettes',
        'Ea har lovet å tie',
        'Nesten som en firkantet kasse',
        'Familie, arbeidsfolk, dyr, mat og olje',
        'Sju dager med flom',
    ],
    fugler: [
        'Duen kommer tilbake',
        'Svalen kommer tilbake',
        'Ravnen blir borte: tørt land',
        'Et offer, og gudene samler seg',
        'Enlil gir dem evig liv',
    ],
};

export function MesoArk({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'flom';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const lapper = LAPPER[modus];
    const [dag, settDag] = useState(1);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 45, near: 0.1, far: 300, position: [16, 9, 24] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} settDag={settDag} />
            </Canvas>
            {modus === 'flom' && beat === 4 && (
                <div className="absolute pointer-events-none" style={{ left: 24, bottom: 24 }}>
                    <div
                        className="px-5 py-3 rounded-2xl bg-white/95 shadow-xl font-black text-slate-900"
                        style={{ fontSize: 30 }}
                    >
                        Dag {dag} av 7
                    </div>
                </div>
            )}
            <Lapp tekst={lapper[Math.min(beat, lapper.length - 1)]} />
        </div>
    );
}
