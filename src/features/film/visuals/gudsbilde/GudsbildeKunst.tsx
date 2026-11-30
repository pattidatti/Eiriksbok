import { type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Hva du får lov til å tegne, i tre modus:
 * - islam: en tom bue som fylles med stjernemønster. Til høyre forbudet, hvor det står,
 *   begrunnelsen og hvor strengt det tolkes.
 * - sikh: Ik Onkar, en tom ramme (Gud har ingen form) og de ti guruene rundt.
 * - vegger: tre vegger side om side. Ansikter, mønster og skrift, guruene.
 */

type Modus = 'islam' | 'sikh' | 'vegger';

const B = 1600;
const H = 900;

const TEKST: Record<Modus, string[]> = {
    islam: [
        'Islam: ingen bilder av levende vesener',
        'Mønstre i stedet for ansikter',
        'Hvor står forbudet?',
        'Begrunnelsen',
        'Hvor strengt?',
    ],
    sikh: ['Sikhismen', 'Gud: ingen form', 'De ti guruene', 'Én gud, mer mot det upersonlige'],
    vegger: [
        'Hva er på veggen?',
        'Ansikter, eller mønster og skrift',
        'Guruene, ikke Gud',
        'Kunsten røper ofte gudsbildet',
    ],
};

function Tekst({
    x,
    y,
    children,
    str = 36,
    farge = '#0f172a',
    anker = 'middle',
    vekt = 800,
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    vekt?: number;
}) {
    return (
        <text x={x} y={y} textAnchor={anker} fontSize={str} fontWeight={vekt} fill={farge}>
            {children}
        </text>
    );
}

function Inn({ children, forsinkelse = 0 }: { children: ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** Åttetakket stjerne: to kvadrater, det ene dreid 45 grader. */
function stjerne(cx: number, cy: number, r: number) {
    const p: string[] = [];
    for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const rr = i % 2 === 0 ? r : r * 0.62;
        p.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
    }
    return p.join(' ');
}

/** Stjernemønster i et rektangel, klippet med `klipp`. Radene kommer inn ovenfra. */
function Monster({
    x0,
    y0,
    w,
    h,
    s,
    klipp,
}: {
    x0: number;
    y0: number;
    w: number;
    h: number;
    s: number;
    klipp: string;
}) {
    const rader = Math.ceil(h / s) + 1;
    const kol = Math.ceil(w / s) + 1;
    return (
        <g clipPath={`url(#${klipp})`}>
            <rect x={x0} y={y0} width={w} height={h} fill="#134e4a" />
            {Array.from({ length: rader }, (_, j) => (
                <motion.g
                    key={j}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.08 * j, duration: 0.5 }}
                >
                    {Array.from({ length: kol }, (_, i) => {
                        const cx = x0 + i * s;
                        const cy = y0 + j * s;
                        return (
                            <g key={i}>
                                <polygon
                                    points={stjerne(cx, cy, s * 0.48)}
                                    fill={(i + j) % 2 === 0 ? '#2dd4bf' : '#fbbf24'}
                                    stroke="#0f766e"
                                    strokeWidth={3}
                                />
                                <polygon points={stjerne(cx, cy, s * 0.2)} fill="#f0fdfa" />
                                <polygon
                                    points={`${cx + s / 2},${cy - s * 0.18} ${cx + s / 2 + s * 0.18},${cy} ${cx + s / 2},${cy + s * 0.18} ${cx + s / 2 - s * 0.18},${cy}`}
                                    fill="#1d4ed8"
                                />
                            </g>
                        );
                    })}
                </motion.g>
            ))}
        </g>
    );
}

/** En bue med spiss topp (som i en moské), som sti. */
function bue(x0: number, y0: number, w: number, h: number) {
    const topp = y0;
    const skulder = y0 + w * 0.55;
    return `M ${x0} ${y0 + h} L ${x0} ${skulder} Q ${x0} ${topp + w * 0.12} ${x0 + w / 2} ${topp} Q ${x0 + w} ${topp + w * 0.12} ${x0 + w} ${skulder} L ${x0 + w} ${y0 + h} Z`;
}

