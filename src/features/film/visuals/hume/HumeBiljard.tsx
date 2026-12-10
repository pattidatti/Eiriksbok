import { useCallback, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { damp, myk, rullUt } from './felles3d';

/**
 * Biljardbordet: Humes eksempel på årsak og virkning. «stot»: den hvite kula treffer den røde.
 * «sa»: de tre tingene du faktisk så, én om gangen. «vane»: vi har sett det tusen ganger
 * (spøkelseskuler langs banen), forventningen er inne i oss, og hver gang er en egen hendelse
 * (tre bord uten tråd mellom).
 */

type Modus = 'stot' | 'sa' | 'vane';

const R = 0.3;
/** Der den hvite kula står når den berører den røde (den røde starter på 0,5). */
const KONTAKT = 0.5 - 2 * R;
const START_HVIT = -4;
const START_ROD = 0.5;
const SLUTT_ROD = 3.8;
const BORD_AVSTAND = 17;

/** Hvor kulene er (x) i en beat, ut fra tiden i beaten. Tåler hopp: bare (beat, t). */
function kuler(modus: Modus, beat: number, t: number): { hvit: number; rod: number } {
    if (modus === 'stot') {
        if (beat === 0)
            return {
                hvit: THREE.MathUtils.lerp(START_HVIT, -1.4, rullUt(t / 2.6)),
                rod: START_ROD,
            };
        if (beat === 1)
            return { hvit: THREE.MathUtils.lerp(-1.4, KONTAKT, myk(t / 0.5)), rod: START_ROD };
        if (beat === 2)
            return {
                hvit: KONTAKT,
                rod: THREE.MathUtils.lerp(START_ROD, SLUTT_ROD, rullUt(t / 2.2)),
            };
        return { hvit: KONTAKT, rod: SLUTT_ROD };
    }
    if (modus === 'sa') {
        if (beat === 0)
            return {
                hvit: THREE.MathUtils.lerp(START_HVIT, -1.6, rullUt(t / 2.4)),
                rod: START_ROD,
            };
        if (beat === 1) return { hvit: KONTAKT, rod: START_ROD };
        if (beat === 2)
            return {
                hvit: KONTAKT,
                rod: THREE.MathUtils.lerp(START_ROD, SLUTT_ROD, rullUt(t / 2.4)),
            };
        return { hvit: KONTAKT, rod: SLUTT_ROD };
    }
    return { hvit: KONTAKT, rod: SLUTT_ROD };
}

function kameraFor(modus: Modus, beat: number): { pos: THREE.Vector3; se: THREE.Vector3 } {
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    if (modus === 'stot') {
        if (beat === 0) return { pos: v(-3.5, 5.5, 9), se: v(-1.2, -0.4, 0) };
        if (beat === 1) return { pos: v(0.5, 6, 9), se: v(0.6, -0.4, 0) };
        if (beat === 2) return { pos: v(0, 7.5, 10), se: v(0.4, -0.6, 0) };
        return { pos: v(-0.6, 2.4, 4.2), se: v(0.6, 0.1, 0) };
    }
    if (modus === 'sa') {
        if (beat === 0) return { pos: v(-3, 5.5, 8.5), se: v(-2, -0.4, 0) };
        if (beat === 1) return { pos: v(0.1, 2.2, 3.8), se: v(0.25, 0.1, 0) };
        if (beat === 2) return { pos: v(2, 5.5, 8.5), se: v(1.8, -0.4, 0) };
        return { pos: v(0, 8.5, 10), se: v(0, -0.8, 0) };
    }
    if (beat >= 4) return { pos: v(0, 23, 40), se: v(0, -3, 0) };
    return { pos: v(0, 8.5, 10), se: v(0, -0.8, 0) };
}

type Anker = 'kontakt' | 'gang1' | 'gang2' | 'gang3' | 'brudd1' | 'brudd2' | 'rodSlutt';
const ANKER: Record<Anker, THREE.Vector3> = {
    kontakt: new THREE.Vector3(0.2, 0.9, 0),
    rodSlutt: new THREE.Vector3(SLUTT_ROD, 0.9, 0),
    gang1: new THREE.Vector3(-BORD_AVSTAND, -2.2, 6.5),
    gang2: new THREE.Vector3(0, -2.2, 6.5),
    gang3: new THREE.Vector3(BORD_AVSTAND, -2.2, 6.5),
    brudd1: new THREE.Vector3(-BORD_AVSTAND / 2, 2.6, 0),
    brudd2: new THREE.Vector3(BORD_AVSTAND / 2, 2.6, 0),
};

export function HumeBiljard({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'stot';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const merker = useRef<Partial<Record<Anker, HTMLDivElement | null>>>({});
    const plasser = useCallback((id: Anker, x: number, y: number, synlig: boolean) => {
        const el = merker.current[id];
        if (!el) return;
        el.style.left = `${x * 100}%`;
        el.style.top = `${y * 100}%`;
        el.style.visibility = synlig ? 'visible' : 'hidden';
    }, []);

    const flereBord = modus === 'vane' && beat >= 4;

    return (
        <div className="absolute inset-0" style={{ background: '#efe6d4' }}>
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 40, position: [-3.5, 5.5, 9] }}
            >
                <color attach="background" args={['#efe6d4']} />
                <fog attach="fog" args={['#efe6d4', 30, 80]} />
                <Scene modus={modus} beat={beat} playing={playing} plasser={plasser} />
            </Canvas>

            {/* Merker som følger punkter i 3D */}
            <div className="absolute inset-0 pointer-events-none">
                {modus === 'stot' && beat === 3 && (
                    <Merke refFn={(el) => (merker.current.kontakt = el)} farge="#b91c1c" stor>
                        ?
                    </Merke>
                )}
                {modus === 'sa' && beat === 3 && (
                    <Merke refFn={(el) => (merker.current.kontakt = el)} farge="#b91c1c">
                        Kraften? Ikke sett
                    </Merke>
                )}
                {modus === 'vane' && beat === 0 && (
                    <Merke refFn={(el) => (merker.current.kontakt = el)} farge="#b91c1c" stor>
                        ?
                    </Merke>
                )}
                {modus === 'vane' && beat === 3 && (
                    <Merke refFn={(el) => (merker.current.rodSlutt = el)} farge="#7c3aed">
                        Forventning
                    </Merke>
                )}
                {flereBord && (
                    <>
                        <Merke refFn={(el) => (merker.current.gang1 = el)} farge="#1e293b">
                            Gang 1
                        </Merke>
                        <Merke refFn={(el) => (merker.current.gang2 = el)} farge="#1e293b">
                            Gang 2
                        </Merke>
                        <Merke refFn={(el) => (merker.current.gang3 = el)} farge="#1e293b">
                            Gang 3
                        </Merke>
                        <Merke refFn={(el) => (merker.current.brudd1 = el)} farge="#b91c1c">
                            Ingen tråd
                        </Merke>
                        <Merke refFn={(el) => (merker.current.brudd2 = el)} farge="#b91c1c">
                            Ingen tråd
                        </Merke>
                    </>
                )}
            </div>

            <Flate>
                <Tekster modus={modus} beat={beat} />
            </Flate>
        </div>
    );
}

