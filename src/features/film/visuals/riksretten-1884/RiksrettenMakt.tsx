import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Overskrift, Vis } from './felles';
import { DOMSTOL, FONT, KONGE, KONGE_LYS, NEI, STORTING, STORTING_MORK } from './maal';

/**
 * Hvem bestemmer over regjeringen? Tre moduser:
 * - tre: Grunnloven deler makta i tre, men kongen velger statsrådene uten å spørre Stortinget.
 * - salen: Stortingssalen sett ovenfra. Statsrådene står utenfor døra.
 * - trinn: trappa fra 1884 via 1905 til 2007, da regelen kom inn i Grunnloven.
 */

type Modus = 'tre' | 'salen' | 'trinn';

function Pil({
    x1,
    y1,
    x2,
    y2,
    farge,
    stiplet = false,
}: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    farge: string;
    stiplet?: boolean;
}) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const s = 26;
    const p1 = `${x2 - s * Math.cos(a - 0.45)},${y2 - s * Math.sin(a - 0.45)}`;
    const p2 = `${x2 - s * Math.cos(a + 0.45)},${y2 - s * Math.sin(a + 0.45)}`;
    return (
        <g>
            <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={farge}
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={stiplet ? '20 16' : undefined}
            />
            <polygon points={`${x2},${y2} ${p1} ${p2}`} fill={farge} />
        </g>
    );
}

function Soyle({
    x,
    tittel,
    rolle,
    farge,
    visRolle,
}: {
    x: number;
    tittel: string[];
    rolle: string;
    farge: string;
    visRolle: boolean;
}) {
    return (
        <g>
            <rect
                x={x - 170}
                y={220}
                width={340}
                height={270}
                rx={18}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={8}
            />
            <rect
                x={x - 170}
                y={220}
                width={340}
                height={20 + tittel.length * 50}
                rx={18}
                fill={farge}
            />
            {tittel.map((t, i) => (
                <text
                    key={i}
                    x={x}
                    y={268 + i * 50}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#ffffff"
                    style={FONT}
                >
                    {t}
                </text>
            ))}
            <Vis vis={visRolle}>
                <text
                    x={x}
                    y={440}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={700}
                    fill="#0f172a"
                    style={FONT}
                >
                    {rolle}
                </text>
            </Vis>
        </g>
    );
}

const TRE_OVERSKRIFT = [
    'Grunnloven fra 1814',
    'Makta delt i tre',
    'Det som manglet',
    'Kongen velger statsrådene',
    'Folket velger bare Stortinget',
    'Kongen valgte embetsmenn',
];

