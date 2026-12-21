import { useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { FARGE, damp, useBeatTid, v } from './felles';
import { ElektroniskKort, ElektroniskOverskrift } from './ElektroniskOverskrift';

/**
 * Fire rom i 3D, ett for hver epoke i filmen om elektronisk musikk.
 *
 * «soverom» (2015): en tenåring ved datamaskinen. Kurs på skjermen, en låt som lastes opp, og
 * lydringer som sprer seg ut i verden.
 * «theremin» (1920): kassen med to antenner. Den ene hånden nærmer seg den rette antennen
 * (tonehøyde), den andre beveger seg over ringen (styrke). Bølgen i kortet viser resultatet.
 * «bandstudio» (etter krigen): et radiostudio med båndopptaker. Båndet klippes, et tog og en
 * dør blir lydkilder, en høyttaler spiller konserten, og til slutt en plate i sløyfe (hip-hop).
 * «moog» (1956-1970): den enorme synthesizeren som fyller et rom, de tolv stemmegaflene og
 * papirrullen, Moogs theremin, keyboard-synthen fra 1964 og Minimoog.
 */

type Modus = 'soverom' | 'theremin' | 'bandstudio' | 'moog';

interface Kamera {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kamera(modus: Modus, beat: number, t: number): Kamera {
    const s = Math.min(t, 8);
    if (modus === 'soverom') {
        switch (beat) {
            case 0:
                return { pos: v(2.6 - s * 0.05, 2.1, 3.6), se: v(0, 1.1, -0.2) };
            case 1:
                return { pos: v(0.9, 1.75, 1.5), se: v(0, 1.2, -0.4) };
            case 2:
                return { pos: v(1.8, 2.0, 2.9), se: v(0, 1.45, -0.2) };
            default:
                return { pos: v(0, 2.5, 6.4 + s * 0.05), se: v(0, 1.6, 0) };
        }
    }
    if (modus === 'theremin') {
        switch (beat) {
            case 0:
                return { pos: v(0.4, 2.0, 4.6 - s * 0.08), se: v(0, 1.4, 0) };
            case 1:
                return { pos: v(-0.6, 1.8, 3.6), se: v(0, 1.4, 0) };
            case 2:
                return { pos: v(1.6, 1.8, 2.6), se: v(0.6, 1.5, 0) };
            case 3:
                return { pos: v(-1.5, 1.9, 2.6), se: v(-0.7, 1.2, 0) };
            default:
                return { pos: v(0, 2.1, 4.2), se: v(0, 1.5, 0) };
        }
    }
    if (modus === 'bandstudio') {
        switch (beat) {
            case 0:
                return { pos: v(1.2, 2.4, 5.2 - s * 0.08), se: v(0, 1.2, 0) };
            case 1:
                return { pos: v(0.3, 1.9, 2.6), se: v(0, 1.35, 0) };
            case 2:
                return { pos: v(-1.2, 2.3, 5.6), se: v(-1.4, 0.8, 0) };
            case 3:
                return { pos: v(1.4, 2.4, 6.0), se: v(0.6, 1.1, 0) };
            case 4:
                return { pos: v(0, 2.6, 6.2), se: v(-0.4, 1.0, 0) };
            default:
                return { pos: v(0.8, 2.2, 3.4), se: v(0.4, 1.1, 0.4) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0.5, 2.4, 6.4 - s * 0.1), se: v(0, 1.4, -2.5) };
        case 1:
            return { pos: v(1.6, 1.55, 0.9), se: v(1.6, 1.1, -1.0) };
        case 2:
            return { pos: v(-1.6, 1.8, 2.8), se: v(-1.8, 1.0, 0.2) };
        case 3:
            return { pos: v(0.4, 2.0, 3.6), se: v(0.2, 1.0, 0.8) };
        case 4:
            return { pos: v(0.6, 2.8, 7.4), se: v(0, 1.3, -1.2) };
        default:
            return { pos: v(1.2, 2.0, 4.0), se: v(0.9, 0.9, 0.9) };
    }
}

function Kamerastyring({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const klokke = useBeatTid(beat);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        const t = klokke(dt);
        const mal = kamera(modus, beat, t);
        if (forste.current) {
            camera.position.copy(mal.pos);
            se.current.copy(mal.se);
            forste.current = false;
        } else {
            camera.position.x = damp(camera.position.x, mal.pos.x, 1.6, dt);
            camera.position.y = damp(camera.position.y, mal.pos.y, 1.6, dt);
            camera.position.z = damp(camera.position.z, mal.pos.z, 1.6, dt);
            se.current.x = damp(se.current.x, mal.se.x, 1.6, dt);
            se.current.y = damp(se.current.y, mal.se.y, 1.6, dt);
            se.current.z = damp(se.current.z, mal.se.z, 1.6, dt);
        }
        camera.lookAt(se.current);
    });
    return null;
}

/** En gruppe som vokser fram når `vis` blir sann, og krymper bort når den blir usann. */
function Dukk({
    vis,
    playing,
    children,
    position,
    rotation,
}: {
    vis: boolean;
    playing: boolean;
    children: ReactNode;
    position?: [number, number, number];
    rotation?: [number, number, number];
}) {
    const ref = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, raw) => {
        const g = ref.current;
        if (!g) return;
        const mal = vis ? 1 : 0.0001;
        if (forste.current) {
            g.scale.setScalar(mal);
            forste.current = false;
        } else {
            const dt = playing ? Math.min(raw, 0.05) : 0;
            g.scale.setScalar(Math.max(0.0001, damp(g.scale.x, mal, 5, dt)));
        }
        g.visible = g.scale.x > 0.01;
    });
    return (
        <group ref={ref} position={position} rotation={rotation}>
            {children}
        </group>
    );
}

