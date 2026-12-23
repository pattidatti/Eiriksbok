import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, v } from './felles3d';
import { Merkelapper } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Blyanten fra «Jeg, en blyant» (Leonard E. Read, 1958).
 * «deler»: blyanten svever over en rad med alt den krever: tre, sag, stål, gruve, grafitt
 * og maling.
 * «folk»: blyanten midt i en tett, utellbar mengde mennesker i grupper med hver sin farge,
 * et tomt kontor uten sjef, mynter (prisene) som går mellom gruppene, og til slutt en vei.
 */

type Modus = 'deler' | 'folk';

interface Kam {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kameraFor(modus: Modus, beat: number, t: number): Kam {
    if (modus === 'deler') {
        switch (beat) {
            case 0:
                return { pos: v(1.5 - rolig(t) * 0.1, 4.6, 7.5), se: v(0, 3.5, 0) };
            case 1:
                return { pos: v(-3, 5.4, 6.5), se: v(0, 3.4, 0) };
            case 2:
                return { pos: v(-3, 4.2, 14), se: v(-3, 1.6, 0) };
            default:
                return { pos: v(0, 5, 18), se: v(0, 1.6, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(Math.sin(rolig(t) * 0.04) * 6, 17, 25), se: v(0, 0, 0) };
        case 1:
            return { pos: v(16, 21, 18), se: v(0, 0, 0) };
        case 2:
            return { pos: v(3, 4.5, 16.5), se: v(0, 1, 8) };
        case 3:
            return { pos: v(0, 26, 15), se: v(0, 0, 0) };
        default:
            return { pos: v(-7, 13, 27), se: v(0, 0, 6) };
    }
}

/* ----------------------------- Blyanten ----------------------------- */

/** Blyanten langs x-aksen, med midten i origo. 9 enheter lang. */
function Blyant() {
    return (
        <group>
            <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.45, 0.45, 6, 6]} />
                <meshStandardMaterial color="#facc15" flatShading />
            </mesh>
            {/* Treet i spissen */}
            <mesh position={[3.65, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.45, 1.3, 6]} />
                <meshStandardMaterial color="#e8c08a" flatShading />
            </mesh>
            {/* Grafitten i tuppen */}
            <mesh position={[4.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.16, 0.42, 16]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            {/* Metallringen og viskelæret */}
            <mesh position={[-3.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.48, 0.48, 0.5, 24]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[-3.85, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.45, 0.45, 0.7, 24]} />
                <meshStandardMaterial color="#f9a8d4" />
            </mesh>
        </group>
    );
}

/* ----------------------------- Delene ----------------------------- */

function Tre() {
    return (
        <group>
            <mesh position={[0, 0.8, 0]}>
                <cylinderGeometry args={[0.25, 0.35, 1.6, 12]} />
                <meshStandardMaterial color="#7c4a1e" />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
                <coneGeometry args={[1, 2.2, 16]} />
                <meshStandardMaterial color="#166534" />
            </mesh>
        </group>
    );
}

function Sag() {
    return (
        <group position={[0, 0.9, 0]} rotation={[0, 0, 0.3]}>
            <mesh>
                <boxGeometry args={[2, 0.5, 0.05]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[-1.2, 0.05, 0]}>
                <boxGeometry args={[0.5, 0.7, 0.2]} />
                <meshStandardMaterial color="#b45309" />
            </mesh>
        </group>
    );
}

function Staal() {
    return (
        <group>
            {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0, 0.2 + i * 0.4, 0]}>
                    <boxGeometry args={[1.8, 0.36, 0.6]} />
                    <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.4} />
                </mesh>
            ))}
        </group>
    );
}

