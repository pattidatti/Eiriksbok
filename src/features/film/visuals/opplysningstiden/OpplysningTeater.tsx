import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { andel, damp, useKamera, v } from './felles';
import { Figur } from './Figur';
import { rolig } from '../../stil/kamera';

/**
 * Et teater fra 1700-tallet i 3D: scene med ramme, teppe som glir til side, rampelys og
 * publikum i salen.
 * «teater»: det nye teatret i Lille Grønnegade, komediene og Molière.
 * «erasmus»: bygda på scenen. Rasmus Berg kommer hjem og blir Erasmus Montanus.
 * «jorda»: rund jord mot flat jord, Lisbed går, hæren, og publikum som vet svaret.
 * «parodi»: Wessel. Strømpene, den høytidelige helten, smeden og bakeren.
 */

type Modus = 'teater' | 'erasmus' | 'jorda' | 'parodi';

const SCENE_Y = 1.2;
const PUBLIKUM_RADER = 4;
const PUBLIKUM_PER_RAD = 9;

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        // Totalbilde fra bak i salen, med publikum i forgrunnen.
        const sal = { pos: v(0, 6.5, 19 - rolig(t) * 0.1), se: v(0, 2.6, -1) };
        // Nært på scenen.
        const naer = { pos: v(0, 4.4, 9.5), se: v(0, 2.6, -1.5) };
        // Fra scenen og ut mot salen: publikum sett forfra.
        const ut = { pos: v(-2.5, 6.5, -2.5), se: v(0, 1, 9) };
        if (modus === 'teater')
            return beat === 0 ? sal : beat === 1 ? { pos: v(0, 5.5, 14), se: v(0, 2.6, -1) } : naer;
        if (modus === 'erasmus') {
            if (beat === 0) return { pos: v(-2, 5, 12), se: v(-1, 2.6, -2) };
            if (beat === 1) return { pos: v(2, 4.4, 10), se: v(1.5, 2.6, -1.5) };
            return naer;
        }
        if (modus === 'jorda') {
            if (beat === 3) return ut;
            if (beat === 4) return sal;
            return naer;
        }
        if (beat === 3) return ut;
        if (beat === 0) return { pos: v(3, 5, 12), se: v(0, 3, -2) };
        return naer;
    };
}

/** Publikum som instanser: kropp og hode, rad for rad. */
function Publikum() {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const n = PUBLIKUM_RADER * PUBLIKUM_PER_RAD;
    useLayoutEffect(() => {
        const m = new THREE.Matrix4();
        const farger = ['#7c2d12', '#1e3a8a', '#365314', '#581c87', '#713f12'];
        const c = new THREE.Color();
        for (let r = 0; r < PUBLIKUM_RADER; r++) {
            for (let i = 0; i < PUBLIKUM_PER_RAD; i++) {
                const k = r * PUBLIKUM_PER_RAD + i;
                const x = (i - (PUBLIKUM_PER_RAD - 1) / 2) * 1.25 + (r % 2) * 0.4;
                const z = 5 + r * 1.6;
                const y = r * 0.35;
                m.makeTranslation(x, y + 0.6, z);
                kropp.current?.setMatrixAt(k, m);
                kropp.current?.setColorAt(k, c.set(farger[(k * 7) % farger.length]));
                m.makeTranslation(x, y + 1.45, z);
                hode.current?.setMatrixAt(k, m);
            }
        }
        if (kropp.current) {
            kropp.current.instanceMatrix.needsUpdate = true;
            if (kropp.current.instanceColor) kropp.current.instanceColor.needsUpdate = true;
        }
        if (hode.current) hode.current.instanceMatrix.needsUpdate = true;
    }, []);
    return (
        <group>
            <instancedMesh ref={kropp} args={[undefined, undefined, n]} frustumCulled={false}>
                <coneGeometry args={[0.42, 1.2, 12]} />
                <meshStandardMaterial color="#ffffff" flatShading />
            </instancedMesh>
            <instancedMesh ref={hode} args={[undefined, undefined, n]} frustumCulled={false}>
                <sphereGeometry args={[0.27, 32, 24]} />
                <meshStandardMaterial color="#e9b98f" />
            </instancedMesh>
        </group>
    );
}

