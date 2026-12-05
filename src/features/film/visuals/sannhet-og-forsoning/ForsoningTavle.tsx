import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Kort, Person, Tittel } from './felles2d';

/**
 * 2D-tavla i filmen om Sannhets- og forsoningskommisjonen.
 *
 * «tidslinje»: fornorskingen fra 1850-årene til 1960-årene, med 1898, 1901 og 1959.
 * «fortellinger»: 760 fortellinger blir til rapporten 1. juni 2023.
 * «generasjoner»: et språk går fra foreldre til barn, og stopper når én generasjon slutter.
 * «elever»: elever med samisk i skolen (SSB), og valgmanntallet til Sametinget.
 */

type Modus = 'tidslinje' | 'fortellinger' | 'generasjoner' | 'elever';

const BAKGRUNN = '#f3efe6';
const ROD = '#b91c1c';
const BLA = '#1d4ed8';
const GRONN = '#0f766e';
const GRAA = '#475569';
const BRUN = '#78350f';

export function ForsoningTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'tidslinje';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: BAKGRUNN }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'tidslinje' && <Tidslinje beat={beat} />}
                {modus === 'fortellinger' && <Fortellinger beat={beat} />}
                {modus === 'generasjoner' && <Generasjoner beat={beat} />}
                {modus === 'elever' && <Elever beat={beat} />}
            </svg>
        </div>
    );
}

/** Viser innholdet fra en beat, med en myk inntoning. Skjult innhold rendres ikke. */
function Vis({
    nar,
    children,
    delay = 0.3,
}: {
    nar: boolean;
    children: ReactNode;
    delay?: number;
}) {
    if (!nar) return null;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay }}
        >
            {children}
        </motion.g>
    );
}

function velg(titler: string[], beat: number) {
    return titler[Math.min(beat, titler.length - 1)];
}

/* ------------------------------- Tidslinje ------------------------------- */

const AAR0 = 1840;
const AAR1 = 1975;
const X0 = 120;
const X1 = 1480;
const AKSE_Y = 470;
const xFor = (aar: number) => X0 + ((aar - AAR0) / (AAR1 - AAR0)) * (X1 - X0);

function Tidslinje({ beat }: { beat: number }) {
    const fra = xFor(1850);
    const til = xFor(1965);
    return (
        <>
            {/* Aksen */}
            <line x1={X0} y1={AKSE_Y} x2={X1} y2={AKSE_Y} stroke={GRAA} strokeWidth={4} />
            {[1850, 1900, 1950].map((a) => (
                <g key={a}>
                    <line
                        x1={xFor(a)}
                        y1={AKSE_Y - 12}
                        x2={xFor(a)}
                        y2={AKSE_Y + 12}
                        stroke={GRAA}
                        strokeWidth={4}
                    />
                    <text
                        x={xFor(a)}
                        y={AKSE_Y + 56}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={700}
                        fill={GRAA}
                    >
                        {a}
                    </text>
                </g>
            ))}
            {/* Perioden: fra 1850-årene til 1960-årene, uskarpe ender fordi artikkelen gir tiår */}
            <defs>
                <linearGradient id="forsoning-periode" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor={ROD} stopOpacity={0.15} />
                    <stop offset="0.06" stopColor={ROD} stopOpacity={0.85} />
                    <stop offset="0.94" stopColor={ROD} stopOpacity={0.85} />
                    <stop offset="1" stopColor={ROD} stopOpacity={0.15} />
                </linearGradient>
            </defs>
            <motion.rect
                x={fra}
                y={AKSE_Y - 26}
                height={52}
                rx={10}
                fill="url(#forsoning-periode)"
                initial={{ width: 0 }}
                animate={{ width: til - fra }}
                transition={{ duration: 2.2, ease: 'easeInOut' }}
            />
            <Vis nar={beat === 0} delay={1.6}>
                <Kort
                    x={fra}
                    y={250}
                    linjer={['Fornorskingen:', '1850-årene til 1960-årene']}
                    farge={ROD}
                    fs={38}
                />
            </Vis>
            <Vis nar={beat >= 1}>
                <Pinne aar={1898} farge={BLA} opp />
            </Vis>
            <Vis nar={beat >= 1 && beat < 3}>
                <Kort
                    x={xFor(1898) - 520}
                    y={200}
                    linjer={['1898: norsk skal', 'være skolespråket']}
                    farge={BLA}
                    fs={36}
                />
            </Vis>
            <Vis nar={beat >= 1} delay={1.2}>
                <Pinne aar={1901} farge={BRUN} />
            </Vis>
            <Vis nar={beat >= 1 && beat < 3} delay={1.2}>
                <Kort
                    x={xFor(1901) - 120}
                    y={590}
                    linjer={['1901: staten bygger', 'internatskoler i Finnmark']}
                    farge={BRUN}
                    fs={36}
                />
            </Vis>
            <Vis nar={beat >= 2}>
                <Pinne aar={1959} farge={GRONN} opp />
                <Kort
                    x={xFor(1959) - 420}
                    y={200}
                    linjer={['1959: ny skolelov.', 'Samisk kan igjen', 'brukes i skolen']}
                    farge={GRONN}
                    fs={36}
                />
            </Vis>
            <Vis nar={beat >= 3}>
                <Familie x={260} y={800} />
            </Vis>
            <Tittel
                tekst={velg(
                    [
                        'Fornorskingen',
                        'Skolen blir verktøyet',
                        'Først i 1959',
                        'Men skaden var skjedd',
                    ],
                    beat
                )}
            />
        </>
    );
}

