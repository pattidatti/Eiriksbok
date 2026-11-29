import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE, JA, NEI } from './felles';

/**
 * To eller tre ting side om side.
 *
 * «venn»: kosher og halal som to sirkler som overlapper. Det felles i midten, det som bare
 * gjelder én av dem på hver side.
 * «ku»: grisen og kua. Samme nei, men av motsatt grunn.
 * «stoff»: bahá'í, mormonismen og Jehovas vitner, med de få tingene hver av dem sier nei til.
 */

type Modus = 'venn' | 'ku' | 'stoff';

const B = 1600;
const H = 900;

const TEKST: Record<Modus, string[]> = {
    venn: [
        'Kosher og halal',
        'Felles for begge',
        'Bare i kosher',
        'Bare i noen retninger av islam',
    ],
    ku: [
        'Kua i hinduismen',
        'Kua i hinduismen',
        'Grisen hos jøder og muslimer',
        'Samme nei, motsatt grunn',
    ],
    stoff: [
        "Bahá'í",
        "Bahá'í: faste",
        'Mormonismen: Visdomsordet',
        'Bare mormonismen',
        'Jehovas vitner',
        'Ett eneste stoff',
    ],
};

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    );
}

/** Flere linjer midtstilt rundt (x, y). */
function Linjer({
    x,
    y,
    linjer,
    str = 40,
    farge = '#0f172a',
    vekt = 800,
}: {
    x: number;
    y: number;
    linjer: string[];
    str?: number;
    farge?: string;
    vekt?: number;
}) {
    return (
        <text x={x} y={y} textAnchor="middle" fontSize={str} fontWeight={vekt} fill={farge}>
            {linjer.map((l, i) => (
                <tspan key={i} x={x} dy={i === 0 ? 0 : str * 1.2}>
                    {l}
                </tspan>
            ))}
        </text>
    );
}

/** Rødt kryss ved siden av noe (guiden §3c punkt 35: aldri strek over tekst). */
function Kryss({ x, y, s = 26 }: { x: number; y: number; s?: number }) {
    return (
        <g stroke={NEI} strokeWidth={s / 3} strokeLinecap="round">
            <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
            <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
        </g>
    );
}

/* ------------------------------------ VENN ----------------------------------- */

function Venn({ beat }: { beat: number }) {
    return (
        <g>
            <circle
                cx={620}
                cy={530}
                r={340}
                fill={FARGE.jodisk}
                fillOpacity={0.16}
                stroke={FARGE.jodisk}
                strokeWidth={6}
            />
            <circle
                cx={980}
                cy={530}
                r={340}
                fill={FARGE.islam}
                fillOpacity={0.16}
                stroke={FARGE.islam}
                strokeWidth={6}
            />
            <text
                x={420}
                y={290}
                textAnchor="middle"
                fontSize={56}
                fontWeight={900}
                fill={FARGE.jodisk}
            >
                Kosher
            </text>
            <text
                x={1180}
                y={290}
                textAnchor="middle"
                fontSize={56}
                fontWeight={900}
                fill={FARGE.islam}
            >
                Halal
            </text>
            <Vis nar={beat >= 1}>
                <Linjer x={800} y={470} linjer={['Ikke gris']} str={44} vekt={900} farge={NEI} />
                <Linjer x={800} y={580} linjer={['Ikke blod']} str={44} vekt={900} farge={NEI} />
            </Vis>
            <Vis nar={beat >= 2}>
                <Linjer
                    x={430}
                    y={480}
                    linjer={['Melk og', 'kjøtt', 'skilles']}
                    str={42}
                    farge={FARGE.jodisk}
                    vekt={900}
                />
                <Linjer
                    x={1170}
                    y={480}
                    linjer={['Melk og', 'kjøtt: ingen', 'egen regel']}
                    str={36}
                    farge="#475569"
                />
            </Vis>
            <Vis nar={beat >= 3}>
                <rect x={1010} y={640} width={360} height={170} rx={20} fill="#ffffff" />
                <text
                    x={1190}
                    y={690}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#64748b"
                >
                    I sjiaislam:
                </text>
                <text x={1190} y={738} textAnchor="middle" fontSize={34} fontWeight={900} fill={JA}>
                    reker: lov
                </text>
                <text
                    x={1190}
                    y={786}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={900}
                    fill={NEI}
                >
                    hummer og ål: nei
                </text>
            </Vis>
        </g>
    );
}

