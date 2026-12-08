import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { damp, fro, useKamera, v } from './felles3d';

/**
 * Fabrikkbyen i 3D. «by»: røyk, bønder og barn går inn i fabrikken, eieren i villaen.
 * «klasser»: borgerskapet og proletariatet deler seg i to leirer. «sko»: skomakeren som lager
 * en hel sko, mot samlebåndet der hver gjør én del. «bordet»: de to leirene ved
 * forhandlingsbordet (Norge, 1935).
 */

type Modus = 'by' | 'klasser' | 'sko' | 'bordet';

const N = 22;
const GULLFARGE = '#b45309';
const ARBEIDER = ['#1e3a8a', '#334155', '#1d4ed8', '#475569', '#3f3f46', '#1e40af'];
const BONDE = ['#65a30d', '#a16207', '#4d7c0f', '#854d0e', '#3f6212'];

interface Plass {
    x: number;
    z: number;
    s: number;
    farge: string;
    hatt?: boolean;
}
const SKJULT: Plass = { x: 0, z: 0, s: 0, farge: '#64748b' };

function gruppe(n: number, cx: number, cz: number, kol: number, avstand = 1.3): [number, number][] {
    const ut: [number, number][] = [];
    for (let i = 0; i < n; i++) {
        const r = Math.floor(i / kol);
        const c = i % kol;
        ut.push([cx + (c - (kol - 1) / 2) * avstand, cz + r * avstand]);
    }
    return ut;
}

/** Tre eiere med flosshatt og tolv arbeidere i klasser- og bordet-modus. */
function leirer(eierX: number, arbeiderX: number): Plass[] {
    const ut: Plass[] = [];
    gruppe(3, eierX, 0, 3).forEach(([x, z]) =>
        ut.push({ x, z, s: 1, farge: '#111827', hatt: true })
    );
    gruppe(12, arbeiderX, -1, 4).forEach(([x, z], i) =>
        ut.push({ x, z, s: 1, farge: ARBEIDER[i % ARBEIDER.length] })
    );
    return ut;
}

function plasser(modus: Modus, beat: number): Plass[] {
    let ut: Plass[] = [];
    if (modus === 'by') {
        if (beat === 0) {
            [
                [-6, 3],
                [5, 4],
                [-12, 6],
                [9, 1],
            ].forEach(([x, z], i) => ut.push({ x, z, s: 1, farge: ARBEIDER[i] }));
        } else if (beat === 1) {
            for (let i = 0; i < 7; i++)
                ut.push({ x: -20 + i * 2.4, z: 0.6 + (i % 2) * 0.9, s: 1, farge: BONDE[i % 5] });
        } else {
            gruppe(7, 0, -2.4, 4, 1.1).forEach(([x, z], i) =>
                ut.push({ x, z, s: 1, farge: BONDE[i % 5] })
            );
            if (beat >= 2) {
                gruppe(4, -0.5, 0.2, 4, 0.9).forEach(([x, z], i) =>
                    ut.push({ x, z, s: 0.6, farge: ARBEIDER[(i + 2) % ARBEIDER.length] })
                );
            }
            if (beat >= 3) ut.push({ x: 16, z: -2.2, s: 1, farge: '#111827', hatt: true });
        }
    } else if (modus === 'klasser') {
        if (beat === 0) {
            ut = leirer(0, 0).map((p, i) => ({
                ...p,
                x: -6 + (i % 5) * 3 + fro(i) * 0.8,
                z: -1 + Math.floor(i / 5) * 2 + fro(i + 9) * 0.6,
            }));
        } else if (beat === 1) {
            ut = leirer(8, 0).map((p, i) =>
                p.hatt ? p : { ...p, x: -5 + (i % 5) * 2.2, z: -1 + Math.floor(i / 5) * 2 }
            );
        } else if (beat <= 3) {
            ut = leirer(8, -8);
        } else {
            ut = leirer(11, -11);
        }
    } else if (modus === 'sko') {
        if (beat <= 1) ut.push({ x: -16.6, z: 4.4, s: 1, farge: '#7c2d12' });
        else {
            [1, 6, 11].forEach((x, i) => ut.push({ x, z: 2.4, s: 1, farge: ARBEIDER[i] }));
            if (beat >= 5) ut.push({ x: 19, z: 2.6, s: 1, farge: '#111827', hatt: true });
        }
    } else {
        if (beat === 0) ut = leirer(11, -11);
        else if (beat === 1) ut = leirer(9, -9);
        else {
            const n = beat >= 3 ? 5 : 9;
            ut = [
                ...[0.6, 2.2, 3.8].map((z) => ({ x: 1.8, z, s: 1, farge: '#111827', hatt: true })),
                ...[0.6, 2.2, 3.8].map((z, i) => ({ x: -1.8, z, s: 1, farge: ARBEIDER[i] })),
                ...gruppe(9, -n - 2, -1, 3).map(([x, z], i) => ({
                    x,
                    z,
                    s: 1,
                    farge: ARBEIDER[(i + 3) % ARBEIDER.length],
                })),
            ];
        }
    }
    while (ut.length < N) ut.push(SKJULT);
    return ut.slice(0, N);
}

