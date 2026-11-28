import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Plantegninger sett ovenfra, forenklet.
 *
 * «deler»: et tomt rom og de fire delene: inngangen, folket, ordet og blikket. Til slutt tre
 * svar på hva som står der blikket ender: et gudebilde, en bok, eller en tom plass.
 * «synagoge»: veggen mot Jerusalem, skapet med torarullene, lyset som aldri slukner, pulten som
 * flytter seg, og plassen til kvinnene i ortodokse synagoger.
 * «kirke»: fra vest til øst, alteret i koret, prekestolen hos protestantene, og skillet mellom
 * presten og folket.
 * «gurdwara»: flagget utenfor, boka fremst, alle på gulvet, og langar.
 */

type Modus = 'deler' | 'synagoge' | 'kirke' | 'gurdwara';

const B = 1600;
const H = 900;

const TEKST: Record<Modus, string[]> = {
    deler: [
        'Et sted å samle folk',
        'Inngangen og folket',
        'Ordet og blikket',
        'En bygning er som en setning',
        'Hva står der blikket ender?',
    ],
    synagoge: [
        'Synagogen: hus der folk samles',
        'Aron ha-kodesh: skapet med torarullene',
        'Et lys som aldri slukner',
        'Bima: pulten der toraen leses',
        'Ortodokse synagoger: kvinnene for seg',
    ],
    kirke: [
        'Mange kirker: alteret mot øst',
        'Inngangen ofte i vest',
        'Protestantene: prekestolen langt fram',
        'Skillet mellom presten og folket',
    ],
    gurdwara: [
        'Gurdwaraen: sikhenes hus',
        'Nishan sahib: flagget utenfor',
        'Guru Granth Sahib: boka fremst',
        'Alle sitter på gulvet',
        'Langar: alle spiser sammen',
    ],
};

/** Vis innholdet fra en beat, med en myk inntoning. */
function Vis({ fra, beat, children }: { fra: number; beat: number; children: ReactNode }) {
    if (beat < fra) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    );
}

function Tekst({
    x,
    y,
    children,
    str = 36,
    farge = '#0f172a',
    anker = 'middle',
    vekt = 900,
    kant = true,
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    vekt?: number;
    kant?: boolean;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={vekt}
            fill={farge}
            stroke={kant ? '#ffffff' : 'none'}
            strokeWidth={str / 4.5}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

/** Et lite menneske sett ovenfra: hode og skuldre. */
function Person({
    x,
    y,
    farge = '#64748b',
    r = 13,
}: {
    x: number;
    y: number;
    farge?: string;
    r?: number;
}) {
    return (
        <g>
            <ellipse cx={x} cy={y} rx={r * 1.5} ry={r * 0.9} fill={farge} opacity={0.55} />
            <circle cx={x} cy={y} r={r * 0.75} fill={farge} />
        </g>
    );
}

function Folk({
    x0,
    y0,
    kol,
    rader,
    dx,
    dy,
    farge,
}: {
    x0: number;
    y0: number;
    kol: number;
    rader: number;
    dx: number;
    dy: number;
    farge: string;
}) {
    const liste: ReactNode[] = [];
    for (let r = 0; r < rader; r++) {
        for (let k = 0; k < kol; k++) {
            liste.push(<Person key={`${r}-${k}`} x={x0 + k * dx} y={y0 + r * dy} farge={farge} />);
        }
    }
    return <g>{liste}</g>;
}

/** En pil som tegnes opp. */
function Pil({ d, farge, bredde = 10 }: { d: string; farge: string; bredde?: number }) {
    return (
        <motion.path
            d={d}
            fill="none"
            stroke={farge}
            strokeWidth={bredde}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1 }}
        />
    );
}

/* ----------------------------------- DELENE ---------------------------------- */

const ROM = { x: 300, y: 210, b: 1000, h: 430 };

