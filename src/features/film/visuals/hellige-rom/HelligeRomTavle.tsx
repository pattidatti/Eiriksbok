import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Tavla: det som ikke er ett rom, men flere ved siden av hverandre.
 *
 * «storrelse»: de tre yngre trossamfunnene, hvor de kom fra, og hvor store de er.
 * «hus»: bahá'í-tempelet med ni dører, mormonenes to slags hus, og Rikets sal.
 * «monster»: fem plantegninger side om side: retningen, det som står fremst, skillet, og
 * mønstrene der bildene mangler.
 */

type Modus = 'storrelse' | 'hus' | 'monster';

const B = 1600;
const H = 900;

const TEKST: Record<Modus, string[]> = {
    storrelse: [
        'Tre yngre trossamfunn',
        'Hvor kom de fra?',
        'Mye mindre',
        'Kristne og muslimer: milliarder',
    ],
    hus: [
        'Bahá’í: én kuppel, ni dører',
        'Ulike veier til det samme',
        'Åpent for alle, ingen prester',
        'Mormonene: to slags hus',
        'Jehovas vitner: Rikets sal',
    ],
    monster: [
        'Plantegningene side om side',
        'Retningen',
        'Det som står fremst',
        'Skillet mellom leder og folk',
        'Der bildene mangler',
    ],
};

function Tekst({
    x,
    y,
    children,
    str = 36,
    farge = '#0f172a',
    anker = 'middle',
    vekt = 900,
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

/* --------------------------------- STØRRELSE --------------------------------- */

const SAMFUNN = [
    {
        navn: 'Bahá’í',
        farge: FARGE.bahai,
        fra: 'Sjia-islam',
        fraFarge: FARGE.islam,
        tall: 6,
        etikett: 'rundt 6 millioner',
    },
    {
        navn: 'Jehovas vitner',
        farge: FARGE.jehova,
        fra: 'Kristendommen',
        fraFarge: FARGE.kristen,
        tall: 8,
        etikett: 'vel 8 millioner',
    },
    {
        navn: 'Mormonismen',
        farge: FARGE.mormon,
        fra: 'Kristendommen',
        fraFarge: FARGE.kristen,
        tall: 15,
        etikett: 'rundt 15 millioner',
    },
];

function Storrelse({ beat }: { beat: number }) {
    return (
        <AnimatePresence mode="wait">
            {beat <= 1 ? (
                <Inn key="kort">
                    {SAMFUNN.map((s, i) => {
                        const x = 300 + i * 500;
                        return (
                            <g key={s.navn}>
                                <rect
                                    x={x - 210}
                                    y={560}
                                    width={420}
                                    height={110}
                                    rx={22}
                                    fill="#ffffff"
                                    stroke={s.farge}
                                    strokeWidth={8}
                                />
                                <Tekst x={x} y={630} farge={s.farge} str={40}>
                                    {s.navn}
                                </Tekst>
                            </g>
                        );
                    })}
                    {beat === 0 && (
                        <Inn>
                            <path
                                d="M 110 740 L 110 770 L 1490 770 L 1490 740"
                                fill="none"
                                stroke="#475569"
                                strokeWidth={8}
                            />
                            <Tekst x={800} y={830} str={36} farge="#475569">
                                Ofte satt i samme gruppe: de er unge
                            </Tekst>
                        </Inn>
                    )}
                    {beat === 1 && (
                        <Inn>
                            <rect
                                x={90}
                                y={250}
                                width={420}
                                height={100}
                                rx={22}
                                fill={FARGE.islam}
                            />
                            <Tekst x={300} y={315} farge="#ffffff" str={38}>
                                Sjia-islam
                            </Tekst>
                            <rect
                                x={740}
                                y={250}
                                width={620}
                                height={100}
                                rx={22}
                                fill={FARGE.kristen}
                            />
                            <Tekst x={1050} y={315} farge="#ffffff" str={38}>
                                Kristendommen
                            </Tekst>
                            {[
                                [300, 350, 300, 556, FARGE.islam],
                                [960, 350, 800, 556, FARGE.kristen],
                                [1140, 350, 1300, 556, FARGE.kristen],
                            ].map(([x1, y1, x2, y2, f], i) => (
                                <motion.path
                                    key={i}
                                    d={`M ${x1} ${y1} L ${x2} ${y2}`}
                                    stroke={f as string}
                                    strokeWidth={12}
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 0.9, delay: 0.3 * i }}
                                />
                            ))}
                        </Inn>
                    )}
                </Inn>
            ) : (
                <Inn key="stolper">
                    {SAMFUNN.map((s, i) => {
                        const y = 250 + i * 130;
                        return (
                            <g key={s.navn}>
                                <Tekst x={500} y={y + 50} anker="end" farge={s.farge} str={38}>
                                    {s.navn}
                                </Tekst>
                                <motion.rect
                                    x={540}
                                    y={y}
                                    height={74}
                                    rx={10}
                                    fill={s.farge}
                                    initial={{ width: 0 }}
                                    animate={{ width: s.tall * 40 }}
                                    transition={{ duration: 1, delay: 0.3 * i }}
                                />
                                <Tekst
                                    x={540 + s.tall * 40 + 24}
                                    y={y + 50}
                                    anker="start"
                                    str={34}
                                    farge="#334155"
                                    vekt={800}
                                >
                                    {s.etikett}
                                </Tekst>
                            </g>
                        );
                    })}
                    {beat >= 3 && (
                        <Inn>
                            <Tekst x={500} y={700} anker="end" farge="#0f172a" str={38}>
                                Kristne og muslimer
                            </Tekst>
                            <motion.rect
                                x={540}
                                y={650}
                                height={74}
                                fill="#0f172a"
                                initial={{ width: 0 }}
                                animate={{ width: 1060 }}
                                transition={{ duration: 1.2 }}
                            />
                            {/* Brudd: stolpen går langt ut av bildet */}
                            <path
                                d="M 1290 640 L 1310 665 L 1290 690 L 1310 715 L 1290 735 L 1330 735 L 1350 715 L 1330 690 L 1350 665 L 1330 640 Z"
                                fill="#e2e8f0"
                            />
                            <Tekst x={1060} y={790} str={40} farge="#0f172a">
                                milliarder: langt utenfor bildet
                            </Tekst>
                        </Inn>
                    )}
                </Inn>
            )}
        </AnimatePresence>
    );
}

