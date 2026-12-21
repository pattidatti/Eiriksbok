import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';
import { ElektroniskOverskrift } from './ElektroniskOverskrift';

/**
 * Techno-takten: fire slag i hver takt, tempoet (120 til 150 slag i minuttet), basstromma på
 * hvert slag (four-on-the-floor), og house og trance med samme grunnrytme.
 */

const B = 1600;
const H = 900;

const OVERSKRIFTER = [
    'Firedelt takt',
    'Tempo: vanligvis 120 til 150 slag i minuttet',
    'Four-on-the-floor',
    'Samme grunnrytme',
];

const LILLA = '#a78bfa';
const MORK = '#1e1b4b';

function Tromme({ x, y, r, forsinkelse }: { x: number; y: number; r: number; forsinkelse: number }) {
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: forsinkelse, type: 'spring', stiffness: 260, damping: 18 }}
            style={{ transformOrigin: `${x}px ${y}px` }}
        >
            <circle cx={x} cy={y} r={r} fill="#f8fafc" stroke="#facc15" strokeWidth={r * 0.14} />
            <circle cx={x} cy={y} r={r * 0.35} fill="#facc15" />
        </motion.g>
    );
}

function Tempometer() {
    // Skala uten tall i endene: bare området 120 til 150 er merket.
    const x0 = 300;
    const x1 = 1300;
    const a = 650;
    const b = 950;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <rect x={x0} y={680} width={x1 - x0} height={40} rx={20} fill="#312e81" />
            <motion.rect
                x={a}
                y={680}
                height={40}
                rx={20}
                fill="#facc15"
                initial={{ width: 0 }}
                animate={{ width: b - a }}
                transition={{ duration: 1, delay: 0.6 }}
            />
            <text x={x0 - 30} y={712} fontSize={40} fontWeight={800} fill="#c7d2fe" textAnchor="end">
                roligere
            </text>
            <text x={x1 + 30} y={712} fontSize={40} fontWeight={800} fill="#c7d2fe" textAnchor="start">
                raskere
            </text>
            <text x={a} y={790} fontSize={48} fontWeight={900} fill="#fde68a" textAnchor="middle">
                120
            </text>
            <text x={b} y={790} fontSize={48} fontWeight={900} fill="#fde68a" textAnchor="middle">
                150
            </text>
            <text x={(a + b) / 2} y={855} fontSize={38} fontWeight={800} fill="#e0e7ff" textAnchor="middle">
                slag i minuttet
            </text>
        </motion.g>
    );
}

export function ElektroniskTakt({ beat }: VisualProps) {
    const overskrift = OVERSKRIFTER[Math.min(beat, OVERSKRIFTER.length - 1)];
    const enRad = beat <= 2;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: MORK }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                {enRad && (
                    <g>
                        {[0, 1, 2, 3].map((i) => {
                            const x = 230 + i * 300;
                            return (
                                <motion.g
                                    key={i}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: beat === 0 ? 0.3 + i * 0.45 : 0 }}
                                >
                                    <rect
                                        x={x}
                                        y={beat === 1 ? 230 : 260}
                                        width={240}
                                        height={beat === 1 ? 190 : 240}
                                        rx={26}
                                        fill={beat === 2 ? '#4c1d95' : '#312e81'}
                                        stroke={LILLA}
                                        strokeWidth={6}
                                    />
                                    <text
                                        x={x + 120}
                                        y={beat === 1 ? 350 : 340}
                                        fontSize={beat === 1 ? 70 : 60}
                                        fontWeight={900}
                                        fill="#e0e7ff"
                                        textAnchor="middle"
                                    >
                                        {i + 1}
                                    </text>
                                    {beat === 2 && <Tromme x={x + 120} y={430} r={46} forsinkelse={0.4 + i * 0.4} />}
                                </motion.g>
                            );
                        })}
                        {beat === 0 && (
                            <text x={800} y={640} fontSize={44} fontWeight={800} fill="#e0e7ff" textAnchor="middle">
                                fire slag i hver takt
                            </text>
                        )}
                        {beat === 1 && <Tempometer />}
                        {beat === 2 && (
                            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }}>
                                <text x={800} y={630} fontSize={44} fontWeight={800} fill="#fde68a" textAnchor="middle">
                                    basstromme på hvert slag
                                </text>
                                {/* Stort sett uten sang: en mikrofon med et kryss ved siden av. */}
                                <g transform="translate(620 700)">
                                    <rect x={-22} y={0} width={44} height={80} rx={22} fill="#cbd5e1" />
                                    <rect x={-6} y={80} width={12} height={60} fill="#94a3b8" />
                                    <path d="M 50 20 L 100 70 M 100 20 L 50 70" stroke={FARGE.fare} strokeWidth={11} strokeLinecap="round" />
                                </g>
                                <text x={760} y={790} fontSize={40} fontWeight={800} fill="#e0e7ff" textAnchor="start">
                                    stort sett uten sang
                                </text>
                            </motion.g>
                        )}
                    </g>
                )}
                {!enRad &&
                    ['Techno', 'House', 'Trance'].map((navn, rad) => (
                        <motion.g
                            key={navn}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + rad * 0.6 }}
                        >
                            <rect x={130} y={200 + rad * 200} width={1340} height={160} rx={24} fill="#312e81" />
                            <text x={180} y={295 + rad * 200} fontSize={48} fontWeight={900} fill="#e0e7ff">
                                {navn}
                            </text>
                            {[0, 1, 2, 3].map((i) => (
                                <Tromme key={i} x={640 + i * 230} y={280 + rad * 200} r={48} forsinkelse={0.5 + rad * 0.6 + i * 0.1} />
                            ))}
                        </motion.g>
                    ))}
                {!enRad && (
                    <motion.text
                        x={800}
                        y={860}
                        fontSize={40}
                        fontWeight={800}
                        fill="#fde68a"
                        textAnchor="middle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.2 }}
                    >
                        techno: populær over hele verden på 1990-tallet
                    </motion.text>
                )}
            </svg>
            <ElektroniskOverskrift tekst={overskrift} />
        </div>
    );
}