function Pinne({ aar, farge, opp = false }: { aar: number; farge: string; opp?: boolean }) {
    const x = xFor(aar);
    return (
        <g>
            <line
                x1={x}
                y1={opp ? AKSE_Y - 26 : AKSE_Y + 26}
                x2={x}
                y2={opp ? 340 : 590}
                stroke={farge}
                strokeWidth={5}
            />
            <circle cx={x} cy={AKSE_Y} r={16} fill={farge} stroke="#ffffff" strokeWidth={5} />
        </g>
    );
}

/** En liten familie med en grå, tom snakkeboble: språket ble ikke gitt videre. */
function Familie({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <Person x={x - 50} y={y} farge="#64748b" skala={0.55} />
            <Person x={x + 20} y={y} farge="#94a3b8" skala={0.4} />
            <path
                d={`M ${x + 70} ${y - 150} h 150 a 16 16 0 0 1 16 16 v 46 a 16 16 0 0 1 -16 16 h -110 l -24 22 v -22 h -16 a 16 16 0 0 1 -16 -16 v -46 a 16 16 0 0 1 16 -16 z`}
                fill="#e2e8f0"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <text
                x={x + 160}
                y={y - 112}
                textAnchor="middle"
                fontSize={34}
                fontWeight={800}
                fill="#94a3b8"
            >
                ...
            </text>
            <text x={x + 270} y={y - 70} fontSize={36} fontWeight={800} fill={GRAA}>
                i mange familier
            </text>
        </g>
    );
}

/* ------------------------------ Fortellinger ----------------------------- */

const RUTE_KOL = 38;
const RUTE_RAD = 20; // 38 x 20 = 760 fortellinger
const RUTE = 22;
const RUTE_X = 800 - (RUTE_KOL * RUTE) / 2;
const RUTE_Y = 250;
const RUTER = Array.from({ length: RUTE_KOL * RUTE_RAD }, (_, i) => ({
    x: RUTE_X + (i % RUTE_KOL) * RUTE,
    y: RUTE_Y + Math.floor(i / RUTE_KOL) * RUTE,
    i,
}));

