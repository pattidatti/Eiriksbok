import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Forsyningslinja sett ovenfra, som en enkel skisse: Sverige til venstre, hæren ved Svinesund,
 * en festning i Norge til høyre, veien gjennom skogen og sjøveien langs kysten.
 * «linje»: hvorfor kanonene måtte komme med skip. «brutt»: flåten er tatt, og hæren går hjem.
 */

type Modus = 'linje' | 'brutt';

const B = 1600;
const H = 900;
const BLA = '#1d4ed8';
const ROD = '#b91c1c';
const GRENSE_X = 1010;

const OVERSKRIFT: Record<Modus, string[]> = {
    linje: [
        'Å ta en festning krever tunge kanoner',
        'Gjennom skogen? Nesten umulig',
        'Lurere: med skip langs kysten',
        'Hele planen hviler på skipene',
        'En forsyningslinje',
    ],
    brutt: [
        'Tusenvis av svenske soldater i Norge',
        'Ikke slått i noe stort slag på land',
        'Dagen etter: ordre om å trekke seg tilbake',
        'Uten kanonene: ingen mening',
        'Seier uten å møte hæren',
    ],
};

const SJOVEI = 'M 230 735 C 420 840 700 820 880 705';

function Inn({ children, forsinkelse = 0 }: { children: ReactNode; forsinkelse?: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: forsinkelse }}>
            {children}
        </motion.g>
    );
}

function Tre({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M 0 -46 L 22 0 L -22 0 Z" fill="#3f6b3a" />
            <rect x={-4} y={0} width={8} height={12} fill="#6b4f2a" />
        </g>
    );
}

/** Et lite seilskip ovenfra/siden, med flagg i landets farge. */
function Skip({ flagg, last = false }: { flagg: 'sv' | 'dn'; last?: boolean }) {
    return (
        <g>
            <path d="M -46 0 L 46 0 L 34 20 L -34 20 Z" fill="#7c5a36" stroke="#3f2d1a" strokeWidth={3} />
            <line x1={0} y1={0} x2={0} y2={-62} stroke="#3f2d1a" strokeWidth={4} />
            <path d="M 2 -58 L 34 -20 L 2 -12 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth={2} />
            <rect x={-30} y={-60} width={28} height={18} fill={flagg === 'sv' ? BLA : ROD} />
            <rect
                x={flagg === 'sv' ? -22 : -23}
                y={-60}
                width={5}
                height={18}
                fill={flagg === 'sv' ? '#facc15' : '#ffffff'}
            />
            <rect x={-30} y={-53} width={28} height={5} fill={flagg === 'sv' ? '#facc15' : '#ffffff'} />
            {last && <Kanon x={-18} y={-4} skala={0.45} />}
        </g>
    );
}