function Gruve() {
    return (
        <group>
            <mesh position={[0, 0.6, -0.3]} scale={[1.4, 0.9, 1]}>
                <sphereGeometry args={[1.1, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#a8a29e" />
            </mesh>
            <mesh position={[0, 0.45, 0.62]}>
                <boxGeometry args={[0.8, 0.9, 0.1]} />
                <meshStandardMaterial color="#1c1917" />
            </mesh>
        </group>
    );
}

function Grafitt() {
    return (
        <mesh position={[0, 0.25, 0]} rotation={[0, 0.4, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 2.2, 16]} />
            <meshStandardMaterial color="#1f2937" metalness={0.3} roughness={0.5} />
        </mesh>
    );
}

function Maling() {
    return (
        <group>
            <mesh position={[0, 0.6, 0]}>
                <cylinderGeometry args={[0.6, 0.6, 1.2, 32]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.6, 0]}>
                <cylinderGeometry args={[0.61, 0.61, 0.5, 32]} />
                <meshStandardMaterial color="#facc15" />
            </mesh>
        </group>
    );
}

const DELER = [
    { navn: 'Tre', x: -7.5, fra: 2, C: Tre },
    { navn: 'Sag', x: -4.5, fra: 2, C: Sag },
    { navn: 'Stål', x: -1.5, fra: 2, C: Staal },
    { navn: 'Gruve', x: 1.5, fra: 2, C: Gruve },
    { navn: 'Grafitt', x: 4.5, fra: 3, C: Grafitt },
    { navn: 'Maling', x: 7.5, fra: 3, C: Maling },
];

function Deler({ beat, playing }: { beat: number; playing: boolean }) {
    const blyant = useRef<THREE.Group>(null);
    const tid = useRef(0);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        tid.current += dt;
        if (blyant.current) {
            blyant.current.rotation.x = tid.current * 0.4;
        }
    });
    return (
        <>
            <color attach="background" args={['#f1ead9']} />
            <fog attach="fog" args={['#f1ead9', 30, 70]} />
            <ambientLight intensity={0.9} />
            <directionalLight position={[5, 12, 8]} intensity={1.4} />
            <hemisphereLight args={['#fffbeb', '#a16207', 0.5]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[80, 60]} />
                <meshStandardMaterial color="#d6c4a0" />
            </mesh>
            <group position={[0, 3.6, 0]}>
                <group ref={blyant}>
                    <Blyant />
                </group>
            </group>
            {DELER.filter((d) => beat >= d.fra).map((d) => (
                <group key={d.navn} position={[d.x, 0, 1.2]}>
                    <d.C />
                    <Line
                        points={[
                            [0, 1.2, 0],
                            [d.x * -0.35, 3.1, -1.2],
                        ]}
                        color="#a16207"
                        lineWidth={2}
                        dashed
                        dashSize={0.25}
                        gapSize={0.18}
                    />
                    <Html position={[0, -0.35, 0.6]} center zIndexRange={[10, 0]}>
                        <div
                            className="px-3 py-1 rounded-xl bg-white/90 text-slate-900 font-bold text-2xl shadow whitespace-nowrap"
                            style={{ fontFamily: 'Outfit, Inter, sans-serif' }}
                        >
                            {d.navn}
                        </div>
                    </Html>
                </group>
            ))}
        </>
    );
}

/* ----------------------------- Folket ----------------------------- */

const GRUPPEFARGER = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2'];

interface Person {
    x: number;
    z: number;
    gruppe: number;
}

let frø = 7;
function tilfeldig() {
    frø = (frø * 16807) % 2147483647;
    return (frø - 1) / 2147483646;
}

