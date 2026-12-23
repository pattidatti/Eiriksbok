import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Teller } from '../shared';
import { damp, frø, sandY, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Kysten i Normandie i 3D, bygd av enkle former: Atlanterhavsvollen med bunkere og kors
 * på stranden, tidevannet som trekker seg tilbake, spøkelseshæren i England med
 * oppblåsbare stridsvogner, og klippene bak Omaha. Filmen viser aldri mennesker i kamp:
 * stranden er tom, og båtene kommer inn uten folk synlige.
 */

type Modus = 'vollen' | 'tidevann' | 'haer' | 'omaha';

const HOY = 0.55;
const LAV = -1.2;

/** Korsene ligger i tre rader nede i tidevannssonen. */
const KORS: [number, number][] = (() => {
    const ut: [number, number][] = [];
    for (let rad = 0; rad < 3; rad++)
        for (let i = 0; i < 16; i++)
            ut.push([-36 + i * 4.8 + (rad % 2) * 2.4 + (frø(i + rad * 20) - 0.5), 5 + rad * 3.2]);
    return ut;
})();
const MINER: [number, number][] = Array.from({ length: 26 }, (_, i) => [
    -34 + i * 2.7 + (frø(i + 50) - 0.5) * 1.5,
    -1 - frø(i + 70) * 6,
]);
const BUNKER_X = [-24, -12, 0, 12, 24];

function kameraFor(modus: Modus, beat: number, t: number) {
    const s = rolig(t) * 0.25;
    if (modus === 'vollen') {
        switch (beat) {
            case 0:
                return { pos: v(30 - s * 2, 18, 50), se: v(0, 1, -6) };
            case 1:
                return { pos: v(-4 + s, 10, 34), se: v(0, 3, -12) };
            case 2:
                return { pos: v(4 - s * 0.4, 5.5, -2), se: v(0, 3.6, -14) };
            case 3:
                return { pos: v(-40 + s, 6, 7), se: v(10, 1, -4) };
            case 4:
                return { pos: v(16 - s, 10, 26), se: v(0, 0, 6) };
            default:
                return { pos: v(20 - s, 5, 36), se: v(0, 0, 14) };
        }
    }
    if (modus === 'tidevann') {
        switch (beat) {
            case 0:
                return { pos: v(-s, 12, 44), se: v(0, 2, -4) };
            case 1:
                return { pos: v(4, 6, 42), se: v(-8, 12, -40) };
            case 2:
                return { pos: v(24 - s, 10, 32), se: v(0, -0.5, 6) };
            case 3:
                return { pos: v(-8 + s, 2.4, 21), se: v(4, -0.4, 4) };
            case 4:
                return { pos: v(12 - s, 6, 46), se: v(0, 1, 24) };
            default:
                return { pos: v(s, 14, 46), se: v(0, 0, 0) };
        }
    }
    if (modus === 'haer') {
        switch (beat) {
            case 0:
                return { pos: v(-s, 16, 40), se: v(0, 0, 0) };
            case 1:
                return { pos: v(18 - s, 8, 22), se: v(0, 1, 0) };
            case 2:
                return { pos: v(-7 + s * 0.5, 6, 14), se: v(0, 2.5, -4) };
            case 3:
                return { pos: v(4 + s, 8, 24), se: v(10, 5, -8) };
            case 4:
                return { pos: v(0, 32, 38), se: v(0, 0, -8) };
            default:
                return { pos: v(-16 + s, 7, 18), se: v(0, 1, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(28 - s * 2, 14, 50), se: v(0, 4, -10) };
        case 1:
            return { pos: v(-s, 32, 22), se: v(0, 6, -26) };
        case 2:
            return { pos: v(-16 + s * 0.5, 1.6, -5), se: v(-2, 8, -15) };
        default:
            return { pos: v(16 - s, 13, 18), se: v(0, 9, -15) };
    }
}

const HIMMEL: Record<Modus, string[]> = {
    vollen: ['#9fb8cf', '#9fb8cf', '#a7bdd2', '#9fb8cf', '#9fb8cf', '#93a9bf'],
    tidevann: ['#7d89a6', '#1f2b45', '#e9b38c', '#a9c4dd', '#5f6b78', '#a9c4dd'],
    haer: ['#bcd3e6', '#bcd3e6', '#bcd3e6', '#bcd3e6', '#c4d8ea', '#bcd3e6'],
    omaha: ['#8e9fb1', '#8e9fb1', '#8e9fb1', '#8e9fb1'],
};

function havnivaa(modus: Modus, beat: number) {
    if (modus === 'tidevann') return beat <= 1 ? HOY : LAV;
    if (modus === 'omaha') return LAV + 0.3;
    return beat >= 4 ? LAV + 0.4 : HOY;
}

/* ------------------------------------------------------------------ kysten */

function Kyst({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const hoyde = modus === 'omaha' ? 9 : 3;
    const klippe = useMemo(() => {
        const f = new THREE.Shape();
        // Tverrsnitt (z, y): fra toppen av stranden opp skrenten og innover land.
        f.moveTo(-12, 0.8);
        f.lineTo(modus === 'omaha' ? -14 : -16, hoyde);
        f.lineTo(-70, hoyde);
        f.lineTo(-70, -2);
        f.lineTo(-12, -2);
        f.closePath();
        return new THREE.ExtrudeGeometry(f, { depth: 140, bevelEnabled: false });
    }, [modus, hoyde]);

    const hav = useRef<THREE.Mesh>(null);
    const tid = useRef(0);
    const [havStart] = useState<[number, number, number]>([0, havnivaa(modus, beat), 80]);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        tid.current += dt;
        const m = hav.current;
        if (!m) return;
        const storm = modus === 'tidevann' && beat === 4;
        const mal = havnivaa(modus, beat) + (storm ? Math.sin(tid.current * 1.8) * 0.35 : 0);
        m.position.y = damp(m.position.y, mal, storm ? 6 : 1.2, dt);
    });

    return (
        <>
            {/* Sanden skrår ned mot havet */}
            <mesh rotation={[-Math.PI / 2 + 0.0717, 0, 0]} position={[0, sandY(4), 4]}>
                <planeGeometry args={[160, 34]} />
                <meshStandardMaterial color="#e3cf9f" />
            </mesh>
            {/* Skrenten eller klippen, og landet bak */}
            <mesh geometry={klippe} rotation={[0, -Math.PI / 2, 0]} position={[70, 0, 0]}>
                <meshStandardMaterial
                    color={modus === 'omaha' ? '#8f8a6e' : '#b9b083'}
                    flatShading
                />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, hoyde + 0.02, -42]}>
                <planeGeometry args={[140, 56]} />
                <meshStandardMaterial color="#7f9a5a" />
            </mesh>
            {/* Havet */}
            <mesh ref={hav} rotation={[-Math.PI / 2, 0, 0]} position={havStart}>
                <planeGeometry args={[400, 200]} />
                <meshStandardMaterial color="#3f7393" emissive="#1d4a66" emissiveIntensity={0.45} />
            </mesh>
        </>
    );
}

