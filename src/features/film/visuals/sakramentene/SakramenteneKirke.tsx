import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, useKamera, v, FARGE } from './felles';

/**
 * Sakramentfilmens 3D-kirke: alter med kalk og oblater, alterring, døpefont og benker.
 * «brodet»: presten løfter brødet foran menigheten (åpningen).
 * «middel»: alt i gudstjenesten lyser først, så bare vannet og brødet.
 * «dap»: vann over hodet ved døpefonten og dåp der hele personen dyppes, så døren inn.
 * «nattverd»: folk kneler ved alterringen, oblat og kalk, og rød saft til slutt.
 */

type Modus = 'brodet' | 'middel' | 'dap' | 'nattverd';

const TMP = new THREE.Object3D();

/* ---------------- Figur ---------------- */

interface FigurMal {
    x: number;
    y: number;
    z: number;
    /** Hvor langt overkroppen er bøyd bakover (radianer). */
    tilt: number;
    /** 0 = armene ned, 1 = armene fram, 2 = armene rett opp. */
    arm: number;
    knele: boolean;
    synlig: boolean;
}

const MAL0: FigurMal = { x: 0, y: 0, z: 0, tilt: 0, arm: 0, knele: false, synlig: true };

function armVinkel(arm: number) {
    return arm === 0 ? 0.1 : arm === 1 ? 1.35 : 2.3;
}

function Figur({
    mal,
    beat,
    playing,
    kropp,
    bein,
    holder,
}: {
    mal: (beat: number) => Partial<FigurMal>;
    beat: number;
    playing: boolean;
    kropp: string;
    bein: string;
    /** Noe figuren holder i hendene (brødet). Festet ved håndleddene. */
    holder?: ReactNode;
}) {
    const m0 = { ...MAL0, ...mal(beat) };
    const [start] = useState<[number, number, number]>([m0.x, m0.y, m0.z]);
    const rot = useRef<THREE.Group>(null);
    const beinRef = useRef<THREE.Group>(null);
    const over = useRef<THREE.Group>(null);
    const armer = useRef<THREE.Group>(null);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const m = { ...MAL0, ...mal(beat) };
        const g = rot.current;
        const b = beinRef.current;
        const o = over.current;
        const a = armer.current;
        if (!g || !b || !o || !a) return;
        // Ny beat: sett figuren rett på plass (guiden §3c punkt 43).
        const ny = forrige.current !== beat;
        forrige.current = beat;
        const k = (lambda: number) => (ny ? 1 : 1 - Math.exp(-lambda * dt));
        g.visible = m.synlig;
        g.position.x = THREE.MathUtils.lerp(g.position.x, m.x, k(2.6));
        g.position.y = THREE.MathUtils.lerp(g.position.y, m.y, k(2.6));
        g.position.z = THREE.MathUtils.lerp(g.position.z, m.z, k(2.6));
        b.scale.y = damp(b.scale.y, m.knele ? 0.45 : 1, 6, ny ? 1 : dt);
        o.position.y = 0.92 * b.scale.y;
        o.rotation.z = THREE.MathUtils.lerp(o.rotation.z, m.tilt, k(2.2));
        a.rotation.x = THREE.MathUtils.lerp(a.rotation.x, -armVinkel(m.arm), k(3));
    });
    return (
        <group ref={rot} position={start}>
            <group ref={beinRef}>
                <mesh position={[0, 0.46, 0]}>
                    <cylinderGeometry args={[0.24, 0.26, 0.92, 16]} />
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
                {/* Begge armene med ledd i skuldrene, peker mot +z når de løftes fram. */}
                <group ref={armer} position={[0, 0.7, 0]}>
                    <mesh position={[-0.31, -0.3, 0]}>
                        <cylinderGeometry args={[0.07, 0.07, 0.62, 10]} />
                        <meshStandardMaterial color={kropp} />
                    </mesh>
                    <mesh position={[0.31, -0.3, 0]}>
                        <cylinderGeometry args={[0.07, 0.07, 0.62, 10]} />
                        <meshStandardMaterial color={kropp} />
                    </mesh>
                    {holder && <group position={[0, -0.66, 0]}>{holder}</group>}
                </group>
            </group>
        </group>
    );
}

