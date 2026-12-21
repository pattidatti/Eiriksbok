import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Lapp } from './felles';
import { damp, frø, useKamera, v } from './felles3d';

/**
 * Nubia i 3D, bygd av enkle former.
 * - `kerma`: byen Kerma med deffufaen, templer, gravhauger og hæren.
 * - `barkal`: fjellet Jebel Barkal med Amon-tempelet, og det Kusj beholdt selv.
 * - `meroe`: Meroë innenfor bymuren, palass, tempel, badet og varene som går ut.
 * - `pyramider`: de tre gravplassene ved Meroë.
 * Nilen renner mot nord, som er -z.
 */

type Modus = 'kerma' | 'barkal' | 'meroe' | 'pyramider';

const SAND = '#e2c48e';
const LEIRSTEIN = '#a86440';
const MORK = '#7a4528';
const STEIN = '#c9a46c';
const NIL = '#3b82c4';
const GULL = '#eab308';

const LAPPER: Record<Modus, string[]> = {
    kerma: [
        'Kerma: den første hovedstaden, ca. 2500 fvt',
        'Templer, verksteder og gravplasser',
        'Deffufa: en kjempestor bygning av leirstein',
        '1750-1550 fvt: Kusj på sitt sterkeste',
        'Deffufaen står fortsatt',
    ],
    barkal: [
        'Egyptiske guder og templer kommer til Nubia',
        'Kongssønner fra Kusj sendes til Egypt',
        'Amon-tempelet ved fjellet Jebel Barkal',
        'Men Kusj beholder sitt eget',
        'Ca. 1000 fvt: Egypt er svakt igjen',
    ],
    meroe: [
        'Meroë: ca. 25 000 innenfor bymuren',
        'Kongepalasser og et stort Amon-tempel',
        'Et kongelig bad i gresk-romersk stil',
        'Varer fra Meroë er funnet i Romerriket og India',
    ],
    pyramider: [
        'Sudan har flere pyramider enn Egypt',
        'Over 90 pyramider på tre gravplasser',
        'Nord: kongelige. Sør: mindre og eldre',
        'Mindre og brattere enn de egyptiske',
        'En liten bygning foran: gaver til den døde',
        'Mer enn to tusen år etter Giza',
    ],
};

/* ------------------------------------------------------------------ data */

const KERMA_HUS = (() => {
    const ut: { x: number; z: number; s: number; r: number }[] = [];
    for (let i = 0; i < 70; i++) {
        const vinkel = frø(i) * Math.PI * 2;
        const radius = 9 + frø(i + 40) * 17;
        const x = Math.cos(vinkel) * radius;
        const z = Math.sin(vinkel) * radius;
        if (x > 17) continue; // gravplassen ligger øst
        ut.push({ x, z, s: 0.8 + frø(i + 80) * 0.6, r: frø(i + 120) * Math.PI });
    }
    return ut;
})();

const GRAVHAUGER = Array.from({ length: 11 }, (_, i) => ({
    x: 24 + frø(i + 200) * 16,
    z: -16 + frø(i + 220) * 32,
    r: 1.4 + frø(i + 240) * 1.6,
}));

const SOLDATER = Array.from({ length: 24 }, (_, i) => ({
    x: -9 + (i % 8) * 2.4,
    z: 30 + Math.floor(i / 8) * 2.4,
}));

const MEROE_HUS = (() => {
    const ut: { x: number; z: number; s: number; r: number }[] = [];
    for (let i = 0; i < 90; i++) {
        const x = -22 + frø(i + 300) * 44;
        const z = -22 + frø(i + 400) * 44;
        // Hold plass til palass, tempel og bad
        if (x > -18 && x < 0 && z > -16 && z < 0) continue;
        if (x > 5 && x < 20 && z > -18 && z < -2) continue;
        if (x > -16 && x < 0 && z > 6 && z < 18) continue;
        ut.push({ x, z, s: 0.7 + frø(i + 500) * 0.5, r: frø(i + 600) * Math.PI });
    }
    return ut;
})();

