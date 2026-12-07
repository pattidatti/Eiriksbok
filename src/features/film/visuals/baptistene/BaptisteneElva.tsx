import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v, FARGE } from './felles';

/**
 * Baptistfilmens 3D-scener.
 * «elva»: Porsgrunnselven første juledag 1858. Rymker og Kongerød går ut i elva, Kongerød
 * bøyes bakover under vannet og løftes opp igjen. Til slutt statskirken på andre siden.
 * «ose»: to greiner i en sal (General og Particular Baptists). Først heller de vann over
 * hodet, så går de over til å dyppe i et basseng (1641, 1644, 1660).
 * «sal»: en menighet uten alter: menigheten velger pastor, lys rett opp fra hver troende
 * (det alminnelige prestedømme), Bibelen på talerstolen og sang.
 * Ingen kors noe sted (guiden §2).
 */

type Modus = 'elva' | 'ose' | 'sal';

interface FigurMal {
    x: number;
    y: number;
    z: number;
    /** Hvor langt overkroppen er bøyd bakover (radianer, rundt z). */
    tilt: number;
    /** 0 = armene ned, 1 = armen strakt ut, 2 = armen rett opp. */
    arm: number;
    knele: boolean;
    synlig: boolean;
}

const MAL0: FigurMal = { x: 0, y: 0, z: 0, tilt: 0, arm: 0, knele: false, synlig: true };

/** Én person: bein, overkropp med pivot i livet, to armer. */
function Figur({
    mal,
    beat,
    playing,
    kropp,
    bein,
    navn,
    navnSide = 'midt',
    hopp = false,
}: {
    mal: (beat: number) => Partial<FigurMal>;
    beat: number;
    playing: boolean;
    kropp: string;
    bein: string;
    navn?: string | null;
    navnSide?: 'venstre' | 'hoyre' | 'midt';
    /** Sett figuren rett på plass når beaten skifter (guiden §3c punkt 43). */
    hopp?: boolean;
}) {
    const m0 = { ...MAL0, ...mal(beat) };
    const [start] = useState<[number, number, number]>([m0.x, m0.y, m0.z]);
    const rot = useRef<THREE.Group>(null);
    const beinRef = useRef<THREE.Group>(null);
    const over = useRef<THREE.Group>(null);
    const armH = useRef<THREE.Group>(null);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const m = { ...MAL0, ...mal(beat) };
        const g = rot.current;
        const b = beinRef.current;
        const o = over.current;
        const a = armH.current;
        if (!g || !b || !o || !a) return;
        const ny = forrige.current !== beat;
        forrige.current = beat;
        const k = (lambda: number) => (ny && hopp ? 1 : 1 - Math.exp(-lambda * dt));
        g.visible = m.synlig;
        g.position.x = THREE.MathUtils.lerp(g.position.x, m.x, k(2.6));
        g.position.y = THREE.MathUtils.lerp(g.position.y, m.y, k(2.6));
        g.position.z = THREE.MathUtils.lerp(g.position.z, m.z, k(2.6));
        const beinSkala = m.knele ? 0.45 : 1;
        b.scale.y = damp(b.scale.y, beinSkala, 6, ny ? 1 : dt);
        o.position.y = 0.92 * b.scale.y;
        o.rotation.z = THREE.MathUtils.lerp(o.rotation.z, -m.tilt, k(2.2));
        const armVinkel = m.arm === 0 ? 0.15 : m.arm === 1 ? 1.45 : 2.9;
        a.rotation.z = THREE.MathUtils.lerp(a.rotation.z, armVinkel, k(3));
    });
    const forskyv =
        navnSide === 'venstre'
            ? 'translate(-100%, -50%)'
            : navnSide === 'hoyre'
              ? 'translate(0, -50%)'
              : 'translate(-50%, -50%)';
    return (
        <group ref={rot} position={start}>
            <group ref={beinRef}>
                <mesh position={[0, 0.46, 0]}>
                    <cylinderGeometry args={[0.24, 0.22, 0.92, 16]} />
                    <meshStandardMaterial color={bein} />
                </mesh>
            </group>
            <group ref={over} position={[0, 0.92, 0]}>
                <mesh position={[0, 0.38, 0]}>
                    <cylinderGeometry args={[0.25, 0.3, 0.78, 16]} />
                    <meshStandardMaterial color={kropp} />
                </mesh>
                <mesh position={[0, 0.98, 0]}>
                    <sphereGeometry args={[0.22, 32, 24]} />
                    <meshStandardMaterial color="#e0b48a" />
                </mesh>
                {/* Venstre arm ned langs siden. */}
                <mesh position={[-0.33, 0.42, 0]} rotation={[0, 0, -0.12]}>
                    <cylinderGeometry args={[0.07, 0.07, 0.62, 10]} />
                    <meshStandardMaterial color={kropp} />
                </mesh>
                {/* Høyre arm med ledd i skulderen. */}
                <group ref={armH} position={[0.31, 0.7, 0]}>
                    <mesh position={[0, -0.3, 0]}>
                        <cylinderGeometry args={[0.07, 0.07, 0.62, 10]} />
                        <meshStandardMaterial color={kropp} />
                    </mesh>
                </group>
            </group>
            {navn && (
                <Html position={[0, 2.55, 0]} zIndexRange={[10, 0]}>
                    <div
                        className="rounded-xl bg-white/95 px-3 py-1 font-black text-slate-900 shadow-lg whitespace-nowrap"
                        style={{ fontSize: 24, transform: forskyv }}
                    >
                        {navn}
                    </div>
                </Html>
            )}
        </group>
    );
}

