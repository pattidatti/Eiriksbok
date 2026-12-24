import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Skilt } from './felles';
import { fro } from './felles3d';

/** Balaklava: rytterne mot kanonene, og så de rundt 600 som figurer der halvparten er røde. */

const OVERSKRIFT = ['Sabler mot kanoner', 'Omtrent halvparten'];

/** En liten rytter til hest i fart mot høyre, i en rute på ca. 100 x 90. */
function Rytter({ jakke, hest }: { jakke: string; hest: string }) {
    return (
        <>
            <path d="M22 60 L4 82 M30 62 L20 88 M66 60 L86 80 M60 62 L74 88" stroke={hest} strokeWidth={6} strokeLinecap="round" />
            <ellipse cx={45} cy={54} rx={29} ry={13} fill={hest} />
            <path d="M62 56 L80 26 L99 34 L97 42 L86 41 L74 62 Z" fill={hest} />
            <path d="M18 48 Q2 46 0 62 Q10 54 20 56 Z" fill={hest} />
            <path d="M36 48 L38 22 Q46 14 54 22 L55 48 Z" fill={jakke} />
            <path d="M52 26 L70 18 L98 2" stroke={jakke} strokeWidth={6} strokeLinecap="round" fill="none" />
            <path d="M70 17 L104 -4" stroke="#e2e8f0" strokeWidth={4} strokeLinecap="round" />
            <circle cx={46} cy={9} r={8} fill="#d9a582" />
            <path d="M37 6 V-7 H55 V6 Z" fill="#1f2937" />
        </>
    );
}

const GLYF = 'M1 24 L6 15 H4 V10 H9 V6 a3 3 0 1 1 5 0 V10 H18 L22 5 L28 8 L27 11 L23 11 L21 17 L25 24 H22 L18 18 H9 L4 24 Z';
const KOL = 40;

const RYTTERE = Array.from({ length: 46 }, (_, i) => {
    const rad = Math.floor(i / 11.5);
    return { x: 30 + (i % 12) * 74 + fro(i) * 34, y: 415 + rad * 92 + fro(i + 60) * 22, s: 0.95 + rad * 0.2 };
}).sort((a, b) => a.y - b.y);

export function KrimRyttere({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0 overflow-hidden">
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <linearGradient id="krimryttere-himmel" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="#7896ad" />
                        <stop offset="1" stopColor="#f3e3c0" />
                    </linearGradient>
                </defs>
                <rect width={1600} height={900} fill="url(#krimryttere-himmel)" />
                {beat === 0 ? (
                    <>
                        <path d="M0 400 Q260 210 620 370 T1240 330 T1600 300 V900 H0 Z" fill="#a3a477" />
                        <path d="M0 440 Q800 390 1600 430 V900 H0 Z" fill="#c6b884" />
                        <motion.g
                            initial={{ x: -260 }}
                            animate={{ x: 0 }}
                            transition={{ duration: playing ? 5 : 0, ease: 'easeOut' }}
                        >
                            {RYTTERE.map((r, i) => (
                                <g key={i} transform={`translate(${r.x} ${r.y}) scale(${r.s})`}>
                                    <Rytter jakke={i % 3 ? '#b91c1c' : '#1e3a8a'} hest={['#5b3a20', '#7c5230', '#3b2a22'][i % 3]} />
                                </g>
                            ))}
                        </motion.g>
                        {[0, 1, 2, 3, 4].map((i) => (
                            <g key={i} transform={`translate(${1350 + (i % 2) * 40} ${430 + i * 84}) scale(${0.95 + i * 0.1})`}>
                                <path d="M20 40 L96 66" stroke="#3f6212" strokeWidth={14} strokeLinecap="round" />
                                <path d="M-64 22 L40 34 L42 10 L-62 8 Z" fill="#334155" />
                                <circle cx={16} cy={46} r={27} fill="none" stroke="#3b2616" strokeWidth={8} />
                                <path d="M16 19 V73 M-11 46 H43 M-3 27 L35 65 M35 27 L-3 65" stroke="#3b2616" strokeWidth={4} />
                            </g>
                        ))}
                        <Skilt x={430} y={270} linjer={['Rundt 600 britiske ryttere']} farge="#991b1b" />
                        <Skilt x={1330} y={330} linjer={['Russiske kanoner']} farge="#3f6212" />
                    </>
                ) : (
                    <>
                        <rect x={130} y={170} width={1340} height={570} rx={20} fill="#fffdf6" />
                        {Array.from({ length: 600 }, (_, i) => (
                            <motion.path
                                key={i}
                                d={GLYF}
                                transform={`translate(${158 + (i % KOL) * 32.3} ${190 + Math.floor(i / KOL) * 36})`}
                                initial={{ fill: '#64748b' }}
                                animate={{ fill: i < 300 ? '#b91c1c' : '#64748b' }}
                                transition={{ duration: 0.3, delay: playing ? 0.3 + Math.floor(i / KOL) * 0.12 : 0 }}
                            />
                        ))}
                        <Skilt x={500} y={815} linjer={['Drept, skadet eller tatt til fange']} farge="#b91c1c" str={36} />
                        <Skilt x={1200} y={815} linjer={['De andre rytterne']} farge="#475569" str={36} />
                    </>
                )}
            </svg>
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
        </div>
    );
}