interface Pyramide {
    x: number;
    z: number;
    b: number;
    gruppe: 'nord' | 'sor' | 'vest';
}

const PYRAMIDER: Pyramide[] = (() => {
    const ut: Pyramide[] = [];
    let n = 0;
    // Nord: over 30 kongelige, større
    for (let i = 0; i < 32; i++) {
        n++;
        ut.push({
            x: -30 + (i % 8) * 6 + frø(n) * 1.5,
            z: -34 + Math.floor(i / 8) * 7 + frø(n + 1) * 1.5,
            b: 2.0 + frø(n + 2) * 1.3,
            gruppe: 'nord',
        });
    }
    // Sør: over 60 mindre og eldre
    for (let i = 0; i < 62; i++) {
        n++;
        ut.push({
            x: 6 + (i % 10) * 4 + frø(n) * 1.2,
            z: 4 + Math.floor(i / 10) * 4.2 + frø(n + 1) * 1.2,
            b: 0.9 + frø(n + 2) * 0.7,
            gruppe: 'sor',
        });
    }
    // Den tredje gravplassen
    for (let i = 0; i < 9; i++) {
        n++;
        ut.push({
            x: -36 + (i % 3) * 5 + frø(n) * 1.2,
            z: 16 + Math.floor(i / 3) * 5 + frø(n + 1) * 1.2,
            b: 1.2 + frø(n + 2) * 0.8,
            gruppe: 'vest',
        });
    }
    return ut;
})();

/** Pyramiden kameraet går tett på (fremste i nordgruppa). */
const NAER = PYRAMIDER[26];
const HOYDE_FAKTOR = 2.3;

/* ---------------------------------------------------------------- kamera */

type Mal = { pos: THREE.Vector3; se: THREE.Vector3 };

function kameraFor(modus: Modus, beat: number): Mal {
    if (modus === 'kerma') {
        return [
            { pos: v(46, 36, 62), se: v(0, 2, 0) },
            { pos: v(58, 24, 34), se: v(22, 1, 0) },
            { pos: v(15, 10, 22), se: v(0, 5.5, 0) },
            { pos: v(-6, 30, 74), se: v(0, 1, 14) },
            { pos: v(20, 13, 30), se: v(0, 5, 0) },
        ][Math.min(beat, 4)];
    }
    if (modus === 'barkal') {
        return [
            { pos: v(30, 16, 40), se: v(0, 5, -14) },
            { pos: v(-22, 14, 26), se: v(-44, 3, -16) },
            { pos: v(20, 11, 16), se: v(0, 5, -14) },
            { pos: v(0, 17, 36), se: v(0, 3, 0) },
            { pos: v(14, 48, 84), se: v(-30, 0, -40) },
        ][Math.min(beat, 4)];
    }
    if (modus === 'meroe') {
        return [
            { pos: v(42, 52, 72), se: v(0, 0, 0) },
            { pos: v(10, 20, 24), se: v(0, 3, -9) },
            { pos: v(8, 10, 30), se: v(-8, 1, 12) },
            { pos: v(-24, 32, 80), se: v(0, 0, 26) },
        ][Math.min(beat, 3)];
    }
    const np = v(NAER.x, 0, NAER.z);
    return [
        { pos: v(42, 42, 78), se: v(0, 0, -4) },
        { pos: v(56, 48, 62), se: v(-4, 0, -4) },
        { pos: v(0, 60, 60), se: v(-2, 0, -6) },
        { pos: np.clone().add(v(10, 6, 17)), se: np.clone().add(v(0, 3.5, 0)) },
        { pos: np.clone().add(v(7, 3.5, 13)), se: np.clone().add(v(0, 1, NAER.b * 1.2)) },
        { pos: v(64, 26, 72), se: v(0, 2, -6) },
    ][Math.min(beat, 5)];
}

/* --------------------------------------------------------------- hjelpere */

