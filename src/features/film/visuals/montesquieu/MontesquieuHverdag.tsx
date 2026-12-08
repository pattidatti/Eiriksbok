import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEKK, DOM, H, LOV, PAPIR, ROD, UTOV } from './felles2d';

/**
 * Maktfordeling i hverdagen: domstolen, spørretimen og politiet, ett kort per beat. Så kommer
 * den sterke lederen, og domstolen og parlamentet vipper over og blir grå.
 */

const KORT_Y = 170;
const KORT_H = 560;
const KORT_B = 460;
const KORT_X = [80, 570, 1060];

function Kort({
    i,
    tittel,
    farge,
    linjer,
    vippet,
    brutt,
    children,
}: {
    i: number;
    tittel: string;
    farge: string;
    linjer: string[];
    vippet: number;
    brutt?: string[];
    children: ReactNode;
}) {
    const x = KORT_X[i];
    const cx = x + KORT_B / 2;
    const cy = KORT_Y + KORT_H / 2;
    const f = brutt ? '#64748b' : farge;
    return (
        <motion.g
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 150, damping: 18 }}
        >
            <g transform={`rotate(${vippet} ${cx} ${cy})`}>
                <rect
                    x={x}
                    y={KORT_Y}
                    width={KORT_B}
                    height={KORT_H}
                    rx={26}
                    fill={brutt ? '#e2e8f0' : '#ffffff'}
                    stroke={f}
                    strokeWidth={6}
                />
                <g opacity={brutt ? 0.45 : 1}>{children}</g>
                <text
                    x={cx}
                    y={KORT_Y + 320}
                    textAnchor="middle"
                    fontSize={42}
                    fontWeight={900}
                    fill={f}
                >
                    {tittel}
                </text>
                {!brutt &&
                    linjer.map((l, n) => (
                        <text
                            key={l}
                            x={cx}
                            y={KORT_Y + 385 + n * 44}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={700}
                            fill={BLEKK}
                        >
                            {l}
                        </text>
                    ))}
                {brutt &&
                    brutt.map((l, n) => (
                        <text
                            key={l}
                            x={cx}
                            y={KORT_Y + 395 + n * 48}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={900}
                            fill={ROD}
                        >
                            {l}
                        </text>
                    ))}
            </g>
        </motion.g>
    );
}

function Vekt({ cx, cy, farge }: { cx: number; cy: number; farge: string }) {
    return (
        <g>
            <line x1={cx} x2={cx} y1={cy - 90} y2={cy + 70} stroke={farge} strokeWidth={10} />
            <line
                x1={cx - 110}
                x2={cx + 110}
                y1={cy - 70}
                y2={cy - 70}
                stroke={farge}
                strokeWidth={10}
            />
            {[-110, 110].map((dx) => (
                <g key={dx}>
                    <line
                        x1={cx + dx}
                        x2={cx + dx}
                        y1={cy - 70}
                        y2={cy - 10}
                        stroke={farge}
                        strokeWidth={4}
                    />
                    <path d={`M ${cx + dx - 50} ${cy - 10} q 50 50 100 0 z`} fill={farge} />
                </g>
            ))}
            <rect x={cx - 70} y={cy + 66} width={140} height={20} rx={8} fill={farge} />
        </g>
    );
}

function Talerstol({ cx, cy }: { cx: number; cy: number }) {
    return (
        <g>
            <polygon
                points={`${cx - 80},${cy + 80} ${cx + 80},${cy + 80} ${cx + 60},${cy - 20} ${cx - 60},${cy - 20}`}
                fill={LOV}
            />
            <rect x={cx - 90} y={cy - 40} width={180} height={26} rx={8} fill="#1e3a8a" />
            <circle cx={cx} cy={cy - 90} r={30} fill="#e8c39e" stroke="#334155" strokeWidth={4} />
            <text x={cx + 110} y={cy - 70} fontSize={90} fontWeight={900} fill={LOV}>
                ?
            </text>
            <text x={cx - 160} y={cy - 40} fontSize={70} fontWeight={900} fill={LOV}>
                ?
            </text>
        </g>
    );
}