function Delene({ beat }: { beat: number }) {
    const midtY = ROM.y + ROM.h / 2;
    const blikkX = ROM.x + ROM.b - 40;
    return (
        <g>
            <rect
                x={ROM.x}
                y={ROM.y}
                width={ROM.b}
                height={ROM.h}
                rx={10}
                fill="#ffffff"
                stroke="#334155"
                strokeWidth={12}
            />
            {beat === 0 && (
                <g>
                    {Array.from({ length: 14 }, (_, i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.1 * i }}
                        >
                            <Person x={120 + (i % 2) * 60} y={240 + i * 30} farge="#94a3b8" />
                        </motion.g>
                    ))}
                </g>
            )}
            <Vis fra={1} beat={beat}>
                <rect x={ROM.x - 8} y={midtY - 60} width={16} height={120} fill="#e2e8f0" />
                <Pil d={`M 140 ${midtY} L ${ROM.x + 60} ${midtY}`} farge="#64748b" />
                <Tekst x={ROM.x - 30} y={midtY - 80} anker="end">
                    Inngangen
                </Tekst>
                <Folk
                    x0={ROM.x + 160}
                    y0={ROM.y + 90}
                    kol={6}
                    rader={5}
                    dx={70}
                    dy={62}
                    farge="#475569"
                />
                <Tekst x={ROM.x + 335} y={ROM.y + ROM.h + 60}>
                    Folket
                </Tekst>
            </Vis>
            <Vis fra={2} beat={beat}>
                <rect x={ROM.x + 700} y={ROM.y + 50} width={90} height={60} rx={8} fill="#64748b" />
                <Tekst x={ROM.x + 745} y={ROM.y - 26}>
                    Ordet
                </Tekst>
                <Pil
                    d={`M ${ROM.x + 600} ${midtY} L ${blikkX - 70} ${midtY}`}
                    farge="#f59e0b"
                    bredde={12}
                />
                <circle
                    cx={blikkX}
                    cy={midtY}
                    r={42}
                    fill="#fbbf24"
                    stroke="#b45309"
                    strokeWidth={6}
                >
                    <animate
                        attributeName="r"
                        values="38;48;38"
                        dur="2.4s"
                        repeatCount="indefinite"
                    />
                </circle>
                <Tekst x={blikkX - 10} y={ROM.y + ROM.h + 60} farge="#b45309">
                    Blikket
                </Tekst>
            </Vis>
            {beat === 3 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <rect x={260} y={760} width={1080} height={90} rx={20} fill="#0f172a" />
                    <Tekst x={800} y={820} str={42} farge="#fde68a" kant={false}>
                        Inngang · folket · ordet · blikket
                    </Tekst>
                </motion.g>
            )}
            {beat >= 4 && (
                <g>
                    {[
                        { navn: 'Et gudebilde', farge: FARGE.hindu },
                        { navn: 'En bok', farge: FARGE.sikh },
                        { navn: 'Tom plass', farge: FARGE.islam },
                    ].map((s, i) => (
                        <motion.g
                            key={s.navn}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 * i }}
                        >
                            <rect
                                x={330 + i * 330}
                                y={750}
                                width={280}
                                height={100}
                                rx={20}
                                fill="#ffffff"
                                stroke={s.farge}
                                strokeWidth={8}
                            />
                            <Tekst x={470 + i * 330} y={814} str={38} farge={s.farge}>
                                {s.navn}
                            </Tekst>
                        </motion.g>
                    ))}
                </g>
            )}
        </g>
    );
}

/* ---------------------------------- SYNAGOGEN -------------------------------- */

