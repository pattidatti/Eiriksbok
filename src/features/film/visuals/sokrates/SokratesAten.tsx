import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { damp } from './felles3d';

/**
 * Aten i 3D. «torget»: torget med søylehallen og Akropolis bak, Sokrates midt i mylderet, og
 * folk som samles rundt ham. «samtale»: Sokrates med en general og en politiker (sokratisk
 * ironi). «retten»: Sokrates holder forsvarstalen foran retten. «begeret»: rommet med
 * giftbegeret og vennene rundt ham. Filmen viser aldri at han dør, bare begeret og vennene.
 */

type Modus = 'torget' | 'samtale' | 'retten' | 'begeret';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function kameraFor(modus: Modus, beat: number): { pos: THREE.Vector3; se: THREE.Vector3 } {
    if (modus === 'torget') {
        if (beat === 0) return { pos: v(0, 8, 21), se: v(0, 2.5, -6) };
        if (beat === 1) return { pos: v(2.6, 2.6, 6.4), se: v(0, 1.3, 0) };
        if (beat === 2) return { pos: v(-3.2, 2.8, 6.2), se: v(0.2, 1.2, 0) };
        return { pos: v(0, 6.5, 10), se: v(0, 0.8, 0) };
    }
    if (modus === 'samtale') {
        if (beat === 0) return { pos: v(0, 3.2, 9.8), se: v(0, 1.4, 0) };
        if (beat === 1) return { pos: v(-1.4, 2.3, 4.6), se: v(-0.2, 1.35, 0) };
        if (beat === 2) return { pos: v(0, 2.8, 7.4), se: v(0, 1.2, 0) };
        return { pos: v(2.2, 2.4, 6.2), se: v(1.3, 1.35, 0) };
    }
    if (modus === 'retten') {
        if (beat === 0) return { pos: v(0, 4.5, 15), se: v(0, 1.8, 0) };
        if (beat === 1) return { pos: v(1.8, 2.6, 8.2), se: v(0, 1.9, 2.6) };
        if (beat === 2) return { pos: v(-2.5, 3.2, 9.5), se: v(0, 2, 1) };
        return { pos: v(0, 9, 17), se: v(0, 1.2, -1) };
    }
    if (beat === 0) return { pos: v(0.6, 2.4, 6), se: v(-0.8, 1.3, -1.8) };
    if (beat === 1) return { pos: v(2.6, 1.7, 1.6), se: v(1.1, 0.9, -0.9) };
    if (beat === 2) return { pos: v(-0.4, 2.6, 5.6), se: v(-0.8, 1.3, -1.6) };
    return { pos: v(3.2, 4.2, 7.8), se: v(0, 1, -1.4) };
}

type Anker = 'sokrates' | 'general' | 'politiker' | 'beger';
const ANKER: Record<Modus, Partial<Record<Anker, THREE.Vector3>>> = {
    torget: { sokrates: v(0, 2.05, 0) },
    samtale: { sokrates: v(0, 2.05, 0), general: v(2.6, 2.15, 0.2), politiker: v(-2.6, 2.55, 0.4) },
    retten: { sokrates: v(0, 2.65, 3) },
    begeret: { beger: v(1.2, 1.25, -0.9), sokrates: v(-1.5, 2.05, -2.2) },
};

const BAKGRUNN: Record<Modus, string> = {
    torget: '#cfe3ee',
    samtale: '#cfe3ee',
    retten: '#e6dcc8',
    begeret: '#ece2cf',
};

