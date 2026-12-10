import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, H, BLEKK, BLAA, GULL, LILLA, ROD } from './felles2d';

/**
 * Fornuft og følelser, og Humes giljotin. «fornuft»: rekkefølgen snus, fornuften svarer på
 * hvordan (huset), følelsene på hvorfor (hjertet), sitatet og moral som følelse. «giljotin»: et
 * ER-kort glir umerkelig over i et BØR-kort, og kniven faller ned på pila mellom dem.
 */

type Modus = 'fornuft' | 'giljotin';

export function HumeErBor({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'fornuft';
    return (
        <div className="absolute inset-0" style={{ background: '#f6f1e7' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'fornuft' ? <Fornuft beat={beat} /> : <Giljotin beat={beat} />}
            </svg>
        </div>
    );
}

function T({
    x,
    y,
    children,
    size = 38,
    farge = BLEKK,
    vekt = 800,
}: {
    x: number;
    y: number;
    children: React.ReactNode;
    size?: number;
    farge?: string;
    vekt?: number;
}) {
    return (
        <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={vekt} fill={farge}>
            {children}
        </text>
    );
}

function Hjerte({
    x,
    y,
    s = 1,
    farge = ROD,
}: {
    x: number;
    y: number;
    s?: number;
    farge?: string;
}) {
    return (
        <path
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M0 30 C -60 -10 -70 -60 -35 -70 C -15 -75 -3 -60 0 -48 C 3 -60 15 -75 35 -70 C 70 -60 60 -10 0 30 Z"
            fill={farge}
        />
    );
}

/** Et hus som tegning: fornuften vet hvordan. */
function Hus({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`} stroke={BLAA} strokeWidth={6} fill="none">
            <rect x={-90} y={-20} width={180} height={120} />
            <path d="M -110 -20 L 0 -110 L 110 -20" />
            <rect x={-25} y={40} width={50} height={60} />
            <rect x={45} y={5} width={30} height={30} />
            <rect x={-75} y={5} width={30} height={30} />
            <line x1={-90} y1={130} x2={90} y2={130} strokeDasharray="10 8" />
        </g>
    );
}

/** To kort som bytter plass: før Hume fornuften øverst, med Hume følelsene. */
function Fornuft({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <T x={800} y={110} size={46}>
                    Hvem bestemmer?
                </T>
                <motion.g
                    initial={{ y: 0 }}
                    animate={{ y: [0, 0, 260] }}
                    transition={{ duration: 3, times: [0, 0.55, 1] }}
                >
                    <rect
                        x={550}
                        y={170}
                        width={500}
                        height={160}
                        rx={30}
                        fill="#ffffff"
                        stroke={BLAA}
                        strokeWidth={7}
                    />
                    <T x={800} y={268} size={52} vekt={900} farge={BLAA}>
                        Fornuften
                    </T>
                </motion.g>
                <motion.g
                    initial={{ y: 0 }}
                    animate={{ y: [0, 0, -260] }}
                    transition={{ duration: 3, times: [0, 0.55, 1] }}
                >
                    <rect
                        x={550}
                        y={430}
                        width={500}
                        height={160}
                        rx={30}
                        fill="#ffffff"
                        stroke={ROD}
                        strokeWidth={7}
                    />
                    <T x={800} y={528} size={52} vekt={900} farge={ROD}>
                        Følelsene
                    </T>
                </motion.g>
                <motion.g
                    initial={{ opacity: 1 }}
                    animate={{ opacity: [1, 1, 0] }}
                    transition={{ duration: 3, times: [0, 0.5, 0.6] }}
                >
                    <T x={800} y={720} size={34} farge="#475569">
                        De fleste før Hume: fornuften bestemmer
                    </T>
                </motion.g>
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0, 1] }}
                    transition={{ duration: 3.2, times: [0, 0.9, 1] }}
                >
                    <T x={800} y={720} size={38} farge={ROD}>
                        Hume: snudd opp ned
                    </T>
                </motion.g>
            </>
        );
    }
    if (beat <= 2) {
        return (
            <>
                <rect
                    x={110}
                    y={140}
                    width={640}
                    height={600}
                    rx={36}
                    fill="#ffffff"
                    stroke={BLAA}
                    strokeWidth={7}
                />
                <T x={430} y={230} size={52} vekt={900} farge={BLAA}>
                    Fornuften
                </T>
                <T x={430} y={290} size={40} farge="#475569">
                    Svarer på: Hvordan?
                </T>
                <Hus x={430} y={480} />
                <T x={430} y={690} size={32} farge="#475569">
                    Slik bygger du et hus
                </T>
                {beat >= 2 && (
                    <motion.g
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <rect
                            x={850}
                            y={140}
                            width={640}
                            height={600}
                            rx={36}
                            fill="#ffffff"
                            stroke={ROD}
                            strokeWidth={7}
                        />
                        <T x={1170} y={230} size={52} vekt={900} farge={ROD}>
                            Følelsene
                        </T>
                        <T x={1170} y={290} size={40} farge="#475569">
                            Svarer på: Hvorfor?
                        </T>
                        <Hjerte x={1170} y={470} s={2.2} />
                        <T x={1170} y={650} size={32} farge="#475569">
                            Hume kalte dem lidenskapene
                        </T>
                        <T x={1170} y={695} size={32} farge="#475569">
                            Bare de kan si hva vi bør gjøre
                        </T>
                    </motion.g>
                )}
                {beat === 1 && (
                    <g>
                        <rect
                            x={850}
                            y={140}
                            width={640}
                            height={600}
                            rx={36}
                            fill="#f1f5f9"
                            stroke="#cbd5e1"
                            strokeWidth={6}
                            strokeDasharray="18 12"
                        />
                        <T x={1170} y={460} size={48} farge="#94a3b8">
                            Hvorfor?
                        </T>
                    </g>
                )}
            </>
        );
    }
    if (beat === 3) {
        return (
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
            >
                <rect
                    x={160}
                    y={160}
                    width={1280}
                    height={520}
                    rx={40}
                    fill="#ffffff"
                    stroke={GULL}
                    strokeWidth={8}
                />
                <text x={240} y={330} fontSize={160} fontWeight={900} fill={GULL} opacity={0.35}>
                    «
                </text>
                <T x={800} y={360} size={52} vekt={900}>
                    Fornuften er, og bør bare være,
                </T>
                <T x={800} y={440} size={52} vekt={900}>
                    lidenskapenes slave.
                </T>
                <T x={800} y={580} size={34} farge="#475569">
                    David Hume, 1739
                </T>
            </motion.g>
        );
    }
    return (
        <>
            <T x={800} y={120} size={46}>
                Hvorfor kaller vi en handling god?
            </T>
            <motion.g
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <rect
                    x={130}
                    y={220}
                    width={620}
                    height={480}
                    rx={36}
                    fill="#ffffff"
                    stroke={ROD}
                    strokeWidth={7}
                />
                <Hjerte x={440} y={400} s={1.8} />
                <T x={440} y={560} size={40} vekt={900} farge={ROD}>
                    Den vekker sympati
                </T>
                <T x={440} y={615} size={40} vekt={900} farge={ROD}>
                    eller behag i oss
                </T>
                <circle cx={680} cy={280} r={36} fill="#16a34a" />
                <T x={680} y={295} size={44} vekt={900} farge="#ffffff">
                    ✓
                </T>
            </motion.g>
            <motion.g
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
            >
                <rect
                    x={850}
                    y={220}
                    width={620}
                    height={480}
                    rx={36}
                    fill="#f8fafc"
                    stroke="#94a3b8"
                    strokeWidth={7}
                />
                <T x={1160} y={420} size={90} vekt={900} farge="#64748b">
                    a + b = c
                </T>
                <T x={1160} y={560} size={40} vekt={900} farge="#475569">
                    Ikke en matematisk
                </T>
                <T x={1160} y={615} size={40} vekt={900} farge="#475569">
                    formel
                </T>
                <circle cx={1400} cy={280} r={36} fill={ROD} />
                <T x={1400} y={295} size={44} vekt={900} farge="#ffffff">
                    ✕
                </T>
            </motion.g>
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
                <T x={800} y={800} size={40} farge={LILLA}>
                    Hume: Moral er følelser, ikke logikk
                </T>
            </motion.g>
        </>
    );
}

const ER_X = 120;
const BOR_X = 960;
const KORT_Y = 330;
const KORT_B = 520;
const KORT_H = 260;

function Kort({
    x,
    tittel,
    linjer,
    farge,
}: {
    x: number;
    tittel: string;
    linjer: string[];
    farge: string;
}) {
    return (
        <g>
            <rect
                x={x}
                y={KORT_Y}
                width={KORT_B}
                height={KORT_H}
                rx={30}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={8}
            />
            <T x={x + KORT_B / 2} y={KORT_Y + 72} size={52} vekt={900} farge={farge}>
                {tittel}
            </T>
            {linjer.map((l, i) => (
                <T key={l} x={x + KORT_B / 2} y={KORT_Y + 140 + i * 46} size={34} vekt={700}>
                    {l}
                </T>
            ))}
        </g>
    );
}

function Giljotin({ beat }: { beat: number }) {
    const kniv = beat >= 4;
    return (
        <>
            <AnimatePresence mode="wait">
                <motion.g
                    key={beat === 0 ? 'a' : beat === 3 ? 'c' : kniv ? 'd' : 'b'}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                >
                    <T x={800} y={120} size={48} vekt={900}>
                        {beat === 0
                            ? 'En feil mange gjør'
                            : beat === 3
                              ? 'Hvordan følger et bør av et er?'
                              : kniv
                                ? 'Humes giljotin'
                                : 'Fra er til bør'}
                    </T>
                </motion.g>
            </AnimatePresence>

            {beat === 0 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <rect
                        x={ER_X}
                        y={KORT_Y}
                        width={KORT_B}
                        height={KORT_H}
                        rx={30}
                        fill="#f1f5f9"
                        stroke="#cbd5e1"
                        strokeWidth={6}
                        strokeDasharray="16 10"
                    />
                    <T x={ER_X + KORT_B / 2} y={KORT_Y + 150} size={64} vekt={900} farge="#94a3b8">
                        ER
                    </T>
                    <rect
                        x={BOR_X}
                        y={KORT_Y}
                        width={KORT_B}
                        height={KORT_H}
                        rx={30}
                        fill="#f1f5f9"
                        stroke="#cbd5e1"
                        strokeWidth={6}
                        strokeDasharray="16 10"
                    />
                    <T x={BOR_X + KORT_B / 2} y={KORT_Y + 150} size={64} vekt={900} farge="#94a3b8">
                        BØR
                    </T>
                    <T x={800} y={720} size={34} farge="#475569">
                        Når folk skriver om rett og galt
                    </T>
                </motion.g>
            )}

            {beat >= 1 && (
                <motion.g
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Kort
                        x={ER_X}
                        tittel="ER"
                        linjer={['Mennesker spiser kjøtt', 'fra naturens side']}
                        farge={BLAA}
                    />
                    <T x={ER_X + KORT_B / 2} y={KORT_Y + KORT_H + 60} size={30} farge="#475569">
                        Slik verden er
                    </T>
                </motion.g>
            )}
            {beat >= 2 && (
                <>
                    <motion.line
                        x1={ER_X + KORT_B + 20}
                        y1={KORT_Y + KORT_H / 2}
                        x2={BOR_X - 30}
                        y2={KORT_Y + KORT_H / 2}
                        stroke={beat >= 3 ? ROD : BLEKK}
                        strokeWidth={10}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1 }}
                    />
                    <path
                        d={`M ${BOR_X - 40} ${KORT_Y + KORT_H / 2 - 22} L ${BOR_X - 6} ${KORT_Y + KORT_H / 2} L ${BOR_X - 40} ${KORT_Y + KORT_H / 2 + 22} Z`}
                        fill={beat >= 3 ? ROD : BLEKK}
                    />
                    <motion.g
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6, duration: 0.5 }}
                    >
                        <Kort
                            x={BOR_X}
                            tittel="BØR"
                            linjer={['Derfor er det riktig', 'å spise kjøtt']}
                            farge={GULL}
                        />
                        <T
                            x={BOR_X + KORT_B / 2}
                            y={KORT_Y + KORT_H + 60}
                            size={30}
                            farge="#475569"
                        >
                            Slik verden bør være
                        </T>
                    </motion.g>
                    {beat === 2 && (
                        <T x={800} y={KORT_Y + KORT_H / 2 - 30} size={30} farge="#475569">
                            umerkelig
                        </T>
                    )}
                </>
            )}
            {beat === 3 && (
                <motion.g
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{ transformOrigin: `800px ${KORT_Y + KORT_H / 2}px` }}
                >
                    <circle
                        cx={800}
                        cy={KORT_Y + KORT_H / 2 - 90}
                        r={52}
                        fill="#ffffff"
                        stroke={ROD}
                        strokeWidth={7}
                    />
                    <T x={800} y={KORT_Y + KORT_H / 2 - 68} size={64} vekt={900} farge={ROD}>
                        ?
                    </T>
                    <T x={800} y={760} size={34} farge={ROD}>
                        Et bør sier noe helt nytt
                    </T>
                </motion.g>
            )}
            {kniv && <Kniv />}
        </>
    );
}

/** Giljotinen: to stolper og en skrå kniv som faller ned og kutter pila. */
function Kniv() {
    const midt = 800;
    const pilY = KORT_Y + KORT_H / 2;
    return (
        <g>
            <rect x={midt - 120} y={170} width={22} height={560} fill="#78350f" />
            <rect x={midt + 98} y={170} width={22} height={560} fill="#78350f" />
            <rect x={midt - 130} y={160} width={260} height={26} fill="#78350f" />
            <motion.g
                initial={{ y: 0 }}
                animate={{ y: pilY - 240 }}
                transition={{ delay: 0.4, duration: 0.45, ease: 'easeIn' }}
            >
                <polygon
                    points={`${midt - 98},190 ${midt + 98},190 ${midt + 98},250 ${midt - 98},290`}
                    fill="#cbd5e1"
                    stroke="#475569"
                    strokeWidth={5}
                />
                <rect x={midt - 98} y={186} width={196} height={18} fill="#475569" />
            </motion.g>
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
                <rect
                    x={midt - 330}
                    y={770}
                    width={660}
                    height={84}
                    rx={22}
                    fill="#ffffff"
                    stroke={ROD}
                    strokeWidth={5}
                />
                <T x={midt} y={825} size={34} farge={ROD}>
                    Kutter mange dårlige argumenter
                </T>
            </motion.g>
        </g>
    );
}
