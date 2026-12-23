import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v } from './felles3d';
import { Brikke, Kort } from './Brikke';
import { rolig } from '../../stil/kamera';

/**
 * Ett landskap rundt 1900: gård, fjell og skog til venstre, by og fabrikk til høyre.
 * «by»: folk flytter til byen, tog, fabrikker og lys, mengden, krigen, forandringene.
 * «jordOgJern»: Rolf Jacobsens første diktsamling, landskap mot industri.
 * «gravemaskin»: gravemaskiner med ansikt som eter seg inn i skogen, så natt (Nattåpent).
 */

type Modus = 'by' | 'jordOgJern' | 'gravemaskin';

const VEI_Z = 6;
const SPOR_Z = 13;
const GRAVER_Z = [-11, -18];

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'by') {
            switch (beat) {
                case 0:
                    return { pos: v(-34 + rolig(t) * 0.3, 20, 36), se: v(-8, 0, 2) };
                case 1:
                    return { pos: v(34, 15, 38), se: v(10, 3, 0) };
                case 2:
                    return { pos: v(5, 4.2, 21), se: v(13, 1.6, 4) };
                case 3:
                    return { pos: v(0, 26, 46), se: v(4, 0, -2) };
                default:
                    return { pos: v(-14 + rolig(t) * 0.25, 13, 34), se: v(10, 3, -2) };
            }
        }
        if (modus === 'jordOgJern') {
            switch (beat) {
                case 1:
                    return { pos: v(32, 9, 30), se: v(16, 3, -8) };
                case 3:
                    return { pos: v(-2, 14, 36), se: v(0, 2, 4) };
                default:
                    return { pos: v(0, 30, 54), se: v(-2, 1, -8) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(-2, 12, 14), se: v(-20, 1, -14) };
            case 1:
                return { pos: v(-18.5, 3.4, -3.5), se: v(-12, 1.8, -11) };
            case 2:
                return { pos: v(-4, 9, 7), se: v(-19, 1, -14) };
            case 3:
                return { pos: v(-6, 19, 12), se: v(-21, 0, -15) };
            default:
                return { pos: v(2, 10, 16), se: v(-14, 3, -12) };
        }
    };
}

/** Hvor langt gravemaskinene har spist seg inn i skogen (x-koordinat for fronten). */
function frontFor(modus: Modus, beat: number) {
    if (modus !== 'gravemaskin') return -12;
    if (beat <= 1) return -12.5;
    if (beat === 2) return -17;
    return -22;
}

/* ---------- Faste ting i landskapet ---------- */

interface Bygg {
    x: number;
    z: number;
    b: number;
    d: number;
    h: number;
    farge: string;
}

const BYGG: Bygg[] = (() => {
    const farger = ['#d8c3a5', '#b9785a', '#e7dcc6', '#a8604a', '#cdb89a', '#9d8a76'];
    const ut: Bygg[] = [];
    let n = 0;
    for (let x = 6; x <= 30; x += 3.8) {
        for (let z = -14; z <= 8; z += 3.8) {
            n++;
            // Plassen der folk samles
            if (x > 7 && x < 18 && z > -1 && z < 10) continue;
            // Fabrikktomta
            if (x > 16 && z < -10) continue;
            ut.push({
                x,
                z,
                b: 2.8,
                d: 2.8,
                h: 3 + frø(n) * 7,
                farge: farger[Math.floor(frø(n + 50) * farger.length)],
            });
        }
    }
    return ut;
})();

const TRAER: [number, number, number][] = (() => {
    const ut: [number, number, number][] = [];
    for (let i = 0; i < 130; i++) {
        const x = -40 + frø(i * 3 + 1) * 27;
        const z = -26 + frø(i * 3 + 2) * 19;
        // Lysning sør i skogen, så kameraet ser gravemaskinen forfra uten et tre i veien
        if (x > -21 && z > -10) continue;
        ut.push([x, z, 0.8 + frø(i * 3 + 3) * 0.5]);
    }
    return ut;
})();

