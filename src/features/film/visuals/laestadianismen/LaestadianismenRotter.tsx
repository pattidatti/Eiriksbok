import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';

/**
 * Tegnet 2D (1600x900) i tre moduser:
 * - «preken»: Læstadius møter Milla, preker sterkt og direkte, om omvendelse, mot fyll,
 *   på finsk og samisk, og de over 400 prekenene som er tatt vare på.
 * - «snu»: runebommen som ble brent, og bedehuset hundre år seinere der samisk fikk leve.
 * - «rotter»: treet med to røtter, kirken og det samiske, og én stamme.
 */

type Modus = 'preken' | 'snu' | 'rotter';

const LILLA = '#7c3aed';
const GULT = '#b45309';
const ROD = '#b91c1c';
const BLA = '#1d4ed8';
const GRONN = '#15803d';

const OVERSKRIFT: Record<Modus, (string | null)[]> = {
    preken: [
        '1844: et møte',
        'En ny måte å preke på',
        'Omvendelse',
        'Hardt mot fyll',
        'Språket folk hadde hjemme',
        'Kristendom fortalt innenfra',
    ],
    snu: [
        'Det er verdt å stoppe opp',
        'Kristendommen kommer for å knuse den gamle troen',
        'Hundre år seinere',
        'En bit av kulturen bæres videre',
    ],
    rotter: [
        'En fast pakke med regler?',
        null,
        null,
        'Den samiske kulturen forandres også',
        'Overalt der religioner reiser',
    ],
};

