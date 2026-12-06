import { useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { fro } from './felles3d';

/**
 * Landskap sett fra siden, i to moduser:
 *
 * - `is`: Arktis der isen smelter. Ny sjørute, olje, gass og fisk, en gruve, reinbeitet og
 *   fangeren på isen. Til slutt kravet om å være med og bestemme.
 * - `skog`: regnskogen i Amazonas. Tømmerhoggere, grensen for urfolksland som stopper dem,
 *   arealet av de fire områdene, sitatet og skogen som blir bevart.
 */

type Modus = 'is' | 'skog';

const B = 1600;
const H = 900;
const HAV_Y = 560;

export function ArktisLandskap({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'is';
    return modus === 'is' ? <Isen beat={beat} /> : <Skogen beat={beat} />;
}

function Tittel({ tekst }: { tekst: string }) {
    return (
        <div className="absolute inset-x-0 top-[4%] flex justify-center pointer-events-none">
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="px-6 py-3 rounded-2xl bg-white/95 shadow-xl text-center text-3xl font-black text-slate-900"
                    style={{ maxWidth: '84%' }}
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/** Merkelapp i SVG med hvit kant rundt skriften. */
function Merke({
    x,
    y,
    children,
    farge = '#0f172a',
    anker = 'middle',
    storrelse = 38,
}: {
    x: number;
    y: number;
    children: ReactNode;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    storrelse?: number;
}) {
    return (
        <motion.text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={storrelse}
            fontWeight={800}
            fill={farge}
            paintOrder="stroke"
            stroke="#ffffff"
            strokeWidth={6}
            strokeLinejoin="round"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
        >
            {children}
        </motion.text>
    );
}

/* ---------------------------------- Isen --------------------------------- */

function Isen({ beat }: { beat: number }) {
    const tittel = [
        'Klimaet blir varmere: isen smelter',
        'Nye sjøruter, og olje, gass og fisk blir lettere å nå',
        'En mulighet: jobber og penger',
        'En trussel: beiteland, jakt og fiske',
        'Inuittene levde lenge av fangst i et tøft klima',
        'Urfolkene krever å være med og bestemme',
    ][Math.min(beat, 5)];
    // Isen krymper fra høyre kant av landet og utover.
    const isStart = beat === 0 ? 1150 : 1250;
    const dempet = beat >= 5;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#cfe0ef' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <linearGradient id="arktis-himmel" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#b9d4ec" />
                        <stop offset="1" stopColor="#eef4fa" />
                    </linearGradient>
                </defs>
                <rect width={B} height={HAV_Y} fill="url(#arktis-himmel)" />
                <rect y={HAV_Y} width={B} height={H - HAV_Y} fill="#3f7fa8" />
                <motion.g animate={{ opacity: dempet ? 0.35 : 1 }} transition={{ duration: 0.8 }}>
                    {/* Fjell bak */}
                    <path
                        d="M 0 560 L 120 380 L 230 470 L 340 330 L 470 450 L 560 400 L 640 560 Z"
                        fill="#e2e8f0"
                        stroke="#94a3b8"
                        strokeWidth={3}
                    />
                    {/* Landet */}
                    <path d="M 0 560 L 0 600 L 640 600 L 700 560 Z" fill="#f1f5f9" />
                    <rect x={0} y={560} width={660} height={340} fill="#f8fafc" />
                    <path d="M 660 560 L 700 560 L 690 900 L 660 900 Z" fill="#e2e8f0" />

                    {/* Havisen: smelter fra start til krympet. */}
                    <motion.rect
                        y={HAV_Y - 14}
                        height={34}
                        rx={10}
                        fill="#f8fbff"
                        stroke="#94a3b8"
                        strokeWidth={3}
                        initial={{ x: 740, width: 860 }}
                        animate={{ x: isStart, width: B - isStart + 20 }}
                        transition={{
                            duration: beat === 0 ? 3.2 : 0.8,
                            delay: beat === 0 ? 0.6 : 0,
                            ease: 'easeInOut',
                        }}
                    />
                    {/* Hvor isen lå før: stiplet omriss */}
                    <rect
                        x={740}
                        y={HAV_Y - 14}
                        width={880}
                        height={34}
                        rx={10}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth={4}
                        strokeDasharray="16 12"
                        opacity={0.8}
                    />
                    {beat === 0 && (
                        <>
                            <Merke x={900} y={520} farge="#475569" storrelse={30}>
                                Isen før
                            </Merke>
                            <Termometer x={930} y={250} />
                            <Merke x={1360} y={510}>
                                Havisen
                            </Merke>
                        </>
                    )}

                    {beat === 1 && (
                        <>
                            <motion.path
                                d="M 720 700 L 1560 700"
                                stroke="#ffffff"
                                strokeWidth={6}
                                strokeDasharray="22 16"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 }}
                            />
                            <Merke x={1000} y={760} farge="#0c4a6e">
                                Ny sjørute
                            </Merke>
                        </>
                    )}
                    {beat >= 1 && <Skip x={beat === 1 ? 860 : 900} />}
                    {beat >= 1 && <Plattform x={1080} />}
                    {beat >= 1 && <Fisker />}
                    {beat === 1 && (
                        <>
                            <Merke x={1080} y={300}>
                                Olje og gass
                            </Merke>
                            <Merke x={1390} y={870} farge="#0c4a6e">
                                Fisk
                            </Merke>
                        </>
                    )}

                    {beat >= 2 && <Gruve x={430} />}
                    {beat === 2 && (
                        <>
                            <Merke x={430} y={300} farge="#15803d">
                                Ny gruve: jobber og penger
                            </Merke>
                            <Merke x={900} y={470} farge="#15803d">
                                Skipsrute
                            </Merke>
                        </>
                    )}

                    {(beat === 3 || beat === 5) && <Rein beat={beat} />}
                    {beat === 3 && (
                        <>
                            <motion.rect
                                x={20}
                                y={640}
                                width={560}
                                height={170}
                                rx={30}
                                fill="#ef4444"
                                fillOpacity={0.12}
                                stroke="#b91c1c"
                                strokeWidth={5}
                                strokeDasharray="18 12"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                            />
                            <Merke x={300} y={860} farge="#b91c1c">
                                Beiteland for rein
                            </Merke>
                            <Merke x={1360} y={470} farge="#b91c1c">
                                Jakt og fiske
                            </Merke>
                        </>
                    )}

                    {beat >= 4 && <Fanger x={isStart + 70} />}
                    {beat === 4 && (
                        <Merke x={isStart + 40} y={360} anker="start" farge="#0f766e">
                            Jeger på isen
                        </Merke>
                    )}
                </motion.g>
            </svg>

            {beat === 4 && (
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="absolute left-[3%] bottom-[8%] rounded-2xl bg-white/95 shadow-xl px-5 py-3 text-2xl font-bold text-slate-900 border-l-[10px]"
                    style={{ borderColor: '#0f766e', width: '36%' }}
                >
                    Som jegere var inuittene spesielt sårbare når klimaet endret seg
                </motion.div>
            )}

            {beat >= 5 && (
                <div className="absolute inset-0 flex items-center justify-center gap-6 pointer-events-none">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="rounded-2xl bg-white shadow-xl px-6 py-5 text-center border-t-[10px]"
                        style={{ borderColor: '#475569', width: '34%' }}
                    >
                        <div className="text-3xl font-black text-slate-900">
                            Selskaper og stater
                        </div>
                        <div className="text-2xl font-bold text-slate-600 mt-2">
                            vil hente ut rikdommene i nord
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 }}
                        className="rounded-2xl bg-white shadow-xl px-6 py-5 text-center border-t-[10px]"
                        style={{ borderColor: '#c2410c', width: '34%' }}
                    >
                        <div className="text-3xl font-black text-slate-900">Urfolkene</div>
                        <div className="text-2xl font-bold text-slate-600 mt-2">
                            krever å være med og bestemme
                        </div>
                    </motion.div>
                </div>
            )}

            <Tittel tekst={tittel} />
        </div>
    );
}

