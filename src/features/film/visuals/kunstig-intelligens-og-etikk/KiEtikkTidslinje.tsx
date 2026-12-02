import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate, Overskrift, Vis } from './felles';
import { FONT } from './verktoy';

/**
 * Tidslinje fra Turings spørsmål i 1950, via Norges lover fra 1970-tallet, til EUs KI-lov i 2024.
 * Beat 0 viser paragraftegnet: myndighetene lager regler.
 */

const X0 = 330;
const X1 = 1400;
const AAR0 = 1950;
const AAR1 = 2024;
const x = (aar: number) => X0 + ((aar - AAR0) / (AAR1 - AAR0)) * (X1 - X0);
const Y = 560;

/** Kort med flere linjer over eller under aksen. */
function Hendelse({
    xp,
    over,
    linjer,
    farge,
}: {
    xp: number;
    over: boolean;
    linjer: string[];
    farge: string;
}) {
    const b = Math.max(...linjer.map((l) => l.length)) * 34 * 0.6 + 60;
    const h = linjer.length * 46 + 34;
    const y = over ? Y - 70 - h : Y + 70;
    return (
        <g>
            <line x1={xp} y1={over ? y + h : Y} x2={xp} y2={over ? Y : y} stroke={farge} strokeWidth={5} />
            <g>
                <rect x={xp - b / 2} y={y} width={b} height={h} rx={20} fill="#ffffff" stroke={farge} strokeWidth={5} />
                {linjer.map((l, i) => (
                    <text
                        key={l}
                        x={xp}
                        y={y + 54 + i * 46}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={i === 0 ? 900 : 700}
                        fill={i === 0 ? farge : '#1e293b'}
                        style={FONT}
                    >
                        {l}
                    </text>
                ))}
            </g>
        </g>
    );
}

export function KiEtikkTidslinje({ beat }: VisualProps) {
    return (
        <Flate bakgrunn="#f5f1e8">
            <Vis vis={beat === 0}>
                <text x={800} y={560} textAnchor="middle" fontSize={300} fontWeight={900} fill="#1e3a8a" style={FONT}>
                    §
                </text>
                <g>
                    <rect x={430} y={640} width={740} height={90} rx={24} fill="#fee2e2" stroke="#dc2626" strokeWidth={4} />
                    <text x={800} y={698} textAnchor="middle" fontSize={40} fontWeight={800} fill="#991b1b" style={FONT}>
                        KI kan skade og diskriminere
                    </text>
                </g>
            </Vis>
            <Vis vis={beat >= 1}>
                <line x1={X0 - 60} y1={Y} x2={X1 + 80} y2={Y} stroke="#334155" strokeWidth={8} strokeLinecap="round" />
                <motion.circle cx={x(1950)} cy={Y} r={18} fill="#0f766e" initial={{ scale: 0 }} animate={{ scale: 1 }} />
                <Hendelse xp={x(1950)} over linjer={['1950', 'Turing:', 'Kan maskiner tenke?']} farge="#0f766e" />
            </Vis>
            <Vis vis={beat >= 2}>
                <rect x={x(1970)} y={Y - 14} width={x(1980) - x(1970)} height={28} rx={14} fill="#b45309" />
                <Hendelse
                    xp={(x(1970) + x(1980)) / 2}
                    over={false}
                    linjer={['1970-tallet', 'Norge: lover om personvern', 'og automatiske avgjørelser']}
                    farge="#b45309"
                />
            </Vis>
            <Vis vis={beat >= 3}>
                <motion.circle cx={x(2024)} cy={Y} r={22} fill="#1d4ed8" initial={{ scale: 0 }} animate={{ scale: 1 }} />
                <Hendelse xp={x(2024) - 60} over linjer={['2024', 'EU: KI-forordningen']} farge="#1d4ed8" />
            </Vis>
            <Overskrift
                tekst={['Myndighetene lager regler', 'Kan maskiner tenke? Et gammelt spørsmål', 'Norge: personvernlover fra 1970-tallet', 'EU får en egen KI-lov'][Math.min(beat, 3)]}
            />
        </Flate>
    );
}
