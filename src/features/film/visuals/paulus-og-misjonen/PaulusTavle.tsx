import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Tavla i Paulus-filmen (2D, 1600x900).
 * - `navn`: Saul og Paulus, to navn hele tiden, og troen på Jesus inne i jødedommen.
 * - `handverk`: telt, saler eller vev, og nettverket av byer med menigheter.
 * - `kilder`: Jakob og Paulus, kranglingen, og de to kildene som er uenige.
 * - `skrifter`: brevene som bæres fram, og de 27, 13 og 7 skriftene.
 */

type Modus = 'navn' | 'handverk' | 'kilder' | 'skrifter';

const B = 1600;
const H = 900;
const RAV = '#d97706';
const INDIGO = '#4f46e5';
const GULL = '#a16207';
const MORK = '#1f2937';

function Vis({ nar, children, delay = 0 }: { nar: boolean; children: ReactNode; delay?: number }) {
    if (!nar) return null;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay }}
        >
            {children}
        </motion.g>
    );
}

function Tekst({
    x,
    y,
    children,
    fs = 40,
    vekt = 800,
    farge = MORK,
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    fs?: number;
    vekt?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text x={x} y={y} textAnchor={anker} fontSize={fs} fontWeight={vekt} fill={farge}>
            {children}
        </text>
    );
}

function Overskrift({ children }: { children: string }) {
    return (
        <motion.text
            key={children}
            x={B / 2}
            y={110}
            textAnchor="middle"
            fontSize={60}
            fontWeight={900}
            fill={MORK}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {children}
        </motion.text>
    );
}

/** Et navneskilt (kort med stort navn og en undertekst). */
function Skilt({
    x,
    y,
    navn,
    under,
    farge,
    fremhevet = false,
}: {
    x: number;
    y: number;
    navn: string;
    under?: string;
    farge: string;
    fremhevet?: boolean;
}) {
    return (
        <g>
            <rect
                x={x - 230}
                y={y - 110}
                width={460}
                height={220}
                rx={28}
                fill="#fff"
                stroke={fremhevet ? GULL : farge}
                strokeWidth={fremhevet ? 12 : 6}
            />
            <Tekst x={x} y={y + 10} fs={96} vekt={900} farge={farge}>
                {navn}
            </Tekst>
            {under && (
                <Tekst x={x} y={y + 70} fs={34} vekt={700} farge="#475569">
                    {under}
                </Tekst>
            )}
        </g>
    );
}

/** En pinnefigur (hode og kropp), uten tverrstreker. */
function Person({ x, y, farge, s = 1 }: { x: number; y: number; farge: string; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <circle cx={0} cy={-62} r={20} fill="#e0b48a" />
            <path d="M -26 0 L -16 -38 Q 0 -46 16 -38 L 26 0 Z" fill={farge} />
        </g>
    );
}

/** En skriftrull sett forfra. */
function Rull({
    x,
    y,
    b = 120,
    farge = '#f3e4bf',
}: {
    x: number;
    y: number;
    b?: number;
    farge?: string;
}) {
    const h = b * 0.75;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                fill={farge}
                stroke="#a16207"
                strokeWidth={3}
            />
            <rect
                x={x - b / 2 - 12}
                y={y - h / 2 - 10}
                width={b + 24}
                height={18}
                rx={9}
                fill="#b45309"
            />
            <rect
                x={x - b / 2 - 12}
                y={y + h / 2 - 8}
                width={b + 24}
                height={18}
                rx={9}
                fill="#b45309"
            />
            {[0.3, 0.5, 0.7].map((k) => (
                <line
                    key={k}
                    x1={x - b / 2 + 14}
                    x2={x + b / 2 - 14}
                    y1={y - h / 2 + h * k}
                    y2={y - h / 2 + h * k}
                    stroke="#a8a29e"
                    strokeWidth={4}
                />
            ))}
        </g>
    );
}

// ---------- navn ----------

