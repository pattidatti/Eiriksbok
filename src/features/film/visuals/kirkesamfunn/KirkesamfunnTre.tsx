import { useMemo, useRef, type MutableRefObject, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { damp, useKamera, v, FARGE } from './felles';

/**
 * Kirketreet i 3D: én stamme, et rødt knutepunkt i 1054 (øst og vest) og et i 1517 (vesten
 * deles i tre). Samme bilde som treet i artikkelen (ToStoreBrudd): de protestantiske greinene
 * får små kvister uten navn, for artikkelen sier ikke hvilken kvist som kom fra hvilken.
 *
 * Moduser:
 * - «brudd»: hele treet, så de to bruddene.
 * - «reformasjon»: vesten deles i tre, østgreina vokser videre for seg selv.
 * - «okumenikk»: greinene lyser, en ring rundt hele treet (Jesu bønn om å være ett).
 * - «band»: gyldne bånd mellom greinene (1965, Metodistkirken, Porvoo). Knutepunktene er
 *   fortsatt røde: uenighetene er ikke løst.
 */

type Modus = 'brudd' | 'reformasjon' | 'okumenikk' | 'band';
type Familie = 'stamme' | 'ost' | 'vest' | 'katolsk' | 'luthersk' | 'reformert';

const N1 = v(0, 3.2, 0);
const N2 = v(2.4, 6.0, 0);
const E1 = v(-2.4, 6.4, 0.3);
const E2 = v(-4.4, 10.4, 0.2);
const K1 = v(1.0, 10.9, -0.2);
const L1 = v(5.4, 10.0, 0.5);
const F1 = v(8.4, 7.6, -0.4);

interface Gren {
    fra: THREE.Vector3;
    til: THREE.Vector3;
    r: number;
    familie: Familie;
    /** Greinene som vokser fram i 1517. */
    ny?: boolean;
}

const GRENER: Gren[] = [
    { fra: v(0, -0.2, 0), til: N1, r: 0.55, familie: 'stamme' },
    { fra: N1, til: E1, r: 0.4, familie: 'ost' },
    { fra: E1, til: E2, r: 0.3, familie: 'ost' },
    { fra: N1, til: N2, r: 0.42, familie: 'vest' },
    { fra: N2, til: K1, r: 0.3, familie: 'katolsk', ny: true },
    { fra: N2, til: L1, r: 0.26, familie: 'luthersk', ny: true },
    { fra: N2, til: F1, r: 0.26, familie: 'reformert', ny: true },
    // Små protestantiske kvister uten navn.
    { fra: L1, til: v(6.4, 11.9, 1.0), r: 0.1, familie: 'luthersk', ny: true },
    { fra: L1, til: v(4.4, 11.8, 0.8), r: 0.1, familie: 'luthersk', ny: true },
    { fra: F1, til: v(9.9, 9.0, -0.2), r: 0.1, familie: 'reformert', ny: true },
    { fra: F1, til: v(9.2, 9.9, -1.0), r: 0.1, familie: 'reformert', ny: true },
    { fra: F1, til: v(10.0, 7.4, -0.9), r: 0.1, familie: 'reformert', ny: true },
    // Østgreina har også kvister: mange selvstyrende kirker.
    { fra: E2, til: v(-5.8, 11.6, 0.4), r: 0.1, familie: 'ost' },
    { fra: E2, til: v(-3.6, 12.0, 0.0), r: 0.1, familie: 'ost' },
];

/** Bladkronene i enden av de store greinene. */
const KRONER: { p: THREE.Vector3; r: number; familie: Familie; ny?: boolean }[] = [
    { p: E2, r: 1.1, familie: 'ost' },
    { p: K1, r: 1.1, familie: 'katolsk', ny: true },
    { p: L1, r: 0.8, familie: 'luthersk', ny: true },
    { p: F1, r: 0.8, familie: 'reformert', ny: true },
    { p: v(6.4, 11.9, 1.0), r: 0.45, familie: 'luthersk', ny: true },
    { p: v(4.4, 11.8, 0.8), r: 0.45, familie: 'luthersk', ny: true },
    { p: v(9.9, 9.0, -0.2), r: 0.45, familie: 'reformert', ny: true },
    { p: v(9.2, 9.9, -1.0), r: 0.45, familie: 'reformert', ny: true },
    { p: v(10.0, 7.4, -0.9), r: 0.45, familie: 'reformert', ny: true },
    { p: v(-5.8, 11.6, 0.4), r: 0.45, familie: 'ost' },
    { p: v(-3.6, 12.0, 0.0), r: 0.45, familie: 'ost' },
];

const NATUR = '#8b6b4a';
const LOV = '#65a30d';
const GRAA = '#cbd5e1';

/** Hvilken farge en familie har i en gitt modus og beat. */
function fargeFor(modus: Modus, beat: number, f: Familie, krone: boolean): string {
    const natur = krone ? LOV : NATUR;
    if (f === 'stamme') return NATUR;
    if (modus === 'brudd') {
        if (beat <= 1) return natur;
        if (beat === 2) return f === 'ost' ? FARGE.ortodoks : FARGE.katolsk;
    }
    if (modus === 'reformasjon' && beat >= 2 && f !== 'ost') return GRAA;
    if (f === 'ost') return FARGE.ortodoks;
    if (f === 'vest' || f === 'katolsk') return FARGE.katolsk;
    if (f === 'luthersk') return FARGE.luthersk;
    return FARGE.reformert;
}

/** Hvor mye av greina som har vokst fram (0-1). */
function vekst(modus: Modus, beat: number, t: number, ny?: boolean) {
    if (!ny) return 1;
    if (modus === 'reformasjon' && beat === 0) return Math.min(1, Math.max(0.02, (t - 0.4) / 1.6));
    return 1;
}

const OPP = new THREE.Vector3(0, 1, 0);

function GrenMesh({
    g,
    modus,
    beat,
    tid,
}: {
    g: Gren;
    modus: Modus;
    beat: number;
    tid: MutableRefObject<number>;
}) {
    const ref = useRef<THREE.Mesh>(null);
    const mat = useRef<THREE.MeshStandardMaterial>(null);
    const retning = useMemo(() => g.til.clone().sub(g.fra), [g]);
    const lengde = retning.length();
    const q = useMemo(
        () => new THREE.Quaternion().setFromUnitVectors(OPP, retning.clone().normalize()),
        [retning]
    );
    const mal = useMemo(() => new THREE.Color(), []);
    useFrame((_, rawDt) => {
        const m = ref.current;
        if (!m || !mat.current) return;
        const s = vekst(modus, beat, tid.current, g.ny);
        m.scale.set(g.r, lengde * s, g.r);
        m.position.copy(g.fra).addScaledVector(retning, s / 2);
        mal.set(fargeFor(modus, beat, g.familie, false));
        mat.current.color.lerp(mal, 1 - Math.exp(-4 * Math.min(rawDt, 0.05)));
    });
    return (
        <mesh ref={ref} quaternion={q}>
            <cylinderGeometry args={[0.8, 1, 1, 10]} />
            <meshStandardMaterial ref={mat} color={NATUR} roughness={0.85} />
        </mesh>
    );
}

function Krone({
    k,
    modus,
    beat,
    tid,
}: {
    k: (typeof KRONER)[number];
    modus: Modus;
    beat: number;
    tid: MutableRefObject<number>;
}) {
    const ref = useRef<THREE.Mesh>(null);
    const mat = useRef<THREE.MeshStandardMaterial>(null);
    const mal = useMemo(() => new THREE.Color(), []);
    useFrame((_, rawDt) => {
        if (!ref.current || !mat.current) return;
        const s = vekst(modus, beat, tid.current, k.ny);
        ref.current.scale.setScalar(k.r * Math.max(0.01, s));
        mal.set(fargeFor(modus, beat, k.familie, true));
        const dt = Math.min(rawDt, 0.05);
        mat.current.color.lerp(mal, 1 - Math.exp(-4 * dt));
        // Greinene lyser i økumenikk-modusen.
        const lys = modus === 'okumenikk' && beat >= 1 ? 0.35 : modus === 'band' ? 0.15 : 0;
        mat.current.emissiveIntensity = damp(mat.current.emissiveIntensity, lys, 3, dt);
    });
    return (
        <mesh ref={ref} position={k.p}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial
                ref={mat}
                color={LOV}
                emissive="#fbbf24"
                emissiveIntensity={0}
                roughness={0.7}
                flatShading
            />
        </mesh>
    );
}

/** Et rødt knutepunkt der treet deler seg. */
function Knute({ p, modus, beat }: { p: THREE.Vector3; modus: Modus; beat: number }) {
    const ref = useRef<THREE.Mesh>(null);
    const mat = useRef<THREE.MeshStandardMaterial>(null);
    const t = useRef(0);
    const rod = !(modus === 'brudd' && beat === 0);
    useFrame((_, rawDt) => {
        t.current += Math.min(rawDt, 0.05);
        if (!ref.current || !mat.current) return;
        const stor = modus === 'band' && beat === 3;
        const puls = rod ? 1 + 0.12 * Math.sin(t.current * 4) : 1;
        ref.current.scale.setScalar((stor ? 0.75 : 0.5) * puls);
        mat.current.color.set(rod ? FARGE.brudd : '#a8a29e');
        mat.current.emissiveIntensity = rod ? 0.5 : 0;
    });
    return (
        <mesh ref={ref} position={p}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshStandardMaterial ref={mat} color="#a8a29e" emissive={FARGE.brudd} />
        </mesh>
    );
}

/** Et gyldent bånd mellom to greiner, tegnet opp på beaten det hører til. */
function Band({
    fra,
    til,
    synlig,
    hoyde = 2,
}: {
    fra: THREE.Vector3;
    til: THREE.Vector3;
    synlig: boolean;
    hoyde?: number;
}) {
    const geo = useMemo(() => {
        const midt = fra.clone().add(til).multiplyScalar(0.5);
        midt.y += hoyde;
        midt.z += 1.2;
        const kurve = new THREE.QuadraticBezierCurve3(fra, midt, til);
        return new THREE.TubeGeometry(kurve, 48, 0.11, 8, false);
    }, [fra, til, hoyde]);
    const g = useRef(synlig ? 1 : 0);
    const totalt = geo.index ? geo.index.count : 0;
    useFrame((_, rawDt) => {
        const dt = Math.min(rawDt, 0.05);
        g.current = synlig ? Math.min(1, g.current + dt / 1.4) : 0;
        const n = Math.floor((totalt * g.current) / 6) * 6;
        geo.setDrawRange(0, n);
    });
    return (
        <mesh geometry={geo}>
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.6} />
        </mesh>
    );
}