/* ---------------- Kirkerommet ---------------- */

/** Et tynt, hvitt brød (oblat): en flat skive. */
function Oblat({ r = 0.32, glod = 0 }: { r?: number; glod?: number }) {
    return (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[r, r, 0.04, 32]} />
            <meshStandardMaterial color="#fffdf5" emissive="#fde68a" emissiveIntensity={glod} />
        </mesh>
    );
}

function Kalk({ x, z, innhold = FARGE.vin }: { x: number; z: number; innhold?: string }) {
    return (
        <group position={[x, 1.52, z]}>
            <mesh position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.16, 0.2, 0.06, 20]} />
                <meshStandardMaterial color="#d4a017" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.035, 0.035, 0.3, 10]} />
                <meshStandardMaterial color="#d4a017" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.17, 0.07, 0.24, 20]} />
                <meshStandardMaterial color="#d4a017" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.565, 0]}>
                <cylinderGeometry args={[0.155, 0.155, 0.01, 20]} />
                <meshStandardMaterial color={innhold} />
            </mesh>
        </group>
    );
}

function Lysestake({ x }: { x: number }) {
    return (
        <group position={[x, 1.5, -7.3]}>
            <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.05, 0.14, 0.5, 12]} />
                <meshStandardMaterial color="#d4a017" metalness={0.4} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.85, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 0.7, 12]} />
                <meshStandardMaterial color="#fef9c3" />
            </mesh>
            <mesh position={[0, 1.27, 0]}>
                <sphereGeometry args={[0.06, 12, 10]} />
                <meshBasicMaterial color="#fbbf24" />
            </mesh>
        </group>
    );
}

/** En gjennomsiktig glorie rundt noe som skal pekes ut. */
function Glorie({ pos, r, synlig }: { pos: [number, number, number]; r: number; synlig: boolean }) {
    if (!synlig) return null;
    return (
        <mesh position={pos}>
            <sphereGeometry args={[r, 24, 18]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.32} depthWrite={false} />
        </mesh>
    );
}

/** Lys rett ned ovenfra (gaven). */
function Lysstraale({ x, z, synlig }: { x: number; z: number; synlig: boolean }) {
    if (!synlig) return null;
    return (
        <mesh position={[x, 5.5, z]}>
            <cylinderGeometry args={[0.6, 2.2, 9, 24, 1, true]} />
            <meshBasicMaterial
                color="#fde68a"
                transparent
                opacity={0.22}
                side={THREE.DoubleSide}
                depthWrite={false}
            />
        </mesh>
    );
}

const FONT_X = -5.2;
const FONT_Z = -3.2;
const BASSENG_X = 5.2;

function Dopefont() {
    return (
        <group position={[FONT_X, 0, FONT_Z]}>
            <mesh position={[0, 0.5, 0]}>
                <cylinderGeometry args={[0.28, 0.42, 1.0, 16]} />
                <meshStandardMaterial color="#e7e5e4" />
            </mesh>
            <mesh position={[0, 1.12, 0]}>
                <cylinderGeometry args={[0.72, 0.4, 0.3, 24]} />
                <meshStandardMaterial color="#e7e5e4" />
            </mesh>
            <mesh position={[0, 1.27, 0]}>
                <cylinderGeometry args={[0.62, 0.62, 0.02, 24]} />
                <meshStandardMaterial color="#38a3d1" emissive="#0e5a80" emissiveIntensity={0.4} />
            </mesh>
        </group>
    );
}