function Navn({ beat }: { beat: number }) {
    if (beat <= 2) {
        return (
            <g>
                <Overskrift>
                    {beat === 0 ? 'Ofte fortalt: Han byttet navn?' : 'Han hadde to navn'}
                </Overskrift>
                <Skilt
                    x={470}
                    y={420}
                    navn="Saul"
                    under={beat >= 1 ? 'jødisk navn' : undefined}
                    farge={RAV}
                />
                <Skilt
                    x={1130}
                    y={420}
                    navn="Paulus"
                    under={beat >= 1 ? 'gresk-romersk navn' : undefined}
                    farge={INDIGO}
                    fremhevet={beat === 2}
                />
                {beat === 0 ? (
                    <g>
                        <path
                            d="M 730 420 L 850 420"
                            stroke="#94a3b8"
                            strokeWidth={14}
                            strokeLinecap="round"
                        />
                        <path d="M 840 392 L 880 420 L 840 448 Z" fill="#94a3b8" />
                        <Tekst x={800} y={560} fs={110} vekt={900} farge="#dc2626">
                            ?
                        </Tekst>
                    </g>
                ) : (
                    <Tekst x={800} y={440} fs={64} vekt={900} farge="#475569">
                        og
                    </Tekst>
                )}
                <Vis nar={beat >= 1}>
                    <Tekst x={800} y={640} fs={40} vekt={800} farge="#475569">
                        Begge navnene, hele tiden
                    </Tekst>
                </Vis>
                <Vis nar={beat === 2}>
                    <Rull x={1130} y={735} b={110} />
                    <Tekst x={1250} y={748} fs={36} vekt={800} farge={GULL} anker="start">
                        brukes i brevene
                    </Tekst>
                </Vis>
            </g>
        );
    }
    return (
        <g>
            <Overskrift>Den gangen: inne i jødedommen</Overskrift>
            <motion.circle
                cx={800}
                cy={500}
                r={330}
                fill="#fef3c7"
                stroke={RAV}
                strokeWidth={10}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            />
            <Tekst x={800} y={240} fs={46} vekt={900} farge="#92400e">
                Jødedommen
            </Tekst>
            <motion.circle
                cx={800}
                cy={540}
                r={175}
                fill="#e0e7ff"
                stroke={INDIGO}
                strokeWidth={8}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
            />
            <Tekst x={800} y={490} fs={36} vekt={900} farge={INDIGO}>
                Troen på Jesus
            </Tekst>
            <Vis nar={beat >= 4}>
                <Person x={800} y={640} farge="#8b6b4a" s={1.4} />
                <g>
                    <rect
                        x={1150}
                        y={420}
                        width={400}
                        height={150}
                        rx={24}
                        fill="#fff"
                        stroke={RAV}
                        strokeWidth={6}
                    />
                    <Tekst x={1350} y={485} fs={40} vekt={900} farge="#92400e">
                        Paulus: jøde
                    </Tekst>
                    <Tekst x={1350} y={537} fs={34} vekt={700} farge="#475569">
                        og stolt av det
                    </Tekst>
                </g>
            </Vis>
        </g>
    );
}

// ---------- handverk ----------

const BYER: [number, number, boolean][] = [
    [260, 560, true],
    [470, 380, false],
    [620, 640, true],
    [820, 300, true],
    [900, 560, false],
    [1080, 420, true],
    [1250, 660, false],
    [1340, 330, true],
    [1450, 540, false],
];
const LENKER: [number, number][] = [
    [0, 1],
    [1, 3],
    [0, 2],
    [2, 4],
    [3, 5],
    [4, 5],
    [5, 7],
    [5, 6],
    [6, 8],
    [7, 8],
    [1, 2],
];

