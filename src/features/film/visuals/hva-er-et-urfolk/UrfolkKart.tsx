import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';

/**
 * Kart til urfolk-filmen.
 *
 * «verden»: verdenskartet med eksemplene artikkelen nevner (inuitter, urfolkene i Amerika,
 * Australia, maoriene, san-folket), ett om gangen. Ingen piler: artikkelen sier ingenting om
 * at noen flyttet seg.
 * «sapmi»: Nordkalotten med de fire landene og Sápmi som en uskarp sky (ingen faste grenser),
 * og til slutt grensene mellom landene oppå skya.
 */

type Modus = 'verden' | 'sapmi';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const LAND = '#f5efe0';
const KANT = '#b9ad92';
const HAV = '#cfe3ef';
const BLA = '#1d4ed8';
const ROD = '#b91c1c';
const GRONN = '#0f766e';
const SAPMI = '#c2410c';

const NORD: Utsnitt = [
    [3, 60.5],
    [46, 71.6],
];

/** Sápmi, grovt og omtrentlig. Tegnes uskarpt og klippes etter landene. */
const SAPMI_OMRADE: LngLat[] = [
    [11.4, 61.6],
    [13.8, 61.8],
    [15.6, 63.4],
    [18.2, 64.9],
    [21.5, 65.7],
    [25.5, 66.6],
    [29.5, 66.9],
    [33.5, 66.4],
    [37.5, 66.3],
    [41.2, 67.2],
    [40.8, 68.6],
    [36.5, 69.3],
    [32, 70],
    [27, 71.1],
    [21, 70.4],
    [16, 69.4],
    [13.2, 67.6],
    [12.2, 65.6],
    [11.5, 63.6],
];

const FIRE_LAND = ['578', '752', '246', '643'];

interface Eksempel {
    tekst: string;
    punkter: LngLat[];
    tekstVed: LngLat;
    side: 'over' | 'under' | 'venstre' | 'hoyre';
    farge: string;
}

/** Eksemplene i artikkelen, i rekkefølgen stemmen nevner dem (beat 1-4). */
const EKSEMPLER: Eksempel[][] = [
    [],
    [
        {
            tekst: 'Inuitter i Arktis',
            punkter: [
                [-72, 68],
                [-42, 72],
            ],
            tekstVed: [-58, 73],
            side: 'over',
            farge: BLA,
        },
    ],
    [
        {
            tekst: 'Urfolkene i Amerika',
            punkter: [
                [-104, 44],
                [-62, -8],
            ],
            tekstVed: [-100, 41],
            side: 'under',
            farge: GRONN,
        },
    ],
    [
        {
            tekst: 'Australias opprinnelige folk',
            punkter: [[134, -25]],
            tekstVed: [152, -16],
            side: 'venstre',
            farge: SAPMI,
        },
        {
            tekst: 'Maoriene, New Zealand',
            punkter: [[173, -40]],
            tekstVed: [173, -40],
            side: 'venstre',
            farge: SAPMI,
        },
    ],
    [
        {
            tekst: 'San-folket',
            punkter: [[22, -22]],
            tekstVed: [22, -22],
            side: 'venstre',
            farge: '#7c3aed',
        },
    ],
];

const TITLER: Record<Modus, string[]> = {
    verden: [
        'Urfolk finnes på alle kontinenter',
        'Arktis',
        'Amerika',
        'Langt mot sør',
        'Sør i Afrika',
        'Over 5000 urfolkssamfunn, i rundt 90 land',
    ],
    sapmi: [
        'Samene: Norges urfolk',
        'Sápmi: i fire land',
        'Sápmi har ingen faste grenser',
        'Samene var der før grensene',
    ],
};

