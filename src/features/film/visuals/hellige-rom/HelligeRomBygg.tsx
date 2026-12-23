import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { frø, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Fire hellige rom i 3D, bygd av enkle former.
 *
 * «moske»: inne i en moské. Skoene ved døra, glatte vegger uten bilder, så mønstre og skrift,
 * og til slutt alle som ser mot buen i veggen (mihrab), med talerstolen ved siden av.
 * «ikonostas»: inne i en ortodoks kirke. En hel vegg av bilder med tre dører, folket foran og
 * alteret bak.
 * «tempel»: et hindutempel. Porttårnet i muren, de åpne hallene, og det lille, mørke rommet
 * innerst der gudebildet står.
 * «stupa»: en stupa med kuppel, mur og fire porter, og et kloster ved siden av.
 */

type Modus = 'moske' | 'ikonostas' | 'tempel' | 'stupa';

interface Mal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kamera(modus: Modus, beat: number, t: number): Mal {
    if (modus === 'moske') {
        switch (beat) {
            case 0:
                return { pos: v(0, 2.6, 15 - rolig(t) * 0.15), se: v(0, 1.2, 0) };
            case 1:
                return { pos: v(5, 3.2, 7), se: v(-12, 4.2, 1 - rolig(t) * 0.2) };
            case 2:
                return { pos: v(5, 3.6, 5 - rolig(t) * 0.15), se: v(-12, 5, -1) };
            default:
                return { pos: v(0, 4.6, 12 - rolig(t) * 0.2), se: v(0, 2.6, -16) };
        }
    }
    if (modus === 'ikonostas') {
        switch (beat) {
            case 0:
                return { pos: v(0, 3.2, 15 - rolig(t) * 0.2), se: v(0, 4.4, -6) };
            case 1:
                return { pos: v(0, 4.6, 5.5 - rolig(t) * 0.1), se: v(0, 4.6, -6) };
            case 2:
                return { pos: v(20, 15, 8), se: v(0, 1.5, -6) };
            default:
                return { pos: v(-7 + rolig(t) * 0.3, 4.2, 3), se: v(2, 4.6, -6) };
        }
    }
    if (modus === 'tempel') {
        switch (beat) {
            case 0:
                return { pos: v(84 - rolig(t) * 0.4, 38, 54), se: v(14, 2, 0) };
            case 1:
                return { pos: v(64, 3.5, 7), se: v(44, 8, 0) };
            case 2:
                return { pos: v(28 - rolig(t) * 0.3, 3, 0), se: v(2, 2.4, 0) };
            case 3:
                return { pos: v(7, 2.4, 0), se: v(-6, 1.8, 0) };
            default:
                return { pos: v(-1, 2.3, 1.6), se: v(-6.2, 1.4, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(46, 22, 48), se: v(-10, 4, -8) };
        case 1:
            return { pos: v(27, 8, 27 - rolig(t) * 0.3), se: v(0, 7, 0) };
        case 2:
            return { pos: v(0, 76, 16), se: v(0, 0, -2) };
        default:
            return { pos: v(22, 4, 22), se: v(0, 12, 0) };
    }
}

function bakgrunn(modus: Modus, beat: number) {
    if (modus === 'moske') return '#f5efe2';
    if (modus === 'ikonostas') return '#2a2018';
    if (modus === 'tempel') {
        if (beat <= 1) return '#cfe5f5';
        if (beat === 2) return '#8a7560';
        return '#1c130c';
    }
    return '#bfdcf2';
}

/** Ting som glir inn: opacity på materialene i en liste med ref. */
function useInntoning(vis: boolean, playing: boolean) {
    const mats = useRef<(THREE.Material | null)[]>([]);
    const verdi = useRef(vis ? 1 : 0);
    useFrame((_, rawDt) => {
        const mal = vis ? 1 : 0;
        // På pause står bildet ferdig, så skjermbildet viser sluttbildet for beaten.
        if (!playing) verdi.current = mal;
        else verdi.current += (mal - verdi.current) * (1 - Math.exp(-3 * Math.min(rawDt, 0.05)));
        for (const m of mats.current) {
            if (m) m.opacity = verdi.current;
        }
    });
    return (i: number) => (m: THREE.Material | null) => {
        mats.current[i] = m;
    };
}

/* ---------------------------------- MOSKEEN ---------------------------------- */

const BUE = (() => {
    const s = new THREE.Shape();
    s.moveTo(-1.6, 0);
    s.lineTo(1.6, 0);
    s.lineTo(1.6, 3);
    s.absarc(0, 3, 1.6, 0, Math.PI, false);
    s.lineTo(-1.6, 0);
    return s;
})();
const BUE_INNE = (() => {
    const s = new THREE.Shape();
    s.moveTo(-1.15, 0);
    s.lineTo(1.15, 0);
    s.lineTo(1.15, 3);
    s.absarc(0, 3, 1.15, 0, Math.PI, false);
    s.lineTo(-1.15, 0);
    return s;
})();

function Monstre({ vis, playing }: { vis: boolean; playing: boolean }) {
    const a = useRef<THREE.InstancedMesh>(null);
    const b = useRef<THREE.InstancedMesh>(null);
    const skrift = useRef<THREE.InstancedMesh>(null);
    const fliser = useMemo(() => {
        const liste: { p: THREE.Vector3; ry: number }[] = [];
        for (const side of [-1, 1]) {
            for (let rad = 0; rad < 4; rad++) {
                for (let k = 0; k < 26; k++) {
                    liste.push({
                        p: v(side * 11.84, 2.2 + rad * 1.15, -14.4 + k * 1.15),
                        ry: (side * Math.PI) / 2,
                    });
                }
            }
        }
        for (let rad = 0; rad < 4; rad++) {
            for (let k = 0; k < 18; k++) {
                const x = -10.2 + k * 1.2;
                if (Math.abs(x) < 3.2) continue;
                liste.push({ p: v(x, 2.2 + rad * 1.15, -15.84), ry: 0 });
            }
        }
        return liste;
    }, []);
    const strek = useMemo(
        () =>
            Array.from({ length: 150 }, (_, i) => {
                const side = i < 75 ? -1 : 1;
                const k = i % 75;
                return {
                    p: v(side * 11.8, 7.15 + (frø(i) - 0.5) * 0.35, -15 + k * 0.4),
                    l: 0.12 + frø(i + 40) * 0.3,
                    ry: (side * Math.PI) / 2,
                };
            }),
        []
    );
    useEffect(() => {
        const o = new THREE.Object3D();
        fliser.forEach((f, i) => {
            o.position.copy(f.p);
            o.rotation.set(0, f.ry, 0);
            o.updateMatrix();
            a.current?.setMatrixAt(i, o.matrix);
            o.rotation.set(0, f.ry, Math.PI / 4);
            o.updateMatrix();
            b.current?.setMatrixAt(i, o.matrix);
        });
        strek.forEach((s, i) => {
            o.position.copy(s.p);
            o.rotation.set(0, s.ry, frø(i + 9) > 0.6 ? Math.PI / 2 : 0);
            o.scale.set(s.l / 0.3, 1, 1);
            o.updateMatrix();
            skrift.current?.setMatrixAt(i, o.matrix);
        });
        if (a.current) a.current.instanceMatrix.needsUpdate = true;
        if (b.current) b.current.instanceMatrix.needsUpdate = true;
        if (skrift.current) skrift.current.instanceMatrix.needsUpdate = true;
    }, [fliser, strek]);
    const mat = useInntoning(vis, playing);
    return (
        <group>
            <instancedMesh
                ref={a}
                args={[undefined, undefined, fliser.length]}
                frustumCulled={false}
            >
                <planeGeometry args={[0.62, 0.62]} />
                <meshStandardMaterial
                    ref={mat(0)}
                    color="#0f766e"
                    transparent
                    side={THREE.DoubleSide}
                />
            </instancedMesh>
            <instancedMesh
                ref={b}
                args={[undefined, undefined, fliser.length]}
                frustumCulled={false}
            >
                <planeGeometry args={[0.62, 0.62]} />
                <meshStandardMaterial
                    ref={mat(1)}
                    color="#1d4ed8"
                    transparent
                    side={THREE.DoubleSide}
                />
            </instancedMesh>
            {/* Skriftbåndet: en mørk stripe med gylne strøk */}
            {[-1, 1].map((side, i) => (
                <mesh
                    key={side}
                    position={[side * 11.86, 7.15, 0]}
                    rotation={[0, (side * Math.PI) / 2, 0]}
                >
                    <planeGeometry args={[31, 0.9]} />
                    <meshStandardMaterial
                        ref={mat(2 + i)}
                        color="#064e3b"
                        transparent
                        side={THREE.DoubleSide}
                    />
                </mesh>
            ))}
            <instancedMesh
                ref={skrift}
                args={[undefined, undefined, strek.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[0.3, 0.07, 0.04]} />
                <meshStandardMaterial
                    ref={mat(4)}
                    color="#fbbf24"
                    emissive="#b45309"
                    emissiveIntensity={0.5}
                    transparent
                />
            </instancedMesh>
        </group>
    );
}

function Bedende({ vis }: { vis: boolean }) {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const antall = 27;
    useEffect(() => {
        const o = new THREE.Object3D();
        const c = new THREE.Color();
        const farger = ['#f8fafc', '#e2e8f0', '#cbd5e1', '#a7f3d0', '#e7e5e4'];
        for (let i = 0; i < antall; i++) {
            const rad = Math.floor(i / 9);
            const k = i % 9;
            const x = -8 + k * 2;
            const z = -6 + rad * 3;
            o.position.set(x, 0.42, z);
            o.scale.set(1, 1, 1);
            o.updateMatrix();
            kropp.current?.setMatrixAt(i, o.matrix);
            c.set(farger[Math.floor(frø(i) * farger.length)]);
            kropp.current?.setColorAt(i, c);
            o.position.set(x, 1.05, z - 0.12);
            o.updateMatrix();
            hode.current?.setMatrixAt(i, o.matrix);
        }
        if (kropp.current) {
            kropp.current.instanceMatrix.needsUpdate = true;
            if (kropp.current.instanceColor) kropp.current.instanceColor.needsUpdate = true;
        }
        if (hode.current) hode.current.instanceMatrix.needsUpdate = true;
    }, []);
    return (
        <group visible={vis}>
            <instancedMesh ref={kropp} args={[undefined, undefined, antall]} frustumCulled={false}>
                <boxGeometry args={[0.7, 0.84, 0.9]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh ref={hode} args={[undefined, undefined, antall]} frustumCulled={false}>
                <sphereGeometry args={[0.26, 24, 16]} />
                <meshStandardMaterial color="#7c4a2d" />
            </instancedMesh>
        </group>
    );
}

function Moskeen({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <group>
            {/* Teppet med rader */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[24, 32]} />
                <meshStandardMaterial color="#15803d" />
            </mesh>
            {Array.from({ length: 9 }, (_, i) => (
                <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -13 + i * 3]}>
                    <planeGeometry args={[23.6, 0.25]} />
                    <meshStandardMaterial color="#86efac" />
                </mesh>
            ))}
            {/* Vegger og tak */}
            <mesh position={[0, 5, -16]}>
                <boxGeometry args={[24, 10, 0.2]} />
                <meshStandardMaterial color="#f5ecd7" />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 12, 5, 0]}>
                    <boxGeometry args={[0.2, 10, 32]} />
                    <meshStandardMaterial color="#efe4cc" />
                </mesh>
            ))}
            <mesh position={[0, 10, 0]}>
                <boxGeometry args={[24.2, 0.2, 32.2]} />
                <meshStandardMaterial color="#e8dcc0" side={THREE.DoubleSide} />
            </mesh>
            {/* Mihrab: buen i veggen */}
            <mesh position={[0, 0, -15.95]}>
                <extrudeGeometry args={[BUE, { depth: 0.12, bevelEnabled: false }]} />
                <meshStandardMaterial color="#d4a017" emissive="#a16207" emissiveIntensity={0.55} />
            </mesh>
            <mesh position={[0, 0, -15.8]}>
                <extrudeGeometry args={[BUE_INNE, { depth: 0.06, bevelEnabled: false }]} />
                <meshStandardMaterial color="#0f3d2e" />
            </mesh>
            {/* Minbar: talerstolen til høyre for buen */}
            {Array.from({ length: 6 }, (_, i) => (
                <mesh key={i} position={[4.2, 0.3 + i * 0.3, -9.6 - i * 0.9]}>
                    <boxGeometry args={[1.3, 0.6 + i * 0.6, 0.9]} />
                    <meshStandardMaterial color="#92400e" />
                </mesh>
            ))}
            <mesh position={[4.2, 4.4, -14.6]}>
                <coneGeometry args={[0.9, 1.6, 4]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
            {/* Skoene ved døra */}
            {Array.from({ length: 5 }, (_, i) => (
                <group key={i} position={[-3.6 + i * 1.8, 0.18, 9 + frø(i) * 0.4]} scale={1.5}>
                    {[-0.17, 0.17].map((dx) => (
                        <mesh key={dx} position={[dx, 0, 0]}>
                            <boxGeometry args={[0.26, 0.22, 0.62]} />
                            <meshStandardMaterial
                                color={['#1f2937', '#7c2d12', '#e5e7eb', '#1e3a8a', '#57534e'][i]}
                            />
                        </mesh>
                    ))}
                </group>
            ))}
            <Monstre vis={beat >= 2} playing={playing} />
            <Bedende vis={beat >= 3} />
            {/* Blikket mot buen */}
            {beat >= 3 && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -5.5]}>
                    <planeGeometry args={[0.3, 20]} />
                    <meshBasicMaterial color="#fbbf24" />
                </mesh>
            )}
            <pointLight
                position={[0, 5, -12]}
                intensity={beat >= 3 ? 30 : 8}
                color="#fde68a"
                distance={18}
            />
        </group>
    );
}

