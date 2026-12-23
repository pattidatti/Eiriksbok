import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { FARGE, damp, frø, useKamera, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Firenze i 3D, bygd av enkle former.
 *
 * «domkirke»: inne i domkirken i påsken 1478. Folk i benkene, brødrene ved alteret. Volden
 * vises aldri: Giuliano blir borte og et lys står igjen der han sto, Lorenzo kommer seg ut
 * gjennom en sidedør.
 * «byen»: byen sett ovenfra. Cosimo fanget i rådhuset, kastet ut gjennom porten, hjem igjen.
 * «kunst»: det Cosimo betalte for: et nytt bygg, en statue, et bibliotek og landstedet.
 * «uffizi»: storhertugene, 1434-1737, og Uffizi-bygget ved elva.
 */

type Modus = 'domkirke' | 'byen' | 'kunst' | 'uffizi';

interface Mal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kamera(modus: Modus, beat: number, t: number): Mal {
    if (modus === 'domkirke') {
        switch (beat) {
            case 0:
                return { pos: v(0, 9, 17 - rolig(t) * 0.2), se: v(0, 1, -8) };
            case 1:
                return { pos: v(0, 4.2, -2 - rolig(t) * 0.08), se: v(0, 1.1, -12) };
            case 2:
                return { pos: v(3.5, 3.6, -4.5), se: v(1, 0.8, -11.5) };
            case 3:
                return { pos: v(2.5, 5, -2.5), se: v(-4, 1, -10) };
            default:
                return { pos: v(0, 14, 13), se: v(0, 0, -7) };
        }
    }
    if (modus === 'byen') {
        switch (beat) {
            case 0:
                return { pos: v(4 - rolig(t) * 0.2, 36, 34), se: v(0, 0, -3) };
            case 1:
                return { pos: v(15, 11, 11), se: v(4, 3, -1) };
            case 2:
                return { pos: v(12, 24, 38), se: v(0, 0, 9) };
            default:
                return { pos: v(-12, 15, 12), se: v(-5, 1, -1) };
        }
    }
    if (modus === 'kunst') {
        switch (beat) {
            case 0:
                return { pos: v(-4, 38, 30), se: v(-6, 0, -6) };
            case 1:
                return { pos: v(0, 10, 11), se: v(-8, 1.5, -2) };
            case 2:
                return { pos: v(-15, 11, -5), se: v(-6, 1, -12.5) };
            default:
                return { pos: v(-10, 13, -4), se: v(-27, 3, -24) };
        }
    }
    switch (beat) {
        case 0:
        case 1:
            return { pos: v(2, 50, 42 - rolig(t) * 0.2), se: v(0, 0, -3) };
        case 2:
            return { pos: v(15, 12, 17), se: v(4, 1.5, 3.5) };
        default:
            return { pos: v(9, 6.5, 14), se: v(4, 1.6, 3.8) };
    }
}

const BAKGRUNN: Record<Modus, string> = {
    domkirke: '#efe6d6',
    byen: '#cfe3f1',
    kunst: '#cfe3f1',
    uffizi: '#cfe3f1',
};

/* --------------------------------- FIGURER --------------------------------- */

function Figur({
    farge,
    mats,
    skala = 1,
}: {
    farge: string;
    mats?: (m: THREE.MeshStandardMaterial | null) => void;
    skala?: number;
}) {
    return (
        <group scale={skala}>
            <mesh position={[0, 0.5, 0]}>
                <cylinderGeometry args={[0.18, 0.28, 1, 16]} />
                <meshStandardMaterial ref={mats} color={farge} transparent />
            </mesh>
            <mesh position={[0, 1.18, 0]}>
                <sphereGeometry args={[0.18, 32, 24]} />
                <meshStandardMaterial color="#e8c4a0" transparent />
            </mesh>
        </group>
    );
}

/** Et lite lys med flamme. */
function Lys({ hoyde = 0.8 }: { hoyde?: number }) {
    return (
        <group>
            <mesh position={[0, hoyde / 2, 0]}>
                <cylinderGeometry args={[0.1, 0.1, hoyde, 12]} />
                <meshStandardMaterial color="#fffaf0" />
            </mesh>
            <mesh position={[0, hoyde + 0.12, 0]}>
                <coneGeometry args={[0.07, 0.24, 10]} />
                <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={1.2} />
            </mesh>
        </group>
    );
}

function Merke({
    pos,
    tekst,
    farge = '#0f172a',
    liten,
}: {
    pos: [number, number, number];
    tekst: string;
    farge?: string;
    liten?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[20, 0]}>
            <div
                className="rounded-xl px-3 py-1.5 shadow-lg text-center whitespace-nowrap"
                style={{ background: 'rgba(255,255,255,0.95)', borderLeft: `6px solid ${farge}` }}
            >
                <div className="text-2xl font-bold" style={{ color: '#0f172a' }}>
                    {tekst}
                </div>
                {liten && (
                    <div className="text-lg font-semibold" style={{ color: '#475569' }}>
                        {liten}
                    </div>
                )}
            </div>
        </Html>
    );
}

