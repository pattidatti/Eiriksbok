import { useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Lapp } from './felles';
import { damp, useKamera, v } from './felles3d';
import { Figur, Merke, Soyle } from './Figurer3d';
import { rolig } from '../../stil/kamera';

/**
 * Domssalen i dødsriket i 3D: vekten av gull, hjertet og fjæren, Anubis, Thoth, Osiris på
 * tronen og Ammit.
 *
 * Moduser:
 * - `sal`: salen vises fram, vekten, gudene rundt den.
 * - `vekt`: den døde kommer inn, de 42 gudene langs veggene, eden fra Dødeboken.
 * - `utfall`: hjertet på vekten. Balanse gir lys og evig liv. Et tyngre hjerte gjør salen
 *   mørk, og den døde blekner bort (ingen vold, bare at figuren forsvinner).
 *
 * Koordinater: gulvet er y = 0, vekten står i origo, tronen bakerst ved z = -9.
 */

type Modus = 'sal' | 'vekt' | 'utfall';

const ARM = 1.6;
const STOLPE = 3.6;
const HENG = 1.3;

const LAPP: Record<Modus, string[]> = {
    sal: [
        'Domstolen i dødsriket: en sal med søyler',
        'Hjertet ditt mot en fjær',
        'Anubis passer vekten, Thoth skriver',
        'Osiris på tronen, Ammit ved vekten',
        'For egypterne: ikke skrekk, men håp',
    ],
    vekt: [
        'Den døde står foran domstolen',
        "42 guder, ledet av Ma'at",
        'Dødeboken, kapittel 125',
        'Den døde sverger',
        'Den døde sverger',
    ],
    utfall: [
        'Hjertet legges på vekten',
        'Hjertet var vitnet ditt',
        "Levde etter ma'at: evig liv",
        'Hvis ikke: slettet helt ut',
        'Frykten var å forsvinne helt',
    ],
};

const EDEN = [
    { tekst: 'Jeg har ikke stjålet', fra: 3 },
    { tekst: 'Jeg har ikke løyet', fra: 3 },
    { tekst: 'Jeg har ikke flyttet grensesteinen', fra: 4 },
    { tekst: 'Jeg har ikke jukset med vekten', fra: 4 },
];

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'sal') {
            switch (beat) {
                case 0:
                    return { pos: v(0, 5, 17 - rolig(t) * 0.25), se: v(0, 3, -4) };
                case 1:
                    return { pos: v(0, 3.3, 5.2), se: v(0, 2.5, 0) };
                case 2:
                    return { pos: v(0.6, 3.4, 7.2), se: v(0.4, 2.1, 0) };
                case 3:
                    return { pos: v(5, 4.5, 8), se: v(0.5, 2.2, -4.5) };
                default:
                    return { pos: v(0, 6.5, 19), se: v(0, 3, -4) };
            }
        }
        if (modus === 'vekt') {
            switch (beat) {
                case 0:
                    return { pos: v(3, 4.2, 11), se: v(0, 1.8, 1) };
                case 1:
                    return { pos: v(0, 13, 17), se: v(0, 0.5, -2.5) };
                default:
                    return { pos: v(4.5, 4, 10), se: v(-1.2, 1.9, 0.5) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(0, 3.3, 5.2), se: v(0, 2.5, 0) };
            case 1:
                return { pos: v(1.6, 3.3, 5.2), se: v(-1.3, 2.3, 0) };
            case 2:
            case 3:
                return { pos: v(4.5, 4.5, 11), se: v(0, 2, 0.5) };
            default:
                return { pos: v(3.5, 5, 13), se: v(0, 1.5, 2) };
        }
    };
}

/** Vinkelen på vektarmen. Positiv vinkel senker venstre skål, der hjertet ligger. */
function vinkelFor(modus: Modus, beat: number) {
    if (modus === 'utfall' && beat >= 3) return 0.32;
    return 0;
}

