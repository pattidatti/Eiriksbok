import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * 3D-scenene i filmen om dygdsetikk.
 * «elva»: en person hopper i den iskalde elva for å redde en hund.
 * «veien»: den gylne middelvei, en vei med en grøft på hver side (feighet og dumdristighet).
 * «veiskille»: fronesis, et veiskille uten skilt, og den eldre som går foran.
 * «treet»: eudaimonia, eiketreet som vokser, kniven som skjærer, og bystaten rundt.
 */

type Modus = 'elva' | 'veien' | 'veiskille' | 'treet';

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'elva') {
        switch (beat) {
            case 0:
                return { pos: v(14 - rolig(t) * 0.2, 7, 16), se: v(0, 0, 0) };
            case 1:
                return { pos: v(9, 4.5, 13), se: v(-0.5, 0.2, 2) };
            case 2:
                return { pos: v(5, 3, 7.5), se: v(0.4, -0.2, 0.5) };
            default:
                return { pos: v(-6 + rolig(t) * 0.15, 3.6, 13.5), se: v(0, 0.8, 5.6) };
        }
    }
    if (modus === 'veien') {
        switch (beat) {
            case 0:
                return { pos: v(0, 8.5, 12), se: v(0, 1.5, -6) };
            case 1:
                return { pos: v(-6, 6, 7), se: v(3, 1.5, -2) };
            case 2:
                return { pos: v(6, 6, 7), se: v(-3, 1.5, -2) };
            case 3:
                return { pos: v(0, 9, 10), se: v(0, 1.5, -4) };
            default:
                return { pos: v(0, 16, 14 - rolig(t) * 0.2), se: v(0, 0, -10) };
        }
    }
    if (modus === 'veiskille') {
        switch (beat) {
            case 0:
                return { pos: v(0, 5, 13), se: v(0, 1.2, -2) };
            case 1:
            case 2:
                return { pos: v(4.5, 2.6, 6.5), se: v(0, 1.3, 1) };
            case 3:
                return { pos: v(-5, 4, 9), se: v(-0.8, 1, -2) };
            default:
                return { pos: v(0.5, 3, 7.5 - rolig(t) * 0.1), se: v(-1.4, 1.2, -5) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(5, 3, 8), se: v(0, 1.2, 0) };
        case 1:
            return { pos: v(6, 4, 10), se: v(0, 2, 0) };
        case 2:
            return { pos: v(4, 2.6, 7), se: v(1.4, 1, 1.5) };
        case 3:
            return { pos: v(12, 6, 16), se: v(1.4, 2.6, 1) };
        case 4: {
            const a = 0.7 + rolig(t) * 0.04;
            return { pos: v(Math.sin(a) * 26, 13, Math.cos(a) * 26), se: v(0, 2, 0) };
        }
        default:
            return { pos: v(13, 8, 19), se: v(0, 3, 0) };
    }
}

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

/** Beat-klokke: sekunder siden beaten startet, fryser på pause. */
function useBeatKlokke(beat: number, playing: boolean) {
    const sist = useRef(-1);
    const t = useRef(0);
    const tid = useRef(0);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (sist.current !== beat) {
            sist.current = beat;
            t.current = 0;
        }
        t.current += dt;
        tid.current += dt;
    });
    return { t, tid };
}

/** Menneskefigur av primitiver, føttene i origo. */
function Figur({
    farge,
    bein = '#334155',
    har = '#3b2a1a',
    skala = 1,
}: {
    farge: string;
    bein?: string;
    har?: string;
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
            <mesh position={[0, 2.04, -0.04]}>
                <sphereGeometry args={[0.25, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color={har} />
            </mesh>
        </group>
    );
}

function Hund() {
    return (
        <group>
            <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[0.9, 0.38, 0.38]} />
                <meshStandardMaterial color="#a0622d" />
            </mesh>
            <mesh position={[0.55, 0.7, 0]}>
                <boxGeometry args={[0.34, 0.32, 0.32]} />
                <meshStandardMaterial color="#a0622d" />
            </mesh>
            <mesh position={[0.76, 0.64, 0]}>
                <boxGeometry args={[0.16, 0.14, 0.18]} />
                <meshStandardMaterial color="#3b2412" />
            </mesh>
            <mesh position={[0.5, 0.92, 0.12]}>
                <boxGeometry args={[0.1, 0.16, 0.08]} />
                <meshStandardMaterial color="#5c3417" />
            </mesh>
            <mesh position={[0.5, 0.92, -0.12]}>
                <boxGeometry args={[0.1, 0.16, 0.08]} />
                <meshStandardMaterial color="#5c3417" />
            </mesh>
            {[
                [-0.32, 0.12],
                [-0.32, -0.12],
                [0.32, 0.12],
                [0.32, -0.12],
            ].map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x, 0.15, z]}>
                    <boxGeometry args={[0.1, 0.3, 0.1]} />
                    <meshStandardMaterial color="#8a5326" />
                </mesh>
            ))}
            <mesh position={[-0.55, 0.6, 0]} rotation={[0, 0, 0.8]}>
                <boxGeometry args={[0.3, 0.08, 0.08]} />
                <meshStandardMaterial color="#8a5326" />
            </mesh>
        </group>
    );
}

