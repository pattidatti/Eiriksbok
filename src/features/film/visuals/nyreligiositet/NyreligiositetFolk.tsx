import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Kort, NyOverskrift, Vis } from './felles';

/**
 * Menneskene (SVG 1600x900).
 * «matrise»: to akser, gammel eller ny, og hvem som bestemmer. Personene fra oppgaven
 * «Hvem bestemmer troen?» settes inn én etter én, og til slutt lyser grensen som teller.
 * «hvem»: undersøkelsen til Botvar og Gresaker: sju av ti kvinner, alderen 38 mot 50.
 * «typer»: søkere og shoppere, alternativ eller begge deler, og byttet som ikke kom.
 */

type Modus = 'matrise' | 'hvem' | 'typer';

const BAKGRUNN = '#f8f5ef';
const BLEKK = '#1e293b';
const LILLA = '#7c3aed';
const GULL = '#b45309';

const OVERSKRIFT: Record<Modus, string[]> = {
    matrise: [
        'Hvem bestemmer troen?',
        'Følger noe utenfor seg selv',
        'Stoler på egen følelse',
        'Ny bevegelse, strenge regler',
        'Gammel kirke, egen miks',
        'Her går grensen',
    ],
    hvem: [
        'Hvem er de nyåndelige?',
        'Sju av ti var kvinner',
        'Gjennomsnittsalderen',
        'Få unge',
    ],
    typer: [
        'Søkerne',
        'Shopperne',
        'Enten eller? Begge deler?',
        'En spirituell revolusjon?',
        'Bytter folk miljø? Ikke særlig ofte',
        'I det stille?',
    ],
};

/* ------------------------------------------------------------------ matrise */

const AX = 880;
const AY = 495;

const PERSONER = [
    { navn: 'Jonas', tekst: 'følger presten og læren', x: 520, y: 215, fra: 1, farge: '#2563eb' },
    { navn: 'Amir', tekst: 'ber slik Koranen beskriver', x: 520, y: 345, fra: 1, farge: '#0d9488' },
    { navn: 'Sara', tekst: 'tarot, hvis det føles riktig', x: 1220, y: 535, fra: 2, farge: '#db2777' },
    { navn: 'Eva', tekst: 'tar det som funker for henne', x: 1220, y: 680, fra: 2, farge: '#ea580c' },
    { navn: 'Mari', tekst: 'Hare Krishna: mesteren bestemmer', x: 1220, y: 230, fra: 3, farge: '#ca8a04' },
    { navn: 'Ole', tekst: 'kirkemedlem, setter selv sammen', x: 540, y: 620, fra: 4, farge: '#16a34a' },
];

