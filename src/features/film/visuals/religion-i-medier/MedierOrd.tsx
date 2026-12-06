import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';
import { SvgKort, Tekst, Vis } from './Svg';

/**
 * Ord, spørsmål og symboler som brukes.
 *
 * «sporsmal»: en gammel bok med de store spørsmålene rundt seg. De samme spørsmålene på en
 * telefon i dag, og et filmkamera som låner fra boka.
 * «ord»: karma og nirvana i snakkebobler, hvor de kommer fra, og hva de betyr.
 * «respekt»: en genser med et hellig symbol: kult antrekk for én, alvor for en annen. Så en
 * filmskjerm med et skjevt bilde.
 */

type Modus = 'sporsmal' | 'ord' | 'respekt';

const B = 1600;
const H = 900;

const TEKST: Record<Modus, string[]> = {
    sporsmal: [
        'Fortellinger om de største spørsmålene',
        'De største spørsmålene',
        'Spørsmålene forsvinner ikke',
        'Filmskaperen låner',
    ],
    ord: [
        'To ord vi har lånt',
        'Fra hinduismen og buddhismen',
        'Karma',
        'Nirvana: paradis?',
        'Nirvana i buddhismen',
    ],
    respekt: [
        'Er det alltid greit?',
        'Bare fordi det ser kult ut?',
        'Samme plagg, ulik mening',
        'Et skjevt bilde',
        'Et spørsmål om respekt',
    ],
};

/* ------------------------------------ SPØRSMÅL ----------------------------------- */

const SPORSMAL = [
    { x: 330, y: 260, tekst: 'Hvorfor lever vi?' },
    { x: 800, y: 200, tekst: 'Hva er rett og galt?' },
    { x: 1270, y: 260, tekst: 'Hva skjer når vi dør?' },
];

function Bok({ x, y, lys }: { x: number; y: number; lys: boolean }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            {lys && <circle cx={0} cy={0} r={190} fill="#fde68a" opacity={0.5} />}
            <path
                d="M -180 -90 L 0 -70 L 180 -90 L 180 100 L 0 120 L -180 100 Z"
                fill={FARGE.opphav}
            />
            <path d="M -165 -80 L -8 -62 L -8 106 L -165 88 Z" fill="#fff7ed" />
            <path d="M 165 -80 L 8 -62 L 8 106 L 165 88 Z" fill="#fff7ed" />
            {[0, 1, 2, 3, 4].map((i) => (
                <g key={i}>
                    <line
                        x1={-140}
                        y1={-40 + i * 28}
                        x2={-30}
                        y2={-28 + i * 28}
                        stroke="#d6b98c"
                        strokeWidth={6}
                    />
                    <line
                        x1={30}
                        y1={-28 + i * 28}
                        x2={140}
                        y2={-40 + i * 28}
                        stroke="#d6b98c"
                        strokeWidth={6}
                    />
                </g>
            ))}
        </g>
    );
}

function Boble({
    x,
    y,
    tekst,
    farge,
    skala = 1,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    skala?: number;
}) {
    const b = tekst.length * 36 * 0.6 + 70;
    return (
        <g transform={`translate(${x} ${y}) scale(${skala}) translate(${-x} ${-y})`}>
            <rect
                x={x - b / 2}
                y={y - 42}
                width={b}
                height={84}
                rx={42}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <path
                d={`M ${x - 20} ${y + 40} L ${x} ${y + 72} L ${x + 18} ${y + 40} Z`}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <rect x={x - 24} y={y + 34} width={46} height={10} fill="#ffffff" />
            <text
                x={x}
                y={y + 13}
                textAnchor="middle"
                fontSize={36}
                fontWeight={900}
                fill={farge}
                fontFamily="Outfit, Inter, sans-serif"
            >
                {tekst}
            </text>
        </g>
    );
}

function Telefon({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-90} y={-160} width={180} height={320} rx={26} fill="#111827" />
            <rect x={-76} y={-140} width={152} height={280} rx={12} fill="#ede9fe" />
            {[0, 1, 2].map((i) => (
                <rect
                    key={i}
                    x={i % 2 === 0 ? -64 : -20}
                    y={-120 + i * 82}
                    width={84}
                    height={56}
                    rx={18}
                    fill={i % 2 === 0 ? '#ffffff' : FARGE.pop}
                />
            ))}
            {[0, 1, 2].map((i) => (
                <text
                    key={i}
                    x={i % 2 === 0 ? -22 : 22}
                    y={-80 + i * 82}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={900}
                    fill={i % 2 === 0 ? FARGE.pop : '#ffffff'}
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    ?
                </text>
            ))}
        </g>
    );
}

