import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from './felles';

/**
 * Snitt og tegninger i 2D (flate 1600x900).
 * «trykk»: et steinhvelv på to murer, presset ned og utover, og den romanske løsningen.
 * «buer»: rundbuen mot spissbuen, og spissbuer i ulik bredde, men like høye.
 * «ribber»: ett fag av et ribbehvelv, der vekten samles i fire punkter.
 * «vindu»: et stort vindu av farget glass, folk som ser opp, og lyset som faller inn.
 */

type Modus = 'trykk' | 'buer' | 'ribber' | 'vindu';

const STEIN = '#c9b79a';
const STEIN_MORK = '#8a7558';
const ROD = '#dc2626';
const GRA = '#475569';
const BAKKE = 780;

const OVERSKRIFT: Record<Modus, string[]> = {
    trykk: [
        'Et hvelv: et buet tak av stein',
        'Hvelvet presser ned og utover',
        'Romansk løsning: tykke, lave murer',
        'Lite plass til vinduer',
    ],
    buer: [
        'Grep 1: spissbuen',
        'Rundbuen dytter mye av vekten utover',
        'Spissbuen: to buer som møtes i en spiss',
        'Murene skyves mindre til siden',
        'Ulik bredde, samme høyde',
    ],
    ribber: [
        'Grep 2: ribbehvelvet',
        'Et skjelett av tynne steinribber',
        'Lettere stein mellom ribbene',
        'Vekten samles i noen få punkter',
        'Støtte bare der ribbene ender',
    ],
    vindu: [
        'Lyset hadde en mening',
        'Historier fra Bibelen i glass',
        'De fleste kunne ikke lese',
        'Lyset skulle løfte tankene',
        'En preken i stein og glass',
    ],
};

export function KatedralSnitt({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'trykk';
    const linjer = OVERSKRIFT[modus];
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: modus === 'vindu' ? '#3b342d' : '#eef2f6' }}
        >
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'trykk' && <Trykk beat={beat} />}
                {modus === 'buer' && <Buer beat={beat} />}
                {modus === 'ribber' && <Ribber beat={beat} playing={playing} />}
                {modus === 'vindu' && <Vindu beat={beat} />}
            </svg>
            <Overskrift
                tekst={linjer[Math.min(beat, linjer.length - 1)]}
                mork={modus === 'vindu'}
            />
        </div>
    );
}

/* ------------------------------------------------------------------ felles */

function Pil({
    x1,
    y1,
    x2,
    y2,
    farge,
    bredde = 12,
}: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    farge: string;
    bredde?: number;
}) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const s = bredde * 2.4;
    const hx = x2 - Math.cos(a) * s;
    const hy = y2 - Math.sin(a) * s;
    const p1 = [hx + Math.cos(a + Math.PI / 2) * s * 0.7, hy + Math.sin(a + Math.PI / 2) * s * 0.7];
    const p2 = [hx + Math.cos(a - Math.PI / 2) * s * 0.7, hy + Math.sin(a - Math.PI / 2) * s * 0.7];
    return (
        <g>
            <line
                x1={x1}
                y1={y1}
                x2={hx}
                y2={hy}
                stroke={farge}
                strokeWidth={bredde}
                strokeLinecap="round"
            />
            <path d={`M ${x2} ${y2} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} Z`} fill={farge} />
        </g>
    );
}

function Tekst({
    x,
    y,
    tekst,
    farge = '#0f172a',
    str = 40,
    anker = 'middle',
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    str?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={8}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

/** Bue fra (x0, y) til (x1, y) med høyde h. h = halve spennet gir en rundbue. */
function bue(x0: number, x1: number, y: number, h: number) {
    const b = x1 - x0;
    if (Math.abs(h - b / 2) < 0.5) return `M ${x0} ${y} A ${b / 2} ${b / 2} 0 0 1 ${x1} ${y}`;
    const r = (b * b) / 4 / b + (h * h) / b;
    const xm = (x0 + x1) / 2;
    return `M ${x0} ${y} A ${r} ${r} 0 0 1 ${xm} ${y - h} A ${r} ${r} 0 0 1 ${x1} ${y}`;
}

function Fade({
    vis,
    children,
    forsinkelse = 0,
}: {
    vis: boolean;
    children: ReactNode;
    forsinkelse?: number;
}) {
    return (
        <AnimatePresence>
            {vis && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, delay: forsinkelse }}
                >
                    {children}
                </motion.g>
            )}
        </AnimatePresence>
    );
}

