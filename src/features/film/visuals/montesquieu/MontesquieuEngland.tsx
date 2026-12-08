import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEKK, DOM, GULL, H, LOV, ROD } from './felles2d';

/**
 * Den engelske revolusjonen i 1688, sett inne i parlamentet: kong Jakob 2. flykter, tronen står
 * tom, parlamentet velger Vilhelm og Maria, Bill of Rights gir forsamlingen makt over skatter og
 * hær, og England blir et kongedømme med grunnlov.
 */

const TRONE_X = 800;
const GULV = 640;
const BENK = '#166534';

function Trone({ x }: { x: number }) {
    return (
        <g>
            <rect x={x - 70} y={GULV - 250} width={140} height={250} rx={12} fill="#b45309" />
            <rect x={x - 50} y={GULV - 230} width={100} height={150} rx={8} fill="#be123c" />
            <rect x={x - 90} y={GULV - 90} width={180} height={50} rx={8} fill="#92400e" />
        </g>
    );
}

function Hersker({
    x,
    y,
    farge,
    krone = true,
}: {
    x: number;
    y: number;
    farge: string;
    krone?: boolean;
}) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-34} y={-130} width={68} height={130} rx={28} fill={farge} />
            <circle cx={0} cy={-158} r={30} fill="#e8c39e" stroke={farge} strokeWidth={4} />
            {krone && (
                <polygon
                    points="-26,-182 -26,-210 -13,-194 0,-214 13,-194 26,-210 26,-182"
                    fill="#facc15"
                    stroke="#a16207"
                    strokeWidth={3}
                />
            )}
        </g>
    );
}

/** En benk med medlemmer av parlamentet, sett fra siden. */
function Benker({ x0, retning }: { x0: number; retning: 1 | -1 }) {
    return (
        <g>
            {[0, 1, 2].map((rad) => (
                <g key={rad}>
                    {[0, 1, 2, 3, 4].map((n) => {
                        const x = x0 + retning * (n * 70 + rad * 30);
                        const y = GULV + 40 + rad * 70;
                        return (
                            <g key={n}>
                                <circle cx={x} cy={y - 52} r={20} fill="#e8c39e" />
                                <rect
                                    x={x - 24}
                                    y={y - 34}
                                    width={48}
                                    height={40}
                                    rx={14}
                                    fill="#334155"
                                />
                            </g>
                        );
                    })}
                    <rect
                        x={retning === 1 ? x0 - 40 + rad * 30 : x0 - 320 - rad * 30}
                        y={GULV + 44 + rad * 70}
                        width={360}
                        height={22}
                        rx={8}
                        fill={BENK}
                    />
                </g>
            ))}
        </g>
    );
}

function Merkelapp({
    x,
    y,
    tekst,
    farge,
    b,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    b: number;
}) {
    return (
        <motion.g
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
        >
            <rect
                x={x - b / 2}
                y={y - 46}
                width={b}
                height={66}
                rx={16}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <text x={x} y={y} textAnchor="middle" fontSize={34} fontWeight={900} fill={farge}>
                {tekst}
            </text>
        </motion.g>
    );
}

const OVERSKRIFT = [
    'England: en egen revolusjon',
    'England, 1688',
    'Valgt av parlamentet',
    'Bill of Rights',
    'Et kongedømme med grunnlov',
];