/** Merkelapp festet i 3D. Rendres bare når den skal synes (guiden §3c punkt 21). */
function Merke({
    pos,
    children,
    farge = '#1e293b',
}: {
    pos: [number, number, number];
    children: ReactNode;
    farge?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[20, 0]}>
            <div
                style={{
                    background: 'rgba(255,255,255,0.95)',
                    color: farge,
                    fontWeight: 800,
                    fontSize: 24,
                    padding: '4px 12px',
                    borderRadius: 12,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
                    borderLeft: `5px solid ${farge}`,
                }}
            >
                {children}
            </div>
        </Html>
    );
}

/** Mange like bokser (hus) som én instans. */
function Hus({
    liste,
    farge,
    synlig = true,
}: {
    liste: { x: number; z: number; s: number; r: number }[];
    farge: string;
    synlig?: boolean;
}) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        liste.forEach((h, i) => {
            o.position.set(h.x, 0.9 * h.s, h.z);
            o.rotation.set(0, h.r, 0);
            o.scale.set(2.4 * h.s, 1.8 * h.s, 2.2 * h.s);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
    }, [liste]);
    return (
        <instancedMesh
            ref={ref}
            args={[undefined, undefined, liste.length]}
            frustumCulled={false}
            visible={synlig}
        >
            <boxGeometry args={[1, 1, 1]} />
            <meshLambertMaterial color={farge} />
        </instancedMesh>
    );
}

function Bakke() {
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[600, 600]} />
                <meshLambertMaterial color={SAND} />
            </mesh>
            {/* Grønn stripe og Nilen langs x = -44 */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-44, 0.03, 0]}>
                <planeGeometry args={[34, 600]} />
                <meshLambertMaterial color="#8fae58" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-44, 0.07, 0]}>
                <planeGeometry args={[14, 600]} />
                <meshLambertMaterial color={NIL} emissive={NIL} emissiveIntensity={0.25} />
            </mesh>
        </>
    );
}

function Palme({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 2.2, 0]}>
                <cylinderGeometry args={[0.18, 0.28, 4.4, 6]} />
                <meshLambertMaterial color="#7c5a35" />
            </mesh>
            <mesh position={[0, 4.6, 0]} scale={[1.6, 0.5, 1.6]}>
                <sphereGeometry args={[1, 10, 6]} />
                <meshLambertMaterial color="#4d7c0f" />
            </mesh>
        </group>
    );
}

const PALMER: [number, number][] = [
    [-32, -30],
    [-30, -6],
    [-33, 14],
    [-29, 36],
    [-56, -20],
    [-58, 22],
];

/** Et egyptisk tempel: to tårn (pylon), port og søyler. Vokser opp fra bakken. */
function Tempel({
    position,
    skala = 1,
    farge = STEIN,
    vokser = false,
    playing,
}: {
    position: [number, number, number];
    skala?: number;
    farge?: string;
    vokser?: boolean;
    playing: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    // Startskalaen settes én gang; en scale-prop ville blitt satt på nytt ved hver render.
    useLayoutEffect(() => {
        ref.current?.scale.set(skala, vokser ? 0.02 : skala, skala);
    }, [skala, vokser]);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        g.scale.y = vokser ? damp(g.scale.y, skala, 1.6, dt) : skala;
    });
    return (
        <group ref={ref} position={position}>
            <group scale={[1, 1, 1]}>
                <mesh position={[-3.2, 3, 0]}>
                    <boxGeometry args={[4.2, 6, 2]} />
                    <meshLambertMaterial color={farge} />
                </mesh>
                <mesh position={[3.2, 3, 0]}>
                    <boxGeometry args={[4.2, 6, 2]} />
                    <meshLambertMaterial color={farge} />
                </mesh>
                <mesh position={[0, 2, 0]}>
                    <boxGeometry args={[2.2, 4, 1.6]} />
                    <meshLambertMaterial color={MORK} />
                </mesh>
                <mesh position={[0, 2, -6]}>
                    <boxGeometry args={[8, 4, 9]} />
                    <meshLambertMaterial color={farge} />
                </mesh>
                {[-2.6, 2.6].map((x) =>
                    [-2.2, -4.4].map((z) => (
                        <mesh key={`${x}${z}`} position={[x, 1.6, z + 6.6]}>
                            <cylinderGeometry args={[0.4, 0.45, 3.2, 8]} />
                            <meshLambertMaterial color="#e7d3a7" />
                        </mesh>
                    ))
                )}
            </group>
        </group>
    );
}