/** Ringen rundt hele treet: bønnen om at disiplene må være ett. */
function Ring({ synlig }: { synlig: boolean }) {
    const ref = useRef<THREE.Mesh>(null);
    const mat = useRef<THREE.MeshStandardMaterial>(null);
    useFrame((_, rawDt) => {
        const dt = Math.min(rawDt, 0.05);
        if (!ref.current || !mat.current) return;
        mat.current.opacity = damp(mat.current.opacity, synlig ? 0.85 : 0, 3, dt);
        ref.current.visible = mat.current.opacity > 0.02;
        ref.current.rotation.z += dt * 0.15;
    });
    return (
        <mesh ref={ref} position={[2.2, 7.2, 0]}>
            <torusGeometry args={[7.6, 0.09, 8, 96]} />
            <meshStandardMaterial
                ref={mat}
                color="#f59e0b"
                emissive="#f59e0b"
                emissiveIntensity={0.7}
                transparent
                opacity={0}
            />
        </mesh>
    );
}

function Merke({ p, children, farge }: { p: THREE.Vector3; children: ReactNode; farge: string }) {
    return (
        <Html position={p} center zIndexRange={[10, 0]}>
            <div
                className="rounded-xl bg-white/95 px-3 py-1 font-black shadow-lg whitespace-nowrap"
                style={{ fontSize: 26, color: farge }}
            >
                {children}
            </div>
        </Html>
    );
}

