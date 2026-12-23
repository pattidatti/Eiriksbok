import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Lapp } from './felles';
import { damp, frø, useKamera, v } from './felles3d';
import { Figur, Merke } from './Figurer3d';
import { rolig } from '../../stil/kamera';

/**
 * Tempelet og palasset ved Nilen i 3D.
 *
 * Moduser:
 * - `farao`: farao foran tempelet, palasset (per-aa), gudene over farao og folket under,
 *   offeret som holder et mørkt kaos ute, og palass og tempel i ett bilde.
 * - `stell`: inne ved helligdommen. Statuen vekkes, vaskes, kles og får mat. Så porten
 *   som holder folket ute, og opptoget der guden bæres ut på festdagen.
 *
 * Koordinater: bakken er y = 0. Porten (pylonen) står ved z = -2, helligdommen ved z = -11,
 * palasset ved x = 15.
 */

type Modus = 'farao' | 'stell';

const STEIN = '#d9bf8c';
const STEIN_MORK = '#b8955b';

const LAPP: Record<Modus, string[]> = {
    farao: [
        'Farao: kongen i Egypt',
        'Per-aa: det store huset, altså palasset',
        'Farao: leddet mellom gudene og menneskene',
        'Farao ofrer og dømmer: kaoset holdes ute',
        'Politikk og religion: én ting',
    ],
    stell: [
        'Prestene stelte guden',
        'Hver morgen: vekket og vasket',
        'Kledd på og servert mat',
        'Gudens bolig, ikke et samlingssted',
        'Festdag: guden bæres ut',
    ],
};

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'farao') {
            switch (beat) {
                case 0:
                    return { pos: v(4, 3.2, 10), se: v(0, 2, 0) };
                case 1:
                    return { pos: v(10, 6, 9), se: v(15, 2, -4) };
                case 2:
                    return { pos: v(0, 7, 24), se: v(0, 6, -2) };
                case 3:
                    return { pos: v(6, 6.5, 13), se: v(0, 1.5, 0) };
                default:
                    return { pos: v(-6 + rolig(t) * 0.2, 15, 30), se: v(6, 1, -5) };
            }
        }
        switch (beat) {
            case 0:
            case 1:
                return { pos: v(0.4, 3.8, -3.2), se: v(0, 1.8, -11) };
            case 2:
                return { pos: v(-1, 3.2, -4.8), se: v(0, 1.4, -10.5) };
            case 3:
                return { pos: v(9, 9, 14), se: v(0, 2, -2) };
            default:
                return { pos: v(10, 6, 14), se: v(0, 1.5, 4) };
        }
    };
}

/** Pylonen: to skrå tårn med en port imellom. */
function Pylon({ lukket }: { lukket: boolean }) {
    return (
        <group position={[0, 0, -2]}>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 3.3, 3, 0]} scale={[1, 1, 0.5]}>
                    <cylinderGeometry args={[1.9, 2.6, 6, 4, 1]} />
                    <meshStandardMaterial color={STEIN} flatShading />
                </mesh>
            ))}
            <mesh position={[0, 4.2, 0]}>
                <boxGeometry args={[2.8, 1.2, 1.4]} />
                <meshStandardMaterial color={STEIN_MORK} flatShading />
            </mesh>
            {lukket && (
                <mesh position={[0, 1.8, 0]}>
                    <boxGeometry args={[2.4, 3.6, 0.3]} />
                    <meshStandardMaterial color="#7c4a1e" />
                </mesh>
            )}
        </group>
    );
}

/** Murene rundt gården og helligdommen bakerst. */
function Tempelmur() {
    return (
        <group>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 5.5, 1.6, -8]}>
                    <boxGeometry args={[0.5, 3.2, 12]} />
                    <meshStandardMaterial color={STEIN} flatShading />
                </mesh>
            ))}
            <mesh position={[0, 1.6, -14]}>
                <boxGeometry args={[11.5, 3.2, 0.5]} />
                <meshStandardMaterial color={STEIN} flatShading />
            </mesh>
        </group>
    );
}