function Basseng() {
    const mur = '#cbd5e1';
    return (
        <group position={[BASSENG_X, 0, FONT_Z]}>
            <mesh position={[0, 0.5, 1.15]}>
                <boxGeometry args={[2.5, 1.0, 0.2]} />
                <meshStandardMaterial color={mur} />
            </mesh>
            <mesh position={[0, 0.5, -1.15]}>
                <boxGeometry args={[2.5, 1.0, 0.2]} />
                <meshStandardMaterial color={mur} />
            </mesh>
            <mesh position={[1.15, 0.5, 0]}>
                <boxGeometry args={[0.2, 1.0, 2.1]} />
                <meshStandardMaterial color={mur} />
            </mesh>
            <mesh position={[-1.15, 0.5, 0]}>
                <boxGeometry args={[0.2, 1.0, 2.1]} />
                <meshStandardMaterial color={mur} />
            </mesh>
            <mesh position={[0, 0.92, 0]}>
                <boxGeometry args={[2.1, 0.06, 2.1]} />
                <meshStandardMaterial
                    color="#38a3d1"
                    emissive="#0e5a80"
                    emissiveIntensity={0.35}
                    transparent
                    opacity={0.85}
                />
            </mesh>
        </group>
    );
}

function Kanne({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0.35, 2.2, 0]} rotation={[0, 0, 0.9]}>
                <cylinderGeometry args={[0.15, 0.19, 0.4, 14]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
            <mesh position={[0.05, 1.82, 0]}>
                <cylinderGeometry args={[0.035, 0.05, 0.6, 8]} />
                <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={0.6} />
            </mesh>
        </group>
    );
}

/** Benker og menigheten (instanser). Står opp når `reis` er 1. */
const SETER = (() => {
    const liste: { x: number; z: number }[] = [];
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
            const x = (c - 2.5) * 1.15 + (c < 3 ? -1.1 : 1.1);
            liste.push({ x, z: 1.2 + r * 1.9 });
        }
    }
    return liste;
})();

function Menighet({
    beat,
    playing,
    reis,
    tom = [],
}: {
    beat: number;
    playing: boolean;
    reis: (beat: number) => boolean;
    /** Seter uten noen i (de som har gått fram til alterringen). */
    tom?: number[];
}) {
    const benk = useRef<THREE.InstancedMesh>(null);
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const r = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const ny = forrige.current !== beat;
        forrige.current = beat;
        r.current = ny ? (reis(beat) ? 1 : 0) : damp(r.current, reis(beat) ? 1 : 0, 3, dt);
        const b = benk.current;
        const k = kropp.current;
        const h = hode.current;
        if (!b || !k || !h) return;
        SETER.forEach((p, i) => {
            TMP.rotation.set(0, 0, 0);
            TMP.scale.set(1, 1, 1);
            TMP.position.set(p.x, 0.45, p.z + 0.4);
            TMP.updateMatrix();
            b.setMatrixAt(i, TMP.matrix);
            const borte = tom.includes(i);
            const yBase = 0.55 + r.current * 0.55;
            TMP.scale.set(borte ? 0.001 : 1, borte ? 0.001 : 1, borte ? 0.001 : 1);
            TMP.position.set(p.x, yBase + 0.4, p.z);
            TMP.updateMatrix();
            k.setMatrixAt(i, TMP.matrix);
            TMP.position.set(p.x, yBase + 1.0, p.z);
            TMP.updateMatrix();
            h.setMatrixAt(i, TMP.matrix);
        });
        b.instanceMatrix.needsUpdate = true;
        k.instanceMatrix.needsUpdate = true;
        h.instanceMatrix.needsUpdate = true;
    });
    const n = SETER.length;
    return (
        <>
            <instancedMesh ref={benk} args={[undefined, undefined, n]} frustumCulled={false}>
                <boxGeometry args={[1.15, 0.9, 0.35]} />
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
        </>
    );
}