function Merke({
    refFn,
    farge,
    stor = false,
    children,
}: {
    refFn: (el: HTMLDivElement | null) => void;
    farge: string;
    stor?: boolean;
    children: React.ReactNode;
}) {
    return (
        <div ref={refFn} className="absolute" style={{ visibility: 'hidden' }}>
            <div style={{ transform: 'translate(-50%, -100%)' }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, type: 'spring', stiffness: 220, damping: 16 }}
                    className={
                        stor
                            ? 'w-20 h-20 rounded-full bg-white shadow-xl flex items-center justify-center font-black text-6xl'
                            : 'px-4 py-2 rounded-xl bg-white/95 shadow-xl font-black text-2xl whitespace-nowrap'
                    }
                    style={{ color: farge, border: `4px solid ${farge}` }}
                >
                    {children}
                </motion.div>
            </div>
        </div>
    );
}

/** Overskrift og kort i DOM over lerretet (tegnet for 1000x562). */
function Tekster({ modus, beat }: { modus: Modus; beat: number }) {
    let tittel = '';
    if (modus === 'stot')
        tittel =
            ['En hvit kule triller', 'Treff!', 'Den hvite er årsaken?', 'Hva så du egentlig?'][
                beat
            ] ?? '';
    if (modus === 'sa') tittel = 'Hva så du egentlig?';
    if (modus === 'vane')
        tittel =
            [
                'Hvorfor er vi så sikre?',
                'Humes svar: en vane',
                'Sett mange ganger før',
                'Forventningen er inne i oss',
                'Hver gang er en egen hendelse',
            ][beat] ?? '';

    return (
        <div className="absolute inset-0">
            <div className="absolute inset-x-0 top-[22px] flex justify-center">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tittel}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="px-6 py-2 rounded-2xl bg-slate-900/90 text-white font-black shadow-xl"
                        style={{ fontSize: 30 }}
                    >
                        {tittel}
                    </motion.div>
                </AnimatePresence>
            </div>

            {modus === 'sa' && <Sjekkliste beat={beat} />}

            {modus === 'vane' && beat === 2 && (
                <div className="absolute right-[30px] bottom-[34px]">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="px-6 py-3 rounded-2xl bg-white/95 shadow-xl text-center"
                    >
                        <div className="font-black text-slate-900" style={{ fontSize: 34 }}>
                            Sett tusen ganger før
                        </div>
                        <div className="font-bold text-slate-500" style={{ fontSize: 20 }}>
                            Derfor venter vi det samme igjen
                        </div>
                    </motion.div>
                </div>
            )}

            {modus === 'vane' && beat === 3 && (
                <div className="absolute left-[30px] bottom-[34px]" style={{ width: 400 }}>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="px-5 py-3 rounded-2xl bg-white/95 shadow-xl border-l-[10px]"
                        style={{ borderColor: '#7c3aed' }}
                    >
                        <div className="font-black text-slate-900" style={{ fontSize: 24 }}>
                            Forventningen: inne i oss
                        </div>
                        <div className="font-bold text-slate-600" style={{ fontSize: 20 }}>
                            Ikke en lov ute i verden
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}

const STEG = [
    'Den hvite kula beveger seg',
    'Kulene berører hverandre',
    'Den røde kula beveger seg',
];

function Sjekkliste({ beat }: { beat: number }) {
    return (
        <div
            className="absolute left-[26px] bottom-[26px] flex flex-col gap-2"
            style={{ width: 380 }}
        >
            {STEG.map((s, i) =>
                i <= beat ? (
                    <motion.div
                        key={s}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white shadow-lg"
                    >
                        <span
                            className="w-9 h-9 rounded-full flex items-center justify-center font-black text-white shrink-0"
                            style={{ background: '#0f766e', fontSize: 20 }}
                        >
                            {i + 1}
                        </span>
                        <span className="font-bold text-slate-900" style={{ fontSize: 21 }}>
                            Du så: {s.toLowerCase()}
                        </span>
                    </motion.div>
                ) : null
            )}
            {beat === 3 && (
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5, duration: 0.4 }}
                    className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white shadow-lg"
                    style={{ border: '3px solid #b91c1c' }}
                >
                    <span
                        className="w-9 h-9 rounded-full flex items-center justify-center font-black text-white shrink-0"
                        style={{ background: '#b91c1c', fontSize: 22 }}
                    >
                        ✕
                    </span>
                    <span className="font-bold text-slate-900" style={{ fontSize: 21 }}>
                        Selve årsaken: aldri sett
                    </span>
                </motion.div>
            )}
        </div>
    );
}

