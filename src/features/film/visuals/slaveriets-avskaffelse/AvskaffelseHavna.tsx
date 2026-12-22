import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Teller } from '../shared';

/**
 * En havn i Europa rundt 1800, i 3D. To moduser:
 * - kapplop: skipene går tettere og tettere før forbudet 1. januar 1803
 * - norge: Norges del: slavefort, sild og tørrfisk, sukkerraffineri, skipet Fredensborg
 * Ingen mennesker i bildet. Merkelapper og tall ligger som DOM over lerretet.
 */

type Modus = 'kapplop' | 'norge';
type V3 = [number, number, number];

function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'kapplop') {
        switch (beat) {
            case 0:
                return { pos: v(-30 + t * 0.5, 13, 34), se: v(0, 1, 2) };
            case 1:
                return { pos: v(-6, 7, 28), se: v(0, 2, 3) };
            case 2:
                return { pos: v(18, 5, 20), se: v(4, 2.5, 6) };
            case 3:
                return { pos: v(-34, 18, 30), se: v(4, 0, 10) };
            default:
                return { pos: v(-20, 30, 52), se: v(8, 0, 18) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-30, 14, 34), se: v(0, 1, 2) };
        case 1:
            return { pos: v(46, 7, 28), se: v(62, 1.5, 10) };
        case 2:
            return { pos: v(-20, 5, 12), se: v(-13, 1.5, -1) };
        case 3:
            return { pos: v(18, 8, 20), se: v(11, 4, -3) };
        default:
            return { pos: v(-4, 5, 28), se: v(5, 2.5, 14) };
    }
}

interface SkipMal {
    pos: V3;
    rot: number;
    synlig: boolean;
}

/** Hvor hvert av de sju skipene skal være. Skip 0-2 ligger ved kaia, 3-6 er ute på havet. */
function skipFor(modus: Modus, beat: number): SkipMal[] {
    const kai: SkipMal[] = [
        { pos: [-9, 0, 4], rot: 0, synlig: true },
        { pos: [0, 0, 4], rot: 0, synlig: true },
        { pos: [9, 0, 4], rot: 0, synlig: true },
    ];
    const ute: SkipMal[] = [
        { pos: [6, 0, 16], rot: -0.5, synlig: true },
        { pos: [16, 0, 24], rot: -0.6, synlig: true },
        { pos: [-4, 0, 26], rot: -0.4, synlig: true },
        { pos: [26, 0, 34], rot: -0.6, synlig: true },
    ];
    if (modus === 'norge') {
        return [
            kai[0],
            beat === 4 ? { pos: [5, 0, 14], rot: -0.25, synlig: true } : kai[1],
            kai[2],
            { ...ute[0], synlig: beat === 0 },
            { ...ute[1], synlig: beat === 0 },
            { ...ute[2], synlig: false },
            { ...ute[3], synlig: false },
        ];
    }
    if (beat <= 2) {
        return [
            kai[0],
            kai[1],
            kai[2],
            ute[0],
            { ...ute[1], synlig: beat === 0 },
            { ...ute[2], synlig: false },
            { ...ute[3], synlig: false },
        ];
    }
    // Beat 3-4: skipene ved kaia legger ut, og nye kommer til.
    return [
        { pos: [2, 0, 12], rot: -0.4, synlig: true },
        { pos: [12, 0, 18], rot: -0.5, synlig: true },
        { pos: [9, 0, 4], rot: 0, synlig: true },
        { pos: [20, 0, 28], rot: -0.55, synlig: true },
        { pos: [30, 0, 36], rot: -0.6, synlig: true },
        { pos: [-2, 0, 30], rot: -0.4, synlig: beat >= 4 },
        { pos: [40, 0, 44], rot: -0.6, synlig: beat >= 4 },
    ];
}

function useSkrog() {
    return useMemo(() => {
        const s = new THREE.Shape();
        s.moveTo(-4.2, 2.4);
        s.lineTo(4.8, 2.0);
        s.quadraticCurveTo(4.2, 0.3, 3.2, 0);
        s.lineTo(-3.4, 0);
        s.quadraticCurveTo(-4.1, 0.5, -4.2, 2.4);
        const g = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false });
        g.translate(0, -0.7, -1.2);
        return g;
    }, []);
}

