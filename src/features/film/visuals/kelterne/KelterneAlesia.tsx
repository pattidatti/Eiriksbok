import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel, Kontaktskygge, Skyer } from '../../stil/Natur';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { boks, sylinder, useSamlet, type Del } from '../../stil/former';
import {
    damp,
    figurDeler,
    glatt,
    hestDeler,
    rundhusDeler,
    stang,
    tilfeldig,
    useBeatTid,
    useFigur,
    v,
    type Figurmal,
} from './felles3d';
import { Brikke, Klump, Merke } from './felles';

/**
 * Åpningen: Vercingetorix rir ut av Alesia, går av hesten, legger fra seg våpnene foran
 * Caesar, og til slutt ser vi Caesar med skriverullen.
 */

const OVERSKRIFT = [
    'Alesia, høsten 52 fvt',
    'Vercingetorix',
    'Foran Julius Caesar',
    'Våpnene legges ned',
    'Hvem skrev om krigen?',
];

const HOVDING: Figurmal = {
    tunikk: '#5f7a4a',
    kappe: '#2f5d50',
    har: '#b5652b',
    skjegg: true,
    ekstra: [
        {
            g: new THREE.TorusGeometry(0.13, 0.025, 10, 28),
            farge: '#d4a017',
            p: [0, 1.43, 0.03],
            r: [Math.PI / 2, 0, 0],
        },
    ],
};
const CAESAR: Figurmal = {
    tunikk: '#f3ead8',
    kappe: '#b91c1c',
    har: '#5b4632',
    kort: true,
    hender: [
        [0.24, 1.12, 0.34],
        [-0.24, 1.12, 0.34],
    ],
};
const SOLDAT: Figurmal = {
    tunikk: '#9b2c2c',
    hjelm: true,
    ekstra: [
        { g: boks(0.62, 1.05, 0.07), farge: '#c0392b', p: [0.12, 0.8, 0.36] },
        { g: new THREE.SphereGeometry(0.1, 16, 12), farge: '#e8b54a', p: [0.12, 0.8, 0.4] },
        stang([-0.4, 0.05, 0.12], [-0.4, 2.35, 0.12], 0.022, '#7c5a36'),
    ],
};

function kamera(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(-3 - rolig(t) * 0.12, 3.2, 3), se: v(-15, 3, -21) };
        case 1:
            return { pos: v(-6.4, 2.7, 0.4), se: v(-6.7, 1.35, -6.2) };
        case 2:
            return { pos: v(-2.6, 2.7, 8.4), se: v(0.4, 1.2, 0) };
        case 3:
            return { pos: v(0.2, 2, 6.2), se: v(0.2, 0.85, 0) };
        default:
            return { pos: v(-0.2, 1.75, 2.5), se: v(2.5, 1.35, 0) };
    }
}

function byen(): Del[] {
    const deler: Del[] = [];
    const cx = -23;
    const cz = -34;
    deler.push({
        g: new THREE.SphereGeometry(1, 40, 20),
        farge: '#7f9150',
        p: [cx, 0, cz],
        s: [21, 6.2, 17],
    });
    for (let i = 0; i < 44; i++) {
        const a = (i / 44) * Math.PI * 2;
        const x = cx + Math.cos(a) * 11;
        const z = cz + Math.sin(a) * 8.6;
        if (Math.abs(a - 0.9) < 0.14) continue;
        const stein = i % 2 === 0;
        deler.push({
            g: boks(1.75, 1.9, 0.8),
            farge: stein ? '#a8a090' : '#968e7f',
            p: [x, 5, z],
            r: [0, -Math.atan2(Math.cos(a) * 8.6, -Math.sin(a) * 11), 0],
        });
    }
    for (let i = 0; i < 13; i++) {
        const a = i * 2.4;
        const r = 1.4 + i * 0.55;
        const h = rundhusDeler(0, 0, 0.75 + tilfeldig(i) * 0.25);
        for (const d of h) {
            const p = d.p ?? [0, 0, 0];
            deler.push({
                ...d,
                p: [cx + Math.cos(a) * r + p[0], 5.1 + p[1], cz + Math.sin(a) * r * 0.75 + p[2]],
            });
        }
    }
    return deler;
}

