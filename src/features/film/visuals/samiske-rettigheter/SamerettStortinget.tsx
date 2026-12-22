import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Banknote, Hand, Trees } from 'lucide-react';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Himmel, Kontaktskygge, Skyer } from '../../stil/Natur';
import { Royk } from '../../stil/Liv';
import { boks, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera } from '../../stil/kamera';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { flytt, person, telt, v } from './felles3d';
import { Kort } from './Kort';

/**
 * Oslo i 3D, to ganger:
 * - telt: teltet foran Stortinget, oktober 1979
 * - departement: samisk ungdom ved dørene til departementene, rundt 500 dager etter Fosen-dommen
 */

type Modus = 'telt' | 'departement';

function kameraFor(modus: Modus, beat: number, t: number) {
    const s = Math.min(t, 8);
    if (modus === 'telt') {
        if (beat === 0) return { pos: v(13 - s * 0.25, 4.6, 33), se: v(0, 5, 0) };
        if (beat === 1) return { pos: v(3.6, 2.7, 23.5), se: v(-2.4, 1.6, 12) };
        return { pos: v(-10, 10, 40), se: v(7, 6, 0) };
    }
    if (beat === 0) return { pos: v(4 - s * 0.15, 3.2, 17), se: v(0, 2.6, 0) };
    if (beat === 1) return { pos: v(0, 4.6, 36), se: v(0, 5.2, 0) };
    if (beat === 2) return { pos: v(15, 5, 27), se: v(8, 4, 0) };
    if (beat === 3) return { pos: v(6.5, 3.4, 15), se: v(4.6, 2.4, 0) };
    return { pos: v(0, 9, 46), se: v(0, 0.5, 0) };
}

/** Stortinget: den runde salen i midten og en fløy på hver side. */
function Storting() {
    const mur = useSamlet(() => {
        const gul = '#dcb878';
        const list = '#f0dcae';
        const d: Del[] = [
            { g: sylinder(7.2, 7.2, 10, 40), farge: gul, p: [0, 5, 0] },
            { g: sylinder(7.5, 7.5, 0.5, 40), farge: list, p: [0, 10.1, 0] },
            { g: sylinder(7.4, 7.4, 0.35, 40), farge: list, p: [0, 5, 0] },
            { g: kjegle(7.4, 1.8, 40), farge: '#5d6a6a', p: [0, 11.2, 0] },
            { g: boks(12, 0.7, 6), farge: '#c9b48c', p: [0, 0.35, 6.5] },
        ];
        for (const s of [-1, 1]) {
            d.push({ g: boks(11, 8.4, 8), farge: '#d2ab69', p: [s * 11.5, 4.2, -2.5] });
            d.push({ g: boks(11.4, 0.45, 8.4), farge: list, p: [s * 11.5, 8.5, -2.5] });
            d.push({ g: boks(5.4, 10, 9.4), farge: gul, p: [s * 19, 5, -2] });
            d.push({
                g: kjegle(4.3, 2, 4),
                farge: '#5d6a6a',
                p: [s * 19, 11, -2],
                r: [0, Math.PI / 4, 0],
                s: [1, 1, 1.5],
            });
        }
        return d;
    });
    const lys = useSamlet(() => {
        const d: Del[] = [];
        const bue = (b: number, h: number) => {
            const s = new THREE.Shape();
            s.moveTo(-b / 2, 0);
            s.lineTo(-b / 2, h);
            s.absarc(0, h, b / 2, Math.PI, 0, true);
            s.lineTo(b / 2, 0);
            return new THREE.ShapeGeometry(s, 10);
        };
        for (let i = -4; i <= 4; i++) {
            const a = i * 0.33;
            for (const [y, h] of [
                [1.2, 2.2],
                [6, 2.4],
            ])
                d.push({
                    g: bue(1.25, h),
                    farge: '#ffcf73',
                    p: [Math.sin(a) * 7.24, y, Math.cos(a) * 7.24],
                    r: [0, a, 0],
                });
        }
        for (const s of [-1, 1]) {
            for (const x of [8.6, 10.8, 13, 15])
                for (const y of [1.2, 5.2])
                    d.push({
                        g: bue(0.95, 1.5),
                        farge: x === 13 ? '#ffe0a0' : '#f3bf62',
                        p: [s * x, y, 1.53],
                    });
            for (const x of [17.8, 20.2])
                for (const y of [1.2, 5.6])
                    d.push({ g: bue(1, 1.8), farge: '#ffcf73', p: [s * x, y, 2.73] });
        }
        return d;
    });
    return (
        <>
            <mesh geometry={mur}>
                <meshLambertMaterial vertexColors emissive="#5b4322" emissiveIntensity={0.35} />
            </mesh>
            <mesh geometry={lys}>
                <meshBasicMaterial vertexColors side={THREE.DoubleSide} />
            </mesh>
        </>
    );
}

