import { useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke, Merke } from './Brikke';
import { damp, useBeatTid, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Tegnene i 3D, bygd av enkle former.
 *
 * «henrettelse»: to bjelker på en bakke utenfor en romersk by. Himmelen mørkner, bjelkene
 * synker i jorda (315), og så står det samme korset som et lite smykke i en kjede.
 * «former»: én påle og et spørsmål, så det latinske og det greske korset, så et smykke ved
 * siden av et monument i stein.
 * «hjul»: et soltegn hogd inn i berget, dharmahjulet som reiser seg og går rundt, og livshjulet
 * ved siden av.
 */

type Modus = 'henrettelse' | 'former' | 'hjul';

interface Mal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

/** Smykkene står langt unna bakken, så kameraet hopper dit i stedet for å fly. */
const SMYKKE = v(0, 0, 300);

function kamera(modus: Modus, beat: number, t: number): Mal {
    if (modus === 'henrettelse') {
        switch (beat) {
            case 0:
                return { pos: v(16 - rolig(t) * 0.2, 4.5, 24), se: v(0, 4.5, 0) };
            case 1:
                return { pos: v(7, 5, 12 - rolig(t) * 0.1), se: v(0, 6, 0) };
            case 2:
                return { pos: v(-12, 4, 22), se: v(0, 5, 0) };
            case 3:
                return { pos: v(16, 5, 24), se: v(0, 3.5, 0) };
            default:
                return {
                    pos: SMYKKE.clone().add(v(Math.sin(rolig(t) * 0.15) * 1.5, 0.5, 9)),
                    se: SMYKKE.clone().add(v(0, 0.2, 0)),
                };
        }
    }
    if (modus === 'former') {
        if (beat <= 1) return { pos: v(0, 4.2, 15 - rolig(t) * 0.15), se: v(0, 3.6, 0) };
        return { pos: v(0, 4.4, 17.5), se: v(0, 3.4, 0) };
    }
    switch (beat) {
        case 0:
            return { pos: v(-8, 6.5, 8.5), se: v(-8, 1, 0) };
        case 1:
            return { pos: v(-5.5, 4, 7 - rolig(t) * 0.1), se: v(-8, 1.2, 0) };
        case 2:
            return { pos: v(3, 4.2, 12), se: v(3, 4, 0) };
        case 3:
            return { pos: v(1.5, 4.5, 10.5), se: v(3, 4, 0) };
        case 4:
            return { pos: v(7.5, 4.2, 17), se: v(7.5, 4, 0) };
        default:
            return { pos: v(7.5, 5, 21), se: v(7.5, 4, 0) };
    }
}

function himmel(modus: Modus, beat: number) {
    if (modus === 'henrettelse') {
        if (beat <= 1) return '#f1c28f';
        if (beat === 2) return '#5b4a6b';
        if (beat === 3) return '#cfe2f0';
        return '#1e293b';
    }
    if (modus === 'former') return '#e7e2d8';
    return '#d6e6f2';
}

/** Skalerer en gruppe mot 1 eller 0. Hopper rett dit på første bilde etter et beat-hopp. */
function useSkala(vis: boolean, hopp: MutableRefObject<boolean>, fart = 3) {
    const ref = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const mal = vis ? 1 : 0.0001;
        const s = hopp.current
            ? mal
            : g.scale.x + (mal - g.scale.x) * damp(fart, Math.min(rawDt, 0.05));
        g.scale.setScalar(s);
        g.visible = s > 0.002;
    });
    return ref;
}

const TRE = '#6b4423';
const GULL = '#e0b13a';

/** Et kors av to bjelker. Stolpen står på y = 0. */
function Kors({
    hoyde,
    bredde,
    tverr,
    tykk,
    farge,
    metall = false,
}: {
    hoyde: number;
    bredde: number;
    tverr: number;
    tykk: number;
    farge: string;
    metall?: boolean;
}) {
    const mat = metall ? (
        <meshStandardMaterial
            color={farge}
            metalness={0.6}
            roughness={0.3}
            emissive="#7c5a10"
            emissiveIntensity={0.25}
        />
    ) : (
        <meshStandardMaterial color={farge} roughness={0.9} />
    );
    return (
        <group>
            <mesh position={[0, hoyde / 2, 0]}>
                <boxGeometry args={[tykk, hoyde, tykk]} />
                {mat}
            </mesh>
            <mesh position={[0, tverr, 0]}>
                <boxGeometry args={[bredde, tykk, tykk]} />
                {mat}
            </mesh>
        </group>
    );
}

