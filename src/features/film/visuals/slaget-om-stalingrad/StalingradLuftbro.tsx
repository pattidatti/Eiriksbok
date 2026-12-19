import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Luftbroen: valget i ringen (kjempe seg ut eller bli), flyene som skal frakte alt inn,
 * og stolpene som viser hvor lite som kom fram: trengte 750 til 800 tonn om dagen, lovet
 * 300, kom rundt 120.
 */

const B = 1600;
const H = 900;

const RING = { x: 1220, y: 560, r: 170 };
const BUNN = 790;
const PX_PER_TONN = 0.62;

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

function Stolpe({
    x,
    tonn,
    tekst,
    etikett,
    farge,
    topp,
}: {
    x: number;
    tonn: number;
    tekst: string;
    etikett: string;
    farge: string;
    topp?: number;
}) {
    const h = tonn * PX_PER_TONN;
    const th = (topp ?? 0) * PX_PER_TONN;
    return (
        <g>
            <motion.rect
                x={x}
                width={150}
                fill={farge}
                initial={{ y: BUNN, height: 0 }}
                animate={{ y: BUNN - h, height: h }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
            />
            {topp ? (
                <motion.rect
                    x={x}
                    width={150}
                    y={BUNN - h - th}
                    height={th}
                    fill={farge}
                    opacity={0.4}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    transition={{ delay: 1.2 }}
                />
            ) : null}
            <motion.text
                x={x + 75}
                y={BUNN - h - th - 20}
                textAnchor="middle"
                fontSize={38}
                fontWeight={900}
                fill="#0f172a"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.1 }}
            >
                {tekst}
            </motion.text>
            <text
                x={x + 75}
                y={BUNN + 50}
                textAnchor="middle"
                fontSize={36}
                fontWeight={800}
                fill="#334155"
            >
                {etikett}
            </text>
        </g>
    );
}

/** Et lite fly sett ovenfra, med en kasse under. Glir et lite stykke mot ringen i hver beat. */
function Fly({ x, y, forsinkelse = 0 }: { x: number; y: number; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ x: x - 160, opacity: 0 }}
            animate={{ x, opacity: 1 }}
            transition={{ duration: 3.5, delay: forsinkelse, ease: 'easeOut' }}
        >
            <g transform={`translate(0 ${y})`}>
                <rect x={-50} y={-9} width={100} height={18} rx={9} fill="#334155" />
                <rect x={-12} y={-60} width={24} height={120} rx={6} fill="#334155" />
                <rect x={-50} y={-26} width={14} height={52} rx={4} fill="#334155" />
                <rect x={-14} y={22} width={28} height={22} fill="#b45309" />
            </g>
        </motion.g>
    );
}

