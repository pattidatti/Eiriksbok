import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { andel, useKamera, v } from './felles';
import { Figur } from './Figur';
import { rolig } from '../../stil/kamera';

/**
 * Jeppe på Bjerget i 3D.
 * «seng»: Jeppe våkner i baronens seng, tjenerne bukker.
 * «kro»: bygda med Jeppes stue, kroa og herregården. Jeppe drikker opp såpepengene,
 *        sovner i veikanten, og baronens folk bærer ham bort.
 * «tyrann»: Jeppe som «baron» blir sjefete, fogden og de sju barna, tilbake på møkkhaugen.
 *
 * Soverommet står rundt origo, bygda rundt x = 60.
 */

type Modus = 'seng' | 'kro' | 'tyrann';

const BYGD = 60;
const STUE: [number, number, number] = [BYGD - 12, 0, -2];
const KRO: [number, number, number] = [BYGD, 0, -3];
const GARD: [number, number, number] = [BYGD + 13, 0, -4];
const GROFT: [number, number, number] = [BYGD + 4, 0, 2.6];
const MOKK: [number, number, number] = [BYGD - 9, 0, 2.2];

function inne(modus: Modus, beat: number) {
    return modus === 'seng' || (modus === 'tyrann' && beat <= 2);
}

function kameraFor(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'seng') {
            switch (beat) {
                case 0:
                    return { pos: v(2.6, 3.4, 4.6 - rolig(t) * 0.05), se: v(-0.4, 1.1, -1.4) };
                case 1:
                    return { pos: v(0.5, 3.2, 8.5), se: v(0, 1.3, -1) };
                case 2:
                    return { pos: v(-1.5, 2.6, 6.5), se: v(-0.6, 1.2, -1.6) };
                default:
                    return { pos: v(5, 5.5, 11.5), se: v(0, 1.4, -1) };
            }
        }
        if (modus === 'kro') {
            switch (beat) {
                case 0:
                    return { pos: v(STUE[0] + 1, 4, 10), se: v(STUE[0], 1.4, -1) };
                case 1:
                    return { pos: v(STUE[0] + 2, 4, 11), se: v(STUE[0] + 0.5, 1.4, -1) };
                case 2:
                    return { pos: v(KRO[0] - 1, 4, 10), se: v(KRO[0], 1.6, -1.5) };
                case 3:
                    return { pos: v(GROFT[0] + 2, 5, 12), se: v(GROFT[0] + 1.5, 1, 1) };
                default:
                    return { pos: v(GROFT[0] + 4, 5, 13), se: v(GROFT[0] + 4, 1, 0) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(2.6, 4, 8), se: v(-0.4, 1.3, -1.4) };
            case 1:
                return { pos: v(1.5, 3, 9), se: v(0, 1.6, 0) };
            case 2:
                return { pos: v(3.6, 6, 13.5), se: v(3.6, 1, 1.5) };
            case 3:
                return { pos: v(MOKK[0] + 1, 4, MOKK[2] + 8), se: v(MOKK[0], 0.8, MOKK[2]) };
            default: {
                const x = MOKK[0] + andel(t, 5, 0.5) * 6;
                return { pos: v(x + 1, 4.5, MOKK[2] + 10), se: v(x, 1, MOKK[2]) };
            }
        }
    };
}

/** Himmelseng med silkelaken. */
function Seng() {
    return (
        <group position={[-0.5, 0, -1.6]}>
            <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[2.6, 0.7, 3.4]} />
                <meshStandardMaterial color="#7c4a2a" flatShading />
            </mesh>
            {/* Silkelakenet */}
            <mesh position={[0, 0.84, 0.25]}>
                <boxGeometry args={[2.5, 0.12, 2.8]} />
                <meshStandardMaterial color="#b91c5c" emissive="#5b0d2c" emissiveIntensity={0.3} />
            </mesh>
            <mesh position={[0, 0.92, -1.3]}>
                <boxGeometry args={[1.8, 0.24, 0.6]} />
                <meshStandardMaterial color="#fdf2f8" />
            </mesh>
            {[
                [-1.2, -1.6],
                [1.2, -1.6],
                [-1.2, 1.6],
                [1.2, 1.6],
            ].map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x, 1.6, z]}>
                    <cylinderGeometry args={[0.08, 0.08, 3.2, 10]} />
                    <meshStandardMaterial color="#5b3416" />
                </mesh>
            ))}
            <mesh position={[0, 3.2, 0]}>
                <boxGeometry args={[2.7, 0.3, 3.5]} />
                <meshStandardMaterial color="#7e22ce" emissive="#3b0764" emissiveIntensity={0.3} />
            </mesh>
            {/* Gardin bak hodeenden */}
            <mesh position={[0, 2, -1.65]}>
                <boxGeometry args={[2.4, 2.3, 0.06]} />
                <meshStandardMaterial color="#9333ea" emissive="#3b0764" emissiveIntensity={0.25} />
            </mesh>
        </group>
    );
}

