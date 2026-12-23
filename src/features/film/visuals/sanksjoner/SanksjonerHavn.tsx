import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './felles';
import { damp, myk, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Landet under press, i 3D: en flyplass, en liten by og en havn.
 * «flyplass»: flyene står, pengene låses, reiseforbud, tomme hyller (åpningen).
 * «slegge»: Irak. En bom stenger havna, alle skip blir liggende ute, også mat og medisiner.
 * «pinsett»: først slegga, så åpnes bommen, og bare enkelte containere fryses (målrettet).
 * «lekker»: mange land stenger sammen, men skip fra andre land legger til ved siden av.
 */

type Modus = 'flyplass' | 'slegge' | 'pinsett' | 'lekker';
type Mal = [number, number, number] | null; // x, z, dreining

const HAV = '#4a90b8';
const ROD = '#dc2626';
const IS = '#67e8f9';
const GULL = '#eab308';

// ---------------------------------------------------------------- skipene

interface Skip {
    id: string;
    skrog: string;
    last: string[];
    /** Mål per beat i hver modus. Mangler modusen, er skipet borte. */
    mal: Partial<Record<Modus, Mal[]>>;
}

const MAT = '#16a34a';
const MEDISIN = '#f8fafc';
const VARER = ['#b45309', '#2563eb', '#7c3aed', '#0891b2'];
const BLA_SKROG = '#1e3a8a';
const ORANSJE_SKROG = '#ea580c';

const R = Math.PI / 2;

const SKIP: Skip[] = [
    {
        id: 'inne-a',
        skrog: '#334155',
        last: [VARER[0], VARER[1]],
        mal: {
            flyplass: [[-8, -1, 0]],
            slegge: [
                [-1, 2, 0],
                [-8, -1, 0],
            ],
            pinsett: [[-8, -1, 0]],
        },
    },
    {
        id: 'inne-b',
        skrog: '#475569',
        last: [VARER[2], VARER[3], VARER[0]],
        mal: { flyplass: [[8, -1, 0]], slegge: [[8, -1, 0]], pinsett: [[8, -1, 0]] },
    },
    {
        id: 'mat',
        skrog: '#334155',
        last: [MAT, MAT, MAT],
        mal: {
            slegge: [
                [1, 24, 0],
                [-1, 17, 0],
                [-1, 17, 0],
                [-1, 17, 0],
                [-1, 17, 0],
            ],
            pinsett: [
                [-1, 17, 0],
                [-1, 17, 0],
                [-3, 3, 0],
                [-3, 3, 0],
                [-3, 3, 0],
                [-3, 3, 0],
            ],
        },
    },
    {
        id: 'medisin',
        skrog: '#475569',
        last: [MEDISIN, MEDISIN],
        mal: {
            slegge: [
                [9, 38, 0],
                [8, 22, -0.3],
                [8, 22, -0.3],
                [8, 22, -0.3],
                [8, 22, -0.3],
            ],
            pinsett: [
                [8, 22, -0.3],
                [8, 22, -0.3],
                [12, 2, 0],
                [12, 2, 0],
                [12, 2, 0],
                [12, 2, 0],
            ],
        },
    },
    {
        id: 'varer-c',
        skrog: '#334155',
        last: [VARER[1], VARER[2], VARER[0]],
        mal: {
            slegge: [
                [-8, 46, 0],
                [-10, 25, 0.35],
                [-10, 25, 0.35],
                [-10, 25, 0.35],
                [-10, 25, 0.35],
            ],
            pinsett: [
                [-10, 25, 0.35],
                [-10, 25, 0.35],
                [-14, 0, 0],
                [-14, 0, 0],
                [-14, 0, 0],
                [-14, 0, 0],
            ],
        },
    },
    {
        id: 'leder',
        skrog: '#1f2937',
        last: [VARER[3], GULL, VARER[1]],
        mal: {
            slegge: [
                [16, 54, 0],
                [17, 32, -0.4],
                [17, 32, -0.4],
                [17, 32, -0.4],
                [17, 32, -0.4],
            ],
            pinsett: [
                [17, 32, -0.4],
                [17, 32, -0.4],
                [4, -1, 0],
                [4, -1, 0],
                [4, -1, 0],
                [4, -1, 0],
            ],
        },
    },
    {
        id: 'ny',
        skrog: '#334155',
        last: [VARER[0], VARER[2]],
        mal: {
            pinsett: [null, null, null, null, [0, 30, 0], [0, 12, 0]],
        },
    },
    // Lekker: blå skip fra landene med sanksjoner blir liggende ute, oransje fra andre land kommer inn.
    ...[-16, -8, 8, 16, -24, 24].map(
        (x, i): Skip => ({
            id: `bla-${i}`,
            skrog: BLA_SKROG,
            last: [VARER[i % 4], VARER[(i + 1) % 4]],
            mal: {
                lekker:
                    i < 2
                        ? [
                              [x, 22, 0],
                              [x, 22, 0],
                              [x * 1.1, 17, R],
                              [x * 1.1, 17, R],
                              [x * 1.1, 17, R],
                          ]
                        : [null, null, [x * 1.1, 17, R], [x * 1.1, 17, R], [x * 1.1, 17, R]],
            },
        })
    ),
    ...[0, 1].map(
        (i): Skip => ({
            id: `oransje-${i}`,
            skrog: ORANSJE_SKROG,
            last: [VARER[(i + 2) % 4], MAT],
            mal: {
                lekker: [null, null, null, [64 + i * 12, 18 + i * 6, -R], [31 + i * 9, -1, 0]],
            },
        })
    ),
];

function malFor(s: Skip, modus: Modus, beat: number): Mal {
    const l = s.mal[modus];
    if (!l) return null;
    return l[Math.min(beat, l.length - 1)];
}

function SkipModell({
    skip,
    modus,
    beat,
    beatTid,
    frosset,
}: {
    skip: Skip;
    modus: Modus;
    beat: number;
    beatTid: React.MutableRefObject<number>;
    frosset: (skipId: string, i: number) => boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const til = malFor(skip, modus, beat);
    const fra = beat > 0 ? malFor(skip, modus, beat - 1) : til;
    useFrame((state) => {
        const g = ref.current;
        if (!g || !til) return;
        const start: [number, number, number] = fra ?? [til[0], til[1] + 40, til[2]];
        const k = myk(beatTid.current, 3.6);
        g.position.x = THREE.MathUtils.lerp(start[0], til[0], k);
        g.position.z = THREE.MathUtils.lerp(start[1], til[1], k);
        g.rotation.y = THREE.MathUtils.lerp(start[2], til[2], k);
        g.position.y = 0.1 + Math.sin(state.clock.elapsedTime * 1.2 + skip.id.length) * 0.05;
    });
    if (!til) return null;
    return (
        <group ref={ref} position={[til[0], 0.1, til[1]]} rotation={[0, til[2], 0]}>
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[2.6, 1.4, 8]} />
                <meshStandardMaterial color={skip.skrog} />
            </mesh>
            <mesh position={[0, 0.5, -4.4]} rotation={[0, Math.PI / 4, 0]}>
                <boxGeometry args={[1.84, 1.4, 1.84]} />
                <meshStandardMaterial color={skip.skrog} />
            </mesh>
            <mesh position={[0, 1.9, 3]}>
                <boxGeometry args={[2.2, 1.6, 1.6]} />
                <meshStandardMaterial color="#f1f5f9" />
            </mesh>
            {skip.last.map((farge, i) => {
                const is = frosset(skip.id, i);
                return (
                    <mesh key={i} position={[0, 1.75, 1.2 - i * 2.1]}>
                        <boxGeometry args={is ? [2.5, 1.4, 2.1] : [2.2, 1.1, 1.9]} />
                        <meshStandardMaterial
                            color={is ? IS : farge}
                            emissive={is ? '#22d3ee' : farge === GULL ? '#854d0e' : '#000000'}
                            emissiveIntensity={is ? 0.9 : 0.35}
                        />
                    </mesh>
                );
            })}
        </group>
    );
}

// ---------------------------------------------------------------- havna og byen

function fro(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

function Byen() {
    const ref = useRef<THREE.InstancedMesh>(null);
    const hus = useMemo(() => {
        const ut: { x: number; z: number; b: number; d: number; h: number; farge: THREE.Color }[] =
            [];
        const farger = ['#e7d8bf', '#d6c4a4', '#f1e6d2', '#cbb994', '#e2cfae'];
        let n = 0;
        for (let gx = -38; gx <= 30; gx += 7) {
            for (let gz = -48; gz <= -30; gz += 7) {
                n++;
                ut.push({
                    x: gx + fro(n) * 2,
                    z: gz + fro(n + 50) * 2,
                    b: 4 + fro(n + 7) * 2,
                    d: 4 + fro(n + 9) * 2,
                    h: 2 + fro(n + 3) * 5,
                    farge: new THREE.Color(farger[n % farger.length]),
                });
            }
        }
        return ut;
    }, []);
    useEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        hus.forEach((h, i) => {
            o.position.set(h.x, 0.8 + h.h / 2, h.z);
            o.scale.set(h.b, h.h, h.d);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
            m.setColorAt(i, h.farge);
        });
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }, [hus]);
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, hus.length]} frustumCulled={false}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial />
        </instancedMesh>
    );
}

