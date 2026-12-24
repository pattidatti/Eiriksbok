import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { tilfeldig } from './felles3d';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/** Årringene: treet i fjellet, tverrsnittet og tidslinja med de to tørkeperiodene. */

const TITTEL = [
    'Gamle trær i Vietnam',
    'Ringene forteller om regnet',
    'To lange tørkeperioder',
    '1403: det tørreste året',
];

const CX = 560;
const CY = 512;

/** Bredden på hver ring. En rekke tynne ringer midt i, som en tørr periode. */
const BREDDER = Array.from({ length: 19 }, (_, i) => {
    if (i >= 8 && i <= 12) return 5 + tilfeldig(i) * 2.4;
    return 15 + tilfeldig(i + 4) * 10;
});

/** Litt ujevn sirkel. */
function ringSti(r: number, i: number) {
    const n = 40;
    const p = Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2;
        const q = r * (1 + 0.025 * Math.sin(a * 3 + i * 0.1) + 0.012 * Math.sin(a * 7));
        return [CX + Math.cos(a) * q, CY + Math.sin(a) * q * 0.94];
    });
    return `M ${p.map((q) => q.map((z) => z.toFixed(1)).join(' ')).join(' L ')} Z`;
}

const RINGER = BREDDER.map((b, i) => {
    const r = 16 + BREDDER.slice(0, i + 1).reduce((a, c) => a + c, 0);
    return { d: ringSti(r, i), b, r };
});

/** Sypress: rett stamme med flate, vide grener. */
function Tre({ x, y, s }: { x: number; y: number; s: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M -20 0 L -9 -400 L 9 -400 L 20 0 Z" fill="#6b4a30" />
            {[0, 1, 2, 3, 4].map((i) => (
                <ellipse
                    key={i}
                    cx={(i % 2 ? 1 : -1) * (26 - i * 4)}
                    cy={-190 - i * 58}
                    rx={128 - i * 20}
                    ry={36}
                    fill={i % 2 ? '#3f6b45' : '#335a3b'}
                />
            ))}
        </g>
    );
}

/** År til x på tidslinja, 1300 til 1450. */
const ar = (y: number) => 170 + ((y - 1300) / 150) * 1260;

