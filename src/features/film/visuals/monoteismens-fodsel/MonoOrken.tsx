import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Lapp } from './felles';
import { damp, frø, glatt, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Tre steder i 3D:
 * - `krukka`: rasteplassen i Sinai-ørkenen i skumringen. Noen skriver på en stor krukke.
 *   Så dagslys over ruinene, der funnet blir gravd fram, og innskriften i nærbilde.
 * - `tempel`: tempelet i Jerusalem i snitt, med Asherah-pælen midt i rommet og vevd stoff
 *   på den. Så et vanlig hus i Juda med små leirfigurer på hylla.
 * - `renselse`: tempelet utenfra. Altrene til de andre gudene blekner, Asherah-pælen står
 *   utenfor og brenner, og til slutt står bare ett alter igjen.
 *
 * Ingen mennesker vises i renselsen: bare ting (guiden §4).
 * Koordinater: rasteplassen rundt origo, tempelet rundt (40, 0, 0), huset rundt (54, 0, 6).
 */

type Modus = 'krukka' | 'tempel' | 'renselse';

const KRUKKE = new THREE.Vector3(2, 0, 2);
const TEMPEL = { x: 40, z: 0, b: 10, h: 6, d: 8 };
const HUS = { x: 54, z: 6 };
const PAEL_UTE = new THREE.Vector3(40, 0, 13);

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'krukka') {
            switch (beat) {
                case 0:
                    return { pos: v(15 - rolig(t) * 0.15, 6, 19), se: v(0, 1.5, 0) };
                case 1:
                    return { pos: v(5, 2.4, 7.5), se: v(1.6, 1.1, 2) };
                case 2:
                    return { pos: v(9, 6, 12), se: v(0.5, 0.8, 1) };
                default:
                    return { pos: v(2.9, 1.5, 5.6), se: v(2, 1.05, 2) };
            }
        }
        if (modus === 'tempel') {
            switch (beat) {
                case 0:
                    return { pos: v(40, 5, 15), se: v(40, 2.6, -1) };
                case 1:
                    return { pos: v(41.8, 3.2, 5.2), se: v(40, 2.6, -1) };
                case 2:
                    return { pos: v(40, 10, 17), se: v(40, 1.5, -1) };
                case 3:
                    return { pos: v(54.5, 2.6, 12.5), se: v(54, 1.3, 4.6) };
                default:
                    return { pos: v(48, 11, 27), se: v(47, 1.5, 2) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(40 + rolig(t) * 0.15, 9, 34), se: v(40, 3, 3) };
            case 1:
                return { pos: v(40, 7, 29), se: v(40, 1.8, 7) };
            case 2:
                return { pos: v(45, 4, 23), se: v(40, 2.2, 13) };
            default:
                return { pos: v(40, 10, 36), se: v(40, 3, 5) };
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

/** Krukka: dreid leire. Innskriften er små mørke streker som kommer én og én. */
function Krukke({ skrift, playing, beat }: { skrift: boolean; playing: boolean; beat: number }) {
    const geo = useMemo(() => {
        const pts = [
            [0, 0],
            [0.45, 0.02],
            [0.75, 0.35],
            [0.9, 0.8],
            [0.85, 1.25],
            [0.6, 1.6],
            [0.42, 1.75],
            [0.48, 1.9],
            [0.5, 1.95],
        ].map(([x, y]) => new THREE.Vector2(x, y));
        return new THREE.LatheGeometry(pts, 40);
    }, []);
    const tegn = useMemo(
        () =>
            Array.from({ length: 22 }, (_, i) => {
                const rad = Math.floor(i / 11);
                const k = i % 11;
                const vinkel = -0.55 + k * 0.11;
                const y = 1.15 - rad * 0.22;
                const r = 0.905 - rad * 0.01;
                return {
                    pos: [Math.sin(vinkel) * r, y, Math.cos(vinkel) * r] as [number, number, number],
                    rot: vinkel,
                    h: 0.08 + frø(i) * 0.08,
                };
            }),
        []
    );
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        if (beat !== forrige.current) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        // På beat 1 skrives tegnene fram. Etterpå står alle der.
        const vist = beat === 1 ? Math.floor(tid.current * 4) : beat > 1 ? 99 : 0;
        refs.current.forEach((m, i) => {
            if (m) m.visible = skrift && i < vist;
        });
    });
    return (
        <group position={KRUKKE.toArray()}>
            <mesh geometry={geo}>
                <meshStandardMaterial color="#b9773f" emissive="#4a2a12" emissiveIntensity={0.35} side={THREE.DoubleSide} />
            </mesh>
            {tegn.map((t, i) => (
                <mesh
                    key={i}
                    position={t.pos}
                    rotation={[0, t.rot, 0]}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                >
                    <boxGeometry args={[0.035, t.h, 0.01]} />
                    <meshBasicMaterial color="#2a160a" />
                </mesh>
            ))}
        </group>
    );
}