function Fortellinger({ beat }: { beat: number }) {
    return (
        <>
            <Vis nar={beat === 0}>
                <Dokumenter x={330} y={330} />
                <text
                    x={420}
                    y={720}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill={BRUN}
                >
                    Gamle dokumenter
                </text>
            </Vis>
            <Vis nar={beat === 0} delay={1.2}>
                <text
                    x={800}
                    y={520}
                    textAnchor="middle"
                    fontSize={80}
                    fontWeight={900}
                    fill={GRAA}
                >
                    +
                </text>
                <Person x={1080} y={640} farge={ROD} skala={0.9} />
                <Person x={1200} y={660} farge={BLA} skala={0.8} />
                <Person x={1310} y={650} farge={GRONN} skala={0.85} />
                <text
                    x={1200}
                    y={720}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill={ROD}
                >
                    Dem det gjaldt
                </text>
            </Vis>
            <Vis nar={beat === 1}>
                <Ikonkort x={180} tittel="Møter" farge={ROD}>
                    <Person x={-60} y={70} farge={ROD} skala={0.45} />
                    <Person x={0} y={60} farge={BLA} skala={0.45} />
                    <Person x={60} y={70} farge={GRONN} skala={0.45} />
                </Ikonkort>
            </Vis>
            <Vis nar={beat === 1} delay={0.9}>
                <Ikonkort x={640} tittel="Intervjuer" farge={BLA}>
                    <Person x={-50} y={70} farge={BLA} skala={0.5} />
                    <Person x={60} y={70} farge={GRAA} skala={0.5} />
                    <rect x={2} y={-40} width={10} height={60} rx={4} fill="#1f2937" />
                    <circle cx={7} cy={-48} r={14} fill="#1f2937" />
                </Ikonkort>
            </Vis>
            <Vis nar={beat === 1} delay={1.5}>
                <Ikonkort x={1100} tittel="Skriftlige historier" farge={GRONN} bred>
                    <rect
                        x={-90}
                        y={-70}
                        width={180}
                        height={120}
                        rx={8}
                        fill="#ffffff"
                        stroke={GRONN}
                        strokeWidth={6}
                    />
                    <path d="M -90 -70 L 0 0 L 90 -70" fill="none" stroke={GRONN} strokeWidth={6} />
                </Ikonkort>
            </Vis>
            {beat >= 2 && beat <= 3 && (
                <g>
                    {RUTER.map((r) => (
                        <motion.rect
                            key={r.i}
                            x={r.x}
                            y={r.y}
                            width={RUTE - 5}
                            height={RUTE - 5}
                            rx={3}
                            fill={beat === 3 ? '#e7dcc6' : '#d6c4a0'}
                            stroke={BRUN}
                            strokeWidth={1}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{
                                duration: 0.2,
                                delay: beat === 2 ? 0.2 + (r.i / 760) * 2.4 : 0,
                            }}
                        />
                    ))}
                </g>
            )}
            <Vis nar={beat === 2} delay={2.7}>
                <text
                    x={800}
                    y={780}
                    textAnchor="middle"
                    fontSize={64}
                    fontWeight={900}
                    fill={BRUN}
                >
                    760 personlige fortellinger
                </text>
            </Vis>
            <Vis nar={beat === 3}>
                <Kort x={170} y={330} linjer={['skam']} farge={ROD} fs={56} />
            </Vis>
            <Vis nar={beat === 3} delay={1}>
                <Kort x={1150} y={330} linjer={['savn']} farge={BLA} fs={56} />
            </Vis>
            <Vis nar={beat === 3} delay={1.8}>
                <Kort
                    x={800}
                    y={520}
                    linjer={['språk de aldri fikk lære']}
                    farge={GRONN}
                    fs={52}
                    midt
                />
            </Vis>
            <Vis nar={beat >= 4}>
                <Rapport x={460} y={220} />
            </Vis>
            <Vis nar={beat === 4} delay={1}>
                <path
                    d="M 760 470 L 940 470"
                    stroke={GRAA}
                    strokeWidth={8}
                    markerEnd="url(#forsoning-pil)"
                />
                <Kort
                    x={980}
                    y={380}
                    linjer={['Til stortingspresident', 'Masud Gharahkhani']}
                    farge={GRAA}
                    fs={38}
                />
            </Vis>
            <Vis nar={beat >= 5}>
                <Kort
                    x={820}
                    y={300}
                    linjer={[
                        'Høybråten: politikken',
                        '«i stor grad nådde sine',
                        'mål i form av et tap av',
                        'både språk og kultur»',
                    ]}
                    farge={ROD}
                    fs={38}
                />
            </Vis>
            <defs>
                <marker
                    id="forsoning-pil"
                    markerWidth={6}
                    markerHeight={6}
                    refX={3}
                    refY={3}
                    orient="auto"
                >
                    <path d="M 0 0 L 6 3 L 0 6 Z" fill={GRAA} />
                </marker>
            </defs>
            <Tittel
                tekst={velg(
                    [
                        'Ikke bare dokumenter',
                        'Kommisjonen lyttet',
                        '760 fortellinger',
                        'Hva de fortalte om',
                        '1. juni 2023: rapporten',
                        'Konklusjonen',
                    ],
                    beat
                )}
            />
        </>
    );
}

