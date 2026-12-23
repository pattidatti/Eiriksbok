import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/** En kjempestor linjal som viser hvor lite havet steg i året, og leggen etter 25 år. */

const X0 = 330;
/** Piksler per millimeter. */
const MM = 98;

const STOLPER = [
    { y: 205, mm: 4.7, navn: ['Snitt for', '8 000 år'], tall: 'under 5 mm', farge: '#0e7490' },
    {
        y: 335,
        mm: 8.9,
        navn: ['Rundt 10 300', 'år før nåtid'],
        tall: 'nesten 9 mm',
        farge: '#c2410c',
    },
    { y: 465, mm: 8.1, navn: ['Rundt 8 300', 'år før nåtid'], tall: '8,1 mm', farge: '#7c3aed' },
];

export function DoggerlandLinjal({ beat }: VisualProps) {
    return (
        <Tegning bakgrunn={beat === 3 ? 'linear-gradient(#f7dcb0, #fdf6e3)' : '#f3ead7'}>
            <Tittel
                tekst={beat === 3 ? '25 år, når det gikk fortest' : 'Så mye steg havet på ett år'}
                farge="#3b2716"
            />
            <Vis vis={beat < 3}>
                {STOLPER.map((s, i) => (
                    <Vis key={s.mm} vis={beat >= i}>
                        {s.navn.map((n, k) => (
                            <text
                                key={n}
                                x={X0 - 24}
                                y={s.y + 38 + k * 42}
                                textAnchor="end"
                                fontSize={36}
                                fontWeight={800}
                                fill={s.farge}
                            >
                                {n}
                            </text>
                        ))}
                        <motion.rect
                            x={X0}
                            y={s.y}
                            height={96}
                            rx={8}
                            fill={s.farge}
                            initial={{ width: 0 }}
                            animate={{ width: s.mm * MM }}
                            transition={{ duration: 1.4, delay: 0.3 }}
                        />
                        <text
                            x={X0 + 28}
                            y={s.y + 64}
                            fontSize={46}
                            fontWeight={800}
                            fill="#ffffff"
                        >
                            {s.tall}
                        </text>
                    </Vis>
                ))}
                <rect
                    x={X0 - 60}
                    y={600}
                    width={MM * 12 + 100}
                    height={220}
                    rx={14}
                    fill="#f6c945"
                    stroke="#8a6410"
                    strokeWidth={6}
                />
                {Array.from({ length: 13 }, (_, i) => (
                    <g key={i}>
                        <line
                            x1={X0 + i * MM}
                            x2={X0 + i * MM}
                            y1={603}
                            y2={i % 5 ? 660 : 690}
                            stroke="#3b2716"
                            strokeWidth={i % 5 ? 5 : 8}
                        />
                        <text
                            x={X0 + i * MM}
                            y={738}
                            textAnchor="middle"
                            fontSize={i % 5 ? 32 : 42}
                            fontWeight={800}
                            fill="#3b2716"
                        >
                            {i}
                        </text>
                    </g>
                ))}
                <text
                    x={X0 + MM * 6}
                    y={796}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={700}
                    fill="#3b2716"
                >
                    millimeter (sterkt forstørret)
                </text>
            </Vis>
            <Vis vis={beat === 3}>
                {/* Leggen: 45 cm til kneet, 13 px per cm. Vannet står 22,5 cm opp. */}
                <rect x={0} y={790} width={1600} height={110} fill="#d3b27a" />
                {[610, 770].map((x) => (
                    <g key={x}>
                        <path
                            d={`M ${x - 44} 150 L ${x - 42} 215 C ${x - 56} 330 ${x - 62} 460 ${x - 30} 640 L ${x - 32} 745 Q ${x - 30} 790 ${x + 20} 790 L ${x + 96} 790 Q ${x + 104} 752 ${x + 50} 738 L ${x + 28} 640 C ${x + 40} 460 ${x + 48} 330 ${x + 44} 215 L ${x + 46} 150 Z`}
                            fill="#e0b08a"
                            stroke="#8a5a3a"
                            strokeWidth={6}
                        />
                        <path
                            d={`M ${x - 58} 146 H ${x + 60} L ${x + 54} 212 L ${x + 30} 198 L ${x + 6} 218 L ${x - 20} 198 L ${x - 52} 214 Z`}
                            fill="#8a6238"
                            stroke="#5d4026"
                            strokeWidth={5}
                        />
                    </g>
                ))}
                <motion.rect
                    x={0}
                    width={1600}
                    fill="#2f86a3"
                    opacity={0.62}
                    initial={{ y: 790, height: 0 }}
                    animate={{ y: 790 - 22.5 * 13, height: 22.5 * 13 }}
                    transition={{ duration: 3, delay: 0.5 }}
                />
                <path
                    d="M 1010 790 V 497 M 985 790 H 1035 M 985 497 H 1035"
                    stroke="#3b2716"
                    strokeWidth={8}
                />
                <SvgKort
                    x={1280}
                    y={420}
                    b={440}
                    linjer={['Litt over', '20 centimeter']}
                    farge="#1f4e79"
                    str={52}
                />
            </Vis>
        </Tegning>
    );
}
