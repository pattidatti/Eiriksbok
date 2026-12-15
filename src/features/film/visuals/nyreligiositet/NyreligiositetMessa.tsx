import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, v3 } from './felles3d';

/**
 * Alternativmessa i 3D.
 * «messe»: lokalet fullt av boder: krystaller, tarot, yoga og healing. En besøkende velger.
 * «plukk»: New Age: den tomme scenen uten leder og bok, kurven som plukker ideer fra øst,
 * gamle europeiske tradisjoner og sjamanisme, og atommodellen (kvantefysikk) på scenen.
 * «butikk»: selvbetjeningsbutikken: et gudshus med lære, bok og leder mot hyllene der du
 * tar det som virker og lar resten ligge.
 */

type Modus = 'messe' | 'plukk' | 'butikk';

const BAKGRUNN = '#efe7da';

/* ------------------------------------------------------------------ steder */

const FREMRE_Z = -4;
const BAKRE_Z = 6;
const BODER_X = [-8, -2.5, 3.5, 9];
const SCENE_POS = v3(0.5, 0, -10);
const KURV_PLUKK = v3(0.9, 1.1, 2.2);
const KURV_BUTIKK = v3(5.6, 1.1, 4.6);
const BYGG = v3(-8, 0, -1);
const HYLLE = v3(6, 0, -1);