function Termometer({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect
                x={-16}
                y={0}
                width={32}
                height={170}
                rx={16}
                fill="#ffffff"
                stroke="#475569"
                strokeWidth={4}
            />
            <circle cx={0} cy={190} r={30} fill="#dc2626" stroke="#475569" strokeWidth={4} />
            <motion.rect
                x={-8}
                width={16}
                rx={8}
                fill="#dc2626"
                initial={{ y: 140, height: 50 }}
                animate={{ y: 30, height: 160 }}
                transition={{ duration: 2.6, delay: 0.4 }}
            />
            <Merke x={50} y={110} anker="start" farge="#b91c1c">
                Varmere
            </Merke>
        </g>
    );
}

function Skip({ x }: { x: number }) {
    return (
        <motion.g
            initial={{ x: x - 160, opacity: 0 }}
            animate={{ x, opacity: 1 }}
            transition={{ duration: 2.4 }}
        >
            <path d="M -110 560 L 110 560 L 85 610 L -90 610 Z" fill="#1e293b" />
            <rect x={-80} y={500} width={60} height={60} fill="#f97316" />
            <rect x={-15} y={500} width={60} height={60} fill="#2563eb" />
            <rect x={50} y={470} width={40} height={90} fill="#f1f5f9" />
        </motion.g>
    );
}

