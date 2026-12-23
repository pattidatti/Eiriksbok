import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Sametinget i 3D.
 *
 * «bygget»: sametingsbygget i Karasjok en høstdag, med bjørkeskog rundt.
 * «plenum»: salen sett ovenfra, med de 39 plassene, og de sju valgkretsene.
 * «bord»: konsultasjon. Staten og Sametinget ved samme bord, og flere fra staten som må spørre.
 * «veto»: gruva på beitelandet. Sametinget sier nei, men har ikke vetorett.
 */

type Modus = 'bygget' | 'plenum' | 'bord' | 'veto';
type Plasser = (id: string, x: number, y: number, synlig: boolean) => void;

const ROD = '#b91c1c';
const BLA = '#1d4ed8';
const GRONN = '#0f766e';
const GRAA = '#334155';

/** Salen og bordet ligger langt unna bygget, så de aldri ses samtidig. */
const P = v(300, 0, 0);
const B = v(600, 0, 0);
const p = (x: number, y: number, z: number) => v(P.x + x, P.y + y, P.z + z);
const b = (x: number, y: number, z: number) => v(B.x + x, B.y + y, B.z + z);

/** Fargene på de sju valgkretsene (bare som skille, ikke kart). */
const KRETSFARGER = ['#b91c1c', '#c2410c', '#ca8a04', '#15803d', '#0f766e', '#1d4ed8', '#7c3aed'];

interface Merke {
    tekst: string;
    pos: THREE.Vector3;
    farge: string;
}

const MERKER: Record<string, Merke> = {
    bygget: { tekst: 'Sametinget, Karasjok', pos: v(6, 7.5, 7), farge: ROD },
    sametinget: { tekst: 'Sametinget', pos: b(-4.2, 5.2, 0), farge: ROD },
    staten: { tekst: 'Staten', pos: b(4.2, 5.2, 0), farge: BLA },
    gruve: { tekst: 'Gruve på beiteland', pos: b(0, 4.6, 0), farge: '#78350f' },
    hores: { tekst: 'En stemme som må høres', pos: b(-4.4, 5.6, 0), farge: ROD },
    siste: { tekst: 'Det siste ordet', pos: b(4.4, 5.6, 0), farge: BLA },
};

interface BeatSpek {
    tittel?: string;
    merker: string[];
    kort?: { tekst: string; farge: string };
    kretser?: boolean;
}