/* ------------------------------ BAKKEN OG SMYKKET ------------------------------ */

const HUS = Array.from({ length: 16 }, (_, i) => ({
    x: -42 + (i % 8) * 11 + (i >= 8 ? 5 : 0),
    z: -70 - (i >= 8 ? 10 : 0),
    b: 5 + ((i * 7) % 4),
    h: 3 + ((i * 5) % 4),
}));

function Bakken({ beat, hopp }: { beat: number; hopp: MutableRefObject<boolean> }) {
    // Bjelkene synker i jorda når straffen fjernes.
    const kors = useRef<THREE.Group>(null);
    useFrame((_, rawDt) => {
        const g = kors.current;
        if (!g) return;
        const mal = beat >= 3 ? -9.5 : 0;
        g.position.y = hopp.current
            ? mal
            : g.position.y + (mal - g.position.y) * damp(1.4, Math.min(rawDt, 0.05));
        g.visible = g.position.y > -9.3;
    });
    return (
        <group>
            <mesh position={[0, -6, 0]} scale={[1, 0.18, 1]}>
                <sphereGeometry args={[40, 48, 24]} />
                <meshStandardMaterial color="#8a7a4a" roughness={1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5.4, -40]}>
                <planeGeometry args={[400, 200]} />
                <meshStandardMaterial color="#9c8a56" roughness={1} />
            </mesh>
            <group ref={kors} position={[0, 0, 0]}>
                <group position={[0, 0.6, 0]}>
                    <Kors hoyde={8.4} bredde={4.6} tverr={6.6} tykk={0.62} farge={TRE} />
                </group>
            </group>
            {/* Byen i det fjerne: hus med flate tak og en mur */}
            {HUS.map((h, i) => (
                <group key={i} position={[h.x, -5.4 + h.h / 2, h.z]}>
                    <mesh>
                        <boxGeometry args={[h.b, h.h, 5]} />
                        <meshStandardMaterial color={i % 3 === 0 ? '#e7d3b0' : '#d9c09a'} />
                    </mesh>
                    <mesh position={[0, h.h / 2 + 0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
                        <coneGeometry args={[h.b * 0.75, 1.2, 4]} />
                        <meshStandardMaterial color="#b45f3c" />
                    </mesh>
                </group>
            ))}
            <mesh position={[0, -3.6, -62]}>
                <boxGeometry args={[100, 3.6, 1.4]} />
                <meshStandardMaterial color="#c9b48d" />
            </mesh>
        </group>
    );
}

function Kjede() {
    const geo = useMemo(() => {
        const kurve = new THREE.CatmullRomCurve3([
            v(-3.4, 6.5, -0.4),
            v(-2.2, 3.6, 0),
            v(-0.9, 1.9, 0.1),
            v(0, 1.55, 0.1),
            v(0.9, 1.9, 0.1),
            v(2.2, 3.6, 0),
            v(3.4, 6.5, -0.4),
        ]);
        return new THREE.TubeGeometry(kurve, 80, 0.05, 6, false);
    }, []);
    return (
        <mesh geometry={geo}>
            <meshStandardMaterial color={GULL} metalness={0.7} roughness={0.3} />
        </mesh>
    );
}

function Smykket({ beat, playing }: { beat: number; playing: boolean }) {
    const anheng = useRef<THREE.Group>(null);
    const lys = useRef<THREE.PointLight>(null);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        t.current += playing ? Math.min(rawDt, 0.05) : 0;
        if (anheng.current) anheng.current.rotation.y = Math.sin(t.current * 0.6) * 0.5;
        if (lys.current) {
            const mal = beat >= 5 ? 26 : 9;
            lys.current.intensity +=
                (mal - lys.current.intensity) * (playing ? damp(2, Math.min(rawDt, 0.05)) : 1);
        }
    });
    return (
        <group position={SMYKKE.toArray()}>
            {/* Det samme korset, svakt i bakgrunnen */}
            <group position={[0, -9, -22]}>
                <Kors hoyde={18} bredde={9.5} tverr={13.5} tykk={1.3} farge="#3b2a1d" />
            </group>
            <Kjede />
            <group ref={anheng} position={[0, -0.95, 0.15]}>
                <Kors hoyde={2.5} bredde={1.6} tverr={1.75} tykk={0.32} farge={GULL} metall />
                <mesh position={[0, 2.6, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <torusGeometry args={[0.18, 0.05, 8, 16]} />
                    <meshStandardMaterial color={GULL} metalness={0.7} roughness={0.3} />
                </mesh>
            </group>
            <pointLight
                ref={lys}
                position={[1.5, 1.5, 4]}
                intensity={9}
                distance={14}
                color="#fde68a"
            />
        </group>
    );
}

/* ----------------------------------- FORMENE ----------------------------------- */

function Formene({
    beat,
    playing,
    hopp,
}: {
    beat: number;
    playing: boolean;
    hopp: MutableRefObject<boolean>;
}) {
    const pole = useSkala(beat <= 1, hopp);
    const latinsk = useSkala(beat === 2, hopp);
    const gresk = useSkala(beat === 2, hopp);
    const smykke = useSkala(beat >= 3, hopp);
    const monument = useSkala(beat >= 3, hopp);
    // Tverrbjelken som kanskje var der: blinker svakt når filmen går, står halvt synlig på pause.
    const tverrMat = useRef<THREE.MeshStandardMaterial>(null);
    const t = useRef(0);
    useFrame((_, rawDt) => {
        if (playing) t.current += Math.min(rawDt, 0.05);
        if (tverrMat.current) {
            tverrMat.current.opacity =
                beat === 1 ? (playing ? 0.3 + Math.sin(t.current * 2.4) * 0.2 : 0.35) : 0;
        }
    });
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[120, 80]} />
                <meshStandardMaterial color="#d6cfc0" roughness={1} />
            </mesh>
            <group ref={pole}>
                <mesh position={[0, 3.6, 0]}>
                    <boxGeometry args={[0.6, 7.2, 0.6]} />
                    <meshStandardMaterial color={TRE} roughness={0.9} />
                </mesh>
                <mesh position={[0, 5.6, 0]}>
                    <boxGeometry args={[4.2, 0.55, 0.55]} />
                    <meshStandardMaterial ref={tverrMat} color={TRE} transparent opacity={0} />
                </mesh>
            </group>
            <group ref={latinsk} position={[-4.5, 0, 0]}>
                <Kors hoyde={7.4} bredde={4} tverr={5.3} tykk={0.62} farge={TRE} />
            </group>
            <group ref={gresk} position={[4.5, 1.2, 0]}>
                <mesh position={[0, 2.4, 0]}>
                    <boxGeometry args={[0.9, 4.8, 0.62]} />
                    <meshStandardMaterial color={TRE} roughness={0.9} />
                </mesh>
                <mesh position={[0, 2.4, 0]}>
                    <boxGeometry args={[4.8, 0.9, 0.62]} />
                    <meshStandardMaterial color={TRE} roughness={0.9} />
                </mesh>
            </group>
            <group ref={smykke} position={[-4.8, 3, 1.5]}>
                <group scale={0.9}>
                    <Kors hoyde={2.4} bredde={1.5} tverr={1.7} tykk={0.3} farge={GULL} metall />
                </group>
            </group>
            <group ref={monument} position={[4.6, 0, -1]}>
                {[0, 1, 2].map((i) => (
                    <mesh key={i} position={[0, 0.3 + i * 0.6, 0]}>
                        <boxGeometry args={[4.2 - i * 1.2, 0.6, 4.2 - i * 1.2]} />
                        <meshStandardMaterial color="#9ca3af" roughness={1} />
                    </mesh>
                ))}
                <group position={[0, 1.8, 0]}>
                    <Kors hoyde={6.4} bredde={3.4} tverr={4.6} tykk={0.85} farge="#a8a29e" />
                </group>
            </group>
            <pointLight position={[0, 9, 6]} intensity={12} distance={30} color="#fff7ed" />
        </group>
    );
}