interface Kam {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kameraFor(modus: Modus, beat: number, t: number): Kam {
    const s = Math.min(t, 10);
    if (modus === 'messe') {
        switch (beat) {
            case 0:
                return { pos: v3(-2 + s * 0.25, 12, 21), se: v3(0.5, 0.5, 0) };
            case 1:
                return { pos: v3(-8, 3.4, 1.8), se: v3(-8, 1.2, FREMRE_Z) };
            case 2:
                return { pos: v3(-2.5, 3.2, 1.6), se: v3(-2.5, 1.1, FREMRE_Z) };
            case 3:
                return { pos: v3(6.3, 4.6, 5.5), se: v3(6.3, 0.9, FREMRE_Z) };
            default:
                return { pos: v3(-3, 6.5, 13), se: v3(0, 1, 1) };
        }
    }
    if (modus === 'plukk') {
        switch (beat) {
            case 0:
                return { pos: v3(0.5, 4.2, 1), se: v3(0.5, 1.6, SCENE_POS.z) };
            case 1:
                return { pos: v3(-2.5, 3.2, -1.2), se: v3(0.9, 1.2, 2.2) };
            case 2:
                return { pos: v3(3.2, 9, -7), se: v3(3.2, 0.8, 4.4) };
            case 3:
                return { pos: v3(0.5, 13, 18), se: v3(0.5, 0.5, -2) };
            case 4:
                return { pos: v3(0.5, 3.4, -3.5), se: v3(0.5, 2, SCENE_POS.z) };
            default:
                return { pos: v3(0.5, 4.4, -1.5), se: v3(0.5, 1.8, SCENE_POS.z) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v3(-1 + s * 0.15, 8, 19), se: v3(-1, 2, 0) };
        case 1:
            return { pos: v3(-6, 4, 9), se: v3(-8, 2.2, -1) };
        case 2:
            return { pos: v3(5.5, 4.2, 10), se: v3(5.8, 1.6, 1) };
        default:
            return { pos: v3(2, 6.5, 15), se: v3(3, 1.5, 0) };
    }
}

function Kamera({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const m = kameraFor(modus, beat, beatTid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.4 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return null;
}

/* ------------------------------------------------------------------ figurer */

function Person({
    pos,
    farge,
    rot = 0,
    sitter = false,
    ligger = false,
    armerFram = false,
}: {
    pos: [number, number, number];
    farge: string;
    rot?: number;
    sitter?: boolean;
    ligger?: boolean;
    armerFram?: boolean;
}) {
    if (ligger) {
        return (
            <group position={pos} rotation={[0, rot, 0]}>
                <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.28, 0.3, 1.3, 16]} />
                    <meshStandardMaterial color={farge} />
                </mesh>
                <mesh position={[-0.9, 0.05, 0]}>
                    <sphereGeometry args={[0.24, 32, 24]} />
                    <meshStandardMaterial color="#f1c7a0" />
                </mesh>
            </group>
        );
    }
    const kropp = sitter ? 0.75 : 1.1;
    const y0 = sitter ? 0.25 : 0;
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            {sitter && (
                <mesh position={[0, 0.15, 0]}>
                    <boxGeometry args={[0.9, 0.3, 0.7]} />
                    <meshStandardMaterial color={farge} />
                </mesh>
            )}
            <mesh position={[0, y0 + kropp / 2, 0]}>
                <cylinderGeometry args={[0.28, 0.34, kropp, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, y0 + kropp + 0.3, 0]}>
                <sphereGeometry args={[0.25, 32, 24]} />
                <meshStandardMaterial color="#f1c7a0" />
            </mesh>
            {armerFram &&
                [-0.22, 0.22].map((x) => (
                    <mesh key={x} position={[x, y0 + kropp - 0.15, 0.4]}>
                        <boxGeometry args={[0.12, 0.12, 0.75]} />
                        <meshStandardMaterial color={farge} />
                    </mesh>
                ))}
        </group>
    );
}

/** En bod: bord, stolper og en farget baldakin. Innholdet står på bordet. */
function Bod({
    x,
    z,
    farge,
    snudd = false,
    selger,
    children,
}: {
    x: number;
    z: number;
    farge: string;
    snudd?: boolean;
    selger?: string;
    children?: ReactNode;
}) {
    return (
        <group position={[x, 0, z]} rotation={[0, snudd ? Math.PI : 0, 0]}>
            <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[3, 0.9, 1.3]} />
                <meshStandardMaterial color="#fafaf9" />
            </mesh>
            <mesh position={[0, 0.6, 0.66]}>
                <boxGeometry args={[3.02, 0.5, 0.02]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {[-1.5, 1.5].map((px) => (
                <mesh key={px} position={[px, 1.4, -0.7]}>
                    <cylinderGeometry args={[0.05, 0.05, 2.8, 8]} />
                    <meshStandardMaterial color="#78716c" />
                </mesh>
            ))}
            <mesh position={[0, 2.85, -0.2]} rotation={[0.25, 0, 0]}>
                <boxGeometry args={[3.4, 0.12, 1.7]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            {selger && <Person pos={[0, 0, -1.05]} farge={selger} />}
            <group position={[0, 0.9, 0]}>{children}</group>
        </group>
    );
}

/* ------------------------------------------------------------------ varer */

function Krystaller() {
    const farger = ['#a855f7', '#ec4899', '#22d3ee', '#a855f7', '#f0abfc'];
    return (
        <>
            {farger.map((f, i) => (
                <mesh key={i} position={[-1.1 + i * 0.55, 0.28, 0.1 * (i % 2)]} rotation={[0, i, 0]}>
                    <octahedronGeometry args={[0.24 + (i % 3) * 0.05, 0]} />
                    <meshStandardMaterial color={f} flatShading />
                </mesh>
            ))}
        </>
    );
}

function Tarot({ beat, aktiv }: { beat: number; aktiv: boolean }) {
    const ref = useRef<THREE.Mesh>(null);
    useFrame((_, raw) => {
        if (!ref.current) return;
        const mal = aktiv && beat >= 2 ? -1.1 : 0;
        ref.current.rotation.x = damp(ref.current.rotation.x, mal, 4, Math.min(raw, 0.05));
    });
    return (
        <>
            {[-0.8, 0.8].map((x) => (
                <mesh key={x} position={[x, 0.02, 0.1]}>
                    <boxGeometry args={[0.5, 0.03, 0.8]} />
                    <meshStandardMaterial color="#1e3a8a" />
                </mesh>
            ))}
            <mesh ref={ref} position={[0, 0.4, 0.1]}>
                <boxGeometry args={[0.5, 0.03, 0.8]} />
                <meshStandardMaterial color="#fde68a" />
            </mesh>
        </>
    );
}

function Astrologi() {
    return (
        <>
            <mesh position={[0, 0.7, -0.2]}>
                <cylinderGeometry args={[0.65, 0.65, 0.06, 32]} />
                <meshStandardMaterial color="#1e1b4b" />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => {
                const a = (i / 5) * Math.PI * 2;
                return (
                    <mesh key={i} position={[Math.cos(a) * 0.4, 0.7 + Math.sin(a) * 0.4, -0.15]}>
                        <sphereGeometry args={[0.08, 12, 8]} />
                        <meshStandardMaterial color={i === 0 ? '#fbbf24' : '#fde68a'} emissive="#fbbf24" emissiveIntensity={0.3} />
                    </mesh>
                );
            })}
        </>
    );
}

