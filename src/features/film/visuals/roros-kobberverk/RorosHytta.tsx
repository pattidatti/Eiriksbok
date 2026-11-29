import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';

/**
 * Snitt gjennom smeltehytta: huset med skorsteinen, ovnen i midten, malm og trekull som
 * fylles på, og varmen som skiller kobberet fra steinen. Til slutt renner slagg ut på den
 * ene siden og kobber på den andre. Modus «slutt»: de siste årene på en tidslinje, brannen i
 * 1953, konkursen i 1977 og til slutt alt kobberet verket laget, som én søyle.
 */

const OVERSKRIFT = ['1646: den første smeltehytta', 'Hjertet i verket', 'Malm og trekull i ovnen', 'Slagg og kobber'];

export function RorosHytta({ beat, playing, props }: VisualProps<{ modus?: 'smelting' | 'slutt' }>) {
    if (props?.modus === 'slutt') return <Slutten beat={beat} />;
    const varme = beat >= 2;
    const zoom = beat >= 1 ? 1.35 : 1;
    const tekst = OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden bg-[#cfd9e3]">
            <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
                <defs>
                    <radialGradient id="roros-hytta-glod">
                        <stop offset="0%" stopColor="#fff1b8" />
                        <stop offset="40%" stopColor="#ff9a2e" stopOpacity={0.85} />
                        <stop offset="100%" stopColor="#ff6a00" stopOpacity={0} />
                    </radialGradient>
                </defs>
                <rect x={0} y={760} width={1600} height={140} fill="#d9dde0" />
                <motion.g
                    animate={{ scale: zoom, y: beat >= 1 ? -60 : 0 }}
                    transition={{ duration: 2, ease: 'easeInOut' }}
                    style={{ originX: '800px', originY: '560px' }}
                >
                    {/* Huset i snitt: vegger, tak og skorstein */}
                    <path d="M 330 760 L 330 420 L 800 250 L 1270 420 L 1270 760" fill="#efe6d8" stroke="#3b2a20" strokeWidth={14} />
                    <rect x={700} y={140} width={130} height={260} fill="#78716c" stroke="#3b2a20" strokeWidth={8} />
                    {/* Røyk */}
                    {[0, 1, 2].map((i) => (
                        <motion.circle
                            key={i}
                            cx={765}
                            cy={120}
                            r={34}
                            fill="#8b9097"
                            opacity={0.55}
                            animate={playing ? { cy: [120, -40], cx: [765, 640], r: [30, 80], opacity: [0.6, 0] } : {}}
                            transition={{ duration: 4, repeat: Infinity, delay: i * 1.3 }}
                        />
                    ))}
                    {/* Ovnen */}
                    <path d="M 680 760 L 680 470 L 720 400 L 840 400 L 880 470 L 880 760 Z" fill="#57534e" stroke="#292524" strokeWidth={10} />
                    <rect x={720} y={470} width={120} height={230} fill="#1c1917" />
                    <motion.circle
                        cx={780}
                        cy={600}
                        fill="url(#roros-hytta-glod)"
                        animate={
                            beat === 1 && playing
                                ? { r: [90, 120, 90, 90] }
                                : { r: varme ? 160 : 70 }
                        }
                        transition={beat === 1 ? { duration: 1.1, repeat: Infinity } : { duration: 1.5 }}
                    />
                    {/* Lag av malm og trekull som fylles på ovenfra */}
                    {beat >= 2 &&
                        [0, 1, 2, 3, 4, 5].map((i) => (
                            <motion.polygon
                                key={i}
                                points="0,-14 14,-4 10,12 -10,12 -14,-2"
                                fill={i % 2 ? '#1c1917' : '#8a4b2a'}
                                stroke="#fbbf24"
                                strokeWidth={1.5}
                                initial={{ x: 760 + (i % 3) * 20, y: 380, opacity: 0 }}
                                animate={{ x: 745 + (i % 3) * 30, y: 520 + Math.floor(i / 3) * 30, opacity: 1 }}
                                transition={{ duration: 1, delay: 0.3 + i * 0.35 }}
                            />
                        ))}
                    {/* Det som renner ut */}
                    {beat >= 3 && (
                        <>
                            <motion.path
                                d="M 680 720 Q 600 730 540 760"
                                stroke="#1c1917"
                                strokeWidth={22}
                                fill="none"
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1.2 }}
                            />
                            <motion.path
                                d="M 470 762 Q 520 700 580 762 Z"
                                fill="#1c1917"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 1 }}
                                style={{ originX: '525px', originY: '762px' }}
                            />
                            <motion.path
                                d="M 880 720 Q 960 730 1020 760"
                                stroke="#f59e0b"
                                strokeWidth={22}
                                fill="none"
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1.2, delay: 1.6 }}
                            />
                            <motion.rect
                                x={990}
                                y={738}
                                width={110}
                                height={24}
                                rx={6}
                                fill="#c2410c"
                                stroke="#fdba74"
                                strokeWidth={4}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 2.6 }}
                            />
                        </>
                    )}
                </motion.g>
            </svg>
            {beat >= 3 && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="absolute left-[8%] bottom-[16%] px-4 py-2 rounded-2xl bg-white/95 shadow-xl text-2xl font-bold text-slate-900"
                    >
                        Slagg: restene av steinen
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.6 }}
                        className="absolute right-[8%] bottom-[16%] px-4 py-2 rounded-2xl bg-white/95 shadow-xl text-2xl font-bold text-[#9a3412]"
                    >
                        Kobber
                    </motion.div>
                </>
            )}
            <AnimatePresence mode="wait">
                {tekst && (
                    <motion.div
                        key={tekst}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute top-[5%] left-1/2 -translate-x-1/2 px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl whitespace-nowrap"
                    >
                        {tekst}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

const SLUTT_OVERSKRIFT = [
    'Fra midten av 1930-tallet: staten største eier',
    '1953: smeltehytta brenner',
    '1977: konkurs',
    'Alt kobberet verket laget',
];

const TIDSPUNKT = [
    { år: '1644: start', x: 260, fra: -1 },
    { år: 'midt på 1930-tallet', x: 760, fra: 0 },
    { år: '1953', x: 1080, fra: 1 },
    { år: '1977', x: 1340, fra: 2 },
];

/** De siste årene: hytta på en tidslinje, brannen, konkursen og søylen med alt kobberet. */
function Slutten({ beat }: { beat: number }) {
    const tekst = SLUTT_OVERSKRIFT[Math.min(beat, SLUTT_OVERSKRIFT.length - 1)];
    const brenner = beat === 1;
    const nedlagt = beat >= 2;
    return (
        <div className="absolute inset-0 overflow-hidden bg-[#dfe6ec]">
            <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
                <defs>
                    <linearGradient id="roros-slutt-flamme" x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0%" stopColor="#dc2626" />
                        <stop offset="60%" stopColor="#f97316" />
                        <stop offset="100%" stopColor="#fde047" />
                    </linearGradient>
                </defs>
                {beat <= 2 && (
                    <g>
                        <rect x={0} y={640} width={1600} height={260} fill="#d4d8dc" />
                        {/* Hytta: lys og røyk når den er i drift, svart ruin etter brannen */}
                        <g>
                            <rect x={560} y={400} width={480} height={240} fill={nedlagt ? '#3f3a36' : '#efe6d8'} stroke="#3b2a20" strokeWidth={10} />
                            {!nedlagt && <path d="M 530 405 L 800 270 L 1070 405 Z" fill="#57534e" stroke="#3b2a20" strokeWidth={10} />}
                            {nedlagt && <path d="M 560 400 L 640 340 L 700 390 L 790 320 L 860 385 L 940 350 L 1040 400 Z" fill="#292524" />}
                            <rect x={880} y={220} width={70} height={180} fill={nedlagt ? '#44403c' : '#78716c'} stroke="#3b2a20" strokeWidth={8} />
                            <rect x={760} y={520} width={80} height={120} fill={nedlagt ? '#1c1917' : '#f59e0b'} stroke="#3b2a20" strokeWidth={6} />
                            {beat === 0 &&
                                [0, 1, 2].map((i) => (
                                    <circle key={i} cx={915 - i * 50} cy={190 - i * 60} r={30 + i * 14} fill="#8b9097" opacity={0.5 - i * 0.12} />
                                ))}
                        </g>
                        {/* Skilt: hvem eier verket */}
                        {beat === 0 && (
                            <motion.g initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                                <rect x={1100} y={420} width={380} height={120} rx={16} fill="#ffffff" stroke="#1e3a8a" strokeWidth={5} />
                                <text x={1290} y={470} textAnchor="middle" fontSize={34} fontWeight={700} fill="#334155">
                                    Største eier:
                                </text>
                                <text x={1290} y={518} textAnchor="middle" fontSize={44} fontWeight={900} fill="#1e3a8a">
                                    staten
                                </text>
                            </motion.g>
                        )}
                        {/* Brannen */}
                        {brenner &&
                            [600, 690, 780, 870, 960].map((x, i) => (
                                <motion.path
                                    key={x}
                                    d={`M ${x - 45} 405 Q ${x - 30} ${300 - (i % 2) * 50} ${x} ${230 - (i % 3) * 30} Q ${x + 30} ${300 - (i % 2) * 40} ${x + 45} 405 Z`}
                                    fill="url(#roros-slutt-flamme)"
                                    initial={{ opacity: 0, scaleY: 0.3 }}
                                    animate={{ opacity: 0.95, scaleY: 1 }}
                                    transition={{ duration: 0.8, delay: i * 0.15 }}
                                    style={{ originY: '405px', originX: `${x}px` }}
                                />
                            ))}
                        {/* Etter brannen: kobberet smeltes i Sverige */}
                        {brenner && (
                            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
                                <line x1={1080} y1={580} x2={1380} y2={580} stroke="#9a3412" strokeWidth={10} />
                                <path d="M 1380 555 L 1430 580 L 1380 605 Z" fill="#9a3412" />
                                <text x={1255} y={540} textAnchor="middle" fontSize={34} fontWeight={800} fill="#7c2d12">
                                    kobberet smeltes
                                </text>
                                <text x={1255} y={640} textAnchor="middle" fontSize={34} fontWeight={800} fill="#7c2d12">
                                    i Sverige
                                </text>
                            </motion.g>
                        )}
                        {/* Konkursen */}
                        {beat === 2 && (
                            <motion.g
                                initial={{ opacity: 0, scale: 1.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5 }}
                                style={{ originX: '800px', originY: '500px' }}
                            >
                                <g transform="rotate(-5 800 500)">
                                    <rect x={530} y={440} width={540} height={120} rx={14} fill="#ffffff" fillOpacity={0.95} stroke="#b91c1c" strokeWidth={9} />
                                    <text x={800} y={525} textAnchor="middle" fontSize={68} fontWeight={900} fill="#b91c1c">
                                        KONKURS
                                    </text>
                                </g>
                            </motion.g>
                        )}
                        {/* Tidslinja */}
                        <line x1={200} y1={760} x2={1400} y2={760} stroke="#475569" strokeWidth={6} />
                        {TIDSPUNKT.map((p) => {
                            const aktiv = p.fra === beat;
                            const synlig = p.fra <= beat;
                            return synlig ? (
                                <g key={p.år}>
                                    <circle cx={p.x} cy={760} r={aktiv ? 18 : 12} fill={aktiv ? '#c2410c' : '#475569'} />
                                    <text x={p.x} y={830} textAnchor="middle" fontSize={36} fontWeight={800} fill={aktiv ? '#9a3412' : '#334155'}>
                                        {p.år}
                                    </text>
                                </g>
                            ) : null;
                        })}
                    </g>
                )}
                {beat >= 3 && <Soyle />}
            </svg>
            {beat >= 3 && (
                <div className="absolute inset-0 pointer-events-none">
                    <div
                        className="absolute text-center font-black text-[#9a3412] tabular-nums"
                        style={{ left: '50%', top: '17%', width: 640, marginLeft: -320, fontSize: 52 }}
                    >
                        rundt <TelleTall verdi={118000} varighet={2.2} /> tonn
                    </div>
                </div>
            )}
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute top-[5%] inset-x-0 flex justify-center"
                >
                    <div className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl">
                        {tekst}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/** Én søyle for alt kobberet (rundt 118 000 tonn), med Nye Storwartz (rundt 40 000) som egen del. */
function Soyle() {
    const bunn = 800;
    const hoyde = 520;
    const del = (hoyde * 40000) / 118000;
    return (
        <g>
            <line x1={500} y1={bunn} x2={1100} y2={bunn} stroke="#475569" strokeWidth={5} />
            <motion.rect
                x={680}
                width={240}
                fill="#c2410c"
                initial={{ y: bunn, height: 0 }}
                animate={{ y: bunn - hoyde, height: hoyde }}
                transition={{ duration: 2.2, ease: 'easeOut' }}
            />
            <motion.rect
                x={680}
                y={bunn - del}
                width={240}
                height={del}
                fill="#7c2d12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.6, duration: 0.8 }}
            />
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }}>
                <line x1={930} y1={bunn - del / 2} x2={990} y2={bunn - del / 2} stroke="#7c2d12" strokeWidth={5} />
                <text x={1000} y={bunn - del / 2 - 6} fontSize={34} fontWeight={800} fill="#7c2d12">
                    Nye Storwartz alene:
                </text>
                <text x={1000} y={bunn - del / 2 + 36} fontSize={34} fontWeight={800} fill="#7c2d12">
                    rundt 40 000 tonn
                </text>
            </motion.g>
            <text x={660} y={bunn - hoyde + 40} textAnchor="end" fontSize={34} fontWeight={800} fill="#334155">
                Hele verket,
            </text>
            <text x={660} y={bunn - hoyde + 80} textAnchor="end" fontSize={34} fontWeight={800} fill="#334155">
                1644 til 1977
            </text>
            <text x={800} y={bunn + 50} textAnchor="middle" fontSize={32} fontWeight={700} fill="#475569">
                tonn kobber
            </text>
        </g>
    );
}
