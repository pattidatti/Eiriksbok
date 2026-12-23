import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Hav, Himmel, Kontaktskygge, Skyer } from '../../stil/Natur';
import { Duver, Maker, Skum } from '../../stil/Liv';
import { rolig, useBeatKamera } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { boks, slaSammen, sylinder, useSamlet, type Del } from '../../stil/former';
import { glatt, stang, tilfeldig, treDeler, useBeatTid, v, type P3 } from './felles3d';
import { Klump, Merke } from './felles';

/**
 * Tråleren på Nordsjøen: trålen opp av vannet, mammuttanna på dekk, og til slutt landet som
 * lå under båten. I siste beat blir havet gjennomsiktig og skogen på bunnen synes.
 */

const OVERSKRIFT = [
    'Ute på Nordsjøen',
    'Trålen kommer opp',
    'Noe som ikke hører hjemme her',
    'Tannen til en mammut',
    'Her var det en gang tørt land',
];
const DEKK = 1.35;
const BUNN = -15;

function kamera(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(-21 + rolig(t) * 0.5, 7, 23), se: v(0, 2.5, 0) };
        case 1:
            return { pos: v(-15, 6, 12), se: v(-7, 2.2, 0) };
        case 2:
            return { pos: v(-3.7, 3.7, 3.7), se: v(-2.8, 1.5, 0.35) };
        case 3:
            return { pos: v(-2.85, 2.5, 1.75), se: v(-2.72, 1.62, 0.5) };
        default:
            return { pos: v(-20, 5.5, 34), se: v(0, -5.5, -4) };
    }
}

function skrogForm() {
    const s = new THREE.Shape();
    s.moveTo(-7, 1.4);
    s.lineTo(5, 1.4);
    s.lineTo(8.6, 3);
    s.quadraticCurveTo(7.4, -0.2, 5.6, -1);
    s.lineTo(-6.6, -1);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 4.6, bevelEnabled: false });
    g.translate(0, 0, -2.3);
    return g;
}

function batDeler(): Del[] {
    const d: Del[] = [
        { g: skrogForm(), farge: '#1f5f86' },
        { g: boks(11.9, 0.06, 4.3), farge: '#b98a58', p: [-1, DEKK + 0.07, 0] },
        { g: boks(3.4, 2.4, 3.2), farge: '#f3efe4', p: [3, 2.6, 0] },
        { g: boks(2.6, 1.6, 2.8), farge: '#f3efe4', p: [3.2, 4.6, 0] },
        { g: boks(2.66, 0.7, 2.86), farge: '#26394a', p: [3.2, 4.8, 0] },
        { g: boks(3, 0.18, 3.2), farge: '#c8452f', p: [3.2, 5.45, 0] },
        { g: sylinder(0.07, 0.1, 4, 8), farge: '#e5e0d2', p: [3.4, 7.4, 0] },
        { g: sylinder(0.35, 0.4, 1.4, 12), farge: '#c8452f', p: [4.2, 6, 0.8] },
        // Portalen akter, som trålen henger i.
        stang([-6.6, 1.4, 1.9], [-6.9, 6.2, 1.5], 0.16, '#d8a02f'),
        stang([-6.6, 1.4, -1.9], [-6.9, 6.2, -1.5], 0.16, '#d8a02f'),
        stang([-6.9, 6.2, 1.7], [-6.9, 6.2, -1.7], 0.18, '#d8a02f'),
        stang([-6.9, 6.1, 0], [1.4, 5, 0], 0.05, '#4b5563'),
        { g: boks(1, 0.7, 1), farge: '#4c7a8c', p: [0.2, DEKK + 0.4, 1.4] },
        { g: boks(1, 0.7, 1), farge: '#4c7a8c', p: [0.2, DEKK + 0.4, -1.4] },
    ];
    for (const z of [2.24, -2.24]) {
        d.push(stang([-6.4, 2.35, z], [1.2, 2.35, z], 0.05, '#e5e0d2'));
        for (let x = -6.4; x <= 1.2; x += 1.27)
            d.push(stang([x, 1.3, z], [x, 2.35, z], 0.045, '#e5e0d2'));
        d.push({ g: boks(12, 0.25, 0.05), farge: '#f3efe4', p: [-1, 1.1, z * 1.03] });
    }
    return d;
}

