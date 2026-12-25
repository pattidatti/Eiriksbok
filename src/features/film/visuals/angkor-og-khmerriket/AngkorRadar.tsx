import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { tilfeldig } from './felles3d';
import { SvgKort, Tegning, Vis } from './felles';

/**
 * Sletta ved Angkor sett rett ovenfra, først slik den så ut fra bakken, så på radarkartet.
 * Det tegnes nøyaktig 94 templer og 79 streker. Plasseringene er tegnet, ikke målt.
 */

const TITTEL = [
    'Bare stein sto igjen',
    '2007: radar fra fly',
    '94 nye templer',
    '79 ukjente kanaler og veier',
    'Så stor var byen',
];

const KJENTE: [number, number, number][] = [
    [800, 420, 30],
    [820, 560, 26],
    [990, 430, 17],
    [1180, 250, 15],
    [640, 640, 15],
    [470, 330, 14],
];

/** Barayene og Angkor Thom: ingenting nytt tegnes oppå dem. */
const OPPTATT: [number, number, number, number][] = [
    [380, 385, 360, 96],
    [900, 325, 270, 66],
    [735, 355, 130, 130],
    [775, 520, 90, 80],
];
const fri = (x: number, y: number, m: number) =>
    OPPTATT.every(([a, b, c, d]) => x < a - m || x > a + c + m || y < b - m || y > b + d + m);

function spredt(antall: number, fro: number, avstand: number): [number, number][] {
    const ut: [number, number][] = [];
    for (let i = 0; ut.length < antall && i < 9000; i++) {
        const x = 90 + tilfeldig(fro + i) * 1420;
        const y = 150 + tilfeldig(fro + i + 0.37) * 590;
        if (!fri(x, y, 20)) continue;
        if (ut.some(([a, b]) => Math.hypot(a - x, b - y) < avstand)) continue;
        ut.push([x, y]);
    }
    return ut;
}

const NYE = spredt(94, 11, 44);
const DAMMER = spredt(260, 900, 19);
const LANDSBYER = spredt(200, 4000, 24);

/** 79 streker: 8 lange kanaler og 71 korte som går ut fra dem. */
const KANALER: [number, number, number, number][] = [
    [110, 250, 1480, 250],
    [110, 310, 890, 310],
    [110, 520, 760, 520],
    [880, 500, 1480, 500],
    [110, 650, 1480, 650],
    [350, 170, 350, 740],
    [760, 170, 760, 340],
    [1230, 170, 1230, 740],
];
for (let i = 0; KANALER.length < 79; i++) {
    const [, y] = KANALER[i % 5];
    const x = 125 + ((i * 97) % 1350);
    const ned = i % 2 ? 1 : -1;
    const l = 36 + tilfeldig(i + 5) * 44;
    const skraa = (tilfeldig(i + 77) - 0.5) * 12;
    KANALER.push([x, y, x + skraa, y + ned * l]);
}

function Tempel({ x, y, s, farge }: { x: number; y: number; s: number; farge: string }) {
    return (
        <path
            d={`M ${x - s} ${y + s * 0.7} L ${x - s} ${y + s * 0.3} L ${x - s * 0.5} ${y + s * 0.3} L ${x} ${y - s} L ${x + s * 0.5} ${y + s * 0.3} L ${x + s} ${y + s * 0.3} L ${x + s} ${y + s * 0.7} Z`}
            fill={farge}
        />
    );
}

