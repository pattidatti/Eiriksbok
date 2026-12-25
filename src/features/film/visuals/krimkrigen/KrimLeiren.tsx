import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Himmel, Kontaktskygge } from '../../stil/Natur';
import { Overskrift } from '../../stil/Plakat';
import { boks, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Kort, Merke } from './felles';
import { damp, fro, v } from './felles3d';

/**
 * Den britiske leiren på Krim, november 1854, i regn og gjørme. Newman sitter foran teltet og
 * skriver. De seks døde vises bare som seks luer på en benk, og Newmans egen død som et tomt
 * bord med en slukket lampe.
 */

const OVERSKRIFT = [
    'Krim, november 1854',
    'Brevet hjem',
    'Seks døde kamerater',
    'Kolera smitter gjennom skittent vann',
    'To uker etter brevet',
];

/** Scenen sett fra høyden, bak avisforsiden. */
const TITTELBEAT = 9;

const TELT: [number, number, number][] = [
    [-0.4, -2.2, 1.15],
    [-7.5, -5, 1],
    [6.8, -5.5, 1],
    [-12.5, -11, 1],
    [-3.6, -12, 1],
    [4.4, -13, 1],
    [12.5, -11.5, 1],
    [-18, -19, 1],
    [-8, -20, 1],
    [1.5, -21, 1],
    [10.5, -20.5, 1],
    [20, -20, 1],
];

const LUER = [0, 1, 2, 3, 4, 5].map((i) => 2.5 + i * 0.62);

function kameraFor(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(-9 + rolig(t) * 0.35, 6.2, 17), se: v(0, 1.2, -4) };
        case 1:
            return { pos: v(-0.4, 2.5, 7.6), se: v(0.6, 1.25, 0) };
        case 2:
            return { pos: v(3.8, 2.5, 7.2), se: v(3.9, 0.9, 0.8) };
        case 3:
            return { pos: v(-4.6, 3, 7.6), se: v(-4.2, 0.4, 1.6) };
        case TITTELBEAT:
            return { pos: v(rolig(t) * 0.4, 15, 21), se: v(0, 0, -9) };
        default:
            return { pos: v(-0.6, 2.4, 6.6), se: v(-0.4, 1.1, 0) };
    }
}