function Scene({
    modus,
    beat,
    playing,
    plasser,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
    plasser: (id: Anker, x: number, y: number, synlig: boolean) => void;
}) {
    const hvit = useRef<THREE.Mesh>(null);
    const rod = useRef<THREE.Mesh>(null);
    const beatTid = useRef(0);
    const forrige = useRef('');
    const forste = useRef(true);
    const se = useRef(new THREE.Vector3());
    const tmp = useMemo(() => new THREE.Vector3(), []);

    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const nokkel = `${modus}-${beat}`;
        if (nokkel !== forrige.current) {
            forrige.current = nokkel;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const t = beatTid.current;

        const k = kuler(modus, beat, t);
        if (hvit.current) {
            const forrigeX = hvit.current.position.x;
            hvit.current.position.x = k.hvit;
            hvit.current.rotation.z -= (k.hvit - forrigeX) / R;
        }
        if (rod.current) {
            const forrigeX = rod.current.position.x;
            rod.current.position.x = k.rod;
            rod.current.rotation.z -= (k.rod - forrigeX) / R;
        }

        const m = kameraFor(modus, beat);
        const f = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, f);
        se.current.lerp(m.se, f);
        camera.lookAt(se.current);
        camera.updateMatrixWorld();

        (Object.keys(ANKER) as Anker[]).forEach((id) => {
            tmp.copy(ANKER[id]).project(camera);
            const x = (tmp.x + 1) / 2;
            const y = (1 - tmp.y) / 2;
            plasser(id, x, y, tmp.z < 1 && y > 0.2 && y < 0.97 && x > 0.05 && x < 0.95);
        });
    });

    const flereBord = modus === 'vane' && beat >= 4;
    const visSpokelser = modus === 'vane' && beat >= 1 && beat <= 2;
    const visForventning = modus === 'vane' && beat === 3;

    return (
        <>
            <hemisphereLight args={['#ffffff', '#c8b89a', 1.6]} />
            <directionalLight position={[4, 10, 6]} intensity={1.4} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]}>
                <planeGeometry args={[200, 200]} />
                <meshLambertMaterial color="#d6c6a6" />
            </mesh>

            <Bord x={0} />
            <mesh ref={hvit} position={[START_HVIT, R, 0]}>
                <sphereGeometry args={[R, 32, 24]} />
                <meshStandardMaterial color="#fbfbf7" roughness={0.25} />
            </mesh>
            <mesh ref={rod} position={[START_ROD, R, 0]}>
                <sphereGeometry args={[R, 32, 24]} />
                <meshStandardMaterial color="#c81e1e" roughness={0.25} />
            </mesh>

            {visSpokelser && <Spokelser antall={beat === 2 ? 9 : 5} />}
            {visForventning && <Forventning />}
            {flereBord && (
                <>
                    <Bord x={-BORD_AVSTAND} medKuler />
                    <Bord x={BORD_AVSTAND} medKuler />
                    <Trad fra={-BORD_AVSTAND + 6.6} til={-6.6} />
                    <Trad fra={6.6} til={BORD_AVSTAND - 6.6} />
                </>
            )}
        </>
    );
}