/* -------------------------------- DOMKIRKEN -------------------------------- */

const FOLK = (() => {
    const liste: { x: number; z: number; farge: string }[] = [];
    const farger = ['#57534e', '#78716c', '#6b4f3a', '#44403c', '#7c6f64', '#5b5146', '#8b7d6b'];
    let i = 0;
    for (let rad = 0; rad < 9; rad++) {
        for (let k = 0; k < 8; k++) {
            const x = -3.2 + k * 0.92 + (frø(i) - 0.5) * 0.25;
            const z = -7.5 + rad * 1.9 + (frø(i + 50) - 0.5) * 0.3;
            liste.push({ x, z, farge: farger[Math.floor(frø(i + 99) * farger.length)] });
            i++;
        }
    }
    return liste;
})();

function Folkemengde() {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    useEffect(() => {
        const m = new THREE.Matrix4();
        const c = new THREE.Color();
        FOLK.forEach((p, i) => {
            m.makeTranslation(p.x, 0.5, p.z);
            kropp.current?.setMatrixAt(i, m);
            kropp.current?.setColorAt(i, c.set(p.farge));
            m.makeTranslation(p.x, 1.18, p.z);
            hode.current?.setMatrixAt(i, m);
        });
        if (kropp.current) {
            kropp.current.instanceMatrix.needsUpdate = true;
            if (kropp.current.instanceColor) kropp.current.instanceColor.needsUpdate = true;
        }
        if (hode.current) hode.current.instanceMatrix.needsUpdate = true;
    }, []);
    return (
        <group>
            <instancedMesh
                ref={kropp}
                args={[undefined, undefined, FOLK.length]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.18, 0.28, 1, 12]} />
                <meshStandardMaterial />
            </instancedMesh>
            <instancedMesh
                ref={hode}
                args={[undefined, undefined, FOLK.length]}
                frustumCulled={false}
            >
                <sphereGeometry args={[0.18, 16, 12]} />
                <meshStandardMaterial color="#e8c4a0" />
            </instancedMesh>
        </group>
    );
}

const SOYLER: [number, number][] = [];
for (const x of [-4.2, 4.2]) for (let z = 10; z >= -10; z -= 4) SOYLER.push([x, z]);

