import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Teller } from '../shared';

/**
 * Kartene i D-dagen-filmen: Europa med to fronter, bløffen ved Calais og i Norge, natten
 * før (fallskjermsoldater og sabotasje) og de fem strendene. Kartet står til venstre,
 * forklaringene til høyre.
 */

type Modus = 'fronter' | 'calais' | 'natten' | 'strender';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const KARTBREDDE = 1040;

const TYSK = '#475569';
const OKKUPERT = '#94a3b8';
const SOVJET = '#b91c1c';
const ALLIERT = '#1d4ed8';
const USA = '#2563eb';
const BRIT = '#b91c1c';
const KANADA = '#d97706';
const LAND = '#f5efe0';
const KANT = '#b9ad92';
const HAV = '#cfe3f1';

const ID = {
    tyskland: '276',
    frankrike: '250',
    belgia: '056',
    nederland: '528',
    luxembourg: '442',
    danmark: '208',
    norge: '578',
};
const OKKUPERTE = [ID.frankrike, ID.belgia, ID.nederland, ID.luxembourg, ID.danmark, ID.norge];

/** Utsnittet kartet tegnes for, og området det fine kartet lastes for. */
const RAMME: Record<Modus, { sv: LngLat; no: LngLat; last: Utsnitt }> = {
    fronter: {
        sv: [-11, 36],
        no: [47, 63],
        last: [
            [-11, 36],
            [47, 63],
        ],
    },
    calais: {
        sv: [-7, 47.5],
        no: [14, 62.5],
        last: [
            [-7, 47.5],
            [14, 62.5],
        ],
    },
    natten: {
        sv: [-1.6, 49.02],
        no: [0.1, 49.62],
        last: [
            [-3, 48.6],
            [1.6, 51],
        ],
    },
    strender: {
        sv: [-1.6, 49.02],
        no: [0.1, 49.62],
        last: [
            [-3, 48.6],
            [1.6, 51],
        ],
    },
};
/** Strender-scenens første beat: Kanalen med England øverst. */
const KANALEN = { sv: [-2.4, 49.0] as LngLat, no: [0.6, 50.9] as LngLat };

const STED = {
    stalingrad: [44.5, 48.7] as LngLat,
    england: [-1.5, 52.3] as LngLat,
    dover: [1.31, 51.13] as LngLat,
    calais: [1.86, 50.95] as LngLat,
    stMere: [-1.32, 49.41] as LngLat,
    orne: [-0.24, 49.24] as LngLat,
    caen: [-0.37, 49.18] as LngLat,
    portsmouth: [-1.09, 50.8] as LngLat,
};

interface Strand {
    navn: string;
    linje: LngLat[];
    farge: string;
    /** Hvor høyt over stranden navnet står (px), så naboene ikke kolliderer. */
    loft: number;
}
const STRENDER: Strand[] = [
    {
        navn: 'Utah',
        linje: [
            [-1.23, 49.48],
            [-1.17, 49.39],
        ],
        farge: USA,
        loft: 70,
    },
    {
        navn: 'Omaha',
        linje: [
            [-0.95, 49.39],
            [-0.83, 49.37],
        ],
        farge: USA,
        loft: 70,
    },
    {
        navn: 'Gold',
        linje: [
            [-0.66, 49.35],
            [-0.51, 49.34],
        ],
        farge: BRIT,
        loft: 70,
    },
    {
        navn: 'Juno',
        linje: [
            [-0.47, 49.34],
            [-0.35, 49.33],
        ],
        farge: KANADA,
        loft: 150,
    },
    {
        navn: 'Sword',
        linje: [
            [-0.32, 49.32],
            [-0.22, 49.29],
        ],
        farge: BRIT,
        loft: 70,
    },
];

interface Kort {
    tekst: string;
    farge?: string;
    liten?: string;
}
interface Tall {
    verdi: number;
    etikett: string;
    prefiks?: string;
    tone?: 'rod' | 'gronn';
}

