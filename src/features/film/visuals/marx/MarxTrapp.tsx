import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLAA, BLEKK, GRONN, GULL, H, PAPIR, ROD } from './felles2d';

/**
 * «snudd»: ideenes verden øverst og tingene (mat, redskaper, fabrikker) nederst, til Marx
 * snur bildet på hodet. «trapp»: klassekampene trinn for trinn, fra antikken til Marx sin tid,
 * og det klasseløse samfunnet Marx trodde skulle komme.
 */

type Modus = 'snudd' | 'trapp';

export function MarxTrapp({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'snudd';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: PAPIR }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'snudd' ? <Snudd beat={beat} /> : <Trapp beat={beat} />}
            </svg>
        </div>
    );
}

const fjaer = { type: 'spring', stiffness: 70, damping: 16 } as const;

function Snudd({ beat }: { beat: number }) {
    const snudd = beat >= 1;
    const ideY = snudd ? 560 : 110;
    const tingY = snudd ? 70 : 600;
    const tekst = [
        'Platon og Kant lette etter evige sannheter i ideenes verden',
        'Marx snudde dette på hodet',
        'Marx: Kampen om hvem som eier tingene, forandrer samfunnet',
        'Historisk materialisme: det håndfaste er den viktigste drivkraften',
    ][Math.min(beat, 3)];
    return (
        <>
            {/* Ideenes verden */}
            <motion.g
                initial={false}
                animate={{ y: ideY, opacity: beat >= 2 ? 0.55 : 1 }}
                transition={fjaer}
            >
                {[
                    [520, 120, 170, 95],
                    [700, 80, 190, 110],
                    [880, 120, 170, 95],
                    [700, 150, 300, 80],
                ].map(([cx, cy, rx, ry], i) => (
                    <ellipse
                        key={i}
                        cx={cx}
                        cy={cy}
                        rx={rx}
                        ry={ry}
                        fill="#e0e7ff"
                        stroke="#a5b4fc"
                        strokeWidth={4}
                    />
                ))}
                <text
                    x={700}
                    y={135}
                    textAnchor="middle"
                    fontSize={50}
                    fontWeight={900}
                    fill="#3730a3"
                >
                    Ideenes verden
                </text>
                {beat === 0 && (
                    <>
                        <Figur x={330} y={200} farge="#6366f1" tekst="Platon" />
                        <Figur x={1070} y={200} farge="#6366f1" tekst="Kant" />
                    </>
                )}
                {beat >= 2 && (
                    <g>
                        <Kryss x={1100} y={110} />
                        <text x={1150} y={128} fontSize={40} fontWeight={900} fill={ROD}>
                            Ikke ideene
                        </text>
                    </g>
                )}
            </motion.g>

            {/* Samfunnet i midten */}
            <g>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                    <g key={i} transform={`translate(${470 + i * 80}, 400)`}>
                        <rect
                            x={-30}
                            y={0}
                            width={60}
                            height={56}
                            fill={beat >= 3 ? '#99f6e4' : '#cbd5e1'}
                            stroke="#64748b"
                            strokeWidth={3}
                        />
                        <path d="M -38 2 L 0 -34 L 38 2 Z" fill="#94a3b8" />
                    </g>
                ))}
                <text x={1000} y={448} fontSize={40} fontWeight={900} fill="#475569">
                    Samfunnet
                </text>
            </g>

            {/* Tingene */}
            <motion.g
                initial={false}
                animate={{ y: tingY, opacity: beat === 0 ? 0.45 : 1 }}
                transition={fjaer}
            >
                <Ting x={470} ikon="mat" tekst="Mat" />
                <Ting x={700} ikon="redskap" tekst="Redskaper" />
                <Ting x={930} ikon="fabrikk" tekst="Fabrikker" />
                {beat >= 2 && (
                    <g>
                        <rect
                            x={1080}
                            y={40}
                            width={420}
                            height={110}
                            rx={18}
                            fill="#ffffff"
                            stroke={ROD}
                            strokeWidth={5}
                        />
                        <text
                            x={1290}
                            y={86}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={900}
                            fill={ROD}
                        >
                            Kampen om
                        </text>
                        <text
                            x={1290}
                            y={128}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={900}
                            fill={ROD}
                        >
                            hvem som eier dem
                        </text>
                    </g>
                )}
            </motion.g>

            {beat >= 2 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <line
                        x1={700}
                        y1={260}
                        x2={700}
                        y2={340}
                        stroke={ROD}
                        strokeWidth={14}
                        strokeLinecap="round"
                    />
                    <path d="M 670 335 L 700 375 L 730 335 Z" fill={ROD} />
                </motion.g>
            )}

            <AnimatePresence mode="wait">
                <motion.text
                    key={beat}
                    x={800}
                    y={870}
                    textAnchor="middle"
                    fontSize={42}
                    fontWeight={900}
                    fill={beat >= 3 ? GRONN : BLEKK}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                >
                    {tekst}
                </motion.text>
            </AnimatePresence>
        </>
    );
}