const fisk = (p: P3, r: P3, s: number): Del[] => [
    {
        g: new THREE.SphereGeometry(1, 14, 10),
        farge: '#b9c6cf',
        p,
        r,
        s: [0.42 * s, 0.13 * s, 0.09 * s],
    },
    {
        g: new THREE.ConeGeometry(0.13 * s, 0.22 * s, 6),
        farge: '#8b9aa6',
        p: [p[0] - Math.cos(r[1]) * 0.45 * s, p[1], p[2] + Math.sin(r[1]) * 0.45 * s],
        r: [0, r[1], -Math.PI / 2],
    },
];

/** Posen med fisk: kuler av fisk inni et grønt nett. */
function posDeler(): Del[] {
    const d: Del[] = [];
    for (let i = 0; i < 46; i++) {
        const a = tilfeldig(i) * Math.PI * 2;
        const h = -1 + tilfeldig(i + 50) * 1.7;
        const rad = Math.sqrt(Math.max(0.05, 1 - (h / 1.15) ** 2)) * 0.85;
        d.push(...fisk([Math.cos(a) * rad, h, Math.sin(a) * rad], [0, tilfeldig(i + 9) * 6, 0], 1));
    }
    return d;
}

/** Fisken som ligger utover dekket. */
function dekkfisk(): Del[] {
    const d: Del[] = [];
    for (let i = 0; i < 40; i++) {
        const x = -5.6 + tilfeldig(i + 3) * 4.6;
        const z = -1.7 + tilfeldig(i + 33) * 3.4;
        // Hold det åpent rundt tanna.
        if (Math.hypot(x + 2.9, z - 0.5) < 0.85) continue;
        d.push(...fisk([x, DEKK + 0.2, z], [0, tilfeldig(i + 7) * 6, 0], 0.95));
    }
    return d;
}

/** En jeksel fra mammut: en klump med tette, lyse emaljeribber på toppen og røtter under. */
function tannDeler(): Del[] {
    const d: Del[] = [
        // Kronen: en høy kloss med ovalt tverrsnitt og flat tyggeflate.
        { g: sylinder(0.5, 0.4, 0.74, 36), farge: '#a0713f', p: [0, -0.15, 0], s: [1, 1, 0.46] },
        { g: sylinder(0.47, 0.49, 0.05, 36), farge: '#5b3b22', p: [0, 0.24, 0], s: [1, 1, 0.46] },
    ];
    for (let i = 0; i < 9; i++) {
        const x = -0.36 + i * 0.09;
        const halv = 0.46 * 0.47 * Math.sqrt(1 - (x / 0.49) ** 2);
        d.push({
            g: boks(0.045, 0.02, halv * 2 * 0.94),
            farge: '#f3e3bd',
            p: [x, 0.268 + 0.018 * Math.sin(i * 2.3), 0],
            r: [0, 0.12 * Math.sin(i * 1.7), 0],
        });
        // Ribbene fortsetter ned langs siden.
        for (const k of [1, -1])
            d.push({
                g: boks(0.034, 0.62, 0.03),
                farge: '#e3cb9c',
                p: [x * 0.95, -0.09, k * halv * 0.94],
            });
    }
    for (const x of [-0.27, 0, 0.27])
        d.push(stang([x, -0.42, 0], [x - 0.16, -1.02, 0.03], 0.15, '#6d4a2c', 0.035));
    return d;
}

/** En knyttet arbeidshanske, som mål på hvor stor tanna er. */
function hanskeDeler(): Del[] {
    const k = new THREE.SphereGeometry(1, 24, 16);
    const d: Del[] = [
        { g: k, farge: '#e2762b', p: [0, 0.2, 0], s: [0.2, 0.17, 0.19] },
        stang([0, 0.18, -0.12], [0, 0.17, -0.42], 0.14, '#1f2f3d', 0.16, 20),
        stang([0.14, 0.16, 0.02], [0.02, 0.13, 0.19], 0.06, '#c9601c', 0.055, 14),
    ];
    for (let i = 0; i < 4; i++) {
        const x = -0.135 + i * 0.09;
        d.push(
            { g: k, farge: '#ef8a3c', p: [x, 0.27, 0.12], s: [0.05, 0.065, 0.09] },
            { g: k, farge: '#e2762b', p: [x, 0.17, 0.17], s: [0.048, 0.08, 0.06] }
        );
    }
    return d;
}

