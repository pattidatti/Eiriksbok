import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Skilt } from './felles';

/**
 * Nyhetene fra Krim (til høyre) til leserne i London (til venstre): først generalens egen
 * rapport, så Russells artikler, telegrafen, og regjeringen som må gå.
 */

const OVERSKRIFT = [
    'Før: generalene fortalte selv',
    'Nå: en journalist på stedet',
    'Telegrafen er raskere enn skipet',
    'Folk hjemme får vite det',
    '1855: regjeringen må gå av',
];

const LESERE = [90, 190, 290, 390, 490];

function Leser({ x, sint, avis }: { x: number; sint: boolean; avis: boolean }) {
    return (
        <g transform={`translate(${x} 700)`}>
            <path d="M-38 90 Q-40 -24 0 -26 Q40 -24 38 90 Z" fill={sint ? '#991b1b' : '#475569'} />
            <circle cx={0} cy={-58} r={30} fill="#d9a582" />
            <path d="M-32 -68 Q0 -108 32 -68 Z" fill="#3b2a22" />
            <circle cx={-10} cy={-56} r={4} fill="#1f2937" />
            <circle cx={10} cy={-56} r={4} fill="#1f2937" />
            {sint ? (
                <path d="M-20 -70 L-5 -63 M20 -70 L5 -63 M-10 -38 Q0 -48 10 -38" stroke="#1f2937" strokeWidth={4} fill="none" />
            ) : (
                <path d="M-8 -40 H8" stroke="#1f2937" strokeWidth={4} />
            )}
            {avis && (
                <g>
                    <rect x={-42} y={0} width={84} height={58} fill="#fffdf6" stroke="#1f2937" strokeWidth={3} />
                    <path d="M-34 14 H34 M-34 28 H-4 M-34 40 H-4 M6 28 H34 M6 40 H34" stroke="#64748b" strokeWidth={5} />
                </g>
            )}
        </g>
    );
}