/** Rasteplassen: et lite hus av leire med åpen front, og et bål. */
function Rasteplass({ ruin, bal }: { ruin: boolean; bal: boolean }) {
    const h = ruin ? 0.9 : 2.8;
    const vegg = <meshStandardMaterial color="#b58a5c" emissive="#3a2412" emissiveIntensity={0.3} flatShading />;
    return (
        <group position={[-4, 0, -3]}>
            <mesh position={[0, h / 2, -2]}>
                <boxGeometry args={[6, h, 0.4]} />
                {vegg}
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 3, h / 2, 0]}>
                    <boxGeometry args={[0.4, h, 4]} />
                    {vegg}
                </mesh>
            ))}
            {!ruin && (
                <mesh position={[0, h + 0.15, 0]}>
                    <boxGeometry args={[6.6, 0.3, 4.6]} />
                    <meshStandardMaterial color="#7c5a36" flatShading />
                </mesh>
            )}
            {bal && (
                <group position={[1.5, 0, 4.5]}>
                    {[0, 1, 2].map((i) => (
                        <mesh key={i} position={[(i - 1) * 0.25, 0.4, 0]}>
                            <coneGeometry args={[0.25, 0.9, 8]} />
                            <meshBasicMaterial color={i === 1 ? '#fde047' : '#f97316'} />
                        </mesh>
                    ))}
                    <pointLight position={[0, 1, 0]} intensity={8} distance={10} color="#ffa24a" />
                </group>
            )}
        </group>
    );
}

/** Pinner og snorer rundt utgravingen. */
function Utgraving() {
    const pinner: [number, number][] = [
        [0, 0],
        [4, 0],
        [4, 4],
        [0, 4],
    ];
    return (
        <group position={[0, 0, 0]}>
            {pinner.map(([x, z], i) => (
                <mesh key={i} position={[x, 0.4, z]}>
                    <cylinderGeometry args={[0.05, 0.05, 0.8, 6]} />
                    <meshStandardMaterial color="#e5e7eb" />
                </mesh>
            ))}
            {pinner.map(([x, z], i) => {
                const [x2, z2] = pinner[(i + 1) % 4];
                const len = Math.hypot(x2 - x, z2 - z);
                return (
                    <mesh key={`s${i}`} position={[(x + x2) / 2, 0.7, (z + z2) / 2]} rotation={[0, Math.atan2(x2 - x, z2 - z), 0]}>
                        <boxGeometry args={[0.02, 0.02, len]} />
                        <meshBasicMaterial color="#dc2626" />
                    </mesh>
                );
            })}
        </group>
    );
}

/** Asherah-pælen: en hellig trestolpe. `stoff` gir fargede bånd rundt den. */
function Pael({ stoff, lys }: { stoff: boolean; lys: boolean }) {
    return (
        <group>
            <mesh position={[0, 2, 0]}>
                <cylinderGeometry args={[0.18, 0.26, 4, 12]} />
                <meshStandardMaterial color="#6b4423" emissive="#0f766e" emissiveIntensity={lys ? 0.25 : 0} />
            </mesh>
            {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0, 4.05 + i * 0.01, 0]} rotation={[0, 0, (i - 1) * 0.6]}>
                    <cylinderGeometry args={[0.05, 0.08, 0.9, 6]} />
                    <meshStandardMaterial color="#6b4423" />
                </mesh>
            ))}
            {stoff &&
                ['#0f766e', '#b91c1c', '#ca8a04', '#1d4ed8'].map((f, i) => (
                    <mesh key={f} position={[0, 1.6 + i * 0.45, 0]}>
                        <cylinderGeometry args={[0.32, 0.32, 0.3, 16]} />
                        <meshStandardMaterial color={f} />
                    </mesh>
                ))}
        </group>
    );
}