/* ---------------- Elva ---------------- */

const TMP = new THREE.Object3D();

function Traer({ liste }: { liste: { x: number; z: number; s: number }[] }) {
    const gran = useRef<THREE.InstancedMesh>(null);
    const sno = useRef<THREE.InstancedMesh>(null);
    useFrame(() => {
        const a = gran.current;
        const b = sno.current;
        if (!a || !b || a.userData.ferdig) return;
        liste.forEach((t, i) => {
            TMP.position.set(t.x, 0.35 + 2.2 * t.s, t.z);
            TMP.scale.set(t.s, t.s, t.s);
            TMP.rotation.set(0, 0, 0);
            TMP.updateMatrix();
            a.setMatrixAt(i, TMP.matrix);
            TMP.position.set(t.x, 0.35 + 3.4 * t.s, t.z);
            TMP.scale.set(t.s * 0.55, t.s * 0.5, t.s * 0.55);
            TMP.updateMatrix();
            b.setMatrixAt(i, TMP.matrix);
        });
        a.instanceMatrix.needsUpdate = true;
        b.instanceMatrix.needsUpdate = true;
        a.userData.ferdig = true;
    });
    return (
        <>
            <instancedMesh
                ref={gran}
                args={[undefined, undefined, liste.length]}
                frustumCulled={false}
            >
                <coneGeometry args={[1.2, 4.4, 10]} />
                <meshStandardMaterial color="#1f4d3a" />
            </instancedMesh>
            <instancedMesh
                ref={sno}
                args={[undefined, undefined, liste.length]}
                frustumCulled={false}
            >
                <coneGeometry args={[1.2, 2.4, 10]} />
                <meshStandardMaterial color="#f8fafc" />
            </instancedMesh>
        </>
    );
}

/** Et hus med saltak: kropp og et trekantet tak (sylinder med tre sider). */
function Hus({
    x,
    z,
    farge,
    b = 4,
    h = 3,
    d = 3.5,
}: {
    x: number;
    z: number;
    farge: string;
    b?: number;
    h?: number;
    d?: number;
}) {
    return (
        <group position={[x, 0.35, z]}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, d]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, h + 0.55, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}>
                <cylinderGeometry args={[d * 0.62, d * 0.62, b + 0.3, 3, 1]} />
                <meshStandardMaterial color="#f1f5f9" />
            </mesh>
        </group>
    );
}

