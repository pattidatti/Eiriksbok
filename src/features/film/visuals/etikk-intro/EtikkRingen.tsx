import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, v, type Merke } from './felles';
import { Merkelapper } from './Merkelapper';
import { rolig } from '../../stil/kamera';

/**
 * Gyges-ringen i 3D, slik Glaukon forteller den i Platons Staten. «funn»: gjeteren med sauene,
 * kløfta etter jordskjelvet, bronsehesten med det store liket og gullringen. «usynlig»: Gyges
 * blir usynlig ved slottet, går forbi vaktene, kronen flytter seg til ham, og spørsmålet om
 * moralen bare er en maske. Ingen vold vises: kronen og den tomme tronen bærer fortellingen.
 */

type Modus = 'funn' | 'usynlig';

const GAP = 5;
const BUNN = -7;
const HEST: [number, number, number] = [0, BUNN, 0];
const SLOTT_X = 30;

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'funn') {
        switch (beat) {
            case 0: {
                const a = 0.3 + rolig(t) * 0.03;
                return { pos: v(-14 + Math.sin(a) * 16, 7, Math.cos(a) * 16), se: v(-12, 1, 0) };
            }
            case 1:
                return { pos: v(4, 12, 16), se: v(0, -1, 0) };
            case 2:
                return { pos: v(6.6, BUNN + 6, 2.3), se: v(0, BUNN + 2.2, 0) };
            default:
                return { pos: v(-1.2, BUNN + 2.3, 2.3), se: v(-3.6, BUNN + 1.3, 1.5) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(SLOTT_X - 12, 3, 9), se: v(SLOTT_X - 9, 1.5, 0) };
        case 1:
            return { pos: v(SLOTT_X - 4, 4, 13), se: v(SLOTT_X - 4, 1.5, 0) };
        case 2:
        case 3:
            return { pos: v(SLOTT_X + 1, 4.5, 11), se: v(SLOTT_X + 3, 2, 0) };
        case 4:
            return { pos: v(SLOTT_X + 3.3, 3.2, 4.4), se: v(SLOTT_X + 3.3, 2.6, 0) };
        default:
            return { pos: v(SLOTT_X + 6.6, 3.6, 2.2), se: v(SLOTT_X + 6, 2.6, 0) };
    }
}

/** Gyges: en figur som kan bli nesten borte. */
function Gyges({
    synlighet,
    farge = '#65a30d',
}: {
    synlighet: React.RefObject<number>;
    farge?: string;
}) {
    const mat = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    useFrame(() => {
        mat.current.forEach((m) => {
            if (m) m.opacity = synlighet.current ?? 1;
        });
    });
    return (
        <group>
            <mesh position={[0, 0.85, 0]}>
                <capsuleGeometry args={[0.32, 0.9, 6, 16]} />
                <meshStandardMaterial
                    ref={(m) => {
                        mat.current[0] = m;
                    }}
                    color={farge}
                    transparent
                    depthWrite={false}
                />
            </mesh>
            <mesh position={[0, 1.78, 0]}>
                <sphereGeometry args={[0.27, 32, 24]} />
                <meshStandardMaterial
                    ref={(m) => {
                        mat.current[1] = m;
                    }}
                    color="#e0b98a"
                    transparent
                    depthWrite={false}
                />
            </mesh>
        </group>
    );
}

function Figur({ farge }: { farge: string }) {
    return (
        <group>
            <mesh position={[0, 0.85, 0]}>
                <capsuleGeometry args={[0.32, 0.9, 6, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.78, 0]}>
                <sphereGeometry args={[0.27, 32, 24]} />
                <meshStandardMaterial color="#e0b98a" />
            </mesh>
        </group>
    );
}

function Ring({ skala = 1 }: { skala?: number }) {
    return (
        <group scale={skala}>
            <mesh rotation={[Math.PI / 2.4, 0, 0]}>
                <torusGeometry args={[0.18, 0.05, 16, 40]} />
                <meshStandardMaterial
                    color="#facc15"
                    emissive="#f59e0b"
                    emissiveIntensity={0.9}
                    metalness={0.6}
                    roughness={0.25}
                />
            </mesh>
        </group>
    );
}

function Sau({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.6, 0]} scale={[1.3, 0.85, 0.85]}>
                <sphereGeometry args={[0.55, 20, 14]} />
                <meshStandardMaterial color="#f5f5f4" />
            </mesh>
            <mesh position={[0.75, 0.75, 0]}>
                <sphereGeometry args={[0.24, 16, 12]} />
                <meshStandardMaterial color="#292524" />
            </mesh>
        </group>
    );
}

