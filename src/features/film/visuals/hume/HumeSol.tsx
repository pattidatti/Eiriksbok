import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, H, BLEKK, GULL, LILLA, ROD, GRONN } from './felles2d';

/**
 * Sola og induksjonen. «regel»: sola står opp, morgen etter morgen, til vi lager en regel, og
 * i morgen står det et spørsmålstegn. «sirkel»: beviset trenger at framtiden ligner fortiden,
 * og det vet vi bare fordi det har vært slik før. Pilene lukker seg til en sirkel.
 */

type Modus = 'regel' | 'sirkel';

export function HumeSol({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'regel';
    return modus === 'regel' ? <Regel beat={beat} /> : <Sirkel beat={beat} />;
}

const MORGENER = 9;
const RUTE_X0 = 170;
const RUTE_DX = 132;

function LitenSol({
    x,
    y,
    r = 26,
    farge = '#f59e0b',
}: {
    x: number;
    y: number;
    r?: number;
    farge?: string;
}) {
    return (
        <g>
            {Array.from({ length: 8 }, (_, i) => {
                const a = (i * Math.PI) / 4;
                return (
                    <line
                        key={i}
                        x1={x + Math.cos(a) * (r + 6)}
                        y1={y + Math.sin(a) * (r + 6)}
                        x2={x + Math.cos(a) * (r + 18)}
                        y2={y + Math.sin(a) * (r + 18)}
                        stroke={farge}
                        strokeWidth={5}
                        strokeLinecap="round"
                    />
                );
            })}
            <circle cx={x} cy={y} r={r} fill={farge} />
        </g>
    );
}

function Regel({ beat }: { beat: number }) {
    const himmel = beat >= 3 ? '#cbd5e1' : '#fde7c4';
    return (
        <div
            className="absolute inset-0"
            style={{ background: himmel, transition: 'background 1s' }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Sola som står opp bak åsene */}
                <motion.g
                    initial={{ y: 260, opacity: 0.4 }}
                    animate={{ y: beat >= 3 ? 220 : 0, opacity: beat >= 3 ? 0.25 : 1 }}
                    transition={{ duration: beat === 0 ? 3 : 1.2, ease: 'easeOut' }}
                >
                    <LitenSol x={800} y={300} r={90} />
                </motion.g>
                <path
                    d="M0 420 Q 250 330 520 400 T 1060 390 T 1600 380 L1600 900 L0 900 Z"
                    fill="#65a30d"
                />
                <path d="M0 470 Q 300 420 640 460 T 1600 450 L1600 900 L0 900 Z" fill="#4d7c0f" />

                {/* Morgen etter morgen */}
                <rect
                    x={110}
                    y={560}
                    width={1380}
                    height={200}
                    rx={26}
                    fill="#fffaf0"
                    opacity={0.95}
                />
                <text x={140} y={608} fontSize={34} fontWeight={800} fill={BLEKK}>
                    Morgen etter morgen
                </text>
                {Array.from({ length: MORGENER }, (_, i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0, scale: 0.3 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 + i * 0.18, duration: 0.3 }}
                        style={{ transformOrigin: `${RUTE_X0 + i * RUTE_DX}px 680px` }}
                    >
                        <LitenSol x={RUTE_X0 + i * RUTE_DX} y={680} r={22} />
                        <text
                            x={RUTE_X0 + i * RUTE_DX + 34}
                            y={720}
                            fontSize={30}
                            fontWeight={900}
                            fill={GRONN}
                        >
                            ✓
                        </text>
                    </motion.g>
                ))}
                <g>
                    <rect
                        x={RUTE_X0 + MORGENER * RUTE_DX - 50}
                        y={630}
                        width={110}
                        height={100}
                        rx={18}
                        fill={beat >= 3 ? '#fee2e2' : '#f1f5f9'}
                        stroke={beat >= 3 ? ROD : '#94a3b8'}
                        strokeWidth={5}
                        strokeDasharray="12 8"
                    />
                    <text
                        x={RUTE_X0 + MORGENER * RUTE_DX + 5}
                        y={700}
                        textAnchor="middle"
                        fontSize={60}
                        fontWeight={900}
                        fill={beat >= 3 ? ROD : '#94a3b8'}
                    >
                        ?
                    </text>
                    <text
                        x={RUTE_X0 + MORGENER * RUTE_DX + 5}
                        y={608}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={800}
                        fill={beat >= 3 ? ROD : '#64748b'}
                    >
                        I morgen
                    </text>
                </g>
            </svg>

            <div className="absolute inset-x-0 top-[5%] flex justify-center">
                <AnimatePresence mode="wait">
                    {beat >= 1 && (
                        <motion.div
                            key={beat >= 3 ? 'bevis' : beat === 2 ? 'induksjon' : 'regel'}
                            initial={{ opacity: 0, y: -16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.5 }}
                            className="px-8 py-4 rounded-3xl bg-white/95 shadow-2xl text-center"
                            style={{ border: `5px solid ${beat >= 3 ? ROD : GULL}` }}
                        >
                            {beat === 1 && (
                                <div className="font-black text-slate-900 text-4xl">
                                    Regel: Sola står alltid opp
                                </div>
                            )}
                            {beat === 2 && (
                                <>
                                    <div className="font-black text-slate-900 text-4xl">
                                        Induksjon
                                    </div>
                                    <div className="font-bold text-slate-600 text-2xl mt-1">
                                        Mange enkelttilfeller → én regel som gjelder alltid
                                    </div>
                                </>
                            )}
                            {beat >= 3 && (
                                <>
                                    <div className="font-black text-4xl" style={{ color: ROD }}>
                                        Kan vi bevise det?
                                    </div>
                                    <div className="font-bold text-slate-700 text-2xl mt-1">
                                        Hume: Nei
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

/** Tre bokser: fortid → framtid, og premisset som trengs. Pilene lukker seg til en sirkel. */
function Sirkel({ beat }: { beat: number }) {
    const sirkel = beat >= 2;
    const vane = beat >= 3;
    return (
        <div className="absolute inset-0" style={{ background: '#f6f1e7' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <marker
                        id="hume-pil"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto"
                    >
                        <path d="M0 0 L10 5 L0 10 Z" fill={BLEKK} />
                    </marker>
                    <marker
                        id="hume-pil-lilla"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto"
                    >
                        <path d="M0 0 L10 5 L0 10 Z" fill={LILLA} />
                    </marker>
                </defs>
                <motion.g animate={{ opacity: vane ? 0.18 : 1 }} transition={{ duration: 0.8 }}>
                    {/* Fortid og framtid */}
                    <Boks
                        x={120}
                        y={150}
                        b={480}
                        h={150}
                        farge={GULL}
                        linjer={['Sola har stått opp', 'hver morgen til nå']}
                    />
                    <Boks
                        x={1000}
                        y={150}
                        b={480}
                        h={150}
                        farge={GULL}
                        linjer={['Altså står den', 'opp i morgen']}
                    />
                    <line
                        x1={610}
                        y1={225}
                        x2={985}
                        y2={225}
                        stroke={BLEKK}
                        strokeWidth={8}
                        markerEnd="url(#hume-pil)"
                    />

                    {/* Premisset */}
                    <Boks
                        x={540}
                        y={420}
                        b={520}
                        h={150}
                        farge={LILLA}
                        linjer={['Bare hvis framtiden', 'ligner fortiden']}
                    />
                    <line
                        x1={800}
                        y1={410}
                        x2={800}
                        y2={245}
                        stroke={LILLA}
                        strokeWidth={6}
                        strokeDasharray="14 10"
                    />

                    {/* Hvordan vet vi det? */}
                    {beat >= 1 && (
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6 }}
                        >
                            <Boks
                                x={70}
                                y={650}
                                b={640}
                                h={150}
                                farge={ROD}
                                linjer={['Hvordan vet vi det?', 'Fordi det har vært slik før']}
                            />
                            <line
                                x1={720}
                                y1={710}
                                x2={780}
                                y2={600}
                                stroke={ROD}
                                strokeWidth={7}
                                markerEnd="url(#hume-pil)"
                            />
                        </motion.g>
                    )}

                    {/* Sirkelen: fra «slik før» tilbake til fortiden */}
                    {sirkel && (
                        <motion.path
                            d="M 70 740 C 0 690 0 380 130 310"
                            fill="none"
                            stroke={LILLA}
                            strokeWidth={9}
                            markerEnd="url(#hume-pil-lilla)"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.2 }}
                        />
                    )}
                </motion.g>
            </svg>

            {sirkel && !vane && (
                <div className="absolute right-[4%] bottom-[8%]">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.8, type: 'spring', stiffness: 200, damping: 16 }}
                        className="px-7 py-4 rounded-3xl bg-white shadow-2xl text-center"
                        style={{ border: `5px solid ${LILLA}`, maxWidth: 420 }}
                    >
                        <div className="font-black text-4xl" style={{ color: LILLA }}>
                            Det går i sirkel
                        </div>
                        <div className="font-bold text-slate-700 text-2xl mt-1">
                            Induksjonsproblemet
                        </div>
                    </motion.div>
                </div>
            )}

            {vane && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 180, damping: 18 }}
                        className="px-10 py-7 rounded-3xl bg-white shadow-2xl text-center"
                        style={{ border: `6px solid ${GULL}`, maxWidth: 760 }}
                    >
                        <div className="flex items-center justify-center gap-10">
                            <div>
                                <div className="font-black text-5xl text-slate-900">Vanen</div>
                                <div className="font-bold text-2xl mt-1" style={{ color: GRONN }}>
                                    ✓ regner med morgendagen
                                </div>
                            </div>
                            <div>
                                <div className="font-black text-5xl text-slate-400">Fornuften</div>
                                <div className="font-bold text-2xl mt-1" style={{ color: ROD }}>
                                    ✕ kan ikke bevise den
                                </div>
                            </div>
                        </div>
                        <div className="font-bold text-slate-700 text-2xl mt-5">
                            Hume: Vanen er den store veiviseren i menneskelivet
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}

function Boks({
    x,
    y,
    b,
    h,
    farge,
    linjer,
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    farge: string;
    linjer: string[];
}) {
    return (
        <g>
            <rect
                x={x}
                y={y}
                width={b}
                height={h}
                rx={24}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={6}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x + b / 2}
                    y={y + h / 2 + (i - (linjer.length - 1) / 2) * 50 + 14}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={800}
                    fill={BLEKK}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}
