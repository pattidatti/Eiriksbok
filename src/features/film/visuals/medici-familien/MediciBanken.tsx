import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Banken til Medici, tegnet i 2D.
 *
 * «veksling»: handelsfamiliene, Giovannis bank (lån og veksling av mynter), støtte fra vanlige
 * borgere, og Cosimo som arver.
 * «paven»: Cosimo gjør banken større, og pavens penger kommer inn.
 * «aere»: hvorfor Cosimo ga bort penger. Den som bare samler blir misunnet, den som gir blir
 * beundret. Penger -> ære -> makt, og tittelen Pater Patriae.
 * «lorenzo»: pengene renner ut til kunst, fester og gaver, banken krymper, og familien kastes ut.
 */

const B = 1600;
const H = 900;
type Modus = 'veksling' | 'paven' | 'aere' | 'lorenzo';

const GIOVANNI = '#166534';
const TEKST = '#0f172a';
const GRA = '#475569';

const OVERSKRIFTER: Record<Modus, string[]> = {
    veksling: [
        'De rike handelsfamiliene i Firenze',
        "Giovanni de' Medici driver en bank",
        'Veksling: bytte mynter',
        '1429: Cosimo arver banken og makten',
    ],
    paven: [
        'Cosimo gjør banken større',
        'En viktig kunde: kirken og paven',
        'Regnet som den rikeste i sin tid',
    ],
    aere: [
        'Hvorfor ga Cosimo bort penger?',
        'Bare samle penger?',
        'Eller gi byen kunst?',
        'Pengene ble til ære, og æren til makt',
        'Pater Patriae: «fedrelandets far»',
    ],
    lorenzo: [
        'Lorenzo bruker penger',
        'Banken går dårligere og dårligere',
        'Familien mister Firenze',
    ],
};

