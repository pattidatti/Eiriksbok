import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, v, FARGE, stolerFor, type Modus, type StolMal } from './felles3d';

/**
 * Bordet: arabisk enhet som et møtebord. Hvert land er en stol. Hvem som sitter ved
 * enden av bordet, er hvem som leder. Fire moduser:
 * nasser (helten ved bordet), union (Egypt og Syria på én benk), ledere (alle vil
 * sitte ved enden) og idag (rundbordet med 22 stoler).
 */

type Registrer = (id: string, o: THREE.Object3D | null) => void;

/** Klokke per beat: tiden siden beaten startet. Står stille på pause. */
function useBeatTid(beat: number, playing: boolean) {
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
    });
    return tid;
}

function kameraFor(modus: Modus, beat: number): { pos: THREE.Vector3; se: THREE.Vector3 } {
    switch (modus) {
        case 'nasser':
            return [
                { pos: v(0.2, 4.6, 8.6), se: v(-2.6, 1.5, 1.6) },
                { pos: v(0.2, 4.6, 8.6), se: v(-2.6, 1.7, 1.6) },
                { pos: v(0.5, 6.2, 9), se: v(-2.6, 1.5, 1) },
                { pos: v(0, 8, 13.5), se: v(-2.6, 1, 3) },
                { pos: v(3, 8, 9.5), se: v(-3.6, 1.2, 0) },
                { pos: v(0, 12, 21), se: v(0, 2.2, -3) },
            ][Math.min(beat, 5)];
        case 'union':
            if (beat >= 4) return { pos: v(1.8, 6.4, 11), se: v(1.8, 2, -1.5) };
            return { pos: v(0, 6.4, 8.6), se: v(0, 2.2, -1.2) };
        case 'ledere':
            if (beat >= 1 && beat <= 3) return { pos: v(-1.2, 10.5, 6.5), se: v(-5, 1.4, -0.2) };
            return { pos: v(1.5, 9.5, 11.5), se: v(-1, 1, 0) };
        case 'idag':
            if (beat === 3) return { pos: v(0, 17, 7), se: v(0, 0, 0.4) };
            if (beat === 4) return { pos: v(0, 9.5, 12), se: v(0, 1, -2) };
            return { pos: v(0, 9, 12.5), se: v(0, 1.2, 0.5) };
    }
}

function Kamera({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const m = kameraFor(modus, beat);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return null;
}

/** En stol som glir til plassen sin, skifter farge og lyser når den er i fokus. */
function Stol({
    mal,
    beat,
    playing,
    reg,
}: {
    mal: StolMal;
    beat: number;
    playing: boolean;
    reg: Registrer;
}) {
    const gruppe = useRef<THREE.Group>(null);
    const rygg = useRef<THREE.Mesh>(null);
    const mat = useRef<THREE.MeshStandardMaterial>(null);
    const ryggMat = useRef<THREE.MeshStandardMaterial>(null);
    const [start] = useState(() => ({
        x: mal.fraX ?? mal.x,
        z: mal.z,
        rot: mal.rot,
        s: mal.synlig ? mal.skala : 0.001,
    }));
    const tid = useBeatTid(beat, playing);
    const farge = useMemo(() => new THREE.Color(), []);
    useFrame((_, rawDt) => {
        const g = gruppe.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        g.position.x = damp(g.position.x, mal.x, 2.2, dt);
        g.position.z = damp(g.position.z, mal.z, 2.2, dt);
        let d = mal.rot - g.rotation.y;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        g.rotation.y += d * (1 - Math.exp(-3 * dt));
        const s = damp(g.scale.x, mal.synlig ? mal.skala : 0.001, 3, dt);
        g.scale.setScalar(s);
        if (rygg.current) {
            const h = damp(rygg.current.scale.y, mal.hoy ? 2.1 : 1, 3, dt);
            rygg.current.scale.y = h;
            rygg.current.position.y = 1.0 + 0.65 * h;
        }
        farge.set(mal.farge);
        const lyser = !!mal.lys && tid.current >= (mal.lysForsinkelse ?? 0);
        for (const m of [mat.current, ryggMat.current]) {
            if (!m) continue;
            m.color.lerp(farge, 1 - Math.exp(-3 * dt));
            m.emissiveIntensity = damp(m.emissiveIntensity, lyser ? 0.3 : 0, 4, dt);
        }
    });
    return (
        <group
            ref={(o) => {
                gruppe.current = o;
                reg(mal.id, o);
            }}
            position={[start.x, 0, start.z]}
            rotation={[0, start.rot, 0]}
            scale={start.s}
        >
            <mesh position={[0, 0.95, 0]}>
                <boxGeometry args={[1.1, 0.18, 1.1]} />
                <meshStandardMaterial
                    ref={mat}
                    color={mal.farge}
                    emissive="#fde68a"
                    emissiveIntensity={0}
                />
            </mesh>
            <mesh ref={rygg} position={[0, 1.65, -0.5]}>
                <boxGeometry args={[1.1, 1.3, 0.16]} />
                <meshStandardMaterial
                    ref={ryggMat}
                    color={mal.farge}
                    emissive="#fde68a"
                    emissiveIntensity={0}
                />
            </mesh>
            {[
                [-0.45, -0.45],
                [0.45, -0.45],
                [-0.45, 0.45],
                [0.45, 0.45],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.45, z]}>
                    <boxGeometry args={[0.12, 0.9, 0.12]} />
                    <meshStandardMaterial color="#57534e" />
                </mesh>
            ))}
        </group>
    );
}

