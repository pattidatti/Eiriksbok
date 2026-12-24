import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Skilt } from './felles';

/** Nightingales runde diagram, tegnet som skisse: ett kakestykke per måned, farger for dødsårsak. */

const OVERSKRIFT = [
    'Et diagram som en kake',
    'Ett stykke for hver måned',
    'Sykdom tok langt flere liv enn sår',
    '1860: en skole for sykepleiere',
];

const SYKDOM = [170, 205, 240, 285, 318, 330, 300, 262, 228, 200, 172, 150];
const SAR = [70, 84, 96, 90, 82, 78, 74, 80, 88, 92, 72, 60];
const CX = 560;
const CY = 512;

function stykke(i: number, r: number) {
    const a = (i * Math.PI) / 6 - Math.PI;
    const b = a + Math.PI / 6;
    return `M ${CX} ${CY} L ${CX + Math.cos(a) * r} ${CY + Math.sin(a) * r} A ${r} ${r} 0 0 1 ${CX + Math.cos(b) * r} ${CY + Math.sin(b) * r} Z`;
}

export function KrimRose({ beat, playing }: VisualProps) {
    const skole = beat === 3;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#3f5a4c' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                {/* Arket på skrivebordet */}
                <rect x={110} y={165} width={900} height={715} rx={8} fill="#2c4036" transform="translate(14 14)" />
                <rect x={110} y={165} width={900} height={715} rx={8} fill="#fbf3dc" />
                <circle cx={CX} cy={CY} r={328} fill="none" stroke="#c9b78c" strokeWidth={4} />
                {SYKDOM.map((r, i) => (
                    <motion.path
                        key={`s${i}`}
                        d={stykke(i, r)}
                        fill={beat === 0 ? '#e9dcb4' : '#6d9fc0'}
                        stroke="#4a3b22"
                        strokeWidth={4}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4, delay: playing && beat < 2 ? i * 0.14 : 0 }}
                    />
                ))}
                {beat >= 1 &&
                    SAR.map((r, i) => (
                        <motion.path
                            key={`r${i}`}
                            d={stykke(i, r)}
                            fill="#d0604f"
                            stroke="#4a3b22"
                            strokeWidth={3}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: beat === 2 ? 1 : 0.95 }}
                            transition={{ delay: playing && beat === 1 ? 1.8 : 0 }}
                        />
                    ))}
                <text x={135} y={866} fontSize={30} fontWeight={600} fill="#5b4a2b">
                    Skisse, ikke ekte størrelser
                </text>

                {/* Pennen */}
                {beat === 0 && (
                    <g transform="translate(905 610) rotate(38)">
                        <path d="M0 0 L16 -46 L-16 -46 Z" fill="#1f2937" />
                        <rect x={-14} y={-250} width={28} height={206} rx={10} fill="#8a4f25" />
                    </g>
                )}
                {beat === 0 && <Skilt x={1300} y={420} linjer={['Nightingales', 'runde diagram']} farge="#3b2a12" str={44} />}
                {beat === 1 && (
                    <>
                        <Skilt x={1300} y={330} linjer={['Ett stykke', '= én måned']} farge="#3b2a12" str={44} />
                        <Skilt x={1300} y={520} linjer={['Sykdom']} farge="#1f5673" str={44} />
                        <circle cx={1150} cy={520} r={30} fill="#6d9fc0" stroke="#fbf3dc" strokeWidth={5} />
                        <Skilt x={1300} y={640} linjer={['Sår']} farge="#9f3526" str={44} />
                        <circle cx={1150} cy={640} r={30} fill="#d0604f" stroke="#fbf3dc" strokeWidth={5} />
                    </>
                )}
                {beat === 2 && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: playing ? 0.8 : 0 }}>
                        {/* Ett kakestykke, forstørret */}
                        <path d="M1300 800 L1110 330 A 507 507 0 0 1 1490 330 Z" fill="#6d9fc0" stroke="#fbf3dc" strokeWidth={7} />
                        <path d="M1300 800 L1248 672 A 138 138 0 0 1 1352 672 Z" fill="#d0604f" stroke="#fbf3dc" strokeWidth={6} />
                        <text x={1300} y={450} textAnchor="middle" fontSize={58} fontWeight={800} fill="#0f2f42">
                            Sykdom
                        </text>
                        <Skilt x={1470} y={720} linjer={['Sår']} farge="#9f3526" str={46} />
                        <text x={1300} y={858} textAnchor="middle" fontSize={34} fontWeight={600} fill="#fbf3dc">
                            Ett stykke, forstørret (skisse)
                        </text>
                    </motion.g>
                )}
                {skole && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: playing ? 1 : 0 }}>
                        <rect x={1070} y={470} width={460} height={300} fill="#b4623f" stroke="#fbf3dc" strokeWidth={6} />
                        <path d="M1050 470 L1300 340 L1550 470 Z" fill="#5b3a2a" stroke="#fbf3dc" strokeWidth={6} />
                        {[1110, 1200, 1360, 1450].map((x) => (
                            <rect key={x} x={x} y={530} width={50} height={80} rx={6} fill="#ffe6a3" />
                        ))}
                        <path d="M1262 770 V660 Q1300 620 1338 660 V770 Z" fill="#3b2418" />
                        {[1105, 1175, 1425, 1495].map((x) => (
                            <g key={x} transform={`translate(${x} 800)`}>
                                <path d="M0 -84 L34 30 H-34 Z" fill="#334155" />
                                <path d="M0 -60 L16 30 H-16 Z" fill="#f8fafc" />
                                <circle cx={0} cy={-98} r={22} fill="#d9a582" />
                                <path d="M-24 -102 Q0 -138 24 -102 Z" fill="#f8fafc" />
                            </g>
                        ))}
                        <Skilt x={1300} y={270} linjer={['Sykepleierskole', 'i London']} farge="#7a3418" str={42} />
                    </motion.g>
                )}
            </svg>
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
        </div>
    );
}