/** Tempelet: snitt (uten front og tak) eller helt, sett utenfra. */
function Tempel({ snitt, paelInne, stoff }: { snitt: boolean; paelInne: boolean; stoff: boolean }) {
    const { x, z, b, h, d } = TEMPEL;
    const vegg = <meshStandardMaterial color="#d9cdb4" emissive="#3a3020" emissiveIntensity={0.25} flatShading />;
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[b + 1, 0.2, d + 1]} />
                <meshStandardMaterial color="#a8a29e" />
            </mesh>
            <mesh position={[0, h / 2, -d / 2]}>
                <boxGeometry args={[b, h, 0.5]} />
                {vegg}
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[(s * b) / 2, h / 2, 0]}>
                    <boxGeometry args={[0.5, h, d]} />
                    {vegg}
                </mesh>
            ))}
            {!snitt && (
                <>
                    <mesh position={[0, h + 0.25, 0]}>
                        <boxGeometry args={[b + 0.8, 0.5, d + 0.8]} />
                        <meshStandardMaterial color="#b8a582" flatShading />
                    </mesh>
                    {[-1, 1].map((s) => (
                        <mesh key={s} position={[s * (b / 4 + 0.6), h / 2, d / 2]}>
                            <boxGeometry args={[b / 2 - 1.2, h, 0.5]} />
                            {vegg}
                        </mesh>
                    ))}
                    <mesh position={[0, h - 0.8, d / 2]}>
                        <boxGeometry args={[2.4, 1.6, 0.5]} />
                        {vegg}
                    </mesh>
                    {/* to søyler foran inngangen */}
                    {[-1.8, 1.8].map((sx) => (
                        <mesh key={sx} position={[sx, h / 2, d / 2 + 1.4]}>
                            <cylinderGeometry args={[0.35, 0.4, h, 14]} />
                            <meshStandardMaterial color="#c8b896" />
                        </mesh>
                    ))}
                </>
            )}
            {/* Alteret innerst */}
            <mesh position={[0, 0.75, -d / 2 + 1.2]}>
                <boxGeometry args={[2.2, 1.3, 1.2]} />
                <meshStandardMaterial color="#8a7458" flatShading />
            </mesh>
            {paelInne && (
                <group position={[0, 0.2, -1]}>
                    <Pael stoff={stoff} lys />
                </group>
            )}
        </group>
    );
}

/** Et vanlig hus i Juda, i snitt, med en hylle og små leirfigurer av en kvinne. */
function Hus({ lys }: { lys: boolean }) {
    const vegg = <meshStandardMaterial color="#c9a06a" emissive="#3a2412" emissiveIntensity={0.3} flatShading />;
    return (
        <group position={[HUS.x, 0, HUS.z]}>
            <mesh position={[0, 1.4, -2]}>
                <boxGeometry args={[5, 2.8, 0.3]} />
                {vegg}
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 2.5, 1.4, 0]}>
                    <boxGeometry args={[0.3, 2.8, 4]} />
                    {vegg}
                </mesh>
            ))}
            <mesh position={[0, 1.2, -1.6]}>
                <boxGeometry args={[3, 0.12, 0.6]} />
                <meshStandardMaterial color="#6b4423" />
            </mesh>
            {[-1.1, -0.55, 0, 0.55, 1.1].map((fx, i) => (
                <group key={i} position={[fx, 1.26, -1.55]} scale={0.9 + frø(i) * 0.2}>
                    <mesh position={[0, 0.22, 0]}>
                        <cylinderGeometry args={[0.08, 0.16, 0.44, 16]} />
                        <meshStandardMaterial color="#c2703d" emissive="#7c2d12" emissiveIntensity={lys ? 0.4 : 0.1} />
                    </mesh>
                    <mesh position={[0, 0.52, 0]}>
                        <sphereGeometry args={[0.09, 24, 16]} />
                        <meshStandardMaterial color="#c2703d" />
                    </mesh>
                </group>
            ))}
            {lys && <pointLight position={[0, 2.2, 0.5]} intensity={5} distance={6} color="#ffd9a0" />}
        </group>
    );
}

