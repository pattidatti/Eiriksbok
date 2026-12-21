import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Navnet på bevegelsen: yihequan, hva det betyr omtrent, hvorfor utlendingene sa «boxers»,
 * og hvem bokserne var (unge, fattige, sinte, hungersnød i nord).
 */

const B = 1600;
const H = 900;

export function BokserNavn({ beat }: VisualProps) {
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f4ead6' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Rød stripe øverst og nederst, som på et banner */}
                <rect x={0} y={0} width={B} height={24} fill="#b91c1c" />
                <rect x={0} y={H - 24} width={B} height={24} fill="#b91c1c" />

                <AnimatePresence mode="wait">
                    {beat <= 1 && (
                        <motion.g
                            key="navn"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <text
                                x={B / 2}
                                y={200}
                                textAnchor="middle"
                                fontSize={44}
                                fontWeight={700}
                                fill="#475569"
                            >
                                Bevegelsens navn på kinesisk
                            </text>
                            <text
                                x={B / 2}
                                y={380}
                                textAnchor="middle"
                                fontSize={190}
                                fontWeight={900}
                                fill="#7f1d1d"
                                letterSpacing={10}
                            >
                                yihequan
                            </text>
                            {beat >= 1 && (
                                <motion.g
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <Knyttneve x={B / 2 - 470} y={600} />
                                    <Knyttneve x={B / 2 + 470} y={600} speil />
                                    <text
                                        x={B / 2}
                                        y={560}
                                        textAnchor="middle"
                                        fontSize={44}
                                        fontWeight={700}
                                        fill="#475569"
                                    >
                                        betyr omtrent
                                    </text>
                                    <text
                                        x={B / 2}
                                        y={650}
                                        textAnchor="middle"
                                        fontSize={64}
                                        fontWeight={900}
                                        fill="#0f172a"
                                    >
                                        rettferdighetens og
                                    </text>
                                    <text
                                        x={B / 2}
                                        y={730}
                                        textAnchor="middle"
                                        fontSize={64}
                                        fontWeight={900}
                                        fill="#0f172a"
                                    >
                                        harmoniens never
                                    </text>
                                </motion.g>
                            )}
                        </motion.g>
                    )}
                    {beat === 2 && (
                        <motion.g
                            key="boks"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <Trinn x={290} tittel="De trente" ord="kampsport" forsinkelse={0} />
                            <Pil x={530} forsinkelse={0.6} />
                            <Trinn
                                x={800}
                                tittel="Utlendingene sa"
                                ord="boxers"
                                forsinkelse={0.8}
                                engelsk
                            />
                            <Pil x={1040} forsinkelse={1.4} />
                            <Trinn x={1310} tittel="På norsk" ord="bokserne" forsinkelse={1.6} />
                            <Knyttneve x={B / 2} y={250} />
                        </motion.g>
                    )}
                    {beat >= 3 && (
                        <motion.g
                            key="hvem"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <text
                                x={B / 2}
                                y={150}
                                textAnchor="middle"
                                fontSize={56}
                                fontWeight={900}
                                fill="#0f172a"
                            >
                                Hvem var bokserne?
                            </text>
                            {['Unge', 'Fattige', 'Sinte'].map((t, i) => (
                                <motion.g
                                    key={t}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 + i * 0.5 }}
                                >
                                    <rect
                                        x={170 + i * 440}
                                        y={240}
                                        width={380}
                                        height={140}
                                        rx={70}
                                        fill="#b91c1c"
                                    />
                                    <text
                                        x={360 + i * 440}
                                        y={332}
                                        textAnchor="middle"
                                        fontSize={68}
                                        fontWeight={900}
                                        fill="#ffffff"
                                    >
                                        {t}
                                    </text>
                                </motion.g>
                            ))}
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 2 }}
                            >
                                <Skål x={520} y={620} />
                                <text x={700} y={600} fontSize={56} fontWeight={900} fill="#0f172a">
                                    Hungersnød nord i Kina
                                </text>
                                <text x={700} y={675} fontSize={44} fontWeight={700} fill="#475569">
                                    Mange hadde mistet alt
                                </text>
                            </motion.g>
                        </motion.g>
                    )}
                </AnimatePresence>
            </svg>
        </div>
    );
}

function Trinn({
    x,
    tittel,
    ord,
    forsinkelse,
    engelsk,
}: {
    x: number;
    tittel: string;
    ord: string;
    forsinkelse: number;
    engelsk?: boolean;
}) {
    return (
        <motion.g
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse, duration: 0.6 }}
        >
            <rect
                x={x - 190}
                y={430}
                width={380}
                height={250}
                rx={28}
                fill={engelsk ? '#1e3a8a' : '#ffffff'}
                stroke="#7f1d1d"
                strokeWidth={engelsk ? 0 : 4}
            />
            <text
                x={x}
                y={510}
                textAnchor="middle"
                fontSize={38}
                fontWeight={700}
                fill={engelsk ? '#dbeafe' : '#475569'}
            >
                {tittel}
            </text>
            <text
                x={x}
                y={610}
                textAnchor="middle"
                fontSize={64}
                fontWeight={900}
                fill={engelsk ? '#ffffff' : '#7f1d1d'}
            >
                {ord}
            </text>
        </motion.g>
    );
}

function Pil({ x, forsinkelse }: { x: number; forsinkelse: number }) {
    return (
        <motion.path
            d={`M ${x - 30} 555 L ${x + 20} 555 M ${x + 2} 535 L ${x + 24} 555 L ${x + 2} 575`}
            stroke="#7f1d1d"
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse }}
        />
    );
}

/** Enkel knyttneve: fire fingerledd og en tommel. */
function Knyttneve({ x, y, speil }: { x: number; y: number; speil?: boolean }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${speil ? -1 : 1} 1)`}>
            {[0, 1, 2, 3].map((i) => (
                <rect
                    key={i}
                    x={-60 + i * 30}
                    y={-60}
                    width={30}
                    height={46}
                    rx={13}
                    fill="#d6a77a"
                    stroke="#7c4a24"
                    strokeWidth={4}
                />
            ))}
            <rect
                x={-62}
                y={-26}
                width={124}
                height={80}
                rx={22}
                fill="#d6a77a"
                stroke="#7c4a24"
                strokeWidth={4}
            />
            <rect
                x={-70}
                y={-20}
                width={70}
                height={28}
                rx={13}
                fill="#c9976a"
                stroke="#7c4a24"
                strokeWidth={4}
            />
        </g>
    );
}

/** Tom skål: hungersnøden. */
function Skål({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <path
                d={`M ${x - 110} ${y - 30} Q ${x} ${y + 110} ${x + 110} ${y - 30} Z`}
                fill="#e7e5e4"
                stroke="#57534e"
                strokeWidth={6}
            />
            <ellipse
                cx={x}
                cy={y - 30}
                rx={110}
                ry={22}
                fill="#d6d3d1"
                stroke="#57534e"
                strokeWidth={6}
            />
        </g>
    );
}