function landDeler(): Del[] {
    const d: Del[] = [
        {
            g: new THREE.PlaneGeometry(240, 150),
            farge: '#8aa35a',
            p: [0, 0, -30],
            r: [-Math.PI / 2, 0, 0],
        },
        ...Array.from({ length: 26 }, (_, i): Del => {
            const x = -58 + i * 4.6;
            return {
                g: new THREE.CircleGeometry(3.4, 18),
                farge: '#5fa3b8',
                p: [x, 0.04 + i * 0.001, -4 + Math.sin(i * 0.45) * 5],
                r: [-Math.PI / 2, 0, 0],
            };
        }),
    ];
    const typer = ['furu', 'bjork', 'hassel'] as const;
    for (let i = 0; i < 130; i++) {
        const x = -56 + tilfeldig(i) * 112;
        const z = -60 + tilfeldig(i + 200) * 74;
        const elv = -4 + Math.sin(((x + 58) / 4.6) * 0.45) * 5;
        if (Math.abs(z - elv) < 5) continue;
        d.push(...treDeler(typer[i % 3], x, 0, z, 0.8 + tilfeldig(i + 5) * 0.45));
    }
    return d;
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const bat = useSamlet(batDeler);
    const pose = useSamlet(posDeler);
    const paaDekk = useSamlet(dekkfisk);
    const tann = useSamlet(tannDeler);
    const hanske = useSamlet(hanskeDeler);
    const vaier = useSamlet(() =>
        [1.2, -1.2].map((z) => stang([-6.9, 6, z], [-15, -0.4, z * 2.2], 0.06, '#334155'))
    );
    const land = useMemo(() => slaSammen(landDeler()), []);
    const kant = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(56, -BUNN, 58)), []);
    const posRef = useRef<THREE.Group>(null);
    const tannRef = useRef<THREE.Group>(null);
    const flate = useRef<THREE.MeshBasicMaterial>(null);
    useBeatTid(beat, playing, (t) => {
        if (posRef.current)
            posRef.current.position.y = beat === 0 ? -3 : -3 + 6.4 * glatt(t, 0.4, 3.6);
        if (tannRef.current)
            tannRef.current.rotation.y = beat === 3 ? -0.45 - glatt(t, 0.3, 4) * 0.35 : -0.45;
        if (flate.current) flate.current.opacity = 0.96 - 0.36 * glatt(t, 0.4, 3);
    });
    return (
        <>
            <Himmel />
            <Skyer />
            {beat < 4 ? (
                <Hav playing={playing} />
            ) : (
                <>
                    <group position={[0, BUNN, 0]}>
                        <Klump g={land} />
                    </group>
                    {/* Havet i dag som en gjennomsiktig blokk, så både flata og dybden synes */}
                    <mesh position={[0, BUNN / 2, -22]} renderOrder={2}>
                        <boxGeometry args={[56, -BUNN, 58]} />
                        <meshBasicMaterial
                            color="#2f86a3"
                            transparent
                            opacity={0.3}
                            depthWrite={false}
                        />
                    </mesh>
                    <lineSegments position={[0, BUNN / 2, -22]} geometry={kant}>
                        <lineBasicMaterial color="#e4f6fb" />
                    </lineSegments>
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -22]} renderOrder={3}>
                        <planeGeometry args={[56, 58]} />
                        <meshBasicMaterial
                            ref={flate}
                            color="#2f86a3"
                            transparent
                            depthWrite={false}
                            side={THREE.DoubleSide}
                        />
                    </mesh>
                </>
            )}
            {beat < 2 && <Maker playing={playing} midt={[-6, 9, -2]} />}
            {beat < 4 && <Skum playing={playing} pos={[0, 0.06, 0]} bredde={21} dybde={8} />}
            <Duver playing={playing && beat < 2}>
                {beat < 4 && <Kontaktskygge pos={[0, 0.03, 0]} bredde={19} dybde={7} />}
                <Klump g={bat} />
                {beat === 0 && <Klump g={vaier} />}
                {beat < 2 && (
                    <group ref={posRef} position={[-8.6, -3, 0]}>
                        <Klump g={pose} />
                        <mesh scale={[1.25, 1.45, 1.25]}>
                            <sphereGeometry args={[1, 16, 12]} />
                            <meshBasicMaterial color="#1f8a63" wireframe />
                        </mesh>
                        <mesh position={[0.8, 2.2, 0]} rotation={[0, 0, -0.75]}>
                            <cylinderGeometry args={[0.05, 0.12, 2.4, 8]} />
                            <meshBasicMaterial color="#1f8a63" />
                        </mesh>
                    </group>
                )}
                {(beat === 2 || beat === 3) && (
                    <>
                        <Klump g={paaDekk} />
                        <group ref={tannRef} position={[-3.02, DEKK + 0.24, 0.5]}>
                            {/* Ligger på siden, så både tyggeflata og røttene synes */}
                            <group rotation={[0.1, 0, -1.05]}>
                                <Klump g={tann} s={0.46} />
                            </group>
                        </group>
                        {beat === 3 && (
                            <Merke pos={[-3.12, DEKK, 0.83]} farge="#4a2f1b">
                                Mammuttann
                            </Merke>
                        )}
                        {beat === 3 && (
                            <Merke pos={[-2.4, DEKK, 0.83]} farge="#9a4a12">
                                En knyttet hanske
                            </Merke>
                        )}
                        <Klump g={hanske} pos={[-2.42, DEKK + 0.02, 0.5]} yaw={0.35} />
                    </>
                )}
            </Duver>
            {beat === 4 && (
                <>
                    <Merke pos={[15, 1.6, 6]} farge="#155e75">
                        Havet i dag
                    </Merke>
                    <Merke pos={[12, BUNN + 4, 6]} farge="#3f6212">
                        Tørt land den gangen
                    </Merke>
                </>
            )}
        </>
    );
}

