import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Teller } from '../shared';
import { lerretTekstur, useKamera, v, type Kameramål } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Stua med fjernsynet, i tre modus. TV-skjermen viser det stemmen forteller.
 * «verden»: bøker og plater på bordet, så TV-en som sprer protesten fra land til land.
 * «tet»: nyhetene om Vietnamkrigen kommer hjem i stua.
 * «senere»: 1970-tallsstua, der de mørke sidene og høyrebølgen kommer på skjermen.
 * Ingen vold vises, bare overskrifter og enkle tegninger på skjermen.
 */

type Modus = 'verden' | 'tet' | 'senere';

const KAMERA: Kameramål = (beat, t) => {
    const nær = beat % 2 === 1;
    return nær
        ? { pos: v(1.2, 3.1, 5.2 + rolig(t) * 0.05), se: v(0, 2.6, -3.6) }
        : { pos: v(-1.8 + rolig(t) * 0.05, 3.4, 6.0), se: v(0, 2.2, -3.2) };
};

const ROM: Record<Modus, { vegg: string; gulv: string; sofa: string }> = {
    verden: { vegg: '#e8dcc4', gulv: '#c9a27a', sofa: '#4d7c8a' },
    tet: { vegg: '#dfe5d6', gulv: '#b88c62', sofa: '#7a5c3e' },
    senere: { vegg: '#f2c57c', gulv: '#9a6b44', sofa: '#b45309' },
};

type Skjerm = { linjer: string[]; farge?: string; tegning?: 'nett' | 'vind' | 'av' };

const SKJERM: Record<Modus, Skjerm[]> = {
    verden: [
        { linjer: [], tegning: 'av' },
        { linjer: ['NYHETENE'] },
        { linjer: ['PROTEST'], tegning: 'nett' },
        { linjer: ['THE WHOLE WORLD', 'IS WATCHING'] },
    ],
    tet: [
        { linjer: ['TAPTE MILITÆRT.', 'MEN LEDERNE', 'HADDE SAGT:', 'SNART VUNNET'] },
        { linjer: ['TET-OFFENSIVEN'], farge: '#fca5a5' },
        { linjer: ['VIETNAM', 'FEBRUAR 1968'], farge: '#fca5a5' },
        { linjer: ['JOHNSON:', 'STILLER IKKE', 'TIL VALG IGJEN'] },
        { linjer: ['CHICAGO:', 'PROTEST', 'MOT KRIGEN'] },
    ],
    senere: [
        { linjer: ['NOEN FÅ:', 'VOLD'], farge: '#fca5a5' },
        { linjer: ['VEST-TYSKLAND:', 'RAF'], farge: '#fca5a5' },
        { linjer: ['DE UNGE:', 'STATEN BESTEMMER', 'FOR MYE'] },
        { linjer: ['HØYRESIDEN:', 'FORMYNDERSTATEN'] },
        { linjer: [], tegning: 'vind' },
    ],
};

