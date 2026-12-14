import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    geoContains,
    geoMercator,
    geoNaturalEarth1,
    geoPath,
    type GeoPath,
    type GeoProjection,
} from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { OST_TYSKLAND, VEST_BERLIN, rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { frø } from './felles3d';

/**
 * Kart over opprøret, i tre modus:
 * «usa»: Berkeley i California, der studentopprøret startet på gata høsten 1964.
 * «vietnam»: Tet-offensiven, med over 100 byer i Sør-Vietnam som angripes samme natt.
 * «verden»: opprøret utenfor Vesten: Tsjekkoslovakia, Polen, Jugoslavia, Vest-Tyskland,
 * Etiopia og Kina, ett land om gangen.
 */

const B = 1600;
const H = 900;
type LngLat = [number, number];
type Modus = 'usa' | 'vietnam' | 'verden';

const FARGE = {
    hav: '#cfe3f0',
    land: '#efe7d6',
    kant: '#b9ad92',
    usa: '#1e3a8a',
    vietnam: '#b45309',
    ost: '#b91c1c',
    vest: '#7c3aed',
    sor: '#15803d',
    kina: '#c2410c',
    ddr: '#e2dccd',
};

const USA = 840;
const VIETNAM = 704;
const TSJEKKOSLOVAKIA = [203, 703];
const POLEN = 616;
const JUGOSLAVIA = [705, 191, 70, 688, 499, 807];
const TYSKLAND = 276;
const ETIOPIA = [231, 232]; // Eritrea var en del av Etiopia i 1968
const KINA = 156;

const VIET_UTSNITT: Utsnitt = [
    [99, 7.5],
    [115, 24],
];

function lagProjeksjon(modus: Modus): GeoProjection {
    if (modus === 'usa')
        return geoNaturalEarth1().fitExtent(
            [
                [80, 160],
                [B - 80, H - 40],
            ],
            rammePunkter([-128, 24], [-64, 50]) as never
        );
    if (modus === 'vietnam')
        return geoMercator().fitExtent(
            [
                [120, 150],
                [B - 120, H - 30],
            ],
            rammePunkter(VIET_UTSNITT[0], VIET_UTSNITT[1]) as never
        );
    return geoNaturalEarth1().fitExtent(
        [
            [40, 140],
            [B - 40, H - 30],
        ],
        rammePunkter([-12, 0], [128, 60]) as never
    );
}

function fargeFor(modus: Modus, beat: number, id: number): string {
    if (modus === 'usa') return id === USA ? '#c7d2fe' : FARGE.land;
    if (modus === 'vietnam') return id === VIETNAM ? '#fde3c4' : FARGE.land;
    if (TSJEKKOSLOVAKIA.includes(id)) return FARGE.ost;
    if (beat >= 1 && (id === POLEN || JUGOSLAVIA.includes(id))) return '#f87171';
    if (beat >= 2 && id === TYSKLAND) return FARGE.vest;
    if (beat >= 3 && ETIOPIA.includes(id)) return FARGE.sor;
    if (beat >= 5 && id === KINA) return FARGE.kina;
    return FARGE.land;
}

const BRIKKER: Record<Modus, string[]> = {
    usa: [
        'USA: tilbake til 1964',
        'Høsten 1964: Berkeley i California',
        'Forbudt å drive politikk',
        'Regnes som stedet der opprøret startet på gata',
    ],
    vietnam: [
        'Vietnamkrigen',
        'Natt til 31. januar 1968',
        'Over 100 byer angripes',
        'Tet-offensiven',
    ],
    verden: [
        'Tsjekkoslovakia: Praha-våren',
        'Polen og Jugoslavia',
        'Vest-Tyskland',
        'Etiopia: Addis Abeba',
        'Nykolonialisme',
        'Kina: for Mao, ikke mot ham',
    ],
};

const KORT: Partial<Record<Modus, ({ tittel: string; tekst: string } | null)[]>> = {
    usa: [
        null,
        null,
        {
            tittel: 'Ledelsen ved universitetet:',
            tekst: 'Studentene får ikke drive politikk på campus',
        },
        { tittel: 'Berkeley, høsten 1964', tekst: 'Studentene aksjonerer mot ledelsen' },
    ],
    verden: [
        { tittel: 'Praha-våren', tekst: 'Folk krever mer frihet fra det kommunistiske styret' },
        { tittel: 'Studentene tapte', tekst: 'i Polen og Tsjekkoslovakia, den gangen' },
        { tittel: 'Rudi Dutschke', tekst: 'Studentleder, skutt i 1968. Overlevde så vidt.' },
        { tittel: 'Studentene angriper et moteshow', tekst: 'der miniskjørtet skulle vises fram' },
        {
            tittel: 'Studentene mente:',
            tekst: 'Vesten vil fortsatt bestemme over tidligere kolonier',
        },
        { tittel: 'Kulturrevolusjonen', tekst: 'Studentene i spissen, for lederen Mao Zedong' },
    ],
};

export function UngdomKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'usa';
    const { geographies } = useFilmVerden(modus === 'vietnam' ? VIET_UTSNITT : undefined);
    const projeksjon = useMemo(() => lagProjeksjon(modus), [modus]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];
    const brikker = BRIKKER[modus];
    const brikke = brikker[Math.min(beat, brikker.length - 1)];
    const kort = KORT[modus]?.[Math.min(beat, (KORT[modus]?.length ?? 1) - 1)] ?? null;
    const tyskland = geographies.find((g) => Number(g.id) === TYSKLAND);
    const vietnam = geographies.find((g) => Number(g.id) === VIETNAM);

    // Byene i Sør-Vietnam: en tett, utellbar sverm av punkter inne i landet, sør for ca. 17° N.
    const byer = useMemo(() => {
        if (!vietnam) return [] as LngLat[];
        const ut: LngLat[] = [];
        for (let i = 0; ut.length < 110 && i < 4000; i++) {
            const pt: LngLat = [104.4 + frø(i) * 5.2, 8.6 + frø(i + 999) * 8];
            if (geoContains(vietnam as never, pt)) ut.push(pt);
        }
        return ut;
    }, [vietnam]);

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: FARGE.hav }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    {tyskland && (
                        <clipPath id="u68-tyskland">
                            <path d={sti(tyskland as never) ?? ''} />
                        </clipPath>
                    )}
                </defs>
                <Land
                    geographies={geographies}
                    sti={sti}
                    farge={(id) => fargeFor(modus, beat, id)}
                    nokkel={`${modus}-${beat}`}
                />

                {modus === 'verden' && tyskland && (
                    <>
                        <path
                            d={sti(OST_TYSKLAND as never) ?? ''}
                            fill={FARGE.ddr}
                            clipPath="url(#u68-tyskland)"
                            stroke={FARGE.kant}
                            strokeWidth={1}
                        />
                        <path
                            d={sti(VEST_BERLIN as never) ?? ''}
                            fill={beat >= 2 ? FARGE.vest : FARGE.land}
                        />
                    </>
                )}

                {modus === 'usa' && (
                    <>
                        <Etikett pos={p([-98, 39])} tekst="USA" farge={FARGE.usa} stor />
                        {beat >= 1 && (
                            <Punkt pos={p([-122.27, 37.87])} farge="#b91c1c" puls={beat >= 3} />
                        )}
                        {beat >= 1 && (
                            <Etikett pos={p([-114, 33.2])} tekst="Berkeley" farge="#991b1b" />
                        )}
                        {beat >= 1 && (
                            <Etikett
                                pos={p([-116.5, 30.2])}
                                tekst="California"
                                farge="#57534e"
                                liten
                            />
                        )}
                    </>
                )}

                {modus === 'vietnam' && (
                    <>
                        <Etikett pos={p([104.6, 21.8])} tekst="Vietnam" farge="#92400e" stor />
                        {beat >= 1 && (
                            <Etikett pos={p([110.6, 19.4])} tekst="Nord-Vietnam" farge="#57534e" />
                        )}
                        {beat >= 1 && (
                            <Etikett pos={p([112.6, 15.2])} tekst="Sør-Vietnam" farge="#57534e" />
                        )}
                        {beat >= 2 &&
                            byer.map((pt, i) => {
                                const [x, y] = p(pt);
                                return (
                                    <motion.circle
                                        key={i}
                                        cx={x}
                                        cy={y}
                                        r={9}
                                        fill="#dc2626"
                                        stroke="#ffffff"
                                        strokeWidth={2}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{
                                            delay: 0.3 + (i % 37) * 0.04 + Math.floor(i / 37) * 0.3,
                                        }}
                                    />
                                );
                            })}
                    </>
                )}

                {modus === 'verden' && (
                    <>
                        <Punkt pos={p([14.42, 50.08])} farge="#7f1d1d" puls={beat === 0} />
                        <Etikett pos={p([14.4, 46.4])} tekst="Praha" farge="#7f1d1d" liten />
                        {beat >= 1 && (
                            <Etikett pos={p([27, 54.2])} tekst="Polen" farge="#991b1b" liten />
                        )}
                        {beat >= 1 && (
                            <Etikett
                                pos={p([20.6, 41.2])}
                                tekst="Jugoslavia"
                                farge="#991b1b"
                                liten
                            />
                        )}
                        {beat >= 2 && (
                            <Etikett
                                pos={p([1.5, 53.6])}
                                tekst="Vest-Tyskland"
                                farge="#5b21b6"
                                liten
                            />
                        )}
                        {beat >= 3 && (
                            <Punkt pos={p([38.75, 9.0])} farge="#14532d" puls={beat === 3} />
                        )}
                        {beat >= 3 && (
                            <Etikett pos={p([53, 9.5])} tekst="Addis Abeba" farge="#14532d" liten />
                        )}
                        {beat >= 5 && (
                            <Etikett pos={p([104, 34])} tekst="Kina" farge="#9a3412" stor />
                        )}
                    </>
                )}
            </svg>

            {modus === 'vietnam' && (
                <Oversiktskart
                    utsnitt={VIET_UTSNITT}
                    omrade={[
                        [70, -12],
                        [150, 45],
                    ]}
                    plassering="nede-hoyre"
                    etikett="Sørøst-Asia"
                />
            )}

            {modus === 'vietnam' && beat === 3 && (
                <div
                    className="absolute left-[6%] bottom-[10%] px-6 py-4 rounded-3xl shadow-2xl"
                    style={{ background: 'rgba(255,255,255,0.95)' }}
                >
                    <div className="font-display font-black text-4xl text-red-700">Tet</div>
                    <div className="text-xl font-semibold text-slate-600">
                        det vietnamesiske nyttåret
                    </div>
                </div>
            )}

            {modus === 'vietnam' && beat === 2 && (
                <div
                    className="absolute left-[6%] bottom-[10%] px-6 py-4 rounded-3xl shadow-2xl"
                    style={{ background: 'rgba(255,255,255,0.95)' }}
                >
                    <div className="font-display font-black text-5xl text-red-700">over 100</div>
                    <div className="text-xl font-semibold text-slate-600">byer i Sør-Vietnam</div>
                </div>
            )}

            <div className="absolute top-[5%] inset-x-0 flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${modus}-${beat}`}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: 0.3 }}
                        className="px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-3xl text-slate-900"
                        style={{ background: 'rgba(255,255,255,0.95)' }}
                    >
                        {brikke}
                    </motion.div>
                </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
                {kort && (
                    <motion.div
                        key={`${modus}-kort-${beat}`}
                        initial={{ opacity: 0, x: -24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: 0.6 }}
                        className="absolute px-5 py-4 rounded-2xl shadow-2xl"
                        style={{
                            background: 'rgba(255,255,255,0.96)',
                            width: '19rem',
                            left: modus === 'usa' ? undefined : '3%',
                            right: modus === 'usa' ? '4%' : undefined,
                            bottom: modus === 'usa' ? '12%' : '8%',
                        }}
                    >
                        <div className="font-display font-black text-2xl text-slate-900">
                            {kort.tittel}
                        </div>
                        <div className="text-xl font-semibold mt-1" style={{ color: '#475569' }}>
                            {kort.tekst}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/** Landene tegnes på nytt bare når fargene endrer seg. CSS glir mellom fargene. */
const Land = memo(
    function Land({
        geographies,
        sti,
        farge,
    }: {
        geographies: { id?: string | number }[];
        sti: GeoPath;
        farge: (id: number) => string;
        nokkel: string;
    }) {
        return (
            <>
                {geographies.map((g, i) => (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={farge(Number(g.id))}
                        stroke={FARGE.kant}
                        strokeWidth={0.8}
                        vectorEffect="non-scaling-stroke"
                        style={{ transition: 'fill 1.1s ease' }}
                    />
                ))}
            </>
        );
    },
    (a, b) => a.nokkel === b.nokkel && a.geographies === b.geographies && a.sti === b.sti
);

function Etikett({
    pos,
    tekst,
    farge = '#0f172a',
    stor,
    liten,
}: {
    pos: [number, number];
    tekst: string;
    farge?: string;
    stor?: boolean;
    liten?: boolean;
}) {
    return (
        <motion.text
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            x={pos[0]}
            y={pos[1]}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={stor ? 58 : liten ? 40 : 46}
            fontWeight={900}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={9}
            paintOrder="stroke"
        >
            {tekst}
        </motion.text>
    );
}

/** Et punkt for en by, med en ring som pulserer (SMIL, så den også animerer i skjermbildene). */
function Punkt({ pos, farge, puls }: { pos: [number, number]; farge: string; puls?: boolean }) {
    return (
        <g>
            {puls && (
                <circle cx={pos[0]} cy={pos[1]} r={20} fill="none" stroke={farge} strokeWidth={6}>
                    <animate
                        attributeName="r"
                        from="20"
                        to="90"
                        dur="2s"
                        repeatCount="indefinite"
                    />
                    <animate
                        attributeName="opacity"
                        from="0.9"
                        to="0"
                        dur="2s"
                        repeatCount="indefinite"
                    />
                </circle>
            )}
            <circle cx={pos[0]} cy={pos[1]} r={16} fill={farge} stroke="#ffffff" strokeWidth={5} />
        </g>
    );
}