function Containerstabler() {
    const ref = useRef<THREE.InstancedMesh>(null);
    const bokser = useMemo(() => {
        const ut: { x: number; y: number; z: number; farge: THREE.Color }[] = [];
        let n = 0;
        for (const x0 of [-17, 14]) {
            for (let i = 0; i < 3; i++) {
                for (let k = 0; k < 2; k++) {
                    for (let e = 0; e < 1 + ((i + k) % 3); e++) {
                        n++;
                        ut.push({
                            x: x0 + i * 2.4,
                            y: 1.35 + e * 1.1,
                            z: -11 - k * 2.2,
                            farge: new THREE.Color(VARER[n % 4]),
                        });
                    }
                }
            }
        }
        return ut;
    }, []);
    useEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        bokser.forEach((b, i) => {
            o.position.set(b.x, b.y, b.z);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
            m.setColorAt(i, b.farge);
        });
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }, [bokser]);
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, bokser.length]} frustumCulled={false}>
            <boxGeometry args={[2.2, 1.05, 2]} />
            <meshStandardMaterial />
        </instancedMesh>
    );
}

function Kran({ x }: { x: number }) {
    return (
        <group position={[x, 0.8, -8]}>
            <mesh position={[-0.9, 4.5, 0]}>
                <boxGeometry args={[0.5, 9, 0.5]} />
                <meshStandardMaterial color="#2563eb" />
            </mesh>
            <mesh position={[0.9, 4.5, 0]}>
                <boxGeometry args={[0.5, 9, 0.5]} />
                <meshStandardMaterial color="#2563eb" />
            </mesh>
            <mesh position={[0, 9.2, 3]}>
                <boxGeometry args={[2.4, 0.7, 12]} />
                <meshStandardMaterial color="#1d4ed8" />
            </mesh>
        </group>
    );
}