const MENGDE: [number, number, string][] = (() => {
    const farger = ['#334155', '#1f2937', '#78350f', '#475569', '#7f1d1d', '#1e3a8a'];
    const ut: [number, number, string][] = [];
    for (let i = 0; i < 150; i++) {
        ut.push([
            8.5 + frø(i * 7 + 4) * 9,
            -0.5 + frø(i * 7 + 5) * 10,
            farger[Math.floor(frø(i * 7 + 6) * farger.length)],
        ]);
    }
    return ut;
})();

function Bakke() {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-35, 0, -5]}>
                <planeGeometry args={[70, 110]} />
                <meshStandardMaterial color="#9cc27a" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[35, 0, -5]}>
                <planeGeometry args={[70, 110]} />
                <meshStandardMaterial color="#cbc4b2" />
            </mesh>
            {/* Veien fra gården til byen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9, 0.03, VEI_Z]}>
                <planeGeometry args={[32, 1.8]} />
                <meshStandardMaterial color="#b49b74" />
            </mesh>
            {/* Jernbanen tvers over hele landskapet */}
            <mesh position={[0, 0.1, SPOR_Z]}>
                <boxGeometry args={[130, 0.2, 1.6]} />
                <meshStandardMaterial color="#6b6257" />
            </mesh>
            {[-0.45, 0.45].map((dz) => (
                <mesh key={dz} position={[0, 0.25, SPOR_Z + dz]}>
                    <boxGeometry args={[130, 0.12, 0.12]} />
                    <meshStandardMaterial color="#2b2b2b" />
                </mesh>
            ))}
            {/* Åkrer og vann */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-31, 0.04, 9]}>
                <planeGeometry args={[8, 5]} />
                <meshStandardMaterial color="#e6c65c" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-22, 0.04, 9.5]}>
                <planeGeometry args={[6, 4]} />
                <meshStandardMaterial color="#7fae58" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7, 0.05, -4]}>
                <circleGeometry args={[4.5, 32]} />
                <meshStandardMaterial color="#4f8fc0" emissive="#1e4d75" emissiveIntensity={0.3} />
            </mesh>
        </group>
    );
}