/** En ting som glir mot et mål og vokser fram eller krymper bort. */
function Ting({
    id,
    mal,
    synlig,
    playing,
    reg,
    children,
}: {
    id: string;
    mal: THREE.Vector3;
    synlig: boolean;
    playing: boolean;
    reg: Registrer;
    children: ReactNode;
}) {
    const g = useRef<THREE.Group>(null);
    const [start] = useState(() => ({ p: mal.clone(), s: synlig ? 1 : 0.001 }));
    useFrame((_, rawDt) => {
        const o = g.current;
        if (!o) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        o.position.x = damp(o.position.x, mal.x, 2, dt);
        o.position.y = damp(o.position.y, mal.y, 2, dt);
        o.position.z = damp(o.position.z, mal.z, 2, dt);
        o.scale.setScalar(damp(o.scale.x, synlig ? 1 : 0.001, 3, dt));
    });
    return (
        <group
            ref={(o) => {
                g.current = o;
                reg(id, o);
            }}
            position={start.p}
            scale={start.s}
        >
            {children}
        </group>
    );
}

function Langbord() {
    return (
        <group>
            <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[11, 0.25, 3.2]} />
                <meshStandardMaterial color="#8b5e34" />
            </mesh>
            {[
                [-5, -1.3],
                [5, -1.3],
                [-5, 1.3],
                [5, 1.3],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.75, z]}>
                    <boxGeometry args={[0.25, 1.5, 0.25]} />
                    <meshStandardMaterial color="#6b4423" />
                </mesh>
            ))}
        </group>
    );
}

function Smalbord() {
    return (
        <group>
            <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[5.4, 0.25, 1.8]} />
                <meshStandardMaterial color="#8b5e34" />
            </mesh>
            <mesh position={[0, 0.8, 0.8]}>
                <boxGeometry args={[5.2, 1.5, 0.1]} />
                <meshStandardMaterial color="#6b4423" />
            </mesh>
        </group>
    );
}