function Vekt({
    vinkel,
    playing,
    hjerteLys,
}: {
    vinkel: number;
    playing: boolean;
    hjerteLys: number;
}) {
    const arm = useRef<THREE.Group>(null);
    const skaler = useRef<(THREE.Group | null)[]>([]);
    const hjerte = useRef<THREE.MeshStandardMaterial>(null);
    const vist = useRef(vinkel);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        vist.current = forste.current ? vinkel : damp(vist.current, vinkel, 1.4, dt);
        forste.current = false;
        const a = vist.current;
        if (arm.current) arm.current.rotation.z = a;
        const dx = Math.cos(a) * ARM;
        const dy = Math.sin(a) * ARM;
        skaler.current[0]?.position.set(-dx, STOLPE - dy - HENG, 0);
        skaler.current[1]?.position.set(dx, STOLPE + dy - HENG, 0);
        if (hjerte.current) {
            hjerte.current.emissiveIntensity = damp(
                hjerte.current.emissiveIntensity,
                hjerteLys,
                2,
                dt || 1
            );
        }
    });
    const gull = (
        <meshStandardMaterial color="#d4a017" emissive="#8a5a00" emissiveIntensity={0.35} />
    );
    return (
        <group>
            <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.7, 0.9, 0.3, 24]} />
                {gull}
            </mesh>
            <mesh position={[0, STOLPE / 2, 0]}>
                <cylinderGeometry args={[0.09, 0.12, STOLPE, 12]} />
                {gull}
            </mesh>
            <group ref={arm} position={[0, STOLPE, 0]}>
                <mesh>
                    <boxGeometry args={[ARM * 2 + 0.2, 0.1, 0.1]} />
                    {gull}
                </mesh>
            </group>
            {[0, 1].map((i) => (
                <group
                    key={i}
                    ref={(g) => {
                        skaler.current[i] = g;
                    }}
                >
                    {[-1, 1].map((s) => (
                        <mesh key={s} position={[s * 0.3, HENG / 2, 0]} rotation={[0, 0, s * -0.2]}>
                            <cylinderGeometry args={[0.015, 0.015, HENG, 6]} />
                            <meshStandardMaterial color="#8a5a00" />
                        </mesh>
                    ))}
                    <mesh>
                        <cylinderGeometry args={[0.55, 0.4, 0.12, 24]} />
                        {gull}
                    </mesh>
                    {i === 0 ? (
                        <mesh position={[0, 0.3, 0]} scale={[1, 1.1, 0.9]}>
                            <sphereGeometry args={[0.24, 32, 24]} />
                            <meshStandardMaterial
                                ref={hjerte}
                                color="#b91c1c"
                                emissive="#ef4444"
                                emissiveIntensity={0.2}
                            />
                        </mesh>
                    ) : (
                        <mesh
                            position={[0, 0.42, 0]}
                            rotation={[0, 0, 0.3]}
                            scale={[0.09, 0.4, 0.04]}
                        >
                            <sphereGeometry args={[1, 24, 16]} />
                            <meshStandardMaterial
                                color="#ffffff"
                                emissive="#ffffff"
                                emissiveIntensity={0.4}
                            />
                        </mesh>
                    )}
                </group>
            ))}
        </group>
    );
}

/** De 42 gudene langs veggene, som instanser (to rader på 21). */
function Domstol() {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const m = new THREE.Matrix4();
        for (let i = 0; i < 42; i++) {
            const side = i < 21 ? -1 : 1;
            const k = i % 21;
            const x = side * 5.2;
            const z = -9 + k * 0.75;
            m.makeTranslation(x, 0.55, z);
            kropp.current?.setMatrixAt(i, m);
            m.makeTranslation(x, 1.28, z);
            hode.current?.setMatrixAt(i, m);
        }
        if (kropp.current) kropp.current.instanceMatrix.needsUpdate = true;
        if (hode.current) hode.current.instanceMatrix.needsUpdate = true;
    }, []);
    return (
        <group>
            <instancedMesh ref={kropp} args={[undefined, undefined, 42]} frustumCulled={false}>
                <cylinderGeometry args={[0.2, 0.28, 1.1, 10]} />
                <meshStandardMaterial color="#f8fafc" emissive="#fde68a" emissiveIntensity={0.25} />
            </instancedMesh>
            <instancedMesh ref={hode} args={[undefined, undefined, 42]} frustumCulled={false}>
                <sphereGeometry args={[0.18, 20, 14]} />
                <meshStandardMaterial color="#1e3a8a" emissive="#1d4ed8" emissiveIntensity={0.3} />
            </instancedMesh>
        </group>
    );
}

