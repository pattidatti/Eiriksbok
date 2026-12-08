import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEKK, DOM, GRA, H, PAPIR, ROD } from './felles2d';

/**
 * Spørsmålene Montesquieu ville ha svar på, som to land side om side: frie borgere mot slaver,
 * å snakke fritt mot fengsel for ord, og samme lov som virker rettferdig i ett land og
 * urettferdig i et annet. Til slutt drar han ut for å finne svaret.
 */

const VENSTRE = 90;
const HOYRE = 830;
const BREDDE = 680;
const TOPP = 150;
const HOYDE = 640;
const FOLK_Y = 600;
const FOLK_DX = [150, 340, 530];
const KLAER = ['#2563eb', '#db2777', '#ca8a04'];

function Person({
    x,
    y,
    farge,
    hode = '#e8c39e',
}: {
    x: number;
    y: number;
    farge: string;
    hode?: string;
}) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-26} y={-110} width={52} height={110} rx={24} fill={farge} />
            <circle cx={0} cy={-136} r={28} fill={hode} stroke={farge} strokeWidth={4} />
        </g>
    );
}

function Boble({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}
            style={{ transformOrigin: `${x}px ${y}px` }}
        >
            <rect
                x={x - 70}
                y={y - 120}
                width={140}
                height={84}
                rx={30}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <polygon
                points={`${x - 16},${y - 38} ${x + 6},${y - 38} ${x - 20},${y - 10}`}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            {[-36, 0, 36].map((dx) => (
                <circle key={dx} cx={x + dx} cy={y - 78} r={9} fill={farge} />
            ))}
        </motion.g>
    );
}

function Lov({ x, y, ok }: { x: number; y: number; ok: boolean }) {
    const farge = ok ? DOM : ROD;
    return (
        <motion.g
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
        >
            <rect
                x={x - 110}
                y={y}
                width={220}
                height={150}
                rx={12}
                fill="#fef3c7"
                stroke="#a16207"
                strokeWidth={4}
            />
            <text x={x} y={y + 50} textAnchor="middle" fontSize={34} fontWeight={900} fill={BLEKK}>
                Samme lov
            </text>
            {[80, 104, 128].map((dy) => (
                <line
                    key={dy}
                    x1={x - 80}
                    x2={x + 80}
                    y1={y + dy}
                    y2={y + dy}
                    stroke="#a8a29e"
                    strokeWidth={5}
                />
            ))}
            <circle cx={x + 150} cy={y + 75} r={44} fill={farge} />
            {ok ? (
                <path
                    d={`M ${x + 128} ${y + 76} l 16 18 l 30 -36`}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            ) : (
                <path
                    d={`M ${x + 132} ${y + 57} l 36 36 M ${x + 168} ${y + 57} l -36 36`}
                    stroke="#ffffff"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
            )}
        </motion.g>
    );
}

