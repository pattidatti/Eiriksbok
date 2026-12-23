import { useCallback, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { useBeatTid, useKamera, v } from './felles3d';
import { HUD, ORANSJE } from './farger';
import { rolig } from '../../stil/kamera';

/**
 * Rollefilmens 3D-verden. Fire moduser:
 * - byen: fem små steder på rad (hjemme, skolen, treningen, butikken, besteforeldre). Du går
 *   fra sted til sted og bytter rolle.
 * - veiskille: veien deler seg. Til venstre bursdagen, til høyre kampen, samme lørdag.
 * - teater: en scene med publikum (frontstage) og rommet bak teppet (backstage).
 * - restaurant: salen med gjestene og kjøkkenet med kokkene, Goffmans servitør.
 */

type Modus = 'byen' | 'veiskille' | 'teater' | 'restaurant';

interface Plass {
    x: number;
    z: number;
    y?: number;
    sitt?: boolean;
    ry: number;
    hode?: number;
    bøy?: number;
    synlig?: boolean;
}

/** Retning (rotasjon om y) fra a mot b, når kroppen ser langs +x. */
const mot = (ax: number, az: number, bx: number, bz: number) => Math.atan2(-(bz - az), bx - ax);
const MOT_PUBLIKUM = -Math.PI / 2;
const MOT_SCENEN = Math.PI / 2;

/** Langs en rute av punkter med fart 2,4 enheter i sekundet. */
function langs(rute: [number, number][], t: number, start = 0) {
    let igjen = Math.max(0, t - start) * 2.4;
    for (let i = 0; i < rute.length - 1; i++) {
        const [ax, az] = rute[i];
        const [bx, bz] = rute[i + 1];
        const l = Math.hypot(bx - ax, bz - az);
        if (igjen <= l) {
            const k = igjen / l;
            return {
                x: ax + (bx - ax) * k,
                z: az + (bz - az) * k,
                ry: mot(ax, az, bx, bz),
                ferdig: false,
            };
        }
        igjen -= l;
    }
    const [x, z] = rute[rute.length - 1];
    const [px, pz] = rute[rute.length - 2];
    return { x, z, ry: mot(px, pz, x, z), ferdig: true };
}

/* ------------------------------------------------------------------ */
/* Mennesket                                                            */
/* ------------------------------------------------------------------ */

function Menneske({
    plass,
    farge,
    hud,
    beat,
    playing,
    har,
    smil,
}: {
    plass: (beat: number, t: number) => Plass;
    farge: string;
    hud: string;
    beat: number;
    playing: boolean;
    har?: string;
    smil?: (beat: number) => boolean;
}) {
    const tid = useBeatTid(beat, playing);
    const kropp = useRef<THREE.Group>(null);
    const overkropp = useRef<THREE.Group>(null);
    const hode = useRef<THREE.Group>(null);
    const ben = useRef<THREE.Mesh>(null);
    const fang = useRef<THREE.Mesh>(null);
    useFrame(() => {
        const p = plass(beat, tid.current);
        const g = kropp.current;
        if (!g) return;
        g.visible = p.synlig !== false;
        g.position.set(p.x, (p.y ?? 0) + (p.sitt ? 0.32 : 0), p.z);
        g.rotation.y = p.ry;
        if (overkropp.current) overkropp.current.rotation.z = -(p.bøy ?? 0);
        if (hode.current) hode.current.rotation.y = p.hode ?? 0;
        if (ben.current) ben.current.visible = !p.sitt;
        if (fang.current) fang.current.visible = !!p.sitt;
    });
    const smiler = smil ? smil(beat) : false;
    return (
        <group ref={kropp}>
            <mesh ref={ben} position={[0, 0.42, 0]}>
                <boxGeometry args={[0.26, 0.84, 0.34]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh ref={fang} position={[0.24, 0.3, 0]}>
                <boxGeometry args={[0.5, 0.18, 0.34]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            <group ref={overkropp} position={[0, 0.84, 0]}>
                <mesh position={[0, 0.29, 0]}>
                    <capsuleGeometry args={[0.22, 0.42, 6, 16]} />
                    <meshStandardMaterial color={farge} />
                </mesh>
                <group ref={hode} position={[0, 0.82, 0]}>
                    <mesh>
                        <sphereGeometry args={[0.2, 32, 24]} />
                        <meshStandardMaterial color={hud} />
                    </mesh>
                    {har && (
                        <mesh position={[-0.03, 0.06, 0]} scale={[1.05, 0.8, 1.05]}>
                            <sphereGeometry args={[0.2, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                            <meshStandardMaterial color={har} />
                        </mesh>
                    )}
                    <mesh position={[0.17, 0.04, 0.07]}>
                        <sphereGeometry args={[0.035, 12, 8]} />
                        <meshBasicMaterial color="#0f172a" />
                    </mesh>
                    <mesh position={[0.17, 0.04, -0.07]}>
                        <sphereGeometry args={[0.035, 12, 8]} />
                        <meshBasicMaterial color="#0f172a" />
                    </mesh>
                    {smiler && (
                        <mesh position={[0.185, -0.06, 0]} rotation={[0, Math.PI / 2, Math.PI]}>
                            <torusGeometry args={[0.07, 0.016, 6, 16, Math.PI]} />
                            <meshBasicMaterial color="#7f1d1d" />
                        </mesh>
                    )}
                </group>
            </group>
        </group>
    );
}

function Kloss({
    p,
    s,
    farge,
    lys,
}: {
    p: [number, number, number];
    s: [number, number, number];
    farge: string;
    lys?: number;
}) {
    return (
        <mesh position={p}>
            <boxGeometry args={s} />
            <meshStandardMaterial
                color={farge}
                emissive={lys ? farge : '#000000'}
                emissiveIntensity={lys ?? 0}
            />
        </mesh>
    );
}

/* ------------------------------------------------------------------ */
/* Byen: fem steder på rad                                              */
/* ------------------------------------------------------------------ */

const STEDER = [-16, -8, 0, 8, 16];
const STEDNAVN = ['Hjemme', 'Skolen', 'Treningen', 'Butikken', 'Besteforeldre'];

function Sted({ x, gulv, vegg }: { x: number; gulv: string; vegg?: string }) {
    return (
        <group position={[x, 0, 0]}>
            <Kloss p={[0, 0.05, 0]} s={[6.4, 0.1, 6]} farge={gulv} />
            {vegg && <Kloss p={[0, 1.5, -2.9]} s={[6.4, 3, 0.2]} farge={vegg} />}
        </group>
    );
}

function Byen() {
    const [h, s, b, k, f] = STEDER;
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <planeGeometry args={[80, 40]} />
                <meshStandardMaterial color="#cbd5c0" />
            </mesh>
            {/* Hjemme: kjøkkenbord og to stoler */}
            <Sted x={h} gulv="#e7d3b0" vegg="#fde68a" />
            <Kloss p={[h + 0.8, 0.75, -0.6]} s={[1.6, 0.1, 1.1]} farge="#92400e" />
            <Kloss p={[h + 0.8, 0.37, -0.6]} s={[0.15, 0.74, 0.15]} farge="#78350f" />
            <Kloss p={[h - 1.8, 1.8, -2.75]} s={[1.2, 0.9, 0.06]} farge="#bae6fd" lys={0.2} />
            {/* Skolen: tavle og pulter */}
            <Sted x={s} gulv="#cbd5e1" vegg="#f1f5f9" />
            <Kloss p={[s, 1.8, -2.75]} s={[3.6, 1.4, 0.08]} farge="#166534" />
            {[-1.6, 0.4].map((dx) => (
                <Kloss key={dx} p={[s + dx, 0.7, 0.6]} s={[1, 0.08, 0.7]} farge="#a16207" />
            ))}
            {[-1.6, 0.4].map((dx) => (
                <Kloss
                    key={`b${dx}`}
                    p={[s + dx, 0.35, 0.6]}
                    s={[0.12, 0.7, 0.12]}
                    farge="#57534e"
                />
            ))}
            {/* Treningen: gress, mål og ball */}
            <Sted x={b} gulv="#65a30d" />
            <Kloss p={[b, 0.11, 0]} s={[0.12, 0.02, 5.6]} farge="#f8fafc" />
            <group position={[b - 2.4, 0, -1.2]}>
                <Kloss p={[0, 0.8, -1.2]} s={[0.12, 1.6, 0.12]} farge="#f8fafc" />
                <Kloss p={[0, 0.8, 1.2]} s={[0.12, 1.6, 0.12]} farge="#f8fafc" />
                <Kloss p={[0, 1.6, 0]} s={[0.12, 0.12, 2.52]} farge="#f8fafc" />
            </group>
            <mesh position={[b + 1.2, 0.3, 1.2]}>
                <sphereGeometry args={[0.22, 24, 16]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            {/* Butikken: hyller og disk */}
            <Sted x={k} gulv="#f5f5f4" vegg="#e0f2fe" />
            {[-2, 0, 2].map((dx) => (
                <group key={dx}>
                    <Kloss p={[k + dx, 1, -2.5]} s={[1.6, 2, 0.5]} farge="#e7e5e4" />
                    {[0.5, 1.1, 1.7].map((y, i) => (
                        <Kloss
                            key={y}
                            p={[k + dx, y, -2.2]}
                            s={[1.3, 0.3, 0.1]}
                            farge={['#ef4444', '#22c55e', '#3b82f6'][(i + dx / 2 + 3) % 3]}
                        />
                    ))}
                </group>
            ))}
            <Kloss p={[k + 1.6, 0.55, 0.8]} s={[1.8, 1.1, 0.8]} farge="#0e7490" />
            {/* Besteforeldre: sofa, lampe og et bilde på veggen */}
            <Sted x={f} gulv="#d6c3a5" vegg="#fecaca" />
            <Kloss p={[f + 0.8, 0.35, -1.9]} s={[2.6, 0.5, 1]} farge="#7c2d12" />
            <Kloss p={[f + 0.8, 0.9, -2.35]} s={[2.6, 0.8, 0.25]} farge="#7c2d12" />
            <Kloss p={[f - 1.9, 2, -2.75]} s={[1, 0.8, 0.06]} farge="#a16207" />
            <mesh position={[f - 2.2, 0.8, -1.8]}>
                <cylinderGeometry args={[0.05, 0.05, 1.6, 8]} />
                <meshStandardMaterial color="#44403c" />
            </mesh>
            <mesh position={[f - 2.2, 1.7, -1.8]}>
                <coneGeometry args={[0.35, 0.4, 16, 1, true]} />
                <meshStandardMaterial
                    color="#fde68a"
                    emissive="#fde68a"
                    emissiveIntensity={0.5}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    );
}

/* ------------------------------------------------------------------ */
/* Veiskillet                                                           */
/* ------------------------------------------------------------------ */

const HUS = { x: -10, z: -8 };
const BANE = { x: 10, z: -8 };
const SKILLE = { x: 0, z: 2 };

function Vei({ a, b }: { a: { x: number; z: number }; b: { x: number; z: number } }) {
    const l = Math.hypot(b.x - a.x, b.z - a.z);
    return (
        <mesh
            position={[(a.x + b.x) / 2, 0.02, (a.z + b.z) / 2]}
            rotation={[-Math.PI / 2, 0, Math.atan2(-(b.z - a.z), b.x - a.x)]}
        >
            <planeGeometry args={[l, 2.2]} />
            <meshStandardMaterial color="#a8a29e" />
        </mesh>
    );
}

const BALLONG = ['#ef4444', '#eab308', '#3b82f6', '#ec4899'];

function Veiskille({ beat }: { beat: number }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[90, 60]} />
                <meshStandardMaterial color="#a3c585" />
            </mesh>
            <Vei a={{ x: 0, z: 14 }} b={SKILLE} />
            <Vei a={SKILLE} b={{ x: HUS.x + 2, z: HUS.z + 3 }} />
            <Vei a={SKILLE} b={{ x: BANE.x - 2, z: BANE.z + 3 }} />
            {/* Huset med bursdag */}
            <group position={[HUS.x, 0, HUS.z]}>
                <Kloss p={[0, 1.4, 0]} s={[4, 2.8, 3.4]} farge="#fef3c7" />
                <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]}>
                    <coneGeometry args={[3.3, 1.6, 4]} />
                    <meshStandardMaterial color="#b91c1c" />
                </mesh>
                <Kloss p={[0.8, 0.9, 1.72]} s={[0.9, 1.8, 0.06]} farge="#78350f" />
                <Kloss p={[-1, 1.7, 1.72]} s={[0.9, 0.8, 0.06]} farge="#bae6fd" lys={0.3} />
                {BALLONG.map((c, i) => (
                    <group key={c} position={[2.3 + (i % 2) * 0.6, 0, 1.4 - i * 0.5]}>
                        <mesh position={[0, 1.1, 0]}>
                            <cylinderGeometry args={[0.015, 0.015, 2.2, 4]} />
                            <meshBasicMaterial color="#475569" />
                        </mesh>
                        <mesh position={[0, 2.4 + (i % 3) * 0.25, 0]} scale={[1, 1.2, 1]}>
                            <sphereGeometry args={[0.35, 20, 14]} />
                            <meshStandardMaterial color={c} />
                        </mesh>
                    </group>
                ))}
            </group>
            {/* Banen med mål */}
            <group position={[BANE.x, 0, BANE.z]}>
                <Kloss p={[0, 0.03, 0]} s={[9, 0.06, 6]} farge="#4d7c0f" />
                <Kloss p={[0, 0.07, 0]} s={[0.1, 0.02, 6]} farge="#f8fafc" />
                <group position={[3.8, 0, 0]}>
                    <Kloss p={[0, 1, -1.5]} s={[0.14, 2, 0.14]} farge="#f8fafc" />
                    <Kloss p={[0, 1, 1.5]} s={[0.14, 2, 0.14]} farge="#f8fafc" />
                    <Kloss p={[0, 2, 0]} s={[0.14, 0.14, 3.14]} farge="#f8fafc" />
                </group>
                <mesh position={[1, 0.25, 1]}>
                    <sphereGeometry args={[0.25, 24, 16]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
            </group>
            {/* Spørsmålstegn-ringen rundt deg i siste beat */}
            {beat >= 4 && (
                <mesh position={[SKILLE.x, 0.06, SKILLE.z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.9, 1.1, 40]} />
                    <meshBasicMaterial color="#f59e0b" />
                </mesh>
            )}
        </group>
    );
}

/* ------------------------------------------------------------------ */
/* Teateret                                                             */
/* ------------------------------------------------------------------ */

const SCENE_Y = 1;

function Teater({ beat }: { beat: number }) {
    const bak = beat >= 2;
    return (
        <group>
            {/* Salen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[60, 50]} />
                <meshStandardMaterial color="#b9a37e" />
            </mesh>
            {/* Scenegulvet går fra publikum og inn bak teppet */}
            <Kloss p={[0, SCENE_Y / 2, -1]} s={[13, SCENE_Y, 8]} farge="#a16207" />
            {/* Bakveggen med teppet skiller scenen fra rommet bak */}
            <Kloss p={[0, SCENE_Y + 2.6, -0.9]} s={[13, 5.2, 0.25]} farge="#991b1b" />
            {[-5.6, 5.6].map((x) => (
                <Kloss key={x} p={[x, SCENE_Y + 2.6, 2.6]} s={[1.6, 5.2, 0.3]} farge="#b91c1c" />
            ))}
            <Kloss p={[0, SCENE_Y + 5, 2.6]} s={[12.8, 0.6, 0.3]} farge="#b91c1c" />
            {/* Lyskjeglen på scenen */}
            <mesh position={[0, SCENE_Y + 0.02, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[1.3, 40]} />
                <meshStandardMaterial
                    color="#fef08a"
                    emissive="#fef08a"
                    emissiveIntensity={bak ? 0.1 : 0.7}
                />
            </mesh>
            {/* Rommet bak: speil, stol og klesstativ */}
            <Kloss p={[-3, SCENE_Y + 1.5, -4.85]} s={[2, 1.4, 0.08]} farge="#e0f2fe" lys={0.4} />
            <Kloss p={[-3, SCENE_Y + 0.5, -4.4]} s={[2.4, 1, 0.7]} farge="#57534e" />
            <Kloss p={[3.4, SCENE_Y + 1.9, -3.6]} s={[2.2, 0.08, 0.08]} farge="#44403c" />
            {[2.6, 4.2].map((x) => (
                <Kloss
                    key={x}
                    p={[x, SCENE_Y + 0.95, -3.6]}
                    s={[0.08, 1.9, 0.08]}
                    farge="#44403c"
                />
            ))}
            {['#7c3aed', '#0f766e', '#ca8a04'].map((c, i) => (
                <Kloss
                    key={c}
                    p={[2.9 + i * 0.6, SCENE_Y + 1.3, -3.6]}
                    s={[0.45, 1.1, 0.3]}
                    farge={c}
                />
            ))}
            <Kloss p={[1.2, SCENE_Y + 0.25, -3]} s={[0.7, 0.5, 0.7]} farge="#1e3a8a" />
            {/* Publikumsradene */}
            {[6, 8, 10].map((z) => (
                <Kloss key={z} p={[0, 0.3, z]} s={[11, 0.6, 0.8]} farge="#7f1d1d" />
            ))}
        </group>
    );
}

const PUBLIKUM: [number, number][] = [
    [-4, 6],
    [-1.5, 6],
    [1, 6],
    [3.5, 6],
    [-3, 8],
    [-0.5, 8],
    [2, 8],
    [4.5, 8],
    [-2, 10],
    [0.5, 10],
    [3, 10],
];

/* ------------------------------------------------------------------ */
/* Restauranten                                                         */
/* ------------------------------------------------------------------ */

const VEGG_X = 2;
const BORD: [number, number][] = [
    [-5.5, -2],
    [-1.8, -2.4],
    [-4.2, 2.2],
];

function Restaurant({ beat }: { beat: number }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[60, 40]} />
                <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            {/* Salen: varmt tregulv */}
            <Kloss p={[-3.5, 0.05, 0]} s={[11, 0.1, 9]} farge="#c08a5b" />
            {/* Kjøkkenet: lyse fliser */}
            <Kloss p={[5.5, 0.05, 0]} s={[7, 0.1, 9]} farge="#f1f5f9" />
            {/* Veggen mellom, med døråpning */}
            <Kloss p={[VEGG_X, 1.1, -2.85]} s={[0.25, 2.2, 3.3]} farge="#f8fafc" />
            <Kloss p={[VEGG_X, 1.1, 2.85]} s={[0.25, 2.2, 3.3]} farge="#f8fafc" />
            <Kloss p={[1.5, 1.1, -4.5]} s={[18, 2.2, 0.2]} farge="#f8fafc" />
            {BORD.map(([x, z]) => (
                <group key={`${x}${z}`} position={[x, 0, z]}>
                    <mesh position={[0, 0.78, 0]}>
                        <cylinderGeometry args={[0.8, 0.8, 0.08, 28]} />
                        <meshStandardMaterial color="#fafaf9" />
                    </mesh>
                    <mesh position={[0, 0.4, 0]}>
                        <cylinderGeometry args={[0.08, 0.08, 0.76, 8]} />
                        <meshStandardMaterial color="#44403c" />
                    </mesh>
                    <mesh position={[0, 0.95, 0]}>
                        <cylinderGeometry args={[0.05, 0.05, 0.3, 8]} />
                        <meshStandardMaterial
                            color="#fde68a"
                            emissive="#fde68a"
                            emissiveIntensity={0.6}
                        />
                    </mesh>
                </group>
            ))}
            {/* Kjøkkenbenk og komfyr */}
            <Kloss p={[5.8, 0.5, -3.6]} s={[5.4, 1, 1]} farge="#94a3b8" />
            <Kloss p={[7.6, 0.5, 0.6]} s={[1, 1, 3]} farge="#334155" />
            {[-0.2, 1.4].map((z) => (
                <mesh key={z} position={[7.6, 1.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.18, 0.3, 24]} />
                    <meshBasicMaterial color={beat >= 2 ? '#f97316' : '#64748b'} />
                </mesh>
            ))}
        </group>
    );
}

/* ------------------------------------------------------------------ */
/* Hvem er hvor                                                         */
/* ------------------------------------------------------------------ */

interface Person {
    plass: (beat: number, t: number) => Plass;
    farge: string;
    hud: string;
    har?: string;
    smil?: (beat: number) => boolean;
}

const fast = (p: Plass) => (): Plass => p;

function degFor(modus: Modus) {
    return (beat: number, t: number): Plass => {
        if (modus === 'byen') {
            if (beat <= 1) return { x: STEDER[0] - 1, z: 1.2, ry: 0.3 };
            if (beat <= 3) {
                const til = STEDER[beat - 1] - 1;
                const p = langs(
                    [
                        [til - 3, 3.4],
                        [til, 3.4],
                        [til, 1.2],
                    ],
                    t,
                    0
                );
                // Første beat på et nytt sted: start rett ved målet, så eleven ser deg der.
                return p.ferdig ? { x: til, z: 1.2, ry: 0.3 } : { x: p.x, z: p.z, ry: p.ry };
            }
            // Beat 4: i butikken, så videre til besteforeldrene.
            const p = langs(
                [
                    [STEDER[3] + 0.4, 1.0],
                    [STEDER[3] + 0.4, 3.4],
                    [STEDER[4] - 0.6, 3.4],
                    [STEDER[4] - 0.6, 0.2],
                ],
                t,
                2.6
            );
            if (t < 2.6) return { x: STEDER[3] + 0.4, z: 1.0, ry: mot(0, 0, 1.2, -0.2) };
            return p.ferdig
                ? { x: STEDER[4] - 0.6, z: 0.2, ry: 0.2 }
                : { x: p.x, z: p.z, ry: p.ry };
        }
        if (modus === 'veiskille') {
            if (beat <= 1) return { x: 0, z: 9, ry: MOT_SCENEN };
            if (beat === 2) {
                const p = langs(
                    [
                        [0, 9],
                        [SKILLE.x, SKILLE.z + 0.4],
                    ],
                    t,
                    0
                );
                return {
                    x: p.x,
                    z: p.z,
                    ry: p.ferdig ? mot(0, 0, HUS.x, HUS.z - 2) : p.ry,
                    hode: 0,
                };
            }
            if (beat === 3)
                return { x: SKILLE.x, z: SKILLE.z + 0.4, ry: mot(0, 0, BANE.x, BANE.z - 2) };
            return { x: SKILLE.x, z: SKILLE.z + 0.4, ry: MOT_SCENEN, bøy: 0.25 };
        }
        if (modus === 'teater') {
            if (beat >= 2)
                return { x: 1.2, y: SCENE_Y + 0.18, z: -3, sitt: true, ry: -0.4, bøy: 0.3 };
            return { x: 0, y: SCENE_Y, z: 1.2, ry: MOT_PUBLIKUM };
        }
        // restaurant: servitøren
        if (beat <= 1) return { x: -1.8, z: -1.15, ry: Math.PI / 2 };
        if (beat === 2) {
            const p = langs(
                [
                    [-1.8, -1.15],
                    [VEGG_X - 0.8, 0],
                    [VEGG_X + 1.4, 0],
                    [5.2, -1.6],
                ],
                t,
                0.3
            );
            return { x: p.x, z: p.z, ry: p.ry };
        }
        return { x: 5.2, z: -1.6, ry: mot(5.2, -1.6, 6.8, -2.6), bøy: -0.18, hode: -0.3 };
    };
}

function andreFor(modus: Modus): Person[] {
    if (modus === 'byen') {
        const [h, s, b, k, f] = STEDER;
        return [
            {
                plass: fast({ x: h + 1.6, z: -1.6, ry: mot(1, 0, 0, 1) }),
                farge: '#0f766e',
                hud: HUD[1],
                har: '#3f2a1d',
            },
            {
                plass: fast({ x: s + 1.6, z: -1.8, ry: mot(0, 0, -0.4, 1) }),
                farge: '#7c3aed',
                hud: HUD[2],
                har: '#1c1917',
            },
            {
                plass: fast({ x: s - 1.6, z: 1.1, sitt: true, ry: Math.PI / 2 }),
                farge: '#1e40af',
                hud: HUD[0],
                har: '#a16207',
            },
            {
                plass: fast({ x: b + 1.8, z: -1.6, ry: mot(1, 0, 0, 1) }),
                farge: '#be123c',
                hud: HUD[3],
            },
            {
                plass: fast({ x: k + 1.6, z: -0.1, ry: mot(0, 0, -0.2, 1) }),
                farge: '#0e7490',
                hud: HUD[4],
                har: '#44403c',
            },
            {
                plass: fast({ x: f + 0.6, y: 0.18, z: -1.75, sitt: true, ry: -Math.PI / 2 }),
                farge: '#9d174d',
                hud: HUD[4],
                har: '#d6d3d1',
            },
        ];
    }
    if (modus === 'veiskille') {
        return [
            {
                plass: fast({ x: HUS.x + 2.2, z: HUS.z + 2.6, ry: MOT_PUBLIKUM }),
                farge: '#7c3aed',
                hud: HUD[2],
                har: '#1c1917',
            },
            {
                plass: fast({ x: BANE.x - 1, z: BANE.z + 1.8, ry: mot(1, 0, 0, 1) }),
                farge: '#be123c',
                hud: HUD[1],
            },
            {
                plass: fast({ x: BANE.x + 1.2, z: BANE.z + 0.6, ry: mot(1, 0, 0, 1) }),
                farge: '#be123c',
                hud: HUD[4],
                har: '#a16207',
            },
        ];
    }
    if (modus === 'teater') {
        return PUBLIKUM.map(([x, z], i) => ({
            plass: fast({ x, y: 0.3, z, sitt: true, ry: MOT_SCENEN }),
            farge: ['#475569', '#0f766e', '#1e40af', '#65a30d', '#a16207'][i % 5],
            hud: HUD[i % HUD.length],
            har: i % 3 === 0 ? '#1c1917' : undefined,
        }));
    }
    const gjest = (x: number, z: number, side: number, i: number): Person => ({
        plass: fast({ x: x + side * 0.95, z, sitt: true, ry: side > 0 ? Math.PI : 0 }),
        farge: ['#475569', '#1e40af', '#9d174d', '#65a30d', '#a16207', '#0f766e'][i % 6],
        hud: HUD[i % HUD.length],
        har: i % 2 === 0 ? '#44403c' : undefined,
    });
    return [
        ...BORD.flatMap(([x, z], i) => [gjest(x, z, -1, i * 2), gjest(x, z, 1, i * 2 + 1)]),
        {
            plass: fast({ x: 6.6, z: -2.6, ry: mot(6.6, -2.6, 5.2, -1.6) }),
            farge: '#f8fafc',
            hud: HUD[1],
            har: '#f8fafc',
        },
        {
            plass: fast({ x: 6.9, z: 1.6, ry: mot(6.9, 1.6, 5.2, -1.6) }),
            farge: '#f8fafc',
            hud: HUD[3],
            har: '#f8fafc',
        },
    ];
}

/* ------------------------------------------------------------------ */
/* Kamera                                                               */
/* ------------------------------------------------------------------ */

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'byen') {
            if (beat === 0) return { pos: v(-2 + rolig(t) * 0.15, 21, 27), se: v(0, 0, -0.5) };
            if (beat <= 3) {
                const x = STEDER[beat - 1];
                return { pos: v(x + 1.8, 4.6, 8.2), se: v(x, 1, -0.6) };
            }
            return { pos: v(12, 7.5, 12), se: v(12, 0.8, -0.6) };
        }
        if (modus === 'veiskille') {
            switch (beat) {
                case 0:
                    return { pos: v(-2, 6, 6), se: v(HUS.x, 1.6, HUS.z) };
                case 1:
                    return { pos: v(2, 6, 6), se: v(BANE.x, 1, BANE.z) };
                case 2:
                    return { pos: v(2.5, 3.8, 9), se: v(-4, 1, -3) };
                case 3:
                    return { pos: v(-2.5, 3.8, 9), se: v(4, 1, -3) };
                default:
                    return { pos: v(0, 19, 15), se: v(0, 0, -3) };
            }
        }
        if (modus === 'teater') {
            switch (beat) {
                case 0:
                    return { pos: v(0, 8, 21), se: v(0, 2.2, 0) };
                case 1:
                    return { pos: v(2.2, 4.8, 13.5), se: v(0, 2.2, 1) };
                default:
                    return { pos: v(6, 6.5, -12), se: v(0, 1.4, -2.6) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(0.5, 15, 11), se: v(0.5, 0, 0) };
            case 1:
                return { pos: v(1.2, 2.9, 0.4), se: v(-1.8, 1.5, -1.5) };
            case 2:
                return { pos: v(1, 9, 10), se: v(2.5, 0.8, -0.6) };
            default:
                return { pos: v(3.4, 4.4, 5.2), se: v(6, 1, -1.6) };
        }
    };
}

