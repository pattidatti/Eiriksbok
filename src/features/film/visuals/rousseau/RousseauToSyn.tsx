import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEK, BLEKK, GRA, GRONN, H, ROD } from './felles2d';

/**
 * To syn på naturtilstanden, side om side: Hobbes til venstre (frykt, alle mot alle) og
 * Rousseau til høyre (fredelig og fri, men alene). Til slutt: hvem de mente skulle ha makten.
 */

const PW = 740;
const PY = 120;
const PH = 500;

type Pos = [number, number];

const NOYTRAL: Pos[] = [
    [140, 330],
    [280, 400],
    [420, 320],
    [560, 410],
    [640, 300],
];
const HOBBES: Pos[] = [
    [200, 380],
    [270, 360],
    [330, 395],
    [470, 370],
    [540, 395],
];
const ROUSSEAU: Pos[] = [
    [90, 300],
    [250, 420],
    [400, 280],
    [540, 420],
    [670, 330],
];

function Person({ farge }: { farge: string }) {
    return (
        <g>
            <ellipse cx={0} cy={2} rx={22} ry={6} fill="#000000" opacity={0.15} />
            <rect x={-13} y={-58} width={26} height={56} rx={12} fill={farge} />
            <circle cx={0} cy={-72} r={14} fill="#e8c39e" stroke={farge} strokeWidth={3} />
        </g>
    );
}

function Tre({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 6} y={y - 30} width={12} height={30} fill="#6b4423" />
            <polygon
                points={`${x - 34},${y - 26} ${x},${y - 110} ${x + 34},${y - 26}`}
                fill="#2f6b3a"
            />
        </g>
    );
}

function Panel({
    x,
    navn,
    farge,
    aktiv,
    figurer,
    figurFarge,
    trær,
    children,
}: {
    x: number;
    navn: string;
    farge: string;
    aktiv: boolean;
    figurer: Pos[];
    figurFarge: string;
    trær: boolean;
    children?: React.ReactNode;
}) {
    return (
        <g transform={`translate(${x} ${PY})`}>
            <rect
                width={PW}
                height={PH}
                rx={28}
                fill={aktiv ? '#eaf4fb' : '#eef2f5'}
                stroke={aktiv ? farge : '#cbd5e1'}
                strokeWidth={6}
            />
            <path
                d={`M 6 230 Q 200 190 370 225 T ${PW - 6} 220 L ${PW - 6} ${PH - 28} Q ${PW - 6} ${PH - 6} ${PW - 28} ${PH - 6} L 28 ${PH - 6} Q 6 ${PH - 6} 6 ${PH - 28} Z`}
                fill={aktiv ? '#b7d98f' : '#d6dccd'}
            />
            <text
                x={PW / 2}
                y={66}
                textAnchor="middle"
                fontSize={46}
                fontWeight={900}
                fill={aktiv ? farge : '#64748b'}
            >
                {navn}
            </text>
            {trær &&
                [
                    [150, 300],
                    [310, 410],
                    [450, 270],
                    [600, 410],
                    [710, 320],
                ].map(([tx, ty], i) => <Tre key={i} x={tx - 30} y={ty} />)}
            {figurer.map((p, i) => (
                <motion.g
                    key={i}
                    initial={false}
                    animate={{ x: p[0], y: p[1] }}
                    transition={{ duration: 1.2, ease: 'easeInOut' }}
                >
                    <Person farge={figurFarge} />
                </motion.g>
            ))}
            {children}
        </g>
    );
}

function Merke({ x, y, linjer, farge }: { x: number; y: number; linjer: string[]; farge: string }) {
    const bredde = Math.max(...linjer.map((l) => l.length)) * 0.6 * 38 + 60;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <rect
                x={x - bredde / 2}
                y={y}
                width={bredde}
                height={linjer.length * 48 + 28}
                rx={18}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y + 54 + i * 48}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={i === 0 ? 900 : 700}
                    fill={i === 0 ? farge : BLEKK}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