/** En gruppe som glir mot en posisjon (startplassen settes én gang, guiden §3c punkt 46). */
function Glid({
    mal,
    playing,
    children,
}: {
    mal: [number, number, number];
    playing: boolean;
    children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, raw) => {
        const g = ref.current;
        if (!g) return;
        if (forste.current) {
            g.position.set(...mal);
            forste.current = false;
            return;
        }
        const dt = playing ? Math.min(raw, 0.05) : 0;
        g.position.x = damp(g.position.x, mal[0], 2.4, dt);
        g.position.y = damp(g.position.y, mal[1], 2.4, dt);
        g.position.z = damp(g.position.z, mal[2], 2.4, dt);
    });
    return <group ref={ref}>{children}</group>;
}

/** Lydringer som vokser ut fra et punkt én gang per beat, og blir stående. */
function Lydringer({ farge, antall = 3, start = 0.3, steg = 0.45, beat, playing }: {
    farge: string;
    antall?: number;
    start?: number;
    steg?: number;
    beat: number;
    playing: boolean;
}) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const klokke = useBeatTid(beat);
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        const t = klokke(dt);
        refs.current.forEach((m, i) => {
            if (!m) return;
            const u = Math.min(1, Math.max(0, (t - i * 0.35) / 1.2));
            m.scale.setScalar(0.001 + u * (start + i * steg));
        });
    });
    return (
        <group>
            {Array.from({ length: antall }, (_, i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                >
                    <torusGeometry args={[1, 0.035, 8, 48]} />
                    <meshBasicMaterial color={farge} transparent opacity={0.85 - i * 0.18} />
                </mesh>
            ))}
        </group>
    );
}

/* ----------------------------------------------------------------- Felles ting */

function Gulv({ farge, vegg }: { farge: string; vegg: string }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[30, 20]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 4, -5]}>
                <planeGeometry args={[30, 8]} />
                <meshStandardMaterial color={vegg} />
            </mesh>
        </group>
    );
}

function Bord({ b = 2.4, d = 1.2, h = 0.78, farge = '#a47148' }: { b?: number; d?: number; h?: number; farge?: string }) {
    return (
        <group>
            <mesh position={[0, h, 0]}>
                <boxGeometry args={[b, 0.07, d]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {[
                [-b / 2 + 0.08, -d / 2 + 0.08],
                [b / 2 - 0.08, -d / 2 + 0.08],
                [-b / 2 + 0.08, d / 2 - 0.08],
                [b / 2 - 0.08, d / 2 - 0.08],
            ].map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x, h / 2, z]}>
                    <boxGeometry args={[0.07, h, 0.07]} />
                    <meshStandardMaterial color="#6b4423" />
                </mesh>
            ))}
        </group>
    );
}

/** En enkel figur sett bakfra eller fra siden: kropp og hode, uten ansikt. */
function Figur({ farge = '#334155', hode = '#e0b48c', sitter = false }: { farge?: string; hode?: string; sitter?: boolean }) {
    const y = sitter ? 0.55 : 0.95;
    return (
        <group>
            <mesh position={[0, y, 0]}>
                <capsuleGeometry args={[0.22, sitter ? 0.45 : 0.75, 8, 20]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, y + (sitter ? 0.52 : 0.68), 0]}>
                <sphereGeometry args={[0.17, 32, 24]} />
                <meshStandardMaterial color={hode} />
            </mesh>
        </group>
    );
}

/** Theremin: en trekasse på stativ, en rett antenne til høyre og en ring til venstre. */
function Theremin({ skala = 1 }: { skala?: number }) {
    return (
        <group scale={skala}>
            {[-0.45, 0.45].map((x) => (
                <mesh key={x} position={[x, 0.42, 0]}>
                    <cylinderGeometry args={[0.025, 0.025, 0.84, 10]} />
                    <meshStandardMaterial color="#44403c" />
                </mesh>
            ))}
            <mesh position={[0, 1.0, 0]}>
                <boxGeometry args={[1.2, 0.34, 0.5]} />
                <meshStandardMaterial color="#9a5b2e" />
            </mesh>
            <mesh position={[0, 1.0, 0.252]}>
                <planeGeometry args={[1.0, 0.2]} />
                <meshStandardMaterial color="#7c4a24" />
            </mesh>
            {/* Rett antenne: tonehøyden. */}
            <mesh position={[0.52, 1.7, 0]}>
                <cylinderGeometry args={[0.017, 0.017, 1.1, 10]} />
                <meshStandardMaterial color="#d4d4d8" metalness={0.7} roughness={0.25} />
            </mesh>
            {/* Ringen: styrken. */}
            <mesh position={[-0.68, 1.06, 0]}>
                <boxGeometry args={[0.16, 0.02, 0.02]} />
                <meshStandardMaterial color="#d4d4d8" metalness={0.7} roughness={0.25} />
            </mesh>
            <mesh position={[-0.92, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.22, 0.016, 8, 40]} />
                <meshStandardMaterial color="#d4d4d8" metalness={0.7} roughness={0.25} />
            </mesh>
        </group>
    );
}