/* -------------------------------- IKONOSTASEN -------------------------------- */

const DORER = [
    { x: 0, b: 2.4, h: 3.9 },
    { x: -5.6, b: 1.6, h: 3 },
    { x: 5.6, b: 1.6, h: 3 },
];

function Ikonostasen({ beat }: { beat: number }) {
    const ramme = useRef<THREE.InstancedMesh>(null);
    const bilde = useRef<THREE.InstancedMesh>(null);
    const glorie = useRef<THREE.InstancedMesh>(null);
    const kappe = useRef<THREE.InstancedMesh>(null);
    const ikoner = useMemo(() => {
        const liste: { x: number; y: number }[] = [];
        for (let rad = 0; rad < 4; rad++) {
            for (let k = 0; k < 10; k++) {
                const x = -9 + k * 2;
                const y = 1.2 + rad * 2;
                const iDor = DORER.some((d) => Math.abs(x - d.x) < d.b / 2 + 0.8 && y - 0.8 < d.h);
                if (!iDor) liste.push({ x, y });
            }
        }
        return liste;
    }, []);
    useEffect(() => {
        const o = new THREE.Object3D();
        const c = new THREE.Color();
        const farger = ['#7f1d1d', '#1e3a8a', '#14532d', '#7c2d12', '#581c87'];
        ikoner.forEach((ik, i) => {
            o.position.set(ik.x, ik.y + 0.8, -5.9);
            o.updateMatrix();
            ramme.current?.setMatrixAt(i, o.matrix);
            o.position.set(ik.x, ik.y + 0.8, -5.82);
            o.updateMatrix();
            bilde.current?.setMatrixAt(i, o.matrix);
            o.position.set(ik.x, ik.y + 1.2, -5.76);
            o.updateMatrix();
            glorie.current?.setMatrixAt(i, o.matrix);
            o.position.set(ik.x, ik.y + 0.55, -5.76);
            o.updateMatrix();
            kappe.current?.setMatrixAt(i, o.matrix);
            c.set(farger[i % farger.length]);
            kappe.current?.setColorAt(i, c);
        });
        for (const m of [ramme, bilde, glorie, kappe]) {
            if (m.current) m.current.instanceMatrix.needsUpdate = true;
        }
        if (kappe.current?.instanceColor) kappe.current.instanceColor.needsUpdate = true;
    }, [ikoner]);
    const n = ikoner.length;
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[22, 34]} />
                <meshStandardMaterial color="#8b7355" />
            </mesh>
            {/* Veggen bak bildene */}
            <mesh position={[0, 4.5, -6]}>
                <boxGeometry args={[20.4, 9, 0.2]} />
                <meshStandardMaterial color="#7c5a1e" />
            </mesh>
            <instancedMesh ref={ramme} args={[undefined, undefined, n]} frustumCulled={false}>
                <boxGeometry args={[1.7, 1.75, 0.08]} />
                <meshStandardMaterial color="#eab308" emissive="#a16207" emissiveIntensity={0.45} />
            </instancedMesh>
            <instancedMesh ref={bilde} args={[undefined, undefined, n]} frustumCulled={false}>
                <boxGeometry args={[1.35, 1.4, 0.06]} />
                <meshStandardMaterial color="#fde68a" emissive="#92400e" emissiveIntensity={0.25} />
            </instancedMesh>
            <instancedMesh ref={glorie} args={[undefined, undefined, n]} frustumCulled={false}>
                <circleGeometry args={[0.26, 24]} />
                <meshStandardMaterial color="#b45309" emissive="#f59e0b" emissiveIntensity={0.5} />
            </instancedMesh>
            <instancedMesh ref={kappe} args={[undefined, undefined, n]} frustumCulled={false}>
                <planeGeometry args={[0.6, 0.62]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            {/* De tre dørene */}
            {DORER.map((d, i) => (
                <mesh key={i} position={[d.x, d.h / 2, -5.85]}>
                    <boxGeometry args={[d.b, d.h, 0.12]} />
                    <meshStandardMaterial
                        color={i === 0 ? '#ca8a04' : '#a16207'}
                        emissive="#854d0e"
                        emissiveIntensity={0.35}
                    />
                </mesh>
            ))}
            {/* Bak veggen: alteret og presten */}
            <mesh position={[0, 0.6, -11]}>
                <boxGeometry args={[2.6, 1.2, 1.6]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 1.45, -11]}>
                <cylinderGeometry args={[0.07, 0.07, 0.5, 8]} />
                <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={1} />
            </mesh>
            <mesh position={[0, 0.9, -9.4]}>
                <cylinderGeometry args={[0.35, 0.5, 1.8, 16]} />
                <meshStandardMaterial color="#f1f5f9" />
            </mesh>
            <mesh position={[0, 2.05, -9.4]}>
                <sphereGeometry args={[0.28, 24, 16]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
            {/* Folket foran veggen */}
            {Array.from({ length: 14 }, (_, i) => {
                const x = -6.5 + (i % 7) * 2.1 + (frø(i) - 0.5) * 0.6;
                const z = 0.5 + Math.floor(i / 7) * 2.6 + (frø(i + 5) - 0.5) * 0.8;
                return (
                    <group key={i} position={[x, 0, z]}>
                        <mesh position={[0, 0.8, 0]}>
                            <cylinderGeometry args={[0.32, 0.42, 1.6, 12]} />
                            <meshStandardMaterial
                                color={['#334155', '#7f1d1d', '#1e3a8a', '#57534e'][i % 4]}
                            />
                        </mesh>
                        <mesh position={[0, 1.85, 0]}>
                            <sphereGeometry args={[0.25, 24, 16]} />
                            <meshStandardMaterial color="#d6a77a" />
                        </mesh>
                    </group>
                );
            })}
            <pointLight position={[0, 6, 2]} intensity={40} color="#fcd34d" distance={20} />
            {beat === 2 && (
                <>
                    <Html position={[0, 3.2, 4.5]} center>
                        <Merke tekst="Folket" />
                    </Html>
                    <Html position={[0, 3.4, -11]} center>
                        <Merke tekst="Der presten gjør tjeneste" gull />
                    </Html>
                </>
            )}
        </group>
    );
}

