import { useMemo, useRef, type CSSProperties, type MutableRefObject, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Billboard, Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke, Merke } from './Brikke';
import { damp, FARGE, JA, NEI, useBeatTid, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Et langt bord dekket til fest, med de samme rettene i alle modusene. Ringen under hver rett
 * sier hva tradisjonen i scenen mener om den: grønn er lov, rød med forbudsskilt er forbudt,
 * gul er «avhenger av hvem du spør».
 *
 * «aapning»: kua (mange hinduer), grisen (jøder og muslimer) og alt som måtte dø (buddhist).
 * «kosher»: klover og drøv, finner og skjell, gris og skalldyr ut, og bordet som deles i to
 * når melk og kjøtt ikke skal blandes.
 * «halal»: det Koranen anbefaler, det som er forbudt, og alkohol.
 * «langar»: bordet forsvinner, og folk setter seg side om side på gulvet rundt felleskjøkkenet.
 */

type Modus = 'aapning' | 'kosher' | 'halal' | 'langar';
type Status = 'n' | 'ja' | 'nei' | 'tvil' | 'fri' | 'av';
type RettId =
    | 'svin'
    | 'biff'
    | 'lam'
    | 'blod'
    | 'fisk'
    | 'reker'
    | 'gronn'
    | 'melk'
    | 'vin'
    | 'kaffe';

const RETTER: { id: RettId; x: number }[] = [
    { id: 'svin', x: -6 },
    { id: 'biff', x: -4.5 },
    { id: 'lam', x: -3 },
    { id: 'blod', x: -1.5 },
    { id: 'fisk', x: 0 },
    { id: 'reker', x: 1.5 },
    { id: 'gronn', x: 3 },
    { id: 'melk', x: 4.5 },
    { id: 'vin', x: 5.75 },
    { id: 'kaffe', x: 6.85 },
];

const KJOTT: RettId[] = ['svin', 'biff', 'lam', 'blod', 'fisk', 'reker'];
const BORD_Y = 1;
const RETT_Z = 0.35;

function status(modus: Modus, beat: number, id: RettId): Status {
    if (modus === 'aapning') {
        if (beat === 1 && id === 'biff') return 'nei';
        if (beat === 2 && id === 'svin') return 'nei';
        if (beat >= 3 && KJOTT.includes(id)) return 'tvil';
        return 'n';
    }
    if (modus === 'kosher') {
        // Melkesiden viser bare melka, så eleven ser to sider: kjøtt og melk.
        if (beat >= 5 && ['fisk', 'reker', 'gronn', 'vin', 'kaffe'].includes(id)) return 'av';
        if (beat >= 2 && (id === 'biff' || id === 'lam')) return 'ja';
        if (beat >= 3 && (id === 'fisk' || id === 'gronn')) return 'ja';
        if (beat >= 4 && (id === 'svin' || id === 'reker')) return 'nei';
        if (beat >= 5 && id === 'melk') return 'ja';
        return 'n';
    }
    if (modus === 'halal') {
        if (beat >= 1 && (id === 'gronn' || id === 'lam')) return 'ja';
        if (beat >= 2 && (id === 'svin' || id === 'blod')) return 'nei';
        if (beat >= 3 && id === 'vin') return 'nei';
        return 'n';
    }
    if (beat === 1) return 'fri';
    return 'n';
}

const RING: Record<Status, string> = {
    n: '#e7e5e4',
    ja: JA,
    nei: NEI,
    tvil: '#f59e0b',
    fri: '#94a3b8',
    av: '#e7e5e4',
};

/** Kosher, siste beat: bordet deles, kjøttet til venstre og melka til høyre. */
const delt = (modus: Modus, beat: number) => modus === 'kosher' && beat >= 5;
const forskyv = (x: number, deles: boolean) => (deles ? (x < -0.75 ? -1 : 1) : 0);

interface Mal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kamera(modus: Modus, beat: number, rawT: number): Mal {
    const t = Math.min(rawT, 20);
    const oversikt = { pos: v(0, 5.6, 9.6), se: v(0, 0.9, 0.4) };
    if (modus === 'aapning') {
        switch (beat) {
            case 0:
                return { pos: v(-4 + rolig(t) * 0.25, 4, 7), se: v(-2 + rolig(t) * 0.25, 1, 0) };
            case 1:
                return { pos: v(-3, 3.4, 5.2), se: v(-4.5, 1.1, 0) };
            case 2:
                return { pos: v(-4.5, 3.4, 5.2), se: v(-6, 1.1, 0) };
            default:
                return { pos: v(-0.3 + rolig(t) * 0.04, 5.4, 9), se: v(-0.3, 0.9, 0.3) };
        }
    }
    if (modus === 'kosher') {
        switch (beat) {
            case 0:
                return { pos: v(-1.5 + rolig(t) * 0.12, 5.6, 9.6), se: v(0, 0.9, 0.4) };
            case 1:
                return oversikt;
            case 2:
                return { pos: v(-3.75, 3.8, 6.2), se: v(-3.75, 1, 0) };
            case 3:
                return { pos: v(1.5, 3.8, 6.4), se: v(1.5, 1, 0) };
            case 4:
                return { pos: v(-2.2, 5, 8.6), se: v(-2.2, 1, 0.3) };
            default:
                return { pos: v(0, 6.4, 11), se: v(0, 0.9, 0) };
        }
    }
    if (modus === 'halal') {
        switch (beat) {
            case 0:
                return { pos: v(1.5 - rolig(t) * 0.12, 5.6, 9.6), se: v(0, 0.9, 0.4) };
            case 1:
                return { pos: v(0, 4.6, 8.4), se: v(0, 1, 0.3) };
            case 2:
                return { pos: v(-3.75, 4.4, 7.4), se: v(-3.75, 1, 0.3) };
            case 3:
                return { pos: v(5, 3.4, 5.4), se: v(5.75, 1.2, 0) };
            default:
                return { pos: v(-1.6, 3.2, 4.8), se: v(-3, 1.1, 0) };
        }
    }
    switch (beat) {
        case 0:
        case 1:
            return oversikt;
        case 2:
            return { pos: v(4.5, 5.2, 8.5), se: v(5.5, 0.6, 0) };
        case 3:
            return { pos: v(0, 4.4, 9.4), se: v(0, 0.4, 0) };
        default:
            return { pos: v(0, 13, 6), se: v(0.6, 0, 0) };
    }
}

/** Skalerer en gruppe mot 1 eller 0. */
function useSkala(vis: boolean, hopp: MutableRefObject<boolean>) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const mal = vis ? 1 : 0.0001;
        const s = hopp.current
            ? mal
            : g.scale.x + (mal - g.scale.x) * damp(3, Math.min(rawDt, 0.05));
        g.scale.setScalar(s);
        g.visible = s > 0.002;
    });
    return ref;
}

