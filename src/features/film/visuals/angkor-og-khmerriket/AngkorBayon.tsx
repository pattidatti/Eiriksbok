import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel, Skyer } from '../../stil/Natur';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { boks, sylinder, useSamlet, type Del } from '../../stil/former';
import { lotusDeler, stang, tilfeldig, treDeler, useFigur, v, type Figurmal } from './felles3d';
import { Klump, Lys, Merke } from './felles';

/** Bayon: et tårn med fire ansikter, og til slutt nøyaktig 37 tårn sett ovenfra. */

const OVERSKRIFT = [
    'Riket skifter religion',
    'Bayon',
    'Fire ansikter, fire himmelretninger',
    '37 tårn står fortsatt',
];

const LYS = '#b3a68d';
const MIDT = '#9f927b';
const MORK = '#6f6554';
const kule = (n = 32) => new THREE.SphereGeometry(1, n, 24);

/** Et rolig ansikt med lukkede øyne som ser mot +z fra en vegg i z = 0. Ca. 4 enheter høyt. */
function ansikt(): Del[] {
    const bue = (r: number, tykk: number, vinkel: number) =>
        new THREE.TorusGeometry(r, tykk, 8, 24, vinkel);
    const deler: Del[] = [
        { g: kule(), farge: LYS, p: [0, 0, 0.1], s: [1.75, 2.05, 0.95] },
        // Pannebånd og krone.
        { g: boks(3.5, 0.42, 1.3), farge: MIDT, p: [0, 1.62, 0.2] },
        ...[-1.35, -0.8, -0.27, 0.27, 0.8, 1.35].map((x) => ({
            g: new THREE.ConeGeometry(0.27, 0.55, 4),
            farge: LYS,
            p: [x, 2.05, 0.65] as [number, number, number],
        })),
        // Nese.
        stang([0, 0.62, 1.0], [0, -0.32, 1.22], 0.24, LYS, 0.13, 12),
        { g: kule(16), farge: LYS, p: [0, -0.36, 1.14], s: [0.42, 0.2, 0.2] },
        // Munn med et svakt smil.
        { g: kule(20), farge: '#c4b79c', p: [0, -0.88, 0.95], s: [0.78, 0.13, 0.2] },
        { g: kule(20), farge: '#c4b79c', p: [0, -1.1, 0.9], s: [0.64, 0.15, 0.2] },
        {
            g: bue(1.5, 0.045, 1.05),
            farge: '#4a4236',
            p: [0, 0.52, 1.04],
            r: [0.12, 0, -Math.PI / 2 - 0.525],
        },
        // Hake.
        { g: kule(16), farge: LYS, p: [0, -1.6, 0.62], s: [0.5, 0.3, 0.3] },
    ];
    for (const s of [1, -1])
        deler.push(
            // Øyelokk, strek under lokket og øyenbryn.
            { g: kule(20), farge: '#c4b79c', p: [s * 0.72, 0.36, 0.86], s: [0.5, 0.22, 0.2] },
            {
                g: bue(0.62, 0.045, 1.5),
                farge: '#4a4236',
                p: [s * 0.72, 0.72, 0.98],
                r: [0, s * 0.25, -Math.PI / 2 - 0.75],
            },
            {
                g: bue(0.68, 0.075, 1.6),
                farge: MIDT,
                p: [s * 0.7, 0.28, 0.93],
                r: [-0.1, s * 0.3, Math.PI / 2 - 0.8],
            },
            // Lange ører.
            { g: kule(16), farge: MIDT, p: [s * 1.72, -0.3, 0.05], s: [0.2, 0.95, 0.35] }
        );
    return deler;
}

/** Hele tårnet: sokkel, fire ansikter og en lotuskrone på toppen. */
function tarnDeler(): Del[] {
    const deler: Del[] = [
        { g: boks(5.4, 1.4, 5.4), farge: MORK, p: [0, 0.7, 0] },
        { g: boks(4.6, 3, 4.6), farge: MIDT, p: [0, 2.6, 0] },
        { g: boks(5, 0.35, 5), farge: LYS, p: [0, 4.1, 0] },
        { g: boks(3.2, 4.6, 3.2), farge: MIDT, p: [0, 6.2, 0] },
    ];
    for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const snu = new THREE.Matrix4()
            .makeRotationY(a)
            .multiply(new THREE.Matrix4().makeTranslation(0, 6.3, 1.45));
        for (const d of ansikt()) {
            const g = d.g.clone();
            const lokal = new THREE.Matrix4().compose(
                v(...(d.p ?? [0, 0, 0])),
                new THREE.Quaternion().setFromEuler(new THREE.Euler(...(d.r ?? [0, 0, 0]))),
                v(...(d.s ?? [1, 1, 1]))
            );
            g.applyMatrix4(lokal).applyMatrix4(snu);
            deler.push({ g, farge: d.farge });
        }
        // Døråpning i sokkelen.
        deler.push({
            g: boks(1.1, 2, 0.12),
            farge: '#2f2a22',
            p: [Math.sin(a) * 2.32, 2.3, Math.cos(a) * 2.32],
            r: [0, a, 0],
        });
    }
    [1.75, 1.45, 1.1, 0.7, 0.35].forEach((r, e) => {
        deler.push({
            g: sylinder(r * 0.92, r, 0.55, 16),
            farge: e % 2 ? LYS : MIDT,
            p: [0, 8.8 + e * 0.52, 0],
        });
        for (let i = 0; i < 10; i++) {
            const a = ((i + (e % 2) / 2) / 10) * Math.PI * 2;
            deler.push({
                g: new THREE.ConeGeometry(0.18 * r, 0.5, 4),
                farge: LYS,
                p: [Math.cos(a) * r, 9.1 + e * 0.52, Math.sin(a) * r],
            });
        }
    });
    return deler;
}

