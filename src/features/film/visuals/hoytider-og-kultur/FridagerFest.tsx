import { useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { KameraRigg, Merke, Person, type KameraMal } from './Felles3D';
import { damp, FARGE, useBeatTid, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Tre steder i 3D der høytidene lever.
 *
 * «lag»: julen som tre trappetrinn, lag på lag: jólablót nederst, 25. desember fra
 *   900-tallet i midten, og julen i dag øverst med krybbe, julenisse, salmer og pepperkaker.
 * «hus»: et dukkehus der en familie feirer jul med pinnekjøtt og gaver, mens kirka står mørk
 *   i bakgrunnen. Så påskeegg på bordet.
 * «lys»: en gate i Norge en vinterkveld. Id-bordet, og divali-lysene i tre hus.
 */

type Modus = 'lag' | 'hus' | 'lys';

/* ------------------------------------ KAMERA ------------------------------------ */

function kamera(modus: Modus, beat: number, t: number): KameraMal {
    if (modus === 'lag') {
        switch (beat) {
            case 0:
                return { pos: v(0.5 + rolig(t) * 0.12, 5, 13), se: v(0, 1.4, 0) };
            case 1:
                return { pos: v(-1.5, 7.5, 5), se: v(-1.4, 3.2, -2) };
            case 2:
                return { pos: v(2.4, 7.5, 5), se: v(1.8, 3.2, -2) };
            default:
                return { pos: v(-9, 7.5, 12 + rolig(t) * 0.15), se: v(0, 1.8, 0) };
        }
    }
    if (modus === 'hus') {
        switch (beat) {
            case 0:
                return { pos: v(6, 6.5, 14), se: v(1.5, 1.5, -3) };
            case 1:
                return { pos: v(0.5, 3.6, 5.2), se: v(0, 1.1, 0) };
            case 2:
                return { pos: v(-1, 3.4, 4.6), se: v(0, 1.1, 0) };
            default:
                return { pos: v(9 - rolig(t) * 0.2, 7, 15), se: v(2, 1.5, -4) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0, 5, 17), se: v(0, 2, 0) };
        case 1:
            return { pos: v(-2 + rolig(t) * 0.2, 5, 15), se: v(0, 2.2, 0) };
        case 2:
            return { pos: v(-9, 3.6, 8.5), se: v(-9, 1.3, 1.5) };
        case 3:
            return { pos: v(-3, 3.6, 8.5), se: v(-3, 1.3, 1) };
        default:
            return { pos: v(4, 7.5, 18), se: v(3, 1.8, 0) };
    }
}

/* ------------------------------------- LAG -------------------------------------- */

/** Et trinn som vokser fram når det skal vises. */
function Trinn({
    y,
    z,
    dybde,
    farge,
    synlig,
    hopp,
    children,
}: {
    y: number;
    z: number;
    dybde: number;
    farge: string;
    synlig: boolean;
    hopp: MutableRefObject<boolean>;
    children?: React.ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        if (!ref.current) return;
        const k = hopp.current ? 1 : damp(2, Math.min(rawDt, 0.05));
        const mal = synlig ? 1 : 0.001;
        const s = ref.current.scale.y + (mal - ref.current.scale.y) * k;
        ref.current.scale.set(1, s, 1);
        ref.current.visible = s > 0.01;
    });
    return (
        <group ref={ref} position={[0, y - 0.5, z]}>
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[8, 1, dybde]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <group position={[0, 1, 0]}>{children}</group>
        </group>
    );
}

function Bal() {
    const flamme = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (!flamme.current) return;
        flamme.current.scale.y = 1 + Math.sin(clock.elapsedTime * 7) * 0.08;
    });
    return (
        <group position={[-2, 0, 1.4]}>
            {[0, 1, 2].map((i) => (
                <mesh
                    key={i}
                    position={[0, 0.12, 0]}
                    rotation={[0, (i * Math.PI) / 3, Math.PI / 2]}
                >
                    <cylinderGeometry args={[0.09, 0.09, 1.1, 10]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
            ))}
            <mesh ref={flamme} position={[0, 0.65, 0]}>
                <coneGeometry args={[0.38, 1, 16]} />
                <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.9} />
            </mesh>
            <pointLight position={[0, 1.2, 0.4]} color="#fb923c" intensity={4} distance={6} />
        </group>
    );
}

