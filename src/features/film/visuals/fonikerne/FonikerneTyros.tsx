import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Hav, Himmel, Kontaktskygge, Skyer } from '../../stil/Natur';
import { boks, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import { rolig, useBeatKamera } from '../../stil/kamera';
import { Duver, Flagg, Royk, Skum } from '../../stil/Liv';
import { Handelsskip, Merke } from './deler';
import { husDeler, damp, v } from './felles';

/**
 * Øybyen Tyros. To moduser:
 * - klippe: byen på klippen, 600 meter fra land, med skip som kommer med forsyninger
 * - beleiring: Aleksander bygger seg vei ut, sju måneder, og murene faller. Ingen mennesker.
 */

type Modus = 'klippe' | 'beleiring';

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'klippe') {
        if (beat === 0) return { pos: v(-10 + rolig(t) * 0.4, 25, 43), se: v(9, 0, -1) };
        if (beat === 1) return { pos: v(-13, 4.2, 23), se: v(0, 3.6, 0) };
        return { pos: v(-25, 13, 30), se: v(4, 1.5, 1) };
    }
    if (beat === 0) return { pos: v(50, 11, 25), se: v(22, 1.5, -2) };
    if (beat === 1) return { pos: v(24, 23, 38), se: v(15, 0, -1) };
    return { pos: v(25, 12, 18), se: v(3.6, 2.8, 0) };
}

function By({ knust }: { knust: boolean }) {
    const faste = useSamlet(() => {
        const d: Del[] = [
            { g: sylinder(9.4, 11, 2.6, 11), farge: '#a18a6b', p: [0, 0.6, 0] },
            { g: sylinder(8.9, 9.6, 1, 11), farge: '#b9a17d', p: [0, 2.2, 0] },
            ...husDeler(
                (
                    [
                        [-4.6, 2.6, 2.6, 2, 2.4, 0],
                        [-1.5, 3.4, 2.6, 2.6, 2.4, 0],
                        [1.8, 3.2, 2.8, 1.9, 2.4, 0],
                        [4.6, 2.2, 2.4, 2.4, 2.4, 0],
                        [-5, -0.8, 2.6, 3, 2.6, 0],
                        [-1.8, 0, 2.8, 4, 2.6, 0],
                        [1.6, -0.2, 2.8, 3.2, 2.6, 0],
                        [4.8, -1.2, 2.4, 3.4, 2.4, 0],
                        [-3, -3.6, 3, 4, 2.6, 0],
                        [0.6, -3.8, 3, 5.4, 2.8, 0],
                        [3.8, -4.2, 2.6, 3.6, 2.4, 0],
                    ] as [number, number, number, number, number, number][]
                ).filter(([x]) => !knust || x < -2),
                2.7
            ),
        ];
        // Knuste hus: lave murrester og steinhauger der husene sto
        if (knust)
            for (let i = 0; i < 46; i++) {
                const a = i * 2.4;
                const r = 3.9 * Math.sqrt(i / 46);
                const x = 3 + Math.cos(a) * r;
                const z = Math.sin(a) * r * 1.25;
                const hoy = 0.35 + ((i * 5) % 7) * 0.17;
                d.push({
                    g: i % 3 ? new THREE.DodecahedronGeometry(0.5, 0) : boks(1.1, hoy * 2, 0.35),
                    farge: ['#a98a5e', '#c5a577', '#8b7759'][i % 3],
                    p: [x, 2.75 + (i % 3 ? 0.15 : hoy), z],
                    r: [i % 3 ? i : 0, i * 1.3, 0],
                });
            }
        // Klipper i vannkanten
        for (let i = 0; i < 15; i++) {
            const a = (i / 15) * Math.PI * 2 + 0.2;
            const s = 0.9 + ((i * 7) % 5) * 0.28;
            d.push({
                g: new THREE.DodecahedronGeometry(1, 0),
                farge: i % 2 ? '#8b7759' : '#9c8767',
                p: [Math.cos(a) * 10.9, 0.3, Math.sin(a) * 10.9],
                r: [i, i * 2, 0],
                s: [s * 1.3, s, s],
            });
        }
        return d;
    });
    // Ringmuren: 11 felt. Når byen er falt, mangler to felt ut mot veien.
    const mur = useMemo(() => {
        const lag = (falt: boolean) => {
            const d: Del[] = [];
            for (let i = 0; i < 22; i++) {
                const a = ((i + 0.5) / 22) * Math.PI * 2;
                const brudd = falt && [0, 1, 20, 21, 2].includes(i);
                const h = brudd ? 0.5 + (i % 3) * 0.35 : 2.4;
                d.push({
                    g: boks(0.7, h, 2.6),
                    farge: '#cdb68c',
                    p: [Math.cos(a) * 8.6, 2.6 + h / 2, Math.sin(a) * 8.6],
                    r: [0, -a, 0],
                });
                if (!brudd)
                    for (const k of [-0.8, 0, 0.8])
                        d.push({
                            g: boks(0.7, 0.4, 0.45),
                            farge: '#cdb68c',
                            p: [
                                Math.cos(a) * 8.6 - Math.sin(a) * k,
                                5.2,
                                Math.sin(a) * 8.6 + Math.cos(a) * k,
                            ],
                            r: [0, -a, 0],
                        });
                if (brudd)
                    for (let k = 0; k < 4; k++)
                        d.push({
                            g: boks(0.7, 0.55, 0.8),
                            farge: '#b59d73',
                            p: [
                                Math.cos(a) * (9.2 + k * 0.35),
                                2.3 - k * 0.35,
                                Math.sin(a) * (9.2 + k * 0.35) + (k % 2) * 0.6,
                            ],
                            r: [k, i, k * 2],
                        });
            }
            return d;
        };
        return { hel: lag(false), brutt: lag(true) };
    }, []);
    return (
        <>
            <mesh geometry={faste}>
                <meshLambertMaterial vertexColors flatShading />
            </mesh>
            <Mur key={knust ? 'b' : 'h'} deler={knust ? mur.brutt : mur.hel} />
        </>
    );
}