function Domkirke({ beat, playing }: { beat: number; playing: boolean }) {
    const giuliano = useRef<THREE.Group>(null);
    const lorenzo = useRef<THREE.Group>(null);
    const lys = useRef<THREE.Group>(null);
    const gMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const forste = useRef(true);

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const k = forste.current ? 1 : 0;
        forste.current = false;
        // Giuliano blir borte fra beat 2. Et lys står igjen der han sto.
        const gMal = beat >= 2 ? 0 : 1;
        for (const m of gMats.current) {
            if (!m) continue;
            m.opacity = k ? gMal : damp(m.opacity, gMal, 2.5, dt);
        }
        if (giuliano.current) giuliano.current.visible = (gMats.current[0]?.opacity ?? 1) > 0.03;
        if (lys.current) {
            const s = beat >= 2 ? 1 : 0.001;
            lys.current.scale.setScalar(k ? s : damp(lys.current.scale.x, s, 3, dt));
        }
        // Lorenzo går mot sidedøra fra beat 3.
        if (lorenzo.current) {
            const x = beat >= 3 ? -6.3 : -1.3;
            const z = beat >= 3 ? -9 : -11;
            lorenzo.current.position.x = k ? x : damp(lorenzo.current.position.x, x, 1.8, dt);
            lorenzo.current.position.z = k ? z : damp(lorenzo.current.position.z, z, 1.8, dt);
        }
    });

    return (
        <group>
            <hemisphereLight args={['#fff8ec', '#b8a88c', 1.5]} />
            <directionalLight position={[6, 14, 8]} intensity={1.1} />
            {/* Gulv og vegger */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
                <planeGeometry args={[16, 36]} />
                <meshStandardMaterial color="#d8c9ab" />
            </mesh>
            {[-7.6, 7.6].map((x) => (
                <mesh key={x} position={[x, 4.5, -2]}>
                    <boxGeometry args={[0.4, 9, 36]} />
                    <meshStandardMaterial color="#efe6d6" />
                </mesh>
            ))}
            <mesh position={[0, 4.5, -20]}>
                <boxGeometry args={[15.6, 9, 0.4]} />
                <meshStandardMaterial color="#e9dfcc" />
            </mesh>
            {/* Sidedøra Lorenzo kommer seg ut gjennom */}
            <mesh position={[-7.35, 1.3, -9]}>
                <boxGeometry args={[0.2, 2.6, 1.6]} />
                <meshStandardMaterial color="#5b3a1f" />
            </mesh>
            {SOYLER.map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x, 4, z]}>
                    <cylinderGeometry args={[0.45, 0.5, 8, 16]} />
                    <meshStandardMaterial color="#8a8f96" />
                </mesh>
            ))}
            {/* Alteret */}
            <mesh position={[0, 0.15, -14]}>
                <boxGeometry args={[7, 0.3, 4]} />
                <meshStandardMaterial color="#cbb894" />
            </mesh>
            <mesh position={[0, 0.85, -14.6]}>
                <boxGeometry args={[3, 1.1, 1.3]} />
                <meshStandardMaterial color="#f7f2e8" />
            </mesh>
            <mesh position={[0, 1.42, -14.6]}>
                <boxGeometry args={[3.1, 0.06, 1.4]} />
                <meshStandardMaterial color={FARGE.gull} />
            </mesh>
            <group position={[-1.1, 1.45, -14.6]}>
                <Lys hoyde={0.5} />
            </group>
            <group position={[1.1, 1.45, -14.6]}>
                <Lys hoyde={0.5} />
            </group>
            <Folkemengde />
            {/* Brødrene */}
            <group ref={lorenzo} position={[-1.3, 0.3, -11]}>
                <Figur farge={FARGE.lorenzo} skala={1.15} />
            </group>
            <group ref={giuliano} position={[1.3, 0.3, -11]}>
                <Figur
                    farge={FARGE.giuliano}
                    skala={1.15}
                    mats={(m) => {
                        gMats.current[0] = m;
                    }}
                />
            </group>
            <group ref={lys} position={[1.3, 0.3, -11]} scale={0.001}>
                <Lys hoyde={0.9} />
            </group>
            {beat >= 1 && beat <= 3 && (
                <>
                    {beat < 3 && (
                        <Merke pos={[-1.6, 2.6, -11]} tekst="Lorenzo" farge={FARGE.lorenzo} />
                    )}
                    {beat === 1 && (
                        <Merke pos={[1.6, 2.6, -11]} tekst="Giuliano" farge={FARGE.giuliano} />
                    )}
                    {beat === 2 && (
                        <Merke
                            pos={[1.8, 2.2, -11]}
                            tekst="Giuliano"
                            liten="drept foran alteret"
                            farge={FARGE.giuliano}
                        />
                    )}
                    {beat === 3 && (
                        <Merke
                            pos={[-5.2, 2.9, -9]}
                            tekst="Lorenzo"
                            liten="såret, men slapp unna"
                            farge={FARGE.lorenzo}
                        />
                    )}
                </>
            )}
        </group>
    );
}

/* ---------------------------------- BYEN ----------------------------------- */

/** Sentrum av bymuren. */
const SENTRUM: [number, number] = [0, -4];
const MUR_R = 20;
const ELV_Z = 8;

/** Bygg som skal ha luft rundt seg (x, z, radius). */
const LEDIG: [number, number, number][] = [
    [-2, -7, 5], // domkirken
    [4, -1, 3], // rådhuset
    [4, 3.8, 3.2], // plassen der Uffizi kommer
    [-6, -0.5, 2.6], // Medici-palasset
    [7, -8, 2.2], // rival
    [-9, 4, 2.2], // rival
    [-10, -6, 2.6], // nytt bygg
    [-5.5, 3.5, 1.6], // statuen
    [-6, -13, 2.8], // biblioteket
    [0, 14, 2.6], // porten i sør
];

