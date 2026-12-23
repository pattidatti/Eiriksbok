import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/**
 * To kyster side om side: en bratt og en flat. Havet stiger like mye, men vannkanten flytter
 * seg ulikt. Terrenget er rette linjer, så avstanden på skissen følger av hellingen.
 */

/** Havnivå per beat (y på flaten). */
const HAV = [700, 640, 640, 560];
const FARGE = '#c2410c';

// Bratt kyst: fra (330, 800) til (560, 210). Flat kyst: fra (860, 730) til (1600, 540).
const bratt = (y: number) => 330 + ((800 - y) / 590) * 230;
const flat = (y: number) => 860 + ((730 - y) / 190) * 740;

function Hus({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -36 4 L 0 -62 L 36 4 Z"
                fill="#a77b4d"
                stroke="#4a2f1b"
                strokeWidth={5}
                strokeLinejoin="round"
            />
            <path d="M -10 2 L 0 -26 L 10 2 Z" fill="#2e2016" />
        </g>
    );
}

export function DoggerlandFlatt({ beat }: VisualProps) {
    const hav = HAV[beat];
    const forrige = HAV[Math.max(0, beat - 1)];
    const visBratt = beat === 1 || beat === 3;
    const visFlat = beat >= 2;
    return (
        <Tegning bakgrunn="linear-gradient(#9fd0ea, #eaf5ee)">
            <Tittel
                tekst={['To kyster', 'Bratt kyst', 'Flatt land', 'Havet fortsetter å stige'][beat]}
                farge="#12324a"
            />
            {/* Havet i hver halvdel */}
            {[0, 830].map((x) => (
                <motion.rect
                    key={x}
                    x={x}
                    width={770}
                    fill="#2f86a3"
                    initial={{ y: forrige, height: 860 - forrige }}
                    animate={{ y: hav, height: 860 - hav }}
                    transition={{ duration: 2.4, delay: 0.3 }}
                />
            ))}
            <path
                d="M 300 860 L 330 800 L 560 210 L 660 180 L 770 190 V 860 Z"
                fill="#8c8478"
                stroke="#5f584d"
                strokeWidth={5}
            />
            <path d="M 560 210 L 660 180 L 770 190 V 216 L 660 206 L 552 236 Z" fill="#7fa650" />
            <path d="M 830 860 V 738 L 860 730 L 1600 540 V 860 Z" fill="#a5814f" />
            <path d="M 830 738 L 860 730 L 1600 540 V 566 L 860 756 L 830 764 Z" fill="#7fa650" />
            <rect x={770} y={130} width={60} height={770} fill="#fffdf7" />
            <rect x={0} y={856} width={1600} height={44} fill="#fffdf7" />
            <Hus x={690} y={186} />
            <Hus x={flat(595)} y={595} />
            {/* Den gamle vannkanten */}
            <Vis vis={beat >= 1}>
                <line
                    x1={20}
                    x2={bratt(HAV[0])}
                    y1={HAV[0]}
                    y2={HAV[0]}
                    stroke="#fffdf7"
                    strokeWidth={5}
                    strokeDasharray="14 10"
                />
                <line
                    x1={840}
                    x2={flat(HAV[0])}
                    y1={HAV[0]}
                    y2={HAV[0]}
                    stroke="#fffdf7"
                    strokeWidth={5}
                    strokeDasharray="14 10"
                />
            </Vis>
            <Vis key={`b${beat}`} vis={visBratt} forsinkelse={1.8}>
                <path
                    d={`M ${bratt(HAV[0])} ${hav - 24} H ${bratt(hav)}`}
                    stroke={FARGE}
                    strokeWidth={16}
                />
                <SvgKort
                    x={215}
                    y={400}
                    b={350}
                    linjer={['Vannkanten er', 'nesten på', 'samme sted']}
                    farge={FARGE}
                />
            </Vis>
            <Vis key={`f${beat}`} vis={visFlat} forsinkelse={1.8}>
                <path
                    d={`M ${flat(HAV[0])} ${hav - 70} V ${hav - 34} M ${flat(HAV[0])} ${hav - 52} H ${flat(hav) - 6} M ${flat(hav)} ${hav - 70} V ${hav - 34}`}
                    stroke={FARGE}
                    strokeWidth={14}
                    fill="none"
                />
                <SvgKort
                    x={1180}
                    y={350}
                    b={620}
                    linjer={
                        beat === 2
                            ? ['Vannkanten flyttet seg', 'langt innover']
                            : ['Nesten hele lavlandet er borte']
                    }
                    farge={FARGE}
                />
            </Vis>
            <text x={385} y={890} textAnchor="middle" fontSize={34} fontWeight={800} fill="#12324a">
                Bratt kyst
            </text>
            <text
                x={1215}
                y={890}
                textAnchor="middle"
                fontSize={34}
                fontWeight={800}
                fill="#12324a"
            >
                Lavland som Doggerland (skisse)
            </text>
        </Tegning>
    );
}
