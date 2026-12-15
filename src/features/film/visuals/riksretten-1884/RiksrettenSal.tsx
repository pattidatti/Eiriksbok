import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { DOMSTOL, KONGE, STORTING } from './maal';

/**
 * Riksretten i Lagtingets sal, bygd av enkle former. 26 dommere på rad bak et langt bord
 * (17 fra Lagtinget og 9 fra Høyesterett), og elleve statsråder på anklagebenken foran dem.
 * Tre moduser: apning (18. mai 1883), anklage (hvem anklaget og hvem dømte) og dommen
 * (15 reiser seg, åtte mister jobben, tre får bøter, Selmer går).
 */

type Modus = 'apning' | 'anklage' | 'dommen';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

const DOMMERE = 26;
const LAGTING = 17;
const DOMMER_DX = 0.85;
const DOMMER_Z = -5.6;
const PODIE = 0.6;
const dommerX = (i: number) => (i - (DOMMERE - 1) / 2) * DOMMER_DX;

const STATSRADER = 11;
const BENK_Z = 2.5;
const radX = (i: number) => (i - (STATSRADER - 1) / 2) * 1.0;

const HR_FARGE = '#111827';
const NOYTRAL = '#57534e';
const BOT = '#f59e0b';
const AVSATT = '#dc2626';

interface Kamera {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

const FORAN_BENKEN: Kamera = { pos: v(0, 9, -4.6), se: v(0, 1.4, BENK_Z) };
const FORAN_DOMMERNE: Kamera = { pos: v(0, 5, 12), se: v(0, 2.2, DOMMER_Z) };

function kameraFor(modus: Modus, beat: number, t: number): Kamera {
    const glid = Math.min(t, 12);
    if (modus === 'apning') {
        switch (beat) {
            case 0:
                return { pos: v(0, 11 - glid * 0.08, 22 - glid * 0.2), se: v(0, 1.2, -1) };
            case 1:
                return FORAN_DOMMERNE;
            case 2:
                return FORAN_BENKEN;
            case 3:
                return { pos: v(-3.2, 3, -1.4), se: v(radX(0), 1.5, BENK_Z) };
            default:
                return { pos: v(10 - glid * 0.2, 8, 16), se: v(0, 1.2, -1.5) };
        }
    }
    if (modus === 'anklage') {
        switch (beat) {
            case 0:
                return { pos: v(0, 15, 19), se: v(0, 0.5, -1) };
            case 1:
                return { pos: v(-9, 8, 15), se: v(0, 1.2, -2) };
            case 2:
                return FORAN_BENKEN;
            case 3:
                return { pos: v(4, 4.2, 10), se: v(0, 1.6, -2) };
            case 4:
                return FORAN_DOMMERNE;
            default:
                return { pos: v(0, 14, 22), se: v(0, 0.5, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(6, 6, 14), se: v(0, 1.5, -3) };
        case 1:
            return FORAN_DOMMERNE;
        case 2:
            return FORAN_BENKEN;
        default:
            return { pos: v(-1, 7, 15), se: v(-6, 1.2, 2) };
    }
}

/** En sittende figur: kropp og hode. Føttene står i origo. */
function Person({ farge, hode = '#e8c39e' }: { farge: string; hode?: string }) {
    return (
        <>
            <mesh position={[0, 0.5, 0]}>
                <cylinderGeometry args={[0.24, 0.32, 1, 14]} />
                <meshLambertMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.27, 0]}>
                <sphereGeometry args={[0.25, 32, 24]} />
                <meshLambertMaterial color={hode} />
            </mesh>
        </>
    );
}

function Rommet() {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[44, 34]} />
                <meshLambertMaterial color="#d2c2a6" />
            </mesh>
            {/* Teppe mellom benken og dommerne */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1.2]}>
                <planeGeometry args={[12, 4]} />
                <meshLambertMaterial color="#9f1239" />
            </mesh>
            {/* Bakveggen med høye vinduer */}
            <mesh position={[0, 4, -9]}>
                <boxGeometry args={[44, 8, 0.4]} />
                <meshLambertMaterial color="#efe3cf" />
            </mesh>
            {[-15, -9, -3, 3, 9, 15].map((x) => (
                <mesh key={x} position={[x, 4.6, -8.78]}>
                    <boxGeometry args={[2.2, 4.4, 0.05]} />
                    <meshLambertMaterial
                        color="#fde68a"
                        emissive="#fde68a"
                        emissiveIntensity={0.35}
                    />
                </mesh>
            ))}
            {/* Podiet og dommerbordet */}
            <mesh position={[0, PODIE / 2, DOMMER_Z - 0.4]}>
                <boxGeometry args={[24, PODIE, 2.6]} />
                <meshLambertMaterial color="#7c5a3a" />
            </mesh>
            <mesh position={[0, PODIE + 0.35, DOMMER_Z + 0.75]}>
                <boxGeometry args={[23.4, 0.7, 0.5]} />
                <meshLambertMaterial color="#5b3a1f" />
            </mesh>
            {/* Anklagebenken */}
            <mesh position={[0, 0.25, BENK_Z + 0.25]}>
                <boxGeometry args={[11.6, 0.5, 0.7]} />
                <meshLambertMaterial color="#6b4a2b" />
            </mesh>
            <mesh position={[0, 0.9, BENK_Z + 0.62]}>
                <boxGeometry args={[11.6, 1.3, 0.12]} />
                <meshLambertMaterial color="#6b4a2b" />
            </mesh>
        </group>
    );
}

