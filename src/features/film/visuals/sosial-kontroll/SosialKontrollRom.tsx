import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, useKamera, v } from './felles3d';

/**
 * Hverdagsrommene i filmen om sosial kontroll, i 3D. Fire moduser:
 * - mattetime: du svarer feil, to bakerst himler og én fniser. Neste gang blir hånda liggende.
 * - buss: en buss med orden (kø, sitteplass, lavt lydnivå), så den samme bussen uten regler.
 * - tombuss: en tom buss med én fremmed. Du setter deg et stykke unna (den generaliserte andre).
 * - ko: køen ved bussen, en som holder døra og kinoen der ingen snakker i telefonen.
 * Alt styres av (beat, tid i beaten), så eleven kan hoppe rett til en beat.
 */

type Modus = 'mattetime' | 'buss' | 'tombuss' | 'ko';
type P3 = [number, number, number];

const OVERSKRIFTER: Record<Modus, string[]> = {
    mattetime: [
        'Mattetimen',
        'Du svarer feil',
        'Ingen sier noe. Men ...',
        'Neste gang: hånda blir liggende',
        'Ingen regel. Likevel endret du deg.',
    ],
    buss: [
        'Grenser for hva vi kan gjøre',
        'Orden i hverdagen',
        'Ingen regler for kø, plass eller lyd?',
        'Kaos',
    ],
    tombuss: [
        'Den generaliserte andre',
        'Hva forventer folk flest?',
        'Du setter deg et annet sted',
    ],
    ko: [
        'Var det galt å himle?',
        'Folk står i kø og holder døra',
        'Ingen snakker i telefonen på kino',
        'Limet som holder samfunnet sammen',
    ],
};

const FARGE = {
    du: '#0d9488',
    bak: '#ea580c',
    laerer: '#7c3aed',
    fremmed: '#64748b',
    rod: '#dc2626',
};
const ANDRE = ['#2563eb', '#ca8a04', '#db2777', '#4f46e5', '#16a34a', '#0891b2'];

/* ---------- figurer ---------- */

interface FigurMal {
    pos: P3;
    farge: string;
    /** Retning figuren ser (rotasjon om y). 0 = mot +z. */
    rot?: number;
    sitter?: boolean;
    /** Arm i været (0-1). */
    arm?: number;
    /** Hodet vippet bakover og til siden: himler med øynene (0-1). */
    himler?: number;
    fniser?: boolean;
    ligger?: boolean;
}

/** En figur med kropp, hode og én arm. Plassen settes rett når beaten skifter. */
function Figur({ mal, beat, playing }: { mal: FigurMal; beat: number; playing: boolean }) {
    const rot = useRef<THREE.Group>(null);
    const kropp = useRef<THREE.Group>(null);
    const hode = useRef<THREE.Group>(null);
    const arm = useRef<THREE.Group>(null);
    const forrige = useRef(-1);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        tid.current += dt;
        const g = rot.current;
        if (!g || !kropp.current || !hode.current || !arm.current) return;
        const y = mal.sitter ? -0.42 : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            g.position.set(mal.pos[0], mal.pos[1] + y, mal.pos[2]);
            g.rotation.set(0, mal.rot ?? 0, 0);
        }
        // På pause (og i låste skjermbilder) står figuren rett i sluttstillingen.
        const k = dt === 0 ? 1 : Math.min(1, dt * 6);
        arm.current.rotation.z = THREE.MathUtils.lerp(
            arm.current.rotation.z,
            -(mal.arm ?? 0) * 2.9,
            k
        );
        const h = mal.himler ?? 0;
        hode.current.rotation.x = THREE.MathUtils.lerp(hode.current.rotation.x, -0.55 * h, k);
        hode.current.rotation.z = THREE.MathUtils.lerp(hode.current.rotation.z, 0.3 * h, k);
        kropp.current.rotation.z = damp(
            kropp.current.rotation.z,
            mal.ligger ? Math.PI / 2 : 0,
            5,
            dt || 1
        );
        kropp.current.position.y = mal.fniser ? Math.abs(Math.sin(tid.current * 9)) * 0.08 : 0;
    });
    return (
        <group ref={rot}>
            <group ref={kropp}>
                <mesh position={[0, 0.85, 0]}>
                    <capsuleGeometry args={[0.36, 0.7, 6, 14]} />
                    <meshStandardMaterial color={mal.farge} />
                </mesh>
                <group ref={hode} position={[0, 1.55, 0]}>
                    <mesh position={[0, 0.25, 0]}>
                        <sphereGeometry args={[0.32, 32, 24]} />
                        <meshStandardMaterial color="#fcd9b6" />
                    </mesh>
                    {[-0.12, 0.12].map((x) => (
                        <mesh key={x} position={[x, 0.32, 0.28]}>
                            <sphereGeometry args={[0.055, 12, 10]} />
                            <meshStandardMaterial color="#1e293b" />
                        </mesh>
                    ))}
                </group>
                <group ref={arm} position={[0.4, 1.35, 0]}>
                    <mesh position={[0, -0.5, 0]}>
                        <capsuleGeometry args={[0.13, 0.85, 4, 8]} />
                        <meshStandardMaterial color={mal.farge} />
                    </mesh>
                    <mesh position={[0, -1.02, 0]}>
                        <sphereGeometry args={[0.16, 16, 12]} />
                        <meshStandardMaterial color="#fcd9b6" />
                    </mesh>
                </group>
            </group>
        </group>
    );
}