function Kors({ synlig, playing }: { synlig: boolean; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const gruppe = useRef<THREE.Group>(null);
    const [start] = useState<[number, number, number]>([1, synlig ? 1 : 0.001, 1]);
    useLayoutEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        let n = 0;
        KORS.forEach(([x, z], i) => {
            for (let b = 0; b < 3; b++) {
                o.position.set(x, sandY(z) + 0.55, z);
                o.rotation.set(0, (b * Math.PI * 2) / 3 + i * 0.4, 0.62);
                o.updateMatrix();
                m.setMatrixAt(n++, o.matrix);
            }
        });
        m.instanceMatrix.needsUpdate = true;
    }, []);
    useFrame((_, rawDt) => {
        const g = gruppe.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const s = damp(g.scale.y, synlig ? 1 : 0.001, 3, dt);
        g.scale.set(1, s, 1);
        g.visible = s > 0.02;
    });
    return (
        <group ref={gruppe} scale={start}>
            <instancedMesh
                ref={ref}
                args={[undefined, undefined, KORS.length * 3]}
                frustumCulled={false}
            >
                <boxGeometry args={[1.9, 0.2, 0.2]} />
                <meshStandardMaterial color="#3a3530" />
            </instancedMesh>
        </group>
    );
}

function Miner({ synlig, playing }: { synlig: boolean; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const gruppe = useRef<THREE.Group>(null);
    const [start] = useState(synlig ? 1 : 0.001);
    useLayoutEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        MINER.forEach(([x, z], i) => {
            o.position.set(x, sandY(z) + 0.12, z);
            o.rotation.set(0, 0, 0);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
    }, []);
    useFrame((_, rawDt) => {
        const g = gruppe.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const s = damp(g.scale.x, synlig ? 1 : 0.001, 3, dt);
        g.scale.setScalar(s);
        g.visible = s > 0.02;
    });
    return (
        <group ref={gruppe} scale={start}>
            <instancedMesh
                ref={ref}
                args={[undefined, undefined, MINER.length]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.45, 0.45, 0.22, 16]} />
                <meshStandardMaterial color="#4b4f3a" />
            </instancedMesh>
        </group>
    );
}