/** Teppet: to halvdeler som glir til side når det åpnes. */
function Teppe({ apen, playing }: { apen: boolean; playing: boolean }) {
    const v1 = useRef<THREE.Mesh>(null);
    const h1 = useRef<THREE.Mesh>(null);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = apen ? 9.8 : 2.6;
        for (const [ref, side] of [
            [v1, -1],
            [h1, 1],
        ] as const) {
            const m = ref.current;
            if (!m) continue;
            m.position.x = forste.current ? side * mal : damp(m.position.x, side * mal, 2.2, dt);
        }
        forste.current = false;
    });
    return (
        <>
            <mesh ref={v1} position={[-2.6, SCENE_Y + 2.6, 1.6]}>
                <boxGeometry args={[5.2, 5.2, 0.2]} />
                <meshStandardMaterial
                    color="#9f1239"
                    emissive="#4c0519"
                    emissiveIntensity={0.3}
                    flatShading
                />
            </mesh>
            <mesh ref={h1} position={[2.6, SCENE_Y + 2.6, 1.6]}>
                <boxGeometry args={[5.2, 5.2, 0.2]} />
                <meshStandardMaterial
                    color="#9f1239"
                    emissive="#4c0519"
                    emissiveIntensity={0.3}
                    flatShading
                />
            </mesh>
        </>
    );
}

function Teatret({ kulisse }: { kulisse: 'tom' | 'bygd' | 'slott' }) {
    return (
        <group>
            {/* Salen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]}>
                <planeGeometry args={[40, 30]} />
                <meshStandardMaterial color="#a47148" />
            </mesh>
            {/* Scenegulvet */}
            <mesh position={[0, SCENE_Y / 2, -1.5]}>
                <boxGeometry args={[14, SCENE_Y, 7]} />
                <meshStandardMaterial color="#8b5a2b" flatShading />
            </mesh>
            {/* Bakveggen */}
            <mesh position={[0, 5, -5.1]}>
                <boxGeometry args={[16, 10, 0.2]} />
                <meshStandardMaterial
                    color={
                        kulisse === 'bygd' ? '#a7d3f0' : kulisse === 'slott' ? '#e9d5b5' : '#3b2f4a'
                    }
                />
            </mesh>
            {/* Rammen rundt scenen */}
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 7.4, 4.4, 1.9]}>
                    <boxGeometry args={[1, 8.8, 0.6]} />
                    <meshStandardMaterial
                        color="#b45309"
                        emissive="#451a03"
                        emissiveIntensity={0.3}
                    />
                </mesh>
            ))}
            <mesh position={[0, 8.6, 1.9]}>
                <boxGeometry args={[15.8, 1.2, 0.6]} />
                <meshStandardMaterial color="#b45309" emissive="#451a03" emissiveIntensity={0.3} />
            </mesh>
            {/* Rampelys: små flammer langs scenekanten */}
            {Array.from({ length: 9 }, (_, i) => (
                <mesh key={i} position={[-6 + i * 1.5, SCENE_Y + 0.15, 1.85]}>
                    <sphereGeometry args={[0.12, 12, 10]} />
                    <meshStandardMaterial
                        color="#fde68a"
                        emissive="#f59e0b"
                        emissiveIntensity={1.5}
                    />
                </mesh>
            ))}
            {kulisse === 'bygd' && (
                <group position={[0, SCENE_Y, 0]}>
                    {/* Gården i bygda og åsene bak */}
                    <mesh position={[-4.2, 1.1, -3.6]}>
                        <boxGeometry args={[3, 2.2, 1.6]} />
                        <meshStandardMaterial color="#8b6b4a" flatShading />
                    </mesh>
                    <mesh
                        position={[-4.2, 2.8, -3.6]}
                        rotation={[0, Math.PI / 4, 0]}
                        scale={[2.2, 1, 1.2]}
                    >
                        <coneGeometry args={[1, 1.4, 4]} />
                        <meshStandardMaterial color="#5b4630" flatShading />
                    </mesh>
                    {[-1.5, 3.2, 5].map((x) => (
                        <mesh key={x} position={[x, 1.5, -4.2]}>
                            <coneGeometry args={[0.8, 2.6, 10]} />
                            <meshStandardMaterial color="#3f6b35" flatShading />
                        </mesh>
                    ))}
                    <mesh position={[1, 0.02, -4.7]} scale={[7, 2.2, 0.4]}>
                        <sphereGeometry args={[1, 24, 16]} />
                        <meshStandardMaterial color="#6b9c4a" />
                    </mesh>
                </group>
            )}
            {kulisse === 'slott' &&
                [-5, -2.5, 2.5, 5].map((x) => (
                    <mesh key={x} position={[x, SCENE_Y + 2.4, -4]}>
                        <cylinderGeometry args={[0.4, 0.45, 4.8, 16]} />
                        <meshStandardMaterial color="#f5f5f4" />
                    </mesh>
                ))}
        </group>
    );
}