/* ------------------------------------ RETTENE ----------------------------------- */

function Tallerken() {
    return (
        <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.58, 0.52, 0.06, 32]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
    );
}

function Innhold({ id }: { id: RettId }) {
    switch (id) {
        case 'svin':
            return (
                <group>
                    <Tallerken />
                    <mesh position={[0, 0.26, 0]} scale={[0.48, 0.26, 0.34]}>
                        <sphereGeometry args={[1, 32, 24]} />
                        <meshStandardMaterial color="#f4a3a3" roughness={0.6} />
                    </mesh>
                    <mesh position={[0.36, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.1, 0.12, 0.1, 16]} />
                        <meshStandardMaterial color="#ee8f8f" />
                    </mesh>
                </group>
            );
        case 'biff':
            return (
                <group>
                    <Tallerken />
                    <mesh position={[0, 0.15, 0]}>
                        <boxGeometry args={[0.7, 0.18, 0.45]} />
                        <meshStandardMaterial color="#7c2d12" roughness={0.8} />
                    </mesh>
                    <mesh position={[0, 0.15, 0.24]}>
                        <boxGeometry args={[0.7, 0.18, 0.05]} />
                        <meshStandardMaterial color="#fde7c8" />
                    </mesh>
                </group>
            );
        case 'lam':
            return (
                <group>
                    <Tallerken />
                    <mesh position={[-0.08, 0.2, 0]} scale={[0.36, 0.2, 0.26]}>
                        <sphereGeometry args={[1, 32, 24]} />
                        <meshStandardMaterial color="#a16207" roughness={0.7} />
                    </mesh>
                    <mesh position={[0.36, 0.22, 0]} rotation={[0, 0, Math.PI / 2.4]}>
                        <cylinderGeometry args={[0.04, 0.04, 0.4, 12]} />
                        <meshStandardMaterial color="#fafaf9" />
                    </mesh>
                </group>
            );
        case 'blod':
            return (
                <group>
                    <Tallerken />
                    {[-0.26, 0, 0.26].map((x) => (
                        <mesh key={x} position={[x, 0.1, 0]} rotation={[0, 0, 0.25]}>
                            <cylinderGeometry args={[0.19, 0.19, 0.08, 24]} />
                            <meshStandardMaterial color="#4c0519" roughness={0.9} />
                        </mesh>
                    ))}
                </group>
            );
        case 'fisk':
            return (
                <group>
                    <Tallerken />
                    <mesh position={[-0.05, 0.16, 0]} scale={[0.46, 0.12, 0.17]}>
                        <sphereGeometry args={[1, 32, 24]} />
                        <meshStandardMaterial color="#94a3b8" metalness={0.3} roughness={0.4} />
                    </mesh>
                    <mesh position={[0.48, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <coneGeometry args={[0.16, 0.2, 3]} />
                        <meshStandardMaterial color="#64748b" />
                    </mesh>
                </group>
            );
        case 'reker':
            return (
                <group>
                    <Tallerken />
                    {[
                        [-0.22, -0.12],
                        [0.18, -0.15],
                        [-0.05, 0.16],
                        [0.26, 0.17],
                    ].map(([x, z], i) => (
                        <mesh key={i} position={[x, 0.1, z]} rotation={[Math.PI / 2, 0, i * 1.4]}>
                            <torusGeometry args={[0.12, 0.055, 10, 20, Math.PI * 1.3]} />
                            <meshStandardMaterial color="#fb923c" />
                        </mesh>
                    ))}
                </group>
            );
        case 'gronn':
            return (
                <group>
                    <Tallerken />
                    {[
                        [-0.2, -0.1, '#16a34a', 0.17],
                        [0.15, -0.14, '#22c55e', 0.15],
                        [0.02, 0.18, '#ef4444', 0.14],
                        [0.3, 0.12, '#f97316', 0.12],
                        [-0.28, 0.2, '#65a30d', 0.13],
                    ].map(([x, z, c, r], i) => (
                        <mesh key={i} position={[x as number, 0.18, z as number]}>
                            <sphereGeometry args={[r as number, 24, 16]} />
                            <meshStandardMaterial color={c as string} roughness={0.6} />
                        </mesh>
                    ))}
                </group>
            );
        case 'melk':
            return (
                <group>
                    <mesh position={[0, 0.32, 0]}>
                        <cylinderGeometry args={[0.2, 0.24, 0.64, 24]} />
                        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
                    </mesh>
                    <mesh position={[0, 0.66, 0]}>
                        <cylinderGeometry args={[0.13, 0.2, 0.08, 24]} />
                        <meshStandardMaterial color="#e2e8f0" />
                    </mesh>
                </group>
            );
        case 'vin':
            return (
                <group>
                    <mesh position={[0, 0.02, 0]}>
                        <cylinderGeometry args={[0.16, 0.16, 0.03, 20]} />
                        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.7} />
                    </mesh>
                    <mesh position={[0, 0.2, 0]}>
                        <cylinderGeometry args={[0.025, 0.025, 0.35, 10]} />
                        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.7} />
                    </mesh>
                    <mesh position={[0, 0.5, 0]}>
                        <cylinderGeometry args={[0.19, 0.1, 0.3, 24]} />
                        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.45} />
                    </mesh>
                    <mesh position={[0, 0.45, 0]}>
                        <cylinderGeometry args={[0.16, 0.1, 0.18, 24]} />
                        <meshStandardMaterial color="#9f1239" />
                    </mesh>
                </group>
            );
        case 'kaffe':
            return (
                <group>
                    <mesh position={[0, 0.02, 0]}>
                        <cylinderGeometry args={[0.3, 0.28, 0.03, 24]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                    <mesh position={[0, 0.15, 0]}>
                        <cylinderGeometry args={[0.17, 0.14, 0.24, 24]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                    <mesh position={[0, 0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.15, 24]} />
                        <meshStandardMaterial color="#422006" />
                    </mesh>
                    <mesh position={[0.2, 0.15, 0]}>
                        <torusGeometry args={[0.07, 0.025, 8, 16]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                </group>
            );
    }
}

/** Rødt forbudsskilt som alltid står vendt mot kameraet. */
function Forbud() {
    return (
        <Billboard>
            <mesh>
                <circleGeometry args={[0.34, 32]} />
                <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
                <torusGeometry args={[0.32, 0.06, 8, 40]} />
                <meshBasicMaterial color={NEI} />
            </mesh>
            <mesh position={[0, 0, 0.02]} rotation={[0, 0, -Math.PI / 4]}>
                <boxGeometry args={[0.62, 0.09, 0.02]} />
                <meshBasicMaterial color={NEI} />
            </mesh>
        </Billboard>
    );
}

function Rett({
    id,
    x,
    st,
    deles,
    hopp,
}: {
    id: RettId;
    x: number;
    st: Status;
    deles: boolean;
    hopp: MutableRefObject<boolean>;
}) {
    const ref = useRef<THREE.Group>(null);
    const skilt = useSkala(st === 'nei', hopp);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const k = hopp.current ? 1 : damp(3, Math.min(rawDt, 0.05));
        const mx = x + forskyv(x, deles);
        const my = BORD_Y + (st === 'ja' ? 0.12 : 0);
        const ms = st === 'nei' ? 0.85 : st === 'av' ? 0.0001 : 1;
        g.position.x += (mx - g.position.x) * k;
        g.position.y += (my - g.position.y) * k;
        g.scale.setScalar(g.scale.x + (ms - g.scale.x) * k);
    });
    const farge = RING[st];
    return (
        <group ref={ref} position={[x, BORD_Y, RETT_Z]}>
            <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.66, 0.06, 8, 40]} />
                <meshStandardMaterial
                    color={farge}
                    emissive={farge}
                    emissiveIntensity={st === 'n' ? 0 : 0.5}
                />
            </mesh>
            <Innhold id={id} />
            <group ref={skilt} position={[0, 1.35, 0]}>
                <Forbud />
            </group>
        </group>
    );
}

