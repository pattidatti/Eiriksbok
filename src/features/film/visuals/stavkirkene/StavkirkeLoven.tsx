import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Kirkeloven av 1851: stavkirken som overlevde alt annet, kravet om plass til 30 prosent
 * av sognet, folketallet som vokser, de nye store kirkene, og stavkirken som forsvinner.
 * Figurene er en skala (3 av 10 er 30 prosent), ikke en telling av folk.
 */

const B = 1600;
const H = 900;
const PERSON =
    'M12 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm-4 8h8a2 2 0 0 1 2 2v5h-2.5v7h-7v-7H6v-5a2 2 0 0 1 2-2Z';

function Etikett({
    x,
    y,
    tekst,
    farge = '#0f172a',
    str = 38,
    anker = 'middle',
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    str?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={8}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

function Stavkirke({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-80} y={-60} width={160} height={60} fill="#5c3b22" />
            <path d="M -100 -60 L 100 -60 L 70 -95 L -70 -95 Z" fill="#1f1611" />
            <rect x={-50} y={-130} width={100} height={36} fill="#5c3b22" />
            <path d="M -70 -130 L 70 -130 L 0 -190 Z" fill="#1f1611" />
            <rect x={-14} y={-210} width={28} height={30} fill="#5c3b22" />
            <path d="M -24 -205 L 24 -205 L 0 -260 Z" fill="#1f1611" />
            <path d="M 70 -190 q 20 -10 22 -32" stroke="#1f1611" strokeWidth={7} fill="none" />
            <path d="M -70 -190 q -20 -10 -22 -32" stroke="#1f1611" strokeWidth={7} fill="none" />
        </g>
    );
}

function NyKirke({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect
                x={-260}
                y={-190}
                width={420}
                height={190}
                fill="#f8fafc"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <path d="M -280 -190 L 180 -190 L 140 -280 L -240 -280 Z" fill="#7f1d1d" />
            <rect
                x={160}
                y={-330}
                width={110}
                height={330}
                fill="#f8fafc"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <path d="M 150 -330 L 280 -330 L 215 -470 Z" fill="#7f1d1d" />
            {[-200, -120, -40, 40].map((wx) => (
                <rect key={wx} x={wx} y={-150} width={40} height={80} rx={20} fill="#cbd5e1" />
            ))}
        </g>
    );
}

function Folk({ rader, beat }: { rader: number; beat: number }) {
    const per = 10;
    return (
        <g>
            {Array.from({ length: rader * per }, (_, i) => {
                const r = Math.floor(i / per);
                const k = i % per;
                const farget = k < 3;
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: r * 0.4 + k * 0.03 }}
                        transform={`translate(${760 + k * 72} ${300 + r * 110}) scale(3.4)`}
                    >
                        <path d={PERSON} fill={farget && beat >= 1 ? '#b45309' : '#94a3b8'} />
                    </motion.g>
                );
            })}
        </g>
    );
}