/* ------------------------------------ HJULENE ----------------------------------- */

function Dharmahjul() {
    const gull = (
        <meshStandardMaterial
            color={GULL}
            metalness={0.5}
            roughness={0.35}
            emissive="#8a5a00"
            emissiveIntensity={0.3}
        />
    );
    return (
        <group>
            <mesh>
                <torusGeometry args={[2.4, 0.22, 12, 48]} />
                {gull}
            </mesh>
            <mesh>
                <torusGeometry args={[1.35, 0.1, 10, 40]} />
                {gull}
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.55, 0.55, 0.45, 24]} />
                {gull}
            </mesh>
            {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return (
                    <group key={i} rotation={[0, 0, a]}>
                        <mesh position={[0, 1.45, 0]}>
                            <boxGeometry args={[0.16, 1.9, 0.16]} />
                            {gull}
                        </mesh>
                    </group>
                );
            })}
        </group>
    );
}

function Livshjul() {
    return (
        <group>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[2.6, 2.6, 0.2, 48]} />
                <meshStandardMaterial color="#7f1d1d" />
            </mesh>
            <mesh position={[0, 0, 0.12]}>
                <torusGeometry args={[2.6, 0.14, 8, 48]} />
                <meshStandardMaterial color="#fbbf24" />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]}>
                <cylinderGeometry args={[0.85, 0.85, 0.06, 32]} />
                <meshStandardMaterial color="#fde68a" />
            </mesh>
            {Array.from({ length: 6 }, (_, i) => (
                <group key={i} rotation={[0, 0, (i / 6) * Math.PI * 2]}>
                    <mesh position={[0, 1.72, 0.13]}>
                        <boxGeometry args={[0.1, 1.75, 0.05]} />
                        <meshStandardMaterial color="#fbbf24" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function Hjulene({
    beat,
    playing,
    hopp,
}: {
    beat: number;
    playing: boolean;
    hopp: MutableRefObject<boolean>;
}) {
    const dharma = useRef<THREE.Group>(null);
    const snurr = useRef<THREE.Group>(null);
    const liv = useSkala(beat >= 4, hopp, 2.5);
    useFrame((_, rawDt) => {
        const dt = Math.min(rawDt, 0.05);
        if (dharma.current) {
            const mal = beat >= 2 ? 4.2 : -4;
            dharma.current.position.y = hopp.current
                ? mal
                : dharma.current.position.y + (mal - dharma.current.position.y) * damp(2, dt);
            dharma.current.visible = dharma.current.position.y > -1.5;
        }
        // Hjulet går rundt fra Buddhas første tale, bare når filmen spiller.
        if (snurr.current && beat >= 3 && playing) snurr.current.rotation.z -= dt * 0.9;
    });
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[200, 120]} />
                <meshStandardMaterial color="#8f9c78" roughness={1} />
            </mesh>
            {/* Berget med soltegnet: rødt, slik helleristninger ofte er malt i dag */}
            <group position={[-8, 0.9, 0]} rotation={[-1.0, 0, 0]}>
                <mesh>
                    <boxGeometry args={[7.5, 5.5, 1.4]} />
                    <meshStandardMaterial color="#8b8378" roughness={1} />
                </mesh>
                <mesh position={[0, 0, 0.72]}>
                    <torusGeometry args={[1.3, 0.13, 8, 40]} />
                    <meshStandardMaterial color="#b91c1c" />
                </mesh>
                <mesh position={[0, 0, 0.72]}>
                    <boxGeometry args={[2.6, 0.22, 0.06]} />
                    <meshStandardMaterial color="#b91c1c" />
                </mesh>
                <mesh position={[0, 0, 0.72]}>
                    <boxGeometry args={[0.22, 2.6, 0.06]} />
                    <meshStandardMaterial color="#b91c1c" />
                </mesh>
            </group>
            <group ref={dharma} position={[3, -4, 0]}>
                <group ref={snurr}>
                    <Dharmahjul />
                </group>
                <mesh position={[0, -3.4, -0.3]}>
                    <cylinderGeometry args={[0.6, 0.9, 1.6, 16]} />
                    <meshStandardMaterial color="#a8a29e" />
                </mesh>
            </group>
            <group ref={liv} position={[12, 4.2, 0]}>
                <Livshjul />
            </group>
            {beat >= 4 && (
                <>
                    <Html position={[3, 7.6, 0]} center zIndexRange={[20, 0]}>
                        <Merke tekst="Dharmahjulet: læren" farge="#92400e" />
                    </Html>
                    <Html position={[12, 0.4, 0]} center zIndexRange={[20, 0]}>
                        <Merke tekst="Livshjulet: gjenfødsler" farge="#7f1d1d" />
                    </Html>
                </>
            )}
        </group>
    );
}

/* ------------------------------------- SCENEN ------------------------------------ */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { tid, hopp } = useBeatTid(beat, playing);
    const fokus = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = kamera(modus, beat, tid.current);
        const langt = camera.position.distanceTo(mal.pos) > 60;
        if (forste.current || langt || (hopp.current && !playing)) {
            camera.position.copy(mal.pos);
            fokus.current.copy(mal.se);
            forste.current = false;
        } else {
            const k = playing ? damp(1.3, dt) : 1;
            camera.position.lerp(mal.pos, k);
            fokus.current.lerp(mal.se, k);
        }
        camera.lookAt(fokus.current);
    });
    const farge = himmel(modus, beat);
    const natt = modus === 'henrettelse' && beat === 2;
    return (
        <>
            <color attach="background" args={[farge]} />
            <fog attach="fog" args={[farge, 60, 180]} />
            <hemisphereLight args={['#fff7ed', '#6b5a45', natt ? 0.55 : 1.1]} />
            <directionalLight position={[20, 30, 25]} intensity={natt ? 0.35 : 1.2} />
            {modus === 'henrettelse' && (
                <>
                    <Bakken beat={beat} hopp={hopp} />
                    <Smykket beat={beat} playing={playing} />
                </>
            )}
            {modus === 'former' && <Formene beat={beat} playing={playing} hopp={hopp} />}
            {modus === 'hjul' && <Hjulene beat={beat} playing={playing} hopp={hopp} />}
        </>
    );
}

