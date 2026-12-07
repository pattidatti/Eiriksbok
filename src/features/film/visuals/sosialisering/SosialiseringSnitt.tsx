import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Kort, ORANSJE, Overskrift, Vis } from './felles';

/**
 * Snitt gjennom rom der sosialiseringen skjer. Fire moduser:
 * - hjem: huset i snitt. Gangen, kjøkkenet og stua, der du lærer det første.
 * - to-hjem: grunnmuren, og to familier som gjør ting ulikt.
 * - skjerm: rommet ditt og mobilen, der mye sosialisering skjer nå.
 * - skole: klasserommet, der en norm om mobilen blir en skreven regel.
 */

type Modus = 'hjem' | 'to-hjem' | 'skjerm' | 'skole';

const SKRIFT = 'Outfit, Inter, sans-serif';

/** Et hus i snitt: tak, vegger, gulv og grunnmur. */
function Hus({
    x,
    y,
    b,
    h,
    grunnmur = false,
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    grunnmur?: boolean;
}) {
    return (
        <g>
            <path
                d={`M ${x - 30} ${y} L ${x + b / 2} ${y - h * 0.38} L ${x + b + 30} ${y} Z`}
                fill="#b45309"
            />
            <rect
                x={x}
                y={y}
                width={b}
                height={h}
                fill="#fffbeb"
                stroke="#78350f"
                strokeWidth={8}
            />
            <rect
                x={x - 20}
                y={y + h}
                width={b + 40}
                height={grunnmur ? 70 : 34}
                fill={grunnmur ? '#f59e0b' : '#78716c'}
                stroke="#44403c"
                strokeWidth={4}
            />
        </g>
    );
}

/* ------------------------------------------------------------------ */

function Bord({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 150} y={y} width={300} height={22} rx={6} fill="#92400e" />
            <rect x={x - 130} y={y + 22} width={14} height={90} fill="#92400e" />
            <rect x={x + 116} y={y + 22} width={14} height={90} fill="#92400e" />
        </g>
    );
}

function KnivGaffel({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <ellipse
                cx={x}
                cy={y - 4}
                rx={34}
                ry={9}
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth={3}
            />
            <rect x={x - 50} y={y - 26} width={6} height={26} fill="#475569" />
            <rect x={x + 44} y={y - 26} width={6} height={26} fill="#475569" />
        </g>
    );
}