function Synagogen({ beat }: { beat: number }) {
    const r = { x: 220, y: 230, b: 1000, h: 480 };
    const veggX = r.x + r.b;
    const midtY = r.y + r.h / 2;
    const bimaX = beat >= 3 ? veggX - 250 : r.x + r.b / 2;
    return (
        <g>
            <rect
                x={r.x}
                y={r.y}
                width={r.b}
                height={r.h}
                rx={10}
                fill="#ffffff"
                stroke="#334155"
                strokeWidth={12}
            />
            {/* Veggen mot Jerusalem */}
            <rect x={veggX - 8} y={r.y} width={16} height={r.h} fill={FARGE.jodisk} />
            <Pil
                d={`M ${veggX + 30} ${midtY} L ${veggX + 250} ${midtY}`}
                farge={FARGE.jodisk}
                bredde={12}
            />
            <path
                d={`M ${veggX + 250} ${midtY - 26} L ${veggX + 290} ${midtY} L ${veggX + 250} ${midtY + 26} Z`}
                fill={FARGE.jodisk}
            />
            <Tekst x={veggX + 150} y={midtY - 50} farge={FARGE.jodisk} str={34}>
                Mot
            </Tekst>
            <Tekst x={veggX + 150} y={midtY + 80} farge={FARGE.jodisk} str={34}>
                Jerusalem
            </Tekst>
            {/* Benkene */}
            {Array.from({ length: 5 }, (_, i) => (
                <g key={i}>
                    <rect
                        x={r.x + 90 + i * 85}
                        y={r.y + 100}
                        width={22}
                        height={120}
                        rx={6}
                        fill="#a16207"
                    />
                    <rect
                        x={r.x + 90 + i * 85}
                        y={r.y + 260}
                        width={22}
                        height={120}
                        rx={6}
                        fill="#a16207"
                    />
                </g>
            ))}
            {/* Skapet med torarullene */}
            <Vis fra={1} beat={beat}>
                <rect x={veggX - 90} y={midtY - 80} width={70} height={160} rx={8} fill="#1e3a8a" />
                <circle cx={veggX - 55} cy={midtY - 35} r={20} fill="#fef3c7" />
                <circle cx={veggX - 55} cy={midtY + 35} r={20} fill="#fef3c7" />
                <Tekst x={veggX - 55} y={r.y - 30} farge={FARGE.jodisk} str={34}>
                    Aron ha-kodesh
                </Tekst>
            </Vis>
            {/* Lyset som aldri slukner */}
            <Vis fra={2} beat={beat}>
                <circle
                    cx={veggX - 140}
                    cy={midtY}
                    r={26}
                    fill="#fde047"
                    stroke="#ca8a04"
                    strokeWidth={5}
                >
                    <animate
                        attributeName="opacity"
                        values="1;0.7;1"
                        dur="1.6s"
                        repeatCount="indefinite"
                    />
                </circle>
                <circle cx={veggX - 140} cy={midtY} r={60} fill="#fde047" opacity={0.25} />
            </Vis>
            {/* Bima: pulten */}
            <Vis fra={3} beat={beat}>
                {beat >= 3 && (
                    <g opacity={0.45}>
                        <rect
                            x={r.x + r.b / 2 - 50}
                            y={midtY - 50}
                            width={100}
                            height={100}
                            rx={10}
                            fill="none"
                            stroke="#475569"
                            strokeWidth={5}
                            strokeDasharray="12 10"
                        />
                        <Tekst x={r.x + r.b / 2} y={midtY + 95} str={30} farge="#475569">
                            bima før
                        </Tekst>
                    </g>
                )}
                <motion.rect
                    initial={false}
                    animate={{ x: bimaX - 50 }}
                    transition={{ duration: 1.4, ease: 'easeInOut' }}
                    y={midtY - 50}
                    width={100}
                    height={100}
                    rx={10}
                    fill={beat >= 3 ? '#0f172a' : '#64748b'}
                />
                {beat >= 3 && (
                    <Tekst x={veggX - 250} y={midtY + 95} str={30}>
                        bima i dag
                    </Tekst>
                )}
            </Vis>
            {/* Plassen til kvinnene i ortodokse synagoger */}
            <Vis fra={4} beat={beat}>
                <rect
                    x={r.x + 20}
                    y={r.y + 20}
                    width={r.b - 300}
                    height={50}
                    rx={8}
                    fill="#be185d"
                    opacity={0.85}
                />
                <Tekst
                    x={r.x + (r.b - 300) / 2 + 20}
                    y={r.y + 56}
                    str={30}
                    farge="#ffffff"
                    kant={false}
                >
                    Balkong eller eget rom
                </Tekst>
            </Vis>
            <Tekst x={r.x + 360} y={r.y + r.h + 64} str={30} farge="#64748b" vekt={700}>
                Forenklet plantegning
            </Tekst>
        </g>
    );
}

/* ----------------------------------- KIRKEN ---------------------------------- */