function Kirke({ navn }: { navn: boolean }) {
    return (
        <group position={[9, 0.35, -15]}>
            <mesh position={[0, 2.3, 0]}>
                <boxGeometry args={[9, 4.6, 5.5]} />
                <meshStandardMaterial color="#f8f4ea" />
            </mesh>
            <mesh position={[0, 5.2, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[3.3, 3.3, 9.3, 3, 1]} />
                <meshStandardMaterial color="#7f1d1d" />
            </mesh>
            <mesh position={[-5.6, 4, 0]}>
                <boxGeometry args={[2.4, 8, 2.4]} />
                <meshStandardMaterial color="#f8f4ea" />
            </mesh>
            <mesh position={[-5.6, 9.6, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[1.8, 3.4, 4]} />
                <meshStandardMaterial color="#7f1d1d" />
            </mesh>
            {navn && (
                <Html position={[-2, 2.6, 3]} center zIndexRange={[10, 0]}>
                    <div
                        className="rounded-xl bg-white/95 px-3 py-1 font-black text-slate-900 shadow-lg whitespace-nowrap"
                        style={{ fontSize: 26 }}
                    >
                        Statskirken
                    </div>
                </Html>
            )}
        </group>
    );
}

/** Ringer i vannet der Kongerød ble dyppet. */
function Ringer({
    beat,
    playing,
    x,
    z,
    fra,
    til,
}: {
    beat: number;
    playing: boolean;
    x: number;
    z: number;
    fra: number;
    til: number;
}) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const t = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (forrige.current !== beat) {
            forrige.current = beat;
            t.current = 0;
        }
        t.current += dt;
        const aktiv = beat >= fra && beat <= til;
        refs.current.forEach((m, i) => {
            if (!m) return;
            m.visible = aktiv;
            // Ringene vokser til en fast størrelse og blir stående (guiden §3c punkt 49).
            const s = 0.4 + Math.min(1, t.current / 2) * (0.8 + i * 0.7);
            m.scale.set(s, s, 1);
        });
    });
    return (
        <>
            {[0, 1, 2].map((i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                    position={[x, 0.03, z]}
                    rotation={[Math.PI / 2, 0, 0]}
                >
                    <torusGeometry args={[1, 0.05, 6, 40]} />
                    <meshBasicMaterial color="#e0f2fe" />
                </mesh>
            ))}
        </>
    );
}

const ELV_TRAER = (() => {
    const liste: { x: number; z: number; s: number }[] = [];
    for (let i = 0; i < 26; i++) {
        const nær = i % 2 === 0;
        const x = -40 + frø(i) * 80;
        const z = nær ? 13 + frø(i + 40) * 12 : -11 - frø(i + 80) * 14;
        // Hold kirken og stedet der mennene står fritt.
        if (!nær && x > 1 && x < 17) continue;
        if (nær && Math.abs(x) < 9) continue;
        liste.push({ x, z, s: 0.8 + frø(i + 120) * 0.6 });
    }
    return liste;
})();

const RYMKER_X = -1.0;
const KONGEROD_X = 1.0;

function rymker(beat: number): Partial<FigurMal> {
    if (beat === 0) return { x: RYMKER_X, y: 0.35, z: 9.5 };
    return { x: RYMKER_X, y: -0.95, z: 2.5, arm: beat === 2 ? 1 : beat === 3 ? 1 : 0 };
}
function kongerod(beat: number): Partial<FigurMal> {
    if (beat === 0) return { x: KONGEROD_X, y: 0.35, z: 9.5 };
    return { x: KONGEROD_X, y: beat === 2 ? -1.25 : -0.95, z: 2.5, tilt: beat === 2 ? 1.85 : 0 };
}

function kameraElva(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(17, 8, 24), se: v(1, 1, 0) };
        case 1:
            return { pos: v(6, 4, 14), se: v(0, 0.6, 3) };
        case 2:
        case 3:
            return { pos: v(3.5, 2.6, 10), se: v(0.6, 0.4, 2.5) };
        default:
            return { pos: v(-6, 8, 19), se: v(5, 2.5, -10) };
    }
}

