import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE, NEI } from './felles';

/**
 * Tre ting som står ved siden av hverandre i 2D.
 *
 * «strenghet»: tre kort for ortodokse, konservative og reformjøder.
 * «faste»: kristendommen. Apostelmøtets tre ting, blodet som er borte i dag, kalenderen med
 * fastetidene, og brødet og vinen i nattverden.
 * «medlemmer»: de tre nyere bevegelsene, hvor de kom fra, og hvor mange medlemmer de har.
 */

type Modus = 'strenghet' | 'faste' | 'medlemmer';

const B = 1600;
const H = 900;

const TEKST: Record<Modus, string[]> = {
    strenghet: [
        'Hvor strengt følges kosher?',
        'Ortodokse jøder',
        'Konservative jøder',
        'Reformjøder',
    ],
    faste: [
        'Kristendommen: nesten ingen matregler',
        'Den første kirken',
        'I dag',
        'Til gjengjeld: kalenderen',
        'Ulikt fra kirke til kirke',
        'Nattverden',
    ],
    medlemmer: [
        'Tre nyere bevegelser',
        'Hvor de kom fra',
        'Hvor mange medlemmer?',
        'Få matregler, men tydelige',
    ],
};

function Inn({ children, k }: { children: ReactNode; k: string }) {
    return (
        <motion.g
            key={k}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
        >
            {children}
        </motion.g>
    );
}

/** Kort med avrundede hjørner og en farget topplist. */
function Kort({
    x,
    y,
    b,
    h,
    farge,
    dempet,
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    farge: string;
    dempet?: boolean;
}) {
    return (
        <g opacity={dempet ? 0.45 : 1}>
            <rect x={x} y={y} width={b} height={h} rx={28} fill="#ffffff" />
            <rect x={x} y={y} width={b} height={18} rx={9} fill={farge} />
        </g>
    );
}

/* ------------------------------------ STRENGHET ----------------------------------- */

function Kjele({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            <rect x={x - 46} y={y - 40} width={92} height={74} rx={10} fill="#cbd5e1" />
            <rect x={x - 54} y={y - 52} width={108} height={16} rx={8} fill={farge} />
            <circle cx={x} cy={y - 60} r={9} fill={farge} />
        </g>
    );
}

