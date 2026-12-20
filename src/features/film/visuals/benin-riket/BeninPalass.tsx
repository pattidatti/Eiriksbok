import { useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v } from './felles';

/**
 * Kongepalasset i Benin City i 3D, bygd av enkle former.
 * «fest»: byen i januar 1897, yamsfesten, og Phillips som drar mot byen.
 * «oba»: obaen på tronen, forfedrene, den store byen og hoffet.
 * «arkiv»: laugene, messingplatene på søylene og hva de viste.
 * «straff»: februar 1897. Ingen mennesker vises: bare tomme landsbyer, røyk og et tomt palass.
 */

type Modus = 'fest' | 'oba' | 'arkiv' | 'straff';

const JORD = '#b8693e';
const GARD = '#d39a68';
const MUR = '#9c4a2a';
const TAK = '#5a3a22';
const MESSING = '#d4a23c';
const KORALL = '#c81e1e';

/* ------------------------------------------------------------------ data */

const SOYLER_X = [-14, -10.5, -7, -3.5, 0, 3.5, 7, 10.5, 14];
const SOYLE_Z = -12;
const PLATE_Y = [2.0, 3.2];
const PLATER: [number, number, number][] = SOYLER_X.flatMap((x) =>
    PLATE_Y.map((y) => [x, y, SOYLE_Z + 0.45] as [number, number, number])
);

/** Husene langs gatene: hovedgata sørover fra porten og to tverrgater. */
const HUS: { x: number; z: number; s: number }[] = (() => {
    const ut: { x: number; z: number; s: number }[] = [];
    let n = 0;
    for (let z = 30; z <= 140; z += 9) {
        for (const side of [-1, 1]) {
            for (let rad = 0; rad < 3; rad++) {
                n++;
                ut.push({
                    x: side * (9 + rad * 8 + frø(n) * 2),
                    z: z + frø(n + 50) * 3,
                    s: 0.8 + frø(n + 99) * 0.5,
                });
            }
        }
    }
    for (let x = -70; x <= 70; x += 9) {
        if (Math.abs(x) < 30) continue;
        for (const z of [-6, 8]) {
            n++;
            ut.push({ x: x + frø(n) * 3, z: z + frø(n + 7) * 2, s: 0.8 + frø(n + 3) * 0.5 });
        }
    }
    return ut;
})();

/** Landsbyene utenfor byen (straffeekspedisjonen). */
const HYTTER: { x: number; z: number; knust: boolean }[] = Array.from({ length: 14 }, (_, i) => ({
    x: -64 + (frø(i + 300) - 0.5) * 22,
    z: 40 + (frø(i + 400) - 0.5) * 22,
    knust: frø(i + 500) > 0.4,
}));

const YAMS: [number, number, number][] = (() => {
    const hauger: [number, number][] = [
        [-5, -2],
        [5, -2],
        [-7, 3],
        [7, 3],
        [-2.5, 5],
        [2.5, 5],
    ];
    const ut: [number, number, number][] = [];
    hauger.forEach(([hx, hz], h) => {
        for (let i = 0; i < 9; i++) {
            const lag = i < 5 ? 0 : i < 8 ? 1 : 2;
            const vinkel = (i / (lag === 0 ? 5 : 3)) * Math.PI * 2 + h;
            const r = lag === 0 ? 0.6 : lag === 1 ? 0.35 : 0;
            ut.push([hx + Math.cos(vinkel) * r, 0.25 + lag * 0.35, hz + Math.sin(vinkel) * r]);
        }
    });
    return ut;
})();

/* ------------------------------------------------------------------ figurer */