function Gran({ x, z, h = 3 }: { x: number; z: number; h?: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, h * 0.12, 0]}>
                <cylinderGeometry args={[0.12, 0.16, h * 0.25, 7]} />
                <meshStandardMaterial color="#5b4030" />
            </mesh>
            <mesh position={[0, h * 0.55, 0]}>
                <coneGeometry args={[h * 0.28, h * 0.8, 10]} />
                <meshStandardMaterial color="#2f5d3a" />
            </mesh>
        </group>
    );
}

/* ------------------------------------------------------------------ elva */

function Elva({ beat, playing }: { beat: number; playing: boolean }) {
    const person = useRef<THREE.Group>(null);
    const hund = useRef<THREE.Group>(null);
    const ringer = useRef<(THREE.Mesh | null)[]>([]);
    const { t, tid } = useBeatKlokke(beat, playing);

    useFrame(() => {
        const bt = t.current;
        if (person.current) {
            const p = person.current.position;
            if (beat === 0) {
                p.set(-1.5, 0.5, 6.2);
                person.current.rotation.set(0, Math.PI, 0);
            } else if (beat === 1) {
                // Hoppet: fra kanten og ut i vannet ved hunden. Settes rett ut fra tiden.
                const f = THREE.MathUtils.clamp((bt - 0.6) / 1.3, 0, 1);
                p.set(
                    THREE.MathUtils.lerp(-1.5, 0.2, f),
                    0.5 + Math.sin(Math.PI * f) * 1.6 - 1.55 * f,
                    THREE.MathUtils.lerp(6.2, 1.2, f)
                );
                person.current.rotation.set(-0.9 * Math.sin(Math.PI * f), Math.PI, 0);
            } else if (beat === 2) {
                p.set(0.2, -1.05 + Math.sin(tid.current * 2) * 0.04, 1.2);
                person.current.rotation.set(0, Math.PI * 0.85, 0);
            } else {
                p.set(-0.8, 0.5, 5.6);
                person.current.rotation.set(0, 0.5, 0);
            }
        }
        if (hund.current) {
            if (beat <= 2) {
                hund.current.position.set(1, -0.42 + Math.sin(tid.current * 2.4) * 0.05, 0.4);
                hund.current.rotation.set(0, 0.6, 0);
            } else {
                hund.current.position.set(0.4, 0.5, 6);
                hund.current.rotation.set(0, -0.4, 0);
            }
        }
        ringer.current.forEach((r, i) => {
            if (!r) return;
            const f = (tid.current * 0.5 + i / 3) % 1;
            r.scale.setScalar(0.5 + f * 2);
            (r.material as THREE.MeshBasicMaterial).opacity = beat <= 2 ? (1 - f) * 0.7 : 0;
        });
    });

    const vatt = beat >= 3 ? '#1e3a5f' : '#475569';
    return (
        <>
            <color attach="background" args={['#dbe7f0']} />
            <fog attach="fog" args={['#dbe7f0', 30, 80]} />
            <hemisphereLight args={['#ffffff', '#9fb1bf', 1.5]} />
            <directionalLight position={[8, 16, 10]} intensity={1} />
            {/* Elva går på tvers av bildet, med snødekte bredder på begge sider */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
                <planeGeometry args={[120, 9]} />
                <meshStandardMaterial color="#3b78a8" emissive="#1d4f7a" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0, -0.25, 34.5]}>
                <boxGeometry args={[120, 1.5, 60]} />
                <meshStandardMaterial color="#eef3f7" />
            </mesh>
            <mesh position={[0, -0.25, -34.5]}>
                <boxGeometry args={[120, 1.5, 60]} />
                <meshStandardMaterial color="#eef3f7" />
            </mesh>
            {/* Isflak som driver */}
            {[
                [-6, -2, 1.4],
                [-3.4, 2.4, 0.9],
                [4.5, -2.6, 1.2],
                [7.5, 1.6, 1.6],
                [-9, 0.4, 1],
            ].map(([x, z, s]) => (
                <mesh key={`${x}${z}`} position={[x, -0.45, z]} rotation={[0, x, 0]}>
                    <boxGeometry args={[s * 1.4, 0.12, s]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
            ))}
            {[
                [-10, 9],
                [-7, 12],
                [9, 10],
                [12, 8],
                [-12, -9],
                [-4, -10],
                [6, -9],
                [11, -12],
            ].map(([x, z]) => (
                <Gran key={`${x}${z}`} x={x} z={z} h={4} />
            ))}
            <group position={[1, -0.42, 0.4]}>
                {[0, 1, 2].map((i) => (
                    <mesh
                        key={i}
                        rotation={[-Math.PI / 2, 0, 0]}
                        position={[0, -0.05, 0]}
                        ref={(m) => {
                            ringer.current[i] = m;
                        }}
                    >
                        <ringGeometry args={[0.55, 0.68, 32]} />
                        <meshBasicMaterial
                            color="#ffffff"
                            transparent
                            opacity={0}
                            depthWrite={false}
                        />
                    </mesh>
                ))}
            </group>
            <group ref={hund}>
                <Hund />
            </group>
            <group ref={person}>
                <Figur farge="#dc2626" bein={vatt} />
            </group>
        </>
    );
}