const HUS = (() => {
    const liste: { x: number; z: number; b: number; d: number; h: number; ry: number }[] = [];
    let i = 0;
    for (let x = -18; x <= 18; x += 2.4) {
        for (let z = -22; z <= 15; z += 2.4) {
            i++;
            const jx = x + (frø(i) - 0.5) * 0.8;
            const jz = z + (frø(i + 300) - 0.5) * 0.8;
            if (Math.hypot(jx - SENTRUM[0], jz - SENTRUM[1]) > MUR_R - 1.8) continue;
            if (Math.abs(jz - ELV_Z) < 2.8) continue;
            if (LEDIG.some(([lx, lz, r]) => Math.hypot(jx - lx, jz - lz) < r)) continue;
            if (frø(i + 700) < 0.18) continue;
            liste.push({
                x: jx,
                z: jz,
                b: 1.5 + frø(i + 11) * 0.6,
                d: 1.5 + frø(i + 22) * 0.6,
                h: 1.1 + frø(i + 33) * 1.2,
                ry: (frø(i + 44) - 0.5) * 0.3,
            });
        }
    }
    return liste;
})();

function Hus() {
    const vegg = useRef<THREE.InstancedMesh>(null);
    const tak = useRef<THREE.InstancedMesh>(null);
    useEffect(() => {
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const s = new THREE.Vector3();
        const p = new THREE.Vector3();
        HUS.forEach((h, i) => {
            q.setFromEuler(new THREE.Euler(0, h.ry, 0));
            m.compose(p.set(h.x, h.h / 2, h.z), q, s.set(h.b, h.h, h.d));
            vegg.current?.setMatrixAt(i, m);
            m.compose(p.set(h.x, h.h + 0.08, h.z), q, s.set(h.b + 0.15, 0.16, h.d + 0.15));
            tak.current?.setMatrixAt(i, m);
        });
        if (vegg.current) vegg.current.instanceMatrix.needsUpdate = true;
        if (tak.current) tak.current.instanceMatrix.needsUpdate = true;
    }, []);
    return (
        <group>
            <instancedMesh
                ref={vegg}
                args={[undefined, undefined, HUS.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={FARGE.stein} />
            </instancedMesh>
            <instancedMesh
                ref={tak}
                args={[undefined, undefined, HUS.length]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={FARGE.tak} />
            </instancedMesh>
        </group>
    );
}

function Bygg({
    pos,
    str,
    farge = '#d9c39b',
}: {
    pos: [number, number];
    str: [number, number, number];
    farge?: string;
}) {
    return (
        <group position={[pos[0], 0, pos[1]]}>
            <mesh position={[0, str[1] / 2, 0]}>
                <boxGeometry args={str} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, str[1] + 0.1, 0]}>
                <boxGeometry args={[str[0] + 0.2, 0.2, str[2] + 0.2]} />
                <meshStandardMaterial color={FARGE.tak} />
            </mesh>
        </group>
    );
}

/** Domkirken med kuppelen, sett utenfra. */
function DomkirkeUte() {
    return (
        <group position={[-2, 0, -6]}>
            <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[3, 3.2, 7]} />
                <meshStandardMaterial color="#f3eee4" />
            </mesh>
            <mesh position={[0, 3.3, 0]}>
                <boxGeometry args={[3.2, 0.2, 7.2]} />
                <meshStandardMaterial color={FARGE.tak} />
            </mesh>
            <mesh position={[0, 3.9, -4.6]}>
                <cylinderGeometry args={[2.1, 2.1, 1.6, 8]} />
                <meshStandardMaterial color="#f3eee4" />
            </mesh>
            <mesh position={[0, 4.7, -4.6]} scale={[1, 1.35, 1]}>
                <sphereGeometry args={[2.1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#c1532f" />
            </mesh>
            <mesh position={[0, 1.6, -4.6]}>
                <cylinderGeometry args={[2.1, 2.1, 3.2, 8]} />
                <meshStandardMaterial color="#f3eee4" />
            </mesh>
            <mesh position={[2.4, 3.2, 3]}>
                <boxGeometry args={[0.9, 6.4, 0.9]} />
                <meshStandardMaterial color="#f3eee4" />
            </mesh>
        </group>
    );
}

/** Rådhuset med tårnet. */
function Raadhus({ lys }: { lys: boolean }) {
    return (
        <group position={[4, 0, -1]}>
            <mesh position={[0, 1.7, 0]}>
                <boxGeometry args={[3, 3.4, 3]} />
                <meshStandardMaterial color="#c9b28a" />
            </mesh>
            <mesh position={[0.6, 5.2, 0.6]}>
                <boxGeometry args={[0.9, 3.6, 0.9]} />
                <meshStandardMaterial color="#c9b28a" />
            </mesh>
            <mesh position={[0.6, 7.15, 0.6]}>
                <boxGeometry args={[1.2, 0.4, 1.2]} />
                <meshStandardMaterial color="#a8916b" />
            </mesh>
            {lys && (
                <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[2.4, 2.9, 40]} />
                    <meshBasicMaterial color={FARGE.cosimo} />
                </mesh>
            )}
        </group>
    );
}

function Uffizi({ vis }: { vis: boolean }) {
    if (!vis) return null;
    const farge = '#e6d5b3';
    return (
        <group position={[4, 0, 3.8]}>
            {[-1.3, 1.3].map((x) => (
                <mesh key={x} position={[x, 1.2, -0.3]}>
                    <boxGeometry args={[1.1, 2.4, 4.6]} />
                    <meshStandardMaterial color={farge} />
                </mesh>
            ))}
            <mesh position={[0, 1.2, 2.3]}>
                <boxGeometry args={[3.7, 2.4, 1]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {[-1.3, 1.3].map((x) => (
                <mesh key={`t${x}`} position={[x, 2.5, -0.3]}>
                    <boxGeometry args={[1.25, 0.2, 4.8]} />
                    <meshStandardMaterial color={FARGE.tak} />
                </mesh>
            ))}
            <mesh position={[0, 2.5, 2.3]}>
                <boxGeometry args={[3.9, 0.2, 1.15]} />
                <meshStandardMaterial color={FARGE.tak} />
            </mesh>
            <mesh position={[0, 0.03, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[3.2, 3.6, 40]} />
                <meshBasicMaterial color={FARGE.gull} />
            </mesh>
        </group>
    );
}

/** Ring på bakken under noe Cosimo betalte for. */
function Gullring({ pos, r = 2 }: { pos: [number, number]; r?: number }) {
    return (
        <mesh position={[pos[0], 0.04, pos[1]]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r, r + 0.45, 40]} />
            <meshBasicMaterial color={FARGE.gull} />
        </mesh>
    );
}

/** Det nye bygget vokser opp fra beat 1. */
function NyttBygg({ beat, playing }: { beat: number; playing: boolean }) {
    const g = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = beat >= 1 ? 1 : 0.15;
        if (!g.current) return;
        g.current.scale.y = forste.current ? mal : damp(g.current.scale.y, mal, 2, dt);
        forste.current = false;
    });
    return (
        <group position={[-10, 0, -6]}>
            <group ref={g}>
                <mesh position={[0, 1.4, 0]}>
                    <boxGeometry args={[3, 2.8, 3]} />
                    <meshStandardMaterial color="#f3eee4" />
                </mesh>
                <mesh position={[0, 2.8, 0]} scale={[1, 1.2, 1]}>
                    <sphereGeometry args={[1.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#c1532f" />
                </mesh>
            </group>
            {/* Stillas rundt bygget */}
            {[
                [-1.8, -1.8],
                [1.8, -1.8],
                [-1.8, 1.8],
                [1.8, 1.8],
            ].map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x, 1.8, z]}>
                    <boxGeometry args={[0.12, 3.6, 0.12]} />
                    <meshStandardMaterial color="#8b5e34" />
                </mesh>
            ))}
        </group>
    );
}