/** Bommen over innseilingen. Stiger opp av vannet når havna stenges. */
function Bom({ stengt, playing }: { stengt: boolean; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = stengt ? 0.35 : -1.6;
        g.position.y = forste.current ? mal : damp(g.position.y, mal, 2.4, dt);
        forste.current = false;
    });
    return (
        <group ref={ref} position={[0, -1.6, 10]}>
            {Array.from({ length: 9 }, (_, i) => (
                <mesh key={i} position={[-4.4 + i * 1.1, 0, 0]} rotation={[0, 0, R]}>
                    <cylinderGeometry args={[0.45, 0.45, 1.1, 14]} />
                    <meshStandardMaterial
                        color={i % 2 === 0 ? ROD : '#ffffff'}
                        emissive={i % 2 === 0 ? '#7f1d1d' : '#475569'}
                        emissiveIntensity={0.3}
                    />
                </mesh>
            ))}
        </group>
    );
}

/** Butikken med varer i hylla. `andel` er hvor mye som står igjen. */
function Butikk({ andel }: { andel: number }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const varer = useMemo(() => {
        const ut: { x: number; y: number; farge: THREE.Color }[] = [];
        for (let hylle = 0; hylle < 3; hylle++) {
            for (let i = 0; i < 8; i++) {
                ut.push({
                    x: -2.8 + i * 0.8,
                    y: 1.55 + hylle * 1.1,
                    farge: new THREE.Color(VARER[(i + hylle) % 4]),
                });
            }
        }
        return ut;
    }, []);
    const vist = useRef(1);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const m = ref.current;
        if (!m) return;
        const dt = Math.min(rawDt, 0.05);
        vist.current = forste.current ? andel : damp(vist.current, andel, 1.4, dt);
        forste.current = false;
        const o = new THREE.Object3D();
        const igjen = Math.round(vist.current * varer.length);
        varer.forEach((b, i) => {
            // Varene forsvinner spredt, ikke hylle for hylle.
            const rang = Math.floor(fro(i + 3) * 1000) % varer.length;
            const synlig = rang < igjen;
            o.position.set(b.x, b.y, 0.2);
            o.scale.setScalar(synlig ? 1 : 0.0001);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
            m.setColorAt(i, b.farge);
        });
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
    return (
        <group position={[-28, 0, -16]}>
            <mesh position={[0, 3.2, -1.2]}>
                <boxGeometry args={[8, 5, 2]} />
                <meshStandardMaterial color="#fde68a" />
            </mesh>
            <mesh position={[0, 5.4, 0.2]}>
                <boxGeometry args={[8.4, 0.6, 1.2]} />
                <meshStandardMaterial color="#b91c1c" />
            </mesh>
            {[0, 1, 2].map((h) => (
                <mesh key={h} position={[0, 1.05 + h * 1.1, 0.2]}>
                    <boxGeometry args={[7, 0.12, 1]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
            ))}
            <instancedMesh ref={ref} args={[undefined, undefined, varer.length]} frustumCulled={false}>
                <boxGeometry args={[0.6, 0.8, 0.6]} />
                <meshStandardMaterial />
            </instancedMesh>
        </group>
    );
}

function Bank({ last }: { last: boolean }) {
    return (
        <group position={[-46, 0.8, -18]}>
            <mesh position={[0, 0.3, 0]}>
                <boxGeometry args={[10, 0.6, 7]} />
                <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[0, 3.2, -1]}>
                <boxGeometry args={[9, 5.2, 4.5]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 6.1, 0.3]}>
                <boxGeometry args={[10, 0.8, 6.4]} />
                <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            {[-3.4, -1.2, 1.2, 3.4].map((x) => (
                <mesh key={x} position={[x, 3.1, 1.8]}>
                    <cylinderGeometry args={[0.35, 0.4, 5, 16]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
            ))}
            {/* Hvelvdøra */}
            <mesh position={[0, 2.6, 1.3]} rotation={[R, 0, 0]}>
                <cylinderGeometry args={[1.5, 1.5, 0.4, 32]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.4} roughness={0.4} />
            </mesh>
            {last && (
                <group position={[0, 2.6, 1.9]}>
                    <mesh position={[0, 0.95, 0]}>
                        <torusGeometry args={[0.6, 0.16, 12, 32, Math.PI]} />
                        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
                    </mesh>
                    <mesh position={[0, 0.2, 0]}>
                        <boxGeometry args={[1.8, 1.5, 0.6]} />
                        <meshStandardMaterial color={ROD} emissive="#7f1d1d" emissiveIntensity={0.4} />
                    </mesh>
                    <mesh position={[0, 0, 0]} rotation={[0, 0, 0.5]}>
                        <boxGeometry args={[6, 0.35, 0.3]} />
                        <meshStandardMaterial color="#475569" />
                    </mesh>
                    <mesh position={[0, 0, 0]} rotation={[0, 0, -0.5]}>
                        <boxGeometry args={[6, 0.35, 0.3]} />
                        <meshStandardMaterial color="#475569" />
                    </mesh>
                </group>
            )}
        </group>
    );
}

