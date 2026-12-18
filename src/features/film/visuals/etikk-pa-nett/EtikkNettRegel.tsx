import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Hake, Kort, Overskrift, Pil, Vis } from './felles';
import { DU, FONT, MOTTAKER } from './verktoy';

/**
 * Regler for ord. «gylden»: den gylne regel i midten, med religionene og livssynene rundt, og
 * de to måtene å si den på. «kritikk»: samme spøk treffer to ulike mennesker ulikt.
 * «gulv»: et snitt av et hus der loven er gulvet. Under gulvet er det ulovlig, over det er det
 * lovlig, men ikke dermed rett.
 */

type Modus = 'gylden' | 'kritikk' | 'gulv';

const TAGGER = [
    { x: 300, y: 290, tekst: 'Jødedom', sen: false },
    { x: 1300, y: 290, tekst: 'Kristendom', sen: false },
    { x: 290, y: 660, tekst: 'Hinduisme', sen: true },
    { x: 1310, y: 660, tekst: 'Buddhisme', sen: true },
    { x: 800, y: 820, tekst: 'Humanister', sen: true },
];

function Gullring({ x = 800, y = 480, skala = 1 }: { x?: number; y?: number; skala?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <circle r={235} fill="#fef3c7" stroke="#d97706" strokeWidth={14} />
            <circle r={205} fill="none" stroke="#fbbf24" strokeWidth={4} />
            {['Behandle andre', 'slik du selv vil', 'bli behandlet'].map((l, i) => (
                <text
                    key={l}
                    x={0}
                    y={-50 + i * 64}
                    textAnchor="middle"
                    fontSize={50}
                    fontWeight={900}
                    fill="#78350f"
                    style={FONT}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

/** Et panel med tittel, ikon og flere linjer, øverst til venstre i (x, y). */
function Panel({
    x,
    tittel,
    linjer,
    farge,
    ikon,
}: {
    x: number;
    tittel: [string, string];
    linjer: string[];
    farge: string;
    ikon: 'stopp' | 'frem';
}) {
    return (
        <g>
            <rect
                x={x}
                y={170}
                width={640}
                height={620}
                rx={28}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={6}
            />
            <text
                x={x + 320}
                y={240}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill={farge}
                style={FONT}
            >
                {tittel[0]}
            </text>
            <text
                x={x + 320}
                y={292}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill={farge}
                style={FONT}
            >
                {tittel[1]}
            </text>
            <g transform={`translate(${x + 320} 390)`}>
                <circle r={52} fill={farge} />
                {ikon === 'stopp' ? (
                    <rect x={-30} y={-9} width={60} height={18} rx={6} fill="#ffffff" />
                ) : (
                    <path
                        d="M -24 -4 L 10 -4 L 10 -20 L 32 0 L 10 20 L 10 4 L -24 4 Z"
                        fill="#ffffff"
                        stroke="#ffffff"
                        strokeWidth={6}
                        strokeLinejoin="round"
                    />
                )}
            </g>
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x + 320}
                    y={510 + i * 58}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={700}
                    fill="#0f172a"
                    style={FONT}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

function Gylden({ beat }: { beat: number }) {
    const titler = [
        'En huskeregel fra lenge før mobilen',
        'Den gylne regel',
        'To måter å si den på',
        'To måter å si den på',
        'Mange religioner og livssyn',
    ];
    const ring = beat <= 1 || beat >= 4;
    return (
        <>
            <Vis vis={ring}>
                <Gullring />
                {(beat === 1 || beat >= 4) &&
                    TAGGER.map((t, i) => (
                        <motion.g
                            key={t.tekst}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: beat >= 4 && !t.sen ? 0.3 : 1 }}
                            transition={{ delay: beat === 1 ? 0.3 + i * 0.35 : 0 }}
                        >
                            <Kort
                                x={t.x}
                                y={t.y}
                                tekst={t.tekst}
                                str={40}
                                farge={beat >= 4 && t.sen ? '#fef3c7' : '#ffffff'}
                                kant="#d97706"
                                tekstFarge="#78350f"
                            />
                        </motion.g>
                    ))}
                {beat >= 4 && (
                    <>
                        <Kort
                            x={290}
                            y={760}
                            tekst="Mahabharata"
                            str={30}
                            farge="#f8fafc"
                            kant="#cbd5e1"
                            tekstFarge="#334155"
                        />
                        <Kort
                            x={1310}
                            y={760}
                            tekst="Buddha"
                            str={30}
                            farge="#f8fafc"
                            kant="#cbd5e1"
                            tekstFarge="#334155"
                        />
                    </>
                )}
            </Vis>
            <Vis vis={beat === 2 || beat === 3}>
                <Panel
                    x={120}
                    tittel={['Hillel, jødisk lærer:', 'et forbud']}
                    linjer={[
                        'Det du ikke vil at andre',
                        'skal gjøre mot deg,',
                        'skal du heller ikke',
                        'gjøre mot andre.',
                    ]}
                    farge="#b91c1c"
                    ikon="stopp"
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Panel
                    x={840}
                    tittel={['Det nye testamentet:', 'en oppfordring']}
                    linjer={[
                        'Det du vil at andre',
                        'skal gjøre mot deg,',
                        'skal du også',
                        'gjøre mot dem.',
                    ]}
                    farge="#15803d"
                    ikon="frem"
                />
                <text
                    x={1160}
                    y={760}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={700}
                    fill="#475569"
                    style={FONT}
                >
                    Matteus 7,12
                </text>
            </Vis>
            <Vis vis={beat === 2}>
                <Gullring x={1160} y={480} skala={0.8} />
            </Vis>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
        </>
    );
}

/** Stoppeklokke, sentrert i (x, y). */
function Klokke({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-22} y={-178} width={44} height={34} rx={8} fill="#334155" />
            <circle r={150} fill="#ffffff" stroke="#334155" strokeWidth={14} />
            <motion.path
                d="M 0 0 L 0 -130 A 130 130 0 0 1 112.6 -65 Z"
                fill="#99f6e4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
            />
            <text
                x={0}
                y={30}
                textAnchor="middle"
                fontSize={78}
                fontWeight={900}
                fill="#0f172a"
                style={FONT}
            >
                2 sek
            </text>
        </g>
    );
}

/** En spøk: en gul snakkeboble med «haha». Sentrert i (x, y). */
function Spok({ x, y, skala = 1 }: { x: number; y: number; skala?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <rect
                x={-90}
                y={-46}
                width={180}
                height={88}
                rx={30}
                fill="#fde047"
                stroke="#a16207"
                strokeWidth={4}
            />
            <path
                d="M -30 40 L -44 68 L -6 40 Z"
                fill="#fde047"
                stroke="#a16207"
                strokeWidth={4}
                strokeLinejoin="round"
            />
            <text
                x={0}
                y={14}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill="#713f12"
                style={FONT}
            >
                haha
            </text>
        </g>
    );
}

function Kritikk({ beat }: { beat: number }) {
    const titler = [
        'Den gylne regel på nett',
        'Kritikerne: mennesker er ulike',
        'Greit for deg, greit for andre?',
        'Samme spøk, ulikt treff',
    ];
    return (
        <>
            <Vis vis={beat === 0}>
                <Klokke x={420} y={500} />
                <Kort x={1080} y={430} tekst="«Ville jeg likt å få" str={42} />
                <Kort x={1080} y={560} tekst="denne meldingen selv?»" str={42} />
            </Vis>
            <Vis vis={beat >= 3}>
                <motion.g
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                >
                    <path
                        d="M 1120 380 L 1150 440 L 1215 420 L 1180 475 L 1235 515 L 1170 525 L 1180 590 L 1120 545 L 1060 590 L 1070 525 L 1005 515 L 1060 475 L 1025 420 L 1090 440 Z"
                        fill="#fca5a5"
                        stroke="#dc2626"
                        strokeWidth={6}
                        strokeLinejoin="round"
                        opacity={0.75}
                    />
                </motion.g>
            </Vis>
            <Vis vis={beat >= 1}>
                <Figur
                    x={480}
                    y={780}
                    farge={DU}
                    skala={2.2}
                    humor={beat >= 2 ? 'glad' : 'noytral'}
                />
                <Figur
                    x={1120}
                    y={780}
                    farge={MOTTAKER}
                    skala={2.2}
                    humor={beat >= 3 ? 'lei' : 'noytral'}
                />
                <Kort x={480} y={840} tekst="Du" str={34} kant={DU} />
                <Kort x={1120} y={840} tekst="En annen" str={34} kant={MOTTAKER} />
            </Vis>
            <Vis vis={beat === 1}>
                <Kort x={800} y={300} tekst="Ulike behov" str={44} farge="#f1f5f9" />
            </Vis>
            <Vis vis={beat === 2}>
                <Spok x={480} y={300} />
                <Hake x={600} y={480} r={30} />
                <Kort
                    x={790}
                    y={480}
                    tekst="Greit for deg"
                    str={34}
                    farge="#dcfce7"
                    kant="#16a34a"
                    tekstFarge="#14532d"
                />
                <text
                    x={1120}
                    y={380}
                    textAnchor="middle"
                    fontSize={130}
                    fontWeight={900}
                    fill="#94a3b8"
                    style={FONT}
                >
                    ?
                </text>
            </Vis>
            <Vis vis={beat >= 3}>
                <Spok x={800} y={250} />
                <Pil x1={720} y1={320} x2={570} y2={440} farge="#a16207" />
                <Pil x1={880} y1={320} x2={1030} y2={440} farge="#a16207" />
                <circle cx={480} cy={500} r={40} fill="none" stroke="#fde047" strokeWidth={8} />
                <Kort
                    x={230}
                    y={400}
                    tekst="Tåler det godt"
                    str={32}
                    farge="#dcfce7"
                    kant="#16a34a"
                    tekstFarge="#14532d"
                />
                <Kort
                    x={1400}
                    y={680}
                    tekst="Treffer hardere"
                    str={32}
                    farge="#fee2e2"
                    kant="#dc2626"
                    tekstFarge="#7f1d1d"
                />
            </Vis>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
        </>
    );
}

const GRA_BOBLER = Array.from({ length: 24 }, (_, i) => {
    // Fast rutenett med litt forskyvning, så boblene aldri ligger oppå hverandre.
    const kol = i % 8;
    const rad = Math.floor(i / 8);
    return { x: 260 + kol * 125 + (rad % 2) * 50, y: 250 + rad * 95 };
});

/** Et kort under gulvet med en lovparagraf. */
function Paragraf({
    x,
    tittel,
    linjer,
    straff,
}: {
    x: number;
    tittel: string;
    linjer: string[];
    straff?: string;
}) {
    return (
        <g>
            <rect
                x={x}
                y={630}
                width={600}
                height={240}
                rx={20}
                fill="#ffffff"
                stroke="#991b1b"
                strokeWidth={5}
            />
            <text
                x={x + 300}
                y={682}
                textAnchor="middle"
                fontSize={36}
                fontWeight={900}
                fill="#991b1b"
                style={FONT}
            >
                {tittel}
            </text>
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x + 300}
                    y={736 + i * 46}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={700}
                    fill="#0f172a"
                    style={FONT}
                >
                    {l}
                </text>
            ))}
            {straff && (
                <motion.text
                    x={x + 300}
                    y={846}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={900}
                    fill="#b91c1c"
                    style={FONT}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    {straff}
                </motion.text>
            )}
        </g>
    );
}