function Statue() {
    return (
        <group position={[-5.5, 0, 3.5]}>
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[1.2, 1, 1.2]} />
                <meshStandardMaterial color="#e7e0d2" />
            </mesh>
            <group position={[0, 1, 0]}>
                <mesh position={[0, 0.75, 0]}>
                    <cylinderGeometry args={[0.25, 0.35, 1.5, 16]} />
                    <meshStandardMaterial color="#8c6a3c" />
                </mesh>
                <mesh position={[0, 1.75, 0]}>
                    <sphereGeometry args={[0.3, 32, 24]} />
                    <meshStandardMaterial color="#8c6a3c" />
                </mesh>
            </group>
        </group>
    );
}

const BOKFARGER = ['#7f1d1d', '#1e3a8a', '#166534', '#92400e', '#581c87', '#0f766e'];

function Bibliotek({ beat }: { beat: number }) {
    return (
        <group position={[-6, 0, -13]}>
            <Bygg pos={[0, 0]} str={[4, 2.4, 2.6]} farge="#e9dcc0" />
            {beat >= 2 &&
                [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <mesh
                        key={i}
                        position={[-1.6 + (i % 4) * 1.05, 0.25 + Math.floor(i / 4) * 0.5, 2.1]}
                    >
                        <boxGeometry args={[0.8, 0.45, 0.6]} />
                        <meshStandardMaterial color={BOKFARGER[i % BOKFARGER.length]} />
                    </mesh>
                ))}
        </group>
    );
}

