import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel, Kontaktskygge } from '../../stil/Natur';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { boks, sylinder, useSamlet, type Del } from '../../stil/former';
import {
    glatt,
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
 * Druidene under eika. To moduser:
 *  - druide:  hvem de var, navnet, de tre oppgavene og læren om sjelen
 *  - muntlig: kunnskapen (en snakkeboble) går fra person til person, og forsvinner med den siste
 */

type Modus = 'druide' | 'muntlig';

const OVERSKRIFT: Record<Modus, string[]> = {
    druide: ['Druidene', 'Hva betyr navnet?', 'Druidenes oppgaver', 'Druidenes lære om sjelen'],
    muntlig: [
        'Uten skrevne tekster',
        'Fra munn til øre',
        'Naboene skrev',
        'Da de siste druidene døde',
    ],
};

const stav = stang([-0.42, 0, 0.22], [-0.42, 1.95, 0.22], 0.03, '#6b4423');
const DRUIDE: Figurmal = {
    tunikk: '#ece6d6',
    kappe: '#d8d0ba',
    hette: '#d8d0ba',
    har: '#b9b4a8',
    skjegg: true,
    hender: [
        [0.44, 1.18, 0.34],
        [-0.42, 1.15, 0.22],
    ],
    ekstra: [stav],
};
const ELEV_A: Figurmal = {
    tunikk: '#5f7a4a',
    har: '#b5652b',
    sitter: true,
    hender: [
        [0.24, 0.32, 0.34],
        [-0.24, 0.32, 0.34],
    ],
};
const ELEV_B: Figurmal = {
    tunikk: '#a8763e',
    har: '#4a2f1b',
    sitter: true,
    hender: [
        [0.24, 0.32, 0.34],
        [-0.24, 0.32, 0.34],
    ],
};
const PART_A: Figurmal = {
    tunikk: '#7a2e3a',
    har: '#6b4423',
    skjegg: true,
    hender: [
        [0.3, 1.25, 0.42],
        [-0.34, 0.85, 0.12],
    ],
};
const PART_B: Figurmal = {
    tunikk: '#40607a',
    har: '#dcb56a',
    hender: [
        [0.34, 0.85, 0.12],
        [-0.3, 1.25, 0.42],
    ],
};
const GAMMEL: Figurmal = { tunikk: '#b8b2a6', har: '#d6d3cc', skjegg: true, hud: '#d8c2ae' };
const LAERER: Figurmal = {
    ...DRUIDE,
    ekstra: [],
    hender: [
        [0.34, 1.1, 0.32],
        [-0.34, 0.95, 0.2],
    ],
};
const UNG: Figurmal = { tunikk: '#5f7a4a', har: '#b5652b' };
const VOKSEN: Figurmal = { tunikk: '#a8763e', kappe: '#6d5a3a', har: '#4a2f1b' };
const rull: Del[] = [
    { g: boks(0.5, 0.38, 0.015), farge: '#fbf3dc', p: [0, 1.16, 0.46], r: [-0.4, 0, 0] },
    ...[0.1, 0.03, -0.04, -0.11].map((y) => ({
        g: boks(0.36, 0.018, 0.01),
        farge: '#5b4632',
        p: [0, 1.16 + y, 0.475 - y * 0.42] as P3,
        r: [-0.4, 0, 0] as P3,
    })),
];
const GREKER: Figurmal = {
    tunikk: '#e9eef5',
    kappe: '#3b6ea5',
    har: '#3b2716',
    skjegg: true,
    hender: [
        [0.27, 1.08, 0.42],
        [-0.27, 1.08, 0.42],
    ],
    ekstra: rull,
};
const ROMER: Figurmal = {
    tunikk: '#f6eedd',
    kappe: '#b91c1c',
    har: '#5b4632',
    hender: [
        [0.27, 1.08, 0.42],
        [-0.27, 1.08, 0.42],
    ],
    ekstra: rull,
};

function kamera(modus: Modus) {
    return (beat: number, t: number) => {
        if (modus === 'druide') {
            switch (beat) {
                case 0:
                    return { pos: v(2.6 - rolig(t) * 0.05, 2, 6.4), se: v(-0.4, 0.95, 0.4) };
                case 1:
                    return { pos: v(3.4, 1.5, 9.5), se: v(-1, 3.7, -3) };
                case 2:
                    return { pos: v(0, 3, 9), se: v(0, 1, 0) };
                default:
                    return { pos: v(0, 1.8, 5.6), se: v(0, 0.95, 0.6) };
            }
        }
        switch (beat) {
            case 0:
                return { pos: v(1.2, 1.7, 4.8), se: v(-0.6, 1.1, 0) };
            case 1:
                return { pos: v(0.4, 2, 7.9), se: v(0.4, 1.2, 0) };
            case 2:
                return { pos: v(0.4, 2, 7.8), se: v(0.4, 1, 0) };
            default:
                return { pos: v(0.6, 3 + Math.min(t, 6) * 0.1, 11), se: v(0, 2.3, -1) };
        }
    };
}

function eikelund(): Del[] {
    const deler: Del[] = [
        {
            g: new THREE.PlaneGeometry(200, 160),
            farge: '#7f9150',
            p: [0, 0, -30],
            r: [-Math.PI / 2, 0, 0],
        },
        { g: sylinder(0.62, 1.05, 4.2, 18), farge: '#6b4e33', p: [-1.6, 2.1, -4] },
    ];
    const greiner: P3[] = [
        [-5.2, 6.4, -4.4],
        [2, 6.6, -4],
        [-2.4, 7.8, -5.4],
        [-1, 7.4, -2.6],
        [-4, 7.2, -2.8],
    ];
    greiner.forEach((g) => deler.push(stang([-1.6, 3.7, -4], g, 0.36, '#6b4e33', 0.14)));
    for (let i = 0; i < 30; i++) {
        const a = i * 2.4;
        const r = 0.8 + (i / 30) * 4;
        const s = 1.2 + tilfeldig(i) * 0.7;
        deler.push({
            g: new THREE.IcosahedronGeometry(1, 2),
            farge: ['#4f7038', '#5d8042', '#6b8f4a', '#46652f'][i % 4],
            p: [
                -1.6 + Math.cos(a) * r,
                7.4 + tilfeldig(i + 9) * 2 - r * 0.25,
                -4 + Math.sin(a) * r * 0.75,
            ],
            s: [s, s * 0.8, s],
        });
    }
    for (let i = 0; i < 26; i++) {
        const x = -40 + i * 3.2 + tilfeldig(i) * 2;
        const s = 2.4 + tilfeldig(i + 4) * 1.6;
        deler.push({
            g: new THREE.SphereGeometry(1, 14, 10),
            farge: i % 2 ? '#5f7a42' : '#6f8a4c',
            p: [x, s * 0.9, -26 - tilfeldig(i + 40) * 9],
            s: [s, s * 1.3, s],
        });
    }
    return deler;
}

/** En myk, lysende kule: sjelen. */
function Lys({ r }: { r: number }) {
    return (
        <>
            <mesh>
                <sphereGeometry args={[r, 24, 18]} />
                <meshBasicMaterial color="#fff3b0" />
            </mesh>
            <mesh>
                <sphereGeometry args={[r * 2, 24, 18]} />
                <meshBasicMaterial color="#facc15" transparent opacity={0.35} depthWrite={false} />
            </mesh>
        </>
    );
}

function Druide({ beat, playing }: { beat: number; playing: boolean }) {
    const druide = useFigur(DRUIDE);
    const a = useFigur(ELEV_A);
    const b = useFigur(ELEV_B);
    const pa = useFigur(PART_A);
    const pb = useFigur(PART_B);
    const ung = useFigur(UNG);
    const alter = useSamlet(() => [
        { g: boks(1.5, 0.75, 0.9), farge: '#9a948a', p: [0, 0.38, 0] },
        { g: boks(1.8, 0.16, 1.1), farge: '#b3ada2', p: [0, 0.82, 0] },
        { g: sylinder(0.34, 0.2, 0.24, 24), farge: '#c98a3a', p: [0, 1.02, 0] },
        { g: sylinder(0.29, 0.29, 0.02, 24), farge: '#7a4a28', p: [0, 1.14, 0] },
    ]);
    const gammel = useFigur(GAMMEL);
    const benk = useSamlet(() => [
        { g: boks(2.3, 0.42, 0.95), farge: '#7c5a36', p: [0, 0.21, 0] },
        { g: boks(2.1, 0.08, 0.85), farge: '#c9b283', p: [0, 0.45, 0] },
    ]);
    const lys = useRef<THREE.Group>(null);
    useBeatTid(beat, playing, (t) => {
        // Lyset stopper halvveis i buen mellom de to.
        const k = glatt(t, 0.3, 2.6) * 0.62;
        lys.current?.position.set(-1.7 + k * 3.4, 0.9 + Math.sin(k * Math.PI) * 0.4, 0.95);
    });
    if (beat === 3)
        return (
            <>
                <Klump g={druide} pos={[0.1, 0, -0.9]} />
                <Klump g={benk} pos={[-1.5, 0, 0.5]} />
                <group position={[-0.65, 0.62, 0.5]} rotation={[0, Math.PI / 2, 0]}>
                    <group rotation={[-Math.PI / 2, 0, 0]}>
                        <Klump g={gammel} />
                    </group>
                </group>
                <Klump g={ung} pos={[1.8, 0, 0.6]} yaw={-0.8} s={0.78} />
                <group ref={lys}>
                    <Lys r={0.11} />
                    <Merke pos={[0.3, 0.42, 0]} farge="#92400e">
                        Sjelen
                    </Merke>
                </group>
            </>
        );
    return (
        <>
            <Klump g={druide} pos={beat === 2 ? [0, 0, -0.9] : [0, 0, 0]} yaw={0.1} />
            <Kontaktskygge pos={[0, 0.02, beat === 2 ? -0.9 : 0]} bredde={1.6} dybde={1.3} />
            {beat <= 1 && (
                <>
                    <Klump g={a} pos={[-2, 0, 0.9]} yaw={1.9} />
                    <Klump g={b} pos={[-1.7, 0, 2]} yaw={2.4} />
                </>
            )}
            {beat === 2 && (
                <>
                    <Klump g={alter} pos={[-3.9, 0, 0.6]} />
                    <Klump g={druide} pos={[-3.9, 0, -0.5]} />
                    <Klump g={druide} pos={[2.3, 0, -0.3]} yaw={0.9} />
                    <Klump g={pa} pos={[-0.95, 0, 1]} yaw={1.3} />
                    <Klump g={pb} pos={[0.95, 0, 1]} yaw={-1.3} />
                    <Klump g={a} pos={[3.1, 0, 0.8]} yaw={-1.9} />
                    <Klump g={b} pos={[4.2, 0, 0.5]} yaw={-1.9} />
                    <Klump g={a} pos={[3.7, 0, 1.7]} yaw={-2.2} />
                    <Merke pos={[-3.9, -0.15, 1.6]} farge="#7a4a28">
                        Ofringer
                    </Merke>
                    <Merke pos={[0, -0.15, 2]} farge="#7a2e3a">
                        Rettssaker
                    </Merke>
                    <Merke pos={[3.5, -0.15, 2]} farge="#3f5a2c">
                        Undervisning
                    </Merke>
                </>
            )}
        </>
    );
}

const REKKE = [-3.4, -1.5, 0.4, 2.3, 4.2];

function Muntlig({ beat, playing }: { beat: number; playing: boolean }) {
    const laerer = useFigur(LAERER);
    const ung = useFigur(UNG);
    const voksen = useFigur(VOKSEN);
    const greker = useFigur(GREKER);
    const romer = useFigur(ROMER);
    const lys = useRef<THREE.Group>(null);
    const folk = useRef<(THREE.Group | null)[]>([]);
    useBeatTid(beat, playing, (t) => {
        if (lys.current) {
            // Ett hopp per 1,1 sekund. Ordene stopper midt mellom de to siste som snakker.
            const p = beat === 1 ? Math.min(2.5, t / 1.1) : 0;
            const i = Math.floor(p);
            const k = glatt(p - i, 0.1, 0.9);
            lys.current.position.set(REKKE[i] + 0.35 + k * 1.2, 1.62, 0.3);
            // Den som snakker, og den som hører etter, ser på hverandre.
            folk.current.forEach((g, n) => {
                if (g) g.rotation.y = n <= i ? 1.25 : n === i + 1 ? -1.25 : 0.2;
            });
        }
        folk.current.forEach((g, i) => {
            if (!g) return;
            const k = beat === 3 ? 1 - glatt(t, 0.4 + i * 0.55, 1.1 + i * 0.55) : 1;
            g.scale.setScalar(Math.max(0.0001, k));
        });
    });
    const figurer = [laerer, voksen, voksen, ung, ung];
    return (
        <>
            {beat !== 2 &&
                figurer.map((g, i) => {
                    if (beat === 0 && i > 1) return null;
                    const x = beat === 0 ? [-1.5, 0.4][i] : REKKE[i];
                    return (
                        <group
                            key={`${beat}-${i}`}
                            position={[x, 0, 0]}
                            ref={(m) => {
                                folk.current[i] = m;
                            }}
                        >
                            <Klump
                                g={g}
                                yaw={beat === 1 ? 0 : beat === 0 && i === 1 ? -0.9 : 0.75}
                                s={i === 4 ? 0.8 : i === 3 ? 0.9 : 1}
                            />
                        </group>
                    );
                })}
            {beat === 1 && (
                <>
                    <group ref={lys}>
                        <Html center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
                            <svg width={74} height={56} viewBox="0 0 74 56">
                                <path
                                    d="M10,4 H64 Q71,4 71,11 V33 Q71,40 64,40 H30 L16,53 L18,40 H10 Q3,40 3,33 V11 Q3,4 10,4 Z"
                                    fill="#fffdf7"
                                    stroke="#1d4e89"
                                    strokeWidth={4}
                                />
                                <path
                                    d="M15,15 H59 M15,28 H46"
                                    stroke="#1d4e89"
                                    strokeWidth={5}
                                    strokeLinecap="round"
                                />
                            </svg>
                        </Html>
                    </group>
                    <Merke pos={[-3.4, 2.4, 0]} farge="#57534e">
                        Lærer
                    </Merke>
                    <Merke pos={[4.2, 2.05, 0]} farge="#3f5a2c">
                        Elev
                    </Merke>
                </>
            )}
            {beat === 2 && (
                <>
                    <Klump g={greker} pos={[-3.2, 0, 0]} yaw={0.2} />
                    <Klump g={laerer} pos={[0.4, 0, 0]} yaw={0.05} />
                    <Klump g={romer} pos={[4, 0, 0]} yaw={-0.2} />
                    <Merke pos={[-3.2, 2.3, 0]} farge="#3b6ea5">
                        Grekerne skrev
                    </Merke>
                    <Merke pos={[4, 2.3, 0]} farge="#b91c1c">
                        Romerne skrev
                    </Merke>
                </>
            )}
        </>
    );
}

function Scene({ beat, playing, modus }: { beat: number; playing: boolean; modus: Modus }) {
    useBeatKamera(beat, playing, kamera(modus));
    const lund = useSamlet(eikelund);
    return (
        <>
            <Himmel type={modus === 'muntlig' && beat === 3 ? 'kveld' : 'ettermiddag'} />
            <Klump g={lund} />
            {modus === 'druide' ? (
                <Druide beat={beat} playing={playing} />
            ) : (
                <Muntlig beat={beat} playing={playing} />
            )}
        </>
    );
}

export function KelterneLund({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'druide';
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} modus={modus} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[modus][beat]} />
            {modus === 'druide' && beat === 0 && (
                <Brikke>Prestene i Gallia og på De britiske øyer</Brikke>
            )}
            {modus === 'druide' && beat === 1 && (
                <Brikke farge="#3f5a2c">Kanskje «eikekjenner» eller «den vise»</Brikke>
            )}
            {modus === 'druide' && beat === 3 && (
                <Brikke farge="#7a4a28">De lærte bort: Sjelen går kanskje videre</Brikke>
            )}
            {modus === 'muntlig' && beat === 0 && <Brikke farge="#7a2e3a">Alt måtte huskes</Brikke>}
            {modus === 'muntlig' && beat === 2 && <Brikke>Kelterne: skrev ikke om seg selv</Brikke>}
            {modus === 'muntlig' && beat === 3 && <Brikke>Kunnskapen forsvant med dem</Brikke>}
        </div>
    );
}