function Skip({
    mal,
    skrog,
    navn,
}: {
    mal: SkipMal;
    skrog: THREE.ExtrudeGeometry;
    navn?: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(mal);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = Math.min(rawDt, 0.05);
        const k = forste.current ? 100 : 1;
        forste.current = false;
        g.position.x = damp(g.position.x, mal.pos[0], 0.9 * k, dt);
        g.position.z = damp(g.position.z, mal.pos[2], 0.9 * k, dt);
        g.rotation.y = damp(g.rotation.y, mal.rot, 0.9 * k, dt);
        const s = damp(g.scale.x, mal.synlig ? 1 : 0.001, 3 * k, dt);
        g.scale.setScalar(s);
        g.visible = s > 0.02;
    });
    return (
        <group ref={ref} position={start.pos} rotation={[0, start.rot, 0]}>
            <mesh geometry={skrog}>
                <meshStandardMaterial color="#5b3a22" flatShading />
            </mesh>
            <mesh position={[0.2, 1.25, 0]}>
                <boxGeometry args={[8.4, 0.12, 2.2]} />
                <meshStandardMaterial color="#b08a5a" />
            </mesh>
            {/* Akterkastell */}
            <mesh position={[-3.2, 2.0, 0]}>
                <boxGeometry args={[1.8, 1.4, 2.4]} />
                <meshStandardMaterial color="#6b4428" />
            </mesh>
            {[-2.2, 0.4, 2.8].map((x, i) => (
                <group key={x} position={[x, 0, 0]}>
                    <mesh position={[0, 4.2, 0]}>
                        <cylinderGeometry args={[0.09, 0.12, 6.4, 6]} />
                        <meshStandardMaterial color="#3f2a1d" />
                    </mesh>
                    <mesh position={[0, 4.4 - i * 0.2, 0]}>
                        <boxGeometry args={[0.08, 2.4 - i * 0.2, 2.6 - i * 0.3]} />
                        <meshStandardMaterial color="#f4efe2" />
                    </mesh>
                </group>
            ))}
            {navn && (
                <mesh position={[-3.2, 2.1, 1.22]}>
                    <boxGeometry args={[1.6, 0.5, 0.04]} />
                    <meshStandardMaterial color="#f4efe2" />
                </mesh>
            )}
        </group>
    );
}

function Hus({ x, z, b, h, farge }: { x: number; z: number; b: number; h: number; farge: string }) {
    return (
        <group position={[x, 1.2, z]}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, 4]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, h, 0]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[b * 0.72, b * 0.72, 4.1]} />
                <meshStandardMaterial color="#7f3b2a" />
            </mesh>
        </group>
    );
}

function Raffineri({ synlig }: { synlig: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => {
        const g = ref.current;
        if (!g) return;
        const s = damp(g.scale.y, synlig ? 1 : 0.001, 3, Math.min(dt, 0.05));
        g.scale.set(1, s, 1);
        g.visible = s > 0.02;
    });
    return (
        <group ref={ref} position={[11, 1.2, -4]}>
            <mesh position={[0, 3, 0]}>
                <boxGeometry args={[7, 6, 5]} />
                <meshStandardMaterial color="#9a3f2b" />
            </mesh>
            {[-2, 0, 2].map((x) => (
                <mesh key={x} position={[x, 3.6, 2.52]}>
                    <boxGeometry args={[0.9, 1.4, 0.05]} />
                    <meshStandardMaterial color="#fde68a" />
                </mesh>
            ))}
            <mesh position={[2.4, 8, -1]}>
                <cylinderGeometry args={[0.5, 0.7, 5, 10]} />
                <meshStandardMaterial color="#7c2d12" />
            </mesh>
            {/* Sukkersekker på kaia */}
            {[-2.5, -1.5, -0.5].map((x, i) => (
                <mesh key={x} position={[x, 0.45 + (i === 1 ? 0.6 : 0), 3.4]}>
                    <boxGeometry args={[0.9, 0.7, 0.7]} />
                    <meshStandardMaterial color="#f1e7cf" />
                </mesh>
            ))}
        </group>
    );
}

