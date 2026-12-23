import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { DU, MOTTAKER, damp } from './verktoy';
import { rolig } from '../../stil/kamera';

/**
 * To rom i et dukkehus, med en vegg mellom. Til venstre bor du (grønn), til høyre mottakeren
 * (oransje). «kveld»: du ligger i senga med mobilen, og en frekk melding blir skrevet.
 * «ansikt»: dere sitter ved samme bord, så kommer veggen opp og dere har bare mobilen.
 * «skjerm»: tre ting som tar bort bremsene: anonym, usynlig, svaret kommer senere.
 * «gode»: en god melding går over veggen, og mottakeren smiler.
 */

type Modus = 'kveld' | 'ansikt' | 'skjerm' | 'gode';
type Humor = 'glad' | 'lei' | 'noytral';
type Positur = 'star' | 'sitter' | 'ligger';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'kveld') {
        switch (beat) {
            case 0:
                return { pos: v(0.6 - rolig(t) * 0.08, 3.6, 5.2), se: v(-2.0, 0.9, -1.6) };
            case 1:
                return { pos: v(-1.2, 2.6, 2.6), se: v(-2.3, 1.0, -1.7) };
            default:
                return { pos: v(-1.5 - rolig(t) * 0.03, 2.3, 1.9), se: v(-2.5, 1.0, -1.8) };
        }
    }
    if (modus === 'ansikt') {
        switch (beat) {
            case 0:
                return { pos: v(0, 2.8, 6.5), se: v(0, 1.1, 0.3) };
            case 1:
                return { pos: v(1.6, 2.4, 4.6), se: v(-0.4, 1.2, 0.3) };
            case 2:
                return { pos: v(0, 5.5, 10.5), se: v(0, 1.0, -0.4) };
            case 3:
                return { pos: v(1.6, 2.6, 4.6), se: v(3.6, 1.2, -0.6) };
            default:
                return { pos: v(-1.6, 2.6, 4.6), se: v(-3.6, 1.2, -0.6) };
        }
    }
    if (modus === 'skjerm') {
        switch (beat) {
            case 0:
                return { pos: v(0, 6, 10.5), se: v(0, 1, -0.4) };
            case 1:
                return { pos: v(-1.4, 2.5, 4.4), se: v(-3.4, 1.3, -0.5) };
            case 2:
                return { pos: v(1.4, 2.5, 4.4), se: v(3.4, 1.3, -0.5) };
            case 3:
                return { pos: v(-3.2, 4.2, 7.2), se: v(-4.0, 1.0, -1.4) };
            default:
                return { pos: v(0.4, 3.6, 8), se: v(0.6, 1.2, -0.4) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-1.2, 3.0, 5.0), se: v(-3.2, 1.1, -0.8) };
        case 1:
            return { pos: v(0, 6, 10.5), se: v(0, 1, -0.4) };
        case 2:
            return { pos: v(-1.6, 2.4, 3.8), se: v(-2.5, 1.2, -0.6) };
        default:
            return { pos: v(0, 4.6, 10), se: v(0, 1.4, -0.4) };
    }
}

interface Plass {
    pos: THREE.Vector3;
    rotY: number;
}

/** Hvor de to står i hver beat. */
function plasser(
    modus: Modus,
    beat: number
): { a: Plass; b: Plass; vegg: number; bord: number; glass: number } {
    const aRom = { pos: v(-3, 0, -0.4), rotY: 0.55 };
    const bRom = { pos: v(3, 0, -0.4), rotY: -0.55 };
    if (modus === 'kveld')
        return { a: { pos: v(-2.9, 0.82, -1.9), rotY: 0 }, b: bRom, vegg: 1, bord: 0, glass: 1 };
    if (modus === 'ansikt') {
        if (beat <= 1) {
            return {
                a: { pos: v(-1.15, 0, 0.3), rotY: Math.PI / 2 },
                b: { pos: v(1.15, 0, 0.3), rotY: -Math.PI / 2 },
                vegg: 0,
                bord: 1,
                glass: 1,
            };
        }
        return { a: aRom, b: bRom, vegg: 1, bord: 0, glass: 1 };
    }
    if (modus === 'skjerm') {
        if (beat === 3)
            return {
                a: { pos: v(-5.0, 0, -2.0), rotY: Math.PI * 0.9 },
                b: bRom,
                vegg: 1,
                bord: 0,
                glass: 1,
            };
        return { a: aRom, b: bRom, vegg: 1, bord: 0, glass: beat >= 4 ? 0.18 : 1 };
    }
    return { a: aRom, b: bRom, vegg: 1, bord: 0, glass: 1 };
}