function Strenghet({ beat }: { beat: number }) {
    const KOL = [
        { x: 110, navn: 'Ortodokse', fra: 1, farge: FARGE.jodisk },
        { x: 590, navn: 'Konservative', fra: 2, farge: '#0891b2' },
        { x: 1070, navn: 'Reformjøder', fra: 3, farge: '#64748b' },
    ];
    return (
        <g>
            {KOL.map((k) => {
                const vis = beat >= k.fra;
                const cx = k.x + 210;
                return (
                    <g key={k.navn}>
                        <Kort x={k.x} y={190} b={420} h={600} farge={k.farge} dempet={!vis} />
                        <text
                            x={cx}
                            y={280}
                            textAnchor="middle"
                            fontSize={48}
                            fontWeight={900}
                            fill={k.farge}
                        >
                            {k.navn}
                        </text>
                        {!vis && (
                            <text
                                x={cx}
                                y={520}
                                textAnchor="middle"
                                fontSize={140}
                                fontWeight={900}
                                fill="#cbd5e1"
                            >
                                ?
                            </text>
                        )}
                        <AnimatePresence>
                            {vis && k.fra === 1 && (
                                <Inn k="o">
                                    <Kjele x={cx - 75} y={480} farge={NEI} />
                                    <Kjele x={cx + 75} y={480} farge="#2563eb" />
                                    <text
                                        x={cx - 75}
                                        y={560}
                                        textAnchor="middle"
                                        fontSize={32}
                                        fontWeight={700}
                                        fill="#475569"
                                    >
                                        kjøtt
                                    </text>
                                    <text
                                        x={cx + 75}
                                        y={560}
                                        textAnchor="middle"
                                        fontSize={32}
                                        fontWeight={700}
                                        fill="#475569"
                                    >
                                        melk
                                    </text>
                                    <text
                                        x={cx}
                                        y={680}
                                        textAnchor="middle"
                                        fontSize={44}
                                        fontWeight={900}
                                        fill="#0f172a"
                                    >
                                        Strengest
                                    </text>
                                </Inn>
                            )}
                            {vis && k.fra === 2 && (
                                <Inn k="k">
                                    <circle cx={cx} cy={390} r={34} fill="#0891b2" />
                                    <path
                                        d={`M ${cx - 46} 480 Q ${cx} 410 ${cx + 46} 480 Z`}
                                        fill="#0891b2"
                                    />
                                    <path
                                        d={`M ${cx} 500 L ${cx} 540 M ${cx} 540 L ${cx - 80} 590 M ${cx} 540 L ${cx + 80} 590`}
                                        stroke="#0891b2"
                                        strokeWidth={10}
                                        strokeLinecap="round"
                                        fill="none"
                                    />
                                    <circle cx={cx - 80} cy={590} r={14} fill="#0891b2" />
                                    <circle cx={cx + 80} cy={590} r={14} fill="#0891b2" />
                                    <text
                                        x={cx}
                                        y={680}
                                        textAnchor="middle"
                                        fontSize={44}
                                        fontWeight={900}
                                        fill="#0f172a"
                                    >
                                        Hver enkelt
                                    </text>
                                    <text
                                        x={cx}
                                        y={735}
                                        textAnchor="middle"
                                        fontSize={44}
                                        fontWeight={900}
                                        fill="#0f172a"
                                    >
                                        velger selv
                                    </text>
                                </Inn>
                            )}
                            {vis && k.fra === 3 && (
                                <Inn k="r">
                                    <rect
                                        x={cx - 80}
                                        y={350}
                                        width={160}
                                        height={210}
                                        rx={12}
                                        fill="#f1f5f9"
                                        stroke="#94a3b8"
                                        strokeWidth={4}
                                    />
                                    {[395, 440, 485, 530].map((y) => (
                                        <rect
                                            key={y}
                                            x={cx - 55}
                                            y={y}
                                            width={110}
                                            height={12}
                                            rx={6}
                                            fill="#94a3b8"
                                        />
                                    ))}
                                    <text
                                        x={cx}
                                        y={680}
                                        textAnchor="middle"
                                        fontSize={44}
                                        fontWeight={900}
                                        fill="#0f172a"
                                    >
                                        Ikke noe
                                    </text>
                                    <text
                                        x={cx}
                                        y={735}
                                        textAnchor="middle"
                                        fontSize={44}
                                        fontWeight={900}
                                        fill="#0f172a"
                                    >
                                        man må følge
                                    </text>
                                </Inn>
                            )}
                        </AnimatePresence>
                    </g>
                );
            })}
        </g>
    );
}

/* ------------------------------------ FASTE ----------------------------------- */

function Rad({
    y,
    tekst,
    farge,
    borte,
}: {
    y: number;
    tekst: string;
    farge: string;
    borte?: boolean;
}) {
    return (
        <g>
            <circle cx={250} cy={y} r={26} fill={borte ? '#cbd5e1' : farge} />
            <text
                x={300}
                y={y + 15}
                fontSize={44}
                fontWeight={800}
                fill={borte ? '#94a3b8' : '#0f172a'}
            >
                {tekst}
            </text>
            {borte && (
                <text x={300} y={y + 62} fontSize={32} fontWeight={700} fill="#64748b">
                    stort sett borte i dag
                </text>
            )}
        </g>
    );
}

function Fasteblokk({ x, y }: { x: number; y: number }) {
    return <rect x={x} y={y} width={120} height={70} rx={12} fill={FARGE.kristen} />;
}