/* ------------------------------------------------------------------ */
/* Merkelapper over 3D                                                  */
/* ------------------------------------------------------------------ */

interface Anker {
    id: string;
    tekst: string;
    pos: [number, number, number];
}

function ankereFor(modus: Modus, beat: number): Anker[] {
    if (modus === 'byen') {
        if (beat !== 0) return [];
        return STEDER.map((x, i) => ({
            id: `sted${i}`,
            tekst: STEDNAVN[i],
            pos: [x, 0, 3.4] as [number, number, number],
        }));
    }
    if (modus === 'veiskille') {
        if (beat === 4)
            return [
                { id: 'hus', tekst: 'Bursdag', pos: [HUS.x, 0, HUS.z + 2.2] },
                { id: 'bane', tekst: 'Kamp', pos: [BANE.x, 0, BANE.z + 3.2] },
            ];
        return [];
    }
    if (modus === 'teater') {
        if (beat === 0)
            return [
                { id: 'scene', tekst: 'Scenen', pos: [4.4, SCENE_Y + 0.1, 0.6] },
                { id: 'pub', tekst: 'Publikum', pos: [7.4, 0, 7.6] },
            ];
        return [];
    }
    if (beat === 0)
        return [
            { id: 'sal', tekst: 'Salen', pos: [-3.5, 0, 4.4] },
            { id: 'kjokken', tekst: 'Kjøkkenet', pos: [5.5, 0, 4.4] },
        ];
    return [];
}