export function UrfolkKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'verden';
    const verden = modus === 'verden';
    const { geographies } = useFilmVerden(verden ? undefined : NORD);

    const projeksjon = useMemo(() => {
        const ramme = verden
            ? [
                  [30, 40],
                  [1570, 890],
              ]
            : [
                  [40, 120],
                  [1560, 880],
              ];
        const proj = verden ? geoNaturalEarth1() : geoMercator();
        // Hele kloden: tilpass etter kula, for hjørnene av et utsnitt gir ikke kantene i
        // Natural Earth (New Zealand havnet utenfor bildet).
        const form = verden ? { type: 'Sphere' } : { type: 'MultiPoint', coordinates: NORD };
        return proj.fitExtent(ramme as [[number, number], [number, number]], form as never);
    }, [verden]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];
    const linje = (pts: LngLat[]) => 'M ' + pts.map((ll) => p(ll).join(' ')).join(' L ');

    const titler = TITLER[modus];
    const tittel = titler[Math.min(beat, titler.length - 1)];

    // Verdenskartet: alle eksemplene som er nevnt til nå. Den nyeste er stor.
    const vist = verden ? EKSEMPLER.slice(0, Math.min(beat, 4) + 1) : [];
    const alle = verden && beat >= 5;

    const fremhevet = (id: string) => {
        if (verden) return false;
        if (beat === 0) return id === '578';
        return FIRE_LAND.includes(id);
    };

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <clipPath id="urfolk-land">
                        {geographies.map((g, i) => (
                            <path key={i} d={sti(g as never) ?? ''} />
                        ))}
                    </clipPath>
                    <filter id="urfolk-uskarp" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation={26} />
                    </filter>
                </defs>
                <motion.g
                    key={modus}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <Land geographies={geographies} sti={sti} fremhevet={fremhevet} />

                    {!verden && (
                        <g clipPath="url(#urfolk-land)">
                            <motion.path
                                d={linje(SAPMI_OMRADE) + ' Z'}
                                fill={SAPMI}
                                filter="url(#urfolk-uskarp)"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: beat <= 1 ? 0.32 : beat === 3 ? 0.45 : 0.6 }}
                                transition={{ duration: 1.4 }}
                            />
                        </g>
                    )}

                    {/* Grensene mellom landene, oppå skya */}
                    {!verden && beat === 3 && (
                        <g>
                            {geographies
                                .filter((g) =>
                                    FIRE_LAND.includes(String((g as { id?: unknown }).id))
                                )
                                .map((g, i) => (
                                    <motion.path
                                        key={i}
                                        d={sti(g as never) ?? ''}
                                        fill="none"
                                        stroke={ROD}
                                        strokeWidth={4}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 0.9 }}
                                        transition={{ duration: 0.8, delay: 0.3 + i * 0.3 }}
                                    />
                                ))}
                        </g>
                    )}

                    {!verden && <Landnavn p={p} beat={beat} />}
                    {!verden && (
                        <motion.text
                            x={p([25, 68.3])[0]}
                            y={p([25, 68.3])[1]}
                            textAnchor="middle"
                            fontSize={54}
                            fontWeight={900}
                            letterSpacing={8}
                            fill={SAPMI}
                            stroke="#ffffff"
                            strokeWidth={9}
                            paintOrder="stroke"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                        >
                            SÁPMI
                        </motion.text>
                    )}
                    {!verden && beat >= 2 && (
                        <text
                            x={p([25, 68.3])[0]}
                            y={p([25, 68.3])[1] + 44}
                            textAnchor="middle"
                            fontSize={28}
                            fontWeight={700}
                            fill="#7c2d12"
                            stroke="#ffffff"
                            strokeWidth={6}
                            paintOrder="stroke"
                        >
                            omtrentlig, uten faste grenser
                        </text>
                    )}

                    {vist.map((gruppe, gi) =>
                        gruppe.map((e) => (
                            <Eksempelmerke
                                key={e.tekst}
                                e={e}
                                p={p}
                                stor={gi === Math.min(beat, 4) && !alle}
                            />
                        ))
                    )}
                </motion.g>
            </svg>

            <div
                className={`absolute ${verden ? 'bottom-[4%]' : 'top-[4%]'} inset-x-0 flex justify-center pointer-events-none`}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tittel}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl"
                    >
                        {tittel}
                    </motion.div>
                </AnimatePresence>
            </div>

            {alle && (
                <div className="absolute left-[3%] top-[48%] pointer-events-none flex flex-col gap-3">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="px-5 py-3 rounded-2xl bg-slate-900 text-white shadow-xl text-center"
                    >
                        <div className="text-4xl font-black">over 5000</div>
                        <div className="text-xl font-semibold">urfolkssamfunn</div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="px-5 py-3 rounded-2xl bg-slate-900 text-white shadow-xl text-center"
                    >
                        <div className="text-4xl font-black">ca. 90</div>
                        <div className="text-xl font-semibold">land</div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}

const Land = memo(function Land({
    geographies,
    sti,
    fremhevet,
}: {
    geographies: unknown[];
    sti: GeoPath;
    fremhevet: (id: string) => boolean;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String((g as { id?: unknown }).id ?? '');
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={fremhevet(id) ? '#fde7cf' : LAND}
                        stroke={KANT}
                        strokeWidth={1.5}
                    />
                );
            })}
        </>
    );
});

const LANDNAVN: [LngLat, string, number][] = [
    [[9.2, 61.6], 'NORGE', 0],
    [[16.0, 62.6], 'SVERIGE', 1],
    [[26.4, 63.0], 'FINLAND', 1],
    [[38.5, 63.3], 'RUSSLAND', 1],
];

function Landnavn({ p, beat }: { p: (ll: LngLat) => [number, number]; beat: number }) {
    return (
        <>
            {LANDNAVN.filter(([, , fra]) => beat >= fra).map(([ll, tekst]) => {
                const [x, y] = p(ll);
                return (
                    <motion.text
                        key={tekst}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        letterSpacing={5}
                        fill="#57534e"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.85 }}
                        transition={{ duration: 0.6 }}
                    >
                        {tekst}
                    </motion.text>
                );
            })}
        </>
    );
}

function Eksempelmerke({
    e,
    p,
    stor,
}: {
    e: Eksempel;
    p: (ll: LngLat) => [number, number];
    stor: boolean;
}) {
    const [tx, ty] = p(e.tekstVed);
    const fs = stor ? 40 : 34;
    const dx = e.side === 'venstre' ? -30 : e.side === 'hoyre' ? 30 : 0;
    const dy = e.side === 'over' ? -30 : e.side === 'under' ? 30 + fs : fs * 0.35;
    const anker = e.side === 'venstre' ? 'end' : e.side === 'hoyre' ? 'start' : 'middle';
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            {e.punkter.map((ll, i) => {
                const [x, y] = p(ll);
                return (
                    <circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={stor ? 18 : 13}
                        fill={e.farge}
                        stroke="#ffffff"
                        strokeWidth={4}
                    />
                );
            })}
            <text
                x={tx + dx}
                y={ty + dy}
                textAnchor={anker}
                fontSize={fs}
                fontWeight={900}
                fill={e.farge}
                stroke="#ffffff"
                strokeWidth={7}
                paintOrder="stroke"
            >
                {e.tekst}
            </text>
        </motion.g>
    );
}