function Handverk({ beat }: { beat: number }) {
    if (beat <= 1) {
        return (
            <g>
                <Overskrift>
                    {beat === 0 ? 'Paulus: håndverker' : 'Telt, saler, eller vev'}
                </Overskrift>
                {/* Verkstedet: et bord og en figur */}
                <Vis nar={beat === 0}>
                    <rect x={560} y={560} width={480} height={30} rx={8} fill="#8a5a32" />
                    <rect x={590} y={590} width={24} height={160} fill="#6b4324" />
                    <rect x={986} y={590} width={24} height={160} fill="#6b4324" />
                    <rect x={640} y={520} width={170} height={40} rx={6} fill="#c9a36a" />
                    <circle cx={900} cy={536} r={22} fill="#a16207" />
                    <Person x={800} y={500} farge="#8b6b4a" s={2.2} />
                    <Tekst x={800} y={830} fs={40} vekt={800} farge="#475569">
                        Han levde av arbeidet med hendene
                    </Tekst>
                </Vis>
                <Vis nar={beat === 1}>
                    {/* Telt */}
                    <path
                        d="M 180 700 L 380 360 L 580 700 Z"
                        fill="#d6b57a"
                        stroke="#8a5a32"
                        strokeWidth={6}
                    />
                    <path d="M 380 360 L 330 700 L 430 700 Z" fill="#8a5a32" opacity={0.5} />
                    <Tekst x={380} y={780} fs={44} vekt={900}>
                        telt
                    </Tekst>
                    {/* Sal */}
                    <path
                        d="M 660 560 Q 700 440 800 500 Q 900 440 940 560 Q 900 600 800 590 Q 700 600 660 560 Z"
                        fill="#92400e"
                    />
                    <rect x={780} y={590} width={40} height={110} fill="#78350f" />
                    <Tekst x={800} y={780} fs={44} vekt={900}>
                        saler til ridedyr
                    </Tekst>
                    {/* Vevstol: bare loddrette tråder */}
                    <rect
                        x={1100}
                        y={380}
                        width={300}
                        height={320}
                        fill="none"
                        stroke="#6b4324"
                        strokeWidth={14}
                    />
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
                        <line
                            key={k}
                            x1={1135 + k * 33}
                            x2={1135 + k * 33}
                            y1={392}
                            y2={688}
                            stroke="#a16207"
                            strokeWidth={5}
                        />
                    ))}
                    <rect x={1110} y={560} width={280} height={130} fill="#fbbf24" opacity={0.75} />
                    <Tekst x={1250} y={780} fs={44} vekt={900}>
                        eller vev
                    </Tekst>
                </Vis>
            </g>
        );
    }
    return (
        <g>
            <Overskrift>
                {beat === 2 ? 'Han reiste dit arbeidet fantes' : 'Menigheter, særlig i byer'}
            </Overskrift>
            {LENKER.map(([a, b], i) => (
                <motion.line
                    key={i}
                    x1={BYER[a][0]}
                    y1={BYER[a][1]}
                    x2={BYER[b][0]}
                    y2={BYER[b][1]}
                    stroke="#a8a29e"
                    strokeWidth={6}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 + i * 0.12 }}
                />
            ))}
            {BYER.map(([x, y, menighet], i) => (
                <g key={i}>
                    <circle
                        cx={x}
                        cy={y}
                        r={beat >= 3 && menighet ? 62 : 22}
                        fill={beat >= 3 && menighet ? '#e0e7ff' : '#fff'}
                        stroke={beat >= 3 && menighet ? INDIGO : '#78716c'}
                        strokeWidth={6}
                    />
                    {beat >= 3 && menighet && (
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.1 }}
                        >
                            <Person x={x - 26} y={y + 34} farge={RAV} s={0.6} />
                            <Person x={x} y={y + 30} farge={INDIGO} s={0.6} />
                            <Person x={x + 26} y={y + 34} farge={RAV} s={0.6} />
                        </motion.g>
                    )}
                </g>
            ))}
            <Vis nar={beat === 2}>
                <Tekst x={800} y={830} fs={40} vekt={800} farge="#475569">
                    Et stort nettverk av folk
                </Tekst>
            </Vis>
            <Vis nar={beat >= 3}>
                <Tekst x={800} y={830} fs={40} vekt={800} farge="#475569">
                    Menighet = en gruppe troende som møttes
                </Tekst>
            </Vis>
            <Tekst x={1560} y={880} fs={26} vekt={700} farge="#78716c" anker="end">
                Skisse
            </Tekst>
        </g>
    );
}

// ---------- kilder ----------