function Plattform({ x }: { x: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
            <rect x={x - 70} y={420} width={140} height={30} fill="#64748b" />
            <rect x={x - 60} y={450} width={14} height={150} fill="#475569" />
            <rect x={x + 46} y={450} width={14} height={150} fill="#475569" />
            <path
                d={`M ${x - 30} 420 L ${x} 330 L ${x + 30} 420 Z`}
                fill="none"
                stroke="#475569"
                strokeWidth={8}
            />
        </motion.g>
    );
}

function Fisker() {
    const fisk = [
        [1300, 790],
        [1380, 760],
        [1460, 800],
        [1340, 830],
    ];
    return (
        <>
            {fisk.map(([x, y], i) => (
                <motion.g
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 + i * 0.2 }}
                >
                    <ellipse cx={x} cy={y} rx={26} ry={11} fill="#cbd5e1" />
                    <path
                        d={`M ${x + 24} ${y} L ${x + 42} ${y - 12} L ${x + 42} ${y + 12} Z`}
                        fill="#cbd5e1"
                    />
                </motion.g>
            ))}
        </>
    );
}

function Gruve({ x }: { x: number }) {
    return (
        <motion.g
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
        >
            <path
                d={`M ${x - 80} 560 L ${x - 50} 470 L ${x + 50} 470 L ${x + 80} 560 Z`}
                fill="#78716c"
            />
            <rect x={x - 12} y={340} width={24} height={130} fill="#57534e" />
            <path d={`M ${x - 40} 340 L ${x + 40} 340 L ${x} 380 Z`} fill="#57534e" />
            <circle cx={x} cy={350} r={18} fill="#facc15" stroke="#57534e" strokeWidth={6} />
        </motion.g>
    );
}

function Rein({ beat }: { beat: number }) {
    const flokk = useMemo(
        () =>
            Array.from({ length: 9 }, (_, i) => ({
                x: 80 + i * 55 + fro(i + 3) * 20,
                y: 690 + fro(i + 11) * 80,
            })),
        []
    );
    return (
        <>
            {flokk.map((r, i) => (
                <motion.g
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: beat === 3 ? 1 : 0.8 }}
                    transition={{ delay: 0.2 + i * 0.08 }}
                >
                    <ellipse cx={r.x} cy={r.y} rx={24} ry={12} fill="#78350f" />
                    <rect x={r.x + 14} y={r.y - 26} width={9} height={22} fill="#78350f" />
                    <path
                        d={`M ${r.x + 16} ${r.y - 26} l -8 -14 M ${r.x + 20} ${r.y - 26} l 8 -14`}
                        stroke="#57534e"
                        strokeWidth={4}
                    />
                    <rect x={r.x - 16} y={r.y + 8} width={5} height={16} fill="#78350f" />
                    <rect x={r.x + 11} y={r.y + 8} width={5} height={16} fill="#78350f" />
                </motion.g>
            ))}
        </>
    );
}

