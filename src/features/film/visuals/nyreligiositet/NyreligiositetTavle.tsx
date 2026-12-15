import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Kort, NyOverskrift, Vis } from './felles';

/**
 * Tavla (SVG 1600x900).
 * «kilder»: nyreligiøsitet i midten, og hvor bevegelsene har hentet ideene fra.
 * «bolge»: tidslinja fra 1875 til New Age: motkulturen, bransjen, egen miks.
 * «tidsalder»: New Age = ny tidsalder. Astrologiens perioder på rundt 2000 år.
 * «kraft»: den guddommelige kraften inni mennesket, og ordene de heller bruker.
 */

type Modus = 'kilder' | 'bolge' | 'tidsalder' | 'kraft';

const BAKGRUNN = '#f5f0e6';
const BLEKK = '#1e293b';
const LILLA = '#7c3aed';
const GULL = '#b45309';

const OVERSKRIFT: Record<Modus, string[]> = {
    kilder: [
        'Hva er nyreligiøsitet?',
        'Hvor kommer ideene fra?',
        'Hvor kommer ideene fra?',
        'Hvor kommer ideene fra?',
        'Hvor kommer ideene fra?',
        'Startet som nye bevegelser',
    ],
    bolge: [
        'Den store bølgen',
        'Den store bølgen',
        'Den store bølgen',
        'En bransje',
        'Egen tro: New Age',
    ],
    tidsalder: [
        'New Age',
        'Astrologi',
        'Perioder på rundt 2000 år',
        'Fiskenes tidsalder',
        'Vannmannens tidsalder',
    ],
    kraft: [
        'Kraften inni mennesket?',
        'Kraften inni mennesket?',
        'Et annet ord enn religion',
        'Et annet ord enn religion',
    ],
};

/* ------------------------------------------------------------------ kilder */

const MIDT = { x: 800, y: 450 };

const KILDER = [
    { fra: 1, x: 340, y: 170, linjer: ['Fra indisk religion', 'Hare Krishna:', 'en guru i sentrum'], farge: '#fde68a' },
    { fra: 2, x: 1260, y: 170, linjer: ['Fra kristendommen', 'Jehovas vitner,', 'Siste Dagers Hellige'], farge: '#bfdbfe' },
    { fra: 3, x: 330, y: 590, linjer: ['Fra islam', "Bahá'í"], farge: '#bbf7d0' },
    { fra: 3, x: 1230, y: 590, linjer: ['Fra gamle førkristne', 'religioner og naturreligion:', 'Wicca, moderne åsatro, nysjamanisme'], farge: '#d9f99d' },
    { fra: 4, x: 800, y: 740, linjer: ['Fra hemmelig kunnskap', '(okkultisme): Teosofisk samfunn'], farge: '#e9d5ff' },
];