/* ------------------------------------------------------------------ Kerma */

function Kerma({ beat }: { beat: number }) {
    const idag = beat >= 4;
    const gravRef = useRef<THREE.InstancedMesh>(null);
    const solRef = useRef<THREE.InstancedMesh>(null);
    const spydRef = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const o = new THREE.Object3D();
        const g = gravRef.current;
        if (g) {
            GRAVHAUGER.forEach((h, i) => {
                o.position.set(h.x, 0, h.z);
                o.rotation.set(0, 0, 0);
                o.scale.set(h.r, h.r * 0.45, h.r);
                o.updateMatrix();
                g.setMatrixAt(i, o.matrix);
            });
            g.instanceMatrix.needsUpdate = true;
        }
        const s = solRef.current;
        const sp = spydRef.current;
        if (s && sp) {
            SOLDATER.forEach((p, i) => {
                o.position.set(p.x, 0.9, p.z);
                o.scale.set(1, 1, 1);
                o.updateMatrix();
                s.setMatrixAt(i, o.matrix);
                o.position.set(p.x + 0.45, 1.6, p.z);
                o.updateMatrix();
                sp.setMatrixAt(i, o.matrix);
            });
            s.instanceMatrix.needsUpdate = true;
            sp.instanceMatrix.needsUpdate = true;
        }
    }, []);

    return (
        <group>
            <Hus liste={KERMA_HUS} farge="#b9774a" />
            {/* To templer */}
            <mesh position={[-11, 1.8, -13]}>
                <boxGeometry args={[6, 3.6, 8]} />
                <meshLambertMaterial color="#c58a5c" />
            </mesh>
            <mesh position={[9, 1.5, -16]}>
                <boxGeometry args={[5, 3, 6]} />
                <meshLambertMaterial color="#c58a5c" />
            </mesh>
            {/* Gravhaugene */}
            <instancedMesh
                ref={gravRef}
                args={[undefined, undefined, GRAVHAUGER.length]}
                frustumCulled={false}
            >
                <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshLambertMaterial color={beat === 1 ? '#8a5a2e' : '#b48a5a'} />
            </instancedMesh>
            {/* Deffufaen */}
            <group>
                <mesh position={[0, 6, 0]}>
                    <boxGeometry args={[9, 12, 7]} />
                    <meshLambertMaterial color={idag ? '#9a6a4a' : LEIRSTEIN} />
                </mesh>
                <mesh position={[0, 12.8, -0.5]}>
                    <boxGeometry args={[5.5, 1.8, 4]} />
                    <meshLambertMaterial color={idag ? '#8a5e40' : MORK} />
                </mesh>
                <mesh position={[3.2, 3, 4.2]}>
                    <boxGeometry args={[2.2, 6, 1.6]} />
                    <meshLambertMaterial color={idag ? '#8a5e40' : MORK} />
                </mesh>
            </group>
            {/* Hæren samlet ved byen (ingen kamp) */}
            <group visible={beat === 3}>
                <instancedMesh
                    ref={solRef}
                    args={[undefined, undefined, SOLDATER.length]}
                    frustumCulled={false}
                >
                    <capsuleGeometry args={[0.35, 1.0, 4, 8]} />
                    <meshLambertMaterial color="#5b3a22" />
                </instancedMesh>
                <instancedMesh
                    ref={spydRef}
                    args={[undefined, undefined, SOLDATER.length]}
                    frustumCulled={false}
                >
                    <boxGeometry args={[0.08, 3.2, 0.08]} />
                    <meshLambertMaterial color="#44403c" />
                </instancedMesh>
            </group>
            {beat === 1 && <Merke pos={[32, 4, 0]}>Gravhauger</Merke>}
            {beat === 2 && (
                <Merke pos={[-7, 9, 3]} farge={MORK}>
                    Deffufa
                </Merke>
            )}
            {beat === 3 && (
                <Merke pos={[0, 5, 34]} farge="#7c2d12">
                    Kerma: en fare for Egypt
                </Merke>
            )}
            {beat === 4 && (
                <Merke pos={[-8, 8, 3]} farge={MORK}>
                    Deffufaen i dag
                </Merke>
            )}
        </group>
    );
}