function Rom({ dor }: { dor: boolean }) {
    return (
        <>
            {/* Gulv */}
            <mesh position={[0, -0.1, 0]}>
                <boxGeometry args={[30, 0.2, 30]} />
                <meshStandardMaterial color="#d6c7ab" />
            </mesh>
            {/* Koret: et lavt podium */}
            <mesh position={[0, 0.2, -7.2]}>
                <boxGeometry args={[14, 0.4, 5.6]} />
                <meshStandardMaterial color="#c4ad88" />
            </mesh>
            {/* Bakvegg og sidevegger */}
            <mesh position={[0, 6, -10]}>
                <boxGeometry args={[30, 12, 0.3]} />
                <meshStandardMaterial color="#f5efe3" />
            </mesh>
            <mesh position={[-11, 6, 0]}>
                <boxGeometry args={[0.3, 12, 30]} />
                <meshStandardMaterial color="#efe7d8" />
            </mesh>
            <mesh position={[11, 6, 0]}>
                <boxGeometry args={[0.3, 12, 30]} />
                <meshStandardMaterial color="#efe7d8" />
            </mesh>
            {/* Høye vinduer bak alteret */}
            {[-2.2, 0, 2.2].map((x) => (
                <mesh key={x} position={[x, 6.2, -9.83]}>
                    <boxGeometry args={[1.3, 4.2, 0.05]} />
                    <meshStandardMaterial
                        color="#bfdbfe"
                        emissive="#93c5fd"
                        emissiveIntensity={0.4}
                    />
                </mesh>
            ))}
            {/* Vinduer i sideveggene */}
            {[-4, 2, 8].map((z) => (
                <mesh key={z} position={[-10.83, 5.5, z]}>
                    <boxGeometry args={[0.05, 3.6, 1.6]} />
                    <meshStandardMaterial
                        color="#bfdbfe"
                        emissive="#93c5fd"
                        emissiveIntensity={0.3}
                    />
                </mesh>
            ))}
            {/* En buet dør i bakveggen til høyre: «døren inn» lyser i dåpsscenen. */}
            <group position={[7.5, 0, -9.82]}>
                <mesh position={[0, 1.6, 0]}>
                    <boxGeometry args={[2.0, 3.2, 0.06]} />
                    <meshStandardMaterial
                        color={dor ? '#fde68a' : '#7c4a1e'}
                        emissive={dor ? '#fbbf24' : '#000000'}
                        emissiveIntensity={dor ? 0.8 : 0}
                    />
                </mesh>
                <mesh position={[0, 3.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <cylinderGeometry
                        args={[1.0, 1.0, 0.06, 24, 1, false, -Math.PI / 2, Math.PI]}
                    />
                    <meshStandardMaterial
                        color={dor ? '#fde68a' : '#7c4a1e'}
                        emissive={dor ? '#fbbf24' : '#000000'}
                        emissiveIntensity={dor ? 0.8 : 0}
                    />
                </mesh>
            </group>
            {/* Alterbordet med hvit duk */}
            <mesh position={[0, 0.95, -7.2]}>
                <boxGeometry args={[4, 1.1, 1.5]} />
                <meshStandardMaterial color="#7c4a1e" />
            </mesh>
            <mesh position={[0, 1.51, -7.2]}>
                <boxGeometry args={[4.2, 0.04, 1.6]} />
                <meshStandardMaterial color="#fafaf9" />
            </mesh>
            <Lysestake x={-1.6} />
            <Lysestake x={1.6} />
            {/* Bok på stativ */}
            <group position={[1.0, 1.62, -7.45]} rotation={[-0.5, 0, 0]}>
                <mesh>
                    <boxGeometry args={[0.7, 0.06, 0.5]} />
                    <meshStandardMaterial color="#991b1b" />
                </mesh>
                <mesh position={[0, 0.04, 0]}>
                    <boxGeometry args={[0.66, 0.03, 0.46]} />
                    <meshStandardMaterial color="#fffbeb" />
                </mesh>
            </group>
            {/* Alterringen: et lavt rekkverk med knefall */}
            <mesh position={[0, 0.75, -4.3]}>
                <boxGeometry args={[7.5, 0.12, 0.35]} />
                <meshStandardMaterial color="#7c4a1e" />
            </mesh>
            {[-3.5, -1.2, 1.2, 3.5].map((x) => (
                <mesh key={x} position={[x, 0.38, -4.3]}>
                    <boxGeometry args={[0.14, 0.75, 0.14]} />
                    <meshStandardMaterial color="#7c4a1e" />
                </mesh>
            ))}
            <mesh position={[0, 0.1, -3.9]}>
                <boxGeometry args={[7.5, 0.2, 0.5]} />
                <meshStandardMaterial color="#9f1239" />
            </mesh>
            <Dopefont />
        </>
    );
}

/** Fat med oblater og kalk på alteret. */
function Alterting({ glod }: { glod: number }) {
    return (
        <>
            <group position={[0.15, 1.56, -7.0]}>
                <mesh>
                    <cylinderGeometry args={[0.36, 0.3, 0.05, 24]} />
                    <meshStandardMaterial color="#d4a017" metalness={0.5} roughness={0.35} />
                </mesh>
                {[0, 1, 2].map((i) => (
                    <group key={i} position={[-0.1 + i * 0.1, 0.05 + i * 0.02, 0]}>
                        <Oblat r={0.13} glod={glod} />
                    </group>
                ))}
            </group>
            <Kalk x={-0.55} z={-7.0} />
        </>
    );
}

/* ---------------- Merkelapper ---------------- */

function Merke({
    pos,
    children,
    farge,
}: {
    pos: [number, number, number];
    children: ReactNode;
    farge?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div
                className="rounded-xl px-3 py-1 font-black shadow-lg whitespace-nowrap"
                style={{
                    fontSize: 26,
                    background: farge ?? 'rgba(255,255,255,0.95)',
                    color: farge ? '#ffffff' : FARGE.tekst,
                }}
            >
                {children}
            </div>
        </Html>
    );
}

/* ---------------- Modusene ---------------- */

const PREST_FARGE = '#f8fafc';
const PREST_BEIN = '#e2e8f0';

function kameraBrodet(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(0, 4.2, 4.5), se: v(0, 2.2, -7) };
        case 1:
            return { pos: v(2.2, 3.4, -0.6), se: v(0, 2.6, -7.6) };
        case 2:
            return { pos: v(-3.5, 4.2, 9.5), se: v(0, 2.4, -6) };
        case 3:
            return { pos: v(-1.6, 3.2, -1.6), se: v(0, 2.9, -7.6) };
        default:
            return { pos: v(7, 9, 14), se: v(0, 2, -4) };
    }
}

