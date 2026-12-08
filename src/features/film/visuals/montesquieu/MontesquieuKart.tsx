import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { B, DOM, GULL, H, LOV, ROD, UTOV } from './felles2d';

/**
 * Kart. «reise»: Montesquieus reise gjennom Europa 1728-1731, med England til slutt.
 * «arven»: boka over havet, og USAs grunnlov fra 1787. Ingen piler mellom stedene: artikkelen
 * sier ikke hvilken vei han reiste, eller hvordan boka kom til Amerika.
 */

type Modus = 'reise' | 'arven';
type LngLat = [number, number];

const LAND = '#f5efe0';
const HAV = '#cfe3ef';
const BESOKT = '#fcd34d';
const BESOKT_DEMPET = '#fdf0c4';
const ENGLAND = '#f59e0b';
const HJEM = '#e9d5ff';
const USA = '#fdba74';

const FRANKRIKE = '250';
const STORBRITANNIA = '826';
const BESOKTE = ['040', '348', '380', '276', '528'];
const USA_ID = '840';

const BORDEAUX: LngLat = [-0.58, 44.84];
const LONDON: LngLat = [-0.13, 51.51];
const WIEN: LngLat = [16.37, 48.21];

const UTSNITT_REISE: Utsnitt = [
    [-6, 42],
    [24, 56],
];

interface Kort {
    tekst: string;
    farge?: string;
}

const KORT: Record<Modus, Kort[][]> = {
    reise: [
        [
            { tekst: 'April 1728 til våren 1731' },
            { tekst: 'Montesquieu reiser gjennom Europa', farge: LOV },
        ],
        [
            { tekst: 'Han er innom' },
            { tekst: 'Wien, Ungarn, Italia, Tyskland og Holland', farge: GULL },
        ],
        [{ tekst: 'De to siste årene' }, { tekst: 'England fanger ham mest', farge: ROD }],
        [
            { tekst: 'I England ser han' },
            { tekst: 'Et parlament som vedtar lovene', farge: LOV },
            { tekst: 'Dommere som ikke ligger under kongen', farge: DOM },
        ],
        [
            { tekst: 'Hjem til Frankrike' },
            { tekst: 'Sterkt imponert over hvordan England blir styrt', farge: LOV },
        ],
    ],
    arven: [
        [
            { tekst: '1755: Montesquieu dør' },
            { tekst: 'Boka er oversatt til engelsk og lest langt utenfor Frankrike', farge: LOV },
        ],
        [
            { tekst: 'Tretti år senere' },
            { tekst: 'De amerikanske statene skal bygge en ny nasjon', farge: ROD },
        ],
        [
            { tekst: 'Madison om maktfordeling:' },
            { tekst: '«oraklet som alltid blir rådspurt og sitert»', farge: ROD },
        ],
        [
            { tekst: 'USAs grunnlov, 1787' },
            { tekst: 'Deler makten slik Montesquieu foreskrev', farge: ROD },
        ],
        [
            { tekst: 'USAs grunnlov, 1787' },
            { tekst: 'Kongressen lager lover', farge: LOV },
            { tekst: 'Presidenten håndhever dem', farge: UTOV },
            { tekst: 'Høyesterett og de føderale domstolene dømmer', farge: DOM },
        ],
    ],
};

function landfarge(modus: Modus, beat: number, id: string): string {
    if (modus === 'reise') {
        if (id === FRANKRIKE && (beat === 0 || beat === 4)) return HJEM;
        if (BESOKTE.includes(id)) return beat === 1 ? BESOKT : beat >= 2 ? BESOKT_DEMPET : LAND;
        if (id === STORBRITANNIA && beat >= 2) return ENGLAND;
        return LAND;
    }
    if (id === FRANKRIKE && beat === 0) return HJEM;
    if (id === USA_ID && beat >= 1) return USA;
    return LAND;
}

