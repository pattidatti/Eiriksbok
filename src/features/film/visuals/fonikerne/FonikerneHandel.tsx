import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { PURPUR } from './felles';

/** Mellommenn: skipet henter ett sted og selger et annet. Til slutt kongen og kjøpmennene. */

const SERIF = 'Georgia, "Times New Roman", serif';

function Hus({ x, y, b, h, f }: { x: number; y: number; b: number; h: number; f: string }) {
    return (
        <g>
            <rect x={x} y={y - h} width={b} height={h} fill={f} />
            <rect x={x - 8} y={y - h - 14} width={b + 16} height={18} fill="#8d6a41" />
            <rect x={x + b * 0.2} y={y - h + 34} width={26} height={38} fill="#4a3322" />
            <rect x={x + b * 0.62} y={y - h + 34} width={26} height={38} fill="#4a3322" />
        </g>
    );
}

function Person({
    x,
    y,
    s = 1,
    drakt,
    kappe,
    krone = false,
    hud = '#b07a50',
}: {
    x: number;
    y: number;
    s?: number;
    drakt: string;
    kappe?: string;
    krone?: boolean;
    hud?: string;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            {kappe && <path d="M-62 0 Q-58 -150 0 -166 Q58 -150 62 0 Z" fill={kappe} />}
            <path d="M-40 0 Q-40 -130 0 -156 Q40 -130 40 0 Z" fill={drakt} />
            <circle cx={0} cy={-190} r={34} fill={hud} />
            <path
                d="M-35 -188 Q-38 -230 0 -230 Q38 -230 35 -188 Q28 -210 0 -210 Q-28 -210 -35 -188 Z"
                fill="#2d211a"
            />
            <circle cx={-11} cy={-190} r={4} fill="#1c1512" />
            <circle cx={11} cy={-190} r={4} fill="#1c1512" />
            {krone && (
                <path
                    d="M-34 -216 L-38 -256 L-16 -236 L0 -262 L16 -236 L38 -256 L34 -216 Z"
                    fill="#e3b23c"
                    stroke="#a97c1c"
                    strokeWidth={3}
                />
            )}
        </g>
    );
}

function Last({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            {[-70, 0, 70].map((k) => (
                <g key={k} transform={`translate(${k} 0)`}>
                    <rect
                        x={-32}
                        y={-62}
                        width={64}
                        height={62}
                        rx={5}
                        fill="#c08a4c"
                        stroke="#7a5433"
                        strokeWidth={5}
                    />
                    <path d="M-32 -62 L32 0 M32 -62 L-32 0" stroke="#7a5433" strokeWidth={4} />
                </g>
            ))}
        </g>
    );
}

function Pung({ x, y, s }: { x: number; y: number; s: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path
                d="M-16 -70 Q-62 -40 -56 -8 Q-48 8 0 8 Q48 8 56 -8 Q62 -40 16 -70 Z"
                fill="#9c5a2e"
                stroke="#5f3518"
                strokeWidth={5}
            />
            <path
                d="M-26 -92 Q0 -74 26 -92 L16 -68 L-16 -68 Z"
                fill="#b9713d"
                stroke="#5f3518"
                strokeWidth={5}
            />
        </g>
    );
}

function Tekst({
    x,
    y,
    children,
    farge = '#2b1a10',
    s = 42,
}: {
    x: number;
    y: number;
    children: string;
    farge?: string;
    s?: number;
}) {
    return (
        <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={800} fill={farge}>
            {children}
        </text>
    );
}