const VIDT = { pos: v(2.2, 8.0, 23), se: v(2.2, 7.6, 0) };

function kameraFor(modus: Modus, beat: number) {
    if (modus === 'brudd') {
        if (beat === 2) return { pos: v(0, 7.0, 19), se: v(0, 6.4, 0) };
        if (beat === 3) return { pos: v(3.6, 8.6, 19), se: v(3.6, 8.2, 0) };
        return VIDT;
    }
    if (modus === 'reformasjon') {
        if (beat <= 1) return { pos: v(4.2, 8.8, 18), se: v(4.2, 8.4, 0) };
        return { pos: v(-0.6, 8.4, 18), se: v(-0.6, 8.0, 0) };
    }
    if (modus === 'band' && beat === 3) return { pos: v(1.6, 6.4, 18), se: v(1.6, 5.6, 0) };
    if (modus === 'okumenikk' && beat === 2) return { pos: v(2.2, 7.4, 24), se: v(2.2, 6.6, 0) };
    return VIDT;
}

function Merkene({ modus, beat }: { modus: Modus; beat: number }) {
    const m: ReactNode[] = [];
    const navn = (alle: boolean) => {
        if (alle)
            m.push(
                <Merke key="o" p={v(E2.x - 0.2, E2.y - 1.9, E2.z)} farge={FARGE.ortodoks}>
                    Ortodokse
                </Merke>
            );
        m.push(
            <Merke key="k" p={v(K1.x - 0.4, K1.y - 1.9, K1.z + 0.6)} farge={FARGE.katolsk}>
                Katolsk
            </Merke>
        );
        m.push(
            <Merke key="l" p={v(L1.x + 0.4, L1.y + 0.1, L1.z + 1.2)} farge={FARGE.luthersk}>
                Luthersk
            </Merke>
        );
        m.push(
            <Merke key="r" p={v(F1.x + 0.2, F1.y - 1.4, F1.z)} farge={FARGE.reformert}>
                Reformert
            </Merke>
        );
    };
    if (modus === 'brudd') {
        if (beat === 1 || beat === 2 || beat === 4)
            m.push(
                <Merke key="1054" p={v(N1.x - 1.6, N1.y - 0.2, 0)} farge={FARGE.brudd}>
                    1054
                </Merke>
            );
        if (beat === 1 || beat === 3 || beat === 4)
            m.push(
                <Merke key="1517" p={v(N2.x + 1.7, N2.y - 0.5, 0)} farge={FARGE.brudd}>
                    1517
                </Merke>
            );
        if (beat === 2) {
            m.push(
                <Merke key="ost" p={v(E1.x - 1.5, E1.y + 0.6, E1.z)} farge={FARGE.ortodoks}>
                    Øst
                </Merke>
            );
            m.push(
                <Merke key="vest" p={v(N1.x + 2.3, N1.y + 0.8, 0)} farge={FARGE.katolsk}>
                    Vest
                </Merke>
            );
        }
        if (beat === 3) navn(false);
        if (beat === 4)
            m.push(
                <Merke key="st" p={v(0, 1.4, 0.8)} farge={FARGE.dempet}>
                    Én kirke
                </Merke>
            );
    }
    if (modus === 'reformasjon') {
        if (beat <= 1)
            m.push(
                <Merke key="1517" p={v(N2.x - 1.6, N2.y - 0.3, 0)} farge={FARGE.brudd}>
                    1517
                </Merke>
            );
        if (beat === 1) navn(false);
        if (beat === 2)
            m.push(
                <Merke key="o" p={v(E2.x - 0.2, E2.y - 1.9, E2.z)} farge={FARGE.ortodoks}>
                    Ortodokse
                </Merke>
            );
    }
    if (modus === 'okumenikk' && beat <= 1) navn(true);
    if (modus === 'band' && beat === 3) {
        m.push(
            <Merke key="1054" p={v(N1.x - 1.7, N1.y - 0.2, 0)} farge={FARGE.brudd}>
                1054
            </Merke>
        );
        m.push(
            <Merke key="1517" p={v(N2.x + 1.8, N2.y - 0.5, 0)} farge={FARGE.brudd}>
                1517
            </Merke>
        );
    }
    return <>{m}</>;
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const tid = useKamera((b) => kameraFor(modus, b), beat, playing);
    // Båndet øst-katolsk (1965). Avtalene i Norge og Porvoo vises som kort: artikkelen sier ikke
    // hvilken grein metodistene og anglikanerne hører til.
    const band = modus === 'band';
    return (
        <>
            <color attach="background" args={['#eef2f7']} />
            <fog attach="fog" args={['#eef2f7', 30, 70]} />
            <hemisphereLight args={['#ffffff', '#b6a58a', 1.6]} />
            <directionalLight position={[8, 14, 10]} intensity={1.4} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, -0.2, 0]}>
                <circleGeometry args={[10, 48]} />
                <meshStandardMaterial color="#c9d6a3" roughness={1} />
            </mesh>
            {GRENER.map((g, i) => (
                <GrenMesh key={i} g={g} modus={modus} beat={beat} tid={tid} />
            ))}
            {KRONER.map((k, i) => (
                <Krone key={i} k={k} modus={modus} beat={beat} tid={tid} />
            ))}
            <Knute p={N1} modus={modus} beat={beat} />
            <Knute p={N2} modus={modus} beat={beat} />
            <Ring synlig={modus === 'okumenikk' && beat >= 2} />
            {band && (
                <Band
                    fra={v(E2.x + 0.9, E2.y + 0.2, 0.4)}
                    til={v(K1.x - 0.9, K1.y, 0)}
                    synlig
                    hoyde={1.6}
                />
            )}
            <Merkene modus={modus} beat={beat} />
        </>
    );
}