/** Helligdommen (et skrin med dører) og gudestatuen inni. */
function Helligdom({ beat, modus, playing }: { beat: number; modus: Modus; playing: boolean }) {
    const dorer = useRef<(THREE.Group | null)[]>([]);
    const apen = modus === 'stell' && beat >= 1 && beat <= 2 ? 1 : 0;
    const vist = useRef(apen);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        vist.current = forste.current ? apen : damp(vist.current, apen, 2, dt);
        forste.current = false;
        dorer.current.forEach((d, i) => {
            if (d) d.rotation.y = (i === 0 ? -1 : 1) * vist.current * 1.8;
        });
    });
    const kledd = modus === 'stell' && beat >= 2;
    const vasket = modus === 'stell' && beat === 1;
    return (
        <group position={[0, 0, -11]}>
            <mesh position={[0, 0.3, 0]}>
                <boxGeometry args={[2.6, 0.6, 2]} />
                <meshStandardMaterial color={STEIN_MORK} />
            </mesh>
            {/* Skrinet: bakvegg, sider og tak */}
            <mesh position={[0, 2, -0.7]}>
                <boxGeometry args={[1.8, 2.8, 0.1]} />
                <meshStandardMaterial color="#1e3a8a" />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 0.9, 2, 0]}>
                    <boxGeometry args={[0.1, 2.8, 1.4]} />
                    <meshStandardMaterial color="#1e3a8a" />
                </mesh>
            ))}
            <mesh position={[0, 3.45, 0]}>
                <boxGeometry args={[2, 0.2, 1.6]} />
                <meshStandardMaterial color="#d4a017" />
            </mesh>
            {[0, 1].map((i) => (
                <group
                    key={i}
                    position={[i === 0 ? -0.9 : 0.9, 2, 0.7]}
                    ref={(g) => {
                        dorer.current[i] = g;
                    }}
                >
                    <mesh position={[i === 0 ? 0.45 : -0.45, 0, 0]}>
                        <boxGeometry args={[0.9, 2.8, 0.08]} />
                        <meshStandardMaterial
                            color="#d4a017"
                            emissive="#8a5a00"
                            emissiveIntensity={0.3}
                        />
                    </mesh>
                </group>
            ))}
            {/* Statuen */}
            <group position={[0, 0.6, 0]} scale={0.95}>
                <Figur
                    hud="#d4a017"
                    kjortel={kledd ? '#dc2626' : '#e5b93a'}
                    krone="dobbel"
                    lys={vasket ? 0.35 : 0.15}
                />
            </group>
            {vasket &&
                Array.from({ length: 9 }, (_, i) => (
                    <mesh key={i} position={[0.9 - i * 0.12, 3.1 - i * 0.12 - (i * i) / 60, 0.9]}>
                        <sphereGeometry args={[0.06, 12, 8]} />
                        <meshStandardMaterial
                            color="#38bdf8"
                            emissive="#0ea5e9"
                            emissiveIntensity={0.6}
                        />
                    </mesh>
                ))}
            {kledd && (
                <group position={[0, 0, 1.9]}>
                    <mesh position={[0, 0.55, 0]}>
                        <boxGeometry args={[2, 0.12, 0.9]} />
                        <meshStandardMaterial color="#7c4a1e" />
                    </mesh>
                    {[-0.7, -0.35, 0, 0.35, 0.7].map((x, i) => (
                        <mesh key={x} position={[x, 0.75, (i % 2) * 0.2 - 0.1]}>
                            {i % 2 ? (
                                <boxGeometry args={[0.26, 0.26, 0.26]} />
                            ) : (
                                <sphereGeometry args={[0.15, 16, 12]} />
                            )}
                            <meshStandardMaterial
                                color={['#a16207', '#7e22ce', '#65a30d', '#ea580c', '#facc15'][i]}
                            />
                        </mesh>
                    ))}
                    {[-0.4, 0.4].map((x) => (
                        <mesh key={x} position={[x, 0.28, 0]}>
                            <boxGeometry args={[0.1, 0.5, 0.7]} />
                            <meshStandardMaterial color="#7c4a1e" />
                        </mesh>
                    ))}
                </group>
            )}
        </group>
    );
}

/** Palasset: lav, bred bygning med søyler foran. */
function Palass() {
    return (
        <group position={[15, 0, -4]}>
            <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[9, 3.2, 6]} />
                <meshStandardMaterial color="#e9d3a6" flatShading />
            </mesh>
            <mesh position={[0, 3.35, 0]}>
                <boxGeometry args={[9.6, 0.3, 6.6]} />
                <meshStandardMaterial color="#1e6091" />
            </mesh>
            {[-3.5, -1.75, 0, 1.75, 3.5].map((x) => (
                <mesh key={x} position={[x, 1.6, 3.3]}>
                    <cylinderGeometry args={[0.25, 0.3, 3.2, 12]} />
                    <meshStandardMaterial color="#c2984f" />
                </mesh>
            ))}
        </group>
    );
}