/** Den døde: en hvit figur som kan gløde (akh) eller blekne bort. */
function DenDode({ lys, synlig, playing }: { lys: number; synlig: number; playing: boolean }) {
    const gruppe = useRef<THREE.Group>(null);
    const vist = useRef({ lys, synlig });
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const k = forste.current ? 1 : 1 - Math.exp(-1.2 * dt);
        forste.current = false;
        vist.current.lys += (lys - vist.current.lys) * k;
        vist.current.synlig += (synlig - vist.current.synlig) * k;
        gruppe.current?.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (!mesh.isMesh) return;
            const mat = mesh.material as THREE.MeshStandardMaterial;
            mat.transparent = true;
            mat.opacity = vist.current.synlig;
            mat.emissiveIntensity = 0.1 + vist.current.lys;
        });
        if (gruppe.current) gruppe.current.visible = vist.current.synlig > 0.02;
    });
    return (
        <group ref={gruppe} position={[0, 0, 3.6]} rotation={[0, Math.PI, 0]}>
            <Figur kjortel="#ffffff" hud="#c7956a" />
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const mal = useMemo(() => kameraFor(modus), [modus]);
    useKamera(mal, beat, playing);
    const varmt = useRef<THREE.PointLight>(null);
    const morkt = modus === 'utfall' && beat >= 3;
    const gyllent = (modus === 'utfall' && beat === 2) || (modus === 'sal' && beat === 4);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 1;
        if (varmt.current) {
            const mal = morkt ? 4 : gyllent ? 70 : 34;
            varmt.current.intensity = damp(varmt.current.intensity, mal, 1.5, dt);
        }
    });
    const visDode = modus !== 'sal';
    const dodeLys = modus === 'utfall' && beat === 2 ? 1.1 : 0;
    const dodeSynlig = modus === 'utfall' && beat >= 3 ? 0 : 1;
    const hjerteLys = modus === 'utfall' && beat === 1 ? 1.2 : 0.2;

    return (
        <>
            <color attach="background" args={[morkt ? '#120d08' : '#2a1d10']} />
            <fog attach="fog" args={[morkt ? '#120d08' : '#3b2a16', 14, 46]} />
            <ambientLight intensity={morkt ? 0.25 : 0.7} />
            <hemisphereLight args={['#fde7b0', '#3b2a16', morkt ? 0.2 : 0.6]} />
            <pointLight
                ref={varmt}
                position={[0, 7, 4]}
                intensity={34}
                distance={40}
                color="#ffcf7a"
            />
            <directionalLight position={[6, 10, 8]} intensity={morkt ? 0.2 : 0.8} />

            {/* Gulv og vegger */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
                <planeGeometry args={[18, 30]} />
                <meshStandardMaterial color="#b89662" emissive="#3a2810" emissiveIntensity={0.3} />
            </mesh>
            <mesh position={[0, 5, -12.5]}>
                <boxGeometry args={[18, 10, 0.4]} />
                <meshStandardMaterial color="#c9a56b" emissive="#3a2810" emissiveIntensity={0.25} />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 9, 5, -2]}>
                    <boxGeometry args={[0.4, 10, 30]} />
                    <meshStandardMaterial
                        color="#c9a56b"
                        emissive="#3a2810"
                        emissiveIntensity={0.25}
                    />
                </mesh>
            ))}
            {[-11, -6, -1, 4, 9].map((z) =>
                [-7, 7].map((x) => <Soyle key={`${x}${z}`} x={x} z={z} />)
            )}

            {/* Tronen med Osiris */}
            <group position={[0, 0, -9]}>
                <mesh position={[0, 0.4, 0]}>
                    <boxGeometry args={[4, 0.8, 3]} />
                    <meshStandardMaterial color="#8b6b3a" />
                </mesh>
                <mesh position={[0, 1.4, -0.6]}>
                    <boxGeometry args={[1.6, 1.4, 1.2]} />
                    <meshStandardMaterial
                        color="#1e3a8a"
                        emissive="#1e40af"
                        emissiveIntensity={0.2}
                    />
                </mesh>
                <group position={[0, 0.8, 0.2]} scale={1.3}>
                    <Figur hud="#15803d" kjortel="#ffffff" krone="hvit" />
                </group>
            </group>

            <Vekt vinkel={vinkelFor(modus, beat)} playing={playing} hjerteLys={hjerteLys} />

            {/* Anubis til venstre, Thoth til høyre, Ammit ved siden av vekten */}
            <group position={[-1.9, 0, 0.6]} rotation={[0, 0.5, 0]}>
                <Figur hode="sjakal" hodeFarge="#111827" kjortel="#f8fafc" />
            </group>
            <group position={[2.4, 0, 0.9]} rotation={[0, -0.6, 0]}>
                <Figur hode="ibis" hodeFarge="#f1f5f9" kjortel="#fef3c7" />
                <mesh position={[0.35, 1.3, 0.35]} rotation={[0.3, 0, 0]}>
                    <boxGeometry args={[0.5, 0.65, 0.05]} />
                    <meshStandardMaterial color="#fde68a" />
                </mesh>
            </group>
            <group position={[3.6, 0, -1.6]} rotation={[0, -0.8, 0]}>
                <mesh position={[0, 0.6, 0]}>
                    <boxGeometry args={[0.9, 0.8, 1.7]} />
                    <meshStandardMaterial color="#b45309" />
                </mesh>
                <mesh position={[0, 1.15, 1.05]}>
                    <boxGeometry args={[0.5, 0.4, 1.1]} />
                    <meshStandardMaterial color="#3f6212" />
                </mesh>
            </group>

            {modus === 'vekt' && (
                <>
                    <Domstol />
                    <group position={[-2.6, 0, -6.2]}>
                        <Figur fjaer kjortel="#fde68a" lys={0.15} skala={1.15} />
                    </group>
                </>
            )}
            {visDode && <DenDode lys={dodeLys} synlig={dodeSynlig} playing={playing} />}

            {/* Merkelapper */}
            {modus === 'sal' && beat === 1 && (
                <>
                    <Merke pos={[-1.6, 1.55, 0]} tekst="Hjertet" farge="bg-red-100" />
                    <Merke pos={[1.6, 1.55, 0]} tekst="Fjæren" />
                </>
            )}
            {modus === 'sal' && beat === 2 && (
                <>
                    <Merke pos={[-2.3, 0.6, 1.4]} tekst="Anubis" />
                    <Merke pos={[2.7, 0.6, 1.6]} tekst="Thoth" />
                </>
            )}
            {modus === 'sal' && beat === 3 && (
                <>
                    <Merke pos={[-1.2, 1.2, -8]} tekst="Osiris" />
                    <Merke pos={[3.6, 2.0, -1.4]} tekst="Ammit" farge="bg-amber-100" />
                </>
            )}
            {modus === 'vekt' && beat === 0 && <Merke pos={[1.4, 1.2, 3.6]} tekst="Den døde" />}
            {modus === 'vekt' && beat === 1 && (
                <>
                    <Merke pos={[-2.6, 3.6, -6.2]} tekst="Ma'at" farge="bg-amber-100" />
                </>
            )}
            {modus === 'utfall' && beat === 0 && (
                <Merke pos={[-1.6, 1.55, 0]} tekst="Hjertet" farge="bg-red-100" />
            )}
        </>
    );
}