function Fjell() {
    const fjell: [number, number, number, number][] = [
        [-60, -40, 13, 15],
        [-46, -44, 12, 17],
        [-32, -40, 11, 13],
        [-18, -46, 13, 15],
        [-4, -48, 10, 11],
    ];
    return (
        <group>
            {fjell.map(([x, z, r, h], i) => (
                <group key={i} position={[x, 0, z]}>
                    <mesh position={[0, h / 2, 0]}>
                        <coneGeometry args={[r, h, 28]} />
                        <meshStandardMaterial color="#7c8c84" />
                    </mesh>
                    <mesh position={[0, h - h * 0.14, 0]}>
                        <coneGeometry args={[r * 0.29, h * 0.29, 28]} />
                        <meshStandardMaterial color="#f8fafc" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function Gard() {
    return (
        <group position={[-27, 0, 2]}>
            <mesh position={[0, 1.3, 0]}>
                <boxGeometry args={[4.2, 2.6, 3]} />
                <meshStandardMaterial color="#a8322b" />
            </mesh>
            <mesh position={[0, 3.3, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[3.2, 1.6, 4]} />
                <meshStandardMaterial color="#3f3a36" />
            </mesh>
            <mesh position={[5.5, 1.1, -1]}>
                <boxGeometry args={[3, 2.2, 2.4]} />
                <meshStandardMaterial color="#f5f0e6" />
            </mesh>
            <mesh position={[5.5, 2.8, -1]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[2.4, 1.3, 4]} />
                <meshStandardMaterial color="#3f3a36" />
            </mesh>
        </group>
    );
}

/** Byggene i byen, og vinduene som én instans-mesh som tennes. */
function By({ lys }: { lys: number }) {
    const vinduRef = useRef<THREE.InstancedMesh>(null);
    const matRef = useRef<THREE.MeshStandardMaterial>(null);
    const vinduer = useMemo(() => {
        const ut: [number, number, number][] = [];
        BYGG.forEach((b) => {
            const etasjer = Math.floor(b.h / 1.6);
            for (let e = 0; e < etasjer; e++) {
                for (const dx of [-0.7, 0.7]) {
                    ut.push([b.x + dx, 1 + e * 1.6, b.z + b.d / 2 + 0.02]);
                }
            }
        });
        return ut;
    }, []);
    useLayoutEffect(() => {
        const m = vinduRef.current;
        if (!m) return;
        const o = new THREE.Object3D();
        vinduer.forEach((p, i) => {
            o.position.set(p[0], p[1], p[2]);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
    }, [vinduer]);
    useFrame((_, rawDt) => {
        const mat = matRef.current;
        if (!mat) return;
        mat.emissiveIntensity = damp(mat.emissiveIntensity, lys, 2, Math.min(rawDt, 0.05));
    });
    return (
        <group>
            {BYGG.map((b, i) => (
                <mesh key={i} position={[b.x, b.h / 2, b.z]}>
                    <boxGeometry args={[b.b, b.h, b.d]} />
                    <meshStandardMaterial color={b.farge} />
                </mesh>
            ))}
            <instancedMesh
                ref={vinduRef}
                args={[undefined, undefined, vinduer.length]}
                frustumCulled={false}
            >
                <planeGeometry args={[0.55, 0.75]} />
                <meshStandardMaterial
                    ref={matRef}
                    color="#3b4250"
                    emissive="#ffd36b"
                    emissiveIntensity={0}
                />
            </instancedMesh>
        </group>
    );
}

function Fabrikk({ royk, playing }: { royk: boolean; playing: boolean }) {
    const pustRef = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    const piper = [19.5, 22.5, 25.5];
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        pustRef.current.forEach((m, i) => {
            if (!m) return;
            const pipe = Math.floor(i / 5);
            const fase = ((tid.current * 0.7 + (i % 5) * 0.8) % 4) / 4;
            m.position.set(piper[pipe] + fase * 2.5, 11 + fase * 6, -20);
            m.scale.setScalar(0.6 + fase * 1.6);
            m.visible = royk;
        });
    });
    return (
        <group>
            <mesh position={[22.5, 2.5, -20]}>
                <boxGeometry args={[10, 5, 6]} />
                <meshStandardMaterial color="#8b4a3c" />
            </mesh>
            {piper.map((x) => (
                <mesh key={x} position={[x, 7, -20]}>
                    <cylinderGeometry args={[0.55, 0.7, 8, 14]} />
                    <meshStandardMaterial color="#6b3a30" />
                </mesh>
            ))}
            {Array.from({ length: 15 }).map((_, i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        pustRef.current[i] = m;
                    }}
                >
                    <sphereGeometry args={[0.8, 12, 10]} />
                    <meshStandardMaterial color="#9aa0a6" transparent opacity={0.65} />
                </mesh>
            ))}
        </group>
    );
}

/** Tog, bil og fly som går i ring. */
function Trafikk({ vis, fly, playing }: { vis: boolean; fly: boolean; playing: boolean }) {
    const togRef = useRef<THREE.Group>(null);
    const bilRef = useRef<THREE.Group>(null);
    const flyRef = useRef<THREE.Group>(null);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        const t = tid.current;
        if (togRef.current) {
            togRef.current.visible = vis;
            togRef.current.position.x = ((t * 5 + 20) % 110) - 55;
        }
        if (bilRef.current) {
            bilRef.current.visible = vis;
            bilRef.current.position.x = -22 + ((t * 2.6) % 28);
        }
        if (flyRef.current) {
            flyRef.current.visible = vis && fly;
            flyRef.current.position.x = ((t * 4 + 30) % 100) - 50;
        }
    });
    return (
        <group>
            <group ref={togRef} position={[0, 0, SPOR_Z]}>
                <mesh position={[0, 1.1, 0]}>
                    <boxGeometry args={[3.4, 1.6, 1.4]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
                <mesh position={[1.2, 2.3, 0]}>
                    <cylinderGeometry args={[0.25, 0.3, 1, 10]} />
                    <meshStandardMaterial color="#111827" />
                </mesh>
                {[1, 2, 3].map((i) => (
                    <mesh key={i} position={[-i * 3.8, 1.05, 0]}>
                        <boxGeometry args={[3.4, 1.5, 1.4]} />
                        <meshStandardMaterial color={i % 2 ? '#7f1d1d' : '#14532d'} />
                    </mesh>
                ))}
            </group>
            <group ref={bilRef} position={[0, 0, VEI_Z + 0.4]}>
                <mesh position={[0, 0.5, 0]}>
                    <boxGeometry args={[1.6, 0.6, 0.8]} />
                    <meshStandardMaterial color="#0f172a" />
                </mesh>
                <mesh position={[-0.15, 1, 0]}>
                    <boxGeometry args={[0.8, 0.5, 0.75]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
            </group>
            <group ref={flyRef} position={[0, 17, -6]}>
                <mesh>
                    <boxGeometry args={[3, 0.4, 0.4]} />
                    <meshStandardMaterial color="#e5e7eb" />
                </mesh>
                <mesh position={[0.2, 0, 0]}>
                    <boxGeometry args={[0.6, 0.12, 4]} />
                    <meshStandardMaterial color="#e5e7eb" />
                </mesh>
            </group>
        </group>
    );
}

/** Folk som går langs veien fra gården til byen. */
function Vandrere({ vis, playing }: { vis: boolean; playing: boolean }) {
    const refs = useRef<(THREE.Group | null)[]>([]);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        refs.current.forEach((g, i) => {
            if (!g) return;
            g.visible = vis;
            g.position.set(
                -22 + ((tid.current * 1.3 + i * 3.4) % 27),
                0,
                VEI_Z - 0.3 + (i % 2) * 0.6
            );
        });
    });
    return (
        <group>
            {Array.from({ length: 8 }).map((_, i) => (
                <group
                    key={i}
                    ref={(g) => {
                        refs.current[i] = g;
                    }}
                >
                    <mesh position={[0, 0.6, 0]}>
                        <coneGeometry args={[0.35, 1.2, 10]} />
                        <meshStandardMaterial color={i % 3 ? '#7c4a2a' : '#1e3a8a'} />
                    </mesh>
                    <mesh position={[0, 1.4, 0]}>
                        <sphereGeometry args={[0.24, 24, 16]} />
                        <meshStandardMaterial color="#f1c9a5" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function Mengde({ vis }: { vis: boolean }) {
    const kroppRef = useRef<THREE.InstancedMesh>(null);
    const hodeRef = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const k = kroppRef.current;
        const h = hodeRef.current;
        if (!k || !h) return;
        const o = new THREE.Object3D();
        const c = new THREE.Color();
        MENGDE.forEach(([x, z, farge], i) => {
            o.position.set(x, 0.6, z);
            o.updateMatrix();
            k.setMatrixAt(i, o.matrix);
            k.setColorAt(i, c.set(farge));
            o.position.set(x, 1.4, z);
            o.updateMatrix();
            h.setMatrixAt(i, o.matrix);
        });
        k.instanceMatrix.needsUpdate = true;
        h.instanceMatrix.needsUpdate = true;
        if (k.instanceColor) k.instanceColor.needsUpdate = true;
    }, []);
    return (
        <group visible={vis}>
            <instancedMesh
                ref={kroppRef}
                args={[undefined, undefined, MENGDE.length]}
                frustumCulled={false}
            >
                <coneGeometry args={[0.32, 1.2, 10]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh
                ref={hodeRef}
                args={[undefined, undefined, MENGDE.length]}
                frustumCulled={false}
            >
                <sphereGeometry args={[0.22, 16, 12]} />
                <meshStandardMaterial color="#f1c9a5" />
            </instancedMesh>
        </group>
    );
}

/** Skogen. Trærne øst for fronten krymper bort (gravemaskinene har spist dem). */
function Skog({ front }: { front: React.RefObject<number> }) {
    const stammeRef = useRef<THREE.InstancedMesh>(null);
    const kroneRef = useRef<THREE.InstancedMesh>(null);
    const skala = useRef(TRAER.map(() => 1));
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const s = stammeRef.current;
        const k = kroneRef.current;
        if (!s || !k) return;
        const dt = Math.min(rawDt, 0.05);
        const o = new THREE.Object3D();
        TRAER.forEach(([x, z, st], i) => {
            const mal = x > front.current ? 0 : 1;
            skala.current[i] = forste.current ? mal : damp(skala.current[i], mal, 3, dt);
            const sk = Math.max(skala.current[i], 0.0001) * st;
            const stubbe = 0.3 + 0.7 * skala.current[i];
            o.position.set(x, 0.7 * stubbe * st, z);
            o.scale.set(st * 1.3, stubbe * st, st * 1.3);
            o.updateMatrix();
            s.setMatrixAt(i, o.matrix);
            o.scale.set(sk, sk, sk);
            o.position.set(x, 2.6 * sk, z);
            o.updateMatrix();
            k.setMatrixAt(i, o.matrix);
        });
        forste.current = false;
        s.instanceMatrix.needsUpdate = true;
        k.instanceMatrix.needsUpdate = true;
    });
    return (
        <group>
            <Jord front={front} />
            <instancedMesh
                ref={stammeRef}
                args={[undefined, undefined, TRAER.length]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.18, 0.25, 1.4, 8]} />
                <meshStandardMaterial color="#6b4a2f" />
            </instancedMesh>
            <instancedMesh
                ref={kroneRef}
                args={[undefined, undefined, TRAER.length]}
                frustumCulled={false}
            >
                <coneGeometry args={[1.1, 3.2, 10]} />
                <meshStandardMaterial color="#2f6b3a" />
            </instancedMesh>
        </group>
    );
}

/** Brun, oppgravd jord fra skogkanten og vestover til fronten. */
function Jord({ front }: { front: React.RefObject<number> }) {
    const ref = useRef<THREE.Mesh>(null);
    useFrame(() => {
        const m = ref.current;
        if (!m) return;
        const bredde = Math.max(-12.5 - front.current, 0.01);
        m.scale.set(bredde, 1, 1);
        m.position.x = -12.5 - bredde / 2;
        m.visible = bredde > 0.3;
    });
    return (
        <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[-13, 0.05, -16.5]}>
            <planeGeometry args={[1, 19]} />
            <meshStandardMaterial color="#7a5a3a" />
        </mesh>
    );
}

/** Gravemaskin som vender mot vest (inn i skogen). Lyktene er øyne, skuffa er munnen. */
function Gravemaskin({
    z,
    offset,
    front,
    oyne,
    biter,
    playing,
}: {
    z: number;
    offset: number;
    front: React.RefObject<number>;
    oyne: number;
    biter: boolean;
    playing: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const armRef = useRef<THREE.Group>(null);
    const oyeRef = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const tid = useRef(0);
    const [start] = useState<[number, number, number]>([-12 + offset, 0, z]);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        tid.current += dt;
        if (ref.current) ref.current.position.x = front.current + offset;
        if (armRef.current) {
            const mal = biter ? -0.35 + Math.sin(tid.current * 2.2 + offset) * 0.35 : -0.1;
            armRef.current.rotation.z = damp(
                armRef.current.rotation.z,
                mal,
                4,
                Math.max(dt, 0.016)
            );
        }
        oyeRef.current.forEach((m) => {
            if (m) m.emissiveIntensity = damp(m.emissiveIntensity, oyne, 3, Math.max(dt, 0.016));
        });
    });
    return (
        <group ref={ref} position={start}>
            {/* Belter */}
            {[-0.9, 0.9].map((dz) => (
                <mesh key={dz} position={[0, 0.35, dz]}>
                    <boxGeometry args={[3, 0.7, 0.6]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
            ))}
            {/* Kropp og førerhus */}
            <mesh position={[0.3, 1.2, 0]}>
                <boxGeometry args={[2.6, 1, 2]} />
                <meshStandardMaterial color="#eab308" />
            </mesh>
            <mesh position={[-0.4, 2.2, 0]}>
                <boxGeometry args={[1.3, 1.2, 1.5]} />
                <meshStandardMaterial color="#facc15" />
            </mesh>
            {/* Øynene: to lykter foran på førerhuset */}
            {[-0.4, 0.4].map((dz, i) => (
                <mesh key={dz} position={[-1.07, 2.35, dz]}>
                    <sphereGeometry args={[0.2, 24, 16]} />
                    <meshStandardMaterial
                        ref={(m) => {
                            oyeRef.current[i] = m;
                        }}
                        color="#fff7d6"
                        emissive="#fff1a8"
                        emissiveIntensity={0.2}
                    />
                </mesh>
            ))}
            {/* Arm og skuffe med tenner */}
            <group ref={armRef} position={[-0.6, 1.8, 0]}>
                <mesh position={[-1.4, 0.7, 0]} rotation={[0, 0, 0.5]}>
                    <boxGeometry args={[3, 0.35, 0.4]} />
                    <meshStandardMaterial color="#ca8a04" />
                </mesh>
                <mesh position={[-3, 0.2, 0]} rotation={[0, 0, -0.9]}>
                    <boxGeometry args={[2, 0.3, 0.35]} />
                    <meshStandardMaterial color="#ca8a04" />
                </mesh>
                <mesh position={[-3.6, -0.75, 0]}>
                    <boxGeometry args={[0.9, 0.7, 1]} />
                    <meshStandardMaterial color="#57534e" />
                </mesh>
                {[-0.35, 0, 0.35].map((dz) => (
                    <mesh key={dz} position={[-4.1, -1.05, dz]} rotation={[0, 0, Math.PI / 2]}>
                        <coneGeometry args={[0.12, 0.35, 6]} />
                        <meshStandardMaterial color="#e5e7eb" />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

function Lykter({ lys }: { lys: number }) {
    const matRef = useRef<THREE.MeshStandardMaterial>(null);
    useFrame((_, rawDt) => {
        if (matRef.current)
            matRef.current.emissiveIntensity = damp(
                matRef.current.emissiveIntensity,
                lys * 1.4,
                2,
                Math.min(rawDt, 0.05)
            );
    });
    const steder: [number, number][] = [
        [-14, VEI_Z - 1.4],
        [-6, VEI_Z - 1.4],
        [2, VEI_Z - 1.4],
        [8, -1],
        [17, -1],
    ];
    return (
        <group>
            {steder.map(([x, z], i) => (
                <group key={i} position={[x, 0, z]}>
                    <mesh position={[0, 1.6, 0]}>
                        <cylinderGeometry args={[0.07, 0.09, 3.2, 8]} />
                        <meshStandardMaterial color="#1f2937" />
                    </mesh>
                    <mesh position={[0, 3.3, 0]}>
                        <sphereGeometry args={[0.28, 16, 12]} />
                        <meshStandardMaterial
                            ref={i === 0 ? matRef : undefined}
                            color="#fef3c7"
                            emissive="#ffd36b"
                            emissiveIntensity={0}
                        />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function himmelFor(modus: Modus, beat: number) {
    if (modus === 'by' && beat === 3) return '#9b8c88';
    if (modus === 'gravemaskin' && beat >= 4) return '#1d2a4d';
    return '#cfe3f1';
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera(kameraFor(modus), beat, playing);
    const bgRef = useRef<THREE.Color>(null);
    const fogRef = useRef<THREE.Fog>(null);
    const hemiRef = useRef<THREE.HemisphereLight>(null);
    const front = useRef(frontFor(modus, beat));
    const forste = useRef(true);
    const natt = modus === 'gravemaskin' && beat >= 4;
    const krig = modus === 'by' && beat === 3;

    useFrame((_, rawDt) => {
        const dt = forste.current ? 1 : Math.min(rawDt, 0.05);
        const k = forste.current ? 1 : 1 - Math.exp(-1.6 * dt);
        forste.current = false;
        const mal = new THREE.Color(himmelFor(modus, beat));
        bgRef.current?.lerp(mal, k);
        fogRef.current?.color.lerp(mal, k);
        if (hemiRef.current)
            hemiRef.current.intensity = damp(
                hemiRef.current.intensity,
                natt ? 0.45 : krig ? 0.8 : 1.5,
                2,
                dt
            );
        front.current = damp(front.current, frontFor(modus, beat), 1.1, playing ? dt : 0.2);
    });

    const lys =
        natt || (modus === 'by' && beat >= 1 && beat !== 3) || modus === 'jordOgJern'
            ? 1
            : krig
              ? 0.25
              : 0;
    const trafikk = modus === 'jordOgJern' || (modus === 'by' && beat >= 1 && beat !== 3);
    const grav = modus === 'gravemaskin';

    return (
        <>
            <color ref={bgRef} attach="background" args={['#cfe3f1']} />
            <fog ref={fogRef} attach="fog" args={['#cfe3f1', 70, 170]} />
            <hemisphereLight ref={hemiRef} args={['#ffffff', '#6b7f5a', 1.5]} />
            <directionalLight position={[20, 30, 15]} intensity={natt ? 0.25 : 1.1} />
            <Bakke />
            <Fjell />
            <Gard />
            <By lys={lys} />
            <Fabrikk
                royk={modus !== 'gravemaskin' && (modus === 'jordOgJern' || beat >= 1)}
                playing={playing}
            />
            <Lykter lys={lys} />
            <Trafikk vis={trafikk} fly={modus === 'by'} playing={playing} />
            <Vandrere vis={modus === 'by' && beat === 0} playing={playing} />
            <Mengde vis={modus === 'by' && beat >= 2} />
            <Skog front={front} />
            {grav &&
                GRAVER_Z.map((z, i) => (
                    <Gravemaskin
                        key={z}
                        z={z}
                        offset={1.8 + i * 1.5}
                        front={front}
                        oyne={beat >= 1 ? 1.6 : 0.3}
                        biter={beat === 2 || beat === 3}
                        playing={playing}
                    />
                ))}
            {natt && (
                <mesh position={[-30, 26, -60]}>
                    <sphereGeometry args={[2.2, 24, 16]} />
                    <meshStandardMaterial
                        color="#fef9c3"
                        emissive="#fef08a"
                        emissiveIntensity={0.8}
                    />
                </mesh>
            )}
        </>
    );
}

function Overskrift(modus: Modus, beat: number) {
    if (modus === 'by') {
        return [
            'Fra gården til byen',
            'Tog, fabrikker og elektrisk lys',
            'Tett i tett med fremmede',
            'Første verdenskrig',
            'Forandringer som aldri stopper',
            'Gamle former, nytt liv?',
        ][Math.min(beat, 5)];
    }
    if (modus === 'jordOgJern') {
        return [
            'Rolf Jacobsen, 1933',
            'Teknologien inn i lyrikken',
            'To deler',
            'Naturen og teknikken',
        ][Math.min(beat, 3)];
    }
    return [
        'Enkelt språk',
        'Ansikt og munn',
        '«Landskap med gravemaskiner», 1954',
        'Sultne dyr',
        '«Nattåpent», 1985',
    ][Math.min(beat, 4)];
}

export function ModernismenBy({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'by';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    return (
        <div className="absolute inset-0 overflow-hidden">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 20, 40] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Brikke tekst={Overskrift(modus, beat)} mork={modus === 'gravemaskin' && beat >= 4} />
            <Tekster modus={modus} beat={beat} />
        </div>
    );
}

function Tekster({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'by') {
        if (beat === 0)
            return (
                <Kort key="b0" venstre="4%" topp="72%" bredde={330}>
                    <div style={{ fontSize: 24, fontWeight: 800 }}>Folk flytter inn til byene</div>
                </Kort>
            );
        if (beat === 4)
            return (
                <Kort key="b4" venstre="25%" topp="62%" bredde={500}>
                    <div style={{ fontSize: 34, fontWeight: 900 }}>«uophørlige forandringer»</div>
                    <div style={{ fontSize: 20, fontWeight: 600, color: '#475569' }}>
                        Haakon Bugge Mahrt, 1931
                    </div>
                </Kort>
            );
        if (beat === 5) return <Knust key="b5" />;
        return null;
    }
    if (modus === 'jordOgJern') {
        if (beat === 0)
            return (
                <Kort
                    key="j0"
                    venstre="38%"
                    topp="58%"
                    bredde={250}
                    bakgrunn="#7c2d12"
                    farge="#ffffff"
                >
                    <div style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.1 }}>
                        Jord og jern
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 600, color: '#fed7aa' }}>
                        Rolf Jacobsen, 1933
                    </div>
                </Kort>
            );
        if (beat === 1)
            return (
                <Kort key="j1" venstre="4%" topp="70%" bredde={420}>
                    <div style={{ fontSize: 24, fontWeight: 800 }}>
                        Den første som tok teknologien inn i norske dikt
                    </div>
                </Kort>
            );
        if (beat === 2)
            return (
                <>
                    <Kort
                        key="j2a"
                        venstre="6%"
                        topp="70%"
                        bredde={300}
                        bakgrunn="#166534"
                        farge="#ffffff"
                    >
                        <div style={{ fontSize: 26, fontWeight: 900 }}>Del 1: landskap</div>
                    </Kort>
                    <Kort
                        key="j2b"
                        venstre="62%"
                        topp="70%"
                        bredde={330}
                        bakgrunn="#7c2d12"
                        farge="#ffffff"
                        forsinkelse={0.9}
                    >
                        <div style={{ fontSize: 26, fontWeight: 900 }}>
                            Del 2: industri og maskiner
                        </div>
                    </Kort>
                </>
            );
        return (
            <Kort key="j3" venstre="27%" topp="72%" bredde={460}>
                <div style={{ fontSize: 24, fontWeight: 800 }}>
                    Jacobsen: hva har naturen og teknikken felles?
                </div>
            </Kort>
        );
    }
    if (beat === 0)
        return (
            <Kort key="g0" venstre="58%" topp="70%" bredde={360}>
                <div style={{ fontSize: 24, fontWeight: 800 }}>
                    Jacobsen skrev nesten som om han snakket
                </div>
            </Kort>
        );
    if (beat === 1)
        return (
            <Kort key="g1" venstre="60%" topp="66%" bredde={330}>
                <div style={{ fontSize: 24, fontWeight: 800 }}>Maskiner med ansikt og munn</div>
                <div style={{ fontSize: 18, fontWeight: 600, color: '#475569' }}>
                    Her tegnet med lykter som øyne
                </div>
            </Kort>
        );
    if (beat === 2)
        return (
            <Kort key="g2" venstre="52%" topp="66%" bredde={430} bakgrunn="#14532d" farge="#ffffff">
                <div style={{ fontSize: 34, fontWeight: 900 }}>«De spiser av skogene mine»</div>
                <div style={{ fontSize: 19, fontWeight: 600, color: '#bbf7d0' }}>
                    Første linje i diktet
                </div>
            </Kort>
        );
    if (beat === 3)
        return (
            <Kort key="g3" venstre="58%" topp="70%" bredde={360}>
                <div style={{ fontSize: 24, fontWeight: 800 }}>Maskinene som dyr som eter</div>
            </Kort>
        );
    return (
        <Kort key="g4" venstre="56%" topp="62%" bredde={400} bakgrunn="rgba(255,255,255,0.97)">
            <div style={{ fontSize: 32, fontWeight: 900 }}>Nattåpent, 1985</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#475569' }}>
                Den mest solgte diktboka i Norge etter krigen
            </div>
        </Kort>
    );
}

/** Et pent, ryddig dikt (like linjer) som brekker i biter. */
function Knust() {
    const linjer = [0, 1, 2, 3];
    return (
        <div
            className="absolute pointer-events-none"
            style={{ left: '50%', top: '56%', zIndex: 4 }}
        >
            <div style={{ position: 'relative', left: -190, width: 380 }}>
                <div
                    className="rounded-2xl shadow-xl"
                    style={{
                        background: 'rgba(255,255,255,0.96)',
                        padding: '16px 22px',
                        height: 180,
                    }}
                >
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#475569' }}>
                        Det gamle diktet: pent og ryddig
                    </div>
                    {linjer.map((i) => (
                        <motion.div
                            key={i}
                            initial={{ x: 0, y: 0, rotate: 0 }}
                            animate={{
                                x: [0, 0, (i % 2 ? 1 : -1) * (8 + i * 5)],
                                y: [0, 0, 2 + i * 2],
                                rotate: [0, 0, (i % 2 ? 1 : -1) * (3 + i * 1.5)],
                            }}
                            transition={{ duration: 2.4, times: [0, 0.45, 1], delay: 0.6 }}
                            style={{
                                height: 14,
                                width: 280,
                                marginTop: 14,
                                borderRadius: 7,
                                background: '#334155',
                            }}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