function Tre({ beat }: { beat: number }) {
    const statsrader = [740, 830, 920, 1010];
    const hatter = ['dommer', 'prest', 'offiser', 'dommer'] as const;
    return (
        <>
            {/* Taket: Grunnloven */}
            <path
                d="M 140 205 L 800 135 L 1460 205 Z"
                fill="#e7dcc4"
                stroke="#8a7a5a"
                strokeWidth={4}
            />
            <text
                x={800}
                y={192}
                textAnchor="middle"
                fontSize={34}
                fontWeight={800}
                fill="#5b4a2a"
                style={FONT}
            >
                Grunnloven 1814
            </text>
            <Soyle
                x={330}
                tittel={['Stortinget']}
                rolle="lager lovene"
                farge={STORTING}
                visRolle={beat >= 1}
            />
            <Soyle
                x={800}
                tittel={['Kongen og', 'regjeringen']}
                rolle="styrer landet"
                farge={KONGE}
                visRolle={beat >= 1}
            />
            <Soyle
                x={1270}
                tittel={['Domstolene']}
                rolle="dømmer"
                farge={DOMSTOL}
                visRolle={beat >= 1}
            />

            {/* Det som ikke sto der */}
            <Vis vis={beat === 2}>
                <line x1={500} y1={380} x2={528} y2={380} stroke="#64748b" strokeWidth={8} />
                <line x1={602} y1={380} x2={630} y2={380} stroke="#64748b" strokeWidth={8} />
                <circle cx={565} cy={380} r={34} fill="#ffffff" stroke={NEI} strokeWidth={6} />
                <text
                    x={565}
                    y={396}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill={NEI}
                    style={FONT}
                >
                    ?
                </text>
                <Kort
                    x={800}
                    y={640}
                    linjer={['Står ikke i Grunnloven:', 'regjeringen må ha Stortinget med seg']}
                    str={38}
                    kant={NEI}
                />
            </Vis>

            {/* Kongen velger */}
            <Vis vis={beat >= 3}>
                <Figur x={560} y={830} farge={KONGE} krone skala={0.95} />
                <Pil x1={620} y1={740} x2={700} y2={740} farge={KONGE} />
                {statsrader.map((x, i) => (
                    <Figur
                        key={i}
                        x={x}
                        y={830}
                        farge={beat >= 5 ? '#1f2937' : '#a8a29e'}
                        skala={0.72}
                        hatt={beat >= 5 ? hatter[i] : undefined}
                    />
                ))}
                <Kort
                    x={875}
                    y={580}
                    linjer={['Kongen velger statsrådene']}
                    str={34}
                    farge={KONGE_LYS}
                    kant={KONGE}
                />
            </Vis>

            {/* Folket velger Stortinget, men det teller ikke for regjeringen */}
            <Vis vis={beat >= 4}>
                {[190, 280, 370, 460].map((x, i) => (
                    <Figur key={i} x={x} y={860} farge="#64748b" skala={0.6} />
                ))}
                <Pil x1={330} y1={730} x2={330} y2={510} farge={STORTING} />
                <text
                    x={350}
                    y={650}
                    fontSize={32}
                    fontWeight={800}
                    fill={STORTING_MORK}
                    style={FONT}
                >
                    stemmer inn
                </text>
            </Vis>
            <Vis vis={beat === 4}>
                <Kort
                    x={1320}
                    y={720}
                    linjer={['Kongen velger statsråder', 'uten å spørre Stortinget']}
                    str={32}
                    kant={NEI}
                />
            </Vis>
            <Vis vis={beat >= 5}>
                <Kort
                    x={1330}
                    y={720}
                    linjer={['Embetsmenn:', 'dommere, prester,', 'offiserer']}
                    str={34}
                    kant="#1f2937"
                />
            </Vis>
        </>
    );
}

/** Seteplasser i en halvsirkel, sett ovenfra. */
const SETER: [number, number][] = (() => {
    const ut: [number, number][] = [];
    const rader = [
        { r: 170, n: 9 },
        { r: 240, n: 13 },
        { r: 310, n: 17 },
        { r: 380, n: 21 },
    ];
    for (const { r, n } of rader) {
        for (let i = 0; i < n; i++) {
            const a = Math.PI + (Math.PI * (i + 0.5)) / n;
            ut.push([540 + r * Math.cos(a), 640 + r * Math.sin(a) * 0.95]);
        }
    }
    return ut;
})();