function ElvaScene({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(kameraElva, beat, playing);
    const hus = useMemo(
        () => [
            { x: -22, z: -14, f: '#b45309' },
            { x: -14, z: -17, f: '#fef3c7' },
            { x: -6, z: -14, f: '#991b1b' },
            { x: 22, z: -14, f: '#fde68a' },
            { x: 29, z: -18, f: '#b45309' },
            { x: -30, z: -19, f: '#fef3c7' },
        ],
        []
    );
    return (
        <>
            <color attach="background" args={['#dbe4ee']} />
            <fog attach="fog" args={['#dbe4ee', 35, 110]} />
            <hemisphereLight args={['#ffffff', '#94a3b8', 1.4]} />
            <directionalLight position={[10, 20, 12]} intensity={1.1} />
            {/* Elva */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[160, 14]} />
                <meshStandardMaterial color="#3b7ea6" emissive="#1e4e6e" emissiveIntensity={0.45} />
            </mesh>
            {/* Breddene med snø */}
            <mesh position={[0, -0.65, 18.5]}>
                <boxGeometry args={[160, 2, 23]} />
                <meshStandardMaterial color="#eef2f7" />
            </mesh>
            <mesh position={[0, -0.65, -18.5]}>
                <boxGeometry args={[160, 2, 23]} />
                <meshStandardMaterial color="#eef2f7" />
            </mesh>
            {hus.map((h) => (
                <Hus key={`${h.x}`} x={h.x} z={h.z} farge={h.f} />
            ))}
            <Kirke navn={beat >= 4} />
            <Traer liste={ELV_TRAER} />
            <Figur
                mal={rymker}
                beat={beat}
                playing={playing}
                kropp="#1f2937"
                bein="#111827"
                navn={beat === 1 || beat === 3 ? 'Rymker' : null}
                navnSide="venstre"
            />
            <Figur
                mal={kongerod}
                beat={beat}
                playing={playing}
                kropp="#e2e8f0"
                bein="#475569"
                navn={beat === 1 || beat === 3 ? 'Kongerød' : null}
                navnSide="hoyre"
            />
            <Ringer beat={beat} playing={playing} x={KONGEROD_X + 0.9} z={2.5} fra={2} til={3} />
        </>
    );
}

/* ---------------- Vann over hodet, så neddykking ---------------- */

const GEN_X = -4.5;
const PART_X = 4.5;

function dypper(beat: number, side: 'gen' | 'part') {
    return side === 'part' ? beat >= 2 : beat >= 4;
}

/** Basseng: fire lave murer og vann i toppen. */
function Basseng({ x, synlig }: { x: number; synlig: boolean }) {
    if (!synlig) return null;
    const mur = '#cbd5e1';
    return (
        <group position={[x, 0, 0]}>
            <mesh position={[0, 0.55, 1.35]}>
                <boxGeometry args={[2.9, 1.1, 0.2]} />
                <meshStandardMaterial color={mur} />
            </mesh>
            <mesh position={[0, 0.55, -1.35]}>
                <boxGeometry args={[2.9, 1.1, 0.2]} />
                <meshStandardMaterial color={mur} />
            </mesh>
            <mesh position={[1.35, 0.55, 0]}>
                <boxGeometry args={[0.2, 1.1, 2.5]} />
                <meshStandardMaterial color={mur} />
            </mesh>
            <mesh position={[-1.35, 0.55, 0]}>
                <boxGeometry args={[0.2, 1.1, 2.5]} />
                <meshStandardMaterial color={mur} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
                <boxGeometry args={[2.5, 0.06, 2.5]} />
                <meshStandardMaterial color="#38a3d1" emissive="#0e5a80" emissiveIntensity={0.35} />
            </mesh>
        </group>
    );
}

/** Kanne og vannstråle over hodet på den som kneler. */
function Kanne({ x, synlig }: { x: number; synlig: boolean }) {
    if (!synlig) return null;
    return (
        <group position={[x, 0, 0]}>
            <mesh position={[-0.35, 2.05, 0]} rotation={[0, 0, -0.9]}>
                <cylinderGeometry args={[0.16, 0.2, 0.42, 14]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
            <mesh position={[-0.05, 1.72, 0]}>
                <cylinderGeometry args={[0.035, 0.05, 0.5, 8]} />
                <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={0.6} />
            </mesh>
        </group>
    );
}

function Dokument({ synlig }: { synlig: boolean }) {
    if (!synlig) return null;
    return (
        <group position={[PART_X + 2.6, 0, 0.4]}>
            {/* Et bord med et oppslått ark og en rull: trosbekjennelsen. */}
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[1.8, 1.0, 1.2]} />
                <meshStandardMaterial color="#92400e" />
            </mesh>
            <mesh position={[0, 1.03, 0]}>
                <boxGeometry args={[1.3, 0.04, 0.95]} />
                <meshStandardMaterial color="#fffbeb" />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => (
                <mesh key={i} position={[0, 1.06, -0.32 + i * 0.16]}>
                    <boxGeometry args={[0.95, 0.01, 0.04]} />
                    <meshStandardMaterial color="#475569" />
                </mesh>
            ))}
            <mesh position={[0, 1.1, -0.5]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.09, 0.09, 1.4, 16]} />
                <meshStandardMaterial color="#fde68a" />
            </mesh>
            <Html position={[0, 1.9, 0]} center zIndexRange={[10, 0]}>
                <div
                    className="rounded-xl bg-white/95 px-3 py-1 font-black text-slate-900 shadow-lg whitespace-nowrap"
                    style={{ fontSize: 22 }}
                >
                    Trosbekjennelse
                </div>
            </Html>
        </group>
    );
}

