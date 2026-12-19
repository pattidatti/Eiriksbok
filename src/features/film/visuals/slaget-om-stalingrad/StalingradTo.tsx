import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * To sider av samme sak, på to måter:
 * - navn: byskiltet STALINGRAD, med Hitler på den ene siden og Stalin på den andre.
 * - kilder: to leksikon side om side, som teller døde på hver sin måte.
 */

type Modus = 'navn' | 'kilder';

const B = 1600;
const H = 900;

function Inn({
    vis,
    children,
    forsinkelse = 0,
}: {
    vis: boolean;
    children: React.ReactNode;
    forsinkelse?: number;
}) {
    if (!vis) return null;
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

export function StalingradTo({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'navn';
    return (
        <div
            className="absolute inset-0"
            style={{ background: modus === 'navn' ? '#efe9dd' : '#e9eef4' }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'navn' ? <Navn beat={beat} /> : <Kilder beat={beat} />}
            </svg>
        </div>
    );
}

/* ---------------- Navnet ---------------- */

function Kort({
    x,
    y,
    b,
    h,
    farge,
    tittel,
    linjer,
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    farge: string;
    tittel: string;
    linjer: string[];
}) {
    return (
        <g>
            <rect
                x={x}
                y={y}
                width={b}
                height={h}
                rx={26}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={6}
            />
            <rect x={x} y={y} width={b} height={76} rx={26} fill={farge} />
            <rect x={x} y={y + 50} width={b} height={26} fill={farge} />
            <text
                x={x + b / 2}
                y={y + 54}
                textAnchor="middle"
                fontSize={44}
                fontWeight={900}
                fill="#ffffff"
            >
                {tittel}
            </text>
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x + b / 2}
                    y={y + 140 + i * 54}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={700}
                    fill="#0f172a"
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

function Navn({ beat }: { beat: number }) {
    const stalin = beat >= 1;
    return (
        <g>
            {/* Byskiltet */}
            <motion.g
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
            >
                <rect
                    x={390}
                    y={90}
                    width={820}
                    height={200}
                    rx={18}
                    fill="#ffffff"
                    stroke="#1e293b"
                    strokeWidth={10}
                />
                <rect
                    x={410}
                    y={110}
                    width={780}
                    height={160}
                    rx={10}
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth={3}
                />
                <text
                    x={800}
                    y={226}
                    textAnchor="middle"
                    fontSize={118}
                    fontWeight={900}
                    letterSpacing={4}
                >
                    <tspan fill={stalin ? '#b91c1c' : '#1e293b'}>STALIN</tspan>
                    <tspan fill="#1e293b">GRAD</tspan>
                </text>
            </motion.g>
            <Inn vis={beat >= 1}>
                <text
                    x={800}
                    y={370}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#7f1d1d"
                >
                    Oppkalt etter Josef Stalin, diktatoren i Sovjetunionen
                </text>
            </Inn>
            <Inn vis={beat >= 2}>
                <Kort
                    x={90}
                    y={450}
                    b={560}
                    h={300}
                    farge="#475569"
                    tittel="Hitler"
                    linjer={['Knuse «Stalins by»', '= et slag mot hele', 'landets kampvilje']}
                />
            </Inn>
            <Inn vis={beat >= 3}>
                <Kort
                    x={950}
                    y={450}
                    b={560}
                    h={300}
                    farge="#b91c1c"
                    tittel="Stalin"
                    linjer={['Ordre: byen skal', 'holdes', '«til siste mann»']}
                />
            </Inn>
            <Inn vis={beat >= 4}>
                <motion.g
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                    style={{ transformOrigin: '800px 600px' }}
                >
                    <circle
                        cx={800}
                        cy={600}
                        r={118}
                        fill="#fde68a"
                        stroke="#92400e"
                        strokeWidth={6}
                    />
                    <text
                        x={800}
                        y={590}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill="#78350f"
                    >
                        Ære
                    </text>
                    <text
                        x={800}
                        y={640}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={700}
                        fill="#78350f"
                    >
                        for begge
                    </text>
                </motion.g>
                <path d="M 650 600 L 672 600" stroke="#92400e" strokeWidth={6} />
                <path d="M 928 600 L 950 600" stroke="#92400e" strokeWidth={6} />
            </Inn>
        </g>
    );
}

/* ---------------- Kildene ---------------- */

function Dokument({
    x,
    tittel,
    tall,
    linjer,
    teller,
    visTall,
    visTeller,
    farge,
}: {
    x: number;
    tittel: string;
    tall: string;
    linjer: string[];
    teller: string[];
    visTall: boolean;
    visTeller: boolean;
    farge: string;
}) {
    const b = 620;
    return (
        <g>
            <rect x={x + 10} y={190} width={b} height={520} rx={14} fill="#cbd5e1" />
            <rect
                x={x}
                y={180}
                width={b}
                height={520}
                rx={14}
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth={3}
            />
            <text x={x + 40} y={248} fontSize={40} fontWeight={900} fill={farge}>
                {tittel}
            </text>
            <line x1={x + 40} y1={272} x2={x + b - 40} y2={272} stroke="#cbd5e1" strokeWidth={4} />
            {!visTall && (
                <text
                    x={x + b / 2}
                    y={470}
                    textAnchor="middle"
                    fontSize={150}
                    fontWeight={900}
                    fill="#cbd5e1"
                >
                    ?
                </text>
            )}
            <Inn vis={visTall}>
                <text x={x + 40} y={380} fontSize={74} fontWeight={900} fill="#0f172a">
                    {tall}
                </text>
                {linjer.map((l, i) => (
                    <text
                        key={i}
                        x={x + 40}
                        y={446 + i * 48}
                        fontSize={36}
                        fontWeight={700}
                        fill="#334155"
                    >
                        {l}
                    </text>
                ))}
            </Inn>
            <Inn vis={visTeller}>
                <rect
                    x={x + 30}
                    y={600}
                    width={b - 60}
                    height={80}
                    rx={16}
                    fill={farge}
                    opacity={0.12}
                />
                {teller.map((l, i) => (
                    <text
                        key={i}
                        x={x + 50}
                        y={634 + i * 36}
                        fontSize={30}
                        fontWeight={800}
                        fill={farge}
                    >
                        {l}
                    </text>
                ))}
            </Inn>
        </g>
    );
}

function Kilder({ beat }: { beat: number }) {
    return (
        <g>
            <text x={800} y={110} textAnchor="middle" fontSize={56} fontWeight={900} fill="#0f172a">
                Hvor mange døde?
            </text>
            <Dokument
                x={120}
                tittel="Store norske leksikon"
                tall="ca. 140 000"
                linjer={['tyske og rumenske', 'soldater drept']}
                teller={['Teller: bare de drepte']}
                visTall={beat >= 1}
                visTeller={beat >= 3}
                farge="#1d4ed8"
            />
            <Dokument
                x={860}
                tittel="Britannica"
                tall="over 800 000"
                linjer={['på tysk side: drept, såret,', 'tatt til fange eller savnet']}
                teller={['Teller: drepte, sårede,', 'fanger og savnede']}
                visTall={beat >= 2}
                visTeller={beat >= 3}
                farge="#9a3412"
            />
            <Inn vis={beat >= 3} forsinkelse={0.6}>
                <rect x={450} y={760} width={700} height={84} rx={42} fill="#0f172a" />
                <text
                    x={800}
                    y={816}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={800}
                    fill="#ffffff"
                >
                    Tall fra krig er ofte anslag
                </text>
            </Inn>
        </g>
    );
}
