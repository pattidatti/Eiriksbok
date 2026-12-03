import { useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { BunnKort, Merke, Overskrift } from './felles';
import {
    Bur,
    Bygg,
    Fisk,
    Gjerde,
    Gris,
    Hest,
    Hund,
    Insekt,
    Ku,
    Kylling,
    Person,
    Plante,
    Ring,
    Stein,
} from './dyr';
import { tilfeldig } from './verktoy';

/**
 * Gården og dyrene (3D).
 * - morgen: hunden ved huset og grisen i binga, behandlet helt ulikt.
 * - sanser: hund, gris, plante og stein på rekke. Hvem kan føle?
 * - grense: pattedyr foran, fugl og fisk i midten, en bie bakerst. Hvor sikre er forskerne?
 * - lov: gården sett fra lufta, med et lite kart over Norge.
 */

type Modus = 'morgen' | 'sanser' | 'grense' | 'lov';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function kameraFor(modus: Modus, beat: number, t: number) {
    const drift = Math.min(t, 10) * 0.08;
    if (modus === 'morgen') {
        switch (beat) {
            case 0:
                return { pos: v(-0.5 - drift, 2.4, 6.2), se: v(-4.6, 0.9, 0) };
            case 1:
                return { pos: v(-3 - drift, 3.2, 9.5), se: v(-9.5, 1.3, -1) };
            case 2:
                return { pos: v(9.5, 2.6, 6.5 - drift), se: v(6, 0.7, 0) };
            case 3:
                return { pos: v(1, 4.2, 12.5 + drift), se: v(1, 0.9, 0) };
            default:
                return { pos: v(1, 6.5, 15 + drift), se: v(1, 0.6, -1) };
        }
    }
    if (modus === 'sanser') {
        switch (beat) {
            case 0:
            case 1:
                return { pos: v(0, 3.4 + drift * 0.3, 12.5), se: v(0, 1, 0) };
            case 2:
                return { pos: v(-4.5, 2.4, 6.5), se: v(-6, 1, 0) };
            case 3:
                return { pos: v(-0.5, 2.4, 6.5), se: v(-2, 1, 0) };
            case 4:
                return { pos: v(4, 2.8, 8), se: v(4, 0.8, 0) };
            default:
                return { pos: v(0, 6, 15), se: v(0, 0.6, 0) };
        }
    }
    if (modus === 'grense') {
        switch (beat) {
            case 0:
                return { pos: v(0, 10, 21 - drift), se: v(0, 0, -5) };
            case 1:
                return { pos: v(0, 3.6, 13), se: v(0, 1.3, 3) };
            case 2:
                return { pos: v(0, 3, 2.5), se: v(0, 0.9, -6) };
            default:
                return { pos: v(1.2, 2.1, -11.5), se: v(0, 1.1, -16) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-2, 13, 27 - drift), se: v(4, 0, -3) };
        case 1:
            return { pos: v(8.5, 3, 9.5), se: v(12.5, 1.2, 4) };
        case 2:
            return { pos: v(9.5, 4, 8.5), se: v(5.5, 0.4, 0) };
        case 3:
            return { pos: v(7.5, 3.2, 3), se: v(13, 0.6, -5) };
        default:
            return { pos: v(-4, 9, 22 - drift), se: v(4, 0, -3) };
    }
}

const HIMMEL: Record<Modus, string> = {
    morgen: '#cfe6f5',
    sanser: '#e7edf3',
    grense: '#d8e9f3',
    lov: '#d4e8f4',
};

function lagTrar() {
    const r = tilfeldig(11);
    const ut: { x: number; z: number; s: number }[] = [];
    while (ut.length < 70) {
        const x = (r() - 0.5) * 90;
        const z = -14 - r() * 40;
        ut.push({ x, z, s: 0.8 + r() * 0.8 });
    }
    for (let i = 0; i < 20; i++)
        ut.push({ x: -30 - r() * 20, z: -10 + r() * 40, s: 0.8 + r() * 0.8 });
    return ut;
}

/** Hjerte over hunden: to kuler og en kjegle. */
function Hjerte({ pos }: { pos: [number, number, number] }) {
    return (
        <group position={pos} scale={0.5}>
            {[-0.22, 0.22].map((x) => (
                <mesh key={x} position={[x, 0.15, 0]}>
                    <sphereGeometry args={[0.3, 24, 16]} />
                    <meshStandardMaterial
                        color="#e11d48"
                        emissive="#be123c"
                        emissiveIntensity={0.5}
                    />
                </mesh>
            ))}
            <mesh position={[0, -0.25, 0]} rotation={[0, 0, Math.PI]}>
                <coneGeometry args={[0.5, 0.7, 24]} />
                <meshStandardMaterial color="#e11d48" emissive="#be123c" emissiveIntensity={0.5} />
            </mesh>
        </group>
    );
}

function Lapp({
    pos,
    tekst,
    farge = '#0f172a',
}: {
    pos: [number, number, number];
    tekst: string;
    farge?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div
                className="px-3 py-1.5 rounded-xl bg-white/95 shadow-lg text-2xl font-black text-center"
                style={{ color: farge, whiteSpace: 'nowrap' }}
            >
                {tekst}
            </div>
        </Html>
    );
}

function Gardsbilde({ modus, beat }: { modus: Modus; beat: number }) {
    const trar = useMemo(() => lagTrar(), []);
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const m = new THREE.Object3D();
        trar.forEach((t, i) => {
            m.position.set(t.x, 1.6 * t.s, t.z);
            m.scale.set(t.s, t.s, t.s);
            m.updateMatrix();
            mesh.setMatrixAt(i, m.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
    }, [trar]);

    const lov = modus === 'lov';
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[220, 220]} />
                <meshStandardMaterial color="#8fbf6a" />
            </mesh>
            <instancedMesh
                ref={ref}
                args={[undefined, undefined, trar.length]}
                frustumCulled={false}
            >
                <coneGeometry args={[1.2, 3.4, 8]} />
                <meshStandardMaterial color="#3f7a3a" />
            </instancedMesh>
            {/* Huset der familien bor */}
            <Bygg pos={[-6, 0, -6]} b={5} d={4} h={3.2} vegg="#f3e9d2" tak="#7f1d1d" />
            {/* Hunden, matskåla og den som klapper den */}
            <Hund pos={[-4.4, 0, 0]} rot={0.5} />
            <mesh position={[-3.3, 0.08, 0.9]}>
                <cylinderGeometry args={[0.28, 0.2, 0.16, 20]} />
                <meshStandardMaterial color="#2563eb" />
            </mesh>
            {!lov && <Person pos={[-5.6, 0, 0.9]} rot={-0.3} />}
            {/* Dyrlegen */}
            {!lov && (
                <group position={[-12, 0, -1]}>
                    <mesh position={[0, 1.3, 0]}>
                        <boxGeometry args={[4, 2.6, 3]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                    <mesh position={[0, 2.7, 0]}>
                        <boxGeometry args={[4.3, 0.2, 3.3]} />
                        <meshStandardMaterial color="#64748b" />
                    </mesh>
                    <mesh position={[0.9, 1.75, 1.52]}>
                        <boxGeometry args={[0.9, 0.28, 0.04]} />
                        <meshStandardMaterial color="#16a34a" />
                    </mesh>
                    <mesh position={[0.9, 1.75, 1.52]}>
                        <boxGeometry args={[0.28, 0.9, 0.04]} />
                        <meshStandardMaterial color="#16a34a" />
                    </mesh>
                    <mesh position={[-0.8, 0.9, 1.52]}>
                        <boxGeometry args={[0.9, 1.8, 0.04]} />
                        <meshStandardMaterial color="#334155" />
                    </mesh>
                </group>
            )}
            {/* Grisen i binga. Trang i morgen-scenen, romslig i lov-scenen. */}
            <Gjerde pos={[6, 0, 0]} b={lov ? 6 : 2.8} d={lov ? 5 : 2.4} />
            <Gris pos={[6, 0, 0]} rot={lov ? 0.6 : 2.6} />
            {lov && <Gris pos={[4.4, 0, 1.2]} rot={-0.8} />}
            {lov && (
                <>
                    <Bygg pos={[14, 0, -10]} b={6} d={7} h={3.6} vegg="#b91c1c" tak="#44403c" />
                    <Ku pos={[12, 0, 4]} rot={-0.4} />
                    <Ku pos={[15, 0, 6]} rot={2.4} />
                    {[0, 1, 2, 3, 4].map((i) => (
                        <Kylling
                            key={i}
                            pos={[
                                11.6 + (i % 3) * 0.9,
                                0,
                                -4.4 + Math.floor(i / 3) * 0.9 + (i % 2) * 0.3,
                            ]}
                            rot={i * 1.3}
                        />
                    ))}
                </>
            )}
            {modus === 'morgen' && beat === 4 && <Hjerte pos={[-4.2, 2.3, 0]} />}
        </>
    );
}

function Rekke({ beat }: { beat: number }) {
    const sansende = beat >= 1;
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[14, 64]} />
                <meshStandardMaterial color="#d9dfd0" />
            </mesh>
            <Hund pos={[-6, 0, 0]} trekk={beat === 2 ? 1 : 0} />
            <Gris pos={[-2, 0, 0]} />
            {beat === 3 && <Bur pos={[-2, 0, 0]} b={2.6} d={1.6} h={1.5} />}
            <Plante pos={[2.2, 0, 0]} />
            <Stein pos={[6, 0, 0]} />
            <Ring pos={[-6, 0, 0]} r={1.3} farge="#f59e0b" synlig={sansende} />
            <Ring pos={[-2, 0, 0]} r={1.3} farge="#f59e0b" synlig={sansende} />
            <Ring pos={[2.2, 0, 0]} r={1.0} farge="#94a3b8" synlig={beat >= 4} />
            <Ring pos={[6, 0, 0]} r={1.0} farge="#94a3b8" synlig={beat >= 4} />
            {beat === 2 && (
                <mesh position={[-5.2, 0.12, 0.3]}>
                    <sphereGeometry args={[0.16, 20, 14]} />
                    <meshStandardMaterial
                        color="#ef4444"
                        emissive="#dc2626"
                        emissiveIntensity={0.8}
                    />
                </mesh>
            )}
            {beat >= 5 && (
                <mesh position={[0.1, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.12, 9]} />
                    <meshBasicMaterial color="#334155" />
                </mesh>
            )}
            {beat === 0 && (
                <>
                    <Lapp pos={[-6, 2.2, 0]} tekst="Hund" />
                    <Lapp pos={[-2, 2.2, 0]} tekst="Gris" />
                    <Lapp pos={[2.2, 2.2, 0]} tekst="Plante" />
                    <Lapp pos={[6, 2.2, 0]} tekst="Stein" />
                </>
            )}
            {beat === 1 && <Lapp pos={[-4, 2.4, 0]} tekst="Hjerne og nerver" farge="#b45309" />}
            {beat === 2 && (
                <Lapp pos={[-6.3, 2.1, 0]} tekst="Piper og trekker seg unna" farge="#b91c1c" />
            )}
            {beat === 3 && <Lapp pos={[-2, 2.2, 0]} tekst="Tegn på stress" farge="#b91c1c" />}
            {beat === 4 && (
                <>
                    <Lapp pos={[2.2, 2.4, 0]} tekst="Ingen nerver" farge="#475569" />
                    <Lapp pos={[6, 1.9, 0]} tekst="Livløs" farge="#475569" />
                </>
            )}
        </>
    );
}