/** Figurer som glir til plassen sin for beaten. Ny modus hopper rett dit. */
function Figurer({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const hatt = useRef<THREE.InstancedMesh>(null);
    const o = useMemo(() => new THREE.Object3D(), []);
    const naa = useRef<Plass[] | null>(null);
    const forrigeModus = useRef<Modus | null>(null);
    const maal = useMemo(() => plasser(modus, beat), [modus, beat]);

    useEffect(() => {
        const f = new THREE.Color();
        const hud = new THREE.Color('#e8c39e');
        maal.forEach((p, i) => {
            kropp.current?.setColorAt(i, f.set(p.farge));
            hode.current?.setColorAt(i, hud);
        });
        if (kropp.current?.instanceColor) kropp.current.instanceColor.needsUpdate = true;
        if (hode.current?.instanceColor) hode.current.instanceColor.needsUpdate = true;
    }, [maal]);

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const k = kropp.current;
        const h = hode.current;
        const ha = hatt.current;
        if (!k || !h || !ha) return;
        if (!naa.current || forrigeModus.current !== modus) {
            naa.current = maal.map((p) => ({ ...p }));
            forrigeModus.current = modus;
        }
        naa.current.forEach((p, i) => {
            const m = maal[i];
            p.x = damp(p.x, m.x, 2.2, dt);
            p.z = damp(p.z, m.z, 2.2, dt);
            p.s = damp(p.s, m.s, 4, dt);
            const s = p.s;
            o.rotation.set(0, 0, 0);
            o.position.set(p.x, 0.75 * s, p.z);
            o.scale.set(s, s, s);
            o.updateMatrix();
            k.setMatrixAt(i, o.matrix);
            o.position.set(p.x, 1.75 * s, p.z);
            o.updateMatrix();
            h.setMatrixAt(i, o.matrix);
            const hs = m.hatt ? s : 0;
            o.position.set(p.x, 2.3 * s, p.z);
            o.scale.set(hs, hs, hs);
            o.updateMatrix();
            ha.setMatrixAt(i, o.matrix);
        });
        k.instanceMatrix.needsUpdate = true;
        h.instanceMatrix.needsUpdate = true;
        ha.instanceMatrix.needsUpdate = true;
    });

    return (
        <>
            <instancedMesh ref={kropp} args={[undefined, undefined, N]} frustumCulled={false}>
                <cylinderGeometry args={[0.32, 0.45, 1.5, 16]} />
                <meshStandardMaterial roughness={0.8} />
            </instancedMesh>
            <instancedMesh ref={hode} args={[undefined, undefined, N]} frustumCulled={false}>
                <sphereGeometry args={[0.32, 32, 24]} />
                <meshStandardMaterial roughness={0.7} />
            </instancedMesh>
            <instancedMesh ref={hatt} args={[undefined, undefined, N]} frustumCulled={false}>
                <cylinderGeometry args={[0.24, 0.26, 0.55, 16]} />
                <meshStandardMaterial color="#0b0b0f" roughness={0.5} />
            </instancedMesh>
        </>
    );
}

