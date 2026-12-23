import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, frø, myk, useKamera, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Jerusalem en morgen, i 3D. Byen er flate tak og smale gater. Huset i midten er åpent
 * foran i «morgen», så vi ser vennene som sitter samlet, vinden rundt huset og tungene av ild.
 * «folk»: folkemengden stimler sammen i gata foran huset, og hver får sin egen farge (sitt
 * eget morsmål). «peter»: Peter står fram med de elleve andre, og mengden vokser.
 * Alt som skjer i fortellingen, merkes «Teksten:» i lappen øverst (guiden §2, avsender).
 */

type Modus = 'morgen' | 'folk' | 'peter';

/** Det én figur skal gjøre akkurat nå. */
interface Plass {
    x: number;
    z: number;
    y: number;
    skala: number;
    retning: number;
    kropp: THREE.Color;
    boble: THREE.Color | null;
    flamme: boolean;
    synlig: boolean;
}

type Hent = (i: number, beat: number, t: number, ut: Plass) => void;

const KAPPER = [
    '#8b6b4a',
    '#6b4f3a',
    '#a08060',
    '#556b5a',
    '#7a5c74',
    '#9c7b54',
    '#5f6f86',
    '#b08a5e',
];
const SPRAK = [
    '#dc2626',
    '#2563eb',
    '#16a34a',
    '#d97706',
    '#9333ea',
    '#0891b2',
    '#db2777',
    '#65a30d',
];
const KAPPE_FARGER = KAPPER.map((k) => new THREE.Color(k));
const SPRAK_FARGER = SPRAK.map((k) => new THREE.Color(k));
const GRA = new THREE.Color('#9ca3af');
const PETER = new THREE.Color('#b91c1c');
const HUD = new THREE.Color('#c99a6e');

const TMP = new THREE.Object3D();

/** Kropp, hode, en fargeboble over hodet og en flamme. Alt som instanser. */
function Figurer({
    antall,
    hent,
    beat,
    playing,
}: {
    antall: number;
    hent: Hent;
    beat: number;
    playing: boolean;
}) {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const boble = useRef<THREE.InstancedMesh>(null);
    const flamme = useRef<THREE.InstancedMesh>(null);
    const tid = useRef(0);
    const forrige = useRef(-1);
    const total = useRef(0);
    const plass = useRef<Plass>({
        x: 0,
        y: 0,
        z: 0,
        skala: 1,
        retning: 0,
        kropp: new THREE.Color(),
        boble: null,
        flamme: false,
        synlig: true,
    });
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        total.current += dt;
        const k = kropp.current;
        const h = hode.current;
        const b = boble.current;
        const f = flamme.current;
        if (!k || !h || !b || !f) return;
        const p = plass.current;
        for (let i = 0; i < antall; i++) {
            p.boble = null;
            p.flamme = false;
            p.synlig = true;
            p.skala = 1;
            p.y = 0;
            p.retning = 0;
            hent(i, beat, tid.current, p);
            const s = p.synlig ? p.skala : 0;
            TMP.rotation.set(0, p.retning, 0);
            TMP.position.set(p.x, p.y + 0.55 * s, p.z);
            TMP.scale.setScalar(s);
            TMP.updateMatrix();
            k.setMatrixAt(i, TMP.matrix);
            k.setColorAt(i, p.kropp);
            TMP.position.set(p.x, p.y + 1.32 * s, p.z);
            TMP.updateMatrix();
            h.setMatrixAt(i, TMP.matrix);
            const bob = Math.sin(total.current * 2.2 + i) * 0.08;
            TMP.position.set(p.x, p.y + (2.05 + bob) * s, p.z);
            TMP.scale.setScalar(p.boble && p.synlig ? s : 0);
            TMP.updateMatrix();
            b.setMatrixAt(i, TMP.matrix);
            if (p.boble) b.setColorAt(i, p.boble);
            const flimmer = 1 + Math.sin(total.current * 11 + i * 1.7) * 0.15;
            TMP.position.set(p.x, p.y + 1.88 * s, p.z);
            TMP.scale.set(s * flimmer, s * flimmer * 1.2, s * flimmer);
            if (!p.flamme || !p.synlig) TMP.scale.setScalar(0);
            TMP.updateMatrix();
            f.setMatrixAt(i, TMP.matrix);
        }
        k.instanceMatrix.needsUpdate = true;
        h.instanceMatrix.needsUpdate = true;
        b.instanceMatrix.needsUpdate = true;
        f.instanceMatrix.needsUpdate = true;
        if (k.instanceColor) k.instanceColor.needsUpdate = true;
        if (b.instanceColor) b.instanceColor.needsUpdate = true;
    });
    return (
        <>
            <instancedMesh ref={kropp} args={[undefined, undefined, antall]} frustumCulled={false}>
                <cylinderGeometry args={[0.22, 0.4, 1.1, 12]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh ref={hode} args={[undefined, undefined, antall]} frustumCulled={false}>
                <sphereGeometry args={[0.26, 24, 16]} />
                <meshStandardMaterial color={HUD} />
            </instancedMesh>
            <instancedMesh ref={boble} args={[undefined, undefined, antall]} frustumCulled={false}>
                <sphereGeometry args={[0.2, 16, 12]} />
                <meshBasicMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh ref={flamme} args={[undefined, undefined, antall]} frustumCulled={false}>
                <coneGeometry args={[0.13, 0.42, 10]} />
                <meshStandardMaterial color="#fb923c" emissive="#ea580c" emissiveIntensity={1.6} />
            </instancedMesh>
        </>
    );
}