function Bunkere({
    modus,
    synlig,
    ringer,
    playing,
}: {
    modus: Modus;
    synlig: boolean;
    ringer: boolean;
    playing: boolean;
}) {
    const hoyde = modus === 'omaha' ? 9 : 3;
    const z = modus === 'omaha' ? -16 : -17.5;
    const gruppe = useRef<THREE.Group>(null);
    const [start] = useState<[number, number, number]>([0, synlig ? 0 : -4, 0]);
    useFrame((_, rawDt) => {
        const g = gruppe.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        g.position.y = damp(g.position.y, synlig ? 0 : -4, 2.5, dt);
    });
    return (
        <group ref={gruppe} position={start}>
            {BUNKER_X.map((x) => (
                <group key={x} position={[x, hoyde, z]}>
                    <mesh position={[0, 0.9, 0]}>
                        <boxGeometry args={[3.4, 1.8, 3.2]} />
                        <meshStandardMaterial color="#a3a39a" flatShading />
                    </mesh>
                    <mesh position={[0, 1.15, 1.61]}>
                        <boxGeometry args={[2.2, 0.35, 0.05]} />
                        <meshStandardMaterial color="#1f2124" />
                    </mesh>
                    <mesh position={[0, 1.15, 2.4]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.13, 0.13, 1.8, 10]} />
                        <meshStandardMaterial color="#2d3033" />
                    </mesh>
                    {ringer && (
                        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                            <ringGeometry args={[2.6, 3.1, 40]} />
                            <meshBasicMaterial color="#dc2626" />
                        </mesh>
                    )}
                </group>
            ))}
        </group>
    );
}

/** Bombekratre på platået, et stykke unna bunkerne. */
function Kratre({ synlig }: { synlig: boolean }) {
    const punkter = useMemo(
        () =>
            Array.from({ length: 14 }, (_, i) => ({
                x: -30 + frø(i + 3) * 60,
                z: -26 - frø(i + 9) * 22,
                r: 1 + frø(i + 1) * 1.2,
            })),
        []
    );
    if (!synlig) return null;
    return (
        <>
            {punkter.map((p, i) => (
                <mesh key={i} position={[p.x, 9.05, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[p.r, 20]} />
                    <meshStandardMaterial color="#4a3b2a" />
                </mesh>
            ))}
        </>
    );
}

/** Landgangsbåt uten synlige folk. */
function Baat({
    mal,
    rull,
    playing,
}: {
    mal: [number, number, number];
    rull: number;
    playing: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(mal);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        tid.current += dt;
        g.position.x = damp(g.position.x, mal[0], 0.9, dt);
        g.position.z = damp(g.position.z, mal[2], 0.9, dt);
        g.position.y = mal[1] + Math.sin(tid.current * 1.8) * rull * 1.2;
        g.rotation.z = Math.sin(tid.current * 1.8 + 0.6) * rull;
    });
    return (
        <group ref={ref} position={start}>
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[2.4, 1.1, 5.4]} />
                <meshStandardMaterial color="#5d6b5a" flatShading />
            </mesh>
            <mesh position={[0, 0.75, -2.75]}>
                <boxGeometry args={[2.4, 1.5, 0.2]} />
                <meshStandardMaterial color="#4b574a" />
            </mesh>
        </group>
    );
}