/** Projiserer ankerpunktene og flytter DOM-merkene hver frame. */
function Projektor({
    ankere,
    plasser,
}: {
    ankere: Anker[];
    plasser: (id: string, x: number, y: number) => void;
}) {
    const { camera, size } = useThree();
    const tmp = useMemo(() => new THREE.Vector3(), []);
    useFrame(() => {
        for (const a of ankere) {
            tmp.set(...a.pos).project(camera);
            plasser(a.id, ((tmp.x + 1) / 2) * size.width, ((1 - tmp.y) / 2) * size.height);
        }
    });
    return null;
}

function Scene({
    beat,
    playing,
    modus,
    ankere,
    plasser,
}: {
    beat: number;
    playing: boolean;
    modus: Modus;
    ankere: Anker[];
    plasser: (id: string, x: number, y: number) => void;
}) {
    const kamera = useMemo(() => kameraFor(modus), [modus]);
    useKamera(kamera, beat, playing);
    const andre = useMemo(() => andreFor(modus), [modus]);
    const duFn = useMemo(() => degFor(modus), [modus]);
    const himmel = modus === 'teater' ? '#e7dcc8' : modus === 'restaurant' ? '#e2e8f0' : '#cfe3f1';
    const servitor = modus === 'restaurant';
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 40, 110]} />
            <hemisphereLight args={['#ffffff', '#a8a29e', 1.5]} />
            <directionalLight position={[6, 14, 8]} intensity={1.3} />
            {modus === 'byen' && <Byen />}
            {modus === 'veiskille' && <Veiskille beat={beat} />}
            {modus === 'teater' && <Teater beat={beat} />}
            {modus === 'restaurant' && <Restaurant beat={beat} />}
            {andre.map((p, i) => (
                <Menneske key={i} {...p} beat={beat} playing={playing} />
            ))}
            <Menneske
                plass={duFn}
                farge={servitor ? '#1e293b' : ORANSJE}
                hud={servitor ? HUD[2] : '#f1c27d'}
                har={servitor ? '#78350f' : '#7c2d12'}
                smil={servitor ? (b) => b === 1 : (b) => modus === 'teater' && b === 1}
                beat={beat}
                playing={playing}
            />
            <Projektor ankere={ankere} plasser={plasser} />
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Overskrift og merker                                                 */
/* ------------------------------------------------------------------ */

