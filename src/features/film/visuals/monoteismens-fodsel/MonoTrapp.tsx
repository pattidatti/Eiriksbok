import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Veien mot troen på én Gud.
 * - `tidslinje`: Akhenatens enegud på en tidslinje, som forsvinner med ham. Freuds idé om
 *   Moses, stemplet som gjetting. Til slutt gapet fram til Det gamle Israel.
 * - `trapp`: Moses' sang, og trappa fra mange guder via henoteisme til monoteisme. Veien
 *   opp går i sikksakk, med tilbakeslag.
 */

type Modus = 'tidslinje' | 'trapp';

const OVERSKRIFT: Record<Modus, string[]> = {
    tidslinje: [
        'Akhenaten: troen kom ovenfra',
        'Da han døde, forsvant religionen hans',
        'Sigmund Freud, 1939',
        'Freuds teori om Moses',
        'Bibelforskere i dag: gjetting',
        'De fleste forskere: tidslinjen passer dårlig',
    ],
    trapp: [
        'Et spor i Bibelen selv',
        'Sangen: andre guder finnes',
        'Henoteisme: dyrke bare én',
        'Mange forskere: et mellomtrinn',
        'Forskerne: veien kan ha tatt lang tid',
    ],
};

const GULL = '#d97706';
const YAHWEH = '#1d4ed8';

/** Tidsaksen: 1400 fvt. til venstre, 1150 fvt. til høyre. */
const xAar = (aar: number) => 160 + ((1400 - aar) / 250) * 1280;

const GAMLE_GUDER: [number, number, string][] = [
    [560, 600, '#0f766e'],
    [620, 560, '#be123c'],
    [680, 610, '#6d28d9'],
    [740, 565, '#15803d'],
    [800, 615, '#b45309'],
    [860, 570, '#0369a1'],
    [920, 610, '#a21caf'],
];

