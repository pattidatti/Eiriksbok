import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEKK, FARGER, GRONN, H, ROD } from './felles2d';

/**
 * Klasserommet sett ovenfra: hver elev drar i sin retning (summen av de private viljene),
 * så snur alle seg mot tavla og spør hva som er best for hele klassen (allmennviljen).
 */

const KOL = [330, 500, 670, 840, 1010];
const RAD = [360, 500, 640, 780];
const TAVLE_X = 670;
const TAVLE_Y = 170;

const ELEVER = RAD.flatMap((y, r) => KOL.map((x, k) => ({ x, y, i: r * 5 + k })));

function retning(i: number) {
    return ((i * 137.5) % 360) * (Math.PI / 180);
}

const GNISTER: [number, number][] = [
    [415, 430],
    [755, 570],
    [585, 710],
    [925, 430],
    [415, 710],
    [925, 710],
];

function Gnist({ x, y, stor }: { x: number; y: number; stor: boolean }) {
    const s = stor ? 1.5 : 1;
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <polygon
                points="0,-26 7,-8 26,-10 11,3 18,22 0,11 -18,22 -11,3 -26,-10 -7,-8"
                fill="#fde047"
                stroke={ROD}
                strokeWidth={4}
            />
        </g>
    );
}

export function RousseauKlassen({ beat }: VisualProps) {
    const motTavla = beat >= 2;
    const tavletekst =
        beat === 0
            ? ['Hver elev krever', 'det de selv vil']
            : beat === 1
              ? ['Ingen blir enige']
              : beat === 2
                ? ['Hva er best for', 'hele klassen?']
                : ['En regel alle', 'tjener på'];
    const sideMerke =
        beat === 1
            ? { linjer: ['Summen av de', 'private viljene'], farge: ROD }
            : beat >= 3
              ? { linjer: ['Allmennviljen', 'det som er best', 'for alle'], farge: GRONN }
              : null;

    return (
        <div className="absolute inset-0" style={{ background: '#efe6d6' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Gulvet og tavla */}
                <rect x={230} y={20} width={880} height={860} rx={20} fill="#e2d3b5" />
                <rect
                    x={TAVLE_X - 270}
                    y={TAVLE_Y - 120}
                    width={540}
                    height={170}
                    rx={14}
                    fill="#1f3b2d"
                    stroke="#7c5130"
                    strokeWidth={10}
                />
                <AnimatePresence mode="wait">
                    <motion.g
                        key={beat}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                    >
                        {tavletekst.map((l, i) => (
                            <text
                                key={i}
                                x={TAVLE_X}
                                y={TAVLE_Y - 40 + i * 52 + (tavletekst.length === 1 ? 26 : 0)}
                                textAnchor="middle"
                                fontSize={42}
                                fontWeight={800}
                                fill="#f8fafc"
                            >
                                {l}
                            </text>
                        ))}
                    </motion.g>
                </AnimatePresence>
                {beat >= 3 && (
                    <motion.path
                        d={`M ${TAVLE_X + 290} ${TAVLE_Y - 40} l 28 30 l 52 -64`}
                        fill="none"
                        stroke={GRONN}
                        strokeWidth={14}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                    />
                )}

                {ELEVER.map((e) => {
                    const a = motTavla
                        ? Math.atan2(TAVLE_Y + 60 - e.y, TAVLE_X - e.x)
                        : retning(e.i);
                    const lengde = motTavla ? 62 : 74;
                    const x2 = e.x + Math.cos(a) * lengde;
                    const y2 = e.y + Math.sin(a) * lengde;
                    const farge = beat >= 3 ? GRONN : FARGER[e.i % FARGER.length];
                    return (
                        <g key={e.i}>
                            <rect
                                x={e.x - 60}
                                y={e.y + 18}
                                width={120}
                                height={46}
                                rx={6}
                                fill="#b08155"
                            />
                            <motion.g initial={false} animate={{ opacity: 1 }}>
                                <line
                                    x1={e.x}
                                    y1={e.y}
                                    x2={x2}
                                    y2={y2}
                                    stroke={farge}
                                    strokeWidth={9}
                                    strokeLinecap="round"
                                />
                                <polygon
                                    points="0,-12 22,0 0,12"
                                    fill={farge}
                                    transform={`translate(${x2} ${y2}) rotate(${(a * 180) / Math.PI})`}
                                />
                            </motion.g>
                            <circle
                                cx={e.x}
                                cy={e.y}
                                r={26}
                                fill="#e8c39e"
                                stroke={farge}
                                strokeWidth={7}
                            />
                        </g>
                    );
                })}

                {beat <= 1 &&
                    GNISTER.map(([x, y], i) => <Gnist key={i} x={x} y={y} stor={beat === 1} />)}

                {sideMerke && (
                    <motion.g
                        key={beat}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <rect
                            x={1150}
                            y={360}
                            width={410}
                            height={sideMerke.linjer.length * 54 + 40}
                            rx={22}
                            fill="#ffffff"
                            stroke={sideMerke.farge}
                            strokeWidth={6}
                        />
                        {sideMerke.linjer.map((l, i) => (
                            <text
                                key={i}
                                x={1180}
                                y={420 + i * 54}
                                fontSize={40}
                                fontWeight={i === 0 ? 900 : 700}
                                fill={i === 0 ? sideMerke.farge : BLEKK}
                            >
                                {l}
                            </text>
                        ))}
                    </motion.g>
                )}
            </svg>
        </div>
    );
}