function Lykt({ x, z }: { x: number; z: number }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 1.7, 0]}>
                <cylinderGeometry args={[0.06, 0.1, 3.4, 8]} />
                <meshLambertMaterial color="#2c2f36" />
            </mesh>
            <mesh position={[0, 3.6, 0]}>
                <sphereGeometry args={[0.3, 16, 12]} />
                <meshBasicMaterial color="#ffe2a6" />
            </mesh>
        </group>
    );
}

const TELT: [number, number, number] = [-3.6, 0, 12];

function Teltplass({ playing, beat }: { playing: boolean; beat: number }) {
    const teltet = useSamlet(() => telt());
    const folk = useSamlet(() => [
        ...flytt(person({ kofte: true, sitter: true }), [0.5, 0, 14.6], -0.5),
        ...flytt(person({ kofte: true, sitter: true, lue: '#23407c' }), [1.9, 0, 14.2], -0.9),
        ...flytt(person({ farge: '#5a4632', sitter: true, lue: '#4a5a6a' }), [-7.6, 0, 14.2], 0.7),
        ...flytt(person({ kofte: true }), [2.9, 0, 12.4], -0.9),
        ...flytt(person({ farge: '#4c5f52', lue: '#7a3a2a' }), [-8.2, 0, 11.6], 0.9),
    ]);
    // Tomme tallerkener foran dem som sultestreiker.
    const tallerkener = useSamlet(() =>
        [
            [0.15, 15.9],
            [1.1, 15.5],
            [-6.9, 15.3],
        ].flatMap(([x, z]): Del[] => [
            { g: sylinder(0.3, 0.2, 0.07, 24), farge: '#f8f5ec', p: [x, 0.09, z] },
            { g: sylinder(0.19, 0.19, 0.02, 24), farge: '#cfc9ba', p: [x, 0.13, z] },
        ])
    );
    return (
        <>
            <group position={TELT} rotation={[0, 0.25, 0]}>
                <mesh geometry={teltet}>
                    <meshLambertMaterial
                        vertexColors
                        side={THREE.DoubleSide}
                        emissive="#6b4a26"
                        emissiveIntensity={0.4}
                    />
                </mesh>
                <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[2.7, 28]} />
                    <meshBasicMaterial color="#a8622a" />
                </mesh>
                <pointLight position={[0, 1.4, 1]} color="#ffab52" intensity={22} distance={12} />
            </group>
            <Royk playing={playing} pos={[-3.6, 5.2, 12]} />
            <mesh geometry={folk}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {beat >= 1 && (
                <mesh geometry={tallerkener}>
                    <meshLambertMaterial vertexColors emissive="#777166" emissiveIntensity={0.4} />
                </mesh>
            )}
            <Kontaktskygge pos={[-3.6, 0.03, 12]} bredde={9} dybde={7} />
        </>
    );
}

/** Talerstol med mikrofoner, når staten beklager. Statens egen plass er ikke navngitt. */
function Talerstol() {
    const g = useSamlet(() => [
        { g: boks(1.1, 1.25, 0.7), farge: '#8a5a34', p: [5.6, 0.63, 5.2] },
        { g: boks(1.35, 0.12, 0.95), farge: '#b98451', p: [5.6, 1.3, 5.2], r: [0.15, 0, 0] },
        { g: boks(0.75, 0.5, 0.04), farge: '#e9eef2', p: [5.6, 0.8, 5.57] },
        ...[-0.3, 0, 0.3].flatMap((x): Del[] => [
            { g: sylinder(0.025, 0.025, 0.5, 8), farge: '#1e293b', p: [5.6 + x, 1.6, 5.35] },
            { g: sylinder(0.07, 0.07, 0.18, 12), farge: '#1e293b', p: [5.6 + x, 1.9, 5.35] },
        ]),
        ...flytt(person({ farge: '#27303f', lue: '#5d4630' }), [5.6, 0.25, 4.4], 0, 1.1),
    ]);
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors emissive="#3a3a3a" emissiveIntensity={0.4} />
        </mesh>
    );
}