function Person({
    pos,
    farge,
    h = 1.8,
    krone = false,
    hjelm = false,
    spyd = false,
    rot = 0,
}: {
    pos: [number, number, number];
    farge: string;
    h?: number;
    krone?: boolean;
    hjelm?: boolean;
    spyd?: boolean;
    rot?: number;
}) {
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh position={[0, h * 0.33, 0]}>
                <cylinderGeometry args={[h * 0.12, h * 0.2, h * 0.66, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, h * 0.76, 0]}>
                <sphereGeometry args={[h * 0.1, 32, 24]} />
                <meshStandardMaterial color="#5b3420" />
            </mesh>
            {krone && (
                <mesh position={[0, h * 0.92, 0]}>
                    <cylinderGeometry args={[h * 0.075, h * 0.095, h * 0.22, 16]} />
                    <meshStandardMaterial color={KORALL} />
                </mesh>
            )}
            {hjelm && (
                <mesh position={[0, h * 0.83, 0]}>
                    <sphereGeometry args={[h * 0.13, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#f1ead8" />
                </mesh>
            )}
            {spyd && (
                <mesh position={[h * 0.22, h * 0.55, 0]}>
                    <cylinderGeometry args={[0.03, 0.03, h * 1.2, 6]} />
                    <meshStandardMaterial color="#3f2a1a" />
                </mesh>
            )}
        </group>
    );
}

/* ------------------------------------------------------------------ byen */

function Hus({ brent }: { brent: boolean }) {
    const vegg = useRef<THREE.InstancedMesh>(null);
    const tak = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const m = new THREE.Matrix4();
        HUS.forEach((h, i) => {
            m.compose(
                v(h.x, 1.4 * h.s, h.z),
                new THREE.Quaternion(),
                v(5 * h.s, 2.8 * h.s, 5 * h.s)
            );
            vegg.current?.setMatrixAt(i, m);
            m.compose(
                v(h.x, 3.0 * h.s, h.z),
                new THREE.Quaternion(),
                v(5.6 * h.s, 0.5 * h.s, 5.6 * h.s)
            );
            tak.current?.setMatrixAt(i, m);
        });
        if (vegg.current) vegg.current.instanceMatrix.needsUpdate = true;
        if (tak.current) tak.current.instanceMatrix.needsUpdate = true;
    }, []);
    return (
        <>
            <instancedMesh
                ref={vegg}
                args={[undefined, undefined, HUS.length]}
                frustumCulled={false}
            >
                <boxGeometry />
                <meshStandardMaterial color="#a5532f" />
            </instancedMesh>
            <instancedMesh
                ref={tak}
                args={[undefined, undefined, HUS.length]}
                frustumCulled={false}
            >
                <boxGeometry />
                <meshStandardMaterial color={brent ? '#2b2420' : TAK} />
            </instancedMesh>
        </>
    );
}