function Fly({
    pos,
    skala = 1,
    hale = '#0ea5e9',
    kropp = '#f8fafc',
}: {
    pos: [number, number, number];
    skala?: number;
    hale?: string;
    kropp?: string;
}) {
    return (
        <group position={pos} scale={skala}>
            <mesh position={[0, 1.4, 0]} rotation={[R, 0, 0]}>
                <cylinderGeometry args={[0.8, 0.7, 9, 16]} />
                <meshStandardMaterial color={kropp} />
            </mesh>
            <mesh position={[0, 1.2, -0.2]}>
                <boxGeometry args={[10, 0.2, 2]} />
                <meshStandardMaterial color={kropp} />
            </mesh>
            <mesh position={[0, 2.8, 4]}>
                <boxGeometry args={[0.2, 2.2, 1.6]} />
                <meshStandardMaterial color={hale} />
            </mesh>
            <mesh position={[0, 1.6, 4.1]}>
                <boxGeometry args={[3.6, 0.15, 1]} />
                <meshStandardMaterial color={kropp} />
            </mesh>
            <mesh position={[0, 1.4, -4.6]} rotation={[-R, 0, 0]}>
                <coneGeometry args={[0.7, 1.4, 16]} />
                <meshStandardMaterial color={kropp} />
            </mesh>
        </group>
    );
}