/** Byen rundt: lave hus med flate tak, fargen til lys sandstein. */
function By() {
    const ref = useRef<THREE.InstancedMesh>(null);
    const hus = useMemo(() => {
        const liste: { x: number; z: number; b: number; h: number; d: number; f: number }[] = [];
        let n = 0;
        for (let gx = -42; gx <= 42; gx += 7) {
            for (let gz = -42; gz <= 56; gz += 7) {
                n++;
                // Gata og plassen foran huset holdes fri.
                if (Math.abs(gx) < 10 && gz > -8 && gz < 48) continue;
                liste.push({
                    x: gx + (frø(n) - 0.5) * 1.5,
                    z: gz + (frø(n + 50) - 0.5) * 1.5,
                    b: 4 + frø(n + 100) * 2,
                    h: 2 + frø(n + 200) * 3.5,
                    d: 4 + frø(n + 300) * 2,
                    f: frø(n + 400),
                });
            }
        }
        return liste;
    }, []);
    useFrame(() => {
        const m = ref.current;
        if (!m || m.userData.ferdig) return;
        const farge = new THREE.Color();
        hus.forEach((h, i) => {
            TMP.position.set(h.x, h.h / 2, h.z);
            TMP.rotation.set(0, 0, 0);
            TMP.scale.set(h.b, h.h, h.d);
            TMP.updateMatrix();
            m.setMatrixAt(i, TMP.matrix);
            farge.setHSL(0.09 + h.f * 0.03, 0.35, 0.72 + h.f * 0.1);
            m.setColorAt(i, farge);
        });
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.userData.ferdig = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, hus.length]} frustumCulled={false}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#ffffff" flatShading />
        </instancedMesh>
    );
}

/** Huset der vennene sitter. Åpent foran i «morgen», med dør og trapp ellers. */
function Huset({ apen }: { apen: boolean }) {
    const vegg = '#e8d5b0';
    return (
        <group>
            <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[10, 0.2, 7]} />
                <meshStandardMaterial color="#b9a27c" />
            </mesh>
            <mesh position={[0, 2.1, -3.4]}>
                <boxGeometry args={[10, 4.2, 0.3]} />
                <meshStandardMaterial color={vegg} flatShading />
            </mesh>
            <mesh position={[-4.9, 2.1, 0]}>
                <boxGeometry args={[0.3, 4.2, 7]} />
                <meshStandardMaterial color={vegg} flatShading />
            </mesh>
            <mesh position={[4.9, 2.1, 0]}>
                <boxGeometry args={[0.3, 4.2, 7]} />
                <meshStandardMaterial color={vegg} flatShading />
            </mesh>
            <mesh position={[0, 4.3, 0]}>
                <boxGeometry args={[10.4, 0.3, 7.4]} />
                <meshStandardMaterial color="#d6c09a" flatShading />
            </mesh>
            {/* Et lite vindu i bakveggen med morgenlys */}
            <mesh position={[2.6, 2.6, -3.23]}>
                <boxGeometry args={[1.2, 1, 0.05]} />
                <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={0.9} />
            </mesh>
            {!apen && (
                <>
                    <mesh position={[-3.1, 2.1, 3.4]}>
                        <boxGeometry args={[3.8, 4.2, 0.3]} />
                        <meshStandardMaterial color={vegg} flatShading />
                    </mesh>
                    <mesh position={[3.1, 2.1, 3.4]}>
                        <boxGeometry args={[3.8, 4.2, 0.3]} />
                        <meshStandardMaterial color={vegg} flatShading />
                    </mesh>
                    <mesh position={[0, 3.55, 3.4]}>
                        <boxGeometry args={[2.4, 1.3, 0.3]} />
                        <meshStandardMaterial color={vegg} flatShading />
                    </mesh>
                    <mesh position={[0, 1.45, 3.3]}>
                        <boxGeometry args={[2.4, 2.9, 0.1]} />
                        <meshStandardMaterial color="#3f2a1a" />
                    </mesh>
                    {/* Trappa foran huset */}
                    <mesh position={[0, 0.3, 4.6]}>
                        <boxGeometry args={[12, 0.6, 2.2]} />
                        <meshStandardMaterial color="#cbb48c" flatShading />
                    </mesh>
                </>
            )}
        </group>
    );
}