function Palass({ brent, visDais }: { brent: boolean; visDais: boolean }) {
    const takFarge = brent ? '#2b2420' : TAK;
    return (
        <group>
            {/* Gården */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <planeGeometry args={[40, 40]} />
                <meshStandardMaterial color={GARD} />
            </mesh>
            {/* Muren rundt, med port mot sør */}
            <mesh position={[0, 1.5, -20]}>
                <boxGeometry args={[40, 3, 1]} />
                <meshStandardMaterial color={MUR} />
            </mesh>
            <mesh position={[-20, 1.5, 0]}>
                <boxGeometry args={[1, 3, 40]} />
                <meshStandardMaterial color={MUR} />
            </mesh>
            <mesh position={[20, 1.5, 0]}>
                <boxGeometry args={[1, 3, 40]} />
                <meshStandardMaterial color={MUR} />
            </mesh>
            <mesh position={[-11.5, 1.5, 20]}>
                <boxGeometry args={[17, 3, 1]} />
                <meshStandardMaterial color={MUR} />
            </mesh>
            <mesh position={[11.5, 1.5, 20]}>
                <boxGeometry args={[17, 3, 1]} />
                <meshStandardMaterial color={MUR} />
            </mesh>
            {/* Hovedbygget bak søylegangen */}
            <mesh position={[0, 2.6, -16.5]}>
                <boxGeometry args={[34, 5.2, 6]} />
                <meshStandardMaterial color="#b55a33" />
            </mesh>
            <mesh position={[0, 6.2, -16.5]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[4.2, 4.2, 35, 3]} />
                <meshStandardMaterial color={takFarge} flatShading />
            </mesh>
            {/* Taket over søylegangen */}
            <mesh position={[0, 4.6, -12.6]} rotation={[0.18, 0, 0]}>
                <boxGeometry args={[32, 0.35, 3.6]} />
                <meshStandardMaterial color={takFarge} />
            </mesh>
            {/* Søylene */}
            {SOYLER_X.map((x) => (
                <mesh key={x} position={[x, 2.2, SOYLE_Z]}>
                    <boxGeometry args={[0.8, 4.4, 0.8]} />
                    <meshStandardMaterial color="#7a3f22" />
                </mesh>
            ))}
            {/* Sidefløyene */}
            {[-1, 1].map((s) => (
                <group key={s}>
                    <mesh position={[s * 16.5, 2, 2]}>
                        <boxGeometry args={[6, 4, 24]} />
                        <meshStandardMaterial color="#b55a33" />
                    </mesh>
                    <mesh position={[s * 16.5, 4.6, 2]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[3.6, 3.6, 25, 3]} />
                        <meshStandardMaterial color={takFarge} flatShading />
                    </mesh>
                </group>
            ))}
            {/* Tronplassen */}
            {visDais && (
                <mesh position={[0, 0.5, -8.5]}>
                    <boxGeometry args={[5, 1, 3]} />
                    <meshStandardMaterial color="#8a4526" />
                </mesh>
            )}
        </group>
    );
}

/** Messingplatene på søylene. De vokser fram når `synlig` blir sann. */
function Plater({ synlig, playing }: { synlig: boolean; playing: boolean }) {
    const plate = useRef<THREE.InstancedMesh>(null);
    const figur = useRef<THREE.InstancedMesh>(null);
    const k = useRef(synlig ? 1 : 0);
    const m = useMemo(() => new THREE.Matrix4(), []);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        k.current =
            dt === 0 && !playing ? (synlig ? 1 : 0) : damp(k.current, synlig ? 1 : 0, 3, dt);
        PLATER.forEach(([x, y, z], i) => {
            const s = Math.max(0.001, Math.min(1, k.current * 1.6 - (i % 9) * 0.06));
            m.compose(v(x, y, z), new THREE.Quaternion(), v(0.7 * s, 0.85 * s, 0.08 * s));
            plate.current?.setMatrixAt(i, m);
            m.compose(
                v(x, y - 0.02, z + 0.06),
                new THREE.Quaternion(),
                v(0.22 * s, 0.55 * s, 0.06 * s)
            );
            figur.current?.setMatrixAt(i, m);
        });
        if (plate.current) plate.current.instanceMatrix.needsUpdate = true;
        if (figur.current) figur.current.instanceMatrix.needsUpdate = true;
    });
    return (
        <>
            <instancedMesh
                ref={plate}
                args={[undefined, undefined, PLATER.length]}
                frustumCulled={false}
            >
                <boxGeometry />
                <meshStandardMaterial
                    color={MESSING}
                    metalness={0.55}
                    roughness={0.35}
                    emissive="#4a3208"
                />
            </instancedMesh>
            <instancedMesh
                ref={figur}
                args={[undefined, undefined, PLATER.length]}
                frustumCulled={false}
            >
                <boxGeometry />
                <meshStandardMaterial color="#9a6d1c" metalness={0.5} roughness={0.4} />
            </instancedMesh>
        </>
    );
}

function Yams({ synlig, playing }: { synlig: boolean; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const k = useRef(synlig ? 1 : 0);
    const m = useMemo(() => new THREE.Matrix4(), []);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        k.current = !playing ? (synlig ? 1 : 0) : damp(k.current, synlig ? 1 : 0, 3, dt);
        const s = Math.max(0.001, k.current);
        YAMS.forEach(([x, y, z], i) => {
            m.compose(
                v(x, y * s, z),
                new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i * 1.3, Math.PI / 2)),
                v(0.28 * s, 0.6 * s, 0.28 * s)
            );
            ref.current?.setMatrixAt(i, m);
        });
        if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, YAMS.length]} frustumCulled={false}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#7a4a2a" roughness={0.9} />
        </instancedMesh>
    );
}