/* ------------------------------------------------------------------ trykk */

function Trykk({ beat }: { beat: number }) {
    const tykk = beat >= 2;
    const lene = beat === 1 ? 26 : 0;
    // Murene: tynne og høye, eller tykke og lave.
    const topp = tykk ? 560 : 420;
    const vI = tykk ? 400 : 500;
    const vY = 580;
    const hI = 1020;
    const hY = tykk ? 1200 : 1100;
    const cx = 800;
    const ro = 280;
    const ri = 220;
    const vegg = (x0: number, x1: number, dx: number) =>
        `M ${x0} ${BAKKE} L ${x1} ${BAKKE} L ${x1 + dx} ${topp} L ${x0 + dx} ${topp} Z`;
    const hvelv = `M ${cx - ro} ${topp} A ${ro} ${ro} 0 0 1 ${cx + ro} ${topp} L ${cx + ri} ${topp} A ${ri} ${ri} 0 0 0 ${cx - ri} ${topp} Z`;
    const rom = `M ${cx - ri} ${BAKKE} L ${cx - ri} ${topp} A ${ri} ${ri} 0 0 1 ${cx + ri} ${topp} L ${cx + ri} ${BAKKE} Z`;
    return (
        <g>
            <rect x={0} y={BAKKE} width={1600} height={120} fill="#a3a38a" />
            <motion.path
                initial={false}
                animate={{ d: rom, fill: beat >= 3 ? '#2b2620' : '#f8fafc' }}
                transition={{ duration: 1 }}
            />
            <motion.path
                initial={false}
                animate={{ d: vegg(vI, vY, -lene) }}
                transition={{ duration: 1 }}
                fill={STEIN}
                stroke={STEIN_MORK}
                strokeWidth={4}
            />
            <motion.path
                initial={false}
                animate={{ d: vegg(hI, hY, lene) }}
                transition={{ duration: 1 }}
                fill={STEIN}
                stroke={STEIN_MORK}
                strokeWidth={4}
            />
            <motion.g
                initial={{ y: -260, opacity: 0 }}
                animate={{ y: beat === 1 ? 14 : 0, opacity: 1 }}
                transition={{ duration: 1.1, ease: 'easeIn' }}
            >
                <motion.path
                    initial={false}
                    animate={{ d: hvelv }}
                    transition={{ duration: 1 }}
                    fill="#b8a586"
                    stroke={STEIN_MORK}
                    strokeWidth={4}
                />
            </motion.g>
            {/* Steinfuger i hvelvet */}
            {Array.from({ length: 9 }, (_, i) => {
                const a = Math.PI - ((i + 1) / 10) * Math.PI;
                return (
                    <motion.line
                        key={i}
                        initial={false}
                        animate={{
                            x1: cx + Math.cos(a) * ri,
                            y1: topp - Math.sin(a) * ri + (beat === 1 ? 14 : 0),
                            x2: cx + Math.cos(a) * ro,
                            y2: topp - Math.sin(a) * ro + (beat === 1 ? 14 : 0),
                        }}
                        transition={{ duration: 1 }}
                        stroke={STEIN_MORK}
                        strokeWidth={3}
                    />
                );
            })}

            <Fade vis={beat === 0} forsinkelse={1}>
                <Pil
                    x1={cx + 380}
                    y1={topp - 250}
                    x2={cx + 250}
                    y2={topp - 180}
                    farge={GRA}
                    bredde={12}
                />
                <Tekst
                    x={cx + 400}
                    y={topp - 250}
                    tekst="tung stein"
                    anker="start"
                    farge={GRA}
                    str={44}
                />
            </Fade>
            <Fade vis={beat === 1} forsinkelse={0.6}>
                <Pil x1={cx - 250} y1={topp - 40} x2={cx - 250} y2={topp + 90} farge={GRA} />
                <Pil x1={cx + 250} y1={topp - 40} x2={cx + 250} y2={topp + 90} farge={GRA} />
                <Pil
                    x1={vI - 10}
                    y1={topp + 30}
                    x2={vI - 190}
                    y2={topp + 30}
                    farge={ROD}
                    bredde={16}
                />
                <Pil
                    x1={hY + 10}
                    y1={topp + 30}
                    x2={hY + 190}
                    y2={topp + 30}
                    farge={ROD}
                    bredde={16}
                />
                <Tekst x={vI - 100} y={topp - 10} tekst="utover" farge={ROD} />
                <Tekst x={hY + 100} y={topp - 10} tekst="utover" farge={ROD} />
                <Tekst x={cx - 230} y={topp + 70} tekst="ned" farge={GRA} anker="start" str={44} />
            </Fade>
            <Fade vis={beat === 2} forsinkelse={0.8}>
                <Pil
                    x1={vY - 20}
                    y1={topp + 40}
                    x2={vY - 110}
                    y2={topp + 40}
                    farge={ROD}
                    bredde={10}
                />
                <Pil
                    x1={hI + 20}
                    y1={topp + 40}
                    x2={hI + 110}
                    y2={topp + 40}
                    farge={ROD}
                    bredde={10}
                />
            </Fade>
            <Fade vis={beat >= 2} forsinkelse={0.8}>
                <Tekst x={(vI + vY) / 2} y={BAKKE + 70} tekst="tykk mur" farge="#78350f" />
                <Tekst x={(hI + hY) / 2} y={BAKKE + 70} tekst="tykk mur" farge="#78350f" />
            </Fade>
            <Fade vis={beat >= 3} forsinkelse={0.6}>
                {[490, 1110].map((x) => (
                    <path
                        key={x}
                        d={`M ${x - 12} 700 L ${x + 12} 700 L ${x + 12} 650 A 12 12 0 0 0 ${x - 12} 650 Z`}
                        fill="#fde68a"
                        stroke={STEIN_MORK}
                        strokeWidth={3}
                    />
                ))}
                <text
                    x={cx}
                    y={700}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={800}
                    fill="#fde68a"
                >
                    mørkt inne
                </text>
                <text
                    x={490}
                    y={625}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={800}
                    fill="#78350f"
                    stroke="#ffffff"
                    strokeWidth={8}
                    paintOrder="stroke"
                >
                    lite vindu
                </text>
            </Fade>
        </g>
    );
}

