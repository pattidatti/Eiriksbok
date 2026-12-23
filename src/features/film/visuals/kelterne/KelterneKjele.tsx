import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel, Skyer } from '../../stil/Natur';
import { useBeatKamera } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { sylinder, useSamlet, type Del } from '../../stil/former';
import {
    damp,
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
 * Gundestrupkjelen i myra: den dukker opp av torva, løftes opp, vises på nært hold, gis som
 * gave mellom to høvdinger, og ligger til slutt alene i myra igjen.
 */

const OVERSKRIFT = [
    'Et funn i myra, 1891',
    'Gundestrupkjelen',
    'Figurer i sølv',
    'Hvordan kom den nordover?',
    'Nesten to tusen år i myra',
];

const GRAVER: Figurmal = {
    tunikk: '#5d7285',
    har: '#6b4423',
    hender: [
        [0.12, 1.12, 0.36],
        [-0.14, 0.86, 0.42],
    ],
    ekstra: [
        stang([0.14, 1.45, 0.3], [-0.2, 0.25, 0.55], 0.028, '#8a5a2b'),
        { g: new THREE.BoxGeometry(0.24, 0.3, 0.03), farge: '#6b7280', p: [-0.23, 0.14, 0.57] },
    ],
};
const ringen: Del = {
    g: new THREE.TorusGeometry(0.13, 0.025, 10, 28),
    farge: '#d4a017',
    p: [0, 1.43, 0.03],
    r: [Math.PI / 2, 0, 0],
};
const HOVDING_A: Figurmal = {
    tunikk: '#5f7a4a',
    kappe: '#7a2e3a',
    har: '#b5652b',
    skjegg: true,
    hender: [
        [0.3, 1.02, 0.5],
        [-0.3, 1.02, 0.5],
    ],
    ekstra: [ringen],
};
const HOVDING_B: Figurmal = {
    tunikk: '#40607a',
    kappe: '#5b4a7a',
    har: '#dcb56a',
    skjegg: true,
    hender: [
        [0.4, 1.05, 0.38],
        [-0.4, 1.05, 0.38],
    ],
};

function kamera(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(1.4, 2.2, 4.8), se: v(0, 0.85, 0) };
        case 1:
            return { pos: v(0.2, 1.9, 4), se: v(0, 0.95, 0) };
        case 2:
            return { pos: v(-0.15 + Math.min(t, 6) * 0.035, 0.98, 1.3), se: v(0, 0.76, 0) };
        case 3:
            return { pos: v(0, 1.75, 3.6), se: v(0, 1, 0) };
        default:
            return { pos: v(-0.7, 1.15, 2.9), se: v(0, 0.25, -0.4) };
    }
}