function Flasker() {
    return (
        <>
            {[-0.9, -0.3, 0.3, 0.9].map((x, i) => (
                <group key={x} position={[x, 0, 0.1]}>
                    <mesh position={[0, 0.28, 0]}>
                        <cylinderGeometry args={[0.14, 0.16, 0.56, 16]} />
                        <meshStandardMaterial color={['#16a34a', '#0891b2', '#65a30d', '#7c3aed'][i]} />
                    </mesh>
                    <mesh position={[0, 0.62, 0]}>
                        <cylinderGeometry args={[0.07, 0.07, 0.14, 12]} />
                        <meshStandardMaterial color="#44403c" />
                    </mesh>
                </group>
            ))}
        </>
    );
}

/* ------------------------------------------------------------------ ting som flyr i kurven */

function Flyver({
    fra,
    til,
    framme,
    children,
}: {
    fra: THREE.Vector3;
    til: THREE.Vector3;
    framme: boolean;
    children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(() => (framme ? til.clone() : fra.clone()));
    const forste = useRef(true);
    useFrame((_, raw) => {
        const g = ref.current;
        if (!g) return;
        if (forste.current) {
            g.position.copy(start);
            forste.current = false;
        }
        const dt = Math.min(raw, 0.05);
        const mal = framme ? til : fra;
        g.position.set(
            damp(g.position.x, mal.x, 3, dt),
            damp(g.position.y, mal.y, 3, dt),
            damp(g.position.z, mal.z, 3, dt)
        );
    });
    return <group ref={ref}>{children}</group>;
}

function Kurv({ pos }: { pos: THREE.Vector3 }) {
    return (
        <group position={pos}>
            <mesh position={[0, -0.15, 0]}>
                <cylinderGeometry args={[0.5, 0.38, 0.45, 20, 1, true]} />
                <meshStandardMaterial color="#b45309" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.38, 20]} />
                <meshStandardMaterial color="#92400e" />
            </mesh>
            <mesh position={[0, 0.15, 0]} rotation={[0, 0, 0]}>
                <torusGeometry args={[0.45, 0.04, 8, 24, Math.PI]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
        </group>
    );
}

/** Pute til meditasjon. */
function Pute({ farge = '#7c3aed' }: { farge?: string }) {
    return (
        <mesh scale={[1, 0.45, 1]}>
            <sphereGeometry args={[0.32, 32, 24]} />
            <meshStandardMaterial color={farge} />
        </mesh>
    );
}

function Stein() {
    return (
        <mesh>
            <boxGeometry args={[0.18, 0.45, 0.14]} />
            <meshStandardMaterial color="#78716c" flatShading />
        </mesh>
    );
}

function Tromme() {
    return (
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.75]}>
            <cylinderGeometry args={[0.34, 0.34, 0.12, 24]} />
            <meshStandardMaterial color="#f5deb3" />
        </mesh>
    );
}

/* ------------------------------------------------------------------ scenen (plukk) */

