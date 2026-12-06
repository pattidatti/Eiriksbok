import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Historien om Jesus som en linje, med de tre store høytidene som stasjoner. Mellom jul og
 * påske er linja brutt, for artikkelen sier ikke hvor lang tid som går. Mellom påske og
 * pinse står de femti dagene artikkelen gir.
 */

const B = 1600;
const H = 900;
const LINJE_Y = 560;

const JUL_X = 260;
const FREDAG_X = 680;
const PASKE_X = 1000;
const PINSE_X = 1385;

function Vis({ nar, children }: { nar: boolean; children: React.ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    );
}

function Etikett({
    x,
    y,
    tekst,
    farge = '#0f172a',
    storrelse = 44,
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    storrelse?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={storrelse}
            fontWeight={900}
            fill={farge}
            stroke="#fffaf0"
            strokeWidth={8}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

/** Stjerne og krybbe: jul. */
function Krybbe({ x }: { x: number }) {
    return (
        <g transform={`translate(${x} ${LINJE_Y - 60})`}>
            <path
                d="M0 -250 L14 -214 L52 -214 L22 -190 L34 -152 L0 -176 L-34 -152 L-22 -190 L-52 -214 L-14 -214 Z"
                fill={FARGE.gull}
            />
            <path d="M-90 -20 L90 -20 L64 30 L-64 30 Z" fill="#92400e" />
            <path d="M-80 -20 Q0 -70 80 -20 Z" fill="#facc15" />
            <path d="M-60 30 L-80 50 M60 30 L80 50" stroke="#78350f" strokeWidth={10} />
        </g>
    );
}

/** Et enkelt kors: langfredag. */
function Kors({ x }: { x: number }) {
    return (
        <g transform={`translate(${x} ${LINJE_Y - 40})`}>
            <rect x={-10} y={-190} width={20} height={190} fill="#475569" />
            <rect x={-56} y={-150} width={112} height={20} fill="#475569" />
        </g>
    );
}

/** Sol som står opp: første påskedag. */
function Soloppgang({ x }: { x: number }) {
    return (
        <g transform={`translate(${x} ${LINJE_Y - 40})`}>
            {[-60, -30, 0, 30, 60].map((g) => (
                <line
                    key={g}
                    x1={Math.sin((g * Math.PI) / 180) * 90}
                    y1={-Math.cos((g * Math.PI) / 180) * 90}
                    x2={Math.sin((g * Math.PI) / 180) * 140}
                    y2={-Math.cos((g * Math.PI) / 180) * 140}
                    stroke={FARGE.gull}
                    strokeWidth={12}
                    strokeLinecap="round"
                />
            ))}
            <path d="M-75 0 A75 75 0 0 1 75 0 Z" fill={FARGE.gull} />
        </g>
    );
}

/** Flammer og snakkebobler: pinse. */
function Pinse({ x, beat }: { x: number; beat: number }) {
    const bobler = [
        { dx: -170, dy: -290, farge: '#2563eb' },
        { dx: 40, dy: -310, farge: '#059669' },
        { dx: 130, dy: -230, farge: '#d97706' },
        { dx: -230, dy: -170, farge: '#7c3aed' },
    ];
    return (
        <g transform={`translate(${x} ${LINJE_Y - 40})`}>
            {[-50, 0, 50].map((dx) => (
                <path
                    key={dx}
                    d={`M${dx} -10 C${dx - 34} -60 ${dx - 10} -100 ${dx} -150 C${dx + 10} -100 ${dx + 34} -60 ${dx} -10 Z`}
                    fill="#f97316"
                />
            ))}
            {beat >= 4 &&
                bobler.map((b, i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.35 }}
                    >
                        <rect
                            x={b.dx - 50}
                            y={b.dy - 34}
                            width={100}
                            height={64}
                            rx={22}
                            fill={b.farge}
                        />
                        <path
                            d={`M${b.dx - 10} ${b.dy + 28} L${b.dx} ${b.dy + 50} L${b.dx + 12} ${b.dy + 28} Z`}
                            fill={b.farge}
                        />
                        {[-22, 0, 22].map((p) => (
                            <circle key={p} cx={b.dx + p} cy={b.dy - 2} r={7} fill="#ffffff" />
                        ))}
                    </motion.g>
                ))}
        </g>
    );
}

