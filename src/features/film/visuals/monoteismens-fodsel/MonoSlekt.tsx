import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Gudene som smeltet sammen, og arven fra naboene.
 * - `el`: El, den øverste guden hos kanaaneerne, med Asherah og de andre gudene. Ordet «el»
 *   i Elohim og Israel. Yahweh glir inn på Els plass, og streken til Asherah blir hans.
 * - `arv`: to guder som blir én (synkretisme), naboene som satte spor i Bibelen, tre
 *   flomfortellinger side om side, og ringen «i samtale med verden rundt».
 */

type Modus = 'el' | 'arv';

const OVERSKRIFT: Record<Modus, string[]> = {
    el: [
        'En annen gud: El',
        'El: den øverste guden hos kanaaneerne',
        'El skapte de andre gudene. Asherah var kona hans',
        'Ordet «el» betyr gud',
        'Mange forskere: Yahweh og El smeltet sammen',
        'Arvet Yahweh også Asherah?',
    ],
    arv: [
        'Synkretisme: guder tar over trekk fra hverandre',
        'Naboene satte spor i Bibelen',
        'Tre flomfortellinger som ligner',
        'Religion blir til i samtale med verden rundt',
    ],
};

const EL = '#92400e';
const YAHWEH = '#1d4ed8';

/** En gud som rund node med navn. */
function Node({
    x,
    y,
    r,
    farge,
    navn,
    krone = false,
}: {
    x: number;
    y: number;
    r: number;
    farge: string;
    navn: string;
    krone?: boolean;
}) {
    return (
        <g>
            <circle cx={x} cy={y} r={r} fill={farge} stroke="#fff" strokeWidth={8} />
            {krone && (
                <path
                    d={`M ${x - 60} ${y - r + 10} L ${x - 60} ${y - r - 50} L ${x - 30} ${y - r - 20} L ${x} ${y - r - 60} L ${x + 30} ${y - r - 20} L ${x + 60} ${y - r - 50} L ${x + 60} ${y - r + 10} Z`}
                    fill="#eab308"
                    stroke="#a16207"
                    strokeWidth={5}
                />
            )}
            <text
                x={x}
                y={y + r * 0.2}
                textAnchor="middle"
                fontSize={Math.min(64, (r * 1.6) / (navn.length * 0.62))}
                fontWeight={900}
                fill="#fff"
            >
                {navn}
            </text>
        </g>
    );
}

/** Et ord der «el» er uthevet. */
function Ord({ x, y, deler }: { x: number; y: number; deler: [string, boolean][] }) {
    return (
        <text x={x} y={y} textAnchor="middle" fontSize={84} fontWeight={900} fill={FARGE.blekk}>
            {deler.map(([t, uthevet], i) => (
                <tspan key={i} fill={uthevet ? EL : FARGE.blekk} textDecoration={uthevet ? 'underline' : undefined}>
                    {t}
                </tspan>
            ))}
        </text>
    );
}

const BARN: [number, number][] = [
    [600, 690],
    [680, 760],
    [770, 700],
    [860, 770],
    [950, 700],
    [720, 830],
    [900, 840],
    [1020, 790],
    [580, 790],
];