function Rundbord({ ring }: { ring: boolean }) {
    return (
        <group>
            <mesh position={[0, 1.6, 0]}>
                <cylinderGeometry args={[4.2, 4.2, 0.25, 64]} />
                <meshStandardMaterial color="#8b5e34" />
            </mesh>
            <mesh position={[0, 0.8, 0]}>
                <cylinderGeometry args={[0.6, 0.9, 1.5, 24]} />
                <meshStandardMaterial color="#6b4423" />
            </mesh>
            {ring && (
                <mesh position={[0, 1.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[1.2, 1.45, 48]} />
                    <meshStandardMaterial color="#f8fafc" />
                </mesh>
            )}
        </group>
    );
}

/** Nasser som figur: står ved stolen, setter seg, og følger stolen. */
function Figur({ mal, playing, reg }: { mal: THREE.Vector3; playing: boolean; reg: Registrer }) {
    return (
        <Ting id="figur" mal={mal} synlig playing={playing} reg={reg}>
            <mesh position={[0, 0.75, 0]}>
                <cylinderGeometry args={[0.32, 0.38, 1.5, 24]} />
                <meshStandardMaterial color="#4d5b2a" />
            </mesh>
            <mesh position={[0, 1.78, 0]}>
                <sphereGeometry args={[0.3, 32, 24]} />
                <meshStandardMaterial color="#c08a5b" />
            </mesh>
            <mesh position={[0, 2.02, 0]}>
                <cylinderGeometry args={[0.3, 0.32, 0.14, 24]} />
                <meshStandardMaterial color="#3f4a22" />
            </mesh>
        </Ting>
    );
}

function Krone() {
    return (
        <group>
            <mesh>
                <cylinderGeometry args={[0.42, 0.42, 0.3, 24, 1, true]} />
                <meshStandardMaterial
                    color="#eab308"
                    side={THREE.DoubleSide}
                    emissive="#a16207"
                    emissiveIntensity={0.3}
                />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => {
                const a = (i / 5) * Math.PI * 2;
                return (
                    <mesh key={i} position={[Math.cos(a) * 0.4, 0.28, Math.sin(a) * 0.4]}>
                        <coneGeometry args={[0.1, 0.28, 8]} />
                        <meshStandardMaterial color="#eab308" />
                    </mesh>
                );
            })}
        </group>
    );
}

function Blokk({
    farge,
    mal = [1.4, 1.4, 1.4],
}: {
    farge: string;
    mal?: [number, number, number];
}) {
    return (
        <mesh>
            <boxGeometry args={mal} />
            <meshStandardMaterial color={farge} />
        </mesh>
    );
}