/** Merkelapp over noe i 3D. Vises bare når `vis` er sann (drei-Html i skjult gruppe vises ellers). */
function Merke({ pos, tekst, farge = '#0f172a' }: { pos: P3; tekst: string; farge?: string }) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div
                className="px-3 py-1 rounded-xl bg-white/95 shadow-lg font-bold whitespace-nowrap text-2xl"
                style={{ border: `3px solid ${farge}`, color: farge }}
            >
                {tekst}
            </div>
        </Html>
    );
}

function Boks({ pos, str, farge }: { pos: P3; str: P3; farge: string }) {
    return (
        <mesh position={pos}>
            <boxGeometry args={str} />
            <meshStandardMaterial color={farge} />
        </mesh>
    );
}

/* ---------- mattetimen ---------- */

const RADER_Z = [-1.6, 0.8, 3.2];
const KOLONNER_X = [-3, 0, 3];

function Klasserom({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(
        (b) => {
            if (b === 0) return { pos: v(7, 6.5, 10), se: v(0, 1, -1) };
            if (b === 1) return { pos: v(3.5, 5.2, -4.2), se: v(0, 1.6, 1.8) };
            if (b === 2) return { pos: v(0, 4.6, -4.6), se: v(0, 1.3, 3.6) };
            if (b === 3) return { pos: v(5, 4.8, -4), se: v(0, 1, 1.6) };
            return { pos: v(0, 10, 11), se: v(0, 0.5, 0.2) };
        },
        beat,
        playing
    );
    const elever: FigurMal[] = [];
    RADER_Z.forEach((z, r) =>
        KOLONNER_X.forEach((x, c) => {
            const erDu = r === 1 && c === 1;
            const bak = r === 2;
            elever.push({
                pos: [x, 0, z + 0.85],
                rot: Math.PI,
                sitter: true,
                farge: erDu ? FARGE.du : bak ? FARGE.bak : ANDRE[(r * 3 + c) % ANDRE.length],
                arm: erDu && beat === 1 ? 1 : 0,
                himler: bak && c !== 1 && beat === 2 ? 1 : 0,
                fniser: bak && c === 1 && beat === 2,
            });
        })
    );
    return (
        <>
            <color attach="background" args={['#ede7dc']} />
            <hemisphereLight args={['#ffffff', '#b8a98c', 1.5]} />
            <directionalLight position={[6, 10, 6]} intensity={1.2} />
            <Boks pos={[0, -0.05, 0.5]} str={[14, 0.1, 13]} farge="#d2c2a6" />
            <Boks pos={[0, 2, -6]} str={[14, 4, 0.2]} farge="#f1ece2" />
            <Boks pos={[-7, 2, 0.5]} str={[0.2, 4, 13]} farge="#e6dfd2" />
            {[-3, 0.5, 4].map((z) => (
                <Boks key={z} pos={[-6.88, 2.3, z]} str={[0.05, 1.6, 2]} farge="#bfdbfe" />
            ))}
            <Boks pos={[0, 2.2, -5.87]} str={[6, 2, 0.06]} farge="#1f4d3a" />
            <Boks pos={[-1, 2.5, -5.82]} str={[1.6, 0.06, 0.02]} farge="#f8fafc" />
            <Boks pos={[0.6, 2.1, -5.82]} str={[2.2, 0.06, 0.02]} farge="#f8fafc" />
            {RADER_Z.map((z) =>
                KOLONNER_X.map((x) => (
                    <Boks
                        key={`${x}-${z}`}
                        pos={[x, 0.72, z]}
                        str={[1.7, 0.1, 0.9]}
                        farge="#a16207"
                    />
                ))
            )}
            <Figur
                mal={{
                    pos: [1.5, 0, -4.6],
                    farge: FARGE.laerer,
                    arm: beat === 0 || beat === 3 ? 0.5 : 0,
                }}
                beat={beat}
                playing={playing}
            />
            {elever.map((m, i) => (
                <Figur key={i} mal={m} beat={beat} playing={playing} />
            ))}
            {(beat === 0 || beat === 3) && (
                <Merke pos={[1.5, 3.1, -4.6]} tekst="Hvem vet svaret?" farge={FARGE.laerer} />
            )}
            {beat === 0 && <Merke pos={[0, 2.1, 1.65]} tekst="Du" farge={FARGE.du} />}
            {beat === 1 && <Merke pos={[-0.9, 2.2, 1.65]} tekst="Feil svar" farge={FARGE.du} />}
            {beat === 2 && (
                <>
                    <Merke pos={[-3, 2.75, 4.05]} tekst="himler" farge={FARGE.rod} />
                    <Merke pos={[3, 2.75, 4.05]} tekst="himler" farge={FARGE.rod} />
                    <Merke pos={[0, 2.75, 4.05]} tekst="fniser" farge={FARGE.rod} />
                </>
            )}
            {beat === 3 && (
                <Merke pos={[0, 2.4, 1.65]} tekst="Hånda blir liggende" farge={FARGE.du} />
            )}
            {beat >= 4 && <Merke pos={[0, 2.1, 1.65]} tekst="Du" farge={FARGE.du} />}
        </>
    );
}

/* ---------- bussen ---------- */

const SETE_X = [-4.5, -2.5, -0.5, 1.5, 3.5, 5.5];
const SETE_Z = [-1.5, -0.8, 0.8, 1.5];

function Bussrom({ beat, playing, tom }: { beat: number; playing: boolean; tom: boolean }) {
    useKamera(
        (b) => {
            if (tom) {
                if (b === 0) return { pos: v(-1, 8, 9), se: v(-0.5, 0.5, 0) };
                if (b === 1) return { pos: v(-4, 5.5, 7), se: v(-3, 1, 0) };
                return { pos: v(1, 8, 9), se: v(1, 0.5, 0) };
            }
            if (b <= 1) return { pos: v(2, 8.5, 10), se: v(-1, 0.5, 0) };
            if (b === 2) return { pos: v(1, 7.5, 9), se: v(-1.5, 0.5, 0.3) };
            return { pos: v(0, 10, 9.5), se: v(0, 0.3, 0) };
        },
        beat,
        playing
    );
    const kaos = !tom && beat >= 2;
    const folk: FigurMal[] = [];
    if (tom) {
        folk.push({ pos: [-0.5, 0, -1.5], rot: -Math.PI / 2, sitter: true, farge: FARGE.fremmed });
        folk.push(
            beat >= 2
                ? { pos: [3.5, 0, 1.5], rot: -Math.PI / 2, sitter: true, farge: FARGE.du }
                : { pos: [-6, 0, 0], rot: Math.PI / 2, farge: FARGE.du }
        );
    } else if (!kaos) {
        const plass: [number, number][] = [
            [-4.5, -1.5],
            [-2.5, 1.5],
            [-0.5, -0.8],
            [1.5, 1.5],
            [3.5, -1.5],
            [5.5, 0.8],
        ];
        plass.forEach(([x, z], i) =>
            folk.push({
                pos: [x, 0, z],
                rot: -Math.PI / 2,
                sitter: true,
                farge: ANDRE[i % ANDRE.length],
            })
        );
        [-5.6, -6.3, -7].forEach((x, i) =>
            folk.push({
                pos: [x, 0, 0],
                rot: Math.PI / 2,
                farge: ['#475569', '#9333ea', '#b45309'][i],
            })
        );
    } else {
        folk.push({ pos: [-4.5, 0.2, -1.15], rot: 0, farge: '#ea580c', ligger: true });
        folk.push({ pos: [-6, 0, 0.3], rot: 0.4, farge: '#475569' });
        folk.push({ pos: [-6.1, 0, -0.5], rot: -0.3, farge: '#9333ea' });
        folk.push({ pos: [-5.5, 0, 1.1], rot: 2, farge: '#b45309' });
        folk.push({ pos: [-0.5, 0, 0], rot: 1.2, farge: ANDRE[2], fniser: true, arm: 1 });
        folk.push({ pos: [1.5, 0, 1.5], rot: -Math.PI / 2, sitter: true, farge: ANDRE[3] });
        folk.push({ pos: [3.5, 0, 0.1], rot: 2.5, farge: ANDRE[4], fniser: true });
        folk.push({ pos: [5.5, 0, 0.8], rot: -Math.PI / 2, sitter: true, farge: ANDRE[5] });
    }
    return (
        <>
            <color attach="background" args={['#e2e8f0']} />
            <hemisphereLight args={['#ffffff', '#94a3b8', 1.5]} />
            <directionalLight position={[4, 10, 8]} intensity={1.1} />
            <Boks pos={[0, -0.05, 0]} str={[15, 0.1, 4.4]} farge="#cbd5e1" />
            <Boks pos={[0, 1.4, -2.2]} str={[15, 2.8, 0.12]} farge="#f8fafc" />
            {SETE_X.map((x) => (
                <Boks key={x} pos={[x, 1.85, -2.13]} str={[1.6, 1, 0.04]} farge="#93c5fd" />
            ))}
            <Boks pos={[-7.5, 1.4, 0]} str={[0.12, 2.8, 4.4]} farge="#f1f5f9" />
            <Boks pos={[-6.4, 0.08, 2.4]} str={[1.6, 0.06, 0.5]} farge="#facc15" />
            {SETE_X.map((x) =>
                SETE_Z.map((z) => (
                    <group key={`${x}-${z}`} position={[x, 0, z]}>
                        <Boks pos={[0, 0.42, 0]} str={[0.6, 0.14, 0.6]} farge="#1d4ed8" />
                        <Boks pos={[0.32, 0.85, 0]} str={[0.1, 0.8, 0.6]} farge="#1e40af" />
                    </group>
                ))
            )}
            {folk.map((m, i) => (
                <Figur key={`${tom}-${kaos}-${i}`} mal={m} beat={beat} playing={playing} />
            ))}
            {!tom && beat === 1 && (
                <>
                    <Merke pos={[-6.3, 2.6, 0]} tekst="kø" farge={FARGE.du} />
                    <Merke pos={[1.5, 2.4, 1.5]} tekst="sitteplass" farge={FARGE.du} />
                </>
            )}
            {kaos && (
                <>
                    <Merke pos={[-6, 2.5, 0.3]} tekst="ingen kø" farge={FARGE.rod} />
                    <Merke pos={[-3.6, 1.9, -1.15]} tekst="tar to seter" farge={FARGE.rod} />
                    <Merke pos={[1.4, 2.6, 0]} tekst="bråk" farge={FARGE.rod} />
                </>
            )}
            {tom && beat !== 1 && (
                <Merke pos={[-0.5, 2.6, -1.5]} tekst="en fremmed" farge={FARGE.fremmed} />
            )}
            {tom && (
                <Merke
                    pos={beat >= 2 ? [3.5, 2.4, 1.5] : [-6, 2.9, 0]}
                    tekst="Du"
                    farge={FARGE.du}
                />
            )}
            {tom && beat >= 2 && (
                <Merke pos={[-0.5, 0.9, 0.2]} tekst="✕ ikke rett ved siden av" farge={FARGE.rod} />
            )}
        </>
    );
}

/* ---------- køen ved bussen ---------- */

function lagSkilt(tekst: string, b: number, h: number) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = Math.round((512 * h) / b);
    const g = c.getContext('2d')!;
    g.fillStyle = '#1e1b4b';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#fde68a';
    g.font = `900 ${Math.round(c.height * 0.62)}px sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(tekst, c.width / 2, c.height / 2 + 4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

function Kino() {
    const tekstur = useMemo(() => lagSkilt('KINO', 3.2, 0.9), []);
    useEffect(() => () => tekstur.dispose(), [tekstur]);
    return (
        <group position={[5, 0, -4]}>
            <Boks pos={[0, 2.2, 0]} str={[5, 4.4, 3]} farge="#a78bfa" />
            <mesh position={[0, 3.7, 1.52]}>
                <planeGeometry args={[3.2, 0.9]} />
                <meshBasicMaterial map={tekstur} />
            </mesh>
            <Boks pos={[0, 1, 1.52]} str={[1.4, 2, 0.04]} farge="#312e81" />
        </group>
    );
}

/** Døra til butikken. Åpner seg fra beat 1. */
function Dor({ apen, playing }: { apen: boolean; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (ref.current)
            ref.current.rotation.y = damp(ref.current.rotation.y, apen ? -1.4 : 0, 5, dt || 1);
    });
    return (
        <group ref={ref} position={[-5.7, 0, -2.45]}>
            <Boks pos={[0.6, 1, 0]} str={[1.2, 2, 0.08]} farge="#7dd3fc" />
        </group>
    );
}

function Holdeplass({ beat, playing }: { beat: number; playing: boolean }) {
    useKamera(
        (b) => {
            if (b === 0) return { pos: v(0, 5, 11), se: v(0, 1.2, -1) };
            if (b === 1) return { pos: v(-2, 4, 8), se: v(-2.5, 1.2, -0.5) };
            if (b === 2) return { pos: v(4, 4, 7.5), se: v(4.5, 1.8, -3) };
            return { pos: v(-1, 7, 11), se: v(-0.5, 1, -1.5) };
        },
        beat,
        playing
    );
    const [ko] = useState<FigurMal[]>(() =>
        [-1.2, -0.2, 0.8, 1.8, 2.8].map((x, i) => ({
            pos: [x, 0, 2.4] as P3,
            rot: -Math.PI / 2,
            farge: ANDRE[i % ANDRE.length],
        }))
    );
    return (
        <>
            <color attach="background" args={['#dbeafe']} />
            <fog attach="fog" args={['#dbeafe', 25, 60]} />
            <hemisphereLight args={['#ffffff', '#a3b18a', 1.5]} />
            <directionalLight position={[5, 12, 8]} intensity={1.2} />
            <Boks pos={[0, -0.05, 0]} str={[40, 0.1, 26]} farge="#d6d3c4" />
            <Boks pos={[-5, 2, -4]} str={[5, 4, 3]} farge="#fdba74" />
            <Kino />
            <Dor apen={beat >= 1} playing={playing} />
            <Boks pos={[-3.2, 1.3, 1.6]} str={[0.12, 2.6, 0.12]} farge="#334155" />
            <Boks pos={[-3.2, 2.7, 1.6]} str={[0.9, 0.5, 0.08]} farge="#facc15" />
            {ko.map((m, i) => (
                <Figur key={i} mal={m} beat={beat} playing={playing} />
            ))}
            <Figur
                mal={{ pos: [-5.4, 0, -1.9], rot: 0.3, farge: FARGE.du, arm: beat >= 1 ? 0.45 : 0 }}
                beat={beat}
                playing={playing}
            />
            <Figur
                mal={{ pos: [-3.9, 0, -1.4], rot: -1.8, farge: '#9333ea' }}
                beat={beat}
                playing={playing}
            />
            {beat === 2 &&
                [3.6, 4.6, 5.6].map((x, i) => (
                    <Figur
                        key={x}
                        mal={{
                            pos: [x, 0, -1.6],
                            rot: Math.PI,
                            farge: ANDRE[(i + 2) % ANDRE.length],
                        }}
                        beat={beat}
                        playing={playing}
                    />
                ))}
            {beat === 1 && (
                <>
                    <Merke pos={[0.8, 2.9, 2.4]} tekst="står i kø" farge={FARGE.du} />
                    <Merke pos={[-5.4, 2.9, -1.4]} tekst="holder døra" farge={FARGE.du} />
                </>
            )}
            {beat === 2 && (
                <Merke pos={[4.6, 2.9, -1.3]} tekst="telefonen i lomma" farge={FARGE.du} />
            )}
        </>
    );
}

/* ---------- hovedkomponent ---------- */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    if (modus === 'mattetime') return <Klasserom beat={beat} playing={playing} />;
    if (modus === 'ko') return <Holdeplass beat={beat} playing={playing} />;
    return <Bussrom beat={beat} playing={playing} tom={modus === 'tombuss'} />;
}

export function SosialKontrollRom({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'mattetime';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 200, position: [8, 8, 12] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div
                className="pointer-events-none absolute inset-x-0 flex justify-center"
                style={{ top: '5%' }}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={overskrift}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45 }}
                        className="rounded-2xl bg-slate-950/75 px-6 py-2 text-4xl font-black text-white"
                    >
                        {overskrift}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