/** Røykdotter som stiger fra en pipe og løser seg opp. */
function Royk({ x, z, topp, playing }: { x: number; z: number; topp: number; playing: boolean }) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        t.current += playing ? Math.min(rawDt, 0.05) : 0;
        refs.current.forEach((m, i) => {
            if (!m) return;
            const f = (t.current * 0.18 + i / 6) % 1;
            m.position.set(x + f * 6, topp + f * 7, z - f * 2);
            const s = 0.9 + f * 2.6;
            m.scale.set(s, s, s);
        });
    });
    return (
        <>
            {Array.from({ length: 6 }, (_, i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                >
                    <sphereGeometry args={[1, 16, 12]} />
                    <meshStandardMaterial color="#2b2b2e" transparent opacity={0.55} />
                </mesh>
            ))}
        </>
    );
}

function Hus({
    x,
    z,
    b,
    h,
    farge,
    tak = '#57301d',
}: {
    x: number;
    z: number;
    b: number;
    h: number;
    farge: string;
    tak?: string;
}) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, b * 0.9]} />
                <meshStandardMaterial color={farge} roughness={0.9} />
            </mesh>
            <mesh position={[0, h + b * 0.3, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[b * 0.78, b * 0.6, 4]} />
                <meshStandardMaterial color={tak} roughness={0.9} flatShading />
            </mesh>
        </group>
    );
}