function Grense({ beat }: { beat: number }) {
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]}>
                <planeGeometry args={[160, 160]} />
                <meshStandardMaterial color="#9cc47a" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -5]}>
                <planeGeometry args={[2.2, 30]} />
                <meshStandardMaterial color="#d6c7a1" />
            </mesh>
            <Ku pos={[-4.2, 0, 4]} rot={0.3} />
            <Hest pos={[0, 0, 4.4]} rot={0.2} />
            <Gris pos={[4, 0, 4]} rot={2.8} />
            <Kylling pos={[-2.2, 0, -6]} rot={0.4} />
            <Fisk pos={[2.2, 0, -6]} />
            <Insekt pos={[0, 0, -16]} />
            <Ring pos={[-4.2, 0, 4]} r={1.6} farge="#16a34a" synlig={beat >= 1} />
            <Ring pos={[0, 0, 4.4]} r={1.6} farge="#16a34a" synlig={beat >= 1} />
            <Ring pos={[4, 0, 4]} r={1.4} farge="#16a34a" synlig={beat >= 1} />
            <Ring pos={[-2.2, 0, -6]} r={0.9} farge="#f59e0b" synlig={beat >= 2} />
            <Ring pos={[2.2, 0, -6]} r={1.3} farge="#f59e0b" synlig={beat >= 2} />
            <Ring pos={[0, 0, -16]} r={0.8} farge="#94a3b8" synlig={beat >= 3} />
            {beat === 1 && (
                <>
                    <Lapp pos={[-4.2, 2.6, 4]} tekst="Ku" farge="#15803d" />
                    <Lapp pos={[0, 3.2, 4.4]} tekst="Hest" farge="#15803d" />
                    <Lapp pos={[4, 2.0, 4]} tekst="Gris" farge="#15803d" />
                </>
            )}
            {beat === 2 && (
                <>
                    <Lapp pos={[-2.2, 1.5, -6]} tekst="Fugl" farge="#b45309" />
                    <Lapp pos={[2.2, 2.4, -6]} tekst="Fisk" farge="#b45309" />
                </>
            )}
            {beat === 3 && <Lapp pos={[-0.9, 1.9, -16]} tekst="Insekt?" farge="#475569" />}
        </>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const forste = useRef(true);
    const kamSe = useRef(new THREE.Vector3());

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const k = kameraFor(modus, beat, beatTid.current);
        const a = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(k.pos, a);
        kamSe.current.lerp(k.se, a);
        camera.lookAt(kamSe.current);
    });

    const kveld = modus === 'morgen' && beat === 2;
    const himmel = kveld ? '#f4c39a' : HIMMEL[modus];
    const lys = kveld ? '#ffc58a' : '#fff6e0';

    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 40, 120]} />
            <ambientLight intensity={0.6} />
            <hemisphereLight args={[himmel, '#4b5d3a', 0.55]} />
            <directionalLight position={[12, 20, 14]} intensity={1.7} color={lys} />
            {(modus === 'morgen' || modus === 'lov') && <Gardsbilde modus={modus} beat={beat} />}
            {modus === 'sanser' && <Rekke beat={beat} />}
            {modus === 'grense' && <Grense beat={beat} />}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    morgen: [
        'Morgen: hunden får frokost',
        'Hunden er syk: til dyrlegen',
        'Kveld: kjøttdeig av gris',
        'Hunden og grisen',
        'Behandlet helt ulikt',
    ],
    sanser: [
        'Hva kan de kjenne?',
        'Et sansende vesen',
        'Hunden kjenner smerte',
        'Grisen i et trangt bur',
        'Plante og stein',
        'Evnen til å føle',
    ],
    grense: ['Hvor går grensa?', 'Pattedyr', 'Fugler og fisk', 'Insekter'],
    lov: [
        'Dyrevelferdsloven, 2009',
        'Dyr har egenverdi',
        'Dyr skal behandles godt',
        'Hva loven sier',
        'Straffbart',
    ],
};

