import {
    useEffect,
    useMemo,
    useRef,
    type CSSProperties,
    type MutableRefObject,
    type ReactNode,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke, Merke } from './Brikke';
import { damp, FARGE, useBeatTid, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Bygg som sier noe med det de har, og med det de ikke har.
 *
 * «bahai»: et bahá'í-tempel med ni sider, ni dører og én kuppel. Kuppelen lyser, så dørene og
 * stiene inn til dem. Rådet på ni og kalenderen med 19 x 19 dager som kort over bildet.
 * «sdh»: et kirkebygg med spir, men uten kors.
 * «jv»: et kors på plenen som mister tverrbjelken og blir en påle, Rikets sal utenfra og salen
 * innenfra med bare én tavle på veggen.
 */

type Modus = 'bahai' | 'sdh' | 'jv';

interface Mal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

/** Salen innenfra ligger langt unna, så kameraet hopper dit. */
const SAL = v(0, 0, -300);

function kamera(modus: Modus, beat: number, t: number): Mal {
    if (modus === 'bahai') {
        switch (beat) {
            case 0:
                return { pos: v(30 - rolig(t) * 0.3, 22, 34), se: v(0, 4, 0) };
            case 1: {
                const a = 0.75 + rolig(t) * 0.03;
                return { pos: v(Math.sin(a) * 42, 20, Math.cos(a) * 42), se: v(-9, 4, 0) };
            }
            case 2:
                return { pos: v(14, 11, 19), se: v(0, 8, 0) };
            case 3:
                return { pos: v(0, 34, 26), se: v(0, 0, 0) };
            default:
                return { pos: v(18, 22, 32), se: v(9, 3, 0) };
        }
    }
    if (modus === 'sdh') {
        switch (beat) {
            case 0:
                return { pos: v(22, 10, 26 - rolig(t) * 0.2), se: v(0, 8, 2) };
            case 1:
                return { pos: v(-20, 8, 26), se: v(4, 5, 0) };
            default:
                return { pos: v(26, 9, 24), se: v(8, 6, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-4, 5, 16), se: v(-12, 4, 0) };
        case 1:
            return { pos: v(-8, 5, 11 - rolig(t) * 0.1), se: v(-12, 4.5, 0) };
        case 2:
            return { pos: v(-2, 7, 20), se: v(-10, 4, 0) };
        case 3:
            return { pos: v(10, 7, 22 - rolig(t) * 0.2), se: v(4, 3, 0) };
        default:
            return { pos: SAL.clone().add(v(0, 3.2, 9.5)), se: SAL.clone().add(v(0, 3.2, -6)) };
    }
}

/** Skalerer en gruppe mot 1 eller 0. */
function useSkala(vis: boolean, hopp: MutableRefObject<boolean>, akse: 'alle' | 'x' = 'alle') {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const mal = vis ? 1 : 0.0001;
        const na = akse === 'x' ? g.scale.x : g.scale.y;
        const s = hopp.current ? mal : na + (mal - na) * damp(2.5, Math.min(rawDt, 0.05));
        if (akse === 'x') g.scale.x = s;
        else g.scale.setScalar(s);
        g.visible = s > 0.002;
    });
    return ref;
}

/** Emissive-glød som glir mot målet. */
function useGlod(lys: boolean, hopp: MutableRefObject<boolean>) {
    const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const verdi = useRef(0);
    useFrame((_, rawDt) => {
        const mal = lys ? 1 : 0;
        verdi.current = hopp.current
            ? mal
            : verdi.current + (mal - verdi.current) * damp(2.5, Math.min(rawDt, 0.05));
        for (const m of mats.current) if (m) m.emissiveIntensity = verdi.current * 0.9;
    });
    return (i: number) => (m: THREE.MeshStandardMaterial | null) => {
        mats.current[i] = m;
    };
}

/* ------------------------------------ BAHÁ'Í ----------------------------------- */