function Maane({ synlig }: { synlig: boolean }) {
    if (!synlig) return null;
    return (
        <mesh position={[-24, 26, -110]}>
            <sphereGeometry args={[5, 32, 24]} />
            <meshBasicMaterial color="#fff8dc" fog={false} />
        </mesh>
    );
}

function Skyer({ synlig, playing }: { synlig: boolean; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        g.position.x += dt * 2;
        if (g.position.x > 20) g.position.x = -20;
    });
    if (!synlig) return null;
    return (
        <group ref={ref}>
            {Array.from({ length: 9 }, (_, i) => (
                <mesh
                    key={i}
                    position={[-50 + i * 13, 11 + frø(i) * 3, 10 - frø(i + 4) * 40]}
                    scale={[7, 1.6, 4]}
                >
                    <sphereGeometry args={[1, 20, 14]} />
                    <meshStandardMaterial color="#6b7480" />
                </mesh>
            ))}
        </group>
    );
}

/* ------------------------------------------------------------------ spøkelseshæren */

const VOGNER: [number, number][] = [
    [-12, 4],
    [-7, 4.5],
    [-2, 4],
    [3, 4.5],
    [8, 4],
    [-10, 9],
    [-5, 9.5],
    [0, 9],
    [5, 9.5],
    [10, 9],
];
const FLY: [number, number][] = [
    [-16, -6],
    [-8, -7],
    [16, 3],
];

function Oppblaasbar({
    pos,
    oppe,
    forsinkelse,
    playing,
    children,
}: {
    pos: [number, number, number];
    oppe: boolean;
    forsinkelse: number;
    playing: boolean;
    children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forrige = useRef(oppe);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (forrige.current !== oppe) {
            forrige.current = oppe;
            tid.current = 0;
        }
        tid.current += dt;
        const mal = oppe && tid.current > forsinkelse ? 1 : 0.12;
        const s = damp(g.scale.y, mal, 2.5, dt);
        g.scale.set(1 + (1 - s) * 0.15, s, 1 + (1 - s) * 0.15);
    });
    return (
        <group ref={ref} position={pos} scale={[1, 0.12, 1]}>
            {children}
        </group>
    );
}

function Stridsvogn() {
    return (
        <>
            <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[2.2, 0.9, 3.4]} />
                <meshStandardMaterial color="#6b7a3a" />
            </mesh>
            <mesh position={[0, 1.15, -0.2]}>
                <boxGeometry args={[1.3, 0.55, 1.5]} />
                <meshStandardMaterial color="#5e6c33" />
            </mesh>
            <mesh position={[0, 1.15, 1.2]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 1.8, 10]} />
                <meshStandardMaterial color="#4f5b2a" />
            </mesh>
        </>
    );
}

function Flymodell() {
    return (
        <>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.7, 0]}>
                <cylinderGeometry args={[0.4, 0.3, 4.2, 14]} />
                <meshStandardMaterial color="#77816a" />
            </mesh>
            <mesh position={[0, 0.75, 0.2]}>
                <boxGeometry args={[6, 0.12, 1.1]} />
                <meshStandardMaterial color="#6d775f" />
            </mesh>
            <mesh position={[0, 0.9, -1.9]}>
                <boxGeometry args={[2, 0.1, 0.6]} />
                <meshStandardMaterial color="#6d775f" />
            </mesh>
        </>
    );
}

