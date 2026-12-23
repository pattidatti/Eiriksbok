import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/** Snitt gjennom havet utenfor Sunnmøre: skråningen, raset som glir ut, og bølgen over. */

const HAVFLATE = 330;
const LYS = '#fdf6e3';

export function DoggerlandSkred({ beat }: VisualProps) {
    const rast = beat >= 2;
    const flytt =
        'M 560 748 C 700 700 830 640 960 640 C 940 720 800 800 620 836 C 420 850 300 846 200 840 C 300 800 460 790 560 748 Z';
    const urort =
        'M 700 700 C 800 640 900 540 990 470 L 1180 452 L 1130 520 C 1040 600 930 720 800 770 Z';
    return (
        <Tegning bakgrunn="linear-gradient(#a7bfce, #dbe3e6 36%, #dbe3e6)">
            <defs>
                <linearGradient id="dogger-dyp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#2b7a96" />
                    <stop offset="1" stopColor="#0a2233" />
                </linearGradient>
            </defs>
            {/* Havet, med en bølgetopp i siste beat */}
            <motion.path
                fill="url(#dogger-dyp)"
                initial={{
                    d: `M 0 ${HAVFLATE} C 200 ${HAVFLATE} 300 ${HAVFLATE} 420 ${HAVFLATE} C 540 ${HAVFLATE} 640 ${HAVFLATE} 760 ${HAVFLATE} C 900 ${HAVFLATE} 1000 ${HAVFLATE} 1600 ${HAVFLATE} V 900 H 0 Z`,
                }}
                animate={{
                    d:
                        beat === 3
                            ? `M 0 ${HAVFLATE + 20} C 80 ${HAVFLATE} 150 ${HAVFLATE - 75} 250 ${HAVFLATE - 75} C 370 ${HAVFLATE - 75} 430 ${HAVFLATE + 45} 620 ${HAVFLATE + 45} C 800 ${HAVFLATE + 45} 870 ${HAVFLATE - 95} 1010 ${HAVFLATE - 95} C 1140 ${HAVFLATE - 95} 1200 ${HAVFLATE} 1600 ${HAVFLATE} V 900 H 0 Z`
                            : `M 0 ${HAVFLATE} C 200 ${HAVFLATE} 300 ${HAVFLATE} 420 ${HAVFLATE} C 540 ${HAVFLATE} 640 ${HAVFLATE} 760 ${HAVFLATE} C 900 ${HAVFLATE} 1000 ${HAVFLATE} 1600 ${HAVFLATE} V 900 H 0 Z`,
                }}
                transition={{ duration: 2.4, delay: 0.3 }}
            />
            {/* Havbunnen */}
            <path
                d="M 0 850 C 260 850 480 830 640 770 C 800 700 900 560 1010 490 L 1330 420 L 1430 330 L 1500 220 L 1600 170 V 900 H 0 Z"
                fill="#6b5a45"
                stroke="#d8c39a"
                strokeWidth={6}
            />
            <path
                d="M 1405 354 L 1430 330 L 1500 220 L 1600 170 V 210 L 1512 250 Z"
                fill="#7fa650"
            />
            {/* Arret der massene løsnet */}
            <Vis vis={rast}>
                <path
                    d={urort}
                    fill="#3d3226"
                    stroke="#f0b37a"
                    strokeWidth={6}
                    strokeDasharray="16 10"
                />
            </Vis>
            <motion.path
                opacity={rast ? 1 : 0}
                fill={rast ? '#a5814f' : '#6b5a45'}
                stroke={rast ? '#e8cf9b' : '#6b5a45'}
                strokeWidth={rast ? 6 : 2}
                strokeLinejoin="round"
                initial={{ d: beat >= 3 ? flytt : urort }}
                animate={{ d: rast ? flytt : urort }}
                transition={{ duration: 3.2, delay: 0.4, ease: 'easeIn' }}
            />
            {!rast && (
                <>
                    <path
                        d="M 1180 452 L 990 470 C 900 540 800 690 600 786 L 700 860 L 1180 700 Z"
                        fill="#6b5a45"
                    />
                    <path
                        d="M 1180 452 L 990 470 C 900 540 800 690 600 786"
                        fill="none"
                        stroke="#d8c39a"
                        strokeWidth={6}
                        strokeLinejoin="round"
                    />
                </>
            )}
            {beat === 1 && (
                <>
                    <motion.path
                        d="M 990 470 C 900 540 800 690 600 786"
                        fill="none"
                        stroke="#ffd98a"
                        strokeWidth={14}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.8 }}
                    />
                    <SvgKort
                        x={560}
                        y={460}
                        b={520}
                        linjer={['Kontinentalskråningen:', 'bakken ned mot dyphavet']}
                        farge="#5a3d17"
                        str={36}
                    />
                </>
            )}
            <Vis vis={beat === 0}>
                <SvgKort
                    x={520}
                    y={250}
                    b={600}
                    linjer={['For rundt 8 150 år siden']}
                    farge="#12324a"
                />
            </Vis>
            <Vis vis={beat === 2} forsinkelse={1}>
                <SvgKort
                    x={440}
                    y={520}
                    b={680}
                    linjer={['2 400 til 3 200', 'kubikkilometer raser ut']}
                    farge="#9a3412"
                    str={44}
                />
            </Vis>
            <Vis vis={beat === 3} forsinkelse={0.8}>
                <SvgKort x={530} y={240} b={380} linjer={['Tsunami']} farge="#12324a" str={48} />
                <SvgKort
                    x={470}
                    y={560}
                    b={460}
                    linjer={['Storeggaskredet']}
                    farge="#9a3412"
                    str={44}
                />
            </Vis>
            <text x={1490} y={420} textAnchor="middle" fontSize={36} fontWeight={800} fill={LYS}>
                Sunnmøre
            </text>
            <Vis vis={beat <= 1}>
                <text x={250} y={790} textAnchor="middle" fontSize={36} fontWeight={800} fill={LYS}>
                    Dyphavet
                </text>
            </Vis>
            <text x={1570} y={872} textAnchor="end" fontSize={28} fontWeight={600} fill={LYS}>
                Skisse, ikke riktig målestokk
            </text>
            <Tittel
                tekst={
                    ['Utenfor Sunnmøre', 'En bratt bakke under havet', 'Raset', 'En kjempebølge'][
                        beat
                    ]
                }
                farge="#0b2536"
            />
        </Tegning>
    );
}