const BEATS: Record<Modus, BeatSpek[]> = {
    bygget: [
        { tittel: 'Karasjok, høsten 2000', merker: ['bygget'] },
        {
            tittel: 'Et nytt bygg for Sametinget',
            merker: [],
            kort: {
                tekst: 'Tegnet av arkitektene Stein Halvorsen og Christian Sundby',
                farge: GRAA,
            },
        },
        {
            tittel: 'Plenum: Sametingets øverste organ',
            merker: [],
            kort: {
                tekst: 'Her møtes alle de 39 representantene, vanligvis fire ganger i året',
                farge: ROD,
            },
        },
    ],
    plenum: [
        { tittel: '39 plasser', merker: [] },
        {
            tittel: '39 representanter',
            merker: [],
            kort: { tekst: 'Valg hvert fjerde år, samme dag som stortingsvalget', farge: ROD },
        },
        { tittel: 'Valgt i sju valgkretser', merker: [], kretser: true },
        {
            tittel: 'Som Stortinget, men bare samer stemmer',
            merker: [],
            kort: { tekst: 'Bare de som står i Sametingets valgmanntall', farge: ROD },
        },
    ],
    bord: [
        { tittel: 'Konsultasjon: staten må spørre først', merker: ['sametinget', 'staten'] },
        {
            tittel: 'Hvor kommer plikten fra?',
            merker: ['sametinget', 'staten'],
            kort: {
                tekst: 'ILO-konvensjon 169: en avtale mellom land om urfolks rettigheter',
                farge: GRONN,
            },
        },
        {
            tittel: 'Skrevet ned',
            merker: [],
            kort: {
                tekst: '2005: avtale om konsultasjoner. 2021: reglene inn i sameloven',
                farge: GRAA,
            },
        },
        {
            tittel: 'Ikke bare regjeringen',
            merker: ['sametinget', 'staten'],
            kort: {
                tekst: 'Også departementer, direktorater, fylkeskommuner og kommuner må spørre',
                farge: BLA,
            },
        },
        {
            tittel: 'Ikke bare late som',
            merker: ['sametinget', 'staten'],
            kort: { tekst: 'I god tro, med formål om å oppnå enighet', farge: GRONN },
        },
    ],
    veto: [
        {
            tittel: 'Tenk deg: en gruve på beitelandet',
            merker: ['gruve'],
            kort: { tekst: 'Sametinget blir spurt, og sier nei', farge: ROD },
        },
        {
            tittel: 'Kan Sametinget stoppe gruva?',
            merker: [],
            kort: {
                tekst: 'Ingen vetorett: kan ikke stoppe en sak alene ved å si nei',
                farge: ROD,
            },
        },
        {
            tittel: 'Hvis de ikke blir enige',
            merker: [],
            kort: { tekst: 'Staten kan likevel bestemme', farge: BLA },
        },
        { tittel: 'Rett til å bli spurt, ikke siste ord', merker: ['hores', 'siste'] },
    ],
};

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'bygget') {
        switch (beat) {
            case 0:
                return { pos: v(4 - rolig(t) * 0.25, 6, 40), se: v(1, 4, 0) };
            case 1:
                return { pos: v(22, 6, 26), se: v(4, 3.5, 2) };
            default:
                return { pos: v(-2, 12, 26), se: v(-5, 8, 0) };
        }
    }
    if (modus === 'plenum') {
        switch (beat) {
            case 0:
                return { pos: p(0, 30, 24), se: p(0, 0, -2) };
            case 1:
                return { pos: p(-8, 20, 18), se: p(0, 1, -4) };
            case 2:
                return { pos: p(0, 34, 22), se: p(0, 0, -4) };
            default:
                return { pos: p(10, 22, 20), se: p(0, 1, -3) };
        }
    }
    if (modus === 'bord') {
        switch (beat) {
            case 0:
                return { pos: b(0, 11, 17), se: b(0, 2, 0) };
            case 1:
                return { pos: b(-6, 9, 15), se: b(0, 2.5, 0) };
            case 2:
                return { pos: b(0, 12, 9), se: b(0, 2.2, 0) };
            case 3:
                return { pos: b(9, 12, 19), se: b(1.5, 2, 0) };
            default:
                return { pos: b(0, 9, 15 - rolig(t) * 0.15), se: b(0, 2.5, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: b(-2, 11, 14), se: b(-0.5, 3, 0) };
        case 1:
            return { pos: b(-9, 9, 13), se: b(-1.5, 3.4, 0) };
        case 2:
            return { pos: b(8, 9, 13), se: b(2, 2.8, 1) };
        default:
            return { pos: b(0, 12, 19), se: b(0, 2.5, 0) };
    }
}

export function SametingetKarasjok({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'bygget';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = BEATS[modus];
    const spek = liste[Math.min(beat, liste.length - 1)];
    const merkeRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const plasser = useCallback<Plasser>((id, x, y, synlig) => {
        const el = merkeRefs.current[id];
        if (!el) return;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.opacity = synlig ? '1' : '0';
    }, []);

    const himmel = modus === 'bygget' ? '#b9d3ea' : modus === 'veto' ? '#b8a68c' : '#d2c2a6';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: himmel }}>
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [4, 6, 40], near: 0.1, far: 700 }}
            >
                <Scene
                    modus={modus}
                    beat={beat}
                    playing={playing}
                    merker={spek.merker}
                    plasser={plasser}
                    himmel={himmel}
                />
            </Canvas>

            {spek.merker.map((id) => (
                <div
                    key={`${modus}-${beat}-${id}`}
                    ref={(el) => {
                        merkeRefs.current[id] = el;
                    }}
                    className="absolute pointer-events-none"
                    style={{ left: 0, top: 0, opacity: 0, transition: 'opacity 0.4s' }}
                >
                    <div
                        className="px-4 py-2 rounded-xl bg-white/95 text-slate-900 font-bold text-2xl shadow-xl whitespace-nowrap border-l-[8px]"
                        style={{
                            transform: 'translate(-50%, -100%)',
                            borderColor: MERKER[id].farge,
                        }}
                    >
                        {MERKER[id].tekst}
                    </div>
                </div>
            ))}

            {modus === 'bygget' && (
                <Oversiktskart
                    utsnitt={[
                        [24.6, 69.2],
                        [26.4, 69.8],
                    ]}
                    omrade={[
                        [3, 57.5],
                        [33, 71.5],
                    ]}
                    plassering="nede-venstre"
                    synlig={beat === 0}
                    etikett="Karasjok i Finnmark"
                />
            )}

            <AnimatePresence mode="wait">
                {spek.tittel && (
                    <div className="absolute top-[5%] inset-x-0 flex justify-center pointer-events-none">
                        <motion.div
                            key={spek.tittel}
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl"
                        >
                            {spek.tittel}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                {spek.kort && (
                    <div
                        className="absolute left-[4%] bottom-[7%] pointer-events-none"
                        style={{ maxWidth: '44%' }}
                    >
                        <motion.div
                            key={spek.kort.tekst}
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.4 }}
                            className="px-5 py-3 rounded-2xl bg-white/95 text-slate-900 font-bold text-2xl shadow-xl border-l-[10px]"
                            style={{ borderColor: spek.kort.farge }}
                        >
                            {spek.kort.tekst}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {spek.kretser && (
                <div className="absolute bottom-[6%] inset-x-0 flex justify-center pointer-events-none">
                    <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/95 shadow-xl">
                        <span className="text-2xl font-bold text-slate-900 mr-2">Valgkretser:</span>
                        {KRETSFARGER.map((f, i) => (
                            <motion.span
                                key={f}
                                initial={{ opacity: 0, scale: 0.4 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 + i * 0.25 }}
                                className="flex items-center justify-center rounded-full text-white font-black text-2xl"
                                style={{ width: 46, height: 46, background: f }}
                            >
                                {i + 1}
                            </motion.span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function Scene({
    modus,
    beat,
    playing,
    merker,
    plasser,
    himmel,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
    merker: string[];
    plasser: Plasser;
    himmel: string;
}) {
    const beatTid = useKamera((bt, t) => kameraFor(modus, bt, t), beat, playing);
    const { camera, size } = useThree();
    const tmp = useMemo(() => new THREE.Vector3(), []);

    useFrame(() => {
        for (const id of merker) {
            tmp.copy(MERKER[id].pos).project(camera);
            const x = ((tmp.x + 1) / 2) * size.width;
            const y = ((1 - tmp.y) / 2) * size.height;
            plasser(id, x, y, tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1);
        }
    });

    if (modus === 'bygget') {
        return (
            <>
                <color attach="background" args={[himmel]} />
                <fog attach="fog" args={['#d4e2ef', 60, 220]} />
                <hemisphereLight args={['#eaf2fb', '#8a7a5a', 1.2]} />
                <directionalLight position={[-30, 40, 30]} intensity={1.1} color="#fff1d6" />
                <Bygget fremhevKjegle={beat === 2} />
                <Skog />
            </>
        );
    }
    if (modus === 'plenum') {
        return (
            <>
                <color attach="background" args={[himmel]} />
                <hemisphereLight args={['#fff6e6', '#5b4a36', 1.3]} />
                <directionalLight position={[300, 40, 20]} intensity={0.9} color="#fff1d6" />
                <Salen beat={beat} />
            </>
        );
    }
    return (
        <>
            <color attach="background" args={[himmel]} />
            <hemisphereLight
                args={modus === 'veto' ? ['#fff1dc', '#7a6650', 1.5] : ['#fff6e6', '#8a7658', 1.6]}
            />
            <directionalLight
                position={[B.x - 10, 30, 20]}
                intensity={modus === 'veto' ? 1.2 : 0.9}
                color="#fff1d6"
            />
            <Bordet modus={modus} beat={beat} beatTid={beatTid} />
        </>
    );
}

/* -------------------------------- Bygget -------------------------------- */

const TRE = '#8d8a83';
const TRE_MORK = '#6b675f';
const LYS = '#ffd27a';

function Bygget({ fremhevKjegle }: { fremhevKjegle: boolean }) {
    // Den buede fløyen: kasser langs en bue rundt (5, 0, -2).
    const fløy = useMemo(
        () =>
            Array.from({ length: 9 }, (_, i) => {
                const a = -0.15 + (i / 8) * 2.2;
                return { x: 5 + Math.cos(a) * 8, z: -2 + Math.sin(a) * 8, rot: -a + Math.PI / 2 };
            }),
        []
    );
    const lysRef = useRef<THREE.MeshStandardMaterial>(null);
    useFrame((_, dt) => {
        const m = lysRef.current;
        if (m) m.emissiveIntensity = damp(m.emissiveIntensity, fremhevKjegle ? 1.6 : 0.8, 2, dt);
    });
    return (
        <>
            {/* Lyngen og bakken om høsten */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]}>
                <planeGeometry args={[600, 400]} />
                <meshStandardMaterial color="#a89466" emissive="#5d5235" emissiveIntensity={0.25} />
            </mesh>
            {/* Kjeglen med salen */}
            <group position={[-6, 0, 0]}>
                <mesh position={[0, 1.8, 0]}>
                    <cylinderGeometry args={[6, 6, 3.6, 32]} />
                    <meshStandardMaterial color={TRE} />
                </mesh>
                <mesh position={[0, 3.7, 0]}>
                    <cylinderGeometry args={[6.05, 6.05, 0.6, 32]} />
                    <meshStandardMaterial color={LYS} emissive={LYS} emissiveIntensity={0.5} />
                </mesh>
                <mesh position={[0, 7.6, 0]}>
                    <cylinderGeometry args={[1.9, 6, 7.2, 32]} />
                    <meshStandardMaterial color={TRE_MORK} flatShading />
                </mesh>
                <mesh position={[0, 11.8, 0]}>
                    <cylinderGeometry args={[1.6, 1.9, 1.3, 24]} />
                    <meshStandardMaterial
                        ref={lysRef}
                        color={LYS}
                        emissive={LYS}
                        emissiveIntensity={0.8}
                    />
                </mesh>
                <mesh position={[0, 12.55, 0]}>
                    <cylinderGeometry args={[0.4, 1.7, 0.4, 24]} />
                    <meshStandardMaterial color={TRE_MORK} />
                </mesh>
            </group>
            {/* Den buede fløyen med vinduer */}
            {fløy.map((f, i) => (
                <group key={i} position={[f.x, 0, f.z]} rotation={[0, f.rot, 0]}>
                    <mesh position={[0, 2.2, 0]}>
                        <boxGeometry args={[2.1, 4.4, 3.2]} />
                        <meshStandardMaterial color={i % 2 ? TRE : '#97948c'} />
                    </mesh>
                    <mesh position={[0, 2.2, 1.62]}>
                        <boxGeometry args={[1.7, 1.6, 0.05]} />
                        <meshStandardMaterial color={LYS} emissive={LYS} emissiveIntensity={0.7} />
                    </mesh>
                    <mesh position={[0, 4.5, 0]}>
                        <boxGeometry args={[2.2, 0.25, 3.5]} />
                        <meshStandardMaterial color="#4b4741" />
                    </mesh>
                </group>
            ))}
        </>
    );
}

function Skog() {
    const trær = useMemo(
        () =>
            Array.from({ length: 70 }, (_, i) => ({
                x: (frø(i + 1) - 0.5) * 140,
                z: -10 - frø(i + 50) * 90 + (i % 3 === 0 ? 50 : 0),
                h: 3 + frø(i + 90) * 3,
            })).filter(
                (t) => Math.hypot(t.x - 2, t.z + 2) > 16 && !(t.z > 8 && Math.abs(t.x) < 22)
            ),
        []
    );
    const stammer = useRef<THREE.InstancedMesh>(null);
    const kroner = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const s = stammer.current;
        const k = kroner.current;
        if (!s || !k) return;
        const o = new THREE.Object3D();
        trær.forEach((t, i) => {
            o.position.set(t.x, t.h / 2, t.z);
            o.scale.set(1, t.h, 1);
            o.updateMatrix();
            s.setMatrixAt(i, o.matrix);
            o.position.set(t.x, t.h + 1, t.z);
            o.scale.set(1.6, 2.2, 1.6);
            o.updateMatrix();
            k.setMatrixAt(i, o.matrix);
            k.setColorAt(
                i,
                new THREE.Color(i % 3 === 0 ? '#d97706' : i % 3 === 1 ? '#eab308' : '#ca8a04')
            );
        });
        s.instanceMatrix.needsUpdate = true;
        k.instanceMatrix.needsUpdate = true;
        if (k.instanceColor) k.instanceColor.needsUpdate = true;
    }, [trær]);
    return (
        <>
            <instancedMesh
                ref={stammer}
                args={[undefined, undefined, trær.length]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.15, 0.2, 1, 6]} />
                <meshStandardMaterial color="#f1f0ea" />
            </instancedMesh>
            <instancedMesh
                ref={kroner}
                args={[undefined, undefined, trær.length]}
                frustumCulled={false}
            >
                <sphereGeometry args={[1, 10, 8]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
        </>
    );
}

/* -------------------------------- Salen --------------------------------- */

/** 39 plasser i tre buer: 11, 13 og 15. */
const PLASSER = (() => {
    const ut: { x: number; z: number; rot: number }[] = [];
    const rader: [number, number][] = [
        [7, 11],
        [9.5, 13],
        [12, 15],
    ];
    for (const [r, n] of rader) {
        for (let i = 0; i < n; i++) {
            const a = Math.PI + 0.3 + (i / (n - 1)) * (Math.PI - 0.6);
            const x = Math.cos(a) * r;
            const z = 4 + Math.sin(a) * r;
            ut.push({ x, z, rot: -a - Math.PI / 2 });
        }
    }
    return ut;
})();

function Salen({ beat }: { beat: number }) {
    const stoler = useRef<THREE.InstancedMesh>(null);
    const kropper = useRef<THREE.InstancedMesh>(null);
    const hoder = useRef<THREE.InstancedMesh>(null);
    const folk = beat >= 1;
    const kretser = beat === 2;
    useLayoutEffect(() => {
        const s = stoler.current;
        const k = kropper.current;
        const h = hoder.current;
        if (!s || !k || !h) return;
        const o = new THREE.Object3D();
        PLASSER.forEach((pl, i) => {
            o.position.set(P.x + pl.x, 0.5, P.z + pl.z);
            o.rotation.set(0, pl.rot, 0);
            o.scale.set(1, 1, 1);
            o.updateMatrix();
            s.setMatrixAt(i, o.matrix);
            o.position.set(P.x + pl.x, 1.5, P.z + pl.z);
            o.updateMatrix();
            k.setMatrixAt(i, o.matrix);
            o.position.set(P.x + pl.x, 2.45, P.z + pl.z);
            o.updateMatrix();
            h.setMatrixAt(i, o.matrix);
            s.setColorAt(i, new THREE.Color('#2563eb'));
            k.setColorAt(i, new THREE.Color('#475569'));
        });
        s.instanceMatrix.needsUpdate = true;
        k.instanceMatrix.needsUpdate = true;
        h.instanceMatrix.needsUpdate = true;
        if (s.instanceColor) s.instanceColor.needsUpdate = true;
        if (k.instanceColor) k.instanceColor.needsUpdate = true;
    }, []);
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[P.x, 0, P.z]}>
                <circleGeometry args={[19, 48]} />
                <meshStandardMaterial color="#c9ad7f" />
            </mesh>
            <mesh position={[P.x, 4, P.z]}>
                <cylinderGeometry args={[19, 19, 8, 48, 1, true]} />
                <meshStandardMaterial color="#8d7350" side={THREE.BackSide} />
            </mesh>
            {/* De sju valgkretsene som faner på veggen. Plassene fargelegges ikke: artikkelen
                sier ikke hvor mange representanter hver krets har. */}
            {kretser &&
                KRETSFARGER.map((f, i) => {
                    const a = Math.PI + 0.35 + (i / 6) * (Math.PI - 0.7);
                    return (
                        <mesh
                            key={f}
                            position={[P.x + Math.cos(a) * 18.4, 5, P.z + Math.sin(a) * 18.4]}
                            rotation={[0, -a - Math.PI / 2, 0]}
                        >
                            <boxGeometry args={[3, 5, 0.2]} />
                            <meshStandardMaterial color={f} emissive={f} emissiveIntensity={0.25} />
                        </mesh>
                    );
                })}
            {/* Talerstolen og bordet foran */}
            <mesh position={[P.x, 1, P.z + 6]}>
                <boxGeometry args={[7, 2, 1.6]} />
                <meshStandardMaterial color="#6b4f2e" />
            </mesh>
            <instancedMesh
                ref={stoler}
                args={[undefined, undefined, PLASSER.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[1.3, 1, 1.3]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh
                ref={kropper}
                args={[undefined, undefined, PLASSER.length]}
                frustumCulled={false}
                visible={folk}
            >
                <cylinderGeometry args={[0.45, 0.55, 1.2, 14]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh
                ref={hoder}
                args={[undefined, undefined, PLASSER.length]}
                frustumCulled={false}
                visible={folk}
            >
                <sphereGeometry args={[0.38, 32, 24]} />
                <meshStandardMaterial color="#e8c4a0" />
            </instancedMesh>
        </>
    );
}

/* -------------------------------- Bordet -------------------------------- */

function Person({
    pos,
    farge,
    hode = '#e8c4a0',
}: {
    pos: [number, number, number];
    farge: string;
    hode?: string;
}) {
    return (
        <group position={pos}>
            <mesh position={[0, 1.2, 0]}>
                <cylinderGeometry args={[0.45, 0.6, 2.4, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 2.85, 0]}>
                <sphereGeometry args={[0.45, 32, 24]} />
                <meshStandardMaterial color={hode} />
            </mesh>
        </group>
    );
}

const SAMETINGET_Z = [-3, 0, 3];
const STATEN_Z = [-3, 0, 3];
const FLERE_Z = [-4.5, -1.5, 1.5, 4.5];

function Bordet({
    modus,
    beat,
    beatTid,
}: {
    modus: Modus;
    beat: number;
    beatTid: React.MutableRefObject<number>;
}) {
    const veto = modus === 'veto';
    const flere = !veto && beat >= 3;
    const dok = useRef<THREE.Group>(null);
    const stempel = useRef<THREE.Group>(null);
    const skilt = useRef<THREE.Group>(null);
    const vegg = useRef<THREE.Mesh>(null);
    const veggMat = useRef<THREE.MeshStandardMaterial>(null);

    useFrame((_, raw) => {
        const dt = Math.min(raw, 0.05);
        const t = beatTid.current;
        // Dokumentet: midt på bordet i samtalen, ellers ved staten.
        if (dok.current) {
            const mal = !veto && beat === 4 ? 0 : !veto && beat === 0 ? 0 : 1.6;
            dok.current.position.x = damp(dok.current.position.x, B.x + mal, 2.5, dt);
        }
        // Stempelet: over bordet, og ned på dokumentet i beat 2 (veto).
        if (stempel.current) {
            const ned = veto && beat >= 2;
            const malY = ned ? (t > 0.8 ? 2.55 : 6) : 7;
            stempel.current.position.y =
                beat === 2 && t < 0.05 ? 7 : damp(stempel.current.position.y, malY, 6, dt);
            stempel.current.visible = veto && beat >= 2;
        }
        // Nei-skiltet: løftes i veto-modus.
        if (skilt.current) {
            skilt.current.position.y = damp(skilt.current.position.y, veto ? 0 : -6, 4, dt);
        }
        // Vetoveggen: en rød vegg som prøver å reise seg foran gruva, men forblir et gjennomsiktig spøkelse.
        if (vegg.current && veggMat.current) {
            const vis = veto && beat === 1;
            const mal = vis ? Math.max(0.08, 0.5 - t * 0.12) : 0;
            veggMat.current.opacity = damp(veggMat.current.opacity, mal, 3, dt);
            vegg.current.visible = veggMat.current.opacity > 0.01;
        }
    });

    return (
        <>
            {/* Gulv og bakvegg */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[B.x, 0, B.z]}>
                <planeGeometry args={[60, 40]} />
                <meshStandardMaterial color={veto ? '#a8916f' : '#bda783'} />
            </mesh>
            <mesh position={[B.x, 6, B.z - 12]}>
                <boxGeometry args={[60, 12, 0.5]} />
                <meshStandardMaterial color={veto ? '#cdbb9c' : '#e2d4b8'} />
            </mesh>
            {/* Bordet */}
            <mesh position={[B.x, 2, B.z]}>
                <boxGeometry args={[5, 0.4, 10]} />
                <meshStandardMaterial color="#5b3f22" />
            </mesh>
            {[-2, 2].map((x) =>
                [-4.5, 4.5].map((z) => (
                    <mesh key={`${x}${z}`} position={[B.x + x, 0.9, B.z + z]}>
                        <boxGeometry args={[0.3, 1.8, 0.3]} />
                        <meshStandardMaterial color="#4a3220" />
                    </mesh>
                ))
            )}
            {SAMETINGET_Z.map((z) => (
                <Person key={`s${z}`} pos={[B.x - 3.6, 0, B.z + z]} farge={ROD} />
            ))}
            {STATEN_Z.map((z) => (
                <Person key={`t${z}`} pos={[B.x + 3.6, 0, B.z + z]} farge={BLA} />
            ))}
            {flere &&
                FLERE_Z.map((z, i) => (
                    <Person
                        key={`f${z}`}
                        pos={[B.x + 6.2, 0, B.z + z]}
                        farge={['#3b82f6', '#60a5fa', '#2563eb', '#1e40af'][i]}
                    />
                ))}

            {/* Dokumentet (saken) */}
            {!veto && (
                <group ref={dok} position={[B.x, 2.25, B.z]}>
                    <mesh>
                        <boxGeometry args={[1.4, 0.08, 1.9]} />
                        <meshStandardMaterial
                            color="#ffffff"
                            emissive="#ffffff"
                            emissiveIntensity={0.2}
                        />
                    </mesh>
                </group>
            )}
            {!veto && beat === 2 && (
                <>
                    {[-3.2, 3.2].map((z) => (
                        <mesh key={z} position={[B.x, 2.27, B.z + z]}>
                            <boxGeometry args={[1.6, 0.1, 2]} />
                            <meshStandardMaterial
                                color="#fef3c7"
                                emissive="#fde68a"
                                emissiveIntensity={0.4}
                            />
                        </mesh>
                    ))}
                </>
            )}

            {/* Veto: gruva på beitelandet som modell på bordet */}
            {veto && (
                <group position={[B.x, 2.2, B.z]}>
                    <mesh position={[0, 0.2, 0]}>
                        <boxGeometry args={[3.6, 0.4, 6]} />
                        <meshStandardMaterial color="#6b8e4e" />
                    </mesh>
                    <mesh position={[0, 1.2, -1]}>
                        <coneGeometry args={[1.5, 1.8, 7]} />
                        <meshStandardMaterial color="#7c6a55" flatShading />
                    </mesh>
                    <mesh position={[0, 0.75, -0.05]}>
                        <boxGeometry args={[0.7, 0.6, 0.3]} />
                        <meshStandardMaterial color="#111111" />
                    </mesh>
                    {[
                        [-1, 1.6],
                        [-0.4, 2.2],
                        [0.6, 1.8],
                        [1.1, 2.5],
                    ].map(([x, z], i) => (
                        <mesh key={i} position={[x, 0.6, z]}>
                            <boxGeometry args={[0.45, 0.3, 0.2]} />
                            <meshStandardMaterial color="#6b5a48" />
                        </mesh>
                    ))}
                    <mesh position={[1.6, 0.45, 2.4]} rotation={[0, 0.2, 0]}>
                        <boxGeometry args={[0.9, 0.06, 1.2]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                </group>
            )}
            <group ref={skilt} position={[B.x - 4.4, -6, B.z - 0.5]}>
                <mesh position={[0, 4.2, 0]}>
                    <cylinderGeometry args={[0.08, 0.08, 3, 8]} />
                    <meshStandardMaterial color="#3f2a1a" />
                </mesh>
                <mesh position={[0, 5.8, 0]}>
                    <boxGeometry args={[2.2, 1.3, 0.12]} />
                    <meshStandardMaterial color={ROD} emissive={ROD} emissiveIntensity={0.3} />
                </mesh>
            </group>
            <mesh ref={vegg} position={[B.x - 2.2, 3.6, B.z]} visible={false}>
                <boxGeometry args={[0.2, 3, 7]} />
                <meshStandardMaterial
                    ref={veggMat}
                    color={ROD}
                    transparent
                    opacity={0}
                    depthWrite={false}
                />
            </mesh>
            <group ref={stempel} position={[B.x + 1.6, 7, B.z + 2.4]} visible={false}>
                <mesh position={[0, 0.25, 0]}>
                    <boxGeometry args={[1.1, 0.5, 1.4]} />
                    <meshStandardMaterial color={BLA} />
                </mesh>
                <mesh position={[0, 1.1, 0]}>
                    <cylinderGeometry args={[0.18, 0.18, 1.2, 12]} />
                    <meshStandardMaterial color="#3f2a1a" />
                </mesh>
                <mesh position={[0, 1.9, 0]}>
                    <sphereGeometry args={[0.4, 32, 24]} />
                    <meshStandardMaterial color="#3f2a1a" />
                </mesh>
            </group>
        </>
    );
}