function NasserScene({ beat, playing, reg }: { beat: number; playing: boolean; reg: Registrer }) {
    const stoler = stolerFor('nasser', beat);
    const egypt = stoler.find((s) => s.id === 'egypt')!;
    const figurMal =
        beat <= 3 ? v(egypt.x + 1.3, 0, egypt.z + 0.4) : v(egypt.x + 0.05, 0.25, egypt.z);
    const kroneMal =
        beat === 0 ? v(egypt.x, 2.75, egypt.z - 0.5) : v(egypt.x + 0.2, 0.3, egypt.z + 2.2);
    return (
        <>
            <Langbord />
            {stoler.map((s) => (
                <Stol key={s.id} mal={s} beat={beat} playing={playing} reg={reg} />
            ))}
            <Figur mal={figurMal} playing={playing} reg={reg} />
            <Ting id="krone" mal={kroneMal} synlig={beat <= 1} playing={playing} reg={reg}>
                <Krone />
            </Ting>
            <Ting
                id="kanal"
                mal={v(-0.8, 1.76, 0.4)}
                synlig={beat >= 2 && beat <= 3}
                playing={playing}
                reg={reg}
            >
                <mesh>
                    <boxGeometry args={[0.45, 0.06, 2.4]} />
                    <meshStandardMaterial
                        color="#2563eb"
                        emissive="#1d4ed8"
                        emissiveIntensity={0.3}
                    />
                </mesh>
            </Ting>
            {(
                [
                    ['storbritannia', '#1e3a8a', -5.6, 4.8],
                    ['frankrike', '#3b82f6', -3, 5.6],
                    ['israel', '#64748b', -0.4, 4.8],
                ] as [string, string, number, number][]
            ).map(([id, farge, x, z]) => (
                <Ting
                    key={id}
                    id={id}
                    mal={beat === 3 ? v(x, 0.7, z) : v(x, 0.7, z + 7)}
                    synlig={beat === 3}
                    playing={playing}
                    reg={reg}
                >
                    <Blokk farge={farge} />
                </Ting>
            ))}
            {(
                [
                    ['usa', '#1d4ed8', -11.5],
                    ['sovjet', '#b91c1c', 11.5],
                ] as [string, string, number][]
            ).map(([id, farge, x]) => (
                <Ting
                    key={id}
                    id={id}
                    mal={v(x, 2.2, -4)}
                    synlig={beat === 5}
                    playing={playing}
                    reg={reg}
                >
                    <Blokk farge={farge} mal={[3, 4.4, 3]} />
                </Ting>
            ))}
            {beat === 4 && (
                <mesh position={[egypt.x, 0.02, egypt.z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[1.5, 48]} />
                    <meshBasicMaterial color="#fde68a" transparent opacity={0.85} />
                </mesh>
            )}
        </>
    );
}

function UnionScene({ beat, playing, reg }: { beat: number; playing: boolean; reg: Registrer }) {
    const stoler = stolerFor('union', beat);
    return (
        <>
            <Smalbord />
            {stoler.map((s) => (
                <Stol key={s.id} mal={s} beat={beat} playing={playing} reg={reg} />
            ))}
            <Ting
                id="baath"
                mal={v(1.9, 1.98, 0.3)}
                synlig={beat === 3}
                playing={playing}
                reg={reg}
            >
                <Blokk farge="#991b1b" mal={[0.9, 0.5, 0.6]} />
            </Ting>
            {beat <= 3 && (
                <mesh position={[0, 1.76, 0.55]}>
                    <boxGeometry args={[4.6, 0.06, 0.5]} />
                    <meshStandardMaterial color={FARGE.egypt} />
                </mesh>
            )}
        </>
    );
}

function LedereScene({ beat, playing, reg }: { beat: number; playing: boolean; reg: Registrer }) {
    const stoler = stolerFor('ledere', beat);
    const delt = beat >= 4;
    return (
        <>
            <Langbord />
            {stoler.map((s) => (
                <Stol key={s.id} mal={s} beat={beat} playing={playing} reg={reg} />
            ))}
            <Ting
                id="baath-s"
                mal={delt ? v(3, 1.98, -0.9) : v(0.32, 1.98, 0)}
                synlig={delt}
                playing={playing}
                reg={reg}
            >
                <Blokk farge={delt ? FARGE.syria : '#991b1b'} mal={[0.62, 0.5, 0.7]} />
            </Ting>
            <Ting
                id="baath-i"
                mal={delt ? v(-3, 1.98, -0.9) : v(-0.32, 1.98, 0)}
                synlig={delt}
                playing={playing}
                reg={reg}
            >
                <Blokk farge={delt ? FARGE.irak : '#991b1b'} mal={[0.62, 0.5, 0.7]} />
            </Ting>
        </>
    );
}

function IdagScene({ beat, playing, reg }: { beat: number; playing: boolean; reg: Registrer }) {
    const stoler = stolerFor('idag', beat);
    const saudi = stoler.find((s) => s.id === 'saudi')!;
    const mottakere = stoler.filter((_, i) => i % 3 === 1);
    return (
        <>
            <Rundbord ring={beat === 3} />
            {stoler.map((s) => (
                <Stol key={s.id} mal={s} beat={beat} playing={playing} reg={reg} />
            ))}
            <Ting
                id="baath-i"
                mal={v(-3.2, 1.98, 1.4)}
                synlig={beat <= 1}
                playing={playing}
                reg={reg}
            >
                <Blokk farge={FARGE.irak} mal={[0.62, 0.5, 0.7]} />
            </Ting>
            <Ting
                id="baath-s"
                mal={v(3.2, 1.98, 1.4)}
                synlig={beat <= 1}
                playing={playing}
                reg={reg}
            >
                <Blokk farge={FARGE.syria} mal={[0.62, 0.5, 0.7]} />
            </Ting>
            <Ting id="mynter" mal={v(0, 1.73, 3.1)} synlig={beat === 2} playing={playing} reg={reg}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                    <mesh key={i} position={[0, i * 0.13, 0]}>
                        <cylinderGeometry args={[0.38, 0.38, 0.11, 32]} />
                        <meshStandardMaterial
                            color="#eab308"
                            emissive="#a16207"
                            emissiveIntensity={0.25}
                        />
                    </mesh>
                ))}
            </Ting>
            {beat === 2 &&
                mottakere.map((s) => (
                    <Line
                        key={s.id}
                        points={[
                            [saudi.x * 0.62, 2.1, saudi.z * 0.62],
                            [s.x * 0.66, 1.8, s.z * 0.66],
                        ]}
                        color="#ca8a04"
                        lineWidth={3}
                        dashed
                        dashSize={0.3}
                        gapSize={0.2}
                    />
                ))}
        </>
    );
}

