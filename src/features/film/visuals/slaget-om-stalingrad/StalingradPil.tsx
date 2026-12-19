import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Artikkelens bilde av flankene: en lang pil som peker inn mot byen. Spissen er sterk,
 * sidene er tynne. To røde armer slår gjennom sidene bak spissen og klemmer sammen som en
 * knipetang.
 */

const B = 1600;
const H = 900;

const BY = { x: 1330, y: 450 };

export function StalingradPil({ beat }: VisualProps) {
    const sterk = beat >= 1;
    const armer = beat >= 2;
    const lukket = beat >= 3;
    const tegnet = lukket ? 1 : 0.78;
    return (
        <div className="absolute inset-0" style={{ background: '#f3efe6' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Byen */}
                <circle
                    cx={BY.x}
                    cy={BY.y}
                    r={64}
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth={6}
                />
                <circle cx={BY.x} cy={BY.y} r={14} fill="#0f172a" />
                <text
                    x={BY.x}
                    y={BY.y + 116}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    Byen
                </text>

                {/* Skaftet: sidene er flankene */}
                <rect x={170} y={400} width={850} height={100} fill="#94a3b8" />
                <motion.rect
                    x={170}
                    y={392}
                    width={850}
                    height={16}
                    fill="#f59e0b"
                    animate={{ opacity: sterk ? 0.55 : 1 }}
                />
                <motion.rect
                    x={170}
                    y={492}
                    width={850}
                    height={16}
                    fill="#f59e0b"
                    animate={{ opacity: sterk ? 0.55 : 1 }}
                />
                {/* Spissen */}
                <motion.polygon
                    points="1020,300 1250,450 1020,600"
                    animate={{ fill: sterk ? '#1e293b' : '#94a3b8' }}
                    transition={{ duration: 0.8 }}
                />

                <text
                    x={560}
                    y={366}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#b45309"
                >
                    {sterk ? 'Siden: tynn' : 'Flanke'}
                </text>
                <text
                    x={560}
                    y={562}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#b45309"
                >
                    {sterk ? 'Siden: tynn' : 'Flanke'}
                </text>
                {sterk && (
                    <motion.text
                        x={1110}
                        y={200}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill="#1e293b"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        Spissen: sterk
                    </motion.text>
                )}

                {/* Knipetangen */}
                {armer && (
                    <g>
                        <motion.path
                            d="M 480 120 C 760 110 900 180 920 392"
                            fill="none"
                            stroke="#dc2626"
                            strokeWidth={30}
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: tegnet }}
                            transition={{ duration: 1.6, ease: 'easeInOut' }}
                        />
                        <motion.path
                            d="M 480 780 C 760 790 900 720 920 508"
                            fill="none"
                            stroke="#dc2626"
                            strokeWidth={30}
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: tegnet }}
                            transition={{ duration: 1.6, ease: 'easeInOut' }}
                        />
                        <text x={470} y={84} fontSize={38} fontWeight={800} fill="#b91c1c">
                            Angrep nord
                        </text>
                        <text x={470} y={846} fontSize={38} fontWeight={800} fill="#b91c1c">
                            Angrep sør
                        </text>
                    </g>
                )}
                {lukket && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.2, duration: 0.6 }}
                    >
                        <rect x={905} y={380} width={30} height={140} rx={8} fill="#dc2626" />
                        <ellipse
                            cx={1150}
                            cy={450}
                            rx={300}
                            ry={230}
                            fill="none"
                            stroke="#dc2626"
                            strokeWidth={6}
                            strokeDasharray="18 12"
                        />
                        <text
                            x={1150}
                            y={730}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={900}
                            fill="#b91c1c"
                        >
                            Spissen er fanget
                        </text>
                    </motion.g>
                )}
                {lukket && <Knipetang />}
            </svg>
        </div>
    );
}

/** En enkel knipetang: to håndtak som krysser hverandre og to kjever som møtes. */
function Knipetang() {
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            style={{ transformOrigin: '220px 250px' }}
        >
            <rect
                x={70}
                y={150}
                width={330}
                height={220}
                rx={24}
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth={3}
            />
            <g stroke="#334155" strokeWidth={14} strokeLinecap="round" fill="none">
                <path d="M 110 200 Q 200 236 250 258 L 330 238" />
                <path d="M 110 316 Q 200 280 250 258 L 330 278" />
            </g>
            <circle cx={250} cy={258} r={10} fill="#ffffff" stroke="#334155" strokeWidth={5} />
            <text x={235} y={352} textAnchor="middle" fontSize={32} fontWeight={800} fill="#334155">
                knipetang
            </text>
        </motion.g>
    );
}