export function LaestadianismenRotter({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'preken';
    const tekst = OVERSKRIFT[modus][Math.min(beat, OVERSKRIFT[modus].length - 1)];
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: modus === 'rotter' ? '#dbeafe' : '#f4ecdf' }}
        >
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'preken' && <Preken beat={beat} />}
                {modus === 'snu' && <Snu beat={beat} />}
                {modus === 'rotter' && <Tre beat={beat} />}
            </svg>
            {modus === 'preken' && beat === 5 && (
                <div
                    className="absolute inset-0 flex items-center justify-end pointer-events-none"
                    style={{ paddingRight: '8%' }}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.2 }}
                        className="px-7 py-4 rounded-3xl bg-white/95 shadow-2xl text-center"
                        style={{ marginTop: '18%' }}
                    >
                        <div className="text-6xl font-black tabular-nums" style={{ color: LILLA }}>
                            over <TelleTall verdi={400} varighet={2} forsinkelse={1.2} />
                        </div>
                        <div className="text-2xl font-bold text-slate-700 mt-1">
                            prekener er tatt vare på
                        </div>
                    </motion.div>
                </div>
            )}
            <AnimatePresence mode="wait">
                {tekst && (
                    <div className="absolute top-[5%] inset-x-0 flex justify-center pointer-events-none">
                        <motion.div
                            key={tekst}
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl"
                        >
                            {tekst}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

function Inn({
    children,
    forsinkelse = 0.3,
    nokkel,
}: {
    children: ReactNode;
    forsinkelse?: number;
    nokkel?: string;
}) {
    return (
        <motion.g
            key={nokkel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.6 }}
        >
            {children}
        </motion.g>
    );
}

function Etikett({
    x,
    y,
    tekst,
    farge = '#1f2937',
    str = 34,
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
            strokeWidth={7}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

/** En stående figur. Prest: svart frakk med hvit krage. */
function Figur({
    x,
    y,
    kropp,
    prest,
    skala = 1,
}: {
    x: number;
    y: number;
    kropp: string;
    prest?: boolean;
    skala?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path d="M -62 260 L -48 70 Q 0 40 48 70 L 62 260 Z" fill={kropp} />
            {prest ? (
                <path d="M -22 62 L 0 92 L 22 62 Z" fill="#ffffff" />
            ) : (
                <>
                    <rect x={-56} y={200} width={112} height={14} fill="#dc2626" />
                    <rect x={-56} y={220} width={112} height={8} fill="#facc15" />
                </>
            )}
            <circle cx={0} cy={22} r={38} fill="#e2bf9c" />
            <path
                d={
                    prest
                        ? 'M -38 14 Q 0 -30 38 14 Q 20 -6 -38 14 Z'
                        : 'M -40 18 Q 0 -36 40 18 L 44 40 Q 0 -6 -44 40 Z'
                }
                fill={prest ? '#4b3621' : '#1f2937'}
            />
        </g>
    );
}

function Preken({ beat }: { beat: number }) {
    return (
        <g>
            {/* Gulvet */}
            <rect x={0} y={760} width={1600} height={140} fill="#d6c3a5" />
            {/* Læstadius */}
            <motion.g
                animate={{ x: beat === 0 ? 0 : -120 }}
                initial={false}
                transition={{ duration: 1 }}
            >
                <Figur x={560} y={470} kropp="#111827" prest />
                {beat >= 1 && (
                    <Inn>
                        <rect x={600} y={600} width={120} height={160} rx={6} fill="#7a5232" />
                    </Inn>
                )}
                <Etikett x={560} y={810} tekst="Læstadius" />
            </motion.g>

            {/* Milla */}
            <AnimatePresence>
                {beat === 0 && (
                    <motion.g
                        key="milla"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <Figur x={980} y={490} kropp="#1d4ed8" skala={0.94} />
                        <Etikett x={980} y={810} tekst="Milla Clemensdotter" farge={BLA} />
                        <Etikett x={980} y={858} tekst="kalt Maria" farge={BLA} str={34} />
                        <path
                            d="M 680 420 Q 770 360 860 420"
                            fill="none"
                            stroke={LILLA}
                            strokeWidth={8}
                            strokeLinecap="round"
                        />
                        <path
                            d="M 860 470 Q 770 530 680 470"
                            fill="none"
                            stroke={BLA}
                            strokeWidth={8}
                            strokeLinecap="round"
                        />
                    </motion.g>
                )}
            </AnimatePresence>

            {/* Lydbølger: sterkt og direkte */}
            {beat >= 1 && beat <= 4 && (
                <g>
                    {[0, 1, 2].map((i) => (
                        <motion.path
                            key={i}
                            d={`M ${620 + i * 50} ${410 - i * 40} Q ${660 + i * 70} 490 ${620 + i * 50} ${570 + i * 40}`}
                            fill="none"
                            stroke={LILLA}
                            strokeWidth={10}
                            strokeLinecap="round"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: beat === 1 ? 1 : 0.35 }}
                            transition={{ delay: 0.3 + i * 0.25 }}
                        />
                    ))}
                </g>
            )}

            {/* Omvendelse: en pil som snur */}
            {beat === 2 && (
                <Inn>
                    <motion.path
                        d="M 1000 650 L 1000 420 Q 1000 300 1130 300 Q 1260 300 1260 420 L 1260 560"
                        fill="none"
                        stroke={LILLA}
                        strokeWidth={28}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.4, delay: 0.4 }}
                    />
                    <motion.path
                        d="M 1210 560 L 1260 650 L 1310 560 Z"
                        fill={LILLA}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.7 }}
                    />
                    <Etikett x={1130} y={730} tekst="Snu livet sitt rundt" farge={LILLA} str={40} />
                </Inn>
            )}

            {/* Mot fyll */}
            {beat === 3 && (
                <Inn>
                    <g transform="translate(1040 420)">
                        <rect x={-18} y={-130} width={36} height={50} rx={6} fill="#78350f" />
                        <path
                            d="M -50 -80 L 50 -80 L 56 110 Q 56 132 32 132 L -32 132 Q -56 132 -56 110 Z"
                            fill="#a16207"
                        />
                        <rect x={-40} y={0} width={80} height={56} fill="#fef3c7" />
                    </g>
                    <g transform="translate(1230 440)">
                        <circle r={70} fill="#ffffff" stroke={ROD} strokeWidth={12} />
                        <path
                            d="M -36 -36 L 36 36 M 36 -36 L -36 36"
                            stroke={ROD}
                            strokeWidth={16}
                            strokeLinecap="round"
                        />
                    </g>
                    <Etikett
                        x={1130}
                        y={650}
                        tekst="Han så hva brennevinet gjorde"
                        farge={ROD}
                        str={36}
                    />
                    <Etikett x={1130} y={704} tekst="Faren hans slet med alkohol" str={34} />
                </Inn>
            )}

            {/* Språket */}
            {beat === 4 && (
                <g>
                    <Boble x={1080} y={230} tekst="svensk" farge="#94a3b8" forsinkelse={0.2} />
                    <Inn forsinkelse={0.8}>
                        <g transform="translate(1290 230)">
                            <circle r={34} fill="#ffffff" stroke={ROD} strokeWidth={8} />
                            <path
                                d="M -16 -16 L 16 16 M 16 -16 L -16 16"
                                stroke={ROD}
                                strokeWidth={9}
                                strokeLinecap="round"
                            />
                        </g>
                    </Inn>
                    <Boble x={1000} y={420} tekst="finsk" farge={LILLA} forsinkelse={1.3} />
                    <Boble x={1250} y={420} tekst="samisk" farge={GULT} forsinkelse={1.8} />
                    <Inn forsinkelse={2.4}>
                        <Fjell x={1010} y={640} />
                        <Reinsdyr x={1260} y={640} />
                        <Etikett
                            x={1130}
                            y={740}
                            tekst="Bilder fra samisk kultur"
                            farge={GULT}
                            str={34}
                        />
                    </Inn>
                </g>
            )}

            {/* Prekenene */}
            {beat === 5 && (
                <g>
                    {Array.from({ length: 9 }, (_, i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0, y: -40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + i * 0.1 }}
                        >
                            <rect
                                x={980 + (i % 2) * 8}
                                y={420 - i * 22}
                                width={300}
                                height={20}
                                rx={3}
                                fill="#fffbeb"
                                stroke="#a8a29e"
                                strokeWidth={3}
                            />
                        </motion.g>
                    ))}
                </g>
            )}
        </g>
    );
}