interface Merkelapp {
    id: string;
    tekst: string;
    farge: string;
    /** Objektet merket følger, og høyden over det. */
    objekt?: string;
    punkt?: THREE.Vector3;
    dy?: number;
    /** Hvilken side av punktet merket står på. */
    side?: 'midt' | 'venstre' | 'hoyre';
}

function merkerFor(modus: Modus, beat: number): Merkelapp[] {
    const M = (
        id: string,
        tekst: string,
        farge: string,
        ekstra: Partial<Merkelapp> = {}
    ): Merkelapp => ({
        id,
        tekst,
        farge,
        objekt: id,
        dy: 3.2,
        ...ekstra,
    });
    switch (modus) {
        case 'nasser':
            return [
                ...(beat === 0
                    ? [
                          M('egypt', 'Egypt: kong Faruk', '#92400e', {
                              dy: 2.6,
                              side: 'hoyre' as const,
                          }),
                          M('figur', 'Nasser, offiser', '#3f4a22', {
                              dy: 2.6,
                              side: 'venstre' as const,
                          }),
                      ]
                    : []),
                ...(beat === 1
                    ? [
                          M('krone', 'Juli 1952: kong Faruk kastes', '#92400e', { dy: 0.9 }),
                          M('figur', 'Nasser', '#3f4a22', { dy: 2.6, side: 'venstre' as const }),
                      ]
                    : []),
                ...(beat === 2
                    ? [
                          M('egypt', 'Nasser: president fra 1956', '#92400e', {
                              dy: 2.8,
                              side: 'hoyre' as const,
                          }),
                          M('kanal', 'Suezkanalen', '#1d4ed8', {
                              dy: 0.3,
                              side: 'venstre' as const,
                          }),
                      ]
                    : []),
                ...(beat === 3
                    ? [
                          M('storbritannia', 'Storbritannia', '#1e3a8a', { dy: 1.2 }),
                          M('frankrike', 'Frankrike', '#1d4ed8', { dy: 1.2 }),
                          M('israel', 'Israel', '#334155', { dy: 1.2 }),
                          M('egypt', 'Egypt', '#92400e', { dy: 3 }),
                      ]
                    : []),
                ...(beat === 4 ? [M('egypt', 'Nasser', '#92400e', { dy: 2.9 })] : []),
                ...(beat === 5
                    ? [
                          M('usa', 'USA', '#1d4ed8', { dy: 2.8 }),
                          M('sovjet', 'Sovjetunionen', '#b91c1c', { dy: 2.8 }),
                          {
                              id: 'midt',
                              tekst: 'Nasser: araberne som en tredje vei',
                              farge: '#92400e',
                              punkt: v(0, 4.2, 0),
                          },
                      ]
                    : []),
            ];
        case 'union':
            if (beat === 0)
                return [
                    M('egypt', 'Egypt', '#92400e', { dy: 2.8 }),
                    M('syria', 'Syria', '#14532d', { dy: 2.8 }),
                ];
            if (beat === 1)
                return [
                    M('egypt', 'Egypt: Nasser er president', '#92400e', { dy: 2.2, side: 'hoyre' }),
                    M('syria', 'Syriske ledere tok første steg', '#14532d', {
                        dy: 2.8,
                        side: 'venstre',
                    }),
                ];
            if (beat === 2)
                return [
                    M('egypt', 'Egypt bestemmer', '#92400e', { dy: 2.4, side: 'hoyre' }),
                    M('syria', 'Syria', '#14532d', { dy: 2.2, side: 'venstre' }),
                ];
            if (beat === 3)
                return [
                    M('baath', 'Baath-partiet: forbudt', '#991b1b', { dy: -0.1, side: 'venstre' }),
                    M('syria', 'Misnøye i Syria', '#991b1b', { dy: 3.2, side: 'venstre' }),
                ];
            return [
                M('egypt', 'Egypt', '#92400e', { dy: 2.6, side: 'hoyre' }),
                M('syria', 'Syria: selvstendig igjen', '#14532d', { dy: 2.9 }),
            ];
        case 'ledere': {
            if (beat === 0)
                return [
                    M('egypt', 'Egypt', '#92400e', { dy: 2.9 }),
                    M('irak', 'Irak', '#5b21b6', { dy: 2.9 }),
                    M('syria', 'Syria', '#14532d', { dy: 2.9 }),
                    M('libya', 'Libya', '#155e75', { dy: 2.9 }),
                ];
            if (beat === 1)
                return [
                    M('leder', 'Lederplassen', '#a16207', { dy: 3.5, side: 'hoyre' }),
                    M('egypt', 'Egypt: Nasser', '#92400e', { dy: 2.9, side: 'venstre' }),
                ];
            if (beat === 2)
                return [
                    M('leder', 'Lederplassen', '#a16207', { dy: 3.5, side: 'hoyre' }),
                    M('irak', 'Irak: Saddam Hussein', '#5b21b6', { dy: 2.9, side: 'venstre' }),
                ];
            if (beat === 3)
                return [
                    M('syria', 'Syria: Hafez al-Assad', '#14532d', { dy: 3.6, side: 'venstre' }),
                    M('libya', 'Libya: Muammar al-Gaddafi', '#155e75', {
                        dy: 2.2,
                        side: 'venstre',
                    }),
                    M('irak', 'Irak: Saddam Hussein', '#5b21b6', { dy: 2.9, side: 'hoyre' }),
                ];
            return [
                M('baath-s', 'Baath i Syria', '#14532d', { dy: 0.9 }),
                M('baath-i', 'Baath i Irak', '#5b21b6', { dy: 0.9 }),
            ];
        }
        case 'idag':
            if (beat === 0)
                return [
                    M('irak', 'Irak: Baath styrer til 2003', '#5b21b6', { dy: 2.9 }),
                    M('syria', 'Syria: Baath i mange tiår', '#14532d', { dy: 2.9 }),
                ];
            if (beat === 1)
                return [
                    M('baath-i', 'Baath i Irak', '#5b21b6', { dy: 0.9 }),
                    M('baath-s', 'Baath i Syria', '#14532d', { dy: 0.9 }),
                ];
            if (beat === 2) return [M('saudi', 'Saudi-Arabia: oljepenger', '#a16207', { dy: 2.7 })];
            if (beat === 3)
                return [
                    {
                        id: 'midt',
                        tekst: '22 stoler, 22 medlemmer',
                        farge: '#0f172a',
                        punkt: v(0, 1.8, 0),
                    },
                ];
            return [
                {
                    id: 'midt',
                    tekst: '2011: fra land til land',
                    farge: '#a16207',
                    punkt: v(0, 2.6, -1),
                },
            ];
    }
}