const STRIPER = 110;
const VIND = Array.from({ length: STRIPER }, (_, i) => ({
    r: 2.5 + frø(i + 700) * 5.5,
    y: 0.6 + frø(i + 800) * 4.5,
    a: frø(i + 900) * Math.PI * 2,
    fart: 1.4 + frø(i + 1000) * 1.2,
}));

/** Vinden: lyse striper som går rundt huset. */
function Vind({ på, playing }: { på: boolean; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const styrke = useRef(0);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        const m = ref.current;
        if (!m) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        tid.current += dt;
        styrke.current = på ? Math.min(1, styrke.current + dt * 0.8) : 0;
        for (let i = 0; i < STRIPER; i++) {
            const s = VIND[i];
            const a = s.a + tid.current * s.fart;
            TMP.position.set(Math.cos(a) * s.r, s.y, Math.sin(a) * s.r * 0.75);
            TMP.rotation.set(0, -a, 0);
            const synlig = i / STRIPER < styrke.current ? 1 : 0;
            TMP.scale.set(synlig * 0.05, synlig * 0.05, synlig * 1.4);
            TMP.updateMatrix();
            m.setMatrixAt(i, TMP.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, STRIPER]} frustumCulled={false}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
        </instancedMesh>
    );
}

/* ---------- Plassene til figurene ---------- */

const INNE = 14;
function inne(i: number, beat: number, _t: number, ut: Plass) {
    const a = Math.PI * (0.08 + (0.84 * i) / (INNE - 1));
    ut.x = -Math.cos(a) * 3.7;
    ut.z = -Math.sin(a) * 2.1 + 0.4;
    ut.retning = Math.atan2(-ut.x, -ut.z + 1.2);
    ut.skala = 0.9;
    ut.kropp.copy(KAPPE_FARGER[i % KAPPE_FARGER.length]);
    ut.flamme = beat >= 3;
    ut.boble = beat >= 4 ? SPRAK_FARGER[i % SPRAK_FARGER.length] : null;
}

/** De tolv på trappa: Peter i midten, de elleve andre ved siden av. */
function apostel(i: number, beat: number, t: number, ut: Plass, modus: Modus) {
    const peterFram = modus === 'peter';
    const side = i === 0 ? 0 : i <= 6 ? -(i * 0.9 + 0.6) : (i - 6) * 0.9 + 0.6;
    ut.x = side;
    ut.z = i === 0 && peterFram ? 5.3 : 4.3;
    ut.y = 0.6;
    ut.kropp.copy(i === 0 && peterFram ? PETER : KAPPE_FARGER[(i + 3) % KAPPE_FARGER.length]);
    ut.skala = i === 0 && peterFram ? 1.15 : 0.95;
    ut.boble = modus === 'folk' && beat >= 2 ? SPRAK_FARGER[i % SPRAK_FARGER.length] : null;
    if (i === 0 && peterFram && beat >= 1) ut.y = 0.6 + Math.abs(Math.sin(t * 1.5)) * 0.04;
}

const FOLK = 70;
const FOLK_DATA = Array.from({ length: FOLK }, (_, i) => {
    const narr = i < 6;
    return {
        mal: narr
            ? { x: 6.2 + frø(i + 30) * 2.2, z: 9 + frø(i + 40) * 3 }
            : { x: (frø(i + 60) - 0.5) * 13, z: 7.2 + frø(i + 70) * 9 },
        start: { x: (frø(i + 80) - 0.5) * 18, z: 28 + frø(i + 90) * 18 },
        narr,
    };
});