/* ------------------------------------------------------------------ buer */

function Bueport({
    x0,
    x1,
    h,
    farge,
    lene = 0,
}: {
    x0: number;
    x1: number;
    h: number;
    farge: string;
    lene?: number;
}) {
    const y = 470;
    const pil = 34;
    return (
        <g>
            <motion.path
                initial={false}
                animate={{
                    d: `M ${x0 - pil} ${BAKKE} L ${x0} ${BAKKE} L ${x0 - lene} ${y} L ${x0 - pil - lene} ${y} Z`,
                }}
                fill={STEIN}
                stroke={STEIN_MORK}
                strokeWidth={4}
            />
            <motion.path
                initial={false}
                animate={{
                    d: `M ${x1} ${BAKKE} L ${x1 + pil} ${BAKKE} L ${x1 + pil + lene} ${y} L ${x1 + lene} ${y} Z`,
                }}
                fill={STEIN}
                stroke={STEIN_MORK}
                strokeWidth={4}
            />
            <motion.path
                initial={false}
                animate={{ d: bue(x0 - pil / 2 - lene, x1 + pil / 2 + lene, y, h) }}
                fill="none"
                stroke={farge}
                strokeWidth={34}
            />
        </g>
    );
}

function Buer({ beat }: { beat: number }) {
    const y = 470;
    const delt = beat >= 1 && beat <= 3;
    const trinn4 = beat >= 4;
    return (
        <g>
            <rect x={0} y={BAKKE} width={1600} height={120} fill="#a3a38a" />
            {/* Rundbuen til venstre */}
            <Fade vis={delt}>
                <Bueport
                    x0={260}
                    x1={640}
                    h={190 + 17}
                    farge="#b8a586"
                    lene={beat === 3 ? 18 : 0}
                />
                <Tekst x={450} y={BAKKE + 70} tekst="Rundbue" farge="#78350f" />
                {beat >= 1 && (
                    <>
                        <Pil x1={226} y1={y + 20} x2={90} y2={y + 70} farge={ROD} bredde={16} />
                        <Pil x1={674} y1={y + 20} x2={790} y2={y + 70} farge={ROD} bredde={16} />
                    </>
                )}
                {beat === 3 && <Tekst x={450} y={y + 170} tekst="skjøvet hardere" farge={ROD} />}
            </Fade>

            {/* Spissbuen: midt i beat 0, til høyre i beat 1-3 */}
            <AnimatePresence>
                {!trinn4 && (
                    <motion.g
                        key="spiss"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, x: delt ? 300 : 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1 }}
                    >
                        <Bueport x0={610} x1={990} h={340} farge="#d6c49f" />
                        <Tekst x={800} y={BAKKE + 70} tekst="Spissbue" farge="#78350f" />
                        {beat === 2 && (
                            <g>
                                <path
                                    d={bue(593, 1007, y, 340)}
                                    fill="none"
                                    stroke="#1d4ed8"
                                    strokeWidth={6}
                                    strokeDasharray="14 10"
                                />
                                <circle cx={593} cy={y} r={10} fill="#1d4ed8" />
                                <circle cx={1007} cy={y} r={10} fill="#1d4ed8" />
                                <Tekst
                                    x={700}
                                    y={y - 230}
                                    tekst="bue 1"
                                    farge="#1d4ed8"
                                    str={44}
                                    anker="end"
                                />
                                <Tekst
                                    x={900}
                                    y={y - 230}
                                    tekst="bue 2"
                                    farge="#1d4ed8"
                                    str={44}
                                    anker="start"
                                />
                            </g>
                        )}
                        {beat >= 2 && (
                            <>
                                <Pil
                                    x1={576}
                                    y1={y + 10}
                                    x2={540}
                                    y2={y + 150}
                                    farge={GRA}
                                    bredde={16}
                                />
                                <Pil
                                    x1={1024}
                                    y1={y + 10}
                                    x2={1060}
                                    y2={y + 150}
                                    farge={GRA}
                                    bredde={16}
                                />
                            </>
                        )}
                        {beat === 3 && (
                            <Tekst x={800} y={y + 170} tekst="mindre skjøvet" farge={GRA} />
                        )}
                    </motion.g>
                )}
            </AnimatePresence>

            {/* Ulik bredde, samme høyde */}
            <Fade vis={trinn4} forsinkelse={0.4}>
                <line
                    x1={120}
                    x2={1480}
                    y1={y - 300}
                    y2={y - 300}
                    stroke="#1d4ed8"
                    strokeWidth={5}
                    strokeDasharray="16 12"
                />
                <Tekst x={1480} y={y - 320} tekst="like høye" farge="#1d4ed8" anker="end" />
                <Bueport x0={220} x1={420} h={300} farge="#d6c49f" />
                <Bueport x0={590} x1={890} h={300} farge="#d6c49f" />
                <Bueport x0={1060} x1={1440} h={300} farge="#d6c49f" />
                <Tekst x={320} y={BAKKE + 70} tekst="smal" farge="#78350f" />
                <Tekst x={740} y={BAKKE + 70} tekst="middels" farge="#78350f" />
                <Tekst x={1250} y={BAKKE + 70} tekst="bred" farge="#78350f" />
            </Fade>
        </g>
    );
}