/* ------------------------------------ KU OG GRIS ----------------------------------- */

function Dyr({ x, y, farge, ku }: { x: number; y: number; farge: string; ku?: boolean }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            {/* Bein */}
            {[-95, -50, 50, 95].map((dx) => (
                <rect
                    key={dx}
                    x={dx - 12}
                    y={30}
                    width={24}
                    height={ku ? 95 : 60}
                    rx={8}
                    fill={farge}
                />
            ))}
            <ellipse cx={0} cy={0} rx={140} ry={ku ? 72 : 80} fill={farge} />
            {ku && (
                <>
                    <ellipse cx={-30} cy={-10} rx={36} ry={28} fill="#ffffff" opacity={0.85} />
                    <ellipse cx={60} cy={20} rx={26} ry={20} fill="#ffffff" opacity={0.85} />
                </>
            )}
            {/* Hode */}
            <ellipse
                cx={ku ? 165 : 150}
                cy={ku ? -50 : -10}
                rx={ku ? 50 : 56}
                ry={ku ? 42 : 50}
                fill={farge}
            />
            {ku ? (
                <>
                    <path
                        d="M 150 -88 Q 140 -120 120 -118"
                        stroke="#f5f5f4"
                        strokeWidth={10}
                        fill="none"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 185 -88 Q 200 -120 220 -118"
                        stroke="#f5f5f4"
                        strokeWidth={10}
                        fill="none"
                        strokeLinecap="round"
                    />
                    <ellipse cx={190} cy={-35} rx={26} ry={20} fill="#fbcfe8" />
                    <circle cx={160} cy={-58} r={6} fill="#1f2937" />
                </>
            ) : (
                <>
                    <ellipse cx={200} cy={-5} rx={22} ry={26} fill="#f9a8d4" />
                    <circle cx={194} cy={-10} r={4} fill="#9d174d" />
                    <circle cx={204} cy={2} r={4} fill="#9d174d" />
                    <circle cx={150} cy={-28} r={6} fill="#1f2937" />
                    <path d="M 120 -55 L 135 -80 L 150 -52 Z" fill={farge} />
                    <path
                        d="M -140 -10 q -30 -20 -20 10 q 10 20 -15 15"
                        stroke={farge}
                        strokeWidth={7}
                        fill="none"
                    />
                </>
            )}
        </g>
    );
}

function Ku({ beat }: { beat: number }) {
    const begge = beat >= 3;
    return (
        <g>
            {/* Venstre: grisen */}
            <Vis nar={beat >= 2}>
                <rect x={90} y={180} width={680} height={640} rx={30} fill="#ffffff" />
                <Dyr x={400} y={420} farge="#f4a3a3" />
                <Linjer
                    x={430}
                    y={640}
                    linjer={['Jøder og muslimer: holdes', 'unna, regnes som skitten']}
                    str={40}
                    farge="#7c2d12"
                    vekt={900}
                />
                {begge && (
                    <g>
                        <Kryss x={700} y={250} />
                    </g>
                )}
            </Vis>
            {/* Høyre: kua */}
            <rect
                x={830}
                y={180}
                width={680}
                height={640}
                rx={30}
                fill="#ffffff"
                stroke={begge ? '#f59e0b' : 'none'}
                strokeWidth={8}
            />
            <Dyr x={1130} y={420} farge="#a8a29e" ku />
            <Vis nar={beat === 0}>
                <Linjer
                    x={1170}
                    y={640}
                    linjer={['Mange hinduer: kua som en mor', 'melka følger mennesket hele livet']}
                    str={34}
                    farge={FARGE.hindu}
                    vekt={800}
                />
            </Vis>
            <Vis nar={beat === 1 || beat === 2}>
                <Linjer
                    x={1170}
                    y={640}
                    linjer={['Hinduer som spiser kjøtt:', 'som regel ikke oksekjøtt']}
                    str={36}
                    farge={FARGE.hindu}
                    vekt={900}
                />
            </Vis>
            <Vis nar={begge}>
                <Linjer
                    x={1170}
                    y={640}
                    linjer={['Holdes unna fordi den regnes', 'som noe av det fineste']}
                    str={38}
                    farge="#b45309"
                    vekt={900}
                />
                <Kryss x={1440} y={250} />
            </Vis>
        </g>
    );
}