/** Små altre for de andre gudene foran tempelet. De synker og blekner. */
function AndreAltre({ borte, playing }: { borte: boolean; playing: boolean }) {
    const refs = useRef<(THREE.Group | null)[]>([]);
    const vist = useRef(borte ? 0 : 1);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        vist.current = forste.current ? (borte ? 0 : 1) : damp(vist.current, borte ? 0 : 1, 1.4, dt);
        forste.current = false;
        refs.current.forEach((g) => {
            if (!g) return;
            g.scale.y = Math.max(0.001, vist.current);
            g.visible = vist.current > 0.02;
        });
    });
    const steder: [number, number, string][] = [
        [33, 8, '#be123c'],
        [36, 10.5, '#6d28d9'],
        [44, 10.5, '#15803d'],
        [47, 8, '#0369a1'],
    ];
    return (
        <>
            {steder.map(([x, z, f], i) => (
                <group
                    key={i}
                    position={[x, 0, z]}
                    ref={(g) => {
                        refs.current[i] = g;
                    }}
                >
                    <mesh position={[0, 0.4, 0]}>
                        <boxGeometry args={[1.2, 0.8, 1.2]} />
                        <meshStandardMaterial color="#a8a29e" flatShading />
                    </mesh>
                    <mesh position={[0, 1.3, 0]}>
                        <cylinderGeometry args={[0.22, 0.35, 1, 12]} />
                        <meshStandardMaterial color={f} />
                    </mesh>
                    <mesh position={[0, 2, 0]}>
                        <sphereGeometry args={[0.24, 24, 16]} />
                        <meshStandardMaterial color={f} />
                    </mesh>
                </group>
            ))}
        </>
    );
}

/** Bål ved foten av pælen. Flammene vokser opp og blir stående. */
function Flammer({ playing, beat }: { playing: boolean; beat: number }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        if (beat !== forrige.current) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        if (ref.current) {
            const s = beat === 2 ? 0.3 + 0.7 * glatt(tid.current, 0, 2) : 1;
            ref.current.scale.set(1, s, 1);
        }
    });
    return (
        <group ref={ref}>
            {Array.from({ length: 7 }, (_, i) => {
                const a = (i / 7) * Math.PI * 2;
                return (
                    <mesh key={i} position={[Math.cos(a) * 0.5, 0.8 + frø(i) * 0.4, Math.sin(a) * 0.5]}>
                        <coneGeometry args={[0.3, 1.6 + frø(i + 3) * 1.2, 8]} />
                        <meshBasicMaterial color={i % 2 ? '#f97316' : '#facc15'} transparent opacity={0.9} />
                    </mesh>
                );
            })}
            <pointLight position={[0, 2, 0]} intensity={14} distance={14} color="#ff9a3c" />
        </group>
    );
}