const KORT: Record<Modus, Kort[][]> = {
    fronter: [
        [
            { tekst: 'Sommeren 1944' },
            {
                tekst: 'Tyskland og land Tyskland kontrollerer',
                farge: TYSK,
                liten: 'Omtrentlig, tegnet med dagens grenser',
            },
        ],
        [{ tekst: 'Øst' }, { tekst: 'Sovjetunionen kjemper mot Tyskland', farge: SOVJET }],
        [
            { tekst: 'Vest' },
            { tekst: 'Front: der to hærer møtes og kjemper', farge: ALLIERT },
            { tekst: 'Angrep fra vest: to fronter', farge: ALLIERT },
        ],
        [
            { tekst: 'Planen' },
            { tekst: 'Operasjon Overlord: hele planen', farge: ALLIERT },
            { tekst: 'Operasjon Neptun: overfarten', farge: ALLIERT },
        ],
        [{ tekst: 'Øverste sjef' }, { tekst: 'General Dwight D. Eisenhower, USA', farge: ALLIERT }],
    ],
    calais: [
        [
            { tekst: 'Pas-de-Calais' },
            { tekst: 'Korteste vei fra England til Frankrike', farge: ALLIERT },
        ],
        [{ tekst: 'Tyskerne venter angrepet her', farge: TYSK }],
        [
            { tekst: 'Operasjon Fortitude' },
            { tekst: 'En bløff: la tyskerne fortsette å tro det', farge: '#7c3aed' },
        ],
        [
            { tekst: 'Fortitude Nord' },
            { tekst: 'Bløffen: et angrep i Norge også?', farge: '#7c3aed' },
        ],
        [
            { tekst: 'Resultatet' },
            { tekst: 'Tyske soldater blir i Norge, ikke i Frankrike', farge: TYSK },
        ],
    ],
    natten: [
        [{ tekst: 'Natt til 6. juni' }, { tekst: 'Amerikanske fallskjermsoldater', farge: USA }],
        [
            { tekst: 'Nær den østligste stranden' },
            { tekst: 'Britiske soldater: fallskjerm og glidefly', farge: BRIT },
        ],
        [{ tekst: 'Oppdraget' }, { tekst: 'Sikre sidene av landingsområdet', farge: ALLIERT }],
        [
            { tekst: 'Franske motstandsfolk' },
            { tekst: 'Saboterer: ødelegger veier og jernbaner med vilje', farge: KANADA },
        ],
        [
            { tekst: 'Hos tyskerne: kaos', farge: TYSK },
            { tekst: 'Rommel og flere sjefer: borte fra hovedkvarteret', farge: TYSK },
            { tekst: 'Hitler sover', farge: TYSK },
        ],
        [
            { tekst: 'De viktigste reservene venter', farge: TYSK },
            { tekst: 'Mange tyske ledere trodde: bare et angrep for å lure dem', farge: TYSK },
        ],
    ],
    strender: [
        [{ tekst: 'Morgenen 6. juni' }],
        [{ tekst: 'Fem strender' }, { tekst: 'Utah, Omaha, Gold, Juno, Sword', farge: ALLIERT }],
        [
            { tekst: 'Hvem tok hvilken?' },
            { tekst: 'USA: Utah og Omaha', farge: USA },
            { tekst: 'Storbritannia: Gold og Sword', farge: BRIT },
            { tekst: 'Canada: Juno', farge: KANADA },
        ],
        [{ tekst: 'Klokka 06.30' }, { tekst: 'De første amerikanerne går i land', farge: USA }],
        [
            { tekst: 'Mellom 07.25 og 07.45' },
            { tekst: 'Britiske og kanadiske strender', farge: BRIT },
        ],
    ],
};