function Dokumenter({ x, y }: { x: number; y: number }) {
    return (
        <g>
            {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect
                    key={i}
                    x={x + (i % 2) * 14}
                    y={y + 300 - i * 46}
                    width={190}
                    height={40}
                    rx={4}
                    fill={i % 2 ? '#e7d9b8' : '#dccaa1'}
                    stroke={BRUN}
                    strokeWidth={3}
                    transform={`rotate(${(i % 3) - 1} ${x + 95} ${y + 320 - i * 46})`}
                />
            ))}
        </g>
    );
}

function Ikonkort({
    x,
    tittel,
    farge,
    bred = false,
    children,
}: {
    x: number;
    tittel: string;
    farge: string;
    bred?: boolean;
    children: ReactNode;
}) {
    const b = bred ? 400 : 320;
    return (
        <g>
            <rect
                x={x}
                y={260}
                width={b}
                height={420}
                rx={26}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={6}
            />
            <g transform={`translate(${x + b / 2} 450)`}>{children}</g>
            <text
                x={x + b / 2}
                y={630}
                textAnchor="middle"
                fontSize={40}
                fontWeight={800}
                fill="#0f172a"
            >
                {tittel}
            </text>
        </g>
    );
}

function Rapport({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x + 14} y={y + 14} width={300} height={420} rx={14} fill="#c9b48a" />
            <rect
                x={x}
                y={y}
                width={300}
                height={420}
                rx={14}
                fill="#ffffff"
                stroke={BRUN}
                strokeWidth={6}
            />
            <rect x={x} y={y} width={300} height={90} rx={14} fill={ROD} />
            <text
                x={x + 150}
                y={y + 60}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill="#ffffff"
            >
                Rapport
            </text>
            {[0, 1, 2, 3, 4].map((i) => (
                <rect
                    key={i}
                    x={x + 40}
                    y={y + 140 + i * 40}
                    width={i === 4 ? 140 : 220}
                    height={12}
                    rx={6}
                    fill="#cbd5e1"
                />
            ))}
            <text
                x={x + 150}
                y={y + 380}
                textAnchor="middle"
                fontSize={34}
                fontWeight={800}
                fill="#0f172a"
            >
                1. juni 2023
            </text>
        </g>
    );
}

/* ------------------------------ Generasjoner ----------------------------- */

const GEN = [
    { x: 320, navn: 'Besteforeldre', farge: '#64748b', skala: 1 },
    { x: 800, navn: 'Foreldre', farge: '#0e7490', skala: 0.95 },
    { x: 1280, navn: 'Barn', farge: '#a16207', skala: 0.75 },
];