export function EgyptSalen({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'sal';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const tekster = LAPP[modus];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 5, 17] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Lapp tekst={tekster[Math.min(beat, tekster.length - 1)]} />
            <AnimatePresence>
                {modus === 'vekt' && beat >= 2 && (
                    <motion.div
                        key="eden"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute rounded-2xl bg-white/95 shadow-xl text-slate-900"
                        style={{ right: '3%', top: '22%', width: '38%', padding: '14px 18px' }}
                    >
                        <div className="font-black text-amber-800" style={{ fontSize: 22 }}>
                            Jeg har ikke handlet mot ma&apos;at:
                        </div>
                        {EDEN.filter((e) => beat >= e.fra).map((e) => (
                            <motion.div
                                key={e.tekst}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="font-extrabold"
                                style={{ fontSize: 22, marginTop: 8 }}
                            >
                                {e.tekst}
                            </motion.div>
                        ))}
                    </motion.div>
                )}
                {modus === 'utfall' && beat === 1 && (
                    <motion.div
                        key="vitne"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute rounded-2xl bg-white/95 shadow-xl text-slate-900 font-extrabold"
                        style={{
                            right: '4%',
                            top: '30%',
                            width: '34%',
                            padding: '14px 18px',
                            fontSize: 22,
                            borderLeft: '6px solid #b91c1c',
                        }}
                    >
                        Egypterne mente: hjertet, ikke hjernen, lagret tanker, følelser og alt du
                        hadde gjort
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
