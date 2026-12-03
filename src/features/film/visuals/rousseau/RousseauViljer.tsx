import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEK, BLEKK, FARGER, GRONN, GULL, H, ROD } from './felles2d';

/**
 * «makten»: fra skogen til samfunnskontrakten, og makten som går fra folket opp til staten.
 * «summen»: private viljer som drar hver sin vei, mot allmennviljen som samler dem.
 */

type Modus = 'makten' | 'summen';

function Person({ farge, s = 1 }: { farge: string; s?: number }) {
    return (
        <g transform={`scale(${s})`}>
            <rect x={-14} y={-60} width={28} height={58} rx={13} fill={farge} />
            <circle cx={0} cy={-75} r={15} fill="#e8c39e" stroke={farge} strokeWidth={3} />
        </g>
    );
}

/** En pil fra (x1,y1) til (x2,y2) med egen spiss (ingen marker, så den aldri går gjennom tekst). */
function Pil({
    x1,
    y1,
    x2,
    y2,
    farge,
    bredde = 8,
    forsinkelse = 0,
}: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    farge: string;
    bredde?: number;
    forsinkelse?: number;
}) {
    const vinkel = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: forsinkelse }}
        >
            <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={farge}
                strokeWidth={bredde}
                strokeLinecap="round"
            />
            <polygon
                points="0,-14 26,0 0,14"
                fill={farge}
                transform={`translate(${x2} ${y2}) rotate(${vinkel})`}
            />
        </motion.g>
    );
}

function Tittel({ tekst, farge = BLEKK }: { tekst: string; farge?: string }) {
    return (
        <AnimatePresence mode="wait">
            <motion.text
                key={tekst}
                x={B / 2}
                y={84}
                textAnchor="middle"
                fontSize={50}
                fontWeight={900}
                fill={farge}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
            >
                {tekst}
            </motion.text>
        </AnimatePresence>
    );
}

function Kort({
    x,
    y,
    linjer,
    farge,
    kryss,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge: string;
    kryss?: boolean;
}) {
    const bredde = Math.max(...linjer.map((l) => l.length)) * 0.62 * 38 + 70 + (kryss ? 70 : 0);
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <rect
                x={x}
                y={y}
                width={bredde}
                height={linjer.length * 50 + 34}
                rx={20}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x + 34}
                    y={y + 60 + i * 50}
                    fontSize={38}
                    fontWeight={i === 0 ? 900 : 700}
                    fill={i === 0 ? farge : BLEKK}
                >
                    {l}
                </text>
            ))}
            {kryss && (
                <g
                    transform={`translate(${x + bredde - 50} ${y + (linjer.length * 50 + 34) / 2})`}
                    stroke={ROD}
                    strokeWidth={10}
                    strokeLinecap="round"
                >
                    <line x1={-18} y1={-18} x2={18} y2={18} />
                    <line x1={-18} y1={18} x2={18} y2={-18} />
                </g>
            )}
        </motion.g>
    );
}

/* ---------------- makten ---------------- */

const SENTER: [number, number] = [800, 600];
const RING = 190;

function folkPlass(i: number, beat: number): [number, number] {
    if (beat <= 1) {
        const rad = Math.floor(i / 6);
        const kol = i % 6;
        return [620 + kol * 74 + (rad % 2) * 34, 600 + rad * 110];
    }
    const a = (i / 12) * Math.PI * 2;
    return [SENTER[0] + Math.sin(a) * RING * 1.8, SENTER[1] + Math.cos(a) * RING * 0.8 + 40];
}

