import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { frø } from './felles3d';

/**
 * Generasjonene i 1968, tegnet i 2D, i tre modus:
 * «flere»: mange barn etter krigen, skoler som bygges, studenter som skyter i været, og til slutt
 * stolpene for Norge: fire og en halv gang så mange eksamener i 1975 som i 1960.
 * «klofta»: foreldrene med krise og krig bak seg, barna med trygge tider, og kløften mellom dem.
 * «norge»: maoistene, den typiske norske 68-eren og foreldrenes stemme. Kløften blir smal.
 */

type Modus = 'flere' | 'klofta' | 'norge';
const B = 1600;
const H = 900;

const FORELDER = '#1d4ed8';
const UNG = '#ea580c';

function Inn({ children, forsinkelse = 0.2 }: { children: React.ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** En enkel figur: hode og kropp. */
function Figur({ x, y, farge, s = 1 }: { x: number; y: number; farge: string; s?: number }) {
    return (
        <g>
            <circle cx={x} cy={y - 150 * s} r={42 * s} fill="#f1c9a5" />
            <path
                d={`M ${x - 70 * s} ${y} Q ${x - 70 * s} ${y - 100 * s} ${x} ${y - 100 * s} Q ${x + 70 * s} ${y - 100 * s} ${x + 70 * s} ${y} Z`}
                fill={farge}
            />
        </g>
    );
}

/** Et kort med tekst. Bredden regnes ut fra den lengste linja. */
function Kort({
    x,
    y,
    linjer,
    fs = 40,
    bakgrunn = '#ffffff',
    farge = '#0f172a',
    midt = true,
}: {
    x: number;
    y: number;
    linjer: string[];
    fs?: number;
    bakgrunn?: string;
    farge?: string;
    midt?: boolean;
}) {
    const b = Math.max(...linjer.map((l) => l.length)) * fs * 0.6 + 56;
    const h = linjer.length * fs * 1.25 + 36;
    const x0 = midt ? x - b / 2 : x;
    return (
        <g>
            <rect
                x={x0}
                y={y}
                width={b}
                height={h}
                rx={22}
                fill={bakgrunn}
                stroke="#cbd5e1"
                strokeWidth={2}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x0 + b / 2}
                    y={y + 18 + fs * 1.25 * (i + 0.5)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={fs}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? farge : '#475569'}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

function Tittel({ tekst }: { tekst: string }) {
    return (
        <motion.text
            key={tekst}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            x={B / 2}
            y={90}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={54}
            fontWeight={900}
            fill="#0f172a"
        >
            {tekst}
        </motion.text>
    );
}

/** Kløften: en sikksakk-revne i bakken mellom to sider. */
function Kloft({ x, bredde }: { x: number; bredde: number }) {
    const pkt: string[] = [];
    for (let i = 0; i <= 8; i++) {
        const y = 520 + i * 45;
        const dx = (i % 2 === 0 ? -1 : 1) * bredde * 0.16;
        pkt.push(`${x - bredde / 2 + dx} ${y}`);
    }
    const hoyre: string[] = [];
    for (let i = 8; i >= 0; i--) {
        const y = 520 + i * 45;
        const dx = (i % 2 === 0 ? -1 : 1) * bredde * 0.16;
        hoyre.push(`${x + bredde / 2 + dx} ${y}`);
    }
    return (
        <motion.path
            initial={{ opacity: 0, scaleX: 0.2 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 1 }}
            style={{ transformOrigin: `${x}px 700px` }}
            d={`M ${pkt.join(' L ')} L ${hoyre.join(' L ')} Z`}
            fill="#1c1917"
        />
    );
}

function Flere({ beat }: { beat: number }) {
    if (beat >= 3) {
        const bunn = 760;
        const enhet = 110;
        return (
            <>
                <Tittel tekst="Norge: eksamen fra universitetet, 1960 og 1975" />
                <line x1={420} y1={bunn} x2={1180} y2={bunn} stroke="#334155" strokeWidth={4} />
                <motion.rect
                    x={520}
                    width={200}
                    fill="#94a3b8"
                    initial={{ y: bunn, height: 0 }}
                    animate={{ y: bunn - enhet, height: enhet }}
                    transition={{ duration: 1, delay: 0.3 }}
                />
                <motion.rect
                    x={880}
                    width={200}
                    fill="#ea580c"
                    initial={{ y: bunn, height: 0 }}
                    animate={{ y: bunn - enhet * 4.5, height: enhet * 4.5 }}
                    transition={{ duration: 1.6, delay: 0.9 }}
                />
                <text
                    x={620}
                    y={bunn + 50}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    1960
                </text>
                <text
                    x={980}
                    y={bunn + 50}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    1975
                </text>
                <Inn forsinkelse={2.4}>
                    <text
                        x={980}
                        y={bunn - enhet * 4.5 - 40}
                        textAnchor="middle"
                        fontSize={50}
                        fontWeight={900}
                        fill="#9a3412"
                    >
                        4,5 ganger så mange i 1975
                    </text>
                </Inn>
            </>
        );
    }
    return (
        <>
            <Tittel tekst="Hvorfor så mange unge?" />
            <Inn>
                {Array.from({ length: 140 }, (_, i) => (
                    <circle
                        key={i}
                        cx={110 + frø(i) * 380}
                        cy={250 + frø(i + 300) * 340}
                        r={15}
                        fill={i % 2 === 0 ? '#f9a8d4' : '#93c5fd'}
                        stroke="#ffffff"
                        strokeWidth={2}
                    />
                ))}
                <Kort x={300} y={640} linjer={['Svært mange barn', 'etter krigen']} fs={38} />
            </Inn>
            {beat >= 1 && (
                <Inn>
                    <motion.path
                        d="M 600 560 L 700 520 L 790 470 L 880 400 L 980 330"
                        fill="none"
                        stroke="#15803d"
                        strokeWidth={12}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.2, delay: 0.3 }}
                    />
                    {[640, 790, 940].map((x) => (
                        <g key={x}>
                            <rect
                                x={x - 50}
                                y={470 + (x === 640 ? 40 : 0)}
                                width={100}
                                height={110 - (x === 640 ? 40 : 0)}
                                fill="#e7d4b5"
                                stroke="#a16207"
                                strokeWidth={3}
                            />
                            <path
                                d={`M ${x - 62} ${470 + (x === 640 ? 40 : 0)} L ${x} ${425 + (x === 640 ? 40 : 0)} L ${x + 62} ${470 + (x === 640 ? 40 : 0)} Z`}
                                fill="#b45309"
                            />
                        </g>
                    ))}
                    <Kort
                        x={790}
                        y={640}
                        linjer={['Økonomien vokser', 'skoler bygges ut']}
                        fs={38}
                    />
                </Inn>
            )}
            {beat >= 2 && (
                <Inn>
                    {Array.from({ length: 70 }, (_, i) => (
                        <circle
                            key={i}
                            cx={1150 + frø(i + 40) * 340}
                            cy={420 + frø(i + 700) * 170}
                            r={13}
                            fill="#ea580c"
                            stroke="#ffffff"
                            strokeWidth={2}
                        />
                    ))}
                    <motion.path
                        d="M 1320 400 L 1320 230 M 1270 280 L 1320 220 L 1370 280"
                        fill="none"
                        stroke="#9a3412"
                        strokeWidth={16}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9, delay: 0.5 }}
                    />
                    <Kort x={1320} y={640} linjer={['1960-tallet:', 'studenter i været']} fs={38} />
                </Inn>
            )}
        </>
    );
}