const BRIKKER: Record<Modus, string[]> = {
    byen: [
        'Mange roller, og du bytter flere ganger hver dag',
        'Hjemme: sønn eller datter',
        'På skolen: elev og klassekamerat',
        'På trening: spiller',
        'I butikken: kunde. Hos besteforeldre: barnebarn',
    ],
    veiskille: [
        'Lørdag: bestevennen har bursdag',
        'Lørdag: laget spiller en viktig kamp',
        'Som venn: det er ventet at du kommer',
        'Som spiller: det er ventet at du stiller opp',
        'Begge forventningene er rimelige',
    ],
    teater: [
        'Goffman: livet er som en teaterscene',
        'Frontstage: foran scenen, der publikum ser deg',
        'Backstage: bak scenen, uten publikum',
    ],
    restaurant: [
        'Goffmans eksempel: en restaurant',
        'Salen (frontstage): smilende og høflig',
        'Samme servitør går inn på kjøkkenet',
        'Kjøkkenet (backstage): klager over en gjest, tuller med kollegene',
    ],
};

function Brikke({ tekst }: { tekst: string }) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: '5%' }}
        >
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.3 }}
                className="px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-4xl text-center bg-white/95 text-slate-900"
                style={{ maxWidth: '88%' }}
            >
                {tekst}
            </motion.div>
        </div>
    );
}

