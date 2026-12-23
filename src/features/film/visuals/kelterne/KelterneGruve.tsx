import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel, Skyer } from '../../stil/Natur';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { boks, sylinder, useSamlet, type Del } from '../../stil/former';
import {
    figurDeler,
    hestDeler,
    stang,
    tilfeldig,
    useBeatTid,
    useFigur,
    v,
    type Figurmal,
    type P3,
} from './felles3d';
import { Brikke, Klump, Merke } from './felles';

/**
 * Saltgruva: et fjell skåret opp så vi ser gangene, en gruvearbeider som hakker, mat med og
 * uten salt, og høvdingen ved saltlageret.
 */

const OVERSKRIFT = [
    'Rikdommen lå inne i fjellet',
    'De hakket ut salt',
    'En vinter uten kjøleskap',
    'Salt ga makt',
];

const ARBEIDER: Figurmal = {
    tunikk: '#a8763e',
    har: '#6b4423',
    hender: [
        [0.16, 1.24, 0.42],
        [-0.16, 1.1, 0.4],
    ],
};
const BAERER: Figurmal = {
    tunikk: '#5d7285',
    har: '#8a5a2b',
    hender: [
        [0.24, 1.2, 0.3],
        [-0.24, 1.2, 0.3],
    ],
    ekstra: [{ g: boks(0.5, 0.36, 0.34), farge: '#f8fafc', p: [0, 1.24, 0.42] }],
};
const HOVDING: Figurmal = {
    tunikk: '#7a2e3a',
    kappe: '#2f5d50',
    har: '#c98a3a',
    skjegg: true,
    hender: [
        [0.42, 0.95, 0.12],
        [-0.36, 1.2, 0.3],
    ],
    ekstra: [
        {
            g: new THREE.TorusGeometry(0.13, 0.025, 10, 28),
            farge: '#d4a017',
            p: [0, 1.43, 0.03],
            r: [Math.PI / 2, 0, 0],
        },
    ],
};

function kamera(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(-3 + rolig(t) * 0.15, 7.5, 27), se: v(-1, 4.6, 0) };
        case 1:
            return { pos: v(-0.4, 2.7, 11), se: v(0.7, 1.5, 1.5) };
        case 2:
            return { pos: v(-13.5, 2.5, 9.4), se: v(-13.5, 1.05, 4) };
        default:
            return { pos: v(-20.5, 2.6, 11.4), se: v(-20.5, 1.4, 4) };
    }
}

/** Fjellet: en profil med hull til gangene, trukket ut i dybden. */
function fjellGeometri() {
    const s = new THREE.Shape();
    const topp: [number, number][] = [
        [-9, 0],
        [-8, 2.6],
        [-6.4, 4.2],
        [-5, 6.6],
        [-3.2, 8.4],
        [-1.4, 11.4],
        [0.4, 10.2],
        [2.4, 12.6],
        [4.4, 9.6],
        [6.4, 8.2],
        [8.6, 5],
        [11, 2.8],
        [13, 0],
    ];
    s.moveTo(topp[0][0], topp[0][1]);
    topp.slice(1).forEach(([x, y]) => s.lineTo(x, y));
    s.closePath();
    const hull = (pkt: [number, number][]) => {
        const h = new THREE.Path();
        h.moveTo(pkt[0][0], pkt[0][1]);
        pkt.slice(1).forEach(([x, y]) => h.lineTo(x, y));
        h.closePath();
        s.holes.push(h);
    };
    hull([
        [-6, 0.3],
        [6.6, 0.3],
        [6.9, 1.5],
        [6.2, 3],
        [2, 3.2],
        [-2, 2.8],
        [-6.2, 2.9],
        [-6.6, 1.4],
    ]);
    hull([
        [-2.6, 4.4],
        [4.6, 4.4],
        [4.9, 5.6],
        [4, 6.9],
        [0, 7],
        [-2.4, 6.6],
    ]);
    return new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false });
}