function BrodetScene({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(kameraBrodet, beat, playing);
    const glod = beat === 2 || beat === 3 ? 0.9 : 0.25;
    return (
        <>
            <Rom dor={false} />
            <Alterting glod={0.1} />
            <Menighet beat={beat} playing={playing} reis={() => false} />
            <Figur
                mal={() => ({ x: 0, y: 0.4, z: -8.2, arm: 2 })}
                beat={beat}
                playing={playing}
                kropp={PREST_FARGE}
                bein={PREST_BEIN}
                holder={
                    <group position={[0, 0, 0.1]}>
                        <Oblat r={0.24} glod={glod} />
                    </group>
                }
            />
        </>
    );
}

function kameraMiddel(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(0, 5.5, 10), se: v(0, 1.8, -5) };
        case 1:
            return { pos: v(-2, 4.5, 4), se: v(0, 2.4, -7) };
        case 2:
        case 3:
            return { pos: v(0, 6.5, 6.5), se: v(-1.5, 1.2, -5.5) };
        default:
            return { pos: v(-1.5, 4.4, 2.5), se: v(-2.4, 1.3, -5.2) };
    }
}

function MiddelScene({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(kameraMiddel, beat, playing);
    const alle = beat === 2;
    const bare = beat >= 3;
    return (
        <>
            <Rom dor={false} />
            <Alterting glod={bare ? 0.8 : 0.15} />
            <Menighet beat={beat} playing={playing} reis={() => false} />
            <Figur
                mal={() => ({ x: 0, y: 0.4, z: -8.2, arm: 0 })}
                beat={beat}
                playing={playing}
                kropp={PREST_FARGE}
                bein={PREST_BEIN}
            />
            <Lysstraale x={0} z={-7.0} synlig={beat === 1} />
            {/* Først alt som hører til gudstjenesten. */}
            <Glorie pos={[-1.6, 2.4, -7.3]} r={0.55} synlig={alle} />
            <Glorie pos={[1.6, 2.4, -7.3]} r={0.55} synlig={alle} />
            <Glorie pos={[1.0, 1.75, -7.45]} r={0.55} synlig={alle} />
            <Glorie pos={[0, 2.0, -8.2]} r={1.0} synlig={alle} />
            <Glorie pos={[-0.55, 1.85, -7.0]} r={0.45} synlig={alle} />
            {/* Så bare vann og brød. */}
            <Glorie pos={[0.15, 1.65, -7.0]} r={0.5} synlig={alle || bare} />
            <Glorie pos={[FONT_X, 1.3, FONT_Z]} r={0.95} synlig={alle || bare} />
            {beat === 4 && (
                <>
                    <Merke pos={[FONT_X, 2.5, FONT_Z]} farge={FARGE.vann}>
                        Vann
                    </Merke>
                    <Merke pos={[0.9, 2.35, -6.6]} farge={FARGE.katolsk}>
                        Brød
                    </Merke>
                </>
            )}
        </>
    );
}

function kameraDap(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(0, 4.6, 8.5), se: v(0, 1.4, -3.2) };
        case 1:
            return { pos: v(0, 6, 15), se: v(0, 1.5, -2) };
        case 2:
            return { pos: v(-2, 4.5, 4), se: v(5.5, 2.4, -8) };
        default:
            return { pos: v(-8, 8, 14), se: v(1, 1.5, -4) };
    }
}