/* ------------------------------- HINDUTEMPELET ------------------------------- */

function Tempelet({ beat, playing }: { beat: number; playing: boolean }) {
    const flamme = useRef<THREE.PointLight>(null);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        if (flamme.current)
            flamme.current.intensity =
                (beat >= 3 ? 14 : 4) + Math.sin(tid.current * 9) * (playing ? 1.5 : 0);
    });
    const soyler = useMemo(() => {
        const liste: [number, number][] = [];
        for (let i = 0; i < 6; i++)
            for (const z of [-6.2, -2.8, 2.8, 6.2]) liste.push([9 + i * 4, z]);
        return liste;
    }, []);
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, -0.02, 0]}>
                <planeGeometry args={[220, 160]} />
                <meshStandardMaterial color="#c9a46c" />
            </mesh>
            {/* Muren rundt */}
            {[
                [12, -15, 64, 0.8],
                [12, 15, 64, 0.8],
                [-20, 0, 0.8, 30],
            ].map(([x, z, bx, bz], i) => (
                <mesh key={i} position={[x, 1.6, z]}>
                    <boxGeometry args={[bx, 3.2, bz]} />
                    <meshStandardMaterial color="#d6b98c" />
                </mesh>
            ))}
            {[-1, 1].map((s) => (
                <mesh key={s} position={[44, 1.6, s * 9]}>
                    <boxGeometry args={[0.8, 3.2, 12]} />
                    <meshStandardMaterial color="#d6b98c" />
                </mesh>
            ))}
            {/* Porttårnet over porten */}
            {[-1, 1].map((s) => (
                <mesh key={s} position={[44, 2.5, s * 3.4]}>
                    <boxGeometry args={[5, 5, 3]} />
                    <meshStandardMaterial color="#e3a587" />
                </mesh>
            ))}
            {Array.from({ length: 6 }, (_, i) => (
                <mesh key={i} position={[44, 5.8 + i * 1.7, 0]}>
                    <boxGeometry args={[5 - i * 0.5, 1.6, 9.8 - i * 1.2]} />
                    <meshStandardMaterial color={i % 2 ? '#f0b9a0' : '#e3a587'} />
                </mesh>
            ))}
            <mesh position={[44, 16.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.9, 0.9, 3.4, 16]} />
                <meshStandardMaterial color="#d97706" />
            </mesh>
            {/* De åpne hallene */}
            <mesh position={[21, 0.3, 0]}>
                <boxGeometry args={[26, 0.6, 15]} />
                <meshStandardMaterial color="#e7d3b0" />
            </mesh>
            {soyler.map(([x, z], i) => (
                <mesh key={i} position={[x, 2.8, z]}>
                    <cylinderGeometry args={[0.38, 0.45, 4.4, 10]} />
                    <meshStandardMaterial color="#d4b48a" />
                </mesh>
            ))}
            <mesh position={[21, 5.2, 0]}>
                <boxGeometry args={[26, 0.5, 15]} />
                <meshStandardMaterial color="#c49a6c" />
            </mesh>
            {/* Garbhagriha: det lille, mørke rommet med tårn over */}
            {[
                [-3, 3.2, -4, 10, 6.4, 0.6],
                [-3, 3.2, 4, 10, 6.4, 0.6],
                [-8, 3.2, 0, 0.6, 6.4, 8.6],
                [2, 3.2, -2.6, 0.6, 6.4, 3.4],
                [2, 3.2, 2.6, 0.6, 6.4, 3.4],
                [2, 5.2, 0, 0.6, 2.4, 1.8],
            ].map(([x, y, z, bx, by, bz], i) => (
                <mesh key={i} position={[x, y, z]}>
                    <boxGeometry args={[bx, by, bz]} />
                    <meshStandardMaterial color="#8b6b4a" />
                </mesh>
            ))}
            <mesh position={[-3, 6.6, 0]}>
                <boxGeometry args={[10.6, 0.4, 8.6]} />
                <meshStandardMaterial color="#7a5c3e" />
            </mesh>
            <mesh position={[-3, 11.6, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[6.2, 9.6, 4]} />
                <meshStandardMaterial color="#b9825a" flatShading />
            </mesh>
            <mesh position={[-3, 16.8, 0]}>
                <sphereGeometry args={[0.9, 24, 16]} />
                <meshStandardMaterial color="#d97706" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3, 0.02, 0]}>
                <planeGeometry args={[9.4, 7.6]} />
                <meshStandardMaterial color="#3f2f22" />
            </mesh>
            {/* Gudebildet med blomsterkrans */}
            <mesh position={[-6.2, 0.4, 0]}>
                <boxGeometry args={[1.4, 0.8, 1.4]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            <mesh position={[-6.2, 1.5, 0]}>
                <cylinderGeometry args={[0.45, 0.55, 1.4, 24]} />
                <meshStandardMaterial color="#1c1917" emissive="#292524" />
            </mesh>
            <mesh position={[-6.2, 2.45, 0]}>
                <sphereGeometry args={[0.45, 32, 24]} />
                <meshStandardMaterial color="#1c1917" emissive="#292524" />
            </mesh>
            <mesh position={[-6.2, 1.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.62, 0.12, 8, 24]} />
                <meshStandardMaterial color="#f97316" emissive="#c2410c" emissiveIntensity={0.5} />
            </mesh>
            {/* Gavene: vann, mat, lys og en bjelle */}
            {beat >= 4 && (
                <group>
                    <mesh position={[-4.8, 0.15, -1.3]}>
                        <cylinderGeometry args={[0.35, 0.25, 0.3, 24]} />
                        <meshStandardMaterial
                            color="#60a5fa"
                            emissive="#1d4ed8"
                            emissiveIntensity={0.4}
                        />
                    </mesh>
                    <mesh position={[-4.6, 0.08, 0.1]}>
                        <cylinderGeometry args={[0.45, 0.45, 0.08, 24]} />
                        <meshStandardMaterial color="#cbd5e1" />
                    </mesh>
                    {[0, 1, 2].map((i) => (
                        <mesh key={i} position={[-4.6 + (i - 1) * 0.22, 0.2, 0.1]}>
                            <sphereGeometry args={[0.13, 16, 12]} />
                            <meshStandardMaterial color={['#facc15', '#ef4444', '#f97316'][i]} />
                        </mesh>
                    ))}
                    <mesh position={[-4.9, 0.25, 1.3]}>
                        <coneGeometry args={[0.25, 0.4, 16]} />
                        <meshStandardMaterial color="#a16207" />
                    </mesh>
                    <mesh position={[-4.9, 0.55, 1.3]}>
                        <sphereGeometry args={[0.1, 16, 12]} />
                        <meshBasicMaterial color="#fde047" />
                    </mesh>
                    <mesh position={[-5.4, 0.25, 2.2]}>
                        <coneGeometry args={[0.22, 0.45, 16, 1, true]} />
                        <meshStandardMaterial color="#facc15" side={THREE.DoubleSide} />
                    </mesh>
                </group>
            )}
            <pointLight
                ref={flamme}
                position={[-4.9, 1.2, 1]}
                color="#fdba74"
                distance={9}
                intensity={4}
            />
        </group>
    );
}