export function StalingradLuftbro({ beat }: VisualProps) {
    const valg = beat <= 1;
    const fly = beat >= 2;
    const stolper = beat >= 3;
    const vinter = beat >= 5;
    return (
        <div className="absolute inset-0" style={{ background: vinter ? '#eef2f6' : '#e6e9e3' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Snøen ligger bak alt annet */}
                <Inn vis={vinter}>
                    {Array.from({ length: 60 }, (_, i) => (
                        <circle
                            key={i}
                            cx={(i * 397) % B}
                            cy={(i * 211) % H}
                            r={4 + (i % 3)}
                            fill="#ffffff"
                            stroke="#cbd5e1"
                            strokeWidth={1}
                        />
                    ))}
                </Inn>
                {/* Ringen */}
                <circle cx={RING.x} cy={RING.y} r={RING.r} fill="#64748b" opacity={0.85} />
                <circle
                    cx={RING.x}
                    cy={RING.y}
                    r={RING.r + 14}
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth={10}
                    strokeDasharray="22 14"
                />
                <text
                    x={RING.x}
                    y={RING.y + 4}
                    textAnchor="middle"
                    fontSize={50}
                    fontWeight={900}
                    fill="#ffffff"
                >
                    6. armé
                </text>
                <text
                    x={RING.x}
                    y={RING.y + 54}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={700}
                    fill="#e2e8f0"
                >
                    omringet
                </text>

                {/* Valget */}
                {valg && (
                    <g>
                        <text
                            x={800}
                            y={120}
                            textAnchor="middle"
                            fontSize={50}
                            fontWeight={900}
                            fill="#0f172a"
                        >
                            Hva gjør Paulus?
                        </text>
                        <rect
                            x={180}
                            y={210}
                            width={460}
                            height={110}
                            rx={22}
                            fill="#ffffff"
                            stroke="#475569"
                            strokeWidth={4}
                        />
                        <text
                            x={410}
                            y={280}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={800}
                            fill="#0f172a"
                        >
                            Kjempe seg ut
                        </text>
                        <path
                            d="M 1050 520 L 700 300"
                            stroke="#475569"
                            strokeWidth={10}
                            strokeDasharray="20 12"
                        />
                        <rect
                            x={180}
                            y={380}
                            width={460}
                            height={110}
                            rx={22}
                            fill="#ffffff"
                            stroke={beat >= 1 ? '#0f172a' : '#475569'}
                            strokeWidth={beat >= 1 ? 10 : 4}
                        />
                        <text
                            x={410}
                            y={450}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={800}
                            fill="#0f172a"
                        >
                            Bli der han er
                        </text>
                        {beat >= 1 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5 }}
                            >
                                <g stroke="#dc2626" strokeWidth={12} strokeLinecap="round">
                                    <line x1={670} y1={232} x2={730} y2={292} />
                                    <line x1={730} y1={232} x2={670} y2={292} />
                                </g>
                                <rect
                                    x={180}
                                    y={540}
                                    width={460}
                                    height={90}
                                    rx={20}
                                    fill="#0f172a"
                                />
                                <text
                                    x={410}
                                    y={600}
                                    textAnchor="middle"
                                    fontSize={38}
                                    fontWeight={800}
                                    fill="#ffffff"
                                >
                                    Hitler: bli
                                </text>
                            </motion.g>
                        )}
                    </g>
                )}

                {/* Flyene */}
                {fly && beat === 2 && (
                    <g>
                        <Fly x={260} y={330} />
                        <Fly x={560} y={380} forsinkelse={0.6} />
                        <Fly x={860} y={420} forsinkelse={1.2} />
                    </g>
                )}
                {fly && beat >= 3 && <Fly key="en" x={890} y={430} />}
                <Inn vis={beat === 2}>
                    <text
                        x={560}
                        y={140}
                        textAnchor="middle"
                        fontSize={46}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        Luftbro: fly frakter alt inn
                    </text>
                    <text
                        x={560}
                        y={600}
                        textAnchor="middle"
                        fontSize={38}
                        fontWeight={700}
                        fill="#334155"
                    >
                        mat, ammunisjon og drivstoff
                    </text>
                </Inn>

                {/* Stolpene */}
                <Inn vis={stolper}>
                    <text x={120} y={140} fontSize={42} fontWeight={900} fill="#0f172a">
                        Forsyninger hver dag
                    </text>
                    <line x1={100} y1={BUNN} x2={780} y2={BUNN} stroke="#0f172a" strokeWidth={4} />
                    <Stolpe
                        x={130}
                        tonn={750}
                        topp={50}
                        tekst="750 til 800 tonn"
                        etikett="Trengte"
                        farge="#475569"
                    />
                    <Stolpe x={360} tonn={300} tekst="300 tonn" etikett="Lovet" farge="#b45309" />
                </Inn>
                <Inn vis={beat >= 4}>
                    <Stolpe
                        x={590}
                        tonn={120}
                        tekst="ca. 120 tonn"
                        etikett="Kom fram, snitt"
                        farge="#dc2626"
                    />
                </Inn>

                {/* Vinteren */}
                <Inn vis={vinter}>
                    <rect
                        x={960}
                        y={790}
                        width={520}
                        height={84}
                        rx={20}
                        fill="#ffffff"
                        stroke="#94a3b8"
                        strokeWidth={3}
                    />
                    <text
                        x={1220}
                        y={845}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill="#0f172a"
                    >
                        Sult, og vinteren kommer
                    </text>
                    <text
                        x={1220}
                        y={300}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill="#1d4ed8"
                    >
                        Store norske leksikon: urealistisk
                    </text>
                </Inn>
            </svg>
        </div>
    );
}