function Kort({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'morgen') {
        if (beat === 2)
            return (
                <BunnKort id="middag">
                    <Merke tittel="Kveldsmat" tekst="kjøttdeig av gris" farge="#be185d" />
                </BunnKort>
            );
        if (beat === 1)
            return (
                <BunnKort id="dyrlege">
                    <Merke
                        tittel="Hos dyrlegen"
                        tekst="familien betaler mye for å gjøre hunden frisk"
                        farge="#15803d"
                    />
                </BunnKort>
            );
        if (beat === 3)
            return (
                <BunnKort id="smart">
                    <Merke
                        tittel="Grisen"
                        tekst="minst like smart som hunden, og kjenner smerte like godt"
                        farge="#be185d"
                        bredde={480}
                    />
                </BunnKort>
            );
        if (beat === 4)
            return (
                <BunnKort id="ulikt">
                    <div className="flex gap-4">
                        <Merke tittel="Hunden" tekst="frokost og dyrlege" farge="#b45309" />
                        <Merke tittel="Grisen" tekst="middag" farge="#be185d" />
                    </div>
                </BunnKort>
            );
        return null;
    }
    if (modus === 'sanser') {
        if (beat === 1)
            return (
                <BunnKort id="sansende">
                    <Merke
                        tittel="Sansende vesen"
                        tekst="kan føle smerte, frykt og velvære"
                        farge="#b45309"
                    />
                </BunnKort>
            );
        if (beat === 5)
            return (
                <BunnKort id="tape">
                    <div className="flex gap-24">
                        <Merke
                            tittel="Kan føle"
                            tekst="har noe å tape eller vinne"
                            farge="#b45309"
                            bredde={300}
                        />
                        <Merke
                            tittel="Kan ikke føle"
                            tekst="ingen lidelse å spare"
                            farge="#475569"
                            bredde={300}
                        />
                    </div>
                </BunnKort>
            );
        return null;
    }
    if (modus === 'grense') {
        if (beat === 1)
            return (
                <BunnKort id="pattedyr">
                    <Merke tittel="Få tviler" tekst="på at de kjenner smerte" farge="#15803d" />
                </BunnKort>
            );
        if (beat === 2)
            return (
                <BunnKort id="fugl">
                    <Merke
                        tittel="Litt mindre sikre"
                        tekst="men forskningen peker mot at de føler"
                        farge="#b45309"
                    />
                </BunnKort>
            );
        if (beat === 3)
            return (
                <BunnKort id="insekt">
                    <Merke
                        tittel="Fortsatt usikre"
                        tekst="dyr som står langt fra oss i slekt"
                        farge="#475569"
                    />
                </BunnKort>
            );
        return null;
    }
    const lovKort: { t: string; s: string; f: string }[] = [
        { t: 'Ikke bare filosofi', s: 'dyreetikk står også i norsk lov', f: '#1d4ed8' },
        { t: 'Egenverdi', s: 'uavhengig av hvor nyttige dyra er for mennesker', f: '#1d4ed8' },
        { t: 'Beskyttes', s: 'mot fare for unødige påkjenninger og belastninger', f: '#1d4ed8' },
        { t: 'Forbudt: vold mot dyr', s: 'og regler for hvordan husdyr skal ha det', f: '#b91c1c' },
        { t: 'Straffbart', s: 'å plage eller mishandle et dyr', f: '#b91c1c' },
    ];
    const k = lovKort[Math.min(beat, lovKort.length - 1)];
    return (
        <BunnKort id={`lov${beat}`}>
            <Merke tittel={k.t} tekst={k.s} farge={k.f} bredde={460} />
        </BunnKort>
    );
}

export function DyreetikkGard({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'morgen';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const linjer = OVERSKRIFT[modus];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [2, 6, 18], far: 300 }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={linjer[Math.min(beat, linjer.length - 1)]} />
            <Kort modus={modus} beat={beat} />
            {modus === 'lov' && (
                <Oversiktskart
                    utsnitt={[
                        [4.5, 57.9],
                        [31.2, 71.2],
                    ]}
                    omrade={[
                        [-12, 50],
                        [40, 73],
                    ]}
                    etikett="Norge"
                    plassering="oppe-venstre"
                />
            )}
        </div>
    );
}
