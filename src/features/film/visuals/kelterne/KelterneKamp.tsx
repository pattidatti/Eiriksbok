import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/** Caesar som kilde: samtalen med druiden, krigen, og fotballkampen motstanderen skrev om. */

function Person({
    x,
    y,
    kropp,
    har,
    hette,
    krans,
    navn,
    farge,
    snu = false,
    s = 1,
}: {
    x: number;
    y: number;
    kropp: string;
    har: string;
    hette?: string;
    krans?: boolean;
    navn?: string;
    farge?: string;
    snu?: boolean;
    s?: number;
}) {
    return (
        <g>
            <g transform={`translate(${x} ${y}) scale(${snu ? -s : s} ${s})`}>
                <path d="M-120,210 Q-125,40 0,30 Q125,40 120,210 Z" fill={kropp} />
                {hette && (
                    <path
                        d="M-88,60 Q-105,-130 0,-138 Q105,-130 88,60 Q0,95 -88,60 Z"
                        fill={hette}
                    />
                )}
                <rect x={-22} y={0} width={44} height={50} fill="#d59d74" />
                <ellipse cx={4} cy={-38} rx={58} ry={68} fill="#e0b08a" />
                <path d="M62,-42 L82,-22 L60,-16 Z" fill="#d59d74" />
                <circle cx={34} cy={-48} r={7} fill="#1f2937" />
                {!hette && (
                    <path
                        d="M-58,-30 Q-70,-112 6,-112 Q56,-108 58,-72 Q10,-84 -22,-66 Q-30,-40 -58,-30 Z"
                        fill={har}
                    />
                )}
                {hette && (
                    <path d="M-50,-12 Q-46,96 22,100 Q64,78 58,-6 Q30,14 -50,-12 Z" fill={har} />
                )}
                <path d="M30,-10 L56,-10" stroke="#8a4b2a" strokeWidth={6} strokeLinecap="round" />
                {krans && (
                    <g fill="#4d7c3a">
                        {[-44, -18, 8, 34].map((dx, i) => (
                            <ellipse
                                key={dx}
                                cx={dx}
                                cy={-88 + Math.abs(i - 1.5) * 5}
                                rx={17}
                                ry={9}
                                transform={`rotate(-24 ${dx} -88)`}
                            />
                        ))}
                    </g>
                )}
            </g>
            {navn && (
                <SvgKort
                    x={x}
                    y={y + 262 * s}
                    b={navn.length * 26 + 70}
                    linjer={[navn]}
                    farge={farge}
                    str={42}
                />
            )}
        </g>
    );
}

/** Skriveplate med linjer som fylles ut. */
function Notat({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect
                x={x - 110}
                y={y - 140}
                width={220}
                height={280}
                rx={14}
                fill="#fbf3dc"
                stroke="#8a5a2b"
                strokeWidth={12}
            />
            {[0, 1, 2, 3, 4, 5].map((i) => (
                <motion.path
                    key={i}
                    d={`M${x - 78},${y - 96 + i * 38} L${x + (i === 5 ? 10 : 78)},${y - 96 + i * 38}`}
                    stroke="#5b4632"
                    strokeWidth={9}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, delay: 0.5 + i * 0.35 }}
                />
            ))}
        </g>
    );
}

function Skjold({ x, y, farge, rund }: { x: number; y: number; farge: string; rund?: boolean }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d={`M${rund ? 50 : -50},110 L${rund ? 50 : -50},-190`}
                stroke="#7c5a36"
                strokeWidth={9}
            />
            <path d={`M${rund ? 50 : -50},-240 l-16,56 l32,0 Z`} fill="#cbd5e1" />
            <circle cy={-108} r={34} fill="#e0b08a" />
            <path
                d={
                    rund
                        ? 'M-36,-104 Q-36,-150 0,-150 Q36,-150 36,-104 Z'
                        : 'M-38,-106 Q-38,-154 0,-154 Q38,-154 38,-106 Z'
                }
                fill={rund ? '#b5652b' : '#aab2bd'}
            />
            {rund ? (
                <>
                    <ellipse rx={58} ry={92} fill={farge} stroke="#1f3d33" strokeWidth={6} />
                    <path
                        d="M0,-60 C40,-40 -40,0 0,20 C40,40 -20,60 0,70"
                        fill="none"
                        stroke="#e8b54a"
                        strokeWidth={8}
                    />
                </>
            ) : (
                <>
                    <rect
                        x={-56}
                        y={-86}
                        width={112}
                        height={176}
                        rx={14}
                        fill={farge}
                        stroke="#7f1d1d"
                        strokeWidth={6}
                    />
                    <circle r={17} fill="#e8b54a" />
                </>
            )}
        </g>
    );
}

function Rapport({
    x,
    y,
    stor,
    children,
}: {
    x: number;
    y: number;
    stor?: boolean;
    children?: ReactNode;
}) {
    const b = stor ? 760 : 520;
    const h = stor ? 600 : 420;
    return (
        <g>
            <rect
                x={x - b / 2 + 12}
                y={y - h / 2 + 14}
                width={b}
                height={h}
                rx={10}
                fill="#000"
                opacity={0.25}
            />
            <rect x={x - b / 2} y={y - h / 2} width={b} height={h} rx={10} fill="#fffdf7" />
            <text
                x={x}
                y={y - h / 2 + 76}
                textAnchor="middle"
                fontSize={stor ? 62 : 50}
                fontWeight={900}
                fill="#1e293b"
            >
                KAMPRAPPORT
            </text>
            <text
                x={x}
                y={y - h / 2 + (stor ? 134 : 126)}
                textAnchor="middle"
                fontSize={stor ? 38 : 34}
                fontWeight={700}
                fill="#b91c1c"
            >
                Skrevet av motstanderlaget
            </text>
            {children}
        </g>
    );
}