const TALL: Partial<Record<Modus, (Tall[] | undefined)[]>> = {
    natten: [
        [{ verdi: 13000, etikett: 'amerikanske fallskjermsoldater' }],
        [{ verdi: 6000, etikett: 'britiske soldater' }],
        undefined,
        [{ verdi: 120000, etikett: 'motstandsfolk', prefiks: 'ca. ' }],
    ],
    strender: [
        [
            { verdi: 7000, etikett: 'skip', prefiks: 'ca. ' },
            { verdi: 11000, etikett: 'fly' },
        ],
    ],
};

function lagProjeksjon(sv: LngLat, no: LngLat) {
    return geoMercator().fitExtent(
        [
            [40, 40],
            [KARTBREDDE - 20, H - 40],
        ],
        rammePunkter(sv, no) as never
    );
}

export function DdagenKart({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'fronter';
    const ramme = RAMME[modus];
    const { geographies } = useFilmVerden(ramme.last);
    const kanalen = modus === 'strender' && beat === 0;

    const projeksjon = useMemo(
        () => (kanalen ? lagProjeksjon(KANALEN.sv, KANALEN.no) : lagProjeksjon(ramme.sv, ramme.no)),
        [kanalen, ramme]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const kort = KORT[modus][Math.min(beat, KORT[modus].length - 1)] ?? [];
    const tall = TALL[modus]?.[beat];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <AnimatePresence mode="wait">
                <motion.svg
                    key={kanalen ? 'kanalen' : modus}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    viewBox={`0 0 ${B} ${H}`}
                    className="absolute inset-0 w-full h-full"
                    preserveAspectRatio="xMidYMid slice"
                >
                    <Land geographies={geographies} sti={sti} modus={modus} beat={beat} />
                    <Innhold modus={modus} beat={beat} proj={projeksjon} kanalen={kanalen} />
                </motion.svg>
            </AnimatePresence>

            {(modus === 'natten' || (modus === 'strender' && !kanalen)) && (
                <Oversiktskart
                    utsnitt={[ramme.sv, ramme.no]}
                    omrade={[
                        [-7, 45.5],
                        [5, 53.5],
                    ]}
                    etikett="Normandie i Frankrike"
                    plassering="nede-venstre"
                />
            )}

            {modus === 'natten' && beat === 5 && <Klokke />}

            <div className="absolute right-[3%] top-0 bottom-0 w-[34%] flex flex-col justify-center gap-4">
                <AnimatePresence mode="popLayout">
                    {kort.map((k, i) => (
                        <motion.div
                            key={`${modus}-${beat}-${k.tekst}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{
                                delay: i * 0.45,
                                type: 'spring',
                                stiffness: 160,
                                damping: 20,
                            }}
                            className={
                                i === 0 && !k.farge
                                    ? 'px-5 py-3 rounded-2xl bg-slate-900 text-white font-black text-3xl shadow-xl'
                                    : 'px-5 py-3 rounded-2xl bg-white text-slate-900 font-bold text-2xl shadow-xl border-l-[10px]'
                            }
                            style={k.farge ? { borderColor: k.farge } : undefined}
                        >
                            {k.tekst}
                            {k.liten && (
                                <span
                                    className="block text-base font-semibold mt-1"
                                    style={{ color: '#475569' }}
                                >
                                    {k.liten}
                                </span>
                            )}
                        </motion.div>
                    ))}
                    {tall && (
                        <motion.div
                            key={`tall-${modus}-${beat}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-wrap gap-3"
                        >
                            {tall.map((t, i) => (
                                <Teller
                                    key={t.etikett}
                                    verdi={t.verdi}
                                    etikett={t.etikett}
                                    prefiks={t.prefiks}
                                    tone={t.tone}
                                    forsinkelse={0.8 + i * 0.6}
                                />
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

/** Landene, med Tyskland og landene Tyskland kontrollerte fargelagt i Europa-kartet. */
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
                const id = String((g as { id?: unknown }).id);
                let fyll = LAND;
                if (modus === 'fronter' && id === ID.tyskland) fyll = TYSK;
                else if (modus === 'fronter' && OKKUPERTE.includes(id)) fyll = OKKUPERT;
                else if (modus === 'calais' && id === ID.norge && beat >= 3) fyll = '#c4b5fd';
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={fyll}
                        stroke={KANT}
                        strokeWidth={1.5}
                        style={{ transition: 'fill 1s' }}
                    />
                );
            })}
        </>
    );
});

function Innhold({
    modus,
    beat,
    proj,
    kanalen,
}: {
    modus: Modus;
    beat: number;
    proj: GeoProjection;
    kanalen: boolean;
}) {
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const linje = (pts: LngLat[]) => 'M ' + pts.map((ll) => p(ll).join(' ')).join(' L ');

    if (modus === 'fronter') {
        return (
            <>
                <Navn ll={[10.3, 51.3]} tekst="TYSKLAND" p={p} farge="#ffffff" mork />
                <Navn ll={[3.0, 46.2]} tekst="FRANKRIKE" p={p} />
                <Navn ll={[30, 57.5]} tekst="SOVJETUNIONEN" p={p} />
                {beat >= 1 && (
                    <Merke ll={STED.stalingrad} tekst="Stalingrad" p={p} farge={SOVJET} venstre />
                )}
                {beat >= 1 && (
                    <Pil
                        d={linje([
                            [43, 49.5],
                            [37, 51],
                            [31, 52],
                        ])}
                        farge={SOVJET}
                    />
                )}
                {beat >= 2 && (
                    <Pil
                        d={linje([
                            [-1.8, 52.2],
                            [-1.4, 50.6],
                            [-0.6, 49.0],
                        ])}
                        farge={ALLIERT}
                        varighet={1.6}
                    />
                )}
                {beat >= 4 && (
                    <Merke ll={STED.england} tekst="England" p={p} farge={ALLIERT} venstre />
                )}
                {beat === 3 && (
                    <Skip
                        d={linje([
                            [-1.1, 50.7],
                            [-0.7, 49.5],
                        ])}
                        antall={4}
                    />
                )}
            </>
        );
    }

    if (modus === 'calais') {
        return (
            <>
                <Navn ll={[-1.8, 52.6]} tekst="ENGLAND" p={p} />
                <Navn ll={[2.4, 48.6]} tekst="FRANKRIKE" p={p} />
                <Navn
                    ll={[8.2, 62.0]}
                    tekst="NORGE"
                    p={p}
                    farge={beat >= 3 ? '#5b21b6' : '#57534e'}
                />
                <motion.path
                    d={linje([STED.dover, STED.calais])}
                    stroke={ALLIERT}
                    strokeWidth={12}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2 }}
                />
                <Merke
                    ll={STED.calais}
                    tekst="Calais"
                    p={p}
                    farge={beat >= 1 ? TYSK : ALLIERT}
                    venstre
                />
                {beat >= 1 && <Soldater ll={[4.4, 50.3]} p={p} />}
                {beat >= 2 && (
                    <motion.g
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 160, damping: 12 }}
                        style={{ transformOrigin: `${p([4.6, 54.6])[0]}px ${p([4.6, 54.6])[1]}px` }}
                    >
                        <Stempel ll={[4.6, 54.6]} p={p} tekst="BLØFF" />
                    </motion.g>
                )}
                {beat >= 3 && (
                    <motion.text
                        x={p([10.8, 60.6])[0]}
                        y={p([10.8, 60.6])[1]}
                        textAnchor="middle"
                        fontSize={110}
                        fontWeight={900}
                        fill="#7c3aed"
                        stroke="#ffffff"
                        strokeWidth={8}
                        paintOrder="stroke"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        ?
                    </motion.text>
                )}
                {beat >= 4 && <Soldater ll={[7.0, 59.0]} p={p} />}
            </>
        );
    }

    if (modus === 'strender' && kanalen) {
        return (
            <>
                <Navn ll={[-1.4, 51.15]} tekst="ENGLAND" p={p} />
                <Navn ll={[-0.6, 49.15]} tekst="NORMANDIE" p={p} />
                <Skip d={linje([STED.portsmouth, [-0.9, 50.1], [-0.7, 49.45]])} antall={14} />
                <Fly
                    d={linje([
                        [-1.8, 50.95],
                        [-0.9, 49.3],
                    ])}
                />
                <Fly
                    d={linje([
                        [-0.2, 50.95],
                        [-0.5, 49.3],
                    ])}
                    forsinkelse={1.5}
                />
            </>
        );
    }

    // natten og strender: Normandie på nært hold.
    return (
        <>
            <Navn ll={[-1.0, 49.22]} tekst="NORMANDIE" p={p} />
            <Navn ll={[-1.45, 49.6]} tekst="Kanalen" p={p} farge="#2f5b80" />
            {STRENDER.map((s, i) => (
                <StrandLinje
                    key={s.navn}
                    s={s}
                    p={p}
                    linje={linje}
                    vis={modus === 'strender' ? beat >= 1 : beat >= 2}
                    navn={modus === 'strender' && beat >= 1}
                    farget={modus === 'strender' && beat >= 2}
                    puls={
                        modus === 'strender' && ((beat === 3 && i <= 1) || (beat === 4 && i >= 2))
                    }
                    forsinkelse={modus === 'strender' && beat === 1 ? i * 0.4 : 0}
                />
            ))}
            {modus === 'natten' && (
                <>
                    <Fallskjermer ll={STED.stMere} p={p} farge={USA} antall={7} />
                    {beat >= 1 && (
                        <Fallskjermer ll={STED.orne} p={p} farge={BRIT} antall={4} glidefly />
                    )}
                    {beat === 2 && (
                        <>
                            <Skjold ll={[-1.42, 49.35]} p={p} farge={USA} />
                            <Skjold ll={[-0.12, 49.2]} p={p} farge={BRIT} />
                            <motion.path
                                d={linje([
                                    [-1.2, 49.33],
                                    [-0.9, 49.31],
                                    [-0.55, 49.29],
                                    [-0.25, 49.25],
                                ])}
                                fill="none"
                                stroke={ALLIERT}
                                strokeWidth={6}
                                strokeDasharray="14 12"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.8 }}
                            />
                        </>
                    )}
                    {beat >= 3 && <Sabotasje p={p} linje={linje} />}
                    {beat >= 3 && <Merke ll={STED.caen} tekst="Caen" p={p} farge="#57534e" under />}
                </>
            )}
        </>
    );
}

