import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel, Skyer } from '../../stil/Natur';
import { useBeatKamera } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { boks, slaSammen, sylinder, useSamlet, type Del } from '../../stil/former';
import { glatt, stang, tilfeldig, useBeatTid, useFigur, v, type Figurmal } from './felles3d';
import { Klump, Merke } from './felles';

/**
 * Den galliske muren: lag av stein og tømmer, ild ved foten, rambukken som slår, de tolv meter
 * lange bjelkene innover, og en blokk armert betong ved siden av.
 */

const OVERSKRIFT = [
    'Tømmer og stein, lag på lag',
    'Steinen mot ilden',
    'Treverket mot rambukken',
    'Bjelker som binder muren sammen',
    'Samme tanke i dag',
];
const LAG = 8;
const LH = 0.55;
const BREDDE = 13;

const ANGRIPER: Figurmal = {
    tunikk: '#9b2c2c',
    hjelm: true,
    hender: [
        [0.3, 1.2, 0.35],
        [-0.3, 1.2, 0.35],
    ],
};

function kamera(beat: number) {
    switch (beat) {
        case 0:
            return { pos: v(6, 3.4, 12), se: v(0, 2, 0) };
        case 1:
            return { pos: v(-4.5, 2.4, 9.5), se: v(-0.5, 1.7, 0) };
        case 2:
            return { pos: v(-8.6, 3.6, 8.4), se: v(0, 1.5, 1.6) };
        case 3:
            return { pos: v(16, 9.5, 5), se: v(2.5, 1, -5) };
        default:
            return { pos: v(13.5, 4, 14), se: v(8.3, 1.6, 0) };
    }
}

/** Ett lag i muren: tømmerlag har bjelkeender med stein mellom, steinlag er bare stein. */
function lagDeler(l: number): Del[] {
    const y = l * LH + LH / 2;
    const deler: Del[] = [];
    const tommer = l % 2 === 1;
    const skritt = 1.08;
    const n = Math.round(BREDDE / skritt);
    for (let i = 0; i < n; i++) {
        const x = -BREDDE / 2 + (i + 0.5) * skritt;
        const g = ['#b3aa9a', '#a59c8c', '#c0b7a6', '#988f80'][
            Math.floor(tilfeldig(i * 7 + l * 31) * 4)
        ];
        if (tommer) {
            deler.push(
                { g: boks(0.42, 0.42, 12), farge: '#8a5a2b', p: [x, y, -5.85] },
                { g: boks(0.3, 0.3, 0.04), farge: '#d9a866', p: [x, y, 0.17] },
                { g: boks(0.6, LH - 0.05, 0.9), farge: g, p: [x + skritt / 2, y, -0.45] }
            );
        } else {
            deler.push({
                g: boks(skritt - 0.06, LH - 0.05, 0.95),
                farge: g,
                p: [x + (l % 4 ? 0.2 : -0.1), y, -0.45],
            });
        }
    }
    return deler;
}