/** En hånd: håndflate og tommel. */
function Haand({ speil = false }: { speil?: boolean }) {
    return (
        <group scale={[speil ? -1 : 1, 1, 1]}>
            <mesh>
                <boxGeometry args={[0.2, 0.07, 0.26]} />
                <meshStandardMaterial color="#e0b48c" />
            </mesh>
            <mesh position={[-0.12, 0, 0.04]} rotation={[0, 0.5, 0]}>
                <boxGeometry args={[0.06, 0.06, 0.14]} />
                <meshStandardMaterial color="#e0b48c" />
            </mesh>
            {/* Underarm inn mot kanten av bildet. */}
            <mesh position={[0.26, -0.02, 0.1]} rotation={[0, 0.4, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.07, 0.4, 14]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
        </group>
    );
}

/* ----------------------------------------------------------------- Modusene */

function Soverom({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <group>
            <Gulv farge="#c9b79c" vegg="#ddd6f3" />
            {/* Plakater på veggen. */}
            <mesh position={[-1.6, 2.4, -4.98]}>
                <planeGeometry args={[1.0, 1.4]} />
                <meshStandardMaterial color="#7c3aed" />
            </mesh>
            <mesh position={[1.7, 2.6, -4.98]}>
                <planeGeometry args={[1.2, 0.8]} />
                <meshStandardMaterial color="#0d9488" />
            </mesh>
            <group position={[0, 0, -0.3]}>
                <Bord b={2.4} d={1.0} />
                {/* Datamaskinen. */}
                <mesh position={[0, 0.83, 0.05]}>
                    <boxGeometry args={[1.0, 0.04, 0.66]} />
                    <meshStandardMaterial color="#94a3b8" />
                </mesh>
                <group position={[0, 1.15, -0.3]} rotation={[-0.18, 0, 0]}>
                    <mesh>
                        <boxGeometry args={[1.0, 0.66, 0.03]} />
                        <meshStandardMaterial color="#64748b" />
                    </mesh>
                    <mesh position={[0, 0, 0.017]}>
                        <planeGeometry args={[0.92, 0.58]} />
                        <meshBasicMaterial color={beat === 1 ? '#f8fafc' : '#1e1b4b'} />
                    </mesh>
                    {/* Lydprogrammet: spor med klosser. */}
                    {beat !== 1 &&
                        [0.18, 0.06, -0.06, -0.18].map((y, i) =>
                            [0, 1, 2].map((k) => (
                                <mesh key={`${i}-${k}`} position={[-0.3 + k * 0.26 + (i % 2) * 0.06, y, 0.02]}>
                                    <planeGeometry args={[0.18, 0.07]} />
                                    <meshBasicMaterial color={['#a78bfa', '#2dd4bf', '#f472b6', '#facc15'][i]} />
                                </mesh>
                            ))
                        )}
                    {/* Et kurs på video: rød knapp med hvit trekant. */}
                    {beat === 1 && (
                        <group position={[0, 0.02, 0.02]}>
                            <mesh>
                                <planeGeometry args={[0.36, 0.25]} />
                                <meshBasicMaterial color="#dc2626" />
                            </mesh>
                            <mesh position={[0.01, 0, 0.002]} rotation={[0, 0, -Math.PI / 2]}>
                                <circleGeometry args={[0.075, 3]} />
                                <meshBasicMaterial color="#ffffff" />
                            </mesh>
                        </group>
                    )}
                </group>
                {/* Hodetelefoner ved siden av. */}
                <group position={[0.85, 0.9, 0.1]} rotation={[0, -0.4, 0]}>
                    <mesh rotation={[0, 0, 0]}>
                        <torusGeometry args={[0.12, 0.018, 8, 24, Math.PI]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                    {[-0.12, 0.12].map((x) => (
                        <mesh key={x} position={[x, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
                            <cylinderGeometry args={[0.06, 0.06, 0.05, 20]} />
                            <meshStandardMaterial color="#111827" />
                        </mesh>
                    ))}
                </group>
                {/* Lampe. */}
                <mesh position={[-0.95, 1.1, -0.2]}>
                    <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
                    <meshStandardMaterial color="#334155" />
                </mesh>
                <mesh position={[-0.95, 1.42, -0.2]}>
                    <coneGeometry args={[0.16, 0.2, 20, 1, true]} />
                    <meshStandardMaterial color="#fde68a" side={THREE.DoubleSide} />
                </mesh>
            </group>
            {/* Tenåringen, bakfra, på en stol. */}
            <group position={[0, 0, 0.75]}>
                <mesh position={[0, 0.45, 0.1]}>
                    <boxGeometry args={[0.55, 0.06, 0.5]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
                <Figur farge="#1d4ed8" hode="#a16207" sitter />
            </group>
            {/* Lyden sprer seg ut i verden. */}
            {beat >= 3 && (
                <group position={[0, 1.4, -0.4]}>
                    <Lydringer farge={FARGE.dans} antall={4} start={1.2} steg={0.9} beat={beat} playing={playing} />
                </group>
            )}
        </group>
    );
}

function ThereminRom({ beat, playing }: { beat: number; playing: boolean }) {
    // Høyre hånd: langt fra antennen (mørk tone) og nær (lys tone).
    const hoyre: [number, number, number] =
        beat === 2 ? [0.82, 1.62, 0.1] : beat === 3 ? [1.15, 1.62, 0.1] : [0.8, 1.8, 0.1];
    // Venstre hånd: høyt over ringen (sterk lyd) eller lavt (svak lyd).
    const venstre: [number, number, number] =
        beat === 3 ? [-0.98, 1.26, 0.05] : [-0.98, 1.62, 0.05];
    return (
        <group>
            <Gulv farge="#d6c3a1" vegg="#f6ead7" />
            {/* Et teppe på gulvet under instrumentet. */}
            <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[1.8, 40]} />
                <meshStandardMaterial color="#b45309" />
            </mesh>
            <Theremin />
            {(beat === 2 || beat >= 4) && (
                <Glid mal={hoyre} playing={playing}>
                    <group scale={1.6}>
                        <Haand />
                    </group>
                </Glid>
            )}
            {beat >= 3 && (
                <Glid mal={venstre} playing={playing}>
                    <group scale={1.6}>
                        <Haand speil />
                    </group>
                </Glid>
            )}
            {beat >= 4 && (
                <>
                    <group position={[0.74, 1.8, 0.1]}>
                        <Lydringer farge={FARGE.strom} antall={2} start={0.25} steg={0.18} beat={beat} playing={playing} />
                    </group>
                    <group position={[-0.92, 1.62, 0.05]}>
                        <Lydringer farge={FARGE.strom} antall={2} start={0.25} steg={0.18} beat={beat} playing={playing} />
                    </group>
                </>
            )}
        </group>
    );
}

function Hjul({ x, beat, playing }: { x: number; beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        if (ref.current && beat <= 3) ref.current.rotation.z -= dt * 1.6;
    });
    return (
        <group ref={ref} position={[x, 1.32, 0.1]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.3, 0.3, 0.04, 32]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.4} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.022]}>
                <cylinderGeometry args={[0.2, 0.2, 0.01, 32]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
            {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0, 0, 0.03]} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
                    <boxGeometry args={[0.04, 0.36, 0.01]} />
                    <meshStandardMaterial color="#e2e8f0" />
                </mesh>
            ))}
        </group>
    );
}