function Generasjoner({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <Vis nar>
                    <Kort
                        x={800}
                        y={250}
                        linjer={['Statens plan: ta bort språkene']}
                        farge={ROD}
                        fs={50}
                        midt
                    />
                </Vis>
                <Vis nar delay={1.2}>
                    <Kort
                        x={800}
                        y={480}
                        linjer={['Mange steder lyktes planen']}
                        farge={GRAA}
                        fs={50}
                        midt
                    />
                </Vis>
                <Tittel tekst="Staten fikk det den ville" />
            </>
        );
    }
    const brudd = beat >= 2;
    return (
        <>
            {GEN.map((g) => (
                <g key={g.navn}>
                    <Person x={g.x} y={760} farge={g.farge} skala={g.skala} />
                    <text
                        x={g.x}
                        y={830}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill="#0f172a"
                    >
                        {g.navn}
                    </text>
                </g>
            ))}
            {/* Snakkebobler */}
            <Boble x={GEN[0].x} tekst="samisk" farge={ROD} />
            <Boble x={GEN[1].x} tekst={brudd ? 'norsk' : 'samisk'} farge={brudd ? BLA : ROD} />
            {brudd && <Boble x={GEN[2].x} tekst="norsk" farge={BLA} />}
            {/* Fra besteforeldre til foreldre: språket går videre */}
            <motion.path
                d={`M ${GEN[0].x + 110} 480 L ${GEN[1].x - 110} 480`}
                stroke={ROD}
                strokeWidth={10}
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: 0.3 }}
            />
            {!brudd && (
                <motion.path
                    d={`M ${GEN[1].x + 110} 480 L ${GEN[2].x - 110} 480`}
                    stroke={ROD}
                    strokeWidth={10}
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1, delay: 1.3 }}
                />
            )}
            {brudd && (
                <Vis nar delay={0.6}>
                    <path
                        d={`M ${GEN[1].x + 110} 480 L ${(GEN[1].x + GEN[2].x) / 2 - 40} 480`}
                        stroke="#cbd5e1"
                        strokeWidth={10}
                    />
                    <g transform={`translate(${(GEN[1].x + GEN[2].x) / 2} 480)`}>
                        <line
                            x1={-26}
                            y1={-26}
                            x2={26}
                            y2={26}
                            stroke={ROD}
                            strokeWidth={12}
                            strokeLinecap="round"
                        />
                        <line
                            x1={26}
                            y1={-26}
                            x2={-26}
                            y2={26}
                            stroke={ROD}
                            strokeWidth={12}
                            strokeLinecap="round"
                        />
                    </g>
                </Vis>
            )}
            {beat >= 3 && (
                <g>
                    <path
                        d={`M ${GEN[2].x - 110} 560 L ${GEN[1].x + 110} 560`}
                        stroke="#cbd5e1"
                        strokeWidth={10}
                        strokeDasharray="4 18"
                        strokeLinecap="round"
                    />
                    <motion.path
                        d={`M ${GEN[2].x - 110} 560 L ${GEN[1].x + 110} 560`}
                        stroke={GRONN}
                        strokeWidth={10}
                        strokeLinecap="round"
                        fill="none"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 0.3 }}
                        transition={{ duration: 6, ease: 'linear' }}
                    />
                </g>
            )}
            <Vis nar={beat >= 3} delay={0.6}>
                <Kort
                    x={800}
                    y={170}
                    linjer={['Tilbake: tar mye lengre tid']}
                    farge={GRONN}
                    fs={40}
                    midt
                />
            </Vis>
            {beat < 3 && (
                <Tittel
                    tekst={
                        beat === 1
                            ? 'Et språk lever fra foreldre til barn'
                            : 'Én generasjon slutter'
                    }
                />
            )}
        </>
    );
}

function Boble({ x, tekst, farge }: { x: number; tekst: string; farge: string }) {
    const b = tekst.length * 40 * 0.62 + 60;
    return (
        <motion.g
            key={tekst}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
        >
            <rect x={x - b / 2} y={300} width={b} height={80} rx={30} fill={farge} />
            <path d={`M ${x - 14} 378 L ${x} 410 L ${x + 14} 378 Z`} fill={farge} />
            <text x={x} y={354} textAnchor="middle" fontSize={40} fontWeight={800} fill="#ffffff">
                {tekst}
            </text>
        </motion.g>
    );
}

/* --------------------------------- Elever -------------------------------- */

const BUNN = 720;
const MAKS = 2776;
const HOYDE = 440;
const hFor = (n: number) => (n / MAKS) * HOYDE;

const GRUPPER = [
    {
        navn: ['Grunnskolen', '(første- eller andrespråk)'],
        midt: 330,
        fra: 1,
        stolper: [
            { aar: '2014', n: 2116, farge: '#94a3b8' },
            { aar: '2024', n: 2776, farge: GRONN },
        ],
    },
    {
        navn: ['Videregående'],
        midt: 800,
        fra: 2,
        stolper: [
            { aar: '2014', n: 446, farge: '#94a3b8' },
            { aar: '2025', n: 665, farge: GRONN },
        ],
    },
    {
        navn: ['Samisk som', 'hovedspråk'],
        midt: 1250,
        fra: 3,
        stolper: [{ aar: '2025', n: 908, farge: BLA }],
    },
];