function utenfor(): Del[] {
    const deler: Del[] = [
        {
            g: new THREE.PlaneGeometry(260, 160),
            farge: '#8fa364',
            p: [0, 0, -20],
            r: [-Math.PI / 2, 0, 0],
        },
    ];
    // Alpene i bakgrunnen: grå fjell med snøtopper.
    [
        [-46, 26, 17],
        [-30, 20, 13],
        [28, 22, 15],
        [44, 28, 19],
        [62, 20, 14],
    ].forEach(([x, h, r], i) => {
        deler.push(
            {
                g: new THREE.ConeGeometry(r, h, 9),
                farge: '#7c8794',
                p: [x, h / 2, -52 - i * 3],
                r: [0, i, 0],
            },
            {
                g: new THREE.ConeGeometry(r * 0.36, h * 0.36, 9),
                farge: '#f8fafc',
                p: [x, h * 0.825, -52 - i * 3],
                r: [0, i, 0],
            }
        );
    });
    // Årer og klumper av salt på bakveggen i gangene.
    deler.push(
        { g: boks(14, 3.2, 0.3), farge: '#9b8f84', p: [0.2, 1.7, 0.1] },
        { g: boks(8.4, 3, 0.3), farge: '#9b8f84', p: [1, 5.7, 0.1] }
    );
    for (let i = 0; i < 46; i++) {
        const ovre = i % 3 === 0;
        const x = ovre ? -2 + tilfeldig(i) * 6.4 : -5.6 + tilfeldig(i) * 12;
        const y = ovre ? 4.8 + tilfeldig(i + 7) * 1.6 : 0.6 + tilfeldig(i + 7) * 2;
        const st = 0.25 + tilfeldig(i + 13) * 0.45;
        deler.push({
            g: new THREE.IcosahedronGeometry(st, 0),
            farge: i % 4 ? '#f4f7fb' : '#dbe7f3',
            p: [x, y, 0.35],
            r: [i, i * 2, 0],
            s: [1.4, 1, 0.6],
        });
    }
    // Saltblokken arbeideren hakker på, og biter på gulvet.
    deler.push(
        {
            g: new THREE.IcosahedronGeometry(1, 0),
            farge: '#eef3f9',
            p: [4.1, 1, 1.9],
            s: [1, 1.05, 1],
        },
        {
            g: new THREE.IcosahedronGeometry(0.75, 0),
            farge: '#ffffff',
            p: [4.7, 0.8, 2.6],
            r: [1, 0.4, 0],
        },
        {
            g: new THREE.IcosahedronGeometry(0.6, 0),
            farge: '#dbe7f3',
            p: [3.9, 1.95, 1.6],
            r: [0.3, 1, 0],
        }
    );
    for (let i = 0; i < 9; i++)
        deler.push({
            g: new THREE.IcosahedronGeometry(0.16 + tilfeldig(i) * 0.12, 0),
            farge: '#ffffff',
            p: [2.3 + tilfeldig(i + 2) * 1.3, 0.42, 2.7 + tilfeldig(i + 5) * 1.3],
        });
    // Lageret til høvdingen: sekker med salt.
    for (let i = 0; i < 10; i++) {
        const rad = i < 5 ? 0 : i < 8 ? 1 : 2;
        const nr = i - [0, 5, 8][rad];
        deler.push(
            {
                g: sylinder(0.34, 0.41, 0.58, 18),
                farge: rad % 2 ? '#c9b283' : '#d8c49a',
                p: [-23.6 + nr * 0.9 + rad * 0.45, 0.29 + rad * 0.66, 3.6],
            },
            {
                g: new THREE.TorusGeometry(0.34, 0.05, 10, 24),
                farge: '#b59c68',
                p: [-23.6 + nr * 0.9 + rad * 0.45, 0.58 + rad * 0.66, 3.6],
                r: [Math.PI / 2, 0, 0],
            },
            {
                g: new THREE.SphereGeometry(0.31, 20, 14),
                farge: '#ffffff',
                p: [-23.6 + nr * 0.9 + rad * 0.45, 0.56 + rad * 0.66, 3.6],
                s: [1, 0.55, 1],
            }
        );
    }
    return deler;
}

/** Bordet med de to fatene. */
function bord(): Del[] {
    return [
        { g: boks(5.4, 0.12, 1.5), farge: '#8a5a2b', p: [-13.5, 0.95, 4] },
        ...[-15.9, -11.1].flatMap((x) =>
            [3.5, 4.5].map((z) => ({
                g: boks(0.14, 0.92, 0.14),
                farge: '#6b4423',
                p: [x, 0.46, z] as P3,
            }))
        ),
    ];
}

