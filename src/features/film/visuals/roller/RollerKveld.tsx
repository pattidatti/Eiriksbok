import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Boble, Figur, Kort, Overskrift, Vis } from './felles';
import { ORANSJE, ORANSJE_MORK, SKRIFT } from './farger';

/**
 * Kvelden og deg i ulike situasjoner (SVG 1600x900). Fire moduser:
 * - dag: tre ruter fra samme kveld: bestemor i telefonen, gruppechatten, fotballtreningen.
 * - ramme: du bytter måte å snakke og kle deg på, og samme rolle spilles på to måter.
 * - frontbak: Goffmans frontstage og backstage, med klasserommet, garderoben og mobilen.
 * - tilbake: de tre rutene igjen. Du er ikke falsk, du tilpasser deg.
 */

type Modus = 'dag' | 'ramme' | 'frontbak' | 'tilbake';

const HUD_DEG = '#f1c27d';
const HAR_DEG = '#7c2d12';

function Deg({
    x,
    y,
    h = 220,
    farge = ORANSJE,
}: {
    x: number;
    y: number;
    h?: number;
    farge?: string;
}) {
    return <Figur x={x} y={y} h={h} farge={farge} hud={HUD_DEG} har={HAR_DEG} />;
}

function Tekst({
    x,
    y,
    t,
    s = 34,
    vekt = 800,
    farge = '#0f172a',
}: {
    x: number;
    y: number;
    t: string;
    s?: number;
    vekt?: number;
    farge?: string;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={s}
            fontWeight={vekt}
            fill={farge}
            fontFamily={SKRIFT}
        >
            {t}
        </text>
    );
}

/* ------------------------------------------------------------------ */
/* Rutene fra kvelden                                                   */
/* ------------------------------------------------------------------ */

type Rute = 'telefon' | 'chat' | 'trening';

const RUTE_BAKGRUNN: Record<Rute, string> = {
    telefon: '#fef3c7',
    chat: '#e0e7ff',
    trening: '#dcfce7',
};

/** Én rute, tegnet rundt midtpunktet (cx, cy) med bredde 440 og høyde 560 før skalering. */
function KveldRute({
    rute,
    cx,
    cy,
    skala = 1,
    tittel,
    snakker,
    merket,
}: {
    rute: Rute;
    cx: number;
    cy: number;
    skala?: number;
    tittel: string;
    snakker: boolean;
    merket?: boolean;
}) {
    return (
        <g transform={`translate(${cx} ${cy}) scale(${skala})`}>
            <rect
                x={-220}
                y={-280}
                width={440}
                height={560}
                rx={28}
                fill={RUTE_BAKGRUNN[rute]}
                stroke={merket ? '#16a34a' : '#94a3b8'}
                strokeWidth={merket ? 8 : 3}
            />
            <Tekst x={0} y={-226} t={tittel} s={38} />
            {rute === 'telefon' && (
                <>
                    {/* Bestemor i et lite vindu, som et videobilde i telefonen */}
                    <rect
                        x={-200}
                        y={30}
                        width={170}
                        height={190}
                        rx={20}
                        fill="#ffffff"
                        stroke="#cbd5e1"
                        strokeWidth={3}
                    />
                    <Figur x={-115} y={205} h={140} farge="#9d174d" hud="#ffdbac" har="#d6d3d1" />
                    <Tekst x={-115} y={262} t="Bestemor" s={28} vekt={700} farge="#475569" />
                    <Deg x={120} y={250} h={240} />
                    <rect x={160} y={30} width={34} height={60} rx={8} fill="#0f172a" />
                    {snakker && (
                        <>
                            <Boble
                                x={100}
                                y={-150}
                                tekst="Takk!"
                                hx={110}
                                hy={-10}
                                storrelse={34}
                            />
                            <Boble
                                x={10}
                                y={-60}
                                tekst="Hvordan har du det?"
                                hx={90}
                                hy={10}
                                storrelse={28}
                            />
                        </>
                    )}
                </>
            )}
            {rute === 'chat' && (
                <>
                    {/* Mobilen med gruppechatten */}
                    <rect x={-120} y={-180} width={240} height={420} rx={34} fill="#0f172a" />
                    <rect x={-104} y={-150} width={208} height={360} rx={14} fill="#f8fafc" />
                    <rect x={-96} y={-140} width={192} height={44} rx={10} fill="#4f46e5" />
                    <Tekst x={0} y={-108} t="Gruppechat" s={26} farge="#ffffff" />
                    <rect x={-90} y={-70} width={120} height={36} rx={18} fill="#e2e8f0" />
                    <rect x={-90} y={-20} width={90} height={36} rx={18} fill="#e2e8f0" />
                    {snakker && (
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            <rect x={-96} y={40} width={192} height={96} rx={20} fill={ORANSJE} />
                            <Tekst x={0} y={78} t="prøven gikk" s={28} farge="#ffffff" />
                            <Tekst x={0} y={116} t="greit lol" s={28} farge="#ffffff" />
                        </motion.g>
                    )}
                </>
            )}
            {rute === 'trening' && (
                <>
                    <rect x={-220} y={60} width={440} height={220} rx={0} fill="#4d7c0f" />
                    <rect x={-6} y={60} width={12} height={220} fill="#f8fafc" />
                    <circle
                        cx={140}
                        cy={230}
                        r={22}
                        fill="#f8fafc"
                        stroke="#0f172a"
                        strokeWidth={3}
                    />
                    <Deg x={-40} y={250} h={240} />
                    {snakker && (
                        <>
                            <Boble
                                x={-100}
                                y={-140}
                                tekst="Her!"
                                hx={-50}
                                hy={-10}
                                storrelse={46}
                            />
                            <Boble x={100} y={-60} tekst="Skyt!" hx={-10} hy={10} storrelse={46} />
                        </>
                    )}
                </>
            )}
        </g>
    );
}

