import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/** DNA fra gravene: skikkene fulgte skipene, slektslinjene gjorde det i liten grad. */

const SERIF = 'Georgia, "Times New Roman", serif';
const LILLA = '#d873b5';
const TURKIS = '#4fc3b0';

function useHeliks() {
    return useMemo(() => {
        const a: string[] = [];
        const b: string[] = [];
        const trinn: { x: number; y1: number; y2: number }[] = [];
        for (let i = 0; i <= 120; i++) {
            const x = 300 + (i / 120) * 1000;
            const s = Math.sin((i / 120) * Math.PI * 7) * 74;
            a.push(`${x} ${450 + s}`);
            b.push(`${x} ${450 - s}`);
            if (i % 5 === 2 && Math.abs(s) > 18) trinn.push({ x, y1: 450 + s, y2: 450 - s });
        }
        return { a: `M${a.join('L')}`, b: `M${b.join('L')}`, trinn };
    }, []);
}

function Folk({ x, farge, y = 575 }: { x: number; farge: string; y?: number }) {
    return (
        <g>
            {[-84, 0, 84].map((d, i) => (
                <g key={d} transform={`translate(${x + d} ${y + (i === 1 ? 26 : 0)})`}>
                    <circle cx={0} cy={-136} r={32} fill={farge} />
                    <path d="M-40 0 Q-44 -98 0 -100 Q44 -98 40 0 Z" fill={farge} />
                </g>
            ))}
        </g>
    );
}

const SKIKKER = ['Språk', 'Guder', 'Skikker'];

export function FonikerneDna({ beat }: VisualProps) {
    const h = useHeliks();
    return (
        <svg
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
        >
            <defs>
                <radialGradient id="fon-lab" cx="0.5" cy="0.45" r="0.8">
                    <stop offset="0" stopColor="#1f3a5c" />
                    <stop offset="1" stopColor="#0c1a2e" />
                </radialGradient>
            </defs>
            <rect width={1600} height={900} fill="url(#fon-lab)" />
            <text
                x={800}
                y={94}
                textAnchor="middle"
                fontSize={58}
                fontWeight={700}
                fontFamily={SERIF}
                fill="#fdf6e3"
            >
                {
                    [
                        'DNA fra graver i koloniene',
                        'I liten grad i slekt',
                        'Kulturen spredte seg raskere',
                    ][Math.min(beat, 2)]
                }
            </text>
            {beat === 0 && (
                <g>
                    {h.trinn.map(({ x, y1, y2 }, i) => (
                        <motion.path
                            key={x}
                            d={`M${x} ${y1} L${x} ${y2}`}
                            stroke={i % 2 ? '#e8b54a' : '#8fc7dd'}
                            strokeWidth={9}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 + i * 0.07 }}
                        />
                    ))}
                    <motion.path
                        d={h.a}
                        fill="none"
                        stroke={LILLA}
                        strokeWidth={16}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 2.2 }}
                    />
                    <motion.path
                        d={h.b}
                        fill="none"
                        stroke={TURKIS}
                        strokeWidth={16}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 2.2 }}
                    />
                    <text
                        x={800}
                        y={690}
                        textAnchor="middle"
                        fontSize={46}
                        fontWeight={700}
                        fill="#fdf6e3"
                    >
                        DNA viser hvem som er i slekt
                    </text>
                </g>
            )}
            {beat >= 1 && (
                <>
                    <Folk x={270} farge={LILLA} />
                    <Folk x={1330} farge={TURKIS} />
                    <text
                        x={270}
                        y={672}
                        textAnchor="middle"
                        fontSize={42}
                        fontWeight={700}
                        fill="#fdf6e3"
                    >
                        De første fønikerne
                    </text>
                    <text
                        x={1330}
                        y={672}
                        textAnchor="middle"
                        fontSize={42}
                        fontWeight={700}
                        fill="#fdf6e3"
                    >
                        Folk i koloniene senere
                    </text>
                </>
            )}
            {beat === 1 && (
                <g>
                    <motion.path
                        d="M430 495 H1170"
                        stroke="#e8b54a"
                        strokeWidth={12}
                        strokeDasharray="4 34"
                        strokeLinecap="round"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1.2 }}
                    />
                    <text
                        x={800}
                        y={440}
                        textAnchor="middle"
                        fontSize={46}
                        fontWeight={700}
                        fill="#fdf6e3"
                    >
                        Svake slektslinjer
                    </text>
                </g>
            )}
            {beat >= 2 &&
                SKIKKER.map((s, i) => {
                    const y = 210 + i * 116;
                    return (
                        <g key={s}>
                            <motion.path
                                d={`M420 ${y + 40} H1170 M1140 ${y + 16} L1172 ${y + 40} L1140 ${y + 64}`}
                                fill="none"
                                stroke="#e8b54a"
                                strokeWidth={9}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ delay: 0.3 + i * 0.5, duration: 1.2 }}
                            />
                            <motion.g
                                initial={{ opacity: 0, x: -300 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 + i * 0.5, duration: 1.2 }}
                            >
                                <rect
                                    x={670}
                                    y={y}
                                    width={260}
                                    height={80}
                                    rx={18}
                                    fill="#fffdf6"
                                />
                                <text
                                    x={800}
                                    y={y + 55}
                                    textAnchor="middle"
                                    fontSize={46}
                                    fontWeight={800}
                                    fill="#7b1f5c"
                                >
                                    {s}
                                </text>
                            </motion.g>
                        </g>
                    );
                })}
        </svg>
    );
}
