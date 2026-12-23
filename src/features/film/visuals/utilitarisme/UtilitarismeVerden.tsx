import { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * 3D-scenene i filmen om utilitarisme.
 * «tjern»: Singers tankeeksperiment, barnet i vannet og klærne som blir ødelagt.
 * «panoptikon»: Benthams runde fengsel med vokteren i midten.
 * «omelas»: den lykkelige byen og barnet i kjelleren under den.
 * «maskin»: Nozicks opplevelsesmaskin, en tank med en drøm over seg.
 */

type Modus = 'tjern' | 'panoptikon' | 'omelas' | 'maskin';

/** Kameraets mål for hver beat. `t` er sekunder siden beaten startet. */
function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'tjern') {
        switch (beat) {
            case 0:
                return { pos: v(15 - rolig(t) * 0.25, 8, 21), se: v(0, 0.4, 3) };
            case 1:
                return { pos: v(8, 4, 11), se: v(0.6, 0.4, 1.5) };
            case 2:
                return { pos: v(9, 3.2, 15), se: v(3, 0.9, 7) };
            default:
                return { pos: v(-4 + rolig(t) * 0.15, 3.4, 16), se: v(2.5, 1, 7) };
        }
    }
    if (modus === 'panoptikon') {
        switch (beat) {
            case 0: {
                const a = 0.6 + t * 0.04;
                return { pos: v(Math.sin(a) * 26, 12, Math.cos(a) * 26), se: v(0, 2, 0) };
            }
            case 1:
                return { pos: v(0.5, 30, 9), se: v(0, 0, 0) };
            case 2:
                return { pos: v(0, 2.2, 8.6), se: v(0, 3.4, 0) };
            case 3:
                return { pos: v(14, 18, 14), se: v(0, 1, 0) };
            default: {
                const a = 2.2 + rolig(t) * 0.05;
                return { pos: v(Math.sin(a) * 22, 9, Math.cos(a) * 22), se: v(0, 3, 0) };
            }
        }
    }
    if (modus === 'omelas') {
        switch (beat) {
            case 0:
                return { pos: v(30 - rolig(t) * 0.3, 14, 34), se: v(0, 3, 0) };
            case 1:
                return { pos: v(9, 5, 14), se: v(0, 1.5, 0) };
            case 2:
                return { pos: v(5, -1, 9), se: v(0, -4.4, 0) };
            case 3:
                return { pos: v(16, 4, 22), se: v(0, -1, 0) };
            case 4:
                return { pos: v(-14, 6, 22), se: v(0, -0.5, 0) };
            default:
                return { pos: v(8, 9, 26), se: v(0, -0.5, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(9, 6, 12), se: v(0, 1, 0) };
        case 1:
            return { pos: v(7, 4.2, 10.5), se: v(1.6, 1, -0.4) };
        case 2:
            return { pos: v(0.5, 4.5, 11), se: v(0, 3, 0) };
        case 3:
            return { pos: v(-5, 3.2, 7), se: v(0, 1.2, 0) };
        default:
            return { pos: v(7, 4, 11), se: v(1.5, 1.4, 0) };
    }
}

/** Menneskefigur av primitiver, føttene i origo. */
function Figur({
    farge,
    bein = '#334155',
    skala = 1,
}: {
    farge: string;
    bein?: string;
    skala?: number;
}) {
    return (
        <group scale={skala}>
            <mesh position={[-0.14, 0.4, 0]}>
                <boxGeometry args={[0.22, 0.8, 0.26]} />
                <meshStandardMaterial color={bein} />
            </mesh>
            <mesh position={[0.14, 0.4, 0]}>
                <boxGeometry args={[0.22, 0.8, 0.26]} />
                <meshStandardMaterial color={bein} />
            </mesh>
            <mesh position={[0, 1.2, 0]}>
                <capsuleGeometry args={[0.3, 0.5, 6, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.92, 0]}>
                <sphereGeometry args={[0.24, 32, 24]} />
                <meshStandardMaterial color="#e0b98a" />
            </mesh>
        </group>
    );
}

function Tre({ x, z, h = 3 }: { x: number; z: number; h?: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, h * 0.25, 0]}>
                <cylinderGeometry args={[0.18, 0.24, h * 0.5, 7]} />
                <meshStandardMaterial color="#5b4030" />
            </mesh>
            <mesh position={[0, h * 0.75, 0]}>
                <sphereGeometry args={[h * 0.35, 16, 12]} />
                <meshStandardMaterial color="#3f7a3a" />
            </mesh>
        </group>
    );
}