/* ------------------------------------ HUS ------------------------------------ */

function Bahai({ beat }: { beat: number }) {
    const cx = 560;
    const cy = 500;
    const r = 250;
    const hjorner = Array.from({ length: 9 }, (_, i) => -Math.PI / 2 + (i / 9) * Math.PI * 2);
    return (
        <g>
            <polygon
                points={hjorner
                    .map((a) => `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`)
                    .join(' ')}
                fill="#ffffff"
                stroke={FARGE.bahai}
                strokeWidth={10}
            />
            <circle cx={cx} cy={cy} r={150} fill="#ede9fe" stroke={FARGE.bahai} strokeWidth={6} />
            {hjorner.map((a, i) => {
                const b = a + Math.PI / 9;
                const rr = r * Math.cos(Math.PI / 9);
                const x = cx + Math.cos(b) * rr;
                const y = cy + Math.sin(b) * rr;
                return (
                    <g key={i}>
                        <rect
                            x={x - 26}
                            y={y - 12}
                            width={52}
                            height={24}
                            rx={4}
                            fill="#fbbf24"
                            transform={`rotate(${(b * 180) / Math.PI + 90} ${x} ${y})`}
                        />
                        {beat === 0 && (
                            <Tekst
                                x={cx + Math.cos(b) * (rr + 50)}
                                y={cy + Math.sin(b) * (rr + 50) + 12}
                                str={30}
                                farge={FARGE.bahai}
                            >
                                {i + 1}
                            </Tekst>
                        )}
                        {beat === 1 && (
                            <motion.path
                                d={`M ${x} ${y} L ${cx + Math.cos(b) * 160} ${cy + Math.sin(b) * 160}`}
                                stroke="#f59e0b"
                                strokeWidth={8}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.8, delay: 0.08 * i }}
                            />
                        )}
                    </g>
                );
            })}
            <Tekst x={cx} y={cy + 14} str={36} farge={FARGE.bahai}>
                Kuppelen
            </Tekst>
            <g>
                {beat === 0 && (
                    <Inn>
                        <Tekst x={1220} y={330} str={40}>
                            14 templer i verden
                        </Tekst>
                        {Array.from({ length: 14 }, (_, i) => (
                            <g
                                key={i}
                                transform={`translate(${980 + (i % 7) * 80} ${400 + Math.floor(i / 7) * 90})`}
                            >
                                <path
                                    d="M -28 30 L -28 0 A 28 28 0 0 1 28 0 L 28 30 Z"
                                    fill={FARGE.bahai}
                                />
                            </g>
                        ))}
                    </Inn>
                )}
                {beat === 1 && (
                    <Inn>
                        <Tekst x={1200} y={390} str={36} farge={FARGE.bahai}>
                            Kuppelen:
                        </Tekst>
                        <Tekst x={1200} y={440} str={36}>
                            Gud og menneskene hører sammen
                        </Tekst>
                        <Tekst x={1200} y={540} str={36} farge="#b45309">
                            Ni dører:
                        </Tekst>
                        <Tekst x={1200} y={590} str={36}>
                            ulike veier til det samme
                        </Tekst>
                    </Inn>
                )}
                {beat === 2 && (
                    <Inn>
                        <rect x={950} y={300} width={520} height={110} rx={22} fill={FARGE.bahai} />
                        <Tekst x={1210} y={370} str={38} farge="#ffffff">
                            Åpent for alle
                        </Tekst>
                        <rect
                            x={950}
                            y={430}
                            width={520}
                            height={110}
                            rx={22}
                            fill="#ffffff"
                            stroke={FARGE.bahai}
                            strokeWidth={6}
                        />
                        <Tekst x={1210} y={500} str={38} farge={FARGE.bahai}>
                            Ingen prester
                        </Tekst>
                        <path
                            d="M 1020 720 L 1020 640 L 1080 600 L 1140 640 L 1140 720 Z"
                            fill="#94a3b8"
                        />
                        <Tekst x={1160} y={670} anker="start" str={32}>
                            De fleste møtene:
                        </Tekst>
                        <Tekst x={1160} y={712} anker="start" str={32} vekt={700}>
                            vanlige hus, også i Oslo
                        </Tekst>
                    </Inn>
                )}
            </g>
        </g>
    );
}