function kandidat(side: 'gen' | 'part') {
    const sx = side === 'gen' ? GEN_X : PART_X;
    return (beat: number): Partial<FigurMal> =>
        dypper(beat, side)
            ? { x: sx + 0.1, y: -0.3, z: 0, tilt: 1.85 }
            : { x: sx, y: 0, z: 0, knele: true };
}
function doper(side: 'gen' | 'part') {
    const sx = side === 'gen' ? GEN_X : PART_X;
    return (beat: number): Partial<FigurMal> =>
        dypper(beat, side)
            ? { x: sx - 0.75, y: 0.05, z: -0.2, arm: 1 }
            : { x: sx - 1.1, y: 0, z: -0.2, arm: 1 };
}

function kameraOse(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(-2.2, 2.8, 6.5), se: v(GEN_X, 1.4, 0) };
        case 1:
            return { pos: v(0, 5, 13), se: v(0, 1.4, 0) };
        case 2:
            return { pos: v(3, 5.5, 10), se: v(PART_X - 0.5, 1, 0) };
        case 3:
            return { pos: v(5, 5, 10), se: v(PART_X + 0.8, 1.2, 0) };
        default:
            return { pos: v(0, 6.5, 13), se: v(0, 1, 0) };
    }
}

function OseScene({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(kameraOse, beat, playing);
    return (
        <>
            <color attach="background" args={['#efe7da']} />
            <hemisphereLight args={['#ffffff', '#b8a88c', 1.5]} />
            <directionalLight position={[6, 12, 10]} intensity={0.9} />
            <mesh position={[0, -0.1, 0]}>
                <boxGeometry args={[34, 0.2, 22]} />
                <meshStandardMaterial color="#d2c2a6" />
            </mesh>
            <mesh position={[0, 5, -7]}>
                <boxGeometry args={[34, 10, 0.3]} />
                <meshStandardMaterial color="#f5efe3" />
            </mesh>
            {[-9, -3, 3, 9].map((x) => (
                <mesh key={x} position={[x, 5, -6.8]}>
                    <boxGeometry args={[2, 3.2, 0.05]} />
                    <meshStandardMaterial
                        color="#bfdbfe"
                        emissive="#93c5fd"
                        emissiveIntensity={0.3}
                    />
                </mesh>
            ))}
            <Basseng x={GEN_X} synlig={dypper(beat, 'gen')} />
            <Basseng x={PART_X} synlig={dypper(beat, 'part')} />
            <Kanne x={GEN_X} synlig={!dypper(beat, 'gen')} />
            <Kanne x={PART_X} synlig={!dypper(beat, 'part') && beat >= 1} />
            <Dokument synlig={beat >= 3} />
            <Figur
                mal={kandidat('gen')}
                beat={beat}
                playing={playing}
                kropp="#f1f5f9"
                bein="#64748b"
                hopp
            />
            <Figur
                mal={doper('gen')}
                beat={beat}
                playing={playing}
                kropp={FARGE.general}
                bein="#1e3a8a"
                hopp
            />
            <Figur
                mal={(b) => ({ ...kandidat('part')(b), synlig: b >= 1 })}
                beat={beat}
                playing={playing}
                kropp="#f1f5f9"
                bein="#64748b"
                hopp
            />
            <Figur
                mal={(b) => ({ ...doper('part')(b), synlig: b >= 1 })}
                beat={beat}
                playing={playing}
                kropp={FARGE.particular}
                bein="#7c2d12"
                hopp
            />
            {(beat === 1 || beat === 4) && (
                <>
                    <Html position={[GEN_X, 3.7, 0]} center zIndexRange={[10, 0]}>
                        <div
                            className="rounded-xl px-3 py-1 font-black text-white shadow-lg whitespace-nowrap"
                            style={{ fontSize: 26, background: FARGE.general }}
                        >
                            General Baptists
                        </div>
                    </Html>
                    <Html position={[PART_X, 3.7, 0]} center zIndexRange={[10, 0]}>
                        <div
                            className="rounded-xl px-3 py-1 font-black text-white shadow-lg whitespace-nowrap"
                            style={{ fontSize: 26, background: FARGE.particular }}
                        >
                            Particular Baptists
                        </div>
                    </Html>
                </>
            )}
        </>
    );
}

/* ---------------- Menighetssalen ---------------- */

const SETER = (() => {
    const liste: { x: number; z: number }[] = [];
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
            if (c === 2 || c === 3) {
                // Midtgang: flytt de to midterste litt ut.
                liste.push({ x: (c - 2.5) * 1.6 + (c === 2 ? -0.4 : 0.4), z: 1.5 + r * 1.9 });
            } else {
                liste.push({ x: (c - 2.5) * 1.6 + (c < 2 ? -0.4 : 0.4), z: 1.5 + r * 1.9 });
            }
        }
    }
    return liste;
})();

