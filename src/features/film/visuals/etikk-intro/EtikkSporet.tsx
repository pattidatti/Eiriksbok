import { useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, v, type Merke } from './felles';
import { Merkelapper } from './Merkelapper';

/**
 * Sporvognsproblemet i 3D. «spak»: toget, de fem arbeiderne, sporskifteren og den ene på
 * det andre sporet. «bro»: Thomsons variant med broen og den tunge mannen. «tre»: de tre
 * store retningene peker på hver sin del av det samme valget (resultatet, handlingen,
 * personen). Toget kommer aldri fram: filmen viser valget, ikke ulykken.
 */

type Modus = 'spak' | 'bro' | 'tre';

/** Der sporet deler seg. */
const DELING = 0;
/** De fem på hovedsporet (x), og den ene på sidesporet. */
const FEM = [16, 17.6, 19.2, 20.8, 22.4];
const EN: [number, number] = [34, -6];
const SPAK: [number, number, number] = [-1.5, 0, 3];
const DU: [number, number, number] = [-2.6, 0, 3.6];
const BRO_X = 9;

/** Togets x-posisjon: et fast startpunkt per beat og en langsom glidning. Kommer aldri fram. */
function togX(modus: Modus, beat: number, t: number) {
    if (modus === 'tre') return -14;
    const start =
        modus === 'spak'
            ? [-46, -34, -28, -24, -20][Math.min(beat, 4)]
            : [-42, -19, -27, -17, -20, -18][Math.min(beat, 5)];
    return start + Math.min(t, 6) * 0.6;
}

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'spak') {
        switch (beat) {
            case 0: {
                const x = togX(modus, 0, t);
                return { pos: v(x + 17, 4, 12), se: v(x + 3, 1.6, 0) };
            }
            case 1:
                return { pos: v(19.2, 4, 12.5), se: v(19.2, 1, 0) };
            case 2:
                return { pos: v(-7, 4.2, 11), se: v(1, 0.8, 0) };
            case 3:
                return { pos: v(38, 5, -17), se: v(34, 1, -6) };
            default:
                return { pos: v(-2, 27, 30), se: v(9, 0, -3) };
        }
    }
    if (modus === 'bro') {
        switch (beat) {
            case 0:
                return { pos: v(-6, 12, 26), se: v(6, 3, 0) };
            case 1:
            case 3:
                return { pos: v(1, 10, 34), se: v(4, 3, 0) };
            case 2:
                return { pos: v(BRO_X + 6, 9, 7), se: v(BRO_X, 7, 0) };
            case 4:
                return { pos: v(-2, 16, 26), se: v(8, 3, 0) };
            default:
                return { pos: v(BRO_X - 5, 8.6, 4.5), se: v(BRO_X, 7, 0.3) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-2, 25, 30), se: v(9, 0, -3) };
        case 1:
            return { pos: v(19.2, 4, 12.5), se: v(19.2, 1, 0) };
        case 2:
            return { pos: v(-6, 3.6, 9), se: v(-1.5, 0.9, 3) };
        case 3:
            return { pos: v(-2.9, 1.9, 7), se: v(-2.6, 1.6, 3.6) };
        default:
            return { pos: v(-2, 25, 30), se: v(9, 0, -3) };
    }
}

