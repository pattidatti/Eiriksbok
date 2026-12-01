import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';

/**
 * Kart over Nordkalotten: hvor Læstadius levde, hvordan vekkelsen spredte seg (også med
 * utvandrerne), konflikten i Kautokeino og det som skjedde etter rettssaken. Kartet står til
 * venstre, kortene med forklaringer til høyre.
 */

type Modus = 'presten' | 'spredning' | 'kautokeino' | 'dommen';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const LILLA = '#7c3aed';
const GULT = '#b45309';
const ROD = '#b91c1c';
const BLA = '#1d4ed8';
const GRONN = '#0f766e';
const LAND = '#f5efe0';
const KANT = '#b9ad92';

const STED = {
    jakkvik: [16.97, 66.38] as LngLat,
    karesuando: [22.48, 68.44] as LngLat,
    pajala: [23.37, 67.21] as LngLat,
    kautokeino: [23.04, 69.01] as LngLat,
    alta: [23.27, 69.97] as LngLat,
    lyngen: [20.22, 69.58] as LngLat,
    ibestad: [17.18, 68.78] as LngLat,
    oslo: [10.75, 59.91] as LngLat,
};

/** Nordkalotten, grovt: tegnes som en uskarp sky klippet etter landene. */
const NORDKALOTTEN: LngLat[] = [
    [13, 67.2],
    [18, 66.2],
    [24, 66.0],
    [30, 66.0],
    [36, 66.3],
    [41.5, 66.6],
    [41.5, 68.6],
    [36, 69.6],
    [31, 70.6],
    [26, 71.3],
    [20, 70.6],
    [15, 69.4],
];

interface Kort {
    tekst: string;
    farge?: string;
}

const KORT: Record<Modus, Kort[][]> = {
    presten: [
        [{ tekst: '1800' }, { tekst: 'Født i Jäkkvik i Sverige', farge: LILLA }],
        [
            { tekst: 'Slekta' },
            { tekst: 'Flere hadde vært prester', farge: BLA },
            { tekst: 'Same på morssiden', farge: GULT },
        ],
        [
            { tekst: '1826' },
            { tekst: 'Prest i Karesuando', farge: LILLA },
            { tekst: 'De fleste her var samer', farge: GULT },
        ],
        [
            { tekst: 'Ved siden av' },
            { tekst: 'Forsket på planter', farge: GRONN },
            { tekst: 'Lagt merke til langt utenfor Norden', farge: GRONN },
        ],
        [{ tekst: '1861' }, { tekst: 'Dør i Pajala', farge: LILLA }],
    ],
    spredning: [
        [{ tekst: '1840-årene' }, { tekst: 'Vekkelsen sprer seg fra Karesuando', farge: LILLA }],
        [{ tekst: 'Sent i 1840-årene' }, { tekst: 'Vekkelsen når Norge', farge: LILLA }],
        [
            { tekst: 'Nordkalotten' },
            { tekst: 'De nordligste delene av Norge, Sverige, Finland og Russland', farge: LILLA },
        ],
        [
            { tekst: 'Med utvandrerne' },
            { tekst: 'Canada og USA', farge: BLA },
            { tekst: 'Estland og Russland', farge: BLA },
        ],
    ],
    kautokeino: [
        [
            { tekst: 'Kautokeino' },
            { tekst: 'Vekkelsesfolket', farge: LILLA },
            { tekst: 'mot makta i bygda', farge: ROD },
        ],
        [
            { tekst: 'Makta i bygda' },
            { tekst: 'Handelsmannen', farge: ROD },
            { tekst: 'Presten', farge: ROD },
            { tekst: 'Lensmannen', farge: ROD },
        ],
        [
            { tekst: 'Brennevinet' },
            { tekst: 'Mange samer i gjeld og fattigdom', farge: ROD },
            { tekst: 'Vekkelsesfolket krever slutt på salget', farge: LILLA },
        ],
        [
            { tekst: 'Grensa' },
            { tekst: 'Russland stenger grensa', farge: ROD },
            { tekst: 'Reindrifta mister beiteland', farge: ROD },
        ],
        [
            { tekst: 'Harde straffer' },
            { tekst: 'mot dem som protesterte', farge: ROD },
            { tekst: 'Stemningen blir enda mer spent' },
        ],
    ],
    dommen: [
        [{ tekst: 'Rettssaken' }, { tekst: 'Fem dømt til døden', farge: ROD }],
        [
            { tekst: '14. oktober 1854' },
            { tekst: 'Aslak Hætta og Mons Somby', farge: ROD },
            { tekst: 'Halshugget i Alta' },
        ],
        [
            { tekst: 'Etterpå' },
            { tekst: 'Hodene sendt til Universitetet i Oslo for forskning', farge: ROD },
        ],
        [
            { tekst: '1997' },
            { tekst: 'Tilbake til etterkommerne', farge: GRONN },
            { tekst: 'Gravlagt i Kåfjord', farge: GRONN },
        ],
        [
            { tekst: 'Læstadianismens mørkeste hendelse i Norge' },
            { tekst: 'Én gruppe på ett sted', farge: ROD },
            { tekst: 'Vekkelse, fattigdom og gjeld traff hverandre' },
        ],
        [
            { tekst: 'Andre steder' },
            { tekst: 'De aller fleste læstadianere gikk aldri til vold', farge: GRONN },
        ],
    ],
};