/** Tønner med saltet sild og en hjell med tørrfisk på kaia. */
function Fisk({ synlig }: { synlig: boolean }) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, dt) => {
        const g = ref.current;
        if (!g) return;
        const s = damp(g.scale.x, synlig ? 1 : 0.001, 3, Math.min(dt, 0.05));
        g.scale.setScalar(s);
        g.visible = s > 0.02;
    });
    const tonner: V3[] = [
        [-16, 1.75, 1.2],
        [-15, 1.75, 1.2],
        [-14, 1.75, 1.2],
        [-15.5, 2.85, 1.2],
        [-14.5, 2.85, 1.2],
        [-12, 1.75, 1.6],
        [-11, 1.75, 1.6],
    ];
    const fisk: V3[] = [];
    for (let i = 0; i < 9; i++) fisk.push([-14.4 + i * 0.5, 3.2, -2.2]);
    return (
        <group ref={ref} position={[0, 0, 0]}>
            {tonner.map((p, i) => (
                <mesh key={i} position={p}>
                    <cylinderGeometry args={[0.42, 0.42, 1.1, 14]} />
                    <meshStandardMaterial color="#8b5a2b" />
                </mesh>
            ))}
            {/* Hjell: to stativ og en stang med fisk */}
            {[-14.8, -10].map((x) => (
                <mesh key={x} position={[x, 2.4, -2.2]}>
                    <cylinderGeometry args={[0.08, 0.08, 2.4, 6]} />
                    <meshStandardMaterial color="#6b4f33" />
                </mesh>
            ))}
            <mesh position={[-12.4, 3.55, -2.2]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 5, 6]} />
                <meshStandardMaterial color="#6b4f33" />
            </mesh>
            {fisk.map((p, i) => (
                <mesh key={`f${i}`} position={p} scale={[0.16, 0.6, 0.08]}>
                    <sphereGeometry args={[1, 10, 8]} />
                    <meshStandardMaterial color="#cdbb92" />
                </mesh>
            ))}
        </group>
    );
}