/** Folkemengden ute på plassen. */
function Folk({ antall, rad }: { antall: number; rad: 'plass' | 'vei' }) {
    const plasser = useMemo(
        () =>
            Array.from({ length: antall }, (_, i) => {
                if (rad === 'vei') {
                    const side = i % 2 ? 1 : -1;
                    return [side * (2.4 + frø(i) * 0.6), 0, 2 + Math.floor(i / 2) * 1.3] as const;
                }
                return [(frø(i) - 0.5) * 10, 0, 3.5 + frø(i + 40) * 5] as const;
            }),
        [antall, rad]
    );
    return (
        <>
            {plasser.map((p, i) => (
                <group key={i} position={p as unknown as [number, number, number]} scale={0.8}>
                    <Figur
                        kjortel={['#f8fafc', '#fef3c7', '#e2e8f0'][i % 3]}
                        hud={i % 2 ? '#a06a42' : '#8a5a36'}
                    />
                </group>
            ))}
        </>
    );
}

/** Kaoset: mørke skyer i en ring. Ved offeret skyves ringen ut. */
function Kaos({ beat, playing }: { beat: number; playing: boolean }) {
    const gruppe = useRef<THREE.Group>(null);
    const radius = beat >= 3 ? 22 : 11;
    const [start] = useState(11);
    const vist = useRef(start);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        vist.current = damp(vist.current, radius, 0.9, dt);
        gruppe.current?.children.forEach((c, i) => {
            const a = (i / 20) * Math.PI * 2;
            c.position.set(Math.cos(a) * vist.current, 1.2, -2 + Math.sin(a) * vist.current);
        });
    });
    return (
        <group ref={gruppe}>
            {Array.from({ length: 20 }, (_, i) => (
                <mesh key={i} scale={[2.2, 1.2, 2.2]}>
                    <sphereGeometry args={[1, 16, 12]} />
                    <meshStandardMaterial color="#1f1530" transparent opacity={0.85} />
                </mesh>
            ))}
        </group>
    );
}