function Ting({
    x,
    ikon,
    tekst,
}: {
    x: number;
    ikon: 'mat' | 'redskap' | 'fabrikk';
    tekst: string;
}) {
    return (
        <g>
            <circle cx={x} cy={80} r={70} fill="#fef3c7" stroke={GULL} strokeWidth={5} />
            {ikon === 'mat' && (
                <g>
                    <ellipse cx={x} cy={84} rx={46} ry={28} fill="#d97706" />
                    <path
                        d={`M ${x - 30} ${78} q 10 -12 20 0 q 10 -12 20 0 q 10 -12 20 0`}
                        stroke="#fde68a"
                        strokeWidth={4}
                        fill="none"
                    />
                </g>
            )}
            {ikon === 'redskap' && (
                <g>
                    <rect
                        x={x - 6}
                        y={50}
                        width={12}
                        height={74}
                        rx={4}
                        fill="#78350f"
                        transform={`rotate(35 ${x} 87)`}
                    />
                    <rect
                        x={x - 34}
                        y={40}
                        width={50}
                        height={26}
                        rx={5}
                        fill="#475569"
                        transform={`rotate(35 ${x} 87)`}
                    />
                </g>
            )}
            {ikon === 'fabrikk' && (
                <g>
                    <rect x={x - 42} y={78} width={84} height={42} fill="#8a3b26" />
                    <path
                        d={`M ${x - 42} 78 l 21 -18 l 0 18 l 21 -18 l 0 18 l 21 -18 l 0 18`}
                        fill="#8a3b26"
                    />
                    <rect x={x + 24} y={36} width={12} height={44} fill="#6b2a1a" />
                </g>
            )}
            <text x={x} y={192} textAnchor="middle" fontSize={36} fontWeight={900} fill={GULL}>
                {tekst}
            </text>
        </g>
    );
}

function Kryss({ x, y }: { x: number; y: number }) {
    return (
        <g stroke={ROD} strokeWidth={12} strokeLinecap="round">
            <line x1={x - 22} y1={y - 22} x2={x + 22} y2={y + 22} />
            <line x1={x + 22} y1={y - 22} x2={x - 22} y2={y + 22} />
        </g>
    );
}

function Figur({
    x,
    y,
    farge,
    tekst,
    liten = false,
}: {
    x: number;
    y: number;
    farge: string;
    tekst?: string;
    liten?: boolean;
}) {
    const s = liten ? 0.75 : 1;
    return (
        <g transform={`translate(${x}, ${y}) scale(${s})`}>
            <circle cx={0} cy={-80} r={20} fill="#e8c39e" stroke="#1e293b" strokeWidth={3} />
            <rect x={-22} y={-58} width={44} height={58} rx={16} fill={farge} />
            {tekst && (
                <text x={0} y={44} textAnchor="middle" fontSize={34} fontWeight={900} fill={farge}>
                    {tekst}
                </text>
            )}
        </g>
    );
}

interface Trinn {
    tid: string;
    under: string;
    over: string;
    fraBeat: number;
}

const TRINN: Trinn[] = [
    { tid: 'Antikken', under: 'Slaver', over: 'Herrer', fraBeat: 1 },
    { tid: 'Middelalderen', under: 'Bønder', over: 'Adelen', fraBeat: 2 },
    { tid: 'Marx sin tid', under: 'Arbeidere', over: 'Kapitaleiere', fraBeat: 3 },
];