export function FridagerFortelling({ beat }: VisualProps) {
    const overskrift = ['Historien om Jesus', 'Jul', 'Påske', 'Pinse', 'Budskapet spres'][
        Math.min(beat, 4)
    ];
    const aktiv = (n: number) => (beat >= n ? 1 : 0.28);
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#fffaf0' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {/* Linja, brutt mellom jul og påske. */}
                <motion.path
                    d={`M120 ${LINJE_Y} L470 ${LINJE_Y} L490 ${LINJE_Y - 22} L510 ${LINJE_Y + 22} L530 ${LINJE_Y}`}
                    stroke="#334155"
                    strokeWidth={10}
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1 }}
                />
                <motion.path
                    d={`M530 ${LINJE_Y} L1500 ${LINJE_Y}`}
                    stroke="#334155"
                    strokeWidth={10}
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, delay: 0.8 }}
                />
                {[JUL_X, FREDAG_X, PASKE_X, PINSE_X].map((x, i) => (
                    <circle
                        key={x}
                        cx={x}
                        cy={LINJE_Y}
                        r={20}
                        fill={i === 0 ? FARGE.gull : i === 3 ? '#f97316' : FARGE.kristen}
                        opacity={aktiv(i === 0 ? 1 : i === 3 ? 3 : 2)}
                    />
                ))}
                <g opacity={aktiv(1)}>
                    <Etikett x={JUL_X} y={LINJE_Y + 80} tekst="Jul" storrelse={56} />
                </g>
                <g opacity={aktiv(2)}>
                    <Etikett
                        x={(FREDAG_X + PASKE_X) / 2}
                        y={LINJE_Y + 80}
                        tekst="Påske"
                        storrelse={56}
                    />
                </g>
                <g opacity={aktiv(3)}>
                    <Etikett x={PINSE_X} y={LINJE_Y + 80} tekst="Pinse" storrelse={56} />
                </g>

                <Vis nar={beat >= 1}>
                    <Krybbe x={JUL_X} />
                    <Etikett
                        x={JUL_X}
                        y={LINJE_Y + 140}
                        tekst="Jesus blir født"
                        farge="#92400e"
                        storrelse={38}
                    />
                </Vis>
                <Vis nar={beat >= 2}>
                    <Kors x={FREDAG_X} />
                    <Soloppgang x={PASKE_X} />
                    <Etikett
                        x={FREDAG_X}
                        y={LINJE_Y + 140}
                        tekst="Langfredag:"
                        farge="#475569"
                        storrelse={34}
                    />
                    <Etikett
                        x={FREDAG_X}
                        y={LINJE_Y + 182}
                        tekst="han døde"
                        farge="#475569"
                        storrelse={34}
                    />
                    <Etikett
                        x={PASKE_X}
                        y={LINJE_Y + 140}
                        tekst="1. påskedag:"
                        farge="#b45309"
                        storrelse={34}
                    />
                    <Etikett
                        x={PASKE_X}
                        y={LINJE_Y + 182}
                        tekst="sto opp igjen"
                        farge="#b45309"
                        storrelse={34}
                    />
                </Vis>
                <Vis nar={beat >= 3}>
                    <motion.path
                        d={`M${PASKE_X} ${LINJE_Y + 230} L${PASKE_X} ${LINJE_Y + 260} L${PINSE_X} ${LINJE_Y + 260} L${PINSE_X} ${LINJE_Y + 230}`}
                        stroke="#ea580c"
                        strokeWidth={8}
                        fill="none"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.4 }}
                    />
                    <Etikett
                        x={(PASKE_X + PINSE_X) / 2}
                        y={LINJE_Y + 316}
                        tekst="50 dager"
                        farge="#ea580c"
                        storrelse={46}
                    />
                    <Pinse x={PINSE_X} beat={beat} />
                    <Etikett
                        x={PINSE_X}
                        y={LINJE_Y + 140}
                        tekst="Den hellige ånd"
                        farge="#c2410c"
                        storrelse={34}
                    />
                    <Etikett
                        x={PINSE_X}
                        y={LINJE_Y + 182}
                        tekst="kom til apostlene"
                        farge="#c2410c"
                        storrelse={34}
                    />
                </Vis>
            </svg>
            <AnimatePresence>
                {beat >= 4 && (
                    <div className="absolute inset-x-0 flex justify-center" style={{ top: '18%' }}>
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-2xl bg-white shadow-xl px-6 py-3 font-display font-black text-3xl text-slate-800"
                            style={{ marginLeft: '-12%' }}
                        >
                            De snakker andre språk
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            <Brikke tekst={overskrift} nokkel={`fortelling-${beat}`} />
        </div>
    );
}
