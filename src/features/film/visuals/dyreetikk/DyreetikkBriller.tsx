import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from './felles';

/**
 * De tre etiske brillene på ett dilemma: dyreforsøk for ny medisin. Svarene er hentet fra
 * artikkelens komponent DyreetikkBrillene.
 * - nytte: brillene og dilemmaet, så vekta til nytteetikken.
 * - alle: rettighetsetikken, dygdsetikken og til slutt alle tre svarene side om side.
 */

type Modus = 'nytte' | 'alle';
type Brille = 'nytte' | 'rett' | 'dygd';

const BRILLER: { id: Brille; navn: string; under: string; farge: string; x: number }[] = [
    { id: 'nytte', navn: 'Nytteetikk', under: 'Lidelse mot nytte', farge: '#0284c7', x: 300 },
    {
        id: 'rett',
        navn: 'Rettighetsetikk',
        under: 'Har dyret egenverdi?',
        farge: '#7c3aed',
        x: 800,
    },
    { id: 'dygd', navn: 'Dygdsetikk', under: 'Et klokt menneske?', farge: '#059669', x: 1300 },
];

const SVAR: Record<Brille, { tekst: string; farge: string }> = {
    nytte: { tekst: 'Det kommer an på', farge: '#b45309' },
    rett: { tekst: 'Sier som regel nei', farge: '#be123c' },
    dygd: { tekst: 'Det kommer an på', farge: '#b45309' },
};

function Linjer({
    x,
    y,
    linjer,
    farge = '#334155',
    storrelse = 26,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge?: string;
    storrelse?: number;
}) {
    return (
        <>
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y + i * storrelse * 1.28}
                    textAnchor="middle"
                    fontSize={storrelse}
                    fontWeight={600}
                    fill={farge}
                >
                    {l}
                </text>
            ))}
        </>
    );
}

function Brilleikon({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g fill="none" stroke={farge} strokeWidth={7} strokeLinecap="round">
            <circle cx={x - 42} cy={y} r={28} />
            <circle cx={x + 42} cy={y} r={28} />
            <path d={`M ${x - 14} ${y - 4} q 14 -12 28 0`} />
            <line x1={x - 70} y1={y - 6} x2={x - 92} y2={y - 16} />
            <line x1={x + 70} y1={y - 6} x2={x + 92} y2={y - 16} />
        </g>
    );
}

function Vekt({ vinkel }: { vinkel: number }) {
    const cx = 300;
    const cy = 530;
    const L = 160;
    const dx = L * Math.cos(vinkel);
    const dy = L * Math.sin(vinkel);
    const venstre = { x: cx - dx, y: cy - dy };
    const hoyre = { x: cx + dx, y: cy + dy };
    const overgang = { type: 'spring' as const, stiffness: 60, damping: 14 };
    return (
        <g>
            <rect x={cx - 8} y={cy} width={16} height={170} fill="#64748b" />
            <rect x={cx - 70} y={cy + 165} width={140} height={14} rx={6} fill="#64748b" />
            <motion.line
                initial={false}
                animate={{ x1: venstre.x, y1: venstre.y, x2: hoyre.x, y2: hoyre.y }}
                transition={overgang}
                stroke="#334155"
                strokeWidth={10}
                strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r={12} fill="#334155" />
            {[
                { p: venstre, tekst: 'Lidelse', farge: '#be123c' },
                { p: hoyre, tekst: 'Nytte', farge: '#0284c7' },
            ].map(({ p, tekst, farge }) => (
                <motion.g
                    key={tekst}
                    initial={false}
                    animate={{ x: p.x, y: p.y }}
                    transition={overgang}
                >
                    <line x1={0} y1={0} x2={-40} y2={55} stroke="#94a3b8" strokeWidth={3} />
                    <line x1={0} y1={0} x2={40} y2={55} stroke="#94a3b8" strokeWidth={3} />
                    <path d="M -62 55 L 62 55 Q 50 80 0 80 Q -50 80 -62 55 Z" fill={farge} />
                    <text
                        x={0}
                        y={118}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={800}
                        fill={farge}
                    >
                        {tekst}
                    </text>
                </motion.g>
            ))}
        </g>
    );
}

function Skjold() {
    const x = 800;
    const y = 482;
    return (
        <g>
            <path
                d={`M ${x} ${y} L ${x + 115} ${y + 35} L ${x + 105} ${y + 140} Q ${x + 80} ${y + 200} ${x} ${y + 230} Q ${x - 80} ${y + 200} ${x - 105} ${y + 140} L ${x - 115} ${y + 35} Z`}
                fill="#ede9fe"
                stroke="#7c3aed"
                strokeWidth={6}
            />
            <text
                x={x}
                y={y + 115}
                textAnchor="middle"
                fontSize={32}
                fontWeight={800}
                fill="#6d28d9"
            >
                Egenverdi
            </text>
            <text
                x={x}
                y={y + 152}
                textAnchor="middle"
                fontSize={22}
                fontWeight={600}
                fill="#6d28d9"
            >
                verdi i seg selv
            </text>
        </g>
    );
}

function Menneske() {
    const x = 1270;
    const y = 520;
    return (
        <g>
            <circle cx={x} cy={y} r={38} fill="#fcd9b6" stroke="#059669" strokeWidth={5} />
            <path
                d={`M ${x - 70} ${y + 170} Q ${x - 70} ${y + 55} ${x} ${y + 55} Q ${x + 70} ${y + 55} ${x + 70} ${y + 170} Z`}
                fill="#059669"
            />
            <path
                d={`M ${x + 110} ${y + 75} c -18 -26 -58 -8 -40 22 l 40 38 l 40 -38 c 18 -30 -22 -48 -40 -22 z`}
                fill="#e11d48"
            />
        </g>
    );
}

