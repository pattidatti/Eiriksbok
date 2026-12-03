import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';
import { Overskrift } from './felles';

/**
 * Nesten 69 millioner kyllinger slaktet i Norge i 2020. Hver kylling i rutenettet står for
 * én million (målestokken står i utenforArtikkel).
 */

const ANTALL = 69;
const KOLONNER = 10;
const AVSTAND = 86;
const X0 = 700;
const Y0 = 230;

function KyllingIkon({
    x,
    y,
    s = 1,
    farge = '#f8fafc',
}: {
    x: number;
    y: number;
    s?: number;
    farge?: string;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <line
                x1={-6}
                y1={14}
                x2={-8}
                y2={30}
                stroke="#f59e0b"
                strokeWidth={4}
                strokeLinecap="round"
            />
            <line
                x1={6}
                y1={14}
                x2={8}
                y2={30}
                stroke="#f59e0b"
                strokeWidth={4}
                strokeLinecap="round"
            />
            <ellipse cx={0} cy={0} rx={24} ry={19} fill={farge} stroke="#cbd5e1" strokeWidth={2} />
            <circle cx={19} cy={-17} r={12} fill={farge} stroke="#cbd5e1" strokeWidth={2} />
            <path d="M 15 -30 q 4 -7 8 0 q 4 -6 7 1 z" fill="#dc2626" />
            <path d="M 30 -18 l 10 3 l -10 4 z" fill="#f59e0b" />
            <circle cx={22} cy={-19} r={2.2} fill="#0f172a" />
        </g>
    );
}

export function DyreetikkKyllinger({ beat }: VisualProps) {
    const tittel = [
        'Vi bruker enormt mange dyr',
        'Kyllinger slaktet i Norge, 2020',
        'Hver kylling her: én million',
        'Hva skylder vi dem?',
    ][Math.min(beat, 3)];
    return (
        <div className="absolute inset-0 bg-gradient-to-b from-amber-50 to-orange-100">
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 h-full w-full"
            >
                {beat === 0 && <KyllingIkon x={800} y={500} s={5} />}
                {beat >= 1 && (
                    <g>
                        <rect
                            x={90}
                            y={300}
                            width={500}
                            height={330}
                            rx={28}
                            fill="#ffffff"
                            opacity={0.95}
                        />
                        <text
                            x={340}
                            y={375}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={700}
                            fill="#64748b"
                        >
                            nesten
                        </text>
                        <text
                            x={340}
                            y={490}
                            textAnchor="middle"
                            fontSize={120}
                            fontWeight={900}
                            fill="#b91c1c"
                        >
                            <TelleTall verdi={69} />
                        </text>
                        <text
                            x={340}
                            y={555}
                            textAnchor="middle"
                            fontSize={44}
                            fontWeight={800}
                            fill="#0f172a"
                        >
                            millioner kyllinger
                        </text>
                        <text
                            x={340}
                            y={603}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={600}
                            fill="#64748b"
                        >
                            slaktet i Norge i 2020
                        </text>
                    </g>
                )}
                {beat >= 1 &&
                    Array.from({ length: ANTALL }, (_, i) => {
                        const x = X0 + (i % KOLONNER) * AVSTAND;
                        const y = Y0 + Math.floor(i / KOLONNER) * AVSTAND;
                        const fremhevet = beat === 2 && i === 0;
                        return (
                            <motion.g
                                key={i}
                                initial={{ opacity: 0 }}
                                animate={{
                                    opacity: beat === 2 && !fremhevet ? 0.65 : 1,
                                }}
                                transition={{ duration: 0.3, delay: beat === 1 ? i * 0.025 : 0 }}
                            >
                                <KyllingIkon
                                    x={x}
                                    y={y}
                                    s={0.95}
                                    farge={fremhevet ? '#fde68a' : '#f8fafc'}
                                />
                            </motion.g>
                        );
                    })}
                {beat === 2 && (
                    <g>
                        <rect
                            x={X0 - 40}
                            y={Y0 - 44}
                            width={86}
                            height={86}
                            rx={12}
                            fill="none"
                            stroke="#b45309"
                            strokeWidth={5}
                        />
                        <rect x={670} y={836} width={480} height={50} rx={14} fill="#b45309" />
                        <text
                            x={910}
                            y={872}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={800}
                            fill="#ffffff"
                        >
                            1 kylling = 1 million
                        </text>
                    </g>
                )}
            </svg>
            <Overskrift tekst={tittel} />
        </div>
    );
}