const tmp = new THREE.Vector3();

/** Flytter DOM-merkene til punktet på skjermen. Skriver stilen direkte, aldri setState. */
function Merkeflytter({
    merker,
    finnMerke,
    finnObjekt,
}: {
    merker: Merkelapp[];
    finnMerke: (id: string) => HTMLDivElement | null | undefined;
    finnObjekt: (id: string) => THREE.Object3D | null | undefined;
}) {
    useFrame(({ camera, size }) => {
        for (const m of merker) {
            const el = finnMerke(m.id);
            if (!el) continue;
            if (m.punkt) tmp.copy(m.punkt);
            else {
                const o = finnObjekt(m.objekt ?? m.id);
                if (!o) continue;
                o.getWorldPosition(tmp);
                tmp.y += m.dy ?? 3;
            }
            tmp.project(camera);
            el.style.left = `${((tmp.x + 1) / 2) * size.width}px`;
            el.style.top = `${((1 - tmp.y) / 2) * size.height}px`;
            el.style.opacity = tmp.z > 1 ? '0' : '1';
        }
    });
    return null;
}

const OVERSKRIFT: Record<Modus, string[]> = {
    nasser: [
        'Egypt, før 1952',
        'Juli 1952',
        '1956: president og Suezkanalen',
        '1956: angrep på Egypt',
        'En helt for mange arabere',
        'En tredje vei i den kalde krigen',
    ],
    union: [
        '1. februar 1958',
        'President for hele landet: Nasser',
        'I praksis: Egypt bestemmer',
        'Partiene forbys',
        '28. september 1961',
    ],
    ledere: [
        'Nesten alle var for enhet',
        'Men hvem skal lede?',
        'Irak vil lede',
        'Syria og Libya vil også lede',
        '1966: Baath-partiet deler seg',
    ],
    idag: [
        'Baath-partiet styrer videre',
        'Ett parti ble to',
        'Penger fra Saudi-Arabia',
        'Den arabiske liga i dag',
        'Det som binder sammen',
    ],
};