function Kilder({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <g>
                <Overskrift>Gnisninger</Overskrift>
                <Person x={430} y={600} farge={RAV} s={3} />
                <Person x={1170} y={600} farge={INDIGO} s={3} />
                <path
                    d="M 760 360 L 800 430 L 770 440 L 830 540 L 820 450 L 850 440 Z"
                    fill="#f59e0b"
                />
                <Tekst x={430} y={700} fs={42} vekt={900} farge="#92400e">
                    Jakob
                </Tekst>
                <Tekst x={430} y={752} fs={34} vekt={700} farge="#475569">
                    holdt loven strengt
                </Tekst>
                <Tekst x={1170} y={700} fs={42} vekt={900} farge={INDIGO}>
                    Paulus
                </Tekst>
                <Tekst x={1170} y={752} fs={34} vekt={700} farge="#475569">
                    arbeidet blant ikke-jøder
                </Tekst>
            </g>
        );
    }
    if (beat === 1) {
        const ord = ['kranglet', 'forhandlet', 'fant løsninger'];
        return (
            <g>
                <Overskrift>Ikke én samlet flokk</Overskrift>
                {[300, 800, 1300].map((x, k) => (
                    <motion.g
                        key={x}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + k * 0.9 }}
                    >
                        <Person x={x - 70} y={560} farge={RAV} s={1.5} />
                        <Person x={x + 70} y={560} farge={INDIGO} s={1.5} />
                        <rect
                            x={x - 190}
                            y={250}
                            width={380}
                            height={110}
                            rx={30}
                            fill="#fff"
                            stroke="#94a3b8"
                            strokeWidth={5}
                        />
                        <path d={`M ${x - 20} 358 L ${x} 400 L ${x + 20} 358 Z`} fill="#fff" />
                        <Tekst x={x} y={320} fs={42} vekt={900}>
                            {ord[k]}
                        </Tekst>
                    </motion.g>
                ))}
                <Tekst x={800} y={720} fs={38} vekt={800} farge="#475569">
                    De første kristne: mange syn
                </Tekst>
            </g>
        );
    }
    return (
        <g>
            <Overskrift>
                {beat === 4 ? 'Ulike svar, blant annet om årstall' : 'To hovedkilder'}
            </Overskrift>
            <Rull x={480} y={380} b={240} />
            <Tekst x={480} y={560} fs={42} vekt={900}>
                Brevene til Paulus
            </Tekst>
            <Rull x={1120} y={380} b={240} farge="#e7e5e4" />
            <Tekst x={1120} y={560} fs={42} vekt={900}>
                Apostlenes gjerninger
            </Tekst>
            <Vis nar={beat === 3}>
                <rect x={330} y={180} width={300} height={70} rx={35} fill={GULL} />
                <Tekst x={480} y={228} fs={36} vekt={900} farge="#fff">
                    sikrest
                </Tekst>
                {/* Tidslinje: Paulus dør, så noen tiår senere */}
                <line x1={300} x2={1300} y1={720} y2={720} stroke="#94a3b8" strokeWidth={8} />
                <circle cx={480} cy={720} r={18} fill={MORK} />
                <Tekst x={480} y={790} fs={34} vekt={800}>
                    Paulus dør
                </Tekst>
                <circle cx={1120} cy={720} r={18} fill="#78716c" />
                <Tekst x={1120} y={790} fs={34} vekt={800}>
                    skrevet noen tiår senere
                </Tekst>
            </Vis>
            <Vis nar={beat === 4}>
                <rect
                    x={380}
                    y={640}
                    width={200}
                    height={90}
                    rx={20}
                    fill="#fff"
                    stroke={MORK}
                    strokeWidth={5}
                />
                <Tekst x={480} y={700} fs={44} vekt={900}>
                    når?
                </Tekst>
                <rect
                    x={1020}
                    y={640}
                    width={200}
                    height={90}
                    rx={20}
                    fill="#fff"
                    stroke={MORK}
                    strokeWidth={5}
                />
                <Tekst x={1120} y={700} fs={44} vekt={900}>
                    når?
                </Tekst>
                <Tekst x={800} y={710} fs={90} vekt={900} farge="#dc2626">
                    ≠
                </Tekst>
                <Tekst x={800} y={830} fs={36} vekt={800} farge="#475569">
                    På noen punkter sier de ulike ting
                </Tekst>
            </Vis>
        </g>
    );
}

// ---------- skrifter ----------

/** 27 skrifter i tre rader à ni. De 13 første «ser ut som brev fra Paulus», de 7 første er sikre. */
function Bokhylle({ beat }: { beat: number }) {
    const bok = (i: number) => {
        if (beat >= 3 && i < 7) return GULL;
        if (i < 13) return INDIGO;
        return '#cbd5e1';
    };
    return (
        <g>
            {Array.from({ length: 27 }, (_, i) => {
                const rad = Math.floor(i / 9);
                const kol = i % 9;
                return (
                    <motion.rect
                        key={i}
                        x={150 + kol * 92}
                        y={200 + rad * 190}
                        width={66}
                        height={150}
                        rx={8}
                        initial={false}
                        animate={{ fill: beat >= 2 ? bok(i) : '#cbd5e1' }}
                        transition={{ duration: 0.6, delay: (i % 13) * 0.05 }}
                    />
                );
            })}
        </g>
    );
}

const SJU = [
    'Romerbrevet',
    'Første Korinterbrev',
    'Andre Korinterbrev',
    'Galaterbrevet',
    'Filipperbrevet',
    'Første Tessalonikerbrev',
    'Filemonbrevet',
];