/* ------------------------------------------------------------------ veien */

const VEI_B = 3;
const GROFT_B = 3.4;

function Etikett({
    pos,
    tekst,
    tone,
}: {
    pos: [number, number, number];
    tekst: string;
    tone: 'gull' | 'bla' | 'rod' | 'lys';
}) {
    const farger = {
        gull: { background: '#fbbf24', color: '#0f172a' },
        bla: { background: '#475569', color: '#ffffff' },
        rod: { background: '#b91c1c', color: '#ffffff' },
        lys: { background: '#ffffff', color: '#0f172a' },
    } as const;
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div
                className="px-4 py-1.5 rounded-xl font-display font-bold text-2xl shadow-lg whitespace-nowrap select-none"
                style={farger[tone]}
            >
                {tekst}
            </div>
        </Html>
    );
}

function Veien({ beat, playing }: { beat: number; playing: boolean }) {
    const figur = useRef<THREE.Group>(null);
    const stripe = useRef<THREE.MeshStandardMaterial>(null);
    const { t, tid } = useBeatKlokke(beat, playing);
    const [start] = useMemo(() => [new THREE.Vector3(0, 3, 2)], []);

    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        const g = figur.current;
        if (g) {
            // Sidestilling settes rett på plass når beaten starter (guiden §3c punkt 43).
            const x = beat === 1 ? 1.15 : beat === 2 ? -1.15 : 0;
            g.position.x = t.current < 0.05 ? x : damp(g.position.x, x, 6, dt);
            g.position.z = beat >= 4 ? 2 - ((tid.current * 0.6) % 8) : 2;
            g.rotation.z = beat === 1 ? -0.25 : beat === 2 ? 0.2 : 0;
            g.rotation.y = beat === 2 ? 0.6 : 0;
        }
        if (stripe.current) {
            const mal = beat >= 3 ? 0.9 : 0;
            stripe.current.emissiveIntensity = damp(stripe.current.emissiveIntensity, mal, 3, dt);
        }
    });

    const ytre = VEI_B / 2 + GROFT_B;
    return (
        <>
            <color attach="background" args={['#e9edf2']} />
            <fog attach="fog" args={['#e9edf2', 30, 75]} />
            <hemisphereLight args={['#ffffff', '#7c8a6a', 1.5]} />
            <directionalLight position={[6, 14, 8]} intensity={1} />
            {/* Veien: en opphøyd voll i midten */}
            <mesh position={[0, 1.5, -15]}>
                <boxGeometry args={[VEI_B, 3, 60]} />
                <meshStandardMaterial color="#e2b84a" />
            </mesh>
            <mesh position={[0, 3.02, -15]}>
                <boxGeometry args={[0.35, 0.02, 60]} />
                <meshStandardMaterial
                    ref={stripe}
                    color="#fde68a"
                    emissive="#f59e0b"
                    emissiveIntensity={0}
                />
            </mesh>
            {/* Marka utenfor grøftene */}
            <mesh position={[ytre + 15, 1.5, -15]}>
                <boxGeometry args={[30, 3, 60]} />
                <meshStandardMaterial color="#9cbf73" />
            </mesh>
            <mesh position={[-ytre - 15, 1.5, -15]}>
                <boxGeometry args={[30, 3, 60]} />
                <meshStandardMaterial color="#9cbf73" />
            </mesh>
            {/* Grøftene: venstre (for lite) blågrå, høyre (for mye) rød */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[-(VEI_B / 2 + GROFT_B / 2), 0.02, -15]}
            >
                <planeGeometry args={[GROFT_B, 60]} />
                <meshStandardMaterial color="#64748b" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[VEI_B / 2 + GROFT_B / 2, 0.02, -15]}>
                <planeGeometry args={[GROFT_B, 60]} />
                <meshStandardMaterial color="#b45353" />
            </mesh>
            <group ref={figur} position={start}>
                <Figur farge="#2563eb" skala={0.8} />
            </group>
            {(beat === 1 || beat === 3) && (
                <Etikett
                    pos={[VEI_B / 2 + GROFT_B / 2, 0.6, 0.5]}
                    tekst="Dumdristighet: for mye"
                    tone="rod"
                />
            )}
            {beat >= 2 && beat <= 3 && (
                <Etikett
                    pos={[-(VEI_B / 2 + GROFT_B / 2), 0.6, 0.5]}
                    tekst="Feighet: for lite"
                    tone="bla"
                />
            )}
            {beat === 3 && <Etikett pos={[0, 3.1, -1.5]} tekst="Mot" tone="gull" />}
        </>
    );
}