/** En figur som går inn fra høyre og stopper midt på scenen. */
function Inngang({ playing, children }: { playing: boolean; children: ReactNode }) {
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        t.current += dt;
        if (ref.current) ref.current.position.x = 5.5 - andel(t.current, 3, 0.3) * 4.5;
    });
    return (
        <group ref={ref} position={[5.5, SCENE_Y, -0.5]}>
            {children}
        </group>
    );
}

/** Lisbed går bort fra Erasmus, ut til venstre. */
function LisbedGaar({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        t.current += dt;
        if (ref.current) ref.current.position.x = -1 - andel(t.current, 4, 1) * 4.2;
    });
    return (
        <group ref={ref} position={[-1, SCENE_Y, 0.4]}>
            <Figur farge="#db2777" kjole rotasjon={-Math.PI / 2} />
        </group>
    );
}

function Jordklode({ synlig, playing }: { synlig: boolean; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const g = ref.current;
        if (!g) return;
        g.rotation.y += dt * 0.5;
        g.scale.setScalar(damp(g.scale.x, synlig ? 1 : 0.001, 3, dt || 1));
    });
    return (
        <group ref={ref} position={[1.6, SCENE_Y + 4.1, -0.6]}>
            <mesh>
                <sphereGeometry args={[0.95, 32, 24]} />
                <meshStandardMaterial color="#2563eb" />
            </mesh>
            {[
                [0.5, 0.4, 0.62],
                [-0.6, -0.2, 0.62],
                [0.1, -0.5, -0.75],
            ].map(([x, y, z], i) => (
                <mesh key={i} position={[x, y, z]} scale={[0.45, 0.32, 0.2]}>
                    <sphereGeometry args={[1, 16, 12]} />
                    <meshStandardMaterial color="#16a34a" />
                </mesh>
            ))}
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const kamera = useMemo(() => kameraFor(modus), [modus]);
    useKamera(kamera, beat, playing);
    const kulisse =
        modus === 'erasmus' || modus === 'jorda' ? 'bygd' : modus === 'parodi' ? 'slott' : 'tom';
    const apen = !(modus === 'teater' && beat === 0);
    const erasmusArm =
        modus === 'erasmus' && beat === 3
            ? 'opp'
            : modus === 'jorda' && beat <= 1
              ? 'peker'
              : 'ned';
    return (
        <>
            <color attach="background" args={['#2a2238']} />
            <fog attach="fog" args={['#2a2238', 30, 70]} />
            <ambientLight intensity={0.9} />
            <hemisphereLight args={['#fff4dc', '#5a4632', 1.5]} />
            <pointLight
                position={[0, 8, 6]}
                color="#ffe7b0"
                intensity={40}
                distance={30}
                decay={1.4}
            />
            <Teatret kulisse={kulisse} />
            <Teppe apen={apen} playing={playing} />
            <Publikum />

            {/* Komedie i Lille Grønnegade: to skuespillere i en morsom scene */}
            {modus === 'teater' && beat >= 1 && (
                <group position={[0, SCENE_Y, -0.6]}>
                    <Figur
                        farge="#ca8a04"
                        hatt="lue"
                        arm="opp"
                        posisjon={[-1.4, 0, 0]}
                        rotasjon={0.5}
                    />
                    <group position={[1.4, 0, 0]} rotation={[0, -0.5, 0.25]}>
                        <Figur farge="#0e7490" hatt="trekant" arm="fram" />
                    </group>
                </group>
            )}

            {/* Erasmus */}
            {modus === 'erasmus' && beat >= 1 && (
                <Inngang key="inn" playing={playing}>
                    <Figur
                        farge="#111827"
                        hatt="trekant"
                        arm={erasmusArm}
                        rotasjon={beat === 1 ? -Math.PI / 2 : 0}
                    />
                    <mesh position={[-0.55, 1.1, 0.3]}>
                        <boxGeometry args={[0.35, 0.5, 0.12]} />
                        <meshStandardMaterial color="#7f1d1d" />
                    </mesh>
                </Inngang>
            )}
            {modus === 'jorda' && (
                <group position={[1, SCENE_Y, -0.5]}>
                    <Figur
                        farge="#111827"
                        hatt="trekant"
                        arm={erasmusArm}
                        rotasjon={beat === 2 ? 0.6 : -0.3}
                    />
                </group>
            )}
            {/* Folk i bygda */}
            {((modus === 'erasmus' && beat >= 3) || (modus === 'jorda' && beat <= 2)) && (
                <group position={[0, SCENE_Y, 0]}>
                    {[-3.6, -2.4, -1.2].map((x, i) => (
                        <group
                            key={x}
                            position={[x - (modus === 'jorda' ? 1 : 0), 0, -0.4 + (i % 2) * 0.6]}
                            rotation={[modus === 'erasmus' ? -0.25 : 0, 0.9, 0]}
                        >
                            <Figur
                                farge={['#78583a', '#9a3412', '#57534e'][i]}
                                hatt={i === 1 ? 'ingen' : 'lue'}
                                kjole={i === 1}
                                arm={modus === 'jorda' && beat === 1 ? 'peker' : 'ned'}
                            />
                        </group>
                    ))}
                </group>
            )}
            {modus === 'jorda' && <Jordklode synlig={beat === 0 || beat === 4} playing={playing} />}
            {modus === 'jorda' && beat === 1 && (
                <group position={[-3.4, SCENE_Y + 4, -0.6]} rotation={[0.35, 0, 0]}>
                    <mesh>
                        <cylinderGeometry args={[1.3, 1.3, 0.16, 32]} />
                        <meshStandardMaterial color="#16a34a" />
                    </mesh>
                    <mesh position={[0, -0.12, 0]}>
                        <cylinderGeometry args={[1.32, 1.32, 0.1, 32]} />
                        <meshStandardMaterial color="#2563eb" />
                    </mesh>
                </group>
            )}
            {modus === 'jorda' && beat === 1 && <LisbedGaar playing={playing} />}
            {modus === 'jorda' && beat === 2 && (
                <group position={[3.2, SCENE_Y, -0.2]}>
                    <Figur farge="#b91c1c" hatt="hjelm" arm="peker" rotasjon={-1.4} />
                    <mesh position={[0.1, 0.9, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.32, 0.32, 0.35, 16]} />
                        <meshStandardMaterial color="#e5e7eb" />
                    </mesh>
                </group>
            )}

            {/* Wessel: strømpene, den høytidelige helten, smeden og bakeren */}
            {modus === 'parodi' && beat >= 1 && beat <= 3 && (
                <group position={[0, SCENE_Y + 3.6, -1]}>
                    <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.03, 0.03, 5, 6]} />
                        <meshStandardMaterial color="#44403c" />
                    </mesh>
                    {[-0.6, 0.6].map((x) => (
                        <group key={x} position={[x, -0.9, 0]} scale={1.6}>
                            <mesh>
                                <boxGeometry args={[0.32, 1.1, 0.12]} />
                                <meshStandardMaterial color="#fca5a5" />
                            </mesh>
                            <mesh position={[0.14, -0.52, 0]}>
                                <boxGeometry args={[0.55, 0.26, 0.12]} />
                                <meshStandardMaterial color="#fca5a5" />
                            </mesh>
                        </group>
                    ))}
                </group>
            )}
            {modus === 'parodi' && beat >= 2 && beat <= 3 && (
                <group position={[-0.6, SCENE_Y, -0.4]}>
                    <group rotation={[0, 0.4, -0.3]}>
                        <Figur farge="#7e22ce" arm="opp" skala={1.15} />
                        <mesh position={[0, 2.45, 0]}>
                            <cylinderGeometry args={[0.32, 0.26, 0.32, 8]} />
                            <meshStandardMaterial
                                color="#facc15"
                                emissive="#a16207"
                                emissiveIntensity={0.3}
                            />
                        </mesh>
                    </group>
                    <Figur farge="#be185d" kjole posisjon={[2.2, 0, 0]} rotasjon={-0.9} />
                </group>
            )}
            {modus === 'parodi' && beat >= 4 && (
                <group position={[0, SCENE_Y, -0.4]}>
                    {/* Smeden med ambolt */}
                    <Figur farge="#44403c" arm="fram" posisjon={[-2.4, 0, 0]} rotasjon={0.3} />
                    <mesh position={[-1.6, 0.4, 0.6]}>
                        <boxGeometry args={[0.8, 0.8, 0.5]} />
                        <meshStandardMaterial color="#1f2937" />
                    </mesh>
                    {/* Bakeren med brød */}
                    <Figur farge="#f5f5f4" hatt="kokk" posisjon={[2.2, 0, 0]} rotasjon={-0.3} />
                    <mesh position={[2.9, 1.0, 0.5]} rotation={[0, 0, Math.PI / 2]}>
                        <capsuleGeometry args={[0.18, 0.5, 6, 12]} />
                        <meshStandardMaterial color="#b45309" />
                    </mesh>
                </group>
            )}
            {modus === 'parodi' && beat >= 5 && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, SCENE_Y + 0.02, -0.4]}>
                    <circleGeometry args={[1.3, 32]} />
                    <meshStandardMaterial
                        color="#fef08a"
                        emissive="#facc15"
                        emissiveIntensity={0.6}
                        transparent
                        opacity={0.8}
                    />
                </mesh>
            )}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    teater: [
        'Lille Grønnegade, København, 1720-tallet',
        'Komedie: skal få publikum til å le',
        'Lærte mye av Molière fra Frankrike',
    ],
    erasmus: [
        'Erasmus Montanus, skrevet trolig 1722 eller 1723',
        'Rasmus Berg kommer hjem fra København',
        'Nytt latinsk navn: Erasmus Montanus',
        'Disputere: vinne med kunstige argumenter',
    ],
    jorda: [
        'Erasmus: jorda er rund',
        'Bygda: jorda er flat',
        'Lurt inn i hæren: han gir opp',
        'Publikum i København visste: jorda er rund',
        'Holberg ler av begge',
    ],
    parodi: [
        'Johan Herman Wessel, født i Vestby 1742',
        'Kjærlighed uden Strømper, 1772',
        'Parodi: gjør narr av tragedien',
        'Det Kongelige Teater, 1773',
        'Smeden og Bageren',
        'Å rette baker for smed',
    ],
};

