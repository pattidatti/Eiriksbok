import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Teller } from '../shared';
import { glatt, useBeatTid, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Bussen i 3D, sett ovenfra uten tak. Tre moduser:
 * - buss: nesten tom buss, én person på hvert annet sete. Du går inn og velger et ledig sete.
 * - ko: holdeplassen. Skrevne normer på tavla, en uskreven norm i køen, så kommer bussen.
 * - brudd: et normbrudd med vilje. Du takker sjåføren fem ganger, og alle snur seg.
 */

type Modus = 'buss' | 'ko' | 'brudd';

interface Plass {
    x: number;
    z: number;
    sitt: boolean;
    ry: number;
    hode: number;
    nikk?: number;
    synlig?: boolean;
}

const RADER = [4.4, 2.85, 1.3, -0.25, -1.8, -3.35];
/** Setepar med én passasjer ved vinduet: [side, rad]. Side -1 er venstre, 1 er høyre. */
const PASSASJERER: [number, number][] = [
    [-1, 0],
    [-1, 1],
    [-1, 2],
    [-1, 4],
    [-1, 5],
    [1, 0],
    [1, 1],
    [1, 3],
    [1, 5],
];
/** Det tomme seteparet du velger. */
const DITT_SETE = { x: RADER[4], z: 1.2 };
const SJAFOR = { x: 6.6, z: -1.0 };
const VED_SJAFOR = { x: 5.7, z: 0.2 };

const HUD = ['#f1c27d', '#c68642', '#e0ac69', '#8d5524', '#ffdbac'];
const KLAR = ['#475569', '#0f766e', '#7c3aed', '#be123c', '#1e40af', '#65a30d', '#a16207'];

/* ------------------------------------------------------------------ */
/* Mennesket                                                            */
/* ------------------------------------------------------------------ */

function Menneske({
    plass,
    farge,
    hud,
    beat,
    playing,
}: {
    plass: (beat: number, t: number) => Plass;
    farge: string;
    hud: string;
    beat: number;
    playing: boolean;
}) {
    const tid = useBeatTid(beat, playing);
    const kropp = useRef<THREE.Group>(null);
    const hode = useRef<THREE.Group>(null);
    const ben = useRef<THREE.Mesh>(null);
    const fang = useRef<THREE.Mesh>(null);
    useFrame(() => {
        const p = plass(beat, tid.current);
        const g = kropp.current;
        if (!g) return;
        g.visible = p.synlig !== false;
        g.position.set(p.x, p.sitt ? 0.32 : 0, p.z);
        g.rotation.y = p.ry;
        if (hode.current) {
            hode.current.rotation.y = p.hode;
            hode.current.rotation.z = -(p.nikk ?? 0);
        }
        if (ben.current) ben.current.visible = !p.sitt;
        if (fang.current) fang.current.visible = p.sitt;
    });
    return (
        <group ref={kropp}>
            <mesh ref={ben} position={[0, 0.42, 0]}>
                <boxGeometry args={[0.26, 0.84, 0.34]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh ref={fang} position={[0.24, 0.3, 0]}>
                <boxGeometry args={[0.5, 0.18, 0.34]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 1.13, 0]}>
                <capsuleGeometry args={[0.22, 0.42, 6, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <group ref={hode} position={[0, 1.66, 0]}>
                <mesh>
                    <sphereGeometry args={[0.2, 32, 24]} />
                    <meshStandardMaterial color={hud} />
                </mesh>
                <mesh position={[0.17, 0.04, 0.07]}>
                    <sphereGeometry args={[0.035, 12, 8]} />
                    <meshBasicMaterial color="#0f172a" />
                </mesh>
                <mesh position={[0.17, 0.04, -0.07]}>
                    <sphereGeometry args={[0.035, 12, 8]} />
                    <meshBasicMaterial color="#0f172a" />
                </mesh>
            </group>
        </group>
    );
}

/* ------------------------------------------------------------------ */
/* Bussen innvendig                                                     */
/* ------------------------------------------------------------------ */

function Sete({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[0.56, 0.12, 0.58]} />
                <meshStandardMaterial color="#1d4ed8" />
            </mesh>
            <mesh position={[-0.28, 0.86, 0]}>
                <boxGeometry args={[0.1, 0.72, 0.58]} />
                <meshStandardMaterial color="#1e40af" />
            </mesh>
        </group>
    );
}

function BussInni({ beat, modus }: { beat: number; modus: Modus }) {
    const ring = modus === 'buss' && beat >= 4;
    return (
        <group>
            {/* Gulv */}
            <mesh position={[0.5, 0.05, 0]}>
                <boxGeometry args={[14.4, 0.1, 3.6]} />
                <meshStandardMaterial color="#94a3b8" />
            </mesh>
            {/* Midtgangen */}
            <mesh position={[0.5, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[14.2, 0.6]} />
                <meshStandardMaterial color="#64748b" />
            </mesh>
            {/* Venstre vegg */}
            <mesh position={[0.5, 0.65, -1.8]}>
                <boxGeometry args={[14.4, 1.2, 0.1]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            {/* Høyre vegg, med døråpning foran */}
            <mesh position={[-0.65, 0.65, 1.8]}>
                <boxGeometry args={[12.1, 1.2, 0.1]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[7.35, 0.65, 1.8]}>
                <boxGeometry args={[0.7, 1.2, 0.1]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            {/* Vinduene, gjennomsiktige */}
            <mesh position={[0.5, 1.75, -1.8]}>
                <boxGeometry args={[14.4, 1.0, 0.05]} />
                <meshStandardMaterial color="#7dd3fc" transparent opacity={0.25} />
            </mesh>
            {/* Front og bakvegg */}
            <mesh position={[7.7, 0.65, 0]}>
                <boxGeometry args={[0.1, 1.2, 3.6]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[-6.7, 0.65, 0]}>
                <boxGeometry args={[0.1, 1.2, 3.6]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            {/* Gule håndtak langs midtgangen */}
            {RADER.map((x) => (
                <mesh key={x} position={[x + 0.3, 1.1, 0.36]}>
                    <cylinderGeometry args={[0.04, 0.04, 2.0, 8]} />
                    <meshStandardMaterial color="#facc15" />
                </mesh>
            ))}
            {RADER.flatMap((x) =>
                [-1.2, -0.55, 0.55, 1.2].map((z) => <Sete key={`${x}${z}`} x={x} z={z} />)
            )}
            {/* Førerplassen */}
            <Sete x={SJAFOR.x} z={SJAFOR.z} />
            <mesh position={[7.15, 1.05, SJAFOR.z]} rotation={[0, Math.PI / 2, 0.5]}>
                <torusGeometry args={[0.26, 0.04, 8, 24]} />
                <meshStandardMaterial color="#0f172a" />
            </mesh>
            {/* Den tomme skiltrammen på frontveggen */}
            {modus === 'buss' && beat === 3 && (
                <group position={[7.6, 1.85, 0.25]}>
                    <mesh>
                        <boxGeometry args={[0.06, 0.9, 1.4]} />
                        <meshStandardMaterial color="#0f172a" />
                    </mesh>
                    <mesh position={[-0.04, 0, 0]}>
                        <boxGeometry args={[0.04, 0.78, 1.28]} />
                        <meshStandardMaterial
                            color="#ffffff"
                            emissive="#ffffff"
                            emissiveIntensity={0.3}
                        />
                    </mesh>
                </group>
            )}
            {/* Ringer rundt hvert setepar der én sitter alene */}
            {ring &&
                [...PASSASJERER.map(([s, r]) => [s, r]), [1, 4]].map(([s, r]) => (
                    <mesh
                        key={`${s}${r}`}
                        position={[RADER[r], 0.14, s * 0.88]}
                        rotation={[-Math.PI / 2, 0, 0]}
                    >
                        <ringGeometry args={[0.62, 0.74, 40]} />
                        <meshBasicMaterial color="#f59e0b" />
                    </mesh>
                ))}
        </group>
    );
}

/* ------------------------------------------------------------------ */
/* Holdeplassen                                                         */
/* ------------------------------------------------------------------ */

const KO_X = [4.4, 3.5, 2.6, 1.7, 0.8];

function Holdeplass({ beat, playing }: { beat: number; playing: boolean }) {
    const buss = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        if (beat !== forrige.current) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        if (buss.current) {
            const k = beat >= 4 ? glatt(tid.current, 0.2, 3.2) : 0;
            buss.current.position.x = -26 + k * 29;
            buss.current.visible = beat >= 4;
        }
    });
    return (
        <group>
            {/* Fortau og vei */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}>
                <planeGeometry args={[80, 8]} />
                <meshStandardMaterial color="#d6d3d1" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -4.2]}>
                <planeGeometry args={[80, 6]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -4.2]}>
                <planeGeometry args={[80, 0.12]} />
                <meshStandardMaterial color="#fafaf9" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 12]}>
                <planeGeometry args={[80, 16]} />
                <meshStandardMaterial color="#86a35e" />
            </mesh>
            {/* Leskuret */}
            <mesh position={[4.6, 1.3, 2.2]}>
                <boxGeometry args={[4.2, 2.6, 0.08]} />
                <meshStandardMaterial color="#bae6fd" transparent opacity={0.45} />
            </mesh>
            <mesh position={[4.6, 2.65, 1.6]}>
                <boxGeometry args={[4.4, 0.12, 1.5]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            {[2.5, 6.7].map((x) => (
                <mesh key={x} position={[x, 1.3, 2.2]}>
                    <boxGeometry args={[0.1, 2.6, 0.1]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
            ))}
            {/* Holdeplasskiltet */}
            <mesh position={[5.6, 1.4, -0.9]}>
                <cylinderGeometry args={[0.05, 0.05, 2.8, 8]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[5.6, 2.7, -0.9]}>
                <boxGeometry args={[0.08, 0.6, 0.6]} />
                <meshStandardMaterial color="#facc15" />
            </mesh>
            {/* Tavla med de skrevne reglene */}
            <group position={[7.6, 0, 0.6]}>
                {[-0.7, 0.7].map((x) => (
                    <mesh key={x} position={[x, 0.8, 0]}>
                        <boxGeometry args={[0.08, 1.6, 0.08]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                ))}
                <mesh position={[0, 1.7, 0]}>
                    <boxGeometry args={[1.6, 1.2, 0.08]} />
                    <meshStandardMaterial color="#1e3a8a" />
                </mesh>
                <mesh position={[0, 1.7, 0.05]}>
                    <boxGeometry args={[1.4, 1.0, 0.02]} />
                    <meshStandardMaterial
                        color="#ffffff"
                        emissive="#ffffff"
                        emissiveIntensity={beat === 2 ? 0.45 : 0.1}
                    />
                </mesh>
                {[0.3, 0.12, -0.06, -0.24].map((y, i) => (
                    <mesh key={y} position={[i === 0 ? -0.1 : 0, 1.7 + y, 0.07]}>
                        <boxGeometry args={[i === 0 ? 0.9 : 1.1, 0.06, 0.01]} />
                        <meshBasicMaterial color={i === 0 ? '#b91c1c' : '#334155'} />
                    </mesh>
                ))}
            </group>
            {/* Bussen som kommer på siste beat */}
            <group ref={buss} position={[-26, 0, -3.6]} visible={false}>
                <mesh position={[0, 1.65, 0]}>
                    <boxGeometry args={[11, 2.7, 2.5]} />
                    <meshStandardMaterial color="#b91c1c" />
                </mesh>
                <mesh position={[0, 2.1, 1.26]}>
                    <boxGeometry args={[10.2, 0.9, 0.02]} />
                    <meshStandardMaterial color="#1e3a5f" />
                </mesh>
                <mesh position={[5.51, 2.0, 0]}>
                    <boxGeometry args={[0.02, 1.2, 2.2]} />
                    <meshStandardMaterial color="#1e3a5f" />
                </mesh>
                {[-3.6, 3.6].flatMap((x) =>
                    [-1.26, 1.26].map((z) => (
                        <mesh
                            key={`${x}${z}`}
                            position={[x, 0.45, z]}
                            rotation={[Math.PI / 2, 0, 0]}
                        >
                            <cylinderGeometry args={[0.45, 0.45, 0.25, 20]} />
                            <meshStandardMaterial color="#111827" />
                        </mesh>
                    ))
                )}
            </group>
        </group>
    );
}

/* ------------------------------------------------------------------ */
/* Hvor folk står og sitter                                             */
/* ------------------------------------------------------------------ */

/** Retning (rotasjon om y) fra a mot b, når kroppen ser langs +x. */
const mot = (ax: number, az: number, bx: number, bz: number) => Math.atan2(-(bz - az), bx - ax);

function passasjer(s: number, r: number, modus: Modus) {
    const x = RADER[r];
    const z = s * 1.2;
    return (beat: number, t: number): Plass => {
        const vindu = s < 0 ? 0.85 : -0.85;
        if (modus === 'brudd' && beat >= 2) {
            const k = glatt(t, 0.6, 1.4);
            const vend = THREE.MathUtils.clamp(mot(x, z, VED_SJAFOR.x, VED_SJAFOR.z), -1.3, 1.3);
            return { x, z, sitt: true, ry: 0, hode: beat >= 3 ? vend : vindu + (vend - vindu) * k };
        }
        return { x, z, sitt: true, ry: 0, hode: vindu };
    };
}

/** Langs en rute av punkter med fart 2,4 enheter i sekundet. */
function langs(rute: [number, number][], t: number, start = 0) {
    let igjen = Math.max(0, t - start) * 2.4;
    for (let i = 0; i < rute.length - 1; i++) {
        const [ax, az] = rute[i];
        const [bx, bz] = rute[i + 1];
        const l = Math.hypot(bx - ax, bz - az);
        if (igjen <= l) {
            const k = igjen / l;
            return {
                x: ax + (bx - ax) * k,
                z: az + (bz - az) * k,
                ry: mot(ax, az, bx, bz),
                ferdig: false,
            };
        }
        igjen -= l;
    }
    const [x, z] = rute[rute.length - 1];
    const [px, pz] = rute[rute.length - 2];
    return { x, z, ry: mot(px, pz, x, z), ferdig: true };
}

function deg(modus: Modus) {
    return (beat: number, t: number): Plass => {
        if (modus === 'buss') {
            if (beat === 0) return { x: 9, z: 3, sitt: false, ry: Math.PI, hode: 0, synlig: false };
            if (beat === 1) {
                const p = langs(
                    [
                        [8.8, 3.2],
                        [6.4, 1.2],
                        [6.2, 0.6],
                    ],
                    t,
                    0.3
                );
                return { x: p.x, z: p.z, sitt: false, ry: p.ry, hode: p.ferdig ? -0.5 : 0 };
            }
            if (beat === 2) {
                const p = langs(
                    [
                        [6.2, 0.6],
                        [6.0, 0],
                        [DITT_SETE.x + 0.4, 0],
                        [DITT_SETE.x + 0.1, 0.7],
                    ],
                    t,
                    0.2
                );
                if (p.ferdig)
                    return { x: DITT_SETE.x, z: DITT_SETE.z, sitt: true, ry: 0, hode: -0.6 };
                return { x: p.x, z: p.z, sitt: false, ry: p.ry, hode: 0 };
            }
            return { x: DITT_SETE.x, z: DITT_SETE.z, sitt: true, ry: 0, hode: -0.6 };
        }
        if (modus === 'ko') {
            const borte = { x: -5.5, z: 3.2 };
            if (beat <= 2)
                return { ...borte, sitt: false, ry: mot(borte.x, borte.z, 0, 0), hode: 0 };
            if (beat === 3) {
                const p = langs(
                    [
                        [borte.x, borte.z],
                        [-1.2, 1.4],
                        [-0.1, 0],
                    ],
                    t,
                    0.4
                );
                return { x: p.x, z: p.z, sitt: false, ry: p.ferdig ? 0 : p.ry, hode: 0 };
            }
            return { x: -0.1, z: 0, sitt: false, ry: 0, hode: -0.9 };
        }
        // brudd: du står hos sjåføren og takker
        const ry = mot(VED_SJAFOR.x, VED_SJAFOR.z, SJAFOR.x, SJAFOR.z);
        let nikk = 0;
        if (beat === 2) {
            // Fem nikk, ett per takk, så står du stille med hodet litt bøyd.
            const n = Math.min(t / 0.8, 5);
            nikk = n < 5 ? Math.sin((n % 1) * Math.PI) * 0.45 : 0.15;
        }
        return { x: VED_SJAFOR.x, z: VED_SJAFOR.z, sitt: false, ry, hode: 0, nikk };
    };
}

function koPerson(i: number) {
    return (beat: number): Plass => ({
        x: KO_X[i],
        z: 0,
        sitt: false,
        ry: 0,
        hode: beat >= 4 ? -0.9 : i % 2 === 0 ? 0 : 0.25,
    });
}

/* ------------------------------------------------------------------ */
/* Kamera                                                               */
/* ------------------------------------------------------------------ */

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'ko') {
            switch (beat) {
                case 0:
                    return { pos: v(-4 + rolig(t) * 0.08, 5.5, 11), se: v(2.5, 1, 0.5) };
                case 1:
                    return { pos: v(-1.5, 3.4, 7), se: v(3, 1.2, 0.3) };
                case 2:
                    return { pos: v(5.2, 2.6, 4.6), se: v(7.5, 1.6, 0.6) };
                case 3:
                    return { pos: v(-6, 4.6, 9), se: v(0.6, 0.8, 0.6) };
                default:
                    return { pos: v(-9, 6.5, 12), se: v(0.5, 1, -1.5) };
            }
        }
        if (modus === 'brudd') {
            switch (beat) {
                case 0:
                    return { pos: v(-9, 10, 7.5), se: v(1.5, 0, 0) };
                case 1:
                    return { pos: v(1.5, 5.4, 3.4), se: v(6.2, 1, -0.3) };
                case 2:
                    return { pos: v(10.5, 5.2, 4), se: v(1, 0.8, 0) };
                default:
                    return { pos: v(-3, 12.5, 6), se: v(1.5, 0, 0) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(-9 + rolig(t) * 0.1, 10, 8), se: v(1, 0, 0) };
            case 1:
                return { pos: v(11, 5.5, 7), se: v(5, 0.6, 0.6) };
            case 2:
                return { pos: v(-7, 9.5, 8.5), se: v(0, 0, 0.3) };
            case 3:
                return { pos: v(0.5, 5.2, 0.2), se: v(7.6, 1.6, 0.25) };
            default:
                return { pos: v(0.5, 14, 5.5), se: v(0.5, 0, 0) };
        }
    };
}