/* ----------------------------------- STUPA ----------------------------------- */

const PORTER = [
    { navn: 'Nord', a: -Math.PI / 2 },
    { navn: 'Øst', a: 0 },
    { navn: 'Sør', a: Math.PI / 2 },
    { navn: 'Vest', a: Math.PI },
];

function Stupaen({ beat, playing }: { beat: number; playing: boolean }) {
    const stolper = useRef<THREE.InstancedMesh>(null);
    const folk = useRef<THREE.InstancedMesh>(null);
    const antallStolper = 72;
    const antallFolk = 30;
    useEffect(() => {
        const o = new THREE.Object3D();
        let n = 0;
        for (let i = 0; i < antallStolper; i++) {
            const a = (i / antallStolper) * Math.PI * 2;
            // Ingen stolper der portene står
            if (
                PORTER.some(
                    (p) => Math.abs(Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a))) < 0.11
                )
            )
                continue;
            o.position.set(Math.cos(a) * 17, 1.4, Math.sin(a) * 17);
            o.updateMatrix();
            stolper.current?.setMatrixAt(n++, o.matrix);
        }
        if (stolper.current) {
            stolper.current.count = n;
            stolper.current.instanceMatrix.needsUpdate = true;
        }
    }, []);
    const tid = useRef(0);
    const o = useMemo(() => new THREE.Object3D(), []);
    useFrame((_, rawDt) => {
        const m = folk.current;
        if (!m) return;
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        for (let i = 0; i < antallFolk; i++) {
            // Med klokka rundt stupaen
            const a = (i / antallFolk) * Math.PI * 2 + tid.current * 0.08;
            const r = 14.2 + frø(i) * 0.8;
            o.position.set(Math.cos(a) * r, 0.9, Math.sin(a) * r);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
    });
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color="#9fb56f" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                <circleGeometry args={[17.5, 64]} />
                <meshStandardMaterial color="#e7dcc4" />
            </mesh>
            <mesh position={[0, 0.7, 0]}>
                <cylinderGeometry args={[12, 12.4, 1.4, 48]} />
                <meshStandardMaterial color="#d6cbb2" />
            </mesh>
            <mesh position={[0, 1.4, 0]}>
                <sphereGeometry args={[10, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#f8f5ee" />
            </mesh>
            <mesh position={[0, 12, 0]}>
                <boxGeometry args={[3, 1.6, 3]} />
                <meshStandardMaterial color="#d6cbb2" />
            </mesh>
            <mesh position={[0, 14.5, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 4, 8]} />
                <meshStandardMaterial color="#78716c" />
            </mesh>
            {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0, 13.4 + i * 1.2, 0]}>
                    <cylinderGeometry args={[1.5 - i * 0.4, 1.5 - i * 0.4, 0.15, 24]} />
                    <meshStandardMaterial color="#b45309" />
                </mesh>
            ))}
            {/* Muren med fire porter */}
            <instancedMesh
                ref={stolper}
                args={[undefined, undefined, antallStolper]}
                frustumCulled={false}
            >
                <boxGeometry args={[0.6, 2.8, 0.6]} />
                <meshStandardMaterial color="#cbbf9f" />
            </instancedMesh>
            <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[17, 0.3, 6, 96]} />
                <meshStandardMaterial color="#b8ab8a" />
            </mesh>
            {PORTER.map((p) => (
                <group
                    key={p.navn}
                    position={[Math.cos(p.a) * 17, 0, Math.sin(p.a) * 17]}
                    rotation={[0, -p.a, 0]}
                >
                    {[-1.8, 1.8].map((z) => (
                        <mesh key={z} position={[0, 3, z]}>
                            <boxGeometry args={[0.8, 6, 0.8]} />
                            <meshStandardMaterial color="#a8865a" />
                        </mesh>
                    ))}
                    {[4.6, 5.5, 6.4].map((y) => (
                        <mesh key={y} position={[0, y, 0]}>
                            <boxGeometry args={[0.6, 0.42, 5.6]} />
                            <meshStandardMaterial
                                color={beat === 2 ? '#d97706' : '#a8865a'}
                                emissive={beat === 2 ? '#92400e' : '#000000'}
                            />
                        </mesh>
                    ))}
                </group>
            ))}
            <instancedMesh
                ref={folk}
                args={[undefined, undefined, antallFolk]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.35, 0.35, 1.8, 8]} />
                <meshStandardMaterial color="#c2410c" />
            </instancedMesh>
            {/* Klosteret */}
            <group position={[-40, 0, 22]}>
                <mesh position={[0, 2.2, 0]}>
                    <boxGeometry args={[18, 4.4, 8]} />
                    <meshStandardMaterial color="#e8d8b8" />
                </mesh>
                <mesh position={[0, 5.4, 0]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[19.5, 0.8, 9.5]} />
                    <meshStandardMaterial color="#9a3412" />
                </mesh>
            </group>
            {beat === 0 && (
                <>
                    <Html position={[0, 20, 0]} center>
                        <Merke tekst="Stupa" gull />
                    </Html>
                    <Html position={[-40, 9, 22]} center>
                        <Merke tekst="Kloster" />
                    </Html>
                </>
            )}
            {beat === 2 &&
                PORTER.map((p) => (
                    <Html
                        key={p.navn}
                        position={[Math.cos(p.a) * 22, 1, Math.sin(p.a) * 22]}
                        center
                    >
                        <Merke tekst={p.navn} gull />
                    </Html>
                ))}
        </group>
    );
}

