import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';
import { Kort, Person, Tittel } from './felles2d';
import { BAKGRUNN, BLA, GRAA, GRONN, ROD } from './farger';

/**
 * Valget til Sametinget, i 2D.
 *
 * «valg»: valgdagen. Du har fylt 18, men sperra går ikke opp før du står i valgmanntallet.
 * «krav»: veien inn i valgmanntallet, gjennom de tre kravene, og at det er frivillig.
 * «vekst»: manntallet i 1989 og 2025, og hvor mange som stemte i 2025.
 */

type Modus = 'valg' | 'krav' | 'vekst';

export function SametingetValg({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'valg';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: BAKGRUNN }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'valg' && <Valgdag beat={beat} />}
                {modus === 'krav' && <Krav beat={beat} />}
                {modus === 'vekst' && <Vekst beat={beat} />}
            </svg>
        </div>
    );
}

/* -------------------------------- Valgdag ------------------------------- */

function Manntall({ x, y, fremhev }: { x: number; y: number; fremhev: number }) {
    return (
        <g>
            <rect
                x={x}
                y={y}
                width={300}
                height={360}
                rx={18}
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <rect x={x + 110} y={y - 18} width={80} height={36} rx={8} fill="#64748b" />
            <text
                x={x + 150}
                y={y + 62}
                textAnchor="middle"
                fontSize={34}
                fontWeight={800}
                fill="#0f172a"
            >
                Valgmanntallet
            </text>
            {Array.from({ length: 7 }, (_, i) => (
                <rect
                    key={i}
                    x={x + 36}
                    y={y + 100 + i * 34}
                    width={i === fremhev ? 228 : 150 + ((i * 37) % 80)}
                    height={14}
                    rx={7}
                    fill={i === fremhev ? GRONN : '#cbd5e1'}
                />
            ))}
        </g>
    );
}

function Valgdag({ beat }: { beat: number }) {
    const liste = beat >= 2;
    const inne = beat >= 3;
    const personX = beat === 0 ? 560 : beat <= 2 ? 640 : 1130;
    const titler = [
        'Valgdag, 8. september 2025',
        '18 år er ikke nok her',
        'Først: Sametingets valgmanntall',
        'Bare de i manntallet kan stemme',
    ];
    return (
        <>
            {/* Gulvet */}
            <rect x={0} y={760} width={1600} height={140} fill="#d6cbb8" />
            {/* Valgurna */}
            <g>
                <rect x={1300} y={560} width={200} height={200} rx={10} fill="#1e3a8a" />
                <rect x={1350} y={548} width={100} height={16} rx={6} fill="#0f172a" />
                <text
                    x={1400}
                    y={680}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={900}
                    fill="#ffffff"
                >
                    VALG
                </text>
            </g>
            {/* Sperra */}
            <rect x={850} y={500} width={24} height={260} fill="#475569" />
            <motion.rect
                x={874}
                y={600}
                height={26}
                rx={10}
                fill={inne ? GRONN : ROD}
                initial={false}
                animate={{ width: inne ? 0 : 300 }}
                transition={{ duration: 0.7 }}
            />
            {liste && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <Manntall x={180} y={260} fremhev={beat >= 2 ? 3 : -1} />
                </motion.g>
            )}

            <motion.g
                initial={false}
                animate={{ x: personX }}
                transition={{ duration: 1.6, ease: 'easeInOut' }}
            >
                <Person x={0} y={760} farge={BLA} skala={1.3} />
            </motion.g>

            {beat === 0 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                >
                    <Kort x={560} y={360} linjer={['18 år']} farge={GRONN} fs={40} midt />
                </motion.g>
            )}
            {beat === 1 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    <Kort
                        x={900}
                        y={330}
                        linjer={['Sperra går ikke opp', 'bare fordi du er 18']}
                        farge={ROD}
                        fs={38}
                    />
                    <Kryss x={1215} y={613} />
                </motion.g>
            )}
            {beat === 3 && (
                <motion.g
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <rect
                        x={880}
                        y={250}
                        width={380}
                        height={170}
                        rx={22}
                        fill="#ffffff"
                        stroke={GRONN}
                        strokeWidth={5}
                    />
                    <text
                        x={1070}
                        y={342}
                        textAnchor="middle"
                        fontSize={76}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        <TelleTall verdi={25676} />
                    </text>
                    <text
                        x={1070}
                        y={394}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={700}
                        fill="#475569"
                    >
                        i manntallet, 2025
                    </text>
                </motion.g>
            )}
            <Tittel tekst={titler[Math.min(beat, 3)]} />
        </>
    );
}