function Menighet({ beat, playing }: { beat: number; playing: boolean }) {
    const stol = useRef<THREE.InstancedMesh>(null);
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const arm = useRef<THREE.InstancedMesh>(null);
    const lys = useRef<THREE.InstancedMesh>(null);
    const reis = useRef(0);
    const armOpp = useRef(0);
    const lysNa = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const ny = forrige.current !== beat;
        forrige.current = beat;
        const kk = (mal: number, cur: number) => (ny ? mal : damp(cur, mal, 3, dt));
        reis.current = kk(beat === 4 ? 1 : 0, reis.current);
        armOpp.current = kk(beat === 1 ? 1 : 0, armOpp.current);
        lysNa.current = kk(beat === 2 ? 1 : 0, lysNa.current);
        const s = stol.current;
        const k = kropp.current;
        const h = hode.current;
        const a = arm.current;
        const l = lys.current;
        if (!s || !k || !h || !a || !l) return;
        SETER.forEach((p, i) => {
            TMP.rotation.set(0, 0, 0);
            TMP.scale.set(1, 1, 1);
            TMP.position.set(p.x, 0.45, p.z + 0.35);
            TMP.updateMatrix();
            s.setMatrixAt(i, TMP.matrix);
            const yBase = 0.55 + reis.current * 0.55;
            TMP.position.set(p.x, yBase + 0.4, p.z);
            TMP.updateMatrix();
            k.setMatrixAt(i, TMP.matrix);
            TMP.position.set(p.x, yBase + 1.0, p.z);
            TMP.updateMatrix();
            h.setMatrixAt(i, TMP.matrix);
            TMP.position.set(p.x + 0.3, yBase + 0.95 + armOpp.current * 0.35, p.z);
            TMP.scale.set(1, armOpp.current > 0.02 ? 1 : 0.001, 1);
            TMP.updateMatrix();
            a.setMatrixAt(i, TMP.matrix);
            TMP.position.set(p.x, yBase + 1.2 + 3, p.z);
            TMP.scale.set(1, lysNa.current > 0.02 ? lysNa.current : 0.001, 1);
            TMP.updateMatrix();
            l.setMatrixAt(i, TMP.matrix);
        });
        s.instanceMatrix.needsUpdate = true;
        k.instanceMatrix.needsUpdate = true;
        h.instanceMatrix.needsUpdate = true;
        a.instanceMatrix.needsUpdate = true;
        l.instanceMatrix.needsUpdate = true;
    });
    const n = SETER.length;
    return (
        <>
            <instancedMesh ref={stol} args={[undefined, undefined, n]} frustumCulled={false}>
                <boxGeometry args={[0.8, 0.9, 0.3]} />
                <meshStandardMaterial color="#92400e" />
            </instancedMesh>
            <instancedMesh ref={kropp} args={[undefined, undefined, n]} frustumCulled={false}>
                <cylinderGeometry args={[0.24, 0.3, 0.8, 12]} />
                <meshStandardMaterial color="#64748b" />
            </instancedMesh>
            <instancedMesh ref={hode} args={[undefined, undefined, n]} frustumCulled={false}>
                <sphereGeometry args={[0.21, 32, 24]} />
                <meshStandardMaterial color="#c99a6e" />
            </instancedMesh>
            <instancedMesh ref={arm} args={[undefined, undefined, n]} frustumCulled={false}>
                <cylinderGeometry args={[0.07, 0.07, 0.7, 8]} />
                <meshStandardMaterial color="#64748b" />
            </instancedMesh>
            <instancedMesh ref={lys} args={[undefined, undefined, n]} frustumCulled={false}>
                <cylinderGeometry args={[0.09, 0.09, 6, 8]} />
                <meshBasicMaterial color="#fde047" transparent opacity={0.75} />
            </instancedMesh>
        </>
    );
}