/** Et slavefort på en strand i Vest-Afrika: hvite murer med tårn, og palmer. Ingen mennesker. */
function Fort() {
    return (
        <group position={[62, 0, 8]}>
            <mesh position={[0, 0.3, 0]}>
                <boxGeometry args={[30, 0.8, 18]} />
                <meshStandardMaterial color="#e5cf98" />
            </mesh>
            {[
                [0, -4, 14, 0.8],
                [0, 4, 14, 0.8],
                [-7, 0, 0.8, 8.8],
                [7, 0, 0.8, 8.8],
            ].map(([x, z, b, d], i) => (
                <mesh key={i} position={[x, 2.2, z]}>
                    <boxGeometry args={[b, 3.2, d]} />
                    <meshStandardMaterial color="#f5f1e6" />
                </mesh>
            ))}
            {[
                [-7, -4],
                [7, -4],
                [-7, 4],
                [7, 4],
            ].map(([x, z], i) => (
                <mesh key={`t${i}`} position={[x, 3, z]}>
                    <boxGeometry args={[2.2, 4.8, 2.2]} />
                    <meshStandardMaterial color="#ebe5d4" />
                </mesh>
            ))}
            <mesh position={[0, 3.2, -1]}>
                <boxGeometry args={[5, 3.8, 3]} />
                <meshStandardMaterial color="#e7e0cc" />
            </mesh>
            {[
                [-12, 3],
                [11, -3],
                [12.5, 2],
            ].map(([x, z], i) => (
                <group key={`p${i}`} position={[x, 0.6, z]}>
                    <mesh position={[0, 2.4, 0]} rotation={[0, 0, 0.12]}>
                        <cylinderGeometry args={[0.15, 0.22, 4.8, 6]} />
                        <meshStandardMaterial color="#7a5a35" />
                    </mesh>
                    <mesh position={[0.3, 4.9, 0]} scale={[1.8, 0.5, 1.8]}>
                        <sphereGeometry args={[1, 12, 8]} />
                        <meshStandardMaterial color="#2f7d3a" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const skrog = useSkrog();
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const m = kameraFor(modus, beat, beatTid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    const skip = skipFor(modus, beat);
    return (
        <>
            <color attach="background" args={['#cfe3f1']} />
            <fog attach="fog" args={['#cfe3f1', 70, 160]} />
            <hemisphereLight args={['#ffffff', '#6b7f8f', 1.5]} />
            <directionalLight position={[20, 30, 15]} intensity={1.4} />
            {/* Havet */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0, 30]}>
                <planeGeometry args={[220, 160]} />
                <meshStandardMaterial color="#4f8fb8" emissive="#1e4d6e" emissiveIntensity={0.35} />
            </mesh>
            {/* Kaia og land bak */}
            <mesh position={[0, 0.6, -1]}>
                <boxGeometry args={[44, 1.2, 4]} />
                <meshStandardMaterial color="#8a7a66" />
            </mesh>
            <mesh position={[0, 0.5, -14]}>
                <boxGeometry args={[60, 1, 22]} />
                <meshStandardMaterial color="#9aa57f" />
            </mesh>
            <Hus x={-15} z={-6} b={5} h={4} farge="#d8c4a0" />
            <Hus x={-8} z={-7} b={5} h={5} farge="#c9a77c" />
            <Hus x={-1} z={-6} b={5} h={4.4} farge="#e2d2b5" />
            <Hus x={5} z={-7} b={4} h={5.4} farge="#b99a72" />
            {modus === 'norge' && <Raffineri synlig={beat >= 3} />}
            {modus === 'norge' && <Fisk synlig={beat >= 2} />}
            {modus === 'norge' && beat === 1 && <Fort />}
            {skip.map((m, i) => (
                <Skip key={i} mal={m} skrog={skrog} navn={modus === 'norge' && i === 1} />
            ))}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    kapplop: [
        'En havn i Europa, 1802',
        'Snart forbudt',
        'Slavebundne',
        'Kjøpmennene skynder seg',
        'Ti år før forbudet',
    ],
    norge: [
        'Norge var med',
        'Vest-Afrika: et slavefort',
        'Saltet sild og tørrfisk',
        'Sukkerraffinerier',
        'Slaveskipet Fredensborg',
    ],
};

export function AvskaffelseHavna({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'kapplop';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const tittel = OVERSKRIFT[modus][Math.min(beat, 4)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [-30, 13, 34] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div
                className="absolute inset-x-0 flex justify-center pointer-events-none"
                style={{ top: '5%' }}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tittel}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-2 rounded-2xl shadow-xl text-3xl font-black"
                        style={{ background: 'rgba(15,23,42,0.88)', color: '#f8fafc' }}
                    >
                        {tittel}
                    </motion.div>
                </AnimatePresence>
            </div>
            <Info modus={modus} beat={beat} />
        </div>
    );
}

function Kortboks({
    children,
    side = 'venstre',
}: {
    children: ReactNode;
    side?: 'venstre' | 'hoyre';
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="absolute px-6 py-4 rounded-2xl shadow-xl"
            style={{
                background: 'rgba(255,255,255,0.96)',
                bottom: '6%',
                ...(side === 'venstre' ? { left: '4%' } : { right: '4%' }),
                maxWidth: '46%',
            }}
        >
            {children}
        </motion.div>
    );
}

function Info({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'kapplop') {
        if (beat === 1)
            return (
                <Kortboks key="k1">
                    <div className="text-3xl font-black text-slate-900">1. januar 1803:</div>
                    <div className="text-2xl font-semibold text-slate-700">
                        forbudt for dansk-norske skip å frakte slavebundne
                    </div>
                </Kortboks>
            );
        if (beat === 2)
            return (
                <Kortboks key="k2">
                    <div className="text-3xl font-black text-slate-900">Slavebundne:</div>
                    <div className="text-2xl font-semibold text-slate-700">
                        mennesker som ble eid av andre
                    </div>
                </Kortboks>
            );
        if (beat === 4)
            return (
                <div key="k4" className="absolute" style={{ left: '4%', bottom: '6%' }}>
                    <Teller
                        verdi={30000}
                        prefiks="over "
                        etikett="mennesker fraktet de ti siste årene"
                        tone="rod"
                    />
                </div>
            );
        return null;
    }
    if (beat === 0)
        return (
            <div key="n0" className="absolute" style={{ left: '4%', bottom: '6%' }}>
                <Teller
                    verdi={100000}
                    prefiks="ca. "
                    etikett="mennesker fraktet på dansk-norske skip"
                    tone="rod"
                />
            </div>
        );
    if (beat === 1)
        return (
            <Kortboks key="n1" side="hoyre">
                <div className="text-2xl font-black text-slate-900">
                    Ni av dem som styrte fortene, var nordmenn
                </div>
                <div className="text-xl font-semibold text-slate-700">
                    Her ble mennesker holdt innelåst til skipene kom
                </div>
            </Kortboks>
        );
    if (beat === 2)
        return (
            <Kortboks key="n2" side="hoyre">
                <div className="text-2xl font-black text-slate-900">Solgt fra norske havner</div>
                <div className="text-xl font-semibold text-slate-700">
                    brukt som mat til de slavebundne
                </div>
            </Kortboks>
        );
    if (beat === 3)
        return (
            <Kortboks key="n3">
                <div className="text-2xl font-black text-slate-900">Bergen, Trondheim, Halden</div>
                <div className="text-xl font-semibold text-slate-700">
                    sukkeret fra plantasjene ble gjort ferdig her
                </div>
            </Kortboks>
        );
    return (
        <Kortboks key="n4" side="hoyre">
            <div className="text-2xl font-black text-slate-900">Fredensborg</div>
            <div className="text-xl font-semibold text-slate-700">
                norske navn på mannskapslistene
            </div>
        </Kortboks>
    );
}
