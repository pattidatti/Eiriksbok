import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Fredriksten festning i Halden, desember 1718, tegnet som et snitt fra siden: festningen
 * på toppen av berget og svenskene i grøfter nedenfor. Stedet der Karl XII falt, de to
 * kalenderne og de to forklaringene på hvem som skjøt. Ingen mennesker vises.
 */

const B = 1600;
const H = 900;
const BLA = '#1d4ed8';
const ROD = '#b91c1c';

const FALL: [number, number] = [965, 560];

const OVERSKRIFT = [
    'Fredriksten, 11. desember 1718',
    'Karl XII blir truffet av en kule',
    'To kalendere, samme dag',
    'Hvem skjøt?',
    'Nyere forskning avviser mord',
];

function Inn({ children, forsinkelse = 0 }: { children: ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

function Krone({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <path
            transform={`translate(${x - 30} ${y - 34})`}
            d="M 0 34 L 6 4 L 18 20 L 30 0 L 42 20 L 54 4 L 60 34 Z"
            fill={farge}
            stroke="#0f172a"
            strokeWidth={3}
        />
    );
}

function Kalender({ x, dato, år, under, farge }: { x: number; dato: string; år: string; under: string; farge: string }) {
    return (
        <g>
            <rect x={x} y={170} width={420} height={210} rx={18} fill="#ffffff" stroke={farge} strokeWidth={5} />
            <rect x={x} y={170} width={420} height={44} rx={18} fill={farge} />
            <rect x={x} y={196} width={420} height={18} fill={farge} />
            <text x={x + 210} y={282} textAnchor="middle" fontSize={50} fontWeight={900} fill="#0f172a">
                {dato}
            </text>
            <text x={x + 210} y={322} textAnchor="middle" fontSize={34} fontWeight={700} fill="#334155">
                {år}
            </text>
            <text x={x + 210} y={362} textAnchor="middle" fontSize={30} fontWeight={600} fill="#475569">
                {under}
            </text>
        </g>
    );
}

export function NordiskKrigFredriksten({ beat }: VisualProps) {
    const overskrift = OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)];

    // Grøftene: sikksakk opp mot festningen.
    const grøft = 'M 260 790 L 420 735 L 380 700 L 560 675 L 520 640 L 720 625 L 690 595 L 900 580 L 965 560';

    return (
        <div className="absolute inset-0" style={{ background: 'linear-gradient(#c9d6e3, #eef2f6)' }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                {/* Berget med snø */}
                <path
                    d="M 0 820 L 300 790 L 700 650 L 1000 560 L 1150 470 L 1600 440 L 1600 900 L 0 900 Z"
                    fill="#f8fafc"
                    stroke="#94a3b8"
                    strokeWidth={4}
                />
                <path d="M 0 860 L 500 800 L 1000 680 L 1600 620 L 1600 900 L 0 900 Z" fill="#e2e8f0" />

                {/* Festningen */}
                <g>
                    <path
                        d="M 1150 470 L 1180 380 L 1260 400 L 1290 340 L 1420 340 L 1450 400 L 1540 380 L 1570 450 Z"
                        fill="#78716c"
                        stroke="#44403c"
                        strokeWidth={5}
                    />
                    <rect x={1330} y={270} width={60} height={70} fill="#57534e" stroke="#44403c" strokeWidth={4} />
                    <line x1={1360} y1={270} x2={1360} y2={190} stroke="#44403c" strokeWidth={5} />
                    {/* Dansk-norsk flagg */}
                    <rect x={1362} y={192} width={70} height={46} fill={ROD} />
                    <rect x={1383} y={192} width={10} height={46} fill="#ffffff" />
                    <rect x={1362} y={210} width={70} height={10} fill="#ffffff" />
                    <text x={1370} y={545} textAnchor="middle" fontSize={32} fontWeight={800} fill="#292524">
                        Fredriksten festning
                    </text>
                </g>

                {/* Grøftene */}
                <path d={grøft} fill="none" stroke="#57534e" strokeWidth={14} strokeLinejoin="round" />
                <path d={grøft} fill="none" stroke="#a8a29e" strokeWidth={6} strokeLinejoin="round" />
                <text x={470} y={840} textAnchor="middle" fontSize={34} fontWeight={800} fill={BLA}>
                    Svenskene ligger rundt festningen
                </text>

                {/* Stedet der kongen falt */}
                {beat >= 1 && (
                    <Inn>
                        <Krone x={FALL[0]} y={FALL[1] - 10} farge={beat === 1 ? '#facc15' : '#cbd5e1'} />
                        <text x={FALL[0] - 20} y={FALL[1] - 70} textAnchor="end" fontSize={36} fontWeight={800} fill="#0f172a">
                            Her falt Karl XII
                        </text>
                    </Inn>
                )}

                {/* To kalendere */}
                {beat === 2 && (
                    <>
                        <Inn>
                            <Kalender x={110} dato="11. desember" år="1718" under="slik vi teller i dag" farge={BLA} />
                        </Inn>
                        <Inn forsinkelse={0.8}>
                            <Kalender x={570} dato="30. november" år="1718" under="den gamle kalenderen" farge="#78716c" />
                        </Inn>
                    </>
                )}

                {/* To forklaringer */}
                {beat >= 3 && (
                    <>
                        <Inn>
                            <path
                                d={`M 1240 455 L ${FALL[0] + 20} ${FALL[1] - 12}`}
                                stroke="#44403c"
                                strokeWidth={5}
                                strokeDasharray="14 12"
                                fill="none"
                            />
                            <text x={1180} y={600} textAnchor="middle" fontSize={36} fontWeight={800} fill="#44403c">
                                Fra festningen?
                            </text>
                        </Inn>
                        <Inn forsinkelse={beat === 3 ? 1 : 0}>
                            <g opacity={beat >= 4 ? 0.4 : 1}>
                                <path
                                    d={`M 700 610 L ${FALL[0] - 25} ${FALL[1] + 2}`}
                                    stroke={BLA}
                                    strokeWidth={5}
                                    strokeDasharray="14 12"
                                    fill="none"
                                />
                                <text x={720} y={720} textAnchor="middle" fontSize={36} fontWeight={800} fill={BLA}>
                                    En av hans egne?
                                </text>
                            </g>
                            {beat >= 4 && (
                                <g transform="translate(520 708)">
                                    <line x1={-22} y1={-22} x2={22} y2={22} stroke={ROD} strokeWidth={10} strokeLinecap="round" />
                                    <line x1={22} y1={-22} x2={-22} y2={22} stroke={ROD} strokeWidth={10} strokeLinecap="round" />
                                </g>
                            )}
                        </Inn>
                    </>
                )}
                {beat >= 4 && (
                    <Inn forsinkelse={0.5}>
                        <rect x={110} y={160} width={700} height={200} rx={18} fill="#ffffff" stroke={ROD} strokeWidth={5} />
                        <text x={460} y={236} textAnchor="middle" fontSize={38} fontWeight={700} fill="#475569">
                            Mange har ment: mord
                        </text>
                        <text x={460} y={310} textAnchor="middle" fontSize={44} fontWeight={900} fill={ROD}>
                            Nyere forskning: nei
                        </text>
                    </Inn>
                )}

                <motion.text
                    key={overskrift}
                    x={B / 2}
                    y={96}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={900}
                    fill="#0f172a"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    {overskrift}
                </motion.text>
            </svg>
        </div>
    );
}