function tegnSkjerm(s: Skjerm) {
    return (g: CanvasRenderingContext2D) => {
        const B = 640;
        const H = 480;
        if (s.tegning === 'av') {
            g.fillStyle = '#1f2421';
            g.fillRect(0, 0, B, H);
            return;
        }
        const grad = g.createRadialGradient(B / 2, H / 2, 40, B / 2, H / 2, 380);
        grad.addColorStop(0, '#5f6b68');
        grad.addColorStop(1, '#232a28');
        g.fillStyle = grad;
        g.fillRect(0, 0, B, H);
        g.fillStyle = s.farge ?? '#f1f5f9';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        if (s.tegning === 'nett') {
            // Land som prikker, koblet sammen: protesten går fra land til land samme kveld.
            const pkt = [
                [120, 300],
                [260, 220],
                [400, 330],
                [520, 230],
                [330, 400],
            ];
            g.strokeStyle = '#fcd34d';
            g.lineWidth = 6;
            for (let i = 1; i < pkt.length; i++) {
                g.beginPath();
                g.moveTo(pkt[0][0], pkt[0][1]);
                g.lineTo(pkt[i][0], pkt[i][1]);
                g.stroke();
            }
            g.fillStyle = '#fcd34d';
            for (const [x, y] of pkt) {
                g.beginPath();
                g.arc(x, y, 18, 0, Math.PI * 2);
                g.fill();
            }
            g.fillStyle = '#f1f5f9';
            g.font = '900 72px sans-serif';
            g.fillText('PROTEST', B / 2, 100);
            return;
        }
        if (s.tegning === 'vind') {
            g.font = '900 56px sans-serif';
            g.fillStyle = '#fca5a5';
            g.fillText('VENSTREVIND', B / 2, 120);
            g.strokeStyle = '#f1f5f9';
            g.lineWidth = 12;
            g.beginPath();
            g.moveTo(B / 2, 170);
            g.lineTo(B / 2, 300);
            g.stroke();
            g.beginPath();
            g.moveTo(B / 2 - 40, 260);
            g.lineTo(B / 2, 310);
            g.lineTo(B / 2 + 40, 260);
            g.stroke();
            g.fillStyle = '#93c5fd';
            g.fillText('HØYREBØLGE', B / 2, 380);
            return;
        }
        const lengst = Math.max(...s.linjer.map((l) => l.length));
        const str = Math.min(H / (s.linjer.length + 1), (B * 0.9) / (lengst * 0.62));
        g.font = `900 ${Math.round(str)}px sans-serif`;
        s.linjer.forEach((l, i) => {
            g.fillText(l, B / 2, (H / (s.linjer.length + 1)) * (i + 1));
        });
    };
}