function Kilder({ beat }: { beat: number }) {
    return (
        <>
            {KILDER.map((k, i) => {
                if (beat < k.fra) return null;
                const fremhevet = beat >= 5 && (i === 1 || i === 2);
                const dempet = beat >= 5 && !fremhevet;
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: dempet ? 0.3 : 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <line
                            x1={k.x}
                            y1={k.y + 60}
                            x2={MIDT.x}
                            y2={MIDT.y}
                            stroke={fremhevet ? GULL : '#94a3b8'}
                            strokeWidth={fremhevet ? 8 : 5}
                        />
                        <Kort
                            x={k.x}
                            y={k.y}
                            linjer={k.linjer}
                            str={40}
                            farge={k.farge}
                            kant={fremhevet ? GULL : '#334155'}
                        />
                    </motion.g>
                );
            })}
            {beat < 5 ? (
                <g>
                    <circle cx={MIDT.x} cy={MIDT.y} r={132} fill={LILLA} stroke="#4c1d95" strokeWidth={6} />
                    <text x={MIDT.x} y={MIDT.y - 6} textAnchor="middle" fontSize={34} fontWeight={900} fill="#fff">
                        Nyreligiøsitet
                    </text>
                    <text x={MIDT.x} y={MIDT.y + 36} textAnchor="middle" fontSize={26} fontWeight={700} fill="#ede9fe">
                        et samlenavn
                    </text>
                </g>
            ) : (
                <Vis nar>
                    <Kort
                        x={MIDT.x}
                        y={MIDT.y - 85}
                        linjer={['Startet som nye bevegelser', 'I dag regner mange dem', 'som egne religioner']}
                        str={36}
                        farge="#fef3c7"
                        kant={GULL}
                    />
                </Vis>
            )}
            <Vis nar={beat === 0}>
                <Kort
                    x={800}
                    y={160}
                    linjer={['Nye former for religion i Vesten', 'fra slutten av 1800-tallet']}
                    str={40}
                />
                <Kort x={330} y={400} linjer={['Faste organisasjoner', 'med medlemmer og ledere']} str={36} farge="#ede9fe" />
                <Kort x={1270} y={400} linjer={['Løse og personlige', 'uten medlemskort']} str={36} farge="#ede9fe" />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ bølgen */

const LINJE_Y = 520;

function Bolge({ beat }: { beat: number }) {
    const ny = beat >= 4;
    return (
        <>
            <line x1={90} y1={LINJE_Y} x2={1510} y2={LINJE_Y} stroke={BLEKK} strokeWidth={6} />
            <polygon points={`1510,${LINJE_Y - 16} 1545,${LINJE_Y} 1510,${LINJE_Y + 16}`} fill={BLEKK} />
            {/* Det som skjedde før: dempet */}
            <g opacity={0.5}>
                <circle cx={150} cy={LINJE_Y} r={14} fill={BLEKK} />
                <text x={150} y={LINJE_Y - 32} textAnchor="middle" fontSize={40} fontWeight={800} fill={BLEKK}>
                    1875
                </text>
                <circle cx={290} cy={LINJE_Y} r={14} fill={BLEKK} />
                <text x={290} y={LINJE_Y + 64} textAnchor="middle" fontSize={40} fontWeight={800} fill={BLEKK}>
                    1893
                </text>
            </g>
            {/* 1960- og 1970-tallet */}
            <motion.rect
                x={470}
                y={LINJE_Y - 22}
                width={260}
                height={44}
                rx={22}
                initial={{ opacity: 0 }}
                animate={{ opacity: ny ? 0.45 : 1 }}
                fill={LILLA}
            />
            <text x={600} y={LINJE_Y - 40} textAnchor="middle" fontSize={38} fontWeight={800} fill={BLEKK} opacity={ny ? 0.5 : 1}>
                1960- og 1970-tallet
            </text>
            {/* 1980-tallet */}
            <Vis nar={beat >= 3}>
                <circle cx={1200} cy={LINJE_Y} r={20} fill={GULL} />
                <text x={1200} y={LINJE_Y - 40} textAnchor="middle" fontSize={38} fontWeight={800} fill={BLEKK}>
                    1980-tallet
                </text>
            </Vis>
            {!ny && (
                <>
                    <Vis nar={beat >= 0}>
                        <Kort x={540} y={170} linjer={['Motkulturen:', 'mange unge gjør opprør']} str={38} farge="#ede9fe" dempet={beat >= 2} />
                    </Vis>
                    <Vis nar={beat >= 1}>
                        <Kort x={560} y={610} linjer={['Fra politikk', 'til åndelige veier']} str={38} farge="#fef9c3" dempet={beat >= 2} />
                    </Vis>
                    <Vis nar={beat >= 2}>
                        <Kort
                            x={1190}
                            y={160}
                            linjer={['Hare Krishna og', 'Transcendental meditasjon', 'spres i Vesten, tilpasset livet her']}
                            str={36}
                            farge="#fde68a"
                            dempet={beat >= 3}
                        />
                    </Vis>
                    <Vis nar={beat >= 3}>
                        <Kort
                            x={1180}
                            y={610}
                            linjer={['En bransje:', 'kurs, bøker og terapier', 'Norge: Alternativt nettverk']}
                            str={38}
                            farge="#fed7aa"
                            kant={GULL}
                        />
                    </Vis>
                </>
            )}
            <Vis nar={ny}>
                <circle cx={1440} cy={LINJE_Y} r={22} fill={LILLA} />
                {[
                    ['#fde68a', 980, 200],
                    ['#bfdbfe', 1120, 170],
                    ['#bbf7d0', 1260, 210],
                    ['#e9d5ff', 1050, 300],
                    ['#fecaca', 1200, 310],
                    ['#d9f99d', 1330, 290],
                ].map(([f, x, y], i) => (
                    <motion.rect
                        key={i}
                        width={90}
                        height={90}
                        rx={14}
                        fill={f as string}
                        stroke={BLEKK}
                        strokeWidth={4}
                        initial={{ x: (x as number) - 480, y: (y as number) + 300, opacity: 0 }}
                        animate={{ x: x as number, y: y as number, opacity: 1 }}
                        transition={{ duration: 1.1, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
                    />
                ))}
                <Kort x={1160} y={600} linjer={['Ofte kalt New Age:', 'en egen tro, satt sammen', 'av biter fra mange steder']} str={44} farge="#ede9fe" kant={LILLA} />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ tidsalder */

function Fisker({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`} fill="#1d4ed8">
            <path d="M -90 -30 Q -40 -70 10 -30 L 40 -55 L 40 -5 L 10 -30 Q -40 10 -90 -30 Z" />
            <path d="M 90 30 Q 40 -10 -10 30 L -40 5 L -40 55 L -10 30 Q 40 70 90 30 Z" />
            <circle cx={-68} cy={-34} r={5} fill="#fff" />
            <circle cx={68} cy={26} r={5} fill="#fff" />
        </g>
    );
}

function Vannbarer({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M -40 -60 L 40 -60 L 30 20 Q 0 40 -30 20 Z" fill="#0e7490" />
            <path d="M -30 -40 Q 0 -30 30 -40" stroke="#a5f3fc" strokeWidth={6} fill="none" />
            {[0, 1, 2].map((i) => (
                <path
                    key={i}
                    d={`M ${-90 + i * 0} ${40 + i * 26} q 22 -18 45 0 t 45 0 t 45 0 t 45 0`}
                    stroke="#06b6d4"
                    strokeWidth={8}
                    fill="none"
                    strokeLinecap="round"
                />
            ))}
        </g>
    );
}

function Tidsalder({ beat }: { beat: number }) {
    const BAND_Y = 470;
    const seg = [
        { x: 120, w: 440, navn: 'Tidligere', farge: '#e2e8f0' },
        { x: 580, w: 440, navn: 'Fiskenes', farge: '#bfdbfe' },
        { x: 1040, w: 440, navn: 'Vannmannens', farge: '#a5f3fc' },
    ];
    return (
        <>
            <Vis nar={beat === 0}>
                <text x={800} y={420} textAnchor="middle" fontSize={150} fontWeight={900} fill={LILLA}>
                    New Age
                </text>
                <text x={800} y={560} textAnchor="middle" fontSize={70} fontWeight={800} fill={BLEKK}>
                    = ny tidsalder
                </text>
            </Vis>
            <Vis nar={beat === 1}>
                {[
                    [380, 260, 34, '#fbbf24'],
                    [640, 200, 22, '#f97316'],
                    [930, 230, 28, '#94a3b8'],
                    [1200, 270, 18, '#ef4444'],
                ].map(([x, y, r, f], i) => (
                    <g key={i}>
                        <circle cx={x as number} cy={y as number} r={r as number} fill={f as string} />
                        <line x1={x as number} y1={(y as number) + (r as number)} x2={800} y2={560} stroke="#cbd5e1" strokeWidth={4} strokeDasharray="12 10" />
                    </g>
                ))}
                {[200, 520, 1080, 1380, 760].map((x, i) => (
                    <text key={x} x={x} y={190 + (i % 2) * 90} fontSize={44} fill="#ca8a04">
                        ✦
                    </text>
                ))}
                <circle cx={800} cy={590} r={34} fill="#fcd9b6" />
                <path d="M 755 720 Q 755 630 800 630 Q 845 630 845 720 Z" fill="#64748b" />
                <Kort x={800} y={750} linjer={['Astrologien: læren om at stjernene', 'og planetene påvirker livene våre']} str={38} farge="#fef3c7" />
            </Vis>
            <Vis nar={beat >= 2}>
                <text x={800} y={240} textAnchor="middle" fontSize={34} fontWeight={700} fill="#475569">
                    Ifølge astrologien:
                </text>
                {seg.map((s, i) => {
                    const aktiv = (beat === 3 && i === 1) || (beat >= 4 && i === 2);
                    const dempet = beat >= 3 && !aktiv;
                    return (
                        <motion.g key={s.navn} animate={{ opacity: dempet ? 0.4 : 1 }} transition={{ duration: 0.5 }}>
                            <rect
                                x={s.x}
                                y={BAND_Y - 140}
                                width={s.w}
                                height={280}
                                rx={24}
                                fill={s.farge}
                                stroke={aktiv ? BLEKK : '#94a3b8'}
                                strokeWidth={aktiv ? 8 : 4}
                            />
                            <text x={s.x + s.w / 2} y={BAND_Y + 100} textAnchor="middle" fontSize={38} fontWeight={800} fill={BLEKK}>
                                {s.navn}
                            </text>
                            <text x={s.x + s.w / 2} y={BAND_Y + 200} textAnchor="middle" fontSize={34} fontWeight={700} fill="#475569">
                                ca. 2000 år
                            </text>
                        </motion.g>
                    );
                })}
                <Vis nar={beat >= 3}>
                    <Fisker x={800} y={BAND_Y - 40} />
                </Vis>
                <Vis nar={beat === 3}>
                    <Kort x={800} y={710} linjer={['De siste 2000 årene:', 'kristendommens tid']} str={38} farge="#ffffff" kant="#1d4ed8" />
                </Vis>
                <Vis nar={beat >= 4}>
                    <Vannbarer x={1260} y={BAND_Y - 70} />
                    <polygon points="1030,300 1050,300 1040,330" fill={BLEKK} />
                    <text x={1040} y={290} textAnchor="middle" fontSize={30} fontWeight={800} fill={BLEKK}>
                        rundt årtusenskiftet
                    </text>
                    <Kort x={1100} y={720} linjer={['Ifølge astrologien: en ny tid', 'der mennesker skulle tenke', 'mer helhetlig']} str={38} farge="#ecfeff" kant="#0e7490" />
                </Vis>
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ kraft */

function Kraft({ beat }: { beat: number }) {
    const PX = 420;
    return (
        <>
            {/* Mennesket */}
            <circle cx={PX} cy={260} r={70} fill="#e2e8f0" stroke="#64748b" strokeWidth={5} />
            <path
                d={`M ${PX - 150} 800 Q ${PX - 160} 360 ${PX} 350 Q ${PX + 160} 360 ${PX + 150} 800 Z`}
                fill="#e2e8f0"
                stroke="#64748b"
                strokeWidth={5}
            />
            <circle cx={PX} cy={520} r={60} fill="#fbbf24" opacity={0.95} />
            <circle cx={PX} cy={520} r={120} fill="#fde68a" opacity={0.35} />
            <Vis nar={beat >= 1}>
                {Array.from({ length: 10 }, (_, i) => {
                    const a = (i / 10) * Math.PI * 2;
                    return (
                        <motion.line
                            key={i}
                            x1={PX + Math.cos(a) * 80}
                            y1={520 + Math.sin(a) * 80}
                            x2={PX + Math.cos(a) * 250}
                            y2={520 + Math.sin(a) * 250}
                            stroke="#f59e0b"
                            strokeWidth={8}
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1, delay: i * 0.05 }}
                        />
                    );
                })}
            </Vis>
            <Vis nar={beat === 0}>
                <Kort x={1110} y={330} linjer={['Mange tror:', 'en guddommelig kraft', 'inni hvert menneske']} str={44} farge="#fef3c7" kant={GULL} />
            </Vis>
            <Vis nar={beat === 1}>
                <Kort x={1110} y={330} linjer={['De mener:', 'du kan lære metoder', 'for å slippe den fri']} str={44} farge="#fef3c7" kant={GULL} />
            </Vis>
            <Vis nar={beat >= 2}>
                <text x={1110} y={210} textAnchor="middle" fontSize={40} fontWeight={800} fill="#475569">
                    Mange sier heller:
                </text>
                {['spiritualitet', 'åndelighet', 'selvutvikling'].map((ord, i) => (
                    <motion.g
                        key={ord}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.3, type: 'spring', stiffness: 200, damping: 18 }}
                        style={{ transformOrigin: `1110px ${300 + i * 110}px` }}
                    >
                        <Kort x={1110} y={250 + i * 110} linjer={[ord]} str={48} farge="#ede9fe" kant={LILLA} />
                    </motion.g>
                ))}
            </Vis>
            <Vis nar={beat >= 3}>
                <Kort
                    x={1110}
                    y={620}
                    linjer={['Religion', 'for dem: gammeldags,', 'med faste regler']}
                    str={44}
                    farge="#e2e8f0"
                    kant="#64748b"
                    tekst="#334155"
                />
            </Vis>
        </>
    );
}

export function NyreligiositetTavle({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'kilder';
    const liste = OVERSKRIFT[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0" style={{ background: BAKGRUNN }}>
            <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
                {modus === 'kilder' && <Kilder beat={beat} />}
                {modus === 'bolge' && <Bolge beat={beat} />}
                {modus === 'tidsalder' && <Tidsalder beat={beat} />}
                {modus === 'kraft' && <Kraft beat={beat} />}
            </svg>
            <NyOverskrift tekst={overskrift} />
        </div>
    );
}