function Horn() {
    return (
        <group position={[0.6, 0.55, 1.4]} rotation={[0, 0, -0.9]}>
            <mesh>
                <coneGeometry args={[0.2, 1, 20, 1, true]} />
                <meshStandardMaterial color="#e7d7b5" side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
}

function Tonne() {
    return (
        <mesh position={[2.3, 0.45, 1.3]}>
            <cylinderGeometry args={[0.42, 0.42, 0.9, 20]} />
            <meshStandardMaterial color="#92400e" />
        </mesh>
    );
}

/** Kalenderblad med rød topp: 25. desember. */
function Kalenderblad() {
    return (
        <group position={[-3.2, 0, 0.6]}>
            <mesh position={[0, 0.6, 0]}>
                <boxGeometry args={[1.1, 1.2, 0.15]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 1.15, 0.01]}>
                <boxGeometry args={[1.12, 0.3, 0.17]} />
                <meshStandardMaterial color={FARGE.rod} />
            </mesh>
        </group>
    );
}

function Kirke({
    pos,
    skala = 1,
    morkt = false,
}: {
    pos: [number, number, number];
    skala?: number;
    morkt?: boolean;
}) {
    return (
        <group position={pos} scale={skala}>
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[1.4, 1, 1]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 1.25, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[0.95, 0.6, 4]} />
                <meshStandardMaterial color="#7f1d1d" />
            </mesh>
            <mesh position={[0.9, 0.8, 0]}>
                <boxGeometry args={[0.45, 1.6, 0.45]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0.9, 1.95, 0]}>
                <coneGeometry args={[0.34, 0.8, 4]} />
                <meshStandardMaterial color="#7f1d1d" />
            </mesh>
            <mesh position={[-0.3, 0.55, 0.51]}>
                <planeGeometry args={[0.3, 0.45]} />
                <meshStandardMaterial color={morkt ? '#1f2937' : '#fde68a'} />
            </mesh>
            <mesh position={[0.3, 0.55, 0.51]}>
                <planeGeometry args={[0.3, 0.45]} />
                <meshStandardMaterial color={morkt ? '#1f2937' : '#fde68a'} />
            </mesh>
        </group>
    );
}