function Mormon() {
    return (
        <Inn>
            {/* Menighetshus */}
            <path
                d="M 230 700 L 230 470 L 430 360 L 630 470 L 630 700 Z"
                fill="#ffffff"
                stroke={FARGE.mormon}
                strokeWidth={10}
            />
            <rect x={395} y={590} width={70} height={110} fill={FARGE.mormon} />
            <Tekst x={430} y={770} farge={FARGE.mormon} str={40}>
                Menighetshus
            </Tekst>
            <Tekst x={430} y={820} str={32} vekt={700}>
                vanlige møter
            </Tekst>
            {/* Tempel */}
            <rect
                x={970}
                y={430}
                width={400}
                height={270}
                fill="#ffffff"
                stroke={FARGE.mormon}
                strokeWidth={10}
            />
            <path
                d="M 1150 430 L 1150 300 L 1170 220 L 1190 300 L 1190 430 Z"
                fill={FARGE.mormon}
            />
            <rect x={1135} y={590} width={70} height={110} fill="#334155" />
            {/* Låsen */}
            <rect x={1240} y={560} width={70} height={56} rx={8} fill="#b45309" />
            <path
                d="M 1255 560 L 1255 538 A 20 20 0 0 1 1295 538 L 1295 560"
                fill="none"
                stroke="#b45309"
                strokeWidth={9}
            />
            <Tekst x={1170} y={770} farge={FARGE.mormon} str={40}>
                Tempel
            </Tekst>
            <Tekst x={1170} y={820} str={32} vekt={700}>
                bare forberedte medlemmer
            </Tekst>
        </Inn>
    );
}

function RiketsSal() {
    return (
        <Inn>
            <rect
                x={330}
                y={240}
                width={940}
                height={480}
                rx={14}
                fill="#ffffff"
                stroke={FARGE.jehova}
                strokeWidth={10}
            />
            {/* Det eneste på veggen */}
            <rect
                x={640}
                y={280}
                width={320}
                height={90}
                rx={8}
                fill="#f1f5f9"
                stroke={FARGE.jehova}
                strokeWidth={5}
            />
            <Tekst x={800} y={338} str={32} farge={FARGE.jehova}>
                Årets bibelvers
            </Tekst>
            <rect x={760} y={420} width={80} height={60} rx={6} fill={FARGE.jehova} />
            {Array.from({ length: 3 }, (_, r) =>
                Array.from({ length: 8 }, (_, k) => (
                    <rect
                        key={`${r}-${k}`}
                        x={440 + k * 95}
                        y={530 + r * 55}
                        width={60}
                        height={34}
                        rx={6}
                        fill="#cbd5e1"
                    />
                ))
            )}
            <Tekst x={800} y={790} str={36}>
                For å lese Bibelen sammen, uten pynt
            </Tekst>
        </Inn>
    );
}

/* ---------------------------------- MØNSTERET -------------------------------- */

const KORT = [
    {
        navn: 'Moské',
        farge: FARGE.islam,
        retning: 'mot Mekka',
        fremst: 'tom bue',
        skille: null,
        under: null,
    },
    {
        navn: 'Synagoge',
        farge: FARGE.jodisk,
        retning: 'mot Jerusalem',
        fremst: 'toraskapet',
        skille: null,
        under: null,
    },
    {
        navn: 'Kirke',
        farge: FARGE.kristen,
        retning: 'mot øst',
        fremst: 'bord: alteret',
        skille: 'tydelig skille',
        under: 'katolsk, ortodoks',
    },
    {
        navn: 'Hindutempel',
        farge: FARGE.hindu,
        retning: 'innover',
        fremst: 'gudebilde',
        skille: null,
        under: null,
    },
    {
        navn: 'Gurdwara',
        farge: FARGE.sikh,
        retning: 'mot boka',
        fremst: 'bok',
        skille: 'alle på gulvet',
        under: null,
    },
];

