import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Merke, Overskrift, Tekst, Vis } from './felles';
import { FONT } from './stil';

/**
 * Regnestykket i utilitarismen.
 * «herrer»: Bentham, lyst og smerte i stedet for store ideer, og de to herrene.
 * «kalkyle»: lystkalkylen, hvor sterk og hvor lenge, alle berørte teller likt, størst overskudd.
 * «mill»: Mill og kvaliteten på lysten, lavere og høyere gleder, mat og musikk.
 */

type Modus = 'herrer' | 'kalkyle' | 'mill';

const GRONN = '#15803d';
const ROD = '#b91c1c';

/* ----------------------------------------------------------------- herrer */

function Herrer({ beat }: { beat: number }) {
    const overskrift = ['Jeremy Bentham, 1748-1832', 'Moral: noe helt konkret', 'To herrer over menneskene'][
        Math.min(beat, 2)
    ];
    return (
        <>
            <Vis vis={beat === 0}>
                <Figur x={560} y={700} farge="#334155" skala={2.6} />
                {/* Parykk */}
                <circle cx={560} cy={700 - 118 * 2.6} r={26 * 2.6 + 6} fill="#e5e7eb" opacity={0.9} />
                <circle cx={560} cy={700 - 118 * 2.6 + 8} r={26 * 2.2} fill="#e0b98a" />
                <Kort x={1060} y={330} tekst="Britisk filosof" str={44} />
                <Kort x={1060} y={450} tekst="Grunnleggeren av utilitarismen" str={40} farge="#1e3a8a" kant="#1e3a8a" tekstFarge="#ffffff" />
            </Vis>
            <Vis vis={beat === 1}>
                <Kort x={430} y={380} tekst="Store ideer" str={46} />
                <Merke x={680} y={380} ok={false} />
                <Kort x={430} y={540} tekst="Religiøse regler" str={46} />
                <Merke x={730} y={540} ok={false} />
                <Kort x={1150} y={460} tekst="Lyst og smerte" str={60} farge="#fef3c7" kant="#d97706" />
                <Merke x={1150} y={600} ok />
            </Vis>
            <Vis vis={beat >= 2}>
                {/* To store figurer, smerte og lyst, over en rad med små mennesker */}
                <g>
                    <rect x={300} y={190} width={360} height={360} rx={40} fill={ROD} />
                    <text x={480} y={400} textAnchor="middle" fontSize={64} fontWeight={800} fill="#fff" style={FONT}>
                        SMERTE
                    </text>
                    <rect x={940} y={190} width={360} height={360} rx={40} fill={GRONN} />
                    <text x={1120} y={400} textAnchor="middle" fontSize={64} fontWeight={800} fill="#fff" style={FONT}>
                        LYST
                    </text>
                </g>
                {Array.from({ length: 13 }, (_, i) => (
                    <Figur key={i} x={260 + i * 90} y={740} farge={i % 2 ? '#475569' : '#64748b'} skala={0.75} />
                ))}
                <Kort x={800} y={820} tekst="Bentham: Smerte og lyst er menneskenes herrer" str={34} />
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

/* ---------------------------------------------------------------- kalkyle */

// Tenkt eksempel: lyst (opp) og smerte (ned) for tre berørte per handling.
const HANDLINGER = [
    { navn: 'Handling A', x: 500, lyst: [70, 50, 40], smerte: [40, 60, 50] },
    { navn: 'Handling B', x: 1100, lyst: [60, 60, 50], smerte: [20, 30, 20] },
];
const GRUNN = 560;
const SKALA = 2;

function Kalkyle({ beat }: { beat: number }) {
    const overskrift = [
        'Lystkalkylen: hvilken handling er best?',
        'Hvor sterk? Hvor lenge?',
        'Alle berørte teller like mye',
        'Velg størst overskudd av lyst',
    ][Math.min(beat, 3)];
    return (
        <>
            <Vis vis={beat === 0}>
                {HANDLINGER.map((h) => (
                    <g key={h.navn}>
                        <rect x={h.x - 220} y={220} width={440} height={520} rx={30} fill="#ffffff" stroke="#cbd5e1" strokeWidth={4} />
                        <Tekst x={h.x} y={300} str={46}>
                            {h.navn}
                        </Tekst>
                        <Tekst x={h.x} y={520} str={120} farge="#94a3b8">
                            ?
                        </Tekst>
                    </g>
                ))}
            </Vis>
            <Vis vis={beat === 1}>
                {/* Én lykke-blokk: høyden er styrken, bredden er hvor lenge den varer */}
                <motion.rect
                    x={560}
                    y={300}
                    height={280}
                    fill={GRONN}
                    rx={12}
                    initial={{ width: 0 }}
                    animate={{ width: 480 }}
                    transition={{ duration: 1.6, delay: 0.6 }}
                />
                <line x1={500} y1={580} x2={500} y2={300} stroke="#0f172a" strokeWidth={6} markerEnd="url(#pil)" />
                <Tekst x={470} y={450} str={42} anker="end">
                    Hvor sterk?
                </Tekst>
                <line x1={560} y1={640} x2={1040} y2={640} stroke="#0f172a" strokeWidth={6} markerEnd="url(#pil)" />
                <Tekst x={800} y={710} str={42}>
                    Hvor lenge varer den?
                </Tekst>
                <Tekst x={800} y={460} str={48} farge="#ffffff">
                    Lykke
                </Tekst>
            </Vis>
            <Vis vis={beat >= 2}>
                <line x1={180} y1={GRUNN} x2={1420} y2={GRUNN} stroke="#0f172a" strokeWidth={4} />
                {HANDLINGER.map((h, hi) => (
                    <g key={h.navn} opacity={beat >= 3 && hi === 0 ? 0.45 : 1}>
                        <Tekst x={h.x} y={190} str={44}>
                            {h.navn}
                        </Tekst>
                        {h.lyst.map((l, i) => {
                            const x = h.x - 150 + i * 150;
                            return (
                                <g key={i}>
                                    <motion.rect
                                        x={x - 40}
                                        width={80}
                                        fill={GRONN}
                                        initial={{ y: GRUNN, height: 0 }}
                                        animate={{ y: GRUNN - l * SKALA, height: l * SKALA }}
                                        transition={{ duration: 0.8, delay: 0.2 * i + hi * 0.6 }}
                                    />
                                    <motion.rect
                                        x={x - 40}
                                        y={GRUNN}
                                        width={80}
                                        fill={ROD}
                                        initial={{ height: 0 }}
                                        animate={{ height: h.smerte[i] * SKALA }}
                                        transition={{ duration: 0.8, delay: 0.2 * i + hi * 0.6 + 0.3 }}
                                    />
                                    <Figur x={x} y={GRUNN + 300} farge="#475569" skala={0.55} />
                                </g>
                            );
                        })}
                    </g>
                ))}
                <rect x={200} y={190} width={26} height={26} fill={GRONN} />
                <Tekst x={238} y={212} str={30} anker="start" vekt={700}>
                    lyst
                </Tekst>
                <rect x={200} y={236} width={26} height={26} fill={ROD} />
                <Tekst x={238} y={258} str={30} anker="start" vekt={700}>
                    smerte
                </Tekst>
            </Vis>
            <Vis vis={beat >= 3}>
                <Kort x={1100} y={300} tekst="Mest lyst over smerte" str={34} farge="#dcfce7" kant={GRONN} />
                <Merke x={1395} y={300} ok r={36} />
            </Vis>
            <Tekst x={1560} y={880} str={26} farge="#64748b" anker="end" vekt={600}>
                Tenkt eksempel
            </Tekst>
            {beat !== 3 && <Overskrift tekst={overskrift} />}
            {beat === 3 && <Overskrift tekst={overskrift} str={40} />}
        </>
    );
}

/* ------------------------------------------------------------------- mill */

function Tallerken({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <ellipse cx={x} cy={y} rx={90} ry={34} fill="#ffffff" stroke="#94a3b8" strokeWidth={4} />
            <ellipse cx={x} cy={y - 4} rx={55} ry={18} fill="#f59e0b" />
            <rect x={x + 110} y={y - 70} width={10} height={100} rx={4} fill="#64748b" />
        </g>
    );
}

function Note({ x, y }: { x: number; y: number }) {
    return (
        <g fill="#4338ca">
            <ellipse cx={x - 40} cy={y + 30} rx={30} ry={22} />
            <ellipse cx={x + 50} cy={y + 10} rx={30} ry={22} />
            <rect x={x - 14} y={y - 90} width={10} height={122} />
            <rect x={x + 76} y={y - 110} width={10} height={122} />
            <path d={`M ${x - 14} ${y - 90} L ${x + 86} ${y - 110} L ${x + 86} ${y - 80} L ${x - 14} ${y - 60} Z`} />
        </g>
    );
}

function Mill({ beat }: { beat: number }) {
    const overskrift = [
        'John Stuart Mill, 1806-1873',
        'Hvor mye, eller også hvor god?',
        'Lavere og høyere gleder',
        'En time mat, en time musikk',
    ][Math.min(beat, 3)];
    return (
        <>
            <Vis vis={beat === 0}>
                <Figur x={1000} y={720} farge="#1e3a8a" skala={2.4} />
                <Kort x={1000} y={790} tekst="Mill var mindre streng" str={40} farge="#1e3a8a" kant="#1e3a8a" tekstFarge="#ffffff" />
                <Figur x={420} y={640} farge="#64748b" skala={1.4} />
                <Kort x={420} y={710} tekst="Bentham" str={36} />
                <line x1={540} y1={480} x2={820} y2={480} stroke="#0f172a" strokeWidth={6} markerEnd="url(#pil)" />
                <Tekst x={680} y={450} str={32} vekt={700}>
                    bygde videre
                </Tekst>
            </Vis>
            <Vis vis={beat === 1}>
                <rect x={160} y={200} width={600} height={560} rx={30} fill="#ffffff" stroke="#94a3b8" strokeWidth={4} />
                <Tekst x={460} y={280} str={44}>
                    Bentham
                </Tekst>
                <Tekst x={460} y={350} str={36} vekt={600} farge="#334155">
                    Hvor mye lyst?
                </Tekst>
                <motion.rect
                    x={400}
                    width={120}
                    fill={GRONN}
                    rx={8}
                    initial={{ y: 700, height: 0 }}
                    animate={{ y: 470, height: 230 }}
                    transition={{ duration: 1 }}
                />
                <rect x={840} y={200} width={600} height={560} rx={30} fill="#ffffff" stroke="#4338ca" strokeWidth={6} />
                <Tekst x={1140} y={280} str={44} farge="#312e81">
                    Mill
                </Tekst>
                <Tekst x={1140} y={350} str={36} vekt={600} farge="#334155">
                    Hvor mye, og hvor god?
                </Tekst>
                <motion.rect
                    x={1000}
                    width={120}
                    fill={GRONN}
                    rx={8}
                    initial={{ y: 700, height: 0 }}
                    animate={{ y: 470, height: 230 }}
                    transition={{ duration: 1, delay: 0.6 }}
                />
                <Kort x={1300} y={560} tekst="Kvalitet" str={36} farge="#e0e7ff" kant="#4338ca" tekstFarge="#312e81" />
            </Vis>
            <Vis vis={beat === 2}>
                <rect x={160} y={220} width={600} height={540} rx={30} fill="#fff7ed" stroke="#f59e0b" strokeWidth={4} />
                <Tekst x={460} y={310} str={46}>
                    Lavere gleder
                </Tekst>
                <Tekst x={460} y={370} str={36} vekt={600} farge="#7c2d12">
                    de kroppslige
                </Tekst>
                <Tallerken x={440} y={560} />
                <rect x={840} y={220} width={600} height={540} rx={30} fill="#eef2ff" stroke="#4338ca" strokeWidth={4} />
                <Tekst x={1140} y={310} str={46}>
                    Høyere gleder
                </Tekst>
                <Tekst x={1140} y={370} str={36} vekt={600} farge="#312e81">
                    de åndelige
                </Tekst>
                <Note x={1120} y={560} />
            </Vis>
            <Vis vis={beat >= 3}>
                <Tallerken x={420} y={470} />
                <Kort x={440} y={640} tekst="En time med god mat" str={38} farge="#fff7ed" kant="#f59e0b" />
                <Note x={1160} y={470} />
                <Kort x={1180} y={640} tekst="En time med god musikk" str={38} farge="#eef2ff" kant="#4338ca" />
                <Tekst x={800} y={510} str={150} farge={ROD}>
                    ≠
                </Tekst>
                <Kort x={800} y={790} tekst="Begge behagelige, men ikke det samme" str={34} />
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

export function UtilitarismeVekt({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'herrer';
    return (
        <Flate bakgrunn="#f4efe6">
            <defs>
                <marker id="pil" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#0f172a" />
                </marker>
            </defs>
            {modus === 'herrer' && <Herrer beat={beat} />}
            {modus === 'kalkyle' && <Kalkyle beat={beat} />}
            {modus === 'mill' && <Mill beat={beat} />}
        </Flate>
    );
}
