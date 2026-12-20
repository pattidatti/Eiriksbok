import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { TelleTall } from '../shared';
import type { VisualProps } from '../../types';
import { useZoom, type LngLat, type Ramme } from './felles';

/**
 * Kartene i Benin-filmen.
 * «toBenin»: landet Benin (Dahomey) mot kongeriket Benin i dagens sørlige Nigeria.
 * «portugal»: portugiserne seiler sørover langs kysten (1471, 1472, 1483).
 * «verden»: gjenstandene spres, British Museum, Digital Benin.
 * «hjem»: gjenstander som leveres tilbake til Nigeria, og striden om hvem som eier dem.
 */

type Modus = 'toBenin' | 'portugal' | 'verden' | 'hjem';

const BENIN_BY: LngLat = [5.63, 6.34];
const LONDON: LngLat = [-0.13, 51.5];
const HAMBURG: LngLat = [10.0, 53.55];
const TYSKLAND: LngLat = [10.4, 51.0];
const NEDERLAND: LngLat = [5.3, 52.1];
const USA: LngLat = [-77.0, 38.9];

const ID = {
    benin: '204',
    nigeria: '566',
    uk: '826',
    tyskland: '276',
    usa: '840',
    nederland: '528',
};

const ORANSJE = '#ea580c';
const ROD = '#b91c1c';
const BLA = '#1d4ed8';
const GRONN = '#15803d';
const LILLA = '#7e22ce';

const GRUNN: Record<Modus, Ramme> = {
    toBenin: [
        [-3, 1.5],
        [15.5, 15],
    ],
    portugal: [
        [-19, -8],
        [20, 17],
    ],
    verden: [
        [-105, -8],
        [45, 64],
    ],
    hjem: [
        [-100, -5],
        [40, 60],
    ],
};

const FIN: Utsnitt = [
    [-3, 1.5],
    [15.5, 15],
];
const NIGERIA_ZOOM: Ramme = [
    [-1, 2.5],
    [17, 14.5],
];

function utsnittFor(modus: Modus, beat: number): Ramme {
    if (modus === 'hjem' && beat >= 4) return NIGERIA_ZOOM;
    return GRUNN[modus];
}

const OVERSKRIFTER: Record<Modus, string[]> = {
    toBenin: [
        'Landet Benin i dag',
        'Het Dahomey fram til 1975',
        'Kongeriket Benin: i dagens Nigeria',
        'To steder, nesten samme navn',
    ],
    portugal: [
        '1400-tallet: portugiserne seiler sørover',
        '1471 og 1483: stadig lenger sør',
        '1472: handelsmenn til Benin',
        'Men obaen bestemte',
    ],
    verden: [
        'Mange solgt til kjøpere i Tyskland og USA',
        'Spredt over hele verden',
        'British Museum: den største samlingen',
        'British Museum viser til en lov',
        '2022: Digital Benin',
        'Dette har Digital Benin funnet',
    ],
    hjem: [
        '2022: avtale med Tyskland',
        '2024: Smithsonian i USA',
        '2025: Nederland',
        'Nederlands kulturminister',
        'Hvem skal eie gjenstandene?',
        '2023: presidentens svar',
    ],
};

/* ------------------------------------------------------------------ deler */

const Land = memo(function Land({
    geographies,
    sti,
    farge,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    farge: Record<string, string>;
}) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={farge[String(Number(g.id))] ?? '#ece3cf'}
                    stroke="#a8a08a"
                    strokeWidth={1.2}
                    vectorEffect="non-scaling-stroke"
                    style={{ transition: 'fill 0.8s' }}
                />
            ))}
        </>
    );
});

function Etikett({
    tekst,
    x,
    y,
    farge = '#0f172a',
    anker = 'middle',
    str = 40,
}: {
    tekst: string;
    x: number;
    y: number;
    farge?: string;
    anker?: 'middle' | 'end' | 'start';
    str?: number;
}) {
    return (
        <motion.text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={8}
            paintOrder="stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            {tekst}
        </motion.text>
    );
}

function Punkt({ pkt, farge, r = 13 }: { pkt: [number, number]; farge: string; r?: number }) {
    // Egen gruppe, så merkelappen ved siden av ikke regnes som tekst i sirkelen.
    return (
        <g>
            <circle cx={pkt[0]} cy={pkt[1]} r={r} fill={farge} stroke="#ffffff" strokeWidth={5} />
        </g>
    );
}

