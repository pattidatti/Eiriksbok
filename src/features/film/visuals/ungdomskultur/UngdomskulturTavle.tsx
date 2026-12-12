import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Kort, Overskrift, Vis } from './felles';

/**
 * Tavla i ungdomskulturfilmen (SVG 1600x900). Fire moduser:
 * - teen: årene 13 til 19 som slutter på «-teen», så en tidslinje: mote for de rike,
 *   1950-tallet og 1960-tallet.
 * - subkultur: en stor sirkel (ungdomskulturen) med mindre sirkler inni.
 * - motkultur: samfunnets verdier. Motkulturen står utenfor og avviser dem,
 *   subkulturen står inni og deler dem, med egen stil på toppen.
 * - retning: ovenfra og ned, nedenfra og opp, og rask mote.
 */

type Modus = 'teen' | 'subkultur' | 'motkultur' | 'retning';

const B = 1600;
const H = 900;
const BLEKK = '#0f172a';
const LILLA = '#7c3aed';
const GRONN = '#0d9488';
const ROD = '#dc2626';
const GULL = '#ca8a04';
const BLA = '#2563eb';

/* ------------------------------------------------------------------ */
/* teen                                                                 */
/* ------------------------------------------------------------------ */

const AAR: [number, string][] = [
    [13, 'thir'],
    [14, 'four'],
    [15, 'fif'],
    [16, 'six'],
    [17, 'seven'],
    [18, 'eigh'],
    [19, 'nine'],
];