/* -------------------------------------------------------------- veiskille */

function Snakkeboble({ farge, vis }: { farge: string; vis: boolean }) {
    if (!vis) return null;
    return (
        <group position={[0.5, 2.7, 0]}>
            <mesh scale={[0.55, 0.38, 0.2]}>
                <sphereGeometry args={[1, 24, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[-0.25, -0.38, 0]} rotation={[0, 0, 0.6]}>
                <coneGeometry args={[0.1, 0.3, 8]} />
                <meshStandardMaterial color={farge} />
            </mesh>
        </group>
    );
}

function Veiskille({ beat, playing }: { beat: number; playing: boolean }) {
    const ung = useRef<THREE.Group>(null);
    const venn = useRef<THREE.Group>(null);
    const eldre = useRef<THREE.Group>(null);
    const { t } = useBeatKlokke(beat, playing);

    useFrame(() => {
        const bt = t.current;
        if (ung.current) {
            if (beat <= 2) {
                ung.current.position.set(0.5, 0, 1.4);
                ung.current.rotation.set(0, -0.9, 0);
            } else {
                // Følger etter den eldre inn i den venstre veien.
                const f = Math.min(1, bt / 6);
                ung.current.position.set(0.5 - f * 1.4, 0, 1.2 - f * 3.6);
                ung.current.rotation.set(0, Math.PI + 0.35, 0);
            }
        }
        if (venn.current) {
            venn.current.visible = beat >= 1 && beat <= 2;
            venn.current.position.set(-0.9, 0, 0.6);
            // Beat 1: venner som snur seg bort (spøken gikk for langt). Beat 2: vendt mot.
            venn.current.rotation.set(0, beat === 1 ? -2.2 + Math.min(bt, 1.5) * 0.5 : 0.9, 0);
        }
        if (eldre.current) {
            eldre.current.visible = beat >= 3;
            const f = Math.min(1, bt / 6);
            eldre.current.position.set(-0.8 - f * 1.4, 0, 0.6 - f * 3.6);
            eldre.current.rotation.set(0, Math.PI + 0.35, 0);
        }
    });

    return (
        <>
            <color attach="background" args={['#e5e9ee']} />
            <fog attach="fog" args={['#e5e9ee', 10, 34]} />
            <hemisphereLight args={['#ffffff', '#7c8a6a', 1.5]} />
            <directionalLight position={[6, 14, 8]} intensity={0.9} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[120, 120]} />
                <meshStandardMaterial color="#a9c48a" />
            </mesh>
            {/* Veien som deler seg i to */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 6]}>
                <planeGeometry args={[2.4, 12]} />
                <meshStandardMaterial color="#e2c58a" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, -0.38]} position={[-3.3, 0.02, -8.5]}>
                <planeGeometry args={[2.2, 18]} />
                <meshStandardMaterial color="#e2c58a" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0.38]} position={[3.3, 0.02, -8.5]}>
                <planeGeometry args={[2.2, 18]} />
                <meshStandardMaterial color="#e2c58a" />
            </mesh>
            {/* Skiltet uten tekst: ingen regel sier hvilken vei */}
            <group position={[1.6, 0, -0.2]}>
                <mesh position={[0, 1.2, 0]}>
                    <cylinderGeometry args={[0.07, 0.07, 2.4, 8]} />
                    <meshStandardMaterial color="#6b4a2b" />
                </mesh>
                <mesh position={[-0.45, 2.1, 0]} rotation={[0, 0.4, 0]}>
                    <boxGeometry args={[1, 0.3, 0.06]} />
                    <meshStandardMaterial color="#f5f5f4" />
                </mesh>
                <mesh position={[0.45, 1.7, 0]} rotation={[0, -0.4, 0]}>
                    <boxGeometry args={[1, 0.3, 0.06]} />
                    <meshStandardMaterial color="#f5f5f4" />
                </mesh>
            </group>
            {[
                [-8, -2],
                [-7, 6],
                [7, 4],
                [9, -4],
                [0, -14],
                [-12, -10],
                [12, -12],
            ].map(([x, z]) => (
                <Gran key={`${x}${z}`} x={x} z={z} h={4.5} />
            ))}
            <group ref={ung} position={[0.5, 0, 1.4]}>
                <Figur farge="#2563eb" skala={0.85} />
                <Snakkeboble
                    farge={beat === 1 ? '#f87171' : '#4ade80'}
                    vis={beat === 1 || beat === 2}
                />
            </group>
            <group ref={venn} position={[-0.9, 0, 0.6]}>
                <Figur farge="#f97316" skala={0.85} har="#b45309" />
            </group>
            <group ref={eldre} position={[-0.8, 0, 0.6]}>
                <Figur farge="#7c3aed" bein="#4b5563" har="#e5e7eb" />
            </group>
        </>
    );
}