/** Buet pil som tegnes opp. */
function Pil({
    fra,
    til,
    farge,
    bue = 0.2,
    bredde = 9,
    forsinkelse = 0,
    playing,
}: {
    fra: [number, number];
    til: [number, number];
    farge: string;
    bue?: number;
    bredde?: number;
    forsinkelse?: number;
    playing: boolean;
}) {
    const dx = til[0] - fra[0];
    const dy = til[1] - fra[1];
    const mx = (fra[0] + til[0]) / 2 - dy * bue;
    const my = (fra[1] + til[1]) / 2 + dx * bue;
    const vinkel = Math.atan2(til[1] - my, til[0] - mx);
    const spiss: [number, number] = [
        til[0] - Math.cos(vinkel) * 24,
        til[1] - Math.sin(vinkel) * 24,
    ];
    return (
        <g>
            <motion.path
                d={`M ${fra[0]} ${fra[1]} Q ${mx} ${my} ${spiss[0]} ${spiss[1]}`}
                fill="none"
                stroke={farge}
                strokeWidth={bredde}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: playing ? 1.6 : 0, delay: playing ? forsinkelse : 0 }}
            />
            <motion.polygon
                points={`0,-${bredde * 1.7} ${bredde * 3},0 0,${bredde * 1.7}`}
                fill={farge}
                transform={`translate(${spiss[0]} ${spiss[1]}) rotate(${(vinkel * 180) / Math.PI})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: playing ? forsinkelse + 1.4 : 0 }}
            />
        </g>
    );
}

/** Hvitt kort med linjer, bredden regnet ut fra teksten. */
function Kort({
    x,
    y,
    linjer,
    kant = '#0f172a',
    forste = 42,
    resten = 36,
    anker = 'start',
}: {
    x: number;
    y: number;
    linjer: string[];
    kant?: string;
    forste?: number;
    resten?: number;
    anker?: 'start' | 'end' | 'middle';
}) {
    const bredde =
        Math.max(...linjer.map((l, i) => l.length * (i === 0 ? forste * 0.62 : resten * 0.58))) +
        56;
    const hoyde = 30 + forste * 1.25 + (linjer.length - 1) * resten * 1.3;
    const x0 = anker === 'start' ? x : anker === 'end' ? x - bredde : x - bredde / 2;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
        >
            <rect
                x={x0}
                y={y}
                width={bredde}
                height={hoyde}
                rx={20}
                fill="#ffffff"
                fillOpacity={0.96}
                stroke={kant}
                strokeWidth={4}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x0 + bredde / 2}
                    y={y + 14 + forste + (i === 0 ? 0 : i * resten * 1.3)}
                    textAnchor="middle"
                    fontSize={i === 0 ? forste : resten}
                    fontWeight={i === 0 ? 900 : 700}
                    fill={i === 0 ? kant : '#1e293b'}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

/* ------------------------------------------------------------------ stolpene */

const TILBAKE = [
    { land: 'Tyskland', aar: '2022', verdi: 1000, tekst: 'over 1000', farge: GRONN, fraBeat: 0 },
    { land: 'USA', aar: '2024', verdi: 29, tekst: '29', farge: BLA, fraBeat: 1 },
    { land: 'Nederland', aar: '2025', verdi: 119, tekst: '119', farge: ORANSJE, fraBeat: 2 },
];

function Stolper({ beat }: { beat: number }) {
    const x0 = 60;
    const y0 = 640;
    const maks = 300;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <rect
                x={x0 - 30}
                y={y0 - 90}
                width={890}
                height={320}
                rx={24}
                fill="#ffffff"
                fillOpacity={0.96}
                stroke="#0f172a"
                strokeWidth={3}
            />
            <text x={x0} y={y0 - 38} fontSize={38} fontWeight={900} fill="#0f172a">
                Avtalt eller levert tilbake
            </text>
            {TILBAKE.map((r, i) => {
                if (beat < r.fraBeat) return null;
                const y = y0 + i * 72;
                const b = Math.max(10, (r.verdi / 1000) * maks);
                return (
                    <g key={r.land}>
                        <text x={x0} y={y + 40} fontSize={36} fontWeight={800} fill="#0f172a">
                            {r.land}
                        </text>
                        <text x={x0 + 215} y={y + 40} fontSize={30} fontWeight={700} fill="#475569">
                            {r.aar}
                        </text>
                        <motion.rect
                            x={x0 + 300}
                            y={y + 12}
                            height={38}
                            rx={8}
                            fill={r.farge}
                            initial={{ width: 0 }}
                            animate={{ width: b }}
                            transition={{ duration: 1.2, ease: 'easeOut' }}
                        />
                        {r.verdi >= 1000 && (
                            <polygon
                                points={`${x0 + 300 + b + 4},${y + 6} ${x0 + 300 + b + 30},${y + 31} ${x0 + 300 + b + 4},${y + 56}`}
                                fill={r.farge}
                            />
                        )}
                        <text
                            x={x0 + 300 + b + (r.verdi >= 1000 ? 42 : 16)}
                            y={y + 42}
                            fontSize={34}
                            fontWeight={900}
                            fill={r.farge}
                        >
                            {r.tekst}
                        </text>
                    </g>
                );
            })}
        </motion.g>
    );
}

/* ------------------------------------------------------------------ hovedkomponent */

export function BeninKart({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'toBenin';
    const { geographies } = useFilmVerden(
        modus === 'toBenin' || modus === 'portugal' ? FIN : undefined
    );
    const { sti, kartTransform, skjerm } = useZoom(GRUNN[modus], utsnittFor(modus, beat), playing);
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];

    const farge: Record<string, string> = {};
    if (modus === 'toBenin') {
        farge[ID.benin] = beat === 2 ? '#fed7aa' : ORANSJE;
        if (beat >= 1) farge[ID.nigeria] = '#f5e1b9';
    }
    if (modus === 'verden') {
        farge[ID.nigeria] = '#fca5a5';
        if (beat <= 1) {
            farge[ID.uk] = '#c4b5fd';
            farge[ID.tyskland] = '#86efac';
            farge[ID.usa] = '#93c5fd';
        }
        if (beat === 2 || beat === 3) farge[ID.uk] = '#c4b5fd';
        if (beat >= 4) farge[ID.tyskland] = '#86efac';
    }
    if (modus === 'hjem') {
        farge[ID.nigeria] = '#fca5a5';
        if (beat === 0) farge[ID.tyskland] = '#86efac';
        if (beat === 1) farge[ID.usa] = '#93c5fd';
        if (beat === 2 || beat === 3) farge[ID.nederland] = '#fdba74';
    }

    const by = skjerm(BENIN_BY);

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#b9d7ea' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <filter id="benin-sky" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="26" />
                    </filter>
                </defs>
                <g transform={kartTransform}>
                    <Land geographies={geographies} sti={sti} farge={farge} />
                </g>

                {modus === 'toBenin' && <ToBenin beat={beat} skjerm={skjerm} by={by} />}
                {modus === 'portugal' && (
                    <Portugal beat={beat} skjerm={skjerm} by={by} playing={playing} />
                )}
                {modus === 'verden' && (
                    <Verden beat={beat} skjerm={skjerm} by={by} playing={playing} />
                )}
                {modus === 'hjem' && <Hjem beat={beat} skjerm={skjerm} by={by} playing={playing} />}
            </svg>

            <AnimatePresence mode="wait">
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ top: '5%' }}
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-3xl shadow-xl text-center"
                        style={{ background: '#ffffff', maxWidth: '86%' }}
                    >
                        {overskrift}
                    </div>
                </motion.div>
            </AnimatePresence>

            {modus === 'verden' && beat === 1 && (
                <div
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ bottom: '6%' }}
                >
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl px-6 py-3 shadow-xl text-center"
                        style={{ background: '#ffffff' }}
                    >
                        <div className="text-5xl font-black" style={{ color: ROD }}>
                            ca. <TelleTall verdi={160} />
                        </div>
                        <div className="text-2xl font-bold" style={{ color: '#475569' }}>
                            museer og andre institusjoner
                        </div>
                    </motion.div>
                </div>
            )}
            {modus === 'verden' && beat === 5 && (
                <div
                    className="absolute left-0 right-0 flex justify-center gap-5"
                    style={{ bottom: '6%' }}
                >
                    {[
                        { v: 5304, e: 'gjenstander' },
                        { v: 139, e: 'institusjoner' },
                        { v: 21, e: 'land' },
                    ].map((t, i) => (
                        <motion.div
                            key={t.e}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.4 }}
                            className="rounded-2xl px-6 py-3 shadow-xl text-center"
                            style={{ background: '#ffffff', minWidth: 210 }}
                        >
                            <div className="text-5xl font-black" style={{ color: GRONN }}>
                                <TelleTall verdi={t.v} forsinkelse={i * 0.4} />
                            </div>
                            <div className="text-2xl font-bold" style={{ color: '#475569' }}>
                                {t.e}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}

type Skjerm = (ll: LngLat) => [number, number];

function ToBenin({ beat, skjerm, by }: { beat: number; skjerm: Skjerm; by: [number, number] }) {
    const landet = skjerm([2.35, 9.6]);
    const nigeria = skjerm([9.2, 10.6]);
    const sky = skjerm([5.9, 6.7]);
    const r = Math.abs(skjerm([7.4, 6.7])[0] - sky[0]);
    return (
        <g>
            {beat >= 2 && (
                <g>
                    <motion.circle
                        cx={sky[0]}
                        cy={sky[1]}
                        r={r}
                        fill={ROD}
                        filter="url(#benin-sky)"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.75 }}
                        transition={{ duration: 1.2 }}
                    />
                </g>
            )}
            <Etikett tekst="Landet Benin" x={landet[0]} y={landet[1]} farge="#9a3412" str={44} />
            {beat >= 1 && (
                <Etikett
                    tekst="(Dahomey til 1975)"
                    x={landet[0]}
                    y={landet[1] + 52}
                    farge="#9a3412"
                    str={34}
                />
            )}
            {beat >= 1 && (
                <Etikett tekst="Nigeria" x={nigeria[0]} y={nigeria[1]} farge="#78350f" str={48} />
            )}
            {beat >= 2 && (
                <>
                    <Punkt pkt={by} farge={ROD} />
                    <Etikett
                        tekst="Kongeriket Benin"
                        x={by[0] + 36}
                        y={by[1] - 70}
                        farge={ROD}
                        anker="start"
                        str={44}
                    />
                    <Etikett
                        tekst="edo-folket, omtrentlig område"
                        x={by[0] + 36}
                        y={by[1] - 24}
                        farge="#7f1d1d"
                        anker="start"
                        str={30}
                    />
                    <Etikett
                        tekst="Benin City"
                        x={by[0] + 30}
                        y={by[1] + 44}
                        farge="#0f172a"
                        anker="start"
                        str={32}
                    />
                </>
            )}
            {beat >= 3 && (
                <>
                    <Kort
                        x={120}
                        y={640}
                        linjer={['Landet Benin', 'et land i dag']}
                        kant={ORANSJE}
                    />
                    <Kort
                        x={1480}
                        y={640}
                        anker="end"
                        linjer={['Kongeriket Benin', 'et gammelt rike, i Nigeria']}
                        kant={ROD}
                    />
                </>
            )}
        </g>
    );
}

const RUTE_VEST: LngLat[] = [
    [-17.5, 21],
    [-17.9, 14.7],
    [-16.9, 12],
    [-15, 9.8],
    [-12.8, 7.4],
    [-10.2, 5.4],
    [-7.5, 4.1],
    [-4, 4.5],
    [-1, 4.5],
    [2, 5.8],
];
const RUTE_KONGO: LngLat[] = [
    [2, 5.8],
    [4.6, 4.6],
    [6.6, 3.3],
    [8.2, 2.0],
    [8.7, 0],
    [9.7, -3],
    [11.4, -5.0],
    [12.2, -6.0],
];
const RUTE_BENIN: LngLat[] = [
    [2, 5.8],
    [4.4, 5.6],
    [5.1, 5.9],
    [5.63, 6.34],
];

function Rute({
    pts,
    skjerm,
    farge,
    playing,
    stiplet = false,
}: {
    pts: LngLat[];
    skjerm: Skjerm;
    farge: string;
    playing: boolean;
    stiplet?: boolean;
}) {
    const d = `M ${pts.map((p) => skjerm(p).join(' ')).join(' L ')}`;
    return stiplet ? (
        <motion.path
            d={d}
            fill="none"
            stroke={farge}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray="4 16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: playing ? 1 : 0 }}
        />
    ) : (
        <motion.path
            d={d}
            fill="none"
            stroke={farge}
            strokeWidth={9}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: playing ? 2 : 0, ease: 'easeInOut' }}
        />
    );
}

function Portugal({
    beat,
    skjerm,
    by,
    playing,
}: {
    beat: number;
    skjerm: Skjerm;
    by: [number, number];
    playing: boolean;
}) {
    const guinea = skjerm([-12.6, 8.4]);
    const kongo = skjerm([12.2, -6.0]);
    const fraNord = skjerm([-17.4, 11.6]);
    return (
        <g>
            <Rute pts={RUTE_VEST} skjerm={skjerm} farge={BLA} playing={playing} />
            <Etikett
                tekst="Fra Portugal"
                x={fraNord[0] + 40}
                y={fraNord[1]}
                farge={BLA}
                anker="start"
                str={38}
            />
            {beat >= 1 && (
                <>
                    <Rute pts={RUTE_KONGO} skjerm={skjerm} farge={BLA} playing={playing} />
                    <Punkt pkt={guinea} farge={BLA} />
                    <Etikett
                        tekst="Øvre Guinea, 1471"
                        x={guinea[0] + 34}
                        y={guinea[1] - 18}
                        farge={BLA}
                        anker="start"
                        str={38}
                    />
                    <Punkt pkt={kongo} farge={BLA} />
                    <Etikett
                        tekst="Kongo-elva, 1483"
                        x={kongo[0] - 34}
                        y={kongo[1] + 14}
                        farge={BLA}
                        anker="end"
                        str={38}
                    />
                </>
            )}
            {beat >= 2 && (
                <>
                    <Rute pts={RUTE_BENIN} skjerm={skjerm} farge={ROD} playing={playing} stiplet />
                    <Punkt pkt={by} farge={ROD} r={15} />
                    <Etikett
                        tekst="Benin, 1472"
                        x={by[0] + 30}
                        y={by[1] - 26}
                        farge={ROD}
                        anker="start"
                        str={42}
                    />
                </>
            )}
            {beat >= 3 && (
                <Kort
                    x={110}
                    y={560}
                    linjer={[
                        'Obaen bestemte',
                        'hvem som fikk handle,',
                        'hvor de fikk bo,',
                        'hva de fikk kjøpe',
                    ]}
                    kant={ROD}
                />
            )}
        </g>
    );
}

function Verden({
    beat,
    skjerm,
    by,
    playing,
}: {
    beat: number;
    skjerm: Skjerm;
    by: [number, number];
    playing: boolean;
}) {
    const lon = skjerm(LONDON);
    const ham = skjerm(HAMBURG);
    const usa = skjerm(USA);
    return (
        <g>
            <Punkt pkt={by} farge={ROD} />
            {beat < 5 && (
                <Etikett
                    tekst="Benin City"
                    x={by[0] + 26}
                    y={by[1] + 50}
                    farge={ROD}
                    anker="start"
                    str={36}
                />
            )}
            {beat === 0 && (
                <>
                    <Pil fra={by} til={lon} farge={LILLA} bue={-0.12} playing={playing} />
                    <Pil
                        fra={lon}
                        til={ham}
                        farge={GRONN}
                        bue={-0.4}
                        bredde={7}
                        forsinkelse={1.2}
                        playing={playing}
                    />
                    <Pil
                        fra={lon}
                        til={usa}
                        farge={BLA}
                        bue={0.15}
                        forsinkelse={1.2}
                        playing={playing}
                    />
                    <Etikett
                        tekst="Storbritannia"
                        x={lon[0] - 30}
                        y={lon[1] + 6}
                        farge={LILLA}
                        anker="end"
                        str={34}
                    />
                    <Etikett
                        tekst="Tyskland"
                        x={ham[0] + 30}
                        y={ham[1] + 40}
                        farge={GRONN}
                        anker="start"
                        str={34}
                    />
                    <Etikett
                        tekst="USA"
                        x={usa[0] - 20}
                        y={usa[1] + 60}
                        farge={BLA}
                        anker="middle"
                        str={40}
                    />
                    <Kort
                        x={300}
                        y={620}
                        linjer={['Krigsbytte, mange solgt', 'pengene hjalp å betale ekspedisjonen']}
                        kant={LILLA}
                        forste={38}
                        resten={30}
                    />
                </>
            )}
            {beat >= 2 && beat <= 3 && (
                <>
                    <Punkt pkt={lon} farge={LILLA} r={18} />
                    <Etikett
                        tekst="London"
                        x={lon[0] + 10}
                        y={lon[1] - 34}
                        farge={LILLA}
                        anker="middle"
                        str={34}
                    />
                    <Kort
                        x={lon[0] - 90}
                        y={lon[1] + 40}
                        anker="end"
                        linjer={['British Museum', 'over 900 gjenstander']}
                        kant={LILLA}
                    />
                </>
            )}
            {beat === 3 && (
                <Kort
                    x={lon[0] - 90}
                    y={lon[1] + 200}
                    anker="end"
                    linjer={['Britisk lov fra 1963', 'gjør det vanskelig å gi fra seg ting']}
                    kant="#0f172a"
                    forste={38}
                    resten={30}
                />
            )}
            {beat >= 4 && (
                <>
                    <Punkt pkt={ham} farge={GRONN} r={18} />
                    <Kort
                        x={ham[0] - 60}
                        y={ham[1] + 40}
                        anker="end"
                        linjer={['Digital Benin', 'Hamburg, 2022']}
                        kant={GRONN}
                    />
                </>
            )}
        </g>
    );
}

function Hjem({
    beat,
    skjerm,
    by,
    playing,
}: {
    beat: number;
    skjerm: Skjerm;
    by: [number, number];
    playing: boolean;
}) {
    const ty = skjerm(TYSKLAND);
    const ne = skjerm(NEDERLAND);
    const usa = skjerm(USA);
    if (beat >= 4) {
        const valgt = beat >= 5;
        const valg = [
            { t: 'Staten?', x: by[0] - 520, y: by[1] - 330 },
            { t: 'Delstaten?', x: by[0] - 520, y: by[1] - 190 },
            { t: 'Kongehuset i Benin?', x: by[0] + 80, y: by[1] - 330 },
        ];
        return (
            <g>
                <Punkt pkt={by} farge={ROD} r={16} />
                <Etikett
                    tekst="Benin City"
                    x={by[0] + 30}
                    y={by[1] + 48}
                    farge={ROD}
                    anker="start"
                    str={40}
                />
                <Etikett
                    tekst="Nigeria"
                    x={skjerm([9.5, 11.2])[0]}
                    y={skjerm([9.5, 11.2])[1]}
                    farge="#7f1d1d"
                    str={52}
                />
                {valg.map((v, i) => {
                    const vinner = valgt && i === 2;
                    return (
                        <g key={v.t} opacity={valgt && !vinner ? 0.3 : 1}>
                            <Kort
                                x={v.x}
                                y={v.y}
                                linjer={[v.t]}
                                kant={vinner ? GRONN : '#0f172a'}
                            />
                        </g>
                    );
                })}
                {valgt && (
                    <Kort
                        x={by[0] + 80}
                        y={by[1] - 190}
                        linjer={['President Buhari, 2023:', 'obaen Ewuare II eier dem']}
                        kant={GRONN}
                        forste={36}
                        resten={34}
                    />
                )}
            </g>
        );
    }
    return (
        <g>
            <Punkt pkt={by} farge={ROD} r={15} />
            <Etikett
                tekst="Nigeria"
                x={by[0] + 40}
                y={by[1] + 60}
                farge="#7f1d1d"
                anker="start"
                str={40}
            />
            {beat === 0 && (
                <>
                    <Pil fra={ty} til={by} farge={GRONN} bue={-0.12} playing={playing} />
                    <Etikett
                        tekst="Tyskland"
                        x={ty[0] + 30}
                        y={ty[1] - 20}
                        farge="#14532d"
                        anker="start"
                        str={38}
                    />
                </>
            )}
            {beat === 1 && (
                <>
                    <Pil fra={usa} til={by} farge={BLA} bue={-0.3} playing={playing} />
                    <Etikett tekst="USA" x={usa[0]} y={usa[1] - 34} farge={BLA} str={42} />
                </>
            )}
            {(beat === 2 || beat === 3) && (
                <>
                    <Pil fra={ne} til={by} farge={ORANSJE} bue={0.12} playing={playing} />
                    <Etikett
                        tekst="Nederland"
                        x={ne[0] - 36}
                        y={ne[1] + 56}
                        farge="#9a3412"
                        anker="end"
                        str={38}
                    />
                </>
            )}
            {beat <= 2 && <Stolper beat={beat} />}
            {beat === 3 && (
                <Kort
                    x={90}
                    y={470}
                    linjer={[
                        'Nederlands kulturminister:',
                        'å levere tilbake hjelper til',
                        'å rette opp en historisk urett',
                    ]}
                    kant={ORANSJE}
                    forste={40}
                    resten={36}
                />
            )}
        </g>
    );
}