function Seilas({ beat }: { beat: number }) {
    // Skipet: ligger i havn A med last, så midt på, så i havn B.
    const x = [560, 1060, 800][beat];
    return (
        <>
            <defs>
                <linearGradient id="fon-kveld" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#f0a35e" />
                    <stop offset="1" stopColor="#fbe3b5" />
                </linearGradient>
            </defs>
            <rect width={1600} height={900} fill="url(#fon-kveld)" />
            <circle cx={800} cy={470} r={120} fill="#fff1c9" />
            <rect y={610} width={1600} height={290} fill="#1d6a86" />
            <path
                d="M0 640 q50 -14 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0"
                fill="none"
                stroke="#6bb0c4"
                strokeWidth={5}
            />
            {/* Havn A og havn B */}
            <path d="M0 560 H330 V900 H0 Z" fill="#a08b6c" />
            <path d="M1600 560 H1270 V900 H1600 Z" fill="#a08b6c" />
            <Hus x={20} y={560} b={120} h={170} f="#e6d4b0" />
            <Hus x={160} y={560} b={110} h={120} f="#cfb183" />
            <Hus x={1300} y={560} b={110} h={130} f="#dcc59a" />
            <Hus x={1440} y={560} b={130} h={190} f="#e6d4b0" />
            <text
                x={800}
                y={92}
                textAnchor="middle"
                fontSize={58}
                fontWeight={700}
                fontFamily={SERIF}
                fill="#3b1f10"
            >
                {['Hentet ett sted', 'Solgt et annet', 'De tjente på transporten'][beat]}
            </text>
            <Tekst x={165} y={640}>
                Her henter de
            </Tekst>
            <Tekst x={1435} y={640}>
                Her selger de
            </Tekst>
            {beat === 1 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.8, duration: 0.6 }}
                >
                    <Last x={1448} y={560} />
                </motion.g>
            )}
            <motion.g
                initial={{ x: beat === 1 ? 560 : x }}
                animate={{ x }}
                transition={{ duration: 2.4, ease: 'easeInOut' }}
            >
                <path d="M0 610 L0 300" stroke="#5b3d25" strokeWidth={14} />
                <path d="M-150 310 L150 310" stroke="#5b3d25" strokeWidth={10} />
                <path
                    d="M-140 316 L140 316 Q176 430 130 520 Q0 560 -130 520 Q-176 430 -140 316 Z"
                    fill="#fdf6e3"
                />
                <path
                    d="M-92 316 L-58 316 Q-76 430 -52 540 L-84 534 Q-110 430 -92 316 Z M92 316 L58 316 Q76 430 52 540 L84 534 Q110 430 92 316 Z"
                    fill={PURPUR}
                />
                {(beat === 0 || beat === 2) && <Last x={0} y={620} />}
                {beat === 1 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.4 }}
                    >
                        <Pung x={0} y={606} s={0.9} />
                    </motion.g>
                )}
                <path
                    d="M-225 545 Q-238 505 -210 480 Q-206 610 -120 612 L120 612 Q206 610 212 480 L252 470 L254 500 L232 510 Q230 700 110 716 L-110 716 Q-215 700 -225 545 Z"
                    fill="#7a4526"
                    stroke="#4d2a14"
                    strokeWidth={6}
                />
            </motion.g>
            {beat === 0 && (
                <Tekst x={800} y={810} farge="#ffffff" s={46}>
                    Skipet laster varene
                </Tekst>
            )}
            {beat === 1 && (
                <Tekst x={800} y={810} farge="#ffffff" s={46}>
                    Kjøper av én, selger til en annen
                </Tekst>
            )}
            {beat === 2 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.7 }}
                >
                    <Tekst x={800} y={810} farge="#ffffff" s={46}>
                        Ofte andre folks varer
                    </Tekst>
                    <rect
                        x={1000}
                        y={170}
                        width={280}
                        height={290}
                        rx={24}
                        fill="#fffdf6"
                        stroke="#8d6a41"
                        strokeWidth={5}
                    />
                    <Pung x={1140} y={320} s={1.15} />
                    <Tekst x={1140} y={380}>
                        Betalt for
                    </Tekst>
                    <Tekst x={1140} y={430}>
                        frakten
                    </Tekst>
                </motion.g>
            )}
        </>
    );
}

/** Kongen vil fram, men kjøpmennene holder i båndene. */
function Konge() {
    return (
        <>
            <rect width={1600} height={900} fill="#3a2740" />
            <path d="M0 740 H1600 V900 H0 Z" fill="#6b4a5c" />
            {[130, 1370].map((x) => (
                <g key={x}>
                    <rect x={x} y={170} width={100} height={570} fill="#8d6f80" />
                    <rect x={x - 22} y={150} width={144} height={34} fill="#a98a9a" />
                </g>
            ))}
            <text
                x={800}
                y={92}
                textAnchor="middle"
                fontSize={58}
                fontWeight={700}
                fontFamily={SERIF}
                fill="#fdf6e3"
            >
                Kongen bestemte ikke alene
            </text>
            <motion.g
                initial={{ x: -40 }}
                animate={{ x: 30 }}
                transition={{ duration: 1.8, ease: 'easeOut' }}
            >
                <Person x={1010} y={760} s={1.75} drakt="#efe3c6" kappe={PURPUR} krone />
            </motion.g>
            {[
                { x: 300, k: '#46608a' },
                { x: 470, k: '#3f7a5c' },
                { x: 640, k: '#b0632b' },
            ].map(({ x, k }, i) => (
                <g key={x}>
                    <Person x={x} y={770 + (i % 2) * 22} s={1.35} drakt="#e2cfa6" kappe={k} />
                    <motion.path
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.3 + i * 0.3, duration: 1 }}
                        d={`M${x + 50} ${640 + i * 14} Q${(x + 980) / 2} ${690 + i * 16} 985 ${600 + i * 26}`}
                        fill="none"
                        stroke="#e8b54a"
                        strokeWidth={9}
                    />
                </g>
            ))}
            <Tekst x={470} y={862} farge="#fdf6e3">
                Rike kjøpmannsfamilier
            </Tekst>
            <Tekst x={1040} y={862} farge="#fdf6e3">
                Kongen i byen
            </Tekst>
        </>
    );
}

export function FonikerneHandel({ beat }: VisualProps) {
    return (
        <svg
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
        >
            {beat <= 2 ? <Seilas beat={beat} /> : <Konge />}
        </svg>
    );
}