function Monster({ beat }: { beat: number }) {
    return (
        <g>
            {KORT.map((k, i) => {
                const x = 30 + i * 312;
                const b = 290;
                const lys =
                    beat <= 2 ||
                    (beat === 3 && k.skille !== null) ||
                    (beat === 4 && k.navn === 'Moské');
                const planY = 300;
                const morkt = k.navn === 'Hindutempel';
                return (
                    <motion.g
                        key={k.navn}
                        animate={{ opacity: lys ? 1 : 0.3 }}
                        transition={{ duration: 0.5 }}
                    >
                        <rect x={x} y={200} width={b} height={560} rx={22} fill="#ffffff" />
                        <Tekst x={x + b / 2} y={258} farge={k.farge} str={36}>
                            {k.navn}
                        </Tekst>
                        <rect
                            x={x + 30}
                            y={planY}
                            width={b - 60}
                            height={180}
                            rx={6}
                            fill={morkt && beat >= 1 ? '#e7e5e4' : '#f8fafc'}
                            stroke={k.farge}
                            strokeWidth={6}
                        />
                        {morkt && beat >= 1 && (
                            <rect
                                x={x + 190}
                                y={planY + 55}
                                width={64}
                                height={70}
                                fill="#292524"
                            />
                        )}
                        {beat >= 1 && (
                            <Inn forsinkelse={0.15 * i}>
                                <path
                                    d={`M ${x + 55} ${planY + 90} L ${x + 180} ${planY + 90}`}
                                    stroke={k.farge}
                                    strokeWidth={10}
                                    strokeLinecap="round"
                                />
                                <path
                                    d={`M ${x + 175} ${planY + 72} L ${x + 200} ${planY + 90} L ${x + 175} ${planY + 108} Z`}
                                    fill={k.farge}
                                />
                                <Tekst x={x + b / 2} y={540} str={30} farge={k.farge}>
                                    {k.retning}
                                </Tekst>
                            </Inn>
                        )}
                        {beat >= 2 && (
                            <Inn forsinkelse={0.15 * i}>
                                <circle
                                    cx={x + 222}
                                    cy={planY + 90}
                                    r={20}
                                    fill={k.navn === 'Moské' ? '#ffffff' : '#fbbf24'}
                                    stroke="#b45309"
                                    strokeWidth={k.navn === 'Moské' ? 6 : 4}
                                />
                                <Tekst x={x + b / 2} y={600} str={30}>
                                    {k.fremst}
                                </Tekst>
                            </Inn>
                        )}
                        {beat >= 3 && k.skille && (
                            <Inn>
                                <Tekst x={x + b / 2} y={660} str={30} farge="#b91c1c">
                                    {k.skille}
                                </Tekst>
                                {k.under && (
                                    <Tekst
                                        x={x + b / 2}
                                        y={698}
                                        str={26}
                                        farge="#b91c1c"
                                        vekt={800}
                                    >
                                        {k.under}
                                    </Tekst>
                                )}
                            </Inn>
                        )}
                        {beat >= 4 && k.navn === 'Moské' && (
                            <Inn>
                                {Array.from({ length: 6 }, (_, j) => (
                                    <g
                                        key={j}
                                        transform={`translate(${x + 60 + j * 34} ${planY + 18})`}
                                    >
                                        <rect
                                            x={-9}
                                            y={-9}
                                            width={18}
                                            height={18}
                                            fill={FARGE.islam}
                                        />
                                        <rect
                                            x={-9}
                                            y={-9}
                                            width={18}
                                            height={18}
                                            fill="#1d4ed8"
                                            transform="rotate(45)"
                                            opacity={0.7}
                                        />
                                    </g>
                                ))}
                                <Tekst x={x + b / 2} y={720} str={30} farge={FARGE.islam}>
                                    skrift og mønstre
                                </Tekst>
                            </Inn>
                        )}
                    </motion.g>
                );
            })}
        </g>
    );
}

export function HelligeRomTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'storrelse';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e2e8f0' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'storrelse' && <Storrelse beat={beat} />}
                {modus === 'hus' && (
                    <AnimatePresence mode="wait">
                        {beat <= 2 && (
                            <Inn key="bahai">
                                <Bahai beat={beat} />
                            </Inn>
                        )}
                        {beat === 3 && <Mormon key="mormon" />}
                        {beat >= 4 && <RiketsSal key="jv" />}
                    </AnimatePresence>
                )}
                {modus === 'monster' && <Monster beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
