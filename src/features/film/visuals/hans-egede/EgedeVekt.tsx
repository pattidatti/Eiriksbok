import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Misjonær eller kolonist? To skåler side om side: det Egede kom for, og det han også
 * gjorde. For hver ting han gjorde mot inuittenes tro, faller et lodd i den høyre skåla.
 * Skålene henger ikke i en vekt: filmen feller ingen dom, artikkelen sier at begge
 * bildene er sanne. Til slutt kommer Thomas von Westen inn nederst.
 */

const MISJON = '#1d4ed8';
const KOLONI = '#b91c1c';
const GULL = '#b45309';

const LODD = [['Kjempet mot angakkuq'], ['Misjonærene forbød', 'tatoveringer'], ['Trusler og straff.', 'Mente de kunne bli slaver']];

/** Høyden på et lodd med n linjer. */
const hoyde = (n: number) => 40 + n * 36;

/** Bunnen av vektskålene. */
const BUNN = 540;

const MIDT = 800;
const HALV = 330;

export function EgedeVekt({ beat }: VisualProps) {
    const antall = Math.min(Math.max(beat, 0), 3);
    const smal = beat >= 4;

    return (
        <div className="absolute inset-0 bg-gradient-to-b from-[#f8fafc] to-[#e7e2d3] overflow-hidden">
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                <motion.g animate={{ y: smal ? -90 : 0, opacity: smal ? 0.35 : 1 }} transition={{ duration: 0.9 }}>
                    <text x={MIDT} y={150} textAnchor="middle" fontSize={50} fontWeight={900} fill="#0f172a">
                        Misjonær eller kolonist?
                    </text>
                    <path d={`M ${MIDT} 220 L ${MIDT} 640`} stroke="#a8a29e" strokeWidth={4} strokeDasharray="14 14" />

                    {/* Venstre skål: misjonæren */}
                    <g>
                        <Skal x={MIDT - HALV} farge={MISJON} tittel="Det han kom for" />
                        <Blokk x={MIDT - HALV} y={BUNN - 6 - hoyde(1)} linjer={['Spre kristendommen']} farge={MISJON} />
                    </g>

                    {/* Høyre skål: kolonisten */}
                    <g>
                        <Skal x={MIDT + HALV} farge={KOLONI} tittel="Det han også gjorde" />
                        <AnimatePresence>
                            {LODD.slice(0, antall).map((t, i) => (
                                <Blokk
                                    key={t[0]}
                                    x={MIDT + HALV}
                                    y={BUNN - LODD.slice(0, i + 1).reduce((sum, l) => sum + hoyde(l.length) + 6, 0)}
                                    linjer={t}
                                    farge={KOLONI}
                                    faller
                                />
                            ))}
                        </AnimatePresence>
                    </g>
                </motion.g>

                <AnimatePresence>
                    {beat >= 4 && (
                        <motion.g key="westen" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
                            <rect x={160} y={660} width={1280} height={200} rx={24} fill="#ffffff" stroke={GULL} strokeWidth={6} />
                            <Tromme x={290} y={760} />
                            <text x={400} y={730} fontSize={40} fontWeight={900} fill="#0f172a">
                                Samtidig i Norge: Thomas von Westen
                            </text>
                            {beat === 4 && (
                                <>
                                    <text x={400} y={800} fontSize={36} fontWeight={800} fill={MISJON}>
                                        Prekte på samisk
                                    </text>
                                    <text x={800} y={800} fontSize={36} fontWeight={800} fill={KOLONI}>
                                        Tok trommene fra folk
                                    </text>
                                </>
                            )}
                            {beat >= 5 && (
                                <motion.text x={400} y={800} fontSize={36} fontWeight={800} fill={GULL} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                    Urfolk: folket som bodde der før andre kom
                                </motion.text>
                            )}
                        </motion.g>
                    )}
                </AnimatePresence>
            </svg>
        </div>
    );
}

function Skal({ x, farge, tittel }: { x: number; farge: string; tittel: string }) {
    const bunn = BUNN;
    return (
        <g>
            <path d={`M ${x - 220} ${bunn} L ${x + 220} ${bunn} Q ${x + 200} ${bunn + 60} ${x} ${bunn + 60} Q ${x - 200} ${bunn + 60} ${x - 220} ${bunn} Z`} fill={farge} />
            <text x={x} y={bunn + 120} textAnchor="middle" fontSize={44} fontWeight={900} fill={farge} stroke="#ffffff" strokeWidth={7} paintOrder="stroke">
                {tittel}
            </text>
        </g>
    );
}

function Blokk({ x, y, linjer, farge, faller }: { x: number; y: number; linjer: string[]; farge: string; faller?: boolean }) {
    const h = hoyde(linjer.length);
    return (
        <motion.g initial={faller ? { opacity: 0, y: -160 } : { opacity: 0 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, type: 'spring', stiffness: 140, damping: 14 }}>
            <rect x={x - 250} y={y} width={500} height={h} rx={12} fill="#ffffff" stroke={farge} strokeWidth={6} />
            {linjer.map((l, i) => (
                <text key={l} x={x} y={y + 50 + i * 36} textAnchor="middle" fontSize={32} fontWeight={900} fill={farge}>
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

/** En samisk tromme, enkelt tegnet. */
function Tromme({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <ellipse cx={0} cy={0} rx={62} ry={78} fill="#8a5a2b" />
            <ellipse cx={0} cy={0} rx={52} ry={68} fill="#f1dfb8" />
            <circle cx={0} cy={0} r={14} fill="none" stroke="#9f2a1a" strokeWidth={4} />
            <path d="M -50 0 L 50 0 M -24 -30 L -16 -48 L -8 -30 M 14 30 L 22 44 L 30 30" stroke="#9f2a1a" strokeWidth={4} fill="none" />
        </g>
    );
}
