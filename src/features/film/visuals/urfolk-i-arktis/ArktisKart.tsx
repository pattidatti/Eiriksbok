import { memo, useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Users, X } from 'lucide-react';
import { geoAzimuthalEqualArea, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import type { VisualProps } from '../../types';
import { FARGE, ID, type LngLat } from './felles';

/**
 * Kart over Arktis i fire moduser:
 *
 * - `sapmi`: grensene kom etter folket, samenes fire land og Sápmi som en uskarp sky,
 *   og at bare Russland registrerer hvem som er same.
 * - `inuitt`: Grønland, Canada og Alaska, og hvor mange inuitter som bor i hvert land
 *   (sirkler med areal etter antallet).
 * - `sameradet`: Samerådet binder sammen samene i Norge, Sverige og Finland (1956), og
 *   samene i Russland fra 1992.
 * - `rad`: Arktisk råd: Ottawa 1996, åtte land, seks urfolksorganisasjoner uten stemme.
 */

type Modus = 'sapmi' | 'inuitt' | 'sameradet' | 'rad';

const B = 1600;
const H = 900;

interface Oppsett {
    rotate: [number, number];
    ramme: [LngLat, LngLat] | LngLat[];
    flate: [[number, number], [number, number]];
    utsnitt?: Utsnitt;
}

const NORDEN: Oppsett = {
    rotate: [-24, -66],
    ramme: [
        [3, 57.5],
        [47, 71.5],
    ],
    flate: [
        [60, 175],
        [1540, 880],
    ],
    utsnitt: [
        [0, 54],
        [52, 73],
    ],
};

const OPPSETT: Record<Modus, Oppsett> = {
    sapmi: NORDEN,
    sameradet: NORDEN,
    inuitt: {
        rotate: [60, -90],
        ramme: [
            [-168, 58],
            [-150, 72],
            [-95, 52],
            [-60, 52],
            [-20, 70],
            [-15, 82],
        ],
        flate: [
            [80, 175],
            [1520, 880],
        ],
    },
    rad: {
        rotate: [60, -90],
        ramme: [
            [-170, 60],
            [-80, 44],
            [-60, 45],
            [10, 54],
            [40, 55],
            [110, 60],
            [175, 64],
        ],
        flate: [
            [600, 160],
            [1570, 840],
        ],
    },
};

/** Sápmi, omtrentlig: nord i Norge, Sverige og Finland, og Kolahalvøya. */
const SAPMI: LngLat[] = [
    [8.5, 62.6],
    [12, 62.2],
    [14.5, 61.6],
    [17.5, 62.6],
    [21, 64.6],
    [24.5, 65.6],
    [28.5, 66.4],
    [32, 66.2],
    [36, 66.1],
    [41, 66.4],
    [41.5, 68.2],
    [37, 69.4],
    [32, 70],
    [28, 71.3],
    [22, 70.8],
    [15, 69.4],
    [11.5, 66.5],
    [9, 64.2],
];

const NAVN_NORDEN: Record<string, { navn: string; ll: LngLat }> = {
    norge: { navn: 'Norge', ll: [8.2, 61.2] },
    sverige: { navn: 'Sverige', ll: [15.2, 60.2] },
    finland: { navn: 'Finland', ll: [26.4, 62.2] },
    russland: { navn: 'Russland', ll: [40, 63.2] },
};

const INUITT: { id: string; navn: string; antall: number; ll: LngLat; merke: LngLat }[] = [
    { id: ID.gronland, navn: 'Grønland', antall: 51000, ll: [-41, 74], merke: [-41, 74] },
    { id: ID.canada, navn: 'Canada', antall: 65000, ll: [-100, 62], merke: [-100, 62] },
    { id: ID.usa, navn: 'Alaska (USA)', antall: 16000, ll: [-152, 64.5], merke: [-152, 64.5] },
];

/** Hvor Samerådet tegnes, midt i Sápmi. */
const RADET: LngLat = [23, 68.4];
const OTTAWA: LngLat = [-75.7, 45.4];

interface Kort {
    tittel: string;
    tekst?: string;
}

const KORT: Record<Modus, Kort[]> = {
    sapmi: [
        { tittel: 'Folket bodde her før grensene kom' },
        { tittel: 'Samene: tradisjonelle områder i fire land' },
        { tittel: 'Sápmi', tekst: 'samenes navn på hele området' },
        { tittel: 'Hvor mange samer?', tekst: 'ingen vet nøyaktig' },
    ],
    inuitt: [
        { tittel: 'Inuittene', tekst: 'bor i Grønland, Canada og Alaska i USA' },
        { tittel: 'Hvor mange inuitter bor hvor?', tekst: 'rundt-tall' },
        { tittel: 'Et lite folk, et enormt område', tekst: 'tallene er fra ulike år' },
    ],
    sameradet: [
        { tittel: 'Samerådet', tekst: 'samene holder sammen over grensene' },
        { tittel: '1956: Nordisk sameråd', tekst: 'Samerådet blir startet' },
        {
            tittel: '1992: en russisk samisk organisasjon blir med',
            tekst: '«nordisk» forsvinner fra navnet',
        },
        {
            tittel: 'Samerådet',
            tekst: 'organisasjoner fra alle fire land, med status i FN-systemet',
        },
    ],
    rad: [
        { tittel: 'Arktisk råd', tekst: 'startet i Ottawa i Canada i 1996' },
        { tittel: 'Åtte medlemsland', tekst: 'de arktiske landene' },
        { tittel: 'Seks urfolksorganisasjoner', tekst: 'sitter ved bordet som faste deltakere' },
        { tittel: 'To av de seks', tekst: 'Samerådet og Inuit Circumpolar Conference' },
        {
            tittel: 'Urfolkene stemmer ikke som landene',
            tekst: 'men er med i samtalene fra starten',
        },
        {
            tittel: '2022: Russland angriper Ukraina',
            tekst: 'de sju andre landene stanser møtene med Russland',
        },
    ],
};

const RAD_LAND = [
    { id: ID.canada, navn: 'Canada' },
    { id: ID.danmark, navn: 'Danmark' },
    { id: ID.finland, navn: 'Finland' },
    { id: ID.island, navn: 'Island' },
    { id: ID.norge, navn: 'Norge' },
    { id: ID.russland, navn: 'Russland' },
    { id: ID.sverige, navn: 'Sverige' },
    { id: ID.usa, navn: 'USA' },
];

function fargerFor(modus: Modus, beat: number): Record<string, string> {
    if (modus === 'sapmi') {
        if (beat === 0) return {};
        return {
            [ID.norge]: FARGE.sameland,
            [ID.sverige]: FARGE.sameland,
            [ID.finland]: FARGE.sameland,
            [ID.russland]: FARGE.sameland,
        };
    }
    if (modus === 'sameradet') {
        const f: Record<string, string> = {
            [ID.norge]: FARGE.sameland,
            [ID.sverige]: FARGE.sameland,
            [ID.finland]: FARGE.sameland,
        };
        if (beat >= 2) f[ID.russland] = FARGE.sameland;
        return f;
    }
    if (modus === 'inuitt') {
        return { [ID.gronland]: FARGE.inuittland, [ID.canada]: FARGE.inuittland };
    }
    if (beat === 0) return { [ID.canada]: FARGE.medlem };
    const f: Record<string, string> = {};
    for (const l of RAD_LAND) f[l.id] = FARGE.medlem;
    // Danmark er med i rådet fordi Grønland hører til det danske riket.
    f[ID.gronland] = FARGE.medlem;
    if (beat >= 5) f[ID.russland] = FARGE.stanset;
    return f;
}

export function ArktisKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'sapmi';
    const oppsett = OPPSETT[modus];
    const { geographies } = useFilmVerden(oppsett.utsnitt);
    const geos = geographies as GeoFeature[];

    const projeksjon = useMemo(() => {
        const ramme =
            oppsett.ramme.length === 2
                ? rammePunkter(oppsett.ramme[0] as LngLat, oppsett.ramme[1] as LngLat)
                : { type: 'MultiPoint', coordinates: oppsett.ramme };
        return geoAzimuthalEqualArea()
            .rotate(oppsett.rotate)
            .clipAngle(80)
            .fitExtent(oppsett.flate, ramme as never);
    }, [oppsett]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];
    const linje = (pts: LngLat[]) =>
        `${pts
            .map(
                (ll, i) =>
                    `${i ? 'L' : 'M'} ${p(ll)
                        .map((n) => n.toFixed(1))
                        .join(' ')}`
            )
            .join(' ')} Z`;

    const farger = fargerFor(modus, beat);
    const kort = KORT[modus][Math.min(beat, KORT[modus].length - 1)];
    const fargeLand = geos.filter((g) => farger[String(g.id)]);
    const norden = modus === 'sapmi' || modus === 'sameradet';
    const visSapmi = (modus === 'sapmi' && beat >= 2) || modus === 'sameradet';

    // Alaska: USA-polygonet klippes til Alaska, så resten av USA ikke blir farget.
    const alaska: LngLat[] = [];
    for (let l = -172; l <= -141; l += 2) alaska.push([l, 50]);
    for (let l = -141; l >= -172; l -= 2) alaska.push([l, 73]);
    const usa = geos.find((g) => String(g.id) === ID.usa);

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: FARGE.hav }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <filter id="arktis-sky" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation={22} />
                    </filter>
                    <clipPath id="arktis-sameland">
                        {geos
                            .filter((g) =>
                                [ID.norge, ID.sverige, ID.finland, ID.russland].includes(
                                    String(g.id)
                                )
                            )
                            .map((g) => (
                                <path key={String(g.id)} d={sti(g as never) ?? ''} />
                            ))}
                    </clipPath>
                    <clipPath id="arktis-alaska">
                        <path d={linje(alaska)} />
                    </clipPath>
                </defs>

                <Land geographies={geos} sti={sti} />
                {fargeLand.map((g, i) => (
                    <motion.path
                        key={`${modus}-${String(g.id)}`}
                        d={sti(g as never) ?? ''}
                        initial={{ fill: FARGE.land }}
                        animate={{ fill: farger[String(g.id)] }}
                        transition={{
                            duration: 0.9,
                            delay: modus === 'sapmi' && beat === 1 ? i * 0.35 : 0,
                        }}
                        stroke={FARGE.landKant}
                        strokeWidth={1}
                    />
                ))}
                {modus === 'inuitt' && usa && (
                    <path
                        d={sti(usa as never) ?? ''}
                        fill={FARGE.inuittland}
                        stroke={FARGE.landKant}
                        clipPath="url(#arktis-alaska)"
                    />
                )}
                {modus === 'rad' && beat >= 1 && usa && (
                    <path d={sti(usa as never) ?? ''} fill={FARGE.medlem} stroke={FARGE.landKant} />
                )}

                {/* Grensene: tydelige røde streker i første beat av sapmi. */}
                {modus === 'sapmi' && beat === 0 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1.2 }}
                    >
                        {geos
                            .filter((g) =>
                                [ID.norge, ID.sverige, ID.finland, ID.russland].includes(
                                    String(g.id)
                                )
                            )
                            .map((g) => (
                                <path
                                    key={String(g.id)}
                                    d={sti(g as never) ?? ''}
                                    fill="none"
                                    stroke={FARGE.grense}
                                    strokeWidth={3}
                                    strokeDasharray="10 7"
                                />
                            ))}
                    </motion.g>
                )}

                {visSapmi && (
                    <motion.g
                        clipPath="url(#arktis-sameland)"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: modus === 'sameradet' ? 0.45 : 0.85 }}
                        transition={{ duration: 1.4 }}
                    >
                        <path d={linje(SAPMI)} fill={FARGE.sapmi} filter="url(#arktis-sky)" />
                    </motion.g>
                )}

                {norden && <NordenMerker modus={modus} beat={beat} p={p} />}
                {modus === 'inuitt' && <InuittMerker beat={beat} p={p} />}
                {modus === 'rad' && (
                    <g>
                        <circle
                            cx={p(OTTAWA)[0]}
                            cy={p(OTTAWA)[1]}
                            r={12}
                            fill="#b91c1c"
                            stroke="#fff"
                            strokeWidth={3}
                        />
                        <text
                            x={p(OTTAWA)[0] + 22}
                            y={p(OTTAWA)[1] + 12}
                            fontSize={36}
                            fontWeight={800}
                            fill={FARGE.tekst}
                            paintOrder="stroke"
                            stroke="#fff"
                            strokeWidth={6}
                        >
                            Ottawa
                        </text>
                    </g>
                )}
            </svg>

            {modus === 'rad' && <RadPanel beat={beat} />}
            {modus === 'sapmi' && beat === 2 && (
                <div className="absolute left-[3%] bottom-[4%] px-3 py-1 rounded-lg bg-white/85 text-slate-700 text-lg font-semibold">
                    Området er omtrentlig, uten skarpe grenser
                </div>
            )}

            <div className="absolute inset-x-0 top-[4%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${modus}-${kort.tittel}-${kort.tekst ?? ''}`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="px-6 py-3 rounded-2xl bg-white/95 shadow-xl text-center"
                        style={{ maxWidth: '80%' }}
                    >
                        <div className="text-3xl font-black text-slate-900">{kort.tittel}</div>
                        {kort.tekst && (
                            <div className="text-xl font-semibold text-slate-600 mt-1">
                                {kort.tekst}
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

/** Landene endrer seg ikke, så de tegnes bare én gang. */
const Land = memo(function Land({ geographies, sti }: { geographies: GeoFeature[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={FARGE.land}
                    stroke={FARGE.landKant}
                    strokeWidth={1}
                />
            ))}
        </>
    );
});