function Fanger({ x }: { x: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            {/* Slede */}
            <rect x={x + 30} y={530} width={90} height={12} fill="#92400e" />
            <rect x={x + 30} y={542} width={95} height={4} fill="#1e293b" />
            {/* Fangeren */}
            <rect x={x - 10} y={470} width={30} height={60} rx={12} fill="#0f766e" />
            <circle cx={x + 5} cy={455} r={16} fill="#d8b090" />
            <path d={`M ${x - 12} 452 Q ${x + 5} 428 ${x + 22} 452`} fill="#e2e8f0" />
            {/* Sprekk i isen */}
            <path
                d={`M ${x - 40} 546 l 15 18 l 10 -10 l 14 22`}
                stroke="#1e3a8a"
                strokeWidth={4}
                fill="none"
            />
        </motion.g>
    );
}

/* --------------------------------- Skogen -------------------------------- */

const GRENSE_X = 1080;

function Skogen({ beat }: { beat: number }) {
    const tittel = [
        'Amazonas i Brasil: mange urfolk i regnskogen',
        'Uten offisielt urfolksland er det lettere å ta seg inn',
        'November 2025: fire nye områder blir urfolksland',
        'De fire områdene til sammen',
        'Juventino Kaxuyana, leder for Kaxuyana-folket',
        'Blant den best bevarte skogen i Amazonas',
    ][Math.min(beat, 5)];
    const traer = useMemo(
        () =>
            Array.from({ length: 64 }, (_, i) => ({
                x: 30 + (i % 16) * 100 + fro(i + 7) * 50,
                y: 430 + Math.floor(i / 16) * 100 + fro(i + 21) * 40,
                r: 52 + fro(i + 33) * 22,
                tone: fro(i + 50),
            })),
        []
    );
    const grense = beat >= 2;
    // Trær utenfor grensen som hogges når hoggerne kommer.
    const hogd = (x: number, i: number) => beat >= 1 && x > GRENSE_X + 60 && fro(i + 70) > 0.35;
    const dempet = beat === 3 || beat === 4;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#d9efe0' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <rect width={B} height={H} fill="#dff3e6" />
                <rect y={360} width={B} height={540} fill="#3f6212" />
                <motion.g animate={{ opacity: dempet ? 0.3 : 1 }} transition={{ duration: 0.8 }}>
                    {/* Elva */}
                    <path
                        d="M 0 700 C 300 640 500 780 800 720 S 1300 650 1600 720 L 1600 760 C 1300 700 1000 790 800 765 S 300 690 0 745 Z"
                        fill="#a16207"
                        fillOpacity={0.55}
                    />
                    {traer.map((t, i) =>
                        hogd(t.x, i) ? (
                            <g key={i}>
                                <rect
                                    x={t.x - 12}
                                    y={t.y + 20}
                                    width={24}
                                    height={20}
                                    fill="#a16207"
                                />
                                <ellipse cx={t.x} cy={t.y + 20} rx={12} ry={5} fill="#fde68a" />
                            </g>
                        ) : (
                            <circle
                                key={i}
                                cx={t.x}
                                cy={t.y}
                                r={t.r}
                                fill={
                                    t.tone > 0.6 ? '#15803d' : t.tone > 0.3 ? '#166534' : '#22863a'
                                }
                                stroke="#14532d"
                                strokeWidth={3}
                            />
                        )
                    )}
                    {/* Landsbyen */}
                    {[
                        [260, 560],
                        [360, 590],
                        [470, 560],
                    ].map(([x, y], i) => (
                        <g key={i}>
                            <rect x={x - 34} y={y} width={68} height={44} fill="#d6a85a" />
                            <path
                                d={`M ${x - 50} ${y} L ${x} ${y - 46} L ${x + 50} ${y} Z`}
                                fill="#a16207"
                            />
                        </g>
                    ))}
                    {beat === 0 && (
                        <Merke x={370} y={500}>
                            Urfolk
                        </Merke>
                    )}

                    {beat >= 1 && <Hoggere stopp={grense} />}
                    {beat === 1 && (
                        <Merke x={1360} y={410} farge="#b91c1c">
                            Tømmerhoggere
                        </Merke>
                    )}

                    {grense && (
                        <>
                            <motion.path
                                d={`M ${GRENSE_X} 380 L ${GRENSE_X} 890`}
                                stroke="#facc15"
                                strokeWidth={12}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1.4 }}
                            />
                            <Merke x={GRENSE_X - 30} y={420} anker="end" farge="#854d0e">
                                Offisielt urfolksland
                            </Merke>
                        </>
                    )}
                    {beat === 5 && (
                        <>
                            <Merke x={540} y={860} farge="#14532d">
                                Lettere å bevare skogen
                            </Merke>
                            <Merke x={1340} y={815} farge="#b91c1c">
                                Lettere å stoppe
                            </Merke>
                            <Merke x={1340} y={862} farge="#b91c1c">
                                ulovlig hogst
                            </Merke>
                        </>
                    )}
                </motion.g>
            </svg>

            {beat === 3 && <Areal />}
            {beat === 4 && <Sitat />}
            <Tittel tekst={tittel} />
        </div>
    );
}