/** Fabrikken med tre piper, arbeiderhusene og eierens villa. */
function Byen({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const lys = modus === 'by' && beat >= 3;
    return (
        <>
            <mesh position={[0, 3.2, -8]}>
                <boxGeometry args={[16, 6.4, 6]} />
                <meshStandardMaterial color="#8a3b26" roughness={0.9} />
            </mesh>
            {[-6, -3, 3, 6].map((x) => (
                <mesh key={x} position={[x, 3.6, -4.98]}>
                    <boxGeometry args={[1.6, 1.8, 0.05]} />
                    <meshStandardMaterial
                        color="#f5d27a"
                        emissive="#f59e0b"
                        emissiveIntensity={0.25}
                    />
                </mesh>
            ))}
            <mesh position={[0, 1.4, -4.96]}>
                <boxGeometry args={[3, 2.8, 0.1]} />
                <meshStandardMaterial color="#1f1a17" />
            </mesh>
            {[-5, 0, 5].map((x) => (
                <group key={x}>
                    <mesh position={[x, 7.5, -9]}>
                        <cylinderGeometry args={[0.55, 0.75, 15, 16]} />
                        <meshStandardMaterial color="#6b2a1a" roughness={0.9} />
                    </mesh>
                    <Royk x={x} z={-9} topp={15} playing={playing} />
                </group>
            ))}
            {[-24, -20, -16].map((x, i) => (
                <Hus key={x} x={x} z={-7 + (i % 2)} b={3.2} h={3} farge="#9a5a43" />
            ))}
            <group position={[16, 0, -6]}>
                <mesh position={[0, 2.6, 0]}>
                    <boxGeometry args={[7, 5.2, 5]} />
                    <meshStandardMaterial color="#efe6d2" roughness={0.8} />
                </mesh>
                <mesh position={[0, 6.2, 0]} rotation={[0, Math.PI / 4, 0]}>
                    <coneGeometry args={[5.2, 2.4, 4]} />
                    <meshStandardMaterial color="#334155" flatShading />
                </mesh>
                {[-2.2, 0, 2.2].map((x) =>
                    [1.6, 3.8].map((y) => (
                        <mesh key={`${x}-${y}`} position={[x, y, 2.53]}>
                            <boxGeometry args={[1.1, 1.2, 0.05]} />
                            <meshStandardMaterial
                                color="#fde68a"
                                emissive="#f59e0b"
                                emissiveIntensity={lys ? 1.4 : 0.1}
                            />
                        </mesh>
                    ))
                )}
            </group>
        </>
    );
}

/** En enkel sko: såle, overdel, snørebånd og logo kan slås av og på hver for seg. */
function Sko({ deler }: { deler: number }) {
    return (
        <group>
            <mesh position={[0, 0.08, 0]} visible={deler >= 1}>
                <boxGeometry args={[1.3, 0.16, 0.55]} />
                <meshStandardMaterial color="#1c1917" />
            </mesh>
            <mesh position={[-0.35, 0.42, 0]}>
                <boxGeometry args={[0.55, 0.55, 0.48]} />
                <meshStandardMaterial color="#92400e" roughness={0.7} />
            </mesh>
            <mesh position={[0.2, 0.2, 0]} scale={[0.6, 0.3, 0.26]}>
                <sphereGeometry args={[1, 32, 24]} />
                <meshStandardMaterial color="#92400e" roughness={0.7} />
            </mesh>
            <mesh position={[0.05, 0.47, 0]} rotation={[0, 0, -0.5]} visible={deler >= 2}>
                <boxGeometry args={[0.36, 0.06, 0.3]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh
                position={[-0.35, 0.42, 0.25]}
                rotation={[Math.PI / 2, 0, 0]}
                visible={deler >= 3}
            >
                <cylinderGeometry args={[0.14, 0.14, 0.03, 16]} />
                <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.5} />
            </mesh>
        </group>
    );
}

const STASJON = [1, 6, 11];

/** Samlebåndet: skoene får en del ved hver stasjon. */
function Samlebaand({ beat, playing }: { beat: number; playing: boolean }) {
    const refs = useRef<(THREE.Group | null)[]>([]);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        t.current += playing ? Math.min(rawDt, 0.05) : 0;
        refs.current.forEach((g, i) => {
            if (!g) return;
            const x = -3 + ((t.current * 1.1 + i * 3.6) % 18);
            g.position.set(x, 1.15, 4);
            const deler = x > STASJON[2] ? 3 : x > STASJON[1] ? 2 : x > STASJON[0] ? 1 : 0;
            g.children[0].children.forEach((c, j) => {
                if (j === 0) c.visible = deler >= 1;
                if (j === 3) c.visible = deler >= 2;
                if (j === 4) c.visible = deler >= 3;
            });
        });
    });
    const tannhjul = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        if (tannhjul.current)
            tannhjul.current.rotation.z -= (playing ? Math.min(rawDt, 0.05) : 0) * 0.5;
    });
    return (
        <>
            <mesh position={[6.5, 0.5, 4]}>
                <boxGeometry args={[20, 1, 1.8]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[6.5, 1.03, 4]}>
                <boxGeometry args={[20, 0.06, 1.6]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            {Array.from({ length: 5 }, (_, i) => (
                <group
                    key={i}
                    ref={(g) => {
                        refs.current[i] = g;
                    }}
                >
                    <Sko deler={0} />
                </group>
            ))}
            {beat >= 3 &&
                [3.5, 8.5].map((x) => (
                    <mesh key={x} position={[x, 1.6, 2.2]}>
                        <boxGeometry args={[0.25, 3.2, 2.4]} />
                        <meshStandardMaterial color="#78716c" />
                    </mesh>
                ))}
            {beat >= 4 && (
                <group ref={tannhjul} position={[9, 7.2, 0.5]}>
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[2.6, 2.6, 0.6, 32]} />
                        <meshStandardMaterial color="#64748b" metalness={0.3} roughness={0.5} />
                    </mesh>
                    {Array.from({ length: 12 }, (_, i) => {
                        const a = (i / 12) * Math.PI * 2;
                        return (
                            <mesh
                                key={i}
                                position={[Math.cos(a) * 2.9, Math.sin(a) * 2.9, 0]}
                                rotation={[0, 0, a]}
                            >
                                <boxGeometry args={[0.8, 0.7, 0.6]} />
                                <meshStandardMaterial color="#64748b" />
                            </mesh>
                        );
                    })}
                    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]}>
                        <cylinderGeometry args={[0.7, 0.7, 0.7, 24]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                </group>
            )}
            {beat >= 5 && (
                <group position={[18, 0, 4.2]}>
                    <mesh position={[0, 0.7, 0]}>
                        <boxGeometry args={[2.4, 1.4, 2]} />
                        <meshStandardMaterial color="#a16207" roughness={0.9} />
                    </mesh>
                    {[-0.6, 0.6].map((x) => (
                        <group key={x} position={[x, 1.42, 0]} scale={0.8}>
                            <Sko deler={3} />
                        </group>
                    ))}
                </group>
            )}
        </>
    );
}

