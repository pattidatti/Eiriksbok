import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './felles';
import { FARGE } from './farger';

/**
 * SSB-tallene. Fire moduser:
 * - utdanning: grunnskolepoeng etter foreldrenes utdanning (37 mot 47,6).
 * - inntekt: etter foreldrenes inntekt (39,4 mot 46,8), så begge parene side om side.
 * - begge: lav utdanning og lav inntekt mot høy og høy (36,5 mot 48,6).
 * - formue: en kake over all privat formue. De ti prosentene med mest: 45 prosent, så 58.
 */

type Modus = 'utdanning' | 'inntekt' | 'begge' | 'formue';

const B = 1600;
const H = 900;
const X0 = 600;
const PX_PER_POENG = 17;

function tall(n: number) {
    return n.toLocaleString('nb-NO', { maximumFractionDigits: 1 });
}

/** Stolpe som vokser fra null. Etiketten står til venstre, utenfor stolpen. */
function Stolpe({
    y,
    h = 110,
    verdi,
    linjer,
    farge,
    dempet = false,
    vis = true,
}: {
    y: number;
    h?: number;
    verdi: number;
    linjer: string[];
    farge: string;
    dempet?: boolean;
    vis?: boolean;
}) {
    const bredde = verdi * PX_PER_POENG;
    const fs = h >= 100 ? 36 : 30;
    return (
        <g opacity={dempet ? 0.35 : 1}>
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={X0 - 30}
                    y={y + h / 2 + (i - (linjer.length - 1) / 2) * (fs + 6) + fs * 0.35}
                    textAnchor="end"
                    fontSize={fs}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? FARGE.blekk : '#475569'}
                >
                    {l}
                </text>
            ))}
            <rect x={X0} y={y} width={50 * PX_PER_POENG} height={h} rx={14} fill="#e2e8f0" />
            {vis && (
                <>
                    <motion.rect
                        x={X0}
                        y={y}
                        height={h}
                        rx={14}
                        fill={farge}
                        initial={{ width: 0 }}
                        animate={{ width: bredde }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    />
                    <motion.text
                        x={X0 + bredde - 20}
                        y={y + h / 2 + 18}
                        textAnchor="end"
                        fontSize={h >= 100 ? 52 : 42}
                        fontWeight={900}
                        fill="#ffffff"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9 }}
                    >
                        {tall(verdi)}
                    </motion.text>
                </>
            )}
        </g>
    );
}

/** Klamme mellom to stolpeender som viser gapet. */
function Gap({
    fra,
    til,
    y1,
    y2,
    tekst,
    farge = '#dc2626',
}: {
    fra: number;
    til: number;
    y1: number;
    y2: number;
    tekst: string;
    farge?: string;
}) {
    const xa = X0 + fra * PX_PER_POENG;
    const xb = X0 + til * PX_PER_POENG;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
        >
            <line
                x1={xa}
                y1={y1}
                x2={xa}
                y2={y2}
                stroke={farge}
                strokeWidth={6}
                strokeDasharray="12 10"
            />
            <line x1={xb} y1={y1} x2={xb} y2={y2} stroke={farge} strokeWidth={6} />
            <line
                x1={xa}
                y1={(y1 + y2) / 2}
                x2={xb}
                y2={(y1 + y2) / 2}
                stroke={farge}
                strokeWidth={8}
            />
            <text
                x={xb + 24}
                y={(y1 + y2) / 2 + 14}
                fontSize={38}
                fontWeight={900}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={7}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </motion.g>
    );
}

function Midt({
    y,
    tekst,
    storrelse = 48,
    farge = FARGE.blekk,
    vekt = 800,
}: {
    y: number;
    tekst: string;
    storrelse?: number;
    farge?: string;
    vekt?: number;
}) {
    return (
        <text
            x={B / 2}
            y={y}
            textAnchor="middle"
            fontSize={storrelse}
            fontWeight={vekt}
            fill={farge}
        >
            {tekst}
        </text>
    );
}

function Inn({ children, k }: { children: ReactNode; k: string }) {
    return (
        <motion.g
            key={k}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            {children}
        </motion.g>
    );
}

const LAV = '#b45309';
const HOY = '#0d9488';
const INNTEKT_LAV = '#a16207';
const INNTEKT_HOY = '#2563eb';