/** Noter som stiger opp og blir stående (sang). */
function Noter({ synlig }: { synlig: boolean }) {
    if (!synlig) return null;
    const pos: [number, number, number][] = [
        [-4, 3.6, 3],
        [-1.5, 4.2, 5],
        [1.8, 3.8, 2.5],
        [4.2, 4.4, 4.5],
        [0, 4.8, 7],
    ];
    return (
        <>
            {pos.map((p, i) => (
                <group key={i} position={p}>
                    <mesh scale={[1.2, 0.85, 1]}>
                        <sphereGeometry args={[0.2, 16, 12]} />
                        <meshStandardMaterial color="#1e293b" />
                    </mesh>
                    <mesh position={[0.2, 0.42, 0]}>
                        <boxGeometry args={[0.05, 0.85, 0.05]} />
                        <meshStandardMaterial color="#1e293b" />
                    </mesh>
                </group>
            ))}
        </>
    );
}

function kameraSal(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(0, 9, 17), se: v(0, 1, -1) };
        case 1:
            return { pos: v(7, 6, 12), se: v(0, 1.2, -1) };
        case 2:
            return { pos: v(0, 7, 18), se: v(0, 3.5, 2) };
        case 3:
            return { pos: v(2.2, 3.6, 0.5), se: v(0, 1.8, -4.2) };
        default:
            return { pos: v(-6, 6, 15), se: v(0, 2, 2) };
    }
}