/** Ett departement: en kontorblokk med dobbel dør og trapp. */
const BLOKKER = [
    { x: 0, b: 13, h: 12, farge: '#9fa9b5' },
    { x: -17, b: 13, h: 9.5, farge: '#b9a78f' },
    { x: 17, b: 13, h: 10.5, farge: '#a99a94' },
];

function Departementer({ beat }: { beat: number }) {
    const hus = useSamlet(() =>
        BLOKKER.flatMap(({ x, b, h, farge }): Del[] => [
            { g: boks(b, h, 9), farge, p: [x, h / 2, -4.5] },
            { g: boks(b + 0.4, 0.4, 9.4), farge: '#e9eef2', p: [x, h + 0.2, -4.5] },
            { g: boks(5.4, 0.35, 2.4), farge: '#6b7480', p: [x, 3.6, 1.1] },
            { g: boks(5, 0.25, 2.2), farge: '#d5dbe0', p: [x, 0.12, 1.1] },
        ])
    );
    const glass = useSamlet(() => {
        const d: Del[] = [];
        for (const { x, b, h } of BLOKKER) {
            for (let y = 5; y < h - 1; y += 2.3)
                for (let i = 0; i < 6; i++)
                    d.push({
                        g: boks(1.3, 1.35, 0.06),
                        farge: (i * 3 + Math.round(y)) % 4 === 0 ? '#ffd98e' : '#48657d',
                        p: [x - b / 2 + 1.5 + i * 2, y, 0.03],
                    });
            for (const s of [-1, 1]) {
                d.push({
                    g: boks(1.45, 2.9, 0.08),
                    farge: '#2f5168',
                    p: [x + s * 0.78, 1.75, 0.05],
                });
                d.push({
                    g: boks(0.07, 0.9, 0.14),
                    farge: '#f0f4f7',
                    p: [x + s * 0.18, 1.6, 0.14],
                });
                d.push({ g: boks(2, 2.2, 0.06), farge: '#48657d', p: [x + s * 4.2, 1.9, 0.03] });
            }
        }
        return d;
    });
    const gruppe = (x0: number, f: number) => [
        ...flytt(person({ kofte: true, sitter: true }), [x0 - 1.9, 0.25, 1.5], 0.15),
        ...flytt(
            person({ farge: '#6d3f5b', sitter: true, lue: '#d8a531' }),
            [x0 - 0.65, 0.25, 1.7],
            0
        ),
        ...flytt(
            person({ kofte: true, sitter: true, lue: '#23407c' }),
            [x0 + 0.6, 0.25, 1.6],
            -0.1
        ),
        ...flytt(
            person({ farge: '#37605a', sitter: true, lue: '#e9e2d0' }),
            [x0 + 1.85, 0.25, 1.5],
            -0.2
        ),
        ...flytt(person({ kofte: true }), [x0 - 2.9 * f, 0, 2.9], 0.2),
        ...flytt(person({ farge: '#40506e' }), [x0 + 3 * f, 0, 2.7], -0.3),
    ];
    const forst = useSamlet(() => gruppe(0, 1));
    const flere = useSamlet(() => [...gruppe(-17, 1.05), ...gruppe(17, 0.95)]);
    return (
        <>
            <mesh geometry={hus}>
                <meshLambertMaterial vertexColors />
            </mesh>
            <mesh geometry={glass}>
                <meshBasicMaterial vertexColors />
            </mesh>
            {beat === 3 && <Talerstol />}
            {/* Artikkelen sier ikke hvor staten beklaget, så demonstrantene er ikke med der. */}
            {beat < 3 && (
                <mesh geometry={forst}>
                    <meshLambertMaterial vertexColors emissive="#3a3a3a" emissiveIntensity={0.4} />
                </mesh>
            )}
            {beat >= 1 && beat < 3 && (
                <mesh geometry={flere}>
                    <meshLambertMaterial vertexColors />
                </mesh>
            )}
        </>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, (b, t) => kameraFor(modus, b, t));
    const kveld = modus === 'telt';
    return (
        <>
            <Himmel type={kveld ? 'kveld' : 'ettermiddag'} />
            <Skyer />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 240]} />
                <meshLambertMaterial
                    color={kveld ? '#8d8576' : '#eef3f6'}
                    emissive={kveld ? '#000000' : '#6f8294'}
                    emissiveIntensity={0.5}
                />
            </mesh>
            {kveld ? (
                <>
                    {/* Plenen foran Stortinget */}
                    <mesh position={[0, 0.02, 16]} rotation={[-Math.PI / 2, 0, 0]}>
                        <planeGeometry args={[34, 12]} />
                        <meshLambertMaterial color="#6f8450" />
                    </mesh>
                    <Storting />
                    {[-16, -9, 9, 16].map((x) => (
                        <Lykt key={x} x={x} z={9.2} />
                    ))}
                    <Teltplass playing={playing} beat={beat} />
                </>
            ) : (
                <Departementer beat={beat} />
            )}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    telt: ['Foran Stortinget, oktober 1979', 'Aktivistene ved teltet', 'Kravet: Stans utbyggingen'],
    departement: [
        'Olje- og energidepartementet',
        'Flere departementer blir blokkert',
        'To aksjoner i Oslo',
        'Staten beklager',
        'Avtaler med begge distriktene',
    ],
};