function Hjem({ beat }: { beat: number }) {
    return (
        <>
            <Hus x={150} y={330} b={1300} h={470} />
            {/* Skillevegger */}
            <rect x={520} y={330} width={10} height={470} fill="#78350f" />
            <rect x={1080} y={330} width={10} height={470} fill="#78350f" />
            <text
                x={335}
                y={385}
                textAnchor="middle"
                fontSize={34}
                fontWeight={700}
                fill="#78350f"
                fontFamily={SKRIFT}
            >
                Gangen
            </text>
            <text
                x={805}
                y={385}
                textAnchor="middle"
                fontSize={34}
                fontWeight={700}
                fill="#78350f"
                fontFamily={SKRIFT}
            >
                Kjøkkenet
            </text>
            <text
                x={1265}
                y={385}
                textAnchor="middle"
                fontSize={34}
                fontWeight={700}
                fill="#78350f"
                fontFamily={SKRIFT}
            >
                Stua
            </text>
            {/* Familien rundt bordet */}
            <Bord x={805} y={690} />
            <Figur x={665} y={800} h={210} farge="#0f766e" />
            <Figur x={945} y={800} h={210} farge="#7c3aed" hud="#c68642" />
            <Figur x={805} y={800} h={130} farge={ORANSJE} hud="#f1c27d" />
            <Vis nar={beat >= 2}>
                <KnivGaffel x={730} y={690} />
                <KnivGaffel x={880} y={690} />
            </Vis>
            {/* Å snakke */}
            <Vis nar={beat === 1}>
                <path
                    d="M 680 520 Q 680 450 760 450 L 900 450 Q 960 450 960 500 Q 960 550 900 550 L 820 550 L 800 590 L 790 550 L 760 550 Q 680 550 680 520 Z"
                    fill="#ffffff"
                    stroke="#334155"
                    strokeWidth={4}
                />
                <text
                    x={820}
                    y={515}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#0f172a"
                    fontFamily={SKRIFT}
                >
                    Hei!
                </text>
                <Kort x={335} y={540} linjer={['Å snakke']} storrelse={40} kant={ORANSJE} />
            </Vis>
            <Vis nar={beat === 2}>
                <Kort x={335} y={470} linjer={['Kniv og gaffel']} storrelse={34} kant={ORANSJE} />
                <Kort x={335} y={580} linjer={['Si takk']} storrelse={34} kant={ORANSJE} />
                <Kort x={335} y={690} linjer={['Vente på tur']} storrelse={34} kant={ORANSJE} />
            </Vis>
            <Vis nar={beat === 3}>
                <Kort
                    x={335}
                    y={560}
                    linjer={['Hva familien', 'synes er viktig']}
                    storrelse={36}
                    farge="#fef3c7"
                    kant="#f59e0b"
                />
            </Vis>
            {/* Kanskje: kirken, fotball, politikk */}
            <Vis nar={beat >= 4}>
                <g transform="translate(335 560)">
                    <path
                        d="M -50 60 L -50 -10 L 0 -60 L 50 -10 L 50 60 Z"
                        fill="#e2e8f0"
                        stroke="#475569"
                        strokeWidth={5}
                    />
                    <rect x={-6} y={-110} width={12} height={50} fill="#475569" />
                    <rect x={-22} y={-96} width={44} height={12} fill="#475569" />
                    <text
                        x={0}
                        y={120}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={700}
                        fill="#0f172a"
                        fontFamily={SKRIFT}
                    >
                        Kirken?
                    </text>
                </g>
                <g transform="translate(1265 560)">
                    <rect x={-110} y={-70} width={220} height={130} rx={10} fill="#0f172a" />
                    <rect x={-96} y={-56} width={192} height={102} fill="#16a34a" />
                    <circle cx={0} cy={-5} r={26} fill="none" stroke="#ffffff" strokeWidth={4} />
                    <line x1={0} y1={-56} x2={0} y2={46} stroke="#ffffff" strokeWidth={4} />
                    <text
                        x={0}
                        y={120}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={700}
                        fill="#0f172a"
                        fontFamily={SKRIFT}
                    >
                        Fotball?
                    </text>
                </g>
                <Kort x={805} y={470} linjer={['Politikk ved', 'middagsbordet?']} storrelse={32} />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */

function ToHjem({ beat }: { beat: number }) {
    return (
        <>
            <Hus x={120} y={360} b={560} h={380} grunnmur={beat <= 1} />
            <Hus x={920} y={360} b={560} h={380} grunnmur={beat <= 1} />
            <text
                x={400}
                y={420}
                textAnchor="middle"
                fontSize={36}
                fontWeight={800}
                fill="#78350f"
                fontFamily={SKRIFT}
            >
                Familien din
            </text>
            <text
                x={1200}
                y={420}
                textAnchor="middle"
                fontSize={36}
                fontWeight={800}
                fill="#78350f"
                fontFamily={SKRIFT}
            >
                En annen familie
            </text>
            <Vis nar={beat <= 1}>
                <text
                    x={400}
                    y={795}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#451a03"
                    fontFamily={SKRIFT}
                >
                    Grunnmuren
                </text>
                <text
                    x={1200}
                    y={795}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#451a03"
                    fontFamily={SKRIFT}
                >
                    Grunnmuren
                </text>
            </Vis>
            <Vis nar={beat === 0}>
                <Figur x={400} y={720} h={110} farge={ORANSJE} hud="#f1c27d" />
                <Kort
                    x={400}
                    y={530}
                    linjer={['Du er liten:', 'kan ikke velge', 'eller sammenligne']}
                    storrelse={30}
                />
            </Vis>
            <Vis nar={beat === 1}>
                <Figur x={400} y={720} h={110} farge={ORANSJE} hud="#f1c27d" />
                <Kort
                    x={400}
                    y={560}
                    linjer={['Sitter svært dypt']}
                    storrelse={36}
                    farge="#fef3c7"
                    kant="#f59e0b"
                />
            </Vis>
            {/* Voksen flytter hjemmefra */}
            <Vis nar={beat === 2}>
                <motion.g
                    initial={{ x: 0 }}
                    animate={{ x: 440 }}
                    transition={{ duration: 2.2, delay: 0.4, ease: 'easeInOut' }}
                >
                    <Figur x={600} y={720} h={220} farge={ORANSJE} hud="#f1c27d" />
                </motion.g>
                <Kort x={800} y={230} linjer={['Voksen, flytter hjemmefra']} storrelse={34} />
                <Kort
                    x={1290}
                    y={560}
                    linjer={['Her gjør de det', 'helt annerledes']}
                    storrelse={32}
                />
            </Vis>
            {/* Sko i gangen og jul */}
            <Vis nar={beat >= 3}>
                <g transform="translate(260 690)">
                    <rect x={-70} y={0} width={140} height={14} fill="#78350f" />
                    <path d="M -60 0 L -60 -22 L -20 -22 L -10 0 Z" fill="#334155" />
                    <path d="M 0 0 L 0 -22 L 40 -22 L 50 0 Z" fill="#334155" />
                </g>
                <Kort
                    x={400}
                    y={520}
                    linjer={['Skoene av', 'i gangen']}
                    storrelse={34}
                    farge="#dcfce7"
                    kant="#16a34a"
                />
                <Figur x={1400} y={740} h={170} farge="#7c3aed" hud="#c68642" />
                <Kort
                    x={1160}
                    y={520}
                    linjer={['Jula feires på', 'en helt annen måte']}
                    storrelse={32}
                    farge="#ede9fe"
                    kant="#7c3aed"
                />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */

const FLISER = [
    { tekst: 'Mote', farge: '#db2777' },
    { tekst: 'Klær', farge: '#7c3aed' },
    { tekst: 'Sminke', farge: '#e11d48' },
    { tekst: 'Trening', farge: '#16a34a' },
];

function Skjerm({ beat }: { beat: number }) {
    const like = beat >= 4;
    return (
        <>
            {/* Rommet ditt i snitt */}
            <Hus x={90} y={330} b={760} h={470} />
            <rect x={110} y={700} width={300} height={80} rx={10} fill="#93c5fd" />
            <rect x={110} y={660} width={80} height={60} rx={10} fill="#ffffff" />
            <Figur x={520} y={790} h={250} farge={ORANSJE} hud="#f1c27d" />
            {/* Døra lukket: de voksne er i et annet rom */}
            <rect
                x={690}
                y={520}
                width={110}
                height={280}
                fill="#a16207"
                stroke="#78350f"
                strokeWidth={5}
            />
            <circle cx={710} cy={665} r={8} fill="#facc15" />
            <Vis nar={beat === 0}>
                <Kort
                    x={470}
                    y={430}
                    linjer={['Ofte uten at', 'noen voksne ser det']}
                    storrelse={32}
                />
            </Vis>
            {/* Mobilen, stor */}
            <rect x={960} y={180} width={470} height={690} rx={46} fill="#0f172a" />
            <rect x={984} y={225} width={422} height={600} rx={18} fill="#f1f5f9" />
            <Vis nar={beat === 1}>
                {['Hvilke ord er greie?', 'Hvilke klær er populære?', 'Hva er et pent ansikt?'].map(
                    (t, i) => (
                        <motion.g
                            key={t}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.6 }}
                        >
                            <rect
                                x={1000}
                                y={260 + i * 180}
                                width={390}
                                height={140}
                                rx={16}
                                fill="#ffffff"
                                stroke="#cbd5e1"
                                strokeWidth={3}
                            />
                            <text
                                x={1195}
                                y={340 + i * 180}
                                textAnchor="middle"
                                fontSize={29}
                                fontWeight={700}
                                fill="#0f172a"
                                fontFamily={SKRIFT}
                            >
                                {t}
                            </text>
                        </motion.g>
                    )
                )}
            </Vis>
            <Vis nar={beat === 2 || beat >= 4}>
                {(like ? FLISER.map(() => FLISER[3]) : FLISER).map((f, i) => (
                    <motion.g
                        key={`${i}${like}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + i * 0.3 }}
                    >
                        <rect
                            x={1000 + (i % 2) * 205}
                            y={250 + Math.floor(i / 2) * 290}
                            width={185}
                            height={260}
                            rx={14}
                            fill={f.farge}
                        />
                        <path
                            d={`M ${1072 + (i % 2) * 205} ${340 + Math.floor(i / 2) * 290} l 50 32 l -50 32 z`}
                            fill="#ffffff"
                        />
                        <text
                            x={1092 + (i % 2) * 205}
                            y={480 + Math.floor(i / 2) * 290}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={800}
                            fill="#ffffff"
                            fontFamily={SKRIFT}
                        >
                            {f.tekst}
                        </text>
                    </motion.g>
                ))}
            </Vis>
            <Vis nar={beat === 2}>
                <Kort
                    x={470}
                    y={430}
                    linjer={[
                        'Fra 13 år: mer video om',
                        'mote, sminke og trening',
                        'enn yngre barn',
                    ]}
                    storrelse={32}
                />
            </Vis>
            <Vis nar={beat === 3}>
                {[0, 1, 2].map((i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + i * 0.4 }}
                    >
                        <rect
                            x={1000}
                            y={250 + i * 190}
                            width={390}
                            height={160}
                            rx={16}
                            fill="#ffffff"
                            stroke="#cbd5e1"
                            strokeWidth={3}
                        />
                        <Figur
                            x={1070}
                            y={390 + i * 190}
                            h={110}
                            farge={['#0891b2', '#be123c', '#65a30d'][i]}
                        />
                        <text
                            x={1250}
                            y={345 + i * 190}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={700}
                            fill="#64748b"
                            fontFamily={SKRIFT}
                        >
                            Ukjent
                        </text>
                    </motion.g>
                ))}
                <Kort
                    x={470}
                    y={430}
                    linjer={['Folk du bare har', 'sett på en skjerm']}
                    storrelse={32}
                />
            </Vis>
            <Vis nar={beat >= 4}>
                <Kort
                    x={470}
                    y={430}
                    linjer={['Appene viser mer', 'av det du liker']}
                    storrelse={32}
                    farge="#fee2e2"
                    kant="#dc2626"
                />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */

function Pult({ x, mobil, beat }: { x: number; mobil: boolean; beat: number }) {
    return (
        <g>
            <rect x={x - 70} y={690} width={140} height={16} fill="#a16207" />
            <rect x={x - 60} y={706} width={10} height={90} fill="#a16207" />
            <rect x={x + 50} y={706} width={10} height={90} fill="#a16207" />
            <Figur
                x={x}
                y={760}
                h={150}
                farge={['#0f766e', '#7c3aed', '#2563eb', '#be123c'][Math.round(x / 100) % 4]}
            />
            {mobil && beat < 2 && (
                <rect x={x + 22} y={668} width={22} height={34} rx={4} fill="#0f172a" />
            )}
        </g>
    );
}

const PULTER = [260, 480, 700, 920];

function Skole({ beat }: { beat: number }) {
    const innlevert = beat >= 2;
    return (
        <>
            <Hus x={90} y={330} b={1420} h={470} />
            {/* Tavla */}
            <rect
                x={160}
                y={390}
                width={420}
                height={200}
                rx={8}
                fill="#14532d"
                stroke="#78350f"
                strokeWidth={8}
            />
            <text
                x={370}
                y={505}
                textAnchor="middle"
                fontSize={34}
                fontWeight={700}
                fill="#f8fafc"
                fontFamily={SKRIFT}
            >
                Klasserommet
            </text>
            {PULTER.map((x) => (
                <Pult key={x} x={x} mobil beat={beat} />
            ))}
            {/* Mobilhotellet på veggen */}
            <g transform="translate(1130 390)">
                <rect
                    x={0}
                    y={0}
                    width={320}
                    height={300}
                    rx={14}
                    fill="#e2e8f0"
                    stroke="#334155"
                    strokeWidth={5}
                />
                {Array.from({ length: 8 }, (_, i) => {
                    const cx = 22 + (i % 4) * 74;
                    const cy = 70 + Math.floor(i / 4) * 110;
                    return (
                        <g key={i}>
                            <rect x={cx} y={cy} width={56} height={92} rx={6} fill="#cbd5e1" />
                            {innlevert && i < 4 && (
                                <motion.rect
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.4 + i * 0.3 }}
                                    x={cx + 12}
                                    y={cy + 10}
                                    width={32}
                                    height={66}
                                    rx={5}
                                    fill="#0f172a"
                                />
                            )}
                        </g>
                    );
                })}
                <text
                    x={160}
                    y={46}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#0f172a"
                    fontFamily={SKRIFT}
                >
                    Mobilhotell
                </text>
            </g>
            {/* Fra uskreven norm til skreven regel */}
            <Vis nar={beat === 1}>
                <rect
                    x={620}
                    y={180}
                    width={360}
                    height={110}
                    rx={16}
                    fill="#ffffff"
                    stroke="#94a3b8"
                    strokeWidth={3}
                    strokeDasharray="12 8"
                />
                <text
                    x={800}
                    y={250}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#475569"
                    fontFamily={SKRIFT}
                >
                    Uskreven norm
                </text>
                <path
                    d="M 990 235 L 1080 235"
                    stroke="#334155"
                    strokeWidth={8}
                    markerEnd="url(#sos-pil2)"
                />
                <rect
                    x={1110}
                    y={180}
                    width={360}
                    height={110}
                    rx={16}
                    fill="#fef9c3"
                    stroke="#ca8a04"
                    strokeWidth={4}
                />
                <text
                    x={1290}
                    y={250}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#713f12"
                    fontFamily={SKRIFT}
                >
                    Skreven regel
                </text>
                <Kort
                    x={370}
                    y={235}
                    linjer={['Mobilregler i', 'grunnskolen']}
                    storrelse={32}
                    kant={ORANSJE}
                />
            </Vis>
            <Vis nar={beat === 2}>
                <Kort
                    x={800}
                    y={235}
                    linjer={['Mange skoler: mobilen i sekken', 'eller i mobilhotellet']}
                    storrelse={32}
                    farge="#fef9c3"
                    kant="#ca8a04"
                />
            </Vis>
            <Vis nar={beat >= 3}>
                <Kort
                    x={470}
                    y={235}
                    linjer={['Flaut for', 'foreldrene dine']}
                    storrelse={32}
                    farge="#fee2e2"
                    kant="#dc2626"
                />
                <path
                    d="M 680 235 L 900 235"
                    stroke="#334155"
                    strokeWidth={8}
                    markerEnd="url(#sos-pil2)"
                />
                <Kort
                    x={1130}
                    y={235}
                    linjer={['Helt vanlig', 'for deg']}
                    storrelse={32}
                    farge="#dcfce7"
                    kant="#16a34a"
                />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */

const OVERSKRIFT: Record<Modus, string[]> = {
    hjem: [
        'Primærsosialisering: i familien',
        'Hjemme lærer du å snakke',
        'Kniv og gaffel, takk og vente på tur',
        'Hva familien din synes er viktig',
        'Kanskje dette?',
    ],
    'to-hjem': [
        'Primærsosialiseringen er grunnmuren',
        'Mye av det du lærer hjemme, sitter svært dypt',
        'Andre familier gjør ting annerledes',
        'Hos noen sånn, hos andre annerledes',
    ],
    skjerm: [
        'Mye sosialisering skjer nå på en skjerm',
        'Det du lærer på skjermen',
        'Medietilsynet: fra 13 år mer video om mote og trening',
        'Mange normer kommer fra folk du ikke kjenner',
        'Du kan bli låst inne i én type innhold',
    ],
    skole: [
        'Normene endrer seg: mobilen på skolen',
        'I ferd med å bli en skreven regel',
        'Mange skoler har nå klare regler',
        'Normer kan også gå den andre veien',
    ],
};

export function SosialiseringSnitt({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'hjem';
    const liste = OVERSKRIFT[modus];
    return (
        <div className="absolute inset-0" style={{ background: '#e0f2fe' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <marker
                        id="sos-pil2"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="4"
                        markerHeight="4"
                        orient="auto"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#334155" />
                    </marker>
                </defs>
                <rect x={0} y={800} width={1600} height={100} fill="#86a35e" />
                {modus === 'hjem' && <Hjem beat={beat} />}
                {modus === 'to-hjem' && <ToHjem beat={beat} />}
                {modus === 'skjerm' && <Skjerm beat={beat} />}
                {modus === 'skole' && <Skole beat={beat} />}
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
