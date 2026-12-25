import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Skilt } from './felles';
import { FARGE } from './felles3d';

/**
 * Artikkelens bilde: et gammelt hus som raser, og naboer som krangler om tomta. Huset blir
 * Det osmanske riket, og naboene de tre stormaktene med hvert sitt ønske.
 */

const OVERSKRIFT = [
    'Huset som holder på å rase',
    'Europas syke mann',
    'Russland vil sørover',
    'Britene vil verne veien til India',
    'Frankrike vil være stor igjen',
];

const NABOER = [
    { navn: 'Russland', farge: FARGE.russland, x: 1235, fra: 2, tanke: ['Mer makt', 'i sør'], tx: 1330 },
    { navn: 'Storbritannia', farge: FARGE.britisk, x: 340, fra: 3, tanke: ['Ikke rør veien', 'til India'], tx: 280 },
    { navn: 'Frankrike', farge: FARGE.fransk, x: 1470, fra: 4, tanke: ['En stormakt', 'igjen'], tx: 1330 },
];

function Nabo({ x, farge, vendt }: { x: number; farge: string; vendt: 1 | -1 }) {
    return (
        <g transform={`translate(${x} 760) scale(${vendt} 1)`}>
            <path d="M-26 -10 L-20 -110 H20 L26 -10 Z" fill="#334155" />
            <path d="M-44 -100 Q-46 -220 0 -224 Q46 -220 44 -100 Z" fill={farge} />
            {/* Armen peker mot huset */}
            <path d="M24 -192 L112 -214" stroke={farge} strokeWidth={26} strokeLinecap="round" />
            <circle cx={122} cy={-216} r={13} fill="#d9a582" />
            <circle cx={0} cy={-256} r={36} fill="#d9a582" />
            <path d="M-46 -274 H46 V-284 H30 V-332 H-30 V-284 H-46 Z" fill="#1f2937" />
        </g>
    );
}

export function KrimHuset({ beat, playing }: VisualProps) {
    const skjev = beat === 0 ? 2 : 5;
    const sprekker = [
        'M640 470 l22 60 l-26 44 l30 66 l-14 60',
        'M930 440 l-24 52 l30 48 l-22 62',
        'M780 650 l-30 34 l16 44',
        'M1000 560 l-34 44 l20 60 l-26 50',
        'M590 600 l30 40 l-14 60',
    ];
    return (
        <div className="absolute inset-0 overflow-hidden">
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <linearGradient id="krimhus-himmel" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="#5b6f9a" />
                        <stop offset="1" stopColor="#f6cfa0" />
                    </linearGradient>
                </defs>
                <rect width={1600} height={900} fill="url(#krimhus-himmel)" />
                <path d="M0 700 Q400 640 800 690 T1600 670 V900 H0 Z" fill="#8a8f63" />
                <path d="M0 760 Q800 720 1600 760 V900 H0 Z" fill="#6f7548" />

                {/* Huset. Tyngdepunktet ligger nederst, så det heller uten å gli. */}
                <motion.g
                    initial={{ rotate: 0 }}
                    animate={{ rotate: skjev }}
                    transition={{ duration: playing ? 2.4 : 0, ease: 'easeOut' }}
                    style={{ transformOrigin: '800px 760px' }}
                >
                    <rect x={560} y={420} width={480} height={345} fill="#d9b98a" stroke="#7c4a21" strokeWidth={8} />
                    <rect x={530} y={400} width={540} height={34} fill="#9a6a3c" />
                    <path d="M510 404 L800 236 L1090 404 Z" fill="#a4452f" stroke="#7a2f1f" strokeWidth={8} />
                    {/* Hull i taket */}
                    <path d="M890 300 l70 40 l-34 26 l-52 -22 Z" fill="#3b2a22" />
                    {[620, 900].map((x, i) => (
                        <g key={x} transform={i ? `rotate(9 ${x + 45} 530)` : undefined}>
                            <rect x={x} y={480} width={90} height={110} rx={45} fill="#3f4a5a" stroke="#7c4a21" strokeWidth={8} />
                            <path d={`M${x + 45} 480 V590 M${x} 540 H${x + 90}`} stroke="#7c4a21" strokeWidth={6} />
                        </g>
                    ))}
                    <path d="M745 765 V640 Q800 580 855 640 V765 Z" fill="#6b4426" stroke="#7c4a21" strokeWidth={8} />
                    {sprekker.slice(0, beat === 0 ? 3 : 5).map((d) => (
                        <motion.path
                            key={d}
                            d={d}
                            fill="none"
                            stroke="#4a2c14"
                            strokeWidth={8}
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: playing ? 1.6 : 0 }}
                        />
                    ))}
                </motion.g>
                {/* Støttebjelke og nedfalt stein */}
                <path d="M1130 772 L1050 520" stroke="#6b4426" strokeWidth={22} strokeLinecap="round" />
                {[[1086, 776, 26], [1040, 790, 18], [520, 782, 22], [556, 796, 14]].map(([x, y, r]) => (
                    <rect key={x} x={x - r} y={y - r / 2} width={r * 2} height={r} rx={4} fill="#b98f5e" />
                ))}

                {NABOER.map((n, i) => {
                    // Den som snakker, er tydelig. De andre dempes.
                    const synlig = beat < 2 || beat === n.fra;
                    return (
                        <motion.g key={n.navn} initial={false} animate={{ opacity: synlig ? 1 : 0.35, x: beat === n.fra ? (n.x < 800 ? 50 : -50) : 0 }}>
                            <Nabo x={n.x} farge={beat === 0 ? ['#57534e', '#78716c', '#64748b'][i] : n.farge} vendt={n.x < 800 ? 1 : -1} />
                        </motion.g>
                    );
                })}

                {beat >= 1 && <Skilt x={800} y={830} linjer={['Det osmanske riket']} farge="#7c3a06" str={46} />}
                {beat === 1 &&
                    NABOER.map((n) => (
                        <Skilt key={n.navn} x={n.navn === 'Frankrike' ? 1455 : n.navn === 'Russland' ? 1190 : 290}
                            y={330} linjer={[n.navn]} farge={n.farge} />
                    ))}
                {NABOER.filter((n) => n.fra === beat).map((n) => (
                    <Skilt key={n.navn} x={n.tx} y={270} linjer={[n.navn, ...n.tanke]} farge={n.farge} str={42} />
                ))}
            </svg>
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
        </div>
    );
}