/** Opptoget: båten med helligdommen, båret av fire prester. */
function Opptog({ playing }: { playing: boolean }) {
    const gruppe = useRef<THREE.Group>(null);
    const [start] = useState(-1);
    const z = useRef(start);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        z.current = damp(z.current, 6, 0.6, dt);
        gruppe.current?.position.set(0, 0, z.current);
    });
    return (
        <group ref={gruppe} position={[0, 0, start]}>
            {[-0.8, 0.8].map((x) =>
                [-1, 1].map((zz) => (
                    <group key={`${x}${zz}`} position={[x, 0, zz]} scale={0.8}>
                        <Figur kjortel="#ffffff" hud="#9a6a40" />
                    </group>
                ))
            )}
            <mesh position={[0, 1.95, 0]}>
                <boxGeometry args={[0.2, 0.1, 3.6]} />
                <meshStandardMaterial color="#7c4a1e" />
            </mesh>
            <mesh position={[0, 2.2, 0]} scale={[0.9, 0.35, 2.4]}>
                <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial
                    color="#d4a017"
                    emissive="#8a5a00"
                    emissiveIntensity={0.4}
                    side={THREE.DoubleSide}
                />
            </mesh>
            <mesh position={[0, 2.75, 0]}>
                <boxGeometry args={[0.7, 0.8, 0.9]} />
                <meshStandardMaterial color="#1e3a8a" emissive="#1d4ed8" emissiveIntensity={0.2} />
            </mesh>
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const mal = useMemo(() => kameraFor(modus), [modus]);
    useKamera(mal, beat, playing);
    const visFarao = modus === 'farao';
    const visGuder = modus === 'farao' && beat === 2;
    const offer = modus === 'farao' && beat >= 3;
    const prester = modus === 'stell' && beat <= 2;
    const ute = modus === 'stell' && beat >= 3;

    return (
        <>
            <color attach="background" args={['#9cc8e8']} />
            <fog attach="fog" args={['#cfe3ef', 40, 110]} />
            <ambientLight intensity={0.75} />
            <hemisphereLight args={['#fff4d6', '#c7a46a', 0.7]} />
            <directionalLight position={[10, 18, 12]} intensity={1.4} />
            {modus === 'stell' && beat <= 2 && (
                <pointLight position={[0, 3.5, -8]} intensity={18} distance={14} color="#ffd08a" />
            )}

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[140, 140]} />
                <meshStandardMaterial color="#e2c58f" />
            </mesh>
            {/* Nilen langt borte */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 30]}>
                <planeGeometry args={[140, 8]} />
                <meshStandardMaterial color="#3b82c4" emissive="#1e40af" emissiveIntensity={0.2} />
            </mesh>

            <Pylon lukket={ute} />
            <Tempelmur />
            <Helligdom beat={beat} modus={modus} playing={playing} />
            <Palass />
            {/* Vei mellom palass og tempel */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7, 0.03, 0.5]}>
                <planeGeometry args={[14, 1.6]} />
                <meshStandardMaterial color="#cdb07a" />
            </mesh>

            {visFarao && (
                <group
                    position={beat >= 3 ? [0, 0, 4.4] : [0, 0, 1.6]}
                    rotation={[0, beat >= 3 ? Math.PI : 0, 0]}
                >
                    <Figur
                        krone="dobbel"
                        kjortel="#fde68a"
                        hud="#9a6a40"
                        lys={beat === 2 ? 0.25 : 0}
                    />
                </group>
            )}
            {offer && (
                <group position={[0, 0, 2.9]}>
                    <mesh position={[0, 0.5, 0]}>
                        <boxGeometry args={[1.2, 1, 1]} />
                        <meshStandardMaterial color={STEIN_MORK} />
                    </mesh>
                    <mesh position={[0, 1.35, 0]}>
                        <coneGeometry args={[0.35, 0.8, 12]} />
                        <meshStandardMaterial
                            color="#f97316"
                            emissive="#f59e0b"
                            emissiveIntensity={1.2}
                        />
                    </mesh>
                </group>
            )}
            {offer && <Kaos beat={beat} playing={playing} />}
            {visGuder && (
                <group position={[0, 8.6, -3]}>
                    {[-3, 0, 3].map((x, i) => (
                        <group key={x} position={[x, 0, 0]} scale={1.2}>
                            <Figur
                                hode={i === 1 ? 'falk' : 'menneske'}
                                hud="#facc15"
                                kjortel="#fde68a"
                                lys={0.6}
                                krone={i === 0 ? 'trone' : undefined}
                            />
                        </group>
                    ))}
                </group>
            )}
            {(visFarao && beat !== 3) || ute ? (
                <Folk
                    antall={ute && beat === 4 ? 10 : 8}
                    rad={ute && beat === 4 ? 'vei' : 'plass'}
                />
            ) : null}
            {prester &&
                [-2.2, 2.2].map((x) => (
                    <group key={x} position={[x, 0, -9.6]} rotation={[0, x < 0 ? 2.6 : -2.6, 0]}>
                        <Figur kjortel="#ffffff" hud="#9a6a40" />
                    </group>
                ))}
            {modus === 'stell' && beat === 4 && <Opptog playing={playing} />}

            {/* Merkelapper */}
            {modus === 'farao' && beat === 0 && <Merke pos={[1.6, 1.4, 1.6]} tekst="Farao" />}
            {modus === 'farao' && beat === 1 && (
                <Merke pos={[15, 4.6, -1]} tekst="Per-aa: palasset" farge="bg-amber-100" />
            )}
            {modus === 'farao' && beat === 2 && (
                <>
                    <Merke pos={[6.2, 9.8, -3]} tekst="Gudene" farge="bg-amber-100" />
                    <Merke pos={[2.6, 2.6, 1.6]} tekst="Farao: sett på som Horus på jorda" />
                    <Merke pos={[-6.2, 0.4, 6]} tekst="Menneskene" />
                </>
            )}

            {modus === 'farao' && beat === 4 && (
                <>
                    <Merke pos={[15, 4.6, -4]} tekst="Palasset" />
                    <Merke pos={[-4.2, 7.4, -2]} tekst="Tempelet" />
                </>
            )}
            {modus === 'stell' && beat === 0 && <Merke pos={[2.2, 2.75, -9.6]} tekst="Prester" />}
            {modus === 'stell' && beat === 1 && (
                <Merke pos={[-1.6, 2.6, -10.2]} tekst="Gudestatuen" farge="bg-amber-100" />
            )}
            {modus === 'stell' && beat === 3 && (
                <Merke pos={[4.6, 0.3, 9]} tekst="Folk flest kom sjelden inn" />
            )}
        </>
    );
}

export function EgyptTempel({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'farao';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const tekster = LAPP[modus];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [4, 3.2, 10] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Lapp tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </div>
    );
}