/** Et enkelt ansikt: hode, øyne, munn og skuldre. */
function Ansikt({
    x,
    y,
    s = 1,
    farge = '#f5d0a9',
}: {
    x: number;
    y: number;
    s?: number;
    farge?: string;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M -110 150 Q -110 60 0 60 Q 110 60 110 150 Z" fill="#64748b" />
            <ellipse cx={0} cy={-10} rx={64} ry={78} fill={farge} />
            <path
                d="M -64 -30 Q -60 -96 0 -94 Q 60 -96 64 -30 Q 40 -70 0 -66 Q -40 -70 -64 -30 Z"
                fill="#78350f"
            />
            <circle cx={-24} cy={-8} r={8} fill="#1e293b" />
            <circle cx={24} cy={-8} r={8} fill="#1e293b" />
            <path d="M -22 30 Q 0 46 22 30" stroke="#9a3412" strokeWidth={6} fill="none" />
        </g>
    );
}

/** Et portrett i ramme med en enkel silhuett, til guruene. */
function Portrett({ x, y, nr, w = 110 }: { x: number; y: number; nr?: number; w?: number }) {
    const h = w * 1.3;
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect
                x={-w / 2}
                y={-h / 2}
                width={w}
                height={h}
                rx={8}
                fill="#fff7ed"
                stroke="#b45309"
                strokeWidth={6}
            />
            <circle cx={0} cy={-h * 0.12} r={w * 0.2} fill={FARGE.sikhisme} />
            <path
                d={`M ${-w * 0.34} ${h * 0.42} Q ${-w * 0.34} ${h * 0.1} 0 ${h * 0.1} Q ${w * 0.34} ${h * 0.1} ${w * 0.34} ${h * 0.42} Z`}
                fill={FARGE.sikhisme}
            />
            {nr !== undefined && (
                <Tekst x={0} y={h / 2 + 40} str={30}>
                    {nr}
                </Tekst>
            )}
        </g>
    );
}

function Kryss({ x, y, str = 70 }: { x: number; y: number; str?: number }) {
    return (
        <Tekst x={x} y={y} str={str} farge="#dc2626" vekt={900}>
            ✕
        </Tekst>
    );
}

function Hake({ x, y, str = 70 }: { x: number; y: number; str?: number }) {
    return (
        <Tekst x={x} y={y} str={str} farge="#16a34a" vekt={900}>
            ✓
        </Tekst>
    );
}

function Kort({
    x,
    y,
    w,
    h,
    children,
}: {
    x: number;
    y: number;
    w: number;
    h: number;
    children: ReactNode;
}) {
    return (
        <g>
            <rect x={x} y={y} width={w} height={h} rx={22} fill="#ffffff" opacity={0.96} />
            {children}
        </g>
    );
}

