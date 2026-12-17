import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { Teller } from '../shared';
import { Brikke } from './Brikke';
import { FARGE, damp, v } from './felles';

/**
 * Gangen med døra i enden, i 3D. Samme gang går igjen gjennom filmen, for poenget er at
 * bildet er det samme mens musikken skifter.
 *
 * «dor»: en person går fram til en lukket dør. Lyset skifter med melodien: varmt og gult
 * (fest?), mørkt og kaldt (fare?), og til slutt de to side om side.
 * «radio»: personen skrur på en radio og hører musikken (diegetisk). Så en ramme rundt hele
 * gangen (filmens verden), og noter som kommer utenfra, bare til deg.
 * «morder»: en mørk skikkelse med sin melodi, så tom gang der bare melodien er igjen.
 * «forsok»: gangen med høye vinduer fra forsøket i Roma. En mann går, ser ut, og er borte.
 */

type Modus = 'dor' | 'radio' | 'morder' | 'forsok';

const DOR_Z = -16;
const LENGDE = 30;
const MIDT_Z = DOR_Z + LENGDE / 2;

interface Kamera {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kamera(modus: Modus, beat: number, t: number): Kamera {
    if (modus === 'dor') {
        switch (beat) {
            case 0:
                return { pos: v(1.2, 2.6, 11 - Math.min(t, 8) * 0.9), se: v(0, 1.3, DOR_Z) };
            case 3:
                return { pos: v(0, 2.2, -6), se: v(0, 1.4, DOR_Z) };
            default:
                return { pos: v(1.1, 2, -8.5 - Math.min(t, 6) * 0.25), se: v(0, 1.3, DOR_Z) };
        }
    }
    if (modus === 'radio') {
        switch (beat) {
            case 0:
                return { pos: v(-1.4, 2.5, -0.5), se: v(0.8, 1.2, -5.2) };
            case 1:
                return { pos: v(-1.3, 2.2, -2.2), se: v(0.9, 1.3, -5.2) };
            case 2:
            case 3:
                return { pos: v(-1.5, 2.6, 0.5), se: v(0.8, 1.2, -5.2) };
            default: {
                const z = figurZRadio(t);
                return { pos: v(0.9, 2.3, z + 4.5), se: v(-0.4, 1.1, z - 2) };
            }
        }
    }
    if (modus === 'morder') {
        switch (beat) {
            case 0:
                return { pos: v(1.4, 2.2, 4), se: v(0, 1.4, -4) };
            case 1:
                return { pos: v(0, 2.3, 8), se: v(0, 1.4, DOR_Z) };
            default:
                return { pos: v(0, 1.9, 2 - Math.min(t, 8) * 0.8), se: v(0, 1.3, DOR_Z) };
        }
    }
    switch (beat) {
        case 0:
        case 1:
            return { pos: v(-1.2, 2.6, 10 - Math.min(t, 8) * 0.2), se: v(0.4, 1.6, -6) };
        case 2:
            return { pos: v(-1.3, 2.3, 9), se: v(0.6, 1.5, -4) };
        default:
            return { pos: v(-1.2, 2.4, 8 - Math.min(t, 8) * 0.3), se: v(0.6, 1.6, -8) };
    }
}

/** Personen løper mot døra i radio-beat 4. Kameraet følger med samme funksjon (§3c punkt 36). */
function figurZRadio(t: number) {
    return 7 - Math.min(t, 7) * 2.4;
}

interface Figur {
    x: number;
    z: number;
    rot: number;
    synlig: boolean;
    gar: number;
}

function figurFor(modus: Modus, beat: number, t: number): Figur {
    if (modus === 'dor') {
        if (beat === 0) {
            const z = Math.max(DOR_Z + 2.2, 6 - t * 2.2);
            return { x: 0, z, rot: Math.PI, synlig: true, gar: z > DOR_Z + 2.2 ? 1 : 0 };
        }
        return { x: 0, z: DOR_Z + 2.2, rot: Math.PI, synlig: true, gar: 0 };
    }
    if (modus === 'radio') {
        if (beat <= 3) return { x: 0.3, z: -5.2, rot: Math.PI / 2, synlig: true, gar: 0 };
        const z = figurZRadio(t);
        return { x: -0.4, z, rot: Math.PI, synlig: true, gar: 2 };
    }
    if (modus === 'morder') {
        return { x: 0.2, z: -6, rot: 0, synlig: beat === 0, gar: 0 };
    }
    if (beat === 2) {
        const z = 4 - Math.min(t, 1.6) * 2.8;
        const ved = t > 1.6;
        return { x: ved ? 0.9 : 0, z, rot: ved ? -Math.PI / 2 : Math.PI, synlig: true, gar: ved ? 0 : 0.6 };
    }
    return { x: 0, z: 5, rot: Math.PI, synlig: beat <= 1, gar: 0 };
}

function useBeatTid(beat: number) {
    const tid = useRef(0);
    const forrige = useRef(beat);
    return (dt: number) => {
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        return tid.current;
    };
}

/** En enkel person: kropp, hode, armer og bein. */
function Person({
    modus,
    beat,
    playing,
    farge,
    hatt = false,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
    farge: string;
    hatt?: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const beinV = useRef<THREE.Group>(null);
    const beinH = useRef<THREE.Group>(null);
    const armV = useRef<THREE.Group>(null);
    const armH = useRef<THREE.Group>(null);
    const klokke = useBeatTid(beat);
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        const t = klokke(dt);
        const f = figurFor(modus, beat, t);
        const g = ref.current;
        if (!g) return;
        g.visible = f.synlig;
        g.position.set(f.x, 0, f.z);
        g.rotation.y = f.rot;
        const sving = Math.sin(t * (f.gar > 1 ? 11 : 7)) * 0.55 * Math.min(f.gar, 1.2);
        if (beinV.current) beinV.current.rotation.x = sving;
        if (beinH.current) beinH.current.rotation.x = -sving;
        if (armV.current) armV.current.rotation.x = -sving * 0.8;
        if (armH.current) armH.current.rotation.x = sving * 0.8;
    });
    return (
        <group ref={ref}>
            <mesh position={[0, 1.15, 0]}>
                <cylinderGeometry args={[0.24, 0.3, 0.85, 20]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.78, 0]}>
                <sphereGeometry args={[0.2, 32, 24]} />
                <meshStandardMaterial color="#f1c9a5" />
            </mesh>
            {hatt && (
                <group position={[0, 1.95, 0]}>
                    <mesh>
                        <cylinderGeometry args={[0.32, 0.32, 0.03, 24]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                    <mesh position={[0, 0.11, 0]}>
                        <cylinderGeometry args={[0.17, 0.19, 0.22, 24]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                </group>
            )}
            {[
                { r: beinV, x: -0.11 },
                { r: beinH, x: 0.11 },
            ].map((b) => (
                <group key={b.x} ref={b.r} position={[b.x, 0.75, 0]}>
                    <mesh position={[0, -0.37, 0]}>
                        <boxGeometry args={[0.15, 0.75, 0.17]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                </group>
            ))}
            {[
                { r: armV, x: -0.33 },
                { r: armH, x: 0.33 },
            ].map((a) => (
                <group key={a.x} ref={a.r} position={[a.x, 1.5, 0]}>
                    <mesh position={[0, -0.32, 0]}>
                        <boxGeometry args={[0.11, 0.64, 0.13]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

/** En note i 3D: hode, hals og fane. */
function Note({
    pos,
    farge,
    skala = 1,
    fase = 0,
    playing,
}: {
    pos: [number, number, number];
    farge: string;
    skala?: number;
    fase?: number;
    playing: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(fase);
    useFrame((_, raw) => {
        tid.current += playing ? Math.min(raw, 0.05) : 0;
        if (ref.current) {
            ref.current.position.y = pos[1] + Math.sin(tid.current * 1.6 + fase) * 0.12;
        }
    });
    return (
        <group ref={ref} position={pos} scale={skala}>
            <mesh rotation={[0, 0, 0.45]} scale={[1.35, 1, 0.6]}>
                <sphereGeometry args={[0.13, 24, 16]} />
                <meshBasicMaterial color={farge} />
            </mesh>
            <mesh position={[0.15, 0.32, 0]}>
                <boxGeometry args={[0.04, 0.62, 0.04]} />
                <meshBasicMaterial color={farge} />
            </mesh>
            <mesh position={[0.25, 0.56, 0]} rotation={[0, 0, -0.6]}>
                <boxGeometry args={[0.24, 0.07, 0.04]} />
                <meshBasicMaterial color={farge} />
            </mesh>
        </group>
    );
}

/** Lyset som siver ut under døra. Fargen følger melodien. */
function lysUnderDor(modus: Modus, beat: number) {
    if (modus === 'dor' && beat === 1) return '#fbbf24';
    if (modus === 'dor' && beat === 2) return '#ef4444';
    if (modus === 'morder' && beat >= 1) return '#ef4444';
    return '#cbd5e1';
}

function Gangen({ modus, beat }: { modus: Modus; beat: number }) {
    const vinduer = modus === 'forsok';
    const vegg = modus === 'morder' ? '#94a3b8' : '#e7dcc8';
    const gulv = modus === 'morder' ? '#64748b' : '#b9a27f';
    const dorApen = modus === 'morder' && beat >= 1;
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, MIDT_Z]}>
                <planeGeometry args={[4, LENGDE]} />
                <meshStandardMaterial color={gulv} />
            </mesh>
            {/* Løper på gulvet, så retningen mot døra synes. */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, MIDT_Z]}>
                <planeGeometry args={[1.4, LENGDE]} />
                <meshStandardMaterial color={modus === 'morder' ? '#475569' : '#9f1239'} />
            </mesh>
            {[-2.1, 2.1].map((x) => (
                <mesh key={x} position={[x, 1.6, MIDT_Z]}>
                    <boxGeometry args={[0.2, 3.2, LENGDE]} />
                    <meshStandardMaterial color={vegg} />
                </mesh>
            ))}
            {/* Høye vinduer på venstre vegg (forsøket). */}
            {vinduer &&
                [-10, -6, -2, 2].map((z) => (
                    <mesh key={z} position={[1.99, 1.75, z]} rotation={[0, -Math.PI / 2, 0]}>
                        <planeGeometry args={[1.4, 2.5]} />
                        <meshBasicMaterial color="#e0f2fe" />
                    </mesh>
                ))}
            {/* Endeveggen med døra. */}
            <mesh position={[0, 1.6, DOR_Z - 0.1]}>
                <boxGeometry args={[4.4, 3.2, 0.2]} />
                <meshStandardMaterial color={vegg} />
            </mesh>
            <mesh position={[0, 1.1, DOR_Z + 0.02]}>
                <boxGeometry args={[1.3, 2.3, 0.08]} />
                <meshStandardMaterial color="#3f2a1d" />
            </mesh>
            <group position={[-0.55, 1.1, DOR_Z + 0.08]} rotation={[0, dorApen ? 0.5 : 0, 0]}>
                <mesh position={[0.55, 0, 0]}>
                    <boxGeometry args={[1.1, 2.15, 0.08]} />
                    <meshStandardMaterial color="#7c4a2a" />
                </mesh>
                <mesh position={[0.95, 0, 0.08]}>
                    <sphereGeometry args={[0.06, 16, 12]} />
                    <meshStandardMaterial color="#facc15" />
                </mesh>
            </group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, DOR_Z + 0.35]}>
                <planeGeometry args={[1.1, 0.5]} />
                <meshBasicMaterial color={lysUnderDor(modus, beat)} transparent opacity={0.85} />
            </mesh>
        </group>
    );
}

function Radio({ pa }: { pa: boolean }) {
    return (
        <group position={[1.35, 0, -5.2]}>
            <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[0.7, 0.9, 0.7]} />
                <meshStandardMaterial color="#8b5e34" />
            </mesh>
            <mesh position={[0, 1.08, 0]}>
                <boxGeometry args={[0.55, 0.36, 0.3]} />
                <meshStandardMaterial color="#b91c1c" />
            </mesh>
            <mesh position={[-0.28, 1.08, 0]} rotation={[0, Math.PI / 2, 0]}>
                <circleGeometry args={[0.11, 24]} />
                <meshBasicMaterial color={pa ? '#fde047' : '#1f2937'} />
            </mesh>
        </group>
    );
}

function Kamerastyring({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const klokke = useBeatTid(beat);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        const t = klokke(dt);
        const mal = kamera(modus, beat, t);
        if (forste.current) {
            camera.position.copy(mal.pos);
            se.current.copy(mal.se);
            forste.current = false;
        } else {
            const k = modus === 'radio' && beat === 4 ? 6 : 1.4;
            camera.position.x = damp(camera.position.x, mal.pos.x, k, dt);
            camera.position.y = damp(camera.position.y, mal.pos.y, k, dt);
            camera.position.z = damp(camera.position.z, mal.pos.z, k, dt);
            se.current.x = damp(se.current.x, mal.se.x, k, dt);
            se.current.y = damp(se.current.y, mal.se.y, k, dt);
            se.current.z = damp(se.current.z, mal.se.z, k, dt);
        }
        camera.lookAt(se.current);
    });
    return null;
}

function bakgrunn(modus: Modus, beat: number) {
    if (modus === 'dor') return beat === 1 ? '#fde7a8' : beat === 2 ? '#3b3a5c' : '#e8e2d6';
    if (modus === 'morder') return '#4b5563';
    if (modus === 'forsok') return '#eef6fb';
    return '#efe7d8';
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const farge = bakgrunn(modus, beat);
    const mork = (modus === 'dor' && beat === 2) || modus === 'morder';
    const varm = modus === 'dor' && beat === 1;
    const noter: { pos: [number, number, number]; farge: string; skala?: number }[] = [];
    if (modus === 'dor' && beat === 1) {
        noter.push(
            { pos: [-1, 1.7, -14.8], farge: FARGE.lys },
            { pos: [1, 2.1, -14.6], farge: FARGE.lys },
            { pos: [-0.6, 2.6, -15.2], farge: FARGE.lys }
        );
    }
    if (modus === 'dor' && beat === 2) {
        noter.push(
            { pos: [-1.1, 1.6, -14.8], farge: FARGE.mork, skala: 1.2 },
            { pos: [1, 2, -14.6], farge: FARGE.mork, skala: 1.2 }
        );
    }
    if (modus === 'radio' && beat === 1) {
        noter.push(
            { pos: [1.3, 1.5, -4.5], farge: FARGE.musikk },
            { pos: [1.1, 1.8, -5.6], farge: FARGE.musikk },
            { pos: [0.9, 2.05, -4.9], farge: FARGE.musikk }
        );
    }
    if (modus === 'radio' && beat === 2) {
        noter.push({ pos: [1.3, 1.5, -4.6], farge: FARGE.musikk }, { pos: [1.1, 1.8, -5.5], farge: FARGE.musikk });
    }
    if (modus === 'morder' && beat >= 0) {
        const z0 = beat === 0 ? -6 : -10;
        noter.push(
            { pos: [-0.8, 2.3, z0 + 0.6], farge: FARGE.fare, skala: 1.2 },
            { pos: [0.9, 2.6, z0 - 0.4], farge: FARGE.fare, skala: 1.2 },
            { pos: [0, 2.9, z0 - 1.6], farge: FARGE.fare, skala: 1.2 }
        );
    }
    return (
        <>
            <color attach="background" args={[farge]} />
            <fog attach="fog" args={[farge, 30, 90]} />
            <hemisphereLight
                args={[varm ? '#fff3c4' : mork ? '#c7d2fe' : '#fffaf0', '#8b7d6b', mork ? 1.1 : 1.5]}
            />
            <directionalLight position={[6, 12, 8]} intensity={mork ? 0.5 : 1.1} />
            <Kamerastyring modus={modus} beat={beat} playing={playing} />
            <Gangen modus={modus} beat={beat} />
            {modus === 'radio' && <Radio pa={beat >= 1 && beat <= 2} />}
            <Person
                modus={modus}
                beat={beat}
                playing={playing}
                farge={modus === 'morder' ? '#1f2937' : FARGE.person}
                hatt={modus === 'morder'}
            />
            {noter.map((n, i) => (
                <Note
                    key={`${modus}-${beat}-${i}`}
                    pos={n.pos}
                    farge={n.farge}
                    skala={n.skala}
                    fase={i * 1.7}
                    playing={playing}
                />
            ))}
        </>
    );
}

const TEKST: Record<Modus, (string | null)[]> = {
    dor: ['En gang. En lukket dør.', 'Rask, lys melodi', 'Dyp brumming, skurrende fioliner', 'Samme bilde. To historier.'],
    radio: [
        'Kan personen høre musikken?',
        'Ja: musikken kommer fra radioen',
        'Diegese: filmens egen verden',
        'Nei: bare du hører den',
        'Trommene er bare for deg',
    ],
    morder: ['Morderens melodi', 'Bare melodien er igjen', 'Du ser ham ikke'],
    forsok: ['Forsøket fra Roma Tre-universitetet, 2020', 'Alle så det samme klippet', 'En mann går bortover en gang', 'Ingenting dramatisk skjer'],
};

/** Kort med et spørsmål eller svar nederst i bildet. */
function Kort({ tekst, farge, mork = false }: { tekst: string; farge: string; mork?: boolean }) {
    return (
        <div
            className="px-5 py-3 rounded-2xl shadow-xl font-display font-bold text-3xl text-center"
            style={{ background: mork ? '#1e1b4b' : '#ffffff', color: mork ? '#ffffff' : '#0f172a', border: `4px solid ${farge}` }}
        >
            {tekst}
        </div>
    );
}

/** Store noter som DOM, i bildekanten: musikk som kommer utenfra filmens verden. */
function UtenfraNoter({ trommer }: { trommer: boolean }) {
    const tegn = ['♪', '♫', '♪'];
    return (
        <div className="absolute inset-x-0 bottom-[6%] flex justify-center gap-10 pointer-events-none">
            {tegn.map((s, i) => (
                <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + i * 0.25 }}
                    className="flex items-center justify-center rounded-full shadow-xl"
                    style={{ width: 92, height: 92, background: FARGE.lys, fontSize: 52, color: '#1e1b4b' }}
                >
                    {s}
                </motion.div>
            ))}
            <div className="flex items-center">
                <div
                    className="px-4 py-2 rounded-xl font-display font-bold text-2xl shadow-lg"
                    style={{ background: '#1e1b4b', color: '#ffffff' }}
                >
                    {trommer ? 'Trommer: bare til deg' : 'Til deg i salen'}
                </div>
            </div>
        </div>
    );
}