function Boble({
    x,
    y,
    tekst,
    farge,
    forsinkelse,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    forsinkelse: number;
}) {
    const b = tekst.length * 0.62 * 44 + 70;
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: forsinkelse, type: 'spring', stiffness: 200, damping: 16 }}
            style={{ transformOrigin: `${x}px ${y}px` }}
        >
            <rect
                x={x - b / 2}
                y={y - 50}
                width={b}
                height={100}
                rx={46}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={8}
            />
            <path
                d={`M ${x - b / 2 + 40} ${y + 44} L ${x - b / 2 + 10} ${y + 90} L ${x - b / 2 + 80} ${y + 48} Z`}
                fill={farge}
            />
            <text
                x={x}
                y={y + 16}
                textAnchor="middle"
                fontSize={44}
                fontWeight={900}
                fill={farge === '#94a3b8' ? '#64748b' : farge}
            >
                {tekst}
            </text>
        </motion.g>
    );
}

function Fjell({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M -110 50 L -30 -60 L 20 0 L 50 -30 L 110 50 Z" fill="#64748b" />
            <path d="M -30 -60 L -52 -30 L -38 -34 L -24 -22 L -12 -36 Z" fill="#ffffff" />
        </g>
    );
}

function Reinsdyr({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(1.6)`} fill="#57534e">
            <ellipse cx={0} cy={0} rx={34} ry={16} />
            <rect x={-26} y={8} width={7} height={26} />
            <rect x={-12} y={8} width={7} height={26} />
            <rect x={10} y={8} width={7} height={26} />
            <rect x={22} y={8} width={7} height={26} />
            <path d="M 26 -6 L 44 -26 L 54 -20 L 40 2 Z" />
            <path
                d="M 44 -24 L 38 -50 M 44 -24 L 54 -48 M 40 -38 L 30 -44"
                stroke="#57534e"
                strokeWidth={5}
                strokeLinecap="round"
                fill="none"
            />
        </g>
    );
}

/** Runebommen: en oval tromme med enkle tegn på skinnet. */
function Runebomme({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <ellipse rx={150} ry={190} fill="#b45309" />
            <ellipse rx={134} ry={174} fill="#f2d7a6" />
            <line x1={-134} y1={-40} x2={134} y2={-40} stroke="#7c2d12" strokeWidth={6} />
            <line x1={-134} y1={50} x2={134} y2={50} stroke="#7c2d12" strokeWidth={6} />
            <circle cx={0} cy={5} r={24} fill="none" stroke="#7c2d12" strokeWidth={6} />
            {/* Små figurer: mennesker og dyr, ingen kors */}
            {[-70, 0, 70].map((dx) => (
                <g key={dx} stroke="#7c2d12" strokeWidth={6} strokeLinecap="round" fill="none">
                    <circle cx={dx} cy={-128} r={9} />
                    <path
                        d={`M ${dx} -119 L ${dx} -92 M ${dx - 14} -76 L ${dx} -92 L ${dx + 14} -76 M ${dx - 16} -112 L ${dx + 16} -112`}
                    />
                </g>
            ))}
            {[-60, 60].map((dx) => (
                <path
                    key={dx}
                    d={`M ${dx - 20} 120 L ${dx} 90 L ${dx + 20} 120`}
                    stroke="#7c2d12"
                    strokeWidth={6}
                    fill="none"
                    strokeLinecap="round"
                />
            ))}
        </g>
    );
}

function Flammer({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            {[-120, -60, 0, 60, 120].map((dx, i) => (
                <motion.path
                    key={dx}
                    d={`M ${dx - 40} 0 Q ${dx - 50} -90 ${dx} -${150 + (i % 2) * 40} Q ${dx + 50} -90 ${dx + 40} 0 Z`}
                    fill={i % 2 ? '#f97316' : '#facc15'}
                    initial={{ opacity: 0, scaleY: 0.2 }}
                    animate={{ opacity: 0.9, scaleY: 1 }}
                    transition={{ delay: 0.5 + i * 0.15, duration: 0.8 }}
                    style={{ transformOrigin: `${dx}px 0px` }}
                />
            ))}
        </g>
    );
}

/** Et enkelt bedehus sett forfra. */
function Bedehus2D({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-150} y={-120} width={300} height={200} fill="#6b4a32" />
            <path
                d="M -175 -120 L 0 -250 L 175 -120 Z"
                fill="#eef2f8"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <rect x={-30} y={-10} width={60} height={90} fill="#3a2a1c" />
            <rect x={-120} y={-80} width={56} height={60} fill="#ffc861" />
            <rect x={64} y={-80} width={56} height={60} fill="#ffc861" />
            <rect x={-5} y={-310} width={10} height={70} fill="#2a1d12" />
            <rect x={-25} y={-290} width={50} height={10} fill="#2a1d12" />
        </g>
    );
}

function Snu({ beat }: { beat: number }) {
    return (
        <g>
            <rect x={0} y={760} width={1600} height={140} fill="#e7e5e4" />
            {/* Venstre: runebommen */}
            <g>
                <Runebomme x={420} y={470} />
                {beat >= 1 && <Flammer x={420} y={700} />}
                {beat === 0 && (
                    <Etikett x={420} y={820} tekst="Runebomme: en hellig tromme" farge={GULT} />
                )}
                {beat >= 1 && (
                    <Inn nokkel="venstre">
                        <Etikett
                            x={420}
                            y={812}
                            tekst="Misjonærer brente runebommer"
                            farge={ROD}
                            str={32}
                        />
                        <Etikett
                            x={420}
                            y={856}
                            tekst="og jaktet på noaidene"
                            farge={ROD}
                            str={32}
                        />
                    </Inn>
                )}
            </g>
            {/* Pila: hundre år */}
            {beat >= 2 && (
                <Inn>
                    <motion.path
                        d="M 660 470 L 900 470"
                        stroke="#475569"
                        strokeWidth={14}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1 }}
                    />
                    <path d="M 900 440 L 950 470 L 900 500 Z" fill="#475569" />
                    <Etikett x={800} y={430} tekst="hundre år" farge="#475569" str={32} />
                    <Bedehus2D x={1200} y={560} />
                    <Etikett x={1200} y={700} tekst="Bedehuset: samisk får leve" farge={GULT} />
                </Inn>
            )}
            {/* En bit bæres videre */}
            {beat >= 3 && (
                <motion.g
                    initial={{ x: 0, y: 0, opacity: 0 }}
                    animate={{ x: 760, y: -40, opacity: 1 }}
                    transition={{ duration: 2.2, delay: 0.4, ease: 'easeInOut' }}
                >
                    <circle
                        cx={440}
                        cy={300}
                        r={34}
                        fill="#facc15"
                        stroke="#ffffff"
                        strokeWidth={6}
                    />
                    <text
                        x={440}
                        y={312}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={900}
                        fill="#7c2d12"
                    >
                        Á
                    </text>
                </motion.g>
            )}
            {beat >= 3 && (
                <Inn forsinkelse={2.4}>
                    <Etikett x={1200} y={200} tekst="språket" farge={GULT} str={36} />
                </Inn>
            )}
        </g>
    );
}

/** Treet: én stamme, to røtter. */
function Tre({ beat }: { beat: number }) {
    const gamle: [number, number][] = [
        [640, 250],
        [700, 190],
        [960, 230],
        [900, 330],
    ];
    const nye: [number, number][] = [
        [760, 170],
        [860, 180],
        [640, 330],
        [980, 300],
    ];
    return (
        <g>
            {/* Jord */}
            <rect x={0} y={560} width={1600} height={340} fill="#5b4636" />
            <rect x={0} y={548} width={1600} height={16} fill="#4d7c0f" />

            {/* Røttene */}
            <motion.path
                d="M 785 560 C 760 650 700 700 640 760 C 610 800 600 840 590 880"
                fill="none"
                stroke={beat >= 1 ? '#60a5fa' : '#3f2f22'}
                strokeWidth={34}
                strokeLinecap="round"
                initial={false}
                animate={{ opacity: beat >= 1 ? 1 : 0.25 }}
                transition={{ duration: 0.8 }}
            />
            <motion.path
                d="M 815 560 C 840 650 900 700 960 760 C 990 800 1000 840 1010 880"
                fill="none"
                stroke={beat >= 2 ? '#f59e0b' : '#3f2f22'}
                strokeWidth={34}
                strokeLinecap="round"
                initial={false}
                animate={{ opacity: beat >= 2 ? 1 : 0.25 }}
                transition={{ duration: 0.8 }}
            />

            {/* Stammen og kronen */}
            <path d="M 760 560 L 772 320 L 828 320 L 840 560 Z" fill="#7c5a3a" />
            <ellipse cx={800} cy={260} rx={240} ry={120} fill="#4d7c0f" />
            <ellipse cx={700} cy={280} rx={120} ry={80} fill="#65a30d" />
            <ellipse cx={900} cy={240} rx={130} ry={80} fill="#65a30d" />
            {beat <= 2 &&
                gamle.map(([x, y], i) => (
                    <circle key={`g${i}`} cx={x} cy={y} r={20} fill="#a3e635" />
                ))}
            {beat >= 3 && (
                <>
                    {gamle.map(([x, y], i) => (
                        <motion.circle
                            key={`f${i}`}
                            cx={x}
                            cy={y}
                            r={20}
                            fill="#a8a29e"
                            initial={{ y: 0, opacity: 1 }}
                            animate={{ y: 290 - (y - 200), opacity: 0 }}
                            transition={{ delay: 0.3 + i * 0.3, duration: 1.6 }}
                        />
                    ))}
                    {nye.map(([x, y], i) => (
                        <motion.circle
                            key={`n${i}`}
                            cx={x}
                            cy={y}
                            r={22}
                            fill="#facc15"
                            stroke="#ffffff"
                            strokeWidth={4}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.6 + i * 0.3 }}
                            style={{ transformOrigin: `${x}px ${y}px` }}
                        />
                    ))}
                </>
            )}
            <text
                x={800}
                y={480}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill="#ffffff"
                stroke="#3f2f22"
                strokeWidth={8}
                paintOrder="stroke"
            >
                Læstadianismen
            </text>

            {beat >= 1 && (
                <Inn>
                    <text x={70} y={640} fontSize={46} fontWeight={900} fill="#93c5fd">
                        KIRKEN
                    </text>
                    {['Barnedåp', 'Nattverd', 'Nei til alkohol, dans og røyking'].map((t, i) => (
                        <text
                            key={t}
                            x={70}
                            y={700 + i * 50}
                            fontSize={30}
                            fontWeight={700}
                            fill="#ffffff"
                        >
                            {t}
                        </text>
                    ))}
                </Inn>
            )}
            {beat >= 2 && (
                <Inn>
                    <text x={1080} y={640} fontSize={46} fontWeight={900} fill="#fcd34d">
                        SAMISK
                    </text>
                    {['Samisk og finsk i prekenene', 'Bilder fra rein, fjell og vær'].map(
                        (t, i) => (
                            <text
                                key={t}
                                x={1080}
                                y={700 + i * 50}
                                fontSize={30}
                                fontWeight={700}
                                fill="#ffffff"
                            >
                                {t}
                            </text>
                        )
                    )}
                </Inn>
            )}
            {beat === 3 && (
                <>
                    <Inn forsinkelse={0.6}>
                        <Etikett
                            x={530}
                            y={200}
                            tekst="Gamle skikker forsvant"
                            farge="#57534e"
                            str={32}
                            anker="end"
                        />
                    </Inn>
                    <Inn forsinkelse={1.8}>
                        <Etikett
                            x={1070}
                            y={200}
                            tekst="Nye kom til"
                            farge={GULT}
                            str={32}
                            anker="start"
                        />
                    </Inn>
                </>
            )}
            {beat >= 4 && (
                <>
                    <Inn forsinkelse={0.4}>
                        <LitenTre x={250} />
                        <Etikett x={250} y={240} tekst="Islam" farge={GRONN} str={36} />
                        <Etikett x={250} y={284} tekst="ulik i Indonesia og Marokko" str={28} />
                    </Inn>
                    <Inn forsinkelse={1.4}>
                        <LitenTre x={1350} />
                        <Etikett x={1350} y={240} tekst="Kristendommen" farge={BLA} str={36} />
                        <Etikett x={1350} y={284} tekst="ulik i Etiopia og Norge" str={28} />
                    </Inn>
                </>
            )}
        </g>
    );
}

function LitenTre({ x }: { x: number }) {
    return (
        <g>
            <rect x={x - 14} y={420} width={28} height={130} fill="#7c5a3a" />
            <ellipse cx={x} cy={390} rx={90} ry={60} fill="#65a30d" />
        </g>
    );
}