function Kort({
    tekst,
    bakgrunn,
    farge = '#0f172a',
    forsinkelse = 0.6,
}: {
    tekst: string;
    bakgrunn: string;
    farge?: string;
    forsinkelse?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse }}
            className="px-5 py-3 rounded-2xl shadow-xl text-2xl font-bold"
            style={{ background: bakgrunn, color: farge, maxWidth: 380 }}
        >
            {tekst}
        </motion.div>
    );
}

export function OpplysningTeater({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'teater';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const lapper = LAPPER[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [0, 6.5, 19] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={lapp}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-4xl shadow-xl"
                        style={{ background: 'rgba(255,255,255,0.92)' }}
                    >
                        {lapp}
                    </motion.div>
                </AnimatePresence>
            </div>
            {modus === 'jorda' && beat === 1 && (
                <div className="absolute left-[4%] bottom-[8%] pointer-events-none">
                    <Kort
                        tekst="Lisbeds familie: forlovelsen er brutt"
                        bakgrunn="#fce7f3"
                        forsinkelse={1.2}
                    />
                </div>
            )}
            {modus === 'jorda' && beat === 4 && (
                <div className="absolute inset-x-0 bottom-[7%] flex justify-center gap-6 pointer-events-none">
                    <Kort
                        tekst="Den lærde som misbruker kunnskapen"
                        bakgrunn="#e0e7ff"
                        forsinkelse={0.4}
                    />
                    <Kort
                        tekst="Bygda som holder fast på gamle ideer"
                        bakgrunn="#dcfce7"
                        forsinkelse={1.4}
                    />
                </div>
            )}
            {modus === 'parodi' && beat === 3 && (
                <div className="absolute left-[4%] bottom-[8%] pointer-events-none">
                    <Kort tekst="Stoff fra tragedier av blant andre Voltaire" bakgrunn="#fef3c7" />
                </div>
            )}
            {modus === 'parodi' && beat === 5 && (
                <div className="absolute inset-x-0 bottom-[7%] flex justify-center gap-6 pointer-events-none">
                    <Kort tekst="Den skyldige går fri" bakgrunn="#e2e8f0" forsinkelse={0.4} />
                    <Kort
                        tekst="En uskyldig blir straffet"
                        bakgrunn="#fee2e2"
                        farge="#7f1d1d"
                        forsinkelse={1.2}
                    />
                </div>
            )}
        </div>
    );
}