function El({ beat }: { beat: number }) {
    const tredemt = beat === 3;
    const yahwehInne = beat >= 4;
    return (
        <>
            <motion.g initial={false} animate={{ opacity: tredemt ? 0 : 1 }} transition={{ duration: 0.6 }}>
                {/* De andre gudene: en tett, utellbar flokk */}
                <Vis synlig={beat >= 2}>
                    {BARN.map(([x, y], i) => (
                        <line key={`l${i}`} x1={800} y1={420} x2={x} y2={y} stroke="#c2ad86" strokeWidth={4} />
                    ))}
                    {BARN.map(([x, y], i) => (
                        <circle key={i} cx={x} cy={y} r={30} fill="#d6b98c" stroke="#fff" strokeWidth={5} />
                    ))}
                    <Tekst x={1160} y={790} storrelse={34} farge={FARGE.gra} anker="start">
                        de andre gudene
                    </Tekst>
                </Vis>
                {/* Asherah og streken til El (senere Yahweh) */}
                <Vis synlig={beat >= 2}>
                    <motion.line
                        x1={910}
                        y1={330}
                        x2={1130}
                        y2={330}
                        strokeWidth={10}
                        initial={false}
                        animate={{ stroke: beat >= 5 ? YAHWEH : EL }}
                        strokeDasharray={beat >= 5 ? '6 14' : undefined}
                        strokeLinecap="round"
                    />
                    <Node x={1230} y={330} r={100} farge={FARGE.asherah} navn="Asherah" />
                    <Tekst x={1020} y={300} storrelse={30} synlig={beat === 2}>
                        kona hans
                    </Tekst>
                    <Tekst x={1020} y={300} storrelse={44} farge={YAHWEH} synlig={beat >= 5}>
                        ?
                    </Tekst>
                </Vis>
                {/* El */}
                <motion.g
                    initial={false}
                    animate={{ opacity: yahwehInne ? 0.0 : 1 }}
                    transition={{ duration: 1.4, delay: yahwehInne ? 1 : 0 }}
                >
                    <Node x={800} y={330} r={110} farge={EL} navn="El" krone={beat >= 1} />
                </motion.g>
                {/* Yahweh glir inn og tar Els plass */}
                {yahwehInne && (
                    <motion.g
                        initial={{ x: -520, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 1.6 }}
                    >
                        <Node x={800} y={330} r={110} farge={YAHWEH} navn="Yahweh" krone />
                    </motion.g>
                )}
                <Tekst x={800} y={500} storrelse={32} farge={FARGE.gra} synlig={beat >= 1 && beat <= 2}>
                    kanaaneernes øverste gud
                </Tekst>
            </motion.g>

            {/* Ordet «el» */}
            <Vis synlig={tredemt}>
                <rect x={300} y={230} width={1000} height={560} rx={36} fill="#ffffff" opacity={0.96} />
                <Ord x={800} y={360} deler={[['El', true], [' = gud', false]]} />
                <Ord x={800} y={500} deler={[['El', true], ['ohim', false]]} />
                <Tekst x={800} y={550} storrelse={30} farge={FARGE.gra} synlig>
                    et navn på Gud i Bibelen
                </Tekst>
                <Ord x={800} y={710} deler={[['Isra', false], ['el', true]]} />
            </Vis>
        </>
    );
}

/** En liten båt på et fjell, for flomfortellingene. */
function Bat({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            <path d={`M ${x - 130} ${y + 70} L ${x} ${y - 30} L ${x + 130} ${y + 70} Z`} fill="#a8a29e" />
            <path d={`M ${x - 80} ${y - 40} L ${x + 80} ${y - 40} L ${x + 60} ${y} L ${x - 60} ${y} Z`} fill={farge} />
            <rect x={x - 40} y={y - 80} width={80} height={40} rx={6} fill={farge} opacity={0.8} />
        </g>
    );
}