function Utdanning({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <Inn k="u0">
                <Midt y={400} tekst="Grunnskolepoeng" storrelse={110} vekt={900} />
                <Midt
                    y={500}
                    tekst="Statistisk sentralbyrå (SSB)"
                    storrelse={48}
                    farge="#475569"
                    vekt={700}
                />
                <Midt
                    y={580}
                    tekst="Hva betyr hjemmet for karakterene?"
                    storrelse={44}
                    farge="#475569"
                    vekt={600}
                />
            </Inn>
        );
    }
    if (beat === 1) {
        return (
            <Inn k="u1">
                <g>
                    <rect
                        x={260}
                        y={300}
                        width={500}
                        height={300}
                        rx={30}
                        fill="#ffffff"
                        stroke="#cbd5e1"
                        strokeWidth={6}
                    />
                    <text
                        x={510}
                        y={400}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill={FARGE.blekk}
                    >
                        Snittet av alle
                    </text>
                    <text
                        x={510}
                        y={455}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill={FARGE.blekk}
                    >
                        karakterene
                    </text>
                    <text
                        x={510}
                        y={520}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={600}
                        fill="#475569"
                    >
                        i 10. klasse
                    </text>
                </g>
                <Midt y={480} tekst="× 10" storrelse={90} vekt={900} />
                <g>
                    <rect x={940} y={330} width={420} height={240} rx={30} fill="#0f172a" />
                    <text
                        x={1150}
                        y={430}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        Grunnskole-
                    </text>
                    <text
                        x={1150}
                        y={490}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        poeng
                    </text>
                </g>
            </Inn>
        );
    }
    return (
        <Inn k="u2">
            <Stolpe y={280} verdi={37} linjer={['Foreldre:', 'bare grunnskole']} farge={LAV} />
            <Stolpe
                y={500}
                verdi={47.6}
                linjer={['Foreldre: studert', 'mer enn fire år']}
                farge={HOY}
                vis={beat >= 3}
            />
            {beat >= 3 && <Gap fra={37} til={47.6} y1={250} y2={640} tekst="over 10" />}
            <text x={X0} y={720} fontSize={30} fontWeight={600} fill="#64748b">
                Snitt, grunnskolepoeng. Kilde: SSB
            </text>
        </Inn>
    );
}

function Inntekt({ beat }: { beat: number }) {
    if (beat <= 2) {
        return (
            <Inn k="i0">
                <Stolpe
                    y={280}
                    verdi={39.4}
                    linjer={['De 20 % som', 'tjener minst']}
                    farge={INNTEKT_LAV}
                    vis={beat >= 1}
                />
                <Stolpe
                    y={500}
                    verdi={46.8}
                    linjer={['De 20 % som', 'tjener mest']}
                    farge={INNTEKT_HOY}
                    vis={beat >= 2}
                />
                <text x={X0} y={720} fontSize={30} fontWeight={600} fill="#64748b">
                    Snitt, grunnskolepoeng, etter foreldrenes inntekt. Kilde: SSB
                </text>
            </Inn>
        );
    }
    return (
        <Inn k="i3">
            <text x={X0} y={225} fontSize={36} fontWeight={900} fill={HOY}>
                Etter foreldrenes utdanning
            </text>
            <Stolpe y={245} h={80} verdi={37} linjer={['Bare grunnskole']} farge={LAV} />
            <Stolpe y={335} h={80} verdi={47.6} linjer={['Studert over fire år']} farge={HOY} />
            <Gap fra={37} til={47.6} y1={245} y2={415} tekst="størst" />
            <text x={X0} y={510} fontSize={36} fontWeight={900} fill={INNTEKT_HOY}>
                Etter foreldrenes inntekt
            </text>
            <Stolpe y={530} h={80} verdi={39.4} linjer={['Tjener minst']} farge={INNTEKT_LAV} />
            <Stolpe y={620} h={80} verdi={46.8} linjer={['Tjener mest']} farge={INNTEKT_HOY} />
            <Gap fra={39.4} til={46.8} y1={530} y2={700} tekst="mindre" farge="#64748b" />
        </Inn>
    );
}