function Dommere({ modus, beat }: { modus: Modus; beat: number }) {
    const refs = useRef<(THREE.Group | null)[]>([]);
    const delt = (modus === 'anklage' && beat >= 4) || modus === 'dommen';
    useFrame((_, delta) => {
        const dt = Math.min(delta, 0.05);
        refs.current.forEach((g, i) => {
            if (!g) return;
            const star = modus === 'dommen' && beat >= 1 && i < 15;
            const mal = PODIE + (star ? 1.0 : 0.35);
            g.position.y = damp(g.position.y, mal, 7, dt || 0.05);
        });
    });
    return (
        <>
            {Array.from({ length: DOMMERE }, (_, i) => (
                <group
                    key={i}
                    ref={(g) => {
                        refs.current[i] = g;
                    }}
                    position={[dommerX(i), PODIE + 0.35, DOMMER_Z]}
                >
                    <group scale={1.2}>
                        <Person farge={!delt ? NOYTRAL : i < LAGTING ? STORTING : HR_FARGE} />
                    </group>
                </group>
            ))}
        </>
    );
}

function Statsrader({ modus, beat }: { modus: Modus; beat: number }) {
    const selmer = useRef<THREE.Group>(null);
    const [start] = useState(() => new THREE.Vector3(radX(0), 0.45, BENK_Z));
    const gaar = modus === 'dommen' && beat >= 3;
    useFrame((_, delta) => {
        const g = selmer.current;
        if (!g) return;
        const dt = Math.min(delta, 0.05);
        const mal = gaar ? v(-9, 0, 6) : start;
        g.position.x = damp(g.position.x, mal.x, 4, dt || 0.05);
        g.position.y = damp(g.position.y, mal.y, 4, dt || 0.05);
        g.position.z = damp(g.position.z, mal.z, 4, dt || 0.05);
    });
    const merker = modus === 'dommen' && beat >= 2;
    return (
        <>
            {Array.from({ length: STATSRADER }, (_, i) => {
                const innhold = (
                    <>
                        <group rotation={[0, Math.PI, 0]}>
                            <Person farge={i === 0 ? '#831843' : KONGE} />
                        </group>
                        {merker && (
                            <mesh position={[0, 1.85, 0]}>
                                <cylinderGeometry args={[0.22, 0.22, 0.08, 20]} />
                                <meshLambertMaterial
                                    color={i < 8 ? AVSATT : BOT}
                                    emissive={i < 8 ? AVSATT : BOT}
                                    emissiveIntensity={0.3}
                                />
                            </mesh>
                        )}
                    </>
                );
                return i === 0 ? (
                    <group key={i} ref={selmer} position={start.toArray()}>
                        {innhold}
                    </group>
                ) : (
                    <group key={i} position={[radX(i), 0.45, BENK_Z]}>
                        {innhold}
                    </group>
                );
            })}
        </>
    );
}