function Kanon({ x, y, skala = 1, vinkel = 0 }: { x: number; y: number; skala?: number; vinkel?: number }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${vinkel}) scale(${skala})`}>
            <rect x={-10} y={-26} width={78} height={22} rx={10} fill="#1f2937" />
            <circle cx={0} cy={0} r={16} fill="#78350f" stroke="#3f2d1a" strokeWidth={4} />
            <circle cx={40} cy={0} r={16} fill="#78350f" stroke="#3f2d1a" strokeWidth={4} />
        </g>
    );
}

function Kryss({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <line x1={-r} y1={-r} x2={r} y2={r} stroke={ROD} strokeWidth={11} strokeLinecap="round" />
            <line x1={r} y1={-r} x2={-r} y2={r} stroke={ROD} strokeWidth={11} strokeLinecap="round" />
        </g>
    );
}

/** Hæren: et tett felt av små blå ruter, ikke ment å telles. */
function Hæren({ x, y, stor }: { x: number; y: number; stor: boolean }) {
    const kol = stor ? 12 : 8;
    const rad = stor ? 6 : 4;
    return (
        <g transform={`translate(${x} ${y})`}>
            {Array.from({ length: kol * rad }, (_, i) => (
                <rect
                    key={i}
                    x={(i % kol) * 17 - (kol * 17) / 2}
                    y={Math.floor(i / kol) * 17 - (rad * 17) / 2}
                    width={13}
                    height={13}
                    fill={BLA}
                />
            ))}
        </g>
    );
}

function Kort({ x, y, b, linjer, farge }: { x: number; y: number; b: number; linjer: string[]; farge: string }) {
    const h = 30 + linjer.length * 46;
    return (
        <g>
            <rect x={x} y={y} width={b} height={h} rx={16} fill="#ffffff" stroke={farge} strokeWidth={4} />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x + b / 2}
                    y={y + 56 + i * 46}
                    textAnchor="middle"
                    fontSize={i === 0 ? 38 : 32}
                    fontWeight={i === 0 ? 900 : 700}
                    fill={i === 0 ? farge : '#334155'}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

export function NordiskKrigForsyning({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'linje';
    const liste = OVERSKRIFT[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    const linje = modus === 'linje';

    const visVei = linje && beat >= 1;
    const visSkip = linje && beat >= 2;
    const skipMål = linje ? (beat >= 3 ? 1 : 0.55) : 0;
    const helLinje = linje && beat >= 4;
    const hærTilbake = !linje && beat >= 2;

    // Skipenes plass langs sjøveien (0 = svensk havn, 1 = ved hæren).
    const skipPos = (k: number, i: number): [number, number] => {
        const t = Math.max(0, k - i * 0.12);
        const x = 230 + (880 - 230) * t;
        const y = 760 + Math.sin(t * Math.PI) * 40 - t * 40;
        return [x, y];
    };

    return (
        <div className="absolute inset-0" style={{ background: '#9ec5e2' }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                {/* Land og kyst */}
                <path
                    d="M 0 0 L 1600 0 L 1600 640 C 1400 610 1200 690 1000 650 C 900 630 880 690 800 690 C 600 700 400 650 250 690 C 150 715 60 690 0 700 Z"
                    fill="#e4ddc4"
                    stroke="#8a7b58"
                    strokeWidth={4}
                />
                <text x={150} y={250} fontSize={52} fontWeight={900} fill="#475569" opacity={0.75}>
                    SVERIGE
                </text>
                <text x={1290} y={250} fontSize={52} fontWeight={900} fill="#475569" opacity={0.75}>
                    NORGE
                </text>
                <line x1={GRENSE_X} y1={215} x2={GRENSE_X} y2={650} stroke="#475569" strokeWidth={5} strokeDasharray="16 12" />
                <text x={GRENSE_X} y={190} textAnchor="middle" fontSize={32} fontWeight={800} fill="#334155">
                    Svinesund: grensa
                </text>

                {/* Festningen i Norge */}
                <g transform="translate(1390 450)">
                    <path
                        d="M 0 -70 L 22 -24 L 70 -24 L 32 8 L 46 56 L 0 28 L -46 56 L -32 8 L -70 -24 L -22 -24 Z"
                        fill="#78716c"
                        stroke="#44403c"
                        strokeWidth={5}
                    />
                    <text x={0} y={100} textAnchor="middle" fontSize={34} fontWeight={800} fill="#292524">
                        Festning
                    </text>
                </g>

                {/* Veien gjennom skogen */}
                {visVei && (
                    <g>
                        <path d="M 300 360 C 450 300 650 470 800 420" fill="none" stroke="#a16207" strokeWidth={12} strokeDasharray="20 14" />
                        {[
                            [340, 300],
                            [420, 410],
                            [500, 320],
                            [560, 450],
                            [620, 350],
                            [690, 470],
                            [740, 360],
                            [470, 250],
                            [600, 270],
                        ].map(([x, y], i) => (
                            <Tre key={i} x={x} y={y} />
                        ))}
                    </g>
                )}
                {linje && beat === 1 && (
                    <Inn>
                        <Kanon x={520} y={380} vinkel={18} />
                        <Kryss x={640} y={330} />
                        <text x={560} y={540} textAnchor="middle" fontSize={34} fontWeight={800} fill={ROD}>
                            Nesten umulig å dra
                        </text>
                    </Inn>
                )}

                {/* Hæren ved Svinesund */}
                <motion.g
                    initial={false}
                    animate={{ x: hærTilbake ? -520 : 0 }}
                    transition={{ duration: 3.5, ease: 'easeInOut' }}
                >
                    <Hæren x={linje ? 880 : 1160} y={430} stor={!linje} />
                    <text x={linje ? 850 : 1185} y={linje ? 510 : 355} textAnchor="middle" fontSize={linje ? 30 : 34} fontWeight={800} fill={BLA}>
                        {linje ? 'Hæren ved Svinesund' : 'Svenske soldater'}
                    </text>
                </motion.g>
                {linje && beat === 0 && (
                    <Inn>
                        <Kanon x={1170} y={470} />
                        <text x={1190} y={420} textAnchor="middle" fontSize={32} fontWeight={800} fill="#0f172a">
                            Kanoner trengs
                        </text>
                    </Inn>
                )}
                {linje && beat === 3 && (
                    <Inn>
                        <text x={880} y={570} textAnchor="middle" fontSize={34} fontWeight={800} fill="#0f172a">
                            venter på skipene
                        </text>
                    </Inn>
                )}

                {/* Sjøveien */}
                {(visSkip || !linje) && (
                    <path
                        d={SJOVEI}
                        fill="none"
                        stroke={helLinje ? '#f59e0b' : '#1e3a8a'}
                        strokeWidth={helLinje ? 14 : 6}
                        strokeDasharray={helLinje ? undefined : '14 12'}
                        opacity={linje ? 1 : 0.35}
                    />
                )}
                {helLinje && (
                    <Inn>
                        <path d="M 880 705 L 880 500" stroke="#f59e0b" strokeWidth={14} fill="none" />
                        {['Mat', 'Krutt', 'Kanoner'].map((t, i) => {
                            const [x, y] = [[380, 870], [600, 875], [800, 820]][i];
                            return (
                                <g key={t}>
                                    <rect x={x - 80} y={y - 40} width={160} height={52} rx={12} fill="#ffffff" stroke="#f59e0b" strokeWidth={3} />
                                    <text x={x} y={y - 2} textAnchor="middle" fontSize={32} fontWeight={800} fill="#78350f">
                                        {t}
                                    </text>
                                </g>
                            );
                        })}
                        <Kort
                            x={70}
                            y={350}
                            b={560}
                            farge="#b45309"
                            linjer={['Forsyningslinje:', 'veien mat, våpen og utstyr', 'går fra hjemlandet', 'fram til soldatene']}
                        />
                    </Inn>
                )}
                {visSkip &&
                    [0, 1, 2].map((i) => {
                        const [x, y] = skipPos(skipMål, i);
                        return (
                            <motion.g
                                key={i}
                                initial={{ x: 230, y: 760 }}
                                animate={{ x, y }}
                                transition={{ duration: 3, ease: 'easeInOut' }}
                            >
                                <Skip flagg="sv" last />
                            </motion.g>
                        );
                    })}
                {linje && beat === 2 && (
                    <Inn forsinkelse={1}>
                        <text x={520} y={640} textAnchor="middle" fontSize={34} fontWeight={800} fill="#1e3a8a">
                            Kanoner med skip
                        </text>
                    </Inn>
                )}

                {/* Brutt: flåten er tatt */}
                {!linje && (
                    <>
                        <Kryss x={620} y={810} r={30} />
                        <text x={620} y={760} textAnchor="middle" fontSize={34} fontWeight={800} fill={ROD}>
                            Flåten tatt eller brent i Dynekilen
                        </text>
                    </>
                )}
                {!linje && beat === 1 && (
                    <Inn>
                        <Kort x={1080} y={600} b={460} farge={BLA} linjer={['Hæren er ikke slått', 'i noe stort slag på land']} />
                    </Inn>
                )}
                {!linje && beat === 2 && (
                    <Inn>
                        <text x={640} y={262} textAnchor="middle" fontSize={36} fontWeight={800} fill={BLA}>
                            Tilbake over Svinesund
                        </text>
                        <path d="M 860 292 L 640 292" stroke={BLA} strokeWidth={8} markerEnd="url(#nk-pil)" />
                    </Inn>
                )}
                {!linje && beat >= 3 && (
                    <Inn>
                        <Kanon x={1420} y={330} />
                        <Kryss x={1470} y={325} r={34} />
                    </Inn>
                )}
                {!linje && beat >= 4 && (
                    <>
                        {[0, 1].map((i) => (
                            <motion.g
                                key={i}
                                initial={{ x: 900, y: 860, opacity: 0 }}
                                animate={{ x: 760 + i * 110, y: 840, opacity: 1 }}
                                transition={{ duration: 2 }}
                            >
                                <Skip flagg="dn" />
                            </motion.g>
                        ))}
                        <Inn forsinkelse={0.6}>
                            <Kort x={1080} y={600} b={460} farge={ROD} linjer={['Tordenskiold', 'møtte aldri hæren']} />
                        </Inn>
                    </>
                )}

                <defs>
                    <marker id="nk-pil" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto">
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill={BLA} />
                    </marker>
                </defs>

                <motion.text
                    key={overskrift}
                    x={B / 2}
                    y={96}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={900}
                    fill="#0f172a"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    {overskrift}
                </motion.text>
            </svg>
        </div>
    );
}
