import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Hva matreglene egentlig handler om.
 *
 * «grunner»: en tallerken midt i bildet, og tre tråder ut til det reglene handler om: å høre
 * til, å lyde Gud og å ikke skade.
 * «monster»: artikkelens tre spørsmål som tre søyler, med hva som teller under hvert av dem og
 * ett eksempel fra filmen.
 */

type Modus = 'grunner' | 'monster';

const B = 1600;
const H = 900;

const TEKST: Record<Modus, string[]> = {
    grunner: ['Hva handler matreglene om?', 'Å høre til', 'Å lyde', 'Å ikke skade'],
    monster: [
        'Tre måter å tenke på',
        'Hva har Gud sagt?',
        'Hvem lider?',
        'Hvem spiser du sammen med?',
        'Hvert sitt spørsmål',
    ],
};

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    );
}

/* ------------------------------------ IKONER ----------------------------------- */

function Folk({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            {[-55, 0, 55].map((dx, i) => (
                <g key={dx} transform={`translate(${x + dx} ${y + (i === 1 ? -8 : 6)})`}>
                    <circle cx={0} cy={-30} r={20} fill={farge} />
                    <path d="M -30 28 Q 0 -16 30 28 Z" fill={farge} />
                </g>
            ))}
        </g>
    );
}

function Bok({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M 0 -30 Q -40 -48 -78 -36 L -78 34 Q -40 22 0 40 Z" fill={farge} />
            <path d="M 0 -30 Q 40 -48 78 -36 L 78 34 Q 40 22 0 40 Z" fill={farge} opacity={0.75} />
            <line x1={0} y1={-30} x2={0} y2={40} stroke="#ffffff" strokeWidth={4} />
        </g>
    );
}

function Blad({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M 0 40 C -60 10 -50 -40 0 -48 C 50 -40 60 10 0 40 Z" fill={farge} />
            <path d="M 0 36 L 0 -36" stroke="#ffffff" strokeWidth={4} />
        </g>
    );
}

function Tallerken({ x, y, r }: { x: number; y: number; r: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={r} fill="#ffffff" stroke="#cbd5e1" strokeWidth={6} />
            <circle cx={x} cy={y} r={r * 0.68} fill="none" stroke="#e2e8f0" strokeWidth={4} />
            {/* Kniv og gaffel */}
            <rect
                x={x - r - 46}
                y={y - r * 0.8}
                width={12}
                height={r * 1.6}
                rx={6}
                fill="#94a3b8"
            />
            <rect
                x={x + r + 34}
                y={y - r * 0.8}
                width={12}
                height={r * 1.6}
                rx={6}
                fill="#94a3b8"
            />
        </g>
    );
}

/* ------------------------------------ GRUNNER ----------------------------------- */

const GRUNNER = [
    { x: 300, linjer: ['å høre til', 'et fellesskap'], farge: FARGE.sikh, ikon: 'folk', fra: 1 },
    {
        x: 800,
        linjer: ['å lyde det man', 'tror Gud har sagt'],
        farge: FARGE.jodisk,
        ikon: 'bok',
        fra: 2,
    },
    {
        x: 1300,
        linjer: ['å la være å skade', 'noe som lever'],
        farge: FARGE.hindu,
        ikon: 'blad',
        fra: 3,
    },
] as const;

function Grunner({ beat }: { beat: number }) {
    return (
        <g>
            <Tallerken x={800} y={330} r={110} />
            <Vis nar={beat === 0}>
                <text
                    x={800}
                    y={660}
                    textAnchor="middle"
                    fontSize={50}
                    fontWeight={900}
                    fill="#0f172a"
                >
                    Sjelden om maten selv
                </text>
            </Vis>
            {GRUNNER.map((g) => (
                <Vis key={g.x} nar={beat >= g.fra}>
                    <motion.path
                        d={`M 800 445 Q ${(800 + g.x) / 2} 520 ${g.x} 545`}
                        stroke={g.farge}
                        strokeWidth={6}
                        fill="none"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8 }}
                    />
                    <rect
                        x={g.x - 210}
                        y={550}
                        width={420}
                        height={260}
                        rx={26}
                        fill="#ffffff"
                        stroke={beat === g.fra ? g.farge : 'none'}
                        strokeWidth={6}
                    />
                    {g.ikon === 'folk' && <Folk x={g.x} y={640} farge={g.farge} />}
                    {g.ikon === 'bok' && <Bok x={g.x} y={630} farge={g.farge} />}
                    {g.ikon === 'blad' && <Blad x={g.x} y={630} farge={g.farge} />}
                    <text
                        x={g.x}
                        y={725}
                        textAnchor="middle"
                        fontSize={38}
                        fontWeight={900}
                        fill={g.farge}
                    >
                        <tspan x={g.x} dy={0}>
                            {g.linjer[0]}
                        </tspan>
                        <tspan x={g.x} dy={46}>
                            {g.linjer[1]}
                        </tspan>
                    </text>
                </Vis>
            ))}
        </g>
    );
}

