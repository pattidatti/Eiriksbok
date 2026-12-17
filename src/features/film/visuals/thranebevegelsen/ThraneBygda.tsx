import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Hake, Kort, Kryss, Overskrift, Tekst, Vis } from './figurer';

/**
 * Norge rundt 1850 i 2D. «stemmerett»: sju personer, og hvem av dem som fikk stemme etter
 * Grunnloven fra 1814. «husmann»: bondens gård og husmannsplassen, betalingen i arbeid og
 * hvor lett familien kunne miste hjemmet.
 */

type Modus = 'stemmerett' | 'husmann';

const OVERSKRIFTER: Record<Modus, string[]> = {
    stemmerett: [
        'Grunnloven 1814: hvem kan velge?',
        'Bare menn over 25 år',
        'Bønder og handelsmenn',
        'Kvinner: først i 1913',
        'Utenfor: de som slet mest',
    ],
    husmann: ['En husmann', 'Betalingen: arbeid', 'Ingen kontrakt', 'Når husmannen ble syk'],
};

interface Person {
    linjer: string[];
    farge: string;
    skjort?: boolean;
    krage?: boolean;
    /** Beaten personen får svar, og om svaret er ja. */
    fra: number;
    ja: boolean;
}

const FOLK: Person[] = [
    { linjer: ['Embetsmann', 'prest, dommer'], farge: '#1e293b', krage: true, fra: 1, ja: true },
    { linjer: ['Bonde', 'eier gården'], farge: '#7c4a1e', fra: 2, ja: true },
    { linjer: ['Bonde', 'leier hel gård'], farge: '#8a6a44', fra: 2, ja: true },
    { linjer: ['Handelsmann', 'i byen'], farge: '#1e3a8a', fra: 2, ja: true },
    { linjer: ['Kvinne'], farge: '#9f1239', skjort: true, fra: 3, ja: false },
    { linjer: ['Husmann'], farge: '#6b6359', fra: 4, ja: false },
    { linjer: ['Arbeider', 'i byen'], farge: '#57534e', fra: 4, ja: false },
];