/* ----------------------------------- SCENEN ---------------------------------- */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    const hemi = useRef<THREE.HemisphereLight>(null);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const m = kamera(modus, beat, beatTid.current);
        const hopp = forste.current || camera.position.distanceTo(m.pos) > 40;
        forste.current = false;
        if (hopp) {
            camera.position.copy(m.pos);
            se.current.copy(m.se);
        } else {
            const k = 1 - Math.exp(-1.3 * dt);
            camera.position.lerp(m.pos, k);
            se.current.lerp(m.se, k);
        }
        camera.lookAt(se.current);
        if (hemi.current && modus === 'tempel') {
            const mal = beat <= 1 ? 1.2 : beat === 2 ? 0.55 : 0.12;
            hemi.current.intensity = playing
                ? hemi.current.intensity + (mal - hemi.current.intensity) * (1 - Math.exp(-2 * dt))
                : mal;
        }
    });
    const farge = bakgrunn(modus, beat);
    const morkt = modus === 'tempel' && beat >= 3;
    return (
        <>
            <color attach="background" args={[farge]} />
            <fog attach="fog" args={[farge, 60, 260]} />
            <hemisphereLight
                ref={hemi}
                args={['#fff7ed', '#a8a29e', modus === 'ikonostas' ? 0.7 : 1.2]}
            />
            <directionalLight
                position={[30, 50, 20]}
                intensity={morkt ? 0 : modus === 'ikonostas' ? 0.5 : 1.3}
            />
            {modus === 'moske' && <Moskeen beat={beat} playing={playing} />}
            {modus === 'ikonostas' && <Ikonostasen beat={beat} />}
            {modus === 'tempel' && <Tempelet beat={beat} playing={playing} />}
            {modus === 'stupa' && <Stupaen beat={beat} playing={playing} />}
        </>
    );
}