/** Flyplassen: tre fly som står, og ledernes eget fly bak en bom. */
function Flyplass({ bom }: { bom: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = Math.min(rawDt, 0.05);
        g.rotation.z = damp(g.rotation.z, bom ? 0 : 1.3, 2.5, dt);
    });
    return (
        <group>
            <mesh position={[-80, 0.82, -54]}>
                <boxGeometry args={[46, 0.05, 6]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[-80, 0.82, -30]}>
                <boxGeometry args={[40, 0.05, 18]} />
                <meshStandardMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[-80, 3, -43]}>
                <boxGeometry args={[30, 4.4, 5]} />
                <meshStandardMaterial color="#7dd3fc" emissive="#0c4a6e" emissiveIntensity={0.25} />
            </mesh>
            <Fly pos={[-94, 0.8, -28]} />
            <Fly pos={[-84, 0.8, -28]} hale="#f59e0b" />
            <Fly pos={[-74, 0.8, -28]} hale="#10b981" />
            {/* Ledernes fly og bommen foran det */}
            <Fly pos={[-64, 0.8, -31]} skala={0.6} kropp="#1f2937" hale={GULL} />
            <group position={[-66.4, 0.8, -26.5]}>
                <mesh position={[0, 0.8, 0]}>
                    <boxGeometry args={[0.4, 1.6, 0.4]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
                <group ref={ref} position={[0, 1.5, 0]} rotation={[0, 0, 1.3]}>
                    <mesh position={[2.4, 0, 0]}>
                        <boxGeometry args={[4.8, 0.3, 0.3]} />
                        <meshStandardMaterial color={ROD} emissive="#7f1d1d" emissiveIntensity={0.4} />
                    </mesh>
                </group>
            </group>
        </group>
    );
}

/** Vanntårnet og apoteket. I Irak-scenen er røret brutt og apoteket mørkt. */
function VannOgApotek({ brutt }: { brutt: boolean }) {
    return (
        <group>
            <group position={[-20, 0.8, -24]}>
                {[
                    [-1.2, -1.2],
                    [1.2, -1.2],
                    [-1.2, 1.2],
                    [1.2, 1.2],
                ].map(([x, z], i) => (
                    <mesh key={i} position={[x, 3, z]}>
                        <cylinderGeometry args={[0.15, 0.15, 6, 8]} />
                        <meshStandardMaterial color="#64748b" />
                    </mesh>
                ))}
                <mesh position={[0, 7, 0]}>
                    <cylinderGeometry args={[2.4, 2.4, 2.6, 24]} />
                    <meshStandardMaterial color={brutt ? '#a8a29e' : '#e2e8f0'} />
                </mesh>
                {/* Røret ned til byen, med et brudd */}
                <mesh position={[3, 0.5, 2]} rotation={[0, 0, R]}>
                    <cylinderGeometry args={[0.3, 0.3, 4, 10]} />
                    <meshStandardMaterial color="#475569" />
                </mesh>
                <mesh
                    position={[brutt ? 8 : 7, 0.5, brutt ? 2.6 : 2]}
                    rotation={[0, brutt ? 0.5 : 0, R]}
                >
                    <cylinderGeometry args={[0.3, 0.3, 4, 10]} />
                    <meshStandardMaterial color="#475569" />
                </mesh>
                {brutt && (
                    <mesh position={[6, 0.83, 2.6]} rotation={[-R, 0, 0]} scale={[3, 2, 1]}>
                        <circleGeometry args={[1, 24]} />
                        <meshStandardMaterial color="#713f12" />
                    </mesh>
                )}
            </group>
            <group position={[-8, 0.8, -24]}>
                <mesh position={[0, 2, 0]}>
                    <boxGeometry args={[5, 4, 4]} />
                    <meshStandardMaterial color="#f1f5f9" />
                </mesh>
                <mesh position={[0, 3.2, 2.05]}>
                    <boxGeometry args={[1.6, 0.5, 0.1]} />
                    <meshStandardMaterial
                        color={brutt ? '#64748b' : '#22c55e'}
                        emissive={brutt ? '#000000' : '#166534'}
                        emissiveIntensity={0.6}
                    />
                </mesh>
                <mesh position={[0, 3.2, 2.05]}>
                    <boxGeometry args={[0.5, 1.6, 0.1]} />
                    <meshStandardMaterial
                        color={brutt ? '#64748b' : '#22c55e'}
                        emissive={brutt ? '#000000' : '#166534'}
                        emissiveIntensity={0.6}
                    />
                </mesh>
            </group>
        </group>
    );
}