function Kryss({ x, y }: { x: number; y: number }) {
    return (
        <g stroke={ROD} strokeWidth={14} strokeLinecap="round">
            <line x1={x - 30} y1={y - 30} x2={x + 30} y2={y + 30} />
            <line x1={x + 30} y1={y - 30} x2={x - 30} y2={y + 30} />
        </g>
    );
}

/* ---------------------------------- Krav --------------------------------- */

const PORTER = [
    { x: 470, linjer: ['Du ser på deg selv', 'som same'] },
    {
        x: 830,
        linjer: [
            'Forelder i manntallet,',
            'eller samisk som språk',
            'hjemme (deg eller',
            'en nær slektning)',
        ],
    },
    { x: 1190, linjer: ['Du er 18 år, eller', 'fyller 18 i valgåret'] },
];

function Krav({ beat }: { beat: number }) {
    const frivillig = beat >= 4;
    const personX = [200, 560, 920, 1280, 1300][Math.min(beat, 4)];
    const titler = [
        'Tre krav for å komme inn',
        'Krav 1',
        'Krav 2',
        'Krav 3',
        'Frivillig: ikke alle samer står i lista',
    ];
    return (
        <>
            <rect x={0} y={760} width={1600} height={140} fill="#d6cbb8" />
            <rect x={60} y={740} width={1480} height={20} rx={10} fill="#b8aa92" />
            {PORTER.map((pt, i) => {
                const apen = beat > i + 0 && beat >= i + 1;
                const aktiv = beat === i + 1;
                return (
                    <g key={i}>
                        <rect x={pt.x - 8} y={520} width={16} height={230} fill="#475569" />
                        <circle cx={pt.x} cy={500} r={34} fill={apen ? GRONN : '#94a3b8'} />
                        <text
                            x={pt.x}
                            y={514}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={900}
                            fill="#ffffff"
                        >
                            {i + 1}
                        </text>
                        {aktiv && !frivillig && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.8 }}
                            >
                                <Kort
                                    x={pt.x}
                                    y={pt.linjer.length > 2 ? 200 : 290}
                                    linjer={pt.linjer}
                                    farge={GRONN}
                                    fs={36}
                                    midt
                                />
                            </motion.g>
                        )}
                    </g>
                );
            })}
            {/* Manntallet ved enden av veien */}
            <g>
                <rect
                    x={1380}
                    y={560}
                    width={150}
                    height={180}
                    rx={12}
                    fill="#ffffff"
                    stroke="#94a3b8"
                    strokeWidth={4}
                />
                {Array.from({ length: 4 }, (_, i) => (
                    <rect
                        key={i}
                        x={1400}
                        y={600 + i * 30}
                        width={110}
                        height={12}
                        rx={6}
                        fill="#cbd5e1"
                    />
                ))}
            </g>
            {beat === 0 && (
                <Kort x={1360} y={370} linjer={['Valgmanntallet']} farge={BLA} fs={30} midt />
            )}
            <motion.g
                initial={false}
                animate={{ x: personX }}
                transition={{ duration: 1.4, ease: 'easeInOut' }}
            >
                <Person x={0} y={740} farge={BLA} skala={1.15} />
            </motion.g>
            <AnimatePresence>
                {frivillig && (
                    <motion.g
                        key="utenfor"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        <Person x={300} y={740} farge="#7c3aed" skala={1.15} />
                        <Kort
                            x={300}
                            y={300}
                            linjer={['Også same, men har', 'ikke meldt seg inn']}
                            farge="#7c3aed"
                            fs={36}
                            midt
                        />
                        <Kort
                            x={1240}
                            y={300}
                            linjer={['Har meldt seg inn']}
                            farge={BLA}
                            fs={36}
                            midt
                        />
                    </motion.g>
                )}
            </AnimatePresence>
            <Tittel tekst={titler[Math.min(beat, 4)]} />
        </>
    );
}

/* --------------------------------- Vekst --------------------------------- */

const BUNN = 780;
const MAKS = 26000;
const HOYDE = 540;
const h = (n: number) => (n / MAKS) * HOYDE;