function Scene({ beat, playing, modus }: { beat: number; playing: boolean; modus: Modus }) {
    const kamera = useMemo(() => kameraFor(modus), [modus]);
    useKamera(kamera, beat, playing);
    const folk = useMemo(() => {
        if (modus === 'ko') return KO_X.map((_, i) => koPerson(i));
        return PASSASJERER.map(([s, r]) => passasjer(s, r, modus));
    }, [modus]);
    const duFn = useMemo(() => deg(modus), [modus]);
    const himmel = modus === 'ko' ? '#bfdbfe' : '#e2e8f0';
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 30, 80]} />
            <hemisphereLight args={['#ffffff', '#94a3b8', 1.5]} />
            <directionalLight position={[6, 14, 8]} intensity={1.3} />
            {modus === 'ko' ? (
                <Holdeplass beat={beat} playing={playing} />
            ) : (
                <BussInni beat={beat} modus={modus} />
            )}
            {folk.map((f, i) => (
                <Menneske
                    key={i}
                    plass={f}
                    farge={KLAR[i % KLAR.length]}
                    hud={HUD[i % HUD.length]}
                    beat={beat}
                    playing={playing}
                />
            ))}
            {modus === 'brudd' && (
                <Menneske
                    plass={() => ({ x: SJAFOR.x, z: SJAFOR.z, sitt: true, ry: 0, hode: 0.6 })}
                    farge="#0f172a"
                    hud="#e0ac69"
                    beat={beat}
                    playing={playing}
                />
            )}
            <Menneske plass={duFn} farge="#f97316" hud="#f1c27d" beat={beat} playing={playing} />
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Merkelappene                                                         */
/* ------------------------------------------------------------------ */