function DapScene({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(kameraDap, beat, playing);
    return (
        <>
            <Rom dor={beat === 2} />
            <Alterting glod={0.1} />
            <Basseng />
            <Menighet beat={beat} playing={playing} reis={(b) => b === 1} />
            {/* Ved døpefonten: vann over hodet. */}
            <Figur
                mal={() => ({ x: FONT_X + 1.0, y: 0, z: FONT_Z + 0.2, knele: true })}
                beat={beat}
                playing={playing}
                kropp="#f1f5f9"
                bein="#64748b"
            />
            <Kanne x={FONT_X + 1.0} z={FONT_Z + 0.2} />
            <Figur
                mal={() => ({ x: FONT_X + 1.9, y: 0, z: FONT_Z - 0.4, arm: 1 })}
                beat={beat}
                playing={playing}
                kropp={PREST_FARGE}
                bein={PREST_BEIN}
            />
            {/* I bassenget: hele personen dyppes. */}
            <Figur
                mal={() => ({ x: BASSENG_X + 0.2, y: -0.25, z: FONT_Z, tilt: 1.5 })}
                beat={beat}
                playing={playing}
                kropp="#f1f5f9"
                bein="#64748b"
            />
            <Figur
                mal={() => ({ x: BASSENG_X - 0.6, y: 0.05, z: FONT_Z - 0.4, arm: 1 })}
                beat={beat}
                playing={playing}
                kropp="#0f766e"
                bein="#134e4a"
            />
            {beat === 0 && (
                <>
                    <Merke pos={[FONT_X + 1.0, 3.0, FONT_Z]} farge={FARGE.vann}>
                        Vann over hodet
                    </Merke>
                    <Merke pos={[BASSENG_X - 0.6, 3.0, FONT_Z]} farge={FARGE.vann}>
                        Dyppet ned i vann
                    </Merke>
                </>
            )}
            {beat === 2 && (
                <Merke pos={[7.5, 4.9, -9.6]} farge={FARGE.katolsk}>
                    Døren inn
                </Merke>
            )}
        </>
    );
}

/** Seter som blir tomme når folk går fram (første rad). */
const FRAM = [0, 1, 2, 3, 4];
const FRAM_X = [-2.8, -1.4, 0, 1.4, 2.8];

function kameraNattverd(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(5, 6, 9), se: v(0, 1.2, -4.5) };
        case 1:
            return { pos: v(-0.6, 3.6, -1.2), se: v(-0.2, 1.6, -7.0) };
        case 2:
            return { pos: v(-4, 4.4, 2), se: v(0, 1.8, -7) };
        case 3:
            return { pos: v(0, 6.5, 4), se: v(0, 1.0, -4.2) };
        default:
            return { pos: v(-0.4, 3.6, -1.4), se: v(0.5, 1.7, -7.0) };
    }
}