function Gulv({ beat }: { beat: number }) {
    const titler = [
        'Når ord blir ulovlige',
        'Paragraf 185',
        'Paragraf 185',
        'Paragraf 267 a',
        'Loven er bare et gulv',
        'Etikken starter der loven slutter',
    ];
    return (
        <>
            {/* Kjelleren: ulovlig */}
            <rect x={120} y={600} width={1360} height={300} fill="#fee2e2" />
            {/* Rommet over gulvet: lovlig */}
            <rect x={120} y={140} width={1360} height={400} fill="#f8fafc" />
            <text x={150} y={190} fontSize={36} fontWeight={800} fill="#15803d" style={FONT}>
                Lovlig
            </text>
            {GRA_BOBLER.map((b, i) => (
                <g key={i} opacity={beat >= 4 ? 0.25 : 1}>
                    <rect x={b.x - 34} y={b.y - 20} width={68} height={40} rx={14} fill="#94a3b8" />
                </g>
            ))}
            {/* Gulvet: loven */}
            <motion.rect
                x={120}
                y={540}
                width={1360}
                height={60}
                fill="#334155"
                animate={{ fill: beat >= 4 ? '#b45309' : '#334155' }}
                transition={{ duration: 0.6 }}
            />
            <text
                x={800}
                y={582}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill="#ffffff"
                style={FONT}
            >
                LOVEN
            </text>
            <Vis vis={beat === 0}>
                <motion.g
                    initial={{ y: -260 }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.8, duration: 1.2 }}
                >
                    <rect x={766} y={700} width={68} height={40} rx={14} fill="#dc2626" />
                </motion.g>
                <text
                    x={800}
                    y={820}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill="#991b1b"
                    style={FONT}
                >
                    Ulovlig
                </text>
                <Kort x={1250} y={180} tekst="De fleste: ikke ulovlige" str={34} />
            </Vis>
            {beat >= 1 && beat <= 5 && (
                <Paragraf
                    x={160}
                    tittel="§ 185: hatefulle ytringer"
                    linjer={['true, håne, spre hat', 'f.eks. hudfarge, religion']}
                    straff={beat >= 2 ? 'Offentlig: opptil 3 år i fengsel' : undefined}
                />
            )}
            {beat >= 3 && (
                <Paragraf
                    x={840}
                    tittel="§ 267 a: bilder og video"
                    linjer={['krenkende eller tydelig', 'private bilder av andre']}
                    straff="Opptil 1 år i fengsel"
                />
            )}
            <Vis vis={beat === 4}>
                <Pil x1={800} y1={520} x2={800} y2={330} farge="#b45309" tykk={10} />
                <Kort
                    x={800}
                    y={270}
                    tekst="Loven sier ikke hva som er bra"
                    str={40}
                    farge="#fef3c7"
                    kant="#d97706"
                    tekstFarge="#78350f"
                />
            </Vis>
            <Vis vis={beat >= 5}>
                <Kort
                    x={620}
                    y={300}
                    tekst="«du er så dårlig, bare slutt»"
                    str={38}
                    farge="#fee2e2"
                    kant="#dc2626"
                    tekstFarge="#7f1d1d"
                />
                <Hake x={260} y={430} r={30} />
                <Kort
                    x={470}
                    y={430}
                    tekst="Lovlig"
                    str={34}
                    farge="#dcfce7"
                    kant="#16a34a"
                    tekstFarge="#14532d"
                />
                <Kort x={760} y={430} tekst="Men rett?" str={34} />
                {[0, 1, 2, 3].map((i) => (
                    <rect
                        key={i}
                        x={1120 + i * 80}
                        y={540 - (i + 1) * 70}
                        width={80}
                        height={(i + 1) * 70}
                        fill="#16a34a"
                        opacity={0.85}
                    />
                ))}
                <Kort
                    x={1280}
                    y={210}
                    tekst="Etikken"
                    str={38}
                    farge="#dcfce7"
                    kant="#16a34a"
                    tekstFarge="#14532d"
                />
            </Vis>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
        </>
    );
}

export function EtikkNettRegel({ beat, props }: VisualProps<{ modus: Modus }>) {
    return (
        <Flate bakgrunn="#f1f5f9">
            {props.modus === 'gylden' && <Gylden beat={beat} />}
            {props.modus === 'kritikk' && <Kritikk beat={beat} />}
            {props.modus === 'gulv' && <Gulv beat={beat} />}
        </Flate>
    );
}