// ---------------------------------------------------------------- kamera og tilstand per beat

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        const glid = rolig(t) * 0.15;
        if (modus === 'flyplass') {
            switch (beat) {
                case 0:
                    return { pos: v(-72 + glid, 11, -8), se: v(-80, 1.5, -30) };
                case 1:
                    return { pos: v(-46, 6, -2 - glid * 0.5), se: v(-46, 3.4, -18) };
                case 2:
                    return { pos: v(-56 - glid, 6, -16), se: v(-65, 1.5, -30) };
                case 3:
                    return { pos: v(-28, 4.2, -5 - glid * 0.4), se: v(-28, 2.4, -16) };
                default:
                    return { pos: v(20, 42, 34), se: v(-34, 0, -26) };
            }
        }
        if (modus === 'slegge') {
            switch (beat) {
                case 0:
                    return { pos: v(0, 26, 52), se: v(0, 0, 6) };
                case 1:
                    return { pos: v(-4, 15, 36), se: v(0, 0, 10) };
                case 2:
                    return { pos: v(26, 11, 40), se: v(4, 1, 22) };
                case 3:
                    return { pos: v(-28, 4.2, -5), se: v(-28, 2.4, -16) };
                default:
                    return { pos: v(-13, 15, -6), se: v(-14, 1, -24) };
            }
        }
        if (modus === 'pinsett') {
            switch (beat) {
                case 0:
                    return { pos: v(-4, 15, 36), se: v(0, 0, 10) };
                case 1:
                    return { pos: v(26, 11, 40), se: v(4, 1, 22) };
                case 2:
                    return { pos: v(0, 26, 52), se: v(0, 0, 6) };
                case 3:
                case 4:
                    return { pos: v(6, 17, 12), se: v(5, 0, -3) };
                default:
                    return { pos: v(0, 26, 52), se: v(0, 0, 6) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(0, 24, 50), se: v(0, 0, 8) };
            case 1:
                return { pos: v(-8, 12, 16), se: v(0, 1, -6) };
            case 2:
                return { pos: v(0, 30, 62), se: v(0, 0, 14) };
            case 3:
                return { pos: v(42, 24, 60), se: v(52, 0, 12) };
            default:
                return { pos: v(48, 16, 26), se: v(32, 0, -4) };
        }
    };
}

function bomStengt(modus: Modus, beat: number) {
    if (modus === 'slegge') return beat >= 1;
    if (modus === 'pinsett') return beat <= 1;
    return modus === 'lekker';
}

function butikkAndel(modus: Modus, beat: number) {
    if (modus === 'flyplass') return beat >= 3 ? 0.3 : 1;
    if (modus === 'slegge') return beat >= 3 ? 0.15 : 1;
    return 1;
}