function Makten({ beat }: { beat: number }) {
    const titler = [
        'Vi må leve sammen',
        'Sammen i et samfunn, og likevel fri?',
        'Samfunnskontrakten',
        'Hvem får makten?',
        'Folkesuverenitet',
    ];
    return (
        <>
            <Tittel tekst={titler[Math.min(beat, 4)]} farge={beat === 4 ? GRONN : BLEKK} />

            {/* Skogen vi ikke kan gå tilbake til */}
            {beat === 0 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {[
                        [110, 640],
                        [200, 700],
                        [290, 630],
                        [160, 790],
                        [330, 760],
                    ].map(([x, y], i) => (
                        <g key={i} opacity={0.55}>
                            <rect x={x - 8} y={y - 36} width={16} height={36} fill="#6b4423" />
                            <polygon
                                points={`${x - 44},${y - 30} ${x},${y - 140} ${x + 44},${y - 30}`}
                                fill="#2f6b3a"
                            />
                        </g>
                    ))}
                    <Pil x1={560} y1={520} x2={400} y2={520} farge="#64748b" />
                    <Kort
                        x={110}
                        y={230}
                        linjer={['Tilbake til skogen?', 'Det går ikke']}
                        farge={ROD}
                        kryss
                    />
                </motion.g>
            )}

            {beat === 1 && (
                <motion.text
                    x={1240}
                    y={560}
                    fontSize={260}
                    fontWeight={900}
                    fill={GULL}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    ?
                </motion.text>
            )}

            {/* Kontrakten i midten */}
            {beat >= 2 && (
                <motion.g
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 160, damping: 16 }}
                    style={{ transformOrigin: `${SENTER[0]}px ${SENTER[1]}px` }}
                >
                    <rect
                        x={SENTER[0] - 185}
                        y={SENTER[1] - 60}
                        width={370}
                        height={120}
                        rx={16}
                        fill="#fef3c7"
                        stroke={GULL}
                        strokeWidth={5}
                    />
                    <text
                        x={SENTER[0]}
                        y={SENTER[1] - 6}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={900}
                        fill={GULL}
                    >
                        Felles regler
                    </text>
                    <text
                        x={SENTER[0]}
                        y={SENTER[1] + 36}
                        textAnchor="middle"
                        fontSize={28}
                        fontWeight={700}
                        fill={BLEKK}
                    >
                        som folket blir enige om
                    </text>
                </motion.g>
            )}

            {Array.from({ length: 12 }, (_, i) => {
                const [x, y] = folkPlass(i, beat);
                return (
                    <motion.g
                        key={i}
                        initial={false}
                        animate={{ x, y }}
                        transition={{ duration: 1.2, ease: 'easeInOut' }}
                    >
                        <Person farge={FARGER[i % FARGER.length]} s={0.9} />
                    </motion.g>
                );
            })}

            {beat === 3 && (
                <>
                    <Kort x={60} y={230} linjer={['Ikke til en konge']} farge={ROD} kryss />
                    <Kort
                        x={940}
                        y={230}
                        linjer={['Ikke til en liten', 'gruppe rike']}
                        farge={ROD}
                        kryss
                    />
                    <polygon
                        points="210,450 210,400 240,425 270,385 300,425 330,400 330,450"
                        fill="#eab308"
                        stroke="#a16207"
                        strokeWidth={4}
                    />
                    {[0, 1, 2].map((i) => (
                        <ellipse
                            key={i}
                            cx={1330}
                            cy={460 - i * 16}
                            rx={46}
                            ry={14}
                            fill="#eab308"
                            stroke="#a16207"
                            strokeWidth={3}
                        />
                    ))}
                </>
            )}

            {beat >= 4 && (
                <>
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <rect x={560} y={150} width={480} height={110} rx={20} fill={GRONN} />
                        <text
                            x={800}
                            y={202}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={900}
                            fill="#ffffff"
                        >
                            All lovlig statsmakt
                        </text>
                        <text
                            x={800}
                            y={242}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={700}
                            fill="#ccfbf1"
                        >
                            kommer fra folket
                        </text>
                    </motion.g>
                    {[9, 8, 6, 4, 3].map((i, n) => {
                        const [x, y] = folkPlass(i, 4);
                        const mx = 640 + n * 80;
                        return (
                            <Pil
                                key={i}
                                x1={x}
                                y1={y - 110}
                                x2={mx}
                                y2={290}
                                farge={GRONN}
                                bredde={6}
                                forsinkelse={0.3 + n * 0.12}
                            />
                        );
                    })}
                </>
            )}
        </>
    );
}

/* ---------------- summen ---------------- */

const MIDT: [number, number] = [800, 520];
const R = 300;

