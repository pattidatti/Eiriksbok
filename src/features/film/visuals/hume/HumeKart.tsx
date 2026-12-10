import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { B, H, BLAA, BLEKK, GULL } from './felles2d';

/**
 * Kart over Vest-Europa med Paris i 1763, da Hume ble hyllet der. Artikkelen sier ikke hvor
 * han kom fra, så kartet har ingen reiserute. Beat 3-4: kartet dempes, og et kort viser hva
 * Hume gjorde når grublingen ble for tung (middag, backgammon, venner).
 */

type LngLat = [number, number];

const LAND = '#f5efe0';
const HAV = '#cfe3ef';
const FRANKRIKE = '250';
const PARIS: LngLat = [2.35, 48.86];

const KORT: { tekst: string; farge?: string }[][] = [
    [
        { tekst: 'Paris, 1763' },
        { tekst: 'Byens forfattere og tenkere hyller en filosof', farge: BLAA },
    ],
    [
        { tekst: 'David Hume' },
        { tekst: 'Levde 1711-1776', farge: BLAA },
        { tekst: 'Han hadde lenge drømt om dette', farge: BLAA },
    ],
    [{ tekst: 'Skeptiker' }, { tekst: 'En som tviler på det andre tar for gitt', farge: GULL }],
];

export function HumeKart({ beat }: VisualProps<{ modus?: string }>) {
    const { geographies } = useFilmVerden();
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [30, 40],
                    [1020, 860],
                ],
                {
                    type: 'MultiPoint',
                    coordinates: [
                        [-11, 40.5],
                        [19, 58],
                    ],
                } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const paris = projeksjon(PARIS) as [number, number];
    const kort = beat <= 2 ? KORT[beat] : [];
    const kos = beat >= 3;

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <motion.svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
                animate={{ opacity: kos ? 0.35 : 1 }}
                transition={{ duration: 0.8 }}
            >
                <Land geographies={geographies} sti={sti} />
                <text
                    x={paris[0] - 30}
                    y={paris[1] + 150}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={900}
                    letterSpacing={6}
                    fill="#57534e"
                    opacity={0.7}
                >
                    FRANKRIKE
                </text>
                <g>
                    <circle
                        cx={paris[0]}
                        cy={paris[1]}
                        r={22}
                        fill="none"
                        stroke={BLAA}
                        strokeWidth={5}
                    >
                        <animate
                            attributeName="r"
                            values="22;70"
                            dur="2.2s"
                            repeatCount="indefinite"
                        />
                        <animate
                            attributeName="opacity"
                            values="0.9;0"
                            dur="2.2s"
                            repeatCount="indefinite"
                        />
                    </circle>
                    <circle
                        cx={paris[0]}
                        cy={paris[1]}
                        r={16}
                        fill={BLAA}
                        stroke="#ffffff"
                        strokeWidth={4}
                    />
                    <text
                        x={paris[0]}
                        y={paris[1] - 34}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill={BLAA}
                        stroke="#ffffff"
                        strokeWidth={9}
                        paintOrder="stroke"
                    >
                        Paris
                    </text>
                </g>
            </motion.svg>

            <div className="absolute right-[3%] top-0 bottom-0 w-[36%] flex flex-col justify-center gap-4">
                <AnimatePresence mode="popLayout">
                    {kort.map((k, i) => (
                        <motion.div
                            key={`${beat}-${k.tekst}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{
                                delay: i * 0.35,
                                type: 'spring',
                                stiffness: 160,
                                damping: 20,
                            }}
                            className={
                                i === 0
                                    ? 'px-5 py-3 rounded-2xl bg-slate-900 text-white font-black text-3xl shadow-xl'
                                    : 'px-5 py-3 rounded-2xl bg-white/95 text-slate-900 font-bold text-2xl shadow-xl border-l-[10px]'
                            }
                            style={k.farge ? { borderColor: k.farge } : undefined}
                        >
                            {k.tekst}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {kos && (
                    <motion.div
                        key="kos"
                        className="absolute inset-0 flex items-center justify-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <svg
                            viewBox={`0 0 ${B} ${H}`}
                            className="w-full h-full"
                            preserveAspectRatio="xMidYMid meet"
                        >
                            <Grubling beat={beat} />
                            <Kos />
                        </svg>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/** Den mørke tankeskya. Beat 3: tung og mørk. Beat 4: blek og liten, «kald og latterlig». */
function Grubling({ beat }: { beat: number }) {
    const liten = beat >= 4;
    return (
        <motion.g
            initial={false}
            animate={{ opacity: liten ? 1 : 1, scale: liten ? 0.8 : 1 }}
            transition={{ duration: 1.2 }}
            style={{ transformOrigin: '800px 210px' }}
        >
            <g>
                {[
                    [700, 210, 90],
                    [800, 175, 105],
                    [905, 210, 88],
                    [760, 255, 80],
                    [855, 258, 80],
                ].map(([x, y, r], i) => (
                    <motion.circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={r}
                        initial={false}
                        animate={{ fill: liten ? '#cbd5e1' : '#334155' }}
                        transition={{ duration: 1.2 }}
                    />
                ))}
            </g>
            <g>
                <text
                    x={800}
                    y={228}
                    textAnchor="middle"
                    fontSize={liten ? 50 : 44}
                    fontWeight={900}
                    fill={liten ? '#1e293b' : '#f8fafc'}
                >
                    {liten ? 'Kald og latterlig' : 'Mørke tanker'}
                </text>
            </g>
        </motion.g>
    );
}

/** Tre kort: middag, backgammon, venner. */
function Kos() {
    const kort = [
        { x: 260, tekst: 'Middag', tegn: <Middag /> },
        { x: 640, tekst: 'Backgammon', tegn: <Backgammon /> },
        { x: 1020, tekst: 'Venner', tegn: <Venner /> },
    ];
    return (
        <>
            {kort.map((k, i) => (
                <motion.g
                    key={k.tekst}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.5, duration: 0.6 }}
                >
                    <rect
                        x={k.x}
                        y={400}
                        width={320}
                        height={380}
                        rx={28}
                        fill="#fffaf0"
                        stroke={GULL}
                        strokeWidth={6}
                    />
                    <g transform={`translate(${k.x + 160}, 560)`}>{k.tegn}</g>
                    <text
                        x={k.x + 160}
                        y={740}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill={BLEKK}
                    >
                        {k.tekst}
                    </text>
                </motion.g>
            ))}
        </>
    );
}

function Middag() {
    return (
        <g>
            <ellipse
                cx={0}
                cy={20}
                rx={110}
                ry={46}
                fill="#e2e8f0"
                stroke="#64748b"
                strokeWidth={5}
            />
            <ellipse cx={0} cy={14} rx={72} ry={28} fill="#ffffff" />
            <ellipse cx={-14} cy={6} rx={34} ry={16} fill="#b45309" />
            <circle cx={30} cy={10} r={12} fill="#16a34a" />
            <circle cx={42} cy={20} r={10} fill="#f59e0b" />
            <rect x={-150} y={-60} width={10} height={110} rx={4} fill="#64748b" />
            <rect x={140} y={-60} width={10} height={110} rx={4} fill="#64748b" />
        </g>
    );
}

function Backgammon() {
    const spisser = [0, 1, 2, 3, 4, 5];
    return (
        <g>
            <rect x={-130} y={-90} width={260} height={180} rx={10} fill="#78350f" />
            <rect x={-118} y={-78} width={236} height={156} fill="#fde68a" />
            <rect x={-4} y={-78} width={8} height={156} fill="#78350f" />
            {spisser.map((n) => (
                <g key={n}>
                    <polygon
                        points={`${-118 + n * 19.5},-78 ${-108 + n * 19.5},-10 ${-98.5 + n * 19.5},-78`}
                        fill={n % 2 ? '#b91c1c' : '#1e293b'}
                    />
                    <polygon
                        points={`${4 + n * 19},78 ${13.5 + n * 19},10 ${23 + n * 19},78`}
                        fill={n % 2 ? '#1e293b' : '#b91c1c'}
                    />
                </g>
            ))}
            <circle cx={-60} cy={50} r={13} fill="#ffffff" stroke="#1e293b" strokeWidth={3} />
            <circle cx={60} cy={-50} r={13} fill="#1e293b" />
            <rect
                x={30}
                y={20}
                width={30}
                height={30}
                rx={5}
                fill="#ffffff"
                stroke="#1e293b"
                strokeWidth={3}
            />
            <circle cx={45} cy={35} r={4} fill="#1e293b" />
        </g>
    );
}

function Venner() {
    const farger = ['#1d4ed8', '#b91c1c', '#0f766e'];
    return (
        <g>
            {farger.map((f, i) => {
                const x = (i - 1) * 80;
                const y = i === 1 ? -10 : 10;
                return (
                    <g key={f}>
                        <circle
                            cx={x}
                            cy={y - 50}
                            r={28}
                            fill="#e8c39e"
                            stroke="#7c2d12"
                            strokeWidth={3}
                        />
                        <rect x={x - 34} y={y - 18} width={68} height={90} rx={26} fill={f} />
                    </g>
                );
            })}
        </g>
    );
}

const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String((g as { id?: unknown }).id ?? '');
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={id === FRANKRIKE ? '#fde68a' : LAND}
                        stroke="#b9ad92"
                        strokeWidth={1.5}
                    />
                );
            })}
        </>
    );
});