const NORD: Utsnitt = [
    [14.5, 67.6],
    [31, 71.2],
];
const NORGE_HELE: Utsnitt = [
    [3, 57.6],
    [33, 71.4],
];
const VERDEN: Utsnitt = [
    [-118, 24],
    [62, 73],
];

/** Utsnittet per modus og beat. `fin` = det fine kartet med bare landene i utsnittet. */
function utsnittFor(modus: Modus, beat: number): { u: Utsnitt; fin: boolean } {
    if (modus === 'presten')
        return {
            u: [
                [12.5, 64.8],
                [30, 70.4],
            ],
            fin: true,
        };
    if (modus === 'spredning') {
        if (beat >= 3) return { u: VERDEN, fin: false };
        return {
            u: [
                [10, 64.2],
                [42, 71.6],
            ],
            fin: true,
        };
    }
    if (modus === 'kautokeino') return { u: NORD, fin: true };
    return { u: beat === 2 || beat === 3 ? NORGE_HELE : NORD, fin: true };
}

export function LaestadianismenKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'presten';
    const { u, fin } = utsnittFor(modus, beat);
    const { geographies } = useFilmVerden(fin ? u : undefined);

    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [40, 40],
                    [1000, 860],
                ],
                { type: 'MultiPoint', coordinates: u } as never
            ),
        [u]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];
    const linje = (pts: LngLat[]) => 'M ' + pts.map((ll) => p(ll).join(' ')).join(' L ');

    const kort = KORT[modus][Math.min(beat, KORT[modus].length - 1)] ?? [];
    const verden = modus === 'spredning' && beat >= 3;
    const nokkel = `${modus}-${verden ? 'v' : u[0].join()}`;

    return (
        <div className="absolute inset-0 bg-[#cfe3ef] overflow-hidden">
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <clipPath id="laest-land">
                        {geographies.map((g, i) => (
                            <path key={i} d={sti(g as never) ?? ''} />
                        ))}
                    </clipPath>
                    <filter id="laest-uskarp" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation={22} />
                    </filter>
                </defs>
                <motion.g
                    key={nokkel}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <Land geographies={geographies} sti={sti} />

                    {/* Nordkalotten som en uskarp sky */}
                    {modus === 'spredning' && beat === 2 && (
                        <g clipPath="url(#laest-land)">
                            <motion.path
                                d={linje(NORDKALOTTEN) + ' Z'}
                                fill={LILLA}
                                filter="url(#laest-uskarp)"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.45 }}
                                transition={{ duration: 1.4 }}
                            />
                        </g>
                    )}

                    {modus === 'presten' && <Landnavn p={p} sett="presten" />}
                    {modus === 'spredning' && !verden && <Landnavn p={p} sett="spredning" />}
                    {(modus === 'kautokeino' || (modus === 'dommen' && u === NORD)) && (
                        <Landnavn p={p} sett="nord" />
                    )}
                    {modus === 'dommen' && u === NORGE_HELE && <Landnavn p={p} sett="norge" />}

                    {modus === 'presten' && (
                        <>
                            <Merke
                                ll={STED.jakkvik}
                                tekst="Jäkkvik"
                                p={p}
                                farge={LILLA}
                                stor={beat <= 1}
                                venstre
                            />
                            {beat >= 2 && (
                                <Merke
                                    ll={STED.karesuando}
                                    tekst="Karesuando"
                                    p={p}
                                    farge={LILLA}
                                    stor={beat <= 3}
                                    hoyre
                                />
                            )}
                            {beat === 3 && <Blomst ll={[21.2, 67.85]} p={p} />}
                            {beat >= 4 && (
                                <Merke
                                    ll={STED.pajala}
                                    tekst="Pajala"
                                    p={p}
                                    farge={LILLA}
                                    stor
                                    hoyre
                                />
                            )}
                        </>
                    )}

                    {modus === 'spredning' && !verden && (
                        <>
                            <Puls ll={STED.karesuando} p={p} />
                            {beat >= 1 &&
                                [STED.kautokeino, STED.alta, STED.lyngen, STED.ibestad].map(
                                    (ll, i) => (
                                        <Pil
                                            key={i}
                                            d={linje([STED.karesuando, ll])}
                                            farge={LILLA}
                                            varighet={1.2}
                                            forsinkelse={i * 0.4}
                                        />
                                    )
                                )}
                            <Merke
                                ll={STED.karesuando}
                                tekst="Karesuando"
                                p={p}
                                farge={LILLA}
                                stor
                                under
                            />
                            {beat >= 1 && (
                                <>
                                    <Merke
                                        ll={STED.kautokeino}
                                        tekst="Kautokeino"
                                        p={p}
                                        farge={LILLA}
                                        hoyre
                                    />
                                    <Merke ll={STED.alta} tekst="Alta" p={p} farge={LILLA} hoyre />
                                    <Merke ll={STED.lyngen} tekst="Lyngen" p={p} farge={LILLA} />
                                    <Merke
                                        ll={STED.ibestad}
                                        tekst="Ibestad"
                                        p={p}
                                        farge={LILLA}
                                        venstre
                                    />
                                </>
                            )}
                        </>
                    )}

                    {verden && (
                        <>
                            <Pil
                                d={linje([
                                    [22, 68],
                                    [-20, 64],
                                    [-100, 57],
                                ])}
                                farge={BLA}
                                varighet={1.8}
                            />
                            <Pil
                                d={linje([
                                    [22, 68],
                                    [-25, 58],
                                    [-92, 44],
                                ])}
                                farge={BLA}
                                varighet={1.8}
                                forsinkelse={0.4}
                            />
                            <Pil
                                d={linje([
                                    [22, 68],
                                    [25.5, 58.9],
                                ])}
                                farge={BLA}
                                varighet={1}
                                forsinkelse={1}
                            />
                            <Pil
                                d={linje([
                                    [22, 68],
                                    [40, 60],
                                ])}
                                farge={BLA}
                                varighet={1}
                                forsinkelse={1.2}
                            />
                            <Merke ll={[22, 68]} tekst="Nordkalotten" p={p} farge={LILLA} stor />
                            <Merke ll={[-100, 57]} tekst="Canada" p={p} farge={BLA} />
                            <Merke ll={[-92, 44]} tekst="USA" p={p} farge={BLA} under />
                            <Merke ll={[25.5, 58.9]} tekst="Estland" p={p} farge={BLA} venstre />
                            <Merke ll={[40, 60]} tekst="Russland" p={p} farge={BLA} under />
                        </>
                    )}

                    {modus === 'kautokeino' && (
                        <>
                            <Merke
                                ll={STED.kautokeino}
                                tekst="Kautokeino"
                                p={p}
                                farge={LILLA}
                                stor
                                hoyre
                            />
                            {beat === 2 && <Flaske ll={[21.3, 69.35]} p={p} />}
                            {beat === 3 && (
                                <>
                                    <Stengt ll={[24.2, 68.72]} p={p} />
                                    <Rein ll={[21.6, 69.25]} p={p} />
                                    <Rein ll={[24.9, 69.5]} p={p} speil />
                                </>
                            )}
                        </>
                    )}

                    {modus === 'dommen' && (
                        <>
                            {(beat <= 1 || beat >= 4) && (
                                <Merke
                                    ll={STED.kautokeino}
                                    tekst="Kautokeino"
                                    p={p}
                                    farge={ROD}
                                    stor={beat === 0 || beat === 4}
                                    hoyre
                                />
                            )}
                            {beat === 1 && (
                                <Merke ll={STED.alta} tekst="Alta" p={p} farge={ROD} stor hoyre />
                            )}
                            {beat === 2 && (
                                <>
                                    <Pil
                                        d={linje([STED.alta, [18, 67], [13, 64], [10.75, 60.2]])}
                                        farge="#64748b"
                                        varighet={2}
                                    />
                                    <Merke ll={STED.alta} tekst="Alta" p={p} farge={ROD} hoyre />
                                    <Merke
                                        ll={STED.oslo}
                                        tekst="Oslo"
                                        p={p}
                                        farge="#475569"
                                        stor
                                        hoyre
                                    />
                                </>
                            )}
                            {beat === 3 && (
                                <>
                                    <Pil
                                        d={linje([STED.oslo, [14, 63.5], [19, 66.8], [23.0, 69.7]])}
                                        farge={GRONN}
                                        varighet={2}
                                    />
                                    <Merke
                                        ll={STED.oslo}
                                        tekst="Oslo"
                                        p={p}
                                        farge="#475569"
                                        hoyre
                                    />
                                    <Merke
                                        ll={STED.alta}
                                        tekst="Kåfjord"
                                        p={p}
                                        farge={GRONN}
                                        stor
                                        hoyre
                                    />
                                </>
                            )}
                            {beat === 5 && (
                                <>
                                    <Merke
                                        ll={STED.karesuando}
                                        tekst="Karesuando"
                                        p={p}
                                        farge={GRONN}
                                        under
                                    />
                                    <Merke ll={STED.alta} tekst="Alta" p={p} farge={GRONN} />
                                    <Merke
                                        ll={STED.lyngen}
                                        tekst="Lyngen"
                                        p={p}
                                        farge={GRONN}
                                        venstre
                                    />
                                    <Merke
                                        ll={STED.ibestad}
                                        tekst="Ibestad"
                                        p={p}
                                        farge={GRONN}
                                        venstre
                                    />
                                    <Merke
                                        ll={STED.pajala}
                                        tekst="Pajala"
                                        p={p}
                                        farge={GRONN}
                                        hoyre
                                    />
                                </>
                            )}
                        </>
                    )}
                </motion.g>
            </svg>

            <div className="absolute right-[3%] top-0 bottom-0 w-[36%] flex flex-col justify-center gap-4">
                <AnimatePresence mode="popLayout">
                    {kort.map((k, i) => (
                        <motion.div
                            key={`${modus}-${beat}-${k.tekst}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{
                                delay: i * 0.5,
                                type: 'spring',
                                stiffness: 160,
                                damping: 20,
                            }}
                            className={
                                i === 0 && !k.farge
                                    ? `px-5 py-3 rounded-2xl bg-slate-900 text-white font-black shadow-xl ${k.tekst.length > 16 ? 'text-2xl md:text-3xl' : 'text-2xl md:text-4xl'}`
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

const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={LAND}
                    stroke={KANT}
                    strokeWidth={1.5}
                />
            ))}
        </>
    );
});

const LANDNAVN: Record<string, [LngLat, string][]> = {
    presten: [
        [[15.6, 68.9], 'NORGE'],
        [[19.6, 65.6], 'SVERIGE'],
        [[26.8, 66.4], 'FINLAND'],
    ],
    spredning: [
        [[12.6, 66.0], 'NORGE'],
        [[17.5, 65.0], 'SVERIGE'],
        [[27.0, 65.2], 'FINLAND'],
        [[37.0, 65.2], 'RUSSLAND'],
    ],
    nord: [
        [[17.6, 68.2], 'NORGE'],
        [[19.2, 67.85], 'SVERIGE'],
        [[27.6, 68.0], 'FINLAND'],
    ],
    norge: [
        [[9.0, 61.4], 'NORGE'],
        [[16.2, 62.6], 'SVERIGE'],
        [[27.0, 63.0], 'FINLAND'],
    ],
};

function Landnavn({ p, sett }: { p: (ll: LngLat) => [number, number]; sett: string }) {
    return (
        <>
            {LANDNAVN[sett].map(([ll, tekst]) => {
                const [x, y] = p(ll);
                return (
                    <text
                        key={tekst}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={900}
                        letterSpacing={5}
                        fill="#78716c"
                        opacity={0.7}
                    >
                        {tekst}
                    </text>
                );
            })}
        </>
    );
}

function Merke({
    ll,
    tekst,
    p,
    farge,
    under,
    venstre,
    hoyre,
    stor,
}: {
    ll: LngLat;
    tekst: string;
    p: (ll: LngLat) => [number, number];
    farge: string;
    under?: boolean;
    venstre?: boolean;
    hoyre?: boolean;
    stor?: boolean;
}) {
    const [x, y] = p(ll);
    const side = venstre || hoyre;
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}
            style={{ transformOrigin: `${x}px ${y}px` }}
        >
            <circle
                cx={x}
                cy={y}
                r={stor ? 20 : 13}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={4}
            />
            <text
                x={venstre ? x - 28 : hoyre ? x + 28 : x}
                y={side ? y + 11 : under ? y + 54 : y - 28}
                textAnchor={venstre ? 'end' : hoyre ? 'start' : 'middle'}
                fontSize={34}
                fontWeight={900}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={7}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </motion.g>
    );
}

/** Ringer som brer seg ut fra Karesuando: vekkelsen som sprer seg. */
function Puls({ ll, p }: { ll: LngLat; p: (ll: LngLat) => [number, number] }) {
    const [x, y] = p(ll);
    return (
        <g>
            {[0, 1, 2].map((i) => (
                <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={40}
                    fill="none"
                    stroke={LILLA}
                    strokeWidth={6}
                    opacity={0}
                >
                    <animate
                        attributeName="r"
                        from="30"
                        to="170"
                        dur="2.4s"
                        begin={`${i * 0.8}s`}
                        repeatCount="indefinite"
                    />
                    <animate
                        attributeName="opacity"
                        from="0.7"
                        to="0"
                        dur="2.4s"
                        begin={`${i * 0.8}s`}
                        repeatCount="indefinite"
                    />
                </circle>
            ))}
        </g>
    );
}

/** En linje som tegnes fram, med en pilspiss til slutt. */
function Pil({
    d,
    farge,
    varighet = 2,
    forsinkelse = 0,
}: {
    d: string;
    farge: string;
    varighet?: number;
    forsinkelse?: number;
}) {
    return (
        <g>
            <motion.path
                d={d}
                fill="none"
                stroke="#ffffff"
                strokeWidth={15}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: varighet, delay: forsinkelse, ease: 'easeInOut' }}
            />
            <motion.path
                d={d}
                fill="none"
                stroke={farge}
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: varighet, delay: forsinkelse, ease: 'easeInOut' }}
            />
            <Spiss d={d} farge={farge} forsinkelse={forsinkelse + varighet} />
        </g>
    );
}

function Spiss({ d, farge, forsinkelse }: { d: string; farge: string; forsinkelse: number }) {
    const tall = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
    if (tall.length < 4) return null;
    const [x1, y1, x2, y2] = tall.slice(-4);
    const vinkel = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse - 0.2 }}
        >
            <path
                d="M -28 -16 L 2 0 L -28 16 Z"
                transform={`translate(${x2} ${y2}) rotate(${vinkel})`}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={4}
                strokeLinejoin="round"
            />
        </motion.g>
    );
}

/** En plante med blad og blomst: botanikken. */
function Blomst({ ll, p }: { ll: LngLat; p: (ll: LngLat) => [number, number] }) {
    const [x, y] = p(ll);
    return (
        <motion.g
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
        >
            <g transform={`translate(${x} ${y})`}>
                <path d="M 0 60 L 0 -10" stroke={GRONN} strokeWidth={7} strokeLinecap="round" />
                <path d="M 0 30 Q -34 18 -40 -4 Q -10 4 0 26 Z" fill="#16a34a" />
                <path d="M 0 40 Q 34 28 40 6 Q 10 14 0 36 Z" fill="#16a34a" />
                {[0, 72, 144, 216, 288].map((a) => (
                    <ellipse
                        key={a}
                        cx={0}
                        cy={-30}
                        rx={10}
                        ry={18}
                        fill="#f9a8d4"
                        stroke="#ffffff"
                        strokeWidth={2}
                        transform={`rotate(${a} 0 -14)`}
                    />
                ))}
                <circle cx={0} cy={-14} r={9} fill="#facc15" />
            </g>
        </motion.g>
    );
}

/** En brennevinsflaske med et rødt kryss ved siden av. */
function Flaske({ ll, p }: { ll: LngLat; p: (ll: LngLat) => [number, number] }) {
    const [x, y] = p(ll);
    return (
        <motion.g
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
        >
            <g transform={`translate(${x} ${y})`}>
                <rect x={-12} y={-80} width={24} height={30} rx={4} fill="#78350f" />
                <path
                    d="M -30 -50 L 30 -50 L 34 60 Q 34 74 20 74 L -20 74 Q -34 74 -34 60 Z"
                    fill="#a16207"
                    stroke="#ffffff"
                    strokeWidth={4}
                />
                <rect x={-24} y={0} width={48} height={34} fill="#fef3c7" />
            </g>
        </motion.g>
    );
}

/** Grensa som ble stengt: en bom med et rødt kryss. */
function Stengt({ ll, p }: { ll: LngLat; p: (ll: LngLat) => [number, number] }) {
    const [x, y] = p(ll);
    return (
        <motion.g
            initial={{ opacity: 0, scale: 1.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            style={{ transformOrigin: `${x}px ${y}px` }}
        >
            <circle cx={x} cy={y} r={42} fill="#ffffff" stroke={ROD} strokeWidth={8} />
            <path
                d={`M ${x - 20} ${y - 20} L ${x + 20} ${y + 20} M ${x + 20} ${y - 20} L ${x - 20} ${y + 20}`}
                stroke={ROD}
                strokeWidth={11}
                strokeLinecap="round"
            />
            <text
                x={x}
                y={y + 80}
                textAnchor="middle"
                fontSize={32}
                fontWeight={900}
                fill={ROD}
                stroke="#ffffff"
                strokeWidth={7}
                paintOrder="stroke"
            >
                Grensa stengt
            </text>
        </motion.g>
    );
}

/** En enkel rein i silhuett. */
function Rein({
    ll,
    p,
    speil,
}: {
    ll: LngLat;
    p: (ll: LngLat) => [number, number];
    speil?: boolean;
}) {
    const [x, y] = p(ll);
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            <g transform={`translate(${x} ${y}) scale(${speil ? -1 : 1} 1)`} fill="#57534e">
                <ellipse cx={0} cy={0} rx={34} ry={16} />
                <rect x={-26} y={8} width={7} height={30} />
                <rect x={-12} y={8} width={7} height={30} />
                <rect x={10} y={8} width={7} height={30} />
                <rect x={22} y={8} width={7} height={30} />
                <path d="M 26 -6 L 44 -26 L 54 -20 L 40 2 Z" />
                <path
                    d="M 44 -24 L 38 -50 M 44 -24 L 54 -48 M 40 -38 L 30 -44"
                    stroke="#57534e"
                    strokeWidth={5}
                    strokeLinecap="round"
                    fill="none"
                />
            </g>
        </motion.g>
    );
}