export function AngkorRinger({ beat }: VisualProps) {
    const ringer = RINGER;
    const ytre = ringer[ringer.length - 1].r;
    const tynn = ringer[10];
    const tykk = ringer[16];
    return (
        <Tegning bakgrunn={beat === 0 ? '#cfe3ea' : '#f4ecd6'}>
            <Vis vis={beat === 0}>
                <path
                    d="M 0 620 Q 260 330 520 520 Q 760 250 1050 500 Q 1330 300 1600 560 L 1600 900 L 0 900 Z"
                    fill="#9db9a4"
                />
                <path
                    d="M 0 720 Q 330 540 700 680 Q 1100 540 1600 700 L 1600 900 L 0 900 Z"
                    fill="#7a9b74"
                />
                <Tre x={330} y={800} s={1.02} />
                <Tre x={620} y={760} s={0.8} />
                <Tre x={1330} y={790} s={1.05} />
                <Tre x={960} y={840} s={1.35} />
            </Vis>
            <Vis vis={beat === 1}>
                <path d={ringSti(ytre + 26, 19)} fill="#6b4a30" />
                {[...ringer].reverse().map((q, i) => (
                    <path key={i} d={q.d} fill="#e6c48e" stroke="#8a5a30" strokeWidth={4} />
                ))}
                <circle cx={CX} cy={CY} r={10} fill="#8a5a30" />
                <path
                    d={`M ${CX + tynn.r * 0.62} ${CY + tynn.r * 0.72} L 1060 690`}
                    stroke="#b91c1c"
                    strokeWidth={6}
                />
                <SvgKort
                    x={1270}
                    y={690}
                    b={440}
                    linjer={['Tynn ring:', 'et tørt år']}
                    farge="#991b1b"
                />
                <path
                    d={`M ${CX + (tykk.r - tykk.b / 2) * 0.93} ${CY - (tykk.r - tykk.b / 2) * 0.35} L 1060 330`}
                    stroke="#155e75"
                    strokeWidth={6}
                />
                <SvgKort
                    x={1270}
                    y={330}
                    b={440}
                    linjer={['Tykk ring:', 'et vått år']}
                    farge="#155e75"
                />
            </Vis>
            <Vis vis={beat >= 2}>
                <defs>
                    <linearGradient id="angkor-torke">
                        <stop offset="0" stopColor="#c2410c" stopOpacity={0} />
                        <stop offset="0.2" stopColor="#c2410c" stopOpacity={0.75} />
                        <stop offset="0.8" stopColor="#c2410c" stopOpacity={0.75} />
                        <stop offset="1" stopColor="#c2410c" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="angkor-hard">
                        <stop offset="0" stopColor="#7f1d1d" stopOpacity={0} />
                        <stop offset="0.25" stopColor="#7f1d1d" stopOpacity={0.95} />
                        <stop offset="0.75" stopColor="#7f1d1d" stopOpacity={0.95} />
                        <stop offset="1" stopColor="#7f1d1d" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <rect x={130} y={420} width={1340} height={200} rx={14} fill="#e6c48e" />
                {Array.from({ length: 76 }, (_, i) => {
                    const y = 1300 + i * 2;
                    const torr = (y >= 1345 && y <= 1392) || (y >= 1400 && y <= 1420);
                    return (
                        <line
                            key={i}
                            x1={ar(y) + (torr ? 0 : (tilfeldig(i) - 0.5) * 7)}
                            x2={ar(y) + (torr ? 0 : (tilfeldig(i) - 0.5) * 7)}
                            y1={424}
                            y2={616}
                            stroke="#a9773f"
                            strokeWidth={2.5}
                            opacity={0.6}
                        />
                    );
                })}
                <rect
                    x={ar(1338)}
                    y={420}
                    width={ar(1398) - ar(1338)}
                    height={200}
                    fill="url(#angkor-torke)"
                />
                <rect
                    x={ar(1398)}
                    y={420}
                    width={ar(1424) - ar(1398)}
                    height={200}
                    fill="url(#angkor-hard)"
                />
                {[1300, 1350, 1400, 1450].map((y) => (
                    <g key={y}>
                        <line
                            x1={ar(y)}
                            x2={ar(y)}
                            y1={620}
                            y2={648}
                            stroke="#3b2716"
                            strokeWidth={5}
                        />
                        <text
                            x={ar(y)}
                            y={694}
                            textAnchor="middle"
                            fontSize={42}
                            fontWeight={700}
                            fill="#3b2716"
                        >
                            {y}
                        </text>
                    </g>
                ))}
                <text
                    x={800}
                    y={850}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={600}
                    fill="#475569"
                >
                    Skisse: starten og slutten på periodene er omtrentlige
                </text>
            </Vis>
            <Vis vis={beat === 2}>
                <SvgKort
                    x={ar(1362)}
                    y={270}
                    b={420}
                    linjer={['Første tørke:', 'lang']}
                    farge="#9a3412"
                />
                <SvgKort
                    x={ar(1424)}
                    y={270}
                    b={480}
                    linjer={['Andre tørke:', 'kortere, men hardere']}
                    farge="#7f1d1d"
                />
            </Vis>
            <Vis vis={beat === 3}>
                <line
                    x1={ar(1403)}
                    x2={ar(1403)}
                    y1={334}
                    y2={620}
                    stroke="#fff"
                    strokeWidth={14}
                />
                <line
                    x1={ar(1403)}
                    x2={ar(1403)}
                    y1={334}
                    y2={620}
                    stroke="#450a0a"
                    strokeWidth={7}
                />
                <motion.g
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <SvgKort
                        x={ar(1403)}
                        y={258}
                        b={300}
                        str={84}
                        linjer={['1403']}
                        farge="#7f1d1d"
                    />
                </motion.g>
            </Vis>
            <Tittel tekst={TITTEL[beat]} />
        </Tegning>
    );
}