export function MontesquieuKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'reise';
    const { geographies } = useFilmVerden(modus === 'reise' ? UTSNITT_REISE : undefined);

    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                modus === 'reise'
                    ? [
                          [30, 40],
                          [1060, 870],
                      ]
                    : [
                          [30, 30],
                          [1570, 870],
                      ],
                {
                    type: 'MultiPoint',
                    coordinates:
                        modus === 'reise'
                            ? UTSNITT_REISE
                            : [
                                  [-125, 22],
                                  [28, 58],
                              ],
                } as never
            ),
        [modus]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];
    const liste = KORT[modus];
    const kort = liste[Math.min(beat, liste.length - 1)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <Land geographies={geographies} sti={sti} modus={modus} beat={beat} />

                {modus === 'reise' && (
                    <>
                        <Navn pos={p([2.4, 46.6])} tekst="FRANKRIKE" />
                        {beat === 1 && (
                            <>
                                <Navn pos={p([19.4, 46.8])} tekst="UNGARN" />
                                <Navn pos={p([12.2, 43.6])} tekst="ITALIA" />
                                <Navn pos={p([10.2, 51.2])} tekst="TYSKLAND" />
                                <Navn pos={p([4.2, 53.6])} tekst="HOLLAND" />
                                <By pos={p(WIEN)} tekst="Wien" farge={GULL} />
                            </>
                        )}
                        {beat >= 2 && <Navn pos={p([-2.0, 53.2])} tekst="ENGLAND" />}
                        {beat >= 2 && beat <= 3 && (
                            <By pos={p(LONDON)} tekst="London" farge={ROD} puls={beat === 2} />
                        )}
                        {(beat === 0 || beat === 4) && (
                            <By pos={p(BORDEAUX)} tekst="Bordeaux" farge={LOV} />
                        )}
                        <text x={40} y={880} fontSize={24} fontWeight={700} fill="#475569">
                            Kartet viser dagens grenser
                        </text>
                    </>
                )}

                {modus === 'arven' && (
                    <>
                        <Navn pos={p([2.4, 46.4])} tekst="FRANKRIKE" />
                        {beat >= 1 && <Navn pos={p([-108, 44])} tekst="USA" stor />}
                        {beat >= 3 && <Dokument pos={p([-86, 37])} />}
                        <text x={40} y={880} fontSize={24} fontWeight={700} fill="#475569">
                            Kartet viser dagens grenser
                        </text>
                    </>
                )}
            </svg>

            <div
                className="absolute top-0 bottom-0 flex flex-col justify-center gap-4"
                style={
                    modus === 'reise'
                        ? { right: '2.5%', width: '30%' }
                        : { left: '39%', width: '30%' }
                }
            >
                <AnimatePresence mode="popLayout">
                    {kort.map((k, i) => (
                        <motion.div
                            key={`${modus}-${beat}-${k.tekst}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{
                                delay: i * 0.4,
                                type: 'spring',
                                stiffness: 160,
                                damping: 20,
                            }}
                            className={
                                i === 0
                                    ? 'px-5 py-3 rounded-2xl bg-slate-900 text-white font-black text-2xl md:text-3xl shadow-xl'
                                    : 'px-5 py-3 rounded-2xl bg-white/95 text-slate-900 font-bold text-xl md:text-2xl shadow-xl border-l-[10px]'
                            }
                            style={k.farge ? { borderColor: k.farge } : undefined}
                        >
                            {k.tekst}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}

const Land = memo(function Land({
    geographies,
    sti,
    modus,
    beat,
}: {
    geographies: unknown[];
    sti: GeoPath;
    modus: Modus;
    beat: number;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String((g as { id?: unknown }).id ?? '');
                return (
                    <motion.path
                        key={i}
                        d={sti(g as never) ?? ''}
                        initial={false}
                        animate={{ fill: landfarge(modus, beat, id) }}
                        transition={{ duration: 1 }}
                        stroke="#b9ad92"
                        strokeWidth={1.5}
                    />
                );
            })}
        </>
    );
});

function Navn({
    pos,
    tekst,
    stor = false,
}: {
    pos: [number, number];
    tekst: string;
    stor?: boolean;
}) {
    return (
        <text
            x={pos[0]}
            y={pos[1]}
            textAnchor="middle"
            fontSize={stor ? 56 : 34}
            fontWeight={900}
            letterSpacing={5}
            fill="#44403c"
            stroke="#ffffff"
            strokeWidth={6}
            paintOrder="stroke"
            opacity={0.85}
        >
            {tekst}
        </text>
    );
}

function By({
    pos,
    tekst,
    farge,
    puls = false,
}: {
    pos: [number, number];
    tekst: string;
    farge: string;
    puls?: boolean;
}) {
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}
            style={{ transformOrigin: `${pos[0]}px ${pos[1]}px` }}
        >
            {puls && (
                <circle cx={pos[0]} cy={pos[1]} r={20} fill="none" stroke={farge} strokeWidth={5}>
                    <animate attributeName="r" values="20;60" dur="2s" repeatCount="indefinite" />
                    <animate
                        attributeName="opacity"
                        values="0.9;0"
                        dur="2s"
                        repeatCount="indefinite"
                    />
                </circle>
            )}
            <circle cx={pos[0]} cy={pos[1]} r={14} fill={farge} stroke="#ffffff" strokeWidth={4} />
            <text
                x={pos[0]}
                y={pos[1] - 28}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={8}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </motion.g>
    );
}

/** Grunnloven fra 1787 som et ark på kartet. */
function Dokument({ pos }: { pos: [number, number] }) {
    const [x, y] = pos;
    return (
        <motion.g
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
        >
            <rect
                x={x - 50}
                y={y - 60}
                width={100}
                height={130}
                rx={8}
                fill="#fffbeb"
                stroke={ROD}
                strokeWidth={5}
            />
            {[0, 1, 2, 3].map((n) => (
                <line
                    key={n}
                    x1={x - 32}
                    x2={x + 32}
                    y1={y - 30 + n * 24}
                    y2={y - 30 + n * 24}
                    stroke="#a8a29e"
                    strokeWidth={5}
                />
            ))}
            <text
                x={x}
                y={y + 110}
                textAnchor="middle"
                fontSize={32}
                fontWeight={900}
                fill={ROD}
                stroke="#ffffff"
                strokeWidth={7}
                paintOrder="stroke"
            >
                1787
            </text>
        </motion.g>
    );
}