/* ------------------------------------------------------------------ tjern */

function Tjern({ beat, playing }: { beat: number; playing: boolean }) {
    const du = useRef<THREE.Group>(null);
    const barn = useRef<THREE.Group>(null);
    const ringer = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    const sist = useRef(-1);
    const beatTid = useRef(0);

    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        tid.current += dt;
        if (sist.current !== beat) {
            sist.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const t = beatTid.current;
        // Du: går langs stien, vasser ut, står på land med barnet.
        if (du.current) {
            if (beat === 0) du.current.position.set(Math.min(-9 + t * 0.7, -2.5), 0, 9.2);
            else if (beat === 1) {
                const f = Math.min(1, t / 3);
                du.current.position.set(THREE.MathUtils.lerp(0.5, 1.2, f), -0.55 * f, THREE.MathUtils.lerp(6.6, 2.4, f));
            } else du.current.position.set(2.2, 0, 7.6);
            du.current.rotation.y = beat === 0 ? Math.PI / 2 : beat === 1 ? Math.PI : 0.4;
        }
        if (barn.current) {
            if (beat <= 1) {
                barn.current.position.set(1.2, -0.95 + Math.sin(tid.current * 2.2) * 0.05, 0.9);
            } else barn.current.position.set(3.1, 0, 7.8);
        }
        ringer.current.forEach((r, i) => {
            if (!r) return;
            const f = (tid.current * 0.5 + i / 3) % 1;
            r.scale.setScalar(0.5 + f * 2.2);
            (r.material as THREE.MeshBasicMaterial).opacity = beat <= 1 ? (1 - f) * 0.7 : 0;
        });
    });

    const gjorme = beat >= 1 ? '#6b4f2a' : '#1e3a8a';
    return (
        <>
            <color attach="background" args={['#cfe3f1']} />
            <fog attach="fog" args={['#cfe3f1', 35, 90]} />
            <hemisphereLight args={['#ffffff', '#6b8f5a', 1.4]} />
            <directionalLight position={[10, 18, 8]} intensity={1.1} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[140, 140]} />
                <meshStandardMaterial color="#8fbf6a" />
            </mesh>
            {/* Gjørmekanten og vannet */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[1.25, 1, 1]}>
                <circleGeometry args={[6.4, 48]} />
                <meshStandardMaterial color="#7a5a35" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} scale={[1.25, 1, 1]}>
                <circleGeometry args={[5.6, 48]} />
                <meshStandardMaterial color="#3d7fb0" emissive="#1d4f7a" emissiveIntensity={0.35} />
            </mesh>
            {/* Stien */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 9.2]}>
                <planeGeometry args={[60, 2]} />
                <meshStandardMaterial color="#d9c49a" />
            </mesh>
            {[
                [-12, -4],
                [-9, -8],
                [10, -6],
                [13, -1],
                [-14, 3],
                [15, 4],
                [6, -10],
            ].map(([x, z]) => (
                <Tre key={`${x}${z}`} x={x} z={z} h={3.5} />
            ))}
            {/* Bølgeringene rundt barnet */}
            <group position={[1.2, 0.08, 0.9]}>
                {[0, 1, 2].map((i) => (
                    <mesh
                        key={i}
                        rotation={[-Math.PI / 2, 0, 0]}
                        ref={(m) => {
                            ringer.current[i] = m;
                        }}
                    >
                        <ringGeometry args={[0.55, 0.68, 32]} />
                        <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
                    </mesh>
                ))}
            </group>
            <group ref={barn} position={[1.2, -0.95, 0.9]}>
                <Figur farge="#f97316" bein="#475569" skala={0.62} />
                {beat <= 1 && (
                    <>
                        <mesh position={[-0.32, 1.45, 0]} rotation={[0, 0, 0.5]}>
                            <capsuleGeometry args={[0.07, 0.42, 4, 8]} />
                            <meshStandardMaterial color="#e0b98a" />
                        </mesh>
                        <mesh position={[0.32, 1.45, 0]} rotation={[0, 0, -0.5]}>
                            <capsuleGeometry args={[0.07, 0.42, 4, 8]} />
                            <meshStandardMaterial color="#e0b98a" />
                        </mesh>
                    </>
                )}
            </group>
            <group ref={du} position={[-9, 0, 9.2]}>
                <Figur farge="#2563eb" bein={gjorme} />
            </group>
        </>
    );
}