function positurFor(modus: Modus, beat: number): Positur {
    if (modus === 'kveld') return 'ligger';
    if (modus === 'ansikt' && beat <= 1) return 'sitter';
    return 'star';
}

/** Menneske av primitiver med ansikt. Ansiktet vender mot +z. */
function Person({
    farge,
    humor,
    positur,
    hette = false,
    mobil = false,
}: {
    farge: string;
    humor: Humor;
    positur: Positur;
    hette?: boolean;
    mobil?: boolean;
}) {
    const ned = positur === 'sitter' ? -0.42 : 0;
    return (
        <group rotation={[0, 0, positur === 'ligger' ? Math.PI / 2 : 0]}>
            <group position={[0, ned, 0]}>
                <mesh position={[0, 0.78, 0]}>
                    <capsuleGeometry args={[0.32, 0.8, 6, 16]} />
                    <meshStandardMaterial color={farge} />
                </mesh>
                <group position={[0, 1.7, 0]}>
                    <mesh>
                        <sphereGeometry args={[0.27, 32, 24]} />
                        <meshStandardMaterial color="#e0b98a" />
                    </mesh>
                    {hette && (
                        <mesh position={[0, 0.04, -0.07]} scale={[1.18, 1.2, 1.1]}>
                            <sphereGeometry args={[0.27, 32, 24]} />
                            <meshStandardMaterial color="#1e293b" />
                        </mesh>
                    )}
                    {[-0.09, 0.09].map((x) => (
                        <mesh key={x} position={[x, 0.05, 0.245]}>
                            <sphereGeometry args={[0.035, 12, 10]} />
                            <meshBasicMaterial color="#0f172a" />
                        </mesh>
                    ))}
                    {humor === 'noytral' ? (
                        <mesh position={[0, -0.09, 0.255]}>
                            <boxGeometry args={[0.13, 0.025, 0.02]} />
                            <meshBasicMaterial color="#0f172a" />
                        </mesh>
                    ) : (
                        <mesh
                            position={[0, humor === 'glad' ? -0.05 : -0.13, 0.25]}
                            rotation={[0, 0, humor === 'glad' ? Math.PI : 0]}
                        >
                            <torusGeometry args={[0.08, 0.02, 8, 16, Math.PI]} />
                            <meshBasicMaterial color="#0f172a" />
                        </mesh>
                    )}
                </group>
                {mobil && (
                    <group position={[0, 1.22, 0.42]} rotation={[-0.7, 0, 0]}>
                        <mesh>
                            <boxGeometry args={[0.16, 0.28, 0.03]} />
                            <meshStandardMaterial color="#0f172a" />
                        </mesh>
                        <mesh position={[0, 0, 0.017]} rotation={[Math.PI, 0, 0]}>
                            <planeGeometry args={[0.13, 0.24]} />
                            <meshStandardMaterial
                                color="#bae6fd"
                                emissive="#7dd3fc"
                                emissiveIntensity={1.2}
                                side={THREE.DoubleSide}
                            />
                        </mesh>
                        <pointLight
                            color="#93c5fd"
                            intensity={1.6}
                            distance={2.2}
                            position={[0, 0, 0.3]}
                        />
                    </group>
                )}
            </group>
        </group>
    );
}