/** En fisk og et kjøttstykke på et fat. */
function matDeler(rotten: boolean): Del[] {
    const fisk = rotten ? '#8a9a5a' : '#9fb6c6';
    const kjott = rotten ? '#6b6a3a' : '#c0504a';
    return [
        { g: sylinder(1, 0.85, 0.1, 28), farge: '#c9a877', p: [0, 0.05, 0], s: [1, 1, 0.62] },
        {
            g: new THREE.SphereGeometry(0.3, 24, 16),
            farge: fisk,
            p: [-0.28, 0.24, 0.12],
            s: [1.7, 0.5, 0.65],
        },
        {
            g: new THREE.ConeGeometry(0.2, 0.3, 3),
            farge: fisk,
            p: [-0.86, 0.24, 0.12],
            r: [0, 0, -Math.PI / 2],
            s: [1, 1, 0.3],
        },
        { g: new THREE.SphereGeometry(0.03, 12, 8), farge: '#111827', p: [0.08, 0.3, 0.27] },
        {
            g: new THREE.SphereGeometry(0.3, 24, 16),
            farge: kjott,
            p: [0.42, 0.28, -0.14],
            s: [1.15, 0.75, 0.85],
        },
        stang([0.6, 0.34, -0.14], [0.95, 0.46, -0.14], 0.05, '#f3ead8'),
    ];
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const fjell = useMemo(() => fjellGeometri(), []);
    const ute = useSamlet(utenfor);
    const bordG = useSamlet(bord);
    const arbeider = useFigur(ARBEIDER);
    const baerer = useFigur(BAERER);
    const hovding = useFigur(HOVDING);
    const hest = useSamlet(() => [
        ...hestDeler('#7a4a28'),
        { g: boks(0.42, 0.55, 0.75), farge: '#d8c49a', p: [0.52, 1.25, 0] },
        { g: boks(0.42, 0.55, 0.75), farge: '#d8c49a', p: [-0.52, 1.25, 0] },
    ]);
    const hakke = useSamlet(() => [
        stang([0, -0.1, 0], [0, 0.95, 0], 0.03, '#8a5a2b'),
        stang([0, 0.86, -0.3], [0, 0.92, 0.34], 0.04, '#4b5563', 0.015),
    ]);
    const fersk = useSamlet(() => [
        ...matDeler(false),
        ...Array.from({ length: 40 }, (_, i) => ({
            g: new THREE.IcosahedronGeometry(0.05, 0),
            farge: '#ffffff',
            p: [
                -0.75 + tilfeldig(i) * 1.5,
                0.2 + tilfeldig(i + 3) * 0.32,
                -0.3 + tilfeldig(i + 8) * 0.66,
            ] as P3,
        })),
    ]);
    const ratten = useSamlet(() => matDeler(true));
    const smaa = useSamlet(() => figurDeler({ tunikk: '#8f7a3a', har: '#4a2f1b' }));
    const hakkeRef = useRef<THREE.Group>(null);
    const fluer = useRef<THREE.Group>(null);
    useBeatTid(beat, playing, (t) => {
        // Fire hakk, så står hakka mot saltet.
        const k = Math.min(t, 4);
        if (hakkeRef.current) hakkeRef.current.rotation.x = 0.55 + Math.cos(k * Math.PI * 2) * 0.55;
        fluer.current?.children.forEach((f, i) => {
            const a = t * (1.4 + i * 0.2) + i * 1.3;
            f.position.set(Math.cos(a) * 0.7, 0.75 + Math.sin(a * 1.7) * 0.16, Math.sin(a) * 0.35);
        });
    });
    return (
        <>
            <Himmel />
            <Skyer />
            <Klump g={ute} />
            <mesh geometry={fjell} position={[0, 0, 0.2]}>
                <meshLambertMaterial color="#8b8078" flatShading />
            </mesh>
            <pointLight position={[0.5, 1.9, 4.4]} intensity={7} distance={8} color="#ffd9a0" />
            <group position={[2.5, 0.3, 2.4]} rotation={[0, Math.PI / 2, 0]}>
                <Klump g={arbeider} />
                <group ref={hakkeRef} position={[0, 1.15, 0.42]}>
                    <Klump g={hakke} />
                </group>
            </group>
            <Klump g={baerer} pos={[-1.1, 0.3, 2.4]} yaw={-Math.PI / 2} />
            {beat === 1 && <Klump g={hest} pos={[-3, 0.3, 3.7]} yaw={-Math.PI / 2} />}
            <Klump g={baerer} pos={[-0.6, 4.4, 2.8]} yaw={-Math.PI / 2} />
            <Klump g={arbeider} pos={[2.6, 4.4, 2.4]} yaw={Math.PI / 2} />
            {beat === 0 && <Klump g={hest} pos={[-9.6, 0, 7.4]} yaw={-Math.PI / 2} />}
            {beat === 2 && (
                <>
                    <Klump g={bordG} />
                    <Klump g={ratten} pos={[-15, 1.01, 4]} />
                    <Klump g={fersk} pos={[-12, 1.01, 4]} />
                    <group ref={fluer} position={[-15, 1, 4]}>
                        {[0, 1, 2, 3, 4].map((i) => (
                            <mesh key={i}>
                                <sphereGeometry args={[0.035, 8, 6]} />
                                <meshBasicMaterial color="#111827" />
                            </mesh>
                        ))}
                    </group>
                    <Merke pos={[-15, 0.45, 5]} farge="#4d6b1f">
                        Uten salt: råtner
                    </Merke>
                    <Merke pos={[-12, 0.45, 5]} farge="#1d4e89">
                        Med salt: kan spares
                    </Merke>
                </>
            )}
            {beat === 3 && (
                <>
                    <Klump g={hovding} pos={[-20.2, 0, 5]} yaw={0.35} />
                    <Klump g={smaa} pos={[-18.5, 0, 5.4]} yaw={-1.2} />
                    <Klump g={smaa} pos={[-17.7, 0, 4.6]} yaw={-1.3} s={0.94} />
                    <Merke pos={[-22.2, 2.75, 3.6]} farge="#1d4e89">
                        Salt
                    </Merke>
                </>
            )}
            {beat === 0 && (
                <Merke pos={[0.2, 3.7, 5.4]} farge="#1d4e89">
                    Salt
                </Merke>
            )}
            {beat === 1 && (
                <Merke pos={[3.9, 2.7, 2.6]} farge="#1d4e89">
                    Salt inne i fjellet
                </Merke>
            )}
        </>
    );
}

export function KelterneGruve({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
            {beat === 1 && <Brikke farge="#1d4e89">Solgt over hele Europa</Brikke>}
        </div>
    );
}