export function SokratesAten({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'torget';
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
    const bg = modus === 'retten' && beat >= 3 ? '#c9bfae' : BAKGRUNN[modus];

    return (
        <div className="absolute inset-0" style={{ background: bg }}>
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 8, 21] }}
            >
                <color attach="background" args={[bg]} />
                <fog attach="fog" args={[bg, 40, 110]} />
                <Scene modus={modus} beat={beat} playing={playing} plasser={plasser} />
            </Canvas>

            <div className="absolute inset-0 pointer-events-none">
                {modus === 'torget' && beat === 1 && (
                    <Merke refFn={(el) => (merker.current.sokrates = el)} farge="#1d4ed8">
                        Sokrates
                    </Merke>
                )}
                {modus === 'samtale' && beat === 0 && (
                    <>
                        <Merke refFn={(el) => (merker.current.general = el)} farge="#b91c1c">
                            General: hva er mot?
                        </Merke>
                        <Merke refFn={(el) => (merker.current.politiker = el)} farge="#0f766e">
                            Politiker: hva er rettferdighet?
                        </Merke>
                    </>
                )}
                {modus === 'samtale' && beat === 1 && (
                    <Merke refFn={(el) => (merker.current.sokrates = el)} farge="#1d4ed8" stor>
                        ?
                    </Merke>
                )}
                {modus === 'samtale' && beat === 3 && (
                    <>
                        <Merke refFn={(el) => (merker.current.general = el)} farge="#b91c1c">
                            Mot er ...
                        </Merke>
                        <Merke refFn={(el) => (merker.current.sokrates = el)} farge="#1d4ed8" stor>
                            ?
                        </Merke>
                    </>
                )}
                {modus === 'retten' && beat <= 2 && (
                    <Merke refFn={(el) => (merker.current.sokrates = el)} farge="#1d4ed8">
                        Sokrates
                    </Merke>
                )}
                {modus === 'begeret' && beat === 1 && (
                    <Merke refFn={(el) => (merker.current.beger = el)} farge="#7c2d12">
                        Giftbeger med skarntyde
                    </Merke>
                )}
                {modus === 'begeret' && beat === 0 && (
                    <Merke refFn={(el) => (merker.current.sokrates = el)} farge="#1d4ed8">
                        Sokrates
                    </Merke>
                )}
            </div>

            <Flate>
                <Tekster modus={modus} beat={beat} />
            </Flate>

            {modus === 'torget' && (
                <Oversiktskart
                    utsnitt={[
                        [23.4, 37.8],
                        [24.0, 38.15],
                    ]}
                    omrade={[
                        [17, 34],
                        [31, 42.5],
                    ]}
                    etikett="Aten i Hellas"
                    plassering="nede-hoyre"
                    synlig={beat === 0}
                />
            )}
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

const TITLER: Record<Modus, string[]> = {
    torget: [
        'Torget i Aten',
        'En mann som stiller spørsmål',
        'Han tok aldri betalt',
        'Grunnlaget for nesten all vestlig filosofi',
    ],
    samtale: [
        'Sokrates spør ekspertene',
        'Han tar rollen: vet ingenting',
        'Sokratisk ironi',
        'Hva er mot?',
    ],
    retten: [
        'Forsvarstalen: apologien',
        'Han nekter å unnskylde seg',
        'Sokrates: en tjeneste for gudene',
        'Dømt til døden',
    ],
    begeret: [
        'Han holder fast på det han mener',
        'Giftbegeret',
        'De siste ordene',
        'Sett som et tegn på respekt for loven',
    ],
};

/** Overskrift og kort i DOM over lerretet (tegnet for 1000x562). */
function Tekster({ modus, beat }: { modus: Modus; beat: number }) {
    const tittel = TITLER[modus][beat] ?? TITLER[modus][TITLER[modus].length - 1];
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

            {modus === 'torget' && beat === 2 && (
                <Liste
                    rader={[
                        { tekst: 'Tok aldri betalt', nei: true },
                        { tekst: 'Bygde ingen skole', nei: true },
                        { tekst: 'Skrev ingen bøker', nei: true },
                    ]}
                />
            )}
            {modus === 'samtale' && beat === 2 && (
                <Kort
                    tittel="Sokratisk ironi"
                    tekst="Ta rollen som den som ikke vet, og la den andre forklare"
                    farge="#1d4ed8"
                />
            )}
            {modus === 'retten' && beat === 1 && (
                <Liste rader={[{ tekst: 'Ba ikke om unnskyldning', nei: true }]} />
            )}
            {modus === 'retten' && beat === 2 && (
                <Kort
                    tittel="Sokrates mente:"
                    tekst="Han gjorde gudene en tjeneste ved å vekke folket"
                    farge="#b45309"
                />
            )}
            {modus === 'retten' && beat === 3 && (
                <Kort tittel="Dommen" tekst="Sokrates dømt til døden" farge="#b91c1c" />
            )}
            {modus === 'begeret' && beat === 1 && (
                <Kort tittel="Skarntyde" tekst="En giftig plante" farge="#7c2d12" />
            )}
            {modus === 'begeret' && beat === 2 && (
                <Kort
                    tittel="De siste ordene"
                    tekst="En påminnelse: betal en gjeld han hadde"
                    farge="#b45309"
                />
            )}
            {modus === 'begeret' && beat === 3 && (
                <Kort
                    tittel="Sett som et tegn på:"
                    tekst="Respekt for lov og orden, også når loven slo feil ut"
                    farge="#0f766e"
                />
            )}
        </div>
    );
}