function folk(i: number, beat: number, t: number, ut: Plass, modus: Modus) {
    const d = FOLK_DATA[i];
    const k = modus === 'folk' && beat === 0 ? myk((t - i * 0.03) / 4.5) : 1;
    ut.x = d.start.x + (d.mal.x - d.start.x) * k;
    ut.z = d.start.z + (d.mal.z - d.start.z) * k;
    ut.retning = Math.PI + Math.atan2(ut.x, ut.z - 4.5);
    const narrNa = modus === 'folk' && beat >= 3 && d.narr;
    ut.kropp.copy(narrNa ? GRA : KAPPE_FARGER[(i * 5) % KAPPE_FARGER.length]);
    if (narrNa) ut.retning += Math.PI;
    if (modus === 'folk' && beat >= 1 && !narrNa)
        ut.boble = SPRAK_FARGER[(i * 3) % SPRAK_FARGER.length];
}

const MENGDE = 520;
const MENGDE_DATA = Array.from({ length: MENGDE }, (_, i) => ({
    x: (frø(i + 2000) - 0.5) * 17,
    z: 7 + frø(i + 3000) * 38,
    f: Math.floor(frø(i + 4000) * KAPPE_FARGER.length),
}));

function mengde(i: number, beat: number, t: number, ut: Plass) {
    const d = MENGDE_DATA[i];
    ut.x = d.x;
    ut.z = d.z;
    ut.skala = 0.85;
    ut.retning = Math.PI + Math.atan2(d.x, d.z - 4.5);
    ut.kropp.copy(KAPPE_FARGER[d.f]);
    // Mengden fyller gata bakfra og fram, fra nærmest huset og utover.
    ut.synlig = beat >= 3 && (d.z - 7) / 38 < myk(t / 3.5);
}

/* ---------- Kameraet ---------- */

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'morgen') {
            switch (beat) {
                case 0:
                    return { pos: v(30 - rolig(t) * 0.6, 18, 42), se: v(0, 2, 2) };
                case 1:
                    return { pos: v(0.5, 3.2, 12.5 - rolig(t) * 0.1), se: v(0, 1.4, -0.6) };
                case 2:
                    return { pos: v(10 + rolig(t) * 0.2, 7, 17), se: v(0, 2, 0) };
                case 3:
                    return { pos: v(0, 3.0, 9.5), se: v(0, 1.6, -0.6) };
                default:
                    return { pos: v(-4, 3.3, 10.5), se: v(0, 1.8, -0.4) };
            }
        }
        if (modus === 'folk') {
            switch (beat) {
                case 0:
                    return { pos: v(0, 16, 44), se: v(0, 1, 12) };
                case 1:
                    return { pos: v(9, 6, 22), se: v(0, 1.6, 9) };
                case 2:
                    return { pos: v(0, 6.5, 19), se: v(0, 2.2, 4) };
                default:
                    return { pos: v(8, 7, 27), se: v(5, 1.5, 10) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(0, 6, 20), se: v(0, 2.2, 4.5) };
            case 1:
                return { pos: v(-5, 4.2, 12), se: v(0, 2.4, 5) };
            case 2:
                return { pos: v(4.5, 4, 11.5), se: v(0, 2.4, 5) };
            default:
                return { pos: v(0, 28 + rolig(t) * 0.4, 62), se: v(0, 0, 16) };
        }
    };
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const mål = useMemo(() => kameraFor(modus), [modus]);
    useKamera(mål, beat, playing);
    const ild = useRef<THREE.PointLight>(null);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (ild.current) {
            const mal = modus === 'morgen' && beat >= 3 ? 9 : 0;
            ild.current.intensity = damp(ild.current.intensity, mal, 2, dt);
        }
    });
    const hent = {
        apostler: (i: number, b: number, t: number, ut: Plass) => apostel(i, b, t, ut, modus),
        folk: (i: number, b: number, t: number, ut: Plass) => folk(i, b, t, ut, modus),
    };
    const solHoy = modus === 'peter';
    return (
        <>
            <color attach="background" args={[solHoy ? '#cfe3f3' : '#f6dcb6']} />
            <fog attach="fog" args={[solHoy ? '#cfe3f3' : '#f6dcb6', 70, 190]} />
            <ambientLight intensity={0.75} />
            <hemisphereLight args={['#fff4e0', '#8a7350', 0.7]} />
            <directionalLight
                position={solHoy ? [-20, 40, 25] : [-40, 12, 20]}
                intensity={1.2}
                color={solHoy ? '#fffaf0' : '#ffd29a'}
            />
            <mesh position={solHoy ? [-60, 70, -120] : [-90, 14, -120]}>
                <sphereGeometry args={[8, 24, 16]} />
                <meshBasicMaterial color={solHoy ? '#fff7d6' : '#ffc46b'} />
            </mesh>
            <pointLight
                ref={ild}
                position={[0, 2.6, -0.2]}
                color="#ff8a3d"
                intensity={0}
                distance={10}
                decay={1.4}
            />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[320, 320]} />
                <meshStandardMaterial color="#d8c39c" />
            </mesh>
            <By />
            <Huset apen={modus === 'morgen'} />
            <Vind
                på={(modus === 'morgen' && beat >= 2) || (modus === 'folk' && beat === 0)}
                playing={playing}
            />
            {modus === 'morgen' && (
                <Figurer antall={INNE} hent={inne} beat={beat} playing={playing} />
            )}
            {modus !== 'morgen' && (
                <>
                    <Figurer antall={12} hent={hent.apostler} beat={beat} playing={playing} />
                    <Figurer antall={FOLK} hent={hent.folk} beat={beat} playing={playing} />
                </>
            )}
            {modus === 'peter' && (
                <Figurer antall={MENGDE} hent={mengde} beat={beat} playing={playing} />
            )}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    morgen: [
        'Jerusalem, tidlig morgen',
        'Venner og etterfølgere av Jesus',
        'Teksten: en lyd som en kraftig vind',
        'Teksten: tunger som av ild',
        'Teksten: de taler på andre språk',
    ],
    folk: [
        'Teksten: en stor folkemengde',
        'Teksten: hver hørte sitt eget morsmål',
        'Tungetale: å snakke språk man ikke forstår',
        'Teksten: noen sa de var fulle av søt vin',
    ],
    peter: [
        'Teksten: Peter og de elleve andre',
        'Den tredje time: rundt klokka ni',
        'Peter: Profeten Joel varslet dette',
        'Teksten: omkring 3000 ble lagt til',
    ],
};

