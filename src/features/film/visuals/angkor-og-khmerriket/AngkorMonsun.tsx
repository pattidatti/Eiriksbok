import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { tilfeldig } from './felles3d';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/**
 * Regnet gjennom året, måned for måned. Søylene er en skisse uten målte tall. På siste beat
 * flyttes alt regnet i Bergen til tre måneder, som i artikkelens tankeeksempel.
 */

const MND = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'des'];
const KAMBODSJA = [0.02, 0.02, 0.04, 0.08, 0.3, 0.85, 1, 0.95, 0.6, 0.15, 0.04, 0.02];
const BUNN = 740;
const TOPP = 480;
const x0 = (i: number) => 146 + i * 119;

const TITTEL = [
    'Kambodsja: monsunen',
    'Resten av året er nesten tørt',
    'Tenk deg: hele årets regn i Bergen',
];

/** Trehusrekka på Bryggen, tegnet enkelt. */
function Bryggen() {
    const farger = ['#b4472f', '#e3b062', '#f3ead8', '#b4472f', '#c98a3c', '#f3ead8'];
    return (
        <g>
            {farger.map((f, i) => (
                <g key={i} transform={`translate(${1120 + i * 62} 104)`}>
                    <path
                        d="M 0 60 L 29 14 L 58 60 L 58 150 L 0 150 Z"
                        fill={f}
                        stroke="#5d3a22"
                        strokeWidth={3}
                    />
                    {[0, 1].map((r) =>
                        [0, 1].map((k) => (
                            <rect
                                key={`${r}${k}`}
                                x={10 + k * 23}
                                y={68 + r * 38}
                                width={14}
                                height={20}
                                fill="#3b4a5a"
                            />
                        ))
                    )}
                </g>
            ))}
        </g>
    );
}

export function AngkorMonsun({ beat }: VisualProps) {
    const bergen = beat === 2;
    const verdi = (i: number) => (bergen ? (i >= 5 && i <= 7 ? 1 : 0) : KAMBODSJA[i]);
    return (
        <Tegning bakgrunn={beat === 1 ? '#f6e7bf' : '#dcebf2'}>
            <Tittel tekst={TITTEL[beat]} />
            <Vis vis={beat === 0}>
                {Array.from({ length: 70 }, (_, i) => {
                    const x = x0(5) - 20 + tilfeldig(i) * 370;
                    const y = 130 + tilfeldig(i + 90) * 130;
                    return (
                        <line
                            key={i}
                            x1={x}
                            y1={y}
                            x2={x - 7}
                            y2={y + 30}
                            stroke="#3f8fb5"
                            strokeWidth={5}
                            strokeLinecap="round"
                        />
                    );
                })}
            </Vis>
            {MND.map((m, i) => (
                <g key={m}>
                    <rect
                        x={x0(i)}
                        y={BUNN - TOPP}
                        width={92}
                        height={TOPP}
                        rx={12}
                        fill={beat === 1 && KAMBODSJA[i] < 0.2 ? '#edd08a' : '#ffffff'}
                        opacity={bergen ? 0.35 : 0.55}
                    />
                    <motion.rect
                        x={x0(i)}
                        width={92}
                        rx={12}
                        fill={bergen ? '#2563a8' : '#3f8fb5'}
                        initial={{ y: BUNN, height: 0 }}
                        animate={{
                            y: BUNN - verdi(i) * TOPP,
                            height: verdi(i) * TOPP,
                            opacity: beat === 1 && KAMBODSJA[i] >= 0.2 ? 0.35 : 1,
                        }}
                        transition={{ duration: 1.3, delay: beat === 0 ? i * 0.12 : 0.2 }}
                    />
                    <text
                        x={x0(i) + 46}
                        y={BUNN + 50}
                        textAnchor="middle"
                        fontSize={38}
                        fontWeight={700}
                        fill="#3b2716"
                    >
                        {m}
                    </text>
                </g>
            ))}
            <Vis vis={beat === 1}>
                <circle cx={x0(1) + 60} cy={230} r={62} fill="#f0b429" />
                {Array.from({ length: 12 }, (_, i) => {
                    const a = (i / 12) * Math.PI * 2;
                    return (
                        <line
                            key={i}
                            x1={x0(1) + 60 + Math.cos(a) * 78}
                            y1={230 + Math.sin(a) * 78}
                            x2={x0(1) + 60 + Math.cos(a) * 104}
                            y2={230 + Math.sin(a) * 104}
                            stroke="#f0b429"
                            strokeWidth={9}
                            strokeLinecap="round"
                        />
                    );
                })}
            </Vis>
            <Vis vis={beat === 1} forsinkelse={0.4}>
                <SvgKort
                    x={x0(2) + 46}
                    y={520}
                    b={420}
                    linjer={['Nesten ikke regn']}
                    farge="#92400e"
                />
            </Vis>
            <Vis vis={bergen}>
                <Bryggen />
                <SvgKort
                    x={x0(2) + 46}
                    y={520}
                    b={420}
                    linjer={['Ikke en dråpe']}
                    farge="#1e4f86"
                />
                <SvgKort
                    x={x0(9) + 90}
                    y={520}
                    b={420}
                    linjer={['Ikke en dråpe']}
                    farge="#1e4f86"
                />
            </Vis>
            <text x={800} y={862} textAnchor="middle" fontSize={30} fontWeight={600} fill="#475569">
                {bergen
                    ? 'Et tankeeksempel. Slik er det ikke i Bergen.'
                    : 'Skisse: viser når regnet kommer, ikke målte tall'}
            </text>
        </Tegning>
    );
}
