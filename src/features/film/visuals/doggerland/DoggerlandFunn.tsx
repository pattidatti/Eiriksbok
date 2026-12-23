import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Tegning, Tittel, Vis } from './felles';

/** Funnene på et mørkt bord, ett nytt for hver replikk. Tegninger, ikke bilder av selve funnene. */

const LYS = '#fdf6e3';
const BEIN = '#e9dab4';
const KANT = '#6b5632';

function Rute({
    x,
    tekst,
    under,
    ny,
    children,
}: {
    x: number;
    tekst: string;
    under?: string;
    ny: boolean;
    children: ReactNode;
}) {
    return (
        <g transform={`translate(${x} 0)`}>
            <motion.g
                initial={{ y: 60 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
            >
                <ellipse cx={0} cy={440} rx={172} ry={250} fill={LYS} opacity={ny ? 0.2 : 0.07} />
                {children}
            </motion.g>
            <text x={0} y={756} textAnchor="middle" fontSize={36} fontWeight={800} fill={LYS}>
                {tekst}
            </text>
            {under && (
                <text
                    x={0}
                    y={802}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={600}
                    fill="#cfe5e2"
                >
                    {under}
                </text>
            )}
        </g>
    );
}

export function DoggerlandFunn({ beat }: VisualProps) {
    return (
        <Tegning bakgrunn="linear-gradient(#17383d, #0f262b)">
            <Tittel tekst="Funnet på havbunnen" farge={LYS} />
            <motion.g
                initial={{ x: (3 - Math.max(0, beat - 1)) * 195 }}
                animate={{ x: (3 - beat) * 195 }}
                transition={{ duration: 1, ease: 'easeInOut' }}
            >
                <Vis vis>
                    <Rute x={215} tekst="Mammutknokler" ny={beat === 0}>
                        {/* Støttann og en stor knokkel */}
                        <path
                            d="M -120 560 C -170 380 -80 230 70 232 C 96 232 104 252 78 258 C -30 276 -86 390 -62 560 C -66 590 -114 590 -120 560 Z"
                            fill="#f1e4c3"
                            stroke={KANT}
                            strokeWidth={6}
                        />
                        <path
                            d="M -84 540 C -110 400 -50 290 40 256"
                            fill="none"
                            stroke="#c9b27e"
                            strokeWidth={6}
                            strokeLinecap="round"
                        />
                        <g transform="rotate(18 60 470)">
                            <path
                                d="M 30 350 C 8 320 50 300 62 326 C 76 300 116 322 94 352 L 88 590 C 112 622 72 642 60 616 C 48 642 8 620 34 588 Z"
                                fill={BEIN}
                                stroke={KANT}
                                strokeWidth={6}
                            />
                        </g>
                    </Rute>
                </Vis>
                <Vis vis={beat >= 1}>
                    <Rute x={605} tekst="Redskaper" under="av flint og bein" ny={beat === 1}>
                        <path
                            d="M -96 640 L -124 470 L -92 300 L -66 250 L -44 310 L -30 480 L -58 640 Z"
                            fill="#5b6b78"
                            stroke="#1f2a33"
                            strokeWidth={6}
                            strokeLinejoin="round"
                        />
                        <path
                            d="M -66 250 L -80 470 L -76 640 M -80 470 L -124 470 M -80 470 L -30 480 M -84 370 L -44 330"
                            fill="none"
                            stroke="#a9b8c4"
                            strokeWidth={5}
                        />
                        <path
                            d="M 60 250 L 80 340 L 116 366 L 84 382 L 86 440 L 120 466 L 86 482 L 86 530 L 116 556 L 84 570 L 78 640 L 44 640 L 44 340 Z"
                            fill={BEIN}
                            stroke={KANT}
                            strokeWidth={6}
                            strokeLinejoin="round"
                        />
                    </Rute>
                </Vis>
                <Vis vis={beat >= 2}>
                    <Rute
                        x={995}
                        tekst="Pyntet hvalbein"
                        under="9 500 år før nåtid"
                        ny={beat === 2}
                    >
                        <path
                            d="M -56 640 C -84 520 -78 370 -40 252 C -20 226 34 228 48 258 C 78 380 76 520 50 640 C 20 662 -26 662 -56 640 Z"
                            fill="#efe3c6"
                            stroke={KANT}
                            strokeWidth={6}
                        />
                        <circle
                            cx={2}
                            cy={410}
                            r={30}
                            fill="#17383d"
                            stroke={KANT}
                            strokeWidth={6}
                        />
                        {[480, 510, 540].map((y) => (
                            <path
                                key={y}
                                d={`M -58 ${y} L -34 ${y + 16} L -10 ${y} L 14 ${y + 16} L 38 ${y} L 56 ${y + 14}`}
                                fill="none"
                                stroke="#7a5a2c"
                                strokeWidth={6}
                            />
                        ))}
                    </Rute>
                </Vis>
                <Vis vis={beat >= 3}>
                    <Rute x={1385} tekst="Risset mønster" under="i storfeknokkel" ny={beat === 3}>
                        <path
                            d="M -92 300 C -70 262 60 252 98 290 L 82 470 L 104 600 C 60 648 -56 640 -96 596 L -78 450 Z"
                            fill={BEIN}
                            stroke={KANT}
                            strokeWidth={6}
                            strokeLinejoin="round"
                        />
                        {[330, 385, 440, 495, 550].map((y, i) => (
                            <motion.path
                                key={y}
                                d={`M -66 ${y} L -40 ${y + 26} L -14 ${y} L 12 ${y + 26} L 38 ${y} L 66 ${y + 26}`}
                                fill="none"
                                stroke="#5a3d17"
                                strokeWidth={7}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ delay: 0.8 + i * 0.4, duration: 0.6 }}
                            />
                        ))}
                    </Rute>
                </Vis>
            </motion.g>
            <text x={1570} y={872} textAnchor="end" fontSize={28} fontWeight={600} fill="#cfe5e2">
                Tegninger, ikke bilder av funnene
            </text>
        </Tegning>
    );
}