/** Biljardbordet: grønn duk, trekanter, bein. Hullene er bare mørke skiver. */
function Bord({ x, medKuler = false }: { x: number; medKuler?: boolean }) {
    const tre = '#7c4a21';
    return (
        <group position={[x, 0, 0]}>
            <mesh position={[0, -0.15, 0]}>
                <boxGeometry args={[12, 0.3, 6]} />
                <meshLambertMaterial color="#15803d" />
            </mesh>
            <mesh position={[0, 0.05, 3.2]}>
                <boxGeometry args={[12.8, 0.5, 0.4]} />
                <meshLambertMaterial color={tre} />
            </mesh>
            <mesh position={[0, 0.05, -3.2]}>
                <boxGeometry args={[12.8, 0.5, 0.4]} />
                <meshLambertMaterial color={tre} />
            </mesh>
            <mesh position={[6.2, 0.05, 0]}>
                <boxGeometry args={[0.4, 0.5, 6]} />
                <meshLambertMaterial color={tre} />
            </mesh>
            <mesh position={[-6.2, 0.05, 0]}>
                <boxGeometry args={[0.4, 0.5, 6]} />
                <meshLambertMaterial color={tre} />
            </mesh>
            {[
                [-5.6, -2.6],
                [5.6, -2.6],
                [-5.6, 2.6],
                [5.6, 2.6],
                [0, -2.75],
                [0, 2.75],
            ].map(([hx, hz], i) => (
                <mesh key={i} position={[hx, 0.01, hz]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.32, 20]} />
                    <meshBasicMaterial color="#0b2e17" />
                </mesh>
            ))}
            {[
                [-5.4, -2.4],
                [5.4, -2.4],
                [-5.4, 2.4],
                [5.4, 2.4],
            ].map(([lx, lz], i) => (
                <mesh key={i} position={[lx, -1.2, lz]}>
                    <boxGeometry args={[0.6, 2, 0.6]} />
                    <meshLambertMaterial color={tre} />
                </mesh>
            ))}
            {medKuler && (
                <>
                    <mesh position={[KONTAKT, R, 0]}>
                        <sphereGeometry args={[R, 32, 24]} />
                        <meshStandardMaterial color="#fbfbf7" roughness={0.25} />
                    </mesh>
                    <mesh position={[SLUTT_ROD, R, 0]}>
                        <sphereGeometry args={[R, 32, 24]} />
                        <meshStandardMaterial color="#c81e1e" roughness={0.25} />
                    </mesh>
                </>
            )}
        </group>
    );
}