function Radioringer({ synlig, playing }: { synlig: boolean; playing: boolean }) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const tid = useRef(0);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        tid.current += dt;
        refs.current.forEach((m, i) => {
            if (!m) return;
            const f = (tid.current * 0.5 + i / 3) % 1;
            m.scale.setScalar(1 + f * 7);
            (m.material as THREE.MeshBasicMaterial).opacity = (1 - f) * 0.8;
        });
    });
    if (!synlig) return null;
    return (
        <group position={[12, 9.5, -8]}>
            {[0, 1, 2].map((i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                >
                    <torusGeometry args={[0.8, 0.08, 8, 40]} />
                    <meshBasicMaterial color="#dc2626" transparent />
                </mesh>
            ))}
        </group>
    );
}

function Haeren({ beat, playing }: { beat: number; playing: boolean }) {
    const oppe = beat >= 1;
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color="#86a85e" />
            </mesh>
            {/* Telt */}
            {[-14, -9, -4].map((x, i) => (
                <mesh key={x} position={[x, 1, -14]} rotation={[0, Math.PI / 4, 0]}>
                    <coneGeometry args={[2, 2, 4]} />
                    <meshStandardMaterial color={i === 1 ? '#a8a27a' : '#9a946c'} flatShading />
                </mesh>
            ))}
            {/* Hovedkvarteret med flagget */}
            <mesh position={[0, 1.3, -4]}>
                <boxGeometry args={[4, 2.6, 3]} />
                <meshStandardMaterial color="#a8a27a" />
            </mesh>
            <mesh position={[2.6, 3, -4]}>
                <cylinderGeometry args={[0.07, 0.07, 6, 8]} />
                <meshStandardMaterial color="#444444" />
            </mesh>
            <mesh position={[3.4, 5.4, -4]}>
                <boxGeometry args={[1.5, 0.9, 0.05]} />
                <meshStandardMaterial color="#1d4ed8" />
            </mesh>
            {/* Radiomasta */}
            <mesh position={[12, 4.75, -8]}>
                <cylinderGeometry args={[0.12, 0.25, 9.5, 8]} />
                <meshStandardMaterial color="#555b61" />
            </mesh>
            <Radioringer synlig={beat === 3 || beat === 4} playing={playing} />
            {/* Falske bygninger: bare en fasade med stag bak */}
            {[-22, -18].map((x) => (
                <group key={x} position={[x, 0, 2]}>
                    <mesh position={[0, 2, 0]}>
                        <boxGeometry args={[3.4, 4, 0.12]} />
                        <meshStandardMaterial color="#c9b79c" />
                    </mesh>
                    <mesh position={[0, 1.6, -1]} rotation={[0.9, 0, 0]}>
                        <boxGeometry args={[0.12, 0.12, 3.6]} />
                        <meshStandardMaterial color="#6b4f3a" />
                    </mesh>
                </group>
            ))}
            {VOGNER.map(([x, z], i) => (
                <Oppblaasbar
                    key={`v${i}`}
                    pos={[x, 0, z]}
                    oppe={oppe}
                    forsinkelse={i * 0.25}
                    playing={playing}
                >
                    <Stridsvogn />
                </Oppblaasbar>
            ))}
            {FLY.map(([x, z], i) => (
                <Oppblaasbar
                    key={`f${i}`}
                    pos={[x, 0, z]}
                    oppe={oppe}
                    forsinkelse={1 + i * 0.4}
                    playing={playing}
                >
                    <Flymodell />
                </Oppblaasbar>
            ))}
        </>
    );
}