const BRIKKE: Record<Modus, string[]> = {
    brudd: [
        'Kristendommen: mange greiner',
        'To brudd betyr mest',
        '1054: øst og vest',
        '1517: vesten deles igjen',
        'Skisma = et formelt brudd i en kirke',
    ],
    reformasjon: ['Reformasjonen', 'Vesten deles i tre', 'Østkirken: ikke rammet av 1517'],
    okumenikk: [
        'Økumenikk: av gresk oikumene, den bebodde verden',
        'Arbeid for forståelse og samarbeid',
        'Jesu bønn i Johannes 17',
    ],
    band: [
        '1965',
        'Den norske kirke og Metodistkirken',
        'Porvoo-avtalen',
        'Uenighetene er ikke løst',
        'Men de snakker sammen',
    ],
};

function Kort({ children, side }: { children: ReactNode; side: 'venstre' | 'hoyre' }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute px-5 py-3 rounded-2xl bg-white/95 shadow-xl"
            style={{
                bottom: '7%',
                maxWidth: '36%',
                ...(side === 'venstre' ? { left: '3%' } : { right: '3%' }),
            }}
        >
            {children}
        </motion.div>
    );
}

function Kortene({ modus, beat }: { modus: Modus; beat: number }) {
    let innhold: ReactNode = null;
    let side: 'venstre' | 'hoyre' = 'venstre';
    let key = '';
    if (modus === 'okumenikk' && beat === 2) {
        key = 'joh';
        innhold = (
            <>
                <div className="text-xl font-bold text-slate-500">Jesu bønn, Johannes 17:</div>
                <div className="text-2xl font-black text-amber-700">
                    at disiplene må være ett, for at verden skal tro
                </div>
            </>
        );
    }
    if (modus === 'band' && beat === 0) {
        key = 'b0';
        innhold = (
            <>
                <div className="text-xl font-bold text-slate-500">
                    1965: pave Paul 6. og patriark Athenagoras
                </div>
                <div className="text-2xl font-black text-amber-700">
                    trekker tilbake utestengingene fra 1054
                </div>
            </>
        );
    }
    if (modus === 'band' && beat === 1) {
        key = 'b1';
        side = 'hoyre';
        innhold = (
            <>
                <div className="text-xl font-bold text-slate-500">
                    Avtale om utvidet fellesskap:
                </div>
                <div className="text-2xl font-black text-amber-700">
                    Den norske kirke og Metodistkirken
                </div>
            </>
        );
    }
    if (modus === 'band' && beat === 2) {
        key = 'b2';
        side = 'hoyre';
        innhold = (
            <>
                <div className="text-xl font-bold text-slate-500">
                    Porvoo-avtalen knytter sammen:
                </div>
                <div className="text-2xl font-black text-amber-700">
                    lutherske kirker i Norden og Baltikum og anglikanske kirker i Storbritannia
                </div>
            </>
        );
    }
    if (modus === 'band' && beat === 4) {
        key = 'b4';
        innhold = (
            <>
                <div className="text-xl font-bold text-slate-500">Fortsatt atskilte kirker,</div>
                <div className="text-2xl font-black text-amber-700">men mange samarbeider</div>
            </>
        );
    }
    return (
        <AnimatePresence mode="wait">
            {innhold && (
                <Kort key={key} side={side}>
                    {innhold}
                </Kort>
            )}
        </AnimatePresence>
    );
}

export function KirkesamfunnTre({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'brudd';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = BRIKKE[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [2.2, 7.6, 21] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Kortene modus={modus} beat={beat} />
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