export function MontesquieuEngland({ beat }: VisualProps) {
    const kongX = beat === 0 ? TRONE_X : 1430;
    return (
        <div className="absolute inset-0" style={{ background: '#efe7d6' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Salen: panelvegg og gulv */}
                <rect x={0} y={0} width={B} height={GULV} fill="#d9c3a0" />
                {Array.from({ length: 9 }, (_, i) => (
                    <rect
                        key={i}
                        x={40 + i * 175}
                        y={190}
                        width={130}
                        height={GULV - 230}
                        rx={6}
                        fill="#cdb28a"
                    />
                ))}
                <rect x={0} y={GULV} width={B} height={H - GULV} fill="#a98b63" />
                <rect x={TRONE_X - 220} y={GULV - 10} width={440} height={30} fill="#7f1d1d" />

                <AnimatePresence mode="wait">
                    <motion.text
                        key={beat}
                        x={800}
                        y={110}
                        textAnchor="middle"
                        fontSize={50}
                        fontWeight={900}
                        fill={BLEKK}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        {OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)]}
                    </motion.text>
                </AnimatePresence>

                {beat <= 1 && <Trone x={TRONE_X} />}
                {beat >= 2 && (
                    <>
                        <Trone x={TRONE_X - 110} />
                        <Trone x={TRONE_X + 110} />
                    </>
                )}

                {/* Jakob 2. på tronen, så på vei ut */}
                {beat <= 1 && (
                    <motion.g
                        initial={false}
                        animate={{ x: kongX - TRONE_X, opacity: beat === 0 ? 1 : 0.55 }}
                        transition={{ duration: 2.2, ease: 'easeInOut' }}
                    >
                        <Hersker x={TRONE_X} y={GULV - 40} farge="#1e3a8a" />
                    </motion.g>
                )}
                <AnimatePresence>
                    {beat === 1 && (
                        <Merkelapp
                            key="flykter"
                            x={1300}
                            y={300}
                            b={420}
                            tekst="Jakob 2. flykter"
                            farge={ROD}
                        />
                    )}
                    {beat === 1 && (
                        <Merkelapp
                            key="tom"
                            x={TRONE_X}
                            y={290}
                            b={380}
                            tekst="Tronen står tom"
                            farge={BLEKK}
                        />
                    )}
                </AnimatePresence>

                {beat >= 2 && (
                    <motion.g
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                    >
                        <Hersker x={TRONE_X - 110} y={GULV - 40} farge="#7c3aed" />
                        <Hersker x={TRONE_X + 110} y={GULV - 40} farge="#be185d" />
                    </motion.g>
                )}
                <AnimatePresence>
                    {beat === 2 && (
                        <Merkelapp
                            key="vm"
                            x={TRONE_X}
                            y={260}
                            b={420}
                            tekst="Vilhelm og Maria"
                            farge="#7c3aed"
                        />
                    )}
                </AnimatePresence>

                <Benker x0={110} retning={1} />
                <Benker x0={1490} retning={-1} />
                {beat >= 2 && (
                    <g>
                        <rect
                            x={210}
                            y={GULV - 92}
                            width={240}
                            height={62}
                            rx={14}
                            fill="#ffffff"
                            stroke={BENK}
                            strokeWidth={4}
                        />
                        <text
                            x={330}
                            y={GULV - 48}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={900}
                            fill={BENK}
                        >
                            Parlamentet
                        </text>
                    </g>
                )}

                {/* Bill of Rights: makt over skatter og hær til parlamentet */}
                <AnimatePresence>
                    {beat === 3 && (
                        <motion.g
                            key="bill"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 160, damping: 16 }}
                            style={{ transformOrigin: '330px 330px' }}
                        >
                            <rect
                                x={130}
                                y={190}
                                width={400}
                                height={300}
                                rx={14}
                                fill="#fef3c7"
                                stroke="#a16207"
                                strokeWidth={5}
                            />
                            <text
                                x={330}
                                y={250}
                                textAnchor="middle"
                                fontSize={38}
                                fontWeight={900}
                                fill={BLEKK}
                            >
                                Bill of Rights
                            </text>
                            <text
                                x={330}
                                y={300}
                                textAnchor="middle"
                                fontSize={28}
                                fontWeight={700}
                                fill="#57534e"
                            >
                                Forsamlingen får makt over:
                            </text>
                            <circle
                                cx={240}
                                cy={380}
                                r={36}
                                fill="#eab308"
                                stroke="#a16207"
                                strokeWidth={4}
                            />
                            <text
                                x={240}
                                y={392}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={900}
                                fill="#713f12"
                            >
                                £
                            </text>
                            <text
                                x={240}
                                y={460}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={800}
                                fill={BLEKK}
                            >
                                skatter
                            </text>
                            <path
                                d="M 390 350 h 70 v 40 q 0 34 -35 46 q -35 -12 -35 -46 z"
                                fill={LOV}
                                stroke="#1e3a8a"
                                strokeWidth={4}
                            />
                            <text
                                x={425}
                                y={470}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={800}
                                fill={BLEKK}
                            >
                                hær
                            </text>
                        </motion.g>
                    )}
                    {beat >= 4 && (
                        <motion.g
                            key="bok"
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7, delay: 0.6 }}
                        >
                            <rect
                                x={1090}
                                y={180}
                                width={420}
                                height={290}
                                rx={14}
                                fill="#ffffff"
                                stroke={GULL}
                                strokeWidth={5}
                            />
                            <text
                                x={1300}
                                y={240}
                                textAnchor="middle"
                                fontSize={32}
                                fontWeight={900}
                                fill={GULL}
                            >
                                Montesquieu noterer
                            </text>
                            <text x={1115} y={310} fontSize={28} fontWeight={700} fill={BLEKK}>
                                Parlamentet vedtar lovene
                            </text>
                            <text x={1115} y={360} fontSize={28} fontWeight={700} fill={BLEKK}>
                                Dommerne ligger ikke
                            </text>
                            <text x={1115} y={400} fontSize={28} fontWeight={700} fill={BLEKK}>
                                under kongen
                            </text>
                            <text
                                x={1300}
                                y={450}
                                textAnchor="middle"
                                fontSize={26}
                                fontWeight={800}
                                fill={DOM}
                            >
                                en idé i bagasjen
                            </text>
                        </motion.g>
                    )}
                </AnimatePresence>
            </svg>
        </div>
    );
}