/** Røyksøyler som stiger. `kilder` er punktene røyken kommer fra. */
function Royk({ kilder, playing }: { kilder: [number, number, number][]; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const tid = useRef(4);
    const m = useMemo(() => new THREE.Matrix4(), []);
    const per = 12;
    useFrame((_, rawDt) => {
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        kilder.forEach(([x, y, z], k) => {
            for (let i = 0; i < per; i++) {
                const f = (((tid.current * 0.18 + i / per) % 1) + 1) % 1;
                const s = 1.2 + f * 4.5;
                m.compose(
                    v(
                        x + Math.sin(i * 2.1 + k) * f * 3 + f * 6,
                        y + f * 26,
                        z + Math.cos(i * 1.7) * f * 2
                    ),
                    new THREE.Quaternion(),
                    v(s, s, s)
                );
                ref.current?.setMatrixAt(k * per + i, m);
            }
        });
        if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh
            ref={ref}
            args={[undefined, undefined, kilder.length * per]}
            frustumCulled={false}
        >
            <sphereGeometry args={[1, 12, 10]} />
            <meshStandardMaterial color="#4b4744" transparent opacity={0.55} depthWrite={false} />
        </instancedMesh>
    );
}

function Landsby({ brent }: { brent: boolean }) {
    return (
        <group>
            {HYTTER.map((h, i) => (
                <group
                    key={i}
                    position={[h.x, 0, h.z]}
                    rotation={brent && h.knust ? [0.5, i, 0.35] : [0, i, 0]}
                >
                    <mesh position={[0, brent && h.knust ? 0.4 : 1, 0]}>
                        <cylinderGeometry args={[1.6, 1.8, 2, 10]} />
                        <meshStandardMaterial color={brent && h.knust ? '#4a3426' : '#a5532f'} />
                    </mesh>
                    {!(brent && h.knust) && (
                        <mesh position={[0, 2.7, 0]}>
                            <coneGeometry args={[2.2, 1.6, 10]} />
                            <meshStandardMaterial color={TAK} />
                        </mesh>
                    )}
                </group>
            ))}
        </group>
    );
}

/** Phillips og følget, langt ute på gata, på vei mot byen. */
function Folget({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        t.current += playing ? Math.min(rawDt, 0.05) : 0;
        if (ref.current) ref.current.position.z = 118 - Math.min(t.current, 8) * 1.2;
    });
    return (
        <group ref={ref} position={[0, 0, 118]}>
            {Array.from({ length: 9 }, (_, i) => (
                <Person
                    key={i}
                    pos={[((i % 3) - 1) * 1.4, 0, Math.floor(i / 3) * 2]}
                    farge={i < 4 ? '#a08a5c' : '#6b4a32'}
                    hjelm={i < 4}
                    h={2.2}
                />
            ))}
            <Html position={[0, 5, 0]} center zIndexRange={[20, 0]}>
                <Merke tekst="Phillips og følget" farge="#1e3a8a" />
            </Html>
        </group>
    );
}

/* ------------------------------------------------------------------ kamera */

function kameraFor(modus: Modus, beat: number, t: number) {
    const s = Math.min(t, 12);
    if (modus === 'fest') {
        switch (beat) {
            case 0:
                return { pos: v(55 - s * 0.6, 42, 92), se: v(0, 0, 22) };
            case 1:
                return { pos: v(9, 9, 46), se: v(0, 2, 16) };
            case 2:
                return { pos: v(0, 15, 30), se: v(0, 0, -3) };
            case 3:
                return { pos: v(7, 4.5, 10), se: v(0, 0.8, 1) };
            default:
                return { pos: v(-26, 34, 158), se: v(0, 0, 90) };
        }
    }
    if (modus === 'oba') {
        switch (beat) {
            case 0:
                return { pos: v(0, 5.5, 7), se: v(0, 2.4, -9) };
            case 1:
                return { pos: v(0.6, 3.4, -3.6), se: v(0, 2.9, -9) };
            case 2:
                return { pos: v(5.5, 3.6, -2.5), se: v(2.6, 2, -9) };
            case 3:
                return { pos: v(40 - s * 0.4, 70, 92), se: v(0, 0, 25) };
            case 4:
                return { pos: v(62, 38, 112 - s * 0.6), se: v(0, 0, 42) };
            default:
                return { pos: v(0, 10.5, 12), se: v(0, 0.4, -4) };
        }
    }
    if (modus === 'arkiv') {
        switch (beat) {
            case 0:
                return { pos: v(-7.5, 3.6, 11), se: v(-12, 1, 4) };
            case 1:
                return { pos: v(0, 6, 5), se: v(0, 2.8, -12) };
            case 2:
                return { pos: v(1.2, 2.9, -8.2), se: v(0, 2.7, -12) };
            case 3:
                return { pos: v(-13 + s * 0.3, 3.1, -8.2), se: v(8, 2.7, -12) };
            case 4:
                return { pos: v(0, 2.7, -4.2), se: v(0, 2.6, -12) };
            default:
                return { pos: v(0, 13, 21), se: v(0, 2, -8) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(58, 38, 88), se: v(0, 0, 2) };
        case 1:
            return { pos: v(72, 52, 128), se: v(0, 0, 30) };
        case 2:
            return { pos: v(-36, 20, 78), se: v(-62, 0, 40) };
        case 3:
            return { pos: v(0, 5, 0), se: v(0, 1.8, -9) };
        case 4:
            return { pos: v(52, 34, 70), se: v(0, 5, 0) };
        default:
            return { pos: v(0, 4.4, 1), se: v(0, 2.6, -12) };
    }
}

const HIMMEL: Record<Modus, string> = {
    fest: '#f3d9b1',
    oba: '#f3d9b1',
    arkiv: '#efd8b8',
    straff: '#a7a29c',
};

/* ------------------------------------------------------------------ scenen */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b, t) => kameraFor(modus, b, t), beat, playing);
    const himmel = HIMMEL[modus];
    const brent = modus === 'straff' && beat >= 4;
    const visPlater = modus === 'arkiv' ? beat >= 1 : !(modus === 'straff' && beat >= 5);
    const visOba = modus === 'oba' || (modus === 'fest' && beat >= 2 && beat <= 3);
    const visDais = modus !== 'arkiv';
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 120, 360]} />
            <ambientLight intensity={0.8} />
            <hemisphereLight args={['#fff4e0', '#7a4a2a', 1.3]} />
            <directionalLight
                position={[40, 60, 30]}
                intensity={modus === 'straff' ? 0.7 : 1.3}
                color="#fff1d6"
            />

            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[500, 500]} />
                <meshStandardMaterial color={JORD} />
            </mesh>
            {/* Hovedgata sørover fra porten */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 85]}>
                <planeGeometry args={[10, 130]} />
                <meshStandardMaterial color="#d89a62" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1]}>
                <planeGeometry args={[160, 7]} />
                <meshStandardMaterial color="#d89a62" />
            </mesh>

            <Palass brent={brent} visDais={visDais} />
            <Plater synlig={visPlater} playing={playing} />
            <Hus brent={brent} />

            {visOba && (
                <>
                    <Person pos={[0, 1, -8.5]} farge={KORALL} h={2.4} krone />
                    <Person pos={[-1.8, 1, -8.2]} farge="#f1ead8" h={1.6} />
                    <Person pos={[1.8, 1, -8.2]} farge="#f1ead8" h={1.6} />
                </>
            )}
            {modus === 'oba' && beat === 1 && (
                <Html position={[0, 2.2, -8.2]} center zIndexRange={[20, 0]}>
                    <Merke tekst="Obaen" farge={KORALL} />
                </Html>
            )}
            {modus === 'oba' && beat === 2 && (
                <group position={[3.6, 0, -9]}>
                    <mesh position={[0, 0.5, 0]}>
                        <boxGeometry args={[1.8, 1, 1.4]} />
                        <meshStandardMaterial color="#6b3a1f" />
                    </mesh>
                    {[-0.5, 0, 0.5].map((x) => (
                        <mesh key={x} position={[x, 1.3, 0]}>
                            <cylinderGeometry args={[0.15, 0.2, 0.6, 12]} />
                            <meshStandardMaterial color={MESSING} metalness={0.5} roughness={0.4} />
                        </mesh>
                    ))}
                    <Html position={[0, 2.3, 0]} center zIndexRange={[20, 0]}>
                        <Merke tekst="Alter for forfedrene" farge="#78350f" />
                    </Html>
                </group>
            )}
            {modus === 'oba' && beat === 5 && <Hoffet />}

            {modus === 'fest' && <Yams synlig={beat >= 2} playing={playing} />}
            {modus === 'fest' && beat === 3 && (
                <Html position={[2.5, 1.9, 5]} center zIndexRange={[20, 0]}>
                    <Merke tekst="Yams" farge="#78350f" />
                </Html>
            )}
            {modus === 'fest' && beat === 1 && (
                <Html position={[0, 5.2, 20]} center zIndexRange={[20, 0]}>
                    <Merke tekst="Porten til palasset" farge="#78350f" />
                </Html>
            )}
            {modus === 'fest' && beat === 4 && <Folget playing={playing} />}

            {modus === 'arkiv' && beat === 0 && <Verksted />}
            {modus === 'arkiv' && beat === 4 && (
                <>
                    {[
                        { t: 'en oba', p: [-3.5, 3.9, -11.4] },
                        { t: 'et slag', p: [3.5, 3.9, -11.4] },
                        { t: 'en seremoni', p: [-3.5, 1.3, -11.4] },
                        { t: 'et besøk', p: [3.5, 1.3, -11.4] },
                    ].map((m) => (
                        <Html
                            key={m.t}
                            position={m.p as [number, number, number]}
                            center
                            zIndexRange={[20, 0]}
                        >
                            <Merke tekst={m.t} farge="#7c2d12" />
                        </Html>
                    ))}
                </>
            )}

            {modus === 'straff' && (
                <>
                    <Landsby brent={beat >= 2} />
                    {beat === 2 && (
                        <Royk
                            kilder={[
                                [-64, 2, 40],
                                [-56, 2, 32],
                            ]}
                            playing={playing}
                        />
                    )}
                    {beat >= 4 && (
                        <>
                            <Royk
                                kilder={[
                                    [-8, 6, -16],
                                    [8, 6, -16],
                                    [16, 5, 2],
                                ]}
                                playing={playing}
                            />
                            <pointLight
                                position={[0, 6, -10]}
                                color="#f97316"
                                intensity={beat === 4 ? 60 : 0}
                                distance={40}
                            />
                        </>
                    )}
                    {beat >= 5 &&
                        [-2.5, -0.8, 1.0, 2.6].map((x, i) => (
                            <mesh key={x} position={[x, 0.45, -5.2 + (i % 2) * 1.2]}>
                                <boxGeometry args={[1.4, 0.9, 0.9]} />
                                <meshStandardMaterial color="#8b6b42" />
                            </mesh>
                        ))}
                </>
            )}
        </>
    );
}