function Kort({ tittel, tekst, farge }: { tittel: string; tekst: string; farge: string }) {
    return (
        <div className="absolute left-[26px] bottom-[28px]" style={{ width: 380 }}>
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="px-5 py-3 rounded-2xl bg-white/95 shadow-xl border-l-[10px]"
                style={{ borderColor: farge }}
            >
                <div className="font-black text-slate-900" style={{ fontSize: 26 }}>
                    {tittel}
                </div>
                <div className="font-bold text-slate-600" style={{ fontSize: 21 }}>
                    {tekst}
                </div>
            </motion.div>
        </div>
    );
}

function Liste({ rader }: { rader: { tekst: string; nei?: boolean }[] }) {
    return (
        <div
            className="absolute left-[26px] bottom-[28px] flex flex-col gap-2"
            style={{ width: 330 }}
        >
            {rader.map((r, i) => (
                <motion.div
                    key={r.tekst}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.45, duration: 0.4 }}
                    className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white shadow-lg"
                >
                    <span
                        className="w-9 h-9 rounded-full flex items-center justify-center font-black text-white shrink-0"
                        style={{ background: r.nei ? '#b91c1c' : '#0f766e', fontSize: 20 }}
                    >
                        {r.nei ? '✕' : '✓'}
                    </span>
                    <span className="font-bold text-slate-900" style={{ fontSize: 22 }}>
                        {r.tekst}
                    </span>
                </motion.div>
            ))}
        </div>
    );
}

/* ---------------------------------- 3D ---------------------------------- */

const KLAER = ['#2f5d8a', '#9a3b2e', '#c08a2e', '#5b7f4a', '#7a5c8e', '#a86a3d', '#3f6f6a'];

/** Folk på torget: startplass (spredt) og plass i ringen rundt Sokrates (beat 3). */
const FOLK = Array.from({ length: 12 }, (_, i) => {
    const vinkel = (i / 12) * Math.PI * 2 + 0.3;
    const spredt = new THREE.Vector3(
        Math.sin(i * 2.4) * (4 + (i % 4) * 1.6),
        0,
        Math.cos(i * 1.7) * 3.2 - 1 + (i % 3)
    );
    if (spredt.length() < 2.2) spredt.multiplyScalar(2.2 / Math.max(0.3, spredt.length()));
    const ring = new THREE.Vector3(Math.sin(vinkel) * 2.3, 0, Math.cos(vinkel) * 2.3);
    // Lytterne nærmest Sokrates i beat 1-2.
    const naer =
        i < 4
            ? new THREE.Vector3(Math.sin(vinkel + Math.PI) * 2, 0, Math.cos(vinkel + Math.PI) * 2)
            : spredt;
    return { spredt, ring, naer, farge: KLAER[i % KLAER.length] };
});