function landskap(): Del[] {
    const deler: Del[] = [
        {
            g: new THREE.PlaneGeometry(300, 240),
            farge: '#8b9a58',
            p: [0, 0, -40],
            r: [-Math.PI / 2, 0, 0],
        },
    ];
    // Veien fra byen fram til Caesar.
    for (let i = 0; i < 26; i++) {
        const k = i / 25;
        deler.push({
            g: new THREE.CircleGeometry(1.5, 20),
            farge: '#bda577',
            p: [-15 + k * 14, 0.02 + i * 0.0006, -21 + k * 21],
            r: [-Math.PI / 2, 0, 0],
        });
    }
    for (let i = 0; i < 34; i++) {
        const x = -52 + tilfeldig(i) * 110;
        const z = -48 - tilfeldig(i + 50) * 26;
        const s = 1.6 + tilfeldig(i + 90) * 1.4;
        deler.push({
            g: new THREE.SphereGeometry(1, 12, 9),
            farge: i % 3 ? '#5f7a42' : '#8a7a3c',
            p: [x, s * 0.9, z],
            s: [s, s * 1.2, s],
        });
    }
    return deler;
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const land = useSamlet(landskap);
    const by = useSamlet(byen);
    const hest = useSamlet(() => hestDeler());
    const hovding = useFigur(HOVDING);
    const caesar = useFigur(CAESAR);
    const soldat = useFigur(SOLDAT);
    const rytter = useSamlet(() => [
        ...figurDeler({
            ...HOVDING,
            ekstra: [],
            sitter: true,
            hender: [
                [0.2, 0.86, 0.42],
                [-0.2, 0.86, 0.42],
            ],
        }),
        {
            g: new THREE.CylinderGeometry(0.42, 0.42, 0.07, 26),
            farge: '#8a5a2b',
            p: [0.4, 0.8, -0.05],
            r: [0, 0, Math.PI / 2],
        },
    ]);
    const vapen = useSamlet(() => [
        stang([0, 0.05, 0], [0.95, 0.05, 0.1], 0.035, '#d5dbe3', 0.02),
        stang([-0.24, 0.05, -0.03], [0, 0.05, 0], 0.035, '#6b4423'),
        stang([0, 0.05, -0.13], [0, 0.05, 0.13], 0.03, '#d4a017'),
        { g: sylinder(0.42, 0.42, 0.07, 28), farge: '#8a5a2b', p: [-0.75, 0.05, 0.62] },
        { g: new THREE.SphereGeometry(0.12, 20, 14), farge: '#d5dbe3', p: [-0.75, 0.09, 0.62] },
    ]);
    const rulle = useSamlet(() => [
        { g: boks(0.42, 0.34, 0.012), farge: '#fbf3dc' },
        {
            g: sylinder(0.03, 0.03, 0.5, 12),
            farge: '#a9773f',
            p: [0, 0.17, 0],
            r: [0, 0, Math.PI / 2],
        },
        {
            g: sylinder(0.03, 0.03, 0.5, 12),
            farge: '#a9773f',
            p: [0, -0.17, 0],
            r: [0, 0, Math.PI / 2],
        },
        ...[0.09, 0.04, -0.01, -0.06].map((y) => ({
            g: boks(0.3, 0.012, 0.004),
            farge: '#5b4632',
            p: [0, y, -0.01] as [number, number, number],
        })),
    ]);
    const hestRef = useRef<THREE.Group>(null);
    const manRef = useRef<THREE.Group>(null);
    const vapenRef = useRef<THREE.Group>(null);
    useBeatTid(beat, playing, (t, dt) => {
        const h = hestRef.current;
        if (h) {
            if (beat === 0) {
                const k = glatt(t, 0, 7);
                h.position.set(-14 + k * 5, Math.abs(Math.sin(t * 4)) * 0.05, -19.5 + k * 7.5);
            } else if (beat === 1) {
                const k = glatt(t, 0, 4);
                h.position.set(
                    -8.4 + k * 2.2,
                    Math.abs(Math.sin(Math.min(t, 4) * 4)) * 0.04,
                    -8.4 + k * 2.4
                );
            } else h.position.set(-4.6, 0, -1.9);
            h.rotation.y = beat >= 2 ? 1.2 : beat === 1 ? 1 : 0.75;
        }
        const m = manRef.current;
        if (m) {
            // Han bøyer seg så vidt når våpnene legges ned.
            const mal = beat === 3 ? 0.5 * glatt(t, 0, 0.8) : 0;
            m.rotation.x = damp(m.rotation.x, mal, 6, dt);
        }
        const w = vapenRef.current;
        if (w) w.position.y = beat === 3 ? 0.8 * (1 - glatt(t, 0.3, 1.5)) : 0;
    });
    return (
        <>
            <Himmel />
            <Skyer />
            <Klump g={land} />
            <Klump g={by} />
            <group ref={hestRef}>
                <Klump g={hest} />
                {beat <= 1 && <Klump g={rytter} pos={[0, 1.42, -0.05]} />}
            </group>
            {beat >= 2 && (
                <>
                    <group position={[-1.6, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                        <group ref={manRef}>
                            <Klump g={hovding} />
                        </group>
                    </group>
                    <Kontaktskygge pos={[-1.6, 0.05, 0]} bredde={1.5} dybde={1.2} />
                    <Kontaktskygge pos={[-4.6, 0.05, -1.9]} bredde={3.4} dybde={2} />
                </>
            )}
            {beat >= 3 && (
                <group ref={vapenRef} position={[-0.75, 0, 0.35]}>
                    <Klump g={vapen} />
                </group>
            )}
            {beat !== 0 && (
                <>
                    <Klump g={caesar} pos={[2.5, 0, 0]} yaw={-Math.PI / 2} />
                    <Kontaktskygge pos={[2.5, 0.05, 0]} bredde={1.6} dybde={1.3} />
                    {beat === 4 && (
                        <group position={[2.1, 1.22, 0]} rotation={[0, Math.PI / 2 + 0.9, 0]}>
                            <Klump g={rulle} />
                        </group>
                    )}
                    {[-3, -2, -1, 0, 1, 2].map((i) => (
                        <Klump
                            key={i}
                            g={soldat}
                            pos={[5 + Math.abs(i) * 0.12, 0, i * 1.05 - 1.2]}
                            yaw={-Math.PI / 2}
                        />
                    ))}
                </>
            )}
            {beat === 2 && (
                <>
                    <Merke pos={[-1.6, 2.25, 0]} farge="#2f5d50">
                        Vercingetorix
                    </Merke>
                    <Merke pos={[2.5, 2.25, 0]} farge="#b91c1c">
                        Caesar
                    </Merke>
                </>
            )}
        </>
    );
}

export function KelterneAlesia({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
            {beat === 1 && <Brikke farge="#2f5d50">Samlet galliske stammer mot Roma</Brikke>}
            {beat === 4 && <Brikke farge="#b91c1c">Caesar, mannen som vant</Brikke>}
        </div>
    );
}
