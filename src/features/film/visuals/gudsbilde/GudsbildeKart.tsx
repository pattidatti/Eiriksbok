import { useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Kart over de to kirkemøtene der treenighetslæren ble slått fast: Nikea i 325 og
 * Konstantinopel i 381. Til venstre et kort med treenigheten: tre sirkler i én ring.
 * Til slutt de to synene side om side, med avsender på hvert kort.
 */

const B = 1600;
const H = 900;

const UTSNITT: Utsnitt = [
    [21, 37.2],
    [35, 43.6],
];

const NIKEA: [number, number] = [29.72, 40.43];
const KONSTANTINOPEL: [number, number] = [28.98, 41.01];

const TEKST = [
    'Treenigheten: én Gud, tre måter',
    'Ikke ferdig skrevet i Bibelen',
    'Kirkemøtet i Nikea, år 325',
    'Konstantinopel, år 381',
    'To syn på treenigheten',
];

function Navn({
    x,
    y,
    children,
    farge = '#0f172a',
    anker = 'middle',
    str = 38,
}: {
    x: number;
    y: number;
    children: ReactNode;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    str?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={900}
            fill={farge}
            stroke={farge === '#ffffff' ? 'none' : '#ffffff'}
            strokeWidth={str / 4.5}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

function Pin({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            <circle cx={x} cy={y} r={48} fill={farge} opacity={0.18} />
            <circle cx={x} cy={y} r={18} fill={farge} stroke="#ffffff" strokeWidth={5} />
        </g>
    );
}

/** Treenigheten: tre sirkler som henger sammen i én ring. */
function Treenighet({ navn }: { navn: boolean }) {
    const midt = { x: 300, y: 560 };
    const r = 70;
    const deler = [
        { navn: 'faderen', dx: 0, dy: -r },
        { navn: 'sonnen', dx: -r * 0.9, dy: r * 0.55 },
        { navn: 'anden', dx: r * 0.9, dy: r * 0.55 },
    ];
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <rect x={40} y={250} width={520} height={600} rx={28} fill="#ffffff" opacity={0.95} />
            <Navn x={midt.x} y={320} farge={FARGE.kristendom}>
                Én Gud
            </Navn>
            <circle
                cx={midt.x}
                cy={midt.y}
                r={170}
                fill="none"
                stroke={FARGE.kristendom}
                strokeWidth={8}
            />
            {deler.map((d) => (
                <circle
                    key={d.navn}
                    cx={midt.x + d.dx}
                    cy={midt.y + d.dy}
                    r={62}
                    fill={FARGE.kristendom}
                    opacity={0.75}
                />
            ))}
            {navn && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <Navn x={midt.x} y={midt.y - r + 12} str={28} farge="#ffffff">
                        Faderen
                    </Navn>
                    <Navn x={midt.x - r * 0.9} y={midt.y + r * 0.55 + 10} str={28} farge="#ffffff">
                        Sønnen
                    </Navn>
                    <Navn x={midt.x + r * 0.9} y={795} str={30} farge={FARGE.kristendom}>
                        Den hellige ånd
                    </Navn>
                </motion.g>
            )}
        </motion.g>
    );
}

export function GudsbildeKart({ beat }: VisualProps) {
    const { geographies } = useFilmVerden(UTSNITT);
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [20, 20],
                    [B - 20, H - 20],
                ],
                { type: 'MultiPoint', coordinates: [UTSNITT[0], UTSNITT[1]] } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: [number, number]) => projeksjon(ll) as [number, number];
    const [nx, ny] = p(NIKEA);
    const [kx, ky] = p(KONSTANTINOPEL);
    const tekst = TEKST[Math.min(beat, TEKST.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bfdbfe' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {geographies.map((g, i) => (
                    <path
                        key={`${g.id ?? 'x'}-${i}`}
                        d={sti(g as never) ?? undefined}
                        fill="#f5f0e6"
                        stroke="#a8a29e"
                        strokeWidth={1.5}
                    />
                ))}
                {beat >= 2 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                    >
                        <Pin x={nx} y={ny} farge={FARGE.kristendom} />
                        <Navn x={nx + 34} y={ny + 30} anker="start" farge={FARGE.kristendom}>
                            Nikea
                        </Navn>
                        <Navn x={nx + 34} y={ny + 72} anker="start" str={32}>
                            år 325
                        </Navn>
                    </motion.g>
                )}
                {beat >= 3 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                    >
                        <Pin x={kx} y={ky} farge="#7c3aed" />
                        <Navn x={kx - 30} y={ky - 40} anker="end" farge="#7c3aed">
                            Konstantinopel
                        </Navn>
                        <Navn x={kx - 30} y={ky + 4} anker="end" str={32}>
                            år 381
                        </Navn>
                    </motion.g>
                )}
                {beat <= 3 && <Treenighet navn={beat >= 1} />}
            </svg>
            <AnimatePresence>
                {beat === 1 && (
                    <motion.div
                        key="bibel"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute right-[6%] bottom-[10%] px-6 py-4 rounded-2xl bg-white/95 shadow-xl flex items-center gap-4"
                    >
                        <span className="text-4xl font-black text-slate-800">Bibelen:</span>
                        <span className="text-3xl font-bold text-slate-600">
                            står ikke ferdig skrevet
                        </span>
                    </motion.div>
                )}
                {beat === 3 && (
                    <motion.div
                        key="vedtak"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute right-[4%] bottom-[8%] px-6 py-4 rounded-2xl bg-white/95 shadow-xl"
                        style={{ maxWidth: '44%' }}
                    >
                        <div className="text-2xl font-bold text-slate-500">
                            Kirkemøtene bestemte:
                        </div>
                        <div className="text-3xl font-black text-slate-900">
                            Kristus er av det samme som Faderen, men en egen person
                        </div>
                    </motion.div>
                )}
                {beat >= 4 && (
                    <motion.div
                        key="syn"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-0 bottom-[8%] flex justify-center gap-8"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="px-7 py-5 rounded-2xl shadow-xl text-white"
                            style={{ background: FARGE.kristendom, width: '36%' }}
                        >
                            <div className="text-2xl font-bold opacity-90">Kristne mener:</div>
                            <div className="text-4xl font-black">Fortsatt én Gud</div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            className="px-7 py-5 rounded-2xl shadow-xl text-white"
                            style={{ background: FARGE.islam, width: '36%' }}
                        >
                            <div className="text-2xl font-bold opacity-90">Muslimer mener:</div>
                            <div className="text-4xl font-black">Det deler Gud opp</div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {beat >= 2 && beat <= 3 && (
                    <Oversiktskart
                        utsnitt={UTSNITT}
                        omrade={[
                            [-10, 28],
                            [50, 58],
                        ]}
                        plassering="oppe-hoyre"
                    />
                )}
            </AnimatePresence>
            <Brikke tekst={tekst} nokkel={`kart-${beat}`} />
        </div>
    );
}