const BRIKKER: Record<Modus, (string | null)[]> = {
    nasser: [
        'Stolene er landene. Enden av bordet: den som leder',
        null,
        null,
        null,
        'sto opp mot de gamle kolonimaktene',
        null,
    ],
    union: ['Den forente arabiske republikk', null, null, null, null],
    ledere: [
        null,
        'Nasser ville at Egypt skulle styre',
        null,
        'Alle ville at sitt eget land skulle lede an',
        'to partier som konkurrerer',
    ],
    idag: [
        null,
        'to Baath-partier som konkurrerer',
        'Ifølge en tysk oppslagsbok: mange land ble avhengige av pengene',
        'Ligaen kan ikke bestemme over medlemslandene',
        'språk, musikk, film og nyheter',
    ],
};

export function PanarabiskBord({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus && props.modus in OVERSKRIFT ? props.modus : 'nasser';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const merkeRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const objektRefs = useRef<Record<string, THREE.Object3D | null>>({});
    const reg = useMemo<Registrer>(
        () => (id, o) => {
            objektRefs.current[id] = o;
        },
        []
    );
    const merker = merkerFor(modus, beat);
    const linjer = OVERSKRIFT[modus];
    const tittel = linjer[Math.min(beat, linjer.length - 1)];
    const brikke = BRIKKER[modus][Math.min(beat, BRIKKER[modus].length - 1)];
    const Scene = { nasser: NasserScene, union: UnionScene, ledere: LedereScene, idag: IdagScene }[
        modus
    ];

    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 8, 12] }}
            >
                <color attach="background" args={['#efe7da']} />
                <fog attach="fog" args={['#efe7da', 30, 60]} />
                <hemisphereLight args={['#ffffff', '#b8a98c', 1.5]} />
                <directionalLight position={[6, 12, 8]} intensity={1.2} />
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[80, 80]} />
                    <meshStandardMaterial color="#d2c2a6" />
                </mesh>
                <Kamera modus={modus} beat={beat} playing={playing} />
                <Scene beat={beat} playing={playing} reg={reg} />
                <Merkeflytter
                    merker={merker}
                    finnMerke={(id) => merkeRefs.current[id]}
                    finnObjekt={(id) => objektRefs.current[id]}
                />
            </Canvas>
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {merker.map((m) => (
                    <div
                        key={`${modus}-${beat}-${m.id}`}
                        ref={(el) => {
                            merkeRefs.current[m.id] = el;
                        }}
                        className="absolute"
                        style={{ opacity: 0, transition: 'opacity 0.6s' }}
                    >
                        <div
                            className="px-4 py-1.5 rounded-xl bg-white/95 shadow-lg font-black text-2xl whitespace-nowrap border-b-4"
                            style={{
                                transform:
                                    m.side === 'venstre'
                                        ? 'translate(-8%, -100%)'
                                        : m.side === 'hoyre'
                                          ? 'translate(-92%, -100%)'
                                          : 'translate(-50%, -100%)',
                                color: m.farge,
                                borderColor: m.farge,
                            }}
                        >
                            {m.tekst}
                        </div>
                    </div>
                ))}
            </div>
            <AnimatePresence mode="wait">
                <motion.div
                    key={`${modus}-${tittel}`}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute top-[5%] left-[4%] px-5 py-2 rounded-2xl bg-white/95 shadow-xl font-display font-black text-3xl text-slate-900"
                >
                    {tittel}
                </motion.div>
            </AnimatePresence>
            {brikke && (
                <div
                    className="absolute inset-x-0 flex justify-center pointer-events-none"
                    style={{ bottom: '5%' }}
                >
                    <motion.div
                        key={`${modus}-${brikke}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="px-6 py-2.5 rounded-2xl bg-slate-900/90 text-white shadow-xl text-2xl font-bold"
                    >
                        {brikke}
                    </motion.div>
                </div>
            )}
        </div>
    );
}