function Klofta({ beat }: { beat: number }) {
    return (
        <>
            <Tittel tekst={beat >= 2 ? 'Generasjonskløften' : 'To generasjoner'} />
            <rect x={0} y={700} width={B} height={200} fill="#d6c7a8" />
            <Figur x={400} y={700} farge={FORELDER} />
            <text x={400} y={760} textAnchor="middle" fontSize={40} fontWeight={800} fill="#1e3a8a">
                Foreldrene
            </text>
            <Kort
                x={270}
                y={170}
                linjer={['1930-tallet', 'hard krise']}
                fs={38}
                bakgrunn="#e5e7eb"
            />
            <Kort x={540} y={300} linjer={['Krigen']} fs={40} bakgrunn="#9ca3af" farge="#111827" />
            {beat >= 1 && (
                <Inn>
                    <circle cx={1380} cy={230} r={60} fill="#fde047" />
                    <Figur x={1200} y={700} farge={UNG} />
                    <text
                        x={1200}
                        y={760}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill="#9a3412"
                    >
                        Barna
                    </text>
                    <Kort
                        x={1130}
                        y={180}
                        linjer={['Trygge, gode tider']}
                        fs={38}
                        bakgrunn="#fef9c3"
                    />
                </Inn>
            )}
            {beat >= 2 && <Kloft x={800} bredde={110} />}
            {beat === 2 && (
                <Inn forsinkelse={0.8}>
                    <Kort
                        x={400}
                        y={800}
                        linjer={['Mange foreldre: urolige']}
                        fs={36}
                        bakgrunn="#dbeafe"
                    />
                </Inn>
            )}
            {beat >= 3 && (
                <Inn>
                    {['Foreldre', 'Lærere', 'Ledere'].map((t, i) => (
                        <g key={t}>
                            <Kort
                                x={1010 + i * 190}
                                y={300}
                                linjer={[t]}
                                fs={34}
                                bakgrunn="#e0e7ff"
                            />
                        </g>
                    ))}
                    <Kort
                        x={1230}
                        y={786}
                        linjer={['De unge: mer personlig frihet', 'vil slippe at de bestemmer alt']}
                        fs={30}
                        bakgrunn="#ffedd5"
                        farge="#9a3412"
                    />
                </Inn>
            )}
        </>
    );
}

