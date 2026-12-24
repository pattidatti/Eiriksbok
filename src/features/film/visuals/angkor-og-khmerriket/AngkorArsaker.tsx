import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/** Fem årsaker, fem sprekker: tårnet får en ny sprekk for hver ting som svekket riket. */

const TITTEL = [
    'Var det klimaet?',
    'Krig og handel',
    'Religion og vedlikehold',
    'Sjelden bare én årsak',
];

interface Arsak {
    fraBeat: number;
    x: number;
    y: number;
    b: number;
    linjer: string[];
    farge: string;
    sprekk: string;
}

const ARSAKER: Arsak[] = [
    {
        fraBeat: 0,
        x: 300,
        y: 250,
        b: 420,
        linjer: ['Klimaet:', 'tørke og flom'],
        farge: '#9a3412',
        sprekk: 'M 690 330 L 736 356 L 728 392 L 790 420 L 776 452',
    },
    {
        fraBeat: 1,
        x: 1300,
        y: 250,
        b: 420,
        linjer: ['Krig'],
        farge: '#991b1b',
        sprekk: 'M 914 336 L 866 372 L 880 410 L 826 444 L 838 486',
    },
    {
        fraBeat: 1,
        x: 1300,
        y: 470,
        b: 420,
        linjer: ['Handelsveier', 'flyttet seg'],
        farge: '#1e4f86',
        sprekk: 'M 946 520 L 892 536 L 896 574 L 840 590 L 852 640',
    },
    {
        fraBeat: 2,
        x: 300,
        y: 470,
        b: 420,
        linjer: ['Ny religion'],
        farge: '#6d28d9',
        sprekk: 'M 652 510 L 712 530 L 704 570 L 768 592 L 756 640',
    },
    {
        fraBeat: 2,
        x: 300,
        y: 690,
        b: 420,
        linjer: ['Vannanlegget:', 'for tungt å drive'],
        farge: '#155e75',
        sprekk: 'M 560 720 L 660 706 L 690 744 L 780 716 L 836 756 L 930 724',
    },
];

/** Etasjene i tårnet, ovenfra: midt-y, bredde, høyde. */
const ETASJER: [number, number, number][] = [
    [222, 64, 44],
    [262, 124, 50],
    [306, 186, 58],
    [366, 240, 62],
    [430, 284, 66],
    [500, 312, 72],
    [576, 322, 78],
    [654, 330, 78],
];

export function AngkorArsaker({ beat }: VisualProps) {
    return (
        <Tegning bakgrunn="#e9e2d0">
            <rect x={0} y={790} width={1600} height={110} fill="#a7ad74" />
            {ETASJER.map(([y, b, h], i) => (
                <motion.g
                    key={i}
                    initial={{ x: 0 }}
                    animate={{ x: beat === 3 ? (i % 2 ? 13 : -11) * (1 - i / 14) : 0 }}
                    transition={{ duration: 1.4 }}
                >
                    {i > 0 &&
                        [-1, -0.62, 0.62, 1].map((k) => (
                            <path
                                key={k}
                                d={`M ${800 + k * (b / 2 - 13) - 13} ${y - h / 2} l 13 -26 l 13 26 z`}
                                fill="#7d725e"
                                stroke="#5f5648"
                                strokeWidth={3}
                            />
                        ))}
                    <path
                        d={
                            i === 0
                                ? `M ${800 - b / 2} ${y + h / 2} Q ${800 - b / 2} ${y - 10} 800 ${y - 74} Q ${800 + b / 2} ${y - 10} ${800 + b / 2} ${y + h / 2} Z`
                                : `M ${800 - b / 2 - 5} ${y + h / 2} L ${800 - b / 2 + 6} ${y - h / 2} L ${800 + b / 2 - 6} ${y - h / 2} L ${800 + b / 2 + 5} ${y + h / 2} Z`
                        }
                        fill={i % 2 ? '#a3967e' : '#93866f'}
                        stroke="#5f5648"
                        strokeWidth={4}
                    />
                    {Array.from({ length: Math.max(0, Math.round(b / 46) - 1) }, (_, k) => (
                        <line
                            key={k}
                            x1={800 - b / 2 + (k + 1) * (b / Math.round(b / 46))}
                            x2={800 - b / 2 + (k + 1) * (b / Math.round(b / 46))}
                            y1={y - h / 2 + 10}
                            y2={y + h / 2 - 10}
                            stroke="#5f5648"
                            strokeWidth={3}
                            opacity={0.45}
                        />
                    ))}
                </motion.g>
            ))}
            <rect
                x={600}
                y={694}
                width={400}
                height={48}
                fill="#857963"
                stroke="#5f5648"
                strokeWidth={4}
            />
            <rect
                x={550}
                y={742}
                width={500}
                height={50}
                fill="#776b57"
                stroke="#5f5648"
                strokeWidth={4}
            />
            {ARSAKER.map((a) => (
                <Vis
                    key={a.linjer[0]}
                    vis={beat >= a.fraBeat}
                    forsinkelse={beat === a.fraBeat ? 0.3 : 0}
                >
                    <path
                        d={a.sprekk}
                        fill="none"
                        stroke="#fff7e6"
                        strokeWidth={17}
                        strokeLinejoin="round"
                    />
                    <path
                        d={a.sprekk}
                        fill="none"
                        stroke={a.farge}
                        strokeWidth={10}
                        strokeLinejoin="round"
                    />
                    <SvgKort x={a.x} y={a.y} b={a.b} linjer={a.linjer} farge={a.farge} />
                </Vis>
            ))}
            <Vis vis={beat === 0}>
                <SvgKort
                    x={1290}
                    y={470}
                    b={500}
                    linjer={['«Medvirkende»', 'betyr én av flere']}
                    farge="#3b2716"
                />
            </Vis>
            <Vis vis={beat === 3}>
                <SvgKort
                    x={1300}
                    y={690}
                    b={420}
                    linjer={['Alt virket', 'sammen']}
                    farge="#3b2716"
                />
            </Vis>
            <Tittel tekst={TITTEL[beat]} />
        </Tegning>
    );
}