function Scene({
    modus,
    beat,
    playing,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
}) {
    const kamera = useMemo(() => kameraFor(modus), [modus]);
    const beatTid = useKamera(kamera, beat, playing);
    const frosset = (id: string, i: number) => {
        if (modus !== 'pinsett') return false;
        if (id === 'leder' && i === 1) return beat >= 3;
        if (beat >= 4 && ((id === 'leder' && i === 0) || (id === 'inne-b' && i === 1))) return true;
        return false;
    };
    return (
        <>
            <color attach="background" args={['#b9d3e6']} />
            <fog attach="fog" args={['#b9d3e6', 70, 190]} />
            <ambientLight intensity={0.9} />
            <hemisphereLight args={['#e0f2fe', '#475569', 0.5]} />
            <directionalLight position={[30, 50, 30]} intensity={1.4} />
            {/* Havet og landet */}
            <mesh rotation={[-R, 0, 0]} position={[0, 0, 40]}>
                <planeGeometry args={[600, 400]} />
                <meshStandardMaterial color={HAV} emissive="#1e4e6e" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[-30, -0.2, -46]}>
                <boxGeometry args={[180, 2, 80]} />
                <meshStandardMaterial color="#d9cfb4" />
            </mesh>
            <mesh position={[0, 0.82, -10]}>
                <boxGeometry args={[40, 0.05, 8]} />
                <meshStandardMaterial color="#9ca3af" />
            </mesh>
            {/* Moloene rundt havna */}
            {(
                [
                    [-12.5, 10, 15, 2],
                    [12.5, 10, 15, 2],
                    [-20, 2, 2, 16],
                    [20, 2, 2, 16],
                ] as const
            ).map(([x, z, b, d], i) => (
                <mesh key={i} position={[x, 0.4, z]}>
                    <boxGeometry args={[b, 1.6, d]} />
                    <meshStandardMaterial color="#94a3b8" />
                </mesh>
            ))}
            {/* Kaia ved siden av havna, der skip fra andre land legger til */}
            <mesh position={[36, 0.4, -4.5]}>
                <boxGeometry args={[18, 1.6, 3]} />
                <meshStandardMaterial color="#a8a29e" />
            </mesh>
            <Kran x={-6} />
            <Kran x={6} />
            <Containerstabler />
            <Byen />
            <Bank last={modus === 'flyplass' && beat >= 1} />
            <Butikk andel={butikkAndel(modus, beat)} />
            <VannOgApotek brutt={modus === 'slegge' && beat >= 4} />
            <Flyplass bom={modus === 'flyplass' && beat >= 2} />
            <Bom stengt={bomStengt(modus, beat)} playing={playing} />
            {SKIP.map((s) => (
                <SkipModell
                    key={s.id}
                    skip={s}
                    modus={modus}
                    beat={beat}
                    beatTid={beatTid}
                    frosset={frosset}
                />
            ))}
            <Merker modus={modus} beat={beat} />
        </>
    );
}

// ---------------------------------------------------------------- merkelapper

function Merke({
    pos,
    tekst,
    farge = 'hvit',
}: {
    pos: [number, number, number];
    tekst: string;
    farge?: 'hvit' | 'is' | 'oransje' | 'bla';
}) {
    const stil =
        farge === 'is'
            ? 'bg-sky-100 text-sky-900 border-2 border-sky-500'
            : farge === 'oransje'
              ? 'bg-orange-600 text-white'
              : farge === 'bla'
                ? 'bg-blue-900 text-white'
                : 'bg-white/95 text-slate-900';
    return (
        <Html position={pos} center zIndexRange={[20, 0]}>
            <div
                className={`px-3 py-1 rounded-xl shadow-lg font-display font-bold text-2xl whitespace-nowrap ${stil}`}
            >
                {tekst}
            </div>
        </Html>
    );
}

function Merker({ modus, beat }: { modus: Modus; beat: number }) {
    if ((modus === 'slegge' && beat === 2) || (modus === 'pinsett' && beat === 1)) {
        return (
            <>
                <Merke pos={[-1, 4.4, 17]} tekst="Mat" />
                <Merke pos={[8, 4.4, 22]} tekst="Medisiner" />
            </>
        );
    }
    if (modus === 'pinsett' && beat >= 3 && beat <= 4) {
        return (
            <>
                <Merke pos={[2, 4.2, -1.9]} tekst="Ledernes penger: frosset" farge="is" />
                {beat === 4 && <Merke pos={[10, 4.2, -2.4]} tekst="Selskapene deres" farge="is" />}
            </>
        );
    }
    if (modus === 'lekker' && beat === 2) {
        return <Merke pos={[0, 5, 17]} tekst="Landene som står bak sanksjonene" farge="bla" />;
    }
    if (modus === 'lekker' && beat >= 3) {
        return beat === 3 ? (
            <Merke pos={[64, 5, 18]} tekst="Skip fra andre land" farge="oransje" />
        ) : (
            <Merke pos={[35, 5.5, 1]} tekst="Fyller hullet" farge="oransje" />
        );
    }
    return null;
}