/** Bronsehesten. Kroppen blir gjennomsiktig så vi ser liket inni. */
function Hest({ apen }: { apen: React.RefObject<number> }) {
    const kropp = useRef<THREE.MeshStandardMaterial>(null);
    useFrame(() => {
        if (kropp.current) kropp.current.opacity = apen.current ?? 1;
    });
    const bronse = { color: '#b0793b', metalness: 0.55, roughness: 0.4, emissive: '#3b2410' };
    return (
        <group position={HEST}>
            <mesh position={[0, 2.6, 0]}>
                <boxGeometry args={[5, 1.7, 1.7]} />
                <meshStandardMaterial ref={kropp} {...bronse} transparent depthWrite={false} />
            </mesh>
            <mesh position={[2.9, 3.7, 0]} rotation={[0, 0, -0.7]}>
                <boxGeometry args={[0.8, 2, 0.8]} />
                <meshStandardMaterial {...bronse} />
            </mesh>
            <mesh position={[3.6, 4.5, 0]} rotation={[0, 0, 0.5]}>
                <boxGeometry args={[1.4, 0.7, 0.7]} />
                <meshStandardMaterial {...bronse} />
            </mesh>
            {[
                [-2, -0.6],
                [-2, 0.6],
                [2, -0.6],
                [2, 0.6],
            ].map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x, 0.9, z]}>
                    <cylinderGeometry args={[0.2, 0.2, 1.8, 10]} />
                    <meshStandardMaterial {...bronse} />
                </mesh>
            ))}
            {/* Liket: større enn et vanlig menneske, ligger inni */}
            <mesh position={[-0.2, 2.6, 0]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.42, 2.9, 6, 16]} />
                <meshStandardMaterial color="#6b7280" />
            </mesh>
            <mesh position={[1.75, 2.6, 0]}>
                <sphereGeometry args={[0.38, 32, 24]} />
                <meshStandardMaterial color="#9ca3af" />
            </mesh>
            {/* Ringen på hånden */}
            <group position={[0.9, 2.6, 0.62]}>
                <Ring skala={1.4} />
            </group>
        </group>
    );
}

function Slott() {
    return (
        <group position={[SLOTT_X, 0, 0]}>
            <mesh position={[3, 0.25, -1]}>
                <boxGeometry args={[14, 0.5, 8]} />
                <meshStandardMaterial color="#e7e0d0" />
            </mesh>
            {[-3, -0.5, 2, 4.5, 7, 9.5].map((x) => (
                <mesh key={x} position={[x - 0.5, 2.9, -4.4]}>
                    <cylinderGeometry args={[0.35, 0.4, 4.8, 16]} />
                    <meshStandardMaterial color="#f5f0e6" />
                </mesh>
            ))}
            <mesh position={[3, 5.6, -4.4]}>
                <boxGeometry args={[14, 0.7, 1.4]} />
                <meshStandardMaterial color="#e7e0d0" />
            </mesh>
            {/* Tronen */}
            <group position={[3, 0.5, -2.4]}>
                <mesh position={[0, 0.6, 0]}>
                    <boxGeometry args={[1.4, 1.2, 1.2]} />
                    <meshStandardMaterial color="#7f1d1d" />
                </mesh>
                <mesh position={[0, 1.8, -0.5]}>
                    <boxGeometry args={[1.4, 2.4, 0.3]} />
                    <meshStandardMaterial color="#991b1b" />
                </mesh>
            </group>
        </group>
    );
}

