import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kort, Overskrift, Person, Tekst, Vis } from './felles';

/**
 * De to flomfortellingene side om side, i 2D.
 * - `likt`: Gilgamesj-eposet mot Bibelen, steg for steg, og en tidslinje uten målestokk.
 * - `hvorfor`: hvorfor flommen kommer: bråk mot ondskap, mange guder mot én Gud, og hva
 *   en myte er.
 */

type Modus = 'likt' | 'hvorfor';

const OVERSKRIFT: Record<Modus, string[]> = {
    likt: [
        'To flomfortellinger',
        'Det som skjer, steg for steg',
        'Den samme historien',
        'Gilgamesj-eposet: ca. 2000 før vår tid',
        'Bibelens fortelling: skrevet ned lenge etter',
    ],
    hvorfor: [
        'Forskjellen: hvorfor kommer flommen?',
        'Gilgamesj-eposet: menneskene bråker',
        'Bibelen: menneskenes ondskap',
        'To ulike gudsbilder',
        'De fleste forskere: myter',
    ],
};

const STEG = [
    'En båt bygges',
    'En flom dreper alt levende',
    'Fugler sendes ut',
    'Et offer til slutt',
];
const VENSTRE = '#a16207';
const HOYRE = '#1e40af';

function Likt({ beat }: { beat: number }) {
    const smal = false;
    const radH = smal ? 78 : 112;
    const topp = smal ? 250 : 300;
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill={FARGE.bakgrunn} />
            {/* Overskriftene på hver side */}
            <rect x={110} y={140} width={560} height={86} rx={20} fill={VENSTRE} />
            <text x={390} y={196} textAnchor="middle" fontSize={34} fontWeight={900} fill="#fff">
                Gilgamesj: Utnapisjtim
            </text>
            <rect x={930} y={140} width={560} height={86} rx={20} fill={HOYRE} />
            <text x={1210} y={196} textAnchor="middle" fontSize={34} fontWeight={900} fill="#fff">
                Bibelen: Noah
            </text>
            {STEG.map((s, i) => {
                const y = topp + i * radH;
                return (
                    <Vis
                        key={s}
                        synlig={beat >= 1 && beat <= 2}
                        forsinkelse={beat === 1 ? i * 0.9 : 0}
                    >
                        <rect
                            x={110}
                            y={y}
                            width={560}
                            height={radH - 16}
                            rx={16}
                            fill="#fff"
                            stroke={VENSTRE}
                            strokeWidth={4}
                        />
                        <text
                            x={390}
                            y={y + radH / 2 + 4}
                            textAnchor="middle"
                            fontSize={smal ? 28 : 32}
                            fontWeight={800}
                            fill={FARGE.blekk}
                        >
                            {s}
                        </text>
                        <rect
                            x={930}
                            y={y}
                            width={560}
                            height={radH - 16}
                            rx={16}
                            fill="#fff"
                            stroke={HOYRE}
                            strokeWidth={4}
                        />
                        <text
                            x={1210}
                            y={y + radH / 2 + 4}
                            textAnchor="middle"
                            fontSize={smal ? 28 : 32}
                            fontWeight={800}
                            fill={FARGE.blekk}
                        >
                            {s}
                        </text>
                        <line
                            x1={690}
                            y1={y + radH / 2 - 8}
                            x2={910}
                            y2={y + radH / 2 - 8}
                            stroke={beat >= 2 ? '#15803d' : '#94a3b8'}
                            strokeWidth={8}
                            strokeLinecap="round"
                        />
                        {beat >= 2 && (
                            <path
                                d={`M 782 ${y + radH / 2 - 8} l 14 14 l 26 -30`}
                                stroke="#15803d"
                                strokeWidth={9}
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        )}
                    </Vis>
                );
            })}
            {/* To båter: samme slags fortelling på begge sider */}
            <Vis synlig={beat === 0}>
                {[390, 1210].map((x) => (
                    <g key={x}>
                        <rect
                            x={x - 110}
                            y={420}
                            width={220}
                            height={130}
                            fill={x < 800 ? VENSTRE : HOYRE}
                            opacity={0.85}
                        />
                        <path
                            d={`M ${x - 130} 420 L ${x} 330 L ${x + 130} 420 Z`}
                            fill={x < 800 ? VENSTRE : HOYRE}
                        />
                        <rect
                            x={x - 200}
                            y={560}
                            width={400}
                            height={40}
                            rx={20}
                            fill="#60a5fa"
                            opacity={0.7}
                        />
                    </g>
                ))}
                <Tekst x={800} y={480} storrelse={90} farge={FARGE.gra}>
                    =
                </Tekst>
            </Vis>
            {/* Tidslinje uten målestokk */}
            <Vis synlig={beat >= 3}>
                <rect x={80} y={280} width={1440} height={560} rx={24} fill="#ffffff" />
                <line
                    x1={150}
                    y1={560}
                    x2={1430}
                    y2={560}
                    stroke={FARGE.gra}
                    strokeWidth={10}
                    strokeLinecap="round"
                />
                <path d="M 1430 540 L 1470 560 L 1430 580 Z" fill={FARGE.gra} />
                <text x={150} y={800} fontSize={36} fontWeight={800} fill={FARGE.gra}>
                    eldre
                </text>
                <text
                    x={1460}
                    y={800}
                    textAnchor="end"
                    fontSize={36}
                    fontWeight={800}
                    fill={FARGE.gra}
                >
                    nyere (ingen målestokk)
                </text>
                <circle cx={560} cy={560} r={28} fill={VENSTRE} stroke="#fff" strokeWidth={5} />
                <Tekst x={560} y={490} storrelse={42} farge={VENSTRE}>
                    Gilgamesj: ca. 2000 før vår tid
                </Tekst>
            </Vis>
            <Vis synlig={beat >= 4}>
                <circle
                    cx={250}
                    cy={560}
                    r={28}
                    fill="#fff"
                    stroke={VENSTRE}
                    strokeWidth={7}
                    strokeDasharray="8 8"
                />
                <Tekst x={160} y={650} storrelse={36} farge={VENSTRE} anker="start">
                    Atrahasis, et annet flomdikt:
                </Tekst>
                <Tekst x={160} y={700} storrelse={36} farge={VENSTRE} anker="start">
                    kanskje enda eldre
                </Tekst>
                <circle cx={1270} cy={560} r={28} fill={HOYRE} stroke="#fff" strokeWidth={5} />
                <Tekst x={1250} y={490} storrelse={42} farge={HOYRE}>
                    Bibelen: Noah
                </Tekst>
                <Tekst x={915} y={650} storrelse={38} farge={FARGE.gra} vekt={800}>
                    lenge etter
                </Tekst>
            </Vis>
        </>
    );
}

