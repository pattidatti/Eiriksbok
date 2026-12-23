import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { frø, useBeatTid, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Et dalføre i 3D med gård, bekk, mølle og skog. Fire moduser:
 * «1800» (en vintermorgen: ved, mølle, hest), «skog» (trekull til jern tar skogen),
 * «fabrikk» (fabrikkene flytter bort fra elva, jern med steinkull) og «skifte»
 * (kullkraftverk, vindmøller og solceller: tillegg eller bytte?).
 */

type Modus = '1800' | 'skog' | 'fabrikk' | 'skifte';

const HUS = v(0, 0, 0);
const VED = v(5, 0, 2.6);
const MOLLE = v(10.2, 0, -8);
const MILE = v(-10, 0, -12);
const JERNVERK = v(-2, 0, -24);
const FABRIKK_ELV = v(22.5, 0, -22);
const NYE_FABRIKKER = [v(34, 0, 26), v(-22, 0, 30), v(48, 0, 2), v(4, 0, 40)];
const KRAFTVERK = v(38, 0, -32);
const VINDMOLLER = [v(-44, 0, 30), v(-36, 0, 38), v(-28, 0, 28), v(-20, 0, 40), v(-12, 0, 30)];
const BYHUS = Array.from({ length: 24 }, (_, i) => ({
    x: 24 + (i % 6) * 4.6 + (frø(i + 3) - 0.5) * 1.2,
    z: 6 + Math.floor(i / 6) * 5 + (frø(i + 40) - 0.5) * 1.2,
}));

const ELV = new THREE.CatmullRomCurve3([
    v(14, 0, -140),
    v(17, 0, -60),
    v(15, 0, -20),
    v(16, 0, 10),
    v(18, 0, 60),
    v(16, 0, 140),
]);

/** Trærne, sortert med de nærmeste milen først (de hugges først). */
const TRAER = (() => {
    const ut: { x: number; z: number; s: number }[] = [];
    for (let i = 0; ut.length < 170 && i < 1200; i++) {
        const iSkog = i % 3 !== 2;
        const x = iSkog ? -78 + frø(i) * 66 : 26 + frø(i) * 60;
        const z = iSkog ? -80 + frø(i + 500) * 72 : -95 + frø(i + 500) * 52;
        if (Math.hypot(x - MILE.x, z - MILE.z) < 5) continue;
        if (Math.hypot(x - JERNVERK.x, z - JERNVERK.z) < 6) continue;
        if (Math.hypot(x - KRAFTVERK.x, z - KRAFTVERK.z) < 12) continue;
        if (Math.abs(x - FABRIKK_ELV.x) < 8 && Math.abs(z - FABRIKK_ELV.z) < 7) continue;
        if (ut.some((t) => Math.hypot(t.x - x, t.z - z) < 3.2)) continue;
        ut.push({ x, z, s: 0.8 + frø(i + 900) * 0.6 });
    }
    return ut.sort(
        (a, b) => Math.hypot(a.x - MILE.x, a.z - MILE.z) - Math.hypot(b.x - MILE.x, b.z - MILE.z)
    );
})();

const mat = {
    tre: new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: 0.9, flatShading: true }),
    tak: new THREE.MeshStandardMaterial({ color: '#5b4636', roughness: 0.9, flatShading: true }),
    stein: new THREE.MeshStandardMaterial({ color: '#8f8a82', roughness: 1, flatShading: true }),
    tegl: new THREE.MeshStandardMaterial({ color: '#a4482f', roughness: 0.9 }),
    stamme: new THREE.MeshStandardMaterial({ color: '#6b4a2e', roughness: 1 }),
    krone: new THREE.MeshStandardMaterial({
        color: '#2f5a3a',
        emissive: '#10231a',
        roughness: 0.9,
        flatShading: true,
    }),
    vann: new THREE.MeshStandardMaterial({
        color: '#4f86a8',
        emissive: '#22465c',
        emissiveIntensity: 0.6,
        roughness: 0.4,
    }),
    vei: new THREE.MeshStandardMaterial({ color: '#b59c74', roughness: 1 }),
    logg: new THREE.MeshStandardMaterial({ color: '#b07a48', roughness: 0.9 }),
    hest: new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.9, flatShading: true }),
    hud: new THREE.MeshStandardMaterial({ color: '#e5b996', roughness: 0.8 }),
    jakke: new THREE.MeshStandardMaterial({ color: '#3f5a7a', roughness: 0.9 }),
    kull: new THREE.MeshStandardMaterial({ color: '#1f1f22', roughness: 0.7, flatShading: true }),
    glod: new THREE.MeshStandardMaterial({
        color: '#f97316',
        emissive: '#ea580c',
        emissiveIntensity: 1.2,
    }),
    mile: new THREE.MeshStandardMaterial({ color: '#4a3b2e', roughness: 1, flatShading: true }),
    betong: new THREE.MeshStandardMaterial({ color: '#a8a29e', roughness: 1 }),
    hvit: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 }),
    sol: new THREE.MeshStandardMaterial({
        color: '#1e3a8a',
        emissive: '#1e40af',
        emissiveIntensity: 0.35,
        metalness: 0.4,
        roughness: 0.3,
        side: THREE.DoubleSide,
    }),
    vindu: new THREE.MeshStandardMaterial({
        color: '#fde68a',
        emissive: '#facc15',
        emissiveIntensity: 1,
    }),
    husvegg: new THREE.MeshStandardMaterial({ color: '#e7e1d6', roughness: 0.9 }),
};

