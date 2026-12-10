import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, H, BLEKK, GRONN, LILLA } from './felles2d';

/**
 * Tidslinje 1705-1790. Humes liv under aksen (født, de to bøkene, Paris, død), Kant over aksen
 * (leser Hume på begynnelsen av 1770-tallet, ser tilbake i 1783). Et kort i midten forklarer
 * hva Hume hadde vist, og hva Kant måtte gjøre.
 */

const AKSE_Y = 420;
const x = (ar: number) => 140 + (ar - 1705) * 15.5;

interface Merke {
    ar: number;
    tekst: string;
    rad: number;
    fraBeat: number;
    anker?: 'middle' | 'end';
}

const HUME: Merke[] = [
    { ar: 1711, tekst: 'Født', rad: 0, fraBeat: 0 },
    { ar: 1739, tekst: 'Bok om menneskets natur', rad: 0, fraBeat: 0, anker: 'end' },
    { ar: 1748, tekst: 'Bok om menneskets forstand', rad: 1, fraBeat: 0 },
    { ar: 1763, tekst: 'Hyllet i Paris', rad: 0, fraBeat: 0 },
    { ar: 1776, tekst: 'Dør', rad: 1, fraBeat: 0 },
];

export function HumeTidslinje({ beat }: VisualProps) {
    const kantLeser = beat >= 1;
    const kant1783 = beat >= 3;
    return (
        <div className="absolute inset-0" style={{ background: '#f6f1e7' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Aksen */}
                <line x1={100} y1={AKSE_Y} x2={1500} y2={AKSE_Y} stroke={BLEKK} strokeWidth={6} />
                {[1710, 1730, 1750, 1770, 1790].map((ar) => (
                    <g key={ar}>
                        <line
                            x1={x(ar)}
                            y1={AKSE_Y - 12}
                            x2={x(ar)}
                            y2={AKSE_Y + 12}
                            stroke={BLEKK}
                            strokeWidth={4}
                        />
                    </g>
                ))}

                {/* Humes liv som et bånd langs aksen */}
                <motion.rect
                    x={x(1711)}
                    y={AKSE_Y - 14}
                    height={28}
                    rx={14}
                    fill={GRONN}
                    initial={{ width: 0 }}
                    animate={{ width: x(1776) - x(1711) }}
                    transition={{ duration: 1.4 }}
                    opacity={beat >= 1 ? 0.7 : 0.9}
                />
                <text
                    x={x(1711)}
                    y={AKSE_Y - 34}
                    fontSize={36}
                    fontWeight={900}
                    fill={GRONN}
                    opacity={beat >= 1 ? 0.75 : 1}
                >
                    David Hume
                </text>

                {HUME.map((m, i) => {
                    const y = AKSE_Y + 70 + m.rad * 120;
                    return (
                        <motion.g
                            key={m.ar}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: beat >= 1 ? 0.7 : 1 }}
                            transition={{ delay: beat === 0 ? 0.4 + i * 0.35 : 0, duration: 0.5 }}
                        >
                            <line
                                x1={x(m.ar)}
                                y1={AKSE_Y}
                                x2={x(m.ar)}
                                y2={y - 34}
                                stroke={GRONN}
                                strokeWidth={4}
                            />
                            <circle
                                cx={x(m.ar)}
                                cy={AKSE_Y}
                                r={13}
                                fill="#ffffff"
                                stroke={GRONN}
                                strokeWidth={6}
                            />
                            <text
                                x={m.anker === 'end' ? x(m.ar) + 30 : x(m.ar)}
                                y={y}
                                textAnchor={m.anker ?? 'middle'}
                                fontSize={34}
                                fontWeight={900}
                                fill={BLEKK}
                            >
                                {m.ar}
                            </text>
                            <text
                                x={m.anker === 'end' ? x(m.ar) + 30 : x(m.ar)}
                                y={y + 38}
                                textAnchor={m.anker ?? 'middle'}
                                fontSize={30}
                                fontWeight={700}
                                fill="#475569"
                            >
                                {m.tekst}
                            </text>
                        </motion.g>
                    );
                })}

                {/* Kant leser Hume, begynnelsen av 1770-tallet */}
                {kantLeser && (
                    <motion.g
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: kant1783 ? 0.55 : 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <rect
                            x={x(1770)}
                            y={AKSE_Y - 110}
                            width={x(1774) - x(1770)}
                            height={96}
                            fill={LILLA}
                            opacity={0.35}
                        />
                        <line
                            x1={x(1772)}
                            y1={AKSE_Y - 110}
                            x2={x(1772)}
                            y2={AKSE_Y - 150}
                            stroke={LILLA}
                            strokeWidth={4}
                        />
                        <text
                            x={x(1772)}
                            y={AKSE_Y - 205}
                            textAnchor="end"
                            fontSize={34}
                            fontWeight={900}
                            fill={LILLA}
                        >
                            Begynnelsen av 1770-tallet
                        </text>
                        <text
                            x={x(1772)}
                            y={AKSE_Y - 165}
                            textAnchor="end"
                            fontSize={28}
                            fontWeight={700}
                            fill="#475569"
                        >
                            Kant leser Hume og blir rystet
                        </text>
                    </motion.g>
                )}
                {kant1783 && (
                    <motion.g
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <line
                            x1={x(1783)}
                            y1={AKSE_Y}
                            x2={x(1783)}
                            y2={AKSE_Y - 260}
                            stroke={LILLA}
                            strokeWidth={4}
                        />
                        <circle
                            cx={x(1783)}
                            cy={AKSE_Y}
                            r={13}
                            fill="#ffffff"
                            stroke={LILLA}
                            strokeWidth={6}
                        />
                        <text
                            x={x(1783)}
                            y={AKSE_Y - 280}
                            textAnchor="end"
                            fontSize={34}
                            fontWeight={900}
                            fill={LILLA}
                        >
                            1783: Kant ser tilbake
                        </text>
                    </motion.g>
                )}
            </svg>

            <div className="absolute inset-x-0 bottom-[4%] flex justify-center">
                <AnimatePresence mode="wait">
                    {beat >= 2 && (
                        <motion.div
                            key={beat >= 4 ? 'nytt' : beat === 3 ? 'slummer' : 'viten'}
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45 }}
                            className="px-7 py-3 rounded-3xl bg-white shadow-2xl text-center"
                            style={{ border: `5px solid ${LILLA}`, maxWidth: 640 }}
                        >
                            {beat === 2 && (
                                <>
                                    <div className="font-black text-3xl text-slate-900">
                                        Sikker viten om årsaker?
                                    </div>
                                    <div className="font-bold text-2xl text-slate-600 mt-1">
                                        Ikke gjennom sansene, ikke ved å tenke
                                    </div>
                                </>
                            )}
                            {beat === 3 && (
                                <>
                                    <div className="font-black text-3xl text-slate-900">
                                        Vekket av Hume
                                    </div>
                                    <div className="font-bold text-2xl text-slate-600 mt-1">
                                        Fra en søvn der han tok ting for gitt
                                    </div>
                                </>
                            )}
                            {beat >= 4 && (
                                <>
                                    <div className="font-black text-3xl text-slate-900">
                                        Kant må finne på noe helt nytt
                                    </div>
                                    <div className="font-bold text-2xl text-slate-600 mt-1">
                                        for å redde vitenskapen
                                    </div>
                                </>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