/** Verkstedet: skomakerens benk med én sko som blir ferdig. */
function Verksted({ beat }: { beat: number }) {
    return (
        <group position={[-14, 0, 4]}>
            <mesh position={[0, 1, 0]}>
                <boxGeometry args={[4, 0.2, 2]} />
                <meshStandardMaterial color="#8b5e34" />
            </mesh>
            {[-1.8, 1.8].map((x) => (
                <mesh key={x} position={[x, 0.45, 0]}>
                    <boxGeometry args={[0.2, 0.9, 1.8]} />
                    <meshStandardMaterial color="#6b4423" />
                </mesh>
            ))}
            <group position={[0, 1.1, 0]} scale={1.4}>
                <Sko deler={beat >= 1 ? 3 : 1} />
            </group>
            {beat === 1 && (
                <mesh position={[0, 1.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[1.3, 1.6, 40]} />
                    <meshBasicMaterial color="#facc15" />
                </mesh>
            )}
            <mesh position={[1.4, 1.2, 0.3]}>
                <boxGeometry args={[0.8, 0.18, 0.6]} />
                <meshStandardMaterial color="#b45309" />
            </mesh>
        </group>
    );
}

function Leirer({ modus, beat }: { modus: Modus; beat: number }) {
    const stripe = (modus === 'klasser' && beat >= 3) || (modus === 'bordet' && beat <= 2);
    const disker = (modus === 'klasser' && beat >= 4) || (modus === 'bordet' && beat <= 1);
    const ex = modus === 'bordet' && beat === 1 ? 9 : 11;
    return (
        <>
            {stripe && (
                <mesh position={[0, 0.03, 1]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.6, 14]} />
                    <meshBasicMaterial color="#dc2626" />
                </mesh>
            )}
            {disker && (
                <>
                    <mesh position={[ex, 0.02, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[3.2, 40]} />
                        <meshBasicMaterial color="#fcd34d" />
                    </mesh>
                    <mesh position={[-ex, 0.02, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[4.2, 40]} />
                        <meshBasicMaterial color="#93c5fd" />
                    </mesh>
                </>
            )}
            {modus === 'bordet' && beat >= 2 && (
                <group position={[0, 0, 2.2]}>
                    <mesh position={[0, 1.05, 0]}>
                        <boxGeometry args={[2.2, 0.15, 5]} />
                        <meshStandardMaterial color="#8b5e34" />
                    </mesh>
                    {[-2, 2].map((z) => (
                        <mesh key={z} position={[0, 0.5, z]}>
                            <boxGeometry args={[1.8, 1, 0.2]} />
                            <meshStandardMaterial color="#6b4423" />
                        </mesh>
                    ))}
                    {beat >= 2 && (
                        <mesh position={[0, 1.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                            <planeGeometry args={[0.9, 1.2]} />
                            <meshBasicMaterial color={beat >= 3 ? '#fef3c7' : '#ffffff'} />
                        </mesh>
                    )}
                </group>
            )}
        </>
    );
}

function kameraFor(modus: Modus, beat: number) {
    if (modus === 'by') {
        if (beat === 0) return { pos: v(20, 13, 30), se: v(-1, 5, -6) };
        if (beat === 1) return { pos: v(-4, 8, 20), se: v(-10, 1.5, -2) };
        if (beat === 2) return { pos: v(4, 4.5, 11), se: v(0, 1.6, -3) };
        if (beat === 3) return { pos: v(26, 8, 15), se: v(14, 2.5, -4) };
        return { pos: v(2, 15, 36), se: v(1, 4, -5) };
    }
    if (modus === 'klasser') {
        if (beat === 0) return { pos: v(0, 10, 22), se: v(0, 1.2, -1) };
        if (beat <= 3) return { pos: v(0, 12, 25), se: v(0, 1, -1) };
        return { pos: v(0, 15, 30), se: v(0, 1, -1) };
    }
    if (modus === 'sko') {
        if (beat <= 1) return { pos: v(-12, 5.5, 12), se: v(-14, 1.2, 3) };
        if (beat === 2) return { pos: v(6, 6.5, 17), se: v(6, 1.4, 3) };
        if (beat === 3) return { pos: v(6, 9, 16), se: v(6, 1.4, 2.5) };
        if (beat === 4) return { pos: v(6, 8, 21), se: v(6, 4, 2) };
        return { pos: v(13, 6.5, 16), se: v(13, 1.4, 3) };
    }
    if (beat <= 1) return { pos: v(0, 15, 30), se: v(0, 1, -1) };
    if (beat === 2) return { pos: v(0, 8, 15), se: v(0, 1.2, 1.5) };
    return { pos: v(0, 11, 24), se: v(0, 1.2, 0.5) };
}

interface Merke {
    tekst: string;
    pos: [number, number, number];
    fra: number;
    til: number;
    farge: string;
}

const MERKER: Record<Modus, Merke[]> = {
    by: [
        { tekst: 'Bønder', pos: [-11, 3, 1], fra: 1, til: 1, farge: '#3f6212' },
        { tekst: 'Barn', pos: [-0.5, 2.3, 0.4], fra: 2, til: 2, farge: '#1e3a8a' },
        { tekst: 'Fabrikkeieren', pos: [16, 3.6, -2.2], fra: 3, til: 3, farge: GULLFARGE },
    ],
    klasser: [
        { tekst: 'Borgerskapet', pos: [8, 3.4, 0], fra: 1, til: 3, farge: GULLFARGE },
        { tekst: 'Proletariatet', pos: [-8, 4, 0], fra: 2, til: 3, farge: '#1d4ed8' },
        { tekst: 'Borgerskapet', pos: [11, 3.6, 0], fra: 4, til: 4, farge: GULLFARGE },
        { tekst: 'Proletariatet', pos: [-11, 4, 0], fra: 4, til: 4, farge: '#1d4ed8' },
    ],
    sko: [
        { tekst: 'Skomakeren', pos: [-16.6, 3.1, 4.4], fra: 0, til: 1, farge: '#7c2d12' },
        { tekst: 'Sålen', pos: [1, 3, 2.4], fra: 2, til: 3, farge: '#1e3a8a' },
        { tekst: 'Snørebåndet', pos: [6, 3, 2.4], fra: 2, til: 3, farge: '#1e3a8a' },
        { tekst: 'Logoen', pos: [11, 3, 2.4], fra: 2, til: 3, farge: '#1e3a8a' },
        { tekst: 'Maskinen', pos: [13.6, 7.2, 0.5], fra: 4, til: 4, farge: '#334155' },
        { tekst: 'Kapitaleieren', pos: [19, 3.5, 2.6], fra: 5, til: 5, farge: GULLFARGE },
    ],
    bordet: [
        { tekst: 'NAF', pos: [3.6, 3, 2.2], fra: 2, til: 3, farge: GULLFARGE },
        { tekst: 'LO', pos: [-3.6, 3, 2.2], fra: 2, til: 3, farge: '#1d4ed8' },
    ],
};

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b) => kameraFor(modus, b), beat, playing);
    const inne = modus === 'sko';
    const himmel = inne ? '#ece4d4' : '#e4e0d8';
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 45, 120]} />
            <hemisphereLight args={['#ffffff', '#b8a98c', 1.5]} />
            <directionalLight position={[12, 20, 14]} intensity={1.1} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[160, 160]} />
                <meshStandardMaterial color={inne ? '#d2c2a6' : '#c9c0ae'} roughness={1} />
            </mesh>
            {inne ? (
                <>
                    <mesh position={[3, 5, -3]}>
                        <boxGeometry args={[46, 10, 0.4]} />
                        <meshStandardMaterial color="#b9826a" roughness={1} />
                    </mesh>
                    <mesh position={[-8.5, 5, -2.75]}>
                        <boxGeometry args={[0.3, 10, 0.2]} />
                        <meshStandardMaterial color="#7c4a35" />
                    </mesh>
                    <Verksted beat={beat} />
                    {beat >= 2 && <Samlebaand beat={beat} playing={playing} />}
                </>
            ) : (
                <>
                    <Byen modus={modus} beat={beat} playing={playing} />
                    <Leirer modus={modus} beat={beat} />
                </>
            )}
            <Figurer modus={modus} beat={beat} playing={playing} />
            {MERKER[modus]
                .filter((m) => beat >= m.fra && beat <= m.til)
                .map((m) => (
                    <Html key={`${m.tekst}-${m.fra}`} position={m.pos} center zIndexRange={[10, 0]}>
                        <div
                            className="px-4 py-1.5 rounded-xl bg-white/95 shadow-lg font-black whitespace-nowrap"
                            style={{ color: m.farge, fontSize: 24 }}
                        >
                            {m.tekst}
                        </div>
                    </Html>
                ))}
        </>
    );
}