/* ------------------------------------ STOFF ----------------------------------- */

function Glass({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M -30 -50 L 30 -50 L 20 0 Q 0 18 -20 0 Z" fill="#9f1239" />
            <rect x={-4} y={8} width={8} height={36} fill="#94a3b8" />
            <rect x={-22} y={42} width={44} height={8} rx={4} fill="#94a3b8" />
        </g>
    );
}
function Pille({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(-30)`}>
            <rect
                x={-40}
                y={-16}
                width={80}
                height={32}
                rx={16}
                fill="#e2e8f0"
                stroke="#64748b"
                strokeWidth={3}
            />
            <rect x={0} y={-16} width={40} height={32} rx={16} fill="#a855f7" />
        </g>
    );
}
function Sigarett({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect
                x={-50}
                y={-9}
                width={78}
                height={18}
                fill="#f8fafc"
                stroke="#94a3b8"
                strokeWidth={2}
            />
            <rect x={28} y={-9} width={22} height={18} fill="#d97706" />
        </g>
    );
}
function Kopp({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -32 -28 L 32 -28 L 26 24 Q 0 34 -26 24 Z"
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth={3}
            />
            <ellipse cx={0} cy={-26} rx={30} ry={7} fill={farge} />
            <path
                d="M 30 -14 q 22 2 18 18 q -4 12 -22 10"
                stroke="#94a3b8"
                strokeWidth={5}
                fill="none"
            />
        </g>
    );
}
function Drape({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <path
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M 0 -48 C 18 -20 34 0 34 18 A 34 34 0 0 1 -34 18 C -34 0 -18 -20 0 -48 Z"
            fill="#b91c1c"
        />
    );
}
function Blodpose({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-30} y={-44} width={60} height={80} rx={14} fill="#b91c1c" />
            <rect x={-18} y={-30} width={36} height={8} rx={4} fill="#fecaca" />
            <path d="M 0 36 L 0 60 Q 0 72 14 72" stroke="#b91c1c" strokeWidth={6} fill="none" />
        </g>
    );
}

/** Et ikon med en liten merkelapp under og et rødt kryss oppe til høyre. */
function Nei({
    x,
    y,
    etikett,
    children,
    stor,
}: {
    x: number;
    y: number;
    etikett: string;
    children: ReactNode;
    stor?: boolean;
}) {
    return (
        <g>
            <g
                transform={
                    stor ? `translate(${x} ${y}) scale(1.35) translate(${-x} ${-y})` : undefined
                }
            >
                {children}
            </g>
            <Kryss x={x + 52} y={y - 46} s={14} />
            <text
                x={x}
                y={y + 92}
                textAnchor="middle"
                fontSize={30}
                fontWeight={800}
                fill="#334155"
            >
                {etikett}
            </text>
        </g>
    );
}

function Stoff({ beat }: { beat: number }) {
    const fokusJv = beat >= 5;
    const dimB = fokusJv ? 0.35 : 1;
    return (
        <g>
            {/* Bahá'í */}
            <g opacity={beat >= 0 ? dimB : 0}>
                <rect x={60} y={180} width={470} height={660} rx={28} fill="#ffffff" />
                <rect x={60} y={180} width={470} height={18} rx={9} fill={FARGE.bahai} />
                <text
                    x={295}
                    y={260}
                    textAnchor="middle"
                    fontSize={46}
                    fontWeight={900}
                    fill={FARGE.bahai}
                >
                    Bahá&apos;í
                </text>
                <Nei x={200} y={380} etikett="alkohol">
                    <Glass x={200} y={380} />
                </Nei>
                <Nei x={390} y={380} etikett="narkotika">
                    <Pille x={390} y={380} />
                </Nei>
                <Vis nar={beat >= 1}>
                    {/* Sol opp, sol ned */}
                    <line x1={110} y1={640} x2={480} y2={640} stroke="#cbd5e1" strokeWidth={6} />
                    <circle cx={140} cy={640} r={26} fill="#f59e0b" />
                    <circle cx={450} cy={640} r={26} fill="#f97316" />
                    <rect
                        x={140}
                        y={630}
                        width={310}
                        height={20}
                        rx={10}
                        fill={FARGE.bahai}
                        opacity={0.7}
                    />
                    <text
                        x={295}
                        y={600}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={800}
                        fill="#334155"
                    >
                        faste: sol opp til sol ned
                    </text>
                    <text
                        x={295}
                        y={710}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={800}
                        fill="#334155"
                    >
                        alle over 15 år
                    </text>
                    <text
                        x={295}
                        y={760}
                        textAnchor="middle"
                        fontSize={26}
                        fontWeight={700}
                        fill="#64748b"
                    >
                        reisende, syke og gravide
                    </text>
                    <text
                        x={295}
                        y={794}
                        textAnchor="middle"
                        fontSize={26}
                        fontWeight={700}
                        fill="#64748b"
                    >
                        slipper
                    </text>
                </Vis>
            </g>
            {/* Mormonismen */}
            <Vis nar={beat >= 2}>
                <g opacity={dimB}>
                    <rect x={565} y={180} width={470} height={660} rx={28} fill="#ffffff" />
                    <rect x={565} y={180} width={470} height={18} rx={9} fill={FARGE.mormon} />
                    <text
                        x={800}
                        y={260}
                        textAnchor="middle"
                        fontSize={46}
                        fontWeight={900}
                        fill={FARGE.mormon}
                    >
                        Mormonismen
                    </text>
                    <text
                        x={800}
                        y={310}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={700}
                        fill="#64748b"
                    >
                        Visdomsordet
                    </text>
                    <g opacity={beat === 3 ? 0.35 : 1}>
                        <Nei x={700} y={420} etikett="alkohol">
                            <Glass x={700} y={420} />
                        </Nei>
                        <Nei x={900} y={420} etikett="tobakk">
                            <Sigarett x={900} y={420} />
                        </Nei>
                        <Nei x={900} y={640} etikett="te">
                            <Kopp x={900} y={640} farge="#a16207" />
                        </Nei>
                    </g>
                    <Nei x={700} y={640} etikett="kaffe" stor={beat === 3}>
                        <Kopp x={700} y={640} farge="#422006" />
                    </Nei>
                </g>
            </Vis>
            {/* Jehovas vitner */}
            <Vis nar={beat >= 4}>
                <rect
                    x={1070}
                    y={180}
                    width={470}
                    height={660}
                    rx={28}
                    fill="#ffffff"
                    stroke={fokusJv ? FARGE.jehova : 'none'}
                    strokeWidth={8}
                />
                <rect x={1070} y={180} width={470} height={18} rx={9} fill={FARGE.jehova} />
                <text
                    x={1305}
                    y={260}
                    textAnchor="middle"
                    fontSize={46}
                    fontWeight={900}
                    fill={FARGE.jehova}
                >
                    Jehovas vitner
                </text>
                <Nei x={1200} y={430} etikett="som mat">
                    <ellipse cx={1200} cy={460} rx={70} ry={18} fill="#e2e8f0" />
                    <Drape x={1200} y={430} s={0.9} />
                </Nei>
                <Nei x={1410} y={430} etikett="blodoverføring">
                    <Blodpose x={1410} y={420} />
                </Nei>
                <Vis nar={fokusJv}>
                    <Drape x={1305} y={680} s={1.6} />
                    <text
                        x={1305}
                        y={800}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill="#b91c1c"
                    >
                        blod
                    </text>
                </Vis>
            </Vis>
        </g>
    );
}

export function MatSammenlign({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'venn';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#eef2f6' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'venn' && <Venn beat={beat} />}
                {modus === 'ku' && <Ku beat={beat} />}
                {modus === 'stoff' && <Stoff beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