/* ----------------------------------------------------------------- Barkal */

function Bat({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = beat === 1 ? -30 : 6;
        g.position.z = beat === 1 ? damp(g.position.z, mal, 0.35, dt) : mal;
    });
    return (
        <group ref={ref} position={[-44, 0.3, 6]} scale={[2, 2, 2]} visible={beat === 1}>
            <mesh position={[0, 0.4, 0]}>
                <boxGeometry args={[2.2, 0.8, 7]} />
                <meshLambertMaterial color="#7c4a1e" />
            </mesh>
            <mesh position={[0, 3.2, 0]}>
                <boxGeometry args={[0.15, 5, 0.15]} />
                <meshLambertMaterial color="#5b3a1a" />
            </mesh>
            <mesh position={[0, 3.6, 0.1]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[3.2, 3.6]} />
                <meshLambertMaterial color="#fff7e6" side={THREE.DoubleSide} />
            </mesh>
            {[-1.8, 0, 1.8].map((z) => (
                <mesh key={z} position={[0, 1.2, z]}>
                    <capsuleGeometry args={[0.28, 0.6, 4, 8]} />
                    <meshLambertMaterial color="#5b3a22" />
                </mesh>
            ))}
        </group>
    );
}

function Barkal({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <group>
            {/* Jebel Barkal: et flatt fjell */}
            <mesh position={[0, 7, -32]} scale={[1.7, 1, 1]}>
                <cylinderGeometry args={[12, 15, 14, 24]} />
                <meshLambertMaterial color="#b27a4a" />
            </mesh>
            <Tempel position={[0, 0, -10]} vokser playing={playing} />
            <Bat beat={beat} playing={playing} />
            {/* Det Kusj beholdt selv */}
            <group visible={beat >= 3}>
                <mesh position={[15, 0, 4]} scale={[3, 1.4, 3]}>
                    <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshLambertMaterial color="#9a6b3c" />
                </mesh>
                <group position={[-15, 0, 4]}>
                    <mesh position={[0, 1.4, 0]}>
                        <cylinderGeometry args={[2.2, 2.2, 2.8, 20]} />
                        <meshLambertMaterial color="#c58a5c" />
                    </mesh>
                    <mesh position={[0, 3.6, 0]}>
                        <coneGeometry args={[2.8, 2.2, 20]} />
                        <meshLambertMaterial color="#8a6a3a" />
                    </mesh>
                </group>
                <group position={[0, 0, 8]} scale={[2, 2, 2]}>
                    <mesh position={[0, 1.2, 0]}>
                        <capsuleGeometry args={[0.6, 1.4, 6, 12]} />
                        <meshLambertMaterial color="#7c2d12" />
                    </mesh>
                    <mesh position={[0, 2.7, 0]}>
                        <sphereGeometry args={[0.55, 32, 24]} />
                        <meshLambertMaterial color="#5b3a22" />
                    </mesh>
                    <mesh position={[0, 3.45, 0]}>
                        <cylinderGeometry args={[0.45, 0.5, 0.6, 16]} />
                        <meshLambertMaterial color={GULL} />
                    </mesh>
                </group>
            </group>
            {beat === 0 && <Merke pos={[0, 9, -8]}>Egyptisk tempel</Merke>}
            {beat === 1 && <Merke pos={[-38, 7, -14]}>Til Egypt</Merke>}
            {beat === 2 && (
                <Merke pos={[-12, 9, -12]} farge="#92400e">
                    Tempel for Amon
                </Merke>
            )}
            {beat === 2 && (
                <Merke pos={[12, 9, -22]} farge="#92400e">
                    Jebel Barkal: hellig sted
                </Merke>
            )}
            {beat === 3 && (
                <>
                    <Merke pos={[-15, 7, 4]} farge="#7c2d12">
                        Egne guder
                    </Merke>
                    <Merke pos={[16, 5, 6]} farge="#7c2d12">
                        Egne graver
                    </Merke>
                    <Merke pos={[0, 0.6, 12]} farge="#7c2d12">
                        Egne konger
                    </Merke>
                </>
            )}
            {beat === 4 && (
                <Merke pos={[-44, 4, -70]} farge="#1d4ed8">
                    Nilen mot Egypt
                </Merke>
            )}
        </group>
    );
}