function Flammer({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    // Dråpeform: smal nede, bred midt på og spiss på toppen.
    const form = useMemo(
        () =>
            new THREE.LatheGeometry(
                [
                    [0.12, 0],
                    [0.28, 0.12],
                    [0.33, 0.27],
                    [0.27, 0.46],
                    [0.14, 0.7],
                    [0.05, 0.88],
                    [0, 1],
                ].map(([x, y]) => new THREE.Vector2(x, y)),
                18
            ),
        []
    );
    useBeatTid(1, playing, (t) => {
        ref.current?.children.forEach((c, i) => {
            const k = 0.85 + 0.2 * Math.sin(t * 7 + i * 1.9);
            c.scale.set(1, k * glatt(t, i * 0.05, 0.8 + i * 0.05), 1);
        });
    });
    return (
        <group ref={ref}>
            {Array.from({ length: 22 }, (_, i) => {
                const h = 0.9 + tilfeldig(i) * 1.3;
                return (
                    <group key={i} position={[-4.6 + i * 0.4, 0, 0.75 + tilfeldig(i + 9) * 0.5]}>
                        <mesh geometry={form} scale={[1, h, 1]}>
                            <meshBasicMaterial
                                color={i % 2 ? '#f97316' : '#ea580c'}
                                transparent
                                opacity={0.85}
                            />
                        </mesh>
                        <mesh geometry={form} position={[0, 0, 0.3]} scale={[0.55, h * 0.6, 0.55]}>
                            <meshBasicMaterial color="#fde047" />
                        </mesh>
                    </group>
                );
            })}
        </group>
    );
}

function Rambukk({ playing }: { playing: boolean }) {
    const stokk = useRef<THREE.Group>(null);
    const mann = useFigur(ANGRIPER);
    const ramme = useSamlet(() => [
        ...[2.1, 5.3].flatMap((z) => [
            stang([-1.1, 0, z], [0, 3, z], 0.09, '#6b4423'),
            stang([1.1, 0, z], [0, 3, z], 0.09, '#6b4423'),
        ]),
        stang([0, 3, 1.9], [0, 3, 5.5], 0.1, '#6b4423'),
    ]);
    const bukk = useSamlet(() => [
        stang([0, 0, -2.6], [0, 0, 2.6], 0.24, '#7c4f28', 0.24, 18),
        {
            g: sylinder(0.31, 0.31, 0.6, 18),
            farge: '#4b5563',
            p: [0, 0, -2.4],
            r: [Math.PI / 2, 0, 0],
        },
        stang([0, 0.2, -1.5], [0, 1.6, -1.5], 0.03, '#d6c39a'),
        stang([0, 0.2, 1.7], [0, 1.6, 1.7], 0.03, '#d6c39a'),
    ]);
    useBeatTid(2, playing, (t) => {
        // Tre slag, så blir stokken stående inntil muren.
        const k = Math.min(t, 4.5) * ((Math.PI * 2) / 1.5);
        if (stokk.current) stokk.current.position.z = 2.95 + (1 - Math.cos(k)) * 0.75;
    });
    return (
        <group>
            <Klump g={ramme} />
            <group ref={stokk} position={[0, 1.4, 2.95]}>
                <Klump g={bukk} />
            </group>
            {[2.6, 3.8, 5].flatMap((z) => [
                <Klump key={`a${z}`} g={mann} pos={[-0.75, 0, z]} yaw={Math.PI} />,
                <Klump key={`b${z}`} g={mann} pos={[0.75, 0, z]} yaw={Math.PI} />,
            ])}
        </group>
    );
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const lag = useMemo(() => Array.from({ length: LAG }, (_, l) => slaSammen(lagDeler(l))), []);
    const jord = useSamlet(() => [
        {
            g: new THREE.PlaneGeometry(260, 200),
            farge: '#8b9a58',
            p: [0, 0, -40],
            r: [-Math.PI / 2, 0, 0],
        },
        ...Array.from({ length: 26 }, (_, i) => {
            const s = 1.6 + tilfeldig(i) * 1.6;
            return {
                g: new THREE.SphereGeometry(1, 12, 9),
                farge: i % 2 ? '#5f7a42' : '#6d8448',
                p: [-60 + i * 4.8, s, -40 - tilfeldig(i + 3) * 14] as [number, number, number],
                s: [s, s * 1.3, s] as [number, number, number],
            };
        }),
    ]);
    const betong = useSamlet(() => [
        { g: boks(4, 3, 1), farge: '#aeb4ba', p: [12, 1.5, -0.5] },
        { g: boks(4, 1, 1), farge: '#c3c8cd', p: [12, 0.5, 0.5] },
        ...[0, 1, 2, 3, 4].map((i) =>
            stang([10.4 + i * 0.8, 0.9, 0.35], [10.4 + i * 0.8, 3.7, 0.35], 0.07, '#b4531f')
        ),
        ...[1.4, 2.1, 2.8].map((y) => stang([10.1, y, 0.44], [13.9, y, 0.44], 0.06, '#b4531f')),
    ]);
    const refs = useRef<(THREE.Group | null)[]>([]);
    const fyll = useRef<THREE.Mesh>(null);
    useBeatTid(beat, playing, (t) => {
        refs.current.forEach((g, l) => {
            if (!g) return;
            const k = beat === 0 ? glatt(t, l * 0.45, l * 0.45 + 0.6) : 1;
            g.position.y = (1 - k) * 2.2;
            g.scale.setScalar(k < 0.02 ? 0.0001 : 1);
        });
        if (fyll.current) {
            fyll.current.visible = beat <= 2;
            const k = beat === 0 ? Math.max(0.01, glatt(t, 0.4, LAG * 0.45 + 0.6)) : 1;
            fyll.current.scale.y = k;
            fyll.current.position.y = (LAG * LH * k) / 2;
        }
    });
    return (
        <>
            <Himmel />
            <Skyer />
            <Klump g={jord} />
            {lag.map((g, l) => (
                <group
                    key={l}
                    ref={(m) => {
                        refs.current[l] = m;
                    }}
                >
                    <Klump g={g} />
                </group>
            ))}
            {/* Jordfyllet bak muren er borte når vi skal se bjelkene. */}
            <mesh ref={fyll} position={[0, (LAG * LH) / 2, -6.4]}>
                <boxGeometry args={[BREDDE - 0.1, LAG * LH, 10.9]} />
                <meshLambertMaterial color="#7a6a45" />
            </mesh>
            {beat === 1 && <Flammer playing={playing} />}
            {beat === 2 && <Rambukk playing={playing} />}
            {beat === 0 && (
                <>
                    <Merke pos={[-5.2, 2.45, 0.9]} farge="#7c4f28">
                        Tømmer
                    </Merke>
                    <Merke pos={[-5.2, 1.3, 0.9]} farge="#57534e">
                        Stein
                    </Merke>
                </>
            )}
            {beat === 1 && (
                <Merke pos={[0.4, 3.3, 0.6]} farge="#57534e">
                    Stein brenner ikke
                </Merke>
            )}
            {beat === 2 && (
                <Merke pos={[0, 3.75, 0.6]} farge="#7c4f28">
                    Treverket holder imot
                </Merke>
            )}
            {beat === 3 && (
                <>
                    <Line
                        points={[
                            [7.1, 2.1, 0.15],
                            [7.1, 2.1, -11.85],
                        ]}
                        color="#b91c1c"
                        lineWidth={5}
                    />
                    <Line
                        points={[
                            [6.7, 2.1, 0.15],
                            [7.5, 2.1, 0.15],
                        ]}
                        color="#b91c1c"
                        lineWidth={5}
                    />
                    <Line
                        points={[
                            [6.7, 2.1, -11.85],
                            [7.5, 2.1, -11.85],
                        ]}
                        color="#b91c1c"
                        lineWidth={5}
                    />
                    <Merke pos={[8, 1.1, -5.4]} farge="#b91c1c">
                        Opptil 12 meter
                    </Merke>
                </>
            )}
            {beat === 4 && (
                <>
                    <Klump g={betong} />
                    <Merke pos={[4.4, 5.05, 0]} farge="#7c4f28">
                        Tømmer + stein
                    </Merke>
                    <Merke pos={[12, 4.4, 0]} farge="#475569">
                        Stål + betong
                    </Merke>
                </>
            )}
        </>
    );
}

export function KelterneMur({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
        </div>
    );
}