function Fly({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`} fill="#f8fafc">
            <path d="M 70 0 Q 60 -11 30 -12 L -56 -8 Q -70 0 -56 8 L 30 12 Q 60 11 70 0 Z" />
            <path d="M 22 -10 L -8 -74 L -26 -74 L -12 -10 Z" />
            <path d="M 22 10 L -8 74 L -26 74 L -12 10 Z" />
            <path d="M -44 -7 L -60 -30 L -70 -30 L -62 0 L -70 30 L -60 30 L -44 7 Z" />
        </g>
    );
}

export function AngkorRadar({ beat }: VisualProps) {
    const skog = useMemo(
        () =>
            Array.from({ length: 190 }, (_, i) => ({
                x: tilfeldig(i + 21) * 1600,
                y: tilfeldig(i + 221) * 900,
                r: 34 + tilfeldig(i + 421) * 42,
                f: ['#3f6b35', '#4a7739', '#35602f'][i % 3],
            })).filter((t) =>
                KJENTE.every(([a, b, s]) => Math.hypot(a - t.x, b - t.y) > t.r + s + 6)
            ),
        []
    );
    const radar = beat >= 1;
    return (
        <Tegning bakgrunn={radar ? '#122033' : '#5b8740'}>
            {!radar && skog.map((t, i) => <circle key={i} cx={t.x} cy={t.y} r={t.r} fill={t.f} />)}
            {radar && (
                <g stroke="#1f3a57" strokeWidth={2}>
                    {Array.from({ length: 15 }, (_, i) => (
                        <line key={i} x1={i * 107 + 50} y1={0} x2={i * 107 + 50} y2={900} />
                    ))}
                    {Array.from({ length: 8 }, (_, i) => (
                        <line key={i} x1={0} y1={i * 107 + 70} x2={1600} y2={i * 107 + 70} />
                    ))}
                </g>
            )}
            <Vis vis={beat === 4}>
                <rect
                    x={50}
                    y={134}
                    width={1500}
                    height={636}
                    rx={120}
                    fill="#3f7a3a"
                    opacity={0.6}
                />
                {LANDSBYER.map(([x, y], i) => (
                    <rect key={i} x={x - 5} y={y - 5} width={10} height={10} fill="#d9f07a" />
                ))}
            </Vis>
            <Vis vis={beat >= 3}>
                {KANALER.map(([a, b, c, d], i) => (
                    <motion.line
                        key={i}
                        x1={a}
                        y1={b}
                        x2={c}
                        y2={d}
                        stroke="#38bdf8"
                        strokeWidth={i < 8 ? 7 : 5}
                        strokeLinecap="round"
                        initial={{ opacity: beat === 3 ? 0 : 1 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: beat === 3 ? i * 0.025 : 0 }}
                    />
                ))}
                {DAMMER.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={4.5} fill="#7dd3fc" />
                ))}
            </Vis>
            {radar && (
                <g>
                    <rect x={380} y={385} width={360} height={96} rx={6} fill="#2a8fc4" />
                    <rect x={900} y={325} width={270} height={66} rx={6} fill="#2a8fc4" />
                    <rect
                        x={735}
                        y={355}
                        width={130}
                        height={130}
                        fill="none"
                        stroke="#e7c27a"
                        strokeWidth={5}
                    />
                </g>
            )}
            {beat >= 2 &&
                NYE.map(([x, y], i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: beat === 2 ? 0 : 1 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: beat === 2 ? 0.2 + i * 0.02 : 0 }}
                    >
                        <Tempel x={x} y={y} s={beat === 2 ? 15 : 11} farge="#fb923c" />
                    </motion.g>
                ))}
            {KJENTE.map(([x, y, s]) => (
                <Tempel key={x} x={x} y={y} s={s} farge={radar ? '#fde68a' : '#d6c9a8'} />
            ))}
            {beat === 1 && (
                <motion.g initial={{ x: -500 }} animate={{ x: 0 }} transition={{ duration: 2.6 }}>
                    <path d="M 1060 610 L 1010 160 L 1010 850 Z" fill="#7dd3fc" opacity={0} />
                    <rect
                        x={-400}
                        y={560}
                        width={1420}
                        height={210}
                        fill="#38bdf8"
                        opacity={0.28}
                    />
                    <path d="M 1010 560 L 1090 665 L 1010 770 Z" fill="#38bdf8" opacity={0.28} />
                    <Fly x={1130} y={665} />
                </motion.g>
            )}

            <Vis vis={beat === 4}>
                <SvgKort
                    x={800}
                    y={305}
                    b={270}
                    str={34}
                    linjer={['Angkor Thom']}
                    farge="#7c4a1e"
                />
            </Vis>
            <rect x={0} y={0} width={1600} height={122} fill="#0b1522" opacity={0.82} />
            <text
                x={800}
                y={82}
                textAnchor="middle"
                fontSize={58}
                fontWeight={700}
                fontFamily='Georgia, "Times New Roman", serif'
                fill="#fdf6e3"
            >
                {TITTEL[beat]}
            </text>
            {beat === 0 && (
                <SvgKort
                    x={800}
                    y={800}
                    b={760}
                    linjer={['Husene av tre råtnet bort']}
                    farge="#4a2f1b"
                />
            )}
            {beat === 1 && (
                <SvgKort
                    x={800}
                    y={830}
                    b={860}
                    linjer={['Så gikk forskerne ut og sjekket']}
                    farge="#155e75"
                />
            )}
            {beat === 2 && (
                <SvgKort
                    x={800}
                    y={830}
                    b={860}
                    linjer={['Oransje: ikke registrert før']}
                    farge="#9a3412"
                />
            )}
            {beat === 3 && (
                <SvgKort
                    x={800}
                    y={830}
                    b={860}
                    linjer={['Og tusenvis av dammer']}
                    farge="#155e75"
                />
            )}
            {beat === 4 && (
                <SvgKort
                    x={800}
                    y={830}
                    b={860}
                    linjer={['2848 kvadratkilometer kartlagt', 'Gult: landsbyer']}
                    farge="#166534"
                />
            )}
            <Vis vis={radar}>
                <text
                    x={1575}
                    y={885}
                    textAnchor="end"
                    fontSize={26}
                    fontWeight={600}
                    fill="#e2e8f0"
                >
                    Skisse
                </text>
            </Vis>
        </Tegning>
    );
}