function Hoffet() {
    const grupper = [
        { navn: 'håndverkere', x: -8, farge: '#7c4a2a', spyd: false },
        { navn: 'embetsmenn', x: 0, farge: '#f1ead8', spyd: false },
        { navn: 'soldater', x: 8, farge: '#4b5563', spyd: true },
    ];
    return (
        <>
            {grupper.map((g) => (
                <group key={g.navn}>
                    {[-1.2, 0, 1.2].map((dx, i) => (
                        <Person
                            key={dx}
                            pos={[g.x + dx, 0, -3 + (i % 2) * 0.8]}
                            farge={g.farge}
                            h={1.8}
                            spyd={g.spyd}
                        />
                    ))}
                    <Html position={[g.x, -0.2, -0.6]} center zIndexRange={[20, 0]}>
                        <Merke tekst={g.navn} farge="#0f172a" />
                    </Html>
                </group>
            ))}
        </>
    );
}

function Verksted() {
    return (
        <group>
            <mesh position={[-12, 0.6, 4]}>
                <cylinderGeometry args={[0.8, 1, 1.2, 16]} />
                <meshStandardMaterial color="#6b3a1f" />
            </mesh>
            <mesh position={[-12, 1.22, 4]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.65, 20]} />
                <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={1.2} />
            </mesh>
            <Person pos={[-13.6, 0, 4.8]} farge="#7c4a2a" h={1.9} rot={0.6} />
            <Person pos={[-10.6, 0, 4.9]} farge="#a16207" h={1.35} rot={-0.6} />
            <Html position={[-13.6, 2.6, 4.8]} center zIndexRange={[20, 0]}>
                <Merke tekst="far" farge="#7c2d12" />
            </Html>
            <Html position={[-10.6, 2.1, 4.9]} center zIndexRange={[20, 0]}>
                <Merke tekst="sønn" farge="#7c2d12" />
            </Html>
        </group>
    );
}