function Tidslinje({ beat }: { beat: number }) {
    const freud = beat >= 2 && beat <= 4;
    const a0 = xAar(1352);
    const a1 = xAar(1336);
    const israel = xAar(1200);
    return (
        <>
            <motion.g initial={false} animate={{ opacity: freud ? 0 : 1 }} transition={{ duration: 0.6 }}>
                <line x1={120} y1={700} x2={1480} y2={700} stroke={FARGE.blekk} strokeWidth={6} />
                <path d="M 1480 680 L 1520 700 L 1480 720 Z" fill={FARGE.blekk} />
                <Tekst x={1500} y={760} anker="end" storrelse={28} farge={FARGE.gra}>
                    tiden går
                </Tekst>
                {/* Akhenatens tid */}
                <rect x={a0} y={640} width={a1 - a0} height={60} rx={8} fill={GULL} />
                <Tekst x={(a0 + a1) / 2} y={790} storrelse={32}>
                    Akhenaten, ca. 1352 til 1336 fvt.
                </Tekst>
                {/* Ovenfra: faraoen presser troen ned over folket */}
                <Vis synlig={beat === 0}>
                    <circle cx={(a0 + a1) / 2} cy={230} r={50} fill={GULL} />
                    <path
                        d={`M ${(a0 + a1) / 2} 300 L ${(a0 + a1) / 2} 520`}
                        stroke={GULL}
                        strokeWidth={22}
                        strokeLinecap="round"
                    />
                    <path
                        d={`M ${(a0 + a1) / 2 - 50} 500 L ${(a0 + a1) / 2} 570 L ${(a0 + a1) / 2 + 50} 500 Z`}
                        fill={GULL}
                    />
                    {[-160, -100, -40, 40, 100, 160].map((dx) => (
                        <circle key={dx} cx={(a0 + a1) / 2 + dx} cy={610} r={20} fill="#94a3b8" />
                    ))}
                    <Tekst x={(a0 + a1) / 2 + 90} y={245} anker="start" storrelse={34}>
                        faraoen
                    </Tekst>
                    <Tekst x={(a0 + a1) / 2 + 230} y={620} anker="start" storrelse={34} farge={FARGE.gra}>
                        folket
                    </Tekst>
                </Vis>
                {/* Etter: de gamle gudene kommer tilbake */}
                <Vis synlig={beat >= 1}>
                    <path
                        d={`M ${a1 + 20} 610 L ${a1 + 60} 650`}
                        stroke={FARGE.rod}
                        strokeWidth={8}
                        strokeLinecap="round"
                    />
                    <path
                        d={`M ${a1 + 60} 610 L ${a1 + 20} 650`}
                        stroke={FARGE.rod}
                        strokeWidth={8}
                        strokeLinecap="round"
                    />
                    {GAMLE_GUDER.map(([x, y, f], i) => (
                        <motion.circle
                            key={i}
                            cx={x}
                            cy={y - 160}
                            r={26}
                            fill={f}
                            initial={{ opacity: 0, scale: 0.3 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: beat === 1 ? 0.4 + i * 0.15 : 0 }}
                        />
                    ))}
                    <Tekst x={740} y={340} storrelse={32} farge={FARGE.gra}>
                        de gamle gudene igjen
                    </Tekst>
                </Vis>
                {/* Det gamle Israel */}
                <Vis synlig={beat >= 5}>
                    <rect x={israel - 12} y={600} width={24} height={100} rx={6} fill={YAHWEH} />
                    <Tekst x={israel} y={575} storrelse={34} farge={YAHWEH}>
                        Det gamle Israel, ca. 1200 fvt.
                    </Tekst>
                    <path
                        d={`M ${a1} 850 L ${a1} 870 L ${israel} 870 L ${israel} 850`}
                        stroke={FARGE.rod}
                        strokeWidth={6}
                        fill="none"
                    />
                    <Tekst x={(a1 + israel) / 2 + 80} y={850} storrelse={32} farge={FARGE.rod}>
                        over hundre år, i et annet land
                    </Tekst>
                </Vis>
            </motion.g>

            {/* Freud */}
            <Vis synlig={freud}>
                <circle cx={300} cy={430} r={80} fill="#78716c" />
                <path d="M 220 600 Q 300 480 380 600 Z" fill="#57534e" />
                <path d="M 420 330 Q 540 300 580 360 Q 620 420 520 440 L 470 470 L 480 430 Q 400 410 420 330 Z" fill="#ffffff" />
                <Tekst x={505} y={390} storrelse={40}>
                    ?
                </Tekst>
            </Vis>
            <Vis synlig={beat === 3 || beat === 4}>
                <path
                    d="M 520 610 Q 900 460 1180 560"
                    stroke={FARGE.blekk}
                    strokeWidth={7}
                    strokeDasharray="4 16"
                    strokeLinecap="round"
                    fill="none"
                />
                <circle cx={1250} cy={560} r={70} fill="#a16207" />
                <Tekst x={1250} y={680} storrelse={34}>
                    Moses?
                </Tekst>
            </Vis>
            <Vis synlig={beat === 4}>
                <g transform="rotate(-12 880 470)">
                    <rect x={680} y={410} width={400} height={110} rx={14} fill="none" stroke={FARGE.rod} strokeWidth={10} />
                    <text x={880} y={492} textAnchor="middle" fontSize={68} fontWeight={900} fill={FARGE.rod}>
                        GJETTING
                    </text>
                </g>
            </Vis>
        </>
    );
}

const TRINN = [
    { x: 150, topp: 720, tekst: 'Mange guder' },
    { x: 600, topp: 560, tekst: 'Dyrke bare én' },
    { x: 1050, topp: 400, tekst: 'Én eneste Gud' },
];