function Tog() {
    return (
        <group>
            <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[0.7, 0.26, 0.3]} />
                <meshStandardMaterial color="#b91c1c" />
            </mesh>
            <mesh position={[0.22, 0.4, 0]}>
                <boxGeometry args={[0.26, 0.2, 0.3]} />
                <meshStandardMaterial color="#7f1d1d" />
            </mesh>
            <mesh position={[-0.2, 0.42, 0]}>
                <cylinderGeometry args={[0.05, 0.06, 0.2, 12]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            {[-0.22, 0, 0.22].map((x) =>
                [-0.16, 0.16].map((z) => (
                    <mesh key={`${x}${z}`} position={[x, 0.08, z]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.08, 0.08, 0.04, 16]} />
                        <meshStandardMaterial color="#1f2937" />
                    </mesh>
                ))
            )}
        </group>
    );
}

function Dor() {
    return (
        <group>
            <mesh position={[-0.45, 1.0, 0]}>
                <boxGeometry args={[0.08, 2.0, 0.1]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            <mesh position={[0.45, 1.0, 0]}>
                <boxGeometry args={[0.08, 2.0, 0.1]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            <mesh position={[0, 2.0, 0]}>
                <boxGeometry args={[0.98, 0.08, 0.1]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            {/* Døra står på gløtt. */}
            <group position={[-0.41, 0, 0]} rotation={[0, -0.6, 0]}>
                <mesh position={[0.41, 0.98, 0]}>
                    <boxGeometry args={[0.82, 1.94, 0.05]} />
                    <meshStandardMaterial color="#a16207" />
                </mesh>
                <mesh position={[0.72, 1.0, 0.04]}>
                    <sphereGeometry args={[0.04, 16, 12]} />
                    <meshStandardMaterial color="#fbbf24" />
                </mesh>
            </group>
        </group>
    );
}

function Plate({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        if (ref.current && beat >= 5) ref.current.rotation.y += dt * 2.2;
    });
    return (
        <group>
            <mesh position={[0, 0.03, 0]}>
                <boxGeometry args={[0.9, 0.06, 0.75]} />
                <meshStandardMaterial color="#e7e5e4" />
            </mesh>
            <group ref={ref} position={[-0.08, 0.075, 0]}>
                <mesh>
                    <cylinderGeometry args={[0.32, 0.32, 0.02, 40]} />
                    <meshStandardMaterial color="#111827" />
                </mesh>
                <mesh position={[0, 0.012, 0]}>
                    <cylinderGeometry args={[0.11, 0.11, 0.005, 32]} />
                    <meshStandardMaterial color={FARGE.ekte} />
                </mesh>
                <mesh position={[0.06, 0.016, 0]}>
                    <boxGeometry args={[0.05, 0.005, 0.03]} />
                    <meshStandardMaterial color="#fde68a" />
                </mesh>
            </group>
            <mesh position={[0.34, 0.12, -0.18]} rotation={[0, 0.5, 0]}>
                <boxGeometry args={[0.03, 0.03, 0.4]} />
                <meshStandardMaterial color="#94a3b8" />
            </mesh>
        </group>
    );
}

function Bandstudio({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <group>
            <Gulv farge="#9ca38f" vegg="#e3ece4" />
            {/* Lydplater på veggen. */}
            {[-3, -1, 1, 3].map((x) => (
                <mesh key={x} position={[x, 2.4, -4.97]}>
                    <planeGeometry args={[1.6, 1.6]} />
                    <meshStandardMaterial color="#cfdccf" />
                </mesh>
            ))}
            <Bord b={2.6} d={1.1} farge="#8b5e34" />
            {/* Båndopptakeren. */}
            <mesh position={[0, 1.02, -0.05]}>
                <boxGeometry args={[1.5, 0.42, 0.8]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[0, 1.02, 0.36]}>
                <planeGeometry args={[1.3, 0.2]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            <Hjul x={-0.42} beat={beat} playing={playing} />
            <Hjul x={0.42} beat={beat} playing={playing} />
            {/* Båndet mellom hjulene. */}
            <mesh position={[0, 1.1, 0.12]}>
                <boxGeometry args={[0.85, 0.02, 0.012]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
            {/* Et klipt stykke bånd som løftes opp. */}
            <Dukk vis={beat === 1} playing={playing} position={[0, 1.7, 0.2]} rotation={[0, 0, 0.12]}>
                <mesh>
                    <boxGeometry args={[0.7, 0.05, 0.012]} />
                    <meshStandardMaterial color="#92400e" />
                </mesh>
            </Dukk>
            {/* Mikrofonen. */}
            <group position={[1.7, 0, 0.4]}>
                <mesh position={[0, 0.03, 0]}>
                    <cylinderGeometry args={[0.22, 0.25, 0.05, 24]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
                <mesh position={[0, 0.8, 0]}>
                    <cylinderGeometry args={[0.02, 0.02, 1.6, 10]} />
                    <meshStandardMaterial color="#94a3b8" />
                </mesh>
                <mesh position={[0, 1.66, 0]}>
                    <capsuleGeometry args={[0.09, 0.14, 8, 20]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
                </mesh>
            </group>
            {/* Lydkildene: et tog og en dør. */}
            <Dukk vis={beat >= 2 && beat <= 4} playing={playing} position={[-2.4, 0, 1.0]}>
                <Tog />
                {beat === 2 && (
                    <group position={[0, 0.45, 0]}>
                        <Lydringer farge={FARGE.ekte} antall={2} start={0.4} steg={0.3} beat={beat} playing={playing} />
                    </group>
                )}
            </Dukk>
            <Dukk vis={beat >= 2 && beat <= 4} playing={playing} position={[-3.0, 0, -0.9]} rotation={[0, 0.35, 0]}>
                <Dor />
            </Dukk>
            {/* Konserten: en stor høyttaler. */}
            <Dukk vis={beat === 3} playing={playing} position={[2.9, 0, -0.6]} rotation={[0, -0.4, 0]}>
                <mesh position={[0, 0.9, 0]}>
                    <boxGeometry args={[0.9, 1.8, 0.6]} />
                    <meshStandardMaterial color="#292524" />
                </mesh>
                {[0.55, 1.3].map((y) => (
                    <mesh key={y} position={[0, y, 0.31]}>
                        <circleGeometry args={[y < 1 ? 0.3 : 0.2, 32]} />
                        <meshStandardMaterial color="#78716c" />
                    </mesh>
                ))}
                <group position={[0, 0.9, 0.4]}>
                    <Lydringer farge={FARGE.ekte} antall={3} start={0.5} steg={0.35} beat={beat} playing={playing} />
                </group>
            </Dukk>
            {/* Flere tiår senere: en plate. */}
            <Dukk vis={beat >= 5} playing={playing} position={[0.85, 0.82, 0.75]}>
                <Plate beat={beat} playing={playing} />
            </Dukk>
        </group>
    );
}

const RACKER = [-3, -1.8, -0.6, 0.6, 1.8, 3];

function Moogrom({ beat, playing }: { beat: number; playing: boolean }) {
    const dempet = beat >= 2;
    return (
        <group>
            <Gulv farge="#cbd5e1" vegg="#eef2f7" />
            {/* RCA-maskinen: et rom fullt av skap. */}
            <group position={[0, 0, -3]}>
                {RACKER.map((x) => (
                    <group key={x} position={[x, 0, 0]}>
                        <mesh position={[0, 1.3, 0]}>
                            <boxGeometry args={[1.1, 2.6, 0.8]} />
                            <meshStandardMaterial color="#64748b" transparent opacity={dempet ? 0.3 : 1} />
                        </mesh>
                        {!dempet &&
                            [0.9, 1.5, 2.1].map((y) => (
                                <mesh key={y} position={[0, y, 0.41]}>
                                    <planeGeometry args={[0.8, 0.35]} />
                                    <meshStandardMaterial color="#cbd5e1" />
                                </mesh>
                            ))}
                    </group>
                ))}
            </group>
            {/* En person ved maskinen, for å vise størrelsen. */}
            {!dempet && (
                <group position={[-2.2, 0, -1.9]}>
                    <Figur farge="#0f766e" />
                </group>
            )}
            {/* Tolv stemmegafler på et bord, og papirrullen. */}
            {!dempet && (
                <group position={[1.6, 0, -1.0]}>
                    <Bord b={1.6} d={0.6} h={0.8} farge="#94a3b8" />
                    {Array.from({ length: 12 }, (_, i) => (
                        <group key={i} position={[-0.66 + i * 0.12, 0.84, 0]}>
                            <mesh position={[0, 0.06, 0]}>
                                <boxGeometry args={[0.015, 0.12, 0.015]} />
                                <meshStandardMaterial color="#e5e7eb" metalness={0.6} roughness={0.3} />
                            </mesh>
                            <mesh position={[-0.022, 0.18 + (i % 3) * 0.01, 0]}>
                                <boxGeometry args={[0.012, 0.16 - i * 0.006, 0.012]} />
                                <meshStandardMaterial color="#e5e7eb" metalness={0.6} roughness={0.3} />
                            </mesh>
                            <mesh position={[0.022, 0.18 + (i % 3) * 0.01, 0]}>
                                <boxGeometry args={[0.012, 0.16 - i * 0.006, 0.012]} />
                                <meshStandardMaterial color="#e5e7eb" metalness={0.6} roughness={0.3} />
                            </mesh>
                        </group>
                    ))}
                    {/* Papirrullen med hull. */}
                    <mesh position={[0, 1.42, -0.26]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.1, 0.1, 1.2, 24]} />
                        <meshStandardMaterial color="#fef3c7" />
                    </mesh>
                    <mesh position={[0, 1.12, -0.3]}>
                        <planeGeometry args={[1.2, 0.55]} />
                        <meshStandardMaterial color="#fef9c3" side={THREE.DoubleSide} />
                    </mesh>
                </group>
            )}
            {/* Moogs theremin. */}
            <Dukk vis={beat === 2} playing={playing} position={[-1.8, 0, 0.2]}>
                <Theremin skala={0.7} />
            </Dukk>
            {/* Keyboard-synthen fra 1964. */}
            <Dukk vis={beat >= 3} playing={playing} position={[0, 0, 0.8]}>
                <Bord b={1.9} d={0.9} h={0.7} farge="#78350f" />
                <mesh position={[0, 1.2, -0.25]} rotation={[-0.15, 0, 0]}>
                    <boxGeometry args={[1.7, 0.9, 0.3]} />
                    <meshStandardMaterial color="#a16207" />
                </mesh>
                <mesh position={[0, 1.22, -0.08]} rotation={[-0.15, 0, 0]}>
                    <planeGeometry args={[1.56, 0.78]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
                {[0, 1, 2].map((r) =>
                    [0, 1, 2, 3, 4, 5].map((k) => (
                        <mesh
                            key={`${r}${k}`}
                            position={[-0.6 + k * 0.24, 1.46 - r * 0.24, -0.04 + r * 0.035]}
                            rotation={[Math.PI / 2 - 0.15, 0, 0]}
                        >
                            <cylinderGeometry args={[0.045, 0.045, 0.04, 16]} />
                            <meshStandardMaterial color="#e5e7eb" />
                        </mesh>
                    ))
                )}
                <mesh position={[0, 0.78, 0.15]}>
                    <boxGeometry args={[1.6, 0.08, 0.36]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
                {Array.from({ length: 10 }, (_, i) => (
                    <mesh key={i} position={[-0.68 + i * 0.15, 0.83, 0.07]}>
                        <boxGeometry args={[0.06, 0.04, 0.2]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                ))}
            </Dukk>
            {/* Minimoog, 1970: liten nok til å bære. */}
            <Dukk vis={beat >= 5} playing={playing} position={[1.75, 0.7, 1.0]} rotation={[0, -0.35, 0]}>
                <mesh position={[0, 0.06, 0.12]}>
                    <boxGeometry args={[0.8, 0.08, 0.26]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
                <mesh position={[0, 0.16, -0.08]} rotation={[-0.9, 0, 0]}>
                    <boxGeometry args={[0.8, 0.26, 0.05]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
                <mesh position={[0, 0.03, 0]}>
                    <boxGeometry args={[0.86, 0.06, 0.56]} />
                    <meshStandardMaterial color="#92400e" />
                </mesh>
            </Dukk>
        </group>
    );
}

/* ----------------------------------------------------------------- Kortene */

const OVERSKRIFTER: Record<Modus, string[]> = {
    soverom: ['2015: en norsk tenåring', 'Kurs på YouTube', 'Låten legges ut', 'Én milliard strømminger'],
    theremin: ['En kasse med to antenner', 'Thereminen', 'Den ene hånden: tonen', 'Den andre hånden: styrken', 'Uten å ta på'],
    bandstudio: [
        'Radiostudioet etter krigen',
        'Båndopptakeren',
        'Alle lyder kan bli musikk',
        '1948: en konsert',
        'Konkret musikk',
        'Flere tiår senere: hip-hop',
    ],
    moog: [
        '1956: «synthesizer»',
        'Styrt av en papirrull',
        'Robert Moog',
        '1964: spilt fra et keyboard',
        'Fra et rom til musikkbutikken',
        '1970: Minimoog',
    ],
};

function Plass({ left, top, children, k }: { left: string; top: string; children: ReactNode; k: string }) {
    return (
        <motion.div
            key={k}
            className="absolute"
            style={{ left, top }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
        >
            {children}
        </motion.div>
    );
}

/** Bølgen thereminen lager: tettere når høyre hånd er nær, høyere når venstre hånd er høyt. */
function BolgeKort({ beat }: { beat: number }) {
    const perioder = beat === 2 ? 9 : beat === 3 ? 4 : beat >= 4 ? 8 : 4;
    const hoyde = beat === 3 ? 10 : beat >= 4 ? 34 : 24;
    const pts: string[] = [];
    for (let i = 0; i <= 200; i++) {
        const u = i / 200;
        pts.push(`${(u * 300).toFixed(1)} ${(45 - Math.sin(u * perioder * Math.PI * 2) * hoyde).toFixed(1)}`);
    }
    const tekst =
        beat === 2 ? 'Rett antenne: lys eller mørk tone' : beat === 3 ? 'Ringen: hvor sterk lyden er' : 'Tone og styrke, uten berøring';
    return (
        <div className="px-5 py-3 rounded-2xl shadow-xl" style={{ background: '#ffffff', border: `4px solid ${FARGE.strom}` }}>
            <svg width={300} height={90} viewBox="0 0 300 90">
                <path d={`M ${pts.join(' L ')}`} fill="none" stroke={FARGE.strom} strokeWidth={4} />
            </svg>
            <div className="text-xl font-bold text-center" style={{ color: '#334155' }}>
                {tekst}
            </div>
        </div>
    );
}

function NoteArk() {
    return (
        <div className="flex items-center gap-3">
            <svg width={70} height={86} viewBox="0 0 70 86">
                <rect x={2} y={2} width={66} height={82} rx={4} fill="#fff" stroke="#94a3b8" strokeWidth={3} />
                {[18, 30, 42, 54, 66].map((y) => (
                    <line key={y} x1={10} x2={60} y1={y} y2={y} stroke="#64748b" strokeWidth={2} />
                ))}
                <circle cx={26} cy={48} r={6} fill="#0f172a" />
                <circle cx={44} cy={36} r={6} fill="#0f172a" />
            </svg>
            <svg width={50} height={50} viewBox="0 0 50 50">
                <path d="M 8 8 L 42 42 M 42 8 L 8 42" stroke={FARGE.fare} strokeWidth={9} strokeLinecap="round" />
            </svg>
        </div>
    );
}

function Kort({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'soverom') {
        if (beat === 2)
            return (
                <Plass k="faded" left="62%" top="30%">
                    <ElektroniskKort tittel="«Faded»" tekst="lagt ut på nettet, 2015" farge={FARGE.dans} stor />
                </Plass>
            );
        if (beat === 3)
            return (
                <Plass k="milliard" left="3%" top="70%">
                    <ElektroniskKort
                        tittel="Én milliard strømminger"
                        tekst="første norske låt som nådde det på Spotify"
                        farge={FARGE.dans}
                        stor
                    />
                </Plass>
            );
        return null;
    }
    if (modus === 'theremin') {
        if (beat === 1)
            return (
                <Plass k="navn" left="3%" top="72%">
                    <ElektroniskKort tittel="Leon Theremin" tekst="russisk fysiker · vist fram i 1920" farge={FARGE.strom} />
                </Plass>
            );
        if (beat >= 2)
            return (
                <Plass k={`bolge${beat}`} left="3%" top="66%">
                    <BolgeKort beat={beat} />
                </Plass>
            );
        return null;
    }
    if (modus === 'bandstudio') {
        if (beat === 1)
            return (
                <Plass k="klipp" left="3%" top="74%">
                    <ElektroniskKort tittel="Ta opp · klippe · endre" farge={FARGE.ekte} />
                </Plass>
            );
        if (beat === 2)
            return (
                <Plass k="schaeffer" left="52%" top="70%">
                    <ElektroniskKort
                        tittel="Pierre Schaeffer"
                        tekst="eksperimentstudio ved fransk radio, 1944"
                        farge={FARGE.ekte}
                    />
                </Plass>
            );
        if (beat === 3)
            return (
                <Plass k="studier" left="3%" top="72%">
                    <ElektroniskKort tittel="«Cinq études de bruits»" tekst="«fem studier av støy»: lyder tatt opp på forhånd" farge={FARGE.ekte} />
                </Plass>
            );
        if (beat === 4)
            return (
                <Plass k="konkret" left="52%" top="62%">
                    <div className="px-5 py-3 rounded-2xl shadow-xl" style={{ background: '#fff', border: `4px solid ${FARGE.ekte}` }}>
                        <div className="font-display font-black text-2xl mb-1" style={{ color: FARGE.ekte }}>
                            Starter med ekte lyder
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xl font-bold" style={{ color: '#334155' }}>
                                ikke med noter på et ark
                            </span>
                            <NoteArk />
                        </div>
                    </div>
                </Plass>
            );
        if (beat === 5)
            return (
                <Plass k="hiphop" left="3%" top="72%">
                    <ElektroniskKort tittel="Biter av gamle plater" tekst="lagt i sløyfe, som Schaeffer prøvde" farge={FARGE.dans} />
                </Plass>
            );
        return null;
    }
    if (beat === 0)
        return (
            <Plass k="rca" left="3%" top="74%">
                <ElektroniskKort tittel="RCA Electronic Music Synthesizer Mark I" tekst="en enorm maskin" farge={FARGE.strom} />
            </Plass>
        );
    if (beat === 1)
        return (
            <Plass k="gafler" left="3%" top="74%">
                <ElektroniskKort tittel="Tolv stemmegafler" tekst="og en papirrull som styrte maskinen" farge={FARGE.strom} />
            </Plass>
        );
    if (beat === 2)
        return (
            <Plass k="moog" left="50%" top="68%">
                <ElektroniskKort tittel="Første theremin: 1949" tekst="som student: 1000 byggesett for theremin" farge={FARGE.strom} />
            </Plass>
        );
    if (beat === 3)
        return (
            <Plass k="deutsch" left="3%" top="74%">
                <ElektroniskKort tittel="Moog og Herbert Deutsch" tekst="strøm styrer tonen og styrken" farge={FARGE.strom} />
            </Plass>
        );
    if (beat === 4)
        return (
            <>
                <Plass k="rom" left="24%" top="28%">
                    <ElektroniskKort tittel="Før: et helt rom" farge={FARGE.dempet} />
                </Plass>
                <Plass k="butikk" left="56%" top="76%">
                    <ElektroniskKort tittel="Nå: et instrument" tekst="solgt i musikkbutikker" farge={FARGE.strom} />
                </Plass>
            </>
        );
    return (
        <Plass k="mini" left="3%" top="74%">
            <ElektroniskKort tittel="Minimoog" tekst="en av de første kompakte synthene" farge={FARGE.strom} />
        </Plass>
    );
}

const BAKGRUNN: Record<Modus, string> = {
    soverom: '#ddd6f3',
    theremin: '#f6ead7',
    bandstudio: '#e3ece4',
    moog: '#eef2f7',
};

export function ElektroniskRom({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'soverom';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: BAKGRUNN[modus] }}>
            <Canvas resize={{ offsetSize: true }} dpr={dpr} camera={{ fov: 42, position: [2, 2, 5] }}>
                <color attach="background" args={[BAKGRUNN[modus]]} />
                <fog attach="fog" args={[BAKGRUNN[modus], 12, 30]} />
                <hemisphereLight args={['#ffffff', '#b8a98f', 1.5]} />
                <directionalLight position={[4, 8, 6]} intensity={1.3} />
                <Kamerastyring key={modus} modus={modus} beat={beat} playing={playing} />
                {modus === 'soverom' && <Soverom beat={beat} playing={playing} />}
                {modus === 'theremin' && <ThereminRom beat={beat} playing={playing} />}
                {modus === 'bandstudio' && <Bandstudio beat={beat} playing={playing} />}
                {modus === 'moog' && <Moogrom beat={beat} playing={playing} />}
            </Canvas>
            <AnimatePresence>
                <Kort key={`${modus}-${beat}`} modus={modus} beat={beat} />
            </AnimatePresence>
            <ElektroniskOverskrift tekst={overskrift} />
        </div>
    );
}
