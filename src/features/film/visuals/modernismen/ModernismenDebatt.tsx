import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Lapp } from './Lapp';

/**
 * Striden om de nye diktene, og hele perioden på en tidslinje (SVG 1600x900).
 * «debatt»: tungetaledebatten 1953-1955. Kritikerne til venstre, forsvarerne til høyre,
 * radiomikrofonen i midten.
 * «tid»: modernismen fra 1890 til 1970, Profil-kretsen, og i dag side om side.
 */

type Modus = 'debatt' | 'tid';

const B = 1600;
const H = 900;

export function ModernismenDebatt({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'debatt';
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: modus === 'debatt' ? '#f3eee4' : '#eef2f7' }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
                {modus === 'debatt' ? <Debatt beat={beat} /> : <Tid beat={beat} />}
            </svg>
        </div>
    );
}

function Inn({ children, forsinkelse = 0 }: { children: React.ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** En person som byste: hode og skuldre, med navn under. */
function Person({
    x,
    y,
    navn,
    farge,
    dempet = false,
}: {
    x: number;
    y: number;
    navn: string;
    farge: string;
    dempet?: boolean;
}) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: dempet ? 0.35 : 1 }}
            transition={{ duration: 0.6 }}
        >
            <path
                d={`M ${x - 80} ${y + 120} Q ${x - 80} ${y + 30} ${x} ${y + 30} Q ${x + 80} ${y + 30} ${x + 80} ${y + 120} Z`}
                fill={farge}
            />
            <circle cx={x} cy={y - 20} r={46} fill="#f1c9a5" />
            <text
                x={x}
                y={y + 170}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill="#0f172a"
            >
                {navn}
            </text>
        </motion.g>
    );
}