function Norge({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <Tittel tekst="Norske studenter" />
                <rect x={0} y={700} width={B} height={200} fill="#d6c7a8" />
                <Figur x={800} y={700} farge="#b91c1c" />
                <path d="M 860 520 L 980 470 L 980 590 Z" fill="#7f1d1d" />
                <Kort
                    x={800}
                    y={180}
                    linjer={['Maoister', 'tilhengere av Mao']}
                    fs={40}
                    bakgrunn="#fee2e2"
                    farge="#7f1d1d"
                />
                <Kort x={800} y={760} linjer={['Få, men svært aktive']} fs={38} />
            </>
        );
    }
    const studentX = beat >= 3 ? 1100 : 800;
    return (
        <>
            <Tittel
                tekst={
                    beat >= 4
                        ? 'Kløften i Norge: mindre enn mange trodde'
                        : 'Den typiske norske 68-eren'
                }
            />
            <rect x={0} y={700} width={B} height={200} fill="#d6c7a8" />
            <motion.g
                initial={false}
                animate={{ x: studentX - 800 }}
                transition={{ duration: 0.9 }}
            >
                <Figur x={800} y={700} farge={UNG} />
            </motion.g>
            {beat <= 2 && (
                <Inn>
                    <Kort x={330} y={250} linjer={['Sosialist']} fs={40} bakgrunn="#fee2e2" />
                    <Kort
                        x={330}
                        y={380}
                        linjer={['Går i demonstrasjoner']}
                        fs={40}
                        bakgrunn="#ffedd5"
                    />
                    <Kort x={1270} y={300} linjer={['Fredelig']} fs={40} bakgrunn="#dcfce7" />
                </Inn>
            )}
            {beat === 2 && (
                <Inn forsinkelse={0.4}>
                    <Kort
                        x={800}
                        y={760}
                        linjer={['Med i opprøret: flere menn enn kvinner']}
                        fs={38}
                        bakgrunn="#e0e7ff"
                    />
                </Inn>
            )}
            {beat >= 3 && (
                <Inn>
                    <Figur x={340} y={700} farge={FORELDER} s={0.9} />
                    <Figur x={520} y={700} farge={FORELDER} s={0.9} />
                    <rect
                        x={380}
                        y={330}
                        width={100}
                        height={80}
                        rx={8}
                        fill="#ffffff"
                        stroke="#1e3a8a"
                        strokeWidth={5}
                    />
                    <rect x={408} y={318} width={44} height={14} fill="#1e3a8a" />
                    <text
                        x={430}
                        y={760}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill="#1e3a8a"
                    >
                        Foreldrene
                    </text>
                    {beat === 3 && (
                        <>
                            <motion.path
                                d="M 640 470 Q 820 380 960 470"
                                fill="none"
                                stroke="#334155"
                                strokeWidth={10}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1, delay: 0.5 }}
                            />
                            <path d="M 960 470 L 925 440 L 935 485 Z" fill="#334155" />
                            <Kort
                                x={800}
                                y={170}
                                linjer={[
                                    'Betydde mest for om en student',
                                    'ble radikal: hva foreldrene stemte',
                                ]}
                                fs={40}
                                bakgrunn="#e0e7ff"
                            />
                        </>
                    )}
                </Inn>
            )}
            {beat >= 4 && <Kloft x={800} bredde={26} />}
        </>
    );
}

export function UngdomGenerasjoner({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'flere';
    return (
        <div className="absolute inset-0" style={{ background: '#f8f4ec' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'flere' && <Flere beat={beat} />}
                {modus === 'klofta' && <Klofta beat={beat} />}
                {modus === 'norge' && <Norge beat={beat} />}
            </svg>
        </div>
    );
}
