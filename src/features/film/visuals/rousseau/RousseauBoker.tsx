import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEK, BLEKK, GRA, H, ROD } from './felles2d';

/**
 * Bøkene på Rousseaus livslinje (1712-1778): ulikheten (1755), Samfunnskontrakten og Émile
 * (1762), fordømt i Genève, og lest over hele Europa.
 */

const AKSE_Y = 640;
const X0 = 160;
const X1 = 1440;
const xFor = (aar: number) => X0 + ((aar - 1712) / (1778 - 1712)) * (X1 - X0);

interface Bok {
    linjer: string[];
    aar: number;
    cx: number;
    farge: string;
    fraBeat: number;
}

const BOKER: Bok[] = [
    {
        linjer: ['Om ulikheten', 'mellom', 'mennesker'],
        aar: 1755,
        cx: 580,
        farge: '#92400e',
        fraBeat: 1,
    },
    { linjer: ['Samfunns-', 'kontrakten'], aar: 1762, cx: 940, farge: '#1d4ed8', fraBeat: 2 },
    {
        linjer: ['Émile', 'Hvordan barn', 'bør oppdras'],
        aar: 1762,
        cx: 1290,
        farge: '#047857',
        fraBeat: 3,
    },
];

const BW = 320;
const BY = 190;
const BH = 250;

const TEKST = [
    'Noen få, men kraftfulle bøker',
    'Eiendom og rikdom delte folk i fattige og rike',
    'Hvordan et fritt folk kan styre seg selv',
    'Samme år: hvordan barn bør oppdras',
    'Myndighetene ble redde',
    'Rousseau flykter for å unngå å bli arrestert',
];

export function RousseauBoker({ beat }: VisualProps) {
    return (
        <div className="absolute inset-0" style={{ background: BLEK }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <text
                    x={B / 2}
                    y={100}
                    textAnchor="middle"
                    fontSize={50}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    Rousseaus bøker
                </text>

                {/* Livslinja */}
                <line
                    x1={X0}
                    y1={AKSE_Y}
                    x2={X1}
                    y2={AKSE_Y}
                    stroke="#475569"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
                {[
                    { aar: 1712, tekst: '1712' },
                    { aar: 1742, tekst: '1742' },
                    { aar: 1755, tekst: '1755' },
                    { aar: 1762, tekst: '1762' },
                    { aar: 1778, tekst: '1778' },
                ].map((m) => (
                    <g key={m.aar}>
                        <circle
                            cx={xFor(m.aar)}
                            cy={AKSE_Y}
                            r={13}
                            fill="#ffffff"
                            stroke="#475569"
                            strokeWidth={6}
                        />
                        <text
                            x={xFor(m.aar)}
                            y={AKSE_Y + 58}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={800}
                            fill="#475569"
                        >
                            {m.tekst}
                        </text>
                    </g>
                ))}
                <text
                    x={X0}
                    y={AKSE_Y + 100}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={700}
                    fill="#64748b"
                >
                    født 1712
                </text>
                <text
                    x={xFor(1742)}
                    y={AKSE_Y + 100}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={700}
                    fill="#64748b"
                >
                    Paris
                </text>
                <text
                    x={X1}
                    y={AKSE_Y + 100}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={700}
                    fill="#64748b"
                >
                    død 1778
                </text>

                {BOKER.map((b, i) => {
                    const vist = beat >= b.fraBeat;
                    const farge = vist ? b.farge : GRA;
                    return (
                        <g key={i}>
                            <line
                                x1={b.cx}
                                y1={BY + BH}
                                x2={xFor(b.aar)}
                                y2={AKSE_Y - 14}
                                stroke={farge}
                                strokeWidth={5}
                                strokeDasharray={vist ? undefined : '10 10'}
                            />
                            <motion.g
                                initial={false}
                                animate={{ opacity: vist ? 1 : 0.55 }}
                                transition={{ duration: 0.6 }}
                            >
                                <rect
                                    x={b.cx - BW / 2}
                                    y={BY}
                                    width={BW}
                                    height={BH}
                                    rx={14}
                                    fill={vist ? farge : '#e2e8f0'}
                                />
                                <rect
                                    x={b.cx - BW / 2}
                                    y={BY}
                                    width={26}
                                    height={BH}
                                    rx={8}
                                    fill="#000000"
                                    opacity={0.2}
                                />
                                {vist &&
                                    b.linjer.map((l, j) => (
                                        <text
                                            key={j}
                                            x={b.cx + 12}
                                            y={BY + 78 + j * 50}
                                            textAnchor="middle"
                                            fontSize={j === 0 ? 40 : 34}
                                            fontWeight={j === 0 ? 900 : 700}
                                            fill="#ffffff"
                                        >
                                            {l}
                                        </text>
                                    ))}
                            </motion.g>
                        </g>
                    );
                })}

                {beat >= 4 && (
                    <motion.g
                        initial={{ opacity: 0, scale: 1.4 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                        style={{ transformOrigin: '1115px 152px' }}
                    >
                        <rect
                            x={820}
                            y={120}
                            width={590}
                            height={64}
                            rx={14}
                            fill="#ffffff"
                            stroke={ROD}
                            strokeWidth={7}
                        />
                        <text
                            x={1115}
                            y={166}
                            textAnchor="middle"
                            fontSize={38}
                            fontWeight={900}
                            fill={ROD}
                            letterSpacing={2}
                        >
                            FORDØMT I GENÈVE
                        </text>
                    </motion.g>
                )}

                {beat >= 5 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                    >
                        {Array.from({ length: 9 }, (_, i) => {
                            const x = 90 + (i % 3) * 90;
                            const y = 210 + Math.floor(i / 3) * 80;
                            return (
                                <motion.rect
                                    key={i}
                                    x={x}
                                    y={y}
                                    width={60}
                                    height={62}
                                    rx={6}
                                    fill={BOKER[i % 3].farge}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.2 + i * 0.1 }}
                                />
                            );
                        })}
                        <text
                            x={210}
                            y={480}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={900}
                            fill={BLEKK}
                        >
                            Lest over
                        </text>
                        <text
                            x={210}
                            y={516}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={900}
                            fill={BLEKK}
                        >
                            hele Europa
                        </text>
                    </motion.g>
                )}

                <AnimatePresence mode="wait">
                    <motion.text
                        key={beat}
                        x={B / 2}
                        y={850}
                        textAnchor="middle"
                        fontSize={42}
                        fontWeight={800}
                        fill={beat >= 4 ? ROD : BLEKK}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                    >
                        {TEKST[Math.min(beat, TEKST.length - 1)]}
                    </motion.text>
                </AnimatePresence>
            </svg>
        </div>
    );
}