/* ------------------------------------ BORDET ----------------------------------- */

function Bordhalvdel({
    side,
    deles,
    hopp,
}: {
    side: -1 | 1;
    deles: boolean;
    hopp: MutableRefObject<boolean>;
}) {
    const ref = useRef<THREE.Group>(null);
    const start = side * 3.9;
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const k = hopp.current ? 1 : damp(3, Math.min(rawDt, 0.05));
        const mal = start + (deles ? side * 1 : 0);
        g.position.x += (mal - g.position.x) * k;
    });
    return (
        <group ref={ref} position={[start, 0, 0]}>
            <mesh position={[0, BORD_Y - 0.08, 0]}>
                <boxGeometry args={[7.8, 0.16, 3.2]} />
                <meshStandardMaterial color="#b07a4a" roughness={0.8} />
            </mesh>
            {/* Duken */}
            <mesh position={[0, BORD_Y + 0.005, 0]}>
                <boxGeometry args={[7.6, 0.01, 2.4]} />
                <meshStandardMaterial color="#fffbeb" roughness={1} />
            </mesh>
            {[-3.6, 3.6].map((x) =>
                [-1.3, 1.3].map((z) => (
                    <mesh key={`${x}-${z}`} position={[x, (BORD_Y - 0.16) / 2, z]}>
                        <boxGeometry args={[0.18, BORD_Y - 0.16, 0.18]} />
                        <meshStandardMaterial color="#8a5a33" />
                    </mesh>
                ))
            )}
        </group>
    );
}