const TEKST: Record<Modus, string[]> = {
    henrettelse: [
        'En bakke i Romerriket',
        'Korsfestelse: romernes mest ydmykende straff',
        'Det kunne ta flere dager å dø',
        'År 315: Konstantin fjerner straffen',
        'I dag: et smykke i en kjede',
        'Et smykke, og en måte å si «jeg tror»',
    ],
    former: [
        'Evangeliene: Jesus ble korsfestet',
        'Men hvordan så korset ut?',
        'Formene ble bestemt i ettertid',
        'Fra smykke til monument',
    ],
    hjul: [
        'Soltegnet: en sirkel med et kryss',
        'Hogd inn på norske helleristninger',
        'Buddhismen: dharmahjulet står for læren',
        'Buddhas første tale: hjulet settes i gang',
        'Livshjulet er noe helt annet',
        'To hjul, to ulike poeng',
    ],
};

export function SymbolerTegn3D({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'henrettelse';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    const mork = modus === 'henrettelse' && (beat === 2 || beat >= 4);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 45, near: 0.2, far: 600, position: [16, 4.5, 24] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} tone={mork ? 'mork' : 'lys'} />
            {modus === 'former' && beat === 1 && (
                <div className="absolute pointer-events-none" style={{ left: '60%', top: '30%' }}>
                    <div
                        className="font-display font-black text-slate-800"
                        style={{ fontSize: 120, lineHeight: 1 }}
                    >
                        ?
                    </div>
                </div>
            )}
            {modus === 'former' && beat >= 2 && (
                <div className="absolute inset-x-0 bottom-[8%] flex justify-around px-[12%] pointer-events-none">
                    <Merke tekst={beat === 2 ? 'Latinsk kors' : 'Smykke'} farge="#4f46e5" />
                    <Merke tekst={beat === 2 ? 'Gresk kors' : 'Monument i stein'} farge="#4f46e5" />
                </div>
            )}
        </div>
    );
}