function Mur({ deler }: { deler: Del[] }) {
    const g = useSamlet(() => deler);
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

/** Fastlandet i øst, med fjell bak. `leir` viser teltene til Aleksanders hær. */
function Fastland({ leir }: { leir: boolean }) {
    const land = useSamlet(() => {
        const kule = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
        return [
            { g: boks(60, 1.4, 150), farge: '#d8c492', p: [61, 0.1, -20] },
            { g: boks(50, 1.4, 150), farge: '#a3ad72', p: [68, 0.3, -20] },
            { g: kule, farge: '#7f8f62', p: [84, 0, -50], s: [26, 17, 36] },
            { g: kule, farge: '#8d9a6b', p: [92, 0, 8], s: [28, 20, 32] },
            { g: kule, farge: '#76885c', p: [70, 0, -84], s: [30, 18, 30] },
        ] as Del[];
    });
    const telt = useSamlet(() => {
        const d: Del[] = [];
        for (let i = 0; i < 18; i++)
            d.push({
                g: kjegle(1.5, 2.1, 20),
                farge: i % 3 ? '#efe3c6' : '#c9694a',
                p: [36 + (i % 6) * 3.7, 2, -9 + Math.floor(i / 6) * 5 + (i % 2) * 1.2],
            });
        return d;
    });
    return (
        <>
            <mesh geometry={land}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {leir && (
                <mesh geometry={telt}>
                    <meshLambertMaterial vertexColors />
                </mesh>
            )}
        </>
    );
}

/** Veien av stein og jord ut til øya. Vokser fra land (x = 31) mot murene (x = 10). */
function Vei({ ferdig }: { ferdig: number }) {
    const ref = useRef<THREE.Group>(null);
    const g = useSamlet(() => {
        const d: Del[] = [{ g: boks(22, 1.5, 3.6), farge: '#b7a37e', p: [-11, 0.4, 0] }];
        for (let i = 0; i < 26; i++)
            d.push({
                g: new THREE.DodecahedronGeometry(0.75, 0),
                farge: i % 3 ? '#8b7759' : '#9c8767',
                p: [-(i % 13) * 1.7 - 0.5, 0.25, i < 13 ? 2 : -2],
                r: [i, i, 0],
            });
        return d;
    });
    useFrame((_, raa) => {
        const s = ref.current;
        if (!s) return;
        s.scale.x = damp(s.scale.x, Math.max(0.02, ferdig), 0.9, Math.min(raa, 0.05));
        s.visible = s.scale.x > 0.04;
    });
    return (
        <group ref={ref} position={[32, 0, 0]} scale={[0.02, 1, 1]}>
            <mesh geometry={g}>
                <meshLambertMaterial vertexColors />
            </mesh>
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, (b, t) => kameraFor(modus, b, t));
    const krig = modus === 'beleiring';
    const falt = krig && beat >= 2;
    return (
        <>
            <Himmel type={falt ? 'kveld' : 'ettermiddag'} />
            <Skyer />
            <Hav playing={playing} type={falt ? 'kveld' : 'ettermiddag'} />
            <Kontaktskygge pos={[0, 0.05, 0]} bredde={34} dybde={34} styrke={0.55} />
            <Skum playing={playing} pos={[0, 0.07, 0]} bredde={29} dybde={29} />
            <By key={falt ? 'falt' : 'hel'} knust={falt} />
            <Fastland leir={krig} />
            {krig && (
                <>
                    <Vei ferdig={beat >= 1 ? 1 : 0} />
                    <Flagg playing={playing} pos={[34, 6, 5.5]} bredde={2.6} hoyde={1.4} />
                    <mesh position={[34, 3.4, 5.5]}>
                        <cylinderGeometry args={[0.08, 0.1, 6.4, 8]} />
                        <meshLambertMaterial color="#4d3420" />
                    </mesh>

                    {falt &&
                        (
                            [
                                [4, 4, 0],
                                [1, 4.5, 2.5],
                                [5.5, 3.6, -3],
                                [-2, 5, -2],
                            ] as const
                        ).map((p, i) => (
                            <group key={i} position={[p[0], p[1], p[2]]} scale={1.8}>
                                <Royk playing={playing} pos={[0, 0, 0]} />
                            </group>
                        ))}
                </>
            )}
            {!krig && beat === 0 && (
                <>
                    <Line
                        points={[
                            [11.6, 1.6, 7],
                            [30.6, 1.6, 7],
                        ]}
                        color="#ffffff"
                        lineWidth={5}
                    />
                    {[11.6, 30.6].map((x) => (
                        <Line
                            key={x}
                            points={[
                                [x, 1.6, 5.9],
                                [x, 1.6, 8.1],
                            ]}
                            color="#ffffff"
                            lineWidth={5}
                        />
                    ))}
                    <Merke pos={[21, 1.6, 10.6]} tekst="ca. 600 meter" />
                    <Merke pos={[0, 11.4, 0]} tekst="Tyros" />
                    <Merke pos={[41, 3.6, 0]} tekst="Fastlandet" />
                </>
            )}
            {!krig && beat === 1 && (
                <Merke pos={[-1.5, 0.7, 11.6]} tekst="Navnet: fra et ord for klippe" />
            )}
            {!krig && beat >= 2 && (
                <>
                    {(
                        [
                            [-14, 0, 13, 0.5],
                            [-17, 0, -9, 0.1],
                        ] as const
                    ).map(([x, y, z, r], i) => (
                        <group key={i} position={[x, y, z]} rotation={[0, r, 0]} scale={0.62}>
                            <Duver playing={playing} fase={i * 2}>
                                <Handelsskip last />
                            </Duver>
                        </group>
                    ))}
                    <Merke pos={[-14, 6.9, 13]} tekst="Lett å forsyne med skip" />
                    <Merke pos={[27, 3, 5]} tekst="Vanskelig å angripe fra land" />
                </>
            )}
            {krig && beat === 0 && <Merke pos={[36, 6.8, -9]} tekst="Aleksanders hær" />}
            {krig && beat === 0 && <Merke pos={[4, 10.4, 0]} tekst="Tyros" />}
            {krig && beat === 1 && <Merke pos={[21, 0.5, 9]} tekst="Veien ut til øya" />}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    klippe: ['En by på en øy', 'Byen på klippen', 'Styrken til Tyros'],
    beleiring: ['332 fvt: Aleksander kommer', 'En vei ut til øya', 'Beleiret i sju måneder'],
};

export function FonikerneTyros({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'klippe';
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, position: [-10, 25, 43] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[modus][Math.min(beat, 2)]} />
        </div>
    );
}