function Skrifter({ beat }: { beat: number }) {
    if (beat <= 1) {
        return (
            <g>
                <Overskrift>
                    {beat === 0 ? 'Kontakt gjennom brev' : 'Lest høyt i menigheten'}
                </Overskrift>
                <Person x={280} y={560} farge="#8b6b4a" s={2.2} />
                <Tekst x={280} y={640} fs={38} vekt={900}>
                    Paulus
                </Tekst>
                <Vis nar={beat >= 1}>
                    <line
                        x1={420}
                        x2={1080}
                        y1={470}
                        y2={470}
                        stroke="#94a3b8"
                        strokeWidth={8}
                        strokeDasharray="20 18"
                    />
                    {[-70, 0, 70, -35, 35].map((dx, k) => (
                        <Person
                            key={k}
                            x={1300 + dx}
                            y={k < 3 ? 600 : 520}
                            farge={k % 2 ? INDIGO : RAV}
                            s={1.3}
                        />
                    ))}
                    <Tekst x={1300} y={700} fs={36} vekt={900}>
                        menigheten
                    </Tekst>
                    <Tekst x={750} y={560} fs={32} vekt={700} farge="#475569">
                        båret fram av medarbeidere
                    </Tekst>
                </Vis>
                <motion.g
                    initial={false}
                    animate={{ x: beat >= 1 ? 820 : 160, y: beat >= 1 ? -90 : -110 }}
                    transition={{ duration: 2.2, ease: 'easeInOut' }}
                >
                    <Rull x={300} y={540} b={130} />
                </motion.g>
            </g>
        );
    }
    return (
        <g>
            <Overskrift>
                {beat === 2
                    ? 'Det nye testamentet: 27 skrifter'
                    : beat === 3
                      ? 'Sju: alle forskere er enige'
                      : beat === 4
                        ? 'De sju sikre brevene'
                        : 'Skrevet på 50- og 60-tallet'}
            </Overskrift>
            <Bokhylle beat={beat} />
            <g>
                <rect x={1040} y={200} width={500} height={530} rx={26} fill="#fff" />
                {beat <= 3 && (
                    <>
                        <rect x={1080} y={250} width={44} height={44} rx={8} fill={INDIGO} />
                        <Tekst x={1145} y={287} fs={36} vekt={900} anker="start">
                            13 ser ut som
                        </Tekst>
                        <Tekst x={1145} y={332} fs={36} vekt={900} anker="start">
                            brev fra Paulus
                        </Tekst>
                        <Vis nar={beat >= 3}>
                            <rect x={1080} y={410} width={44} height={44} rx={8} fill={GULL} />
                            <Tekst x={1145} y={447} fs={36} vekt={900} anker="start">
                                7 skrev han selv,
                            </Tekst>
                            <Tekst x={1145} y={492} fs={36} vekt={900} anker="start">
                                sier alle forskere
                            </Tekst>
                        </Vis>
                        <rect x={1080} y={570} width={44} height={44} rx={8} fill="#cbd5e1" />
                        <Tekst x={1145} y={607} fs={36} vekt={800} anker="start" farge="#475569">
                            andre skrifter
                        </Tekst>
                    </>
                )}
                {beat >= 4 &&
                    SJU.map((n, k) => (
                        <motion.text
                            key={n}
                            x={1080}
                            y={268 + k * 64}
                            fontSize={36}
                            fontWeight={800}
                            fill={
                                beat === 4 && (k === 0 || k === 1 || k === 2 || k === 3)
                                    ? GULL
                                    : MORK
                            }
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.15 * k }}
                        >
                            {n}
                        </motion.text>
                    ))}
            </g>
            <Vis nar={beat >= 5}>
                <rect x={150} y={790} width={810} height={76} rx={20} fill={MORK} />
                <Tekst x={555} y={842} fs={36} vekt={800} farge="#fde68a">
                    Brevene ble samlet tidlig
                </Tekst>
            </Vis>
        </g>
    );
}

export function PaulusTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'navn';
    return (
        <div className="absolute inset-0" style={{ background: '#f5efe1' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'navn' && <Navn beat={beat} />}
                {modus === 'handverk' && <Handverk beat={beat} />}
                {modus === 'kilder' && <Kilder beat={beat} />}
                {modus === 'skrifter' && <Skrifter beat={beat} />}
            </svg>
        </div>
    );
}