interface Kort {
    over: string;
    tekst: string;
    farge?: string;
}

const ROD = '#b91c1c';
const BLAA = '#1d4ed8';
const GRONN = '#15803d';

const KORT: Record<Modus, Kort[]> = {
    by: [
        { over: 'Den industrielle revolusjonen', tekst: 'Svart røyk over hustakene' },
        { over: 'Presset bort fra jorda', tekst: 'Bønder går inn i fabrikkene' },
        { over: 'Barnearbeid', tekst: 'Barn kryper under maskinene', farge: ROD },
        {
            over: 'En helt ny gruppe',
            tekst: 'Fabrikkeierne blir eventyrlig rike',
            farge: GULLFARGE,
        },
        {
            over: 'Spørsmålet Marx stilte:',
            tekst: 'Hvorfor blir noen så rike, mens de som lager varene, knapt har mat?',
        },
    ],
    klasser: [
        { over: 'Marx mente:', tekst: 'To klasser, helt avhengige av hverandre' },
        { over: 'Borgerskapet', tekst: 'De som eier fabrikkene', farge: GULLFARGE },
        { over: 'Proletariatet', tekst: 'Har bare arbeidskraften sin å selge', farge: BLAA },
        { over: 'Marx mente:', tekst: 'De har motsatte interesser', farge: ROD },
        {
            over: 'Marx og Engels, 1848:',
            tekst: 'Mer og mer to store fiendtlige leirer. Marx mente: kampen er historiens motor',
            farge: ROD,
        },
    ],
    sko: [
        { over: 'Marx mente: i håndverkstida', tekst: 'lagde skomakeren en hel sko' },
        {
            over: 'Marx mente:',
            tekst: 'Han så det ferdige resultatet. Det ga stolthet',
            farge: GRONN,
        },
        { over: 'I fabrikken', tekst: 'Hver arbeider gjør bare én liten del' },
        { over: 'Fremmedgjøring', tekst: 'Ingen ser hva de er med på å lage', farge: ROD },
        { over: 'Marx mente:', tekst: 'Hun blir en del av en maskin hun ikke styrer', farge: ROD },
        {
            over: 'Skoen tilhører kapitaleieren',
            tekst: 'Den går til et marked arbeideren aldri ser',
            farge: ROD,
        },
    ],
    bordet: [
        {
            over: 'Kritikere mente:',
            tekst: 'Marx undervurderte hvordan kapitalismen reformerer seg selv',
        },
        {
            over: 'Norge, mars 1935: kriseforliket',
            tekst: 'Bondepartiet støtter Arbeiderpartiets budsjett for å få flere i arbeid',
            farge: BLAA,
        },
        {
            over: '1935: hovedavtalen',
            tekst: 'LO og arbeidsgiverne i NAF. Regnet som arbeidslivets grunnlov',
            farge: GRONN,
        },
        {
            over: 'Konflikten Marx trodde var uunngåelig',
            tekst: 'ble dempet gjennom forhandling',
            farge: GRONN,
        },
    ],
};

export function MarxFabrikk({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'by';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = KORT[modus];
    const kort = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [20, 12, 30] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-0 pointer-events-none">
                <Flate>
                    <div className="absolute" style={{ left: 24, top: 22, width: 420 }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`${modus}-${beat}`}
                                initial={{ opacity: 0, x: -24 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -12 }}
                                transition={{ type: 'spring', stiffness: 170, damping: 22 }}
                                className="rounded-2xl bg-white/95 shadow-xl px-5 py-3"
                                style={{ borderLeft: `10px solid ${kort.farge ?? '#334155'}` }}
                            >
                                <div className="text-lg font-bold text-slate-500">{kort.over}</div>
                                <div className="text-2xl font-black text-slate-900 leading-tight">
                                    {kort.tekst}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </Flate>
            </div>
        </div>
    );
}