function Landsted() {
    return (
        <group position={[-27, 0, -24]}>
            <mesh position={[0, 0, 0]} scale={[7, 3.2, 6]}>
                <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#9bb36a" />
            </mesh>
            <group position={[0, 3, 0]}>
                <Bygg pos={[0, 0]} str={[3, 1.6, 2.2]} farge="#f1e4c6" />
            </group>
            {[
                [-3.5, 1.5],
                [3.2, -1.8],
                [2.5, 2.6],
                [-2.4, -2.8],
            ].map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x, 2.4, z]}>
                    <coneGeometry args={[0.35, 2.2, 10]} />
                    <meshStandardMaterial color="#365314" />
                </mesh>
            ))}
        </group>
    );
}

function Cosimo({ beat, playing, modus }: { beat: number; playing: boolean; modus: Modus }) {
    const g = useRef<THREE.Group>(null);
    const forste = useRef(true);
    const mal = (): [number, number] => {
        if (modus !== 'byen') return [-6, 2];
        if (beat === 1) return [4, -1]; // inne i rådhuset
        if (beat === 2) return [0, 21];
        return [-6, 2];
    };
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const [x, z] = mal();
        if (!g.current) return;
        const k = forste.current;
        forste.current = false;
        g.current.position.x = k ? x : damp(g.current.position.x, x, 1.6, dt);
        g.current.position.z = k ? z : damp(g.current.position.z, z, 1.6, dt);
    });
    const [start] = useState<[number, number, number]>(() => {
        const [x, z] = mal();
        return [x, 0, z];
    });
    return (
        <group ref={g} position={start}>
            <Figur farge={FARGE.cosimo} skala={1.6} />
        </group>
    );
}