function Fjernsyn({ skjerm }: { skjerm: Skjerm }) {
    const tek = useMemo(() => lerretTekstur(640, 480, tegnSkjerm(skjerm)), [skjerm]);
    useEffect(() => () => tek.dispose(), [tek]);
    return (
        <group position={[0, 0, -3.6]}>
            {/* Bena og kassa */}
            {[-1.1, 1.1].map((x) => (
                <mesh key={x} position={[x, 0.5, 0]}>
                    <cylinderGeometry args={[0.06, 0.06, 1, 8]} />
                    <meshStandardMaterial color="#3f2a1d" />
                </mesh>
            ))}
            <mesh position={[0, 2.25, -0.3]}>
                <boxGeometry args={[3.4, 2.6, 1.6]} />
                <meshStandardMaterial color="#6b4423" flatShading />
            </mesh>
            <mesh position={[-0.25, 2.3, 0.52]}>
                <planeGeometry args={[2.6, 1.95]} />
                <meshStandardMaterial
                    map={tek}
                    emissive="#ffffff"
                    emissiveMap={tek}
                    emissiveIntensity={skjerm.tegning === 'av' ? 0 : 0.85}
                />
            </mesh>
            {[1.4, 1.4].map((x, i) => (
                <mesh key={i} position={[x, 2.7 - i * 0.6, 0.52]}>
                    <circleGeometry args={[0.14, 16]} />
                    <meshStandardMaterial color="#d6d3d1" />
                </mesh>
            ))}
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera(KAMERA, beat, playing);
    const rom = ROM[modus];
    const liste = SKJERM[modus];
    const skjerm = liste[Math.min(beat, liste.length - 1)];
    return (
        <>
            <color attach="background" args={[rom.vegg]} />
            <ambientLight intensity={0.9} />
            <hemisphereLight args={['#ffffff', '#b08860', 1.5]} />
            <directionalLight position={[4, 8, 6]} intensity={0.8} />
            {/* Gulv og vegger */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[30, 30]} />
                <meshStandardMaterial color={rom.gulv} />
            </mesh>
            <mesh position={[0, 5, -6]}>
                <planeGeometry args={[30, 10]} />
                <meshStandardMaterial color={rom.vegg} />
            </mesh>
            <mesh position={[-7, 5, 4]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[24, 10]} />
                <meshStandardMaterial color={rom.vegg} />
            </mesh>
            {/* Teppe */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.5]}>
                <planeGeometry args={[7, 5]} />
                <meshStandardMaterial color={modus === 'senere' ? '#ea580c' : '#9f1239'} />
            </mesh>
            <Fjernsyn skjerm={skjerm} />
            {/* Sofa med ryggen mot kameraet */}
            <group position={[0, 0, 3.4]}>
                <mesh position={[0, 0.55, 0]}>
                    <boxGeometry args={[4.6, 1.1, 1.6]} />
                    <meshStandardMaterial color={rom.sofa} flatShading />
                </mesh>
                <mesh position={[0, 1.4, 0.65]}>
                    <boxGeometry args={[4.6, 1.4, 0.4]} />
                    <meshStandardMaterial color={rom.sofa} flatShading />
                </mesh>
            </group>
            {/* Lite bord med bøker og plater */}
            <group position={[-3.6, 0, 0.4]}>
                <mesh position={[0, 0.9, 0]}>
                    <boxGeometry args={[1.8, 0.12, 1.2]} />
                    <meshStandardMaterial color="#5b3a22" />
                </mesh>
                <mesh position={[0, 0.45, 0]}>
                    <cylinderGeometry args={[0.1, 0.1, 0.9, 8]} />
                    <meshStandardMaterial color="#5b3a22" />
                </mesh>
                {['#dc2626', '#2563eb', '#16a34a'].map((f, i) => (
                    <mesh key={f} position={[-0.3, 1.02 + i * 0.12, 0]}>
                        <boxGeometry args={[0.8, 0.11, 0.55]} />
                        <meshStandardMaterial color={f} />
                    </mesh>
                ))}
                <mesh position={[0.45, 1.0, 0.1]} rotation={[0, 0.3, 0]}>
                    <boxGeometry args={[0.75, 0.04, 0.75]} />
                    <meshStandardMaterial color="#111827" />
                </mesh>
            </group>
            {/* Lampe */}
            <group position={[3.4, 0, -2.6]}>
                <mesh position={[0, 1.5, 0]}>
                    <cylinderGeometry args={[0.05, 0.05, 3, 8]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
                <mesh position={[0, 3.1, 0]}>
                    <coneGeometry args={[0.6, 0.7, 16, 1, true]} />
                    <meshStandardMaterial color="#fde68a" side={THREE.DoubleSide} />
                </mesh>
            </group>
        </>
    );
}

const TEKST: Record<Modus, string[]> = {
    verden: [
        'Studentene: mer fritid, nye tanker',
        'Fjernsynet',
        'Fra ett land til et annet, samme kveld',
        'Hele verden ser på',
    ],
    tet: [
        'Angriperne tapte militært. Lederne hadde sagt: snart vunnet',
        'På TV: det motsatte',
        'Februar 1968',
        '31. mars 1968',
        'Chicago, høsten 1968',
    ],
    senere: [
        'De mørke sidene: noen få gikk over til vold',
        'Terrorgruppen RAF i Vest-Tyskland',
        'En overraskende virkning',
        'Høyresiden fikk nye argumenter',
        'Venstrevinden bidro til en høyrebølge senere',
    ],
};

export function UngdomStue({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'verden';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const linjer = TEKST[modus];
    const tekst = linjer[Math.min(beat, linjer.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.1, far: 100, position: [-1.8, 3.4, 6.0] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute top-[6%] inset-x-0 flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${modus}-${beat}`}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: 0.3 }}
                        className="px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-3xl text-slate-900"
                        style={{ background: 'rgba(255,255,255,0.92)' }}
                    >
                        {tekst}
                    </motion.div>
                </AnimatePresence>
            </div>
            {modus === 'tet' && beat === 2 && (
                <div className="absolute right-[5%] bottom-[12%]">
                    <Teller
                        verdi={2100}
                        etikett="amerikanske soldater drept"
                        prefiks="ca. "
                        forsinkelse={0.6}
                        tone="rod"
                    />
                </div>
            )}
        </div>
    );
}