function NattverdScene({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(kameraNattverd, beat, playing);
    return (
        <>
            <Rom dor={false} />
            <Alterting glod={beat === 1 ? 0.8 : 0.15} />
            {beat >= 4 && <Kalk x={1.4} z={-6.9} innhold={FARGE.rod} />}
            <Menighet beat={beat} playing={playing} reis={() => false} tom={FRAM} />
            {FRAM_X.map((x, i) => (
                <Figur
                    key={x}
                    mal={(b) =>
                        b === 0
                            ? { x: x * 1.1, y: 0, z: -2.6 + (i % 2) * 0.5 }
                            : { x, y: 0, z: -3.75, knele: true }
                    }
                    beat={beat}
                    playing={playing}
                    kropp={['#475569', '#9a3412', '#1e40af', '#3f6212', '#6b21a8'][i]}
                    bein="#334155"
                />
            ))}
            <Figur
                mal={(b) => ({ x: b >= 1 ? 2.6 : 0, y: 0.4, z: b >= 1 ? -5.0 : -8.2, arm: 1 })}
                beat={beat}
                playing={playing}
                kropp={PREST_FARGE}
                bein={PREST_BEIN}
            />
            <Lysstraale x={0} z={-3.8} synlig={beat === 3} />
            {beat === 1 && (
                <>
                    <Merke pos={[0.15, 2.15, -7.0]} farge={FARGE.katolsk}>
                        Oblat
                    </Merke>
                    <Merke pos={[-1.3, 2.15, -7.0]} farge={FARGE.vin}>
                        Kalk
                    </Merke>
                </>
            )}
            {beat >= 4 && (
                <Merke pos={[1.75, 2.55, -6.9]} farge={FARGE.rod}>
                    Rød saft
                </Merke>
            )}
        </>
    );
}

/* ---------------- Lapper og kort ---------------- */

const LAPP: Record<Modus, string[]> = {
    brodet: [
        'Presten løfter brødet',
        '«Ta imot og spis! Dette er min kropp.»',
        'Alle ser det samme: et stykke brød',
        'Hva brødet er: der er kristne uenige',
        'Uenige i nesten 500 år',
    ],
    middel: [
        'Et sakrament: en hellig handling',
        'Nåde: Guds gave til mennesker',
        'Den første kristne tiden',
        'Fra høymiddelalderen',
        'Noe du kan se og ta på',
    ],
    dap: [
        'Dåpen',
        'En del av den kristne kirken',
        'I de fleste kirker: det første og viktigste',
        'Dåpen i Norge',
    ],
    nattverd: [
        'Nattverden: et måltid som gjentas',
        'Brødet og vinen: elementene',
        'Ifølge Det nye testamentet',
        'Kvelden kalles skjærtorsdag',
        'Ulike regler',
    ],
};

function Kort({ children, side = 'hoyre' }: { children: ReactNode; side?: 'hoyre' | 'venstre' }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="absolute rounded-2xl bg-white/95 shadow-xl text-slate-900"
            style={{
                bottom: '5%',
                [side === 'hoyre' ? 'right' : 'left']: '3%',
                width: 400,
                padding: '12px 20px',
            }}
        >
            {children}
        </motion.div>
    );
}