function folkMal(i: number, beat: number) {
    const f = FOLK[i];
    if (beat >= 3) return f.ring;
    if (beat >= 1) return f.naer;
    return f.spredt;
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
    const forste = useRef(true);
    const se = useRef(new THREE.Vector3());
    const tmp = useMemo(() => new THREE.Vector3(), []);
    const folk = useRef<(THREE.Group | null)[]>([]);

    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;

        if (modus === 'torget') {
            folk.current.forEach((g, i) => {
                if (!g) return;
                const mal = folkMal(i, beat);
                g.position.x = forste.current ? mal.x : damp(g.position.x, mal.x, 2.5, dt);
                g.position.z = forste.current ? mal.z : damp(g.position.z, mal.z, 2.5, dt);
            });
        }

        const m = kameraFor(modus, beat);
        const f = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, f);
        se.current.lerp(m.se, f);
        camera.lookAt(se.current);
        camera.updateMatrixWorld();

        const ankre = ANKER[modus];
        (Object.keys(ankre) as Anker[]).forEach((id) => {
            tmp.copy(ankre[id] as THREE.Vector3).project(camera);
            const x = (tmp.x + 1) / 2;
            const y = (1 - tmp.y) / 2;
            plasser(id, x, y, tmp.z < 1 && y > 0.2 && y < 0.97 && x > 0.05 && x < 0.95);
        });
    });

    return (
        <>
            <hemisphereLight args={['#ffffff', '#c8b89a', modus === 'begeret' ? 1.5 : 1.4]} />
            <directionalLight position={[6, 12, 8]} intensity={1.5} />
            {(modus === 'torget' || modus === 'samtale') && (
                <>
                    <Bakke farge="#d9ccb0" />
                    <Stoa />
                    <Akropolis />
                    <Bod x={-7} z={-3} farge="#b45309" />
                    <Bod x={7.5} z={-2.5} farge="#1d4ed8" />
                </>
            )}
            {modus === 'torget' && (
                <>
                    <Person x={0} z={0} sokrates />
                    {FOLK.map((f, i) => (
                        <Person
                            key={i}
                            refFn={(g) => {
                                folk.current[i] = g;
                            }}
                            x={f.spredt.x}
                            z={f.spredt.z}
                            farge={f.farge}
                        />
                    ))}
                </>
            )}
            {modus === 'samtale' && (
                <>
                    <Person x={0} z={0} sokrates />
                    <Person x={2.6} z={0.2} farge="#9a3b2e" hjelm />
                    <Person x={-2.6} z={0.4} farge="#3f6f6a" />
                    <Person x={-6} z={-3} farge="#7a5c8e" />
                    <Person x={5} z={-4} farge="#c08a2e" />
                </>
            )}
            {modus === 'retten' && <Retten beat={beat} />}
            {modus === 'begeret' && <Rommet />}
        </>
    );
}

function Bakke({ farge }: { farge: string }) {
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[220, 220]} />
            <meshLambertMaterial color={farge} />
        </mesh>
    );
}

/** Søylehallen (stoa) langs baksiden av torget. */
function Stoa() {
    const soyler = Array.from({ length: 11 }, (_, i) => -10 + i * 2);
    return (
        <group position={[0, 0, -8]}>
            <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[23, 0.4, 3.4]} />
                <meshLambertMaterial color="#e8dfcc" />
            </mesh>
            {soyler.map((x) => (
                <mesh key={x} position={[x, 2.2, 1.2]}>
                    <cylinderGeometry args={[0.28, 0.32, 3.6, 16]} />
                    <meshLambertMaterial color="#f3ecdc" />
                </mesh>
            ))}
            <mesh position={[0, 4.3, 0]}>
                <boxGeometry args={[23, 0.6, 3.6]} />
                <meshLambertMaterial color="#efe6d2" />
            </mesh>
            <mesh position={[0, 4.9, -0.2]} rotation={[0, 0, 0]}>
                <boxGeometry args={[23, 0.5, 3]} />
                <meshLambertMaterial color="#b9573a" />
            </mesh>
            <mesh position={[0, 2.2, -1.4]}>
                <boxGeometry args={[23, 4, 0.3]} />
                <meshLambertMaterial color="#d9cdb4" />
            </mesh>
        </group>
    );
}

/** Akropolis-høyden med et tempel på toppen, langt bak torget. */
function Akropolis() {
    const soyler = Array.from({ length: 8 }, (_, i) => -4.2 + i * 1.2);
    return (
        <group position={[8, 0, -42]}>
            <mesh scale={[16, 7, 9]}>
                <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshLambertMaterial color="#b9a888" />
            </mesh>
            <group position={[0, 7, 0]}>
                <mesh position={[0, 0.3, 0]}>
                    <boxGeometry args={[10, 0.6, 5]} />
                    <meshLambertMaterial color="#efe6d2" />
                </mesh>
                {soyler.map((x) => (
                    <mesh key={x} position={[x, 2, 2]}>
                        <cylinderGeometry args={[0.3, 0.3, 2.8, 12]} />
                        <meshLambertMaterial color="#f6efe0" />
                    </mesh>
                ))}
                <mesh position={[0, 3.7, 0]}>
                    <boxGeometry args={[10, 0.6, 5]} />
                    <meshLambertMaterial color="#efe6d2" />
                </mesh>
            </group>
        </group>
    );
}

