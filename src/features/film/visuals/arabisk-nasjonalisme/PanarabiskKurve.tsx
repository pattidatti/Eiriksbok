import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Drømmen som en kurve: sterkere eller svakere fra 1916 til 1979. Høyden følger
 * Enhetsbarometeret i artikkelen, men aksen har ingen tall, bare retning. Tre moduser
 * viser hver sin del: start (1916-1947), topp (1956-1961) og fall (1967-1989).
 */

type Modus = 'start' | 'topp' | 'fall';

const B = 1600;
const H = 900;
const X0 = 190;
const X1 = 1500;
const Y_TOPP = 260;
const Y_BUNN = 730;
const AR0 = 1912;
const AR1 = 1992;

const x = (ar: number) => X0 + ((ar - AR0) / (AR1 - AR0)) * (X1 - X0);
const y = (niva: number) => Y_BUNN - (niva / 100) * (Y_BUNN - Y_TOPP);

interface Punkt {
    ar: number;
    niva: number;
    /** Kort merke ved punktet. */
    navn: string;
    /** Under eller over punktet. */
    under?: boolean;
}

const PUNKTER: Punkt[] = [
    { ar: 1916, niva: 45, navn: '1916' },
    { ar: 1924, niva: 30, navn: '1924', under: true },
    { ar: 1945, niva: 45, navn: '1945', under: true },
    { ar: 1947, niva: 55, navn: '1947' },
    { ar: 1956, niva: 75, navn: '1956', under: true },
    { ar: 1958, niva: 90, navn: '1958' },
    { ar: 1961, niva: 60, navn: '1961', under: true },
    { ar: 1967, niva: 30, navn: '1967', under: true },
    { ar: 1979, niva: 15, navn: '1979', under: true },
];

/** Første punkt som er nytt i modusen, og hvilken beat hvert nytt punkt kommer på. */
const NYE: Record<Modus, { forste: number; beats: number[] }> = {
    start: { forste: 0, beats: [0, 1, 2, 4] },
    topp: { forste: 4, beats: [0, 1, 2] },
    fall: { forste: 7, beats: [0, 3] },
};

const TEKST: Record<Modus, string[]> = {
    start: [
        '1916: opprøret mot osmanene',
        '1924: stormaktene sier nei',
        '1945: Den arabiske liga, Kairo',
        'Ligaen: hjelpe koloniene til å bli selvstendige',
        '1947: Baath-partiet i Syria',
    ],
    topp: ['1956: Nasser og Suez', '1958: Egypt og Syria blir ett land', '1961: Syria bryter ut'],
    fall: [
        '1967: seksdagerskrigen',
        'Palestinsk nasjonalisme blir sterkere',
        '1970: Nasser dør',
        '1979: Egypt slutter fred med Israel',
        'Egypt utestengt fra ligaen til 1989',
    ],
};

function synligFra(modus: Modus, i: number): number {
    const { forste, beats } = NYE[modus];
    if (i < forste) return -1;
    const b = beats[i - forste];
    return b === undefined ? 99 : b;
}

