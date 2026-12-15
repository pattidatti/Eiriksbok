import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Kart over Nord-Europa.
 * «london»: regjeringen i eksil i London lager reglene for oppgjøret etter krigen.
 * «tyskland»: kvinner som hadde giftet seg med en tysker, mister statsborgerskapet og
 * blir sendt til Tyskland.
 * Kartet står til venstre, forklaringene til høyre.
 */

type Modus = 'london' | 'tyskland';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const HAV = '#cfe3ef';
const LAND = '#f5efe0';
const KANT = '#b9ad92';
const NORGE_ID = '578';

const STED = {
    london: [-0.13, 51.5] as LngLat,
    oslo: [10.75, 59.91] as LngLat,
    tyskland: [10.0, 52.6] as LngLat,
};

const UTSNITT: Record<Modus, [LngLat, LngLat]> = {
    london: [
        [-9, 49],
        [31, 71.5],
    ],
    tyskland: [
        [-1, 47],
        [31, 71.5],
    ],
};

interface Kort {
    tekst: string;
    farge?: string;
}

const KORT: Record<Modus, Kort[][]> = {
    london: [
        [{ tekst: 'Under krigen' }, { tekst: 'Regjeringen sitter i London, i eksil', farge: FARGE.lov }],
        [{ tekst: 'Fra London' }, { tekst: 'Regler for straff når krigen er over', farge: FARGE.lov }],
        [{ tekst: '15. desember 1944' }, { tekst: 'Landssvikanordningen', farge: FARGE.straff }, { tekst: 'Den viktigste regelen' }],
    ],
    tyskland: [
        [{ tekst: 'Etter freden' }, { tekst: 'Kvinner gift med en tysker', farge: FARGE.kvinne }],
        [{ tekst: 'Statsborgerskapet' }, { tekst: 'Ikke lenger norsk statsborger', farge: FARGE.straff }],
        [{ tekst: 'Sendt ut av Norge' }, { tekst: 'til Tyskland', farge: FARGE.straff }],
    ],
};

function Pil({ d, farge }: { d: string; farge: string }) {
    return (
        <>
            <motion.path
                d={d}
                fill="none"
                stroke="#ffffff"
                strokeWidth={14}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, ease: 'easeInOut' }}
            />
            <motion.path
                d={d}
                fill="none"
                stroke={farge}
                strokeWidth={8}
                strokeLinecap="round"
                markerEnd="url(#landssvik-pil)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, ease: 'easeInOut' }}
            />
        </>
    );
}

function Punkt({
    xy,
    tekst,
    farge,
    under = false,
    venstre = false,
}: {
    xy: [number, number];
    tekst: string;
    farge: string;
    under?: boolean;
    venstre?: boolean;
}) {
    const [x, y] = xy;
    return (
        <g>
            <circle cx={x} cy={y} r={15} fill={farge} stroke="#ffffff" strokeWidth={5} />
            <text
                x={venstre ? x - 28 : x + 28}
                y={under ? y + 58 : y + 14}
                textAnchor={venstre ? 'end' : 'start'}
                fontSize={42}
                fontWeight={800}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={9}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </g>
    );
}