const BRIKKER: Record<Modus, { tekst: string; farge?: 'rod' | 'mork' | 'bla' }[]> = {
    flyplass: [
        { tekst: 'Ingen vil selge reservedeler til flyene', farge: 'mork' },
        { tekst: 'Ledernes penger i utenlandske banker: låst', farge: 'rod' },
        { tekst: 'Ingen ferieturer til Europa', farge: 'rod' },
        { tekst: 'Færre varer på hyllene' },
        { tekst: 'Ingen bomber. Likevel hardt press.', farge: 'mork' },
    ],
    slegge: [
        { tekst: 'Irak, 1990-tallet', farge: 'mork' },
        { tekst: 'FN: nesten totalt handelsforbud', farge: 'rod' },
        { tekst: 'Forbudet varer i mange år' },
        { tekst: 'UNICEF, 1996: for lite mat', farge: 'rod' },
        { tekst: 'Vann og kloakk bryter sammen', farge: 'mork' },
    ],
    pinsett: [
        { tekst: 'Slegge: totalt handelsforbud', farge: 'rod' },
        { tekst: 'Treffer alt, også dem uten skyld', farge: 'rod' },
        { tekst: 'Pinsett: målrettede sanksjoner', farge: 'bla' },
        { tekst: 'Bestemte personer: penger frosset, reiseforbud', farge: 'bla' },
        { tekst: 'Også selskaper knyttet til dem', farge: 'bla' },
        { tekst: 'Er pinsetten sterk nok?', farge: 'mork' },
    ],
    lekker: [
        { tekst: 'Forskerne: oftere mot venner enn fiender', farge: 'mork' },
        { tekst: 'Store norske leksikon: sjelden ny politikk' },
        { tekst: 'Best når mange land står sammen', farge: 'bla' },
        { tekst: 'Andre land ser en mulighet til å tjene penger' },
        { tekst: 'De fyller hullet', farge: 'rod' },
    ],
};

/** Kortet om matrasjonene: en stolpe for det et menneske trenger, fylt til 60 prosent. */
function Matkort() {
    const [fylt, setFylt] = useState(0);
    useEffect(() => {
        const t = setTimeout(() => setFylt(60), 300);
        return () => clearTimeout(t);
    }, []);
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute rounded-2xl bg-white/95 shadow-xl px-6 py-4"
            style={{ right: '4%', bottom: '7%', width: 520 }}
        >
            <div className="font-display font-black text-2xl text-slate-900">
                Matrasjonene i 1996
            </div>
            <div
                className="relative mt-3 rounded-lg bg-slate-200 overflow-hidden"
                style={{ height: 44 }}
            >
                <motion.div
                    className="absolute left-0 top-0 bottom-0 bg-red-600"
                    initial={{ width: '0%' }}
                    animate={{ width: `${fylt}%` }}
                    transition={{ duration: 1.4, ease: 'easeOut' }}
                />
                <div
                    className="absolute top-0 bottom-0 border-r-4 border-dashed border-slate-900"
                    style={{ left: '60%' }}
                />
            </div>
            <div className="flex justify-between mt-2 font-display font-bold text-xl">
                <span className="text-red-700">under 60 prosent</span>
                <span className="text-slate-600">av det et menneske trenger</span>
            </div>
        </motion.div>
    );
}

export function SanksjonerHavn({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'flyplass';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = BRIKKER[modus];
    const b = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.5, far: 400, position: [0, 26, 52] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}-${beat}`} {...b} />
            </AnimatePresence>
            {modus === 'slegge' && beat === 3 && <Matkort />}
        </div>
    );
}
