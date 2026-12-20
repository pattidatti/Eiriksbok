import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';
import { RockOverskrift } from './RockOverskrift';

/**
 * Arven, på en tidslinje fra 1950 til 1970. Først Norges første rockeinnspilling (1958) og de
 * norske stjernene, så rockabillyens korte storhetstid (1954 til 1958, toppår 1956), så rocken
 * i Norge gjennom 1950- og 1960-tallet, og til slutt ungdomsopprøret i 1968.
 */

const X0 = 180;
const X1 = 1460;
const AAR0 = 1950;
const AAR1 = 1970;
const x = (aar: number) => X0 + ((aar - AAR0) / (AAR1 - AAR0)) * (X1 - X0);
const AKSE_Y = 800;

const OVERSKRIFT = [
    '1958: første norske rockeinnspilling',
    'Norske rockestjerner',
    'Rockabilly: fra 1954 til 1958',
    'Norge: 1950- og 1960-tallet',
    '1968: ungdomsopprøret',
];

function Band({
    fra,
    til,
    y,
    farge,
    tekst,
    dempet,
}: {
    fra: number;
    til: number;
    y: number;
    farge: string;
    tekst: string;
    dempet: boolean;
}) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: dempet ? 0.6 : 1 }} transition={{ duration: 0.6 }}>
            <motion.rect
                x={x(fra)}
                y={y - 34}
                height={68}
                rx={16}
                fill={farge}
                initial={{ width: 0 }}
                animate={{ width: x(til) - x(fra) }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
            />
            <text x={x(fra) + 20} y={y + 12} fontSize={34} fontWeight={900} fill="#ffffff">
                {tekst}
            </text>
        </motion.g>
    );
}

export function RockTidslinje({ beat }: VisualProps) {
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                {/* Aksen: bare tiårene. */}
                <line x1={X0} y1={AKSE_Y} x2={X1} y2={AKSE_Y} stroke="#334155" strokeWidth={5} />
                {[1950, 1960, 1970].map((a) => (
                    <g key={a}>
                        <line x1={x(a)} y1={AKSE_Y - 14} x2={x(a)} y2={AKSE_Y + 14} stroke="#334155" strokeWidth={5} />
                        <text x={x(a)} y={AKSE_Y + 58} textAnchor="middle" fontSize={40} fontWeight={800} fill="#334155">
                            {a}
                        </text>
                    </g>
                ))}

                {/* 1958: Rocke-Pelle. */}
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: beat >= 2 ? 0.6 : 1 }} transition={{ duration: 0.5 }}>
                    <line x1={x(1958)} y1={240} x2={x(1958)} y2={AKSE_Y} stroke={FARGE.norge} strokeWidth={5} strokeDasharray="12 10" />
                    <circle cx={x(1958)} cy={AKSE_Y} r={16} fill={FARGE.norge} stroke="#fff" strokeWidth={5} />
                    <rect x={x(1958) - 420} y={170} width={410} height={120} rx={18} fill="#fff" stroke={FARGE.norge} strokeWidth={5} />
                    <text x={x(1958) - 215} y={218} textAnchor="middle" fontSize={38} fontWeight={900} fill={FARGE.norge}>
                        1958: Rocke-Pelle
                    </text>
                    <text x={x(1958) - 215} y={262} textAnchor="middle" fontSize={28} fontWeight={600} fill="#334155">
                        egentlig Per Hartvig
                    </text>
                </motion.g>
                {beat >= 1 && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: beat >= 2 ? 0.6 : 1 }} transition={{ duration: 0.5 }}>
                        <rect x={x(1958) + 30} y={150} width={500} height={190} rx={18} fill="#fff" stroke={FARGE.norge} strokeWidth={5} />
                        <text x={x(1958) + 60} y={196} fontSize={30} fontWeight={700} fill="#334155">
                            Snart fulgte:
                        </text>
                        {['Per «Elvis» Granberg', 'Roald Stensby', 'Jan Rohde'].map((n, i) => (
                            <motion.text
                                key={n}
                                x={x(1958) + 60}
                                y={242 + i * 40}
                                fontSize={34}
                                fontWeight={900}
                                fill={FARGE.norge}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.4 + i * 0.5 }}
                            >
                                {n}
                            </motion.text>
                        ))}
                    </motion.g>
                )}

                {/* Rockabilly: 1954 til 1958, toppår 1956. */}
                {beat >= 2 && (
                    <>
                        <Band fra={1954} til={1958} y={470} farge={FARGE.rnb} tekst="Rockabilly" dempet={beat >= 3} />
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: beat >= 3 ? 0.6 : 1 }} transition={{ delay: 1.2 }}>
                            <path
                                d={`M ${x(1956)} 420 L ${x(1956) - 22} 384 L ${x(1956) + 22} 384 Z`}
                                fill={FARGE.fare}
                            />
                            <text x={x(1956)} y={368} textAnchor="middle" fontSize={34} fontWeight={900} fill={FARGE.fare}>
                                toppår: 1956
                            </text>
                        </motion.g>
                    </>
                )}

                {/* Norge: rocken gjennom 1950- og 1960-tallet. */}
                {beat >= 3 && (
                    <>
                        <Band fra={1950} til={1970} y={620} farge={FARGE.norge} tekst="Norge: rock blant de viktigste formene for populærmusikk" dempet={false} />
                    </>
                )}

                {/* 1968. */}
                {beat >= 4 && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                        <line x1={x(1968)} y1={410} x2={x(1968)} y2={AKSE_Y} stroke={FARGE.rock} strokeWidth={6} />
                        <circle cx={x(1968)} cy={AKSE_Y} r={18} fill={FARGE.rock} stroke="#fff" strokeWidth={5} />
                        <rect x={x(1968) - 540} y={350} width={530} height={110} rx={18} fill="#fff" stroke={FARGE.rock} strokeWidth={5} />
                        <text x={x(1968) - 275} y={396} textAnchor="middle" fontSize={34} fontWeight={900} fill={FARGE.rock}>
                            1968: ungdomsopprøret
                        </text>
                        <text x={x(1968) - 275} y={436} textAnchor="middle" fontSize={28} fontWeight={600} fill="#334155">
                            ungdomskulturen vokste videre
                        </text>
                    </motion.g>
                )}
            </svg>
            <RockOverskrift tekst={OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)]} />
        </div>
    );
}