/** Et menneske av primitiver, med føttene i origo. */
function Figur({
    farge,
    hjelm = false,
    tykk = false,
}: {
    farge: string;
    hjelm?: boolean;
    tykk?: boolean;
}) {
    const b = tykk ? 2.1 : 1;
    return (
        <group>
            <mesh position={[0, 0.85, 0]} scale={[b, 1, b]}>
                <capsuleGeometry args={[0.32, 0.9, 6, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 1.78, 0]}>
                <sphereGeometry args={[0.27, 32, 24]} />
                <meshStandardMaterial color="#e0b98a" />
            </mesh>
            {hjelm && (
                <mesh position={[0, 1.95, 0]}>
                    <sphereGeometry args={[0.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#facc15" />
                </mesh>
            )}
        </group>
    );
}

/** Et rett spor fra a til b i bakkeplanet (x, z): to skinner og sviller. */
function Spor({
    a,
    b,
    synlig = true,
}: {
    a: [number, number];
    b: [number, number];
    synlig?: boolean;
}) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const lengde = Math.hypot(dx, dz);
    const vinkel = Math.atan2(-dz, dx);
    const antall = Math.max(1, Math.floor(lengde / 1.1));
    useLayoutEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        for (let i = 0; i < antall; i++) {
            const f = (i + 0.5) / antall;
            o.position.set(a[0] + dx * f, 0.06, a[1] + dz * f);
            o.rotation.set(0, vinkel, 0);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
    }, [a, dx, dz, antall, vinkel]);
    return (
        <group visible={synlig}>
            <instancedMesh ref={ref} args={[undefined, undefined, antall]} frustumCulled={false}>
                <boxGeometry args={[0.35, 0.12, 2.2]} />
                <meshStandardMaterial color="#7c5a3c" />
            </instancedMesh>
            <group position={[(a[0] + b[0]) / 2, 0.2, (a[1] + b[1]) / 2]} rotation={[0, vinkel, 0]}>
                {[-0.7, 0.7].map((z) => (
                    <mesh key={z} position={[0, 0, z]}>
                        <boxGeometry args={[lengde, 0.16, 0.14]} />
                        <meshStandardMaterial color="#6b7280" metalness={0.4} roughness={0.5} />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

function Tog() {
    return (
        <group>
            <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[7, 2.4, 2.4]} />
                <meshStandardMaterial color="#b91c1c" />
            </mesh>
            <mesh position={[-2, 3.1, 0]}>
                <boxGeometry args={[2.6, 1, 2.2]} />
                <meshStandardMaterial color="#7f1d1d" />
            </mesh>
            <mesh position={[3.6, 1.6, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[1, 1, 0.4, 24]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[3.82, 2, 0]}>
                <sphereGeometry args={[0.28, 16, 12]} />
                <meshBasicMaterial color="#fef3c7" />
            </mesh>
            {[-2.4, 0, 2.4].map((x) => (
                <group key={x}>
                    {[-1.1, 1.1].map((z) => (
                        <mesh key={z} position={[x, 0.5, z]} rotation={[Math.PI / 2, 0, 0]}>
                            <cylinderGeometry args={[0.5, 0.5, 0.2, 16]} />
                            <meshStandardMaterial color="#111827" />
                        </mesh>
                    ))}
                </group>
            ))}
        </group>
    );
}

/** En lysende ring på bakken rundt det beaten handler om. */
function Ring({
    x,
    y = 0.08,
    z,
    r,
    farge,
    synlig,
}: {
    x: number;
    y?: number;
    z: number;
    r: number;
    farge: string;
    synlig: boolean;
}) {
    if (!synlig) return null;
    return (
        <mesh position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r * 0.82, r, 48]} />
            <meshBasicMaterial color={farge} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const forste = useRef(true);
    const sistBeat = useRef(beat);
    const beatTid = useRef(0);
    const kamSe = useRef(new THREE.Vector3(0, 1, 0));
    const tog = useRef<THREE.Group>(null);
    const spak = useRef<THREE.Group>(null);
    const tunge = useRef<THREE.Group>(null);

    const bro = modus === 'bro';
    // Spaken er dratt fra beat 2 i «spak». I «tre» står den urørt: retningene gir ikke et svar.
    const dratt = modus === 'spak' && beat >= 2;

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

        if (tog.current) tog.current.position.set(togX(modus, beat, t), 0, 0);
        if (spak.current) {
            const mål = dratt ? -0.7 : 0.7;
            spak.current.rotation.x = hopp ? mål : damp(spak.current.rotation.x, mål, 4, dt);
        }
        if (tunge.current) {
            const mål = dratt ? 1 : 0;
            tunge.current.rotation.y = hopp
                ? mål * 0.64
                : damp(tunge.current.rotation.y, mål * 0.64, 4, dt);
        }

        const kam = kameraFor(modus, beat, t);
        camera.position.lerp(kam.pos, k);
        kamSe.current.lerp(kam.se, k);
        camera.lookAt(kamSe.current);
        forste.current = false;
    });

    const ringFem =
        (modus === 'spak' && beat === 1) ||
        (modus === 'tre' && (beat === 1 || beat === 4)) ||
        (bro && beat === 3);
    const ringEn = (modus === 'spak' && beat === 3) || (modus === 'tre' && beat === 4);
    const ringSpak =
        (modus === 'spak' && beat === 2) || (modus === 'tre' && (beat === 2 || beat === 4));
    const ringDu = modus === 'tre' && (beat === 3 || beat === 4);
    const ringMann = bro && (beat === 2 || beat === 5);

    return (
        <>
            <color attach="background" args={['#cfe3f1']} />
            <fog attach="fog" args={['#cfe3f1', 45, 110]} />
            <hemisphereLight args={['#f8fafc', '#6b8a5a', 1.5]} />
            <directionalLight position={[-15, 25, 18]} intensity={1.3} />

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[220, 220]} />
                <meshStandardMaterial color="#a8c08f" />
            </mesh>

            {/* Hovedsporet og sidesporet */}
            <Spor a={[-70, 0]} b={[DELING, 0]} />
            <Spor a={[DELING, 0]} b={[48, 0]} />
            <Spor a={[DELING + 0.5, -0.4]} b={[8, -6]} synlig={!bro} />
            <Spor a={[8, -6]} b={[48, -6]} synlig={!bro} />

            {/* Tunga i sporvekselen: peker mot sidesporet når spaken er dratt */}
            {!bro && (
                <group ref={tunge} position={[DELING, 0.3, 0]}>
                    <mesh position={[2, 0, 0]}>
                        <boxGeometry args={[4, 0.14, 0.24]} />
                        <meshStandardMaterial color={dratt ? '#f59e0b' : '#9ca3af'} />
                    </mesh>
                </group>
            )}

            {/* Sporskifteren */}
            {!bro && (
                <group position={SPAK}>
                    <mesh position={[0, 0.25, 0]}>
                        <boxGeometry args={[0.9, 0.5, 0.6]} />
                        <meshStandardMaterial color="#374151" />
                    </mesh>
                    <group ref={spak} position={[0, 0.5, 0]}>
                        <mesh position={[0, 0.8, 0]}>
                            <cylinderGeometry args={[0.07, 0.07, 1.6, 10]} />
                            <meshStandardMaterial color="#1f2937" />
                        </mesh>
                        <mesh position={[0, 1.6, 0]}>
                            <sphereGeometry args={[0.18, 16, 12]} />
                            <meshStandardMaterial color="#dc2626" />
                        </mesh>
                    </group>
                </group>
            )}
            {!bro && (
                <group position={DU} rotation={[0, -0.6, 0]}>
                    <Figur farge="#2563eb" />
                </group>
            )}

            {/* De fem og den ene */}
            {FEM.map((x) => (
                <group key={x} position={[x, 0, 0.2]} rotation={[0, Math.PI / 2, 0]}>
                    <Figur farge="#ea580c" hjelm />
                </group>
            ))}
            {!bro && (
                <group position={[EN[0], 0, EN[1]]} rotation={[0, Math.PI / 2, 0]}>
                    <Figur farge="#ea580c" hjelm />
                </group>
            )}

            {/* Broen */}
            {bro && (
                <group position={[BRO_X, 0, 0]}>
                    <mesh position={[0, 6, 0]}>
                        <boxGeometry args={[2.6, 0.6, 16]} />
                        <meshStandardMaterial color="#a8a29e" />
                    </mesh>
                    {[-6.5, 6.5].map((z) => (
                        <mesh key={z} position={[0, 2.85, z]}>
                            <boxGeometry args={[2.2, 5.7, 1.4]} />
                            <meshStandardMaterial color="#78716c" />
                        </mesh>
                    ))}
                    {[-1.2, 1.2].map((x) => (
                        <mesh key={x} position={[x, 6.75, 0]}>
                            <boxGeometry args={[0.12, 0.9, 16]} />
                            <meshStandardMaterial color="#d6d3d1" />
                        </mesh>
                    ))}
                    <group position={[0, 6.3, 1.3]} rotation={[0, -Math.PI / 2, 0]}>
                        <Figur farge="#2563eb" />
                    </group>
                    <group position={[0, 6.3, -0.3]} rotation={[0, -Math.PI / 2, 0]}>
                        <Figur farge="#57534e" tykk />
                    </group>
                    {beat === 5 && (
                        <group position={[0, 7.6, 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
                            <mesh>
                                <cylinderGeometry args={[0.08, 0.08, 0.5, 12]} />
                                <meshStandardMaterial color="#f59e0b" emissive="#b45309" />
                            </mesh>
                            <mesh position={[0, 0.35, 0]}>
                                <coneGeometry args={[0.2, 0.3, 16]} />
                                <meshStandardMaterial color="#f59e0b" emissive="#b45309" />
                            </mesh>
                        </group>
                    )}
                </group>
            )}

            <group ref={tog}>
                <Tog />
            </group>

            <Ring
                x={19.2}
                z={0.2}
                r={4.6}
                farge={bro && beat === 3 ? '#16a34a' : '#dc2626'}
                synlig={ringFem}
            />
            <Ring x={EN[0]} z={EN[1]} r={1.6} farge="#dc2626" synlig={ringEn} />
            <Ring x={SPAK[0]} z={SPAK[2]} r={1.3} farge="#f59e0b" synlig={ringSpak} />
            <Ring x={DU[0]} z={DU[2]} r={1.1} farge="#2563eb" synlig={ringDu} />
            <Ring x={BRO_X} y={6.34} z={-0.3} r={1.2} farge="#f59e0b" synlig={ringMann} />
        </>
    );
}

function merkerFor(modus: Modus, beat: number): Merke[] {
    if (modus === 'spak') {
        return [
            [{ id: 's0', tekst: 'Et løpsk tog' }],
            [{ id: 's1', tekst: 'Fem arbeidere på sporet', tone: 'rod' as const }],
            [{ id: 's2', tekst: 'Du står ved spaken', tone: 'bla' as const }],
            [{ id: 's3', tekst: 'Én arbeider på det andre sporet', tone: 'rod' as const }],
            [
                { id: 's4a', tekst: 'Gjør ingenting: fem dør. Dra i spaken: én dør.' },
                { id: 's4b', tekst: 'Hva gjør du?', tone: 'rod' as const },
            ],
        ][Math.min(beat, 4)];
    }
    if (modus === 'bro') {
        return [
            [{ id: 'b0', tekst: 'Thomsons variant, 1976' }],
            [{ id: 'b1', tekst: 'Du står på en bro. Fem vil dø.', tone: 'rod' as const }],
            [{ id: 'b2', tekst: 'Ved siden av deg: en svært tung mann' }],
            [{ id: 'b3', tekst: 'Ett liv for fem, som med spaken' }],
            [
                { id: 'b4a', tekst: 'De fleste: greit å dra i spaken', tone: 'gronn' as const },
                { id: 'b4b', tekst: 'De fleste: galt å dytte mannen', tone: 'rod' as const },
            ],
            [
                {
                    id: 'b5',
                    tekst: 'Thomson: forskjellen er at du gjør noe direkte mot ett menneske',
                },
            ],
        ][Math.min(beat, 5)];
    }
    return [
        [{ id: 't0', tekst: 'Tre store retninger' }],
        [{ id: 't1', tekst: 'Konsekvensetikk: resultatet, fem liv mot ett', tone: 'rod' as const }],
        [
            {
                id: 't2',
                tekst: 'Pliktetikk: selve handlingen og grunnen bak',
                tone: 'gull' as const,
            },
            { id: 't2b', tekst: 'Følg reglene, som: ikke lyv' },
        ],
        [
            { id: 't3', tekst: 'Dygdsetikk: personen som handler', tone: 'bla' as const },
            { id: 't3b', tekst: 'Modig, ærlig og rettferdig?' },
        ],
        [
            { id: 't4a', tekst: 'Resultatet, handlingen eller personen?' },
            { id: 't4b', tekst: 'Mer om dem i de neste artiklene', tone: 'gronn' as const },
        ],
    ][Math.min(beat, 4)];
}

export function EtikkSporet({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'spak';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 250, position: [-30, 5, 14] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Merkelapper merker={merkerFor(modus, beat)} />
        </div>
    );
}