function Redskap() {
    return (
        <g>
            <g transform="translate(630 760) rotate(-35)">
                <rect x={-8} y={-10} width={16} height={60} rx={6} fill="#64748b" />
                <path
                    d="M -22 -34 a 22 22 0 1 0 44 0 l -10 0 l 0 12 l -24 0 l 0 -12 z"
                    fill="#64748b"
                />
            </g>
            <g stroke="#dc2626" strokeWidth={9} strokeLinecap="round">
                <line x1={672} y1={725} x2={712} y2={765} />
                <line x1={712} y1={725} x2={672} y2={765} />
            </g>
            <text x={732} y={758} fontSize={28} fontWeight={800} fill="#be123c">
                Ikke et redskap
            </text>
        </g>
    );
}

export function DyreetikkBriller({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'nytte';
    const aktiv: Brille | 'alle' | null =
        modus === 'nytte'
            ? beat >= 2
                ? 'nytte'
                : null
            : beat <= 1
              ? 'rett'
              : beat <= 3
                ? 'dygd'
                : 'alle';
    const visDilemma = modus === 'alle' || beat >= 1;
    const visVekt = modus === 'alle' || beat >= 2;
    const vinkel = modus === 'alle' || beat >= 3 ? 0.22 : 0;
    const visVilkar = modus === 'alle' || beat >= 3;
    const visSkjold = modus === 'alle';
    const visRedskap = modus === 'alle' && beat >= 1;
    const visMenneske = modus === 'alle' && beat >= 2;
    const visRad = modus === 'alle' && beat >= 3;
    const visSvar = modus === 'alle' && beat >= 4;

    const tittel =
        modus === 'nytte'
            ? [
                  'Tre etiske briller',
                  'Et dilemma',
                  'Brille 1: Nytteetikk',
                  'Nytteetikk: det kommer an på',
              ][Math.min(beat, 3)]
            : [
                  'Brille 2: Rettighetsetikk',
                  'Rettighetsetikk: ikke et redskap',
                  'Brille 3: Dygdsetikk',
                  'Dygdsetikk: et ansvarlig menneske',
                  'Samme dilemma, ulike svar',
              ][Math.min(beat, 4)];

    return (
        <div className="absolute inset-0 bg-slate-100">
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 h-full w-full"
            >
                {visDilemma && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <rect x={330} y={168} width={940} height={86} rx={22} fill="#0f172a" />
                        <text
                            x={800}
                            y={225}
                            textAnchor="middle"
                            fontSize={38}
                            fontWeight={800}
                            fill="#ffffff"
                        >
                            Dilemma: Dyreforsøk for ny medisin?
                        </text>
                    </motion.g>
                )}
                {BRILLER.map((b) => {
                    const lys = aktiv === null || aktiv === 'alle' || aktiv === b.id;
                    return (
                        <motion.g
                            key={b.id}
                            initial={false}
                            animate={{ opacity: lys ? 1 : 0.38 }}
                            transition={{ duration: 0.5 }}
                        >
                            <rect
                                x={b.x - 230}
                                y={285}
                                width={460}
                                height={600}
                                rx={26}
                                fill="#ffffff"
                                stroke={aktiv === b.id ? b.farge : '#e2e8f0'}
                                strokeWidth={aktiv === b.id ? 6 : 3}
                            />
                            <Brilleikon x={b.x} y={340} farge={b.farge} />
                            <text
                                x={b.x}
                                y={410}
                                textAnchor="middle"
                                fontSize={36}
                                fontWeight={800}
                                fill={b.farge}
                            >
                                {b.navn}
                            </text>
                            <text
                                x={b.x}
                                y={448}
                                textAnchor="middle"
                                fontSize={24}
                                fontWeight={600}
                                fill="#64748b"
                            >
                                {b.under}
                            </text>
                        </motion.g>
                    );
                })}
                {visVekt && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: aktiv === 'nytte' || aktiv === 'alle' ? 1 : 0.38 }}
                    >
                        <Vekt vinkel={vinkel} />
                        {visVilkar && (
                            <Linjer
                                x={300}
                                y={760}
                                linjer={[
                                    'Bare hvis lidelsen holdes lav',
                                    'og ingen annen metode finnes',
                                ]}
                                farge="#0369a1"
                                storrelse={24}
                            />
                        )}
                    </motion.g>
                )}
                {visSkjold && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: aktiv === 'rett' || aktiv === 'alle' ? 1 : 0.38 }}
                    >
                        <Skjold />
                        {visRedskap && <Redskap />}
                    </motion.g>
                )}
                {visMenneske && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <Menneske />
                        {visRad && (
                            <Linjer
                                x={1300}
                                y={760}
                                linjer={['1. Forsøk uten dyr først', '2. Dyr bare som siste utvei']}
                                farge="#047857"
                                storrelse={25}
                            />
                        )}
                    </motion.g>
                )}
                {visSvar &&
                    BRILLER.map((b, i) => (
                        <motion.g
                            key={b.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.4 }}
                        >
                            <rect
                                x={b.x - 170}
                                y={826}
                                width={340}
                                height={46}
                                rx={23}
                                fill={SVAR[b.id].farge}
                            />
                            <text
                                x={b.x}
                                y={858}
                                textAnchor="middle"
                                fontSize={26}
                                fontWeight={800}
                                fill="#ffffff"
                            >
                                {SVAR[b.id].tekst}
                            </text>
                        </motion.g>
                    ))}
            </svg>
            <Overskrift tekst={tittel} />
        </div>
    );
}