function StrandLinje({
    s,
    p,
    linje,
    vis,
    navn,
    farget,
    puls,
    forsinkelse,
}: {
    s: Strand;
    p: (ll: LngLat) => [number, number];
    linje: (pts: LngLat[]) => string;
    vis: boolean;
    navn: boolean;
    farget: boolean;
    puls: boolean;
    forsinkelse: number;
}) {
    if (!vis) return null;
    const midt: LngLat = [(s.linje[0][0] + s.linje[1][0]) / 2, (s.linje[0][1] + s.linje[1][1]) / 2];
    const [x, y] = p(midt);
    const farge = farget ? s.farge : '#0f172a';
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse }}
        >
            <path d={linje(s.linje)} stroke="#ffffff" strokeWidth={22} strokeLinecap="round" />
            <path
                d={linje(s.linje)}
                stroke={farge}
                strokeWidth={14}
                strokeLinecap="round"
                style={{ transition: 'stroke 1s' }}
            />
            {puls && (
                <circle cx={x} cy={y} r={40} fill="none" stroke={farge} strokeWidth={6}>
                    <animate
                        attributeName="r"
                        values="30;70;30"
                        dur="1.6s"
                        repeatCount="indefinite"
                    />
                    <animate
                        attributeName="opacity"
                        values="1;0.1;1"
                        dur="1.6s"
                        repeatCount="indefinite"
                    />
                </circle>
            )}
            {navn && (
                <>
                    <line
                        x1={x}
                        y1={y - 12}
                        x2={x}
                        y2={y - s.loft + 16}
                        stroke={farge}
                        strokeWidth={3}
                    />
                    <text
                        x={x}
                        y={y - s.loft}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={900}
                        fill={farge}
                        stroke="#ffffff"
                        strokeWidth={8}
                        paintOrder="stroke"
                    >
                        {s.navn}
                    </text>
                </>
            )}
        </motion.g>
    );
}