function lagFolk(): Person[] {
    frø = 7;
    const ut: Person[] = [];
    for (let i = 0; i < 1100; i++) {
        const a = tilfeldig() * Math.PI * 2;
        const r = 4.2 + Math.sqrt(tilfeldig()) * 18;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const gruppe = Math.floor(((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 3)) % 6;
        ut.push({ x, z, gruppe });
    }
    return ut;
}

const FOLK = lagFolk();
const ANTALL_MYNTER = 48;

function Folk({ beat, playing }: { beat: number; playing: boolean }) {
    const kropper = useRef<THREE.InstancedMesh>(null);
    const hoder = useRef<THREE.InstancedMesh>(null);
    const mynter = useRef<THREE.InstancedMesh>(null);
    const tid = useRef(0);
    const farget = useRef(-1);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const farge = useMemo(() => new THREE.Color(), []);
    const veiSkala = useRef(0);
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        tid.current += dt;
        const k = kropper.current;
        const h = hoder.current;
        if (k && h) {
            // Veien får plass på beat 4: de som står der, går til side.
            veiSkala.current =
                farget.current === -1
                    ? beat >= 4
                        ? 1
                        : 0
                    : damp(veiSkala.current, beat >= 4 ? 1 : 0, 3, dt);
            FOLK.forEach((p, i) => {
                const iVeien = Math.abs(p.z - 10) < 1.5;
                const vedPulten = beat === 2 && Math.hypot(p.x, p.z - 8) < 3.6;
                const s = vedPulten ? 0 : iVeien ? 1 - veiSkala.current : 1;
                dummy.position.set(p.x, 0.5, p.z);
                dummy.scale.setScalar(s);
                dummy.updateMatrix();
                k.setMatrixAt(i, dummy.matrix);
                dummy.position.set(p.x, 1.15, p.z);
                dummy.updateMatrix();
                h.setMatrixAt(i, dummy.matrix);
            });
            k.instanceMatrix.needsUpdate = true;
            h.instanceMatrix.needsUpdate = true;
            const fargelagt = beat >= 1 ? 1 : 0;
            if (farget.current !== fargelagt) {
                farget.current = fargelagt;
                FOLK.forEach((p, i) => {
                    farge.set(fargelagt ? GRUPPEFARGER[p.gruppe] : '#64748b');
                    k.setColorAt(i, farge);
                });
                if (k.instanceColor) k.instanceColor.needsUpdate = true;
            }
        }
        const m = mynter.current;
        if (m) {
            for (let i = 0; i < ANTALL_MYNTER; i++) {
                const gruppe = i % 6;
                const a = (gruppe + 0.5) * (Math.PI / 3);
                const p = (tid.current * 0.18 + i / ANTALL_MYNTER) % 1;
                // Mynter går fram og tilbake mellom gruppene og blyanten.
                const ut = Math.floor(i / 6) % 2 === 0;
                const r = 15 * (ut ? p : 1 - p) + 1.5;
                dummy.position.set(Math.cos(a) * r, 2.2 + Math.sin(p * Math.PI) * 2.5, Math.sin(a) * r);
                dummy.rotation.set(Math.PI / 2, 0, tid.current);
                dummy.scale.setScalar(beat === 3 ? 1 : 0);
                dummy.updateMatrix();
                m.setMatrixAt(i, dummy.matrix);
            }
            m.instanceMatrix.needsUpdate = true;
        }
    });
    return (
        <>
            <color attach="background" args={['#dbeafe']} />
            <fog attach="fog" args={['#dbeafe', 45, 95]} />
            <ambientLight intensity={0.9} />
            <directionalLight position={[8, 20, 10]} intensity={1.4} />
            <hemisphereLight args={['#f8fafc', '#78716c', 0.5]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[120, 100]} />
                <meshStandardMaterial color="#e7e0cf" />
            </mesh>
            <group position={[0, 0.9, 0]} scale={1.4} rotation={[0, 0.5, 0]}>
                <Blyant />
            </group>
            <instancedMesh
                ref={kropper}
                args={[undefined, undefined, FOLK.length]}
                frustumCulled={false}
            >
                <capsuleGeometry args={[0.22, 0.55, 3, 8]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh ref={hoder} args={[undefined, undefined, FOLK.length]} frustumCulled={false}>
                <sphereGeometry args={[0.18, 12, 10]} />
                <meshStandardMaterial color="#e0b98a" />
            </instancedMesh>
            <instancedMesh ref={mynter} args={[undefined, undefined, ANTALL_MYNTER]} frustumCulled={false}>
                <cylinderGeometry args={[0.45, 0.45, 0.1, 24]} />
                <meshStandardMaterial color="#facc15" emissive="#a16207" emissiveIntensity={0.4} metalness={0.4} />
            </instancedMesh>
            {/* Det tomme kontoret: ingen sitter og gir ordre */}
            {beat === 2 && (
                <group position={[0, 0, 8]}>
                    <mesh position={[0, 0.9, 0]}>
                        <boxGeometry args={[2.6, 0.12, 1.3]} />
                        <meshStandardMaterial color="#92400e" />
                    </mesh>
                    {[
                        [-1.2, -0.55],
                        [1.2, -0.55],
                        [-1.2, 0.55],
                        [1.2, 0.55],
                    ].map(([x, z], i) => (
                        <mesh key={i} position={[x, 0.45, z]}>
                            <boxGeometry args={[0.1, 0.9, 0.1]} />
                            <meshStandardMaterial color="#78350f" />
                        </mesh>
                    ))}
                    <mesh position={[0, 0.55, -1.1]}>
                        <boxGeometry args={[0.9, 0.1, 0.9]} />
                        <meshStandardMaterial color="#1e293b" />
                    </mesh>
                    <mesh position={[0, 1.1, -1.5]}>
                        <boxGeometry args={[0.9, 1.1, 0.1]} />
                        <meshStandardMaterial color="#1e293b" />
                    </mesh>
                    {/* Papirbunken med ordre som ingen gir */}
                    <mesh position={[0.6, 1.0, 0.1]}>
                        <boxGeometry args={[0.6, 0.08, 0.8]} />
                        <meshStandardMaterial color="#f8fafc" />
                    </mesh>
                </group>
            )}
            {beat >= 4 && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 10]}>
                    <planeGeometry args={[60, 2.4]} />
                    <meshStandardMaterial color="#57534e" />
                </mesh>
            )}
        </>
    );
}

/* ----------------------------- Kamera og ramme ----------------------------- */

function Kamera({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const forste = useRef(true);
    const sist = useRef(beat);
    const tid = useRef(0);
    const se = useRef(new THREE.Vector3());
    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (sist.current !== beat) {
            sist.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const m = kameraFor(modus, beat, tid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return null;
}

const MERKER: Record<Modus, string[][]> = {
    deler: [
        ['Jeg, en blyant', 'Leonard E. Read, 1958'],
        ['Ingen kan lage den alene', 'helt fra bunnen av'],
        ['Tre, sag, stål og gruver'],
        ['Grafitt og maling'],
    ],
    folk: [
        ['Tusenvis av mennesker'],
        ['Ulike språk og religioner', 'Har aldri møtt hverandre'],
        ['Read: ingen på et kontor ga ordre'],
        ['Prisene binder det sammen', 'Spontan orden'],
        ['Tilhengerne: da kan markedet', 'bygge en vei også'],
    ],
};

export function NapBlyant({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'deler';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = MERKER[modus];
    const linjer = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [2, 5, 8] }}
                gl={{ antialias: true }}
            >
                <Kamera modus={modus} beat={beat} playing={playing} />
                {modus === 'deler' ? (
                    <Deler beat={beat} playing={playing} />
                ) : (
                    <Folk beat={beat} playing={playing} />
                )}
            </Canvas>
            <Merkelapper nokkel={`${modus}-${beat}`} linjer={linjer} />
        </div>
    );
}