function Soverom() {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[16, 12]} />
                <meshStandardMaterial color="#d2b48c" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 1.2]}>
                <planeGeometry args={[6, 4]} />
                <meshStandardMaterial color="#2f6b4f" />
            </mesh>
            <mesh position={[0, 3, -4]}>
                <boxGeometry args={[16, 6, 0.3]} />
                <meshStandardMaterial color="#efe2c6" />
            </mesh>
            <mesh position={[-6, 3, 1]}>
                <boxGeometry args={[0.3, 6, 10]} />
                <meshStandardMaterial color="#e6d6b4" />
            </mesh>
            {/* Malerier med gullramme */}
            {[3, 5.4].map((x) => (
                <mesh key={x} position={[x, 3, -3.82]}>
                    <boxGeometry args={[1.6, 1.2, 0.06]} />
                    <meshStandardMaterial
                        color="#c9a14a"
                        emissive="#5a4410"
                        emissiveIntensity={0.3}
                    />
                </mesh>
            ))}
            <Seng />
        </group>
    );
}

function Hus({
    pos,
    farge,
    tak,
    b,
    d,
    h,
}: {
    pos: [number, number, number];
    farge: string;
    tak: string;
    b: number;
    d: number;
    h: number;
}) {
    return (
        <group position={pos}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, d]} />
                <meshStandardMaterial color={farge} flatShading />
            </mesh>
            <mesh
                position={[0, h + 0.9, 0]}
                rotation={[0, Math.PI / 4, 0]}
                scale={[b * 0.74, 1, d * 0.74]}
            >
                <coneGeometry args={[1, 1.8, 4]} />
                <meshStandardMaterial color={tak} flatShading />
            </mesh>
            <mesh position={[0, 0.8, d / 2 + 0.02]}>
                <boxGeometry args={[0.8, 1.6, 0.05]} />
                <meshStandardMaterial color="#3f2a14" />
            </mesh>
        </group>
    );
}