function Etikett({
    x,
    y,
    children,
    storrelse = 34,
    farge = FARGE.tekst,
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    storrelse?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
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
            strokeWidth={7}
            strokeLinejoin="round"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            {children}
        </motion.text>
    );
}

function NordenMerker({
    modus,
    beat,
    p,
}: {
    modus: Modus;
    beat: number;
    p: (ll: LngLat) => [number, number];
}) {
    const visNavn = modus === 'sameradet' || beat >= 1;
    const radet = p(RADET);
    const registrerer = modus === 'sapmi' && beat === 3;
    return (
        <>
            {modus === 'sapmi' && beat >= 2 && (
                <Etikett
                    x={p([25.5, 68.6])[0]}
                    y={p([25.5, 68.6])[1]}
                    storrelse={64}
                    farge="#7c2d12"
                >
                    Sápmi
                </Etikett>
            )}
            {modus === 'sameradet' &&
                (['norge', 'sverige', 'finland', 'russland'] as const)
                    .filter((k) => (k === 'russland' ? beat >= 2 : beat >= 1))
                    .map((k) => {
                        const [x, y] = p(NAVN_NORDEN[k].ll);
                        return (
                            <motion.line
                                key={k}
                                x1={x}
                                y1={y - 12}
                                x2={radet[0]}
                                y2={radet[1]}
                                stroke={k === 'russland' ? '#b91c1c' : '#7c2d12'}
                                strokeWidth={6}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1.2 }}
                            />
                        );
                    })}
            {modus === 'sameradet' && (
                <g>
                    <circle
                        cx={radet[0]}
                        cy={radet[1]}
                        r={46}
                        fill="#7c2d12"
                        stroke="#fff"
                        strokeWidth={5}
                    />
                    <Users
                        x={radet[0] - 24}
                        y={radet[1] - 24}
                        width={48}
                        height={48}
                        color="#fff"
                    />
                </g>
            )}
            {modus === 'sameradet' && beat >= 3 && (
                <g>
                    <rect
                        x={radet[0] + 70}
                        y={radet[1] - 40}
                        width={300}
                        height={70}
                        rx={16}
                        fill="#1d4ed8"
                    />
                    <text
                        x={radet[0] + 220}
                        y={radet[1] + 7}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill="#fff"
                    >
                        FN-systemet
                    </text>
                </g>
            )}
            {visNavn &&
                (Object.keys(NAVN_NORDEN) as (keyof typeof NAVN_NORDEN)[]).map((k) => {
                    const [x, y] = p(NAVN_NORDEN[k].ll);
                    const ja = k === 'russland';
                    return (
                        <g key={k}>
                            <Etikett x={x} y={y}>
                                {NAVN_NORDEN[k].navn}
                            </Etikett>
                            {registrerer && (
                                <g>
                                    <circle
                                        cx={x - 70}
                                        cy={y + 34}
                                        r={17}
                                        fill={ja ? '#15803d' : '#b91c1c'}
                                    />
                                    {ja ? (
                                        <Check
                                            x={x - 82}
                                            y={y + 22}
                                            width={24}
                                            height={24}
                                            color="#fff"
                                            strokeWidth={3.5}
                                        />
                                    ) : (
                                        <X
                                            x={x - 82}
                                            y={y + 22}
                                            width={24}
                                            height={24}
                                            color="#fff"
                                            strokeWidth={3.5}
                                        />
                                    )}
                                    <Etikett
                                        x={x - 44}
                                        y={y + 46}
                                        storrelse={26}
                                        anker="start"
                                        farge={ja ? '#15803d' : '#b91c1c'}
                                    >
                                        {ja ? 'registrerer' : 'registrerer ikke'}
                                    </Etikett>
                                </g>
                            )}
                        </g>
                    );
                })}
        </>
    );
}