/** Ørkenen: sand, fjell og noen steiner. */
function Landskap() {
    const fjell = useMemo(
        () =>
            Array.from({ length: 9 }, (_, i) => ({
                x: -60 + i * 18 + frø(i) * 6,
                z: -45 - frø(i + 2) * 15,
                h: 9 + frø(i + 5) * 10,
                r: 10 + frø(i + 7) * 6,
            })),
        []
    );
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0, 0]}>
                <planeGeometry args={[220, 160]} />
                <meshStandardMaterial color="#d2b48a" emissive="#4a3a20" emissiveIntensity={0.25} />
            </mesh>
            {fjell.map((f, i) => (
                <mesh key={i} position={[f.x, 0, f.z]} scale={[f.r, f.h, f.r * 0.8]}>
                    <sphereGeometry args={[1, 18, 12]} />
                    <meshStandardMaterial color="#8a6a4a" flatShading />
                </mesh>
            ))}
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const mal = useMemo(() => kameraFor(modus), [modus]);
    useKamera(mal, beat, playing);

    const dag = modus === 'krukka' && beat >= 2;
    const himmel =
        modus === 'tempel'
            ? '#3a2c20'
            : modus === 'renselse'
              ? beat >= 3
                  ? '#e3b48a'
                  : '#c98d63'
              : dag
                ? '#cfe3f2'
                : '#e9a66b';

    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 50, 140]} />
            <ambientLight intensity={modus === 'tempel' ? 0.5 : 0.7} />
            <hemisphereLight args={['#fff4de', '#8a6a44', 0.6]} />
            <directionalLight
                position={[18, 30, 20]}
                intensity={dag ? 1.2 : 0.7}
                color={dag ? '#fff6e5' : '#ffc58a'}
            />
            <Landskap />

            {modus === 'krukka' && (
                <>
                    <Rasteplass ruin={dag} bal={!dag} />
                    <Krukke skrift={beat >= 1} playing={playing} beat={beat} />
                    {dag && <Utgraving />}
                    {beat === 2 && <Merke pos={[2, 3, 2]} tekst="Kuntillet Ajrud" />}
                </>
            )}

            {modus === 'tempel' && (
                <>
                    <pointLight position={[40, 4.5, 2]} intensity={10} distance={14} color="#ffd9a0" />
                    <Tempel snitt paelInne stoff={beat >= 1} />
                    <Hus lys={beat >= 3} />
                    {beat === 0 && <Merke pos={[42.4, 3.6, -1]} tekst="Asherah-pælen" farge="bg-teal-100" />}
                    {beat === 3 && <Merke pos={[55.6, 2.4, 4.4]} tekst="Leirfigurer" farge="bg-orange-100" />}
                    {beat >= 4 && (
                        <>
                            <Merke pos={[40, 7.4, 0]} tekst="Tempelet" />
                            <Merke pos={[HUS.x + 1.5, 3.6, HUS.z - 2]} tekst="Hjemme" />
                        </>
                    )}
                </>
            )}

            {modus === 'renselse' && (
                <>
                    <Tempel snitt={false} paelInne={false} stoff={false} />
                    <AndreAltre borte={beat >= 1} playing={playing} />
                    {beat <= 2 && (
                        <group position={PAEL_UTE.toArray()}>
                            <group rotation={[0, 0, beat >= 2 ? 0.25 : beat === 1 ? 0.12 : 0]}>
                                <Pael stoff={false} lys={false} />
                            </group>
                            {beat >= 2 && <Flammer playing={playing} beat={beat} />}
                        </group>
                    )}
                    {beat >= 3 && (
                        <group position={PAEL_UTE.toArray()}>
                            <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                                <circleGeometry args={[1.2, 24]} />
                                <meshStandardMaterial color="#3f3f46" />
                            </mesh>
                        </group>
                    )}
                    {/* Ett alter for Yahweh foran tempelet */}
                    <group position={[40, 0, 7.5]}>
                        <mesh position={[0, 0.6, 0]}>
                            <boxGeometry args={[2, 1.2, 1.4]} />
                            <meshStandardMaterial
                                color="#d6c7a8"
                                emissive="#eab308"
                                emissiveIntensity={beat === 1 || beat >= 3 ? 0.55 : 0.05}
                                flatShading
                            />
                        </mesh>
                        {(beat === 1 || beat >= 3) && (
                            <pointLight position={[0, 2.5, 1]} intensity={8} distance={10} color="#fde68a" />
                        )}
                    </group>
                    {beat === 0 && <Merke pos={[33, 3.4, 8]} tekst="Andre guder" farge="bg-rose-100" />}
                    {beat === 0 && <Merke pos={[42.2, 5, 13]} tekst="Asherah-pælen" farge="bg-teal-100" />}
                    {(beat === 1 || beat >= 3) && (
                        <Merke pos={[40, 2.6, 8.6]} tekst="Bare Yahweh" farge="bg-amber-100" />
                    )}
                </>
            )}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    krukka: [
        'Sinai-ørkenen, ca. 800 før vår tidsregning',
        'Noen skriver på en stor krukke',
        'Funnet legges fram for forskere i 1978',
        'Én setning får forskere til å stusse',
        'Innskriften på krukka',
    ],
    tempel: [
        'Kongebøkene: en Asherah-pæl i tempelet i Jerusalem',
        'Kvinner vevde stoff til henne',
        'Midt i det helligste rommet',
        'Leirfigurer av en kvinne i hjem i Juda',
        'Både i tempelet og hjemme hos folk flest',
    ],
    renselse: [
        'Kong Josjia, ca. 622 før vår tidsregning',
        'Josjia: folk skal bare dyrke Yahweh',
        'Asherah-pælen blir tatt ut og brent',
        'Mange guder skulle bli til én',
    ],
};

export function MonoOrken({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'krukka';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const lapper = LAPPER[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 45, near: 0.1, far: 300, position: [15, 6, 19] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Lapp tekst={lapp} />
            <AnimatePresence>
                {modus === 'krukka' && beat >= 4 && (
                    <div
                        className="absolute inset-x-0 flex justify-center pointer-events-none"
                        style={{ bottom: '8%' }}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.8 }}
                            className="px-8 py-5 rounded-2xl text-center shadow-2xl"
                            style={{ background: '#fef3c7', color: '#3b1f0b', maxWidth: 860, borderLeft: '8px solid #0f766e' }}
                        >
                            <div className="font-black" style={{ fontSize: 36, lineHeight: 1.2 }}>
                                «Jeg velsigner deg ved Yahweh av Samaria og hans Asherah»
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