/** Et kort med tekst over flere linjer. */
function Kort({
    x,
    y,
    b,
    linjer,
    fyll,
    farge,
    fs = 30,
}: {
    x: number;
    y: number;
    b: number;
    linjer: string[];
    fyll: string;
    farge: string;
    fs?: number;
}) {
    const h = linjer.length * fs * 1.35 + fs;
    return (
        <g>
            <rect x={x} y={y} width={b} height={h} rx={18} fill={fyll} />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x + b / 2}
                    y={y + fs * 1.3 + i * fs * 1.35}
                    textAnchor="middle"
                    fontSize={fs}
                    fontWeight={800}
                    fill={farge}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

function Debatt({ beat }: { beat: number }) {
    const ar = [
        { x: 330, tekst: '1953', fra: 0 },
        { x: 800, tekst: 'Høsten 1954', fra: 2 },
        { x: 1270, tekst: 'Januar 1955', fra: 4 },
    ];
    const radio = beat >= 4;
    return (
        <g>
            {/* Tidslinja nederst */}
            <line x1={160} y1={840} x2={1440} y2={840} stroke="#94a3b8" strokeWidth={6} />
            {ar.map((a) => (
                <g key={a.tekst} opacity={beat >= a.fra ? 1 : 0.5}>
                    <circle cx={a.x} cy={840} r={14} fill={beat >= a.fra ? '#b45309' : '#94a3b8'} />
                    <text
                        x={a.x}
                        y={810}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={800}
                        fill="#0f172a"
                    >
                        {a.tekst}
                    </text>
                </g>
            ))}

            {/* Venstre side: kritikerne */}
            <text x={330} y={70} textAnchor="middle" fontSize={34} fontWeight={900} fill="#991b1b">
                Kritikerne
            </text>
            <text
                x={1270}
                y={70}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill={beat >= 3 ? '#0f766e' : '#64748b'}
            >
                Forsvarerne
            </text>
            <Person x={190} y={260} navn="Arnulf Øverland" farge="#7f1d1d" />
            {beat >= 2 && (
                <Person x={530} y={260} navn="André Bjerke" farge="#9a3412" dempet={radio} />
            )}
            {beat >= 3 && (
                <Person x={1080} y={260} navn="Paal Brekke" farge="#0f766e" dempet={radio} />
            )}
            {radio && <Person x={1410} y={260} navn="Claes Gill" farge="#115e59" />}

            {beat === 0 && (
                <Inn forsinkelse={0.5}>
                    <Kort
                        x={80}
                        y={490}
                        b={520}
                        linjer={['Foredrag:', '«Tungetale fra parnasset»']}
                        fyll="#7f1d1d"
                        farge="#ffffff"
                        fs={32}
                    />
                </Inn>
            )}
            {beat === 1 && (
                <Inn forsinkelse={0.3}>
                    {/* Snakkeboble med lyder ingen forstår */}
                    <path
                        d="M 340 140 H 900 A 24 24 0 0 1 924 164 V 300 A 24 24 0 0 1 900 324 H 420 L 330 380 L 370 324 H 340 A 24 24 0 0 1 316 300 V 164 A 24 24 0 0 1 340 140 Z"
                        fill="#ffffff"
                        stroke="#7f1d1d"
                        strokeWidth={5}
                    />
                    <path
                        d="M 360 232 q 20 -40 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0"
                        fill="none"
                        stroke="#475569"
                        strokeWidth={6}
                    />
                    <Kort
                        x={80}
                        y={490}
                        b={640}
                        linjer={[
                            'Tungetale: lyder ingen forstår',
                            'Øverland: modernistisk kunst',
                            'er meningsløst snakk',
                        ]}
                        fyll="#fee2e2"
                        farge="#7f1d1d"
                    />
                </Inn>
            )}
            {beat === 2 && (
                <Inn forsinkelse={0.6}>
                    <Kort
                        x={80}
                        y={490}
                        b={660}
                        linjer={[
                            'Bjerke i VG om Erling Christie:',
                            '«Billedbruken er det rene kaos.»',
                        ]}
                        fyll="#7f1d1d"
                        farge="#ffffff"
                        fs={32}
                    />
                </Inn>
            )}
            {beat === 3 && (
                <Inn forsinkelse={0.5}>
                    <Kort
                        x={880}
                        y={490}
                        b={660}
                        linjer={[
                            'Brekke forsvarer Christie:',
                            'diktene viser sammenhenger',
                            'et praktisk blikk ikke ser',
                        ]}
                        fyll="#ccfbf1"
                        farge="#134e4a"
                        fs={30}
                    />
                </Inn>
            )}
            {radio && (
                <Inn forsinkelse={0.4}>
                    {/* Radiomikrofon i midten */}
                    <rect x={760} y={200} width={80} height={150} rx={40} fill="#334155" />
                    {[0, 1, 2, 3].map((i) => (
                        <line
                            key={i}
                            x1={770}
                            y1={235 + i * 28}
                            x2={830}
                            y2={235 + i * 28}
                            stroke="#94a3b8"
                            strokeWidth={4}
                        />
                    ))}
                    <rect x={792} y={350} width={16} height={110} fill="#334155" />
                    <rect x={730} y={460} width={140} height={20} rx={8} fill="#334155" />
                    <Lapp
                        x={800}
                        y={150}
                        tekst="NRK radio"
                        fs={34}
                        fyll="#0f172a"
                        farge="#ffffff"
                    />
                    <Kort
                        x={420}
                        y={540}
                        b={760}
                        linjer={['«Modernismen, tungetale eller kunst?»']}
                        fyll="#0f172a"
                        farge="#fde68a"
                        fs={34}
                    />
                </Inn>
            )}
        </g>
    );
}

/* ---------------- Tidslinja ---------------- */

const X0 = 120;
const X1 = 1300;
const xFor = (ar: number) => X0 + ((ar - 1890) / 80) * (X1 - X0);

const HENDELSER = [
    { ar: 1893, tekst: 'Digte', over: true },
    { ar: 1922, tekst: 'Ulysses', over: false },
    { ar: 1933, tekst: 'Jord og jern', over: true },
    { ar: 1949, tekst: 'Det golde landet', over: false },
    { ar: 1955, tekst: 'Radiodebatten', over: true },
];

function Tid({ beat }: { beat: number }) {
    const y = 470;
    return (
        <g>
            <text x={800} y={80} textAnchor="middle" fontSize={50} fontWeight={900} fill="#0f172a">
                {beat >= 3
                    ? 'I dag: side om side'
                    : beat === 2
                      ? 'Etter 1970'
                      : 'Profil-kretsen, 1960-tallet'}
            </text>
            {/* Modernismens periode som et bånd */}
            <rect
                x={xFor(1890)}
                y={y - 30}
                width={xFor(1970) - xFor(1890)}
                height={60}
                rx={30}
                fill="#99f6e4"
                opacity={beat >= 2 ? 0.5 : 1}
            />
            <text x={xFor(1890) + 20} y={y + 12} fontSize={30} fontWeight={900} fill="#134e4a">
                Modernismen
            </text>
            {[1890, 1910, 1930, 1950, 1970].map((a) => (
                <text
                    key={a}
                    x={xFor(a)}
                    y={y + 80}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={700}
                    fill="#475569"
                >
                    {a}
                </text>
            ))}
            {HENDELSER.map((h) => (
                <g key={h.ar} opacity={0.85}>
                    <line
                        x1={xFor(h.ar)}
                        y1={y + (h.over ? -30 : 30)}
                        x2={xFor(h.ar)}
                        y2={y + (h.over ? -90 : 140)}
                        stroke="#64748b"
                        strokeWidth={3}
                    />
                    <text
                        x={xFor(h.ar)}
                        y={y + (h.over ? -102 : 172)}
                        textAnchor="middle"
                        fontSize={26}
                        fontWeight={700}
                        fill="#334155"
                    >
                        {h.tekst} {h.ar}
                    </text>
                </g>
            ))}
            {/* Profil på 1960-tallet */}
            <motion.rect
                x={xFor(1960)}
                y={y - 44}
                width={xFor(1970) - xFor(1960)}
                height={88}
                rx={14}
                fill="#0f766e"
                initial={{ opacity: 0 }}
                animate={{ opacity: beat <= 1 ? 1 : 0.4 }}
                transition={{ duration: 0.6 }}
            />
            {beat <= 1 && (
                <Inn forsinkelse={0.3}>
                    <Lapp
                        x={xFor(1965) - 60}
                        y={y - 170}
                        tekst="Profil-kretsen"
                        fs={36}
                        fyll="#0f766e"
                        farge="#ffffff"
                    />
                </Inn>
            )}
            {beat === 1 && (
                <Inn forsinkelse={0.4}>
                    <Kort
                        x={700}
                        y={720}
                        b={600}
                        linjer={['Dikt: Jan Erik Vold, Einar Økland', 'Romaner: Dag Solstad']}
                        fyll="#ffffff"
                        farge="#0f172a"
                        fs={30}
                    />
                </Inn>
            )}
            {beat === 2 && (
                <Inn forsinkelse={0.3}>
                    <line
                        x1={xFor(1970)}
                        y1={y - 120}
                        x2={xFor(1970)}
                        y2={y + 45}
                        stroke="#0f172a"
                        strokeWidth={6}
                    />
                    <Kort
                        x={xFor(1970) - 560}
                        y={720}
                        b={620}
                        linjer={['Etter 1970: ikke lenger', 'den store retningen']}
                        fyll="#0f172a"
                        farge="#ffffff"
                        fs={32}
                    />
                </Inn>
            )}
            {beat >= 3 && (
                <Inn forsinkelse={0.2}>
                    {[
                        { navn: 'modernistisk', farge: '#0f766e' },
                        { navn: 'realistisk', farge: '#475569' },
                        { navn: 'romantisk', farge: '#be185d' },
                    ].map((s, i) => (
                        <g key={s.navn}>
                            <motion.rect
                                x={xFor(1970) + 10}
                                y={y - 150 + i * 56}
                                height={44}
                                rx={22}
                                fill={s.farge}
                                initial={{ width: 0 }}
                                animate={{ width: 210 }}
                                transition={{ duration: 1, delay: 0.3 + i * 0.3 }}
                            />
                            <text
                                x={xFor(1970) + 115}
                                y={y - 120 + i * 56}
                                textAnchor="middle"
                                fontSize={24}
                                fontWeight={800}
                                fill="#ffffff"
                            >
                                {s.navn}
                            </text>
                        </g>
                    ))}
                    <Kort
                        x={700}
                        y={720}
                        b={680}
                        linjer={[
                            'Modernistisk, realistisk, romantisk:',
                            'mange måter å skrive på i dag',
                        ]}
                        fyll="#ffffff"
                        farge="#0f172a"
                        fs={30}
                    />
                    <text
                        x={xFor(1970) + 115}
                        y={y + 55}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        i dag
                    </text>
                </Inn>
            )}
        </g>
    );
}