export function DoggerlandTraler({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
            {beat === 0 && <Tralsnitt />}
        </div>
    );
}

/** Snitt under båten: nota som slepes gjennom vannet, og fisken som havner i den. */
function Tralsnitt() {
    return (
        <svg
            viewBox="0 0 560 310"
            className="absolute rounded-2xl shadow-xl"
            style={{ right: 18, bottom: 18, width: 430, height: 238, background: '#cfe6ee' }}
        >
            <rect y={84} width={560} height={226} fill="#2f7f9b" />
            <rect y={276} width={560} height={34} fill="#b59b6c" />
            <path d="M 400 62 H 520 L 506 96 H 414 Z" fill="#1f5f86" />
            <rect x={452} y={34} width={40} height={28} fill="#f3efe4" />
            <path
                d="M 404 64 L 262 150 M 404 64 L 262 256"
                stroke="#1e293b"
                strokeWidth={4}
                fill="none"
            />
            <path
                d="M 262 144 L 90 184 Q 46 204 90 224 L 262 262 Z"
                fill="#1f8a63"
                fillOpacity={0.45}
                stroke="#bff0d8"
                strokeWidth={4}
            />
            <path
                d="M 220 154 V 252 M 176 164 V 243 M 132 174 V 233 M 262 180 L 84 194 M 262 222 L 84 214"
                stroke="#bff0d8"
                strokeWidth={2.5}
            />
            {[
                [106, 204],
                [142, 192],
                [148, 218],
                [190, 204],
                [312, 196],
                [336, 226],
            ].map(([x, y]) => (
                <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                    <ellipse rx={15} ry={6} fill="#e2e8f0" />
                    <path d="M 12 0 L 24 -7 V 7 Z" fill="#e2e8f0" />
                </g>
            ))}
            <text x={176} y={130} textAnchor="middle" fontSize={34} fontWeight={800} fill="#fffdf7">
                Trål
            </text>
        </svg>
    );
}