const NI = Array.from({ length: 9 }, (_, i) => ((i + 0.5) / 9) * Math.PI * 2);

function Tempelet({ beat, hopp }: { beat: number; hopp: MutableRefObject<boolean> }) {
    const kuppel = useGlod(beat === 2, hopp);
    const dorer = useGlod(beat === 3, hopp);
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color="#7fa36a" roughness={1} />
            </mesh>
            {/* Ni stier inn mot de ni dørene */}
            {NI.map((a, i) => (
                <mesh
                    key={i}
                    rotation={[-Math.PI / 2, 0, -a]}
                    position={[Math.sin(a) * 18, 0.02, Math.cos(a) * 18]}
                >
                    <planeGeometry args={[1.8, 22]} />
                    <meshStandardMaterial
                        ref={dorer(20 + i)}
                        color="#ece6da"
                        emissive="#f59e0b"
                        emissiveIntensity={0}
                    />
                </mesh>
            ))}
            <mesh position={[0, 2.5, 0]}>
                <cylinderGeometry args={[7, 7.2, 5, 9]} />
                <meshStandardMaterial color="#f5f5f4" flatShading />
            </mesh>
            {NI.map((a, i) => (
                <mesh
                    key={i}
                    position={[Math.sin(a) * 6.62, 1.6, Math.cos(a) * 6.62]}
                    rotation={[0, a, 0]}
                >
                    <boxGeometry args={[1.8, 3.2, 0.25]} />
                    <meshStandardMaterial
                        ref={dorer(i)}
                        color="#475569"
                        emissive="#fbbf24"
                        emissiveIntensity={0}
                    />
                </mesh>
            ))}
            <mesh position={[0, 6, 0]}>
                <cylinderGeometry args={[5.6, 6.2, 2, 9]} />
                <meshStandardMaterial color="#e7e5e4" flatShading />
            </mesh>
            <mesh position={[0, 7, 0]}>
                <sphereGeometry args={[5.4, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial
                    ref={kuppel(0)}
                    color="#fafaf9"
                    emissive="#fbbf24"
                    emissiveIntensity={0}
                />
            </mesh>
            <mesh position={[0, 12.8, 0]}>
                <cylinderGeometry args={[0.5, 0.7, 1.2, 9]} />
                <meshStandardMaterial
                    ref={kuppel(1)}
                    color="#fafaf9"
                    emissive="#fbbf24"
                    emissiveIntensity={0}
                />
            </mesh>
            {/* Trær rundt hagen */}
            {Array.from({ length: 18 }, (_, i) => {
                const a = (i / 18) * Math.PI * 2 + 0.17;
                return (
                    <mesh key={i} position={[Math.sin(a) * 31, 2, Math.cos(a) * 31]}>
                        <coneGeometry args={[1.6, 4.5, 8]} />
                        <meshStandardMaterial color="#3f6b3a" />
                    </mesh>
                );
            })}
        </group>
    );
}

/* -------------------------------- KIRKE UTEN KORS -------------------------------- */

function Kirken({ beat, hopp }: { beat: number; hopp: MutableRefObject<boolean> }) {
    const kors = useSkala(false, hopp);
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color="#86a86b" roughness={1} />
            </mesh>
            <mesh position={[4, 2.6, 0]}>
                <boxGeometry args={[16, 5.2, 11]} />
                <meshStandardMaterial color="#d9c2a3" />
            </mesh>
            {/* Saltak: to skrå plater */}
            {[-1, 1].map((s) => (
                <mesh key={s} position={[4, 6.6, s * 2.9]} rotation={[s * 0.62, 0, 0]}>
                    <boxGeometry args={[16.6, 0.3, 7]} />
                    <meshStandardMaterial color="#57534e" />
                </mesh>
            ))}
            {Array.from({ length: 5 }, (_, i) => (
                <mesh key={i} position={[-1 + i * 2.8, 2.8, 5.52]}>
                    <boxGeometry args={[1.2, 2.6, 0.1]} />
                    <meshStandardMaterial
                        color="#bfdbfe"
                        emissive="#93c5fd"
                        emissiveIntensity={0.25}
                    />
                </mesh>
            ))}
            {/* Tårnet med spir */}
            <mesh position={[-6, 4.5, 0]}>
                <boxGeometry args={[3, 9, 3]} />
                <meshStandardMaterial color="#e7d8c2" />
            </mesh>
            <mesh position={[-6, 9.6, 0]}>
                <boxGeometry args={[2.4, 1.2, 2.4]} />
                <meshStandardMaterial color="#f5f5f4" />
            </mesh>
            <mesh position={[-6, 13.2, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[1.6, 6, 4]} />
                <meshStandardMaterial color="#fafaf9" />
            </mesh>
            <group ref={kors} position={[-6, 16.2, 0]}>
                <mesh position={[0, 1.2, 0]}>
                    <boxGeometry args={[0.3, 2.4, 0.3]} />
                    <meshStandardMaterial color="#dc2626" transparent opacity={0.75} />
                </mesh>
                <mesh position={[0, 1.6, 0]}>
                    <boxGeometry args={[1.4, 0.3, 0.3]} />
                    <meshStandardMaterial color="#dc2626" transparent opacity={0.75} />
                </mesh>
            </group>
            {beat === 0 && (
                <Html position={[-3.4, 17.6, 0]} zIndexRange={[20, 0]}>
                    <div className="flex items-center gap-2">
                        <span className="text-red-600 font-black" style={{ fontSize: 44 }}>
                            ✕
                        </span>
                        <Merke tekst="Ikke korset" farge="#b91c1c" />
                    </div>
                </Html>
            )}
        </group>
    );
}

/* -------------------------------- RIKETS SAL OG PÅLEN ------------------------------ */

function Salen({ beat, hopp }: { beat: number; hopp: MutableRefObject<boolean> }) {
    const tverr = useSkala(beat === 0, hopp, 'x');
    const stoler = useRef<THREE.InstancedMesh>(null);
    const plasser = useMemo(() => {
        const l: THREE.Vector3[] = [];
        for (let r = 0; r < 5; r++)
            for (let k = 0; k < 8; k++)
                l.push(v(-5.25 + k * 1.5 + (k >= 4 ? 0.8 : 0) - 0.4, 0.45, 1 + r * 1.6));
        return l;
    }, []);
    useEffect(() => {
        const o = new THREE.Object3D();
        plasser.forEach((p, i) => {
            o.position.copy(p).add(SAL);
            o.updateMatrix();
            stoler.current?.setMatrixAt(i, o.matrix);
        });
        if (stoler.current) stoler.current.instanceMatrix.needsUpdate = true;
    }, [plasser]);
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color="#86a86b" roughness={1} />
            </mesh>
            {/* Pålen på plenen: tverrbjelken forsvinner */}
            <group position={[-12, 0, 0]}>
                <mesh position={[0, 3.6, 0]}>
                    <boxGeometry args={[0.55, 7.2, 0.55]} />
                    <meshStandardMaterial color="#6b4423" roughness={0.9} />
                </mesh>
                <group ref={tverr} position={[0, 5.4, 0]}>
                    <mesh>
                        <boxGeometry args={[4, 0.5, 0.5]} />
                        <meshStandardMaterial color="#6b4423" roughness={0.9} />
                    </mesh>
                </group>
            </group>
            {/* Rikets sal: lav og enkel, som en skole */}
            <mesh position={[6, 2.1, -2]}>
                <boxGeometry args={[18, 4.2, 10]} />
                <meshStandardMaterial color="#e7e5e4" />
            </mesh>
            <mesh position={[6, 4.35, -2]}>
                <boxGeometry args={[18.6, 0.3, 10.6]} />
                <meshStandardMaterial color="#78716c" />
            </mesh>
            {Array.from({ length: 6 }, (_, i) => (
                <mesh key={i} position={[-1.5 + i * 3, 2.4, 3.02]}>
                    <boxGeometry args={[1.8, 1.4, 0.08]} />
                    <meshStandardMaterial
                        color="#93c5fd"
                        emissive="#60a5fa"
                        emissiveIntensity={0.2}
                    />
                </mesh>
            ))}
            <mesh position={[6, 1.3, 3.02]}>
                <boxGeometry args={[1.8, 2.6, 0.1]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            {beat === 3 && (
                <Html position={[6, 6.2, 3]} center zIndexRange={[20, 0]}>
                    <Merke tekst="Rikets sal" farge={FARGE.jehova} />
                </Html>
            )}
            {beat === 1 && (
                <Html position={[-12, 1.6, 0.6]} center zIndexRange={[20, 0]}>
                    <Merke tekst="Jehovas vitner: stauros betyr påle" farge={FARGE.jehova} />
                </Html>
            )}
            {/* Salen innenfra */}
            <group position={SAL.toArray()}>
                <mesh position={[0, 3, 2]}>
                    <boxGeometry args={[16, 6, 18]} />
                    <meshStandardMaterial color="#f5f5f4" side={THREE.BackSide} />
                </mesh>
                <mesh position={[0, 0.02, 2]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[16, 18]} />
                    <meshStandardMaterial color="#a8a29e" />
                </mesh>
                <mesh position={[0, 0.9, -3.6]}>
                    <boxGeometry args={[1.4, 1.8, 0.9]} />
                    <meshStandardMaterial color="#92400e" />
                </mesh>
                <mesh position={[0, 0.25, -4.6]}>
                    <boxGeometry args={[8, 0.5, 3]} />
                    <meshStandardMaterial color="#d6d3d1" />
                </mesh>
                {/* Tavla med årets bibelvers: linjene står for teksten */}
                <mesh position={[0, 4.1, -6.9]}>
                    <planeGeometry args={[7, 1.8]} />
                    <meshStandardMaterial color="#1e3a8a" />
                </mesh>
                {[0, 1].map((i) => (
                    <mesh key={i} position={[i === 0 ? 0 : -0.6, 4.4 - i * 0.6, -6.88]}>
                        <planeGeometry args={[i === 0 ? 5.6 : 4.4, 0.22]} />
                        <meshBasicMaterial color="#e2e8f0" />
                    </mesh>
                ))}
            </group>
            <instancedMesh
                ref={stoler}
                args={[undefined, undefined, plasser.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 0.9, 1]} />
                <meshStandardMaterial color="#1e40af" />
            </instancedMesh>
            {beat >= 4 && (
                <Html position={[SAL.x, SAL.y + 5.6, SAL.z - 6.9]} center zIndexRange={[20, 0]}>
                    <Merke tekst="Årets bibelvers" farge={FARGE.jehova} />
                </Html>
            )}
            <pointLight
                position={[SAL.x, SAL.y + 5.5, SAL.z + 2]}
                intensity={30}
                distance={22}
                color="#fff7ed"
            />
        </group>
    );
}

/* ------------------------------------- SCENEN ------------------------------------- */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { tid, hopp } = useBeatTid(beat, playing);
    const fokus = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = kamera(modus, beat, tid.current);
        const langt = camera.position.distanceTo(mal.pos) > 80;
        if (forste.current || langt || (hopp.current && !playing)) {
            camera.position.copy(mal.pos);
            fokus.current.copy(mal.se);
            forste.current = false;
        } else {
            const k = playing ? damp(1.3, dt) : 1;
            camera.position.lerp(mal.pos, k);
            fokus.current.lerp(mal.se, k);
        }
        camera.lookAt(fokus.current);
    });
    const farge = '#cfe3f3';
    return (
        <>
            <color attach="background" args={[farge]} />
            <fog attach="fog" args={[farge, 70, 200]} />
            <hemisphereLight args={['#ffffff', '#6b7c55', 1.1]} />
            <directionalLight position={[20, 35, 25]} intensity={1.3} />
            {modus === 'bahai' && <Tempelet beat={beat} hopp={hopp} />}
            {modus === 'sdh' && <Kirken beat={beat} hopp={hopp} />}
            {modus === 'jv' && <Salen beat={beat} hopp={hopp} />}
        </>
    );
}