function By({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    return (
        <group>
            <hemisphereLight args={['#ffffff', '#b8a88c', 1.5]} />
            <directionalLight position={[20, 30, 15]} intensity={1.2} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <planeGeometry args={[140, 140]} />
                <meshStandardMaterial color="#d6c79c" />
            </mesh>
            {/* Elva Arno */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, ELV_Z]}>
                <planeGeometry args={[140, 3.6]} />
                <meshStandardMaterial color="#4f8fbf" />
            </mesh>
            {/* Bymuren */}
            <mesh position={[SENTRUM[0], 0.8, SENTRUM[1]]}>
                <cylinderGeometry args={[MUR_R, MUR_R, 1.6, 64, 1, true]} />
                <meshStandardMaterial color="#b9a27a" side={THREE.DoubleSide} />
            </mesh>
            {/* Porten i sør */}
            <mesh position={[0, 1.3, 16]}>
                <boxGeometry args={[2.6, 2.6, 1.4]} />
                <meshStandardMaterial color="#a8916b" />
            </mesh>
            <Hus />
            <DomkirkeUte />
            <Raadhus lys={modus === 'byen' && beat === 1} />
            <Bygg pos={[-6, -0.5]} str={[3, 2.6, 3]} farge="#b89c74" />
            <Bygg pos={[7, -8]} str={[2.6, 2.2, 2.6]} farge="#a3a3a3" />
            <Bygg pos={[-9, 4]} str={[2.6, 2.2, 2.6]} farge="#a3a3a3" />
            {modus === 'byen' && <Cosimo beat={beat} playing={playing} modus={modus} />}
            {modus === 'kunst' && (
                <>
                    <NyttBygg beat={beat} playing={playing} />
                    <Statue />
                    <Bibliotek beat={beat} />
                    <Landsted />
                    {beat === 0 && (
                        <>
                            <Gullring pos={[-10, -6]} r={2.4} />
                            <Gullring pos={[-5.5, 3.5]} r={1.2} />
                            <Gullring pos={[-6, -13]} r={2.6} />
                        </>
                    )}
                </>
            )}
            {modus === 'uffizi' && (
                <>
                    <Statue />
                    <Bibliotek beat={0} />
                </>
            )}
            <Uffizi vis={modus === 'uffizi' && beat >= 2} />

            {/* Merkelapper */}
            {modus === 'byen' && beat === 0 && (
                <>
                    <Merke pos={[-6, 4.6, -0.5]} tekst="Cosimo" farge={FARGE.cosimo} />
                    <Merke pos={[7, 4, -8]} tekst="Andre rike familier" farge="#525252" />
                    <Merke pos={[-9, 4, 4]} tekst="Andre rike familier" farge="#525252" />
                </>
            )}
            {modus === 'byen' && beat === 1 && (
                <Merke
                    pos={[3.2, 4.2, 1.5]}
                    tekst="Rådhuset"
                    liten="Cosimo sitter fanget"
                    farge={FARGE.cosimo}
                />
            )}
            {modus === 'byen' && beat === 2 && (
                <>
                    <Merke
                        pos={[0, 4.5, 21]}
                        tekst="Cosimo"
                        liten="kastet ut av byen"
                        farge={FARGE.cosimo}
                    />
                </>
            )}
            {modus === 'byen' && beat === 3 && (
                <Merke
                    pos={[-6, 4.8, 2]}
                    tekst="Cosimo er hjemme igjen"
                    liten="tilhengerne vant valget"
                    farge={FARGE.cosimo}
                />
            )}
            {modus === 'kunst' && beat === 0 && (
                <>
                    <Merke pos={[-10, 4.5, -6]} tekst="Bygninger" farge={FARGE.gull} />
                    <Merke pos={[-5.5, 4, 3.5]} tekst="Kunst" farge={FARGE.gull} />
                    <Merke pos={[-6, 4.5, -13]} tekst="Bøker" farge={FARGE.gull} />
                </>
            )}
            {modus === 'kunst' && beat === 1 && (
                <>
                    <Merke
                        pos={[-10, 5.4, -6]}
                        tekst="Arkitekten Brunelleschi"
                        liten="betalt av Cosimo"
                        farge={FARGE.gull}
                    />
                    <Merke
                        pos={[-5.5, 3.6, 3.5]}
                        tekst="Billedhuggeren Donatello"
                        liten="betalt av Cosimo"
                        farge={FARGE.gull}
                    />
                </>
            )}
            {modus === 'kunst' && beat === 2 && (
                <Merke
                    pos={[-6, 3.9, -12]}
                    tekst="Håndskrevne bøker"
                    liten="starten på et bibliotek"
                    farge={FARGE.gull}
                />
            )}
            {modus === 'kunst' && beat === 3 && (
                <Merke
                    pos={[-27, 7.4, -24]}
                    tekst="Landstedet"
                    liten="Ficino leder en skole om Platon"
                    farge={FARGE.gull}
                />
            )}
            {modus === 'uffizi' && (beat === 2 || beat === 3) && (
                <Merke
                    pos={[4, beat === 2 ? 4.4 : 3.6, 4]}
                    tekst={beat === 2 ? 'Samlingen gis til staten' : 'Uffizi'}
                    liten={beat === 2 ? '1737' : 'bygd som kontorer'}
                    farge={FARGE.gull}
                />
            )}
        </group>
    );
}

/* --------------------------------- SCENEN ---------------------------------- */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b, t) => kamera(modus, b, t), beat, playing);
    return (
        <>
            <color attach="background" args={[BAKGRUNN[modus]]} />
            <fog attach="fog" args={[BAKGRUNN[modus], 60, 160]} />
            {modus === 'domkirke' ? (
                <Domkirke beat={beat} playing={playing} />
            ) : (
                <By modus={modus} beat={beat} playing={playing} />
            )}
        </>
    );
}

function overskrift(modus: Modus, beat: number): string | null {
    if (modus === 'domkirke') {
        if (beat === 0) return 'Domkirken i Firenze, påsken 1478';
        return null;
    }
    if (modus === 'byen') return beat === 0 ? 'Firenze: Cosimo får fiender' : null;
    if (modus === 'kunst') return beat === 0 ? 'Cosimos penger: kunst, bygninger, bøker' : null;
    if (beat === 0) return 'Storhertuger av Toscana, 1500-tallet';
    return null;
}

