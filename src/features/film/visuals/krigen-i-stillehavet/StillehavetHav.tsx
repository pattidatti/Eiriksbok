import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Teller } from '../shared';
import { rolig } from '../../stil/kamera';

/**
 * Havet i Stillehavsfilmen (3D):
 * - `havn`: Pearl Harbor en søndag morgen. Slagskipene side om side, så kommer flyene.
 * - `hangarskip`: røyken over havna, et hangarskip på nært hold, og de tre amerikanske
 *   hangarskipene som var ute på havet.
 * - `midway`: slagskip mot hangarskip, Midway, de fire japanske hangarskipene som synker,
 *   og USA som går over til å angripe.
 * - `okinawa`: flåten ved Okinawa. Et kamikazefly på vei, aldri et treff; så røyk og tallene.
 * Ingen mennesker vises, og ingen treff: bare skip, fly og røyk.
 */

type Modus = 'havn' | 'hangarskip' | 'midway' | 'okinawa';
type V3 = [number, number, number];

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/** Slagskipene i havna: fire par side om side langs Ford Island. */
const SLAGSKIP: V3[] = [-18, -6, 6, 18].flatMap((x) => [[x, 0, -3.0] as V3, [x, 0, 0.4] as V3]);
/** De tre amerikanske hangarskipene ute på havet. */
const US_HANGAR: V3[] = [
    [140, 0, 60],
    [156, 0, 70],
    [148, 0, 84],
];
/** De fire japanske hangarskipene ved Midway. */
const JP_HANGAR: V3[] = [
    [-52, 0, -46],
    [-36, 0, -58],
    [-62, 0, -66],
    [-44, 0, -78],
];
const MIDWAY_US: V3[] = [
    [38, 0, 26],
    [46, 0, 46],
];

interface Kamera {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kameraFor(modus: Modus, beat: number, t: number): Kamera {
    if (modus === 'havn') {
        switch (beat) {
            case 0:
                return { pos: v(46 - rolig(t) * 0.6, 24, 46), se: v(0, 0, -4) };
            case 1:
                return {
                    pos: v(-30 + Math.min(t, 12) * 1.2, 4.5, 11),
                    se: v(-4 + Math.min(t, 12) * 1.2, 1, -1),
                };
            case 2:
                return { pos: v(26, 5, 30), se: v(-20, 14, -40) };
            default:
                return { pos: v(38, 16, 34), se: v(-4, 4, -4) };
        }
    }
    if (modus === 'okinawa') {
        switch (beat) {
            case 0:
                return { pos: v(40 - rolig(t) * 0.5, 16, 44), se: v(0, 2, -6) };
            case 1:
                return { pos: v(16, 8, 18), se: v(-16, 9, -24) };
            case 2:
                return { pos: v(34, 18, 40), se: v(0, 1, 0) };
            default:
                return { pos: v(12, 11, 50), se: v(-10, 3, -140) };
        }
    }
    if (modus === 'hangarskip') {
        switch (beat) {
            case 0:
                return { pos: v(40, 26, 50), se: v(0, 5, -4) };
            case 1:
                return { pos: v(150 + rolig(t) * 0.4, 7, 70), se: v(140, 1, 60) };
            case 2:
                return { pos: v(186, 22, 102), se: v(148, 0, 72) };
            default:
                return { pos: v(182, 14, 104), se: v(60, 4, 20) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-22 + rolig(t) * 0.4, 5, 58), se: v(-44, 2, 38) };
        case 1:
            return { pos: v(52, 7, 46), se: v(22, 5, 18) };
        case 2:
            return { pos: v(26, 17, 8), se: v(-24, 0, -42) };
        case 3:
            return { pos: v(-20, 14, -32), se: v(-50, 1, -62) };
        default:
            return { pos: v(50, 12, 46), se: v(16, 1, 18) };
    }
}

export function StillehavetHav({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'havn';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const himmel = modus === 'midway' ? '#bcd6ea' : '#f1d9bd';
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [46, 24, 46], far: 900 }}
            >
                <color attach="background" args={[himmel]} />
                <fog attach="fog" args={[himmel, 120, 420]} />
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={overskrift(modus, beat)} />
            {modus === 'okinawa' && beat >= 2 && (
                <div
                    className="absolute inset-x-0 flex justify-center gap-5"
                    style={{ bottom: '6%' }}
                >
                    <Teller verdi={2000} prefiks="nesten " etikett="selvmordsangrep" />
                    <Teller verdi={26} etikett="skip senket" tone="rod" forsinkelse={0.3} />
                    <Teller verdi={164} etikett="skip skadet" forsinkelse={0.6} />
                </div>
            )}
        </div>
    );
}