/* ------------------------------------------------------------- panoptikon */

const CELLER = 16;
const ETASJER = 2;
const R_INN = 6.5;
const R_UT = 9.5;

function Panoptikon({ beat, playing }: { beat: number; playing: boolean }) {
    const vegger = useRef<THREE.InstancedMesh>(null);
    const kropper = useRef<THREE.InstancedMesh>(null);
    const hoder = useRef<THREE.InstancedMesh>(null);
    const vinduer = useRef<THREE.MeshStandardMaterial>(null);
    const tid = useRef(0);

    useEffect(() => {
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const s = new THREE.Vector3(1, 1, 1);
        for (let e = 0; e < ETASJER; e++) {
            for (let i = 0; i < CELLER; i++) {
                const a = ((i + 0.5) / CELLER) * Math.PI * 2;
                const idx = e * CELLER + i;
                // Skilleveggen mellom to celler
                q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a);
                m.compose(
                    new THREE.Vector3(Math.cos(a) * ((R_INN + R_UT) / 2), 1.5 + e * 3, Math.sin(a) * ((R_INN + R_UT) / 2)),
                    q,
                    s
                );
                vegger.current?.setMatrixAt(idx, m);
                // Fangen midt i cellen, vendt mot tårnet
                const b = (i / CELLER) * Math.PI * 2;
                const r = R_INN + 1.1;
                q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -b);
                m.compose(new THREE.Vector3(Math.cos(b) * r, 0.75 + e * 3, Math.sin(b) * r), q, s);
                kropper.current?.setMatrixAt(idx, m);
                m.compose(new THREE.Vector3(Math.cos(b) * r, 1.6 + e * 3, Math.sin(b) * r), q, s);
                hoder.current?.setMatrixAt(idx, m);
            }
        }
        [vegger, kropper, hoder].forEach((r) => {
            if (r.current) r.current.instanceMatrix.needsUpdate = true;
        });
    }, []);

    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        tid.current += dt;
        if (vinduer.current) {
            const rod = beat >= 4;
            vinduer.current.color.set(rod ? '#7f1d1d' : '#111827');
            vinduer.current.emissive.set(rod ? '#dc2626' : '#000000');
            vinduer.current.emissiveIntensity = rod ? 0.6 + Math.sin(tid.current * 2) * 0.2 : 0;
        }
    });

    const siktlinjer = useMemo(() => {
        const p: [number, number, number][] = [];
        for (let e = 0; e < ETASJER; e++)
            for (let i = 0; i < CELLER; i++) {
                const b = (i / CELLER) * Math.PI * 2;
                p.push([0, 5.2, 0], [Math.cos(b) * (R_INN + 1.1), 1.5 + e * 3, Math.sin(b) * (R_INN + 1.1)]);
            }
        return p;
    }, []);

    return (
        <>
            <color attach="background" args={['#dfe5ec']} />
            <fog attach="fog" args={['#dfe5ec', 40, 110]} />
            <hemisphereLight args={['#ffffff', '#9ca3af', 1.5]} />
            <directionalLight position={[12, 25, 10]} intensity={0.9} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[160, 160]} />
                <meshStandardMaterial color="#c9c2b2" />
            </mesh>
            {/* Ytterveggen */}
            <mesh position={[0, 3, 0]}>
                <cylinderGeometry args={[R_UT, R_UT, 6, 48, 1, true]} />
                <meshStandardMaterial color="#b8a88a" side={THREE.DoubleSide} />
            </mesh>
            {/* Gulvet i hver etasje: en ring */}
            {[0, 3].map((y) => (
                <mesh key={y} position={[0, y + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[R_INN, R_UT, 48]} />
                    <meshStandardMaterial color="#9c8f78" side={THREE.DoubleSide} />
                </mesh>
            ))}
            {/* Gitter mot gården: tynne stolper på innsiden */}
            <mesh position={[0, 3, 0]}>
                <cylinderGeometry args={[R_INN, R_INN, 6, 48, 1, true]} />
                <meshStandardMaterial color="#475569" wireframe />
            </mesh>
            <instancedMesh ref={vegger} args={[undefined, undefined, CELLER * ETASJER]} frustumCulled={false}>
                <boxGeometry args={[R_UT - R_INN, 2.9, 0.18]} />
                <meshStandardMaterial color="#a8987a" />
            </instancedMesh>
            <instancedMesh ref={kropper} args={[undefined, undefined, CELLER * ETASJER]} frustumCulled={false}>
                <capsuleGeometry args={[0.28, 0.7, 4, 10]} />
                <meshStandardMaterial color="#e2e8f0" />
            </instancedMesh>
            <instancedMesh ref={hoder} args={[undefined, undefined, CELLER * ETASJER]} frustumCulled={false}>
                <sphereGeometry args={[0.22, 24, 16]} />
                <meshStandardMaterial color="#e0b98a" />
            </instancedMesh>
            {/* Tårnet i midten */}
            <mesh position={[0, 2.5, 0]}>
                <cylinderGeometry args={[1.5, 1.8, 5, 24]} />
                <meshStandardMaterial color="#8b7d66" />
            </mesh>
            <mesh position={[0, 5.4, 0]}>
                <cylinderGeometry args={[1.9, 1.9, 1.3, 24]} />
                <meshStandardMaterial ref={vinduer} color="#111827" />
            </mesh>
            <mesh position={[0, 6.6, 0]}>
                <coneGeometry args={[2.3, 1.4, 24]} />
                <meshStandardMaterial color="#6b5d48" />
            </mesh>
            {beat === 1 && (
                <Line points={siktlinjer} segments color="#f59e0b" lineWidth={2.5} transparent opacity={0.85} />
            )}
        </>
    );
}