function Navn({
    ll,
    tekst,
    p,
    farge = '#57534e',
    mork,
}: {
    ll: LngLat;
    tekst: string;
    p: (ll: LngLat) => [number, number];
    farge?: string;
    mork?: boolean;
}) {
    const [x, y] = p(ll);
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={38}
            fontWeight={900}
            letterSpacing={5}
            fill={farge}
            stroke={mork ? '#1e293b' : '#ffffff'}
            strokeWidth={6}
            strokeOpacity={0.85}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

function Merke({
    ll,
    tekst,
    p,
    farge,
    under,
    venstre,
}: {
    ll: LngLat;
    tekst: string;
    p: (ll: LngLat) => [number, number];
    farge: string;
    under?: boolean;
    venstre?: boolean;
}) {
    const [x, y] = p(ll);
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}
            style={{ transformOrigin: `${x}px ${y}px` }}
        >
            <circle cx={x} cy={y} r={14} fill={farge} stroke="#ffffff" strokeWidth={4} />
            <text
                x={venstre ? x - 26 : x}
                y={venstre ? y + 12 : under ? y + 54 : y - 28}
                textAnchor={venstre ? 'end' : 'middle'}
                fontSize={38}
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

function Pil({ d, farge, varighet = 2 }: { d: string; farge: string; varighet?: number }) {
    const tall = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
    const [x1, y1, x2, y2] = tall.slice(-4);
    const vinkel = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return (
        <g>
            <motion.path
                d={d}
                fill="none"
                stroke="#ffffff"
                strokeWidth={22}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: varighet, ease: 'easeInOut' }}
            />
            <motion.path
                d={d}
                fill="none"
                stroke={farge}
                strokeWidth={13}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: varighet, ease: 'easeInOut' }}
            />
            <motion.path
                d="M -6 -28 L 40 0 L -6 28 Z"
                transform={`translate(${x2} ${y2}) rotate(${vinkel})`}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={5}
                strokeLinejoin="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: varighet - 0.2 }}
            />
        </g>
    );
}