export function KrimAvis({ beat, playing }: VisualProps) {
    const sint = beat === 4;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#efe4cb' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                <rect width={1600} height={190} fill="#6b5a45" />
                {/* Havet mellom London og Krim */}
                <rect x={580} y={640} width={600} height={260} fill="#7fb0c4" />
                <path d="M580 640 q30 -16 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#fffdf6" strokeWidth={6} />
                {/* London */}
                <rect x={0} y={790} width={sint ? 1000 : 580} height={110} fill="#8c8577" />
                {sint && <rect x={570} y={620} width={430} height={170} fill="#efe4cb" />}
                {/* Krim */}
                <rect x={1180} y={760} width={420} height={140} fill="#a48a62" />

                {/* Parlamentet, der regjeringen hører til */}
                <g opacity={beat >= 3 ? 1 : 0.75}>
                    <rect x={70} y={410} width={440} height={170} fill="#cdb98f" stroke="#7a6847" strokeWidth={5} />
                    {[100, 170, 240, 310, 380, 450].map((x) => (
                        <rect key={x} x={x} y={450} width={34} height={90} rx={17} fill="#5d5138" />
                    ))}
                    <rect x={36} y={320} width={70} height={260} fill="#c2ad81" stroke="#7a6847" strokeWidth={5} />
                    <path d="M36 320 L71 256 L106 320 Z" fill="#7a6847" />
                    <circle cx={71} cy={352} r={20} fill="#fffdf6" stroke="#7a6847" strokeWidth={4} />
                    <path d="M71 352 V338 M71 352 L80 357" stroke="#1f2937" strokeWidth={3} />
                </g>
                {beat === 4 ? (
                    <Skilt x={790} y={560} linjer={['Regjeringen går av']} farge="#991b1b" str={42} />
                ) : (
                    <Skilt x={350} y={300} linjer={['London']} str={42} />
                )}

                {LESERE.map((x) => (
                    <Leser key={x} x={x} sint={sint} avis={beat >= 3} />
                ))}

                {/* Telt på Krim */}
                <path d="M1470 760 L1540 610 L1600 760 Z" fill="#fff8e7" stroke="#7a6847" strokeWidth={5} />
                <path d="M1530 760 L1541 660 L1556 760 Z" fill="#5d5138" />

                {/* Generalen eller journalisten */}
                {beat === 0 ? (
                    <g transform="translate(1320 640)">
                        <path d="M-46 120 Q-48 -30 0 -32 Q48 -30 46 120 Z" fill="#b91c1c" />
                        <path d="M-46 -6 H-22 M22 -6 H46" stroke="#facc15" strokeWidth={14} />
                        <circle cx={0} cy={-66} r={34} fill="#d9a582" />
                        <path d="M-56 -84 Q0 -146 56 -84 Z" fill="#1f2937" />
                        <circle cx={-16} cy={18} r={7} fill="#facc15" />
                        <circle cx={-16} cy={44} r={7} fill="#facc15" />
                    </g>
                ) : (
                    <g transform="translate(1320 640)">
                        <path d="M-44 120 Q-46 -30 0 -32 Q46 -30 44 120 Z" fill="#57534e" />
                        <circle cx={0} cy={-66} r={34} fill="#d9a582" />
                        <path d="M-32 -50 Q0 -8 32 -50 Q18 -34 0 -36 Q-18 -34 -32 -50 Z" fill="#5b3a20" />
                        <path d="M-50 -84 H50 M-30 -88 Q0 -130 30 -88 Z" fill="#3b2a22" stroke="#3b2a22" strokeWidth={10} />
                        <rect x={-78} y={24} width={64} height={78} fill="#fffdf6" stroke="#1f2937" strokeWidth={4} />
                        <path d="M-68 42 H-24 M-68 58 H-24 M-68 74 H-40" stroke="#475569" strokeWidth={5} />
                    </g>
                )}
                {beat === 0 && <Skilt x={1340} y={470} linjer={['Generalen']} farge="#991b1b" />}
                {beat >= 1 && (
                    <Skilt x={1405} y={450} linjer={['W. H. Russell', 'The Times']} farge="#3f3f46" />
                )}

                {/* Generalens eget brev */}
                {beat === 0 && (
                    <motion.g
                        initial={{ x: 0 }}
                        animate={{ x: -420 }}
                        transition={{ duration: playing ? 4 : 0, ease: 'easeInOut' }}
                    >
                        <rect x={1130} y={520} width={110} height={74} rx={6} fill="#fffdf6" stroke="#991b1b" strokeWidth={5} />
                        <path d="M1130 524 L1185 566 L1240 524" fill="none" stroke="#991b1b" strokeWidth={5} />
                    </motion.g>
                )}

                {/* Det Russell skrev om */}
                {beat === 1 && (
                    <>
                        {['De frøs', 'De sultet', 'Uten hjelp'].map((t, i) => (
                            <motion.g
                                key={t}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: playing ? 1.2 + i * 0.9 : 0 }}
                            >
                                <rect x={700} y={250 + i * 116} width={360} height={92} rx={10} fill="#fffdf6" stroke="#3f3f46" strokeWidth={4} />
                                <text x={880} y={312 + i * 116} textAnchor="middle" fontSize={46} fontWeight={700} fontFamily="Georgia, serif" fill="#1f2937">
                                    {t}
                                </text>
                            </motion.g>
                        ))}
                    </>
                )}

                {/* Telegrafen: stolper på land, kabel under havet, skipet over */}
                {(beat === 2 || beat === 3) && (
                    <g>
                        {[554, 1206].map((x) => (
                            <path key={x} d={`M${x} ${x < 800 ? 790 : 760} V540 M${x - 26} 560 H${x + 26}`} stroke="#5b4632" strokeWidth={12} />
                        ))}
                        <path
                            d="M508 540 Q534 580 554 560 Q600 640 606 780 Q610 866 660 866 H1100 Q1150 866 1154 780 Q1160 640 1206 560 Q1216 640 1250 670"
                            fill="none"
                            stroke="#1f2937"
                            strokeWidth={6}
                        />
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                            <motion.rect
                                key={i}
                                y={858}
                                width={i % 2 ? 44 : 18}
                                height={16}
                                rx={8}
                                fill="#dc2626"
                                initial={{ x: 1080 }}
                                animate={{ x: 660 + i * 74 }}
                                transition={{ duration: playing ? 1.2 : 0, delay: playing ? i * 0.25 : 0 }}
                            />
                        ))}
                    </g>
                )}
                {beat === 2 && (
                    <>
                        <Skilt x={880} y={800} linjer={['Signaler i ledningen']} farge="#b91c1c" />
                        <motion.g
                            initial={{ x: 0 }}
                            animate={{ x: -130 }}
                            transition={{ duration: playing ? 6 : 0, ease: 'linear' }}
                        >
                            <path d="M1020 628 H1150 L1130 664 H1038 Z" fill="#5a3a24" />
                            <path d="M1060 624 V542 L1100 612 Z M1106 624 V552 L1140 614 Z" fill="#fffdf6" stroke="#5a3a24" strokeWidth={4} />
                        </motion.g>
                        <Skilt x={880} y={450} linjer={['Skipet bruker lengre tid']} farge="#334155" />
                    </>
                )}
                {beat === 3 && <Skilt x={880} y={480} linjer={['Det nye:', 'folk hjemme får vite det']} farge="#1f2937" />}
                {beat === 4 && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: playing ? 1 : 0 }}>
                        {/* Regjeringen på vei bort fra bygningen */}
                        {[0, 1, 2].map((i) => (
                            <g key={i} transform={`translate(${660 + i * 110} 710)`}>
                                <path d="M-30 80 Q-32 -14 0 -16 Q32 -14 30 80 Z" fill="#1f2937" />
                                <circle cx={0} cy={-40} r={24} fill="#d9a582" />
                                <path d="M-34 -52 H34 V-60 H22 V-98 H-22 V-60 H-34 Z" fill="#111827" />
                                <rect x={18} y={36} width={34} height={28} rx={4} fill="#7c4a21" />
                            </g>
                        ))}
                    </motion.g>
                )}
            </svg>
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
        </div>
    );
}