function Merke({ tekst, gull = false }: { tekst: string; gull?: boolean }) {
    return (
        <div
            className={`px-3 py-1 rounded-xl shadow-lg font-display font-bold text-2xl whitespace-nowrap ${
                gull ? 'bg-amber-500 text-slate-950' : 'bg-white/95 text-slate-900'
            }`}
        >
            {tekst}
        </div>
    );
}

const TEKST: Record<Modus, (string | null)[]> = {
    moske: [
        'En moské: skoene av',
        'Ingen bilder av mennesker',
        'Mønstre, farger og arabisk skrift',
        'Alle ser mot buen i veggen',
    ],
    ikonostas: [
        'En ortodoks kirke',
        'Ikonostas: en vegg av bilder',
        'Veggen skiller folket og presten',
        'Bildene i fast rekkefølge',
    ],
    tempel: [
        'Hindutempelet: gudens hus',
        'Porttårnet i muren',
        'Åpne haller, så mørkere og trangere',
        'Garbhagriha: «livmorhuset»',
        'Darshan: å se guden og bli sett',
    ],
    stupa: [
        'Buddhismen: kloster og stupa',
        'Stupaen: en kuppel, først en grav',
        'Ofte porter mot fire himmelretninger',
        'Kuppelen: himmelen over oss',
    ],
};