/* ------------------------------------------------------------------ ribber */

// Ett fag sett skrått ovenfra og fra siden: fire søyler og hvelvet over.
const FOT = { a: [380, 800], b: [1220, 800], c: [1040, 600], d: [560, 600] } as const;
const SOYLE = 300;
const TOPP = {
    a: [380, 800 - SOYLE],
    b: [1220, 800 - SOYLE],
    c: [1040, 600 - SOYLE],
    d: [560, 600 - SOYLE],
} as const;
const MIDT = [800, 230];

function kurve(p: readonly number[], q: readonly number[], loft = 90) {
    const mx = (p[0] + q[0]) / 2;
    const my = Math.min(p[1], q[1]) - loft;
    return `M ${p[0]} ${p[1]} Q ${mx} ${my} ${q[0]} ${q[1]}`;
}

function Ribber({ beat, playing }: { beat: number; playing: boolean }) {
    const hjorner = [TOPP.a, TOPP.b, TOPP.c, TOPP.d];
    const diag = hjorner.map((p) => kurve(p, MIDT, 40));
    const kant = [
        kurve(TOPP.a, TOPP.b, 140),
        kurve(TOPP.b, TOPP.c, 80),
        kurve(TOPP.c, TOPP.d, 120),
        kurve(TOPP.d, TOPP.a, 80),
    ];
    // Feltene mellom ribbene: trekanter fra to hjørner til midten.
    const felt = [
        [TOPP.a, TOPP.b],
        [TOPP.b, TOPP.c],
        [TOPP.c, TOPP.d],
        [TOPP.d, TOPP.a],
    ].map(([p, q]) => `M ${p[0]} ${p[1]} L ${q[0]} ${q[1]} L ${MIDT[0]} ${MIDT[1]} Z`);
    const feltFarge = ['#efe3c8', '#e6d7b6', '#f3e9d2', '#e9dcbe'];
    return (
        <g>
            {/* Gulvet */}
            <path
                d={`M ${FOT.a.join(' ')} L ${FOT.b.join(' ')} L ${FOT.c.join(' ')} L ${FOT.d.join(' ')} Z`}
                fill="#d2c2a6"
                stroke="#a8977a"
                strokeWidth={3}
            />

            {/* Murene mellom søylene (bare i siste beat, stiplet) */}
            <Fade vis={beat >= 4}>
                {[
                    [FOT.a, FOT.b, TOPP.b, TOPP.a],
                    [FOT.b, FOT.c, TOPP.c, TOPP.b],
                    [FOT.d, FOT.a, TOPP.a, TOPP.d],
                ].map((p, i) => (
                    <path
                        key={i}
                        d={`M ${p.map((q) => q.join(' ')).join(' L ')} Z`}
                        fill="#94a3b8"
                        fillOpacity={0.12}
                        stroke="#64748b"
                        strokeWidth={4}
                        strokeDasharray="14 10"
                    />
                ))}
            </Fade>

            {/* Søylene */}
            {(['d', 'c', 'a', 'b'] as const).map((k) => (
                <motion.line
                    key={k}
                    x1={FOT[k][0]}
                    y1={FOT[k][1]}
                    x2={TOPP[k][0]}
                    y2={TOPP[k][1]}
                    initial={false}
                    animate={{ stroke: beat >= 4 ? '#b45309' : '#a8977a' }}
                    strokeWidth={beat >= 4 ? 34 : 26}
                    strokeLinecap="round"
                />
            ))}

            {/* Feltene med lettere stein */}
            <Fade vis={beat >= 2} forsinkelse={0.3}>
                {felt.map((d, i) => (
                    <path key={i} d={d} fill={feltFarge[i]} fillOpacity={0.9} />
                ))}
            </Fade>

            {/* Ribbene */}
            {beat >= 1 &&
                [...kant, ...diag].map((d, i) => (
                    <motion.path
                        key={i}
                        d={d}
                        fill="none"
                        stroke="#7c5f3c"
                        strokeWidth={14}
                        strokeLinecap="round"
                        initial={{ pathLength: beat === 1 ? 0 : 1 }}
                        animate={{ pathLength: 1 }}
                        transition={{
                            duration: playing ? 1.4 : 0,
                            delay: playing && beat === 1 ? 0.3 + i * 0.15 : 0,
                        }}
                    />
                ))}
            {beat >= 1 && <circle cx={MIDT[0]} cy={MIDT[1]} r={18} fill="#7c5f3c" />}

            {/* Vekten: piler langs ribbene ned til hjørnene, og videre ned søylene */}
            <Fade vis={beat >= 3} forsinkelse={0.4}>
                {hjorner.map((p, i) => {
                    const x1 = MIDT[0] + (p[0] - MIDT[0]) * 0.25;
                    const y1 = MIDT[1] + (p[1] - MIDT[1]) * 0.25;
                    const x2 = MIDT[0] + (p[0] - MIDT[0]) * 0.8;
                    const y2 = MIDT[1] + (p[1] - MIDT[1]) * 0.8;
                    return <Pil key={i} x1={x1} y1={y1} x2={x2} y2={y2} farge={ROD} bredde={10} />;
                })}
                {hjorner.map((p, i) => (
                    <circle key={`p${i}`} cx={p[0]} cy={p[1]} r={22} fill={ROD} />
                ))}
            </Fade>

            {/* Merkelapper */}
            <Fade vis={beat === 0}>
                <Tekst x={800} y={870} tekst="En bit av taket, mellom fire søyler" farge={GRA} />
            </Fade>
            <Fade vis={beat === 1 || beat === 2}>
                <Tekst x={1250} y={305} tekst="ribbe" farge="#7c5f3c" anker="start" str={50} />
                <line x1={1240} y1={290} x2={1060} y2={260} stroke="#7c5f3c" strokeWidth={4} />
            </Fade>
            <Fade vis={beat === 2} forsinkelse={0.6}>
                <Tekst x={800} y={870} tekst="feltene: lettere stein" farge="#78350f" />
            </Fade>
            <Fade vis={beat === 3} forsinkelse={0.8}>
                <Tekst x={800} y={870} tekst="noen få punkter bærer taket" farge={ROD} />
            </Fade>
            <Fade vis={beat >= 4} forsinkelse={0.6}>
                <Tekst x={150} y={560} tekst="støtte her" farge="#b45309" anker="start" />
                <Tekst x={800} y={870} tekst="støtte her, ikke langs hele muren" farge={GRA} />
            </Fade>
        </g>
    );
}