function Rom({ natt }: { natt: boolean }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[12, 6]} />
                <meshStandardMaterial color="#d2c2a6" />
            </mesh>
            <mesh position={[0, 1.5, -3.05]}>
                <boxGeometry args={[12, 3, 0.1]} />
                <meshStandardMaterial color="#e7dfd2" />
            </mesh>
            {[-6.05, 6.05].map((x) => (
                <mesh key={x} position={[x, 0.75, 0]}>
                    <boxGeometry args={[0.1, 1.5, 6]} />
                    <meshStandardMaterial color="#ddd3c3" />
                </mesh>
            ))}
            {/* Vinduer: nattehimmel eller dagslys */}
            {[-1.8, 1.8].map((x) => (
                <group key={x} position={[x, 1.9, -2.99]}>
                    <mesh>
                        <planeGeometry args={[1.5, 1.0]} />
                        <meshStandardMaterial
                            color={natt ? '#1e3a8a' : '#bfdbfe'}
                            emissive={natt ? '#1e3a8a' : '#93c5fd'}
                            emissiveIntensity={0.6}
                        />
                    </mesh>
                    {natt && (
                        <mesh position={[0.4, 0.2, 0.01]}>
                            <circleGeometry args={[0.13, 24]} />
                            <meshBasicMaterial color="#fef9c3" />
                        </mesh>
                    )}
                </group>
            ))}
            {/* Døra i ditt rom */}
            <mesh position={[-5.1, 1.0, -2.97]}>
                <boxGeometry args={[0.95, 2.0, 0.06]} />
                <meshStandardMaterial color="#92400e" />
            </mesh>
            {/* Senga i ditt rom */}
            <mesh position={[-3.6, 0.25, -1.9]}>
                <boxGeometry args={[2.8, 0.5, 1.4]} />
                <meshStandardMaterial color="#64748b" />
            </mesh>
            <mesh position={[-3.6, 0.53, -1.9]}>
                <boxGeometry args={[2.7, 0.08, 1.3]} />
                <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            <mesh position={[-4.65, 0.66, -1.9]}>
                <boxGeometry args={[0.5, 0.18, 0.9]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            {/* Pult og lampe i mottakerens rom */}
            <mesh position={[4.2, 0.75, -2.4]}>
                <boxGeometry args={[1.8, 0.1, 0.9]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
            {[3.4, 5.0].map((x) => (
                <mesh key={x} position={[x, 0.36, -2.4]}>
                    <boxGeometry args={[0.08, 0.72, 0.8]} />
                    <meshStandardMaterial color="#854d0e" />
                </mesh>
            ))}
            <mesh position={[4.8, 1.05, -2.5]}>
                <cylinderGeometry args={[0.05, 0.05, 0.5, 8]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[4.8, 1.35, -2.5]}>
                <coneGeometry args={[0.22, 0.25, 16, 1, true]} />
                <meshStandardMaterial
                    color="#fde68a"
                    emissive="#fde68a"
                    emissiveIntensity={natt ? 0.8 : 0.2}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const aRef = useRef<THREE.Group>(null);
    const bRef = useRef<THREE.Group>(null);
    const vegg = useRef<THREE.Group>(null);
    const veggMat = useRef<THREE.MeshStandardMaterial>(null);
    const bord = useRef<THREE.Group>(null);
    const prikk = useRef<THREE.Mesh>(null);
    const beatTid = useRef(0);
    const forrigeBeat = useRef(-1);
    const kamSe = useRef(new THREE.Vector3(0, 1, 0));
    const forste = useRef(true);
    const natt = modus === 'kveld' || modus === 'gode';

    const bue = useMemo(() => {
        const k = new THREE.QuadraticBezierCurve3(
            v(-2.7, 1.3, 0.0),
            v(0, 4.2, 0.2),
            v(2.7, 1.3, 0.0)
        );
        return k.getPoints(40);
    }, []);

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const nyBeat = beat !== forrigeBeat.current;
        if (nyBeat) {
            forrigeBeat.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const t = beatTid.current;
        const m = plasser(modus, beat);
        const hopp = forste.current;
        const fart = (l: number) => (hopp ? 1 : 1 - Math.exp(-l * dt));

        // Personene glir dit de skal. Ved første bilde står de rett på plass (guiden §3c punkt 43).
        for (const [ref, p, l] of [
            [aRef, m.a, modus === 'skjerm' && beat === 3 ? 0.9 : 2.2],
            [bRef, m.b, 2.2],
        ] as const) {
            const g = ref.current;
            if (!g) continue;
            g.position.lerp(p.pos, fart(l));
            g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, p.rotY, fart(3));
        }
        if (vegg.current) {
            const s = hopp ? m.vegg : damp(vegg.current.scale.y, m.vegg, 2.4, dt);
            vegg.current.scale.y = Math.max(0.001, s);
            vegg.current.visible = s > 0.01;
        }
        if (veggMat.current) {
            veggMat.current.opacity = hopp
                ? m.glass
                : damp(veggMat.current.opacity, m.glass, 2.4, dt);
        }
        if (bord.current) {
            const s = hopp ? m.bord : damp(bord.current.scale.x, m.bord, 3, dt);
            bord.current.scale.setScalar(Math.max(0.001, s));
            bord.current.visible = s > 0.02;
        }
        if (prikk.current) {
            const vis = modus === 'gode' && beat >= 3;
            prikk.current.visible = vis;
            if (vis) {
                const p = Math.min(1, Math.max(0, (t - 0.3) / 2.2));
                const i = Math.min(bue.length - 1, Math.floor(p * (bue.length - 1)));
                prikk.current.position.copy(bue[i]);
            }
        }

        const mål = kameraFor(modus, beat, t);
        const k = fart(1.3);
        forste.current = false;
        camera.position.lerp(mål.pos, k);
        kamSe.current.lerp(mål.se, k);
        camera.lookAt(kamSe.current);
    });

    const positur = positurFor(modus, beat);
    const aHumor: Humor =
        modus === 'ansikt' && beat === 4
            ? 'noytral'
            : modus === 'skjerm' && beat === 2
              ? 'glad'
              : modus === 'gode' && beat >= 2
                ? 'glad'
                : 'noytral';
    const bHumor: Humor =
        modus === 'skjerm' && beat >= 2
            ? 'lei'
            : modus === 'ansikt' && beat === 3
              ? 'glad'
              : modus === 'gode' && beat >= 3
                ? 'glad'
                : 'noytral';
    const aMobil =
        modus === 'kveld' ||
        (modus === 'ansikt' && beat >= 2) ||
        (modus === 'skjerm' && beat !== 3) ||
        modus === 'gode';
    const bMobil =
        (modus === 'ansikt' && beat >= 2) || modus === 'skjerm' || (modus === 'gode' && beat >= 3);

    return (
        <>
            <color attach="background" args={[natt ? '#26324d' : '#dbe4ee']} />
            <fog attach="fog" args={[natt ? '#26324d' : '#dbe4ee', 30, 70]} />
            <hemisphereLight args={[natt ? '#c7d2fe' : '#ffffff', '#8a7a60', natt ? 1.15 : 1.5]} />
            <directionalLight
                position={[4, 9, 6]}
                intensity={natt ? 0.7 : 1.3}
                color={natt ? '#e0e7ff' : '#fff7ed'}
            />
            {natt && (
                <pointLight
                    position={[4.8, 1.6, -2.2]}
                    intensity={2.5}
                    distance={7}
                    color="#fde68a"
                />
            )}
            <Rom natt={natt} />
            <group ref={vegg} position={[0, 0, 0]}>
                <mesh position={[0, 1.3, 0]}>
                    <boxGeometry args={[0.18, 2.6, 6]} />
                    <meshStandardMaterial ref={veggMat} color="#c8bba5" transparent opacity={1} />
                </mesh>
            </group>
            <group ref={bord} position={[0, 0, 0.3]}>
                <mesh position={[0, 0.74, 0]}>
                    <cylinderGeometry args={[0.75, 0.75, 0.07, 32]} />
                    <meshStandardMaterial color="#b45309" />
                </mesh>
                <mesh position={[0, 0.37, 0]}>
                    <cylinderGeometry args={[0.08, 0.12, 0.74, 12]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
                {[-1.15, 1.15].map((x) => (
                    <mesh key={x} position={[x, 0.22, 0]}>
                        <cylinderGeometry args={[0.28, 0.28, 0.44, 16]} />
                        <meshStandardMaterial color="#475569" />
                    </mesh>
                ))}
            </group>
            <group ref={aRef}>
                <Person
                    farge={DU}
                    humor={aHumor}
                    positur={positur}
                    hette={modus === 'skjerm' && beat >= 1 && beat <= 2}
                    mobil={aMobil}
                />
            </group>
            <group ref={bRef} visible={modus !== 'kveld'}>
                <Person
                    farge={MOTTAKER}
                    humor={bHumor}
                    positur={positur === 'ligger' ? 'star' : positur}
                    mobil={bMobil}
                />
            </group>
            {modus === 'gode' && beat >= 3 && (
                <>
                    <Line
                        points={bue}
                        color="#14b8a6"
                        lineWidth={4}
                        dashed
                        dashSize={0.18}
                        gapSize={0.12}
                    />
                    <mesh ref={prikk}>
                        <sphereGeometry args={[0.16, 24, 16]} />
                        <meshStandardMaterial
                            color="#5eead4"
                            emissive="#14b8a6"
                            emissiveIntensity={0.9}
                        />
                    </mesh>
                </>
            )}
        </>
    );
}