function Publikum() {
    const plasser = useMemo(() => {
        const ut: { p: [number, number, number]; r: number }[] = [];
        for (const side of [-1, 1]) {
            for (let i = 0; i < 6; i++) {
                ut.push({
                    p: [side * 13, 0, -2 + i * 1.3],
                    r: side === -1 ? Math.PI / 2 : -Math.PI / 2,
                });
            }
        }
        return ut;
    }, []);
    return (
        <>
            {plasser.map((s, i) => (
                <group key={i} position={s.p} rotation={[0, s.r, 0]}>
                    <Person farge={i % 2 ? '#78716c' : '#a8a29e'} />
                </group>
            ))}
        </>
    );
}

function Merke({
    pos,
    tekst,
    farge,
}: {
    pos: [number, number, number];
    tekst: string;
    farge: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[20, 0]}>
            <div
                className="px-3 py-1 rounded-xl text-2xl font-extrabold whitespace-nowrap shadow-lg"
                style={{ background: '#ffffff', color: farge, border: `3px solid ${farge}` }}
            >
                {tekst}
            </div>
        </Html>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const tid = useRef({ beat: -1, t: 0, forste: true });
    useFrame(({ camera }, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (tid.current.beat !== beat) {
            tid.current.beat = beat;
            tid.current.t = 0;
        }
        tid.current.t += dt;
        const mal = kameraFor(modus, beat, tid.current.t);
        if (tid.current.forste) {
            camera.position.copy(mal.pos);
            tid.current.forste = false;
        } else {
            const k = 1 - Math.exp(-1.3 * dt);
            camera.position.lerp(mal.pos, k);
        }
        camera.lookAt(mal.se);
    });
    const synligePublikum = modus === 'anklage' && beat >= 5;
    return (
        <>
            <color attach="background" args={['#e9dcc4']} />
            <fog attach="fog" args={['#e9dcc4', 30, 60]} />
            <hemisphereLight args={['#fffaf0', '#8a7454', 1.5]} />
            <directionalLight position={[6, 12, 10]} intensity={1.1} />
            <Rommet />
            <Dommere modus={modus} beat={beat} />
            {(modus !== 'apning' || beat >= 2) && <Statsrader modus={modus} beat={beat} />}
            {synligePublikum && <Publikum />}

            {modus === 'apning' && beat === 3 && (
                <Merke pos={[radX(0), 2.25, BENK_Z]} tekst="Christian Selmer" farge={KONGE} />
            )}
            {modus === 'anklage' && beat === 4 && (
                <>
                    <Merke
                        pos={[dommerX(8), 3.3, DOMMER_Z]}
                        tekst="17 fra Lagtinget"
                        farge={STORTING}
                    />
                    <Merke
                        pos={[dommerX(21), 3.3, DOMMER_Z]}
                        tekst="9 fra Høyesterett"
                        farge={DOMSTOL}
                    />
                </>
            )}
            {modus === 'dommen' && beat >= 3 && (
                <Merke pos={[-9, 2.1, 6]} tekst="Selmer" farge={KONGE} />
            )}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    apning: [
        'Christiania, 18. mai 1883',
        '26 dommere',
        'Anklagebenken',
        'Statsministeren',
        'Anklaget for å bryte Grunnloven',
    ],
    anklage: [
        'Riksretten',
        'Odelstinget anklager',
        '23. april 1883',
        'Anklagen',
        'Dommerne',
        'For åpne dører',
    ],
    dommen: ['27. februar 1884', 'Dommen', 'Ingen ble frikjent', '11. mars 1884'],
};

interface Kort {
    tekst: string[];
    farge: string;
}

function kortFor(modus: Modus, beat: number): Kort | null {
    if (modus === 'apning' && beat === 2)
        return { tekst: ['Anklaget:', 'landets egen regjering'], farge: KONGE };
    if (modus === 'apning' && beat === 4)
        return { tekst: ['Stortinget anklager:', 'brudd på Grunnloven'], farge: STORTING };
    if (modus === 'anklage' && beat === 0)
        return {
            tekst: [
                'Riksrett: en egen domstol',
                'for dem på toppen av staten',
                'som bryter Grunnloven',
            ],
            farge: DOMSTOL,
        };
    if (modus === 'anklage' && beat === 1)
        return {
            tekst: ['Odelstinget anklager.', 'Lagtinget og Høyesterett dømmer'],
            farge: STORTING,
        };
    if (modus === 'anklage' && beat === 2)
        return { tekst: ['Anklaget:', 'elleve statsråder'], farge: KONGE };
    if (modus === 'anklage' && beat === 3)
        return {
            tekst: ['Anklagen: de rådet kongen', 'til å si nei til vedtaket', 'om statsrådene'],
            farge: KONGE,
        };
    if (modus === 'anklage' && beat === 5)
        return { tekst: ['Åpne dører.', 'Alt som ble sagt, ble trykt'], farge: DOMSTOL };
    if (modus === 'dommen' && beat === 1)
        return { tekst: ['15 dommere stemmer', 'for å ta fra dem jobben'], farge: STORTING };
    if (modus === 'dommen' && beat === 3)
        return { tekst: ['Kongen må gi', 'Selmer avskjed'], farge: KONGE };
    return null;
}

export function RiksrettenSal({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'apning';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const overskrift = OVERSKRIFT[modus][Math.min(beat, OVERSKRIFT[modus].length - 1)];
    const kort = kortFor(modus, beat);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 11, 22], near: 0.1, far: 120 }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>

            <div
                className="absolute inset-x-0 flex justify-center pointer-events-none"
                style={{ top: '4%' }}
            >
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="px-6 py-2 rounded-2xl text-3xl font-extrabold shadow-lg"
                    style={{ background: 'rgba(255,255,255,0.95)', color: '#0f172a' }}
                >
                    {overskrift}
                </motion.div>
            </div>

            <AnimatePresence>
                {kort && (
                    <motion.div
                        key={`${modus}-${beat}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute pointer-events-none rounded-2xl px-5 py-3 shadow-xl"
                        style={{
                            left: '3%',
                            bottom: '5%',
                            background: 'rgba(255,255,255,0.96)',
                            border: `4px solid ${kort.farge}`,
                        }}
                    >
                        {kort.tekst.map((l, i) => (
                            <div
                                key={i}
                                className={
                                    i === 0 ? 'text-2xl font-extrabold' : 'text-2xl font-semibold'
                                }
                                style={{ color: i === 0 ? kort.farge : '#1e293b' }}
                            >
                                {l}
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {modus === 'dommen' && beat === 2 && (
                <div
                    className="absolute pointer-events-none flex flex-col gap-2"
                    style={{ left: '3%', bottom: '5%' }}
                >
                    {[
                        { farge: AVSATT, tekst: 'Selmer og sju andre: mister jobben' },
                        { farge: BOT, tekst: 'Tre: får bøter' },
                        { farge: '#475569', tekst: 'Frikjent: ingen' },
                    ].map((r) => (
                        <div
                            key={r.tekst}
                            className="flex items-center gap-3 rounded-xl px-4 py-2 shadow-lg"
                            style={{ background: 'rgba(255,255,255,0.96)' }}
                        >
                            <span
                                className="inline-block rounded-full"
                                style={{ width: 26, height: 26, background: r.farge }}
                            />
                            <span className="text-2xl font-extrabold" style={{ color: '#0f172a' }}>
                                {r.tekst}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