function Vekst({ beat }: { beat: number }) {
    const ring = beat >= 3;
    const titler = [
        'Valgmanntallet: 1989',
        'Valgmanntallet: 1989 og 2025',
        'Nesten fem ganger så mange',
        'Stemte i 2025',
    ];
    const ganger = 25676 / 5505;
    return (
        <>
            <AnimatePresence>
                {!ring && (
                    <motion.g key="stolper" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                        <line
                            x1={300}
                            y1={BUNN}
                            x2={1300}
                            y2={BUNN}
                            stroke="#64748b"
                            strokeWidth={4}
                        />
                        {/* 1989 */}
                        <motion.rect
                            x={420}
                            width={220}
                            fill={GRAA}
                            initial={{ y: BUNN, height: 0 }}
                            animate={{ y: BUNN - h(5505), height: h(5505) }}
                            transition={{ duration: 1 }}
                        />
                        <text
                            x={530}
                            y={BUNN + 50}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={800}
                            fill="#0f172a"
                        >
                            1989
                        </text>
                        <text
                            x={530}
                            y={BUNN - h(5505) - 24}
                            textAnchor="middle"
                            fontSize={44}
                            fontWeight={900}
                            fill="#0f172a"
                        >
                            5 505
                        </text>
                        {/* 2025 */}
                        {beat >= 1 && (
                            <>
                                <motion.rect
                                    x={900}
                                    width={220}
                                    fill={BLA}
                                    initial={{ y: BUNN, height: 0 }}
                                    animate={{ y: BUNN - h(25676), height: h(25676) }}
                                    transition={{ duration: 1.4 }}
                                />
                                <text
                                    x={1010}
                                    y={BUNN + 50}
                                    textAnchor="middle"
                                    fontSize={40}
                                    fontWeight={800}
                                    fill="#0f172a"
                                >
                                    2025
                                </text>
                                <motion.text
                                    x={1180}
                                    y={BUNN - h(25676) + 40}
                                    textAnchor="start"
                                    fontSize={44}
                                    fontWeight={900}
                                    fill="#0f172a"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 1.2 }}
                                >
                                    25 676
                                </motion.text>
                            </>
                        )}
                        {/* Fem kopier av 1989-stolpen ved siden av 2025-stolpen: den siste blir ikke full. */}
                        {beat === 2 &&
                            Array.from({ length: 5 }, (_, i) => {
                                const del = Math.min(1, ganger - i);
                                const hy = h(5505) * del;
                                return (
                                    <motion.rect
                                        key={i}
                                        x={680}
                                        y={BUNN - h(5505) * i - hy}
                                        width={160}
                                        height={hy}
                                        fill={GRAA}
                                        fillOpacity={0.55}
                                        stroke="#ffffff"
                                        strokeWidth={4}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.4 + i * 0.4 }}
                                    />
                                );
                            })}
                        {beat === 2 && (
                            // Omrisset av en hel femte bit: den siste biten fyller den ikke helt.
                            <motion.rect
                                x={680}
                                y={BUNN - h(5505) * 5}
                                width={160}
                                height={h(5505)}
                                fill="none"
                                stroke={GRAA}
                                strokeWidth={4}
                                strokeDasharray="12 10"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 2.2 }}
                            />
                        )}
                        {beat === 2 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 2.4 }}
                            >
                                <Kort
                                    x={1150}
                                    y={440}
                                    linjer={['1989-stolpen fyller', 'nesten fem ganger']}
                                    farge={GRAA}
                                    fs={30}
                                />
                            </motion.g>
                        )}
                    </motion.g>
                )}
            </AnimatePresence>
            {ring && <Ring andel={0.744} />}
            <Tittel tekst={titler[Math.min(beat, 3)]} />
        </>
    );
}

function Ring({ andel }: { andel: number }) {
    const r = 220;
    const omkrets = 2 * Math.PI * r;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <circle cx={800} cy={500} r={r} fill="none" stroke="#cbd5e1" strokeWidth={70} />
            <motion.circle
                cx={800}
                cy={500}
                r={r}
                fill="none"
                stroke={GRONN}
                strokeWidth={70}
                strokeDasharray={omkrets}
                transform="rotate(-90 800 500)"
                initial={{ strokeDashoffset: omkrets }}
                animate={{ strokeDashoffset: omkrets * (1 - andel) }}
                transition={{ duration: 1.6, delay: 0.3 }}
            />
            <text x={800} y={515} textAnchor="middle" fontSize={96} fontWeight={900} fill="#0f172a">
                74,4 %
            </text>
            <text x={800} y={575} textAnchor="middle" fontSize={34} fontWeight={700} fill="#475569">
                av dem i manntallet
            </text>
        </motion.g>
    );
}