function Kamera({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-110} y={-60} width={180} height={120} rx={14} fill="#1f2937" />
            <path d="M 70 -30 L 140 -60 L 140 60 L 70 30 Z" fill="#374151" />
            <circle cx={-60} cy={-95} r={40} fill="#374151" />
            <circle cx={20} cy={-95} r={40} fill="#374151" />
            <rect x={-40} y={60} width={20} height={80} fill="#1f2937" />
        </g>
    );
}

function Sporsmal({ beat }: { beat: number }) {
    return (
        <g>
            <Bok x={800} y={560} lys={beat >= 0} />
            <Tekst x={800} y={730} str={34} farge={FARGE.opphav}>
                Religionenes fortellinger
            </Tekst>
            {SPORSMAL.map((s, i) => (
                <Vis key={s.tekst} na={beat >= 1} forsinkelse={beat === 1 ? i * 0.7 : 0}>
                    <line
                        x1={s.x}
                        y1={s.y + 60}
                        x2={800 + (s.x - 800) * 0.25}
                        y2={460}
                        stroke="#d6b98c"
                        strokeWidth={5}
                    />
                    <Boble x={s.x} y={s.y} tekst={s.tekst} farge={FARGE.opphav} />
                </Vis>
            ))}
            <Vis na={beat >= 2}>
                <Telefon x={1380} y={640} />
                <Tekst x={1380} y={850} str={32} farge={FARGE.pop}>
                    I dag
                </Tekst>
            </Vis>
            <Vis na={beat >= 3}>
                <Kamera x={230} y={600} />
                <motion.path
                    d="M 600 560 C 480 520, 420 560, 380 590"
                    fill="none"
                    stroke={FARGE.gull}
                    strokeWidth={12}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1 }}
                />
                <Tekst x={230} y={800} str={32} farge={FARGE.pop}>
                    Filmskaperen låner
                </Tekst>
            </Vis>
        </g>
    );
}

/* -------------------------------------- ORD -------------------------------------- */

function Ord({ beat }: { beat: number }) {
    const KX = 420;
    const NX = 1180;
    const karmaDempet = beat >= 3;
    return (
        <g>
            {/* Ordene i snakkebobler */}
            <motion.g animate={{ opacity: karmaDempet ? 0.3 : 1 }}>
                <Boble x={KX} y={260} tekst="karma" farge={FARGE.pop} skala={1.6} />
            </motion.g>
            <motion.g animate={{ opacity: beat === 2 ? 0.3 : 1 }}>
                <Boble x={NX} y={260} tekst="nirvana" farge={FARGE.pop} skala={1.6} />
            </motion.g>
            {/* Hvor de kommer fra: én klamme under begge */}
            <Vis na={beat === 1}>
                <path
                    d={`M ${KX} 385 L ${KX} 420 L ${NX} 420 L ${NX} 385`}
                    fill="none"
                    stroke={FARGE.opphav}
                    strokeWidth={6}
                />
                <line x1={800} y1={420} x2={800} y2={470} stroke={FARGE.opphav} strokeWidth={6} />
                <SvgKort
                    x={800}
                    y={535}
                    linjer={['Fra hinduismen og buddhismen']}
                    farge={FARGE.opphav}
                    str={40}
                />
                <Tekst x={800} y={700} str={34} farge="#475569">
                    I dag sier mange dem uten å tenke på religion
                </Tekst>
            </Vis>
            {/* Karma: det du gjør mot andre, kommer tilbake til deg */}
            <Vis na={beat === 2}>
                <g>
                    <circle cx={240} cy={560} r={56} fill={FARGE.pop} />
                    <Tekst x={240} y={665} str={32}>
                        Deg
                    </Tekst>
                    <circle cx={640} cy={560} r={56} fill="#94a3b8" />
                    <Tekst x={640} y={665} str={32}>
                        Andre
                    </Tekst>
                    <motion.path
                        d="M 300 520 C 400 440, 480 440, 580 520"
                        fill="none"
                        stroke={FARGE.pop}
                        strokeWidth={10}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9 }}
                    />
                    <Tekst x={440} y={430} str={30} farge={FARGE.pop}>
                        Karma: det du gjør mot andre
                    </Tekst>
                    <motion.path
                        d="M 580 610 C 480 700, 400 700, 300 610"
                        fill="none"
                        stroke={FARGE.opphav}
                        strokeWidth={10}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9, delay: 1 }}
                    />
                    <Tekst x={440} y={745} str={30} farge={FARGE.opphav}>
                        får følger for deg selv
                    </Tekst>
                    <SvgKort
                        x={1120}
                        y={600}
                        linjer={['i dette livet,', 'eller i et senere liv']}
                        farge={FARGE.opphav}
                        str={38}
                    />
                </g>
            </Vis>
            {/* Nirvana: ikke paradis */}
            <Vis na={beat >= 3}>
                <SvgKort
                    x={NX}
                    y={500}
                    linjer={['På norsk ofte: paradis']}
                    farge="#475569"
                    str={36}
                />
            </Vis>
            <Vis na={beat >= 4}>
                <g transform={`translate(${NX + 290} 500)`}>
                    <circle r={34} fill={FARGE.rod} />
                    <path
                        d="M -14 -14 L 14 14 M 14 -14 L -14 14"
                        stroke="#ffffff"
                        strokeWidth={8}
                        strokeLinecap="round"
                    />
                </g>
                <SvgKort
                    x={NX - 80}
                    y={700}
                    linjer={['Buddhismen: lidelsen', 'tar slutt for godt']}
                    farge={FARGE.buddhist}
                    str={40}
                />
            </Vis>
        </g>
    );
}