function Faste({ beat }: { beat: number }) {
    return (
        <AnimatePresence mode="wait">
            {beat <= 2 && (
                <Inn k="apg">
                    {beat === 0 ? (
                        <g>
                            <Kort x={180} y={200} b={1240} h={560} farge={FARGE.kristen} />
                            <text
                                x={800}
                                y={320}
                                textAnchor="middle"
                                fontSize={60}
                                fontWeight={900}
                                fill={FARGE.kristen}
                            >
                                Hva kan du spise?
                            </text>
                            {[
                                { x: 440, t: 'svinekjøtt', f: '#f4a3a3' },
                                { x: 680, t: 'storfekjøtt', f: '#7c2d12' },
                                { x: 920, t: 'reker', f: '#fb923c' },
                                { x: 1160, t: 'grønnsaker', f: '#16a34a' },
                            ].map((r, i) => (
                                <motion.g
                                    key={r.t}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.3 + i * 0.25 }}
                                >
                                    <circle
                                        cx={r.x}
                                        cy={470}
                                        r={78}
                                        fill="#ffffff"
                                        stroke="#16a34a"
                                        strokeWidth={10}
                                    />
                                    <circle cx={r.x} cy={470} r={40} fill={r.f} />
                                    <text
                                        x={r.x}
                                        y={600}
                                        textAnchor="middle"
                                        fontSize={34}
                                        fontWeight={800}
                                        fill="#334155"
                                    >
                                        {r.t}
                                    </text>
                                </motion.g>
                            ))}
                            <text
                                x={800}
                                y={700}
                                textAnchor="middle"
                                fontSize={44}
                                fontWeight={900}
                                fill="#0f172a"
                            >
                                De fleste kirker: ingen liste
                            </text>
                        </g>
                    ) : (
                        <g>
                            <Kort x={180} y={200} b={1240} h={560} farge={FARGE.kristen} />
                            <text x={230} y={300} fontSize={36} fontWeight={700} fill="#64748b">
                                Den første kirken, til kristne som ikke var jøder:
                            </text>
                            <text
                                x={230}
                                y={370}
                                fontSize={52}
                                fontWeight={900}
                                fill={FARGE.kristen}
                            >
                                Hold dere unna
                            </text>
                            <Rad y={470} tekst="blod" farge={NEI} borte={beat >= 2} />
                            <Rad
                                y={590}
                                tekst="kjøtt fra dyr som er kvalt"
                                farge={beat >= 2 ? '#94a3b8' : NEI}
                            />
                            <Rad
                                y={690}
                                tekst="mat ofret til andre guder"
                                farge={beat >= 2 ? '#94a3b8' : NEI}
                            />
                        </g>
                    )}
                </Inn>
            )}
            {beat >= 3 && (
                <Inn k="kalender">
                    <Kort
                        x={120}
                        y={190}
                        b={beat >= 5 ? 860 : 1360}
                        h={600}
                        farge={FARGE.kristen}
                    />
                    <text x={170} y={280} fontSize={36} fontWeight={700} fill="#64748b">
                        Fastetider: da man lar noe av maten være
                    </text>
                    <text x={170} y={380} fontSize={46} fontWeight={900} fill="#0f172a">
                        Ortodokse
                    </text>
                    {[0, 1, 2, 3].map((i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.25 }}
                        >
                            <Fasteblokk x={170 + i * 140} y={410} />
                        </motion.g>
                    ))}
                    <text x={170} y={540} fontSize={34} fontWeight={700} fill="#475569">
                        fire lange fastetider i året
                    </text>
                    {beat >= 4 && (
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <text x={170} y={630} fontSize={36} fill="#0f172a">
                                <tspan fontWeight={900}>Mange katolikker: </tspan>
                                <tspan fontWeight={700} fill="#475569">
                                    ikke kjøtt i fasten
                                </tspan>
                            </text>
                            <text x={170} y={710} fontSize={36} fill="#0f172a">
                                <tspan fontWeight={900}>Protestanter: </tspan>
                                <tspan fontWeight={700} fill="#475569">
                                    faste er ikke et krav
                                </tspan>
                            </text>
                        </motion.g>
                    )}
                    {beat >= 5 && (
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <Kort x={1030} y={190} b={450} h={600} farge="#9f1239" />
                            {/* Brødet */}
                            <ellipse cx={1170} cy={460} rx={90} ry={60} fill="#d97706" />
                            <ellipse cx={1170} cy={445} rx={70} ry={38} fill="#f59e0b" />
                            {/* Begeret */}
                            <path
                                d="M 1300 380 L 1400 380 L 1380 470 Q 1350 500 1320 470 Z"
                                fill="#9f1239"
                            />
                            <rect x={1344} y={490} width={12} height={60} fill="#a8a29e" />
                            <rect x={1310} y={548} width={80} height={14} rx={7} fill="#a8a29e" />
                            <text
                                x={1255}
                                y={650}
                                textAnchor="middle"
                                fontSize={44}
                                fontWeight={900}
                                fill="#9f1239"
                            >
                                Brød og vin
                            </text>
                            <text
                                x={1255}
                                y={710}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={700}
                                fill="#475569"
                            >
                                vin er ikke forbudt
                            </text>
                        </motion.g>
                    )}
                </Inn>
            )}
        </AnimatePresence>
    );
}