export function PanarabiskKurve({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus && props.modus in NYE ? props.modus : 'start';
    const tekster = TEKST[modus];
    const tekst = tekster[Math.min(beat, tekster.length - 1)];
    const synlige = PUNKTER.map((p, i) => ({ p, i, fra: synligFra(modus, i) })).filter(
        (s) => s.fra <= beat
    );
    const siste = synlige[synlige.length - 1];

    return (
        <div className="absolute inset-0" style={{ background: '#f8f5ef' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {/* Akser */}
                <line x1={X0} y1={Y_BUNN} x2={X1} y2={Y_BUNN} stroke="#94a3b8" strokeWidth={4} />
                <line
                    x1={X0}
                    y1={Y_TOPP - 20}
                    x2={X0}
                    y2={Y_BUNN}
                    stroke="#94a3b8"
                    strokeWidth={4}
                />
                <path
                    d={`M ${X0 - 14} ${Y_TOPP - 6} L ${X0} ${Y_TOPP - 34} L ${X0 + 14} ${Y_TOPP - 6}`}
                    fill="#94a3b8"
                />
                <text
                    x={X0 - 20}
                    y={Y_TOPP + 20}
                    textAnchor="end"
                    fontSize={30}
                    fontWeight={800}
                    fill="#15803d"
                >
                    sterkere
                </text>
                <text
                    x={X0 - 20}
                    y={Y_BUNN - 10}
                    textAnchor="end"
                    fontSize={30}
                    fontWeight={800}
                    fill="#b91c1c"
                >
                    svakere
                </text>
                {[1920, 1940, 1960, 1980].map((a) => (
                    <g key={a}>
                        <line
                            x1={x(a)}
                            y1={Y_BUNN}
                            x2={x(a)}
                            y2={Y_BUNN + 14}
                            stroke="#94a3b8"
                            strokeWidth={3}
                        />
                        <text
                            x={x(a)}
                            y={Y_BUNN + 50}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={700}
                            fill="#64748b"
                        >
                            {a}
                        </text>
                    </g>
                ))}

                {/* Utestengt-feltet 1979-1989 */}
                {modus === 'fall' && beat >= 4 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        <rect
                            x={x(1979)}
                            y={Y_BUNN - 70}
                            width={x(1989) - x(1979)}
                            height={50}
                            rx={10}
                            fill="#fecaca"
                            stroke="#b91c1c"
                            strokeWidth={3}
                        />
                        <text
                            x={x(1989) + 14}
                            y={Y_BUNN - 34}
                            fontSize={28}
                            fontWeight={800}
                            fill="#7f1d1d"
                        >
                            1989
                        </text>
                    </motion.g>
                )}

                {/* Nasser dør, 1970 */}
                {modus === 'fall' && beat >= 2 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        <line
                            x1={x(1970)}
                            y1={Y_TOPP + 40}
                            x2={x(1970)}
                            y2={Y_BUNN}
                            stroke="#475569"
                            strokeWidth={4}
                            strokeDasharray="12 10"
                        />
                        <text
                            x={x(1970)}
                            y={Y_TOPP + 24}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={800}
                            fill="#334155"
                        >
                            1970
                        </text>
                    </motion.g>
                )}

                {/* Palestinsk nasjonalisme: egen stiplet linje, bare retning */}
                {modus === 'fall' && beat >= 1 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1 }}
                    >
                        <path
                            d={`M ${x(1977) + 4} ${y(62) - 22} L ${x(1977) + 18} ${y(62) + 12} L ${x(1977) - 16} ${y(62) + 6} Z`}
                            fill="#7c3aed"
                        />
                        <text
                            x={x(1977) + 30}
                            y={y(62) - 10}
                            fontSize={30}
                            fontWeight={800}
                            fill="#5b21b6"
                        >
                            palestinsk
                        </text>
                        <text
                            x={x(1977) + 30}
                            y={y(62) + 26}
                            fontSize={30}
                            fontWeight={800}
                            fill="#5b21b6"
                        >
                            nasjonalisme
                        </text>
                    </motion.g>
                )}

                {/* Linja */}
                {synlige.slice(1).map((s, k) => {
                    const a = synlige[k].p;
                    const ny = s.fra === beat && s.fra >= 0;
                    const gammel = s.fra < 0;
                    const ned = s.p.niva < a.niva;
                    return (
                        <motion.line
                            key={`l-${s.i}`}
                            x1={x(a.ar)}
                            y1={y(a.niva)}
                            x2={x(s.p.ar)}
                            y2={y(s.p.niva)}
                            stroke={gammel ? '#cbd5e1' : ned ? '#b91c1c' : '#15803d'}
                            strokeWidth={gammel ? 7 : 10}
                            strokeLinecap="round"
                            initial={ny ? { pathLength: 0 } : false}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.1, delay: 0.2 }}
                        />
                    );
                })}
                {synlige.map((s) => {
                    const gammel = s.fra < 0;
                    const ny = s.fra === beat;
                    const ty = s.p.under ? y(s.p.niva) + 52 : y(s.p.niva) - 28;
                    return (
                        <g key={`p-${s.i}`}>
                            <motion.circle
                                cx={x(s.p.ar)}
                                cy={y(s.p.niva)}
                                r={gammel ? 10 : 15}
                                fill={gammel ? '#cbd5e1' : '#0f172a'}
                                stroke="#fff"
                                strokeWidth={4}
                                initial={ny ? { opacity: 0 } : false}
                                animate={{ opacity: 1 }}
                                transition={{ delay: ny ? 1.1 : 0 }}
                            />
                            {!gammel && (
                                <motion.text
                                    x={x(s.p.ar)}
                                    y={ty}
                                    textAnchor="middle"
                                    fontSize={30}
                                    fontWeight={800}
                                    fill="#0f172a"
                                    stroke="#f8f5ef"
                                    strokeWidth={6}
                                    paintOrder="stroke"
                                    initial={ny ? { opacity: 0 } : false}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: ny ? 1.1 : 0 }}
                                >
                                    {s.p.navn}
                                </motion.text>
                            )}
                        </g>
                    );
                })}
                {siste && siste.fra >= 0 && (
                    <circle
                        cx={x(siste.p.ar)}
                        cy={y(siste.p.niva)}
                        r={15}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={5}
                    >
                        <animate
                            attributeName="r"
                            from="15"
                            to="46"
                            dur="1.6s"
                            repeatCount="indefinite"
                        />
                        <animate
                            attributeName="opacity"
                            from="1"
                            to="0"
                            dur="1.6s"
                            repeatCount="indefinite"
                        />
                    </circle>
                )}
                <text x={X0} y={H - 30} fontSize={24} fontWeight={600} fill="#64748b">
                    Skisse etter Enhetsbarometeret i artikkelen: viser retning, ikke målte tall
                </text>
            </svg>
            <div className="absolute top-[5%] left-[4%] px-5 py-2 rounded-2xl bg-white/95 shadow-xl font-display font-black text-3xl text-slate-900">
                Drømmen: sterkere eller svakere?
            </div>
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute top-[15%] right-[4%] max-w-[46%] px-5 py-3 rounded-2xl bg-slate-900 text-white shadow-xl text-2xl font-bold"
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