function Dag({ beat }: { beat: number }) {
    return (
        <>
            <KveldRute rute="telefon" cx={300} cy={500} tittel="Klokka 19" snakker={beat >= 1} />
            <Vis nar={beat >= 2}>
                <KveldRute rute="chat" cx={800} cy={500} tittel="Ti minutter senere" snakker />
            </Vis>
            <Vis nar={beat >= 3}>
                <KveldRute rute="trening" cx={1300} cy={500} tittel="To timer senere" snakker />
            </Vis>
            <Vis nar={beat >= 4} forsinkelse={0.4}>
                {/* Bestemor ser chatten: en stiplet linje fra vinduet hennes til mobilen */}
                <path
                    d="M 160 600 C 360 680, 560 680, 700 560"
                    fill="none"
                    stroke="#be123c"
                    strokeWidth={6}
                    strokeDasharray="14 12"
                />
                <Kort
                    x={800}
                    y={845}
                    linjer={['En helt annen person?']}
                    storrelse={40}
                    farge="#fff1f2"
                    kant="#be123c"
                />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Ramme: rollen og hvordan du spiller den                              */
/* ------------------------------------------------------------------ */

const SITUASJONER = [
    { tittel: 'Med kolleger', farge: '#1e3a8a' },
    { tittel: 'Med besteforeldre', farge: '#0f766e' },
    { tittel: 'På en første date', farge: '#be123c' },
];

function Ramme({ beat }: { beat: number }) {
    if (beat === 0)
        return (
            <>
                <Deg x={800} y={800} h={480} />
                <Kort x={380} y={360} linjer={['Hvordan du snakker']} storrelse={38} />
                <Kort x={1220} y={360} linjer={['Hvordan du kler deg']} storrelse={38} />
                <Kort x={1260} y={660} linjer={['Hvordan du oppfører deg']} storrelse={38} />
            </>
        );
    if (beat === 1)
        return (
            <>
                {SITUASJONER.map((s, i) => (
                    <motion.g
                        key={s.tittel}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.5 }}
                    >
                        <rect
                            x={140 + i * 460}
                            y={230}
                            width={400}
                            height={560}
                            rx={28}
                            fill="#f8fafc"
                            stroke="#cbd5e1"
                            strokeWidth={3}
                        />
                        <Tekst x={340 + i * 460} y={290} t={s.tittel} s={36} />
                        <Figur
                            x={340 + i * 460}
                            y={740}
                            h={340}
                            farge={s.farge}
                            hud={HUD_DEG}
                            har={HAR_DEG}
                        />
                    </motion.g>
                ))}
                <Tekst
                    x={800}
                    y={860}
                    t="Ifølge en lærebok i sosiologi"
                    s={30}
                    vekt={600}
                    farge="#475569"
                />
            </>
        );
    const toFigurer = beat >= 3;
    return (
        <>
            {/* Rammen er rollen */}
            <rect
                x={330}
                y={220}
                width={940}
                height={600}
                rx={30}
                fill={beat >= 4 ? '#fff7ed' : '#ffffff'}
                stroke="#334155"
                strokeWidth={10}
                strokeDasharray="30 18"
            />
            <rect x={600} y={192} width={400} height={60} rx={16} fill="#334155" />
            <Tekst x={800} y={234} t="Rollen: elev" s={36} farge="#ffffff" />
            {!toFigurer && (
                <>
                    <Deg x={800} y={740} h={380} />
                    <Kort x={800} y={295} linjer={['Hvordan spiller du den?']} storrelse={34} />
                </>
            )}
            {toFigurer && (
                <>
                    {/* Stille og flittig: en bok */}
                    <Figur
                        x={570}
                        y={740}
                        h={340}
                        farge={beat >= 4 ? '#0f766e' : '#94a3b8'}
                        hud={HUD_DEG}
                        har="#1c1917"
                    />
                    <rect x={500} y={560} width={140} height={90} rx={6} fill="#1d4ed8" />
                    <rect x={566} y={560} width={8} height={90} fill="#bfdbfe" />
                    <Kort x={570} y={330} linjer={['Stille og flittig']} storrelse={34} />
                    {/* Pratsom og morsom: snakkebobler */}
                    <Figur
                        x={1030}
                        y={740}
                        h={340}
                        farge={beat >= 4 ? '#c026d3' : '#94a3b8'}
                        hud="#c68642"
                        har="#a16207"
                    />
                    <Boble x={1160} y={470} tekst="Haha!" hx={1080} hy={520} storrelse={34} />
                    <Kort x={1030} y={330} linjer={['Pratsom og morsom']} storrelse={34} />
                </>
            )}
            <Vis nar={beat >= 4}>
                <Kort
                    x={800}
                    y={860}
                    linjer={['Rammene er like. Personligheten er din.']}
                    storrelse={32}
                    farge="#ffedd5"
                    kant={ORANSJE}
                />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Frontstage og backstage                                              */
/* ------------------------------------------------------------------ */

interface Lapp {
    id: string;
    linjer: string[];
    fra: number;
    side: 'front' | 'bak';
    y: number;
}

const LAPPER: Lapp[] = [
    { id: 'klasse', linjer: ['Klasserommet', 'når læreren ser på'], fra: 1, side: 'front', y: 360 },
    {
        id: 'garderobe',
        linjer: ['Garderoben etter gymmen', '(mer backstage)'],
        fra: 1,
        side: 'bak',
        y: 360,
    },
    {
        id: 'bilde',
        linjer: ['Et bilde du legger ut', 'nøye valgt for publikum'],
        fra: 2,
        side: 'front',
        y: 560,
    },
    {
        id: 'chat',
        linjer: ['Gruppechatten', 'kan føles som backstage'],
        fra: 3,
        side: 'bak',
        y: 560,
    },
];

function FrontBak({ beat }: { beat: number }) {
    return (
        <>
            <rect
                x={60}
                y={170}
                width={720}
                height={690}
                rx={30}
                fill="#fef3c7"
                stroke="#ca8a04"
                strokeWidth={4}
            />
            <rect
                x={820}
                y={170}
                width={720}
                height={690}
                rx={30}
                fill="#e2e8f0"
                stroke="#64748b"
                strokeWidth={4}
            />
            {/* Lyskjegle over frontstage */}
            <path d="M 380 170 L 300 260 L 540 260 L 460 170 Z" fill="#fde68a" opacity={0.6} />
            <Tekst x={420} y={240} t="Frontstage" s={46} farge="#854d0e" />
            <Tekst x={1180} y={240} t="Backstage" s={46} farge="#334155" />
            {beat === 0 && (
                <>
                    <Deg x={300} y={800} h={420} />
                    <Kort x={150} y={420} linjer={['Klær']} storrelse={36} />
                    <Kort x={450} y={420} linjer={['Ord']} storrelse={36} />
                    <Kort x={300} y={320} linjer={['Kroppsspråk']} storrelse={36} />
                    {/* Publikum som ser på står foran scenen, i frontstage */}
                    <Figur x={590} y={800} h={190} farge="#94a3b8" hud="#e0ac69" />
                    <Figur x={700} y={800} h={190} farge="#94a3b8" hud="#c68642" />
                    <Kort x={640} y={520} linjer={['Etter hvem', 'som ser på']} storrelse={32} />
                    <Tekst x={1180} y={520} t="Ingen publikum" s={40} vekt={700} farge="#64748b" />
                </>
            )}
            {beat >= 1 &&
                LAPPER.filter((l) => l.fra <= beat).map((l) => (
                    <motion.g
                        key={l.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: l.fra === beat ? 0.3 : 0, duration: 0.6 }}
                    >
                        <Kort
                            x={l.side === 'front' ? 420 : 1180}
                            y={l.y}
                            linjer={l.linjer}
                            storrelse={32}
                            bredde={620}
                        />
                    </motion.g>
                ))}
            {beat >= 4 && (
                <>
                    {/* Skjermdumpen: en kopi av chatten flytter over til frontstage */}
                    <motion.g
                        initial={{ x: 760, opacity: 0.4 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.5, duration: 1.6, ease: 'easeInOut' }}
                    >
                        <Kort
                            x={420}
                            y={760}
                            linjer={['Skjermdump av chatten', 'delt videre']}
                            storrelse={32}
                            bredde={620}
                            farge="#fff1f2"
                            kant="#be123c"
                        />
                    </motion.g>
                </>
            )}
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Tilbake: er du falsk?                                                */
/* ------------------------------------------------------------------ */

function Tilbake({ beat }: { beat: number }) {
    const merket = beat >= 1;
    if (beat >= 3)
        return (
            <>
                <Deg x={800} y={820} h={460} />
                <Kort
                    x={380}
                    y={420}
                    linjer={['En elev som', 'tør å si imot']}
                    storrelse={38}
                    farge="#ffedd5"
                    kant={ORANSJE}
                />
                <Kort
                    x={1220}
                    y={420}
                    linjer={['En spiller som', 'heier på de nye']}
                    storrelse={38}
                    farge="#ffedd5"
                    kant={ORANSJE}
                />
                <Tekst x={800} y={280} t="Du velger hvordan" s={40} farge={ORANSJE_MORK} />
            </>
        );
    return (
        <>
            {/* De tre rutene fra kvelden, mindre */}
            <KveldRute
                rute="telefon"
                cx={340}
                cy={440}
                skala={0.6}
                tittel="Bestemor"
                snakker
                merket={merket}
            />
            <KveldRute
                rute="chat"
                cx={800}
                cy={440}
                skala={0.6}
                tittel="Chatten"
                snakker
                merket={merket}
            />
            <KveldRute
                rute="trening"
                cx={1260}
                cy={440}
                skala={0.6}
                tittel="Treningen"
                snakker
                merket={merket}
            />
            {beat === 0 && (
                <Kort
                    x={800}
                    y={800}
                    linjer={['Falsk?']}
                    storrelse={64}
                    farge="#fff1f2"
                    kant="#be123c"
                />
            )}
            {beat >= 1 &&
                [340, 800, 1260].map((x, i) => (
                    <motion.g
                        key={x}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + i * 0.3 }}
                        style={{ transformOrigin: `${x}px 700px` }}
                    >
                        <circle cx={x} cy={700} r={34} fill="#16a34a" />
                        <path
                            d={`M ${x - 16} ${700} L ${x - 4} ${712} L ${x + 18} ${688}`}
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth={8}
                            strokeLinecap="round"
                        />
                    </motion.g>
                ))}
            {beat === 1 && (
                <Kort
                    x={800}
                    y={810}
                    linjer={['Du tilpasser deg forventningene']}
                    storrelse={40}
                    farge="#f0fdf4"
                    kant="#16a34a"
                />
            )}
            {beat === 2 && (
                <Kort
                    x={800}
                    y={810}
                    linjer={['Alle vet hva som er ventet', 'Ingen må finne opp reglene på nytt']}
                    storrelse={36}
                    farge="#f0fdf4"
                    kant="#16a34a"
                />
            )}
        </>
    );
}

/* ------------------------------------------------------------------ */

const OVERSKRIFTER: Record<Modus, string[]> = {
    dag: [
        'Klokka sju: bestemor ringer',
        'Hele setninger. Takk. Et spørsmål tilbake.',
        'Gruppechatten',
        'Fotballtrening',
        'Samme person?',
    ],
    ramme: [
        'Ny rolle, ny måte å være på',
        'Vi oppfører oss annerledes',
        'Selve rollen, og hvordan du spiller den',
        'Samme rolle, to måter å spille den på',
        'Rollen gir rammene',
    ],
    frontbak: [
        'Goffman: vi prøver å styre inntrykket andre får',
        'Frontstage og backstage i skolen',
        'Sosiale medier',
        'Sosiale medier',
        'Helt til noen tar en skjermdump',
    ],
    tilbake: [
        'Tilbake til spørsmålet',
        'Nei',
        'Rollene gjør hverdagen enklere',
        'Du bestemmer hvordan du spiller hver rolle',
    ],
};

export function RollerKveld({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'dag';
    const liste = OVERSKRIFTER[modus];
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'dag' && <Dag beat={beat} />}
                {modus === 'ramme' && <Ramme beat={beat} />}
                {modus === 'frontbak' && <FrontBak beat={beat} />}
                {modus === 'tilbake' && <Tilbake beat={beat} />}
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