/* ------------------------------------ MEDLEMMER ----------------------------------- */

const BEV = [
    {
        navn: "Bahá'í",
        fra: 'fra sjiaislam i Iran, 1800-tallet',
        mill: 6,
        tall: 'ca. 6 millioner',
        farge: FARGE.bahai,
    },
    {
        navn: 'Jehovas vitner',
        fra: 'fra kristendommen i USA',
        mill: 8.6,
        tall: 'ca. 8,6 millioner',
        farge: FARGE.jehova,
    },
    {
        navn: 'Mormonismen',
        fra: 'fra kristendommen i USA',
        mill: 15.5,
        tall: 'ca. 15,5 millioner',
        farge: FARGE.mormon,
    },
];

const X0 = 640;
const PER_MILL = 32;

function Medlemmer({ beat }: { beat: number }) {
    return (
        <g>
            {BEV.map((b, i) => {
                const y = 250 + i * 175;
                return (
                    <g key={b.navn}>
                        <rect x={80} y={y} width={520} height={140} rx={24} fill="#ffffff" />
                        <rect x={80} y={y} width={18} height={140} rx={9} fill={b.farge} />
                        <text
                            x={124}
                            y={y + (beat >= 1 ? 62 : 86)}
                            fontSize={50}
                            fontWeight={900}
                            fill={b.farge}
                        >
                            {b.navn}
                        </text>
                        {beat >= 1 && (
                            <motion.text
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                x={124}
                                y={y + 112}
                                fontSize={30}
                                fontWeight={700}
                                fill="#475569"
                            >
                                {b.fra}
                            </motion.text>
                        )}
                        {beat >= 2 && (
                            <g>
                                <motion.rect
                                    x={X0}
                                    y={y + 30}
                                    height={80}
                                    rx={10}
                                    fill={b.farge}
                                    initial={{ width: 0 }}
                                    animate={{ width: b.mill * PER_MILL }}
                                    transition={{
                                        duration: 1.2,
                                        delay: 0.2 + i * 0.3,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                />
                                <motion.text
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 1 + i * 0.3 }}
                                    x={X0 + b.mill * PER_MILL + 24}
                                    y={y + 84}
                                    fontSize={38}
                                    fontWeight={900}
                                    fill="#0f172a"
                                >
                                    {b.tall}
                                </motion.text>
                            </g>
                        )}
                    </g>
                );
            })}
            {beat >= 2 && (
                <line x1={X0} y1={240} x2={X0} y2={780} stroke="#94a3b8" strokeWidth={4} />
            )}
            {beat >= 3 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <rect x={640} y={790} width={880} height={90} rx={20} fill="#0f172a" />
                    <text x={680} y={850} fontSize={38} fontWeight={800} fill="#ffffff">
                        Kristne og muslimer: telles i milliarder
                    </text>
                    <path
                        d="M 1450 835 L 1490 835 M 1475 818 L 1495 835 L 1475 852"
                        stroke="#ffffff"
                        strokeWidth={6}
                        fill="none"
                        strokeLinecap="round"
                    />
                </motion.g>
            )}
        </g>
    );
}

export function MatSkala({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'strenghet';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e8eef5' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'strenghet' && <Strenghet beat={beat} />}
                {modus === 'faste' && <Faste beat={beat} />}
                {modus === 'medlemmer' && <Medlemmer beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
