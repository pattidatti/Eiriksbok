import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/**
 * Isen smelter og havet stiger: først isbreen som blir til vann, så målestaven på 37,7 meter,
 * og til slutt stigningen lagt ut over 8 000 år.
 */

const BUNN = 800;
/** Piksler per meter. */
const M = 15;
const TOPP = BUNN - 37.7 * M;

export function DoggerlandStigning({ beat }: VisualProps) {
    return (
        <Tegning bakgrunn="linear-gradient(#dcebf5, #f6f1e2)">
            <Tittel
                tekst={['Isen smelter', 'Verdenshavet stiger', 'Fordelt på 8 000 år'][beat]}
                farge="#12324a"
            />
            <Vis vis={beat === 0}>
                <path d="M 0 900 V 560 L 760 640 L 900 900 Z" fill="#9b8a6c" />
                <motion.path
                    fill="#ffffff"
                    stroke="#a8cfe4"
                    strokeWidth={8}
                    strokeLinejoin="round"
                    initial={{
                        d: 'M -20 565 L -20 200 L 170 170 L 330 230 L 480 240 L 620 330 L 720 420 L 750 640 Z',
                    }}
                    animate={{
                        d: 'M -20 565 L -20 400 L 130 385 L 230 430 L 310 440 L 380 500 L 430 540 L 450 608 Z',
                    }}
                    transition={{ duration: 4, delay: 0.4 }}
                />
                {[470, 535, 600, 665, 725].map((x, i) => (
                    <motion.path
                        key={x}
                        d={`M ${x} ${603 + i * 7} q 30 14 62 7`}
                        fill="none"
                        stroke="#2f86a3"
                        strokeWidth={12}
                        strokeLinecap="round"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 + i * 0.4 }}
                    />
                ))}
                <motion.rect
                    x={0}
                    width={1600}
                    height={300}
                    fill="#2f86a3"
                    opacity={0.88}
                    initial={{ y: 830 }}
                    animate={{ y: 700 }}
                    transition={{ duration: 4, delay: 0.8 }}
                />
                <SvgKort x={250} y={300} b={150} linjer={['Is']} farge="#1f4e79" />
                <path
                    d="M 768 648 Q 790 672 798 700"
                    fill="none"
                    stroke="#2f86a3"
                    strokeWidth={14}
                    strokeLinecap="round"
                />
                <path
                    d="M 1180 790 V 712 M 1150 742 L 1180 708 L 1210 742"
                    fill="none"
                    stroke="#fffdf7"
                    strokeWidth={12}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <SvgKort x={1180} y={650} b={360} linjer={['Havet stiger']} farge="#1f4e79" />
            </Vis>
            <Vis vis={beat === 1}>
                <motion.rect
                    x={0}
                    width={1600}
                    fill="#2f86a3"
                    opacity={0.85}
                    initial={{ y: BUNN, height: 100 }}
                    animate={{ y: TOPP, height: 900 - TOPP }}
                    transition={{ duration: 3.4, delay: 0.4, ease: 'easeInOut' }}
                />
                <rect x={0} y={BUNN} width={1600} height={100} fill="#14506b" />
                <rect
                    x={680}
                    y={TOPP}
                    width={44}
                    height={BUNN - TOPP}
                    fill="#fffdf7"
                    stroke="#12324a"
                    strokeWidth={5}
                />
                {Array.from({ length: 7 }, (_, i) => (
                    <rect
                        key={i}
                        x={680}
                        y={BUNN - (i * 5 + 5) * M}
                        width={44}
                        height={6}
                        fill="#c2410c"
                    />
                ))}
                <SvgKort
                    x={1010}
                    y={TOPP + 200}
                    b={420}
                    linjer={['37,7 meter']}
                    farge="#c2410c"
                    str={64}
                />
                <text
                    x={1010}
                    y={BUNN + 60}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={700}
                    fill="#fffdf7"
                >
                    havet 11 000 år før nåtid
                </text>
                <text
                    x={300}
                    y={TOPP - 26}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={700}
                    fill="#12324a"
                >
                    havet 3 000 år før nåtid
                </text>
            </Vis>
            <Vis vis={beat === 2}>
                <line x1={150} x2={1450} y1={BUNN} y2={BUNN} stroke="#12324a" strokeWidth={6} />
                {Array.from({ length: 8 }, (_, i) => (
                    <g key={i}>
                        <motion.rect
                            x={156 + i * 161}
                            width={155}
                            fill="#2f86a3"
                            initial={{ y: BUNN, height: 0 }}
                            animate={{
                                y: BUNN - (37.7 / 8) * (i + 1) * M,
                                height: (37.7 / 8) * (i + 1) * M,
                            }}
                            transition={{ duration: 0.6, delay: 0.3 + i * 0.3 }}
                        />
                        <motion.rect
                            x={156 + i * 161}
                            y={BUNN - (37.7 / 8) * (i + 1) * M}
                            width={155}
                            height={(37.7 / 8) * M}
                            fill="#c2410c"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7 + i * 0.3 }}
                        />
                    </g>
                ))}
                <text
                    x={1360}
                    y={TOPP - 20}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={800}
                    fill="#c2410c"
                >
                    37,7 meter
                </text>
                <text
                    x={800}
                    y={BUNN + 56}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={700}
                    fill="#12324a"
                >
                    ett trinn = 1 000 år (snitt)
                </text>
                <SvgKort
                    x={490}
                    y={290}
                    b={620}
                    linjer={['Under 5 millimeter', 'i året']}
                    farge="#c2410c"
                    str={56}
                />
            </Vis>
        </Tegning>
    );
}