function Person({
    x,
    y,
    farge,
    skala = 1,
    munn,
    opacity = 1,
}: {
    x: number;
    y: number;
    farge: string;
    skala?: number;
    munn?: 'sur' | 'glad';
    opacity?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`} opacity={opacity}>
            <path d="M -42 0 Q -42 -88 0 -92 Q 42 -88 42 0 Z" fill={farge} />
            <circle cx={0} cy={-122} r={30} fill="#e8c4a0" />
            {munn && (
                <>
                    <circle cx={-10} cy={-128} r={3.5} fill="#1f2937" />
                    <circle cx={10} cy={-128} r={3.5} fill="#1f2937" />
                    <path
                        d={
                            munn === 'glad'
                                ? 'M -11 -112 Q 0 -102 11 -112'
                                : 'M -11 -106 Q 0 -116 11 -106'
                        }
                        stroke="#1f2937"
                        strokeWidth={3.5}
                        fill="none"
                        strokeLinecap="round"
                    />
                </>
            )}
        </g>
    );
}

/** En stabel mynter. `n` mynter, nederste ved (x, y). */
function Stabel({ x, y, n, bredde = 120 }: { x: number; y: number; n: number; bredde?: number }) {
    return (
        <g>
            {Array.from({ length: n }, (_, i) => (
                <motion.g
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.04 }}
                >
                    <rect
                        x={x - bredde / 2}
                        y={y - i * 16 - 14}
                        width={bredde}
                        height={14}
                        fill={FARGE.gullMork}
                    />
                    <ellipse
                        cx={x}
                        cy={y - i * 16 - 14}
                        rx={bredde / 2}
                        ry={12}
                        fill={FARGE.gull}
                        stroke={FARGE.gullMork}
                        strokeWidth={2}
                    />
                </motion.g>
            ))}
        </g>
    );
}

function Mynt({
    x,
    y,
    r = 54,
    farge = FARGE.gull,
    kant = FARGE.gullMork,
    tegn,
}: {
    x: number;
    y: number;
    r?: number;
    farge?: string;
    kant?: string;
    tegn: string;
}) {
    return (
        <g>
            <circle cx={x} cy={y} r={r} fill={farge} stroke={kant} strokeWidth={6} />
            <circle cx={x} cy={y} r={r - 12} fill="none" stroke={kant} strokeWidth={2.5} />
            <text x={x} y={y + 16} textAnchor="middle" fontSize={44} fontWeight={800} fill={kant}>
                {tegn}
            </text>
        </g>
    );
}

function Etikett({
    x,
    y,
    linjer,
    farge = TEKST,
    str = 40,
    forsinkelse = 0,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge?: string;
    str?: number;
    forsinkelse?: number;
}) {
    const bredde = Math.max(...linjer.map((l, i) => l.length * str * (i === 0 ? 0.6 : 0.52))) + 48;
    const hoyde = 24 + linjer.length * str * 1.18;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            <rect
                x={x - bredde / 2}
                y={y - hoyde / 2}
                width={bredde}
                height={hoyde}
                rx={16}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x}
                    y={y - hoyde / 2 + 16 + str * (i + 0.92) * 1.12}
                    textAnchor="middle"
                    fontSize={i === 0 ? str : str * 0.85}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? TEKST : GRA}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

/** Bankbordet: et bord med grønn duk. */
function Bord({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 260} y={y} width={520} height={34} rx={6} fill="#14532d" />
            <rect x={x - 240} y={y + 34} width={30} height={150} fill="#78350f" />
            <rect x={x + 210} y={y + 34} width={30} height={150} fill="#78350f" />
        </g>
    );
}

function Pil({
    x1,
    y1,
    x2,
    y2,
    farge = GRA,
}: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    farge?: string;
}) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const s = 22;
    return (
        <g>
            <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={farge}
                strokeWidth={8}
                strokeLinecap="round"
            />
            <path
                d={`M ${x2} ${y2} L ${x2 - s * Math.cos(a - 0.5)} ${y2 - s * Math.sin(a - 0.5)} L ${x2 - s * Math.cos(a + 0.5)} ${y2 - s * Math.sin(a + 0.5)} Z`}
                fill={farge}
            />
        </g>
    );
}

/* -------------------------------- MODUSER -------------------------------- */

function Veksling({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <g>
                {/* Tøy og silke */}
                {['#7f1d1d', '#1e3a8a', '#a16207', '#166534', '#6b21a8'].map((f, i) => (
                    <motion.rect
                        key={f}
                        x={300 + i * 70}
                        y={420}
                        width={56}
                        height={260}
                        rx={26}
                        fill={f}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                    />
                ))}
                <Etikett x={440} y={770} linjer={['Tøy og silke']} />
                <Stabel x={1100} y={680} n={14} bredde={150} />
                <Etikett x={1100} y={770} linjer={['Låne ut penger']} forsinkelse={0.5} />
                <Etikett
                    x={800}
                    y={260}
                    linjer={['Familiene med mest å si', 'i praksis']}
                    farge="#b45309"
                    forsinkelse={0.9}
                />
            </g>
        );
    }
    return (
        <g>
            <Bord x={800} y={560} />
            <Person x={800} y={560} farge={beat >= 3 ? '#94a3b8' : GIOVANNI} skala={1.15} />
            <Etikett
                x={800}
                y={250}
                linjer={beat >= 3 ? ['Giovanni dør i 1429'] : ["Giovanni de' Medici", '1360–1429']}
                farge={GIOVANNI}
            />
            {beat === 1 && (
                <g>
                    <Person x={300} y={760} farge="#78716c" />
                    <motion.g
                        initial={{ x: 0 }}
                        animate={{ x: -330 }}
                        transition={{ duration: 1.6, delay: 0.4 }}
                    >
                        <Stabel x={690} y={555} n={5} bredde={90} />
                    </motion.g>
                    <Etikett
                        x={290}
                        y={380}
                        linjer={['Lån', 'en kunde låner penger']}
                        forsinkelse={0.8}
                    />
                </g>
            )}
            {beat === 2 && (
                <g>
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <Mynt x={600} y={500} farge="#cbd5e1" kant="#475569" tegn="A" />
                        <Mynt x={1000} y={500} tegn="B" />
                        <Pil x1={670} y1={480} x2={925} y2={480} />
                        <Pil x1={930} y1={530} x2={675} y2={530} />
                    </motion.g>
                    <Etikett
                        x={340}
                        y={420}
                        linjer={['Mynt fra én by', 'eller ett land']}
                        farge="#475569"
                        forsinkelse={0.3}
                    />
                    <Etikett
                        x={1270}
                        y={420}
                        linjer={['Mynt fra et annet', 'sted']}
                        farge={FARGE.gullMork}
                        forsinkelse={0.6}
                    />
                </g>
            )}
            {beat === 3 && (
                <g>
                    {Array.from({ length: 8 }, (_, i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.1 * i }}
                        >
                            <Person
                                x={i < 4 ? 110 + i * 85 : 1150 + (i - 4) * 85}
                                y={860}
                                farge={['#78716c', '#57534e', '#6b4f3a', '#7c6f64'][i % 4]}
                                skala={0.8}
                            />
                        </motion.g>
                    ))}
                    <Etikett
                        x={290}
                        y={560}
                        linjer={['Støtte fra', 'vanlige borgere']}
                        forsinkelse={0.4}
                    />
                    <Person x={1040} y={560} farge={FARGE.cosimo} skala={1.15} />
                    <Etikett
                        x={1310}
                        y={430}
                        linjer={['Cosimo arver', 'banken og makten']}
                        farge={FARGE.cosimo}
                        forsinkelse={0.9}
                    />
                </g>
            )}
        </g>
    );
}

function Paven({ beat }: { beat: number }) {
    const n = beat === 0 ? 10 : beat === 1 ? 15 : 22;
    return (
        <g>
            <Bord x={700} y={600} />
            <Person x={560} y={600} farge={FARGE.cosimo} skala={1.15} />
            <Etikett
                x={480}
                y={220}
                linjer={["Cosimo de' Medici", '1389–1464']}
                farge={FARGE.cosimo}
            />
            <AnimatePresence>
                <Stabel key="s" x={830} y={598} n={n} bredde={130} />
            </AnimatePresence>
            {beat >= 1 && (
                <motion.g
                    initial={{ x: 420 }}
                    animate={{ x: 0 }}
                    transition={{ duration: 1.6, ease: 'easeOut' }}
                >
                    {/* Kisten med pavens penger */}
                    <rect x={1080} y={480} width={240} height={150} rx={12} fill="#7c2d12" />
                    <rect x={1070} y={455} width={260} height={50} rx={14} fill="#9a3412" />
                    <rect x={1185} y={500} width={30} height={40} rx={4} fill={FARGE.gull} />
                    <Etikett
                        x={1200}
                        y={340}
                        linjer={['Pavens penger', 'passes på i Medici-banken']}
                        farge="#7c2d12"
                    />
                </motion.g>
            )}
            {beat === 2 && (
                <Etikett
                    x={830}
                    y={820}
                    linjer={['Store inntekter']}
                    farge={FARGE.gullMork}
                    forsinkelse={0.3}
                />
            )}
        </g>
    );
}

function Aere({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <g>
                <Person x={800} y={720} farge={FARGE.cosimo} skala={1.4} />
                <Etikett
                    x={420}
                    y={420}
                    linjer={['Mye tyder på:', 'han elsket kunst']}
                    farge="#0f766e"
                />
                <Etikett
                    x={1180}
                    y={420}
                    linjer={['Men også:', 'smart politikk']}
                    farge="#b45309"
                    forsinkelse={0.8}
                />
            </g>
        );
    }
    if (beat === 4) {
        return (
            <g>
                <Person x={800} y={820} farge={FARGE.cosimo} skala={1.4} />
                <motion.text
                    x={800}
                    y={420}
                    textAnchor="middle"
                    fontSize={120}
                    fontWeight={900}
                    fill={FARGE.gullMork}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                >
                    Pater Patriae
                </motion.text>
                <Etikett
                    x={800}
                    y={530}
                    linjer={['fedrelandets far: Firenzes navn på Cosimo']}
                    farge={FARGE.cosimo}
                    forsinkelse={0.6}
                />
            </g>
        );
    }
    const venstre = (
        <g>
            <Stabel x={400} y={640} n={14} bredde={120} />
            <Person x={250} y={660} farge="#334155" skala={1.05} />
            {[0, 1, 2, 3].map((i) => (
                <Person key={i} x={120 + i * 170} y={860} farge="#78716c" skala={0.75} munn="sur" />
            ))}
            <Etikett
                x={400}
                y={290}
                linjer={['Samler bare penger', 'blir misunnet']}
                farge="#b91c1c"
            />
        </g>
    );
    const hoyre = (
        <g>
            {/* Kirke og et maleri */}
            <rect
                x={1080}
                y={470}
                width={200}
                height={170}
                fill="#f3eee4"
                stroke="#8b7d6b"
                strokeWidth={4}
            />
            <path d="M 1080 470 L 1180 400 L 1280 470 Z" fill={FARGE.tak} />
            <rect x={1160} y={560} width={40} height={80} fill="#78350f" />
            <rect
                x={1320}
                y={490}
                width={120}
                height={90}
                fill="#3d6b3f"
                stroke={FARGE.gullMork}
                strokeWidth={10}
            />
            <Person x={970} y={660} farge="#334155" skala={1.05} />
            {[0, 1, 2, 3].map((i) => (
                <Person
                    key={i}
                    x={940 + i * 170}
                    y={860}
                    farge="#78716c"
                    skala={0.75}
                    munn="glad"
                />
            ))}
            <Etikett
                x={1200}
                y={290}
                linjer={['Gir byen kirker og kunst', 'blir beundret']}
                farge="#0f766e"
            />
        </g>
    );
    if (beat === 1) return venstre;
    if (beat === 2) {
        return (
            <g>
                <g opacity={0.3}>{venstre}</g>
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {hoyre}
                </motion.g>
            </g>
        );
    }
    // beat 3: kjeden penger -> ære -> makt
    const ledd = [
        { t: 'Penger', f: FARGE.gullMork },
        { t: 'Ære', f: '#0f766e' },
        { t: 'Makt', f: FARGE.cosimo },
    ];
    return (
        <g>
            {ledd.map((l, i) => (
                <g key={l.t}>
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.7 }}
                    >
                        <circle
                            cx={330 + i * 470}
                            cy={430}
                            r={135}
                            fill="#ffffff"
                            stroke={l.f}
                            strokeWidth={10}
                        />
                        <text
                            x={330 + i * 470}
                            y={450}
                            textAnchor="middle"
                            fontSize={56}
                            fontWeight={900}
                            fill={l.f}
                        >
                            {l.t}
                        </text>
                    </motion.g>
                    {i < 2 && (
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.7 + 0.4 }}
                        >
                            <Pil x1={480 + i * 470} y1={430} x2={640 + i * 470} y2={430} />
                        </motion.g>
                    )}
                </g>
            ))}
            <Etikett
                x={800}
                y={720}
                linjer={['En mesen:', 'en rik giver som betaler kunstnere']}
                farge="#6b21a8"
                forsinkelse={1.6}
            />
        </g>
    );
}

function Lorenzo({ beat }: { beat: number }) {
    const n = beat === 0 ? 18 : beat === 1 ? 5 : 3;
    const ut: { t: string; y: number; under?: string }[] = [
        { t: 'Kunst', y: 300 },
        { t: 'Fester', y: 480 },
        { t: 'Gaver', y: 660, under: 'til politiske venner' },
    ];
    return (
        <g>
            <Person x={260} y={760} farge={beat === 2 ? '#94a3b8' : FARGE.lorenzo} skala={1.2} />
            <Etikett
                x={260}
                y={420}
                linjer={beat === 2 ? ['Lorenzo dør', '1492'] : ['Lorenzo']}
                farge={FARGE.lorenzo}
            />
            <AnimatePresence>
                <Stabel key="s" x={640} y={760} n={n} bredde={150} />
            </AnimatePresence>
            <Etikett x={640} y={830} linjer={['Banken']} str={34} farge={FARGE.gullMork} />
            {beat <= 1 &&
                ut.map((u, i) => (
                    <g key={u.t}>
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.5 }}
                        >
                            <Pil x1={730} y1={600} x2={1000} y2={u.y} farge={FARGE.gullMork} />
                        </motion.g>
                        <Etikett
                            x={
                                1030 +
                                (Math.max(u.t.length * 24, (u.under ?? '').length * 20.8) + 48) / 2
                            }
                            y={u.y}
                            linjer={u.under ? [u.t, u.under] : [u.t]}
                            farge={FARGE.gullMork}
                            forsinkelse={0.3 + i * 0.5}
                        />
                    </g>
                ))}
            {beat === 1 && (
                <Etikett
                    x={640}
                    y={250}
                    linjer={['Formuen forsvinner', 'i luksus og gaver']}
                    farge="#b91c1c"
                    forsinkelse={0.4}
                />
            )}
            {beat === 2 && (
                <Etikett
                    x={1140}
                    y={420}
                    linjer={['1494', 'Medici kastet ut av Firenze']}
                    farge="#b91c1c"
                    str={48}
                    forsinkelse={0.7}
                />
            )}
        </g>
    );
}

export function MediciBanken({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'veksling';
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f4ecdc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <rect x={0} y={H - 90} width={B} height={90} fill="#e3d5b8" />
                <AnimatePresence mode="wait">
                    <motion.g
                        key={`${modus}-${beat}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                    >
                        {modus === 'veksling' && <Veksling beat={beat} />}
                        {modus === 'paven' && <Paven beat={beat} />}
                        {modus === 'aere' && <Aere beat={beat} />}
                        {modus === 'lorenzo' && <Lorenzo beat={beat} />}
                    </motion.g>
                </AnimatePresence>
            </svg>
            <div className="absolute inset-x-0 flex justify-center" style={{ top: '4%' }}>
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl px-6 py-2 shadow-xl text-3xl font-black"
                    style={{ background: 'rgba(255,255,255,0.95)', color: TEKST }}
                >
                    {overskrift}
                </motion.div>
            </div>
        </div>
    );
}