/** Et vanlig tempeltårn uten ansikter, til replikken om de gamle hindutemplene. */
function eldreTempel(): Del[] {
    const deler: Del[] = [
        { g: boks(5.4, 1.4, 5.4), farge: MORK, p: [0, 0.7, 0] },
        { g: boks(4.2, 2.6, 4.2), farge: MIDT, p: [0, 2.6, 0] },
        ...lotusDeler(0, 3.8, 0, 6.4, 1.9),
    ];
    for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        deler.push({
            g: boks(1.1, 2, 0.12),
            farge: '#2f2a22',
            p: [Math.sin(a) * 2.12, 2.4, Math.cos(a) * 2.12],
            r: [0, a, 0],
        });
    }
    return deler;
}

/** 37 plasser: ett i midten og 36 i tre ringer (6, 12 og 18). */
const PLASSER: [number, number, number][] = [[0, 0, 1.5]];
[
    [6, 12, 1],
    [12, 21, 0.9],
    [18, 30, 0.8],
].forEach(([n, r, s]) => {
    for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * Math.PI * 2;
        PLASSER.push([Math.cos(a) * r, Math.sin(a) * r, s]);
    }
});

function grunnen(): Del[] {
    const deler: Del[] = [
        { g: boks(76, 1, 76), farge: '#b9ad94', p: [0, -0.5, 0] },
        { g: boks(82, 0.6, 82), farge: '#8d816c', p: [0, -0.9, 0] },
    ];
    for (let i = 0; i < 90; i++) {
        const a = tilfeldig(i) * Math.PI * 2;
        const r = 66 + tilfeldig(i + 300) * 55;
        deler.push(
            ...treDeler(Math.cos(a) * r, -1.2, Math.sin(a) * r, 1 + tilfeldig(i + 77) * 0.6, i)
        );
    }
    return deler;
}

const MUNK: Figurmal = { drakt: '#e07b1a', munk: true };
const MUNK_BER: Figurmal = {
    drakt: '#d9650f',
    munk: true,
    hender: [
        [0.05, 1.24, 0.27],
        [-0.05, 1.24, 0.27],
    ],
};

/** Hovedtårnet i nærbildene er det nærmeste i den innerste ringen. */
const NAER = PLASSER[2];

function kamera(beat: number, t: number) {
    const [x, z] = NAER;
    switch (beat) {
        case 0:
            return { pos: v(x + 3.4, 2.6, z + 14.5), se: v(x + 0.2, 2.9, z + 3) };
        case 1:
            return { pos: v(x + 1.2, 4.2, z + 13 - rolig(t) * 0.35), se: v(x, 6.3, z) };
        case 2:
            return { pos: v(x + 11, 10.2, z + 11), se: v(x, 6, z) };
        default:
            return { pos: v(0, 74, 46), se: v(0, 0, 2.5) };
    }
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const tarn = useSamlet(tarnDeler);
    const eldre = useSamlet(eldreTempel);
    const grunn = useSamlet(grunnen);
    const munk = useFigur(MUNK);
    const munkBer = useFigur(MUNK_BER);
    const [x, z] = NAER;
    return (
        <>
            <Himmel />
            <Skyer />
            <Lys />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
                <planeGeometry args={[420, 420]} />
                <meshLambertMaterial color="#7f9a50" />
            </mesh>
            <Klump g={grunn} />
            {PLASSER.map(([px, pz, s], i) =>
                // I nærbildene er bare tårnet det handler om, og de bak, med.
                (beat === 2 && i !== 2 && Math.hypot(px - x, pz - z) < 13) ||
                (beat < 2 && pz > z + 2) ? null : (
                    <Klump
                        key={i}
                        g={beat === 0 ? eldre : tarn}
                        pos={[px, i === 0 ? 3 : 0, pz]}
                        s={s}
                    />
                )
            )}
            {beat !== 2 && (
                <mesh position={[0, 1.5, 0]}>
                    <boxGeometry args={[13, 3, 13]} />
                    <meshLambertMaterial color={MORK} />
                </mesh>
            )}
            {beat === 0 && (
                <>
                    <Klump g={munk} pos={[x - 1.3, 0, z + 7.6]} yaw={0.35} />
                    <Klump g={munkBer} pos={[x + 0.3, 0, z + 8.2]} yaw={0.15} />
                    <Klump g={munk} pos={[x + 1.8, 0, z + 7.4]} yaw={-0.05} />
                </>
            )}
            {beat === 2 && (
                <>
                    <Merke pos={[x, 9.1, z + 2.7]}>1</Merke>
                    <Merke pos={[x + 2.7, 9.1, z]}>2</Merke>
                    <Merke pos={[x + 5.2, 4.2, z - 5.2]}>3 og 4 ser bakover</Merke>
                </>
            )}
        </>
    );
}

export function AngkorBayon({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, near: 0.2, far: 420 }}
            >
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
        </div>
    );
}