/* ----------------------------------------------------------------- omelas */

const HUS: [number, number, number, string][] = [];
{
    const tak = ['#dc2626', '#f59e0b', '#2563eb', '#16a34a', '#db2777', '#7c3aed'];
    let n = 0;
    for (let ring = 0; ring < 2; ring++) {
        const antall = ring === 0 ? 8 : 12;
        const r = ring === 0 ? 7 : 12;
        for (let i = 0; i < antall; i++) {
            const a = (i / antall) * Math.PI * 2 + ring * 0.2;
            HUS.push([Math.cos(a) * r, Math.sin(a) * r, 1.6 + ((i * 7) % 3) * 0.6, tak[n++ % tak.length]]);
        }
    }
}

const FOLK = 26;

function Omelas({ beat, playing }: { beat: number; playing: boolean }) {
    const bakke = useRef<THREE.MeshStandardMaterial>(null);
    const lys = useRef<THREE.PointLight>(null);
    const folk = useRef<THREE.InstancedMesh>(null);
    const tid = useRef(0);
    const forste = useRef(true);
    const farger = useMemo(() => ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316'], []);

    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        tid.current += dt;
        const apen = beat >= 2;
        if (bakke.current) {
            const mal = beat === 2 ? 0.15 : apen ? 0.45 : 1;
            bakke.current.opacity = forste.current ? mal : damp(bakke.current.opacity, mal, 2.5, dt);
            bakke.current.depthWrite = bakke.current.opacity > 0.95;
        }
        if (lys.current) lys.current.intensity = apen ? 3 : 0;
        // Folk på torget som danser i ring
        if (folk.current) {
            const m = new THREE.Matrix4();
            for (let i = 0; i < FOLK; i++) {
                const a = (i / FOLK) * Math.PI * 2 + tid.current * 0.25;
                const r = 3.3 + (i % 2) * 0.9;
                const hopp = Math.abs(Math.sin(tid.current * 3 + i)) * 0.15;
                m.makeTranslation(Math.cos(a) * r, 0.55 + hopp, Math.sin(a) * r);
                folk.current.setMatrixAt(i, m);
            }
            folk.current.instanceMatrix.needsUpdate = true;
        }
        forste.current = false;
    });

    useEffect(() => {
        if (!folk.current) return;
        const c = new THREE.Color();
        for (let i = 0; i < FOLK; i++) folk.current.setColorAt(i, c.set(farger[i % farger.length]));
        if (folk.current.instanceColor) folk.current.instanceColor.needsUpdate = true;
    }, [farger]);

    return (
        <>
            <color attach="background" args={[beat === 2 ? '#2b2621' : '#bfe0f5']} />
            <fog attach="fog" args={[beat === 2 ? '#2b2621' : '#d6ecf7', 45, 120]} />
            <hemisphereLight args={['#ffffff', '#a3b18a', 1.5]} />
            <directionalLight position={[14, 22, 12]} intensity={1.1} color="#fff7e0" />
            {/* Sola */}
            <mesh position={[-30, 26, -50]}>
                <sphereGeometry args={[4, 24, 16]} />
                <meshBasicMaterial color="#fde68a" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[160, 160]} />
                <meshStandardMaterial ref={bakke} color="#a7c77a" transparent opacity={1} />
            </mesh>
            {/* Torget */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
                <circleGeometry args={[5, 40]} />
                <meshStandardMaterial color="#f1e2c0" />
            </mesh>
            {HUS.map(([x, z, h, farge], i) => (
                <group key={i} position={[x, 0, z]} rotation={[0, -Math.atan2(z, x), 0]}>
                    <mesh position={[0, h / 2, 0]}>
                        <boxGeometry args={[2, h, 2]} />
                        <meshStandardMaterial color="#fbf3e4" />
                    </mesh>
                    <mesh position={[0, h + 0.55, 0]} rotation={[0, Math.PI / 4, 0]}>
                        <coneGeometry args={[1.6, 1.1, 4]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                </group>
            ))}
            {/* Tårn med flagg */}
            {[
                [-9, -9],
                [9, -9],
                [0, 15],
            ].map(([x, z], i) => (
                <group key={i} position={[x, 0, z]}>
                    <mesh position={[0, 3.5, 0]}>
                        <cylinderGeometry args={[0.9, 1, 7, 16]} />
                        <meshStandardMaterial color="#fff7ed" />
                    </mesh>
                    <mesh position={[0, 7.7, 0]}>
                        <coneGeometry args={[1.2, 1.6, 16]} />
                        <meshStandardMaterial color="#2563eb" />
                    </mesh>
                    <mesh position={[0, 9.3, 0]}>
                        <cylinderGeometry args={[0.05, 0.05, 1.8, 6]} />
                        <meshStandardMaterial color="#64748b" />
                    </mesh>
                    <mesh position={[0.45, 9.8, 0]}>
                        <planeGeometry args={[0.9, 0.5]} />
                        <meshStandardMaterial color="#f43f5e" side={THREE.DoubleSide} />
                    </mesh>
                </group>
            ))}
            <instancedMesh ref={folk} args={[undefined, undefined, FOLK]} frustumCulled={false}>
                <capsuleGeometry args={[0.22, 0.6, 4, 10]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            {/* Kjelleren dypt under torget */}
            <group position={[0, -5, 0]}>
                <mesh>
                    <boxGeometry args={[4, 2.6, 3.2]} />
                    <meshStandardMaterial color="#4b4036" side={THREE.BackSide} />
                </mesh>
                <pointLight ref={lys} position={[0.8, 0.8, 0.6]} color="#c9b48a" intensity={0} distance={6} />
                {/* Barnet sitter alene i hjørnet */}
                <group position={[-0.8, -1.3, -0.6]}>
                    <mesh position={[0, 0.35, 0]}>
                        <capsuleGeometry args={[0.2, 0.3, 4, 10]} />
                        <meshStandardMaterial color="#78716c" />
                    </mesh>
                    <mesh position={[0, 0.85, 0.05]}>
                        <sphereGeometry args={[0.17, 32, 24]} />
                        <meshStandardMaterial color="#d6b48a" />
                    </mesh>
                </group>
            </group>
            {/* Lykken hviler på barnet: en stripe fra kjelleren opp til torget */}
            {beat >= 3 && (
                <Line
                    points={[
                        [-0.8, -5.6, -0.6],
                        [0, 0.1, 0],
                    ]}
                    color="#f59e0b"
                    lineWidth={4}
                    dashed
                    dashSize={0.4}
                    gapSize={0.3}
                />
            )}
        </>
    );
}

/* ----------------------------------------------------------------- maskin */

function Maskin({ beat, playing }: { beat: number; playing: boolean }) {
    const drom = useRef<THREE.Group>(null);
    const dromMat = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const skjerm = useRef<THREE.MeshStandardMaterial>(null);
    const tank = useRef<THREE.MeshStandardMaterial>(null);
    const tid = useRef(0);
    const forste = useRef(true);

    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        tid.current += dt;
        const pa = beat >= 1 && beat <= 3;
        const dromSynlig = beat === 2 || beat === 3;
        dromMat.current.forEach((m) => {
            if (!m) return;
            const mal = dromSynlig ? 0.75 : 0;
            m.opacity = forste.current ? mal : damp(m.opacity, mal, 3, dt);
        });
        if (drom.current) {
            drom.current.visible = dromMat.current[0] ? dromMat.current[0].opacity > 0.02 : false;
            drom.current.rotation.y = Math.sin(tid.current * 0.4) * 0.3;
        }
        if (skjerm.current) skjerm.current.emissiveIntensity = pa ? 1.2 : 0.1;
        if (tank.current) tank.current.emissiveIntensity = pa ? 0.55 : 0.05;
        forste.current = false;
    });

    const iTanken = beat >= 2 && beat <= 3;
    const dromFarge = '#22d3ee';
    return (
        <>
            <color attach="background" args={['#e8edf3']} />
            <fog attach="fog" args={['#e8edf3', 25, 70]} />
            <hemisphereLight args={['#ffffff', '#b6bfcb', 1.5]} />
            <directionalLight position={[8, 14, 10]} intensity={0.9} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[80, 80]} />
                <meshStandardMaterial color="#d2d8e0" />
            </mesh>
            {/* Bakveggen */}
            <mesh position={[0, 5, -6]}>
                <planeGeometry args={[40, 10]} />
                <meshStandardMaterial color="#f1f5f9" />
            </mesh>
            {/* Sokkelen og tanken */}
            <mesh position={[0, 0.4, 0]}>
                <boxGeometry args={[4.6, 0.8, 1.8]} />
                <meshStandardMaterial color="#64748b" />
            </mesh>
            <mesh position={[0, 1.55, 0]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.85, 3, 8, 24]} />
                <meshStandardMaterial
                    ref={tank}
                    color="#a5f3fc"
                    emissive="#06b6d4"
                    emissiveIntensity={0.05}
                    transparent
                    opacity={0.45}
                    depthWrite={false}
                />
            </mesh>
            {/* Personen i tanken, eller ute på gulvet når hen har sagt nei */}
            {iTanken && (
                <group position={[-1.6, 1.4, 0]} rotation={[0, 0, -Math.PI / 2]}>
                    <Figur farge="#e2e8f0" bein="#cbd5e1" skala={0.85} />
                </group>
            )}
            {beat >= 4 && (
                <group position={[3.2, 0, 1.6]} rotation={[0, -0.6, 0]}>
                    <Figur farge="#2563eb" />
                </group>
            )}
            {/* Ledninger til styrepulten */}
            <Line
                points={[
                    [2.3, 1.6, 0],
                    [3.4, 2.4, -0.6],
                    [4.6, 1.4, -1.4],
                ]}
                color="#334155"
                lineWidth={3}
            />
            <Line
                points={[
                    [2.2, 1.2, 0.3],
                    [3.6, 0.6, -0.3],
                    [4.6, 1.1, -1.4],
                ]}
                color="#334155"
                lineWidth={3}
            />
            <mesh position={[5.2, 0.9, -1.6]}>
                <boxGeometry args={[1.4, 1.8, 1]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[5.2, 1.4, -1.09]}>
                <planeGeometry args={[1.1, 0.6]} />
                <meshStandardMaterial ref={skjerm} color="#0e7490" emissive="#22d3ee" emissiveIntensity={0.1} />
            </mesh>
            {/* Drømmen over tanken: en pall med en mester øverst */}
            <group ref={drom} position={[0, 3.4, 0]}>
                {(
                    [
                        [-0.9, 0.3, 0.6],
                        [0, 0.5, 1],
                        [0.9, 0.2, 0.4],
                    ] as [number, number, number][]
                ).map(([x, y, h], i) => (
                    <mesh key={i} position={[x, y, 0]}>
                        <boxGeometry args={[0.85, h, 0.8]} />
                        <meshStandardMaterial
                            ref={(m) => {
                                dromMat.current[i] = m;
                            }}
                            color={dromFarge}
                            emissive={dromFarge}
                            emissiveIntensity={0.6}
                            transparent
                            opacity={0}
                            depthWrite={false}
                        />
                    </mesh>
                ))}
                <group position={[0, 1, 0]} scale={0.55}>
                    <mesh position={[0, 1.2, 0]}>
                        <capsuleGeometry args={[0.3, 0.9, 6, 16]} />
                        <meshStandardMaterial
                            ref={(m) => {
                                dromMat.current[3] = m;
                            }}
                            color="#fbbf24"
                            emissive="#f59e0b"
                            emissiveIntensity={0.6}
                            transparent
                            opacity={0}
                            depthWrite={false}
                        />
                    </mesh>
                    <mesh position={[0, 2.2, 0]}>
                        <sphereGeometry args={[0.26, 32, 24]} />
                        <meshStandardMaterial
                            ref={(m) => {
                                dromMat.current[4] = m;
                            }}
                            color="#fbbf24"
                            emissive="#f59e0b"
                            emissiveIntensity={0.6}
                            transparent
                            opacity={0}
                            depthWrite={false}
                        />
                    </mesh>
                    {/* Armene i været */}
                    <mesh position={[0, 2.25, 0]} rotation={[0, 0, 0]}>
                        <boxGeometry args={[1.5, 0.12, 0.12]} />
                        <meshStandardMaterial
                            ref={(m) => {
                                dromMat.current[5] = m;
                            }}
                            color="#fbbf24"
                            emissive="#f59e0b"
                            emissiveIntensity={0.6}
                            transparent
                            opacity={0}
                            depthWrite={false}
                        />
                    </mesh>
                </group>
            </group>
        </>
    );
}