function Krone() {
    return (
        <group>
            <mesh>
                <cylinderGeometry args={[0.32, 0.32, 0.22, 24, 1, true]} />
                <meshStandardMaterial
                    color="#facc15"
                    emissive="#b45309"
                    emissiveIntensity={0.5}
                    metalness={0.6}
                    roughness={0.3}
                    side={THREE.DoubleSide}
                />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => {
                const a = (i / 5) * Math.PI * 2;
                return (
                    <mesh key={i} position={[Math.cos(a) * 0.3, 0.2, Math.sin(a) * 0.3]}>
                        <coneGeometry args={[0.07, 0.22, 8]} />
                        <meshStandardMaterial
                            color="#facc15"
                            emissive="#b45309"
                            emissiveIntensity={0.5}
                        />
                    </mesh>
                );
            })}
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const forste = useRef(true);
    const sistBeat = useRef(beat);
    const beatTid = useRef(0);
    const kamSe = useRef(new THREE.Vector3(0, 1, 0));
    const lokk = useRef<THREE.Mesh>(null);
    const hestApen = useRef(1);
    const synlighet = useRef(1);
    const gyges = useRef<THREE.Group>(null);
    const krone = useRef<THREE.Group>(null);
    const ring = useRef<THREE.Group>(null);
    const maske = useRef<THREE.Group>(null);

    const funn = modus === 'funn';

    useFrame((_, delta) => {
        const dt = playing ? Math.min(delta, 0.05) : 0;
        if (sistBeat.current !== beat) {
            sistBeat.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const t = beatTid.current;
        const hopp = forste.current;
        const k = hopp ? 1 : 1 - Math.exp(-1.3 * dt);

        // Kløfta: lokket over den er der bare før jordskjelvet.
        if (lokk.current) lokk.current.visible = funn && beat === 0;
        const apenMål = funn && beat >= 2 ? 0.3 : 1;
        hestApen.current = hopp ? apenMål : damp(hestApen.current, apenMål, 2.5, dt);

        // Gyges: usynlig fra beat 0 i «usynlig», synlig igjen ved masken.
        const synMål = !funn && beat <= 1 ? (beat === 0 ? Math.max(0.15, 1 - t * 0.35) : 0.15) : 1;
        synlighet.current = hopp || beat !== 0 ? synMål : damp(synlighet.current, synMål, 3, dt);

        if (gyges.current) {
            let p: THREE.Vector3;
            if (funn) p = beat <= 1 ? v(-10, 0, 1.5) : v(-3.8, BUNN, 1.5);
            else if (beat === 0) p = v(SLOTT_X - 9, 0, 0);
            else if (beat === 1) p = v(SLOTT_X - 7 + Math.min(t, 5) * 1.0, 0, 1.2);
            else p = v(SLOTT_X + 3, 0.5, -1.8);
            gyges.current.position.copy(p);
        }
        if (krone.current) {
            // Kronen ligger på tronen, og flytter seg til Gyges fra beat 2.
            const på = !funn && beat >= 2;
            const mål = på ? v(SLOTT_X + 3, 2.6, -1.8) : v(SLOTT_X + 3, 1.85, -2.4);
            if (hopp || !på) krone.current.position.copy(mål);
            else krone.current.position.lerp(mål, 1 - Math.exp(-2 * dt));
            krone.current.visible = !funn;
        }
        if (ring.current) {
            ring.current.visible = (funn && beat === 3) || (!funn && beat === 5);
            ring.current.rotation.y += dt * 0.5;
        }
        if (maske.current) maske.current.visible = !funn && beat === 4;

        const kam = kameraFor(modus, beat, t);
        camera.position.lerp(kam.pos, k);
        kamSe.current.lerp(kam.se, k);
        camera.lookAt(kamSe.current);
        forste.current = false;
    });

    const jord = { color: '#b7bf8a' };
    const vegg = { color: '#7c5a3c' };

    return (
        <>
            <color attach="background" args={['#d7e6ef']} />
            <fog attach="fog" args={['#d7e6ef', 40, 100]} />
            <hemisphereLight args={['#f8fafc', '#8a7a55', 1.5]} />
            <directionalLight position={[-10, 22, 14]} intensity={1.2} />

            {/* Bakken rundt kløfta: fire plater og en bunn */}
            <mesh position={[0, -4, -GAP / 2 - 30]}>
                <boxGeometry args={[160, 8, 60]} />
                <meshStandardMaterial {...jord} />
            </mesh>
            <mesh position={[0, -4, GAP / 2 + 30]}>
                <boxGeometry args={[160, 8, 60]} />
                <meshStandardMaterial {...jord} />
            </mesh>
            <mesh position={[-45, -4, 0]}>
                <boxGeometry args={[80, 8, GAP]} />
                <meshStandardMaterial {...jord} />
            </mesh>
            <mesh position={[47, -4, 0]}>
                <boxGeometry args={[80, 8, GAP]} />
                <meshStandardMaterial {...jord} />
            </mesh>
            <mesh position={[0, BUNN - 0.5, 0]}>
                <boxGeometry args={[12, 1, GAP + 0.2]} />
                <meshStandardMaterial {...vegg} />
            </mesh>
            {/* Mørke vegger nede i kløfta */}
            {[-1, 1].map((s) => (
                <mesh key={s} position={[1, BUNN / 2, (s * GAP) / 2 - s * 0.02]}>
                    <boxGeometry args={[12, -BUNN, 0.04]} />
                    <meshStandardMaterial color="#6b5034" />
                </mesh>
            ))}
            <mesh ref={lokk} position={[1, -0.05, 0]}>
                <boxGeometry args={[12, 0.1, GAP]} />
                <meshStandardMaterial {...jord} />
            </mesh>
            {/* Sprekken i bakken fra jordskjelvet, lys nede i kløfta */}
            {funn && (
                <pointLight
                    position={[1.5, BUNN + 3.5, 1]}
                    intensity={14}
                    distance={12}
                    color="#ffd59a"
                />
            )}

            <Hest apen={hestApen} />

            {[
                [-14, -3],
                [-12.5, -4.5],
                [-15.5, -5],
                [-11, -2.5],
                [-13.5, 3.5],
            ].map(([x, z]) => (
                <Sau key={`${x}${z}`} x={x} z={z} />
            ))}

            <Slott />
            {/* Vaktene ved porten */}
            {!funn &&
                beat <= 1 &&
                [-1.8, 1.8].map((dz) => (
                    <group
                        key={dz}
                        position={[SLOTT_X - 3, 0, 1.2 + dz]}
                        rotation={[0, -Math.PI / 2, 0]}
                    >
                        <Figur farge="#1e3a8a" />
                    </group>
                ))}

            {/* Dronningen ved tronen fra beat 2 */}
            {!funn && beat >= 2 && beat <= 3 && (
                <group position={[SLOTT_X + 4.6, 0.5, -2]}>
                    <Figur farge="#be185d" />
                </group>
            )}
            <group ref={gyges}>
                <Gyges synlighet={synlighet} />
                <group position={[0.42, 0.95, 0.15]}>{!funn && <Ring skala={0.7} />}</group>
            </group>

            <group ref={krone}>
                <Krone />
            </group>

            <group ref={maske} position={[SLOTT_X + 3, 2.32, -1.5]}>
                <mesh scale={[1, 0.45, 1.2]} rotation={[Math.PI / 2, 0, 0]}>
                    <sphereGeometry args={[0.34, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#f8fafc" side={THREE.DoubleSide} />
                </mesh>
                {[-0.12, 0.12].map((x) => (
                    <mesh key={x} position={[x, 0.06, 0.16]}>
                        <sphereGeometry args={[0.05, 16, 12]} />
                        <meshBasicMaterial color="#0f172a" />
                    </mesh>
                ))}
            </group>

            {/* Nærbilde av ringen */}
            <group
                ref={ring}
                position={funn ? [-3.4, BUNN + 1.05, 1.95] : [SLOTT_X + 5.6, 2.3, 0.9]}
            >
                <Ring skala={funn ? 1.3 : 1.8} />
                <pointLight intensity={4} distance={4} color="#fde68a" />
            </group>
        </>
    );
}

function merkerFor(modus: Modus, beat: number): Merke[] {
    if (modus === 'funn') {
        return [
            [{ id: 'f0', tekst: 'Platon, Staten: Glaukon forteller' }],
            [{ id: 'f1', tekst: 'Gjeteren Gyges. Et jordskjelv åpner en kløft' }],
            [{ id: 'f2', tekst: 'En hul bronsehest. Inni: et stort lik' }],
            [{ id: 'f3', tekst: 'En gullring', tone: 'gull' as const }],
        ][Math.min(beat, 3)];
    }
    return [
        [{ id: 'u0', tekst: 'Han vrir på ringen: usynlig', tone: 'gull' as const }],
        [{ id: 'u1', tekst: 'Ingen kan se ham' }],
        [{ id: 'u2', tekst: 'Gyges tar over riket', tone: 'rod' as const }],
        [{ id: 'u3', tekst: 'Glaukon: Rettferdige bare av frykt for straff?' }],
        [{ id: 'u4', tekst: 'Moralen: inne i oss, eller en maske?' }],
        [{ id: 'u5', tekst: 'Hva ville du gjort med ringen?', tone: 'gull' as const }],
    ][Math.min(beat, 5)];
}

export function EtikkRingen({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'funn';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.1, far: 250, position: [-14, 7, 16] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Merkelapper merker={merkerFor(modus, beat)} />
        </div>
    );
}