function Stemmerett({ beat }: { beat: number }) {
    const dx = 215;
    const x0 = 800 - dx * 3;
    return (
        <>
            <rect x={0} y={640} width={1600} height={260} fill="#e7dcc3" />
            {FOLK.map((p, i) => {
                const x = x0 + i * dx;
                const svart = beat >= p.fra;
                const dempet = beat === 4 && i < 5;
                const ly = 700 + (i % 2) * 86;
                return (
                    <g key={i} opacity={dempet ? 0.35 : 1}>
                        <Figur
                            x={x}
                            y={640}
                            farge={p.farge}
                            skala={1.9}
                            skjort={p.skjort}
                            krage={p.krage}
                            hatt={p.skjort ? null : '#2a2622'}
                        />
                        {svart ? (
                            <motion.g
                                key={`svar${i}`}
                                initial={{ scale: 0.3, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                                style={{ transformOrigin: `${x}px 380px` }}
                            >
                                {p.ja ? (
                                    <Hake x={x} y={380} r={40} />
                                ) : (
                                    <Kryss x={x} y={380} r={40} />
                                )}
                            </motion.g>
                        ) : (
                            <g>
                                <circle cx={x} cy={380} r={40} fill="#cbd5e1" />
                                <text
                                    x={x}
                                    y={398}
                                    textAnchor="middle"
                                    fontSize={50}
                                    fontWeight={800}
                                    fill="#ffffff"
                                >
                                    ?
                                </text>
                            </g>
                        )}
                        {p.linjer.map((l, j) => (
                            <Tekst
                                key={l}
                                x={x}
                                y={ly + j * 34}
                                str={j === 0 ? 32 : 27}
                                vekt={j === 0 ? 800 : 600}
                                farge={j === 0 ? '#0f172a' : '#475569'}
                            >
                                {l}
                            </Tekst>
                        ))}
                    </g>
                );
            })}
            <Vis nar={beat === 1}>
                <Kort
                    x={800}
                    y={160}
                    linjer={['Bare menn over 25 år', 'og bare noen av dem']}
                    kant="#0d9488"
                />
            </Vis>
            <Vis nar={beat === 3}>
                <Kort
                    x={x0 + 4 * dx}
                    y={160}
                    linjer={['Kvinner fikk', 'stemme først i 1913']}
                    kant="#dc2626"
                />
            </Vis>
            <Vis nar={beat === 4}>
                <rect
                    x={x0 + 5 * dx - 110}
                    y={300}
                    width={dx + 220}
                    height={580}
                    rx={30}
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth={6}
                    strokeDasharray="18 12"
                />
                <Kort x={x0 + 5.5 * dx} y={150} linjer={['Ingen stemme']} kant="#dc2626" />
            </Vis>
        </>
    );
}

/** Et hus med saltak. (x, y) er midten av grunnmuren. */
function Hus({
    x,
    y,
    b,
    h,
    vegg,
    tak = '#4d5a3a',
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    vegg: string;
    tak?: string;
}) {
    return (
        <g>
            <rect x={x - b / 2} y={y - h} width={b} height={h} fill={vegg} />
            <polygon
                points={`${x - b / 2 - 16},${y - h} ${x},${y - h - b * 0.38} ${x + b / 2 + 16},${y - h}`}
                fill={tak}
            />
            <rect
                x={x - b * 0.08}
                y={y - h * 0.55}
                width={b * 0.16}
                height={h * 0.55}
                fill="#3f2a1a"
            />
        </g>
    );
}

function Husmann({ beat }: { beat: number }) {
    const PLASS = 1230;
    const GARD = 380;
    // Husmannen står hjemme, men går til gården i beat 1.
    const husmannX = beat === 1 ? 760 : PLASS - 120;
    return (
        <>
            <defs>
                <linearGradient id="thrane-himmel" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#c7ddeb" />
                    <stop offset="1" stopColor="#eef3f0" />
                </linearGradient>
            </defs>
            <rect x={0} y={0} width={1600} height={900} fill="url(#thrane-himmel)" />
            <path d="M 0 560 Q 400 500 800 540 T 1600 520 L 1600 900 L 0 900 Z" fill="#a8bf86" />
            <path d="M 0 640 Q 500 610 900 640 T 1600 630 L 1600 900 L 0 900 Z" fill="#8fae6e" />
            {/* Bondens gård: våningshus, låve, stabbur og store åkre. */}
            <rect x={60} y={660} width={640} height={110} rx={10} fill="#d9c27a" opacity={0.8} />
            <Hus x={GARD - 120} y={640} b={230} h={110} vegg="#8a3324" />
            <Hus x={GARD + 150} y={640} b={250} h={150} vegg="#6b4a2e" />
            <Hus x={GARD + 330} y={640} b={80} h={70} vegg="#8a5a32" />
            <Tekst x={GARD} y={850} str={40}>
                Bondens gård
            </Tekst>
            {/* Husmannsplassen: lite hus og en liten flekk jord. */}
            <g opacity={beat === 3 ? 0.45 : 1}>
                <rect x={PLASS + 40} y={655} width={170} height={50} rx={8} fill="#b9a36a" />
                <Hus x={PLASS} y={640} b={120} h={70} vegg="#7a6a58" tak="#5d6b48" />
            </g>
            <Tekst x={PLASS + 40} y={850} str={40}>
                Husmannsplassen
            </Tekst>
            <Vis nar={beat === 0}>
                <Kort
                    x={PLASS}
                    y={170}
                    linjer={['Leid av bonden:', 'lite hus, litt jord']}
                    kant="#7c4a1e"
                />
            </Vis>
            {/* Husmannen selv. */}
            {beat < 3 && (
                <motion.g initial={false} animate={{ x: husmannX }} transition={{ duration: 0 }}>
                    <Figur x={0} y={700} farge="#57534e" skala={1.3} />
                </motion.g>
            )}
            <Vis nar={beat === 1}>
                <path
                    d={`M ${PLASS - 140} 610 Q 1000 470 ${790} 590`}
                    fill="none"
                    stroke="#b45309"
                    strokeWidth={8}
                    strokeLinecap="round"
                    markerEnd="url(#thrane-pil)"
                />
                <defs>
                    <marker
                        id="thrane-pil"
                        viewBox="0 0 10 10"
                        refX="5"
                        refY="5"
                        markerWidth="4"
                        markerHeight="4"
                        orient="auto"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#b45309" />
                    </marker>
                </defs>
                <Kort
                    x={1000}
                    y={170}
                    linjer={['Husleia:', 'arbeid på bondens gård']}
                    kant="#b45309"
                />
            </Vis>
            <Vis nar={beat === 2}>
                <g transform="translate(760 170)">
                    <rect
                        x={-150}
                        y={0}
                        width={300}
                        height={230}
                        rx={12}
                        fill="#fffdf5"
                        stroke="#94a3b8"
                        strokeWidth={4}
                    />
                    {[50, 90, 130, 170].map((yy) => (
                        <line
                            key={yy}
                            x1={-110}
                            y1={yy}
                            x2={110}
                            y2={yy}
                            stroke="#cbd5e1"
                            strokeWidth={8}
                            strokeLinecap="round"
                        />
                    ))}
                    <Kryss x={170} y={20} r={44} />
                </g>
                <Tekst x={760} y={450} str={40} farge="#991b1b">
                    Ingen skriftlig kontrakt
                </Tekst>
                <Kort
                    x={PLASS + 40}
                    y={170}
                    linjer={['Bonden kunne', 'kaste ham ut']}
                    kant="#dc2626"
                />
            </Vis>
            <Vis nar={beat === 3}>
                <Figur x={PLASS - 260} y={720} farge="#57534e" skala={1.3} />
                <Figur x={PLASS - 175} y={720} farge="#9f1239" skala={1.25} skjort />
                <Figur x={PLASS - 100} y={720} farge="#57534e" skala={0.8} hatt={null} />
                <Kort
                    x={PLASS - 60}
                    y={170}
                    linjer={['Syk eller gammel:', 'hele familien kunne', 'miste hjemmet']}
                    kant="#dc2626"
                />
            </Vis>
        </>
    );
}

export function ThraneBygda({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'stemmerett';
    const liste = OVERSKRIFTER[modus];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f4efe4' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'stemmerett' ? <Stemmerett beat={beat} /> : <Husmann beat={beat} />}
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