function Arv({ beat }: { beat: number }) {
    const kilder: { x: number; y: number; tekst: string; farge: string }[] = [
        { x: 330, y: 260, tekst: 'Babylonske fortellinger', farge: '#b45309' },
        { x: 330, y: 680, tekst: 'Egyptiske ideer', farge: '#ca8a04' },
        { x: 1270, y: 260, tekst: 'Kanaaneisk religion', farge: EL },
        { x: 1270, y: 680, tekst: 'Senere: gresk filosofi', farge: FARGE.blaa },
    ];
    return (
        <>
            {/* Beat 0: to guder blir én */}
            <Vis synlig={beat === 0}>
                <motion.g initial={{ x: -260 }} animate={{ x: -70 }} transition={{ duration: 1.8 }}>
                    <circle cx={800} cy={480} r={130} fill={EL} opacity={0.85} />
                    <Tekst x={760} y={660} storrelse={36} farge={EL}>
                        navn
                    </Tekst>
                </motion.g>
                <motion.g initial={{ x: 260 }} animate={{ x: 70 }} transition={{ duration: 1.8 }}>
                    <circle cx={800} cy={480} r={130} fill={YAHWEH} opacity={0.75} />
                    <Tekst x={840} y={660} storrelse={36} farge={YAHWEH}>
                        egenskaper
                    </Tekst>
                </motion.g>
            </Vis>

            {/* Beat 1: kildene strømmer inn i boka */}
            <Vis synlig={beat === 1}>
                {kilder.map((k, i) => (
                    <motion.line
                        key={`p${i}`}
                        x1={k.x}
                        y1={k.y}
                        x2={800 + (k.x < 800 ? -110 : 110)}
                        y2={480 + (k.y < 480 ? -70 : 70)}
                        stroke={k.farge}
                        strokeWidth={10}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1, delay: 0.3 + i * 0.4 }}
                    />
                ))}
                <rect x={680} y={380} width={240} height={200} rx={14} fill="#7c2d12" />
                <rect x={696} y={394} width={208} height={172} rx={8} fill="#fef3c7" />
                <Tekst x={800} y={495} storrelse={40} farge="#7c2d12">
                    Bibelen
                </Tekst>
                {kilder.map((k, i) => (
                    <g key={i}>
                        <Tekst x={k.x} y={k.y + (k.y < 480 ? -20 : 60)} storrelse={38} farge={k.farge}>
                            {k.tekst}
                        </Tekst>
                    </g>
                ))}
            </Vis>

            {/* Beat 2: tre flomfortellinger, streker uten piler */}
            <Vis synlig={beat === 2}>
                <line x1={330} y1={560} x2={1270} y2={560} stroke="#94a3b8" strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" />
                <Bat x={330} y={520} farge="#b45309" />
                <Bat x={800} y={520} farge={EL} />
                <Bat x={1270} y={520} farge={FARGE.blaa} />
                <Tekst x={330} y={700} storrelse={38}>
                    Mesopotamia
                </Tekst>
                <Tekst x={800} y={700} storrelse={38}>
                    Noah, Bibelen
                </Tekst>
                <Tekst x={1270} y={700} storrelse={38}>
                    Hellas
                </Tekst>
                <rect x={0} y={760} width={B} height={140} fill="#93c5fd" opacity={0.7} />
            </Vis>

            {/* Beat 3: ringen */}
            <Vis synlig={beat === 3}>
                <motion.circle
                    cx={800}
                    cy={500}
                    r={260}
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth={8}
                    strokeDasharray="10 16"
                    initial={{ rotate: 0 }}
                    animate={{ rotate: 40 }}
                    style={{ transformOrigin: '800px 500px' }}
                    transition={{ duration: 6, ease: 'easeOut' }}
                />
                {[
                    { x: 800, y: 240, t: 'Religion', f: EL },
                    { x: 575, y: 630, t: 'Språk', f: FARGE.gronn },
                    { x: 1025, y: 630, t: 'Musikk', f: FARGE.lilla },
                ].map((n) => (
                    <g key={n.t}>
                        <circle cx={n.x} cy={n.y} r={95} fill={n.f} stroke="#fff" strokeWidth={8} />
                        <text x={n.x} y={n.y + 14} textAnchor="middle" fontSize={38} fontWeight={900} fill="#fff">
                            {n.t}
                        </text>
                    </g>
                ))}
            </Vis>
        </>
    );
}

export function MonoSlekt({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'el';
    const tekster = OVERSKRIFT[modus];
    return (
        <Flate bakgrunn="#f4ead8">
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {modus === 'el' ? <El beat={beat} /> : <Arv beat={beat} />}
            </svg>
            {modus === 'el' && (
                <>
                    <Kort synlig={beat === 1} venstre={40} topp={130} bredde={300} farge={EL}>
                        Kanaaneerne bodde her før og samtidig med israelittene
                    </Kort>
                    <Kort synlig={beat === 4} venstre={40} topp={400} bredde={320} farge={YAHWEH}>
                        Mange forskere: Yahweh overtar rollen som den høyeste guden
                    </Kort>
                    <Kort synlig={beat >= 5} venstre={40} topp={130} bredde={330} farge={FARGE.asherah}>
                        Kanskje: derfor står hun ved hans side på krukker og i graver
                    </Kort>
                </>
            )}
            {modus === 'arv' && (
                <>
                    <Kort synlig={beat === 0} venstre={250} topp={460} bredde={500} farge={FARGE.blekk}>
                        Vanlig i det gamle Midtøsten
                    </Kort>
                    <Kort synlig={beat === 2} venstre={250} topp={110} bredde={500} farge={FARGE.blekk}>
                        Ikke bare kopiert: de påvirket hverandre
                    </Kort>
                    <Kort synlig={beat === 3} venstre={720} topp={200} bredde={260} farge={FARGE.blekk}>
                        Ikke juks: som språk og musikk blir religion til i samtale med andre
                    </Kort>
                </>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