/* ------------------------------------------------------------------ scenen */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b, t) => kameraFor(modus, b, t), beat, playing);
    const bakgrunn = useRef<THREE.Color>(null);
    const taake = useRef<THREE.Fog>(null);
    const lys = useRef<THREE.AmbientLight>(null);
    const forste = useRef(true);
    const maal = useMemo(() => new THREE.Color(), []);
    const natt = modus === 'tidevann' && beat === 1;

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const liste = HIMMEL[modus];
        maal.set(liste[Math.min(beat, liste.length - 1)]);
        const k = forste.current ? 1 : 1 - Math.exp(-1.2 * dt);
        forste.current = false;
        bakgrunn.current?.lerp(maal, k);
        taake.current?.color.lerp(maal, k);
        if (lys.current)
            lys.current.intensity = damp(lys.current.intensity, natt ? 0.45 : 1, 1.5, dt);
    });

    const kystmodus = modus !== 'haer';
    return (
        <>
            <color ref={bakgrunn} attach="background" args={[HIMMEL[modus][0]]} />
            <fog ref={taake} attach="fog" args={[HIMMEL[modus][0], 70, 220]} />
            <ambientLight ref={lys} intensity={1} />
            <hemisphereLight args={['#dfe9f5', '#6b5f45', 0.9]} />
            <directionalLight
                position={[-30, 40, 40]}
                intensity={natt ? 0.35 : 1.2}
                color={natt ? '#bcd0ff' : '#fff4e0'}
            />
            {kystmodus && (
                <>
                    <Kyst modus={modus} beat={beat} playing={playing} />
                    <Bunkere
                        modus={modus}
                        synlig={modus !== 'vollen' || beat >= 1}
                        ringer={modus === 'omaha' && beat === 3}
                        playing={playing}
                    />
                    <Kors synlig={modus !== 'vollen' || beat >= 4} playing={playing} />
                    <Miner synlig={modus === 'vollen' && beat >= 4} playing={playing} />
                    <Kratre synlig={modus === 'omaha' && beat >= 1} />
                    <Maane synlig={modus === 'tidevann' && beat === 1} />
                    <Skyer synlig={modus === 'tidevann' && beat === 4} playing={playing} />
                    {modus === 'vollen' && beat >= 5 && (
                        <Baat mal={[0, LAV + 0.4, 16]} rull={0.03} playing={playing} />
                    )}
                    {modus === 'tidevann' && beat === 4 && (
                        <Baat mal={[0, LAV, 25]} rull={0.22} playing={playing} />
                    )}
                    {modus === 'omaha' &&
                        beat === 0 &&
                        [-10, 0, 10].map((x, i) => (
                            <Baat
                                key={x}
                                mal={[x, LAV + 0.3, 24 + i * 3]}
                                rull={0.03}
                                playing={playing}
                            />
                        ))}
                </>
            )}
            {modus === 'haer' && <Haeren beat={beat} playing={playing} />}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    vollen: [
        'Kysten av Frankrike: hvor kommer angrepet?',
        'Atlanterhavsvollen',
        'Bunker: tykt betongbygg',
        'Rommel: stopp dem på stranden',
        'Miner og kors på strendene',
        'Korsene skal rive opp bunnen på båtene',
    ],
    tidevann: [
        'Tre ting må passe samtidig',
        '1. Fullmåne: lys om natta',
        '2. Lavvann like etter soloppgang',
        'Hindringene ligger tørt',
        '3. Rolig vær',
        'Månen og tidevannet: bare 5. til 7. juni',
    ],
    haer: [
        'Sørøst-England: en hær som ikke fantes',
        'Falske stridsvogner og fly, mange oppblåsbare',
        'Sjef: general George S. Patton',
        'Falske radiomeldinger',
        'Dobbeltagenter sender falske opplysninger',
        'Juan Pujol García, dobbeltagent',
    ],
    omaha: [
        'Omaha: det verste stedet',
        'Bombene bommer',
        'Bratte klipper bak stranden',
        'Nye, erfarne tyske soldater på Omaha',
    ],
};

const SJEKK = ['Fullmåne', 'Lavvann like etter soloppgang', 'Rolig vær'];

function sjekkStatus(beat: number, i: number): 'av' | 'ja' | 'usikker' {
    if (beat === 5) return i < 2 ? 'ja' : 'usikker';
    if (i === 0) return beat >= 1 ? 'ja' : 'av';
    if (i === 1) return beat >= 2 ? 'ja' : 'av';
    return beat === 4 ? 'usikker' : 'av';
}