function Hoggere({ stopp }: { stopp: boolean }) {
    const mal = stopp ? GRENSE_X + 120 : 1000;
    return (
        <motion.g
            initial={{ x: 1700 }}
            animate={{ x: mal }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
        >
            {/* Lastebil med tømmer */}
            <rect x={0} y={500} width={190} height={60} rx={6} fill="#7f1d1d" />
            <rect x={190} y={515} width={70} height={45} rx={6} fill="#991b1b" />
            {[0, 1, 2].map((i) => (
                <rect
                    key={i}
                    x={10}
                    y={460 + i * 13}
                    width={170}
                    height={12}
                    rx={6}
                    fill="#a16207"
                />
            ))}
            <circle cx={40} cy={566} r={18} fill="#1e293b" />
            <circle cx={150} cy={566} r={18} fill="#1e293b" />
            <circle cx={230} cy={566} r={18} fill="#1e293b" />
            {stopp && (
                <g transform="translate(-60 470)">
                    <circle r={34} fill="#b91c1c" stroke="#fff" strokeWidth={5} />
                    <rect x={-20} y={-6} width={40} height={12} fill="#fff" />
                </g>
            )}
        </motion.g>
    );
}

/** De fire områdene som en stolpe: hele bredden er ca. 25 000 km², den største 22 000. */
function Areal() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute rounded-2xl bg-white shadow-xl px-6 py-5"
            style={{ left: '8%', right: '8%', top: '30%' }}
        >
            <div className="text-3xl font-black text-slate-900">Til sammen ca. 25 000 km²</div>
            <div className="text-xl font-semibold text-slate-600">
                fire områder, km² = kvadratkilometer
            </div>
            <div
                className="relative mt-4 rounded-xl overflow-hidden bg-amber-200"
                style={{ height: 70 }}
            >
                <motion.div
                    className="absolute left-0 top-0 bottom-0 flex items-center px-4"
                    style={{ background: '#15803d' }}
                    initial={{ width: '0%' }}
                    animate={{ width: `${(22000 / 25000) * 100}%` }}
                    transition={{ duration: 1.6, delay: 0.6, ease: 'easeOut' }}
                >
                    <span className="text-white text-2xl font-black whitespace-nowrap">
                        Kaxuyana-Tunayana: 22 000 km²
                    </span>
                </motion.div>
            </div>
            <div className="flex justify-end mt-2">
                <span className="text-xl font-bold text-amber-800">de tre andre</span>
            </div>
        </motion.div>
    );
}

function Sitat() {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute rounded-2xl bg-white shadow-xl px-8 py-6 border-l-[12px]"
            style={{ left: '12%', right: '12%', top: '28%', borderColor: '#15803d' }}
        >
            <div className="text-3xl font-black text-slate-900 leading-snug">
                «Uten et offisielt anerkjent territorium er det ingen helse, ingen utdanning, ingen
                kultur.»
            </div>
            <div className="text-xl font-semibold text-slate-600 mt-3">
                Juventino Kaxuyana (Regnskogfondet, 2025, oversatt)
            </div>
        </motion.div>
    );
}