function Summen({ beat }: { beat: number }) {
    const plass = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        return { a, x: MIDT[0] + Math.sin(a) * R * 1.45, y: MIDT[1] + Math.cos(a) * R * 0.95 + 50 };
    });
    // Hver sin retning: litt skjevt utover, ulik vinkel for hver.
    const skjev = [0.5, -0.7, 0.9, -0.3, 0.6, -0.9, 0.2, -0.5];
    const titler = [
        'Allmennviljen',
        'Den private viljen',
        'Summen av all egoismen',
        'Allmennviljen',
    ];
    return (
        <>
            <Tittel
                tekst={titler[Math.min(beat, 3)]}
                farge={beat === 2 ? ROD : beat === 1 ? BLEKK : GRONN}
            />

            {beat === 0 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <circle
                        cx={MIDT[0]}
                        cy={MIDT[1]}
                        r={150}
                        fill="#ccfbf1"
                        stroke={GRONN}
                        strokeWidth={6}
                    />
                    <text
                        x={MIDT[0]}
                        y={MIDT[1] - 10}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill={GRONN}
                    >
                        Det som er best
                    </text>
                    <text
                        x={MIDT[0]}
                        y={MIDT[1] + 34}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill={GRONN}
                    >
                        for fellesskapet
                    </text>
                </motion.g>
            )}

            {beat === 1 &&
                plass.map((p, i) => {
                    const a = p.a + skjev[i];
                    return (
                        <Pil
                            key={i}
                            x1={p.x}
                            y1={p.y - 40}
                            x2={p.x + Math.sin(a) * 150}
                            y2={p.y - 40 + Math.cos(a) * 110}
                            farge={FARGER[i]}
                            forsinkelse={i * 0.1}
                        />
                    );
                })}
            {beat === 1 && (
                <Kort x={590} y={420} linjer={['Mest mulig', 'for meg selv']} farge={BLEKK} />
            )}

            {beat === 2 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {plass.map((p, i) => (
                        <line
                            key={i}
                            x1={p.x}
                            y1={p.y - 40}
                            x2={MIDT[0] + Math.sin(i * 2.3) * 70}
                            y2={MIDT[1] + Math.cos(i * 1.7) * 50}
                            stroke={FARGER[i]}
                            strokeWidth={7}
                            strokeLinecap="round"
                            opacity={0.8}
                        />
                    ))}
                    <motion.path
                        d="M 720 500 C 760 420 860 600 900 480 S 700 600 760 520 S 880 420 840 560 S 700 470 800 470"
                        fill="none"
                        stroke={ROD}
                        strokeWidth={8}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.2 }}
                    />
                    <Kort
                        x={1110}
                        y={150}
                        linjer={['Ikke noe', 'godt samfunn']}
                        farge={ROD}
                        kryss
                    />
                </motion.g>
            )}

            {beat >= 3 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {plass.map((p, i) => {
                        const dx = MIDT[0] - p.x;
                        const dy = MIDT[1] - (p.y - 40);
                        const l = Math.hypot(dx, dy);
                        return (
                            <Pil
                                key={i}
                                x1={p.x + (dx / l) * 50}
                                y1={p.y - 40 + (dy / l) * 50}
                                x2={MIDT[0] - (dx / l) * 140}
                                y2={MIDT[1] - (dy / l) * 110}
                                farge={GRONN}
                                forsinkelse={i * 0.08}
                            />
                        );
                    })}
                    <circle
                        cx={MIDT[0]}
                        cy={MIDT[1]}
                        r={120}
                        fill="#ccfbf1"
                        stroke={GRONN}
                        strokeWidth={6}
                    />
                    <text
                        x={MIDT[0]}
                        y={MIDT[1] - 8}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={900}
                        fill={GRONN}
                    >
                        Hva tjener
                    </text>
                    <text
                        x={MIDT[0]}
                        y={MIDT[1] + 34}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={900}
                        fill={GRONN}
                    >
                        oss alle?
                    </text>
                </motion.g>
            )}

            {plass.map((p, i) => (
                <g key={i} transform={`translate(${p.x} ${p.y + 40})`}>
                    <Person farge={FARGER[i]} />
                </g>
            ))}
        </>
    );
}

export function RousseauViljer({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'makten';
    return (
        <div className="absolute inset-0" style={{ background: BLEK }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'makten' ? <Makten beat={beat} /> : <Summen beat={beat} />}
            </svg>
        </div>
    );
}
