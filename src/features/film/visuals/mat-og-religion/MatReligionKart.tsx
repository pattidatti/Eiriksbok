import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Kart over fire land der jøder følger de samme matreglene: Norge, USA, Israel og Marokko.
 * Til slutt binder en tråd landene sammen i en løkke. Ingen piler: artikkelen sier ikke at
 * reglene flyttet seg fra ett land til et annet, bare at de er de samme (guiden §3b).
 */

type Modus = 'traad';
type LL = [number, number];

const B = 1600;
const H = 900;

const RAMME: [LL, LL] = [
    [-128, 12],
    [52, 72],
];

const LAND: {
    id: number;
    navn: string;
    punkt: LL;
    dx: number;
    dy: number;
    anker: 'start' | 'end' | 'middle';
}[] = [
    { id: 578, navn: 'Norge', punkt: [9.5, 61], dx: 0, dy: -50, anker: 'middle' },
    { id: 840, navn: 'USA', punkt: [-98, 39], dx: 0, dy: -40, anker: 'middle' },
    { id: 504, navn: 'Marokko', punkt: [-6.5, 31.8], dx: -36, dy: 14, anker: 'end' },
    { id: 376, navn: 'Israel', punkt: [35, 31.4], dx: 30, dy: 14, anker: 'start' },
];

const NORGE = 578;

function Kort({ children, plass }: { children: ReactNode; plass: CSSProperties }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute px-6 py-4 rounded-2xl bg-white/95 shadow-xl"
            style={plass}
        >
            {children}
        </motion.div>
    );
}

/** Kortet ligger oppe til venstre over Alaska og Canada, unna de fire landene. */
const HAV: CSSProperties = { left: '3%', top: '17%', maxWidth: '34%' };

function Kortene({ beat }: { beat: number }) {
    return (
        <AnimatePresence mode="wait">
            {beat === 0 && (
                <Kort key="k0" plass={HAV}>
                    <div className="text-3xl font-black text-slate-800">Samme regler</div>
                    <div className="text-2xl font-bold text-slate-500">på tvers av land og tid</div>
                </Kort>
            )}
            {beat === 1 && (
                <Kort key="k1" plass={HAV}>
                    <div className="text-2xl font-bold text-slate-500">
                        En jødisk gutt i Norge i dag:
                    </div>
                    <div className="text-3xl font-black" style={{ color: FARGE.jodisk }}>
                        Samme matregler som for tusen år siden
                    </div>
                </Kort>
            )}
            {beat === 2 && (
                <Kort key="k2" plass={HAV}>
                    <div className="text-2xl font-bold text-slate-500">
                        Jøder følger i dag de samme
                    </div>
                    <div className="text-3xl font-black" style={{ color: FARGE.jodisk }}>
                        matreglene i alle fire land
                    </div>
                </Kort>
            )}
            {beat >= 3 && (
                <Kort key="k3" plass={HAV}>
                    <div className="text-3xl font-black text-slate-800">Måltidet blir en tråd</div>
                    <div className="text-2xl font-bold text-slate-500">
                        som binder folk i en tro sammen
                    </div>
                </Kort>
            )}
        </AnimatePresence>
    );
}

export function MatReligionKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'traad';
    const { geographies } = useFilmVerden();
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [40, 150],
                    [B - 40, H - 20],
                ],
                { type: 'MultiPoint', coordinates: RAMME } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const punkter = LAND.map((l) => projeksjon(l.punkt) as [number, number]);
    // Tråden: en løkke Norge → Israel → Marokko → USA → Norge, med myke buer.
    const trad = (() => {
        const [n, u, m, i] = punkter;
        const bue = (a: [number, number], b: [number, number], loft: number) => {
            const mx = (a[0] + b[0]) / 2;
            const my = (a[1] + b[1]) / 2 - loft;
            return `Q ${mx} ${my} ${b[0]} ${b[1]}`;
        };
        return `M ${n[0]} ${n[1]} ${bue(n, i, -60)} ${bue(i, m, 40)} ${bue(m, u, 60)} ${bue(u, n, 120)}`;
    })();
    const lyser = (id: number) => (id === NORGE ? beat >= 0 : beat >= 2);
    const tekster = [
        'Matreglene som tråd',
        'Tusen år tilbake',
        'Fire land, samme regler',
        'En tråd i troen',
    ];
    const tekst = tekster[Math.min(beat, tekster.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bfdbfe' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {geographies.map((g, i) => {
                    const id = Number(g.id);
                    const valgt = LAND.some((l) => l.id === id) && lyser(id);
                    return (
                        <path
                            key={`${g.id ?? 'x'}-${i}`}
                            d={sti(g as never) ?? undefined}
                            fill={valgt ? '#93c5fd' : '#f5f0e6'}
                            stroke={valgt ? FARGE.jodisk : '#a8a29e'}
                            strokeWidth={valgt ? 3 : 1}
                        />
                    );
                })}
                {beat >= 3 && (
                    <motion.path
                        d={trad}
                        fill="none"
                        stroke="#d97706"
                        strokeWidth={7}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 2.4, ease: 'easeInOut' }}
                    />
                )}
                {LAND.map((l, i) => {
                    if (!lyser(l.id)) return null;
                    const [x, y] = punkter[i];
                    return (
                        <motion.g
                            key={l.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                        >
                            <circle
                                cx={x}
                                cy={y}
                                r={13}
                                fill={FARGE.jodisk}
                                stroke="#ffffff"
                                strokeWidth={4}
                            />
                            <text
                                x={x + l.dx}
                                y={y + l.dy}
                                textAnchor={l.anker}
                                fontSize={46}
                                fontWeight={900}
                                fill="#1e3a8a"
                                stroke="#ffffff"
                                strokeWidth={8}
                                paintOrder="stroke"
                            >
                                {l.navn}
                            </text>
                        </motion.g>
                    );
                })}
            </svg>
            <Kortene beat={beat} />
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