function Begge({ beat }: { beat: number }) {
    return (
        <Inn k="b">
            <Stolpe
                y={beat >= 3 ? 220 : 280}
                verdi={36.5}
                linjer={['Lite utdanning', 'og lav inntekt']}
                farge={LAV}
                vis={beat >= 1}
            />
            <Stolpe
                y={beat >= 3 ? 400 : 500}
                verdi={48.6}
                linjer={['Høy utdanning', 'og tjener mest']}
                farge={HOY}
                vis={beat >= 2}
            />
            {beat === 2 && <Gap fra={36.5} til={48.6} y1={250} y2={640} tekst="størst" />}
            {beat < 3 && (
                <text x={X0} y={720} fontSize={30} fontWeight={600} fill="#64748b">
                    Snitt, grunnskolepoeng. Kilde: SSB
                </text>
            )}
            {beat >= 3 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                >
                    <line x1={560} y1={740} x2={1040} y2={740} stroke="#475569" strokeWidth={8} />
                    {[
                        { x: 560, tekst: 'Lite utdanning', farge: LAV },
                        { x: 1040, tekst: 'Lav inntekt', farge: INNTEKT_LAV },
                    ].map((k) => (
                        <g key={k.tekst}>
                            <rect
                                x={k.x - 200}
                                y={690}
                                width={400}
                                height={100}
                                rx={50}
                                fill={k.farge}
                            />
                            <text
                                x={k.x}
                                y={756}
                                textAnchor="middle"
                                fontSize={42}
                                fontWeight={900}
                                fill="#ffffff"
                            >
                                {k.tekst}
                            </text>
                        </g>
                    ))}
                </motion.g>
            )}
        </Inn>
    );
}

/* ---------- formue: kaka ---------- */

const KX = 520;
const KY = 500;
const KR = 280;

function sektor(andel: number) {
    if (andel <= 0) return '';
    const a = Math.min(andel, 0.9999) * Math.PI * 2;
    const x = KX + KR * Math.sin(a);
    const y = KY - KR * Math.cos(a);
    const stor = a > Math.PI ? 1 : 0;
    return `M ${KX} ${KY} L ${KX} ${KY - KR} A ${KR} ${KR} 0 ${stor} 1 ${x} ${y} Z`;
}

function Kort({ y, linjer, mork = false }: { y: number; linjer: string[]; mork?: boolean }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
        >
            <g>
                <rect
                    x={870}
                    y={y}
                    width={700}
                    height={40 + linjer.length * 56}
                    rx={24}
                    fill={mork ? '#0f172a' : '#ffffff'}
                    stroke={mork ? 'none' : '#cbd5e1'}
                    strokeWidth={4}
                />
                {linjer.map((l, i) => (
                    <text
                        key={i}
                        x={900}
                        y={y + 70 + i * 56}
                        fontSize={i === 0 ? 44 : 36}
                        fontWeight={i === 0 ? 900 : 700}
                        fill={mork ? '#ffffff' : FARGE.blekk}
                    >
                        {l}
                    </text>
                ))}
            </g>
        </motion.g>
    );
}

