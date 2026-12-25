import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel } from '../../stil/Natur';
import { myktKart } from '../../stil/teksturer';
import { Overskrift } from '../../stil/Plakat';
import { boks, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { Kort, Merke } from './felles';
import { damp, fro, pleier, v } from './felles3d';

/**
 * Sykehuset i Scutari, skåret gjennom så vi ser både sengesalen og bakken under.
 * «lampe»: Nightingale, arbeidet og lampen. «kloakk»: røret under gulvet som var ødelagt.
 */

type Modus = 'lampe' | 'kloakk';

const OVERSKRIFT: Record<Modus, string[]> = {
    lampe: ['Sykehuset i Scutari', 'Høsten 1854', 'Vask, mat og brev', 'Damen med lampen'],
    kloakk: ['Februar 1855', 'Hun trodde det var maten', 'Feilen lå under gulvet', 'Mars 1855: ekspertene rydder opp'],
};

const SENGER = [-10.5, -7.7, -4.9, -2.1, 0.7, 3.5, 6.3, 9.1];

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'lampe') {
        switch (beat) {
            case 0:
                return { pos: v(5 - rolig(t) * 0.25, 6.4, 17.5), se: v(2.2, 1.2, -1) };
            case 1:
                return { pos: v(-0.6, 3.2, 10.6), se: v(0.6, 1.4, -1) };
            case 2:
                return { pos: v(0, 3.4, 12), se: v(0, 1.4, 1) };
            default:
                return { pos: v(rolig(t, 5) * 0.4 - 1, 2.6, 8.6), se: v(rolig(t, 5) * 0.4, 1.4, -0.5) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-2, 4.4, 14), se: v(-2.8, 1.6, -1) };
        case 1:
            return { pos: v(0, 2.8, 8.6), se: v(0.6, 1.1, 1.5) };
        default:
            return { pos: v(0, 1.8 + rolig(t) * 0.05, 17.5), se: v(0, -0.1, 0) };
    }
}