function Teen({ beat }: { beat: number }) {
    if (beat <= 1) {
        return (
            <g>
                {AAR.map(([n, ord], i) => {
                    const x = 170 + i * 210;
                    return (
                        <motion.g
                            key={n}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.15 * i, duration: 0.4 }}
                        >
                            <rect
                                x={x - 90}
                                y={300}
                                width={180}
                                height={190}
                                rx={24}
                                fill="#ffffff"
                                stroke={LILLA}
                                strokeWidth={5}
                            />
                            <text
                                x={x}
                                y={425}
                                textAnchor="middle"
                                fontSize={96}
                                fontWeight={900}
                                fill={LILLA}
                                fontFamily="Outfit, Inter, sans-serif"
                            >
                                {n}
                            </text>
                            {beat >= 1 && (
                                <text
                                    x={x}
                                    y={570}
                                    textAnchor="middle"
                                    fontSize={36}
                                    fontWeight={700}
                                    fill={BLEKK}
                                    fontFamily="Outfit, Inter, sans-serif"
                                >
                                    {ord}
                                    <tspan fill={ROD} fontWeight={900}>
                                        teen
                                    </tspan>
                                </text>
                            )}
                        </motion.g>
                    );
                })}
                <Vis nar={beat >= 1}>
                    <Kort
                        x={B / 2}
                        y={720}
                        linjer={['Årene som slutter på «-ten» på engelsk']}
                        kant={ROD}
                    />
                </Vis>
            </g>
        );
    }
    // Tidslinja
    const punkter = [
        {
            x: 300,
            tittel: 'Lenge',
            linjer: ['Mote var lenge', 'bare for de rikeste'],
            fra: 3,
            farge: GULL,
        },
        {
            x: 800,
            tittel: '1950-tallet',
            linjer: ['Egen tenåringskultur', 'egen musikk og mote'],
            fra: 2,
            farge: LILLA,
        },
        {
            x: 1300,
            tittel: '1960-tallet',
            linjer: ['Mary Quant lager', 'klær for unge'],
            fra: 4,
            farge: ROD,
        },
    ];
    return (
        <g>
            <line x1={120} y1={330} x2={1480} y2={330} stroke="#94a3b8" strokeWidth={8} />
            {punkter.map((p) => (
                <Vis key={p.tittel} nar={beat >= p.fra}>
                    <circle cx={p.x} cy={330} r={22} fill={p.farge} />
                    <text
                        x={p.x}
                        y={270}
                        textAnchor="middle"
                        fontSize={52}
                        fontWeight={900}
                        fill={p.farge}
                        fontFamily="Outfit, Inter, sans-serif"
                    >
                        {p.tittel}
                    </text>
                    <Kort x={p.x} y={480} linjer={p.linjer} kant={p.farge} storrelse={36} />
                </Vis>
            ))}
            <Vis nar={beat >= 4} forsinkelse={1}>
                <Kort
                    x={1170}
                    y={700}
                    linjer={['Slagord: «Kle deg som du vil»']}
                    farge={ROD}
                    tekstfarge="#ffffff"
                    kant={ROD}
                    storrelse={34}
                />
            </Vis>
            <Vis nar={beat >= 2}>
                <g>
                    {[0, 1, 2].map((i) => (
                        <Figur key={i} x={300 + i * 100} y={760} h={130} farge={LILLA} />
                    ))}
                </g>
            </Vis>
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* subkultur                                                            */
/* ------------------------------------------------------------------ */

const SMAA = [
    { x: 560, y: 380, r: 95, farge: '#22c55e' },
    { x: 820, y: 300, r: 80, farge: '#0ea5e9' },
    { x: 1040, y: 420, r: 90, farge: '#f97316' },
    { x: 650, y: 620, r: 85, farge: '#a855f7' },
    { x: 930, y: 640, r: 100, farge: '#ef4444' },
];
const DELER = ['Interesser', 'Verdier', 'Klesstil', 'Musikksmak'];

function Subkultur({ beat }: { beat: number }) {
    const valgt = SMAA[4];
    return (
        <g>
            <circle cx={800} cy={480} r={370} fill="#f1f5f9" stroke="#64748b" strokeWidth={6} />
            <text
                x={800}
                y={815}
                textAnchor="middle"
                fontSize={40}
                fontWeight={800}
                fill="#475569"
                fontFamily="Outfit, Inter, sans-serif"
            >
                Ungdomskulturen
            </text>
            {SMAA.map((s, i) => (
                <motion.g
                    key={i}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: beat >= 1 && s !== valgt ? 0.35 : 1, scale: 1 }}
                    transition={{ delay: 0.2 + i * 0.15, duration: 0.5 }}
                    style={{ transformOrigin: `${s.x}px ${s.y}px` }}
                >
                    <circle
                        cx={s.x}
                        cy={s.y}
                        r={s.r}
                        fill={s.farge}
                        fillOpacity={0.25}
                        stroke={s.farge}
                        strokeWidth={5}
                    />
                    {[-1, 0, 1].map((k) => (
                        <Figur
                            key={k}
                            x={s.x + k * s.r * 0.42}
                            y={s.y + s.r * 0.45}
                            h={s.r * 0.75}
                            farge={s.farge}
                        />
                    ))}
                </motion.g>
            ))}
            <Vis nar={beat >= 1}>
                <line
                    x1={valgt.x + 100}
                    y1={valgt.y}
                    x2={1250}
                    y2={valgt.y}
                    stroke={ROD}
                    strokeWidth={5}
                />
                <Kort
                    x={1330}
                    y={valgt.y}
                    linjer={['Subkultur', '= delkultur']}
                    kant={ROD}
                    storrelse={36}
                />
                <Kort
                    x={1330}
                    y={230}
                    linjer={['En kultur inni', 'en større kultur']}
                    storrelse={34}
                />
            </Vis>
            <Vis nar={beat >= 2}>
                {DELER.map((d, i) => (
                    <Kort
                        key={d}
                        x={250}
                        y={250 + i * 140}
                        linjer={[d]}
                        farge={valgt.farge}
                        tekstfarge="#ffffff"
                        kant={valgt.farge}
                        storrelse={36}
                    />
                ))}
                <text
                    x={250}
                    y={170}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill={BLEKK}
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    De deler ofte:
                </text>
            </Vis>
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* motkultur                                                            */
/* ------------------------------------------------------------------ */

const VERDIER = ['Verdi', 'Verdi', 'Verdi'];

function Merke({ x, y, ok }: { x: number; y: number; ok: boolean }) {
    return ok ? (
        <path
            d={`M ${x - 16} ${y} L ${x - 4} ${y + 13} L ${x + 18} ${y - 14}`}
            fill="none"
            stroke={GRONN}
            strokeWidth={8}
            strokeLinecap="round"
        />
    ) : (
        <g stroke={ROD} strokeWidth={8} strokeLinecap="round">
            <line x1={x - 14} y1={y - 14} x2={x + 14} y2={y + 14} />
            <line x1={x + 14} y1={y - 14} x2={x - 14} y2={y + 14} />
        </g>
    );
}

function Verdirad({ x, y, ok }: { x: number; y: number; ok?: boolean }) {
    return (
        <g>
            {VERDIER.map((_, i) => (
                <g key={i}>
                    <circle cx={x + (i - 1) * 70} cy={y} r={26} fill={BLA} />
                    {ok !== undefined && <Merke x={x + (i - 1) * 70 + 34} y={y - 30} ok={ok} />}
                </g>
            ))}
        </g>
    );
}

function Motkultur({ beat }: { beat: number }) {
    return (
        <g>
            <circle cx={620} cy={500} r={330} fill="#f1f5f9" stroke="#64748b" strokeWidth={6} />
            <text
                x={620}
                y={235}
                textAnchor="middle"
                fontSize={40}
                fontWeight={800}
                fill="#475569"
                fontFamily="Outfit, Inter, sans-serif"
            >
                Samfunnet
            </text>
            <Verdirad x={620} y={320} />
            <text
                x={620}
                y={390}
                textAnchor="middle"
                fontSize={30}
                fontWeight={700}
                fill={BLA}
                fontFamily="Outfit, Inter, sans-serif"
            >
                de viktigste verdiene
            </text>
            <Vis nar={beat === 0}>
                <Kort x={620} y={560} linjer={['Mot samfunnet?']} storrelse={44} kant={BLEKK} />
            </Vis>
            <Vis nar={beat >= 1}>
                <circle cx={1270} cy={330} r={170} fill="#fee2e2" stroke={ROD} strokeWidth={6} />
                <Verdirad x={1270} y={300} ok={false} />
                {[-1, 0, 1].map((k) => (
                    <Figur key={k} x={1270 + k * 60} y={430} h={90} farge="#991b1b" />
                ))}
                <Kort
                    x={1270}
                    y={600}
                    linjer={['Motkultur:', 'avviser de viktigste', 'verdiene i samfunnet']}
                    kant={ROD}
                    storrelse={32}
                />
            </Vis>
            <Vis nar={beat >= 2}>
                <circle cx={620} cy={600} r={160} fill="#ccfbf1" stroke={GRONN} strokeWidth={6} />
                <Verdirad x={620} y={560} ok />
                {[-1, 0, 1].map((k) => (
                    <g key={k}>
                        <Figur x={620 + k * 60} y={690} h={90} farge={GRONN} />
                        <rect x={620 + k * 60 - 8} y={600} width={16} height={22} fill="#22c55e" />
                    </g>
                ))}
                <Kort
                    x={1180}
                    y={800}
                    linjer={[
                        'De fleste i en subkultur deler',
                        'mange verdier, med egen stil på toppen',
                    ]}
                    kant={GRONN}
                    storrelse={30}
                />
            </Vis>
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* retning                                                              */
/* ------------------------------------------------------------------ */

function Pil({ x, fra, til, farge }: { x: number; fra: number; til: number; farge: string }) {
    const ned = til > fra;
    const spiss = ned ? til - 40 : til + 40;
    return (
        <g>
            <motion.line
                x1={x}
                y1={fra}
                x2={x}
                y2={spiss}
                stroke={farge}
                strokeWidth={26}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: 0.3 }}
            />
            <path d={`M ${x - 46} ${spiss} L ${x + 46} ${spiss} L ${x} ${til} Z`} fill={farge} />
        </g>
    );
}

function Retning({ beat }: { beat: number }) {
    const rask = beat >= 5;
    return (
        <g>
            <g opacity={rask ? 0.25 : 1}>
                <Kort
                    x={800}
                    y={160}
                    linjer={['De rike og de store motehusene']}
                    farge={GULL}
                    tekstfarge="#ffffff"
                    kant={GULL}
                    storrelse={40}
                />
                <Kort
                    x={800}
                    y={770}
                    linjer={['Folk flest']}
                    farge="#475569"
                    tekstfarge="#ffffff"
                    kant="#475569"
                    storrelse={40}
                />
                {beat === 0 && (
                    <>
                        <Kort x={440} y={465} linjer={['1']} storrelse={60} kant={BLEKK} />
                        <Kort x={1160} y={465} linjer={['2']} storrelse={60} kant={BLEKK} />
                    </>
                )}
                {beat >= 1 && <Pil x={440} fra={240} til={690} farge={GULL} />}
                <Vis nar={beat >= 1}>
                    <Kort x={800} y={330} linjer={['Ovenfra og ned']} kant={GULL} storrelse={36} />
                </Vis>
                <Vis nar={beat >= 2}>
                    <Kort
                        x={250}
                        y={465}
                        linjer={['1800-tallet:', 'lavere middel-', 'klasse følger', 'moten']}
                        kant={GULL}
                        storrelse={30}
                    />
                </Vis>
                {beat >= 3 && <Pil x={1160} fra={690} til={240} farge={ROD} />}
                <Vis nar={beat >= 3}>
                    <Kort
                        x={800}
                        y={600}
                        linjer={['Nedenfra og opp:', 'unge lager gatestil']}
                        kant={ROD}
                        storrelse={36}
                    />
                </Vis>
                <Vis nar={beat >= 4}>
                    <Kort x={1390} y={640} linjer={['Skateanlegg']} kant={ROD} storrelse={30} />
                    <Kort
                        x={1390}
                        y={300}
                        linjer={['Catwalk i Paris', 'og fabrikkene']}
                        kant={ROD}
                        storrelse={30}
                    />
                </Vis>
            </g>
            <Vis nar={rask}>
                <rect
                    x={150}
                    y={360}
                    width={1300}
                    height={210}
                    rx={30}
                    fill="#ffffff"
                    stroke={LILLA}
                    strokeWidth={6}
                />
                <text
                    x={800}
                    y={430}
                    textAnchor="middle"
                    fontSize={46}
                    fontWeight={900}
                    fill={LILLA}
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    I dag: rask mote (fast fashion)
                </text>
                <text
                    x={330}
                    y={520}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill={BLEKK}
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    Motevisning
                </text>
                <motion.line
                    x1={480}
                    y1={508}
                    x2={1060}
                    y2={508}
                    stroke={LILLA}
                    strokeWidth={14}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                />
                <path d="M 1060 484 L 1100 508 L 1060 532 Z" fill={LILLA} />
                <text
                    x={770}
                    y={492}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={700}
                    fill="#475569"
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    kopi, billig, store mengder
                </text>
                <text
                    x={1250}
                    y={520}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill={BLEKK}
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    Butikken
                </text>
            </Vis>
        </g>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    teen: [
        'Tenåring: 13 til 19 år',
        'Tenåring: 13 til 19 år',
        'En ny kultur',
        'Lenge: mote for de rike',
        'Klær for unge',
    ],
    subkultur: ['Mange grupper', 'Hva er en subkultur?', 'Hva deler de?'],
    motkultur: ['Subkultur eller motkultur?', 'Motkultur', 'Subkultur'],
    retning: [
        'To veier for en trend',
        'Ovenfra og ned',
        'Slik var det lenge',
        'Nedenfra og opp',
        'Fra gata til catwalken',
        'Raskere enn før',
    ],
};

export function UngdomskulturTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'teen';
    const liste = OVERSKRIFT[modus];
    const vis = modus !== 'retning';
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'teen' && <Teen beat={beat} />}
                {modus === 'subkultur' && <Subkultur beat={beat} />}
                {modus === 'motkultur' && <Motkultur beat={beat} />}
                {modus === 'retning' && <Retning beat={beat} />}
            </svg>
            {vis && <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />}
        </div>
    );
}