export function DdagenStranda({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'vollen';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = LAPPER[modus];
    const lapp = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 500, position: [30, 18, 50] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                <motion.div
                    key={lapp}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ top: '6%' }}
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl bg-white text-slate-900 font-black text-3xl shadow-xl text-center"
                        style={{ maxWidth: '86%' }}
                    >
                        {lapp}
                    </div>
                </motion.div>
            </AnimatePresence>

            {modus === 'vollen' && beat === 4 && (
                <div
                    className="absolute left-0 right-0 flex justify-center gap-4"
                    style={{ bottom: '6%' }}
                >
                    <Teller verdi={6000000} etikett="miner" />
                    <Teller verdi={500000} etikett="kors av tre og metall" forsinkelse={0.6} />
                </div>
            )}

            {modus === 'tidevann' && (
                <div
                    className="absolute left-0 right-0 flex justify-center gap-3"
                    style={{ bottom: '6%' }}
                >
                    {SJEKK.map((t, i) => {
                        const st = sjekkStatus(beat, i);
                        return (
                            <motion.div
                                key={t}
                                animate={{
                                    opacity: st === 'av' ? 0.55 : 1,
                                    scale: st === 'av' ? 0.95 : 1,
                                }}
                                className="rounded-2xl px-5 py-2.5 text-2xl font-black shadow-xl"
                                style={{
                                    background:
                                        st === 'ja'
                                            ? '#15803d'
                                            : st === 'usikker'
                                              ? '#d97706'
                                              : '#ffffff',
                                    color: st === 'av' ? '#334155' : '#ffffff',
                                }}
                            >
                                {st === 'ja' ? '✓ ' : st === 'usikker' ? '? ' : ''}
                                {t}
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {modus === 'haer' && beat === 2 && (
                <Kort
                    tittel="George S. Patton"
                    tekst="Amerikansk general. Tyskerne hadde stor respekt for ham."
                />
            )}
            {modus === 'haer' && beat === 1 && (
                <Kort tittel="Falske" tekst="Mange av stridsvognene og flyene var oppblåsbare." />
            )}
            {modus === 'haer' && beat === 4 && (
                <Kort
                    tittel="Dobbeltagent"
                    tekst="Later som han spionerer for tyskerne, men sender dem falske opplysninger."
                />
            )}
            {modus === 'omaha' && beat === 3 && (
                <Kort
                    tittel="Erfarne soldater"
                    tekst="Tyskerne hadde nettopp fått dem inn på Omaha."
                />
            )}
            {modus === 'haer' && beat === 5 && (
                <Kort
                    tittel="Jernkorset"
                    tekst="Tyskerne ga dobbeltagenten en tysk medalje. De trodde han jobbet for dem."
                    medalje
                />
            )}
        </div>
    );
}

function Kort({ tittel, tekst, medalje }: { tittel: string; tekst: string; medalje?: boolean }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute flex items-center gap-4 rounded-2xl bg-white px-5 py-4 shadow-xl"
            style={{ right: '4%', bottom: '7%', width: '40%' }}
        >
            {medalje && (
                <svg viewBox="0 0 80 80" style={{ width: 72, height: 72, flex: 'none' }}>
                    <path
                        d="M 30 6 L 50 6 L 46 30 L 74 26 L 74 54 L 46 50 L 50 74 L 30 74 L 34 50 L 6 54 L 6 26 L 34 30 Z"
                        fill="#111827"
                        stroke="#e5e7eb"
                        strokeWidth={4}
                        strokeLinejoin="round"
                    />
                </svg>
            )}
            <div>
                <div className="text-3xl font-black text-slate-900">{tittel}</div>
                <div className="text-xl font-semibold" style={{ color: '#475569' }}>
                    {tekst}
                </div>
            </div>
        </motion.div>
    );
}