/* ------------------------------------ RESPEKT ------------------------------------ */

/** Tegnet om, som på klær og plakater (emoji-fonten har tegnet også der Devanagari mangler). */
function Tegn({ r }: { r: number }) {
    return (
        <g>
            <circle r={r} fill="#fff7ed" />
            <text
                y={r * 0.36}
                textAnchor="middle"
                fontSize={r * 1.15}
                fontFamily='"Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif'
            >
                {'\u{1F549}'}
            </text>
        </g>
    );
}

function Genser({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -70 -170 L -190 -120 L -230 60 L -160 70 L -140 -40 L -140 170 L 140 170 L 140 -40 L 160 70 L 230 60 L 190 -120 L 70 -170 Q 0 -110 -70 -170 Z"
                fill="#334155"
            />
            <g transform="translate(0 10)">
                <Tegn r={72} />
            </g>
        </g>
    );
}

function Respekt({ beat }: { beat: number }) {
    const skjerm = beat === 3;
    const sporsmal = beat >= 4;
    return (
        <g>
            {!skjerm && (
                <motion.g animate={{ opacity: sporsmal ? 0.15 : 1 }} transition={{ duration: 0.6 }}>
                    <Genser x={800} y={500} />
                    {!sporsmal && (
                        <Tekst x={800} y={720} str={34} farge="#334155">
                            Tegnet om på en genser
                        </Tekst>
                    )}
                </motion.g>
            )}
            <Vis na={beat === 1 || beat === 2}>
                <SvgKort
                    x={330}
                    y={420}
                    linjer={['Bare fordi det', 'ser kult ut?']}
                    farge={FARGE.pop}
                    str={40}
                />
            </Vis>
            <Vis na={beat === 2}>
                <SvgKort
                    x={330}
                    y={620}
                    linjer={['For artisten:', 'et antrekk']}
                    farge={FARGE.pop}
                    str={34}
                />
                <SvgKort
                    x={1270}
                    y={500}
                    linjer={['For andre:', 'dypt alvorlig']}
                    farge={FARGE.opphav}
                    str={40}
                />
            </Vis>
            <Vis na={skjerm}>
                <rect x={430} y={190} width={740} height={460} rx={24} fill="#0f172a" />
                <rect x={460} y={220} width={680} height={400} rx={12} fill="#1e3a8a" />
                {/* Et speil som strekker og vrir: bildet blir skjevt */}
                <g transform="translate(800 420) skewX(-28) scale(1.5 0.6)">
                    <Tegn r={110} />
                </g>
                <Tekst x={800} y={730} str={38} farge={FARGE.rod}>
                    En religion vist på en feil eller dum måte
                </Tekst>
            </Vis>
            <Vis na={sporsmal}>
                <SvgKort
                    x={800}
                    y={470}
                    linjer={['Hvordan vil de som tror,', 'kjenne seg igjen?']}
                    farge={FARGE.opphav}
                    str={50}
                />
            </Vis>
        </g>
    );
}

/* ------------------------------------- VISUAL ------------------------------------ */

export function MedierOrd({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'ord';
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: modus === 'sporsmal' ? '#fffbeb' : '#f8fafc' }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'sporsmal' && <Sporsmal beat={beat} />}
                {modus === 'ord' && <Ord beat={beat} />}
                {modus === 'respekt' && <Respekt beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
