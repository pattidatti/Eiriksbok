import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEKK, GRONN, GULL, H, PAPIR, ROD } from './felles2d';

/**
 * Merverdien som en søyle. «dagen»: skjortene sydamen syr på en dag (1000 kroner), lønnen
 * (200) og de 800 som blir borte. «slippen»: de 800 er merverdien, går til eieren som profitt,
 * og blir gjemt bak lønnsslippen. Søylen er tegnet i riktig forhold: 200 er en femdel.
 */

type Modus = 'dagen' | 'slippen';

const X0 = 560;
const BREDDE = 940;
const LONN = BREDDE * (200 / 1000);
const Y = 420;
const HOYDE = 150;

export function MarxMerverdi({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'dagen';
    const fylt = modus === 'slippen' || beat >= 1;
    const lonnFarge = modus === 'slippen' || beat >= 2;
    const rodRest = (modus === 'dagen' && beat >= 3) || modus === 'slippen';
    const tilEier = modus === 'slippen' && beat >= 1;
    const slipp = modus === 'slippen' && beat >= 3;

    const overskrift =
        modus === 'dagen'
            ? ['Fabrikkgulvet', 'Én dag med skjorter', 'Lønnen hennes', 'Hvor blir resten av?'][
                  Math.min(beat, 3)
              ]
            : [
                  'Merverdi',
                  'Profitt til kapitaleieren',
                  'Marx: betalt for noen av timene',
                  'Gjemt bak lønnsslippen',
              ][Math.min(beat, 3)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: PAPIR }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <motion.text
                    key={`${modus}-${beat}`}
                    x={X0}
                    y={150}
                    fontSize={52}
                    fontWeight={900}
                    fill={BLEKK}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    {overskrift}
                </motion.text>

                <Sydame syr={modus === 'dagen' && beat <= 1} />
                {tilEier && <Eier />}

                {/* Søylen */}
                {fylt && (
                    <rect
                        x={X0}
                        y={Y}
                        width={BREDDE}
                        height={HOYDE}
                        rx={10}
                        fill="#ffffff"
                        stroke="#94a3b8"
                        strokeWidth={4}
                    />
                )}
                <motion.rect
                    x={X0}
                    y={Y}
                    height={HOYDE}
                    initial={false}
                    animate={{ width: fylt ? BREDDE : 0 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    fill="#cbd5e1"
                />
                <motion.rect
                    x={X0 + LONN}
                    y={Y}
                    width={BREDDE - LONN}
                    height={HOYDE}
                    initial={false}
                    animate={{ opacity: rodRest ? 1 : 0 }}
                    transition={{ duration: 0.6 }}
                    fill="#fca5a5"
                />
                <motion.rect
                    x={X0}
                    y={Y}
                    width={LONN}
                    height={HOYDE}
                    initial={false}
                    animate={{ opacity: lonnFarge ? 1 : 0 }}
                    transition={{ duration: 0.6 }}
                    fill="#5eead4"
                />
                {fylt && (
                    <line
                        x1={X0 + LONN}
                        y1={Y}
                        x2={X0 + LONN}
                        y2={Y + HOYDE}
                        stroke="#475569"
                        strokeWidth={4}
                    />
                )}

                {/* Tekst over søylen */}
                {fylt && (
                    <motion.text
                        x={X0 + BREDDE / 2}
                        y={Y - 30}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill={BLEKK}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        Skjortene fra én dag: 1000 kroner
                    </motion.text>
                )}
                {lonnFarge && (
                    <text
                        x={X0 + LONN / 2}
                        y={Y + 92}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill="#134e4a"
                    >
                        200
                    </text>
                )}
                {rodRest && !slipp && (
                    <text
                        x={X0 + LONN + (BREDDE - LONN) / 2}
                        y={Y + 96}
                        textAnchor="middle"
                        fontSize={58}
                        fontWeight={900}
                        fill="#7f1d1d"
                    >
                        {modus === 'dagen' ? '800 ?' : '800'}
                    </text>
                )}

                {/* Tekst under søylen */}
                {lonnFarge && !(modus === 'slippen' && beat === 2) && (
                    <text
                        x={X0 + LONN / 2}
                        y={Y + HOYDE + 56}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={900}
                        fill={GRONN}
                    >
                        Lønn
                    </text>
                )}
                {modus === 'slippen' && beat === 0 && (
                    <Klamme
                        x1={X0 + LONN + 10}
                        x2={X0 + BREDDE - 10}
                        tekst="Merverdi: verdien hun legger til, minus lønnen"
                    />
                )}
                {modus === 'slippen' && beat === 1 && (
                    <Klamme
                        x1={X0 + LONN + 10}
                        x2={X0 + BREDDE - 10}
                        tekst="Merverdien blir eierens profitt"
                    />
                )}
                {modus === 'slippen' && beat === 2 && (
                    <>
                        <text
                            x={X0 + LONN / 2}
                            y={Y + HOYDE + 56}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={900}
                            fill={GRONN}
                        >
                            Betalt
                        </text>
                        <text
                            x={X0 + LONN + (BREDDE - LONN) / 2}
                            y={Y + HOYDE + 56}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={900}
                            fill={ROD}
                        >
                            Marx: verdien fra resten beholder eieren
                        </text>
                        <Vekt x={X0 + 120} y={Y + HOYDE + 130} />
                    </>
                )}
                {modus === 'dagen' && beat === 3 && (
                    <text
                        x={X0 + LONN + (BREDDE - LONN) / 2}
                        y={Y + HOYDE + 56}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={900}
                        fill={ROD}
                    >
                        Resten: 800 kroner
                    </text>
                )}

                {/* Lønnsslippen dekker resten */}
                <motion.g
                    initial={false}
                    animate={{ y: slipp ? 0 : -700, opacity: slipp ? 1 : 0 }}
                    transition={{ type: 'spring', stiffness: 90, damping: 16 }}
                >
                    <rect
                        x={X0 + LONN + 6}
                        y={Y - 8}
                        width={BREDDE - LONN + 20}
                        height={HOYDE + 150}
                        rx={10}
                        fill="#fffdf5"
                        stroke="#475569"
                        strokeWidth={4}
                    />
                    <text x={X0 + LONN + 30} y={Y + 44} fontSize={40} fontWeight={900} fill={BLEKK}>
                        LØNNSSLIPP
                    </text>
                    <line
                        x1={X0 + LONN + 30}
                        x2={X0 + BREDDE}
                        y1={Y + 62}
                        y2={Y + 62}
                        stroke="#94a3b8"
                        strokeWidth={3}
                    />
                    <text
                        x={X0 + LONN + 30}
                        y={Y + 116}
                        fontSize={38}
                        fontWeight={800}
                        fill="#334155"
                    >
                        Lønn for dagen:
                    </text>
                    <text
                        x={X0 + BREDDE - 10}
                        y={Y + 116}
                        textAnchor="end"
                        fontSize={44}
                        fontWeight={900}
                        fill={GRONN}
                    >
                        200 kr
                    </text>
                    <text
                        x={X0 + LONN + 30}
                        y={Y + 172}
                        fontSize={30}
                        fontWeight={700}
                        fill="#64748b"
                    >
                        Merverdien står ikke her.
                    </text>
                </motion.g>
            </svg>
        </div>
    );
}

function Klamme({ x1, x2, tekst }: { x1: number; x2: number; tekst: string }) {
    const y = Y + HOYDE + 18;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <path d={`M ${x1} ${y} v 22 H ${x2} v -22`} stroke={ROD} strokeWidth={6} fill="none" />
            <text
                x={(x1 + x2) / 2}
                y={y + 80}
                textAnchor="middle"
                fontSize={38}
                fontWeight={900}
                fill={ROD}
            >
                {tekst}
            </text>
        </motion.g>
    );
}

/** Sydamen ved symaskinen, med en skjorte. */
function Sydame({ syr }: { syr: boolean }) {
    return (
        <g transform="translate(120, 360)">
            <rect x={0} y={250} width={340} height={22} fill="#8b5e34" />
            <rect x={20} y={272} width={18} height={140} fill="#6b4423" />
            <rect x={300} y={272} width={18} height={140} fill="#6b4423" />
            {/* symaskin */}
            <path d="M 170 250 v -90 h 120 v 30 h -90 v 60 Z" fill="#1f2937" />
            <motion.rect
                x={268}
                y={190}
                width={6}
                height={40}
                fill="#94a3b8"
                initial={false}
                animate={{ y: syr ? [190, 205, 190] : 190 }}
                transition={{ duration: 0.4, repeat: syr ? 1 : 0 }}
            />
            {/* skjorte */}
            <path d="M 210 250 l 20 -36 h 50 l 20 36 h -22 v 0 Z" fill="#60a5fa" />
            {/* figur */}
            <circle cx={90} cy={110} r={34} fill="#e8c39e" stroke="#1e293b" strokeWidth={3} />
            <path d="M 60 96 q 30 -40 62 0" fill="#57534e" />
            <rect x={52} y={146} width={78} height={110} rx={26} fill="#be185d" />
            <rect x={120} y={180} width={80} height={18} rx={9} fill="#be185d" />
            <text x={90} y={470} textAnchor="middle" fontSize={36} fontWeight={900} fill="#be185d">
                Sydamen
            </text>
        </g>
    );
}

/** Kapitaleieren med flosshatt, oppe til høyre. */
function Eier() {
    return (
        <motion.g
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
        >
            <g transform="translate(1490, 190)">
                <rect x={-22} y={-120} width={44} height={44} fill="#0b0b0f" />
                <rect x={-36} y={-80} width={72} height={8} fill="#0b0b0f" />
                <circle cx={0} cy={-46} r={30} fill="#e8c39e" stroke="#1e293b" strokeWidth={3} />
                <rect x={-40} y={-14} width={80} height={110} rx={26} fill="#111827" />
                <text x={-70} y={40} textAnchor="end" fontSize={34} fontWeight={900} fill={GULL}>
                    Kapitaleieren
                </text>
            </g>
            <path d="M 1300 340 Q 1490 340 1490 310" stroke={GULL} strokeWidth={8} fill="none" />
        </motion.g>
    );
}

/** En vekt med et rødt kryss ved siden av: ikke juks med vekta. */
function Vekt({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <line x1={x} y1={y - 50} x2={x} y2={y + 30} stroke="#475569" strokeWidth={6} />
            <line
                x1={x - 60}
                y1={y - 40}
                x2={x + 60}
                y2={y - 40}
                stroke="#475569"
                strokeWidth={6}
            />
            <path
                d={`M ${x - 80} ${y - 10} q 20 20 40 0 Z`}
                fill="#94a3b8"
                stroke="#475569"
                strokeWidth={3}
            />
            <path
                d={`M ${x + 40} ${y - 10} q 20 20 40 0 Z`}
                fill="#94a3b8"
                stroke="#475569"
                strokeWidth={3}
            />
            <line
                x1={x - 60}
                y1={y - 40}
                x2={x - 60}
                y2={y - 10}
                stroke="#475569"
                strokeWidth={3}
            />
            <line
                x1={x + 60}
                y1={y - 40}
                x2={x + 60}
                y2={y - 10}
                stroke="#475569"
                strokeWidth={3}
            />
            <g stroke={ROD} strokeWidth={10} strokeLinecap="round">
                <line x1={x + 110} y1={y - 50} x2={x + 150} y2={y - 10} />
                <line x1={x + 150} y1={y - 50} x2={x + 110} y2={y - 10} />
            </g>
            <text x={x + 180} y={y - 14} fontSize={36} fontWeight={900} fill={ROD}>
                Uten juks med vekta, uten tyveri
            </text>
        </g>
    );
}