function Trapp({ beat }: { beat: number }) {
    const sitatStort = beat === 0;
    return (
        <>
            <AnimatePresence mode="wait">
                {sitatStort ? (
                    <motion.g
                        key="stort"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <rect
                            x={180}
                            y={250}
                            width={1240}
                            height={340}
                            rx={30}
                            fill="#ffffff"
                            stroke={ROD}
                            strokeWidth={6}
                        />
                        {[
                            '«Historien om alle samfunn som har',
                            'eksistert til nå, er historien',
                            'om klassekamper.»',
                        ].map((l, i) => (
                            <text
                                key={l}
                                x={800}
                                y={350 + i * 70}
                                textAnchor="middle"
                                fontSize={52}
                                fontWeight={900}
                                fill={BLEKK}
                            >
                                {l}
                            </text>
                        ))}
                        <text
                            x={800}
                            y={555}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#64748b"
                        >
                            Marx og Engels, Det kommunistiske manifest (1848)
                        </text>
                    </motion.g>
                ) : (
                    <motion.g
                        key="lite"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <text x={60} y={80} fontSize={40} fontWeight={900} fill={ROD}>
                            Marx og Engels: all historie handler om klassekamp
                        </text>
                    </motion.g>
                )}
            </AnimatePresence>

            {!sitatStort &&
                TRINN.map((t, i) => {
                    if (beat < t.fraBeat) return null;
                    const x = 80 + i * 360;
                    const topp = 760 - i * 150;
                    const aktiv = beat === t.fraBeat || (i === 2 && beat >= 3);
                    return (
                        <motion.g
                            key={t.tid}
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: aktiv ? 1 : 0.8, y: 0 }}
                            transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                        >
                            <rect
                                x={x}
                                y={topp}
                                width={340}
                                height={900 - topp}
                                fill="#e7dcc6"
                                stroke="#a8977a"
                                strokeWidth={4}
                            />
                            <text
                                x={x + 170}
                                y={topp + 56}
                                textAnchor="middle"
                                fontSize={36}
                                fontWeight={900}
                                fill="#57534e"
                            >
                                {t.tid}
                            </text>
                            <Figur x={x + 70} y={topp - 50} farge={BLAA} liten />
                            <Figur x={x + 120} y={topp - 50} farge={BLAA} liten />
                            <Figur x={x + 260} y={topp - 50} farge={GULL} />
                            <path
                                d={`M ${x + 168} ${topp - 140} l 16 30 l -20 6 l 16 32`}
                                stroke={ROD}
                                strokeWidth={7}
                                fill="none"
                                strokeLinejoin="round"
                            />
                            {i > 0 && beat >= 4 && (
                                <text
                                    x={x + 170}
                                    y={topp + 100}
                                    textAnchor="middle"
                                    fontSize={28}
                                    fontWeight={800}
                                    fill={ROD}
                                >
                                    ny konflikt
                                </text>
                            )}
                            <text
                                x={x + 70}
                                y={topp - 180}
                                textAnchor="middle"
                                fontSize={28}
                                fontWeight={900}
                                fill={BLAA}
                            >
                                {t.under}
                            </text>
                            <text
                                x={x + 275}
                                y={topp - 180}
                                textAnchor="middle"
                                fontSize={28}
                                fontWeight={900}
                                fill={GULL}
                            >
                                {t.over}
                            </text>
                        </motion.g>
                    );
                })}

            {beat >= 5 && (
                <motion.g
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                >
                    <rect
                        x={1160}
                        y={310}
                        width={400}
                        height={590}
                        fill="#ccfbf1"
                        stroke={GRONN}
                        strokeWidth={4}
                        strokeDasharray="16 10"
                    />
                    <text
                        x={1360}
                        y={370}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill={GRONN}
                    >
                        Marx trodde:
                    </text>
                    <text
                        x={1360}
                        y={420}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill={GRONN}
                    >
                        ingen klasser mer
                    </text>
                    {[0, 1, 2, 3].map((i) => (
                        <Figur key={i} x={1235 + i * 85} y={290} farge={GRONN} liten />
                    ))}
                </motion.g>
            )}
            {beat === 4 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <rect
                        x={1160}
                        y={330}
                        width={400}
                        height={130}
                        rx={16}
                        fill="#ffffff"
                        stroke={ROD}
                        strokeWidth={4}
                    />
                    <text
                        x={1360}
                        y={385}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={900}
                        fill={ROD}
                    >
                        Marx: denne kampen
                    </text>
                    <text
                        x={1360}
                        y={428}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={900}
                        fill={ROD}
                    >
                        blir den siste
                    </text>
                </motion.g>
            )}
        </>
    );
}