/** Et flatt bånd langs en kurve (elva). */
function Baand({ kurve, bredde }: { kurve: THREE.CatmullRomCurve3; bredde: number }) {
    const geo = useMemo(() => {
        const n = 120;
        const pos: number[] = [];
        const idx: number[] = [];
        for (let i = 0; i <= n; i++) {
            const u = i / n;
            const p = kurve.getPointAt(u);
            const t = kurve.getTangentAt(u);
            const l = Math.hypot(t.z, t.x) || 1;
            const nx = -t.z / l;
            const nz = t.x / l;
            pos.push(p.x + nx * bredde * 0.5, 0.06, p.z + nz * bredde * 0.5);
            pos.push(p.x - nx * bredde * 0.5, 0.06, p.z - nz * bredde * 0.5);
            if (i < n) {
                const a = i * 2;
                idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
    }, [kurve, bredde]);
    return <mesh geometry={geo} material={mat.vann} />;
}

/** Skogen som instanser. De `hugget` første trærne blir stubber. */
function Skog({ hugget }: { hugget: number }) {
    const stammer = useRef<THREE.InstancedMesh>(null);
    const kroner = useRef<THREE.InstancedMesh>(null);
    const stubber = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const m = new THREE.Matrix4();
        const null0 = new THREE.Matrix4().makeScale(0, 0, 0);
        TRAER.forEach((t, i) => {
            const borte = i < hugget;
            m.compose(v(t.x, 1.2 * t.s, t.z), new THREE.Quaternion(), v(t.s, t.s, t.s));
            stammer.current?.setMatrixAt(i, borte ? null0 : m);
            m.compose(v(t.x, 4.2 * t.s, t.z), new THREE.Quaternion(), v(t.s, t.s, t.s));
            kroner.current?.setMatrixAt(i, borte ? null0 : m);
            m.compose(v(t.x, 0.25, t.z), new THREE.Quaternion(), v(t.s, 1, t.s));
            stubber.current?.setMatrixAt(i, borte ? m : null0);
        });
        for (const r of [stammer, kroner, stubber]) {
            if (r.current) r.current.instanceMatrix.needsUpdate = true;
        }
    }, [hugget]);
    return (
        <>
            <instancedMesh
                ref={stammer}
                args={[undefined, undefined, TRAER.length]}
                material={mat.stamme}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.35, 0.45, 2.4, 6]} />
            </instancedMesh>
            <instancedMesh
                ref={kroner}
                args={[undefined, undefined, TRAER.length]}
                material={mat.krone}
                frustumCulled={false}
            >
                <coneGeometry args={[1.9, 5, 7]} />
            </instancedMesh>
            <instancedMesh
                ref={stubber}
                args={[undefined, undefined, TRAER.length]}
                material={mat.logg}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.45, 0.5, 0.5, 6]} />
            </instancedMesh>
        </>
    );
}