/* ------------------------------------------------------------------ vindu */

const V = { x0: 560, x1: 1040, bunn: 860, topp: 150 };
const GLASS = [
    '#b91c1c',
    '#1d4ed8',
    '#eab308',
    '#1e40af',
    '#dc2626',
    '#15803d',
    '#7e22ce',
    '#f59e0b',
];

function vinduForm() {
    const b = V.x1 - V.x0;
    const h = b * 0.95;
    const xm = (V.x0 + V.x1) / 2;
    return `M ${V.x0} ${V.bunn} L ${V.x0} ${V.topp + h} Q ${V.x0} ${V.topp + h * 0.25} ${xm} ${V.topp} Q ${V.x1} ${V.topp + h * 0.25} ${V.x1} ${V.topp + h} L ${V.x1} ${V.bunn} Z`;
}

function Vindu({ beat }: { beat: number }) {
    const form = vinduForm();
    const fylt = beat >= 1;
    const ruter: { x: number; y: number; f: string }[] = [];
    const r = 60;
    for (let y = V.topp; y < V.bunn; y += r) {
        for (let x = V.x0; x < V.x1; x += r) {
            const i = Math.round((x - V.x0) / r);
            const j = Math.round((y - V.topp) / r);
            ruter.push({ x, y, f: GLASS[(i * 3 + j * 5 + ((i * j) % 3)) % GLASS.length] });
        }
    }
    const medaljong = [
        { cy: 360, tegning: 'folk' },
        { cy: 540, tegning: 'baat' },
        { cy: 720, tegning: 'stjerne' },
    ];
    return (
        <g>
            <defs>
                <clipPath id="katedral-vindu">
                    <path d={form} />
                </clipPath>
                <linearGradient id="katedral-lys" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff7d6" stopOpacity={0.9} />
                    <stop offset="1" stopColor="#fde68a" stopOpacity={0.6} />
                </linearGradient>
            </defs>
            {/* Steinveggen */}
            <rect x={0} y={0} width={1600} height={900} fill="#6b5f52" />
            {Array.from({ length: 12 }, (_, j) => (
                <line
                    key={j}
                    x1={0}
                    x2={1600}
                    y1={j * 80}
                    y2={j * 80}
                    stroke="#5a4f44"
                    strokeWidth={3}
                />
            ))}
            <path d={form} fill="url(#katedral-lys)" stroke="#3b342d" strokeWidth={26} />

            {/* Fargede ruter */}
            <g clipPath="url(#katedral-vindu)">
                {ruter.map((q, i) => (
                    <motion.rect
                        key={i}
                        x={q.x}
                        y={q.y}
                        width={r}
                        height={r}
                        fill={q.f}
                        stroke="#1f1a17"
                        strokeWidth={4}
                        initial={false}
                        animate={{ opacity: fylt ? 1 : 0 }}
                        transition={{ duration: 0.5, delay: fylt ? (i % 17) * 0.06 : 0 }}
                    />
                ))}
                {/* Bildene: enkle figurer i runde felt */}
                {fylt &&
                    medaljong.map((m, i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.2 + i * 0.4 }}
                        >
                            <circle
                                cx={800}
                                cy={m.cy}
                                r={78}
                                fill="#fef3c7"
                                stroke="#1f1a17"
                                strokeWidth={8}
                            />
                            {m.tegning === 'folk' && (
                                <g
                                    stroke="#1f1a17"
                                    strokeWidth={7}
                                    strokeLinecap="round"
                                    fill="none"
                                >
                                    {[-30, 30].map((dx) => (
                                        <g key={dx}>
                                            <circle
                                                cx={800 + dx}
                                                cy={m.cy - 30}
                                                r={13}
                                                fill="#1f1a17"
                                            />
                                            <line
                                                x1={800 + dx}
                                                y1={m.cy - 16}
                                                x2={800 + dx}
                                                y2={m.cy + 22}
                                            />
                                            <line
                                                x1={800 + dx - 18}
                                                y1={m.cy}
                                                x2={800 + dx + 18}
                                                y2={m.cy}
                                            />
                                            <line
                                                x1={800 + dx}
                                                y1={m.cy + 22}
                                                x2={800 + dx - 14}
                                                y2={m.cy + 50}
                                            />
                                            <line
                                                x1={800 + dx}
                                                y1={m.cy + 22}
                                                x2={800 + dx + 14}
                                                y2={m.cy + 50}
                                            />
                                        </g>
                                    ))}
                                </g>
                            )}
                            {m.tegning === 'baat' && (
                                <g>
                                    <path
                                        d={`M 745 ${m.cy + 10} L 855 ${m.cy + 10} L 830 ${m.cy + 40} L 770 ${m.cy + 40} Z`}
                                        fill="#92400e"
                                    />
                                    <path
                                        d={`M 755 ${m.cy + 52} Q 780 ${m.cy + 40} 800 ${m.cy + 52} Q 820 ${m.cy + 64} 845 ${m.cy + 52}`}
                                        stroke="#1d4ed8"
                                        strokeWidth={6}
                                        fill="none"
                                    />
                                    <rect
                                        x={785}
                                        y={m.cy - 30}
                                        width={30}
                                        height={40}
                                        fill="#92400e"
                                    />
                                </g>
                            )}
                            {m.tegning === 'stjerne' && (
                                <path
                                    d={
                                        Array.from({ length: 10 }, (_, k) => {
                                            const a = -Math.PI / 2 + (k * Math.PI) / 5;
                                            const rr = k % 2 === 0 ? 52 : 22;
                                            return `${k === 0 ? 'M' : 'L'} ${800 + Math.cos(a) * rr} ${m.cy + Math.sin(a) * rr}`;
                                        }).join(' ') + ' Z'
                                    }
                                    fill="#eab308"
                                    stroke="#1f1a17"
                                    strokeWidth={5}
                                />
                            )}
                        </motion.g>
                    ))}
            </g>
            <path d={form} fill="none" stroke="#3b342d" strokeWidth={26} />
            <line
                x1={800}
                y1={V.topp + 60}
                x2={800}
                y2={V.bunn}
                stroke="#3b342d"
                strokeWidth={10}
                opacity={fylt ? 0 : 1}
            />

            {/* Lysstriper ned på gulvet */}
            <Fade vis={beat >= 3} forsinkelse={0.3}>
                {[
                    ['#ef4444', 620, 260],
                    ['#3b82f6', 760, 420],
                    ['#facc15', 900, 600],
                    ['#22c55e', 980, 760],
                ].map(([f, x, y], i) => (
                    <path
                        key={i}
                        d={`M ${x} ${y} L ${(x as number) + 60} ${y} L ${(x as number) + 640} 900 L ${(x as number) + 420} 900 Z`}
                        fill={f as string}
                        opacity={0.3}
                    />
                ))}
                <circle cx={150} cy={140} r={60} fill="#fde047" />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
                    const a = (k * Math.PI) / 4;
                    return (
                        <line
                            key={k}
                            x1={150 + Math.cos(a) * 75}
                            y1={140 + Math.sin(a) * 75}
                            x2={150 + Math.cos(a) * 100}
                            y2={140 + Math.sin(a) * 100}
                            stroke="#fde047"
                            strokeWidth={8}
                            strokeLinecap="round"
                        />
                    );
                })}
            </Fade>

            {/* Folk som ser opp */}
            <Fade vis={beat >= 2} forsinkelse={0.3}>
                {Array.from({ length: 9 }, (_, i) => {
                    const x = 140 + i * 165 + (i >= 4 ? 40 : 0);
                    const y = 840 + (i % 2) * 20;
                    return (
                        <g key={i}>
                            <path
                                d={`M ${x - 48} 900 Q ${x - 44} ${y - 50} ${x} ${y - 56} Q ${x + 44} ${y - 50} ${x + 48} 900 Z`}
                                fill="#1c1917"
                            />
                            <circle cx={x} cy={y - 84} r={28} fill="#1c1917" />
                        </g>
                    );
                })}
            </Fade>

            {/* Kort til venstre */}
            <Fade vis={beat === 2} forsinkelse={0.8}>
                <rect x={70} y={300} width={400} height={150} rx={20} fill="#ffffff" />
                <text
                    x={270}
                    y={365}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    Kunne ikke lese,
                </text>
                <text
                    x={270}
                    y={418}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#b45309"
                >
                    men de kunne se
                </text>
            </Fade>
            <Fade vis={beat === 3} forsinkelse={0.8}>
                <rect x={1100} y={250} width={440} height={150} rx={20} fill="#ffffff" />
                <text
                    x={1320}
                    y={315}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    Skulle minne om Gud
                </text>
                <text
                    x={1320}
                    y={366}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={800}
                    fill="#b45309"
                >
                    og løfte tankene
                </text>
            </Fade>
            <Fade vis={beat >= 4} forsinkelse={0.6}>
                <rect x={1080} y={250} width={480} height={170} rx={20} fill="#ffffff" />
                <text
                    x={1320}
                    y={318}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    Preken:
                </text>
                <text
                    x={1320}
                    y={372}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={700}
                    fill="#475569"
                >
                    en tale om troen
                </text>
            </Fade>
        </g>
    );
}