function InuittMerker({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const fra = p([-160, 66]);
    const til = p([-22, 72]);
    const midt: [number, number] = [(fra[0] + til[0]) / 2, Math.min(fra[1], til[1]) - 90];
    return (
        <>
            {beat >= 2 && (
                <motion.path
                    d={`M ${fra[0]} ${fra[1]} Q ${midt[0]} ${midt[1]} ${til[0]} ${til[1]}`}
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth={6}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.8, ease: 'easeInOut' }}
                />
            )}
            {INUITT.map((g) => {
                const [x, y] = p(g.merke);
                // Areal etter antallet: 65 000 gir radius 70.
                const r = 70 * Math.sqrt(g.antall / 65000);
                return (
                    <g key={g.id}>
                        {beat >= 1 && (
                            <motion.circle
                                cx={x}
                                cy={y}
                                r={r}
                                fill="#0f766e"
                                fillOpacity={0.85}
                                stroke="#fff"
                                strokeWidth={4}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                style={{ transformOrigin: `${x}px ${y}px` }}
                                transition={{ type: 'spring', stiffness: 160, damping: 18 }}
                            />
                        )}
                        <Etikett x={x} y={y - (beat >= 1 ? r + 16 : 0)}>
                            {g.navn}
                        </Etikett>
                        {beat >= 1 && (
                            <Etikett x={x} y={y + r + 44} storrelse={36} farge="#0f766e">
                                {`ca. ${g.antall.toLocaleString('nb-NO')}`}
                            </Etikett>
                        )}
                    </g>
                );
            })}
        </>
    );
}