export function MontesquieuToLand({ beat }: VisualProps) {
    const dempet = beat >= 3;
    return (
        <div className="absolute inset-0" style={{ background: PAPIR }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <text
                    x={800}
                    y={90}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    Montesquieu lurte på:
                </text>

                <motion.g
                    initial={false}
                    animate={{ opacity: dempet ? 0.18 : 1 }}
                    transition={{ duration: 0.8 }}
                >
                    {/* Venstre land */}
                    <rect
                        x={VENSTRE}
                        y={TOPP}
                        width={BREDDE}
                        height={HOYDE}
                        rx={28}
                        fill="#ecfdf5"
                        stroke={DOM}
                        strokeWidth={6}
                    />
                    <text
                        x={VENSTRE + BREDDE / 2}
                        y={TOPP + 60}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill={DOM}
                    >
                        Et land med frie borgere
                    </text>
                    {FOLK_DX.map((dx, i) => (
                        <Person key={dx} x={VENSTRE + dx} y={FOLK_Y} farge={KLAER[i]} />
                    ))}

                    {/* Høyre land */}
                    <rect
                        x={HOYRE}
                        y={TOPP}
                        width={BREDDE}
                        height={HOYDE}
                        rx={28}
                        fill="#f1f5f9"
                        stroke={GRA}
                        strokeWidth={6}
                    />
                    <text
                        x={HOYRE + BREDDE / 2}
                        y={TOPP + 60}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill="#475569"
                    >
                        Et land med slaver
                    </text>
                    {FOLK_DX.map((dx) => (
                        <Person key={dx} x={HOYRE + dx} y={FOLK_Y} farge="#64748b" />
                    ))}
                    {/* Lenka mellom dem */}
                    {Array.from({ length: 15 }, (_, i) => (
                        <ellipse
                            key={i}
                            cx={HOYRE + FOLK_DX[0] + 20 + i * 26}
                            cy={FOLK_Y - 50}
                            rx={15}
                            ry={9}
                            fill="none"
                            stroke="#334155"
                            strokeWidth={5}
                        />
                    ))}

                    {beat === 1 && (
                        <>
                            <Boble x={VENSTRE + FOLK_DX[1] + 20} y={FOLK_Y - 170} farge={DOM} />
                            <Boble x={HOYRE + FOLK_DX[2] + 20} y={FOLK_Y - 170} farge={ROD} />
                            {/* Fengselet rundt den som snakket */}
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.2, duration: 0.6 }}
                            >
                                <rect
                                    x={HOYRE + FOLK_DX[2] - 80}
                                    y={FOLK_Y - 190}
                                    width={160}
                                    height={200}
                                    fill="none"
                                    stroke="#1e293b"
                                    strokeWidth={8}
                                />
                                {[-40, 0, 40].map((dx) => (
                                    <line
                                        key={dx}
                                        x1={HOYRE + FOLK_DX[2] + dx}
                                        x2={HOYRE + FOLK_DX[2] + dx}
                                        y1={FOLK_Y - 190}
                                        y2={FOLK_Y + 10}
                                        stroke="#1e293b"
                                        strokeWidth={8}
                                    />
                                ))}
                            </motion.g>
                            <text
                                x={VENSTRE + BREDDE / 2}
                                y={TOPP + HOYDE - 30}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill={DOM}
                            >
                                Folk kan snakke fritt
                            </text>
                            <text
                                x={HOYRE + BREDDE / 2}
                                y={TOPP + HOYDE - 30}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill={ROD}
                            >
                                Ord kan sende deg i fengsel
                            </text>
                        </>
                    )}
                    {beat === 0 && (
                        <>
                            <text
                                x={VENSTRE + BREDDE / 2}
                                y={TOPP + HOYDE - 30}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill={DOM}
                            >
                                Hvorfor her?
                            </text>
                            <text
                                x={HOYRE + BREDDE / 2}
                                y={TOPP + HOYDE - 30}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill="#475569"
                            >
                                Og hvorfor her?
                            </text>
                        </>
                    )}
                </motion.g>

                <AnimatePresence>
                    {beat === 2 && (
                        <motion.g key="lov" exit={{ opacity: 0 }}>
                            <text
                                x={VENSTRE + BREDDE / 2}
                                y={TOPP + HOYDE - 30}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill={DOM}
                            >
                                Her virker loven rettferdig
                            </text>
                            <text
                                x={HOYRE + BREDDE / 2}
                                y={TOPP + HOYDE - 30}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill={ROD}
                            >
                                Her virker den urettferdig
                            </text>
                            <Lov x={VENSTRE + 300} y={TOPP + 100} ok />
                            <Lov x={HOYRE + 300} y={TOPP + 100} ok={false} />
                        </motion.g>
                    )}
                    {beat >= 3 && (
                        <motion.g
                            key="ut"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8 }}
                        >
                            <text
                                x={800}
                                y={430}
                                textAnchor="middle"
                                fontSize={260}
                                fontWeight={900}
                                fill={BLEKK}
                                opacity={0.85}
                            >
                                ?
                            </text>
                            <path
                                d="M 300 860 C 600 760, 1000 780, 1500 640"
                                fill="none"
                                stroke="#a16207"
                                strokeWidth={34}
                                strokeLinecap="round"
                                opacity={0.5}
                            />
                            <motion.g
                                initial={{ x: 380, y: 840 }}
                                animate={{ x: 1080, y: 760 }}
                                transition={{ duration: 3, ease: 'easeOut' }}
                            >
                                <Person x={0} y={0} farge="#7c2d12" />
                                <rect x={30} y={-80} width={34} height={44} rx={6} fill="#a16207" />
                            </motion.g>
                            <rect
                                x={430}
                                y={480}
                                width={740}
                                height={84}
                                rx={20}
                                fill="#ffffff"
                                stroke={BLEKK}
                                strokeWidth={4}
                            />
                            <text
                                x={800}
                                y={536}
                                textAnchor="middle"
                                fontSize={36}
                                fontWeight={900}
                                fill={BLEKK}
                            >
                                Montesquieu drar ut for å se selv
                            </text>
                        </motion.g>
                    )}
                </AnimatePresence>
            </svg>
        </div>
    );
}