const TEKST: Record<Modus, string[]> = {
    bahai: [
        "Et bahá'í-tempel",
        'Tre nyere bevegelser',
        'Én kuppel: Gud og menneskene hører sammen',
        'Ni dører: ulike veier inn til det samme',
        'Rådet som styrer: ni medlemmer',
        'Året: 19 måneder med 19 dager',
    ],
    sdh: [
        'Mormonismen: kjent på det de ikke bruker',
        'Kirken selv: ingen kors på byggene eller inne',
        'Vekten ligger på Kristus som lever',
    ],
    jv: [
        'Jehovas vitner: nei til korset',
        'Jehovas vitner: ordet er stauros',
        'Jehovas vitner: korset kom fra andre religioner',
        'Laget for å lese Bibelen sammen',
        'Inne i Rikets sal',
    ],
};

function Kort({ children, plass }: { children: ReactNode; plass: CSSProperties }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute px-6 py-4 rounded-2xl bg-white/95 shadow-xl"
            style={plass}
        >
            {children}
        </motion.div>
    );
}

const SLEKT = [
    { fra: 'Sjia-islam', til: "Bahá'í", farge: FARGE.bahai },
    { fra: 'Kristendommen', til: 'Mormonismen', farge: FARGE.mormon },
    { fra: 'Kristendommen', til: 'Jehovas vitner', farge: FARGE.jehova },
];