function RadPanel({ beat }: { beat: number }) {
    if (beat === 0) return null;
    return (
        <div
            className="absolute pointer-events-none flex flex-col gap-3"
            style={{ left: '2.5%', top: '20%', width: '33%' }}
        >
            <div className="rounded-2xl bg-white/95 shadow-xl px-4 py-3">
                <div className="text-xl font-black text-slate-800 mb-2">Medlemmer: åtte land</div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                    {RAD_LAND.map((l) => {
                        const stanset = beat >= 5 && l.id === ID.russland;
                        return (
                            <div
                                key={l.id}
                                className="flex items-center gap-2 text-lg font-bold"
                                style={{ color: stanset ? '#94a3b8' : '#0f172a' }}
                            >
                                <span
                                    className="inline-block rounded-full"
                                    style={{
                                        width: 14,
                                        height: 14,
                                        background: stanset ? FARGE.stanset : FARGE.medlemMork,
                                    }}
                                />
                                <span>{l.navn}</span>
                            </div>
                        );
                    })}
                </div>
                {beat === 4 && (
                    <div className="text-lg font-bold text-emerald-700 mt-1">
                        Landene har stemmerett
                    </div>
                )}
                {beat >= 5 && (
                    <div className="text-lg font-bold text-red-700 mt-1">
                        De sju andre stanset møtene med Russland
                    </div>
                )}
            </div>
            {beat >= 2 && (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl bg-white/95 shadow-xl px-4 py-3 border-l-[10px]"
                    style={{ borderColor: '#c2410c' }}
                >
                    <div className="text-xl font-black text-slate-800 mb-2">
                        Faste deltakere: seks urfolksorganisasjoner
                    </div>
                    <div className="flex gap-2 mb-1">
                        {Array.from({ length: 6 }, (_, i) => (
                            <div
                                key={i}
                                className="rounded-full flex items-center justify-center"
                                style={{
                                    width: 40,
                                    height: 40,
                                    background: beat === 3 && i < 2 ? '#c2410c' : '#fdba74',
                                }}
                            >
                                <Users size={22} color="#fff" />
                            </div>
                        ))}
                    </div>
                    {beat === 3 && (
                        <div className="text-lg font-bold text-slate-800 leading-snug">
                            <div>Samerådet</div>
                            <div>Inuit Circumpolar Conference (inuittene, 1977)</div>
                        </div>
                    )}
                    {beat >= 4 && (
                        <div className="text-lg font-bold text-slate-800 leading-snug">
                            {beat === 4
                                ? 'Stemmer ikke, men er med i samtalene'
                                : 'Ved bordet fra starten'}
                        </div>
                    )}
                </motion.div>
            )}
        </div>
    );
}