function Merke({ tekst, farge }: { tekst: string; farge: string }) {
    return (
        <div
            className="rounded-xl px-3 py-1 text-2xl font-black shadow-lg whitespace-nowrap"
            style={{ background: '#ffffff', color: farge, border: `3px solid ${farge}` }}
        >
            {tekst}
        </div>
    );
}

/* ------------------------------------------------------------------ merkelapper */

const LAPPER: Record<Modus, string[]> = {
    fest: [
        'Benin City, januar 1897',
        'Britisk tjenestemann James Phillips vil møte kongen',
        'Kongen: vent noen uker, det er yamsfest',
        'Yams: en rotfrukt, livsgrunnlaget i riket',
        'Phillips drar mot byen likevel',
    ],
    oba: [
        'Ifølge muntlige fortellinger: kongefamilien kom fra Ile-Ife',
        'Oba: herskeren i Benin',
        'Folket mente: obaen knyttet de levende til forfedrene',
        '1400-tallet: den største staten ved Guineabukta',
        'Europeerne: den mest utviklede storbyen de fant her',
        'Brede gater, stort palass og et hoff',
    ],
    arkiv: [
        'Laug: faget gikk fra far til sønn',
        '1400-tallet til 1800-tallet: tusenvis av plater',
        'Benin-bronsene: de fleste er av messing',
        'Platene hang på søylene i palasset',
        'Rikets arkiv',
        'Historie støpt i metall, ikke skrevet i bøker',
    ],
    straff: [
        'Britenes navn: straffeekspedisjon',
        'Februar 1897: flere tusen soldater',
        'Landsbyer ødelagt, mange drept',
        'Obaen Ovonramwen: fanget og sendt i eksil til Calabar',
        'Kongepalasset brant',
        'Palasset tømt: krigsbytte til Storbritannia',
    ],
};

export function BeninPalass({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'fest';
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
                camera={{ fov: 42, near: 0.2, far: 800, position: [50, 40, 90] }}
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
                    style={{ top: '5%' }}
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-3xl shadow-xl text-center"
                        style={{ maxWidth: '86%', background: '#ffffff' }}
                    >
                        {lapp}
                    </div>
                </motion.div>
            </AnimatePresence>

            {modus === 'oba' && (
                <Oversiktskart
                    synlig={beat === 3}
                    utsnitt={[
                        [4.2, 5.2],
                        [7.2, 7.6],
                    ]}
                    omrade={[
                        [-20, -6],
                        [22, 20],
                    ]}
                    etikett="Benin ved Guineabukta"
                    plassering="nede-venstre"
                />
            )}
            {modus === 'straff' && beat === 1 && (
                <div
                    className="absolute left-0 right-0 flex justify-center gap-4"
                    style={{ bottom: '7%' }}
                >
                    {['uke 1', 'uke 2', 'uke 3'].map((t, i) => (
                        <motion.div
                            key={t}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.5 }}
                            className="rounded-2xl px-6 py-2.5 text-3xl font-black shadow-xl"
                            style={{ background: '#ffffff', color: '#7f1d1d' }}
                        >
                            {t}
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