function Elever({ beat }: { beat: number }) {
    if (beat >= 5) {
        return (
            <>
                <Vis nar>
                    <Liste x={330} hoyde={200} aar="2009" farge="#94a3b8" />
                </Vis>
                <Vis nar delay={0.9}>
                    <Liste x={660} hoyde={380} aar="I dag" farge={ROD} />
                    <Kort
                        x={960}
                        y={330}
                        linjer={['Nesten doblet', 'siden 2009']}
                        farge={ROD}
                        fs={44}
                    />
                </Vis>
                <Vis nar delay={1.8}>
                    <Kort
                        x={960}
                        y={560}
                        linjer={[
                            'SSB: ikke flere samer,',
                            'men flere er stolte',
                            'av å være samer',
                        ]}
                        farge={GRAA}
                        fs={36}
                    />
                </Vis>
                <Tittel tekst="Lista over dem som kan stemme ved sametingsvalget" />
            </>
        );
    }
    return (
        <>
            <line x1={100} y1={BUNN} x2={1500} y2={BUNN} stroke={GRAA} strokeWidth={4} />
            {GRUPPER.map((g) => {
                const n = g.stolper.length;
                return (
                    <g key={g.midt}>
                        {g.navn.map((l, i) => (
                            <text
                                key={l}
                                x={g.midt}
                                y={BUNN + 104 + i * 40}
                                textAnchor="middle"
                                fontSize={i === 0 ? 38 : 30}
                                fontWeight={800}
                                fill={beat >= g.fra ? '#0f172a' : '#94a3b8'}
                            >
                                {l}
                            </text>
                        ))}
                        {beat >= g.fra &&
                            g.stolper.map((s, i) => {
                                const x = g.midt - (n * 170) / 2 + i * 170 + 10;
                                const h = hFor(s.n);
                                return (
                                    <g key={s.aar}>
                                        <motion.rect
                                            x={x}
                                            width={150}
                                            rx={8}
                                            fill={s.farge}
                                            initial={{ height: 0, y: BUNN }}
                                            animate={{ height: h, y: BUNN - h }}
                                            transition={{ duration: 1.1, delay: 0.3 + i * 0.9 }}
                                        />
                                        <text
                                            x={x + 75}
                                            y={BUNN + 46}
                                            textAnchor="middle"
                                            fontSize={34}
                                            fontWeight={700}
                                            fill={GRAA}
                                        >
                                            {s.aar}
                                        </text>
                                        <motion.text
                                            x={x + 75}
                                            y={BUNN - h - 18}
                                            textAnchor="middle"
                                            fontSize={42}
                                            fontWeight={900}
                                            fill="#0f172a"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 1.2 + i * 0.9 }}
                                        >
                                            {s.n}
                                        </motion.text>
                                    </g>
                                );
                            })}
                    </g>
                );
            })}
            <Vis nar={beat === 0}>
                <Kort
                    x={800}
                    y={300}
                    linjer={['Elever som lærer samisk']}
                    farge={GRONN}
                    fs={46}
                    midt
                />
            </Vis>
            <Vis nar={beat >= 4}>
                <Kort
                    x={1030}
                    y={190}
                    linjer={['Flere enn i 2014,', 'færre enn tidlig', 'på 2000-tallet']}
                    farge={BLA}
                    fs={34}
                />
            </Vis>
            <Tittel
                tekst={velg(
                    [
                        'Snur det?',
                        'Flere i grunnskolen',
                        'Flere i videregående',
                        'Undervisning på samisk',
                        'Undervisning på samisk',
                    ],
                    beat
                )}
            />
        </>
    );
}

function Liste({ x, hoyde, aar, farge }: { x: number; hoyde: number; aar: string; farge: string }) {
    const linjer = Math.floor((hoyde - 40) / 14);
    return (
        <g>
            <motion.rect
                x={x}
                width={220}
                rx={10}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={6}
                initial={{ height: 0, y: 720 }}
                animate={{ height: hoyde, y: 720 - hoyde }}
                transition={{ duration: 1.2 }}
            />
            {Array.from({ length: linjer }, (_, i) => (
                <motion.rect
                    key={i}
                    x={x + 26}
                    y={720 - hoyde + 24 + i * 14}
                    width={168}
                    height={5}
                    fill="#cbd5e1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 + i * 0.01 }}
                />
            ))}
            <text
                x={x + 110}
                y={780}
                textAnchor="middle"
                fontSize={40}
                fontWeight={800}
                fill="#0f172a"
            >
                {aar}
            </text>
        </g>
    );
}