/* ------------------------------------ MØNSTERET ----------------------------------- */

const SOYLER = [
    {
        sporsmal: 'Hva har Gud sagt?',
        teller: ['Da teller hvilket dyr', 'og hvordan det slaktes'],
        eks: 'For eksempel: kosher, halal',
        farge: FARGE.jodisk,
        fra: 1,
    },
    {
        sporsmal: 'Hvem lider?',
        teller: ['Da går grensen', 'ved selve drapet'],
        eks: 'For eksempel: ahimsa',
        farge: FARGE.hindu,
        fra: 2,
    },
    {
        sporsmal: 'Hvem spiser du med?',
        teller: ['Da handler regelen', 'om bordet, ikke maten'],
        eks: 'For eksempel: langar',
        farge: FARGE.sikh,
        fra: 3,
    },
];

function Monster({ beat }: { beat: number }) {
    return (
        <g>
            {SOYLER.map((s, i) => {
                const x = 90 + i * 487;
                const cx = x + 223;
                const vis = beat >= s.fra;
                const fokus = beat === s.fra;
                return (
                    <g key={s.sporsmal}>
                        <rect
                            x={x}
                            y={170}
                            width={446}
                            height={beat >= 4 ? 560 : 640}
                            rx={28}
                            fill={vis ? s.farge : '#e2e8f0'}
                            opacity={vis ? (fokus || beat >= 4 ? 1 : 0.8) : 1}
                        />
                        <text
                            x={cx}
                            y={290}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={900}
                            fill={vis ? '#ffffff' : '#94a3b8'}
                        >
                            {vis ? s.sporsmal : '?'}
                        </text>
                        <Vis nar={vis}>
                            <rect
                                x={x + 30}
                                y={340}
                                width={386}
                                height={190}
                                rx={20}
                                fill="#ffffff"
                            />
                            {s.fra === 1 && <Bok x={cx} y={435} farge={s.farge} />}
                            {s.fra === 2 && <Blad x={cx} y={435} farge={s.farge} />}
                            {s.fra === 3 && <Folk x={cx} y={445} farge={s.farge} />}
                            <text
                                x={cx}
                                y={590}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill="#ffffff"
                            >
                                <tspan x={cx} dy={0}>
                                    {s.teller[0]}
                                </tspan>
                                <tspan x={cx} dy={42}>
                                    {s.teller[1]}
                                </tspan>
                            </text>
                            {beat < 4 && (
                                <text
                                    x={cx}
                                    y={770}
                                    textAnchor="middle"
                                    fontSize={30}
                                    fontWeight={700}
                                    fill="#ffffff"
                                    opacity={0.9}
                                >
                                    {s.eks}
                                </text>
                            )}
                        </Vis>
                    </g>
                );
            })}
            <Vis nar={beat >= 4}>
                <rect x={90} y={760} width={1420} height={100} rx={24} fill="#0f172a" />
                <text
                    x={800}
                    y={826}
                    textAnchor="middle"
                    fontSize={42}
                    fontWeight={900}
                    fill="#ffffff"
                >
                    Ingen er riktigere. De svarer på hvert sitt spørsmål.
                </text>
            </Vis>
        </g>
    );
}

export function MatSporsmal({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'grunner';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f1f5f9' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'grunner' && <Grunner beat={beat} />}
                {modus === 'monster' && <Monster beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
