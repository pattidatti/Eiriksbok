import { useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { KameraRigg, Merke, Person, type KameraMal } from './Felles3D';
import { damp, FARGE, useBeatTid, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Uka som sju klosser i 3D. En dag som er annerledes, løftes opp.
 *
 * «sondag»: søndagen reiser seg og blir rød: kristnes helligdag, Herrens dag.
 * «tre»: sabbaten fra fredag ettermiddag til lørdag kveld, fredagsbønnen midt på dagen, og
 *   søndagen. Til slutt en seng på søndagen: i dag sover mange lenge.
 * «hverdag»: én dag løftes opp over de grå dagene og pyntes: pynt, mat, finklær og slekt.
 */

type Modus = 'sondag' | 'tre' | 'hverdag';

const DAGER = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];
const AVSTAND = 2.2;
const X = (i: number) => (i - 3) * AVSTAND;
const FRE = 4;
const LOR = 5;
const SON = 6;
const LOFTET = 3;

interface Kloss {
    hoyde: number;
    loft: number;
    farge: string;
}

function klosser(modus: Modus, beat: number): Kloss[] {
    return DAGER.map((_, i) => {
        const k: Kloss = { hoyde: 1, loft: 0, farge: '#cbd5e1' };
        if (modus === 'sondag') {
            if (i === SON && beat >= 1) {
                k.hoyde = 3.2;
                k.farge = FARGE.kristen;
            }
        } else if (modus === 'tre') {
            if (i === SON) {
                k.hoyde = 3.2;
                k.farge = FARGE.kristen;
            }
            if (i === LOR && beat >= 1) {
                k.hoyde = 2.4;
                k.farge = FARGE.jodisk;
            }
            if (i === FRE && beat >= 2) {
                k.hoyde = 2.4;
                k.farge = FARGE.islam;
            }
        } else if (i === LOFTET) {
            k.loft = 2.6;
            k.farge = FARGE.gull;
        } else {
            k.farge = '#9ca3af';
        }
        return k;
    });
}

function kamera(modus: Modus, beat: number, t: number): KameraMal {
    if (modus === 'sondag') {
        switch (beat) {
            case 0:
                return { pos: v(-2 + rolig(t) * 0.15, 6, 15), se: v(0, 1, 0) };
            case 1:
                return { pos: v(3.5, 4.5, 12), se: v(4.5, 2, 0) };
            default:
                return { pos: v(10, 4.2, 8.5 - rolig(t) * 0.1), se: v(6.6, 2.4, 0) };
        }
    }
    if (modus === 'tre') {
        switch (beat) {
            case 0:
                return { pos: v(0, 6, 15), se: v(1, 1.2, 0) };
            case 1:
                return { pos: v(3.3, 4.6, 9.5), se: v(3.3, 1.6, 0) };
            case 2:
                return { pos: v(1.2, 4.8, 9), se: v(2.2, 2, 0) };
            case 3:
                return { pos: v(-1 + rolig(t) * 0.1, 7, 15.5), se: v(1.5, 1.4, 0) };
            default:
                return { pos: v(10, 6.5, 11), se: v(4, 2.2, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0, 1.9, 14), se: v(0, 2.1, 0) };
        case 1:
            return { pos: v(2.8, 6.4, 6.5), se: v(0, 3.8, 0) };
        case 2:
            return { pos: v(-2.8, 6.2, 6.2), se: v(0, 3.9, 0) };
        default:
            return { pos: v(0 + rolig(t) * 0.2, 10, 24), se: v(0, 1.5, -5) };
    }
}

/** En dagkloss. Høyden og løftet glir mot målet; første bilde hopper rett dit. */
function Dag({ i, mal, hopp }: { i: number; mal: Kloss; hopp: MutableRefObject<boolean> }) {
    const gruppe = useRef<THREE.Group>(null);
    const kropp = useRef<THREE.Mesh>(null);
    const mat = useRef<THREE.MeshStandardMaterial>(null);
    const farge = useMemo(() => new THREE.Color(), []);
    useFrame((_, rawDt) => {
        const k = hopp.current ? 1 : damp(2.2, Math.min(rawDt, 0.05));
        const g = gruppe.current;
        const m = kropp.current;
        if (!g || !m || !mat.current) return;
        m.scale.y += (mal.hoyde - m.scale.y) * k;
        m.position.y = m.scale.y / 2;
        g.position.y += (mal.loft - g.position.y) * k;
        farge.set(mal.farge);
        mat.current.color.lerp(farge, k);
        const lys = mal.farge === '#cbd5e1' || mal.farge === '#9ca3af' ? 0 : 0.25;
        mat.current.emissive.copy(mat.current.color);
        mat.current.emissiveIntensity = lys;
    });
    return (
        <group ref={gruppe} position={[X(i), 0, 0]}>
            <mesh ref={kropp} position={[0, 0.5, 0]}>
                <boxGeometry args={[1.8, 1, 1.8]} />
                <meshStandardMaterial ref={mat} color="#cbd5e1" />
            </mesh>
        </group>
    );
}

/** Dagnavnene som en rad under klossene. */
function Navn({ beat, modus }: { beat: number; modus: Modus }) {
    if (modus === 'hverdag' && beat >= 1) return null;
    if (modus === 'sondag' && beat === 2) return null;
    if (modus === 'tre' && beat === 4) return null;
    return (
        <>
            {DAGER.map((d, i) => (
                <Merke key={d} pos={[X(i), -0.55, 1.2]} farge="#334155">
                    {d}
                </Merke>
            ))}
        </>
    );
}

/** En liten moské på fredagsklossen: kloss og kuppel. */
function Moske() {
    return (
        <group position={[X(FRE) - 0.42, 2.4, 0]}>
            <mesh position={[0, 0.3, 0]}>
                <boxGeometry args={[0.7, 0.6, 0.8]} />
                <meshStandardMaterial color="#ecfdf5" />
            </mesh>
            <mesh position={[0, 0.6, 0]}>
                <sphereGeometry args={[0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#10b981" />
            </mesh>
            <mesh position={[-0.5, 0.6, 0]}>
                <cylinderGeometry args={[0.08, 0.1, 1.2, 12]} />
                <meshStandardMaterial color="#ecfdf5" />
            </mesh>
        </group>
    );
}

/** Sabbaten som et lysende bånd fra fredag ettermiddag til lørdag kveld. */
function Sabbat() {
    const fra = X(FRE) + 0.25;
    const til = X(LOR) + 0.75;
    return (
        <mesh position={[(fra + til) / 2, 2.52, 0]}>
            <boxGeometry args={[til - fra, 0.22, 1.9]} />
            <meshStandardMaterial
                color="#60a5fa"
                emissive="#3b82f6"
                emissiveIntensity={0.6}
                transparent
                opacity={0.85}
            />
        </mesh>
    );
}

/** En sol som går opp bak søndagen. */
function Sol({ tid }: { tid: MutableRefObject<number> }) {
    const ref = useRef<THREE.Mesh>(null);
    useFrame(() => {
        if (!ref.current) return;
        const t = Math.min(tid.current / 2.5, 1);
        ref.current.position.y = 1.2 + t * 3.4;
    });
    return (
        <mesh ref={ref} position={[X(SON), 1.2, -3]}>
            <sphereGeometry args={[1.1, 32, 24]} />
            <meshBasicMaterial color="#fcd34d" />
        </mesh>
    );
}

/** Seng på søndagen: madrass, pute og dyne. */
function Seng() {
    return (
        <group position={[X(SON), 3.2, 0]}>
            <mesh position={[0, 0.15, 0]}>
                <boxGeometry args={[1.5, 0.3, 1.5]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 0.38, -0.5]}>
                <boxGeometry args={[1.1, 0.22, 0.4]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0.36, 0.25]}>
                <boxGeometry args={[1.45, 0.2, 1]} />
                <meshStandardMaterial color="#60a5fa" />
            </mesh>
        </group>
    );
}

/** Pynt, mat og folk på den løftede dagen. */
function Fest({ beat }: { beat: number }) {
    const topp = 2.6 + 1;
    const x = X(LOFTET);
    return (
        <group position={[x, topp, 0]}>
            {beat >= 1 && (
                <>
                    {Array.from({ length: 10 }).map((_, i) => {
                        const a = (i / 10) * Math.PI * 2;
                        const f = ['#ef4444', '#22c55e', '#3b82f6', '#eab308'][i % 4];
                        return (
                            <mesh key={i} position={[Math.cos(a) * 0.95, 0.1, Math.sin(a) * 0.95]}>
                                <sphereGeometry args={[0.1, 16, 12]} />
                                <meshStandardMaterial
                                    color={f}
                                    emissive={f}
                                    emissiveIntensity={0.5}
                                />
                            </mesh>
                        );
                    })}
                    {[
                        [-0.35, 0.3],
                        [0.35, 0.3],
                    ].map(([bx, bz], i) => (
                        <group key={i} position={[bx, 0, bz]}>
                            <mesh position={[0, 0.06, 0]}>
                                <cylinderGeometry args={[0.24, 0.16, 0.12, 24]} />
                                <meshStandardMaterial color="#ffffff" />
                            </mesh>
                            <mesh position={[0, 0.14, 0]}>
                                <sphereGeometry args={[0.16, 24, 16]} />
                                <meshStandardMaterial color={i === 0 ? '#b45309' : '#f97316'} />
                            </mesh>
                        </group>
                    ))}
                </>
            )}
            {beat >= 2 &&
                [
                    { px: -0.55, pz: -0.45, farge: '#7c3aed' },
                    { px: 0, pz: -0.55, farge: '#1d4ed8' },
                    { px: 0.55, pz: -0.45, farge: '#be123c' },
                ].map((p, i) => (
                    <Person key={i} pos={[p.px, 0, p.pz]} farge={p.farge} hoyde={0.42} />
                ))}
        </group>
    );
}

/** Andre uker bak, der også én dag løftes: «over hele jorda». */
function AndreUker({ hopp }: { hopp: MutableRefObject<boolean> }) {
    const rader = [
        { z: -5, dag: 6 },
        { z: -10, dag: 1 },
    ];
    return (
        <>
            {rader.map((r) => (
                <group key={r.z} position={[0, 0, r.z]}>
                    {DAGER.map((_, i) => (
                        <Dag
                            key={i}
                            i={i}
                            hopp={hopp}
                            mal={{
                                hoyde: 1,
                                loft: i === r.dag ? 2.2 : 0,
                                farge: i === r.dag ? FARGE.gull : '#9ca3af',
                            }}
                        />
                    ))}
                </group>
            ))}
        </>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { tid, hopp } = useBeatTid(beat, playing);
    const mal = klosser(modus, beat);
    const himmel = modus === 'hverdag' ? '#e5e7eb' : '#e0f2fe';
    return (
        <>
            <KameraRigg mal={(t) => kamera(modus, beat, t)} tid={tid} hopp={hopp} />
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 30, 70]} />
            <ambientLight intensity={0.7} />
            <hemisphereLight args={['#ffffff', '#94a3b8', 0.6]} />
            <directionalLight position={[6, 12, 10]} intensity={1.3} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <planeGeometry args={[90, 90]} />
                <meshStandardMaterial color={modus === 'hverdag' ? '#d1d5db' : '#f1f5f9'} />
            </mesh>
            {DAGER.map((_, i) => (
                <Dag key={i} i={i} mal={mal[i]} hopp={hopp} />
            ))}
            <Navn beat={beat} modus={modus} />
            {modus === 'sondag' && beat >= 1 && <Sol tid={tid} />}
            {modus === 'sondag' && beat === 1 && (
                <Merke pos={[X(SON) - 2.6, 3.0, 0.9]} farge={FARGE.kristen} kant={FARGE.kristen}>
                    Kristne: søndag er helligdag
                </Merke>
            )}
            {modus === 'sondag' && beat >= 2 && (
                <Merke pos={[X(SON) - 2.8, 2.4, 1.2]} farge={FARGE.kristen} kant={FARGE.kristen}>
                    De første kristne: Herrens dag
                </Merke>
            )}
            {modus === 'tre' && beat >= 1 && <Sabbat />}
            {modus === 'tre' && beat >= 2 && <Moske />}
            {modus === 'tre' && beat >= 4 && <Seng />}
            {modus === 'tre' && beat === 0 && (
                <Merke pos={[X(SON), 3.9, 0.9]} farge={FARGE.kristen} kant={FARGE.kristen}>
                    Kristne: søndag
                </Merke>
            )}
            {modus === 'tre' && beat === 1 && (
                <Merke pos={[3.3, 2.9, 1.2]} farge={FARGE.jodisk} kant={FARGE.jodisk}>
                    <div>Jøder: sabbat</div>
                    <div className="text-xl text-slate-700">
                        fredag ettermiddag til lørdag kveld
                    </div>
                </Merke>
            )}
            {modus === 'tre' && beat === 2 && (
                <Merke pos={[X(FRE) - 1.4, 4.1, 0.5]} farge={FARGE.islam} kant={FARGE.islam}>
                    <div>Muslimer: fredagsbønn</div>
                    <div className="text-xl text-slate-700">i moskeen, midt på dagen</div>
                </Merke>
            )}
            {modus === 'tre' && beat === 3 && (
                <>
                    <Merke pos={[X(FRE) - 0.6, 4.2, 0.9]} farge={FARGE.islam} kant={FARGE.islam}>
                        Muslimer
                    </Merke>
                    <Merke pos={[X(LOR), 3.3, 1.4]} farge={FARGE.jodisk} kant={FARGE.jodisk}>
                        Jøder
                    </Merke>
                    <Merke
                        pos={[X(SON) + 0.4, 4.3, 0.9]}
                        farge={FARGE.kristen}
                        kant={FARGE.kristen}
                    >
                        Kristne
                    </Merke>
                </>
            )}
            {modus === 'tre' && beat >= 4 && (
                <Merke pos={[X(SON), 4.9, 0.6]} farge="#334155">
                    Søndag i dag: sove lenge
                </Merke>
            )}
            {modus === 'hverdag' && <Fest beat={beat} />}
            {modus === 'hverdag' && beat >= 3 && <AndreUker hopp={hopp} />}
        </>
    );
}

const OVERSKRIFT: Record<Modus, (string | null)[]> = {
    sondag: [
        'Hvorfor fri på søndag?',
        'Det nye testamentet: Jesus sto opp en søndag',
        'Herrens dag',
    ],
    tre: [
        'Én dag som er annerledes',
        'Sabbaten',
        'Fredagsbønnen',
        'Tanken kommer fra religionen',
        'Fri fordi den var hellig',
    ],
    hverdag: [
        'Løftet opp over det vanlige',
        'Pynt og spesiell mat',
        'Finklær og slekta',
        'Over hele jorda, uansett tro',
    ],
};

export function FridagerUke({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'sondag';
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
                camera={{ fov: 42, near: 0.3, far: 200, position: [0, 6, 15] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