export function StavkirkeLoven({ beat }: VisualProps) {
    const overskrift = OVERSKRIFTER[Math.min(beat, OVERSKRIFTER.length - 1)];
    const rader = beat >= 2 ? 4 : 1;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e7eef3' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <rect x={0} y={780} width={B} height={120} fill="#9bb07a" />
                {/* Stavkirken */}
                <motion.g
                    initial={false}
                    animate={{ opacity: beat >= 4 ? 0 : beat === 3 ? 0.35 : 1 }}
                    transition={{ duration: 1.2 }}
                >
                    <Stavkirke x={330} y={780} s={beat >= 1 ? 1 : 1.4} />
                </motion.g>
                {beat === 3 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                    >
                        <Etikett
                            x={330}
                            y={470}
                            tekst="Mange gamle kirker revet først"
                            farge="#b91c1c"
                        />
                    </motion.g>
                )}
                {beat >= 3 && (
                    <motion.g
                        initial={{ opacity: 0, y: 60 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2 }}
                    >
                        <NyKirke x={1150} y={780} />
                    </motion.g>
                )}

                {beat === 0 && (
                    <g>
                        {['Pest', 'Reformasjon', 'Over seks hundre år med regn'].map((t, i) => (
                            <motion.g
                                key={t}
                                initial={{ opacity: 0, x: 30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.4 }}
                            >
                                <rect
                                    x={740}
                                    y={220 + i * 110}
                                    width={700}
                                    height={84}
                                    rx={20}
                                    fill="#ffffff"
                                />
                                <text
                                    x={790}
                                    y={276 + i * 110}
                                    fontSize={40}
                                    fontWeight={900}
                                    fill="#15803d"
                                >
                                    ✓
                                </text>
                                <text
                                    x={850}
                                    y={276 + i * 110}
                                    fontSize={38}
                                    fontWeight={800}
                                    fill="#0f172a"
                                >
                                    {t}
                                </text>
                            </motion.g>
                        ))}
                        <motion.g
                            initial={{ opacity: 0, y: -30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1.6 }}
                        >
                            <rect x={740} y={560} width={640} height={100} rx={20} fill="#b91c1c" />
                            <text
                                x={1060}
                                y={626}
                                textAnchor="middle"
                                fontSize={44}
                                fontWeight={900}
                                fill="#ffffff"
                            >
                                Så kom en lov
                            </text>
                        </motion.g>
                    </g>
                )}

                {(beat === 1 || beat === 2) && (
                    <g>
                        <Folk rader={rader} beat={beat} />
                        {beat === 1 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.6 }}
                            >
                                <rect
                                    x={740}
                                    y={470}
                                    width={720}
                                    height={170}
                                    rx={22}
                                    fill="#ffffff"
                                />
                                <text
                                    x={1100}
                                    y={540}
                                    textAnchor="middle"
                                    fontSize={44}
                                    fontWeight={900}
                                    fill="#b45309"
                                >
                                    Plass til 30 prosent
                                </text>
                                <text
                                    x={1100}
                                    y={600}
                                    textAnchor="middle"
                                    fontSize={34}
                                    fontWeight={700}
                                    fill="#334155"
                                >
                                    av dem som bor i sognet
                                </text>
                            </motion.g>
                        )}
                        {beat === 2 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.6 }}
                            >
                                <Etikett x={1080} y={250} tekst="Folketallet vokser" />
                                <Etikett
                                    x={330}
                                    y={470}
                                    tekst="Plass til en håndfull familier"
                                    farge="#7c2d12"
                                    str={34}
                                />
                            </motion.g>
                        )}
                    </g>
                )}

                {beat === 3 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                    >
                        <rect x={620} y={170} width={500} height={150} rx={22} fill="#ffffff" />
                        <text
                            x={870}
                            y={250}
                            textAnchor="middle"
                            fontSize={56}
                            fontWeight={900}
                            fill="#7f1d1d"
                        >
                            over 600
                        </text>
                        <text
                            x={870}
                            y={298}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={700}
                            fill="#334155"
                        >
                            nye kirker, 1851-1900
                        </text>
                    </motion.g>
                )}
                {beat === 4 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                    >
                        <Etikett x={330} y={420} tekst="Ikke brann." farge="#475569" />
                        <Etikett x={330} y={480} tekst="Ikke storm." farge="#475569" />
                        <Etikett x={330} y={580} tekst="Flere benkerader," farge="#7f1d1d" />
                        <Etikett x={330} y={640} tekst="billigst mulig" farge="#7f1d1d" />
                    </motion.g>
                )}
            </svg>
            <AnimatePresence mode="wait">
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ top: '5%' }}
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-3xl shadow-xl"
                        style={{ background: '#ffffff' }}
                    >
                        {overskrift}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

const OVERSKRIFTER = [
    'Stavkirken overlevde alt dette',
    'Kirkeloven av 1851',
    'Stavkirkene var små',
    'Nye, store kirker',
    'Slik forsvant de fleste som var igjen',
];