/** Platene rundt kjelen, tegnet som høyt relieff: lyst der sølvet stikker ut. */
function platetekstur() {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 256;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#a7adb5');
    gr.addColorStop(1, '#848b94');
    g.fillStyle = gr;
    g.fillRect(0, 0, 2048, 256);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    /** Tegner formen to ganger: mørk skygge først, så lys form litt opp til venstre. */
    const relieff = (x: number, tegn: () => void) => {
        for (const [dx, dy, f] of [
            [5, 6, '#454b54'],
            [0, 0, '#eef1f4'],
        ] as [number, number, string][]) {
            g.save();
            g.translate(x + dx, dy);
            g.fillStyle = f;
            g.strokeStyle = f;
            tegn();
            g.restore();
        }
    };
    const ring = (x: number, y: number, r: number) => {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
    };
    const strek = (b: number, ...p: [number, number][]) => {
        g.lineWidth = b;
        g.beginPath();
        g.moveTo(...p[0]);
        p.slice(1).forEach((q) => g.lineTo(...q));
        g.stroke();
    };
    const ansikt = (y: number) => {
        g.fillStyle = '#4b515a';
        ring(-9, y - 3, 4);
        ring(9, y - 3, 4);
        g.strokeStyle = '#4b515a';
        strek(4, [-8, y + 13], [8, y + 13]);
    };
    const gud = () => {
        strek(22, [-46, 214], [0, 196], [46, 214]);
        strek(46, [0, 130], [0, 190]);
        strek(17, [-24, 126], [-62, 142], [-70, 104]);
        strek(17, [24, 126], [62, 142], [70, 112]);
        ring(0, 84, 27);
        for (const s of [-1, 1]) {
            strek(9, [s * 14, 62], [s * 34, 36], [s * 30, 12]);
            strek(8, [s * 34, 38], [s * 58, 22]);
            strek(8, [s * 25, 48], [s * 52, 44]);
        }
        g.lineWidth = 7;
        g.beginPath();
        g.arc(-74, 84, 18, 0, Math.PI * 2);
        g.stroke();
    };
    const hjort = () => {
        g.beginPath();
        g.ellipse(0, 140, 54, 27, 0, 0, Math.PI * 2);
        g.fill();
        for (const x of [-36, -20, 22, 38]) strek(10, [x, 150], [x, 212]);
        strek(22, [44, 130], [62, 86]);
        strek(18, [62, 84], [84, 92]);
        strek(7, [60, 74], [50, 34], [66, 16]);
        strek(7, [54, 50], [32, 34]);
        strek(7, [66, 74], [82, 40]);
    };
    const byste = () => {
        strek(64, [0, 196], [0, 206]);
        strek(18, [-32, 190], [-66, 150], [-62, 96]);
        strek(18, [32, 190], [66, 150], [62, 96]);
        ring(0, 118, 42);
        strek(26, [-22, 152], [0, 168], [22, 152]);
    };
    for (let i = 0; i < 8; i++) {
        const x = i * 256 + 128;
        const slag = i % 4;
        relieff(x, slag === 0 ? gud : slag === 2 ? byste : hjort);
        g.save();
        g.translate(x, 0);
        if (slag === 0) ansikt(84);
        if (slag === 2) ansikt(116);
        g.restore();
        g.fillStyle = '#5b626c';
        g.fillRect(i * 256 - 4, 0, 8, 256);
        g.fillStyle = '#eef1f4';
        for (let y = 20; y < 250; y += 36) {
            g.beginPath();
            g.arc(i * 256 + 12, y, 5, 0, Math.PI * 2);
            g.arc(i * 256 + 244, y, 5, 0, Math.PI * 2);
            g.fill();
        }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
}

function Kjele() {
    const kart = useMemo(() => platetekstur(), []);
    return (
        // Dreid slik at guden med gevir ser mot kameraet.
        // Skalert til 72 centimeter over åpningen, så den passer til figurene.
        <group rotation={[0, -Math.PI / 8, 0]} scale={0.4}>
            <mesh position={[0, 0.62, 0]}>
                <cylinderGeometry args={[0.9, 0.86, 0.56, 64, 1, true]} />
                <meshPhongMaterial
                    map={kart}
                    specular="#ffffff"
                    shininess={36}
                    side={THREE.DoubleSide}
                />
            </mesh>
            <mesh position={[0, 0.34, 0]} rotation={[Math.PI, 0, 0]} scale={[1, 0.62, 1]}>
                <sphereGeometry args={[0.86, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshPhongMaterial
                    color="#9aa1ab"
                    specular="#ffffff"
                    shininess={50}
                    side={THREE.DoubleSide}
                />
            </mesh>
            {[0.9, 0.34].map((y) => (
                <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[y > 0.5 ? 0.9 : 0.86, 0.035, 12, 64]} />
                    <meshPhongMaterial color="#c9ced5" specular="#ffffff" shininess={60} />
                </mesh>
            ))}
        </group>
    );
}

/** Gropa i torva, med klumper som dekker nederste del av kjelen. */
function gropa(): Del[] {
    return [
        {
            g: new THREE.CircleGeometry(0.85, 40),
            farge: '#4a3826',
            p: [0, 0.012, 0],
            r: [-Math.PI / 2, 0, 0],
        },
        ...Array.from({ length: 15 }, (_, i) => {
            const a = (i / 15) * Math.PI * 2;
            const r = 0.42 + tilfeldig(i) * 0.12;
            return {
                g: new THREE.SphereGeometry(0.15, 14, 10),
                farge: i % 2 ? '#5b4530' : '#6a5238',
                p: [Math.cos(a) * r, 0.03, Math.sin(a) * r] as P3,
                s: [1.2, 0.6 + tilfeldig(i + 5) * 0.5, 1] as P3,
            };
        }),
    ];
}

function myra(): Del[] {
    const deler: Del[] = [
        {
            g: new THREE.PlaneGeometry(200, 160),
            farge: '#7d7a45',
            p: [0, 0, -30],
            r: [-Math.PI / 2, 0, 0],
        },
    ];
    for (let i = 0; i < 9; i++) {
        const x = -14 + tilfeldig(i) * 28;
        const z = -3 - tilfeldig(i + 4) * 16;
        deler.push({
            g: new THREE.CircleGeometry(1, 28),
            farge: '#6f93a3',
            p: [x, 0.01 + i * 0.001, z],
            r: [-Math.PI / 2, 0, 0],
            s: [1.6 + tilfeldig(i + 9) * 2, 0.8, 1],
        });
    }
    for (let i = 0; i < 170; i++) {
        const a = tilfeldig(i) * Math.PI * 2;
        const r = 1.2 + tilfeldig(i + 200) * 12;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r - 3;
        if (z > 0.8 && Math.abs(x) < 2.4) continue;
        if (Math.hypot(x, z) < 1.6) continue;
        const h = 0.15 + tilfeldig(i + 77) * 0.28;
        deler.push({
            g: new THREE.ConeGeometry(0.05, h, 5),
            farge: i % 3 ? '#8f8a3f' : '#a89a4c',
            p: [x, h / 2, z],
            r: [tilfeldig(i) * 0.3, 0, 0.1],
        });
    }
    for (let i = 0; i < 15; i++) {
        const x = -21 + i * 3 + tilfeldig(i) * 1.4;
        const z = -15 - tilfeldig(i + 30) * 9;
        const h = 4.5 + tilfeldig(i + 60) * 2;
        deler.push(
            { g: sylinder(0.07, 0.12, h, 8), farge: '#ece7dc', p: [x, h / 2, z] },
            {
                g: new THREE.SphereGeometry(1, 14, 10),
                farge: i % 2 ? '#7f9a4a' : '#96a652',
                p: [x, h, z],
                s: [1.1, 1.7, 1.1],
            }
        );
    }
    return deler;
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const land = useSamlet(myra);
    const grop = useSamlet(gropa);
    const graver = useFigur(GRAVER);
    const a = useFigur(HOVDING_A);
    const b = useFigur(HOVDING_B);
    const ref = useRef<THREE.Group>(null);
    useBeatTid(beat, playing, (t, dt) => {
        const g = ref.current;
        if (!g) return;
        const mal = beat === 0 || beat === 4 ? 0.03 : beat === 3 ? 0.82 : 0.5;
        g.position.y = damp(g.position.y, mal, beat === 4 ? 0.9 : 2, dt);
        // Vipper litt på skrå når den ligger i torva.
        g.rotation.z = damp(g.rotation.z, beat === 0 || beat === 4 ? 0.34 : 0, 2, dt);
        g.rotation.y = beat === 1 ? 0.5 * Math.exp(-t) : 0;
    });
    return (
        <>
            <Himmel type={beat === 4 ? 'kveld' : 'ettermiddag'} />
            <Skyer />
            <Klump g={land} />
            {beat !== 3 && <Klump g={grop} />}
            <group ref={ref} position={[0, 0.03, 0]}>
                <Kjele />
            </group>
            {beat <= 1 && (
                <>
                    <Klump g={graver} pos={[-1.05, 0, -0.35]} yaw={1.1} />
                    <Klump g={graver} pos={[1.1, 0, -0.45]} yaw={-1} />
                </>
            )}
            {beat === 1 && (
                <>
                    <Line
                        points={
                            [
                                [-0.36, 0.93, 0],
                                [0.36, 0.93, 0],
                            ] as P3[]
                        }
                        color="#b91c1c"
                        lineWidth={6}
                    />
                    <Line
                        points={
                            [
                                [-0.36, 0.89, 0],
                                [-0.36, 0.97, 0],
                            ] as P3[]
                        }
                        color="#b91c1c"
                        lineWidth={6}
                    />
                    <Line
                        points={
                            [
                                [0.36, 0.89, 0],
                                [0.36, 0.97, 0],
                            ] as P3[]
                        }
                        color="#b91c1c"
                        lineWidth={6}
                    />
                    <Merke pos={[0, 1.24, 0]} farge="#b91c1c">
                        72 centimeter
                    </Merke>
                </>
            )}
            {beat === 3 && (
                <>
                    <Klump g={a} pos={[-0.84, 0, 0]} yaw={Math.PI / 2} />
                    <Klump g={b} pos={[0.76, 0, 0]} yaw={-Math.PI / 2} />
                </>
            )}
        </>
    );
}

export function KelterneKjele({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
            {beat === 2 && <Brikke farge="#334155">Trolig guden Cernunnos (fritt tegnet)</Brikke>}
            {beat === 3 && <Brikke farge="#7a2e3a">Handel? Eller en gave?</Brikke>}
            {beat === 4 && <Brikke>Ingen skrev om den</Brikke>}
        </div>
    );
}