/** Røyk som stiger fra et punkt. */
function Royk({
    pos,
    farge = '#d6d3d1',
    storrelse = 1,
    playing,
}: {
    pos: [number, number, number];
    farge?: string;
    storrelse?: number;
    playing: boolean;
}) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    useFrame((_, dt) => {
        tid.current += playing ? Math.min(dt, 0.05) : 0;
        refs.current.forEach((m, i) => {
            if (!m) return;
            const f = (tid.current * 0.25 + i / 5) % 1;
            m.position.set(f * 1.6 * storrelse, f * 7 * storrelse, 0);
            const s = (0.5 + f * 1.4) * storrelse;
            m.scale.set(s, s, s);
            (m.material as THREE.MeshStandardMaterial).opacity = 0.75 * (1 - f);
        });
    });
    return (
        <group position={pos}>
            {[0, 1, 2, 3, 4].map((i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                >
                    <sphereGeometry args={[1, 10, 8]} />
                    <meshStandardMaterial
                        color={farge}
                        transparent
                        opacity={0.6}
                        depthWrite={false}
                    />
                </mesh>
            ))}
        </group>
    );
}

/** Saltak av to skrå plater. */
function Tak({
    b,
    d,
    h,
    y,
    materiale,
}: {
    b: number;
    d: number;
    h: number;
    y: number;
    materiale: THREE.Material;
}) {
    const vinkel = Math.atan2(h, d / 2);
    const lengde = Math.hypot(h, d / 2) + 0.3;
    return (
        <group position={[0, y, 0]}>
            <mesh material={materiale} position={[0, h / 2, d / 4]} rotation={[vinkel, 0, 0]}>
                <boxGeometry args={[b + 0.6, 0.25, lengde]} />
            </mesh>
            <mesh material={materiale} position={[0, h / 2, -d / 4]} rotation={[-vinkel, 0, 0]}>
                <boxGeometry args={[b + 0.6, 0.25, lengde]} />
            </mesh>
        </group>
    );
}

function Gard({ royk, playing }: { royk: boolean; playing: boolean }) {
    return (
        <group position={HUS.toArray()}>
            <mesh material={mat.tre} position={[0, 1.6, 0]}>
                <boxGeometry args={[6, 3.2, 4]} />
            </mesh>
            <Tak b={6} d={4} h={1.8} y={3.2} materiale={mat.tak} />
            <mesh material={mat.stein} position={[1.6, 4.6, 0]}>
                <boxGeometry args={[0.7, 2, 0.7]} />
            </mesh>
            <mesh material={mat.tak} position={[-1, 1, 2.02]}>
                <planeGeometry args={[1, 2]} />
            </mesh>
            <mesh material={mat.vindu} position={[1.4, 1.9, 2.02]}>
                <planeGeometry args={[0.9, 0.8]} />
            </mesh>
            {royk && <Royk pos={[1.6, 5.8, 0]} playing={playing} />}
        </group>
    );
}

function Vedstabel() {
    const logger: [number, number, number][] = [];
    for (let rad = 0; rad < 3; rad++)
        for (let i = 0; i < 5 - rad; i++)
            logger.push([(i - (4 - rad) / 2) * 0.5, 0.25 + rad * 0.42, 0]);
    return (
        <group position={VED.toArray()} rotation={[0, Math.PI / 2, 0]}>
            {logger.map((p, i) => (
                <mesh key={i} material={mat.logg} position={p} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.22, 0.22, 1.6, 8]} />
                </mesh>
            ))}
        </group>
    );
}

function Person({
    pos,
    rot = 0,
    bærer = false,
}: {
    pos: [number, number, number];
    rot?: number;
    bærer?: boolean;
}) {
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh material={mat.jakke} position={[0, 0.85, 0]}>
                <capsuleGeometry args={[0.32, 0.9, 6, 12]} />
            </mesh>
            <mesh material={mat.hud} position={[0, 1.85, 0]}>
                <sphereGeometry args={[0.28, 24, 16]} />
            </mesh>
            {bærer && (
                <mesh material={mat.logg} position={[0, 1.1, 0.42]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.2, 0.2, 1.3, 8]} />
                </mesh>
            )}
        </group>
    );
}