/** Bleke kuler langs banene: alle gangene vi har sett det før. Står stille (ingen syklus). */
function Spokelser({ antall }: { antall: number }) {
    const hvite = Array.from(
        { length: antall },
        (_, i) => START_HVIT + ((KONTAKT - START_HVIT) * i) / antall
    );
    const rode = Array.from(
        { length: antall },
        (_, i) => START_ROD + ((SLUTT_ROD - START_ROD) * (i + 1)) / (antall + 1)
    );
    return (
        <>
            {hvite.map((x, i) => (
                <mesh key={`h${i}`} position={[x, R, 0]}>
                    <sphereGeometry args={[R, 24, 16]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        transparent
                        opacity={0.25 + (0.35 * i) / antall}
                    />
                </mesh>
            ))}
            {rode.map((x, i) => (
                <mesh key={`r${i}`} position={[x, R, 0]}>
                    <sphereGeometry args={[R, 24, 16]} />
                    <meshBasicMaterial
                        color="#ef4444"
                        transparent
                        opacity={0.2 + (0.3 * i) / antall}
                    />
                </mesh>
            ))}
        </>
    );
}

/** En lilla, stiplet bane: der vi venter at den røde kula skal gå neste gang. */
function Forventning() {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => {
        if (!ref.current) return;
        ref.current.scale.x = damp(ref.current.scale.x, 1, 3, Math.min(dt, 0.05));
    });
    return (
        <group ref={ref} position={[START_ROD, 0.02, 0]} scale={[0.01, 1, 1]}>
            {Array.from({ length: 7 }, (_, i) => (
                <mesh key={i} position={[0.25 + i * 0.5, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.3, 0.12]} />
                    <meshBasicMaterial color="#7c3aed" />
                </mesh>
            ))}
            <mesh position={[3.55, 0, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
                <circleGeometry args={[0.22, 3]} />
                <meshBasicMaterial color="#7c3aed" />
            </mesh>
        </group>
    );
}

/** Tråden mellom to bord, kuttet på midten. */
function Trad({ fra, til }: { fra: number; til: number }) {
    const halv = (til - fra) / 2 - 0.6;
    return (
        <>
            <mesh position={[fra + halv / 2, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.14, 0.14, halv, 8]} />
                <meshBasicMaterial color="#b91c1c" />
            </mesh>
            <mesh position={[til - halv / 2, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.14, 0.14, halv, 8]} />
                <meshBasicMaterial color="#b91c1c" />
            </mesh>
        </>
    );
}