/** Rollemerket nede til venstre: hvem den oransje figuren er. */
function Hvem({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'restaurant') return <Merke farge="#1e293b" tekst="Servitøren" />;
    if (modus === 'byen' && beat === 0) return null;
    if (modus === 'veiskille' && beat <= 1) return null;
    return <Merke farge={ORANSJE} tekst="Deg" />;
}

function Merke({ farge, tekst }: { farge: string; tekst: string }) {
    return (
        <div
            className="absolute flex items-center gap-2 rounded-2xl bg-white/95 shadow-xl px-4 py-2 font-display font-bold text-2xl text-slate-900"
            style={{ left: '3%', bottom: '6%' }}
        >
            <span
                className="inline-block rounded-full"
                style={{ width: 22, height: 22, background: farge }}
            />
            {tekst}
        </div>
    );
}

export function RollerScene({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'byen';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = BRIKKER[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    const ankere = useMemo(() => ankereFor(modus, beat), [modus, beat]);
    const merker = useRef<Record<string, HTMLDivElement | null>>({});
    const plasser = useCallback((id: string, x: number, y: number) => {
        const el = merker.current[id];
        if (el) {
            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
        }
    }, []);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [0, 10, 20] }}
            >
                <Scene
                    beat={beat}
                    playing={playing}
                    modus={modus}
                    ankere={ankere}
                    plasser={plasser}
                />
            </Canvas>
            {ankere.map((a) => (
                <div
                    key={a.id}
                    ref={(el) => {
                        merker.current[a.id] = el;
                    }}
                    className="absolute pointer-events-none"
                    style={{ left: -999, top: -999 }}
                >
                    <div
                        className="rounded-xl bg-white/95 shadow-lg px-3 py-1 font-display font-bold text-2xl text-slate-900 whitespace-nowrap"
                        style={{ transform: 'translate(-50%, 10%)' }}
                    >
                        {a.tekst}
                    </div>
                </div>
            ))}
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}${beat}`} tekst={tekst} />
            </AnimatePresence>
            <Hvem modus={modus} beat={beat} />
        </div>
    );
}