/** Små skip som går langs en sti, om og om igjen. */
function Skip({ d, antall }: { d: string; antall: number }) {
    return (
        <g>
            <path
                d={d}
                fill="none"
                stroke={ALLIERT}
                strokeWidth={4}
                strokeDasharray="10 12"
                opacity={0.5}
            />
            {Array.from({ length: antall }, (_, i) => (
                <path
                    key={i}
                    d="M -18 -7 L 18 -7 L 11 8 L -11 8 Z"
                    fill={i % 2 ? '#334155' : ALLIERT}
                    stroke="#ffffff"
                    strokeWidth={3}
                    transform={`translate(${(i % 3) * 14 - 14} ${(i % 2) * 16 - 8})`}
                >
                    <animateMotion
                        path={d}
                        dur="7s"
                        begin={`-${(i * 7) / antall}s`}
                        repeatCount="indefinite"
                    />
                </path>
            ))}
        </g>
    );
}

function Fly({ d, forsinkelse = 0 }: { d: string; forsinkelse?: number }) {
    return (
        <g>
            {[0, 1, 2].map((i) => (
                <path
                    key={i}
                    d="M 0 -22 L 4 -4 L 22 2 L 22 7 L 4 4 L 3 16 L 9 20 L 9 23 L 0 21 L -9 23 L -9 20 L -3 16 L -4 4 L -22 7 L -22 2 L -4 -4 Z"
                    fill="#1e293b"
                    stroke="#ffffff"
                    strokeWidth={2}
                    transform={`translate(${i * 34 - 34} ${i % 2 ? 26 : 0})`}
                >
                    <animateMotion
                        path={d}
                        dur="5s"
                        begin={`-${forsinkelse + i * 0.6}s`}
                        repeatCount="indefinite"
                        rotate="auto"
                    />
                </path>
            ))}
        </g>
    );
}