function Trapp({ beat }: { beat: number }) {
    // Hvor flokken står: trinn 1 på beat 1, trinn 2 på beat 2, trinn 3 fra beat 3.
    const trinn = beat <= 1 ? 0 : beat === 2 ? 1 : 2;
    const mx = TRINN[trinn].x + 225;
    const my = TRINN[trinn].topp;
    const smaa = [-150, -100, 100, 150, -125, 125];
    return (
        <>
            {/* Havet de har krysset */}
            <Vis synlig={beat === 0}>
                {[0, 1, 2].map((i) => (
                    <path
                        key={i}
                        d={`M 0 ${700 + i * 60} Q 200 ${670 + i * 60} 400 ${700 + i * 60} T 800 ${700 + i * 60} T 1200 ${700 + i * 60} T 1600 ${700 + i * 60}`}
                        stroke="#3b82f6"
                        strokeWidth={14}
                        fill="none"
                        opacity={0.6}
                    />
                ))}
            </Vis>

            <Vis synlig={beat >= 1}>
                {TRINN.map((t, i) => {
                    const aktiv = i <= trinn;
                    return (
                        <g key={i}>
                            <motion.rect
                                x={t.x}
                                y={t.topp}
                                width={450}
                                height={900 - t.topp}
                                initial={false}
                                animate={{ fill: aktiv ? ['#d6c6a6', '#c9a273', '#b48a57'][i] : '#e7dcc7' }}
                                transition={{ duration: 0.8 }}
                            />
                            <Tekst x={t.x + 225} y={t.topp + 150} storrelse={38} synlig={aktiv || beat >= 4}>
                                {t.tekst}
                            </Tekst>
                        </g>
                    );
                })}
                {/* Flokken: Yahweh stor, de andre gudene små */}
                <motion.g
                    initial={false}
                    animate={{ x: mx - 375, y: my - 720 }}
                    transition={{ duration: 1.4 }}
                >
                    {smaa.map((dx, i) => (
                        <motion.circle
                            key={i}
                            cx={375 + dx}
                            cy={i < 4 ? 680 : 620}
                            r={32}
                            fill="#a8a29e"
                            initial={false}
                            animate={{ opacity: trinn === 0 ? 1 : trinn === 1 ? 0.35 : 0 }}
                            transition={{ duration: 0.8 }}
                        />
                    ))}
                    <circle cx={375} cy={610} r={78} fill={YAHWEH} stroke="#fff" strokeWidth={6} />
                    <text x={375} y={622} textAnchor="middle" fontSize={32} fontWeight={900} fill="#fff">
                        Yahweh
                    </text>
                </motion.g>
            </Vis>

            {/* Sikksakk-veien med tilbakeslag */}
            <Vis synlig={beat >= 4}>
                <motion.path
                    d="M 220 690 C 420 560 360 760 560 640 C 700 560 640 720 820 560 C 960 430 900 600 1080 470 C 1200 380 1180 500 1320 360"
                    stroke={FARGE.rod}
                    strokeWidth={9}
                    fill="none"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 3 }}
                />
            </Vis>
        </>
    );
}

export function MonoTrapp({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'tidslinje';
    const tekster = OVERSKRIFT[modus];
    return (
        <Flate bakgrunn="#f4ead8">
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {modus === 'tidslinje' ? <Tidslinje beat={beat} /> : <Trapp beat={beat} />}
            </svg>
            {modus === 'tidslinje' && (
                <>
                    <Kort synlig={beat === 2} venstre={420} topp={130} bredde={460} farge={FARGE.blaa}>
                        Psykoanalyse: pasienten snakker om det som ligger skjult i tankene
                    </Kort>
                    <Kort synlig={beat === 3} venstre={420} topp={110} bredde={460} farge={FARGE.blaa}>
                        Freud foreslo: Moses var en egyptisk adelsmann
                    </Kort>
                    <Kort synlig={beat === 4} venstre={40} topp={420} bredde={330} farge={FARGE.rod}>
                        Freud var ingen historiker
                    </Kort>
                </>
            )}
            {modus === 'trapp' && (
                <>
                    <Kort synlig={beat <= 1} venstre={180} topp={110} bredde={640} farge={YAHWEH} storrelse={30}>
                        {beat === 0 ? (
                            '«Herre, hvem er som du blant gudene?»'
                        ) : (
                            <span>
                                «Herre, hvem er som du blant{' '}
                                <span style={{ color: FARGE.rod, textDecoration: 'underline' }}>gudene</span>
                                ?»
                            </span>
                        )}
                    </Kort>
                    <Kort synlig={beat === 0} venstre={300} topp={220} bredde={400} farge={FARGE.gra} storrelse={20}>
                        Moses og folket synger etter å ha krysset havet
                    </Kort>
                    <Kort synlig={beat === 2} venstre={40} topp={110} bredde={480} farge={YAHWEH}>
                        Henoteisme: du tror andre guder finnes, men dyrker bare én
                    </Kort>
                    <Kort synlig={beat === 3} venstre={40} topp={110} bredde={480} farge={YAHWEH}>
                        Monoteisme: troen på én eneste Gud
                    </Kort>
                    <Kort synlig={beat >= 4} venstre={40} topp={110} bredde={480} farge={FARGE.rod}>
                        Kan ha tatt lang tid, med konflikter og tilbakeslag
                    </Kort>
                </>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
