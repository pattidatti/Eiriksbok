import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Tid i riktig målestokk. To moduser:
 * - makter: stormaktene som presser på fra 800-tallet fvt
 * - spraket: Roma i 64 fvt, og hvor lenge tegnene var i bruk
 */

type Modus = 'makter' | 'spraket';
const SERIF = 'Georgia, "Times New Roman", serif';
const LILLA = '#7b1f5c';

function Akse({
    y,
    fra,
    til,
    merker,
}: {
    y: number;
    fra: number;
    til: number;
    merker: [number, string][];
}) {
    return (
        <g>
            <path
                d={`M${fra} ${y} H${til}`}
                stroke="#4d3a28"
                strokeWidth={7}
                strokeLinecap="round"
            />
            {merker.map(([x, t]) => (
                <g key={t}>
                    <path d={`M${x} ${y - 15} V${y + 15}`} stroke="#4d3a28" strokeWidth={6} />
                    <text
                        x={x}
                        y={y + 62}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={700}
                        fill="#33241a"
                    >
                        {t}
                    </text>
                </g>
            ))}
        </g>
    );
}

/** En rekke skjold med spyd bak, som skyves inn fra høyre. `s` er størrelsen. */
function Skjoldvegg({
    x,
    s,
    farge,
    navn,
    tid,
    delay,
}: {
    x: number;
    s: number;
    farge: string;
    navn: string;
    tid: string;
    delay: number;
}) {
    return (
        <motion.g
            initial={{ opacity: 0, x: 420 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay, duration: 1.1, ease: 'easeOut' }}
        >
            {[0, 1, 2, 3].map((k) => (
                <g key={k} transform={`translate(${x + k * 104 * s} ${735 - 62 * s}) scale(${s})`}>
                    <path d="M24 60 L-22 -150" stroke="#5b3d25" strokeWidth={8} />
                    <path d="M-32 -146 L-28 -190 L-10 -152 Z" fill="#8b8f96" />
                    <circle r={58} fill={farge} stroke="#2b1a10" strokeWidth={6} />
                    <circle r={35} fill="none" stroke="#f6e7c4" strokeWidth={5} />
                    <circle r={12} fill="#f6e7c4" />
                </g>
            ))}
            <text
                x={x + 156 * s}
                y={800}
                textAnchor="middle"
                fontSize={48}
                fontWeight={800}
                fill="#33241a"
            >
                {navn}
            </text>
            <text
                x={x + 156 * s}
                y={852}
                textAnchor="middle"
                fontSize={42}
                fontWeight={700}
                fill="#5b2f12"
            >
                {tid}
            </text>
        </motion.g>
    );
}

function Bystat({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M-150 0 L-150 -110 L-110 -110 L-110 -160 L-50 -160 L-50 -90 L-10 -90 L-10 -200 L50 -200 L50 -120 L100 -120 L100 -70 L150 -70 L150 0 Z"
                fill="#cda46a"
                stroke="#6b4a2a"
                strokeWidth={6}
            />
            {[-125, -80, 20, 122].map((k, i) => (
                <rect
                    key={k}
                    x={k - 9}
                    y={i === 2 ? -170 : i === 3 ? -48 : -84}
                    width={18}
                    height={30}
                    fill="#4a3322"
                />
            ))}
        </g>
    );
}

function Makter({ beat }: { beat: number }) {
    return (
        <>
            <rect width={1600} height={900} fill="#efe0bd" />
            <path d="M0 720 H1600 V900 H0 Z" fill="#d6bd8a" />
            <circle cx={1240} cy={270} r={92} fill="#f6c667" />
            <path
                d="M420 720 Q560 380 760 520 Q900 300 1100 500 Q1280 350 1600 480 V720 Z"
                fill="#c9ae7c"
            />
            <path d="M700 720 Q880 520 1060 640 Q1300 500 1600 620 V720 Z" fill="#b99a66" />
            <path d="M0 720 H150 V900 H0 Z" fill="#3f86a3" />
            <text
                x={800}
                y={96}
                textAnchor="middle"
                fontSize={58}
                fontWeight={700}
                fontFamily={SERIF}
                fill="#33241a"
            >
                {
                    ['Rikdom uten hær', 'Assyrerne presser på', 'Babylonerne, så perserne'][
                        Math.min(beat, 2)
                    ]
                }
            </text>
            <g transform="translate(-160 -288) scale(1.4)">
                <Bystat x={390} y={720} />
            </g>
            <text x={390} y={800} textAnchor="middle" fontSize={46} fontWeight={800} fill={LILLA}>
                Fønikia
            </text>
            {beat === 0 && (
                <g>
                    {/* Varer uten vakter */}
                    {[0, 1, 2, 3, 4].map((k) => (
                        <motion.g
                            key={k}
                            initial={{ opacity: 0, y: -60 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + k * 0.25 }}
                        >
                            <path
                                transform={`translate(${800 + k * 150} 735) scale(2)`}
                                d="M-6 0 Q-34 -30 -30 -66 Q-28 -88 -12 -96 L-12 -118 L12 -118 L12 -96 Q28 -88 30 -66 Q34 -30 6 0 Z"
                                fill={k % 2 ? LILLA : '#c66a3d'}
                                stroke="#4d2a14"
                                strokeWidth={4}
                            />
                        </motion.g>
                    ))}
                    <text
                        x={1100}
                        y={812}
                        textAnchor="middle"
                        fontSize={46}
                        fontWeight={800}
                        fill="#33241a"
                    >
                        Rikdom
                    </text>
                </g>
            )}
            {beat === 1 && (
                <Skjoldvegg
                    x={830}
                    s={1.7}
                    farge="#a4452f"
                    navn="Det assyriske riket"
                    tid="fra 800-tallet fvt"
                    delay={0.2}
                />
            )}
            {beat >= 2 && (
                <>
                    <motion.g
                        animate={{ opacity: [1, 1, 0.65] }}
                        transition={{ duration: 3, times: [0, 0.6, 1] }}
                    >
                        <Skjoldvegg
                            x={740}
                            s={0.95}
                            farge="#2f6690"
                            navn="Babylonerne"
                            tid="etter assyrerne"
                            delay={0.2}
                        />
                    </motion.g>
                    <Skjoldvegg
                        x={1170}
                        s={1.05}
                        farge="#3f7a5c"
                        navn="Perserne"
                        tid="tok over i 538 fvt"
                        delay={1.4}
                    />
                </>
            )}
        </>
    );
}