function Krone({ x, y }: { x: number; y: number }) {
    return (
        <polygon
            points={`${x - 34},${y + 20} ${x - 34},${y - 18} ${x - 17},${y} ${x},${y - 26} ${x + 17},${y} ${x + 34},${y - 18} ${x + 34},${y + 20}`}
            fill="#eab308"
            stroke="#a16207"
            strokeWidth={4}
        />
    );
}

function Folk({ x, y }: { x: number; y: number }) {
    return (
        <g>
            {[-30, 0, 30].map((dx, i) => (
                <g key={i} transform={`translate(${x + dx} ${y + 26}) scale(0.6)`}>
                    <Person farge={GRONN} />
                </g>
            ))}
        </g>
    );
}

export function RousseauToSyn({ beat }: VisualProps) {
    const hobbesAktiv = beat >= 1;
    const rousseauAktiv = beat >= 2;
    const VX = 50;
    const HX = B - 50 - PW;
    return (
        <div className="absolute inset-0" style={{ background: BLEK }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <text
                    x={B / 2}
                    y={78}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    Naturtilstanden: livet før stater og lover
                </text>

                <Panel
                    x={VX}
                    navn="Hobbes mente:"
                    farge={ROD}
                    aktiv={hobbesAktiv}
                    figurer={hobbesAktiv ? HOBBES : NOYTRAL}
                    figurFarge={hobbesAktiv ? ROD : GRA}
                    trær={false}
                >
                    {hobbesAktiv && (
                        <motion.polyline
                            points="385,250 410,290 390,310 420,350 400,370 430,410"
                            fill="none"
                            stroke={ROD}
                            strokeWidth={8}
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.8, delay: 0.6 }}
                        />
                    )}
                </Panel>
                <Panel
                    x={HX}
                    navn="Rousseau mente:"
                    farge={GRONN}
                    aktiv={rousseauAktiv}
                    figurer={rousseauAktiv ? ROUSSEAU : NOYTRAL}
                    figurFarge={rousseauAktiv ? GRONN : GRA}
                    trær={rousseauAktiv}
                />

                {beat <= 2 && (
                    <AnimatePresence>
                        {hobbesAktiv && (
                            <Merke
                                key="h"
                                x={VX + PW / 2}
                                y={650}
                                linjer={['Alles krig mot alle', 'frykt og trang til å overleve']}
                                farge={ROD}
                            />
                        )}
                        {rousseauAktiv && (
                            <Merke
                                key="r"
                                x={HX + PW / 2}
                                y={650}
                                linjer={['Fredelig og fritt,', 'men nesten helt alene']}
                                farge={GRONN}
                            />
                        )}
                    </AnimatePresence>
                )}
                {beat === 0 && (
                    <text
                        x={B / 2}
                        y={720}
                        textAnchor="middle"
                        fontSize={42}
                        fontWeight={800}
                        fill="#475569"
                    >
                        Hvordan levde mennesket da?
                    </text>
                )}

                {beat >= 3 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                    >
                        <rect
                            x={VX}
                            y={650}
                            width={PW}
                            height={200}
                            rx={24}
                            fill="#ffffff"
                            stroke={ROD}
                            strokeWidth={5}
                        />
                        <text x={VX + 40} y={712} fontSize={34} fontWeight={800} fill="#64748b">
                            Hvem bør ha makten?
                        </text>
                        <Krone x={VX + 90} y={790} />
                        <text x={VX + 160} y={805} fontSize={44} fontWeight={900} fill={ROD}>
                            En sterk hersker
                        </text>
                        <rect
                            x={HX}
                            y={650}
                            width={PW}
                            height={200}
                            rx={24}
                            fill="#ffffff"
                            stroke={GRONN}
                            strokeWidth={5}
                        />
                        <text x={HX + 40} y={712} fontSize={34} fontWeight={800} fill="#64748b">
                            Hvem bør ha makten?
                        </text>
                        <Folk x={HX + 100} y={790} />
                        <text x={HX + 190} y={805} fontSize={44} fontWeight={900} fill={GRONN}>
                            Folket selv
                        </text>
                    </motion.g>
                )}
            </svg>
        </div>
    );
}