function Kortene({ modus, beat }: { modus: Modus; beat: number }) {
    return (
        <AnimatePresence>
            {modus === 'bahai' && beat === 1 && (
                <Kort key="slekt" plass={{ left: '4%', top: '22%' }}>
                    {SLEKT.map((s) => (
                        <div
                            key={s.til}
                            className="flex items-center gap-3 text-3xl font-bold py-1.5"
                        >
                            <span className="text-slate-500">{s.fra}</span>
                            <span className="text-slate-400">→</span>
                            <span className="font-black" style={{ color: s.farge }}>
                                {s.til}
                            </span>
                        </div>
                    ))}
                    <div className="mt-3 text-2xl font-black text-slate-800">
                        Mellom 6 og 15 millioner medlemmer hver
                    </div>
                    <div className="text-2xl font-bold text-slate-600">
                        mye mindre enn religionene de kom fra
                    </div>
                </Kort>
            )}
            {modus === 'bahai' && beat === 3 && (
                <Kort key="dorer" plass={{ left: '4%', bottom: '8%' }}>
                    <div className="text-4xl font-black" style={{ color: FARGE.bahai }}>
                        9 dører
                    </div>
                    <div className="text-2xl font-bold text-slate-700">
                        alle religioner er veier inn
                    </div>
                </Kort>
            )}
            {modus === 'bahai' && beat === 4 && (
                <Kort key="rad" plass={{ left: '4%', top: '24%' }}>
                    <svg viewBox="-120 -120 240 240" style={{ width: 230, height: 230 }}>
                        {Array.from({ length: 9 }, (_, i) => {
                            const a = (i / 9) * Math.PI * 2;
                            const x = Math.sin(a) * 85;
                            const y = -Math.cos(a) * 85;
                            return (
                                <motion.g
                                    key={i}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.2 + i * 0.15 }}
                                >
                                    <circle cx={x} cy={y - 10} r={11} fill={FARGE.bahai} />
                                    <path
                                        d={`M ${x - 15} ${y + 18} Q ${x} ${y - 4} ${x + 15} ${y + 18} Z`}
                                        fill={FARGE.bahai}
                                    />
                                </motion.g>
                            );
                        })}
                    </svg>
                    <div className="text-3xl font-black text-center" style={{ color: FARGE.bahai }}>
                        Rådet: 9 medlemmer
                    </div>
                </Kort>
            )}
            {modus === 'bahai' && beat === 5 && (
                <Kort key="kalender" plass={{ left: '4%', top: '19%' }}>
                    <div
                        className="grid gap-[3px]"
                        style={{ gridTemplateColumns: 'repeat(19, 13px)', width: 19 * 13 + 18 * 3 }}
                    >
                        {Array.from({ length: 19 * 19 }, (_, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 + Math.floor(i / 19) * 0.12 }}
                                style={{
                                    width: 13,
                                    height: 13,
                                    borderRadius: 2,
                                    background: i % 19 === 0 ? '#f59e0b' : FARGE.bahai,
                                }}
                            />
                        ))}
                    </div>
                    <div className="mt-2 text-2xl font-black text-slate-800">
                        19 måneder (rader)
                    </div>
                    <div className="text-2xl font-bold text-slate-600">med 19 dager hver</div>
                </Kort>
            )}
            {modus === 'sdh' && beat === 1 && (
                <Kort key="ikke" plass={{ right: '4%', bottom: '8%' }}>
                    {['På byggene', 'I kirkerommene', 'I klasserommene'].map((t) => (
                        <div
                            key={t}
                            className="flex items-center gap-3 text-3xl font-bold text-slate-800 py-0.5"
                        >
                            <span className="text-red-600 font-black">✕</span>
                            <span>{t}</span>
                        </div>
                    ))}
                    <div className="mt-1 text-2xl font-bold text-slate-500">
                        Intet kors, skriver kirken selv
                    </div>
                </Kort>
            )}
            {modus === 'sdh' && beat === 2 && (
                <Kort key="bilde" plass={{ left: '4%', top: '22%' }}>
                    <div className="flex items-center gap-5">
                        <div
                            style={{
                                width: 120,
                                height: 150,
                                border: '10px solid #b45309',
                                background:
                                    'radial-gradient(circle at 50% 40%, #fef9c3 0%, #fde68a 45%, #f59e0b 100%)',
                            }}
                        />
                        <div>
                            <div className="text-2xl font-bold text-slate-500">
                                Kirkens offisielle symbol:
                            </div>
                            <div className="text-3xl font-black" style={{ color: FARGE.mormon }}>
                                et bilde av Kristus
                            </div>
                            <div className="text-3xl font-black" style={{ color: FARGE.mormon }}>
                                som lever
                            </div>
                        </div>
                    </div>
                </Kort>
            )}
            {modus === 'jv' && beat === 2 && (
                <Kort key="andre" plass={{ right: '4%', bottom: '8%' }}>
                    <div className="text-2xl font-bold text-slate-500">Jehovas vitner mener:</div>
                    <div className="text-3xl font-black" style={{ color: FARGE.jehova }}>
                        Korset kom fra andre religioner
                    </div>
                    <div className="text-3xl font-black" style={{ color: FARGE.jehova }}>
                        inn i kristendommen senere
                    </div>
                </Kort>
            )}
            {modus === 'jv' && beat === 3 && (
                <Kort key="skole" plass={{ left: '4%', bottom: '8%' }}>
                    <div className="text-3xl font-black text-slate-800">Mer som et skolebygg</div>
                    <div className="text-2xl font-bold text-slate-600">enn som en kirke</div>
                </Kort>
            )}
        </AnimatePresence>
    );
}

export function SymbolerTempel3D({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'bahai';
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
                camera={{ fov: 45, near: 0.2, far: 700, position: [30, 22, 34] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Kortene modus={modus} beat={beat} />
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