/** Grå blokker: tyske soldater som står og venter. */
function Soldater({ ll, p }: { ll: LngLat; p: (ll: LngLat) => [number, number] }) {
    const [x, y] = p(ll);
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
            {Array.from({ length: 9 }, (_, i) => (
                <rect
                    key={i}
                    x={x + (i % 3) * 34 - 50}
                    y={y + Math.floor(i / 3) * 26 - 36}
                    width={26}
                    height={18}
                    rx={4}
                    fill={TYSK}
                    stroke="#ffffff"
                    strokeWidth={2}
                />
            ))}
        </motion.g>
    );
}

function Stempel({
    ll,
    p,
    tekst,
}: {
    ll: LngLat;
    p: (ll: LngLat) => [number, number];
    tekst: string;
}) {
    const [x, y] = p(ll);
    const bredde = tekst.length * 46 + 40;
    return (
        <g transform={`rotate(-10 ${x} ${y})`}>
            <rect
                x={x - bredde / 2}
                y={y - 50}
                width={bredde}
                height={88}
                rx={10}
                fill="#ffffff"
                stroke="#7c3aed"
                strokeWidth={7}
            />
            <text
                x={x}
                y={y + 20}
                textAnchor="middle"
                fontSize={64}
                fontWeight={900}
                fill="#7c3aed"
                letterSpacing={4}
            >
                {tekst}
            </text>
        </g>
    );
}

function Fallskjermer({
    ll,
    p,
    farge,
    antall,
    glidefly,
}: {
    ll: LngLat;
    p: (ll: LngLat) => [number, number];
    farge: string;
    antall: number;
    glidefly?: boolean;
}) {
    const [x, y] = p(ll);
    return (
        <g>
            <circle cx={x} cy={y} r={70} fill={farge} opacity={0.14} />
            {Array.from({ length: antall }, (_, i) => {
                const dx = Math.cos(i * 2.4) * 48 * ((i % 3) / 2 + 0.4);
                const dy = Math.sin(i * 2.4) * 34 * ((i % 3) / 2 + 0.4);
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0, y: -60 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.25, duration: 1.4 }}
                    >
                        <path
                            d={`M ${x + dx - 16} ${y + dy - 10} Q ${x + dx} ${y + dy - 34} ${x + dx + 16} ${y + dy - 10} Z`}
                            fill={farge}
                            stroke="#ffffff"
                            strokeWidth={2.5}
                        />
                        <line
                            x1={x + dx - 15}
                            y1={y + dy - 10}
                            x2={x + dx}
                            y2={y + dy + 6}
                            stroke={farge}
                            strokeWidth={2}
                        />
                        <line
                            x1={x + dx + 15}
                            y1={y + dy - 10}
                            x2={x + dx}
                            y2={y + dy + 6}
                            stroke={farge}
                            strokeWidth={2}
                        />
                        <circle cx={x + dx} cy={y + dy + 8} r={4} fill="#1e293b" />
                    </motion.g>
                );
            })}
            {glidefly && (
                <motion.path
                    d={`M ${x + 70} ${y - 40} l 46 -6 l 4 6 l -46 6 Z M ${x + 88} ${y - 58} l 6 0 l 4 34 l -6 0 Z`}
                    fill="#1e293b"
                    stroke="#ffffff"
                    strokeWidth={2}
                    initial={{ opacity: 0, x: 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.6, delay: 0.6 }}
                />
            )}
        </g>
    );
}

