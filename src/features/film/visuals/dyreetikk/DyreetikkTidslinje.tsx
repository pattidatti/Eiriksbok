import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { VisualProps } from '../../types';
import { Overskrift } from './felles';

/**
 * Tidslinja i dyreetikken, med en tidsakse nederst og det som skjer over.
 * - bentham: 1789 og de tre spørsmålene.
 * - singer: artssjåvinisme, Ryder på 1970-tallet og Singers bok fra 1975.
 * - lov: dyrevelferdsloven 2009/2010, pelsdyrvedtaket 2019 og fristen 2025, og kompromisset.
 */

type Modus = 'bentham' | 'singer' | 'lov';

const AKSE_Y = 815;

interface Merke {
    x: number;
    ar: string;
    tekst: string;
    fraBeat: number;
    farge: string;
}

const MERKER: Record<Modus, Merke[]> = {
    bentham: [{ x: 300, ar: '1789', tekst: 'Bentham', fraBeat: 0, farge: '#b45309' }],
    singer: [
        { x: 250, ar: '1789', tekst: 'Bentham', fraBeat: 0, farge: '#94a3b8' },
        { x: 800, ar: '1970-tallet', tekst: 'Ryder', fraBeat: 1, farge: '#0f766e' },
        { x: 1250, ar: '1975', tekst: 'Singer', fraBeat: 2, farge: '#7c3aed' },
    ],
    lov: [
        { x: 230, ar: '2009', tekst: 'Vedtatt', fraBeat: 0, farge: '#1d4ed8' },
        { x: 580, ar: '2010', tekst: 'I kraft', fraBeat: 0, farge: '#1d4ed8' },
        { x: 1000, ar: '2019', tekst: 'Pelsvedtak', fraBeat: 1, farge: '#b91c1c' },
        { x: 1370, ar: '2025', tekst: 'Frist', fraBeat: 1, farge: '#b91c1c' },
    ],
};

function Akse({ modus, beat }: { modus: Modus; beat: number }) {
    const brudd = modus === 'singer' ? 520 : modus === 'lov' ? 790 : null;
    return (
        <g>
            <line x1={80} y1={AKSE_Y} x2={1520} y2={AKSE_Y} stroke="#475569" strokeWidth={5} />
            {brudd !== null && (
                <g>
                    <rect x={brudd - 22} y={AKSE_Y - 14} width={44} height={28} fill="#f8fafc" />
                    <path
                        d={`M ${brudd - 22} ${AKSE_Y} l 8 -12 l 10 24 l 10 -24 l 10 24 l 6 -12`}
                        fill="none"
                        stroke="#475569"
                        strokeWidth={4}
                    />
                </g>
            )}
            {MERKER[modus]
                .filter((m) => beat >= m.fraBeat)
                .map((m) => (
                    <motion.g
                        key={m.ar}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <circle cx={m.x} cy={AKSE_Y} r={13} fill={m.farge} />
                        <text
                            x={m.x}
                            y={AKSE_Y + 52}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={900}
                            fill={m.farge}
                        >
                            {m.ar}
                        </text>
                        <text
                            x={m.x}
                            y={AKSE_Y - 26}
                            textAnchor="middle"
                            fontSize={26}
                            fontWeight={700}
                            fill="#334155"
                        >
                            {m.tekst}
                        </text>
                    </motion.g>
                ))}
        </g>
    );
}

/** Hvitt kort med linjer tekst. Bredden regnes ut fra den lengste linja. */
function Kort({
    x,
    y,
    linjer,
    farge = '#0f172a',
    storrelse = 32,
    tittel,
    tittelFarge,
    barn,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge?: string;
    storrelse?: number;
    tittel?: string;
    tittelFarge?: string;
    barn?: ReactNode;
}) {
    const lengst = Math.max(...linjer.map((l) => l.length), tittel ? tittel.length * 1.15 : 0);
    const b = Math.max(260, lengst * storrelse * 0.6 + 60);
    const h = (tittel ? 56 : 20) + linjer.length * storrelse * 1.3 + 24;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
            <rect
                x={x - b / 2}
                y={y}
                width={b}
                height={h}
                rx={22}
                fill="#ffffff"
                stroke="#e2e8f0"
                strokeWidth={3}
            />
            {tittel && (
                <text
                    x={x}
                    y={y + 48}
                    textAnchor="middle"
                    fontSize={storrelse * 1.15}
                    fontWeight={900}
                    fill={tittelFarge ?? farge}
                >
                    {tittel}
                </text>
            )}
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y + (tittel ? 56 : 20) + (i + 1) * storrelse * 1.3 - 6}
                    textAnchor="middle"
                    fontSize={storrelse}
                    fontWeight={600}
                    fill={farge}
                >
                    {l}
                </text>
            ))}
            {barn}
        </motion.g>
    );
}