/** Mobilen i hånda, tegnet stort som DOM over 3D-scenen (høyre side). */
function MobilSkjerm({ modus, beat }: { modus: Modus; beat: number }) {
    const vis = modus === 'kveld' || (modus === 'gode' && beat === 2);
    if (!vis) return null;
    const tekst = modus === 'kveld' ? 'haha, så dårlig' : 'Bra jobba i dag!';
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute rounded-[34px] p-3"
            style={{ left: 650, top: 34, width: 250, height: 494, background: '#0f172a' }}
        >
            <div
                className="w-full h-full rounded-[24px] overflow-hidden flex flex-col gap-2 p-3"
                style={{ background: '#f8fafc' }}
            >
                {modus === 'kveld' ? (
                    <>
                        <div
                            className="rounded-xl flex items-center justify-center"
                            style={{ height: 120, background: '#334155' }}
                        >
                            <div
                                style={{
                                    width: 0,
                                    height: 0,
                                    borderTop: '18px solid transparent',
                                    borderBottom: '18px solid transparent',
                                    borderLeft: '28px solid #f8fafc',
                                }}
                            />
                        </div>
                        <div className="text-[15px] font-bold" style={{ color: '#475569' }}>
                            Video
                        </div>
                        {beat >= 1 && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="rounded-xl p-2"
                                style={{ background: '#ffedd5', border: '3px solid #ea580c' }}
                            >
                                <div className="flex items-center gap-2">
                                    <div
                                        className="rounded-full"
                                        style={{ width: 28, height: 28, background: MOTTAKER }}
                                    />
                                    <div
                                        className="text-[15px] font-black"
                                        style={{ color: '#7c2d12' }}
                                    >
                                        Innlegg
                                    </div>
                                </div>
                                <div
                                    className="mt-2 rounded"
                                    style={{ height: 9, background: '#fdba74' }}
                                />
                                <div
                                    className="mt-1 rounded"
                                    style={{ height: 9, width: '70%', background: '#fdba74' }}
                                />
                            </motion.div>
                        )}
                    </>
                ) : (
                    <>
                        <div className="text-[18px] font-black" style={{ color: '#0f172a' }}>
                            Til en venn
                        </div>
                        <div
                            className="rounded-xl p-2 text-[14px] font-semibold"
                            style={{ background: '#e2e8f0', color: '#334155' }}
                        >
                            Puh, ferdig med fremføringen
                        </div>
                    </>
                )}
                <div className="flex-1" />
                {(modus === 'gode' || beat >= 2) && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="rounded-xl px-3 py-2 text-[20px] font-black"
                        style={{
                            background: '#ffffff',
                            border: '3px solid #94a3b8',
                            color: modus === 'kveld' ? '#b91c1c' : '#0f766e',
                        }}
                    >
                        {tekst}
                    </motion.div>
                )}
                <div
                    className="relative rounded-full text-center py-2 text-[20px] font-black"
                    style={{
                        background: modus === 'kveld' && beat >= 3 ? '#dc2626' : DU,
                        color: '#ffffff',
                    }}
                >
                    Send
                    {modus === 'kveld' && beat >= 3 && (
                        <motion.div
                            className="absolute rounded-full"
                            style={{
                                left: 140,
                                top: -14,
                                width: 62,
                                height: 86,
                                background: '#e0b98a',
                                border: '3px solid #b4875a',
                                opacity: 0.92,
                            }}
                            initial={{ y: -20 }}
                            animate={{ y: 0 }}
                            transition={{ duration: 1.2 }}
                        />
                    )}
                </div>
            </div>
        </motion.div>
    );
}