function Sal() {
    const g = useSamlet(() => {
        const d: Del[] = [];
        // Gulv, bakvegg med vindusåpninger, og endevegger
        d.push({ g: boks(26, 0.25, 10), farge: '#c79a63', p: [0, -0.125, 0] });
        for (let i = 1; i < 10; i++) d.push({ g: boks(26, 0.01, 0.04), farge: '#a87c4b', p: [0, 0.01, -5 + i] });
        d.push({ g: boks(26, 1.5, 0.3), farge: '#eadfc6', p: [0, 0.75, -5] });
        d.push({ g: boks(26, 1.1, 0.3), farge: '#eadfc6', p: [0, 4.35, -5] });
        for (let i = 0; i <= 8; i++)
            d.push({ g: boks(1.5, 2.4, 0.3), farge: '#eadfc6', p: [-12.25 + i * 3.06, 2.7, -5] });
        for (const x of [-13, 13]) d.push({ g: boks(0.3, 4.9, 10), farge: '#d9cba9', p: [x, 2.45, 0] });
        // Bakken under, bak kloakkrøret
        d.push({ g: boks(26.3, 9, 9), farge: '#7a5b3f', p: [0, -4.75, -0.5] });
        d.push({ g: boks(26.3, 0.5, 9.05), farge: '#9b9384', p: [0, -0.5, -0.5] });
        for (let i = 0; i < 46; i++)
            d.push({
                g: new THREE.SphereGeometry(1, 12, 8),
                farge: i % 2 ? '#8d6d4d' : '#68492f',
                p: [-12.6 + fro(i) * 25.2, -1.1 - fro(i + 50) * 3, 4],
                s: [0.14 + fro(i + 90) * 0.2, 0.12, 0.08],
            });
        // Sengene langs bakveggen
        SENGER.forEach((x, i) => {
            d.push({ g: boks(1.5, 0.16, 2.7), farge: '#6b4426', p: [x, 0.5, -3.3] });
            for (const dx of [-0.68, 0.68])
                for (const z of [-4.5, -2.05]) d.push({ g: boks(0.1, 0.55, 0.1), farge: '#5b3a20', p: [x + dx, 0.27, z] });
            d.push({ g: boks(1.5, 0.75, 0.1), farge: '#6b4426', p: [x, 0.85, -4.62] });
            d.push({ g: boks(1.4, 0.2, 2.55), farge: '#f8fafc', p: [x, 0.68, -3.3] });
            d.push({ g: boks(0.95, 0.18, 0.5), farge: '#ffffff', p: [x, 0.86, -4.25] });
            d.push({ g: new THREE.SphereGeometry(0.2, 24, 18), farge: '#d9a582', p: [x, 1.02, -4.15] });
            d.push({ g: boks(1.42, 0.34, 1.75), farge: i % 2 ? '#8fa3b8' : '#a8a08a', p: [x, 0.88, -2.95] });
        });
        return d;
    });
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

/** Vindusluker: lukket når lufta er dårlig, åpne når ekspertene har vært der. */
function Luker({ apne }: { apne: boolean }) {
    const g = useSamlet(() =>
        Array.from({ length: 8 }, (_, i): Del => ({
            g: boks(1.56, 2.4, 0.08),
            farge: '#7b8f78',
            p: [-10.72 + i * 3.06, 2.7, -4.95],
        }))
    );
    if (apne) return null;
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

/** Kloakkrøret i snittflaten foran. Hullet midt på forsvinner når det blir fikset. */
function Ror({ fikset }: { fikset: boolean }) {
    const g = useSamlet(() => {
        const d: Del[] = [];
        for (const [x, l] of [
            [-7.6, 10.8],
            [7.6, 10.8],
        ])
            d.push({ g: sylinder(0.62, 0.62, l, 28), farge: '#b4532f', p: [x, -2.5, 4.1], r: [0, 0, Math.PI / 2] });
        for (const x of [-11, -8, -5, 5, 8, 11])
            d.push({ g: sylinder(0.72, 0.72, 0.3, 28), farge: '#8f3f22', p: [x, -2.5, 4.1], r: [0, 0, Math.PI / 2] });
        return d;
    });
    const skar = useSamlet(() => {
        const d: Del[] = [];
        for (let i = 0; i < 7; i++)
            d.push({
                g: boks(0.7 + fro(i) * 0.4, 0.12, 0.5),
                farge: '#b4532f',
                p: [-1.8 + i * 0.6, -3.1 - fro(i + 7) * 0.4, 4.2],
                r: [0, 0, (fro(i + 20) - 0.5) * 2],
            });
        d.push({ g: new THREE.SphereGeometry(1, 28, 16), farge: '#55612a', p: [0, -3.05, 4], s: [2.6, 0.55, 0.45] });
        d.push({ g: new THREE.SphereGeometry(1, 28, 16), farge: '#66722f', p: [0.2, -2.6, 3.95], s: [1.7, 0.45, 0.35] });
        return d;
    });
    return (
        <>
            <mesh geometry={g}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {fikset ? (
                <mesh position={[0, -2.5, 4.1]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.66, 0.66, 4.6, 28]} />
                    <meshLambertMaterial color="#e07a45" />
                </mesh>
            ) : (
                <mesh geometry={skar}>
                    <meshLambertMaterial vertexColors />
                </mesh>
            )}
        </>
    );
}

/** Dårlig luft som stiger fra røret og opp i salen. */
function DarligLuft({ playing }: { playing: boolean }) {
    const kart = useMemo(() => myktKart(), []);
    const ref = useRef<THREE.Group>(null);
    const t = useRef(4);
    useFrame((_, raw) => {
        if (playing) t.current += Math.min(raw, 0.05);
        ref.current?.children.forEach((c, i) => {
            const u = (t.current * 0.07 + i / 14) % 1;
            c.position.set((fro(i) - 0.5) * (1.5 + u * 17), -2.2 + u * 5.6, 4.5 - u * 2.5);
            c.scale.setScalar(1.1 + u * 3);
            (c as THREE.Sprite).material.opacity = 0.6 * Math.sin(u * Math.PI);
        });
    });
    return (
        <group ref={ref}>
            {Array.from({ length: 14 }, (_, i) => (
                <sprite key={i}>
                    <spriteMaterial map={kart} color="#8a9a3a" transparent depthWrite={false} />
                </sprite>
            ))}
        </group>
    );
}

/** Vask til venstre, gryte i midten og brev til høyre. */
function Arbeid() {
    const g = useSamlet(() => {
        const d: Del[] = [];
        // Vaskebalje og snor med tøy
        d.push({ g: sylinder(0.85, 0.7, 0.7, 28), farge: '#8a5a34', p: [-4.6, 0.35, 2.6] });
        d.push({ g: sylinder(0.78, 0.78, 0.05, 28), farge: '#dbeafe', p: [-4.6, 0.7, 2.6] });
        for (const x of [-6.6, -2.7]) d.push({ g: sylinder(0.06, 0.06, 2.6, 8), farge: '#6b4426', p: [x, 1.3, 1.2] });
        d.push({ g: boks(3.9, 0.04, 0.04), farge: '#475569', p: [-4.65, 2.5, 1.2] });
        for (const x of [-5.9, -4.7, -3.5]) d.push({ g: boks(0.95, 1.2, 0.04), farge: '#ffffff', p: [x, 1.88, 1.2] });
        d.push(...pleier(-5.9, 2.7));
        // Gryta
        d.push({ g: boks(1.5, 0.8, 1), farge: '#6b7280', p: [0.4, 0.4, 2.3] });
        d.push({ g: sylinder(0.52, 0.44, 0.55, 28), farge: '#1f2937', p: [0.4, 1.07, 2.3] });
        d.push({ g: sylinder(0.47, 0.47, 0.03, 28), farge: '#d97706', p: [0.4, 1.35, 2.3] });
        d.push(...pleier(1.55, 1.9, '#5b4a6b'));
        // Bordet med brevet
        d.push({ g: boks(1.8, 0.1, 0.9), farge: '#8a5a34', p: [5, 0.9, 2.4] });
        for (const x of [4.2, 5.8]) d.push({ g: boks(0.1, 0.9, 0.8), farge: '#6b4426', p: [x, 0.45, 2.4] });
        d.push({ g: boks(0.62, 0.02, 0.45), farge: '#ffffff', p: [4.9, 0.97, 2.55], r: [0, 0.2, 0] });
        d.push({ g: boks(0.05, 0.34, 0.03), farge: '#1f2937', p: [5.3, 1.1, 2.5], r: [0, 0, -0.5] });
        d.push(...pleier(5, 1.5, '#3f5b5b'));
        return d;
    });
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

/** Nightingale. Med lampe går hun langs sengene. */
function Nightingale({ lampe, playing }: { lampe: boolean; playing: boolean }) {
    const g = useSamlet(() => [
        ...pleier(0, 0, '#1f2937'),
        { g: boks(0.13, 0.13, 0.55), farge: '#1f2937', p: [0.34, 1.25, 0.28] },
    ]);
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, raw) => {
        if (playing) t.current += Math.min(raw, 0.05);
        // Går et stykke bortover mellom sengene og blir stående.
        if (ref.current) ref.current.position.x = lampe ? -2 + rolig(t.current, 5) * 0.42 : -1.6;
    });
    return (
        <group ref={ref} position={[-1, 0, 0.2]} scale={1.12}>
            <mesh geometry={g}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {lampe && (
                <>
                    <mesh position={[0.34, 1.06, 0.6]}>
                        <cylinderGeometry args={[0.13, 0.11, 0.3, 20]} />
                        <meshBasicMaterial color="#ffe08a" />
                    </mesh>
                    <mesh position={[0.34, 1.23, 0.6]}>
                        <cylinderGeometry args={[0.03, 0.13, 0.07, 20]} />
                        <meshBasicMaterial color="#8a6420" />
                    </mesh>
                    <pointLight position={[0.4, 1.3, 1]} color="#ffb867" intensity={13} distance={11} />
                </>
            )}
        </group>
    );
}