function Krybbe() {
    return (
        <group position={[-2.6, 0, 0]}>
            <mesh position={[0, 0.05, 0]}>
                <boxGeometry args={[1.6, 0.1, 1]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
            {[-0.75, 0.75].map((x) => (
                <mesh key={x} position={[x, 0.55, -0.2]}>
                    <boxGeometry args={[0.1, 1, 0.1]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
            ))}
            <mesh position={[0, 1.1, -0.2]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[1.2, 1.2, 0.9]} />
                <meshStandardMaterial color="#92400e" />
            </mesh>
            <mesh position={[0, 0.25, 0.15]}>
                <boxGeometry args={[0.7, 0.3, 0.4]} />
                <meshStandardMaterial color="#facc15" />
            </mesh>
        </group>
    );
}

function Nisse() {
    return (
        <group position={[-0.6, 0, 0]}>
            <mesh position={[0, 0.5, 0]}>
                <coneGeometry args={[0.45, 1, 24]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh position={[0, 1.08, 0]}>
                <sphereGeometry args={[0.25, 32, 24]} />
                <meshStandardMaterial color="#f5c9a5" />
            </mesh>
            <mesh position={[0, 0.95, 0.14]}>
                <sphereGeometry args={[0.2, 32, 24]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 1.45, 0]}>
                <coneGeometry args={[0.26, 0.55, 24]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh position={[0, 1.75, 0]}>
                <sphereGeometry args={[0.08, 16, 12]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
        </group>
    );
}

function Salmebok() {
    return (
        <group position={[1.2, 0.12, 0.1]} rotation={[0, -0.4, 0]}>
            <mesh>
                <boxGeometry args={[0.9, 0.24, 1.2]} />
                <meshStandardMaterial color="#1e3a8a" />
            </mesh>
            <mesh position={[0, 0.125, 0]}>
                <boxGeometry args={[0.4, 0.01, 0.08]} />
                <meshStandardMaterial color="#fbbf24" />
            </mesh>
            <mesh position={[0, 0.125, 0]}>
                <boxGeometry args={[0.08, 0.01, 0.5]} />
                <meshStandardMaterial color="#fbbf24" />
            </mesh>
        </group>
    );
}

function Pepperkaker() {
    return (
        <group position={[2.8, 0, 0.1]}>
            {[
                [0, 0, 0],
                [0.5, 0, 0.3],
                [-0.4, 0, 0.35],
                [0.1, 0.09, 0.15],
            ].map(([x, y, z], i) => (
                <group key={i} position={[x, 0.05 + y, z]}>
                    <mesh>
                        <cylinderGeometry args={[0.3, 0.3, 0.07, 6]} />
                        <meshStandardMaterial color="#b45309" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function Lag({ beat, hopp }: { beat: number; hopp: MutableRefObject<boolean> }) {
    return (
        <group>
            <Trinn y={0} z={0} dybde={6} farge="#57534e" synlig hopp={hopp}>
                <Bal />
                <Horn />
                <Tonne />
            </Trinn>
            <Trinn y={1} z={-1} dybde={4} farge="#991b1b" synlig hopp={hopp}>
                <Kalenderblad />
                <Kirke pos={[3, 0, 0.6]} skala={0.6} />
            </Trinn>
            <Trinn y={2} z={-2} dybde={2} farge="#e7e5e4" synlig={beat >= 1} hopp={hopp}>
                {beat >= 1 && (
                    <>
                        <Krybbe />
                        <Nisse />
                    </>
                )}
                {beat >= 2 && (
                    <>
                        <Salmebok />
                        <Pepperkaker />
                    </>
                )}
            </Trinn>
            {beat !== 1 && beat !== 2 && (
                <>
                    <Merke pos={[-4.3, 0.5, 3.1]} farge="#44403c" kant="#57534e">
                        Før kristendommen: jólablót
                    </Merke>
                    <Merke pos={[-4.3, 1.5, 1.1]} farge="#991b1b" kant="#991b1b">
                        900-tallet: 25. desember
                    </Merke>
                </>
            )}
            {beat >= 3 && (
                <Merke pos={[-4.3, 2.5, -0.9]} farge="#0f172a" kant="#a8a29e">
                    Julen i dag
                </Merke>
            )}
            {beat === 1 && (
                <>
                    <Merke pos={[-2.6, 4.4, -2]}>Krybbe</Merke>
                    <Merke pos={[-0.6, 5.2, -2]}>Julenisse</Merke>
                </>
            )}
            {beat === 2 && (
                <>
                    <Merke pos={[1.2, 3.9, -1.9]}>Salmer</Merke>
                    <Merke pos={[2.8, 4.6, -1.9]}>Pepperkaker</Merke>
                </>
            )}
        </group>
    );
}

/* ------------------------------------- HUS -------------------------------------- */

function Gave({ pos, farge }: { pos: [number, number, number]; farge: string }) {
    return (
        <group position={pos}>
            <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[0.4, 0.4, 0.4]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[0.42, 0.42, 0.08]} />
                <meshStandardMaterial color="#fde047" />
            </mesh>
        </group>
    );
}

function Egg({ pos, farge }: { pos: [number, number, number]; farge: string }) {
    return (
        <mesh position={pos} scale={[0.75, 1, 0.75]}>
            <sphereGeometry args={[0.14, 32, 24]} />
            <meshStandardMaterial color={farge} />
        </mesh>
    );
}

function Hus({ beat }: { beat: number }) {
    const bord = 0.85;
    return (
        <group>
            {/* Dukkehuset: gulv, bakvegg og sidevegg, ingen front, ikke tak. */}
            <mesh position={[0, 0.05, 0]}>
                <boxGeometry args={[6, 0.1, 5]} />
                <meshStandardMaterial color="#d6b88c" />
            </mesh>
            <mesh position={[0, 1.6, -2.45]}>
                <boxGeometry args={[6, 3.2, 0.1]} />
                <meshStandardMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[-2.95, 1.6, 0]}>
                <boxGeometry args={[0.1, 3.2, 5]} />
                <meshStandardMaterial color="#fde68a" />
            </mesh>
            <mesh position={[1.4, 1.9, -2.38]}>
                <planeGeometry args={[1.2, 1]} />
                <meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.3} />
            </mesh>
            {/* Bordet */}
            <mesh position={[0, bord, 0]}>
                <boxGeometry args={[2.4, 0.08, 1.3]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            {[
                [-1.1, -0.55],
                [1.1, -0.55],
                [-1.1, 0.55],
                [1.1, 0.55],
            ].map(([x, z], i) => (
                <mesh key={i} position={[x, bord / 2, z]}>
                    <boxGeometry args={[0.08, bord, 0.08]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
            ))}
            {/* Familien */}
            <Person pos={[-1.7, 0.1, 0]} rot={Math.PI / 2} farge="#2563eb" hoyde={0.75} />
            <Person pos={[0, 0.1, -1.2]} farge="#be123c" hoyde={0.75} har="#b45309" />
            <Person pos={[1.7, 0.1, 0]} rot={-Math.PI / 2} farge="#16a34a" hoyde={0.6} />
            {beat <= 1 && (
                <>
                    <mesh position={[0, bord + 0.07, 0]}>
                        <cylinderGeometry args={[0.45, 0.4, 0.06, 28]} />
                        <meshStandardMaterial color="#e2e8f0" />
                    </mesh>
                    {[-0.15, 0, 0.15].map((x) => (
                        <mesh
                            key={x}
                            position={[x, bord + 0.14, 0]}
                            rotation={[Math.PI / 2, 0, 0.2]}
                        >
                            <capsuleGeometry args={[0.05, 0.4, 6, 12]} />
                            <meshStandardMaterial color="#7c2d12" />
                        </mesh>
                    ))}
                </>
            )}
            {beat === 1 && (
                <>
                    <Gave pos={[-2.2, 0.1, 1.7]} farge="#dc2626" />
                    <Gave pos={[-1.6, 0.1, 1.9]} farge="#2563eb" />
                    <Gave pos={[-2.3, 0.1, 1.1]} farge="#16a34a" />
                </>
            )}
            {beat >= 2 && (
                <>
                    {[
                        [-0.4, 0.1, '#f472b6'],
                        [0, -0.15, '#facc15'],
                        [0.35, 0.12, '#60a5fa'],
                        [0.7, -0.1, '#4ade80'],
                        [-0.75, -0.12, '#fb923c'],
                    ].map(([x, z, f], i) => (
                        <Egg
                            key={i}
                            pos={[x as number, bord + 0.17, z as number]}
                            farge={f as string}
                        />
                    ))}
                </>
            )}
            {/* Kirka står mørk et stykke unna. */}
            <Kirke pos={[7, 0, -9]} skala={2.4} morkt />
            {beat === 0 && (
                <>
                    <Merke pos={[0, 3.6, 0]}>Familien</Merke>
                    <Merke pos={[8, 6.6, -9]}>Kirka</Merke>
                </>
            )}
            {beat === 1 && (
                <>
                    <Merke pos={[0.9, 1.75, 0.3]}>Pinnekjøtt</Merke>
                    <Merke pos={[-1.9, 1, 2]}>Gaver</Merke>
                </>
            )}
            {beat === 2 && <Merke pos={[0.9, 1.75, 0.3]}>Påskeegg</Merke>}
        </group>
    );
}

/* ------------------------------------- LYS -------------------------------------- */

const HUS_X = [-9, -3, 3, 9];
const HUS_FARGE = ['#a3a3a3', '#b45309', '#64748b', '#9f1239'];

/** Mange små oljelamper foran og på vinduskarmene til ett hus. Instanser: få mesher. */
function Lamper({ x }: { x: number }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const plasser = useMemo(() => {
        const p: [number, number, number][] = [];
        for (let i = 0; i < 14; i++) p.push([x - 1.95 + i * 0.3, 0.08, 1.9]);
        for (let i = 0; i < 4; i++) p.push([x - 1.4 + i * 0.27, 1.55, 1.6]);
        for (let i = 0; i < 4; i++) p.push([x + 0.6 + i * 0.27, 1.55, 1.6]);
        for (let i = 0; i < 6; i++) p.push([x - 0.75 + i * 0.3, 0.08, 2.6]);
        return p;
    }, [x]);
    useFrame(() => {
        const m = ref.current;
        if (!m || m.userData.satt) return;
        const o = new THREE.Object3D();
        plasser.forEach((p, i) => {
            o.position.set(...p);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
        m.userData.satt = true;
    });
    return (
        <instancedMesh
            ref={ref}
            args={[undefined, undefined, plasser.length]}
            frustumCulled={false}
        >
            <sphereGeometry args={[0.09, 12, 8]} />
            <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.4} />
        </instancedMesh>
    );
}

function IdBord() {
    const x = HUS_X[0];
    return (
        <group position={[x, 0, 2.6]}>
            <mesh position={[0, 0.75, 0]}>
                <boxGeometry args={[2.6, 0.08, 1]} />
                <meshStandardMaterial color="#ecfdf5" />
            </mesh>
            {[-1.2, 1.2].map((bx) => (
                <mesh key={bx} position={[bx, 0.37, 0]}>
                    <boxGeometry args={[0.08, 0.75, 0.8]} />
                    <meshStandardMaterial color="#78350f" />
                </mesh>
            ))}
            {[-0.8, -0.25, 0.3, 0.85].map((bx, i) => (
                <group key={bx} position={[bx, 0.8, 0]}>
                    <mesh position={[0, 0.05, 0]}>
                        <cylinderGeometry args={[0.22, 0.15, 0.1, 24]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                    <mesh position={[0, 0.13, 0]}>
                        <sphereGeometry args={[0.15, 24, 16]} />
                        <meshStandardMaterial
                            color={['#f59e0b', '#b45309', '#16a34a', '#dc2626'][i]}
                        />
                    </mesh>
                </group>
            ))}
            <Person pos={[-1.6, 0, 0.3]} rot={Math.PI / 2} farge="#059669" hoyde={0.75} />
            <Person
                pos={[1.6, 0, 0.3]}
                rot={-Math.PI / 2}
                farge="#0ea5e9"
                hoyde={0.75}
                har="#1f2937"
            />
        </group>
    );
}

function Gate({ beat, tid }: { beat: number; tid: MutableRefObject<number> }) {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[60, 40]} />
                <meshStandardMaterial color="#cbd5e1" emissive="#334155" emissiveIntensity={0.25} />
            </mesh>
            <Vinduer beat={beat} tid={tid} />
            {beat >= 2 && <IdBord />}
            {beat >= 3 && <Lamper x={HUS_X[1]} />}
            {beat >= 4 && (
                <>
                    <Lamper x={HUS_X[2]} />
                    <Lamper x={HUS_X[3]} />
                </>
            )}
            {beat === 0 &&
                [
                    { x: -5.5, f: '#f59e0b', h: '#7c4a2d' },
                    { x: -4.6, f: '#0ea5e9', h: '#e0b48a' },
                    { x: 0, f: '#be123c', h: '#5b3a29' },
                    { x: 5.8, f: '#16a34a', h: '#f1c7a0' },
                    { x: 6.6, f: '#7c3aed', h: '#8d5a3b' },
                ].map((p, i) => (
                    <Person key={i} pos={[p.x, 0, 3.2]} farge={p.f} hud={p.h} hoyde={0.8} />
                ))}
            {beat === 2 && (
                <Merke pos={[HUS_X[0], 2.6, 2.6]} farge={FARGE.islam} kant={FARGE.islam}>
                    <div>Id al-fitr</div>
                    <div className="text-xl text-slate-700">når fastemåneden er over</div>
                </Merke>
            )}
            {beat === 3 && (
                <Merke pos={[HUS_X[1], 4.9, 1.5]} farge={FARGE.hindu} kant={FARGE.hindu}>
                    <div>Divali: hinduer</div>
                    <div className="text-xl text-slate-700">små lys, tre netter</div>
                </Merke>
            )}
            {beat >= 4 && (
                <>
                    <Merke pos={[HUS_X[1], 4.7, 1.5]} farge={FARGE.hindu} kant={FARGE.hindu}>
                        Hinduer
                    </Merke>
                    <Merke pos={[HUS_X[2], 4.7, 1.5]} farge={FARGE.hindu} kant={FARGE.hindu}>
                        Sikher
                    </Merke>
                    <Merke pos={[HUS_X[3], 4.7, 1.5]} farge={FARGE.hindu} kant={FARGE.hindu}>
                        Jainer
                    </Merke>
                </>
            )}
        </group>
    );
}

/** Husene med vinduer som tennes. Antallet tente hus regnes ut fra tiden i beaten. */
function Vinduer({ beat, tid }: { beat: number; tid: MutableRefObject<number> }) {
    const mat = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    useFrame(() => {
        const tent =
            beat === 0 ? 1 : beat === 1 ? Math.min(4, Math.floor(tid.current / 0.8) + 1) : 4;
        mat.current.forEach((m, i) => {
            if (!m) return;
            const husNr = Math.floor(i / 2);
            const pa = husNr < tent;
            m.color.set(pa ? '#fde68a' : '#1e293b');
            m.emissive.set(pa ? '#fbbf24' : '#000000');
            m.emissiveIntensity = pa ? 0.9 : 0;
        });
    });
    return (
        <>
            {HUS_X.map((x, h) => (
                <group key={x} position={[x, 0, 0]}>
                    <mesh position={[0, 1.6, 0]}>
                        <boxGeometry args={[4, 3.2, 3]} />
                        <meshStandardMaterial color={HUS_FARGE[h]} />
                    </mesh>
                    <mesh position={[0, 3.75, 0]} rotation={[0, Math.PI / 4, 0]}>
                        <coneGeometry args={[2.9, 1.3, 4]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                    {[-1, 1].map((wx, w) => (
                        <mesh key={wx} position={[wx, 2, 1.51]}>
                            <planeGeometry args={[0.9, 0.8]} />
                            <meshStandardMaterial
                                ref={(m) => {
                                    mat.current[h * 2 + w] = m;
                                }}
                                color="#1e293b"
                            />
                        </mesh>
                    ))}
                    <mesh position={[0, 0.7, 1.51]}>
                        <planeGeometry args={[0.8, 1.4]} />
                        <meshStandardMaterial color="#451a03" />
                    </mesh>
                </group>
            ))}
        </>
    );
}

/* ------------------------------------ SCENE ------------------------------------- */

const HIMMEL: Record<Modus, string> = {
    lag: '#fde7c8',
    hus: '#c7d2fe',
    lys: '#1e293b',
};

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { tid, hopp } = useBeatTid(beat, playing);
    const natt = modus === 'lys';
    return (
        <>
            <KameraRigg mal={(t) => kamera(modus, beat, t)} tid={tid} hopp={hopp} />
            <color attach="background" args={[HIMMEL[modus]]} />
            <fog attach="fog" args={[HIMMEL[modus], natt ? 25 : 30, natt ? 55 : 70]} />
            <ambientLight intensity={natt ? 0.55 : 0.75} />
            <hemisphereLight args={[natt ? '#94a3b8' : '#ffffff', '#57534e', natt ? 0.5 : 0.6]} />
            <directionalLight position={[8, 14, 10]} intensity={natt ? 0.6 : 1.2} />
            {modus !== 'lys' && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -4]}>
                    <planeGeometry args={[80, 60]} />
                    <meshStandardMaterial color={modus === 'hus' ? '#e2e8f0' : '#f5e6d3'} />
                </mesh>
            )}
            {modus === 'lag' && <Lag beat={beat} hopp={hopp} />}
            {modus === 'hus' && <Hus beat={beat} />}
            {modus === 'lys' && <Gate beat={beat} tid={tid} />}
        </>
    );
}

const OVERSKRIFT: Record<Modus, (string | null)[]> = {
    lag: [
        'Gammelt og kristent sammen',
        'Krybbe og julenisse',
        'Salmer og pepperkaker',
        'Lag på lag av historie',
    ],
    hus: ['Felles kultur', 'Jul uten kirke', 'Påske uten kirke', 'Et liv utenfor religionen'],
    lys: [
        'Norge i dag',
        'Nye høytider',
        null,
        'Divali: lyset seirer over mørket',
        'Divali: samme fest, hver sin fortelling',
    ],
};

export function FridagerFest({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'lag';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = OVERSKRIFT[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 200, position: [0, 6, 15] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Brikke
                tekst={tekst}
                tone={modus === 'lys' ? 'mork' : 'lys'}
                nokkel={`${modus}-${beat}`}
            />
        </div>
    );
}