function Atom() {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, raw) => {
        if (ref.current) ref.current.rotation.y += Math.min(raw, 0.05) * 0.6;
    });
    return (
        <group ref={ref}>
            <mesh>
                <sphereGeometry args={[0.22, 32, 24]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            {[0, 1, 2].map((i) => (
                <mesh key={i} rotation={[Math.PI / 2, (i * Math.PI) / 3, 0]}>
                    <torusGeometry args={[0.7, 0.025, 8, 48]} />
                    <meshStandardMaterial color="#1d4ed8" />
                </mesh>
            ))}
        </group>
    );
}

function Scenen({ atom }: { atom: boolean }) {
    return (
        <group position={SCENE_POS}>
            <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[6, 0.4, 3]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
            <mesh position={[0, 0.95, 0]}>
                <boxGeometry args={[0.9, 1.1, 0.6]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0, 1.55, 0.05]} rotation={[-0.35, 0, 0]}>
                <boxGeometry args={[1.1, 0.06, 0.75]} />
                <meshStandardMaterial color="#92400e" />
            </mesh>
            {atom && (
                <group position={[1.9, 1.9, 0.3]}>
                    <Atom />
                </group>
            )}
        </group>
    );
}

/* ------------------------------------------------------------------ butikken */

function Gudshus() {
    return (
        <group position={BYGG}>
            <mesh position={[0, 2.2, 0]}>
                <boxGeometry args={[6, 4.4, 5]} />
                <meshStandardMaterial color="#e7e5e4" />
            </mesh>
            <mesh position={[0, 4.75, 0]}>
                <boxGeometry args={[6.6, 0.7, 5.6]} />
                <meshStandardMaterial color="#a8a29e" />
            </mesh>
            {[-2.2, -0.8, 0.8, 2.2].map((x) => (
                <mesh key={x} position={[x, 2.2, 2.7]}>
                    <cylinderGeometry args={[0.22, 0.22, 4.4, 16]} />
                    <meshStandardMaterial color="#f5f5f4" />
                </mesh>
            ))}
            <mesh position={[0, 1.1, 2.52]}>
                <boxGeometry args={[1.2, 2.2, 0.05]} />
                <meshStandardMaterial color="#57534e" />
            </mesh>
            <Person pos={[1.3, 0, 3.4]} farge="#334155" />
            <mesh position={[1.3, 1.1, 3.85]} rotation={[-0.5, 0, 0]}>
                <boxGeometry args={[0.55, 0.08, 0.4]} />
                <meshStandardMaterial color="#7c2d12" />
            </mesh>
        </group>
    );
}

const HYLLEVARER: { x: number; y: number; farge: string; form: 'rull' | 'flaske' | 'pute' | 'boks' | 'krystall' }[] = [
    { x: -1.6, y: 2.25, farge: '#ec4899', form: 'rull' },
    { x: 0, y: 2.25, farge: '#16a34a', form: 'flaske' },
    { x: 1.6, y: 2.25, farge: '#7c3aed', form: 'pute' },
    { x: -1.6, y: 1.2, farge: '#1e3a8a', form: 'boks' },
    { x: -0.5, y: 1.2, farge: '#a855f7', form: 'krystall' },
    { x: 0.6, y: 1.2, farge: '#ca8a04', form: 'boks' },
    { x: 1.6, y: 1.2, farge: '#0891b2', form: 'flaske' },
    { x: -1.0, y: 3.3, farge: '#be123c', form: 'boks' },
    { x: 0.4, y: 3.3, farge: '#22d3ee', form: 'krystall' },
    { x: 1.5, y: 3.3, farge: '#65a30d', form: 'flaske' },
];

function Vare({ form, farge }: { form: string; farge: string }) {
    if (form === 'rull')
        return (
            <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.18, 0.18, 0.8, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
        );
    if (form === 'flaske')
        return (
            <mesh position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.15, 0.17, 0.6, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
        );
    if (form === 'pute') return <Pute farge={farge} />;
    if (form === 'krystall')
        return (
            <mesh position={[0, 0.1, 0]}>
                <octahedronGeometry args={[0.28, 0]} />
                <meshStandardMaterial color={farge} flatShading />
            </mesh>
        );
    return (
        <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.5, 0.55, 0.35]} />
            <meshStandardMaterial color={farge} />
        </mesh>
    );
}