function Politi({ cx, cy }: { cx: number; cy: number }) {
    return (
        <g>
            {/* Lue */}
            <path d={`M ${cx - 160} ${cy + 10} q 50 -90 120 -60 l 0 60 z`} fill="#1e3a8a" />
            <rect x={cx - 170} y={cy + 6} width={140} height={18} rx={6} fill="#0f172a" />
            <circle cx={cx - 95} cy={cy - 20} r={10} fill="#facc15" />
            {/* Pil til retten */}
            <line x1={cx - 10} x2={cx + 50} y1={cy} y2={cy} stroke={UTOV} strokeWidth={10} />
            <polygon
                points={`${cx + 50},${cy - 20} ${cx + 80},${cy} ${cx + 50},${cy + 20}`}
                fill={UTOV}
            />
            {/* Liten vekt */}
            <line
                x1={cx + 140}
                x2={cx + 140}
                y1={cy - 60}
                y2={cy + 40}
                stroke={DOM}
                strokeWidth={7}
            />
            <line
                x1={cx + 90}
                x2={cx + 190}
                y1={cy - 50}
                y2={cy - 50}
                stroke={DOM}
                strokeWidth={7}
            />
            <path d={`M ${cx + 70} ${cy - 20} q 20 24 40 0 z`} fill={DOM} />
            <path d={`M ${cx + 170} ${cy - 20} q 20 24 40 0 z`} fill={DOM} />
        </g>
    );
}

const OVERSKRIFT = [
    'Maktfordeling i hverdagen',
    'Maktfordeling i hverdagen',
    'Alt dette er maktfordeling',
    'Men prinsippet er skjørt',
    'Systemet raser sammen i sakte film',
];

export function MontesquieuHverdag({ beat }: VisualProps) {
    const skjor = beat >= 3;
    const brudd = beat >= 4;
    return (
        <div className="absolute inset-0" style={{ background: PAPIR }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <AnimatePresence mode="wait">
                    <motion.text
                        key={OVERSKRIFT[Math.min(beat, 4)]}
                        x={800}
                        y={100}
                        textAnchor="middle"
                        fontSize={50}
                        fontWeight={900}
                        fill={skjor ? ROD : BLEKK}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        {OVERSKRIFT[Math.min(beat, 4)]}
                    </motion.text>
                </AnimatePresence>

                <Kort
                    i={0}
                    tittel="Domstolen"
                    farge={DOM}
                    linjer={[
                        'Regjeringen kan ikke sende',
                        'noen ut av landet',
                        'uten lovlig grunn',
                    ]}
                    vippet={brudd ? -7 : 0}
                    brutt={brudd ? ['Lojal mot', 'presidenten'] : undefined}
                >
                    <Vekt cx={KORT_X[0] + KORT_B / 2} cy={KORT_Y + 170} farge={DOM} />
                </Kort>
                <AnimatePresence>
                    {beat >= 1 && (
                        <Kort
                            key="sporretimen"
                            i={1}
                            tittel="Stortinget"
                            farge={LOV}
                            linjer={['kan kreve at statsministeren', 'svarer i spørretimen']}
                            vippet={brudd ? 7 : 0}
                            brutt={brudd ? ['Sier bare ja', 'til regjeringen'] : undefined}
                        >
                            <Talerstol cx={KORT_X[1] + KORT_B / 2} cy={KORT_Y + 170} />
                        </Kort>
                    )}
                    {beat === 2 && (
                        <Kort
                            key="politiet"
                            i={2}
                            tittel="Politiet"
                            farge={UTOV}
                            linjer={['bestemmer ikke straffen', 'Saken går til retten']}
                            vippet={0}
                        >
                            <Politi cx={KORT_X[2] + KORT_B / 2} cy={KORT_Y + 170} />
                        </Kort>
                    )}
                    {skjor && (
                        <motion.g
                            key="leder"
                            initial={{ opacity: 0, y: 120 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.4, ease: 'easeOut' }}
                        >
                            <rect
                                x={1180}
                                y={330}
                                width={220}
                                height={400}
                                rx={90}
                                fill="#1f2937"
                            />
                            <rect x={1180} y={420} width={220} height={36} fill={ROD} />
                            <circle cx={1290} cy={250} r={70} fill="#374151" />
                            <rect
                                x={1050}
                                y={760}
                                width={480}
                                height={124}
                                rx={18}
                                fill="#ffffff"
                                stroke={ROD}
                                strokeWidth={5}
                            />
                            <text
                                x={1290}
                                y={810}
                                textAnchor="middle"
                                fontSize={32}
                                fontWeight={900}
                                fill={ROD}
                            >
                                En sterk leder prøver å
                            </text>
                            <text
                                x={1290}
                                y={856}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={800}
                                fill={BLEKK}
                            >
                                overta de andre maktgrenene
                            </text>
                        </motion.g>
                    )}
                </AnimatePresence>
            </svg>
        </div>
    );
}