/** Suppeskåla på bordet, til beaten om maten. */
function Mat() {
    const g = useSamlet(() => [
        { g: boks(3.2, 0.12, 1.4), farge: '#8a5a34', p: [0.6, 0.95, 2.6] },
        { g: boks(0.12, 0.95, 1.2), farge: '#6b4426', p: [-0.8, 0.47, 2.6] },
        { g: boks(0.12, 0.95, 1.2), farge: '#6b4426', p: [2, 0.47, 2.6] },
        { g: sylinder(0.46, 0.26, 0.28, 32), farge: '#e2e8f0', p: [0, 1.15, 2.7] },
        { g: sylinder(0.41, 0.41, 0.03, 32), farge: '#8b7a3f', p: [0, 1.29, 2.7] },
        { g: new THREE.SphereGeometry(0.34, 24, 16), farge: '#a16b32', p: [1.25, 1.17, 2.6], s: [1.5, 0.7, 0.9] },
    ]);
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

function NattLys({ natt }: { natt: boolean }) {
    // Et svakt varmt fyll-lys inne i salen om dagen.
    const ref = useRef<THREE.PointLight>(null);
    useFrame((_, raw) => {
        if (ref.current) ref.current.intensity = damp(ref.current.intensity, natt ? 0 : 30, 3, Math.min(raw, 0.05));
    });
    return <pointLight ref={ref} position={[0, 4, 3]} color="#fff1d0" intensity={natt ? 0 : 30} distance={26} />;
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, (b, t) => kameraFor(modus, b, t));
    const natt = modus === 'lampe' && beat === 3;
    const kloakk = modus === 'kloakk';
    const fikset = kloakk && beat === 3;
    return (
        <>
            <Himmel type={natt ? 'kveld' : 'ettermiddag'} />
            <NattLys natt={natt} />
            <Sal />
            <Luker apne={fikset} />
            {kloakk && <Ror fikset={fikset} />}
            {kloakk && beat === 2 && <DarligLuft playing={playing} />}
            {modus === 'lampe' && beat >= 1 && beat !== 2 && <Nightingale lampe={natt} playing={playing} />}
            {modus === 'lampe' && beat === 2 && <Arbeid />}
            {kloakk && beat === 1 && <Mat />}
            {modus === 'lampe' && beat === 1 && <Merke pos={[-1.6, 2.7, 0.2]} tekst="Florence Nightingale" />}
            {modus === 'lampe' && beat === 2 && (
                <>
                    <Merke pos={[-4.6, 3.1, 1.2]} tekst="Vask" />
                    <Merke pos={[0.6, 3.1, 1.2]} tekst="Bedre mat" />
                    <Merke pos={[5, 3.1, 1.2]} tekst="Brev hjem" />
                </>
            )}
            {kloakk && beat === 1 && <Merke pos={[0.6, 2.5, 2.6]} tekst="Dårlig mat?" />}
            {kloakk && beat === 2 && (
                <>
                    <Merke pos={[0, -4.05, 4.4]} tekst="Ødelagt kloakk" farge="#4d5a1f" />
                    <Merke pos={[7.6, 2.9, 2]} tekst="Dårlig luft" farge="#4d5a1f" />
                </>
            )}
            {fikset && (
                <>
                    <Merke pos={[0, -4.05, 4.4]} tekst="Kloakken er fikset" farge="#0f766e" />
                    <Merke pos={[-7.6, 2.9, -2]} tekst="Frisk luft" farge="#0f766e" />
                </>
            )}
        </>
    );
}