/* -------------------------------------------------------------- felles */

function Kamera({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const forste = useRef(true);
    const sist = useRef(beat);
    const beatTid = useRef(0);
    const se = useRef(new THREE.Vector3());
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (sist.current !== beat) {
            sist.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const k = kameraFor(modus, beat, beatTid.current);
        const f = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        camera.position.lerp(k.pos, f);
        se.current.lerp(k.se, f);
        camera.lookAt(se.current);
        forste.current = false;
    });
    return null;
}

interface Merke {
    id: string;
    tekst: string;
    tone?: 'lys' | 'rod' | 'bla' | 'gull';
}

function merkerFor(modus: Modus, beat: number): Merke[] {
    const tabell: Record<Modus, Merke[][]> = {
        tjern: [
            [{ id: 't0', tekst: 'Et barn i vannet', tone: 'rod' }],
            [{ id: 't1', tekst: 'Du vasser ut. Klærne blir ødelagt av gjørme.' }],
            [{ id: 't2', tekst: 'Ville du reddet barnet? Selvfølgelig.', tone: 'bla' }],
            [
                { id: 't3', tekst: 'Et menneskeliv er mer verdt enn ting vi eier' },
                { id: 't3b', tekst: 'Peter Singers eksempel', tone: 'bla' },
            ],
        ],
        panoptikon: [
            [{ id: 'p0', tekst: 'Bentham ville endre hvordan vi bygger fengsler, skoler og fabrikker' }],
            [{ id: 'p1', tekst: 'Panoptikon: vokteren ser alle fangene fra ett punkt', tone: 'gull' }],
            [{ id: 'p2', tekst: 'Fangen: Blir jeg sett akkurat nå?' }],
            [{ id: 'p3', tekst: 'Bentham: mest mulig orden, minst mulig makt', tone: 'bla' }],
            [{ id: 'p4', tekst: 'Senere: en advarsel mot overvåkningssamfunnet', tone: 'rod' }],
        ],
        omelas: [
            [{ id: 'o0', tekst: 'Omelas, en novelle av Ursula K. Le Guin fra 1973' }],
            [{ id: 'o1', tekst: 'Ingen krig, ingen sult, ingen sykdom', tone: 'bla' }],
            [{ id: 'o2', tekst: 'Dypt nede: et barn alene i en mørk kjeller', tone: 'rod' }],
            [{ id: 'o3', tekst: 'Slippes barnet fri, forsvinner lykken i byen', tone: 'gull' }],
            [{ id: 'o4', tekst: 'Lykke bygd på at noen andre lider?' }],
            [
                { id: 'o5a', tekst: 'En streng utilitarist: kanskje ja', tone: 'bla' },
                { id: 'o5b', tekst: 'De fleste: Det er urettferdig', tone: 'rod' },
            ],
        ],
        maskin: [
            [{ id: 'm0', tekst: 'Robert Nozick, 1974: et tankeeksperiment' }],
            [{ id: 'm1', tekst: 'En maskin som gir deg hvilken som helst opplevelse', tone: 'bla' }],
            [{ id: 'm2', tekst: 'Drømmen: olympisk mester. Du tror den er ekte.', tone: 'gull' }],
            [
                { id: 'm3a', tekst: 'Koble deg til for alltid?' },
                { id: 'm3b', tekst: 'De fleste svarer nei', tone: 'rod' },
            ],
            [{ id: 'm4', tekst: 'Nozick: Vi vil gjøre ting på ekte', tone: 'bla' }],
        ],
    };
    const liste = tabell[modus];
    return liste[Math.min(beat, liste.length - 1)];
}

