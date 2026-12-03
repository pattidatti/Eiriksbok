import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, BLEK, BLEKK, GRONN, H, ROD } from './felles2d';

/**
 * Grunnmuren i det moderne demokratiet: to steiner (Montesquieu og Rousseau) som huset står
 * på. Til venstre: hvordan tanken så ut på Rousseaus tid, og hvordan den ser ut i dag.
 */

const STEIN_Y = 700;
const STEIN_H = 120;

function Stein({
    x,
    navn,
    ide,
    forsinkelse,
}: {
    x: number;
    navn: string;
    ide: string;
    forsinkelse: number;
}) {
    return (
        <motion.g
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse, type: 'spring', stiffness: 140, damping: 18 }}
        >
            <rect
                x={x}
                y={STEIN_Y}
                width={340}
                height={STEIN_H}
                rx={10}
                fill="#a8a29e"
                stroke="#57534e"
                strokeWidth={5}
            />
            <text
                x={x + 170}
                y={STEIN_Y + 50}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill="#1c1917"
            >
                {navn}
            </text>
            <text
                x={x + 170}
                y={STEIN_Y + 94}
                textAnchor="middle"
                fontSize={30}
                fontWeight={700}
                fill="#292524"
            >
                {ide}
            </text>
        </motion.g>
    );
}

function Person({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-13} y={-56} width={26} height={54} rx={12} fill={farge} />
            <circle cx={0} cy={-70} r={14} fill="#e8c39e" stroke={farge} strokeWidth={3} />
        </g>
    );
}

export function RousseauGrunnmur({ beat }: VisualProps) {
    return (
        <div className="absolute inset-0" style={{ background: BLEK }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <motion.g
                    initial={false}
                    animate={{ x: beat <= 1 ? -280 : 0 }}
                    transition={{ duration: 1, ease: 'easeInOut' }}
                >
                    {/* Huset */}
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.0, duration: 0.8 }}
                    >
                        <polygon points="740,420 1080,200 1420,420" fill="#9a3412" />
                        <rect
                            x={780}
                            y={420}
                            width={600}
                            height={280}
                            fill="#fef3c7"
                            stroke="#92400e"
                            strokeWidth={5}
                        />
                        <text
                            x={1080}
                            y={480}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={900}
                            fill={BLEKK}
                        >
                            Det moderne demokratiet
                        </text>
                    </motion.g>

                    <Stein x={740} navn="Montesquieu" ide="Maktfordeling" forsinkelse={0.1} />
                    <Stein x={1090} navn="Rousseau" ide="Folkesuverenitet" forsinkelse={0.5} />

                    {beat >= 1 && (
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6 }}
                        >
                            <text
                                x={1080}
                                y={540}
                                textAnchor="middle"
                                fontSize={40}
                                fontWeight={900}
                                fill={GRONN}
                            >
                                Vi styrer oss selv
                            </text>
                            {[880, 980, 1080, 1180, 1280].map((x, i) => (
                                <Person
                                    key={x}
                                    x={x}
                                    y={680}
                                    farge={
                                        ['#2563eb', '#db2777', '#ca8a04', '#7c3aed', '#059669'][i]
                                    }
                                />
                            ))}
                        </motion.g>
                    )}
                </motion.g>
                <AnimatePresence mode="wait">
                    {beat === 2 && (
                        <motion.g
                            key="da"
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <rect
                                x={60}
                                y={190}
                                width={640}
                                height={560}
                                rx={26}
                                fill="#ffffff"
                                stroke="#64748b"
                                strokeWidth={5}
                            />
                            <text x={100} y={260} fontSize={38} fontWeight={900} fill="#64748b">
                                På Rousseaus tid
                            </text>
                            <polygon
                                points="300,420 300,350 330,385 360,330 390,385 420,350 420,420"
                                fill="#eab308"
                                stroke="#a16207"
                                strokeWidth={4}
                            />
                            <text x={100} y={500} fontSize={36} fontWeight={800} fill={BLEKK}>
                                Konger med eneveldig makt
                            </text>
                            <text x={100} y={590} fontSize={30} fontWeight={700} fill={BLEKK}>
                                Folket som kilde til all makt:
                            </text>
                            <text x={100} y={650} fontSize={40} fontWeight={900} fill={ROD}>
                                nesten utenkelig
                            </text>
                        </motion.g>
                    )}
                    {beat >= 3 && (
                        <motion.g
                            key="na"
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <rect
                                x={60}
                                y={190}
                                width={640}
                                height={560}
                                rx={26}
                                fill="#ffffff"
                                stroke={GRONN}
                                strokeWidth={5}
                            />
                            <text x={100} y={260} fontSize={38} fontWeight={900} fill={GRONN}>
                                I dag
                            </text>
                            <motion.path
                                d="M 290 390 l 40 44 l 80 -96"
                                fill="none"
                                stroke={GRONN}
                                strokeWidth={18}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.6, delay: 0.3 }}
                            />
                            <text x={100} y={530} fontSize={30} fontWeight={800} fill={BLEKK}>
                                Folket som kilde til all makt:
                            </text>
                            <text x={100} y={590} fontSize={34} fontWeight={900} fill={GRONN}>
                                så selvsagt at vi nesten
                            </text>
                            <text x={100} y={644} fontSize={34} fontWeight={900} fill={GRONN}>
                                glemmer hvor radikal den var
                            </text>
                        </motion.g>
                    )}
                </AnimatePresence>
            </svg>
        </div>
    );
}