const BLA: [number, number][] = [
    [150, 500],
    [290, 330],
    [290, 660],
    [440, 420],
    [450, 590],
];
const RODE: [number, number][] = [
    [860, 500],
    [730, 330],
    [720, 670],
    [590, 400],
    [600, 560],
];

export function KelterneKamp({ beat }: VisualProps) {
    const bane = beat === 2;
    return (
        <Tegning
            bakgrunn={
                bane
                    ? 'linear-gradient(#3f7d4e, #2f6a40)'
                    : beat === 3
                      ? 'linear-gradient(#2f4a63, #1b2d40)'
                      : 'linear-gradient(#f3e6cc, #dcc49a)'
            }
        >
            {beat <= 1 && (
                <Tittel tekst={beat === 0 ? 'Caesar spør en druide' : 'Samtidig er det krig'} />
            )}
            <Vis vis={beat === 0}>
                <Person
                    x={430}
                    y={440}
                    kropp="#b91c1c"
                    har="#5b4632"
                    krans
                    navn="Caesar"
                    farge="#b91c1c"
                    s={1.25}
                />
                <Person
                    x={1190}
                    y={440}
                    kropp="#d8d0ba"
                    har="#a8a294"
                    hette="#cfc6ad"
                    navn="Divitiacus"
                    farge="#57534e"
                    snu
                    s={1.25}
                />
                <Notat x={740} y={470} />
            </Vis>
            <Vis vis={beat === 1}>
                {[130, 290, 450].map((x, i) => (
                    <motion.g
                        key={x}
                        initial={{ x: -120 }}
                        animate={{ x: 0 }}
                        transition={{ duration: 1.2, delay: i * 0.1 }}
                    >
                        <Skjold x={x} y={470 + (i % 2) * 40} farge="#b91c1c" />
                    </motion.g>
                ))}
                {[1150, 1310, 1470].map((x, i) => (
                    <motion.g
                        key={x}
                        initial={{ x: 120 }}
                        animate={{ x: 0 }}
                        transition={{ duration: 1.2, delay: i * 0.1 }}
                    >
                        <Skjold x={x} y={470 + (i % 2) * 40} farge="#2f6f5e" rund />
                    </motion.g>
                ))}
                <Notat x={800} y={450} />
                <SvgKort
                    x={290}
                    y={740}
                    b={360}
                    linjer={['Caesars hær']}
                    farge="#b91c1c"
                    str={42}
                />
                <SvgKort x={1310} y={740} b={300} linjer={['Gallerne']} farge="#2f6f5e" str={42} />
                <SvgKort
                    x={800}
                    y={700}
                    b={400}
                    linjer={['Caesars bok']}
                    farge="#8a5a2b"
                    str={42}
                />
            </Vis>
            <Vis vis={bane}>
                <g fill="none" stroke="#ffffff" strokeWidth={7} opacity={0.85}>
                    <rect x={60} y={190} width={890} height={620} />
                    <path d="M505,190 L505,810" />
                    <circle cx={505} cy={500} r={95} />
                    <rect x={60} y={370} width={120} height={260} />
                    <rect x={830} y={370} width={120} height={260} />
                </g>
                {BLA.map(([x, y], i) => (
                    <motion.circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={30}
                        fill="#2563eb"
                        stroke="#fff"
                        strokeWidth={6}
                        initial={{ x: -50 }}
                        animate={{ x: 0 }}
                        transition={{ duration: 1.6 }}
                    />
                ))}
                {RODE.map(([x, y], i) => (
                    <motion.circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={30}
                        fill="#dc2626"
                        stroke="#fff"
                        strokeWidth={6}
                        initial={{ x: 50 }}
                        animate={{ x: 0 }}
                        transition={{ duration: 1.6 }}
                    />
                ))}
                <circle cx={520} cy={480} r={16} fill="#fff" stroke="#111827" strokeWidth={5} />
                <SvgKort x={280} y={125} b={320} linjer={['Laget ditt']} farge="#2563eb" str={42} />
                <SvgKort
                    x={735}
                    y={125}
                    b={380}
                    linjer={['Motstanderne']}
                    farge="#dc2626"
                    str={42}
                />
                <Vis vis forsinkelse={0.9}>
                    <Rapport x={1285} y={490}>
                        {[0, 1, 2, 3].map((i) => (
                            <path
                                key={i}
                                d={`M1070,${470 + i * 52} L${i === 3 ? 1300 : 1500},${470 + i * 52}`}
                                stroke="#94a3b8"
                                strokeWidth={11}
                                strokeLinecap="round"
                            />
                        ))}
                    </Rapport>
                </Vis>
            </Vis>
            <Vis vis={beat === 3}>
                <Rapport x={620} y={460} stor>
                    {[
                        '«Vi var best hele kampen»',
                        '«De andre var ville»',
                        '«Seieren var fortjent»',
                    ].map((t, i) => (
                        <motion.text
                            key={t}
                            x={620}
                            y={410 + i * 120}
                            textAnchor="middle"
                            fontSize={46}
                            fontWeight={700}
                            fill="#1e293b"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 + i * 0.4 }}
                        >
                            {t}
                        </motion.text>
                    ))}
                </Rapport>
                <Vis vis forsinkelse={1.3}>
                    <text
                        x={1290}
                        y={620}
                        textAnchor="middle"
                        fontSize={440}
                        fontWeight={900}
                        fill="#facc15"
                    >
                        ?
                    </text>
                </Vis>
            </Vis>
        </Tegning>
    );
}