const AAR_FRA = 1434;
const AAR_TIL = 1737;

/** Linja 1434-1737 i uffizi-modusen. */
function Styretid({ beat }: { beat: number }) {
    return (
        <div className="absolute inset-x-0 flex justify-center" style={{ bottom: '6%' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl px-6 py-3 shadow-xl"
                style={{ background: 'rgba(255,255,255,0.95)', width: '62%' }}
            >
                <div className="text-2xl font-bold text-center" style={{ color: '#0f172a' }}>
                    Medici styrer Firenze
                </div>
                <div className="relative mt-2" style={{ height: 22 }}>
                    <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 1.6, ease: 'easeOut' }}
                        className="absolute left-0 top-0 h-full rounded-full"
                        style={{ background: FARGE.cosimo }}
                    />
                </div>
                <div
                    className="flex justify-between mt-1 text-2xl font-black"
                    style={{ color: '#0f172a' }}
                >
                    <span>{AAR_FRA}</span>
                    <span
                        className="text-xl font-semibold self-center"
                        style={{ color: '#475569' }}
                    >
                        {beat >= 1 ? 'bare to korte avbrudd' : ''}
                    </span>
                    <span>{AAR_TIL}</span>
                </div>
            </motion.div>
        </div>
    );
}

function Malerier() {
    const bilder = [
        {
            tittel: "Venus' fødsel",
            bak: 'linear-gradient(180deg,#bfe3ea 0%,#8cc7d6 55%,#e9d8b4 100%)',
        },
        { tittel: 'Våren', bak: 'linear-gradient(180deg,#1f3b2a 0%,#3d6b3f 60%,#6b8f4e 100%)' },
    ];
    return (
        <div className="absolute inset-x-0 flex justify-center gap-8" style={{ top: '14%' }}>
            {bilder.map((b, i) => (
                <motion.div
                    key={b.tittel}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.5 }}
                    className="rounded-xl p-3 shadow-2xl"
                    style={{ background: '#7c5a1e' }}
                >
                    <div
                        style={{ width: 230, height: 150, background: b.bak }}
                        className="rounded"
                    />
                    <div
                        className="mt-2 rounded-lg px-2 py-1 text-center"
                        style={{ background: 'rgba(255,255,255,0.95)' }}
                    >
                        <div className="text-2xl font-bold" style={{ color: '#0f172a' }}>
                            {b.tittel}
                        </div>
                        <div className="text-lg font-semibold" style={{ color: '#475569' }}>
                            Botticelli
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}

export function MediciFirenze({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'domkirke';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const tittel = overskrift(modus, beat);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 30, 30] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence>
                {tittel && (
                    <div
                        key={tittel}
                        className="absolute inset-x-0 flex justify-center"
                        style={{ top: '5%' }}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-2xl px-6 py-2 shadow-xl text-3xl font-black"
                            style={{ background: 'rgba(255,255,255,0.95)', color: '#0f172a' }}
                        >
                            {tittel}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            {modus === 'domkirke' && beat === 4 && (
                <div className="absolute inset-x-0 flex justify-center gap-6" style={{ top: '6%' }}>
                    {[
                        { t: 'Bak planen: Pazzi', l: 'en rivaliserende familie', f: '#525252' },
                        { t: 'Paven i Roma', l: 'støttet Pazzi', f: '#7c2d12' },
                    ].map((k, i) => (
                        <motion.div
                            key={k.t}
                            initial={{ opacity: 0, y: -14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + i * 0.6 }}
                            className="rounded-2xl px-5 py-2 shadow-xl"
                            style={{
                                background: 'rgba(255,255,255,0.96)',
                                borderLeft: `8px solid ${k.f}`,
                            }}
                        >
                            <div className="text-3xl font-black" style={{ color: '#0f172a' }}>
                                {k.t}
                            </div>
                            <div className="text-xl font-semibold" style={{ color: '#475569' }}>
                                {k.l}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
            {modus === 'uffizi' && beat === 1 && <Styretid beat={beat} />}
            {modus === 'uffizi' && beat === 4 && <Malerier />}
        </div>
    );
}