/** Personen som bærer ved fra stabelen til døra (beat 1). */
function Vedbaerer({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useBeatTid(beat, playing);
    useFrame(() => {
        const g = ref.current;
        if (!g) return;
        const k = Math.min(tid.current / 3.5, 1);
        g.position.set(THREE.MathUtils.lerp(VED.x - 0.8, -1, k), 0, 3.6);
    });
    return (
        <group ref={ref} position={[VED.x - 0.8, 0, 3.6]}>
            <Person pos={[0, 0, 0]} rot={-Math.PI / 2} bærer />
        </group>
    );
}

function Vannhjul({ pos, playing }: { pos: [number, number, number]; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => {
        if (ref.current && playing) ref.current.rotation.x -= Math.min(dt, 0.05) * 1.1;
    });
    return (
        <group position={pos}>
            <group ref={ref}>
                <mesh material={mat.tre} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[1.9, 1.9, 0.35, 14]} />
                </mesh>
                {[0, 1, 2, 3].map((i) => (
                    <mesh key={i} material={mat.logg} rotation={[(i * Math.PI) / 4, 0, 0]}>
                        <boxGeometry args={[0.5, 4.4, 0.25]} />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

function Molle({ playing }: { playing: boolean }) {
    return (
        <group position={MOLLE.toArray()}>
            <mesh material={mat.stein} position={[0, 1.8, 0]}>
                <boxGeometry args={[4, 3.6, 4]} />
            </mesh>
            <Tak b={4} d={4} h={1.5} y={3.6} materiale={mat.tak} />
            <Vannhjul pos={[2.7, 1.9, 0]} playing={playing} />
        </group>
    );
}

function Hest() {
    return (
        <group>
            <mesh material={mat.hest} position={[0, 1.4, 0]}>
                <boxGeometry args={[2.2, 0.9, 0.8]} />
            </mesh>
            {[
                [0.8, 0.3],
                [0.8, -0.3],
                [-0.8, 0.3],
                [-0.8, -0.3],
            ].map(([x, z], i) => (
                <mesh key={i} material={mat.hest} position={[x, 0.5, z]}>
                    <boxGeometry args={[0.22, 1, 0.22]} />
                </mesh>
            ))}
            <mesh material={mat.hest} position={[1.25, 2, 0]} rotation={[0, 0, -0.6]}>
                <boxGeometry args={[0.45, 1.1, 0.4]} />
            </mesh>
            <mesh material={mat.hest} position={[1.7, 2.35, 0]}>
                <boxGeometry args={[0.8, 0.38, 0.34]} />
            </mesh>
        </group>
    );
}

/** Hest med kjerre og en mann ved siden av, langs veien (beat 3). */
function Lass({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useBeatTid(beat, playing);
    useFrame(() => {
        if (ref.current) ref.current.position.x = hestX(tid.current);
    });
    return (
        <group ref={ref} position={[hestX(0), 0, 12]}>
            <Hest />
            <group position={[-2.6, 0, 0]}>
                <mesh material={mat.tre} position={[0, 1.1, 0]}>
                    <boxGeometry args={[2.4, 0.6, 1.5]} />
                </mesh>
                {[0.9, -0.9].map((z) => (
                    <mesh
                        key={z}
                        material={mat.tak}
                        position={[0, 0.6, z]}
                        rotation={[Math.PI / 2, 0, 0]}
                    >
                        <cylinderGeometry args={[0.6, 0.6, 0.15, 14]} />
                    </mesh>
                ))}
                {[0, 1, 2].map((i) => (
                    <mesh
                        key={i}
                        material={mat.logg}
                        position={[0, 1.55, (i - 1) * 0.42]}
                        rotation={[0, 0, Math.PI / 2]}
                    >
                        <cylinderGeometry args={[0.2, 0.2, 2.2, 8]} />
                    </mesh>
                ))}
            </group>
            <Person pos={[1.2, 0, 1.2]} rot={Math.PI / 2} />
        </group>
    );
}

function hestX(t: number) {
    return -26 + Math.min(t * 2.2, 18);
}

function Kullmile({ playing }: { playing: boolean }) {
    return (
        <group position={MILE.toArray()}>
            <mesh material={mat.mile} position={[0, 0, 0]} scale={[1, 0.55, 1]}>
                <sphereGeometry args={[2.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <Royk pos={[0, 1.6, 0]} farge="#a8a29e" storrelse={0.8} playing={playing} />
        </group>
    );
}

function Jernverk({ kullhaug }: { kullhaug: boolean }) {
    return (
        <group position={JERNVERK.toArray()}>
            <mesh material={mat.stein} position={[0, 2, 0]}>
                <cylinderGeometry args={[1.3, 2.2, 4, 8]} />
            </mesh>
            <mesh material={mat.glod} position={[0, 4.05, 0]}>
                <cylinderGeometry args={[1.0, 1.0, 0.15, 12]} />
            </mesh>
            {[0, 1, 2].map((i) => (
                <mesh
                    key={i}
                    material={mat.glod}
                    position={[2.6, 0.2 + i * 0.26, 1 + (i % 2) * 0.1]}
                >
                    <boxGeometry args={[1.8, 0.22, 0.3]} />
                </mesh>
            ))}
            {kullhaug &&
                Array.from({ length: 14 }, (_, i) => (
                    <mesh
                        key={`k${i}`}
                        material={mat.kull}
                        position={[
                            -3 + (frø(i) - 0.5) * 2.2,
                            0.35 + (i % 4) * 0.25,
                            1.6 + (frø(i + 9) - 0.5) * 2,
                        ]}
                    >
                        <dodecahedronGeometry args={[0.45, 0]} />
                    </mesh>
                ))}
        </group>
    );
}

function Fabrikk({
    pos,
    vannhjul,
    playing,
    royk,
}: {
    pos: THREE.Vector3;
    vannhjul?: boolean;
    playing: boolean;
    royk?: boolean;
}) {
    return (
        <group position={pos.toArray()}>
            <mesh material={mat.tegl} position={[0, 2.5, 0]}>
                <boxGeometry args={[7, 5, 4.5]} />
            </mesh>
            <Tak b={7} d={4.5} h={1.4} y={5} materiale={mat.tak} />
            {[-2.2, 0, 2.2].map((x) => (
                <mesh key={x} material={mat.vindu} position={[x, 3, 2.27]}>
                    <planeGeometry args={[1, 1.2]} />
                </mesh>
            ))}
            {vannhjul && <Vannhjul pos={[-4.3, 1.9, 0]} playing={playing} />}
            {!vannhjul && (
                <>
                    <mesh material={mat.tegl} position={[2.6, 5.5, -1.2]}>
                        <cylinderGeometry args={[0.55, 0.75, 11, 10]} />
                    </mesh>
                    {royk && <Royk pos={[2.6, 11.3, -1.2]} farge="#57534e" playing={playing} />}
                </>
            )}
        </group>
    );
}

/** Kullkraftverket med to piper. */
function Kraftverk({ royk, playing }: { royk: boolean; playing: boolean }) {
    return (
        <group position={KRAFTVERK.toArray()}>
            <mesh material={mat.betong} position={[0, 3.5, 0]}>
                <boxGeometry args={[12, 7, 8]} />
            </mesh>
            {[-3, 3].map((x) => (
                <group key={x}>
                    <mesh material={mat.betong} position={[x, 9, -1]}>
                        <cylinderGeometry args={[0.9, 1.3, 18, 12]} />
                    </mesh>
                    {royk && (
                        <Royk
                            pos={[x, 18.4, -1]}
                            farge="#44403c"
                            storrelse={1.8}
                            playing={playing}
                        />
                    )}
                </group>
            ))}
            {Array.from({ length: 10 }, (_, i) => (
                <mesh
                    key={i}
                    material={mat.kull}
                    position={[
                        -8 + (frø(i + 70) - 0.5) * 3,
                        0.4 + (i % 3) * 0.35,
                        2 + (frø(i + 80) - 0.5) * 3,
                    ]}
                >
                    <dodecahedronGeometry args={[0.7, 0]} />
                </mesh>
            ))}
        </group>
    );
}

function Vindmolle({ pos, playing, i }: { pos: THREE.Vector3; playing: boolean; i: number }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => {
        if (ref.current && playing) ref.current.rotation.z -= Math.min(dt, 0.05) * 1.4;
    });
    return (
        <group position={pos.toArray()}>
            <mesh material={mat.hvit} position={[0, 6, 0]}>
                <cylinderGeometry args={[0.22, 0.4, 12, 10]} />
            </mesh>
            <group ref={ref} position={[0, 12, 0.5]} rotation={[0, 0, i * 0.7]}>
                {[0, 1, 2].map((k) => (
                    <group key={k} rotation={[0, 0, (k * Math.PI * 2) / 3]}>
                        <mesh material={mat.hvit} position={[0, 2.4, 0]}>
                            <boxGeometry args={[0.45, 4.8, 0.12]} />
                        </mesh>
                    </group>
                ))}
            </group>
        </group>
    );
}

function Solceller() {
    return (
        <group position={[2, 0, 30]}>
            {Array.from({ length: 12 }, (_, i) => (
                <mesh
                    key={i}
                    material={mat.sol}
                    position={[(i % 4) * 3.4, 0.9, Math.floor(i / 4) * 2.8]}
                    rotation={[-Math.PI / 2 + 0.6, 0, 0]}
                >
                    <planeGeometry args={[3, 1.8]} />
                </mesh>
            ))}
        </group>
    );
}

function Byen({ antall }: { antall: number }) {
    return (
        <>
            {BYHUS.slice(0, antall).map((h, i) => (
                <group key={i} position={[h.x, 0, h.z]}>
                    <mesh material={mat.husvegg} position={[0, 1.2, 0]}>
                        <boxGeometry args={[3, 2.4, 2.6]} />
                    </mesh>
                    <mesh material={mat.tegl} position={[0, 2.9, 0]} rotation={[0, Math.PI / 4, 0]}>
                        <coneGeometry args={[2.3, 1.2, 4]} />
                    </mesh>
                    <mesh material={mat.vindu} position={[0, 1.3, 1.31]}>
                        <planeGeometry args={[1, 0.8]} />
                    </mesh>
                </group>
            ))}
        </>
    );
}

function Skilt({
    children,
    tone = 'lys',
}: {
    children: ReactNode;
    tone?: 'lys' | 'rod' | 'gronn';
}) {
    const stil =
        tone === 'rod'
            ? { background: '#b91c1c', color: '#ffffff' }
            : tone === 'gronn'
              ? { background: '#15803d', color: '#ffffff' }
              : { background: 'rgba(255,255,255,0.95)', color: '#0f172a' };
    return (
        <div
            className="px-4 py-1.5 rounded-xl shadow-lg font-bold text-2xl whitespace-nowrap"
            style={{ ...stil, pointerEvents: 'none' }}
        >
            {children}
        </div>
    );
}

function Lapp({
    pos,
    children,
    tone,
}: {
    pos: [number, number, number];
    children: ReactNode;
    tone?: 'lys' | 'rod' | 'gronn';
}) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <Skilt tone={tone}>{children}</Skilt>
        </Html>
    );
}

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === '1800') {
        switch (beat) {
            case 0:
                return { pos: v(26 - rolig(t) * 0.3, 14, 40), se: v(2, 1, -4) };
            case 1:
                return { pos: v(9, 5.5, 15), se: v(1.5, 1.6, 1) };
            case 2:
                return { pos: v(24, 7, 4), se: v(12, 1.8, -8) };
            case 3: {
                const x = hestX(t);
                return { pos: v(x + 5, 5, 23), se: v(x - 1, 1.2, 12) };
            }
            default:
                return { pos: v(32, 30, 52), se: v(-8, 0, -14) };
        }
    }
    if (modus === 'skog') {
        switch (beat) {
            case 0:
                return { pos: v(14 - rolig(t) * 0.3, 16, 30), se: v(-24, 0, -30) };
            case 1:
                return { pos: v(-4, 6.5, 0), se: v(-10, 1, -12) };
            default:
                return { pos: v(24, 44, 36), se: v(-28, 0, -34) };
        }
    }
    if (modus === 'fabrikk') {
        switch (beat) {
            case 0:
                return { pos: v(11, 8, -5), se: v(20, 2.5, -22) };
            case 1:
                return { pos: v(6, 48, 76), se: v(10, 0, 8) };
            case 2:
                return { pos: v(7, 6, -14), se: v(-1, 1.6, -24) };
            default:
                return { pos: v(44, 40, 56), se: v(-14, 0, -18) };
        }
    }
    switch (beat) {
        case 1:
            return { pos: v(-14, 9, 66), se: v(-28, 8, 32) };
        case 2:
            return { pos: v(52, 20, 48), se: v(34, 1, 14) };
        case 3:
            return { pos: v(56, 14, 2), se: v(38, 7, -32) };
        default:
            return { pos: v(4, 30, 88), se: v(-6, 4, 8) };
    }
}

const OVERSKRIFTER: Record<Modus, string[]> = {
    '1800': [
        'En vintermorgen, rundt 1800',
        'Ved i ovnen',
        'Bekken driver møllen',
        'Hesten drar lasset',
        'Energi fra ting som vokser',
    ],
    skog: [
        'Skogen vokser sakte',
        'Trekull: kull av brent tre',
        'Mer jern krever mer skog',
        'Skogen satte en grense',
    ],
    fabrikk: [
        'Før: fabrikken ved elva',
        'Med dampmaskin: nesten hvor som helst',
        '1783: jern med steinkull',
        'Skogen er ikke lenger grensen',
    ],
    skifte: [
        'Det grønne skiftet',
        'Fornybar: går ikke tom',
        'Verden bruker stadig mer energi',
        'Målet: å presse ut kull, olje og gass',
        'Bare i tillegg? Da går ikke utslippene ned',
    ],
};

function hugget(modus: Modus, beat: number) {
    if (modus !== 'skog') return 0;
    if (beat === 1) return 18;
    if (beat >= 2) return 95;
    return 0;
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b, t) => kameraFor(modus, b, t), beat, playing);
    const vinter = modus === '1800';
    const himmel = vinter ? '#d6dee6' : modus === 'skifte' ? '#cfe3f1' : '#c9d9e4';
    const bakke = vinter ? '#e2e8ec' : '#86a25e';
    const gammel = modus !== 'skifte';
    const kraftRoyk = modus === 'skifte' && beat !== 3;
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 90, 260]} />
            <ambientLight intensity={0.8} color="#f3efe6" />
            <directionalLight position={[-60, 80, 60]} intensity={1.3} color="#fff4e2" />
            <hemisphereLight args={['#e9efe6', '#4b5a48', 0.8]} />

            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[600, 600]} />
                <meshStandardMaterial
                    color={bakke}
                    emissive={vinter ? '#5c6670' : '#232a1a'}
                    emissiveIntensity={0.3}
                    roughness={1}
                />
            </mesh>
            <Baand kurve={ELV} bredde={5} />
            <Skog hugget={hugget(modus, beat)} />

            {gammel && (
                <>
                    <mesh
                        material={mat.vei}
                        rotation={[-Math.PI / 2, 0, 0]}
                        position={[-24, 0.05, 12]}
                    >
                        <planeGeometry args={[60, 2.6]} />
                    </mesh>
                    <Gard royk={modus === '1800' && beat >= 1} playing={playing} />
                    <Vedstabel />
                    <Molle playing={playing} />
                </>
            )}

            {modus === '1800' && (
                <>
                    {beat === 1 && <Vedbaerer beat={beat} playing={playing} />}
                    {beat === 3 && <Lass beat={beat} playing={playing} />}
                    {beat === 0 && <Lapp pos={[0, 7.5, 0]}>Gården</Lapp>}
                    {beat === 1 && <Lapp pos={[VED.x + 1.6, 1.4, VED.z + 1.2]}>Ved</Lapp>}
                    {beat === 2 && <Lapp pos={[MOLLE.x + 2.7, 4.8, MOLLE.z]}>Vannhjul</Lapp>}
                    {beat === 4 && (
                        <>
                            <Lapp pos={[-40, 9, -40]} tone="gronn">
                                Trær: ved
                            </Lapp>
                            <Lapp pos={[MOLLE.x + 6, 3.5, MOLLE.z + 8]}>Vann: bekken</Lapp>
                            <Lapp pos={[-16, 3, 16]}>Muskler: hest og folk</Lapp>
                        </>
                    )}
                </>
            )}

            {modus === 'skog' && (
                <>
                    {beat >= 1 && <Kullmile playing={playing} />}
                    {beat >= 2 && <Jernverk kullhaug={false} />}
                    {beat === 1 && (
                        <Lapp pos={[MILE.x, 4.2, MILE.z + 2]}>Tre brennes til trekull</Lapp>
                    )}
                    {beat === 2 && <Lapp pos={[JERNVERK.x + 4, 5.5, JERNVERK.z]}>Jernverk</Lapp>}
                    {beat === 3 && (
                        <Lapp pos={[-36, 4, -26]} tone="rod">
                            Ikke mer skog: ikke mer jern
                        </Lapp>
                    )}
                </>
            )}

            {modus === 'fabrikk' && (
                <>
                    <Fabrikk pos={FABRIKK_ELV} vannhjul playing={playing} />
                    {beat >= 1 &&
                        NYE_FABRIKKER.map((p, i) => (
                            <Fabrikk key={i} pos={p} playing={playing} royk />
                        ))}
                    {beat >= 2 && <Jernverk kullhaug />}
                    {beat === 0 && (
                        <Lapp pos={[FABRIKK_ELV.x - 4.3, 5.2, FABRIKK_ELV.z + 2]}>Vannhjul</Lapp>
                    )}
                    {beat === 1 && (
                        <Lapp pos={[NYE_FABRIKKER[0].x, 3, NYE_FABRIKKER[0].z + 5]}>
                            Dampmaskin: trenger ingen elv
                        </Lapp>
                    )}
                    {beat === 2 && (
                        <>
                            <Lapp pos={[JERNVERK.x - 3, 2.6, JERNVERK.z + 3.4]}>Steinkull</Lapp>
                            <Lapp pos={[JERNVERK.x + 2.6, 1.5, JERNVERK.z + 2.6]} tone="gronn">
                                Godt jern
                            </Lapp>
                        </>
                    )}
                    {beat === 3 && (
                        <Lapp pos={[-40, 9, -40]} tone="gronn">
                            Skogen er ikke grensen
                        </Lapp>
                    )}
                </>
            )}

            {modus === 'skifte' && (
                <>
                    <Kraftverk royk={kraftRoyk} playing={playing} />
                    {VINDMOLLER.map((p, i) => (
                        <Vindmolle key={i} pos={p} playing={playing} i={i} />
                    ))}
                    <Solceller />
                    <Byen antall={beat >= 2 ? 24 : 8} />
                    {beat === 0 && (
                        <>
                            <Lapp pos={[-28, 16, 34]} tone="gronn">
                                Vind
                            </Lapp>
                            <Lapp pos={[7, 4, 34]} tone="gronn">
                                Sol
                            </Lapp>
                            <Lapp pos={[16, 2.5, 18]} tone="gronn">
                                Vann
                            </Lapp>
                            <Lapp pos={[KRAFTVERK.x, 9.5, KRAFTVERK.z + 5]}>Kull</Lapp>
                        </>
                    )}
                    {beat === 2 && <Lapp pos={[36, 5, 26]}>Flere hus, mer strøm</Lapp>}
                    {beat === 3 && (
                        <Lapp pos={[KRAFTVERK.x, 9.5, KRAFTVERK.z + 5]} tone="gronn">
                            Målet: kullverket stenges
                        </Lapp>
                    )}
                    {beat === 4 && (
                        <>
                            <Lapp pos={[KRAFTVERK.x, 9.5, KRAFTVERK.z + 5]} tone="rod">
                                Kullverket går fortsatt
                            </Lapp>
                            <Lapp pos={[-28, 17, 34]} tone="gronn">
                                Ny energi i tillegg
                            </Lapp>
                        </>
                    )}
                </>
            )}
        </>
    );
}

export function EnergiLandskap({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? '1800';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [20, 14, 40], far: 800 }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                {overskrift && (
                    <motion.div
                        key={overskrift}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none"
                    >
                        <div className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl whitespace-nowrap">
                            {overskrift}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