function Islam({ beat }: { beat: number }) {
    const bx = 150;
    const by = 180;
    const bw = 560;
    const bh = 680;
    return (
        <g>
            <defs>
                <clipPath id="gb-bue">
                    <path d={bue(bx, by, bw, bh)} />
                </clipPath>
            </defs>
            <path d={bue(bx - 24, by - 24, bw + 48, bh + 24)} fill="#d6d3d1" />
            <path d={bue(bx, by, bw, bh)} fill="#f5f5f4" />
            {beat >= 1 && <Monster x0={bx} y0={by} w={bw} h={bh} s={80} klipp="gb-bue" />}
            <AnimatePresence mode="wait">
                {beat === 0 && (
                    <Inn key="b0">
                        <Kort x={820} y={220} w={700} h={560}>
                            <Ansikt x={1060} y={470} s={1.4} />
                            <Kryss x={1330} y={500} str={120} />
                            <Tekst x={1170} y={740} str={36}>
                                bilder av levende vesener
                            </Tekst>
                        </Kort>
                    </Inn>
                )}
                {beat === 1 && (
                    <Inn key="b1">
                        <Kort x={820} y={330} w={700} h={280}>
                            <Tekst x={1170} y={440} str={46}>
                                mønstre og
                            </Tekst>
                            <Tekst x={1170} y={510} str={46}>
                                geometriske former
                            </Tekst>
                        </Kort>
                    </Inn>
                )}
                {beat === 2 && (
                    <Inn key="b2">
                        <Kort x={820} y={210} w={700} h={210}>
                            <Tekst x={860} y={300} anker="start" str={48} vekt={900}>
                                Koranen
                            </Tekst>
                            <Tekst x={860} y={360} anker="start" str={30} farge="#475569">
                                forbudet står ikke her
                            </Tekst>
                            <Kryss x={1440} y={340} />
                        </Kort>
                        <Kort x={820} y={460} w={700} h={280}>
                            <Tekst x={860} y={550} anker="start" str={48} vekt={900}>
                                Hadith
                            </Tekst>
                            <Tekst x={860} y={610} anker="start" str={30} farge="#475569">
                                fortellingene om hva
                            </Tekst>
                            <Tekst x={860} y={650} anker="start" str={30} farge="#475569">
                                Muhammad sa og gjorde
                            </Tekst>
                            <Hake x={1440} y={610} />
                        </Kort>
                    </Inn>
                )}
                {beat === 3 && (
                    <Inn key="b3">
                        <Kort x={820} y={300} w={700} h={330}>
                            <Tekst x={1170} y={400} str={44}>
                                Bare Gud kan
                            </Tekst>
                            <Tekst x={1170} y={470} str={44}>
                                skape noe levende
                            </Tekst>
                            <Tekst x={1170} y={560} str={30} farge="#475569">
                                begrunnelsen for forbudet
                            </Tekst>
                        </Kort>
                    </Inn>
                )}
                {beat >= 4 && (
                    <Inn key="b4">
                        <Kort x={790} y={190} w={760} h={400}>
                            <Tekst x={1170} y={260} str={34}>
                                Muslimer er ikke enige
                            </Tekst>
                            <defs>
                                <linearGradient id="gb-streng" x1="0" x2="1" y1="0" y2="0">
                                    <stop offset="0" stopColor="#0f766e" />
                                    <stop offset="1" stopColor="#99f6e4" />
                                </linearGradient>
                            </defs>
                            <rect
                                x={850}
                                y={310}
                                width={640}
                                height={36}
                                rx={18}
                                fill="url(#gb-streng)"
                            />
                            <Tekst x={850} y={400} anker="start" str={30} vekt={900}>
                                strengest
                            </Tekst>
                            <Tekst x={1490} y={400} anker="end" str={30} vekt={900}>
                                mildere
                            </Tekst>
                            <Tekst x={850} y={450} anker="start" str={30} farge={FARGE.islam}>
                                sunni-islam
                            </Tekst>
                            <Tekst x={1490} y={450} anker="end" str={30} farge={FARGE.islam}>
                                sjia-islam,
                            </Tekst>
                            <Tekst x={1490} y={490} anker="end" str={30} farge={FARGE.islam}>
                                sufismen
                            </Tekst>
                        </Kort>
                        <Inn forsinkelse={0.8}>
                            <Kort x={790} y={620} w={760} h={220}>
                                <rect
                                    x={830}
                                    y={655}
                                    width={150}
                                    height={150}
                                    rx={6}
                                    fill="#fef3c7"
                                    stroke="#92400e"
                                    strokeWidth={5}
                                />
                                <circle cx={905} cy={710} r={22} fill="#92400e" />
                                <path
                                    d="M 870 790 Q 870 740 905 740 Q 940 740 940 790 Z"
                                    fill="#92400e"
                                />
                                <Tekst x={1010} y={720} anker="start" str={32}>
                                    Gamle bokmalerier:
                                </Tekst>
                                <Tekst x={1010} y={770} anker="start" str={32}>
                                    profeter ble tegnet
                                </Tekst>
                            </Kort>
                        </Inn>
                    </Inn>
                )}
            </AnimatePresence>
        </g>
    );
}