function Salen({ beat }: { beat: number }) {
    const overskrift = [
        'Skal statsrådene inn i salen?',
        'Ingen å spørre',
        'Forslaget på 1850-tallet',
        'Slutten av 1860-tallet',
        'Opposisjonens tanke',
        'Slagordet',
    ][Math.min(beat, 5)];
    const sporrere = [SETER[1], SETER[12], SETER[40], SETER[58]];
    return (
        <>
            {/* Rommet, med døråpning til høyre */}
            <path
                d="M 1000 560 L 1000 150 L 80 150 L 80 860 L 1000 860 L 1000 720"
                fill="none"
                stroke="#5b4a2a"
                strokeWidth={12}
            />
            <rect x={84} y={154} width={912} height={702} fill="#efe4cc" />
            <text x={110} y={210} fontSize={32} fontWeight={800} fill="#5b4a2a" style={FONT}>
                Stortingssalen
            </text>
            {SETER.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={14} fill={STORTING} />
            ))}
            {/* Den tomme benken */}
            <rect
                x={400}
                y={730}
                width={280}
                height={56}
                rx={10}
                fill="#ffffff"
                stroke={KONGE}
                strokeWidth={5}
                strokeDasharray="14 10"
            />
            <text
                x={540}
                y={770}
                textAnchor="middle"
                fontSize={30}
                fontWeight={800}
                fill={KONGE}
                style={FONT}
            >
                Tom benk
            </text>

            {/* Statsrådene utenfor døra */}
            {[1080, 1180, 1280, 1380, 1480].map((x, i) => (
                <Figur key={i} x={x} y={860} farge={KONGE} skala={0.62} />
            ))}
            <text
                x={1280}
                y={630}
                textAnchor="middle"
                fontSize={34}
                fontWeight={800}
                fill={KONGE}
                style={FONT}
            >
                Statsrådene
            </text>
            <Vis vis={beat === 0}>
                <circle cx={1280} cy={500} r={56} fill="#ffffff" stroke={KONGE} strokeWidth={6} />
                <text
                    x={1280}
                    y={522}
                    textAnchor="middle"
                    fontSize={64}
                    fontWeight={900}
                    fill={KONGE}
                    style={FONT}
                >
                    ?
                </text>
            </Vis>

            {/* Spørsmål uten svar */}
            <Vis vis={beat === 1}>
                {sporrere.map(([x, y], i) => (
                    <g key={i}>
                        <line
                            x1={x}
                            y1={y}
                            x2={540}
                            y2={725}
                            stroke="#64748b"
                            strokeWidth={5}
                            strokeDasharray="10 10"
                        />
                        <circle
                            cx={x}
                            cy={y - 40}
                            r={28}
                            fill="#ffffff"
                            stroke={STORTING}
                            strokeWidth={4}
                        />
                        <text
                            x={x}
                            y={y - 26}
                            textAnchor="middle"
                            fontSize={38}
                            fontWeight={900}
                            fill={STORTING}
                            style={FONT}
                        >
                            ?
                        </text>
                    </g>
                ))}
            </Vis>

            <Vis vis={beat === 2}>
                <Kort
                    x={1300}
                    y={340}
                    linjer={[
                        '1850-tallet:',
                        'de konservative',
                        'foreslår det.',
                        'De vil roe ned',
                        'Stortinget',
                    ]}
                    str={34}
                    kant={KONGE}
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Kort
                    x={1300}
                    y={340}
                    linjer={['Slutten av 1860-tallet:', 'nå vil opposisjonen', 'ha dem inn']}
                    str={32}
                    kant={STORTING}
                />
            </Vis>
            <Vis vis={beat === 4}>
                <Pil x1={1080} y1={690} x2={700} y2={758} farge={STORTING_MORK} stiplet />
                <Kort
                    x={1300}
                    y={340}
                    linjer={[
                        'Sverdrup og opposisjonen:',
                        'svar Stortinget',
                        'ansikt til ansikt,',
                        'og ha tilliten deres',
                    ]}
                    str={32}
                    kant={STORTING}
                />
            </Vis>
            <Vis vis={beat >= 5}>
                <rect x={150} y={250} width={780} height={120} rx={20} fill={STORTING_MORK} />
                <text
                    x={540}
                    y={330}
                    textAnchor="middle"
                    fontSize={54}
                    fontWeight={900}
                    fill="#ffffff"
                    style={FONT}
                >
                    All makt i denne sal
                </text>
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