/** To sett kjeler: rødt lokk for kjøtt, blått for melk. */
function Kjeler({ x, farge }: { x: number; farge: string }) {
    return (
        <group position={[x, BORD_Y, -0.85]}>
            {[-0.45, 0.45].map((dx, i) => (
                <group key={dx} position={[dx, 0, 0]} scale={i === 0 ? 1 : 0.8}>
                    <mesh position={[0, 0.22, 0]}>
                        <cylinderGeometry args={[0.32, 0.3, 0.44, 24]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
                    </mesh>
                    <mesh position={[0, 0.47, 0]}>
                        <cylinderGeometry args={[0.33, 0.33, 0.06, 24]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                    <mesh position={[0, 0.54, 0]}>
                        <sphereGeometry args={[0.06, 16, 12]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function Bordet({
    modus,
    beat,
    hopp,
}: {
    modus: Modus;
    beat: number;
    hopp: MutableRefObject<boolean>;
}) {
    const deles = delt(modus, beat);
    const bord = useSkala(!(modus === 'langar' && beat >= 2), hopp);
    const kjeler = useSkala(deles, hopp);
    return (
        <group ref={bord}>
            <Bordhalvdel side={-1} deles={deles} hopp={hopp} />
            <Bordhalvdel side={1} deles={deles} hopp={hopp} />
            {RETTER.map((r) => (
                <Rett
                    key={r.id}
                    id={r.id}
                    x={r.x}
                    st={status(modus, beat, r.id)}
                    deles={deles}
                    hopp={hopp}
                />
            ))}
            <group ref={kjeler}>
                <Kjeler x={-4.4} farge={NEI} />
                <Kjeler x={4.4} farge="#2563eb" />
            </group>
        </group>
    );
}

/* ------------------------------------ LANGAR ----------------------------------- */

const PLASSER = Array.from({ length: 16 }, (_, i) => ({
    x: -5.6 + (i % 8) * 1.6,
    z: i < 8 ? 2.1 : -2.1,
}));
const KLAER = [
    '#f97316',
    '#2563eb',
    '#f8fafc',
    '#16a34a',
    '#eab308',
    '#7c3aed',
    '#0891b2',
    '#e11d48',
];
const HUD = ['#8d5524', '#c68642', '#e0ac69', '#f1c27d', '#a0522d'];

function Person({ x, z, i }: { x: number; z: number; i: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.34, 0]}>
                <cylinderGeometry args={[0.24, 0.34, 0.68, 20]} />
                <meshStandardMaterial color={KLAER[i % KLAER.length]} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.88, 0]}>
                <sphereGeometry args={[0.21, 32, 24]} />
                <meshStandardMaterial color={HUD[(i * 3) % HUD.length]} roughness={0.7} />
            </mesh>
            {/* Beina i kryss foran seg, inn mot midten */}
            <mesh position={[0, 0.1, z > 0 ? -0.32 : 0.32]}>
                <boxGeometry args={[0.6, 0.2, 0.36]} />
                <meshStandardMaterial color={KLAER[(i + 3) % KLAER.length]} roughness={0.8} />
            </mesh>
        </group>
    );
}

function Langar({ beat, hopp }: { beat: number; hopp: MutableRefObject<boolean> }) {
    const gulv = useSkala(beat >= 2, hopp);
    const folk = useSkala(beat >= 3, hopp);
    return (
        <group>
            <group ref={gulv}>
                {/* To lange matter på gulvet */}
                {[2.1, -2.1].map((z) => (
                    <mesh key={z} position={[0, 0.02, z * 0.82]} rotation={[-Math.PI / 2, 0, 0]}>
                        <planeGeometry args={[13.8, 1.6]} />
                        <meshStandardMaterial color="#e2e8f0" roughness={1} />
                    </mesh>
                ))}
                {/* Felleskjøkkenet: en stor gryte */}
                <group position={[7.4, 0, 0]}>
                    <mesh position={[0, 0.6, 0]}>
                        <cylinderGeometry args={[1, 0.9, 1.2, 32, 1, true]} />
                        <meshStandardMaterial
                            color="#cbd5e1"
                            metalness={0.2}
                            roughness={0.4}
                            side={THREE.DoubleSide}
                        />
                    </mesh>
                    <mesh position={[0, 0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.96, 32]} />
                        <meshStandardMaterial color="#ca8a04" />
                    </mesh>
                    <mesh position={[0, 1.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[1, 0.06, 8, 40]} />
                        <meshStandardMaterial color="#64748b" metalness={0.6} />
                    </mesh>
                </group>
            </group>
            <group ref={folk}>
                {PLASSER.map((p, i) => (
                    <group key={i}>
                        <Person x={p.x} z={p.z} i={i} />
                        <group position={[p.x, 0.02, p.z > 0 ? 1.1 : -1.1]}>
                            <mesh position={[0, 0.03, 0]}>
                                <cylinderGeometry args={[0.32, 0.28, 0.05, 24]} />
                                <meshStandardMaterial color="#e2e8f0" metalness={0.4} />
                            </mesh>
                            <mesh position={[0, 0.07, 0]}>
                                <cylinderGeometry args={[0.2, 0.2, 0.04, 20]} />
                                <meshStandardMaterial color="#ca8a04" />
                            </mesh>
                        </group>
                    </group>
                ))}
            </group>
        </group>
    );
}

/* ------------------------------------ SCENEN ----------------------------------- */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { tid, hopp } = useBeatTid(beat, playing);
    const fokus = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = kamera(modus, beat, tid.current);
        if (forste.current || (hopp.current && !playing)) {
            camera.position.copy(mal.pos);
            fokus.current.copy(mal.se);
            forste.current = false;
        } else {
            const k = playing ? damp(1.3, dt) : 1;
            camera.position.lerp(mal.pos, k);
            fokus.current.lerp(mal.se, k);
        }
        camera.lookAt(fokus.current);
    });
    const farge = '#f3e8d8';
    const deles = delt(modus, beat);
    return (
        <>
            <color attach="background" args={[farge]} />
            <fog attach="fog" args={[farge, 30, 70]} />
            <hemisphereLight args={['#fff7ed', '#a8a29e', 1.2]} />
            <directionalLight position={[6, 14, 10]} intensity={1.4} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[80, 80]} />
                <meshStandardMaterial color="#d6c2a5" roughness={1} />
            </mesh>
            <mesh position={[0, 6, -7]}>
                <planeGeometry args={[80, 14]} />
                <meshStandardMaterial color="#efe3cf" roughness={1} />
            </mesh>
            <Bordet modus={modus} beat={beat} hopp={hopp} />
            {modus === 'langar' && <Langar beat={beat} hopp={hopp} />}
            {deles && (
                <>
                    <Html position={[-4.4 - 1, 2.6, -0.85]} center zIndexRange={[20, 0]}>
                        <Merke tekst="Kjøtt" farge={NEI} />
                    </Html>
                    <Html position={[4.4 + 1, 2.6, -0.85]} center zIndexRange={[20, 0]}>
                        <Merke tekst="Melk" farge="#2563eb" />
                    </Html>
                </>
            )}
        </>
    );
}

/* ------------------------------------ KORTENE ----------------------------------- */

const TEKST: Record<Modus, string[]> = {
    aapning: [
        'Ett bord, mange regler',
        'For mange hinduer: kua er hellig',
        'For jøder og muslimer: ikke grisen',
        'For en buddhist: noe måtte dø',
    ],
    kosher: [
        'Jødedommen: kosher',
        'Kosher: mat du har lov til å spise',
        'Dyr på land',
        'Fisk og alt som vokser',
        'Ikke kosher',
        'Melk og kjøtt: aldri sammen',
    ],
    halal: [
        'Islam: halal og haram',
        'Det Koranen anbefaler',
        'Haram: forbudt',
        'Alkohol: strengt forbudt',
        'Når et dyr slaktes',
    ],
    langar: [
        'Sikhismen: ingen faste matregler',
        'Hver enkelt velger selv',
        'Langar: et felleskjøkken',
        'Side om side på gulvet',
        'Hvem får spise sammen?',
    ],
};

function Kort({ children, plass }: { children: ReactNode; plass: CSSProperties }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute px-6 py-4 rounded-2xl bg-white/95 shadow-xl"
            style={plass}
        >
            {children}
        </motion.div>
    );
}