/** Lydbølger som stiger fra en by. */
function Brak() {
    return (
        <g>
            {[0, 1, 2].map((i) => (
                <motion.path
                    key={i}
                    d={`M ${290 - i * 50} ${520 - i * 60} Q 400 ${470 - i * 80} ${510 + i * 50} ${520 - i * 60}`}
                    stroke="#ea580c"
                    strokeWidth={8}
                    fill="none"
                    strokeLinecap="round"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.5 }}
                />
            ))}
        </g>
    );
}

function By({ x }: { x: number }) {
    return (
        <g>
            {[0, 1, 2, 3].map((i) => (
                <rect
                    key={i}
                    x={x + i * 70}
                    y={580 - (i % 2) * 30}
                    width={60}
                    height={120 + (i % 2) * 30}
                    fill="#d6b98c"
                    stroke="#a47148"
                    strokeWidth={3}
                />
            ))}
            <Person x={x + 40} y={720} farge="#9a3412" skala={0.6} />
            <Person x={x + 150} y={720} farge="#0f766e" skala={0.6} />
            <Person x={x + 240} y={720} farge="#a16207" skala={0.6} />
        </g>
    );
}

function Hvorfor({ beat }: { beat: number }) {
    const dempet = beat >= 4;
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill={FARGE.bakgrunn} />
            <motion.g
                initial={false}
                animate={{ opacity: dempet ? 0.15 : 1 }}
                transition={{ duration: 0.8 }}
            >
                <rect
                    x={60}
                    y={130}
                    width={700}
                    height={740}
                    rx={28}
                    fill="#fff7ed"
                    stroke={VENSTRE}
                    strokeWidth={5}
                />
                <rect
                    x={840}
                    y={130}
                    width={700}
                    height={740}
                    rx={28}
                    fill="#eff6ff"
                    stroke={HOYRE}
                    strokeWidth={5}
                />
                <text
                    x={410}
                    y={190}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={900}
                    fill={VENSTRE}
                >
                    Gilgamesj-eposet
                </text>
                <text
                    x={1190}
                    y={190}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={900}
                    fill={HOYRE}
                >
                    Bibelen
                </text>
                {/* Flomvann nederst i begge */}
                <rect x={66} y={790} width={688} height={74} rx={20} fill="#60a5fa" opacity={0.6} />
                <rect
                    x={846}
                    y={790}
                    width={688}
                    height={74}
                    rx={20}
                    fill="#60a5fa"
                    opacity={0.6}
                />
                <By x={270} />
                <By x={1050} />
                <Tekst x={410} y={420} storrelse={90} farge={VENSTRE} synlig={beat === 0}>
                    ?
                </Tekst>
                <Tekst x={1190} y={420} storrelse={90} farge={HOYRE} synlig={beat <= 1}>
                    ?
                </Tekst>
                {/* Venstre: bråk stiger opp til en flokk guder */}
                <Vis synlig={beat >= 1}>
                    <Brak />
                    {[0, 1, 2, 3, 4].map((i) => (
                        <circle
                            key={i}
                            cx={210 + i * 100}
                            cy={280 + (i % 2) * 30}
                            r={30}
                            fill="#f59e0b"
                            stroke="#92400e"
                            strokeWidth={4}
                        />
                    ))}
                    <Tekst x={410} y={400} storrelse={30} farge={FARGE.rod} synlig={beat < 3}>
                        For mye bråk!
                    </Tekst>
                </Vis>
                {/* Høyre: mørk sky over byen, ett lys over */}
                <Vis synlig={beat >= 2}>
                    <ellipse cx={1190} cy={520} rx={250} ry={70} fill="#334155" opacity={0.7} />
                    <circle
                        cx={1190}
                        cy={262}
                        r={44}
                        fill="#fde68a"
                        stroke="#ca8a04"
                        strokeWidth={5}
                    />
                    {Array.from({ length: 12 }, (_, i) => {
                        const a = (i / 12) * Math.PI * 2;
                        return (
                            <line
                                key={i}
                                x1={1190 + Math.cos(a) * 56}
                                y1={262 + Math.sin(a) * 56}
                                x2={1190 + Math.cos(a) * 80}
                                y2={262 + Math.sin(a) * 80}
                                stroke="#ca8a04"
                                strokeWidth={6}
                                strokeLinecap="round"
                            />
                        );
                    })}
                    <Tekst x={1190} y={420} storrelse={30} farge="#334155" synlig={beat < 3}>
                        Menneskenes ondskap
                    </Tekst>
                </Vis>
            </motion.g>
            <Vis synlig={beat === 3}>
                <rect
                    x={90}
                    y={370}
                    width={640}
                    height={60}
                    rx={14}
                    fill="#fff"
                    stroke={VENSTRE}
                    strokeWidth={3}
                />
                <text
                    x={410}
                    y={412}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={900}
                    fill={VENSTRE}
                >
                    Mange guder: forstyrret og sinte
                </text>
                <rect
                    x={870}
                    y={370}
                    width={640}
                    height={60}
                    rx={14}
                    fill="#fff"
                    stroke={HOYRE}
                    strokeWidth={3}
                />
                <text
                    x={1190}
                    y={412}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={900}
                    fill={HOYRE}
                >
                    Én Gud: dømmer etter rett og galt
                </text>
            </Vis>
        </>
    );
}

export function MesoFlommer({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'likt';
    const tekster = OVERSKRIFT[modus];
    return (
        <Flate bakgrunn={FARGE.bakgrunn}>
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {modus === 'likt' ? <Likt beat={beat} /> : <Hvorfor beat={beat} />}
            </svg>
            {modus === 'hvorfor' && (
                <Kort
                    synlig={beat >= 4}
                    venstre={230}
                    topp={190}
                    bredde={540}
                    farge={FARGE.lilla}
                    storrelse={28}
                >
                    En myte er ikke en løgn. Den er en fortelling som forklarer noe viktig.
                </Kort>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