function Kirken({ beat }: { beat: number }) {
    const r = { x: 300, y: 300, b: 900, h: 320 };
    const midtY = r.y + r.h / 2;
    const korX = r.x + r.b;
    const prekeX = beat >= 2 ? korX - 120 : r.x + 560;
    const prekeY = beat >= 2 ? midtY : r.y + 40;
    return (
        <g>
            {/* Koret som en halvsirkel i øst */}
            <path
                d={`M ${korX} ${r.y + 40} A 120 120 0 0 1 ${korX} ${r.y + r.h - 40}`}
                fill="#fef3c7"
                stroke="#334155"
                strokeWidth={12}
            />
            <rect
                x={r.x}
                y={r.y}
                width={r.b}
                height={r.h}
                rx={6}
                fill="#ffffff"
                stroke="#334155"
                strokeWidth={12}
            />
            <rect x={korX - 6} y={r.y + 46} width={12} height={r.h - 92} fill="#fef3c7" />
            {/* Alteret */}
            <rect x={korX + 30} y={midtY - 45} width={50} height={90} rx={6} fill="#ca8a04" />
            <Tekst x={korX + 55} y={r.y - 30} farge="#a16207">
                Alteret
            </Tekst>
            {/* Benkene */}
            {Array.from({ length: 6 }, (_, i) => (
                <g key={i}>
                    <rect
                        x={r.x + 160 + i * 85}
                        y={r.y + 50}
                        width={22}
                        height={95}
                        rx={6}
                        fill="#a16207"
                    />
                    <rect
                        x={r.x + 160 + i * 85}
                        y={r.y + 175}
                        width={22}
                        height={95}
                        rx={6}
                        fill="#a16207"
                    />
                </g>
            ))}
            {/* Sola i øst */}
            <g>
                <circle cx={1450} cy={midtY} r={50} fill="#fbbf24" />
                {Array.from({ length: 8 }, (_, i) => {
                    const a = (i / 8) * Math.PI * 2;
                    return (
                        <line
                            key={i}
                            x1={1450 + Math.cos(a) * 66}
                            y1={midtY + Math.sin(a) * 66}
                            x2={1450 + Math.cos(a) * 92}
                            y2={midtY + Math.sin(a) * 92}
                            stroke="#f59e0b"
                            strokeWidth={10}
                            strokeLinecap="round"
                        />
                    );
                })}
                <Tekst x={1450} y={midtY + 160} farge="#b45309">
                    Øst
                </Tekst>
            </g>
            <Vis fra={1} beat={beat}>
                <rect x={r.x - 8} y={midtY - 55} width={16} height={110} fill="#e2e8f0" />
                <circle cx={150} cy={midtY + 40} r={40} fill="#fb923c" opacity={0.85} />
                <rect x={90} y={midtY + 40} width={120} height={50} fill="#f8fafc" />
                <Tekst x={150} y={midtY + 140} farge="#c2410c">
                    Vest
                </Tekst>
                <Tekst x={r.x + 20} y={r.y - 30} anker="start">
                    Inngangen
                </Tekst>
                <Pil
                    d={`M ${r.x + 40} ${midtY} L ${korX - 60} ${midtY}`}
                    farge="#f59e0b"
                    bredde={10}
                />
            </Vis>
            {/* Prekestolen */}
            {beat >= 2 && (
                <motion.g
                    initial={{ x: r.x + 560, y: r.y + 40 }}
                    animate={{ x: prekeX, y: prekeY }}
                    transition={{ duration: 1.6, ease: 'easeInOut' }}
                >
                    <circle
                        cx={0}
                        cy={0}
                        r={30}
                        fill={FARGE.kristen}
                        stroke="#ffffff"
                        strokeWidth={5}
                    />
                </motion.g>
            )}
            {beat >= 2 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                >
                    <Tekst x={korX - 120} y={r.y + r.h + 60} farge={FARGE.kristen}>
                        Prekestolen
                    </Tekst>
                </motion.g>
            )}
            {/* Skillet */}
            <Vis fra={3} beat={beat}>
                <rect x={korX - 40} y={r.y + 20} width={16} height={r.h - 40} fill="#0f172a" />
                <g>
                    <rect
                        x={260}
                        y={720}
                        width={520}
                        height={120}
                        rx={18}
                        fill="#ffffff"
                        stroke="#334155"
                        strokeWidth={4}
                    />
                    <line
                        x1={300}
                        y1={800}
                        x2={740}
                        y2={800}
                        stroke="#0f172a"
                        strokeWidth={14}
                        strokeLinecap="round"
                    />
                    <Tekst x={520} y={772} str={32}>
                        Katolsk og ortodoks: tydelig
                    </Tekst>
                    <rect
                        x={820}
                        y={720}
                        width={520}
                        height={120}
                        rx={18}
                        fill="#ffffff"
                        stroke="#334155"
                        strokeWidth={4}
                    />
                    <line
                        x1={860}
                        y1={800}
                        x2={1300}
                        y2={800}
                        stroke="#94a3b8"
                        strokeWidth={6}
                        strokeLinecap="round"
                        strokeDasharray="18 18"
                    />
                    <Tekst x={1080} y={772} str={32}>
                        Protestantisk: mindre tydelig
                    </Tekst>
                </g>
            </Vis>
        </g>
    );
}