export function LandssvikKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'london';
    const [sv, no] = UTSNITT[modus];
    const { geographies } = useFilmVerden([sv, no]);
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [40, 40],
                    [1000, 860],
                ],
                { type: 'MultiPoint', coordinates: [sv, no] } as never
            ),
        [sv, no]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];
    const bue = (a: LngLat, b: LngLat, boy: number) => {
        const [x1, y1] = p(a);
        const [x2, y2] = p(b);
        const mx = (x1 + x2) / 2 - (y2 - y1) * boy;
        const my = (y1 + y2) / 2 + (x2 - x1) * boy;
        return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
    };
    const kort = KORT[modus][Math.min(beat, KORT[modus].length - 1)];
    const norgeFarge = modus === 'london' ? '#d6b98c' : beat >= 1 ? '#f3c4d6' : '#e9a3bf';

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                <defs>
                    <marker id="landssvik-pil" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
                        <path d="M0,0 L10,5 L0,10 z" fill={modus === 'london' ? FARGE.lov : FARGE.straff} />
                    </marker>
                </defs>
                {geographies.map((g, i) => {
                    const norge = String((g as { id?: unknown }).id) === NORGE_ID;
                    return (
                        <path
                            key={i}
                            d={sti(g as never) ?? ''}
                            fill={norge ? norgeFarge : LAND}
                            stroke={norge ? '#7c5a2e' : KANT}
                            strokeWidth={norge ? 2 : 1}
                        />
                    );
                })}

                {modus === 'london' && (
                    <>
                        <text
                            x={p([11.2, 62.6])[0]}
                            y={p([11.2, 62.6])[1]}
                            textAnchor="middle"
                            fontSize={46}
                            fontWeight={900}
                            fill="#5b3a1e"
                            stroke="#ffffff"
                            strokeWidth={8}
                            paintOrder="stroke"
                        >
                            NORGE
                        </text>
                        <text
                            x={p([11.2, 62.6])[0]}
                            y={p([11.2, 62.6])[1] + 48}
                            textAnchor="middle"
                            fontSize={38}
                            fontWeight={700}
                            fill="#5b3a1e"
                            stroke="#ffffff"
                            strokeWidth={8}
                            paintOrder="stroke"
                        >
                            okkupert
                        </text>
                        <Punkt xy={p(STED.london)} tekst="London" farge={FARGE.lov} venstre under />
                        <Punkt xy={p(STED.oslo)} tekst="Oslo" farge="#5b3a1e" />
                        {beat >= 1 && <Pil key="london-oslo" d={bue(STED.london, STED.oslo, -0.18)} farge={FARGE.lov} />}
                        {beat >= 2 && (
                            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                                <rect
                                    x={p(STED.london)[0] - 70}
                                    y={p(STED.london)[1] - 210}
                                    width={120}
                                    height={150}
                                    rx={10}
                                    fill="#ffffff"
                                    stroke={FARGE.straff}
                                    strokeWidth={5}
                                />
                                {[0, 1, 2, 3, 4].map((i) => (
                                    <rect
                                        key={i}
                                        x={p(STED.london)[0] - 50}
                                        y={p(STED.london)[1] - 185 + i * 24}
                                        width={i === 4 ? 50 : 80}
                                        height={9}
                                        rx={4}
                                        fill="#94a3b8"
                                    />
                                ))}
                            </motion.g>
                        )}
                    </>
                )}

                {modus === 'tyskland' && (
                    <>
                        <Punkt xy={p(STED.oslo)} tekst="Norge" farge={FARGE.kvinne} />
                        {beat >= 1 && (
                            <circle
                                cx={p(STED.oslo)[0]}
                                cy={p(STED.oslo)[1]}
                                r={34}
                                fill="none"
                                stroke={FARGE.straff}
                                strokeWidth={6}
                            />
                        )}
                        {beat >= 2 && (
                            <>
                                <Pil key="oslo-tyskland" d={bue(STED.oslo, STED.tyskland, 0.2)} farge={FARGE.straff} />
                                <Punkt xy={p(STED.tyskland)} tekst="Tyskland" farge={FARGE.straff} under />
                            </>
                        )}
                    </>
                )}
            </svg>

            <div className="absolute top-0 bottom-0 flex flex-col justify-center gap-4" style={{ right: '3%', width: '34%' }}>
                <AnimatePresence mode="popLayout">
                    {kort.map((k, i) => (
                        <motion.div
                            key={`${modus}-${beat}-${k.tekst}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ delay: i * 0.5, type: 'spring', stiffness: 160, damping: 20 }}
                            className="px-6 py-4 rounded-2xl shadow-xl"
                            style={{
                                background: 'rgba(255,255,255,0.96)',
                                borderLeft: k.farge ? `10px solid ${k.farge}` : undefined,
                            }}
                        >
                            <div
                                className={k.farge ? 'font-black' : 'text-2xl font-bold'}
                                style={{ color: k.farge ?? '#475569', fontSize: k.farge ? (k.tekst.length > 18 ? 26 : 30) : undefined }}
                            >
                                {k.tekst}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