function Leir() {
    const faste = useSamlet(() => {
        const d: Del[] = [];
        TELT.forEach(([x, z, s], i) => {
            d.push({
                g: kjegle(2.3, 3.3, 20),
                farge: i % 2 ? '#d8cfb8' : '#e6dcc4',
                p: [x, 1.65 * s, z],
                s: [s, s, s],
            });
            d.push({ g: sylinder(0.05, 0.05, 0.6, 6), farge: '#5b4632', p: [x, 3.5 * s, z] });
        });
        // Åpningen i Newmans telt
        d.push({ g: kjegle(0.72, 2, 3), farge: '#3b2f28', p: [-0.4, 1, 0.02], s: [1, 1, 0.35] });
        // Bordet hans
        d.push({ g: boks(1.7, 0.09, 0.8), farge: '#8a5a34', p: [0, 0.92, 1.4] });
        for (const x of [-0.72, 0.72])
            for (const z of [1.12, 1.68])
                d.push({ g: boks(0.09, 0.9, 0.09), farge: '#6b4426', p: [x, 0.45, z] });
        d.push({ g: boks(0.56, 0.02, 0.4), farge: '#fdf6e3', p: [0.12, 0.98, 1.45], r: [0, 0.15, 0] });
        // Benken med de seks luene
        d.push({ g: boks(4.2, 0.12, 0.7), farge: '#8a5a34', p: [4.05, 0.62, 1] });
        for (const x of [2.2, 5.9]) d.push({ g: boks(0.14, 0.6, 0.6), farge: '#6b4426', p: [x, 0.3, 1] });
        for (const x of LUER) {
            d.push({ g: sylinder(0.2, 0.22, 0.2, 24), farge: '#1e293b', p: [x, 0.79, 1] });
            d.push({ g: sylinder(0.226, 0.226, 0.06, 24), farge: '#b91c1c', p: [x, 0.74, 1] });
        }
        // Vanntønna og bøtta
        d.push({ g: sylinder(0.55, 0.5, 1.2, 20), farge: '#7a5230', p: [-5.6, 0.6, 1.2] });
        for (const y of [0.25, 0.95])
            d.push({ g: sylinder(0.57, 0.57, 0.08, 20), farge: '#374151', p: [-5.6, y, 1.2] });
        d.push({ g: sylinder(0.3, 0.22, 0.45, 18), farge: '#94a3b8', p: [-4.5, 0.22, 2.5] });
        // Åsene bak
        const kuppel = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
        for (const [x, z, r, h] of [
            [-34, -52, 30, 9],
            [6, -62, 38, 12],
            [42, -54, 28, 9],
        ])
            d.push({ g: kuppel, farge: '#7b7567', p: [x, 0, z], s: [r, h, r * 0.4] });
        return d;
    });
    return (
        <mesh geometry={faste}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

/** Newman på krakken bak bordet, med ansiktet mot oss. */
function Newman() {
    const g = useSamlet(() => [
        { g: boks(0.5, 0.5, 0.4), farge: '#5b4632', p: [0, 0.25, 0.5] },
        { g: sylinder(0.25, 0.32, 0.8, 18), farge: '#b91c1c', p: [0, 0.95, 0.55], r: [0.12, 0, 0] },
        { g: boks(0.13, 0.13, 0.62), farge: '#b91c1c', p: [0.32, 1.12, 0.95], r: [0.2, -0.3, 0] },
        { g: boks(0.13, 0.13, 0.62), farge: '#b91c1c', p: [-0.32, 1.12, 0.95], r: [0.2, 0.3, 0] },
        { g: new THREE.SphereGeometry(0.21, 32, 24), farge: '#d9a582', p: [0, 1.6, 0.66] },
        { g: sylinder(0.2, 0.22, 0.17, 24), farge: '#1e293b', p: [0, 1.79, 0.64], r: [0.15, 0, 0] },
    ]);
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

const DAMMER: [number, number, number, number][] = [
    [-4.2, 2.6, 1.5, 0.75],
    [2.2, 4.2, 1.6, 0.6],
    [-9, 3, 2.2, 0.9],
    [7.6, 0.4, 1.9, 0.8],
    [-2, -7, 2.6, 0.9],
    [-1.8, 6.4, 1.5, 0.5],
];

function Regn({ playing }: { playing: boolean }) {
    const ref = useRef<THREE.LineSegments>(null);
    const geo = useMemo(() => {
        const p: number[] = [];
        for (let i = 0; i < 420; i++) {
            const x = (fro(i) - 0.5) * 40;
            const z = 9 - fro(i + 500) * 34;
            const y = fro(i + 900) * 10;
            // To like lag over hverandre, så regnet går sømløst i ring.
            for (const lag of [0, 10]) p.push(x, y + lag, z, x - 0.05, y + lag - 0.55, z);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        return g;
    }, []);
    useFrame((_, raw) => {
        const m = ref.current;
        if (!m || !playing) return;
        m.position.y -= Math.min(raw, 0.05) * 13;
        if (m.position.y < -10) m.position.y += 10;
    });
    return (
        <lineSegments ref={ref} geometry={geo} frustumCulled={false}>
            <lineBasicMaterial color="#dbeafe" transparent opacity={0.5} />
        </lineSegments>
    );
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kameraFor);
    const lys = useRef<THREE.PointLight>(null);
    const tent = beat < 4;
    useFrame((_, raw) => {
        if (lys.current) lys.current.intensity = damp(lys.current.intensity, tent ? 14 : 0, 2, Math.min(raw, 0.05));
    });
    return (
        <>
            <Himmel type="kveld" />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[220, 180]} />
                <meshLambertMaterial color="#b0977a" />
            </mesh>
            {DAMMER.map(([x, z, a, b], i) => (
                <mesh key={i} position={[x, 0.015, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[a, b, 1]}>
                    <circleGeometry args={[1, 36]} />
                    <meshBasicMaterial color={i === 0 ? '#6f7d3c' : '#8f8aa0'} />
                </mesh>
            ))}
            {TELT.map(([x, z, s], i) => (
                <Kontaktskygge key={i} pos={[x, 0.01, z]} bredde={7 * s} dybde={6 * s} />
            ))}
            <Leir />
            {beat < 4 && <Newman />}
            {/* Lampa på bordet */}
            <mesh position={[-0.55, 1.13, 1.4]}>
                <cylinderGeometry args={[0.1, 0.12, 0.3, 16]} />
                <meshBasicMaterial color={tent ? '#ffdf8a' : '#475569'} />
            </mesh>
            <pointLight ref={lys} position={[-0.4, 1.5, 2]} color="#ffc56b" intensity={14} distance={9} />
            {/* Det skitne vannet i tønna */}
            <mesh position={[-5.6, 1.21, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.49, 32]} />
                <meshBasicMaterial color="#6f7d3c" />
            </mesh>
            <Regn playing={playing} />
            {beat === 2 && <Merke pos={[4.05, 1.65, 1]} tekst="Seks tomme luer" />}
            {beat === 3 && <Merke pos={[-4.2, -0.15, 3.6]} tekst="Skittent vann" farge="#4d5a1f" />}
        </>
    );
}

/** Tittelen som forsiden på en avis, over leiren sett fra høyden. */
function Forside({ beat }: { beat: number }) {
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
                initial={{ opacity: 0, rotate: -9, scale: 0.8 }}
                animate={{ opacity: 1, rotate: -2, scale: 1 }}
                transition={{ duration: 1 }}
                style={{
                    width: 640,
                    padding: '20px 34px 24px',
                    background: '#f7efdb',
                    color: '#1c1917',
                    boxShadow: '0 22px 50px rgba(0,0,0,0.55)',
                    fontFamily: 'Georgia, "Times New Roman", serif',
                    textAlign: 'center',
                }}
            >
                <div style={{ borderTop: '5px double #1c1917', borderBottom: '2px solid #1c1917', padding: '10px 0' }}>
                    <div style={{ fontSize: 76, fontWeight: 900, letterSpacing: 2, lineHeight: 1.05 }}>
                        KRIMKRIGEN
                    </div>
                </div>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: beat >= 1 ? 1 : 0 }}
                    style={{ marginTop: 14, fontSize: 31, fontWeight: 700 }}
                >
                    1853-1856: krigen folk kunne følge i avisen
                </motion.div>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: beat >= 2 ? 1 : 0 }}
                    style={{ marginTop: 6, fontSize: 28, fontWeight: 700, color: '#991b1b' }}
                >
                    De fleste døde av sykdom
                </motion.div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginTop: 16 }}>
                    {[0, 1, 2].map((k) => (
                        <div key={k}>
                            {[100, 92, 97, 60].map((b, i) => (
                                <div key={i} style={{ height: 6, width: `${b}%`, background: '#a8a08e', marginBottom: 7 }} />
                            ))}
                        </div>
                    ))}
                </div>
            </motion.div>
            <div style={{ height: 76, marginTop: 24 }}>
                {beat >= 2 && (
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-3xl font-black"
                        style={{ padding: '14px 26px', borderRadius: 16, background: '#fcd34d', color: '#0f172a' }}
                    >
                        Hva skjedde da folk hjemme fikk vite det?
                    </motion.div>
                )}
            </div>
        </div>
    );
}

export function KrimLeiren({ beat, playing, props }: VisualProps<{ modus?: 'brev' | 'tittel' }>) {
    if (props.modus === 'tittel')
        return (
            <div className="absolute inset-0 overflow-hidden">
                <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                    <Scene beat={TITTELBEAT} playing={playing} />
                </Canvas>
                <Forside beat={beat} />
            </div>
        );
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
            {beat === 1 && (
                <Kort hoyre="4%" topp="23%" bredde={330}>
                    <div style={{ fontFamily: 'Georgia, serif', fontSize: 27, lineHeight: 1.35 }}>
                        «Det er svært lite vann, og det er fullt av gjørme.»
                    </div>
                    <div style={{ marginTop: 10, fontSize: 20, fontWeight: 700, color: '#475569' }}>
                        Frederick Newman
                    </div>
                </Kort>
            )}
            {beat === 4 && (
                <Kort hoyre="5%" topp="34%" bredde={300}>
                    <div style={{ fontSize: 26, fontWeight: 800 }}>Frederick Newman</div>
                    <div style={{ marginTop: 6, fontSize: 24 }}>Død av feber</div>
                </Kort>
            )}
        </div>
    );
}