/* ---------------------------------- GURDWARA --------------------------------- */

function Gurdwaraen({ beat }: { beat: number }) {
    const r = { x: 380, y: 200, b: 900, h: 500 };
    const bokX = r.x + r.b - 110;
    const midtY = r.y + 190;
    return (
        <g>
            <rect
                x={r.x}
                y={r.y}
                width={r.b}
                height={r.h}
                rx={10}
                fill="#ffffff"
                stroke="#334155"
                strokeWidth={12}
            />
            {/* Langar-rommet */}
            <rect
                x={r.x}
                y={r.y + r.h - 150}
                width={360}
                height={150}
                fill={beat >= 4 ? '#ffedd5' : '#f8fafc'}
                stroke="#334155"
                strokeWidth={6}
            />
            {beat <= 2 && (
                <Tekst x={r.x + r.b / 2 + 120} y={r.y + 120} str={40} farge="#94a3b8">
                    Gurdwara
                </Tekst>
            )}
            {beat <= 3 && (
                <Tekst x={r.x + 180} y={r.y + r.h - 64} str={30} farge="#94a3b8">
                    Langar
                </Tekst>
            )}
            {/* Flagget utenfor */}
            <Vis fra={1} beat={beat}>
                <line x1={230} y1={250} x2={230} y2={620} stroke="#475569" strokeWidth={10} />
                <path d="M 235 255 L 335 290 L 235 325 Z" fill={FARGE.sikh} />
                <Tekst x={230} y={680}>
                    Nishan sahib
                </Tekst>
            </Vis>
            {/* Boka på plattformen */}
            <Vis fra={2} beat={beat}>
                <rect
                    x={bokX - 70}
                    y={midtY - 80}
                    width={140}
                    height={160}
                    rx={14}
                    fill="#fde68a"
                    stroke="#b45309"
                    strokeWidth={6}
                />
                <rect
                    x={bokX - 32}
                    y={midtY - 40}
                    width={64}
                    height={80}
                    rx={4}
                    fill={FARGE.sikh}
                />
                <line
                    x1={bokX}
                    y1={midtY - 40}
                    x2={bokX}
                    y2={midtY + 40}
                    stroke="#ffffff"
                    strokeWidth={4}
                />
                <Tekst x={bokX} y={r.y - 26} farge="#b45309">
                    Guru Granth Sahib
                </Tekst>
                <Pil
                    d={`M ${r.x + 120} ${midtY} L ${bokX - 110} ${midtY}`}
                    farge="#f59e0b"
                    bredde={10}
                />
                <Tekst x={bokX} y={midtY + 120} str={30} farge="#b45309">
                    hevet
                </Tekst>
            </Vis>
            {/* Alle på gulvet */}
            <Vis fra={3} beat={beat}>
                <Folk
                    x0={r.x + 110}
                    y0={r.y + 70}
                    kol={7}
                    rader={4}
                    dx={78}
                    dy={66}
                    farge="#475569"
                />
                <Tekst x={r.x + 590} y={r.y + r.h - 60} str={34}>
                    Alle på gulvet
                </Tekst>
            </Vis>
            {/* Langar */}
            <Vis fra={4} beat={beat}>
                {[0, 1].map((rad) => (
                    <g key={rad}>
                        <rect
                            x={r.x + 30}
                            y={r.y + r.h - 118 + rad * 70}
                            width={300}
                            height={10}
                            rx={5}
                            fill="#c2410c"
                        />
                        {Array.from({ length: 6 }, (_, k) => (
                            <Person
                                key={k}
                                x={r.x + 55 + k * 50}
                                y={r.y + r.h - 95 + rad * 70}
                                farge="#9a3412"
                                r={11}
                            />
                        ))}
                    </g>
                ))}
                <Tekst x={r.x + 180} y={r.y + r.h + 60} farge="#c2410c">
                    Langar
                </Tekst>
            </Vis>
        </g>
    );
}

export function HelligeRomPlan({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'deler';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e2e8f0' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'deler' && <Delene beat={beat} />}
                {modus === 'synagoge' && <Synagogen beat={beat} />}
                {modus === 'kirke' && <Kirken beat={beat} />}
                {modus === 'gurdwara' && <Gurdwaraen beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