const GURU_PLASS: [number, number][] = [
    [180, 340],
    [330, 340],
    [480, 340],
    [255, 610],
    [405, 610],
    [1120, 340],
    [1270, 340],
    [1420, 340],
    [1195, 610],
    [1345, 610],
];

function Sikh({ beat }: { beat: number }) {
    return (
        <g>
            <AnimatePresence mode="wait">
                {beat === 0 && (
                    <Inn key="ik">
                        <Tekst x={800} y={480} str={150} farge={FARGE.sikhisme} vekt={900}>
                            Ik Onkar
                        </Tekst>
                        <Tekst x={800} y={590} str={56}>
                            betyr: én gud
                        </Tekst>
                    </Inn>
                )}
                {(beat === 1 || beat === 2) && (
                    <Inn key="ramme">
                        <Tekst x={800} y={230} str={38} farge={FARGE.sikhisme}>
                            Ik Onkar: én gud
                        </Tekst>
                        <rect
                            x={640}
                            y={270}
                            width={320}
                            height={420}
                            rx={10}
                            fill="#ffffff"
                            stroke="#ca8a04"
                            strokeWidth={14}
                        />
                        <Tekst x={800} y={460} str={40} farge="#94a3b8">
                            ingen form
                        </Tekst>
                        <Tekst x={800} y={760} str={34}>
                            verken mann eller kvinne
                        </Tekst>
                        <Tekst x={800} y={810} str={34}>
                            kan ikke tegnes
                        </Tekst>
                    </Inn>
                )}
                {beat >= 3 && (
                    <Inn key="akse">
                        <line
                            x1={560}
                            y1={220}
                            x2={560}
                            y2={800}
                            stroke="#334155"
                            strokeWidth={6}
                        />
                        <Tekst x={590} y={250} anker="start" str={32}>
                            Personlig og nær
                        </Tekst>
                        <Tekst x={590} y={800} anker="start" str={32}>
                            Upersonlig kraft
                        </Tekst>
                        <rect x={460} y={340} width={200} height={70} rx={16} fill={FARGE.islam} />
                        <Tekst x={560} y={388} str={36} farge="#ffffff" vekt={900}>
                            Islam
                        </Tekst>
                        <rect
                            x={440}
                            y={570}
                            width={240}
                            height={70}
                            rx={16}
                            fill={FARGE.sikhisme}
                        />
                        <Tekst x={560} y={618} str={36} farge="#ffffff" vekt={900}>
                            Sikhisme
                        </Tekst>
                        <Kort x={800} y={540} w={680} h={130}>
                            <Tekst x={1140} y={620} str={36}>
                                Mange sikher: Gud er nær
                            </Tekst>
                        </Kort>
                    </Inn>
                )}
            </AnimatePresence>
            {beat === 2 &&
                GURU_PLASS.map(([x, y], i) => (
                    <Inn key={i} forsinkelse={0.12 * i}>
                        <Portrett x={x} y={y} nr={i + 1} />
                    </Inn>
                ))}
        </g>
    );
}