function Matrise({ beat }: { beat: number }) {
    const slutt = beat >= 5;
    return (
        <>
            <motion.line
                x1={AX}
                y1={150}
                x2={AX}
                y2={870}
                stroke="#94a3b8"
                strokeWidth={5}
                animate={{ opacity: slutt ? 0.3 : 1 }}
            />
            <motion.line
                x1={175}
                y1={AY}
                x2={1570}
                y2={AY}
                animate={{ stroke: slutt ? GULL : '#94a3b8', strokeWidth: slutt ? 12 : 5 }}
            />
            <text x={535} y={175} textAnchor="middle" fontSize={36} fontWeight={900} fill={BLEKK}>
                Gammel religion
            </text>
            <text x={1225} y={175} textAnchor="middle" fontSize={36} fontWeight={900} fill={BLEKK}>
                Ny bevegelse eller egen miks
            </text>
            <text x={0} y={0} transform={`translate(150 300) rotate(-90)`} textAnchor="middle" fontSize={28} fontWeight={900} fill={BLEKK}>
                Følger noe utenfor seg
            </text>
            <text x={0} y={0} transform={`translate(150 700) rotate(-90)`} textAnchor="middle" fontSize={28} fontWeight={900} fill={BLEKK}>
                Stoler på egen følelse
            </text>
            <Vis nar={beat === 0}>
                <Kort x={1220} y={260} linjer={['Nytt = fritt?', 'Gammelt = strengt?']} str={44} farge="#ffffff" kant={LILLA} />
            </Vis>
            {PERSONER.map((pp) =>
                beat >= pp.fra ? (
                    <motion.g
                        key={pp.navn}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Kort x={pp.x} y={pp.y} linjer={[pp.navn, pp.tekst]} str={38} farge="#ffffff" kant={pp.farge} />
                    </motion.g>
                ) : null
            )}
            <Vis nar={slutt}>
                <Kort x={AX} y={AY - 50} linjer={['Grensen']} str={44} farge="#fef3c7" kant={GULL} />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ hvem */

function Figur({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle cx={0} cy={0} r={28} fill={farge} />
            <path d="M -42 120 Q -42 40 0 40 Q 42 40 42 120 Z" fill={farge} />
        </g>
    );
}

const ALDER_X = (a: number) => 200 + a * 15;

function Hvem({ beat }: { beat: number }) {
    return (
        <>
            <Vis nar={beat === 0}>
                <g transform="translate(330 300)">
                    <rect x={-110} y={-20} width={220} height={300} rx={16} fill="#ffffff" stroke="#334155" strokeWidth={6} />
                    <rect x={-50} y={-40} width={100} height={40} rx={10} fill="#64748b" />
                    {[40, 100, 160, 220].map((yy) => (
                        <g key={yy}>
                            <rect x={-80} y={yy} width={30} height={30} rx={4} fill="none" stroke="#334155" strokeWidth={4} />
                            <line x1={-35} y1={yy + 16} x2={80} y2={yy + 16} stroke="#94a3b8" strokeWidth={6} />
                        </g>
                    ))}
                </g>
                <Kort
                    x={1000}
                    y={330}
                    linjer={['Botvar og Gresaker (2013)', 'spørreskjema til rundt 500', 'i miljøet rundt Alternativt nettverk']}
                    str={44}
                    farge="#ffffff"
                    kant="#334155"
                />
            </Vis>
            <Vis nar={beat >= 1}>
                {Array.from({ length: 10 }, (_, i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.08 }}
                    >
                        <Figur x={260 + i * 120} y={beat >= 2 ? 200 : 300} farge={i < 7 ? LILLA : '#cbd5e1'} />
                    </motion.g>
                ))}
                <text x={260 + 3 * 120} y={beat >= 2 ? 370 : 480} textAnchor="middle" fontSize={40} fontWeight={800} fill={LILLA}>
                    7 av 10: kvinner
                </text>
            </Vis>
            <Vis nar={beat >= 2}>
                <line x1={ALDER_X(0)} y1={700} x2={ALDER_X(80)} y2={700} stroke={BLEKK} strokeWidth={6} />
                {[0, 20, 40, 60, 80].map((a) => (
                    <g key={a}>
                        <line x1={ALDER_X(a)} y1={688} x2={ALDER_X(a)} y2={712} stroke={BLEKK} strokeWidth={4} />
                        <text x={ALDER_X(a)} y={752} textAnchor="middle" fontSize={28} fontWeight={700} fill="#475569">
                            {a}
                        </text>
                    </g>
                ))}
                <text x={ALDER_X(80) + 20} y={710} fontSize={30} fontWeight={800} fill="#475569">
                    år
                </text>
                <circle cx={ALDER_X(38)} cy={700} r={18} fill="#64748b" />
                <text x={ALDER_X(38)} y={820} textAnchor="middle" fontSize={36} fontWeight={800} fill="#475569">
                    1999: 38 år i snitt
                </text>
                <line x1={ALDER_X(38)} y1={718} x2={ALDER_X(38)} y2={786} stroke="#64748b" strokeWidth={4} />
                <motion.circle
                    cx={ALDER_X(50)}
                    cy={700}
                    r={24}
                    fill={LILLA}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                />
                <text x={ALDER_X(50)} y={625} textAnchor="middle" fontSize={40} fontWeight={900} fill={LILLA}>
                    Botvar og Gresaker: 50 år
                </text>
                <line x1={ALDER_X(50)} y1={640} x2={ALDER_X(50)} y2={676} stroke={LILLA} strokeWidth={4} />
            </Vis>
            <Vis nar={beat >= 3}>
                <text x={ALDER_X(0)} y={640} textAnchor="start" fontSize={40} fontWeight={900} fill={GULL}>
                    få unge
                </text>
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ typer */

function Soker() {
    return (
        <g transform="translate(420 520)">
            {[0, 1, 2].map((rad) =>
                Array.from({ length: 4 - rad }, (_, i) => (
                    <rect
                        key={`${rad}-${i}`}
                        x={-160 + rad * 40 + i * 80}
                        y={140 - rad * 50}
                        width={76}
                        height={46}
                        rx={6}
                        fill="#a8a29e"
                        stroke="#57534e"
                        strokeWidth={4}
                    />
                ))
            )}
            <circle cx={0} cy={-80} r={34} fill="#fcd9b6" />
            <path d="M -44 80 Q -44 -30 0 -30 Q 44 -30 44 80 Z" fill="#2563eb" />
        </g>
    );
}

function Shopper() {
    return (
        <g transform="translate(1180 520)">
            <circle cx={0} cy={-80} r={34} fill="#fcd9b6" />
            <path d="M -44 80 Q -44 -30 0 -30 Q 44 -30 44 80 Z" fill="#db2777" />
            <g transform="translate(90 30)">
                <path d="M -50 0 L 50 0 L 38 80 L -38 80 Z" fill="#fde68a" stroke="#92400e" strokeWidth={5} />
                <path d="M -34 0 Q 0 -60 34 0" fill="none" stroke="#92400e" strokeWidth={6} />
                <circle cx={-18} cy={-6} r={14} fill="#a78bfa" />
                <rect x={4} y={-22} width={22} height={24} rx={4} fill="#34d399" />
            </g>
        </g>
    );
}

function Typer({ beat }: { beat: number }) {
    const C1 = { x: 630, y: 470 };
    const C2 = { x: 970, y: 470 };
    const R = 250;
    return (
        <>
            <Vis nar={beat <= 1}>
                <Soker />
                <Kort x={420} y={180} linjer={['Søkerne:', 'leter etter noe stødig', 'å bygge hele livet på']} str={42} farge="#dbeafe" kant="#2563eb" />
            </Vis>
            <Vis nar={beat === 1}>
                <Shopper />
                <Kort x={1180} y={180} linjer={['Shopperne:', 'opptatt av hva de selv', 'får ut av det her og nå']} str={42} farge="#fce7f3" kant="#db2777" />
            </Vis>
            <Vis nar={beat >= 2}>
                <circle cx={C1.x} cy={C1.y} r={R} fill="#bfdbfe" opacity={0.7} stroke="#1d4ed8" strokeWidth={5} />
                <circle cx={C2.x} cy={C2.y} r={R} fill="#e9d5ff" opacity={0.7} stroke={LILLA} strokeWidth={5} />
                <text x={C1.x - 90} y={C1.y + 12} textAnchor="middle" fontSize={40} fontWeight={900} fill="#1e3a8a">
                    Kirkelig
                </text>
                <text x={C2.x + 90} y={C2.y + 12} textAnchor="middle" fontSize={40} fontWeight={900} fill="#4c1d95">
                    Nyåndelig
                </text>
                <circle cx={800} cy={470} r={14} fill={GULL} />
            </Vis>
            <Vis nar={beat === 2}>
                <line x1={1180} y1={760} x2={812} y2={482} stroke={GULL} strokeWidth={5} />
                <Kort x={400} y={760} linjer={['For noen: et alternativ']} str={38} farge="#ffffff" kant="#1d4ed8" />
                <Kort x={1200} y={760} linjer={['Andre: begge deler']} str={38} farge="#fef3c7" kant={GULL} />
            </Vis>
            <Vis nar={beat === 3}>
                <motion.path
                    d={`M ${C1.x - 60} ${C1.y - 150} Q 800 ${C1.y - 340} ${C2.x + 60} ${C2.y - 150}`}
                    fill="none"
                    stroke="#b91c1c"
                    strokeWidth={22}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2 }}
                />
                <polygon points={`${C2.x + 60},${C2.y - 110} ${C2.x + 30},${C2.y - 170} ${C2.x + 100},${C2.y - 160}`} fill="#b91c1c" />
                <Kort x={800} y={750} linjer={['Noen forskere har ment:', 'kirkene tømmes, nyåndeligheten vokser']} str={40} farge="#fee2e2" kant="#b91c1c" />
            </Vis>
            <Vis nar={beat === 4}>
                <path
                    d={`M ${C1.x - 60} ${C1.y - 150} Q 800 ${C1.y - 340} ${C2.x + 60} ${C2.y - 150}`}
                    fill="none"
                    stroke="#b91c1c"
                    strokeWidth={5}
                    strokeDasharray="14 14"
                    opacity={0.7}
                />
                <Kort x={800} y={750} linjer={['Botvar og Gresaker: lite tyder på', 'at det er særlig vanlig å bytte']} str={40} farge="#ffffff" kant="#334155" />
            </Vis>
            <Vis nar={beat >= 5}>
                {[
                    [520, 380], [600, 560], [700, 330], [500, 620],
                    [900, 360], [1060, 560], [1110, 400], [980, 600],
                ].map(([x, y], i) => (
                    <g key={i}>
                        <circle cx={x} cy={y} r={22} fill="#fde68a" opacity={0.6} />
                        <circle cx={x} cy={y} r={10} fill={GULL} />
                    </g>
                ))}
                <Kort x={800} y={700} linjer={['Botvar og Gresaker:', 'endringen skjer heller i det stille.', 'Folk på alle sider blir mer opptatt', 'av egne erfaringer og valg']} str={36} farge="#fef3c7" kant={GULL} />
            </Vis>
        </>
    );
}

export function NyreligiositetFolk({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'matrise';
    const liste = OVERSKRIFT[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0" style={{ background: BAKGRUNN }}>
            <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
                {modus === 'matrise' && <Matrise beat={beat} />}
                {modus === 'hvem' && <Hvem beat={beat} />}
                {modus === 'typer' && <Typer beat={beat} />}
            </svg>
            <NyOverskrift tekst={overskrift} />
        </div>
    );
}