function Butikken({ beat }: { beat: number }) {
    return (
        <>
            <Gudshus />
            <group position={HYLLE}>
                {[0.9, 1.95, 3.0, 4.05].map((y) => (
                    <mesh key={y} position={[0, y, 0]}>
                        <boxGeometry args={[4.6, 0.12, 1.1]} />
                        <meshStandardMaterial color="#d6d3d1" />
                    </mesh>
                ))}
                {[-2.3, 2.3].map((x) => (
                    <mesh key={x} position={[x, 2.1, 0]}>
                        <boxGeometry args={[0.12, 4.2, 1.1]} />
                        <meshStandardMaterial color="#a8a29e" />
                    </mesh>
                ))}
                {HYLLEVARER.slice(3).map((vv, i) => (
                    <group key={i} position={[vv.x, vv.y, 0.1]}>
                        <Vare form={vv.form} farge={vv.farge} />
                    </group>
                ))}
            </group>
            {HYLLEVARER.slice(0, 3).map((vv, i) => (
                <Flyver
                    key={i}
                    fra={v3(HYLLE.x + vv.x, vv.y, HYLLE.z + 0.1)}
                    til={v3(KURV_BUTIKK.x - 0.2 + i * 0.2, KURV_BUTIKK.y + 0.05 + i * 0.12, KURV_BUTIKK.z)}
                    framme={beat >= 2}
                >
                    <group scale={0.7}>
                        <Vare form={vv.form} farge={vv.farge} />
                    </group>
                </Flyver>
            ))}
            <Person pos={[KURV_BUTIKK.x - 0.7, 0, KURV_BUTIKK.z]} farge="#db2777" rot={Math.PI} />
            <Kurv pos={KURV_BUTIKK} />
        </>
    );
}

/* ------------------------------------------------------------------ hele scenen */

const FREMRE_FARGER = ['#a855f7', '#1d4ed8', '#ec4899', '#f59e0b'];
const BAKRE_FARGER = ['#0d9488', '#65a30d', '#b45309', '#64748b'];