function Bod({ x, z, farge }: { x: number; z: number; farge: string }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[2.2, 1, 1.2]} />
                <meshLambertMaterial color="#a0784e" />
            </mesh>
            <mesh position={[0, 2.1, 0]} rotation={[0.25, 0, 0]}>
                <boxGeometry args={[2.6, 0.08, 1.8]} />
                <meshLambertMaterial color={farge} />
            </mesh>
            {[-1.1, 1.1].map((dx) => (
                <mesh key={dx} position={[dx, 1.05, -0.5]}>
                    <cylinderGeometry args={[0.05, 0.05, 2.1, 8]} />
                    <meshLambertMaterial color="#6b4a2e" />
                </mesh>
            ))}
            <mesh position={[-0.5, 1.12, 0.1]}>
                <sphereGeometry args={[0.22, 16, 12]} />
                <meshLambertMaterial color="#d97706" />
            </mesh>
            <mesh position={[0.4, 1.12, 0]}>
                <sphereGeometry args={[0.2, 16, 12]} />
                <meshLambertMaterial color="#65a30d" />
            </mesh>
        </group>
    );
}

/** En enkel figur: kjortel, hode, og for Sokrates et grått skjegg og en stav. */
function Person({
    x,
    z,
    y = 0,
    farge = '#2f5d8a',
    sokrates = false,
    hjelm = false,
    refFn,
}: {
    x: number;
    z: number;
    y?: number;
    farge?: string;
    sokrates?: boolean;
    hjelm?: boolean;
    refFn?: (g: THREE.Group | null) => void;
}) {
    const gruppe = useRef<THREE.Group>(null);
    // Startplassen settes én gang. Etterpå flytter useFrame figuren (se guiden §3c punkt 46).
    useLayoutEffect(() => {
        gruppe.current?.position.set(x, y, z);
        refFn?.(gruppe.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const kappe = sokrates ? '#d8c9a3' : farge;
    return (
        <group ref={gruppe}>
            <mesh position={[0, 0.68, 0]}>
                <cylinderGeometry args={[0.24, 0.42, 1.36, 20]} />
                <meshLambertMaterial color={kappe} />
            </mesh>
            <mesh position={[0, 1.5, 0]}>
                <sphereGeometry args={[0.21, 32, 24]} />
                <meshStandardMaterial color="#e0b48c" roughness={0.8} />
            </mesh>
            {sokrates && (
                <>
                    <mesh position={[0, 1.38, 0.1]} scale={[1, 1.2, 0.8]}>
                        <sphereGeometry args={[0.15, 32, 24]} />
                        <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
                    </mesh>
                    <mesh position={[0, 1.6, -0.05]} scale={[1.05, 0.5, 1.05]}>
                        <sphereGeometry args={[0.2, 32, 24]} />
                        <meshStandardMaterial color="#d6d3d1" roughness={0.9} />
                    </mesh>
                    <mesh position={[0.38, 0.95, 0.15]}>
                        <cylinderGeometry args={[0.035, 0.035, 1.9, 8]} />
                        <meshLambertMaterial color="#6b4a2e" />
                    </mesh>
                </>
            )}
            {hjelm && (
                <>
                    <mesh position={[0, 1.6, 0]}>
                        <sphereGeometry args={[0.23, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                        <meshStandardMaterial color="#b08d3a" metalness={0.4} roughness={0.5} />
                    </mesh>
                    <mesh position={[0, 1.88, 0]}>
                        <boxGeometry args={[0.07, 0.22, 0.5]} />
                        <meshLambertMaterial color="#b91c1c" />
                    </mesh>
                </>
            )}
        </group>
    );
}

/** Retten: Sokrates på en talerstol, og rader med folk bak i en halvsirkel. */
function Retten({ beat }: { beat: number }) {
    const plasser = useMemo(() => {
        const ut: { x: number; y: number; z: number }[] = [];
        for (let rad = 0; rad < 3; rad++) {
            const r = 5.5 + rad * 1.5;
            const n = 11 + rad * 3;
            for (let i = 0; i < n; i++) {
                const a = -1.15 + (2.3 * i) / (n - 1);
                ut.push({ x: Math.sin(a) * r, y: rad * 0.55, z: 3 - Math.cos(a) * r });
            }
        }
        return ut;
    }, []);
    const kropper = useRef<THREE.InstancedMesh>(null);
    const hoder = useRef<THREE.InstancedMesh>(null);
    const benker = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const m = new THREE.Matrix4();
        plasser.forEach((p, i) => {
            m.makeTranslation(p.x, p.y + 0.6, p.z);
            kropper.current?.setMatrixAt(i, m);
            m.makeTranslation(p.x, p.y + 1.38, p.z);
            hoder.current?.setMatrixAt(i, m);
            m.makeTranslation(p.x, p.y / 2 - 0.02, p.z);
            m.scale(new THREE.Vector3(1, Math.max(0.05, p.y + 0.04) / 0.5, 1));
            benker.current?.setMatrixAt(i, m);
        });
        [kropper, hoder, benker].forEach((r) => {
            if (r.current) r.current.instanceMatrix.needsUpdate = true;
        });
    }, [plasser]);
    const domt = beat >= 3;
    return (
        <>
            <Bakke farge="#d2c2a6" />
            <instancedMesh
                ref={benker}
                args={[undefined, undefined, plasser.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[1.1, 0.5, 1.1]} />
                <meshLambertMaterial color="#c9b896" />
            </instancedMesh>
            <instancedMesh
                ref={kropper}
                args={[undefined, undefined, plasser.length]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.2, 0.34, 1.2, 12]} />
                <meshLambertMaterial color={domt ? '#57534e' : '#7a6a55'} />
            </instancedMesh>
            <instancedMesh
                ref={hoder}
                args={[undefined, undefined, plasser.length]}
                frustumCulled={false}
            >
                <sphereGeometry args={[0.18, 16, 12]} />
                <meshLambertMaterial color={domt ? '#a8a29e' : '#e0b48c'} />
            </instancedMesh>
            <mesh position={[0, 0.3, 3]}>
                <boxGeometry args={[1.8, 0.6, 1.8]} />
                <meshLambertMaterial color="#efe6d2" />
            </mesh>
            <Person x={0} y={0.6} z={3} sokrates />
            <mesh position={[0, 3.5, -9]}>
                <boxGeometry args={[30, 7, 0.4]} />
                <meshLambertMaterial color="#e2d6bd" />
            </mesh>
        </>
    );
}

/** Rommet med benken, bordet, giftbegeret og vennene. */
function Rommet() {
    return (
        <>
            <Bakke farge="#d2c2a6" />
            <mesh position={[0, 3, -4]}>
                <boxGeometry args={[16, 6, 0.3]} />
                <meshLambertMaterial color="#e6dac2" />
            </mesh>
            <mesh position={[-6, 3, 0]}>
                <boxGeometry args={[0.3, 6, 16]} />
                <meshLambertMaterial color="#ddd0b5" />
            </mesh>
            <mesh position={[1.5, 3.6, -3.84]}>
                <boxGeometry args={[1.4, 1.2, 0.05]} />
                <meshBasicMaterial color="#fff6dc" />
            </mesh>
            <mesh position={[-1.5, 0.25, -2.9]}>
                <boxGeometry args={[2.6, 0.5, 0.8]} />
                <meshLambertMaterial color="#a0784e" />
            </mesh>
            {/* Bordet med begeret */}
            <mesh position={[1.2, 0.4, -0.9]}>
                <cylinderGeometry args={[0.08, 0.12, 0.8, 12]} />
                <meshLambertMaterial color="#6b4a2e" />
            </mesh>
            <mesh position={[1.2, 0.82, -0.9]}>
                <cylinderGeometry args={[0.55, 0.55, 0.06, 32]} />
                <meshLambertMaterial color="#8b5e3c" />
            </mesh>
            <group position={[1.2, 0.85, -0.9]}>
                <mesh position={[0, 0.02, 0]}>
                    <cylinderGeometry args={[0.1, 0.12, 0.04, 24]} />
                    <meshStandardMaterial color="#1f1a17" roughness={0.6} />
                </mesh>
                <mesh position={[0, 0.1, 0]}>
                    <cylinderGeometry args={[0.03, 0.03, 0.14, 12]} />
                    <meshStandardMaterial color="#1f1a17" roughness={0.6} />
                </mesh>
                <mesh position={[0, 0.3, 0]} rotation={[Math.PI, 0, 0]}>
                    <sphereGeometry args={[0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#b4532a" roughness={0.6} side={THREE.DoubleSide} />
                </mesh>
            </group>
            <Person x={-1.5} z={-2.2} sokrates />
            <Person x={-3.4} z={-1.2} farge="#2f5d8a" />
            <Person x={-3.6} z={0.6} farge="#5b7f4a" />
            <Person x={0} z={-2.6} farge="#7a5c8e" />
            <Person x={2.8} z={-2.4} farge="#a86a3d" />
        </>
    );
}