/* ------------------------------------------------------------------ Meroë */

const KARAVANE = Array.from({ length: 6 }, (_, i) => i);

function Karavane({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        g.position.z = beat === 3 ? damp(g.position.z, 14, 0.5, dt) : 0;
    });
    return (
        <group ref={ref} visible={beat === 3}>
            {KARAVANE.map((i) => (
                <group key={i} position={[2, 0, 28 + i * 3.2]}>
                    <mesh position={[0, 1.4, 0]}>
                        <boxGeometry args={[1.1, 1.2, 2.2]} />
                        <meshLambertMaterial color="#a0723c" />
                    </mesh>
                    <mesh position={[0, 2.3, 1.3]}>
                        <boxGeometry args={[0.5, 0.7, 0.8]} />
                        <meshLambertMaterial color="#a0723c" />
                    </mesh>
                    <mesh position={[0, 2.3, 0]}>
                        <boxGeometry args={[1.4, 0.6, 1.4]} />
                        <meshLambertMaterial color="#e7d3a7" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function Meroe({ beat, playing }: { beat: number; playing: boolean }) {
    const vegger: [number, number, number, number][] = [
        [0, -25, 50, 1.2],
        [0, 25, 50, 1.2],
        [-25, 0, 1.2, 50],
        [25, 0, 1.2, 50],
    ];
    return (
        <group>
            {vegger.map(([x, z, bx, bz], i) => (
                <mesh key={i} position={[x, 1.6, z]}>
                    <boxGeometry args={[bx, 3.2, bz]} />
                    <meshLambertMaterial color={MORK} />
                </mesh>
            ))}
            {/* Porten mot sør */}
            <mesh position={[2, 2.2, 25]}>
                <boxGeometry args={[4, 4.4, 2]} />
                <meshLambertMaterial color="#5c3420" />
            </mesh>
            <Hus liste={MEROE_HUS} farge="#c08355" />
            {/* Palasset */}
            <group position={[-9, 0, -8]}>
                <mesh position={[0, 2.6, 0]}>
                    <boxGeometry args={[12, 5.2, 9]} />
                    <meshLambertMaterial color="#d6a46e" />
                </mesh>
                <mesh position={[0, 5.6, 0]}>
                    <boxGeometry args={[8, 1, 6]} />
                    <meshLambertMaterial color="#b9844f" />
                </mesh>
            </group>
            <Tempel position={[12, 0, -8]} skala={0.85} playing={playing} />
            {/* Badet */}
            <group position={[-8, 0, 12]}>
                <mesh position={[0, 0.5, 0]}>
                    <boxGeometry args={[12, 1, 8]} />
                    <meshLambertMaterial color="#e7d3a7" />
                </mesh>
                <mesh position={[0, 1.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[9, 5.4]} />
                    <meshLambertMaterial
                        color="#38bdf8"
                        emissive="#0ea5e9"
                        emissiveIntensity={0.3}
                    />
                </mesh>
                {[-5.2, -1.7, 1.7, 5.2].map((x) => (
                    <mesh key={x} position={[x, 2.4, 3.6]}>
                        <cylinderGeometry args={[0.3, 0.35, 3, 10]} />
                        <meshLambertMaterial color="#f5f0e1" />
                    </mesh>
                ))}
            </group>
            <Karavane beat={beat} playing={playing} />
            {beat === 1 && (
                <>
                    <Merke pos={[-9, 8, -8]} farge="#92400e">
                        Kongepalass
                    </Merke>
                    <Merke pos={[12, 9, -6]} farge="#92400e">
                        Amon-tempel
                    </Merke>
                </>
            )}
            {beat === 2 && (
                <Merke pos={[-8, 5.5, 12]} farge="#0369a1">
                    Kongelig bad
                </Merke>
            )}
            {beat === 3 && (
                <Merke pos={[2, 6, 46]} farge="#92400e">
                    Varer ut av Meroë
                </Merke>
            )}
        </group>
    );
}

/* -------------------------------------------------------------- Pyramider */

function Pyramidefelt({ beat }: { beat: number }) {
    const pyrRef = useRef<THREE.InstancedMesh>(null);
    const kapRef = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const o = new THREE.Object3D();
        const p = pyrRef.current;
        const k = kapRef.current;
        if (!p || !k) return;
        PYRAMIDER.forEach((py, i) => {
            const h = py.b * HOYDE_FAKTOR;
            o.position.set(py.x, h / 2, py.z);
            o.rotation.set(0, Math.PI / 4, 0);
            o.scale.set(py.b, h, py.b);
            o.updateMatrix();
            p.setMatrixAt(i, o.matrix);
            o.position.set(py.x, py.b * 0.3, py.z + py.b * 1.05);
            o.rotation.set(0, 0, 0);
            o.scale.set(py.b * 0.6, py.b * 0.6, py.b * 0.5);
            o.updateMatrix();
            k.setMatrixAt(i, o.matrix);
        });
        p.instanceMatrix.needsUpdate = true;
        k.instanceMatrix.needsUpdate = true;
    }, []);
    useLayoutEffect(() => {
        const p = pyrRef.current;
        if (!p) return;
        const c = new THREE.Color();
        PYRAMIDER.forEach((py, i) => {
            let farge = '#b98b55';
            if (beat === 2 && py.gruppe === 'nord') farge = '#9a3412';
            if (beat === 2 && py.gruppe === 'sor') farge = '#ca8a04';
            if ((beat === 3 || beat === 4) && py !== NAER) farge = '#cfae7c';
            c.set(farge);
            p.setColorAt(i, c);
        });
        if (p.instanceColor) p.instanceColor.needsUpdate = true;
    }, [beat]);
    return (
        <group>
            <instancedMesh
                ref={pyrRef}
                args={[undefined, undefined, PYRAMIDER.length]}
                frustumCulled={false}
            >
                <coneGeometry args={[1, 1, 4]} />
                <meshLambertMaterial color="#ffffff" flatShading />
            </instancedMesh>
            <instancedMesh
                ref={kapRef}
                args={[undefined, undefined, PYRAMIDER.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshLambertMaterial color={beat === 4 ? '#8a4b2a' : '#a87a48'} />
            </instancedMesh>
            {/* Lysflekk foran kapellet i nærbildet */}
            {beat === 4 && (
                <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[NAER.x, 0.05, NAER.z + NAER.b * 1.9]}
                >
                    <circleGeometry args={[1.2, 32]} />
                    <meshBasicMaterial color="#fde68a" transparent opacity={0.8} />
                </mesh>
            )}
            {beat === 1 && (
                <>
                    <Merke pos={[-12, 12, -30]}>Gravplass 1</Merke>
                    <Merke pos={[26, 8, 14]}>Gravplass 2</Merke>
                    <Merke pos={[-32, 8, 24]}>Gravplass 3</Merke>
                </>
            )}
            {beat === 2 && (
                <>
                    <Merke pos={[-10, 7, -13]} farge="#9a3412">
                        Nord: over 30 kongelige
                    </Merke>
                    <Merke pos={[26, 8, 16]} farge="#a16207">
                        Sør: over 60 mindre og eldre
                    </Merke>
                </>
            )}
            {beat === 4 && (
                <Merke pos={[NAER.x + 3.5, 2.6, NAER.z + NAER.b * 1.3]} farge="#7c2d12">
                    Liten bygning for gaver
                </Merke>
            )}
        </group>
    );
}

/* ------------------------------------------------------------------ scene */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b) => kameraFor(modus, b), beat, playing);
    return (
        <>
            <hemisphereLight args={['#fff7e6', '#b48a5a', 1.5]} />
            <directionalLight position={[40, 60, 30]} intensity={1.2} />
            <Bakke />
            {PALMER.map(([x, z], i) => (
                <Palme key={i} x={x} z={z} />
            ))}
            {modus === 'kerma' && <Kerma beat={beat} />}
            {modus === 'barkal' && <Barkal beat={beat} playing={playing} />}
            {modus === 'meroe' && <Meroe beat={beat} playing={playing} />}
            {modus === 'pyramider' && <Pyramidefelt beat={beat} />}
        </>
    );
}

function Inngang({
    synlig,
    children,
    topp = 380,
}: {
    synlig: boolean;
    children: ReactNode;
    topp?: number;
}) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: `${topp / 5.62}%` }}
        >
            <AnimatePresence>
                {synlig && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="rounded-2xl shadow-xl font-extrabold text-center"
                        style={{
                            background: 'rgba(255,255,255,0.95)',
                            color: '#78350f',
                            padding: '10px 18px',
                            fontSize: 26,
                            borderLeft: '6px solid #b45309',
                        }}
                    >
                        {children}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/** Formen på en pyramide ved Meroë mot en ved Giza. Ikke i målestokk. */
function Former() {
    return (
        <svg width={360} height={230} viewBox="0 0 360 230">
            <rect x={0} y={0} width={360} height={230} rx={16} fill="rgba(255,255,255,0.95)" />
            <text x={180} y={214} textAnchor="middle" fontSize={20} fontWeight={800} fill="#78350f">
                Mange er 6 til 30 meter høye
            </text>
            <path d="M 50 150 L 90 40 L 130 150 Z" fill="#9a3412" />
            <path d="M 190 150 L 260 75 L 330 150 Z" fill="#cfae7c" />
            <text x={90} y={178} textAnchor="middle" fontSize={20} fontWeight={800} fill="#9a3412">
                Meroë: bratt
            </text>
            <text x={260} y={178} textAnchor="middle" fontSize={20} fontWeight={800} fill="#78350f">
                Egypt: slakere
            </text>
            <text x={180} y={28} textAnchor="middle" fontSize={20} fontWeight={700} fill="#475569">
                Meroë: mindre og brattere
            </text>
        </svg>
    );
}

export function KusjLandskap({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'kerma';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const lapper = LAPPER[modus];
    const himmel = modus === 'pyramider' && beat >= 5 ? '#f6c98a' : '#f3e3c3';
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [40, 30, 60] }}
            >
                <color attach="background" args={[himmel]} />
                <fog attach="fog" args={[himmel, 120, 320]} />
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            {modus === 'meroe' && (
                <Inngang synlig={beat === 0} topp={420}>
                    ca. 25 000 mennesker innenfor bymuren
                </Inngang>
            )}
            {modus === 'pyramider' && (
                <>
                    <Inngang synlig={beat === 1} topp={440}>
                        over 90 pyramider
                    </Inngang>
                    {beat === 3 && (
                        <div
                            className="absolute pointer-events-none"
                            style={{ right: '3%', bottom: '6%' }}
                        >
                            <Former />
                        </div>
                    )}
                    <Inngang synlig={beat === 5} topp={420}>
                        Giza: ca. 2500 fvt. Meroë: over 2000 år senere
                    </Inngang>
                </>
            )}
            <Lapp tekst={lapper[Math.min(beat, lapper.length - 1)]} />
        </div>
    );
}