function Kryss({ x, y }: { x: number; y: number }) {
    return (
        <g stroke="#dc2626" strokeWidth={8} strokeLinecap="round">
            <line x1={x - 15} y1={y - 15} x2={x + 15} y2={y + 15} />
            <line x1={x + 15} y1={y - 15} x2={x - 15} y2={y + 15} />
        </g>
    );
}

function Hake({ x, y }: { x: number; y: number }) {
    return (
        <path
            d={`M ${x - 18} ${y} l 12 13 l 24 -28`}
            fill="none"
            stroke="#16a34a"
            strokeWidth={8}
            strokeLinecap="round"
        />
    );
}

function Bok({ x, y, linjer, farge }: { x: number; y: number; linjer: string[]; farge: string }) {
    return (
        <g>
            <rect x={x - 150} y={y} width={300} height={380} rx={12} fill={farge} />
            <rect x={x - 150} y={y} width={26} height={380} fill="#00000033" />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x + 12}
                    y={y + 70 + i * 36}
                    textAnchor="middle"
                    fontSize={25}
                    fontWeight={700}
                    fill="#fef3c7"
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

function Bentham({ beat }: { beat: number }) {
    return (
        <g>
            <Bok
                x={300}
                y={200}
                farge="#78350f"
                linjer={[
                    'An Introduction',
                    'to the Principles',
                    'of Morals and',
                    'Legislation',
                    '',
                    'Jeremy Bentham',
                    '1789',
                ]}
            />
            {beat === 0 && (
                <Kort
                    x={1040}
                    y={330}
                    tittel="Jeremy Bentham"
                    tittelFarge="#b45309"
                    linjer={['engelsk filosof', 'skriver boka i 1789']}
                />
            )}
            {beat === 1 && (
                <Kort
                    x={1040}
                    y={250}
                    tittel="Bentham: folk holdt dyr utenfor"
                    tittelFarge="#475569"
                    linjer={['De kan ikke snakke', 'eller tenke like godt', 'som mennesker']}
                />
            )}
            {beat >= 2 && beat <= 3 && (
                <g>
                    <Kort
                        x={1000}
                        y={200}
                        linjer={['Kan de tenke?']}
                        storrelse={40}
                        barn={<Kryss x={1230} y={248} />}
                    />
                    <Kort
                        x={1000}
                        y={330}
                        linjer={['Kan de snakke?']}
                        storrelse={40}
                        barn={<Kryss x={1230} y={378} />}
                    />
                    {beat === 3 && (
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                        >
                            <rect x={700} y={480} width={600} height={130} rx={26} fill="#b45309" />
                            <text
                                x={1000}
                                y={565}
                                textAnchor="middle"
                                fontSize={64}
                                fontWeight={900}
                                fill="#ffffff"
                            >
                                Kan de lide?
                            </text>
                        </motion.g>
                    )}
                </g>
            )}
            {beat >= 4 && (
                <Kort
                    x={1010}
                    y={250}
                    tittel="Utilitarismen"
                    tittelFarge="#b45309"
                    linjer={[
                        'Gjør det som gir minst lidelse',
                        'og mest velvære, uansett',
                        'hvem som føler den',
                    ]}
                />
            )}
        </g>
    );
}

function Pallen() {
    return (
        <g>
            <rect x={640} y={430} width={120} height={230} fill="#cbd5e1" />
            <g transform="translate(700 380)">
                <path d="M -24 50 Q -24 10 0 10 Q 24 10 24 50 Z" fill="#2563eb" />
                <circle cx={0} cy={-8} r={18} fill="#f1c9a5" />
            </g>
            <g transform="translate(880 625)">
                <ellipse cx={0} cy={0} rx={44} ry={26} fill="#f0a2b3" />
                <circle cx={40} cy={-14} r={18} fill="#f0a2b3" />
                <ellipse cx={56} cy={-11} rx={8} ry={6} fill="#e48a9e" />
            </g>
            <g transform="translate(1010 630)">
                <ellipse cx={0} cy={0} rx={42} ry={24} fill="#b7793a" />
                <circle cx={38} cy={-14} r={18} fill="#b7793a" />
                <ellipse cx={32} cy={-26} rx={7} ry={13} fill="#6b3f1a" />
            </g>
        </g>
    );
}

function Singer({ beat }: { beat: number }) {
    if (beat === 0)
        return (
            <g>
                <Pallen />
                <Kort
                    x={1260}
                    y={260}
                    tittel="Artssjåvinisme"
                    tittelFarge="#0f766e"
                    storrelse={28}
                    linjer={['å sette mennesket foran', 'alle andre arter', 'uten god grunn']}
                />
            </g>
        );
    if (beat === 1)
        return (
            <g>
                <Kort
                    x={500}
                    y={250}
                    tittel="Richard Ryder"
                    tittelFarge="#0f766e"
                    storrelse={28}
                    linjer={['psykolog', 'lager ordet']}
                />
                <Kort
                    x={1100}
                    y={250}
                    tittel="Peter Singer"
                    tittelFarge="#7c3aed"
                    storrelse={28}
                    linjer={['filosof', 'gjør ordet kjent']}
                />
            </g>
        );
    if (beat === 2)
        return (
            <g>
                <Bok
                    x={420}
                    y={210}
                    farge="#5b21b6"
                    linjer={['Animal', 'Liberation', '', 'Peter Singer', '1975']}
                />
                <Kort
                    x={1060}
                    y={330}
                    tittel="Etter boka"
                    tittelFarge="#7c3aed"
                    storrelse={28}
                    linjer={['dyreetikk blir et stort', 'fagfelt i filosofien']}
                />
            </g>
        );
    if (beat === 3)
        return (
            <g>
                <Kort
                    x={800}
                    y={190}
                    tittel="Singer mente:"
                    tittelFarge="#7c3aed"
                    storrelse={28}
                    linjer={[
                        'ingen god grunn til å telle dyrs',
                        'interesser mindre enn menneskers',
                    ]}
                />
                <rect x={430} y={440} width={340} height={70} rx={14} fill="#2563eb" />
                <text
                    x={600}
                    y={486}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={800}
                    fill="#ffffff"
                >
                    Menneskers interesser
                </text>
                <rect x={830} y={440} width={340} height={70} rx={14} fill="#db2777" />
                <text
                    x={1000}
                    y={486}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={800}
                    fill="#ffffff"
                >
                    Dyrs interesser
                </text>
                <text
                    x={800}
                    y={600}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#334155"
                >
                    teller ikke mindre
                </text>
            </g>
        );
    return (
        <g>
            <Kort
                x={760}
                y={230}
                storrelse={34}
                linjer={['Ikke: en gris er like mye verdt som et menneske']}
                barn={<Kryss x={1390} y={281} />}
            />
            <Kort
                x={760}
                y={400}
                storrelse={34}
                linjer={['Men: grisens lidelse teller, den også']}
                barn={<Hake x={1240} y={455} />}
            />
        </g>
    );
}

function Bur({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect
                x={x}
                y={y}
                width={120}
                height={90}
                fill="none"
                stroke="#64748b"
                strokeWidth={4}
            />
            {[1, 2, 3, 4, 5].map((i) => (
                <line
                    key={i}
                    x1={x + i * 20}
                    y1={y}
                    x2={x + i * 20}
                    y2={y + 90}
                    stroke="#64748b"
                    strokeWidth={3}
                />
            ))}
        </g>
    );
}

function Lov({ beat }: { beat: number }) {
    if (beat === 0)
        return (
            <Kort
                x={420}
                y={330}
                tittel="Dyrevelferdsloven"
                tittelFarge="#1d4ed8"
                storrelse={28}
                linjer={['vedtatt i 2009', 'trer i kraft 1. januar 2010']}
                barn={
                    <text
                        x={1100}
                        y={600}
                        textAnchor="middle"
                        fontSize={300}
                        fontWeight={900}
                        fill="#bfdbfe"
                    >
                        §
                    </text>
                }
            />
        );
    if (beat === 1)
        return (
            <g>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                    <Bur key={i} x={130 + (i % 3) * 150} y={250 + Math.floor(i / 3) * 120} />
                ))}
                <text
                    x={355}
                    y={530}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={800}
                    fill="#475569"
                >
                    Pelsdyroppdrett
                </text>
                <text
                    x={355}
                    y={568}
                    textAnchor="middle"
                    fontSize={24}
                    fontWeight={600}
                    fill="#64748b"
                >
                    avle dyr for pelsen
                </text>
                <Kort
                    x={1100}
                    y={270}
                    tittel="Stortinget, 2019:"
                    tittelFarge="#b91c1c"
                    storrelse={28}
                    linjer={['skal avvikles', 'innen februar 2025']}
                />
            </g>
        );
    if (beat === 2)
        return (
            <g>
                {['Spise kjøtt', 'Fiske', 'Noen dyreforsøk'].map((t, i) => (
                    <motion.g
                        key={t}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + i * 0.5 }}
                    >
                        <rect
                            x={210 + i * 400}
                            y={320}
                            width={380}
                            height={110}
                            rx={20}
                            fill="#ffffff"
                            stroke="#e2e8f0"
                            strokeWidth={3}
                        />
                        <text
                            x={400 + i * 400}
                            y={390}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={800}
                            fill="#334155"
                        >
                            {t}
                        </text>
                    </motion.g>
                ))}
            </g>
        );
    return (
        <g>
            <polygon points="800,470 760,560 840,560" fill="#475569" />
            <rect x={380} y={455} width={840} height={16} rx={8} fill="#334155" />
            <rect x={300} y={330} width={330} height={110} rx={20} fill="#16a34a" />
            <text x={465} y={378} textAnchor="middle" fontSize={28} fontWeight={800} fill="#ffffff">
                Hensynet
            </text>
            <text x={465} y={414} textAnchor="middle" fontSize={28} fontWeight={800} fill="#ffffff">
                til dyra
            </text>
            <rect x={970} y={330} width={330} height={110} rx={20} fill="#2563eb" />
            <text
                x={1135}
                y={378}
                textAnchor="middle"
                fontSize={28}
                fontWeight={800}
                fill="#ffffff"
            >
                Det menneskene
            </text>
            <text
                x={1135}
                y={414}
                textAnchor="middle"
                fontSize={28}
                fontWeight={800}
                fill="#ffffff"
            >
                ønsker
            </text>
            <text x={800} y={630} textAnchor="middle" fontSize={44} fontWeight={900} fill="#0f172a">
                Et kompromiss
            </text>
        </g>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    bentham: [
        '1789',
        'Bentham: dyr holdt utenfor',
        'Bentham snur spørsmålet',
        'Bentham: Kan de lide?',
        'Bentham og utilitarismen',
    ],
    singer: [
        'Et nytt ord',
        'Ryder og Singer',
        'Animal Liberation, 1975',
        'Singer',
        'Poenget til Singer',
    ],
    lov: ['Loven trer i kraft', 'Pelsdyroppdrett', 'Fortsatt tillatt', 'Et kompromiss'],
};

export function DyreetikkTidslinje({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'bentham';
    const linjer = OVERSKRIFT[modus];
    return (
        <div className="absolute inset-0 bg-slate-50">
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 h-full w-full"
            >
                <Akse modus={modus} beat={beat} />
                {modus === 'bentham' && <Bentham beat={beat} />}
                {modus === 'singer' && <Singer beat={beat} />}
                {modus === 'lov' && <Lov beat={beat} />}
            </svg>
            <Overskrift tekst={linjer[Math.min(beat, linjer.length - 1)]} />
        </div>
    );
}