function Linjer({ a, b, farge }: { a: string; b?: string; farge?: string }) {
    return (
        <>
            <div style={{ fontSize: 25, fontWeight: 900, color: farge ?? FARGE.tekst }}>{a}</div>
            {b && (
                <div style={{ fontSize: 21, fontWeight: 700, color: FARGE.dempet, marginTop: 2 }}>
                    {b}
                </div>
            )}
        </>
    );
}

function Undertekst({ modus, beat }: { modus: Modus; beat: number }) {
    let innhold: { a: string; b?: string; farge?: string; side?: 'hoyre' | 'venstre' } | null =
        null;
    if (modus === 'brodet' && beat === 4)
        innhold = { a: 'Hva skjer i dette øyeblikket?', b: 'Kristne svarer ulikt' };
    if (modus === 'middel') {
        innhold = [
            { a: 'Kalles også et nådemiddel' },
            { a: 'Nådemiddel:', b: 'noe Gud gir gaven sin gjennom', farge: FARGE.gull },
            { a: 'Sakrament om alt i gudstjenesten:', b: 'handlinger, faste seremonier og ting' },
            {
                a: 'Bare handlinger der Gud gir gaven',
                b: 'gjennom noe du kan se og ta på',
                farge: FARGE.gull,
            },
            { a: 'Vannet i dåpen.', b: 'Brødet i nattverden.' },
        ][Math.min(beat, 4)];
    }
    if (modus === 'dap') {
        innhold = [
            { a: 'To måter å døpe på', farge: FARGE.vann },
            { a: 'Dåpen markerer:', b: 'du blir en del av den kristne kirken' },
            {
                a: 'Den katolske kirken:',
                b: 'dåpen er døren inn til de andre sakramentene',
                farge: FARGE.katolsk,
                side: 'venstre' as const,
            },
            { a: 'Meldt inn i et trossamfunn,', b: 'for eksempel Den norske kirke' },
        ][Math.min(beat, 3)];
    }
    if (modus === 'nattverd') {
        innhold = [
            { a: 'En viktig del av gudstjenesten' },
            { a: 'Oblat: et lite alterbrød', b: 'Kalk: et beger med vin' },
            {
                a: 'Kvelden før Jesus ble korsfestet:',
                b: 'brød og vin, så syndene skulle bli tilgitt',
            },
            { a: 'Kristne tror: de som er med,', b: 'får styrke og tilgivelse fra Jesus' },
            { a: 'I en del kirker: må være døpt', b: 'I Norge: av og til rød saft' },
        ][Math.min(beat, 4)];
    }
    if (!innhold) return null;
    return (
        <Kort key={`${modus}-${beat}`} side={innhold.side}>
            <Linjer a={innhold.a} b={innhold.b} farge={innhold.farge} />
        </Kort>
    );
}

export function SakramenteneKirke({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'brodet';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const lapper = LAPP[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    const kveld = modus === 'nattverd' && beat === 2;
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [0, 5, 11] }}
            >
                {/* Skjærtorsdag: varmere kveldslys. */}
                <color attach="background" args={[kveld ? '#ecd9b8' : '#f3ede2']} />
                <hemisphereLight args={['#ffffff', '#b8a88c', 1.5]} />
                <directionalLight position={[6, 12, 10]} intensity={0.9} />
                {modus === 'brodet' && <BrodetScene beat={beat} playing={playing} />}
                {modus === 'middel' && <MiddelScene beat={beat} playing={playing} />}
                {modus === 'dap' && <DapScene beat={beat} playing={playing} />}
                {modus === 'nattverd' && <NattverdScene beat={beat} playing={playing} />}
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