function Vegger({ beat }: { beat: number }) {
    const vegg = [70, 580, 1090];
    const w = 440;
    const y0 = 190;
    const h = 520;
    return (
        <g>
            <defs>
                <clipPath id="gb-vegg2">
                    <rect x={vegg[1] + 30} y={y0 + 30} width={w - 60} height={300} rx={10} />
                </clipPath>
            </defs>
            {vegg.map((x) => (
                <rect
                    key={x}
                    x={x}
                    y={y0}
                    width={w}
                    height={h}
                    rx={18}
                    fill="#f5f5f4"
                    stroke="#d6d3d1"
                    strokeWidth={6}
                />
            ))}
            {beat >= 1 && (
                <Inn>
                    <rect
                        x={vegg[0] + 80}
                        y={y0 + 40}
                        width={w - 160}
                        height={360}
                        rx={8}
                        fill="#fde68a"
                        stroke="#92400e"
                        strokeWidth={8}
                    />
                    <Ansikt x={vegg[0] + w / 2} y={y0 + 220} s={1.05} />
                    <Monster
                        x0={vegg[1] + 30}
                        y0={y0 + 30}
                        w={w - 60}
                        h={300}
                        s={64}
                        klipp="gb-vegg2"
                    />
                    {[0, 1, 2].map((i) => (
                        <path
                            key={i}
                            d={`M ${vegg[1] + 50} ${y0 + 380 + i * 40} q 30 -24 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0`}
                            stroke="#0f766e"
                            strokeWidth={7}
                            fill="none"
                        />
                    ))}
                </Inn>
            )}
            {beat >= 2 && (
                <Inn>
                    {Array.from({ length: 10 }, (_, i) => (
                        <Portrett
                            key={i}
                            x={vegg[2] + 60 + (i % 5) * 80}
                            y={y0 + 90 + Math.floor(i / 5) * 130}
                            w={64}
                        />
                    ))}
                    <rect
                        x={vegg[2] + 140}
                        y={y0 + 320}
                        width={160}
                        height={170}
                        rx={6}
                        fill="#ffffff"
                        stroke="#ca8a04"
                        strokeWidth={8}
                    />
                    <Tekst x={vegg[2] + 220} y={y0 + 418} str={30} farge="#94a3b8">
                        Gud
                    </Tekst>
                </Inn>
            )}
            {beat >= 1 && (
                <Inn>
                    <Tekst x={vegg[0] + w / 2} y={y0 + h + 70} str={34}>
                        Noen tradisjoner:
                    </Tekst>
                    <Tekst x={vegg[0] + w / 2} y={y0 + h + 115} str={34}>
                        ansikter
                    </Tekst>
                    <Tekst x={vegg[1] + w / 2} y={y0 + h + 70} str={34} farge={FARGE.islam}>
                        Islam:
                    </Tekst>
                    <Tekst x={vegg[1] + w / 2} y={y0 + h + 115} str={34} farge={FARGE.islam}>
                        mønstre og skrift
                    </Tekst>
                </Inn>
            )}
            {beat >= 2 && (
                <Inn>
                    <Tekst x={vegg[2] + w / 2} y={y0 + h + 70} str={34} farge={FARGE.sikhisme}>
                        Sikhismen:
                    </Tekst>
                    <Tekst x={vegg[2] + w / 2} y={y0 + h + 115} str={34} farge={FARGE.sikhisme}>
                        guruene, ikke Gud
                    </Tekst>
                </Inn>
            )}
            {beat >= 3 && (
                <Inn>
                    {vegg.map((x) => (
                        <rect
                            key={x}
                            x={x - 12}
                            y={y0 - 12}
                            width={w + 24}
                            height={h + 24}
                            rx={26}
                            fill="none"
                            stroke="#facc15"
                            strokeWidth={10}
                        />
                    ))}
                </Inn>
            )}
            {beat === 0 && (
                <Inn>
                    {vegg.map((x) => (
                        <Tekst key={x} x={x + w / 2} y={y0 + h / 2 + 40} str={120} farge="#cbd5e1">
                            ?
                        </Tekst>
                    ))}
                </Inn>
            )}
        </g>
    );
}

export function GudsbildeKunst({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'islam';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e7e5e4' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'islam' && <Islam beat={beat} />}
                {modus === 'sikh' && <Sikh beat={beat} />}
                {modus === 'vegger' && <Vegger beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