const GAVER = ['Bad', 'Mat', 'Lys', 'Musikk'];

export function HelligeRomBygg({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'moske';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 50, near: 0.2, far: 600, position: [0, 3, 15] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Brikke
                tekst={tekst}
                nokkel={`${modus}-${beat}`}
                tone={modus === 'tempel' && beat >= 3 ? 'gull' : 'lys'}
            />
            <AnimatePresence>
                {modus === 'moske' && beat === 1 && (
                    <motion.div
                        key="ingen"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute right-[6%] bottom-[10%] flex items-center gap-4 px-5 py-4 rounded-2xl bg-white/95 shadow-xl"
                    >
                        <svg viewBox="0 0 100 120" style={{ width: 70, height: 84 }}>
                            <rect
                                x="6"
                                y="6"
                                width="88"
                                height="108"
                                rx="6"
                                fill="#f1f5f9"
                                stroke="#94a3b8"
                                strokeWidth="6"
                            />
                            <circle cx="50" cy="45" r="17" fill="#94a3b8" />
                            <path d="M 22 100 Q 50 55 78 100 Z" fill="#94a3b8" />
                        </svg>
                        <svg viewBox="0 0 60 60" style={{ width: 54, height: 54 }}>
                            <path
                                d="M 10 10 L 50 50 M 50 10 L 10 50"
                                stroke="#dc2626"
                                strokeWidth="10"
                                strokeLinecap="round"
                            />
                        </svg>
                    </motion.div>
                )}
                {modus === 'tempel' && beat >= 4 && (
                    <motion.div
                        key="gaver"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-0 bottom-[6%] flex justify-center gap-3"
                    >
                        {GAVER.map((g, i) => (
                            <motion.div
                                key={g}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: playing ? 0.4 + i * 0.5 : 0 }}
                                className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-display font-bold text-3xl shadow-lg"
                            >
                                {g}
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