interface Lapp {
    tekst: string;
    x: number;
    y: number;
    tone?: 'noytral' | 'gronn' | 'rod' | 'gul';
}

const TONE = {
    noytral: { bg: '#ffffff', kant: '#94a3b8', farge: '#0f172a' },
    gronn: { bg: '#dcfce7', kant: '#16a34a', farge: '#14532d' },
    rod: { bg: '#fee2e2', kant: '#dc2626', farge: '#7f1d1d' },
    gul: { bg: '#fef3c7', kant: '#d97706', farge: '#78350f' },
};

/** Merkelapper per beat, i faste plasser på 1000x562-flaten. */
function lapper(modus: Modus, beat: number): Lapp[] {
    if (modus === 'kveld') {
        const k: Lapp[][] = [
            [{ tekst: 'Sent på kvelden', x: 40, y: 34 }],
            [{ tekst: 'En du ikke liker', x: 40, y: 34, tone: 'gul' }],
            [{ tekst: 'Frekt, morsomt, likerklikk?', x: 40, y: 34, tone: 'rod' }],
            [{ tekst: 'Sekundet før send', x: 40, y: 34, tone: 'rod' }],
        ];
        return k[Math.min(beat, 3)];
    }
    if (modus === 'ansikt') {
        const a: Lapp[][] = [
            [{ tekst: 'Ansikt til ansikt', x: 360, y: 34 }],
            [
                { tekst: 'John Suler, psykolog:', x: 40, y: 34 },
                { tekst: 'the online disinhibition effect', x: 40, y: 96, tone: 'gul' },
                { tekst: 'Nettet tar bort bremsene', x: 40, y: 158 },
            ],
            [{ tekst: 'Nettet tar bort bremsene', x: 330, y: 34, tone: 'gul' }],
            [
                {
                    tekst: 'Noen tør å fortelle noe de skammer seg over',
                    x: 300,
                    y: 34,
                    tone: 'gronn',
                },
            ],
            [
                { tekst: 'Andre blir frekkere', x: 40, y: 34, tone: 'rod' },
                { tekst: 'haha, så dårlig', x: 40, y: 96, tone: 'rod' },
            ],
        ];
        return a[Math.min(beat, 4)];
    }
    if (modus === 'skjerm') {
        const sk: Lapp[][] = [
            [{ tekst: 'Tre av Sulers seks grunner', x: 320, y: 34 }],
            [
                { tekst: '1. Anonym', x: 40, y: 34, tone: 'gul' },
                { tekst: 'Ingen vet hvem du er', x: 40, y: 96 },
            ],
            [
                { tekst: '2. Usynlig', x: 560, y: 34, tone: 'gul' },
                { tekst: 'Dere ser ikke hverandres ansikt', x: 520, y: 96 },
            ],
            [
                { tekst: '3. Svaret kommer senere', x: 40, y: 34, tone: 'gul' },
                { tekst: 'Du kan legge fra deg mobilen og gå', x: 40, y: 96 },
            ],
            [{ tekst: 'Skjermen skjuler et sårt blikk', x: 560, y: 34, tone: 'rod' }],
        ];
        return sk[Math.min(beat, 4)];
    }
    const g: Lapp[][] = [
        [{ tekst: 'Etikk er også å si noe fint', x: 40, y: 34, tone: 'gronn' }],
        [{ tekst: 'Lett å såre, lett å glemme det fine', x: 260, y: 34 }],
        [{ tekst: 'Mange tenker det. Få skriver det.', x: 40, y: 34, tone: 'gronn' }],
        [
            { tekst: 'Bra jobba i dag!', x: 40, y: 34, tone: 'gronn' },
            { tekst: 'Et smil som sprer seg', x: 640, y: 34, tone: 'gronn' },
        ],
    ];
    return g[Math.min(beat, 3)];
}

export function EtikkNettRommet({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus;
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 6, 10] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Flate>
                {lapper(modus, beat).map((l) => {
                    const t = TONE[l.tone ?? 'noytral'];
                    return (
                        <motion.div
                            key={`${beat}-${l.tekst}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            className="absolute rounded-2xl px-4 py-2 text-[24px] font-black shadow-lg"
                            style={{
                                left: l.x,
                                top: l.y,
                                background: t.bg,
                                border: `3px solid ${t.kant}`,
                                color: t.farge,
                            }}
                        >
                            {l.tekst}
                        </motion.div>
                    );
                })}
                <MobilSkjerm modus={modus} beat={beat} />
            </Flate>
        </div>
    );
}