export function PinseHuset({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'morgen';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = LAPPER[modus];
    const lapp = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 400, position: [30, 18, 42] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-x-0 flex justify-center" style={{ top: '6%' }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={lapp}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-2.5 rounded-2xl bg-white/90 text-slate-900 font-black text-2xl md:text-4xl shadow-xl whitespace-nowrap"
                    >
                        {lapp}
                    </motion.div>
                </AnimatePresence>
            </div>
            {modus === 'peter' && beat === 1 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                    className="absolute rounded-full bg-white shadow-xl"
                    style={{ bottom: '8%', right: '5%', width: 170, height: 170 }}
                >
                    <svg viewBox="-100 -100 200 200" width={170} height={170}>
                        <circle r={90} fill="#ffffff" stroke="#0f172a" strokeWidth={6} />
                        {Array.from({ length: 12 }, (_, i) => {
                            const a = (i / 12) * Math.PI * 2;
                            return (
                                <line
                                    key={i}
                                    x1={Math.sin(a) * 72}
                                    y1={-Math.cos(a) * 72}
                                    x2={Math.sin(a) * 84}
                                    y2={-Math.cos(a) * 84}
                                    stroke="#0f172a"
                                    strokeWidth={i % 3 === 0 ? 7 : 3}
                                />
                            );
                        })}
                        <line
                            x1={0}
                            y1={0}
                            x2={-48}
                            y2={0}
                            stroke="#0f172a"
                            strokeWidth={9}
                            strokeLinecap="round"
                        />
                        <line
                            x1={0}
                            y1={0}
                            x2={0}
                            y2={-68}
                            stroke="#0f172a"
                            strokeWidth={6}
                            strokeLinecap="round"
                        />
                        <circle r={8} fill="#b91c1c" />
                    </svg>
                </motion.div>
            )}
            {modus === 'peter' && beat === 2 && (
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="absolute px-6 py-4 rounded-2xl bg-white/95 shadow-xl text-slate-900"
                    style={{ bottom: '8%', right: '5%', width: 360 }}
                >
                    <div className="font-black text-2xl text-red-700">Peter forteller om</div>
                    <div className="font-black text-3xl mt-1">Jesu død og oppstandelse</div>
                </motion.div>
            )}
            {modus === 'morgen' && beat === 4 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="absolute flex gap-2 px-4 py-2 rounded-2xl bg-white/90 shadow-xl"
                    style={{ bottom: '7%', left: '5%' }}
                >
                    {SPRAK.map((f) => (
                        <span
                            key={f}
                            className="inline-block rounded-full"
                            style={{ width: 22, height: 22, background: f }}
                        />
                    ))}
                    <span className="ml-2 font-black text-2xl text-slate-900">= ulike språk</span>
                </motion.div>
            )}
        </div>
    );
}