function Bygda() {
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[BYGD, 0, 0]}>
                <planeGeometry args={[90, 60]} />
                <meshStandardMaterial color="#86a957" />
            </mesh>
            {/* Veien */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[BYGD, 0.02, 1.2]}>
                <planeGeometry args={[60, 2.2]} />
                <meshStandardMaterial color="#c8a978" />
            </mesh>
            <Hus pos={STUE} farge="#8b6b4a" tak="#5b4630" b={3.2} d={2.6} h={1.8} />
            <Hus pos={KRO} farge="#a16207" tak="#7c2d12" b={4} d={3} h={2.4} />
            {/* Kroskiltet */}
            <mesh position={[KRO[0] + 2.4, 2.2, KRO[2] + 1.6]}>
                <boxGeometry args={[0.9, 0.6, 0.06]} />
                <meshStandardMaterial color="#facc15" />
            </mesh>
            <Hus pos={GARD} farge="#f5f5f4" tak="#334155" b={7} d={4} h={3.4} />
            {/* Grøfta langs veien */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[GROFT[0], 0.03, GROFT[2]]}>
                <planeGeometry args={[4, 1.2]} />
                <meshStandardMaterial color="#4d5b2c" />
            </mesh>
            {/* Møkkhaugen ved stua */}
            <mesh position={MOKK} scale={[1.6, 0.55, 1.2]}>
                <sphereGeometry args={[1, 24, 16]} />
                <meshStandardMaterial color="#5a3d22" />
            </mesh>
            {[-6, 6, 20, 26].map((x, i) => (
                <group key={x} position={[BYGD + x, 0, -9 - (i % 2) * 2]}>
                    <mesh position={[0, 1.8, 0]}>
                        <coneGeometry args={[1.1, 2.6, 10]} />
                        <meshStandardMaterial color="#3f6b35" flatShading />
                    </mesh>
                    <mesh position={[0, 0.3, 0]}>
                        <cylinderGeometry args={[0.15, 0.15, 0.6, 8]} />
                        <meshStandardMaterial color="#5b3416" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

/** En figur som ligger (sover) med hodet mot -x. */
function Liggende({
    pos,
    farge,
    hatt,
}: {
    pos: [number, number, number];
    farge: string;
    hatt?: 'lue' | 'parykk';
}) {
    return (
        <group position={pos} rotation={[0, 0, Math.PI / 2]}>
            <Figur farge={farge} hatt={hatt} posisjon={[-0.3, -0.9, 0]} />
        </group>
    );
}

/** Jeppe går bort fra møkkhaugen, bøyd og skamfull. Kameraet følger med samme tidsfunksjon. */
function JeppeGaar({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        t.current += dt;
        const g = ref.current;
        if (!g) return;
        g.position.x = MOKK[0] + 1.6 + andel(t.current, 5, 0.5) * 6;
    });
    return (
        <group
            ref={ref}
            position={[MOKK[0] + 1.6, 0, MOKK[2] + 0.6]}
            rotation={[0.35, Math.PI / 2, 0]}
        >
            <Figur farge="#78583a" hatt="lue" skala={0.95} />
        </group>
    );
}

/** Tjenerne bærer Jeppe mot herregården. */
function Baeres({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        t.current += dt;
        const g = ref.current;
        if (!g) return;
        g.position.x = GROFT[0] + andel(t.current, 5, 0.6) * 5.5;
    });
    return (
        <group ref={ref} position={[GROFT[0], 0, 1.2]}>
            <Figur
                farge="#1e3a8a"
                hatt="parykk"
                posisjon={[-1.3, 0, 0]}
                rotasjon={Math.PI / 2}
                arm="fram"
            />
            <Figur
                farge="#1e3a8a"
                hatt="parykk"
                posisjon={[1.3, 0, 0]}
                rotasjon={Math.PI / 2}
                arm="fram"
            />
            <group position={[0, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
                <Figur farge="#78583a" hatt="lue" posisjon={[-0.3, -0.9, 0]} />
            </group>
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const kamera = useMemo(() => kameraFor(modus), [modus]);
    useKamera(kamera, beat, playing);
    const erInne = inne(modus, beat);
    return (
        <>
            <color attach="background" args={[erInne ? '#efe2c6' : '#bcd9ee']} />
            <fog attach="fog" args={[erInne ? '#efe2c6' : '#d6e7f3', 30, 90]} />
            <ambientLight intensity={0.8} />
            <hemisphereLight args={['#fff7e6', '#8a7a5a', 1.5]} />
            <directionalLight position={[8, 14, 10]} intensity={1.1} />
            {erInne ? <Soverom /> : <Bygda />}

            {/* Jeppe i senga */}
            {modus === 'seng' && <Liggende pos={[-0.4, 1.35, -1.6]} farge="#b91c1c" />}
            {modus === 'tyrann' && beat === 0 && (
                <group position={[-0.5, 0.3, -2.2]} rotation={[-0.35, 0, 0]}>
                    <Figur farge="#b91c1c" arm="opp" />
                </group>
            )}

            {/* Tjenerne bukker */}
            {((modus === 'seng' && beat >= 1) || (modus === 'tyrann' && beat <= 1)) &&
                [-2.6, 2.0].map((x) => (
                    <group
                        key={x}
                        position={[x, 0, 0.6]}
                        rotation={[
                            0,
                            modus === 'seng'
                                ? x < 0
                                    ? 2.38
                                    : -2.29
                                : x < 0
                                  ? Math.PI / 2
                                  : -Math.PI / 2,
                            0,
                        ]}
                    >
                        <group rotation={[0.5, 0, 0]}>
                            <Figur farge="#1e3a8a" hatt="parykk" />
                        </group>
                    </group>
                ))}

            {/* Den sjefete «baronen» */}
            {modus === 'tyrann' && beat >= 1 && beat <= 2 && (
                <Figur
                    farge="#b91c1c"
                    hatt="parykk"
                    arm="peker"
                    skala={1.2}
                    posisjon={[-0.3, 0, 0.6]}
                    rotasjon={beat === 2 ? 0 : 0.2}
                />
            )}

            {/* Fogden og de sju barna */}
            {modus === 'tyrann' && beat === 2 && (
                <group position={[0, 0, 2.6]}>
                    <Figur
                        farge="#475569"
                        hatt="trekant"
                        posisjon={[2.4, 0, 0]}
                        rotasjon={-Math.PI / 2}
                        skala={1.05}
                    />
                    {Array.from({ length: 7 }, (_, i) => (
                        <Figur
                            key={i}
                            farge="#a16207"
                            posisjon={[3.5 + i * 0.8, 0, 0]}
                            rotasjon={-Math.PI / 2}
                            skala={0.55}
                        />
                    ))}
                </group>
            )}

            {/* Bygda: Jeppe og Nille */}
            {modus === 'kro' && beat <= 1 && (
                <Figur
                    farge="#78583a"
                    hatt="lue"
                    arm={beat === 0 ? 'fram' : 'ned'}
                    posisjon={[STUE[0] + 1.3, 0, 0.6]}
                    rotasjon={0.3}
                />
            )}
            {modus === 'kro' && beat === 0 && (
                <mesh position={[STUE[0] + 1.48, 1.05, 1.25]}>
                    <cylinderGeometry args={[0.14, 0.12, 0.3, 12]} />
                    <meshStandardMaterial color="#92400e" />
                </mesh>
            )}
            {modus === 'kro' && beat === 1 && (
                <Figur
                    farge="#be185d"
                    kjole
                    arm="peker"
                    posisjon={[STUE[0] - 0.7, 0, 0.6]}
                    rotasjon={1.2}
                />
            )}
            {modus === 'kro' && beat === 2 && (
                <>
                    <Figur
                        farge="#78583a"
                        hatt="lue"
                        arm="fram"
                        posisjon={[KRO[0] + 0.6, 0, -0.6]}
                        rotasjon={-0.2}
                    />
                    <mesh position={[KRO[0] - 0.6, 0.55, -0.4]}>
                        <cylinderGeometry args={[0.6, 0.6, 1.1, 16]} />
                        <meshStandardMaterial color="#7c4a2a" flatShading />
                    </mesh>
                </>
            )}
            {modus === 'kro' && beat === 3 && (
                <>
                    <Liggende pos={[GROFT[0] - 0.3, 0.75, GROFT[2]]} farge="#78583a" hatt="lue" />
                    <Figur
                        farge="#7e22ce"
                        hatt="trekant"
                        arm="peker"
                        posisjon={[GROFT[0] + 3.2, 0, 1.2]}
                        rotasjon={-1.3}
                        skala={1.1}
                    />
                    <Figur
                        farge="#1e3a8a"
                        hatt="parykk"
                        posisjon={[GROFT[0] + 4.6, 0, 0.4]}
                        rotasjon={-1.3}
                    />
                </>
            )}
            {modus === 'kro' && beat >= 4 && <Baeres playing={playing} />}

            {/* Møkkhaugen */}
            {modus === 'tyrann' && beat === 3 && (
                <Liggende pos={[MOKK[0], 1.1, MOKK[2]]} farge="#78583a" hatt="lue" />
            )}
            {modus === 'tyrann' && beat >= 4 && <JeppeGaar playing={playing} />}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    seng: [
        'Silkelaken og myk seng',
        'Tjenerne bukker: «nådige herre»',
        'Men i går kveld?',
        'Jeppe på Bjerget',
    ],
    kro: [
        'Jeppe: fattig bonde som drikker',
        'Nille sender ham etter såpe',
        'Kroa: pengene drikkes opp',
        'Baronen finner ham i veikanten',
        'Spøken: inn i baronens seng',
    ],
    tyrann: [
        'Alle later som han er baron',
        'Jeppe blir sjefete',
        'Ordre: heng fogden og de sju barna',
        'Tilbake på møkkhaugen',
        'Alt var en spøk',
    ],
};

export function OpplysningJeppe({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'seng';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const lapper = LAPPER[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 200, position: [3, 3.5, 5] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={lapp}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-4xl shadow-xl"
                        style={{ background: 'rgba(255,255,255,0.92)' }}
                    >
                        {lapp}
                    </motion.div>
                </AnimatePresence>
            </div>
            {modus === 'seng' && beat === 2 && (
                <div className="absolute right-[5%] bottom-[8%] pointer-events-none">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="px-6 py-4 rounded-2xl shadow-xl text-white"
                        style={{ background: '#3f2a14', width: 330 }}
                    >
                        <div className="text-2xl font-bold" style={{ color: '#fde68a' }}>
                            I går kveld:
                        </div>
                        <div className="text-3xl font-black">full i en grøft</div>
                    </motion.div>
                </div>
            )}
            {modus === 'tyrann' && beat === 0 && (
                <div className="absolute left-[12%] top-[30%] pointer-events-none">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="px-5 py-3 rounded-2xl shadow-xl text-slate-900 text-3xl font-black"
                        style={{ background: '#fef3c7' }}
                    >
                        Jeppe: forvirret
                    </motion.div>
                </div>
            )}
            {modus === 'tyrann' && beat === 2 && (
                <div className="absolute inset-x-0 bottom-[6%] flex justify-center pointer-events-none">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1 }}
                        className="px-5 py-2.5 rounded-xl shadow-lg text-slate-900 text-2xl font-bold"
                        style={{ background: '#e2e8f0' }}
                    >
                        Fogd: styrte for kongen eller godseieren
                    </motion.div>
                </div>
            )}
        </div>
    );
}