const BRIKKER: Record<Modus, string[]> = {
    buss: [
        'Nesten tom buss: én person på hvert annet sete',
        'Du går inn',
        'Du velger et ledig sete for deg selv',
        'Ingen regel. Ikke noe skilt.',
        'Likevel vet nesten alle det',
    ],
    ko: [
        'Sosialisering: å lære normene og gjøre dem til dine egne',
        'Norm: en regel for hvordan vi skal oppføre oss',
        'Skrevne normer: lover og skolens ordensregler',
        'Uskreven norm: still deg bakerst i køen',
        'Bussregelen er også en uskreven norm',
    ],
    brudd: [
        'Noen sosiologer har testet: bryte en liten norm med vilje',
        'Trenger ikke være frekt. Selv overdreven høflighet.',
        'Takke bussjåføren fem ganger',
        'Normene sitter sterkt',
    ],
};

function Brikke({ tekst }: { tekst: string }) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: '5%' }}
        >
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.3 }}
                className="px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-4xl text-center bg-white/95 text-slate-900"
                style={{ maxWidth: '88%' }}
            >
                {tekst}
            </motion.div>
        </div>
    );
}

export function SosialiseringBuss({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'buss';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = BRIKKER[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [-9, 10, 8] }}
            >
                <Scene beat={beat} playing={playing} modus={modus} />
            </Canvas>
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}${beat}`} tekst={tekst} />
            </AnimatePresence>
            {modus === 'buss' && beat >= 1 && (
                <div
                    className="absolute flex items-center gap-2 rounded-2xl bg-white/95 shadow-xl px-4 py-2 font-display font-bold text-2xl text-slate-900"
                    style={{ left: '3%', bottom: '6%' }}
                >
                    <span
                        className="inline-block rounded-full"
                        style={{ width: 22, height: 22, background: '#f97316' }}
                    />
                    Deg
                </div>
            )}
            {modus === 'brudd' && beat === 2 && (
                <div className="absolute inset-x-0 flex justify-center" style={{ bottom: '6%' }}>
                    <div className="flex items-end gap-4">
                        <div className="rounded-3xl bg-white shadow-xl px-6 py-3 font-display font-black text-4xl text-slate-900">
                            Takk! × 5
                        </div>
                        <Teller verdi={5} etikett="ganger takk" />
                    </div>
                </div>
            )}
        </div>
    );
}