const TONE = {
    lys: 'bg-white/90 text-slate-900',
    rod: 'bg-red-700/90 text-white',
    bla: 'bg-blue-700/90 text-white',
    gull: 'bg-amber-500/95 text-slate-900',
} as const;

export function UtilitarismeVerden({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'tjern';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const merker = merkerFor(modus, beat);
    return (
        <div className="absolute inset-0">
            <Canvas
                key={modus}
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 220, position: [15, 8, 21] }}
                gl={{ antialias: true }}
            >
                <Kamera modus={modus} beat={beat} playing={playing} />
                {modus === 'tjern' && <Tjern beat={beat} playing={playing} />}
                {modus === 'panoptikon' && <Panoptikon beat={beat} playing={playing} />}
                {modus === 'omelas' && <Omelas beat={beat} playing={playing} />}
                {modus === 'maskin' && <Maskin beat={beat} playing={playing} />}
            </Canvas>
            <div className="absolute top-[6%] left-0 right-0 flex flex-col items-center gap-3 pointer-events-none">
                <AnimatePresence mode="popLayout">
                    {merker.map((m, i) => (
                        <motion.div
                            key={m.id}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: i * 0.6 }}
                            className={`px-5 py-2 rounded-2xl font-display font-bold text-3xl shadow-xl text-center max-w-[90%] ${TONE[m.tone ?? 'lys']}`}
                        >
                            {m.tekst}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