function Hallen({ modus, beat }: { modus: Modus; beat: number }) {
    const plukk = modus === 'plukk';
    const besokendeX = modus === 'messe' ? (beat >= 4 ? 0.5 : -11) : 0.2;
    return (
        <>
            {/* Fremre rad */}
            <Bod x={BODER_X[0]} z={FREMRE_Z} farge={FREMRE_FARGER[0]} selger="#7e22ce">
                {plukk ? <Astrologi /> : <Krystaller />}
            </Bod>
            <Bod x={BODER_X[1]} z={FREMRE_Z} farge={FREMRE_FARGER[1]} selger="#be185d">
                <Tarot beat={beat} aktiv={modus === 'messe'} />
            </Bod>
            <Bod x={BODER_X[2]} z={FREMRE_Z} farge={FREMRE_FARGER[2]} selger={plukk ? '#15803d' : undefined}>
                {plukk && <Flasker />}
            </Bod>
            {!plukk && (
                <>
                    <mesh position={[BODER_X[2], 0.03, FREMRE_Z + 1.9]}>
                        <boxGeometry args={[1.2, 0.05, 2]} />
                        <meshStandardMaterial color="#f9a8d4" />
                    </mesh>
                    <Person pos={[BODER_X[2], 0.05, FREMRE_Z + 1.9]} farge="#0f766e" sitter />
                </>
            )}
            <Bod x={BODER_X[3]} z={FREMRE_Z} farge={FREMRE_FARGER[3]} />
            {/* Healing: benk med en som ligger, og en healer med hendene over */}
            <mesh position={[BODER_X[3], 0.45, FREMRE_Z + 2]}>
                <boxGeometry args={[2, 0.5, 0.8]} />
                <meshStandardMaterial color="#e7e5e4" />
            </mesh>
            <Person pos={[BODER_X[3] + 0.1, 0.98, FREMRE_Z + 2]} farge="#64748b" ligger />
            <Person pos={[BODER_X[3], 0, FREMRE_Z + 0.95]} farge="#b45309" armerFram />

            {/* Bakre rad, snudd mot midtgangen */}
            {BODER_X.map((x, i) => (
                <Bod key={x} x={x} z={BAKRE_Z} farge={BAKRE_FARGER[i]} snudd selger="#57534e" />
            ))}
            {plukk &&
                [
                    { i: 1, fra: v3(BODER_X[1], 1.35, BAKRE_Z - 0.1), lag: <Pute /> },
                    { i: 2, fra: v3(BODER_X[2] - 1.3, 1.25, BAKRE_Z - 0.1), lag: <Stein /> },
                    { i: 3, fra: v3(BODER_X[3] - 1.2, 1.3, BAKRE_Z - 0.1), lag: <Tromme /> },
                ].map((t, k) => (
                    <Flyver
                        key={t.i}
                        fra={t.fra}
                        til={v3(KURV_PLUKK.x - 0.2 + k * 0.2, KURV_PLUKK.y + 0.05 + k * 0.1, KURV_PLUKK.z)}
                        framme={beat >= 2 && beat <= 3}
                    >
                        <group scale={k === 0 ? 0.7 : 1}>{t.lag}</group>
                    </Flyver>
                ))}
            {plukk && (
                <>
                    {/* Steinsirkel på bakre bod nr. 2 (gamle europeiske tradisjoner) */}
                    {[0, 1, 2, 3, 4].map((k) => {
                        const a = (k / 5) * Math.PI * 2;
                        return (
                            <mesh key={k} position={[BODER_X[2] + Math.cos(a) * 0.5, 1.12, BAKRE_Z + Math.sin(a) * 0.35]}>
                                <boxGeometry args={[0.14, 0.4, 0.12]} />
                                <meshStandardMaterial color="#78716c" flatShading />
                            </mesh>
                        );
                    })}
                    <group position={[BODER_X[3] + 0.6, 1.25, BAKRE_Z]}>
                        <Tromme />
                    </group>
                    <group position={[BODER_X[1] + 0.7, 1.05, BAKRE_Z]}>
                        <Pute farge="#a78bfa" />
                    </group>
                </>
            )}

            {modus === 'plukk' ? (
                <>
                    <Person pos={[KURV_PLUKK.x - 0.65, 0, KURV_PLUKK.z]} farge="#db2777" rot={beat === 2 ? 0 : Math.PI} />
                    <Kurv pos={KURV_PLUKK} />
                </>
            ) : (
                <Besokende x={besokendeX} />
            )}
            <Scenen atom={plukk && beat >= 4} />
        </>
    );
}

function Besokende({ x }: { x: number }) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(x);
    useFrame((_, raw) => {
        if (!ref.current) return;
        ref.current.position.x = damp(ref.current.position.x, x, 1.6, Math.min(raw, 0.05));
    });
    return (
        <group ref={ref} position-x={start} position-z={1}>
            <Person pos={[0, 0, 0]} farge="#db2777" rot={Math.PI / 2} />
            <Kurv pos={v3(0.15, 1.1, 0.55)} />
        </group>
    );
}

/* ------------------------------------------------------------------ merkelapper */

function Skilt({ pos, tekst, tone = 'lys' }: { pos: [number, number, number]; tekst: string; tone?: 'lys' | 'gull' | 'rod' | 'lilla' }) {
    const stil = {
        lys: { background: 'rgba(255,255,255,0.96)', color: '#0f172a', border: '3px solid #334155' },
        gull: { background: '#fef3c7', color: '#78350f', border: '3px solid #b45309' },
        rod: { background: '#fee2e2', color: '#7f1d1d', border: '3px solid #b91c1c' },
        lilla: { background: '#ede9fe', color: '#4c1d95', border: '3px solid #7c3aed' },
    }[tone];
    return (
        <Html position={pos} center zIndexRange={[20, 0]}>
            <div className="px-4 py-2 rounded-xl shadow-lg text-2xl font-extrabold whitespace-nowrap" style={stil}>
                {tekst}
            </div>
        </Html>
    );
}