function Skjold({
    ll,
    p,
    farge,
}: {
    ll: LngLat;
    p: (ll: LngLat) => [number, number];
    farge: string;
}) {
    const [x, y] = p(ll);
    return (
        <motion.path
            d={`M ${x} ${y - 34} L ${x + 28} ${y - 22} L ${x + 24} ${y + 10} Q ${x + 14} ${y + 30} ${x} ${y + 38} Q ${x - 14} ${y + 30} ${x - 24} ${y + 10} L ${x - 28} ${y - 22} Z`}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={4}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ transformOrigin: `${x}px ${y}px` }}
        />
    );
}

/** Veier og jernbane inn mot kysten, med kryss der motstandsfolk saboterer. */
function Sabotasje({
    p,
    linje,
}: {
    p: (ll: LngLat) => [number, number];
    linje: (pts: LngLat[]) => string;
}) {
    const baner: LngLat[][] = [
        [
            [-0.37, 49.18],
            [-0.05, 49.1],
            [0.1, 49.05],
        ],
        [
            [-0.37, 49.18],
            [-0.75, 49.12],
            [-1.1, 49.1],
        ],
        [
            [-0.37, 49.18],
            [-0.35, 49.02],
        ],
    ];
    const kryss: LngLat[] = [
        [-0.1, 49.11],
        [-0.85, 49.115],
        [-0.355, 49.06],
    ];
    return (
        <g>
            {baner.map((b, i) => (
                <path
                    key={i}
                    d={linje(b)}
                    fill="none"
                    stroke="#78716c"
                    strokeWidth={7}
                    strokeDasharray="18 8"
                />
            ))}
            {kryss.map((ll, i) => {
                const [x, y] = p(ll);
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0, scale: 0.2 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                            delay: 0.6 + i * 0.5,
                            type: 'spring',
                            stiffness: 220,
                            damping: 12,
                        }}
                        style={{ transformOrigin: `${x}px ${y}px` }}
                    >
                        <path
                            d={`M ${x - 18} ${y - 18} L ${x + 18} ${y + 18} M ${x + 18} ${y - 18} L ${x - 18} ${y + 18}`}
                            stroke={KANADA}
                            strokeWidth={10}
                            strokeLinecap="round"
                        />
                    </motion.g>
                );
            })}
        </g>
    );
}

/** Klokka som går fire og en halv time mens reservene står stille. */
function Klokke() {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute flex items-center gap-4 rounded-2xl bg-white px-5 py-3 shadow-xl"
            style={{ left: '34%', top: '6%' }}
        >
            <svg viewBox="0 0 120 120" style={{ width: 96, height: 96 }}>
                <circle cx={60} cy={60} r={54} fill="#f8fafc" stroke="#334155" strokeWidth={6} />
                <motion.path
                    d="M 60 60 L 60 10 A 50 50 0 0 1 95.36 95.36 Z"
                    fill="#94a3b8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    transition={{ duration: 1.5 }}
                />
                <motion.line
                    x1={60}
                    y1={60}
                    initial={{ x2: 60, y2: 16 }}
                    animate={{ x2: 91.1, y2: 91.1 }}
                    transition={{ duration: 3, ease: 'easeInOut' }}
                    stroke="#0f172a"
                    strokeWidth={7}
                    strokeLinecap="round"
                />
                <circle cx={60} cy={60} r={6} fill="#0f172a" />
            </svg>
            <div>
                <div className="text-4xl font-black text-slate-900">4,5 timer</div>
                <div className="text-xl font-bold" style={{ color: '#475569' }}>
                    før reservene får kjøre
                </div>
            </div>
        </motion.div>
    );
}