function overskrift(modus: Modus, beat: number) {
    if (modus === 'havn')
        return (
            ['Pearl Harbor, Hawaii', 'Slagskipene side om side', 'Fly på himmelen', 'Japanske fly'][
                beat
            ] ?? 'Japanske fly'
        );
    if (modus === 'okinawa')
        return (
            [
                'Okinawa, 1945',
                'Kamikaze: flyet styres mot et skip',
                'Ved Okinawa',
                'Hva venter ved en landgang på Japan?',
            ][beat] ?? 'Hva venter ved en landgang på Japan?'
        );
    if (modus === 'hangarskip')
        return (
            [
                'Planen hadde et hull',
                'Hangarskip: en flytende flyplass',
                'Ute på havet',
                'Hangarskipene: ikke truffet',
            ][beat] ?? 'Hangarskipene: ikke truffet'
        );
    return (
        [
            'Før: slagskip med kanoner',
            'Nå: fly fra hangarskip',
            'Midway, juni 1942',
            'Fire japanske hangarskip senket',
            'Etter Midway: USA angriper',
        ][beat] ?? 'Etter Midway: USA angriper'
    );
}

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <div className="absolute inset-x-0 flex justify-center" style={{ top: '4%' }}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="px-6 py-2 rounded-2xl shadow-xl font-black text-slate-900"
                    style={{ background: 'rgba(255,255,255,0.95)', fontSize: '2.1rem' }}
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/* ------------------------------------------------------------------ scenen */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const m = kameraFor(modus, beat, beatTid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });

    return (
        <>
            <hemisphereLight args={['#fff4e0', '#4a6a80', 1.5]} />
            <directionalLight position={[60, 80, 40]} intensity={1.3} />
            <Hav />
            {(modus === 'havn' || modus === 'hangarskip') && (
                <Havna roykVis={modus === 'hangarskip'} />
            )}
            {modus === 'havn' && <Angrep beat={beat} tid={beatTid} />}
            {modus === 'hangarskip' &&
                US_HANGAR.map((p, i) => (
                    <Hangarskip key={i} pos={p} farge="us" fly={i === 0 ? 8 : 4} />
                ))}
            {modus === 'midway' && <Midway beat={beat} tid={beatTid} />}
            {modus === 'okinawa' && <Okinawa beat={beat} tid={beatTid} />}
        </>
    );
}

function Hav() {
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]}>
            <planeGeometry args={[2000, 2000]} />
            <meshStandardMaterial
                color="#3a7fb0"
                emissive="#1f5d88"
                emissiveIntensity={0.35}
                roughness={0.6}
            />
        </mesh>
    );
}

/* ------------------------------------------------------------------ havna */

function Havna({ roykVis }: { roykVis: boolean }) {
    return (
        <group>
            {/* Ford Island og land rundt havna */}
            <mesh position={[0, -0.1, -9]}>
                <boxGeometry args={[52, 0.8, 10]} />
                <meshStandardMaterial color="#7fa86a" />
            </mesh>
            <mesh position={[0, -0.1, -46]}>
                <boxGeometry args={[220, 0.8, 50]} />
                <meshStandardMaterial color="#86a86c" />
            </mesh>
            {[
                [-50, -58, 14],
                [-10, -66, 18],
                [40, -60, 15],
                [80, -70, 20],
            ].map(([x, z, r], i) => (
                <mesh key={i} position={[x, 0, z]} scale={[r * 1.6, r * 0.75, r]}>
                    <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#6c9158" />
                </mesh>
            ))}
            {SLAGSKIP.map((p, i) => (
                <Slagskip key={i} pos={p} />
            ))}
            {roykVis && (
                <Royk kilder={[SLAGSKIP[0], SLAGSKIP[3], SLAGSKIP[4], SLAGSKIP[7]]} hoyde={1.4} />
            )}
        </group>
    );
}