function Merker({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'messe') {
        return (
            <>
                {beat === 0 && <Skilt pos={[BODER_X[0], 3.5, FREMRE_Z]} tekst="Krystaller" tone="lilla" />}
                {beat === 0 && <Skilt pos={[BODER_X[1], 3.5, FREMRE_Z]} tekst="Tarotkort" />}
                {beat === 0 && <Skilt pos={[BODER_X[2], 3.5, FREMRE_Z]} tekst="Yoga" tone="rod" />}
                {beat === 3 && <Skilt pos={[BODER_X[2], 2.3, FREMRE_Z + 1.9]} tekst="Yoga" tone="rod" />}
                {beat === 0 && <Skilt pos={[BODER_X[3], 3.5, FREMRE_Z]} tekst="Healing" tone="gull" />}
                {beat === 1 && <Skilt pos={[BODER_X[0], 1.9, FREMRE_Z + 0.6]} tekst="Krystaller: skal gi ro, sier selgeren" />}
                {beat === 2 && <Skilt pos={[BODER_X[1], 2.0, FREMRE_Z + 0.6]} tekst="Tarotkort: hva venter deg?" />}
                {beat === 3 && <Skilt pos={[BODER_X[3] - 1.6, 2.4, FREMRE_Z + 2.6]} tekst="Healing: energi fra hendene, sier han" />}
                {beat >= 4 && <Skilt pos={[0.5, 2.6, 1]} tekst="Du velger det du liker" tone="lilla" />}
            </>
        );
    }
    if (modus === 'plukk') {
        return (
            <>
                {beat === 0 && (
                    <>
                        <Skilt pos={[SCENE_POS.x - 2.2, 2.6, SCENE_POS.z]} tekst="Ingen leder" tone="rod" />
                        <Skilt pos={[SCENE_POS.x + 2.2, 2.6, SCENE_POS.z]} tekst="Ingen hellig bok" tone="rod" />
                        <Skilt pos={[SCENE_POS.x, 0.9, SCENE_POS.z + 2]} tekst="Ingen felles organisasjon" tone="rod" />
                    </>
                )}
                {beat === 1 && <Skilt pos={[KURV_PLUKK.x - 0.6, 2.4, KURV_PLUKK.z]} tekst="Hver enkelt bestemmer selv" tone="lilla" />}
                {beat === 2 && (
                    <>
                        <Skilt pos={[BODER_X[1], 3.4, BAKRE_Z]} tekst="Meditasjon fra øst" />
                        <Skilt pos={[BODER_X[2] + 0.4, 2.2, BAKRE_Z]} tekst="Gamle europeiske tradisjoner" />
                        <Skilt pos={[BODER_X[3], 3.4, BAKRE_Z]} tekst="Sjamanisme" />
                    </>
                )}
                {beat === 3 && (
                    <>
                        <Skilt pos={[BODER_X[0], 3.6, FREMRE_Z]} tekst="Astrologi" tone="lilla" />
                        <Skilt pos={[BODER_X[1], 3.6, FREMRE_Z]} tekst="Tarot" />
                        <Skilt pos={[BODER_X[2], 1.9, FREMRE_Z + 1]} tekst="Alternative behandlinger" tone="gull" />
                        <Skilt pos={[BODER_X[3], 3.6, FREMRE_Z]} tekst="Healing" tone="rod" />
                    </>
                )}
                {beat >= 4 && (
                    <Skilt pos={[SCENE_POS.x - 1.2, 2.9, SCENE_POS.z + 0.5]} tekst="Noen mener: kvantefysikk beviser at alt henger sammen" tone="lilla" />
                )}
                {beat >= 5 && <Skilt pos={[SCENE_POS.x, 1.0, SCENE_POS.z + 2.2]} tekst="Spør: Hva sier fysikerne selv?" tone="gull" />}
            </>
        );
    }
    return (
        <>
            {beat === 0 && <Skilt pos={[HYLLE.x, 5.1, HYLLE.z]} tekst="Selvbetjening" tone="gull" />}
            {beat === 0 && <Skilt pos={[BYGG.x, 5.8, BYGG.z]} tekst="Kirke, moské, synagoge" />}
            {beat === 1 && (
                <>
                    <Skilt pos={[BYGG.x - 1.5, 3.6, BYGG.z + 2.9]} tekst="En lære" />
                    <Skilt pos={[BYGG.x + 1.3, 2.2, BYGG.z + 4.2]} tekst="En hellig bok" tone="gull" />
                    <Skilt pos={[BYGG.x + 2.9, 3.4, BYGG.z + 3.3]} tekst="Ledere" />
                </>
            )}
            {beat === 2 && (
                <>
                    <Skilt pos={[HYLLE.x - 1.6, 2.9, HYLLE.z + 0.6]} tekst="yoga" tone="lilla" />
                    <Skilt pos={[HYLLE.x + 0.1, 3.8, HYLLE.z + 0.6]} tekst="en kur" tone="lilla" />
                    <Skilt pos={[HYLLE.x + 1.7, 2.9, HYLLE.z + 0.6]} tekst="meditasjon" tone="lilla" />
                </>
            )}
            {beat >= 3 && (
                <>
                    <Skilt pos={[HYLLE.x, 5.1, HYLLE.z]} tekst="Resten blir liggende" tone="gull" />
                    <Skilt pos={[KURV_BUTIKK.x + 0.3, 2.0, KURV_BUTIKK.z]} tekst="Det som virker for deg" tone="lilla" />
                </>
            )}
        </>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    return (
        <>
            <color attach="background" args={[BAKGRUNN]} />
            <fog attach="fog" args={[BAKGRUNN, 30, 70]} />
            <hemisphereLight args={['#ffffff', '#d6c7ad', 1.5]} />
            <directionalLight position={[8, 14, 10]} intensity={1.1} />
            <Kamera modus={modus} beat={beat} playing={playing} />
            {/* Gulv og bakvegg */}
            <mesh position={[0, -0.05, 0]}>
                <boxGeometry args={[44, 0.1, 34]} />
                <meshStandardMaterial color="#d8c8aa" />
            </mesh>
            <mesh position={[0, 4, -12.5]}>
                <boxGeometry args={[44, 8, 0.3]} />
                <meshStandardMaterial color="#f1e9dc" />
            </mesh>
            {modus === 'butikk' ? <Butikken beat={beat} /> : <Hallen modus={modus} beat={beat} />}
            <Merker modus={modus} beat={beat} />
        </>
    );
}

const BRIKKE: Record<Modus, string[]> = {
    messe: ['Alternativmessa', 'Krystaller', 'Tarotkort', 'Yoga og healing', 'Du velger selv'],
    plukk: ['New Age', 'Du bestemmer', 'Biter fra mange steder', 'Vanlige ting å drive med', 'Kvantefysikk?', 'Vær en kritisk leser'],
    butikk: ['Selvbetjeningsbutikken', 'Det vanlige gudshuset', 'Ta det som virker', 'Resten blir liggende'],
};

export function NyreligiositetMessa({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'messe';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const liste = BRIKKE[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas resize={{ offsetSize: true }} dpr={dpr} camera={{ fov: 42, position: [0, 10, 20] }}>
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute left-[2.5%] top-[4%] pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tekst}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="px-5 py-2 rounded-2xl shadow-xl text-3xl font-black"
                        style={{ background: 'rgba(15,23,42,0.88)', color: '#ffffff' }}
                    >
                        {tekst}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