/** Omtrentlig utsnitt for Finnmark på oversiktskartet. */
const FINNMARK: [[number, number], [number, number]] = [
    [21.5, 68.6],
    [31, 71.2],
];
const NORGE: [[number, number], [number, number]] = [
    [3, 57],
    [32, 72],
];

export function SamerettStortinget({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'telt';
    const start = useMemo(
        () => kameraFor(modus, beat, 0).pos.toArray(),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
    );
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, position: start }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[modus][Math.min(beat, OVERSKRIFT[modus].length - 1)]} />
            {modus === 'telt' ? <TeltInfo beat={beat} /> : <DepInfo beat={beat} />}
        </div>
    );
}

function TeltInfo({ beat }: { beat: number }) {
    if (beat === 1)
        return (
            <Kort key="s" side="hoyre" kant="#c62828" under="De slutter å spise">
                Sultestreik
            </Kort>
        );
    if (beat >= 2)
        return (
            <Oversiktskart
                key="k"
                utsnitt={FINNMARK}
                omrade={NORGE}
                plassering="nede-hoyre"
                etikett="Finnmark"
                stor
            />
        );
    return null;
}

function DepInfo({ beat }: { beat: number }) {
    if (beat === 0)
        return (
            <Kort key="d0" kant="#c62828" under="rundt 500 dager etter dommen">
                Samisk ungdom ved inngangen
            </Kort>
        );
    if (beat === 2)
        return (
            <motion.div
                key="d2"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="absolute rounded-xl shadow-2xl"
                style={{ left: '4%', top: '25%', width: '46%', background: '#fdf6e3', padding: 12 }}
            >
                <img
                    src="/images/norge-i-moderne-tid/samiske-rettigheter-01.webp"
                    alt=""
                    className="w-full rounded-lg"
                />
                <div className="pt-2 text-center text-2xl font-bold text-slate-900">
                    Illustrasjon: teltet i 1979
                </div>
            </motion.div>
        );
    if (beat === 3)
        return (
            <Kort key="d3" under="at det hadde tatt så lang tid">
                Staten beklaget
            </Kort>
        );
    if (beat === 4)
        return (
            <div
                key="d4"
                className="absolute inset-x-0 flex justify-center"
                style={{ bottom: '7%', gap: 22 }}
            >
                {[
                    ['Erstatning', 'til reineierne', Banknote] as const,
                    ['Nytt beite', 'til reinen', Trees] as const,
                    ['Rett til å si nei', 'når konsesjonen skal fornyes', Hand] as const,
                ].map(([a, b, Ikon], i) => (
                    <motion.div
                        key={a}
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 + i * 0.7, duration: 0.5 }}
                        className="rounded-2xl shadow-xl text-center"
                        style={{
                            background: '#ffffff',
                            borderTop: '9px solid #0f766e',
                            padding: '14px 20px',
                            width: 280,
                        }}
                    >
                        <Ikon size={52} color="#0f766e" className="mx-auto" />
                        <div className="text-3xl font-black text-slate-900">{a}</div>
                        <div className="text-xl font-semibold text-slate-700">{b}</div>
                    </motion.div>
                ))}
            </div>
        );
    return null;
}