function Formue({ beat }: { beat: number }) {
    const mal = beat >= 2 ? 0.58 : beat >= 1 ? 0.45 : 0;
    const [andel, setAndel] = useState(0);
    useEffect(() => {
        const c = animate(andel, mal, {
            duration: 1.4,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: setAndel,
        });
        return () => c.stop();
        // Animer bare når målet endrer seg.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mal]);
    const midt = andel * Math.PI;
    return (
        <>
            <circle cx={KX} cy={KY} r={KR} fill="#cbd5e1" stroke="#ffffff" strokeWidth={6} />
            {andel > 0 && (
                <path d={sektor(andel)} fill={FARGE.penger} stroke="#ffffff" strokeWidth={6} />
            )}
            {beat >= 1 && (
                <text
                    x={KX + KR * 0.55 * Math.sin(midt)}
                    y={KY - KR * 0.55 * Math.cos(midt) + 26}
                    textAnchor="middle"
                    fontSize={76}
                    fontWeight={900}
                    fill="#ffffff"
                    stroke="#713f12"
                    strokeWidth={6}
                    paintOrder="stroke"
                >
                    {beat >= 2 ? '58 %' : '45 %'}
                </text>
            )}
            <text
                x={KX}
                y={KY + KR + 60}
                textAnchor="middle"
                fontSize={34}
                fontWeight={700}
                fill="#475569"
            >
                All privat formue i Norge
            </text>
            {beat === 0 && <Kort y={340} linjer={['Formue', 'er alt folk eier']} />}
            {beat === 1 && (
                <Kort y={300} linjer={['1995', 'De 10 % med størst formue', 'eide 45 prosent']} />
            )}
            {beat === 2 && (
                <Kort y={300} linjer={['2016', 'De 10 % med størst formue', 'eide 58 prosent']} />
            )}
            {beat === 3 && (
                <>
                    <Kort
                        y={250}
                        linjer={[
                            'Aksjer og verdipapirer',
                            'samler seg mer hos dem',
                            'som har mest fra før',
                        ]}
                    />
                    {[0, 1, 2, 3].map((i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0, x: 420, y: 0 }}
                            animate={{ opacity: 1, x: 0, y: 0 }}
                            transition={{ duration: 1.2, delay: 0.4 + i * 0.25 }}
                        >
                            <rect
                                x={620 + i * 46}
                                y={300 + i * 30}
                                width={90}
                                height={62}
                                rx={6}
                                fill="#ffffff"
                                stroke="#713f12"
                                strokeWidth={4}
                            />
                            <line
                                x1={634 + i * 46}
                                y1={320 + i * 30}
                                x2={696 + i * 46}
                                y2={320 + i * 30}
                                stroke="#713f12"
                                strokeWidth={4}
                            />
                            <line
                                x1={634 + i * 46}
                                y1={340 + i * 30}
                                x2={680 + i * 46}
                                y2={340 + i * 30}
                                stroke="#713f12"
                                strokeWidth={4}
                            />
                        </motion.g>
                    ))}
                </>
            )}
            {beat >= 4 && (
                <Kort
                    y={300}
                    linjer={[
                        'Fortsatt små forskjeller',
                        'sammenlignet med',
                        'mange land, men de har økt',
                    ]}
                    mork
                />
            )}
            {beat >= 1 && (
                <g>
                    {Array.from({ length: 10 }, (_, i) => (
                        <g key={i} transform={`translate(${940 + i * 56} 760)`}>
                            <circle cx={0} cy={-52} r={14} fill="#f1c27d" />
                            <path
                                d="M -18 0 L -14 -34 Q 0 -42 14 -34 L 18 0 Z"
                                fill={i === 0 ? FARGE.penger : '#94a3b8'}
                            />
                        </g>
                    ))}
                    <text
                        x={1220}
                        y={815}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={700}
                        fill="#475569"
                    >
                        1 av 10 = de 10 % med mest formue
                    </text>
                </g>
            )}
        </>
    );
}

const BRIKKER: Record<Modus, (string | null)[]> = {
    utdanning: [
        null,
        'Slik regner SSB',
        'Etter foreldrenes utdanning',
        'Etter foreldrenes utdanning',
    ],
    inntekt: [
        'Etter foreldrenes inntekt',
        'Etter foreldrenes inntekt',
        'Etter foreldrenes inntekt',
        'SSB: utdanning gir størst forskjell',
    ],
    begge: [
        'Når både utdanning og inntekt er lav',
        'Lite utdanning og lav inntekt',
        'Høy utdanning og tjener mest',
        'Henger ofte sammen',
    ],
    formue: [
        'Formue: alt folk eier',
        'De rikeste 10 %: 1995',
        'De rikeste 10 %: 2016',
        'Hvorfor?',
        'Små, men økende',
    ],
};

export function KlassePoeng({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'utdanning';
    const liste = BRIKKER[modus];
    const brikke = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 bg-gradient-to-b from-white to-slate-100">
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'utdanning' && <Utdanning beat={beat} />}
                {modus === 'inntekt' && <Inntekt beat={beat} />}
                {modus === 'begge' && <Begge beat={beat} />}
                {modus === 'formue' && <Formue beat={beat} />}
            </svg>
            <AnimatePresence mode="wait">
                {brikke && <Brikke key={`${modus}-${beat}`} tekst={brikke} />}
            </AnimatePresence>
        </div>
    );
}
