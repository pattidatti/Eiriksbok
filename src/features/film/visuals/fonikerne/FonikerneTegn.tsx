import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { GLYFER } from './glyfer';

/**
 * Skriften. Tre moduser:
 * - antall: en vegg med hundrevis av tegn mot 22
 * - les: eleven leser en setning uten vokaler, fra høyre mot venstre
 * - vokaler: grekerne setter inn vokaler, og A-ens reise til tastaturet
 */

type Modus = 'antall' | 'les' | 'vokaler';

const SERIF = 'Georgia, "Times New Roman", serif';
const BLEKK = '#3b2417';
const GRONN = '#0f766e';

function Glyf({
    d,
    x,
    y,
    s,
    farge = BLEKK,
    tykk = 9,
}: {
    d: string;
    x: number;
    y: number;
    s: number;
    farge?: string;
    tykk?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s / 100})`}>
            <path
                d={d}
                fill="none"
                stroke={farge}
                strokeWidth={tykk}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </g>
    );
}

function Tittel({ tekst, farge = '#fdf6e3' }: { tekst: string; farge?: string }) {
    return (
        <text
            x={800}
            y={88}
            textAnchor="middle"
            fontSize={58}
            fontWeight={700}
            fontFamily={SERIF}
            fill={farge}
        >
            {tekst}
        </text>
    );
}

/* ---------- antall ---------- */

/** Tilfeldige kiletegn: noen få kiler i ulik retning. Oppdiktede former, bare for mengden. */
function lagKilevegg() {
    const fro = { n: 7 };
    const r = () => {
        fro.n = (fro.n * 16807) % 2147483647;
        return fro.n / 2147483647;
    };
    let d = '';
    for (let rad = 0; rad < 13; rad++)
        for (let k = 0; k < 15; k++) {
            const x0 = 70 + k * 49;
            const y0 = 142 + rad * 56;
            const n = 3 + Math.floor(r() * 3);
            for (let i = 0; i < n; i++) {
                const x = x0 + r() * 26;
                const y = y0 + r() * 24;
                d +=
                    r() > 0.5
                        ? `M${x} ${y}l10 0l-4 8l-1 14l-1 -14z`
                        : `M${x} ${y}l0 9l8 -3l14 -1.5l-14 -1.5z`;
            }
        }
    return d;
}
const KILER = lagKilevegg();

/** Enkle bildetegn i egyptisk stil (øye, vann, sol, siv, brød, fugl, hus, munn). */
const BILDETEGN = [
    'M4 20 Q22 2 40 20 Q22 34 4 20 M18 19 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M20 30 L16 40',
    'M2 20 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7',
    'M8 20 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0 M20 20 h2',
    'M20 40 V8 Q30 2 30 18 Q28 26 20 28',
    'M6 32 A16 16 0 0 1 38 32 Z',
    'M8 10 q8 -6 12 4 q4 12 18 14 l-16 4 q-12 0 -12 -12 Z M20 32 V40 M26 31 V40',
    'M6 36 V10 H38 V36 H28',
    'M4 22 Q22 8 40 22 Q22 34 4 22',
];
function Hieroglyfer() {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.6 }}
            fill="none"
            stroke="#5f3518"
            strokeWidth={4}
            strokeLinejoin="round"
        >
            {Array.from({ length: 156 }, (_, i) => (
                <path
                    key={i}
                    transform={`translate(${826 + (i % 13) * 55} ${136 + Math.floor(i / 13) * 60})`}
                    d={BILDETEGN[(i * 5 + Math.floor(i / 13) * 3) % 8]}
                />
            ))}
        </motion.g>
    );
}

function Antall({ beat }: { beat: number }) {
    return (
        <>
            <rect width={1600} height={900} fill={beat === 1 ? '#7c4a2b' : '#22384a'} />
            {beat === 0 && (
                <>
                    <Tittel tekst="Varen som ikke kunne veies" />
                    {/* Krukkene ligger på vekta. Tegnene svever fritt over en tom skål. */}
                    <g stroke="#d9b56a" strokeWidth={12} strokeLinecap="round" fill="none">
                        <path d="M800 250 L800 760 M660 770 L940 770" />
                    </g>
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                    >
                        <path
                            d="M470 330 L1130 210"
                            stroke="#d9b56a"
                            strokeWidth={14}
                            strokeLinecap="round"
                        />
                        <path
                            d="M470 330 L370 560 M470 330 L570 560 M1130 210 L1030 420 M1130 210 L1230 420"
                            stroke="#b8954f"
                            strokeWidth={5}
                        />
                        <path
                            d="M340 560 L600 560 Q580 630 470 632 Q360 630 340 560 Z"
                            fill="#d9b56a"
                        />
                        <path
                            d="M1000 420 L1260 420 Q1240 490 1130 492 Q1020 490 1000 420 Z"
                            fill="#d9b56a"
                        />
                        {[405, 470, 535].map((x) => (
                            <path
                                key={x}
                                transform={`translate(${x} 558)`}
                                d="M-6 0 Q-34 -30 -30 -66 Q-28 -88 -12 -96 L-12 -118 L12 -118 L12 -96 Q28 -88 30 -66 Q34 -30 6 0 Z"
                                fill="#c66a3d"
                                stroke="#8f4526"
                                strokeWidth={4}
                            />
                        ))}
                    </motion.g>
                    <motion.g
                        initial={{ opacity: 0, y: -40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 1 }}
                    >
                        {[0, 1, 11].map((g, i) => (
                            <Glyf
                                key={g}
                                d={GLYFER[g]}
                                x={1255 + i * 105}
                                y={250 - (i % 2) * 36}
                                s={88}
                                farge="#fdf6e3"
                                tykk={11}
                            />
                        ))}
                    </motion.g>
                    <text
                        x={470}
                        y={706}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={700}
                        fill="#fdf6e3"
                    >
                        Varer
                    </text>
                    <text
                        x={1405}
                        y={400}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={700}
                        fill="#fdf6e3"
                    >
                        Skrift
                    </text>
                </>
            )}
            {beat === 1 && (
                <>
                    <rect x={40} y={118} width={1520} height={752} rx={26} fill="#d2a06c" />
                    <path d="M800 140 V850" stroke="#7c4a2b" strokeWidth={6} />
                    <Hieroglyfer />
                    <motion.path
                        d={KILER}
                        fill="#5f3518"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1.6 }}
                    />
                    <Tittel tekst="Mesopotamia (til venstre) og Egypt: hundrevis av tegn" />
                </>
            )}
            {beat >= 2 && (
                <>
                    <Tittel
                        tekst={
                            beat === 2 ? 'Fønikerne: 22 tegn' : 'En vanlig kjøpmann kunne lære det'
                        }
                    />
                    <motion.g animate={{ x: 0 }} transition={{ duration: 0.9 }}>
                        {GLYFER.map((d, i) => {
                            // Første tegn øverst til høyre, slik fønikerne skrev.
                            const x = 1375 - (i % 8) * 182 - (i >= 16 ? 182 : 0);
                            const y = 170 + Math.floor(i / 8) * 232;
                            const k = beat >= 3 ? 0.78 : 1;
                            return (
                                <motion.g
                                    key={i}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: beat === 2 ? i * 0.07 : 0, duration: 0.3 }}
                                    transform={
                                        beat >= 3 ? 'translate(352 90) scale(0.78)' : undefined
                                    }
                                >
                                    <rect
                                        x={x - 5}
                                        y={y}
                                        width={160}
                                        height={200}
                                        rx={18}
                                        fill="#f0dfbd"
                                        stroke="#c4a673"
                                        strokeWidth={4}
                                    />
                                    <Glyf d={d} x={x + 15} y={y + 34} s={132} tykk={9 / k ** 0.5} />
                                </motion.g>
                            );
                        })}
                    </motion.g>
                    {beat >= 3 && (
                        <motion.g
                            initial={{ opacity: 0, x: -60 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.9 }}
                        >
                            {/* Kjøpmannen med en skrivetavle */}
                            <path d="M90 860 Q100 560 235 540 Q370 560 380 860 Z" fill="#46608a" />
                            <path d="M195 545 L235 640 L275 545 Z" fill="#d9c9a2" />
                            <circle cx={235} cy={450} r={82} fill="#b07a50" />
                            <path
                                d="M150 455 Q140 350 235 345 Q330 350 320 455 Q310 400 235 398 Q160 400 150 455 Z"
                                fill="#2d211a"
                            />
                            <path
                                d="M172 480 Q180 560 235 562 Q290 560 298 480 Q280 512 235 512 Q190 512 172 480 Z"
                                fill="#2d211a"
                            />
                            <circle cx={207} cy={448} r={8} fill="#1c1512" />
                            <circle cx={263} cy={448} r={8} fill="#1c1512" />
                            <rect
                                x={225}
                                y={670}
                                width={190}
                                height={150}
                                rx={12}
                                fill="#f0dfbd"
                                stroke="#8a5a34"
                                strokeWidth={9}
                            />
                            <Glyf d={GLYFER[0]} x={325} y={705} s={70} />
                            <Glyf d={GLYFER[1]} x={245} y={705} s={70} />
                            <circle cx={222} cy={775} r={26} fill="#b07a50" />
                        </motion.g>
                    )}
                </>
            )}
        </>
    );
}

/* ---------- les ---------- */

/** Skipet fra Tyros. Vokalene er merket, og mellomrommene er egne felt. */
const SETNING = [...'SKIPET FRA TYROS'].map((tegn, i) => ({
    tegn,
    i,
    vokal: 'IEAYO'.includes(tegn),
}));

function Les({ beat }: { beat: number }) {
    const kons = SETNING.filter((b) => !b.vokal);
    const bredde = 87;
    const plass = (i: number) => {
        if (beat >= 3) return 800 + (i - (SETNING.length - 1) / 2) * bredde;
        const k = kons.findIndex((b) => b.i === i);
        const retning = beat === 2 ? 1 : -1;
        return 800 + retning * (k - (kons.length - 1) / 2) * 118;
    };
    return (
        <>
            <rect width={1600} height={900} fill="#b98d5c" />
            <path
                d="M70 190 L180 130 L820 150 L1450 125 L1535 220 L1520 640 L1440 720 L700 700 L140 725 L75 620 Z"
                fill="#e9dcc0"
                stroke="#8d6a41"
                strokeWidth={8}
            />
            <Tittel
                farge="#2b1a10"
                tekst={
                    ['Bare konsonanter', 'Hva står det her?', 'Vi snur rekkefølgen', 'Med vokaler'][
                        Math.min(beat, 3)
                    ]
                }
            />
            {beat === 0 && (
                <>
                    <g>
                        <text
                            x={450}
                            y={280}
                            textAnchor="middle"
                            fontSize={46}
                            fontWeight={700}
                            fill="#2b1a10"
                        >
                            Konsonanter: skrevet
                        </text>
                        {['K', 'T', 'R'].map((b, i) => (
                            <motion.text
                                key={b}
                                x={280 + i * 170}
                                y={510}
                                textAnchor="middle"
                                fontSize={190}
                                fontWeight={700}
                                fontFamily={SERIF}
                                fill={BLEKK}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 + i * 0.35 }}
                            >
                                {b}
                            </motion.text>
                        ))}
                    </g>
                    <path d="M800 230 L800 620" stroke="#b79c70" strokeWidth={5} />
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.8, duration: 0.8 }}
                    >
                        <text
                            x={1150}
                            y={280}
                            textAnchor="middle"
                            fontSize={46}
                            fontWeight={700}
                            fill="#2b1a10"
                        >
                            Vokaler: ikke skrevet
                        </text>
                        {['A', 'O'].map((b, i) => (
                            <text
                                key={b}
                                x={1050 + i * 200}
                                y={510}
                                textAnchor="middle"
                                fontSize={190}
                                fontWeight={700}
                                fontFamily={SERIF}
                                fill="none"
                                stroke="#8d7a5c"
                                strokeWidth={4}
                                strokeDasharray="10 9"
                            >
                                {b}
                            </text>
                        ))}
                    </motion.g>
                </>
            )}
            {beat >= 1 && (
                <>
                    {SETNING.map(({ tegn, i, vokal }) => {
                        if (tegn === ' ' || (vokal && beat < 3)) return null;
                        return (
                            <motion.g
                                key={i}
                                initial={
                                    vokal
                                        ? { opacity: 0, x: plass(i), y: -110 }
                                        : { opacity: 0, x: plass(i) }
                                }
                                animate={{ opacity: 1, x: plass(i), y: 0 }}
                                transition={{ duration: 1, delay: vokal ? 0.6 : 0 }}
                            >
                                <text
                                    x={0}
                                    y={490}
                                    textAnchor="middle"
                                    fontSize={beat >= 3 ? 90 : 142}
                                    fontWeight={700}
                                    fontFamily={SERIF}
                                    fill={vokal ? GRONN : BLEKK}
                                >
                                    {tegn}
                                </text>
                            </motion.g>
                        );
                    })}
                    <motion.g
                        key={beat === 1 ? 'v' : 'h'}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <path
                            d={
                                beat === 1
                                    ? 'M1240 285 L380 285 M420 255 L372 285 L420 315'
                                    : 'M360 285 L1220 285 M1180 255 L1228 285 L1180 315'
                            }
                            stroke="#a4452f"
                            strokeWidth={11}
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <text
                            x={800}
                            y={632}
                            textAnchor="middle"
                            fontSize={44}
                            fontWeight={700}
                            fill="#8a321f"
                        >
                            {beat === 1
                                ? 'Les fra høyre mot venstre'
                                : 'Nå leser vi fra venstre mot høyre'}
                        </text>
                    </motion.g>
                </>
            )}
            <text x={800} y={820} textAnchor="middle" fontSize={38} fontWeight={700} fill="#2b1a10">
                {beat === 0 ? 'Vist med våre bokstaver' : 'Norske ord, med våre bokstaver'}
            </text>
        </>
    );
}

/* ---------- vokaler ---------- */

function Vokaler({ beat }: { beat: number }) {
    return (
        <>
            <defs>
                <linearGradient id="fon-himmel" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#1f5f8b" />
                    <stop offset="1" stopColor="#8fc7dd" />
                </linearGradient>
            </defs>
            <rect width={1600} height={900} fill={beat >= 2 ? '#2c2440' : 'url(#fon-himmel)'} />
            {beat <= 1 && (
                <>
                    {/* Gresk søylegang som ramme */}
                    <path
                        d="M120 250 L800 120 L1480 250 Z"
                        fill="#f3ecdc"
                        stroke="#c9bb98"
                        strokeWidth={5}
                    />
                    <rect x={110} y={250} width={1380} height={46} fill="#e6dac0" />
                    {[150, 1330].map((x) => (
                        <g key={x}>
                            <rect x={x} y={296} width={120} height={500} fill="#f6f0e2" />
                            {[24, 48, 72, 96].map((k) => (
                                <rect
                                    key={k}
                                    x={x + k - 3}
                                    y={306}
                                    width={6}
                                    height={480}
                                    fill="#d8cbae"
                                />
                            ))}
                        </g>
                    ))}
                    <rect x={60} y={796} width={1480} height={104} fill="#e6dac0" />
                    <Tittel
                        tekst={
                            beat === 0
                                ? 'Grekerne gjorde tegn til vokaler'
                                : 'Lettere å lese nye ord'
                        }
                    />
                </>
            )}
            {beat === 0 && (
                <>
                    <Glyf d={GLYFER[0]} x={362} y={308} s={92} farge="#fdf6e3" tykk={12} />
                    <text x={500} y={370} fontSize={42} fontWeight={700} fill="#ffffff">
                        Fønikisk konsonant blir gresk vokal
                    </text>
                </>
            )}
            {beat === 0 &&
                ['A', 'E', 'I', 'O', 'U'].map((b, i) => (
                    <motion.g
                        key={b}
                        initial={{ opacity: 0, y: -70 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1 + i * 0.45, duration: 0.6 }}
                    >
                        <rect
                            x={330 + i * 194}
                            y={410}
                            width={164}
                            height={230}
                            rx={20}
                            fill="#ffffff"
                            stroke={GRONN}
                            strokeWidth={8}
                        />
                        <text
                            x={412 + i * 194}
                            y={578}
                            textAnchor="middle"
                            fontSize={150}
                            fontWeight={700}
                            fontFamily={SERIF}
                            fill={GRONN}
                        >
                            {b}
                        </text>
                    </motion.g>
                ))}
            {beat === 1 && (
                <>
                    <rect x={480} y={330} width={640} height={214} rx={24} fill="#ffffff" />
                    <text
                        x={800}
                        y={450}
                        textAnchor="middle"
                        fontSize={120}
                        fontWeight={700}
                        fontFamily={SERIF}
                        fill={BLEKK}
                        letterSpacing={14}
                    >
                        SLT
                    </text>
                    <text
                        x={800}
                        y={526}
                        textAnchor="middle"
                        fontSize={42}
                        fontWeight={700}
                        fill="#0f2f45"
                    >
                        Hvilket ord er det?
                    </text>
                    <motion.g
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.4, duration: 0.8 }}
                    >
                        <rect x={480} y={570} width={640} height={190} rx={24} fill="#ffffff" />
                        <text
                            x={800}
                            y={708}
                            textAnchor="middle"
                            fontSize={130}
                            fontWeight={700}
                            fontFamily={SERIF}
                            fill={BLEKK}
                            letterSpacing={14}
                        >
                            S<tspan fill={GRONN}>A</tspan>LT
                        </text>
                    </motion.g>
                </>
            )}
            {beat >= 2 && (
                <>
                    <Tittel tekst="Reisen til A-en" />
                    {[
                        { x: 100, navn: 'Havn i Libanon', t: 'f' },
                        { x: 480, navn: 'Hellas', t: 'g' },
                        { x: 860, navn: 'Roma', t: 'l' },
                        { x: 1240, navn: 'Tastaturet ditt', t: 'k' },
                    ].map(({ x, navn, t }, i) => (
                        <motion.g
                            key={navn}
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 + i * 1.1, duration: 0.7 }}
                        >
                            <rect
                                x={x}
                                y={300}
                                width={270}
                                height={300}
                                rx={t === 'k' ? 44 : 14}
                                fill={['#e0b27d', '#f6f0e2', '#cfcbc4', '#f8fafc'][i]}
                                stroke={['#8f5a2f', '#c9bb98', '#8b867d', '#94a3b8'][i]}
                                strokeWidth={t === 'k' ? 14 : 7}
                            />
                            {t === 'f' ? (
                                <Glyf d={GLYFER[0]} x={x + 40} y={350} s={190} />
                            ) : (
                                <text
                                    x={x + 135}
                                    y={525}
                                    textAnchor="middle"
                                    fontSize={210}
                                    fontWeight={700}
                                    fontFamily={t === 'k' ? 'Inter, sans-serif' : SERIF}
                                    fill={BLEKK}
                                >
                                    A
                                </text>
                            )}
                            <text
                                x={x + 135}
                                y={680}
                                textAnchor="middle"
                                fontSize={42}
                                fontWeight={700}
                                fill="#fdf6e3"
                            >
                                {navn}
                            </text>
                            {i < 3 && (
                                <path
                                    d={`M${x + 290} 450 l66 0 m-24 -24 l26 24 l-26 24`}
                                    stroke="#e8b54a"
                                    strokeWidth={10}
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            )}
                        </motion.g>
                    ))}
                </>
            )}
        </>
    );
}

export function FonikerneTegn({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'antall';
    return (
        <svg
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
        >
            {modus === 'antall' && <Antall beat={beat} />}
            {modus === 'les' && <Les beat={beat} />}
            {modus === 'vokaler' && <Vokaler beat={beat} />}
        </svg>
    );
}