const px = (aar: number) => 150 + ((aar + 1100) / 1900) * 1300;

function Spraket({ beat }: { beat: number }) {
    return (
        <>
            <rect width={1600} height={900} fill="#dfe9ec" />
            <text
                x={800}
                y={96}
                textAnchor="middle"
                fontSize={58}
                fontWeight={700}
                fontFamily={SERIF}
                fill="#1f2937"
            >
                {
                    [
                        '64 fvt: en del av Romerriket',
                        'Språket levde i Kartago',
                        'Språket levde lenge',
                    ][Math.min(beat, 2)]
                }
            </text>
            <Akse
                y={690}
                fra={110}
                til={1490}
                merker={[
                    [px(-1000), '1000 fvt'],

                    [px(-64), '64 fvt'],
                    [px(600), '600-tallet evt.'],
                ]}
            />
            <text x={px(-1000) - 40} y={252} fontSize={44} fontWeight={800} fill="#6b3a1a">
                Fønikia
            </text>
            <defs>
                {/* Begynnelsen er tonet ut: Fønikia oppsto ikke i år 1000 fvt. */}
                <linearGradient id="fon-tid" x1="0" y1="0" x2="0.35" y2="0">
                    <stop offset="0" stopColor="#c98a4b" stopOpacity={0} />
                    <stop offset="1" stopColor="#c98a4b" />
                </linearGradient>
                {/* Fra 800-tallet fvt presser stormaktene på, og så tar de over. */}
                <linearGradient id="fon-press" x1="0" y1="0" x2="0.5" y2="0">
                    <stop offset="0" stopColor="#c98a4b" />
                    <stop offset="1" stopColor="#ecd9bd" />
                </linearGradient>
            </defs>
            <rect x={60} y={280} width={px(-64) - 60} height={92} fill="url(#fon-tid)" />
            <rect
                x={px(-800)}
                y={280}
                width={px(-64) - px(-800)}
                height={92}
                fill="url(#fon-press)"
            />
            <text
                x={(px(-538) + px(-64)) / 2}
                y={341}
                textAnchor="middle"
                fontSize={39}
                fontWeight={700}
                fill="#5b2f12"
            >
                andre tar over
            </text>
            <motion.g
                initial={{ opacity: beat === 0 ? 0 : 1 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
            >
                <path d={`M${px(-64)} 250 V690`} stroke="#a4243b" strokeWidth={8} />
                <text x={px(-64) + 26} y={318} fontSize={44} fontWeight={800} fill="#a4243b">
                    Roma tar over
                </text>
                <text x={px(-64) + 26} y={368} fontSize={40} fontWeight={600} fill="#334155">
                    provinsen Syria
                </text>
            </motion.g>
            {beat >= 1 && (
                <g>
                    <motion.rect
                        x={px(-1000)}
                        y={500}
                        height={92}
                        fill={LILLA}
                        initial={{ width: px(-64) - px(-1000) }}
                        animate={{ width: px(620) - px(-1000) }}
                        transition={{ duration: 2.2, ease: 'easeInOut' }}
                    />
                    <text x={px(-1000) - 40} y={472} fontSize={44} fontWeight={800} fill={LILLA}>
                        Språket
                    </text>
                    <motion.text
                        x={px(290)}
                        y={561}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={800}
                        fill="#ffffff"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2 }}
                    >
                        Punisk
                    </motion.text>
                </g>
            )}
            {beat >= 2 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                >
                    <path
                        d={`M${px(-1000)} 790 V820 H${px(620)} V790`}
                        fill="none"
                        stroke="#1f2937"
                        strokeWidth={7}
                    />
                    <rect x={500} y={786} width={520} height={72} rx={16} fill="#1f2937" />
                    <text
                        x={760}
                        y={837}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={800}
                        fill="#ffffff"
                    >
                        Språket: over 1500 år
                    </text>
                </motion.g>
            )}
        </>
    );
}

export function FonikerneTid({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'makter';
    return (
        <svg
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
        >
            {modus === 'makter' ? <Makter beat={beat} /> : <Spraket beat={beat} />}
        </svg>
    );
}