function SalScene({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(kameraSal, beat, playing);
    return (
        <>
            <color attach="background" args={['#f3ede2']} />
            <hemisphereLight args={['#ffffff', '#b8a88c', 1.5]} />
            <directionalLight position={[6, 12, 10]} intensity={0.9} />
            <mesh position={[0, -0.1, 2]}>
                <boxGeometry args={[24, 0.2, 22]} />
                <meshStandardMaterial color="#e2d3b8" />
            </mesh>
            <mesh position={[0, 5, -6.5]}>
                <boxGeometry args={[24, 10, 0.3]} />
                <meshStandardMaterial color="#faf6ee" />
            </mesh>
            {[-7, -3.5, 3.5, 7].map((x) => (
                <mesh key={x} position={[x, 5, -6.3]}>
                    <boxGeometry args={[1.8, 3.6, 0.05]} />
                    <meshStandardMaterial
                        color="#bfdbfe"
                        emissive="#93c5fd"
                        emissiveIntensity={0.3}
                    />
                </mesh>
            ))}
            {/* Lav plattform og talerstol, ikke noe alter. */}
            <mesh position={[0, 0.2, -4.2]}>
                <boxGeometry args={[9, 0.4, 3]} />
                <meshStandardMaterial color="#b45309" />
            </mesh>
            <mesh position={[0, 1.1, -4.2]}>
                <boxGeometry args={[1.2, 1.4, 0.8]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
            <group position={[0, 1.86, -4.15]} rotation={[0.35, 0, 0]}>
                <mesh position={[-0.27, 0, 0]} rotation={[0, 0, 0.12]}>
                    <boxGeometry args={[0.52, 0.05, 0.7]} />
                    <meshStandardMaterial
                        color="#fffbeb"
                        emissive="#fde047"
                        emissiveIntensity={beat === 3 ? 0.9 : 0.05}
                    />
                </mesh>
                <mesh position={[0.27, 0, 0]} rotation={[0, 0, -0.12]}>
                    <boxGeometry args={[0.52, 0.05, 0.7]} />
                    <meshStandardMaterial
                        color="#fffbeb"
                        emissive="#fde047"
                        emissiveIntensity={beat === 3 ? 0.9 : 0.05}
                    />
                </mesh>
            </group>
            <Menighet beat={beat} playing={playing} />
            <Figur
                mal={(b) => ({ x: 1.3, y: 0.4, z: -4.6, synlig: b >= 1, arm: b === 4 ? 1 : 0 })}
                beat={beat}
                playing={playing}
                kropp="#0f766e"
                bein="#134e4a"
                navn={beat === 1 ? 'Pastoren' : null}
                navnSide="hoyre"
                hopp
            />
            <Noter synlig={beat === 4} />
        </>
    );
}

/* ---------------- Ramme med lapper ---------------- */

const LAPP: Record<Modus, string[]> = {
    elva: [
        'Første juledag 1858, Porsgrunnselven',
        'To menn går ut i elva',
        'Bøyd bakover, under vannet',
        'Opp igjen',
        'Ifølge Baptistkirken Norge',
    ],
    ose: ['De aller første baptistene', 'To greiner, samme dåp', '1641', '1644', '1660'],
    sal: [
        'Organisert nedenfra',
        'Menigheten velger pastor',
        'Det alminnelige prestedømme',
        'Bibelen alene bestemmer',
        'Gudstjenesten',
    ],
};

function Kort({ children, side = 'hoyre' }: { children: ReactNode; side?: 'hoyre' | 'venstre' }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="absolute rounded-2xl bg-white/95 shadow-xl text-slate-900"
            style={{
                bottom: '6%',
                [side === 'hoyre' ? 'right' : 'left']: '4%',
                width: 380,
                padding: '14px 20px',
            }}
        >
            {children}
        </motion.div>
    );
}

function Undertekst({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'elva' && beat === 4) {
        return (
            <Kort side="hoyre">
                <div style={{ fontSize: 26, fontWeight: 900 }}>
                    Sterk motstand, ifølge Baptistkirken Norge
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet }}>
                    blant annet fra statskirkens prester
                </div>
            </Kort>
        );
    }
    if (modus === 'ose') {
        const t = [
            { a: 'Ikke dyppet:', b: 'vann over hodet' },
            { a: 'Begge greiner døpte bare dem som sa at de trodde.', b: 'Vann over hodet' },
            { a: 'Particular Baptists:', b: 'første gang dyppet helt under vann' },
            { a: 'En trosbekjennelse:', b: 'riktig dåp er å dyppe hele personen' },
            { a: 'Den første General Baptist-menigheten', b: 'dypper også hele personen' },
        ][Math.min(beat, 4)];
        return (
            <Kort key={beat} side={beat === 3 ? 'venstre' : 'hoyre'}>
                <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>{t.a}</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.vann }}>{t.b}</div>
            </Kort>
        );
    }
    if (modus === 'sal') {
        if (beat === 0)
            return (
                <Kort>
                    <div style={{ fontSize: 26, fontWeight: 900 }}>
                        Ingen sentral ledelse bestemmer over menighetene
                    </div>
                </Kort>
            );
        if (beat === 1)
            return (
                <Kort key={1}>
                    <div style={{ fontSize: 24, fontWeight: 900 }}>
                        Menigheten velger og ansetter pastoren
                    </div>
                    <div
                        style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet, marginTop: 4 }}
                    >
                        I prinsippet kan alle som tror og er døpt, være pastor. Utdanning er viktig.
                    </div>
                </Kort>
            );
        if (beat === 2)
            return (
                <Kort key={2}>
                    <div style={{ fontSize: 24, fontWeight: 900 }}>
                        Hver troende kan stå fram for Gud selv
                    </div>
                    <div
                        style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet, marginTop: 4 }}
                    >
                        uten en prest som mellommann
                    </div>
                </Kort>
            );
        if (beat === 3)
            return (
                <Kort key={3}>
                    <div style={{ fontSize: 24, fontWeight: 900 }}>
                        for troen og for livet i menigheten
                    </div>
                </Kort>
            );
        return (
            <Kort key={4}>
                <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                    Ingen fast rekkefølge, men:
                </div>
                <div style={{ fontSize: 24, fontWeight: 900 }}>
                    preken, fri bønn, folk som forteller om troen, mye sang
                </div>
            </Kort>
        );
    }
    return null;
}

export function BaptisteneElva({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'elva';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const lapper = LAPP[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 300, position: [17, 8, 24] }}
            >
                {modus === 'elva' && <ElvaScene beat={beat} playing={playing} />}
                {modus === 'ose' && <OseScene beat={beat} playing={playing} />}
                {modus === 'sal' && <SalScene beat={beat} playing={playing} />}
            </Canvas>
            <div className="absolute inset-x-0 flex justify-center" style={{ top: '5%' }}>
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
            <Undertekst modus={modus} beat={beat} />
        </div>
    );
}