export function FilmmusikkGangen({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'dor';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    const morkTone = (modus === 'dor' && beat === 2) || modus === 'morder';
    return (
        <div className="absolute inset-0">
            <Canvas resize={{ offsetSize: true }} dpr={dpr} camera={{ fov: 50, near: 0.1, far: 200, position: [1, 2.6, 11] }}>
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} tone={morkTone ? 'mork' : 'lys'} />
            <AnimatePresence>
                {modus === 'dor' && beat === 1 && (
                    <motion.div key="fest" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-[8%] flex justify-center">
                        <Kort tekst="Bak døra: en fest?" farge={FARGE.lys} />
                    </motion.div>
                )}
                {modus === 'dor' && beat === 2 && (
                    <motion.div key="fare" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-[8%] flex justify-center">
                        <Kort tekst="Bak døra: noe farlig?" farge={FARGE.fare} mork />
                    </motion.div>
                )}
                {modus === 'dor' && beat === 3 && (
                    <motion.div key="begge" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-[8%] flex justify-center gap-6">
                        <Kort tekst="Lys melodi: fest?" farge={FARGE.lys} />
                        <Kort tekst="Mørk melodi: fare?" farge={FARGE.fare} mork />
                    </motion.div>
                )}
                {modus === 'radio' && beat === 0 && (
                    <motion.div key="sp" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-[8%] flex justify-center">
                        <Kort tekst="Ja eller nei?" farge={FARGE.musikk} />
                    </motion.div>
                )}
                {modus === 'radio' && beat === 2 && (
                    <motion.div key="dieg" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-[5%] bottom-[10%]">
                        <Kort tekst="Diegetisk musikk: personen hører den" farge="#d97706" />
                    </motion.div>
                )}
                {modus === 'radio' && beat >= 3 && <UtenfraNoter key={`ut-${beat}`} trommer={beat === 4} />}
                {modus === 'radio' && beat === 3 && (
                    <motion.div key="ikke" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute right-[4%] top-[20%]">
                        <Kort tekst="Ikke-diegetisk" farge={FARGE.lys} mork />
                    </motion.div>
                )}
                {modus === 'morder' && beat === 0 && (
                    <motion.div key="kob" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-[8%] flex justify-center">
                        <Kort tekst="Melodi + morder: koblet" farge={FARGE.fare} mork />
                    </motion.div>
                )}
                {modus === 'morder' && beat === 2 && (
                    <motion.div key="nar" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-[8%] flex justify-center">
                        <Kort tekst="Men du vet: han er i nærheten" farge={FARGE.fare} mork />
                    </motion.div>
                )}
                {modus === 'forsok' && beat === 1 && (
                    <motion.div key="ant" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-[8%] flex justify-center gap-5">
                        <Teller verdi={118} etikett="personer i forsøket" />
                        <div className="px-5 py-3 rounded-2xl bg-white/95 shadow-xl text-center">
                            <div className="text-4xl md:text-5xl font-black text-slate-900">under 2 min</div>
                            <div className="text-sm md:text-base font-semibold" style={{ color: '#475569' }}>
                                langt klipp
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            {modus === 'forsok' && (
                <Oversiktskart
                    utsnitt={[
                        [12.2, 41.7],
                        [12.7, 42.1],
                    ]}
                    omrade={[
                        [-2, 36],
                        [22, 48],
                    ]}
                    plassering="nede-venstre"
                    synlig={beat === 0}
                    etikett="Roma Tre-universitetet"
                />
            )}
        </div>
    );
}