/** Et slagskip: skrog med spiss baug, overbygg, to tårn med kanoner og en mast. */
function Slagskip({ pos, rotY = 0 }: { pos: V3; rotY?: number }) {
    const skrog = useMemo(() => {
        const s = new THREE.Shape();
        s.moveTo(-5, -0.9);
        s.lineTo(3.4, -0.9);
        s.lineTo(5.4, 0);
        s.lineTo(3.4, 0.9);
        s.lineTo(-5, 0.9);
        s.lineTo(-5.3, 0);
        s.closePath();
        const g = new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false });
        g.rotateX(Math.PI / 2);
        g.translate(0, 0.9, 0);
        return g;
    }, []);
    return (
        <group position={pos} rotation={[0, rotY, 0]}>
            <mesh geometry={skrog}>
                <meshStandardMaterial color="#8a939d" flatShading />
            </mesh>
            <mesh position={[-0.6, 1.5, 0]}>
                <boxGeometry args={[3.2, 1.0, 1.2]} />
                <meshStandardMaterial color="#9aa3ad" />
            </mesh>
            <mesh position={[-0.2, 2.6, 0]}>
                <cylinderGeometry args={[0.08, 0.12, 2.4]} />
                <meshStandardMaterial color="#5b6470" />
            </mesh>
            {[2.6, -3.4].map((x, i) => (
                <group key={i} position={[x, 1.25, 0]} rotation={[0, i === 0 ? 0 : Math.PI, 0]}>
                    <mesh>
                        <cylinderGeometry args={[0.55, 0.6, 0.45, 16]} />
                        <meshStandardMaterial color="#7b848e" />
                    </mesh>
                    <mesh position={[1.0, 0.05, 0]}>
                        <boxGeometry args={[1.6, 0.14, 0.42]} />
                        <meshStandardMaterial color="#4b5563" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

/** Et hangarskip: smalt skrog, en flat flystripe på toppen og en liten «øy» på siden. */
function Hangarskip({
    pos,
    farge,
    fly = 0,
    rotY = 0,
    refFn,
}: {
    pos: V3;
    farge: 'us' | 'jp';
    fly?: number;
    rotY?: number;
    refFn?: (g: THREE.Group | null) => void;
}) {
    const dekk = farge === 'us' ? '#6b7280' : '#a77d4e';
    const skrog = farge === 'us' ? '#8a939d' : '#6f7a72';
    return (
        <group position={pos} rotation={[0, rotY, 0]} ref={refFn}>
            <mesh position={[0, 0.4, 0]}>
                <boxGeometry args={[11, 1.6, 1.9]} />
                <meshStandardMaterial color={skrog} />
            </mesh>
            <mesh position={[0, 1.35, 0]}>
                <boxGeometry args={[13, 0.22, 2.6]} />
                <meshStandardMaterial color={dekk} />
            </mesh>
            <mesh position={[0, 1.47, 0]}>
                <boxGeometry args={[12, 0.03, 0.12]} />
                <meshBasicMaterial color="#f8fafc" />
            </mesh>
            {farge === 'jp' && (
                <mesh position={[4.6, 1.48, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.7, 24]} />
                    <meshBasicMaterial color="#dc2626" />
                </mesh>
            )}
            <mesh position={[1.2, 2.2, 1.0]}>
                <boxGeometry args={[1.4, 1.5, 0.5]} />
                <meshStandardMaterial color={skrog} />
            </mesh>
            <mesh position={[1.2, 3.4, 1.0]}>
                <cylinderGeometry args={[0.06, 0.08, 1.2]} />
                <meshStandardMaterial color="#4b5563" />
            </mesh>
            {fly > 0 && <DekkFly antall={fly} farge={farge === 'us' ? '#334155' : '#3f5f3a'} />}
        </group>
    );
}

/** Små fly parkert bakerst på dekket. */
function DekkFly({ antall, farge }: { antall: number; farge: string }) {
    return (
        <group>
            {Array.from({ length: antall }, (_, i) => {
                const rad = Math.floor(i / 2);
                const side = i % 2 === 0 ? -0.6 : 0.6;
                return (
                    <group key={i} position={[-5.2 + rad * 1.3, 1.62, side]} rotation={[0, 0, 0]}>
                        <FlyForm farge={farge} s={0.5} />
                    </group>
                );
            })}
        </group>
    );
}

/** Ett fly: kropp og vinger. Nesen peker langs +x. */
function FlyForm({ farge, s = 1 }: { farge: string; s?: number }) {
    return (
        <group scale={s}>
            <mesh>
                <boxGeometry args={[1.8, 0.3, 0.3]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0.15, 0, 0]}>
                <boxGeometry args={[0.45, 0.08, 2.2]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[-0.8, 0.15, 0]}>
                <boxGeometry args={[0.3, 0.06, 0.8]} />
                <meshStandardMaterial color={farge} />
            </mesh>
        </group>
    );
}

/** Mange fly som instanser (to tegnekall), styrt av en funksjon for posisjon per fly. */
function Flokk({
    antall,
    farge,
    plass,
    s = 1,
}: {
    antall: number;
    farge: string;
    /** Skriver posisjon og retning for fly i; returnerer false for å skjule det. */
    plass: (i: number, p: THREE.Vector3, retning: THREE.Vector3) => boolean;
    s?: number;
}) {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const vinge = useRef<THREE.InstancedMesh>(null);
    const o = useMemo(() => new THREE.Object3D(), []);
    const p = useMemo(() => new THREE.Vector3(), []);
    const r = useMemo(() => new THREE.Vector3(), []);
    useFrame(() => {
        const k = kropp.current;
        const w = vinge.current;
        if (!k || !w) return;
        for (let i = 0; i < antall; i++) {
            const synlig = plass(i, p, r);
            o.position.copy(p);
            o.scale.setScalar(synlig ? s : 0.0001);
            o.lookAt(p.x + r.x, p.y + r.y, p.z + r.z);
            o.rotateY(-Math.PI / 2);
            o.updateMatrix();
            k.setMatrixAt(i, o.matrix);
            w.setMatrixAt(i, o.matrix);
        }
        k.instanceMatrix.needsUpdate = true;
        w.instanceMatrix.needsUpdate = true;
    });
    return (
        <group>
            <instancedMesh ref={kropp} args={[undefined, undefined, antall]} frustumCulled={false}>
                <boxGeometry args={[1.8, 0.3, 0.3]} />
                <meshStandardMaterial color={farge} />
            </instancedMesh>
            <instancedMesh ref={vinge} args={[undefined, undefined, antall]} frustumCulled={false}>
                <boxGeometry args={[0.45, 0.08, 2.2]} />
                <meshStandardMaterial color={farge} />
            </instancedMesh>
        </group>
    );
}

const ROYK_PER_KILDE = 14;

/** Røyksøyler som stiger fra skip. */
function Royk({
    kilder,
    hoyde = 1.4,
    synk,
}: {
    kilder: V3[];
    hoyde?: number;
    synk?: (i: number) => number;
}) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const o = useMemo(() => new THREE.Object3D(), []);
    const tid = useRef(0);
    const n = kilder.length * ROYK_PER_KILDE;
    useFrame((_, dt) => {
        const m = ref.current;
        if (!m) return;
        tid.current += Math.min(dt, 0.05);
        for (let i = 0; i < n; i++) {
            const kilde = Math.floor(i / ROYK_PER_KILDE);
            const j = i % ROYK_PER_KILDE;
            const alder = ((tid.current * 0.6 + j / ROYK_PER_KILDE) % 1) * 10;
            const [x, y, z] = kilder[kilde];
            const ned = synk ? synk(kilde) : 0;
            o.position.set(
                x - alder * 0.7,
                y + hoyde + alder * 0.9 - ned,
                z + Math.sin(j * 3.1) * 0.3
            );
            o.scale.setScalar(0.35 + alder * 0.14);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial
                color="#3f3f46"
                transparent
                opacity={0.5}
                depthWrite={false}
                roughness={1}
            />
        </instancedMesh>
    );
}

/* ------------------------------------------------------------------ angrepet */

const ANGREP_FLY = 30;

function Angrep({ beat, tid }: { beat: number; tid: React.RefObject<number> }) {
    const plass = (i: number, p: THREE.Vector3, r: THREE.Vector3) => {
        if (beat < 2) return false;
        const t = tid.current ?? 0;
        const rad = Math.floor(i / 6);
        const kol = i % 6;
        if (beat === 2) {
            // Flere og flere fly dukker opp over åsene og kommer nærmere.
            if (i >= 3 + t * 5) return false;
            const fram = Math.min(t, 8) * 3;
            p.set(-60 + kol * 4 + fram, 26 + rad * 2.5 - fram * 0.1, -90 + rad * 5 + fram * 1.8);
            r.set(0.5, -0.05, 1);
            return true;
        }
        // Beat 3: flyene går rett mot slagskipene og stopper over havna.
        const k = Math.min(1, t / 5);
        const malX = -18 + kol * 7;
        p.set(
            THREE.MathUtils.lerp(-40 + kol * 4, malX, k),
            THREE.MathUtils.lerp(24 + rad * 2.5, 7 + rad * 1.6, k),
            THREE.MathUtils.lerp(-60 + rad * 5, -8 + rad * 3, k)
        );
        r.set(malX - (-40 + kol * 4), -14, 52);
        return true;
    };
    return <Flokk antall={ANGREP_FLY} farge="#3f5f3a" plass={plass} s={1.1} />;
}

/* ------------------------------------------------------------------ Midway */

function Midway({ beat, tid }: { beat: number; tid: React.RefObject<number> }) {
    const jp = useRef<(THREE.Group | null)[]>([]);
    const us = useRef<(THREE.Group | null)[]>([]);
    const synk = useRef([0, 0, 0, 0]);
    useFrame((_, rawDt) => {
        const dt = Math.min(rawDt, 0.05);
        const t = tid.current ?? 0;
        // Beat 4: de amerikanske hangarskipene går vestover, til angrep.
        const fram = beat >= 4 ? Math.min(1, t / 8) : 0;
        MIDWAY_US.forEach((p, i) => {
            const g = us.current[i];
            if (g) g.position.set(p[0] - fram * 30, 0, p[2] - fram * 18);
        });
        JP_HANGAR.forEach((p, i) => {
            const g = jp.current[i];
            if (!g) return;
            // Beat 3: skipene krenger og synker. Beat 4: de er borte.
            const mal = beat === 3 ? Math.min(1, 0.35 + t * 0.07) : beat >= 4 ? 3 : 0;
            synk.current[i] = beat >= 4 ? 3 : damp(synk.current[i], mal, 2, dt);
            const s = synk.current[i];
            g.position.set(p[0], -s * 1.3, p[2]);
            g.rotation.set(s * 0.18 * (i % 2 ? 1 : -1), -0.67, s * 0.08);
            g.visible = beat >= 2 && s < 2.5;
        });
    });
    const usFly = (i: number, p: THREE.Vector3, r: THREE.Vector3) => {
        const t = tid.current ?? 0;
        if (beat === 1) {
            // Flyene letter ett og ett fra hangarskipet og forsvinner bortenfor horisonten.
            const start = i * 0.8;
            const a = t - start;
            if (a < 0) return false;
            const [x, , z] = MIDWAY_US[0];
            p.set(x - 2 - a * 7, 2 + Math.min(a, 4) * 1.8, z - a * 4.5);
            r.set(-7, 0.4, -4.5);
            return i < 10;
        }
        if (beat === 3) {
            const vinkel = (i / 10) * Math.PI * 2 + t * 0.25;
            p.set(-48 + Math.cos(vinkel) * 22, 14 + (i % 3) * 1.5, -62 + Math.sin(vinkel) * 22);
            r.set(-Math.sin(vinkel), 0, Math.cos(vinkel));
            return i < 10;
        }
        return false;
    };
    return (
        <group>
            <Slagskip pos={[-40, 0, 40]} rotY={0.4} />
            {/* Midway: et lite atoll med flystripe */}
            <mesh position={[0, -0.25, -20]} scale={[9, 1, 6]}>
                <cylinderGeometry args={[1, 1.1, 0.5, 32]} />
                <meshStandardMaterial color="#e9dcb5" />
            </mesh>
            <mesh position={[0, 0.02, -20]} rotation={[0, 0.4, 0]}>
                <boxGeometry args={[12, 0.05, 1.3]} />
                <meshStandardMaterial color="#6b7280" />
            </mesh>
            <mesh position={[3, 0.3, -24]} scale={[3, 0.6, 1.8]}>
                <sphereGeometry args={[1, 16, 8]} />
                <meshStandardMaterial color="#6f9a5a" />
            </mesh>
            {JP_HANGAR.map((p, i) => (
                <Hangarskip
                    key={i}
                    pos={p}
                    farge="jp"
                    fly={4}
                    rotY={-0.67}
                    refFn={(g) => {
                        jp.current[i] = g;
                    }}
                />
            ))}
            {beat === 3 && (
                <Royk kilder={JP_HANGAR} hoyde={1.2} synk={(i) => synk.current[i] * 1.3} />
            )}
            {MIDWAY_US.map((p, i) => (
                <Hangarskip
                    key={i}
                    pos={p}
                    farge="us"
                    fly={i === 0 ? 6 : 4}
                    rotY={2.57}
                    refFn={(g) => {
                        us.current[i] = g;
                    }}
                />
            ))}
            <Flokk antall={10} farge="#334155" plass={usFly} s={1.0} />
        </group>
    );
}

/* ------------------------------------------------------------------ Okinawa */

/** Flåten ved Okinawa: krigsskip og et hangarskip, øya bak. */
const OKI_SKIP: V3[] = [
    [-14, 0, 4],
    [-2, 0, -4],
    [10, 0, 6],
    [20, 0, -6],
    [-22, 0, -10],
];

function Okinawa({ beat, tid }: { beat: number; tid: React.RefObject<number> }) {
    const fly = (i: number, p: THREE.Vector3, r: THREE.Vector3) => {
        if (beat !== 1 || i > 0) return false;
        // Ett fly på vei ned mot et skip. Det stopper langt over skipet: filmen viser aldri treffet.
        const k = Math.min(0.55, (tid.current ?? 0) / 8);
        p.set(
            THREE.MathUtils.lerp(-50, -2, k),
            THREE.MathUtils.lerp(26, 2, k),
            THREE.MathUtils.lerp(-60, -4, k)
        );
        r.set(48, -24, 56);
        return true;
    };
    return (
        <group>
            <mesh position={[-10, 0, -70]} scale={[60, 9, 22]}>
                <sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#6f9a5a" />
            </mesh>
            {/* Langt borte i nord: Japans hovedøyer */}
            {beat >= 3 && (
                <mesh position={[-10, 0, -260]} scale={[150, 12, 20]}>
                    <sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#7f9a86" />
                </mesh>
            )}
            {OKI_SKIP.map((p, i) => (
                <Slagskip key={i} pos={p} rotY={0.3 + i * 0.2} />
            ))}
            <Hangarskip pos={[2, 0, 18]} farge="us" fly={4} rotY={0.2} />
            {beat >= 2 && <Royk kilder={[OKI_SKIP[1], OKI_SKIP[3], OKI_SKIP[4]]} hoyde={1.3} />}
            <Flokk antall={1} farge="#3f5f3a" plass={fly} s={2.6} />
        </group>
    );
}