const TRINN = [
    {
        aar: '1884',
        x: 150,
        topp: 620,
        farge: '#60a5fa',
        linjer: ['Regjeringen må ha', 'flertallet med seg'],
    },
    {
        aar: '1905',
        x: 600,
        topp: 470,
        farge: '#3b82f6',
        linjer: ['Unionen oppløst.', 'Regjeringen får makta', 'til å styre fra kongen'],
    },
    {
        aar: '2007',
        x: 1050,
        topp: 320,
        farge: STORTING_MORK,
        linjer: ['Inn i Grunnloven,', 'paragraf 15'],
    },
];

function Trinn({ beat }: { beat: number }) {
    const overskrift = [
        '1884: et viktig skritt',
        '1905: neste skritt',
        'Mistillit',
        '2007: skrevet inn i Grunnloven',
        'Over hundre år som skikk',
    ][Math.min(beat, 4)];
    const synlige = beat >= 3 ? 3 : beat >= 1 ? 2 : 1;
    const fot = TRINN[synlige - 1];
    return (
        <>
            {TRINN.slice(0, synlige).map((t) => (
                <motion.g
                    key={t.aar}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <rect
                        x={t.x}
                        y={t.topp}
                        width={450}
                        height={790 - t.topp}
                        fill={t.farge}
                        stroke="#ffffff"
                        strokeWidth={6}
                    />
                    <text
                        x={t.x + 225}
                        y={t.topp + 70}
                        textAnchor="middle"
                        fontSize={64}
                        fontWeight={900}
                        fill="#ffffff"
                        style={FONT}
                    >
                        {t.aar}
                    </text>
                    <Kort
                        x={t.x + 225}
                        y={t.topp - 150}
                        linjer={t.linjer}
                        str={32}
                        kant={t.farge}
                    />
                </motion.g>
            ))}

            <Vis vis={beat <= 3}>
                <g>
                    <rect x={175} y={712} width={400} height={62} rx={12} fill="#ffffff" />
                    <text
                        x={375}
                        y={754}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill={NEI}
                        style={FONT}
                    >
                        ikke i Grunnloven ennå
                    </text>
                </g>
            </Vis>
            <Vis vis={beat === 2}>
                <rect x={620} y={570} width={410} height={200} rx={16} fill="#ffffff" />
                <text
                    x={825}
                    y={622}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#0f172a"
                    style={FONT}
                >
                    Mistillit:
                </text>
                <text
                    x={825}
                    y={670}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={600}
                    fill="#0f172a"
                    style={FONT}
                >
                    flertallet stoler ikke
                </text>
                <text
                    x={825}
                    y={710}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={600}
                    fill="#0f172a"
                    style={FONT}
                >
                    på regjeringen.
                </text>
                <text
                    x={825}
                    y={750}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={800}
                    fill={NEI}
                    style={FONT}
                >
                    Da må den gå av
                </text>
            </Vis>
            <Vis vis={beat >= 4}>
                <rect
                    x={150}
                    y={808}
                    width={1350}
                    height={70}
                    rx={14}
                    fill="#ffffff"
                    stroke={STORTING_MORK}
                    strokeWidth={4}
                />
                <text
                    x={825}
                    y={856}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={800}
                    fill={STORTING_MORK}
                    style={FONT}
                >
                    Fram til 2007: en skikk alle fulgte, men ikke lov
                </text>
            </Vis>

            {/* Figuren som går opp trappa */}
            <motion.g
                initial={false}
                animate={{ x: fot.x + 225, y: fot.topp }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
            >
                <Figur x={0} y={0} farge={STORTING} skala={0.48} />
            </motion.g>

            <Overskrift tekst={overskrift} />
        </>
    );
}

export function RiksrettenMakt({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'tre';
    return (
        <Flate bakgrunn={modus === 'salen' ? '#d9cdb3' : '#f4efe6'}>
            {modus === 'tre' && <Tre beat={beat} />}
            {modus === 'salen' && <Salen beat={beat} />}
            {modus === 'trinn' && <Trinn beat={beat} />}
            {modus === 'tre' && <Overskrift tekst={TRE_OVERSKRIFT[Math.min(beat, 5)]} />}
        </Flate>
    );
}