const FIGURER = Array.from({ length: 38 }, (_, i) => i);

export function KrimSykehus({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'lampe';
    const natt = modus === 'lampe' && beat === 3;
    return (
        <div className="absolute inset-0 overflow-hidden">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            {natt && (
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(circle at 50% 56%, rgba(255,190,90,0.12) 0%, rgba(10,14,38,0.35) 34%, rgba(8,10,30,0.78) 80%)',
                    }}
                />
            )}
            <Overskrift tekst={OVERSKRIFT[modus][beat] ?? ''} />
            {modus === 'lampe' && beat === 0 && (
                <Oversiktskart
                    stor
                    plassering="nede-venstre"
                    etikett="Scutari, ved dagens Istanbul"
                    utsnitt={[
                        [28.3, 40.5],
                        [29.7, 41.5],
                    ]}
                    omrade={[
                        [22, 36.5],
                        [40, 47],
                    ]}
                />
            )}
            {modus === 'lampe' && beat === 1 && (
                <Kort hoyre="4%" topp="27%" bredde={330}>
                    <div style={{ fontSize: 28, fontWeight: 800 }}>38 sykepleiere</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 5, marginTop: 10 }}>
                        {FIGURER.map((i) => (
                            <svg key={i} viewBox="0 0 20 30" style={{ width: '100%' }}>
                                <circle cx={10} cy={6} r={5} fill="#d9a582" />
                                <path d="M10 10 L18 29 L2 29 Z" fill="#475569" />
                            </svg>
                        ))}
                    </div>
                    <div style={{ marginTop: 12, fontSize: 25, fontWeight: 800, color: '#b91c1c' }}>
                        Lus, og det meste mangler
                    </div>
                </Kort>
            )}
            {modus === 'kloakk' && beat === 0 && (
                <Kort hoyre="4%" topp="25%" bredde={340}>
                    <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1, color: '#b91c1c' }}>42 %</div>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>dødelighet på sykehuset</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 6, marginTop: 12 }}>
                        {Array.from({ length: 100 }, (_, i) => (
                            <span
                                key={i}
                                style={{
                                    height: 16,
                                    borderRadius: 8,
                                    background: i < 42 ? '#b91c1c' : '#cbd5e1',
                                }}
                            />
                        ))}
                    </div>
                </Kort>
            )}
            {modus === 'kloakk' && beat === 3 && (
                <Kort hoyre="3%" topp="25%" bredde={270}>
                    <div className="flex items-center gap-3">
                        <svg viewBox="0 0 40 60" style={{ width: 40, flexShrink: 0 }}>
                            <path d="M14 0 H26 V34 H38 L20 60 L2 34 H14 Z" fill="#0f766e" />
                        </svg>
                        <span style={{ fontSize: 25, fontWeight: 800, lineHeight: 1.2 }}>
                            Dødeligheten begynner å synke
                        </span>
                    </div>
                </Kort>
            )}
        </div>
    );
}