/* ------------------------------------------------------------------ treet */

function Eik({ beat, playing }: { beat: number; playing: boolean }) {
    const tre = useRef<THREE.Group>(null);
    const blomster = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        const mal = beat === 0 ? 0.3 : beat === 1 ? 0.55 : beat === 2 ? 0.7 : 1;
        if (tre.current) {
            const s = forste.current ? mal : damp(tre.current.scale.x, mal, 1.6, dt);
            tre.current.scale.setScalar(s);
        }
        if (blomster.current) blomster.current.visible = beat >= 1;
        forste.current = false;
    });
    const kroner: [number, number, number, number][] = [
        [0, 5.6, 0, 2.4],
        [1.7, 5, 0.6, 1.7],
        [-1.6, 5.1, -0.4, 1.8],
        [0.4, 6.8, -0.6, 1.6],
        [-0.6, 4.8, 1.4, 1.5],
    ];
    const prikker: [number, number, number][] = [
        [1.2, 7, 1.2],
        [-1.8, 6.2, 1],
        [2.6, 5.4, 1.2],
        [-2.8, 5, 0.6],
        [0.4, 5.2, 2.4],
        [-0.8, 7.6, 0.6],
        [1.9, 4.2, 1.8],
        [-1.4, 4, 2],
    ];
    return (
        <group ref={tre} scale={0.3}>
            <mesh position={[0, 2, 0]}>
                <cylinderGeometry args={[0.35, 0.6, 4, 10]} />
                <meshStandardMaterial color="#6b4a2b" />
            </mesh>
            {kroner.map(([x, y, z, r]) => (
                <mesh key={`${x}${y}`} position={[x, y, z]}>
                    <sphereGeometry args={[r, 24, 18]} />
                    <meshStandardMaterial color="#3f7d3a" />
                </mesh>
            ))}
            <group ref={blomster}>
                {prikker.map(([x, y, z]) => (
                    <mesh key={`${x}${y}`} position={[x, y, z]}>
                        <sphereGeometry args={[0.28, 16, 12]} />
                        <meshStandardMaterial
                            color="#fde68a"
                            emissive="#f59e0b"
                            emissiveIntensity={0.3}
                        />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

function Kniv() {
    return (
        <group position={[3.4, 0.9, 4.2]} rotation={[0, -0.6, 0]} scale={2.2}>
            {/* Brødet, skåret i to */}
            <mesh position={[-0.35, -0.1, 0]}>
                <boxGeometry args={[0.6, 0.5, 0.6]} />
                <meshStandardMaterial color="#d6a35c" />
            </mesh>
            <mesh position={[0.4, -0.1, 0]}>
                <boxGeometry args={[0.6, 0.5, 0.6]} />
                <meshStandardMaterial color="#d6a35c" />
            </mesh>
            <mesh position={[0.02, 0.45, 0]} rotation={[0, 0, 0.15]}>
                <boxGeometry args={[0.06, 0.9, 0.3]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.3} />
            </mesh>
            <mesh position={[0.1, 1.05, 0]} rotation={[0, 0, 0.15]}>
                <boxGeometry args={[0.12, 0.4, 0.16]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
        </group>
    );
}

function Sjokolade() {
    return (
        <group position={[1.6, 0.95, 2.6]} rotation={[-Math.PI / 2 + 0.3, 0, 0.4]}>
            <mesh>
                <boxGeometry args={[0.9, 0.5, 0.08]} />
                <meshStandardMaterial color="#5b3417" />
            </mesh>
            <mesh position={[-0.2, 0, 0.05]}>
                <boxGeometry args={[0.5, 0.52, 0.04]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
        </group>
    );
}

function Hus({ x, z, r }: { x: number; z: number; r: number }) {
    return (
        <group position={[x, 0, z]} rotation={[0, r, 0]}>
            <mesh position={[0, 0.7, 0]}>
                <boxGeometry args={[1.6, 1.4, 1.2]} />
                <meshStandardMaterial color="#f5efe0" />
            </mesh>
            <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[1.25, 0.6, 4]} />
                <meshStandardMaterial color="#c2410c" />
            </mesh>
        </group>
    );
}

function Treet({ beat, playing }: { beat: number; playing: boolean }) {
    const byen = useMemo(() => {
        const ut: { x: number; z: number; r: number }[] = [];
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2 + 0.2;
            const rad = 11 + (i % 3) * 1.6;
            ut.push({ x: Math.sin(a) * rad, z: Math.cos(a) * rad, r: -a });
        }
        return ut;
    }, []);
    const folk = useMemo(() => {
        const ut: { x: number; z: number; farge: string }[] = [];
        const farger = ['#2563eb', '#f97316', '#16a34a', '#7c3aed', '#dc2626', '#0891b2'];
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + 0.6;
            ut.push({ x: Math.sin(a) * 7.5, z: Math.cos(a) * 7.5, farge: farger[i] });
        }
        return ut;
    }, []);
    return (
        <>
            <color attach="background" args={['#dbeafe']} />
            <fog attach="fog" args={['#dbeafe', 40, 100]} />
            <hemisphereLight args={['#ffffff', '#7c8a6a', 1.5]} />
            <directionalLight position={[8, 16, 6]} intensity={1.1} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[160, 160]} />
                <meshStandardMaterial color="#a3c585" />
            </mesh>
            {/* Haugen treet står på */}
            <mesh position={[0, -2.2, 0]} scale={[1, 0.35, 1]}>
                <sphereGeometry args={[9, 32, 16]} />
                <meshStandardMaterial color="#93b874" />
            </mesh>
            <group position={[0, 0.95, 0]}>
                <Eik beat={beat} playing={playing} />
            </group>
            {beat === 2 && <Sjokolade />}
            {beat === 3 && <Kniv />}
            {beat >= 4 && byen.map((h) => <Hus key={`${h.x}${h.z}`} x={h.x} z={h.z} r={h.r} />)}
            {beat >= 5 && (
                <>
                    <Etikett pos={[-3.2, 4.2, 1.5]} tekst="Helse" tone="rod" />
                    <Etikett pos={[3.4, 4.6, 1.5]} tekst="Venner" tone="bla" />
                    <Etikett pos={[0.4, 1.6, 4.5]} tekst="Litt velstand" tone="gull" />
                </>
            )}
            {beat >= 4 &&
                folk.map((f) => (
                    <group key={`${f.x}${f.z}`} position={[f.x, 0, f.z]}>
                        <Figur farge={f.farge} />
                    </group>
                ))}
        </>
    );
}

/* ------------------------------------------------------------------ merker */

interface Merke {
    id: string;
    tekst: string;
    tone?: 'lys' | 'rod' | 'bla' | 'gull' | 'gronn';
}

function merkerFor(modus: Modus, beat: number): Merke[] {
    const tabell: Record<Modus, Merke[][]> = {
        elva: [
            [{ id: 'e0', tekst: 'En iskald elv, og en hund ute i vannet' }],
            [{ id: 'e1', tekst: 'Noen hopper uti for å redde hunden', tone: 'rod' }],
            [{ id: 'e2', tekst: 'Hva tenker du? Gode følger? En plikt?' }],
            [{ id: 'e3', tekst: 'For en modig person!', tone: 'gull' }],
        ],
        veien: [
            [{ id: 'v0', tekst: 'Hva er mot?' }],
            [{ id: 'v1', tekst: 'Aldri redd, selv i livsfare: dumdristig', tone: 'rod' }],
            [{ id: 'v2', tekst: 'Redd for alt: feig', tone: 'bla' }],
            [{ id: 'v3', tekst: 'Mot: midt mellom de to lastene', tone: 'gull' }],
            [{ id: 'v4', tekst: 'Den gylne middelvei: ikke for mye, ikke for lite', tone: 'gull' }],
        ],
        veiskille: [
            [{ id: 's0', tekst: 'Fronesis: å lese situasjonen riktig' }],
            [{ id: 's1', tekst: 'Når går en spøk for langt?', tone: 'rod' }],
            [{ id: 's2', tekst: 'Hvordan si sannheten så den hjelper?', tone: 'gronn' }],
            [{ id: 's3', tekst: 'Lært gjennom erfaring, ikke bøker alene', tone: 'bla' }],
            [{ id: 's4', tekst: 'Vi spør eldre og vise mennesker om råd', tone: 'gull' }],
        ],
        treet: [
            [{ id: 't0', tekst: 'Det øverste målet: eudaimonia' }],
            [{ id: 't1', tekst: 'Eudaimonia: å leve godt, menneskelig blomstring', tone: 'gull' }],
            [{ id: 't2', tekst: 'Ikke sjokoladelykke, men noe ved et helt liv', tone: 'bla' }],
            [
                {
                    id: 't3',
                    tekst: 'Treet vokser stort og sterkt. Kniven skjærer bra.',
                    tone: 'gronn',
                },
            ],
            [{ id: 't4', tekst: 'Mennesket: fornuft og samspill i bystaten', tone: 'bla' }],
            [{ id: 't5', tekst: 'Aristoteles: også helse, venner og litt velstand', tone: 'gull' }],
        ],
    };
    const liste = tabell[modus];
    return liste[Math.min(beat, liste.length - 1)];
}

// Inline farger: nye Tailwind-klasser lages ikke alltid i en dev-server som går (§3c punkt 18).
const TONE = {
    lys: { background: 'rgba(255,255,255,0.92)', color: '#0f172a' },
    rod: { background: 'rgba(185,28,28,0.92)', color: '#ffffff' },
    bla: { background: 'rgba(30,64,175,0.92)', color: '#ffffff' },
    gull: { background: 'rgba(251,191,36,0.96)', color: '#0f172a' },
    gronn: { background: 'rgba(4,120,87,0.92)', color: '#ffffff' },
} as const;

export function DygdsetikkVerden({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'elva';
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
                camera={{ fov: 42, near: 0.3, far: 220, position: [14, 7, 16] }}
                gl={{ antialias: true }}
            >
                <Kamera modus={modus} beat={beat} playing={playing} />
                {modus === 'elva' && <Elva beat={beat} playing={playing} />}
                {modus === 'veien' && <Veien beat={beat} playing={playing} />}
                {modus === 'veiskille' && <Veiskille beat={beat} playing={playing} />}
                {modus === 'treet' && <Treet beat={beat} playing={playing} />}
            </Canvas>
            <div className="absolute top-[6%] left-0 right-0 flex flex-col items-center gap-3 pointer-events-none">
                <AnimatePresence mode="popLayout">
                    {merker.map((m) => (
                        <motion.div
                            key={m.id}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-5 py-2 rounded-2xl font-display font-bold text-3xl shadow-xl text-center max-w-[90%]"
                            style={TONE[m.tone ?? 'lys']}
                        >
                            {m.tekst}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
