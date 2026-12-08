import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEKK, DOM, GULL, H, PAPIR, ROD } from './felles2d';

/**
 * Montesquieus liv fra 1689 til 1726 på en tidslinje: født, dommer i Bordeaux i rundt ti år,
 * og embetet som blir solgt. Beat 2 forklarer at parlamentet i Bordeaux var en domstol.
 */

const AKSE_Y = 560;
const FRA = 1685;
const TIL = 1730;
const x = (ar: number) => 140 + ((ar - FRA) / (TIL - FRA)) * 1320;

interface Linje {
    t: string;
    fet?: boolean;
    farge?: string;
}

function Kort({
    x: kx,
    y,
    b,
    tittel,
    linjer,
    farge,
}: {
    x: number;
    y: number;
    b: number;
    tittel: string;
    linjer: Linje[];
    farge: string;
}) {
    const h = 70 + linjer.length * 44;
    return (
        <motion.g
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 20 }}
        >
            <rect
                x={kx}
                y={y}
                width={b}
                height={h}
                rx={18}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <text x={kx + 26} y={y + 52} fontSize={40} fontWeight={900} fill={farge}>
                {tittel}
            </text>
            {linjer.map((l, i) => (
                <text
                    key={l.t}
                    x={kx + 26}
                    y={y + 100 + i * 44}
                    fontSize={30}
                    fontWeight={l.fet ? 800 : 600}
                    fill={l.farge ?? BLEKK}
                >
                    {l.t}
                </text>
            ))}
        </motion.g>
    );
}

function Merke({ ar, farge }: { ar: number; farge: string }) {
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 14 }}
            style={{ transformOrigin: `${x(ar)}px ${AKSE_Y}px` }}
        >
            <circle cx={x(ar)} cy={AKSE_Y} r={18} fill={farge} stroke="#ffffff" strokeWidth={5} />
        </motion.g>
    );
}

/** Et lite slott med tårn, for La Brède. */
function Slott({ cx, cy }: { cx: number; cy: number }) {
    return (
        <g transform={`translate(${cx} ${cy})`}>
            <rect
                x={-60}
                y={-50}
                width={120}
                height={60}
                fill="#d6c7a1"
                stroke="#78350f"
                strokeWidth={3}
            />
            <rect
                x={-80}
                y={-90}
                width={34}
                height={100}
                fill="#cbb98c"
                stroke="#78350f"
                strokeWidth={3}
            />
            <rect
                x={46}
                y={-90}
                width={34}
                height={100}
                fill="#cbb98c"
                stroke="#78350f"
                strokeWidth={3}
            />
            <polygon points="-84,-90 -63,-125 -42,-90" fill="#475569" />
            <polygon points="42,-90 63,-125 84,-90" fill="#475569" />
            <rect x={-14} y={-24} width={28} height={34} rx={12} fill="#78350f" />
        </g>
    );
}

export function MontesquieuTidslinje({ beat }: VisualProps) {
    return (
        <div className="absolute inset-0" style={{ background: PAPIR }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <text
                    x={800}
                    y={96}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    Montesquieus liv
                </text>

                {/* Aksen */}
                <line x1={110} x2={1490} y1={AKSE_Y} y2={AKSE_Y} stroke="#475569" strokeWidth={6} />
                {[1690, 1700, 1710, 1720, 1730].map((ar) => (
                    <g key={ar}>
                        <line
                            x1={x(ar)}
                            x2={x(ar)}
                            y1={AKSE_Y - 12}
                            y2={AKSE_Y + 12}
                            stroke="#475569"
                            strokeWidth={4}
                        />
                        <text
                            x={x(ar)}
                            y={AKSE_Y + 50}
                            textAnchor="middle"
                            fontSize={28}
                            fontWeight={700}
                            fill="#64748b"
                        >
                            {ar}
                        </text>
                    </g>
                ))}

                {/* Ti år som dommer */}
                {beat >= 3 && (
                    <>
                        <motion.rect
                            x={x(1716)}
                            y={AKSE_Y - 44}
                            height={28}
                            rx={8}
                            fill={DOM}
                            initial={{ width: 0 }}
                            animate={{ width: x(1726) - x(1716) }}
                            transition={{ duration: 1.4, ease: 'easeOut' }}
                        />
                        <motion.text
                            x={(x(1716) + x(1726)) / 2}
                            y={AKSE_Y - 64}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={800}
                            fill={DOM}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                        >
                            rundt ti år som dommer
                        </motion.text>
                    </>
                )}

                <Merke ar={1689} farge={GULL} />
                <Slott cx={x(1689) + 60} cy={240} />
                <Kort
                    x={150}
                    y={290}
                    b={560}
                    tittel="1689"
                    farge={GULL}
                    linjer={[{ t: 'Født på slottet La Brède,' }, { t: 'nær Bordeaux' }]}
                />

                {beat >= 1 && <Merke ar={1716} farge={DOM} />}
                <AnimatePresence>
                    {beat >= 1 && (
                        <Kort
                            key="1716"
                            x={790}
                            y={160}
                            b={540}
                            tittel="1716"
                            farge={DOM}
                            linjer={[
                                { t: 'Arver tittelen baron' },
                                { t: 'Blir dommer i parlamentet' },
                                { t: 'i Bordeaux', fet: true },
                            ]}
                        />
                    )}
                    {(beat === 2 || beat === 3) && (
                        <Kort
                            key="domstol"
                            x={140}
                            y={650}
                            b={640}
                            tittel="Parlamentet i Bordeaux"
                            farge={DOM}
                            linjer={[
                                { t: 'var en domstol:', fet: true },
                                { t: 'en regional overdomstol' },
                            ]}
                        />
                    )}
                </AnimatePresence>

                {beat >= 4 && <Merke ar={1726} farge={ROD} />}
                <AnimatePresence>
                    {beat >= 4 && (
                        <Kort
                            key="1726"
                            x={900}
                            y={650}
                            b={560}
                            tittel="1726"
                            farge={ROD}
                            linjer={[
                                { t: 'Selger dommerembetet' },
                                { t: 'Skriver og forsker', fet: true },
                            ]}
                        />
                    )}
                    {beat >= 4 && (
                        <motion.g
                            key="bilde"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8 }}
                        >
                            <image
                                href="/images/filosofi/montesquieu-01.webp"
                                x={150}
                                y={630}
                                width={460}
                                height={259}
                                preserveAspectRatio="xMidYMid slice"
                            />
                            <rect
                                x={150}
                                y={630}
                                width={460}
                                height={259}
                                fill="none"
                                stroke={BLEKK}
                                strokeWidth={4}
                            />
                        </motion.g>
                    )}
                </AnimatePresence>
            </svg>
        </div>
    );
}