const NEDE: CSSProperties = { left: '4%', bottom: '7%' };

function Linje({
    children,
    farge = '#0f172a',
    liten,
}: {
    children: ReactNode;
    farge?: string;
    liten?: boolean;
}) {
    return (
        <div
            className={liten ? 'text-2xl font-bold' : 'text-3xl font-black'}
            style={{ color: farge }}
        >
            {children}
        </div>
    );
}

function Kortene({ modus, beat }: { modus: Modus; beat: number }) {
    const k = `${modus}-${beat}`;
    let innhold: ReactNode = null;
    if (modus === 'aapning' && beat === 3) {
        innhold = (
            <>
                <Linje farge={FARGE.buddhist}>Ikke hvilket dyr,</Linje>
                <Linje farge={FARGE.buddhist}>men at noe måtte dø</Linje>
            </>
        );
    } else if (modus === 'kosher' && beat === 1) {
        innhold = (
            <>
                <Linje liten farge="#64748b">
                    Reglene står i
                </Linje>
                <Linje farge={FARGE.jodisk}>Mosebøkene</Linje>
            </>
        );
    } else if (modus === 'kosher' && beat === 2) {
        innhold = (
            <>
                <Linje farge={JA}>Delte klover</Linje>
                <Linje farge={JA}>og tygger drøv</Linje>
            </>
        );
    } else if (modus === 'kosher' && beat === 3) {
        innhold = (
            <>
                <Linje farge={JA}>Fisk med finner og skjell</Linje>
                <Linje farge={JA}>og alt som vokser</Linje>
            </>
        );
    } else if (modus === 'kosher' && beat === 4) {
        innhold = (
            <>
                <Linje liten farge="#64748b">
                    Ikke kosher:
                </Linje>
                <Linje farge={NEI}>gris, kamel, hare</Linje>
                <Linje farge={NEI}>og skalldyr</Linje>
            </>
        );
    } else if (modus === 'kosher' && beat === 5) {
        innhold = (
            <>
                <Linje liten farge="#64748b">
                    I ortodokse hjem:
                </Linje>
                <Linje farge={FARGE.jodisk}>to sett kjeler og bestikk</Linje>
            </>
        );
    } else if (modus === 'halal' && beat === 0) {
        innhold = (
            <>
                <Linje farge={JA}>Halal = tillatt</Linje>
                <Linje farge={NEI}>Haram = forbudt</Linje>
            </>
        );
    } else if (modus === 'halal' && beat === 1) {
        innhold = (
            <>
                <Linje liten farge="#64748b">
                    Koranen anbefaler:
                </Linje>
                <Linje farge={JA}>mat som vokser</Linje>
                <Linje farge={JA}>sau, geit og kamel</Linje>
            </>
        );
    } else if (modus === 'halal' && beat === 2) {
        innhold = (
            <>
                <Linje liten farge="#64748b">
                    Forbudt:
                </Linje>
                <Linje farge={NEI}>svinekjøtt og blod</Linje>
                <Linje farge={NEI}>selvdøde dyr og rovdyr</Linje>
            </>
        );
    } else if (modus === 'halal' && beat === 4) {
        innhold = (
            <>
                <Linje farge={FARGE.islam}>Guds navn blir sagt</Linje>
                <Linje farge={FARGE.islam}>og blodet renner ut</Linje>
            </>
        );
    } else if (modus === 'langar' && beat === 0) {
        innhold = (
            <>
                <Linje liten farge="#64748b">
                    Sikher holder seg unna
                </Linje>
                <Linje farge={FARGE.sikh}>tobakk</Linje>
            </>
        );
    } else if (modus === 'langar' && beat === 1) {
        innhold = (
            <>
                <Linje liten farge="#64748b">
                    Ingen faste regler om mat:
                </Linje>
                <Linje farge={FARGE.sikh}>sikher spiser svært ulikt</Linje>
            </>
        );
    } else if (modus === 'langar' && beat === 2) {
        innhold = (
            <>
                <Linje liten farge="#64748b">
                    I hver gurdwara
                </Linje>
                <Linje farge={FARGE.sikh}>maten deles ut gratis</Linje>
            </>
        );
    } else if (modus === 'langar' && beat === 3) {
        innhold = (
            <>
                <Linje farge={FARGE.sikh}>Alle like mye verdt</Linje>
            </>
        );
    }
    return (
        <AnimatePresence>
            {innhold && (
                <Kort key={k} plass={NEDE}>
                    {innhold}
                </Kort>
            )}
        </AnimatePresence>
    );
}

export function MatBordet3D({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'aapning';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [0, 7.5, 12.5] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Kortene modus={modus} beat={beat} />
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
