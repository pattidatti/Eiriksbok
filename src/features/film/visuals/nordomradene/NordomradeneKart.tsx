import { memo, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
    AnimatePresence,
    animate,
    motion,
    useMotionValue,
    useMotionValueEvent,
} from 'framer-motion';
import { Anchor, Crosshair, Fish, House, Pickaxe, Swords, X, type LucideIcon } from 'lucide-react';
import { geoAzimuthalEqualArea, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import type { VisualProps } from '../../types';
import {
    DELELINJE,
    FARGE,
    GRENSE_LAND,
    ID,
    MIDTLINJE,
    SEKTORLINJE,
    STED,
    type LngLat,
} from './felles';

/**
 * Kart over nordområdene i fire moduser:
 *
 * - `omrade`: nordområdene uten tydelig grense, Helgeland til Petsjorahavet, Arktis og
 *   polarsirkelen, grensen mot Russland.
 * - `svalbard`: Svalbardtraktaten: norsk, men med samme rett for alle avtalelandene.
 * - `delelinje`: Norges midtlinje, Sovjetunionens linje lenger vest, området de kranglet om,
 *   og delelinja fra 2010. Linjene er en omtrentlig skisse.
 * - `ovelse`: Finland og Sverige i NATO, begge holder igjen, stå fast og holde kontakten.
 */

type Modus = 'omrade' | 'svalbard' | 'delelinje' | 'ovelse';

const B = 1600;
const H = 900;

interface Oppsett {
    senter: LngLat;
    utsnitt?: Utsnitt;
    /** Rammen projeksjonen tilpasses (det videste bildet i modusen). */
    ramme: [LngLat, LngLat];
}

const OPPSETT: Record<Modus, Oppsett> = {
    omrade: {
        senter: [25, 74],
        utsnitt: [
            [-14, 62],
            [64, 81],
        ],
        ramme: [
            [-20, 60],
            [70, 84],
        ],
    },
    svalbard: {
        senter: [20, 77],
        utsnitt: [
            [0, 68],
            [40, 82],
        ],
        ramme: [
            [-4, 69.5],
            [44, 82],
        ],
    },
    delelinje: {
        senter: [36, 74.5],
        utsnitt: [
            [14, 66],
            [62, 82],
        ],
        ramme: [
            [17, 67.3],
            [57, 81],
        ],
    },
    ovelse: {
        senter: [22, 64],
        utsnitt: [
            [0, 53],
            [48, 72],
        ],
        ramme: [
            [0, 54],
            [46, 72],
        ],
    },
};

/** Bildeutsnittet per beat, som punkter som skal være med. */
function visningFor(modus: Modus, beat: number): LngLat[] {
    const boks = (a: LngLat, b: LngLat) => rammePunkter(a, b).coordinates as LngLat[];
    if (modus === 'omrade') {
        if (beat === 0) return boks([9, 65.5], [38, 74.5]);
        if (beat === 1) return boks([-12, 63.5], [62, 80]);
        if (beat === 2) {
            const sirkel: LngLat[] = [];
            for (let l = -180; l < 180; l += 15) sirkel.push([l, 64]);
            return sirkel;
        }
        return boks([13, 65.5], [46, 73.5]);
    }
    if (modus === 'svalbard') {
        if (beat === 0) return boks([-2, 69.8], [42, 81.2]);
        return boks([6, 76.2], [32, 80.9]);
    }
    if (modus === 'delelinje') {
        if (beat === 4) return boks([22, 67.6], [50, 76]);
        return boks([18, 67.6], [56, 80.8]);
    }
    if (beat <= 1 || beat === 5) return boks([2, 55], [46, 71.5]);
    if (beat === 2) return boks([8, 62.5], [42, 71.6]);
    return boks([16.5, 68.2], [34.5, 71.4]);
}

interface Kort {
    tittel: string;
    tekst?: string;
}

function kortFor(modus: Modus, beat: number): Kort {
    if (modus === 'omrade')
        return [
            { tittel: 'Nordområdene', tekst: 'ingen tydelig grense på kartet' },
            { tittel: 'Regjeringen:', tekst: 'fra Helgeland til Grønlandshavet og Petsjorahavet' },
            {
                tittel: 'Arktis: enda større',
                tekst: 'land og hav rundt Nordpolen, nord for polarsirkelen',
            },
            { tittel: 'Norge grenser til Russland', tekst: 'både på land og i havet' },
        ][Math.min(beat, 3)];
    if (modus === 'svalbard')
        return [
            { tittel: '9. februar 1920, Paris', tekst: 'land skriver under på Svalbardtraktaten' },
            { tittel: 'Svalbard er norsk', tekst: 'fullt og helt. Avtalen gjelder fra 1925' },
            { tittel: 'Samme rett som nordmenn', tekst: 'for folk og bedrifter fra avtalelandene' },
            { tittel: 'Drive næring = tjene penger', tekst: 'for eksempel på gruver' },
            { tittel: 'Regler Norge må følge', tekst: 'ifølge Svalbardtraktaten' },
            { tittel: '49 land har skrevet under', tekst: 'Svalbardtraktaten i dag' },
        ][Math.min(beat, 5)];
    if (modus === 'delelinje')
        return [
            { tittel: 'Barentshavet', tekst: 'hvor går grensen i havet?' },
            { tittel: 'Norge mente:', tekst: 'grensen skal gå midt mellom landene' },
            {
                tittel: 'Sovjetunionen, senere Russland, mente:',
                tekst: 'grensen skal gå lenger vest',
            },
            { tittel: 'Om lag 40 år', tekst: 'med forhandlinger om området' },
            {
                tittel: '15. september 2010, Murmansk',
                tekst: 'Støre og Lavrov skriver under på en avtale',
            },
            { tittel: 'Delelinjeavtalen', tekst: 'området delt i to like store deler' },
        ][Math.min(beat, 5)];
    return [
        { tittel: 'NATO er mer til stede', tekst: 'Finland ble med i 2023, Sverige i 2024' },
        { tittel: 'Friis mener:', tekst: 'både Russland og NATO holder igjen' },
        { tittel: '1. Stå fast', tekst: 'med i NATO, passer på grensen, til stede i nord' },
        { tittel: '2. Holde kontakten', tekst: 'øvelser med allierte et stykke unna grensen' },
        { tittel: 'Vise styrke', tekst: 'uten å gjøre konflikten verre' },
        { tittel: 'Friis mener:', tekst: 'roen kommer ikke av seg selv' },
    ][Math.min(beat, 5)];
}

/** Landfarger per beat. */
function fargerFor(modus: Modus, beat: number): Record<string, string> {
    if (modus === 'omrade') {
        if (beat === 3) return { [ID.norge]: FARGE.norge, [ID.russland]: FARGE.russland };
        return { [ID.norge]: '#bcd3f5' };
    }
    if (modus === 'svalbard') return beat === 0 ? {} : { [ID.norge]: FARGE.norge };
    if (modus === 'delelinje') return { [ID.norge]: '#bcd3f5', [ID.russland]: FARGE.russland };
    const f: Record<string, string> = { [ID.norge]: FARGE.nato, [ID.russland]: FARGE.russland };
    f[ID.finland] = FARGE.nato;
    f[ID.sverige] = FARGE.nato;
    return f;
}

export function NordomradeneKart({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'omrade';
    const oppsett = OPPSETT[modus];
    const fin = useFilmVerden(oppsett.utsnitt);
    const grov = useFilmVerden();
    // Hele Arktis (omrade, beat 2) trenger hele verden, og da holder det grove kartet.
    const geographies = modus === 'omrade' && beat === 2 ? grov.geographies : fin.geographies;

    const projeksjon = useMemo(
        () =>
            geoAzimuthalEqualArea()
                .rotate([-oppsett.senter[0], -oppsett.senter[1]])
                .clipAngle(65)
                .fitExtent(
                    [
                        [20, 20],
                        [B - 20, H - 20],
                    ],
                    rammePunkter(oppsett.ramme[0], oppsett.ramme[1]) as never
                ),
        [oppsett]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];

    // Bildeutsnittet: skala og forskyvning som glir mellom beatene.
    const mal = useMemo(() => {
        const pts = visningFor(modus, beat).map((ll) => projeksjon(ll) as [number, number]);
        const xs = pts.map((q) => q[0]);
        const ys = pts.map((q) => q[1]);
        const [x0, x1, y0, y1] = [
            Math.min(...xs),
            Math.max(...xs),
            Math.min(...ys),
            Math.max(...ys),
        ];
        // Kortet øverst tar ca. 150 px, så kartet fylles under det.
        const s = Math.min((B - 80) / (x1 - x0), (H - 190) / (y1 - y0));
        return { s, tx: B / 2 - ((x0 + x1) / 2) * s, ty: 515 - ((y0 + y1) / 2) * s };
    }, [modus, beat, projeksjon]);

    const ms = useMotionValue(mal.s);
    const mx = useMotionValue(mal.tx);
    const my = useMotionValue(mal.ty);
    useEffect(() => {
        const o = { duration: playing ? 2.2 : 0, ease: 'easeInOut' as const };
        const a = animate(ms, mal.s, o);
        const b = animate(mx, mal.tx, o);
        const c = animate(my, mal.ty, o);
        return () => {
            a.stop();
            b.stop();
            c.stop();
        };
    }, [mal, playing, ms, mx, my]);
    const [vis, setVis] = useState(mal);
    useMotionValueEvent(ms, 'change', (s) => setVis((v) => ({ ...v, s })));
    useMotionValueEvent(mx, 'change', (tx) => setVis((v) => ({ ...v, tx })));
    useMotionValueEvent(my, 'change', (ty) => setVis((v) => ({ ...v, ty })));

    const skjerm = (ll: LngLat): [number, number] => {
        const q = p(ll);
        return [vis.tx + q[0] * vis.s, vis.ty + q[1] * vis.s];
    };
    const linje = (pts: LngLat[]) =>
        pts.map((ll, i) => `${i ? 'L' : 'M'} ${p(ll).join(' ')}`).join(' ');
    const flate = (a: LngLat[], b: LngLat[]) =>
        `${linje(a)} ${[...b]
            .reverse()
            .map((ll) => `L ${p(ll).join(' ')}`)
            .join(' ')} Z`;

    const farger = fargerFor(modus, beat);
    const kort = kortFor(modus, beat);
    const k = 1 / vis.s;
    const geos = geographies as GeoFeature[];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: FARGE.hav }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <filter id="nord-sky" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation={18 * k} />
                    </filter>
                    <pattern
                        id="nord-skravur"
                        width={14 * k}
                        height={14 * k}
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                    >
                        <rect width={14 * k} height={14 * k} fill="#fde68a" opacity={0.55} />
                        <line
                            x1={0}
                            y1={0}
                            x2={0}
                            y2={14 * k}
                            stroke="#b45309"
                            strokeWidth={4 * k}
                        />
                    </pattern>
                    <mask id="nord-maske">
                        <rect x={-5000} y={-5000} width={20000} height={20000} fill="white" />
                        {geos
                            .filter((g) => String(g.id) !== ID.norge)
                            .map((g, i) => (
                                <path key={i} d={sti(g as never) ?? ''} fill="black" />
                            ))}
                    </mask>
                </defs>
                <g transform={`translate(${vis.tx} ${vis.ty}) scale(${vis.s})`}>
                    <Land geographies={geos} sti={sti} />
                    {geos
                        .filter((g) => farger[String(g.id)])
                        .map((g) => (
                            <motion.path
                                key={String(g.id)}
                                d={sti(g as never) ?? ''}
                                initial={{ fill: FARGE.land }}
                                animate={{ fill: farger[String(g.id)] }}
                                transition={{ duration: 0.9 }}
                                stroke="#64748b"
                                strokeWidth={1}
                                vectorEffect="non-scaling-stroke"
                            />
                        ))}

                    {modus === 'omrade' && <OmradeLag beat={beat} p={p} linje={linje} k={k} />}
                    {modus === 'delelinje' && (
                        <>
                            {beat >= 3 && beat <= 4 && (
                                <motion.path
                                    d={flate(MIDTLINJE, SEKTORLINJE)}
                                    fill="url(#nord-skravur)"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                />
                            )}
                            {beat >= 5 && (
                                <>
                                    <motion.path
                                        d={flate(DELELINJE, SEKTORLINJE)}
                                        fill={FARGE.norge}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 0.45 }}
                                        transition={{ duration: 1.2 }}
                                    />
                                    <motion.path
                                        d={flate(MIDTLINJE, DELELINJE)}
                                        fill="#ef4444"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 0.4 }}
                                        transition={{ duration: 1.2 }}
                                    />
                                </>
                            )}
                            {beat >= 1 && (
                                <motion.path
                                    d={linje(MIDTLINJE)}
                                    fill="none"
                                    stroke={FARGE.norgeMork}
                                    strokeWidth={7 * k}
                                    strokeDasharray={beat >= 5 ? `${14 * k} ${12 * k}` : undefined}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: beat >= 5 ? 0.6 : 1 }}
                                    transition={{ duration: 0.8 }}
                                />
                            )}
                            {beat >= 2 && (
                                <motion.path
                                    d={linje(SEKTORLINJE)}
                                    fill="none"
                                    stroke={FARGE.russlandMork}
                                    strokeWidth={7 * k}
                                    strokeDasharray={beat >= 5 ? `${14 * k} ${12 * k}` : undefined}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: beat >= 5 ? 0.6 : 1 }}
                                    transition={{ duration: 0.8 }}
                                />
                            )}
                            {beat >= 5 && (
                                <motion.path
                                    d={linje(DELELINJE)}
                                    fill="none"
                                    stroke="#111827"
                                    strokeWidth={9 * k}
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 2.4, ease: 'easeInOut' }}
                                />
                            )}
                        </>
                    )}
                    {modus === 'ovelse' && (
                        <>
                            {beat >= 2 && (
                                <motion.path
                                    d={linje(GRENSE_LAND)}
                                    fill="none"
                                    stroke="#111827"
                                    strokeWidth={8 * k}
                                    strokeLinecap="round"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                />
                            )}
                            {beat >= 3 && (
                                <motion.ellipse
                                    cx={p([23.6, 69.75])[0]}
                                    cy={p([23.6, 69.75])[1]}
                                    rx={Math.abs(p([25.4, 69.75])[0] - p([21.8, 69.75])[0]) / 2}
                                    ry={Math.abs(p([23.6, 70.15])[1] - p([23.6, 69.35])[1]) / 2}
                                    fill="#22c55e"
                                    fillOpacity={0.25}
                                    stroke="#15803d"
                                    strokeWidth={5 * k}
                                    strokeDasharray={`${12 * k} ${9 * k}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                />
                            )}
                        </>
                    )}
                </g>

                {/* Merker i skjermkoordinater, så de ikke skaleres med kartet. */}
                {modus === 'omrade' && <OmradeMerker beat={beat} skjerm={skjerm} />}
                {modus === 'svalbard' && <SvalbardMerker beat={beat} skjerm={skjerm} />}
                {modus === 'delelinje' && <DelelinjeMerker beat={beat} skjerm={skjerm} />}
                {modus === 'ovelse' && <OvelseMerker beat={beat} skjerm={skjerm} />}
            </svg>

            {modus === 'svalbard' && <SvalbardPanel beat={beat} />}

            <div className="absolute inset-x-0 top-[4%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${modus}-${beat}`}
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
            {modus === 'delelinje' && (
                <div className="absolute left-[3%] bottom-[4%] px-3 py-1 rounded-lg bg-white/85 text-slate-700 text-lg font-semibold">
                    Linjene er en omtrentlig skisse
                </div>
            )}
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
                    vectorEffect="non-scaling-stroke"
                />
            ))}
        </>
    );
});

/** Nordområdene som en uskarp sky (ingen skarp grense), og polarsirkelen. */
function OmradeLag({
    beat,
    p,
    linje,
    k,
}: {
    beat: number;
    p: (ll: LngLat) => [number, number];
    linje: (pts: LngLat[]) => string;
    k: number;
}) {
    const liten: LngLat[] = [
        [12, 66.8],
        [18, 68.2],
        [24, 69.4],
        [31, 69.9],
        [34, 71.5],
        [30, 74.3],
        [18, 74.6],
        [9, 72.5],
        [9, 68],
    ];
    const stor: LngLat[] = [
        [12.5, 65.6],
        [20, 67.6],
        [31, 69.9],
        [42, 68.8],
        [54, 68.6],
        [59, 70.4],
        [54, 72.6],
        [40, 75],
        [28, 79],
        [8, 80],
        [-8, 78],
        [-10, 73.5],
        [0, 70],
        [8, 66.6],
    ];
    const polar: LngLat[] = [];
    for (let l = -180; l <= 180; l += 3) polar.push([l, 66.56]);
    const arktis = `${linje(polar)} Z`;
    return (
        <>
            {beat === 2 && (
                <motion.path
                    d={arktis}
                    fill="#ffffff"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.45 }}
                    transition={{ duration: 1 }}
                />
            )}
            {beat <= 1 && (
                <g mask="url(#nord-maske)">
                    <motion.path
                        d={`${linje(beat === 0 ? liten : stor)} Z`}
                        fill="#f59e0b"
                        filter="url(#nord-sky)"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.6 }}
                        transition={{ duration: 1.2 }}
                    />
                </g>
            )}
            {beat >= 2 && (
                <motion.path
                    d={linje(polar)}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth={4 * k}
                    strokeDasharray={`${14 * k} ${10 * k}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: beat === 2 ? 0.8 : 0.35 }}
                />
            )}
            {beat === 3 && (
                <motion.path
                    d={linje(GRENSE_LAND)}
                    fill="none"
                    stroke="#111827"
                    strokeWidth={8 * k}
                    strokeLinecap="round"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                />
            )}
            {beat === 2 && (
                <circle cx={p([0, 90])[0]} cy={p([0, 90])[1]} r={9 * k} fill="#0f172a" />
            )}
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Merker                                                               */
/* ------------------------------------------------------------------ */

type Skjerm = (ll: LngLat) => [number, number];

function Tekst({
    pos,
    tekst,
    farge = FARGE.tekst,
    storrelse = 36,
    anker = 'middle',
    dy = 0,
}: {
    pos: [number, number];
    tekst: string;
    farge?: string;
    storrelse?: number;
    anker?: 'start' | 'middle' | 'end';
    dy?: number;
}) {
    return (
        <motion.text
            x={pos[0]}
            y={pos[1] + dy}
            textAnchor={anker}
            fontSize={storrelse}
            fontWeight={900}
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

function Prikk({ pos, farge }: { pos: [number, number]; farge: string }) {
    return <circle cx={pos[0]} cy={pos[1]} r={11} fill={farge} stroke="#ffffff" strokeWidth={4} />;
}

function OmradeMerker({ beat, skjerm }: { beat: number; skjerm: Skjerm }) {
    return (
        <>
            {beat === 0 && (
                <Tekst
                    pos={skjerm([22, 72.2])}
                    tekst="Nordområdene?"
                    farge="#92400e"
                    storrelse={44}
                />
            )}
            {beat === 0 && (
                <Tekst pos={skjerm([16.5, 67.6])} tekst="Norge" farge={FARGE.norgeMork} />
            )}
            {beat === 1 && (
                <>
                    <Prikk pos={skjerm(STED.helgeland)} farge="#92400e" />
                    <Tekst pos={skjerm(STED.helgeland)} tekst="Helgeland" dy={50} />
                    <Prikk pos={skjerm(STED.gronlandshavet)} farge="#92400e" />
                    <Tekst pos={skjerm(STED.gronlandshavet)} tekst="Grønlandshavet" dy={-24} />
                    <Prikk pos={skjerm(STED.petsjorahavet)} farge="#92400e" />
                    <Tekst pos={skjerm(STED.petsjorahavet)} tekst="Petsjorahavet" dy={-24} />
                </>
            )}
            {beat === 2 && (
                <>
                    <Tekst pos={skjerm([0, 90])} tekst="Nordpolen" dy={-24} />
                    <Tekst
                        pos={skjerm([45, 64.2])}
                        tekst="Polarsirkelen"
                        storrelse={30}
                        farge="#334155"
                    />
                    <Tekst pos={skjerm([150, 80])} tekst="Arktis" storrelse={44} farge="#0c4a6e" />
                </>
            )}
            {beat === 3 && (
                <>
                    <Tekst pos={skjerm([18.5, 67.2])} tekst="Norge" farge={FARGE.norgeMork} />
                    <Tekst pos={skjerm([40, 67.2])} tekst="Russland" farge={FARGE.russlandMork} />
                    <Tekst
                        pos={skjerm([30.3, 69.0])}
                        tekst="Grensen på land"
                        storrelse={30}
                        anker="start"
                        dy={40}
                    />
                    <Tekst
                        pos={skjerm([33, 72.6])}
                        tekst="Grensen i havet: Barentshavet"
                        storrelse={30}
                    />
                </>
            )}
        </>
    );
}

function SvalbardMerker({ beat, skjerm }: { beat: number; skjerm: Skjerm }) {
    return (
        <>
            {beat === 0 && (
                <>
                    <Tekst pos={skjerm([17, 78.9])} tekst="Svalbard" storrelse={44} />
                    <Tekst pos={skjerm([20, 69.6])} tekst="Norge" farge="#475569" />
                </>
            )}
            {beat >= 1 && beat !== 3 && (
                <Tekst
                    pos={skjerm([9.5, 78.4])}
                    tekst="Svalbard: norsk"
                    storrelse={42}
                    farge={FARGE.norgeMork}
                    anker="end"
                />
            )}
            {beat === 3 && (
                <>
                    <Prikk pos={skjerm(STED.barentsburg)} farge={FARGE.russlandMork} />
                    <Tekst
                        pos={skjerm(STED.barentsburg)}
                        tekst="Barentsburg: russisk gruveby"
                        farge={FARGE.russlandMork}
                        anker="end"
                        dy={52}
                    />
                    <Prikk pos={skjerm(STED.longyearbyen)} farge={FARGE.norgeMork} />
                    <Tekst
                        pos={skjerm(STED.longyearbyen)}
                        tekst="Longyearbyen"
                        farge={FARGE.norgeMork}
                        anker="start"
                        dy={-22}
                    />
                </>
            )}
        </>
    );
}

function DelelinjeMerker({ beat, skjerm }: { beat: number; skjerm: Skjerm }) {
    return (
        <>
            <Tekst pos={skjerm([26.5, 69.0])} tekst="Norge" farge={FARGE.norgeMork} />
            <Tekst pos={skjerm([42, 67.9])} tekst="Russland" farge={FARGE.russlandMork} />
            {beat === 0 && (
                <Tekst pos={skjerm([36, 74])} tekst="Barentshavet" storrelse={44} farge="#0c4a6e" />
            )}
            {beat === 0 && <Tekst pos={skjerm([18.5, 78.6])} tekst="Svalbard" anker="start" />}
            {beat >= 1 && beat <= 3 && (
                <Tekst
                    pos={skjerm([39.6, 76.6])}
                    tekst="Norges linje"
                    farge={FARGE.norgeMork}
                    anker="start"
                />
            )}
            {beat >= 2 && beat <= 3 && (
                <Tekst
                    pos={skjerm([31.2, 77.6])}
                    tekst="Sovjetunionens linje"
                    farge={FARGE.russlandMork}
                    anker="end"
                />
            )}
            {beat === 3 && (
                <Tekst
                    pos={skjerm([35.2, 73.6])}
                    tekst="ca. 175 000 km²"
                    storrelse={40}
                    farge="#78350f"
                />
            )}
            {beat === 4 && (
                <>
                    <Prikk pos={skjerm(STED.murmansk)} farge="#111827" />
                    <Tekst pos={skjerm(STED.murmansk)} tekst="Murmansk" anker="start" dy={-22} />
                </>
            )}
            {beat >= 5 && (
                <Tekst pos={skjerm([34.6, 79.6])} tekst="Delelinja, 2010" storrelse={36} />
            )}
        </>
    );
}

function Pil({ fra, til, farge }: { fra: [number, number]; til: [number, number]; farge: string }) {
    const v = Math.atan2(til[1] - fra[1], til[0] - fra[0]);
    const hode = (a: number) =>
        [til[0] - Math.cos(v + a) * 26, til[1] - Math.sin(v + a) * 26].join(' ');
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <line
                x1={fra[0]}
                y1={fra[1]}
                x2={til[0]}
                y2={til[1]}
                stroke={farge}
                strokeWidth={9}
                strokeLinecap="round"
            />
            <path
                d={`M ${hode(0.5)} L ${til.join(' ')} L ${hode(-0.5)}`}
                fill="none"
                stroke={farge}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </motion.g>
    );
}

function OvelseMerker({ beat, skjerm }: { beat: number; skjerm: Skjerm }) {
    return (
        <>
            {beat === 0 && (
                <>
                    <Tekst
                        pos={skjerm([26.5, 63.2])}
                        tekst="Finland: 2023"
                        farge={FARGE.norgeMork}
                    />
                    <Tekst
                        pos={skjerm([15.2, 61.8])}
                        tekst="Sverige: 2024"
                        farge={FARGE.norgeMork}
                    />
                    <Tekst pos={skjerm([11.6, 64.9])} tekst="Norge" farge={FARGE.norgeMork} />
                    <Tekst pos={skjerm([38, 63.5])} tekst="Russland" farge={FARGE.russlandMork} />
                </>
            )}
            {beat === 1 && (
                <>
                    <Pil
                        fra={skjerm([28.2, 63.6])}
                        til={skjerm([21.5, 63.6])}
                        farge={FARGE.norgeMork}
                    />
                    <Tekst
                        pos={skjerm([21.0, 63.6])}
                        tekst="Friis: NATO holder igjen"
                        farge={FARGE.norgeMork}
                        anker="end"
                        dy={12}
                    />
                    <Pil
                        fra={skjerm([31.6, 66.6])}
                        til={skjerm([38.5, 66.6])}
                        farge={FARGE.russlandMork}
                    />
                    <Tekst
                        pos={skjerm([39.0, 66.6])}
                        tekst="Friis: Russland holder igjen"
                        farge={FARGE.russlandMork}
                        anker="start"
                        dy={12}
                    />
                </>
            )}
            {beat === 2 && (
                <>
                    <Tekst
                        pos={skjerm([13.5, 66.3])}
                        tekst="Norge: med i NATO"
                        farge={FARGE.norgeMork}
                    />
                    <Tekst pos={skjerm([30.6, 69.55])} tekst="Grensen" anker="start" />
                </>
            )}
            {beat >= 3 && beat <= 4 && (
                <>
                    <Tekst
                        pos={skjerm([23.6, 69.75])}
                        tekst="Øvelser med allierte"
                        farge="#14532d"
                        storrelse={32}
                    />
                    <Tekst pos={skjerm([29.7, 69.1])} tekst="Grensen" anker="start" />
                    <Tekst pos={skjerm([32.5, 68.6])} tekst="Russland" farge={FARGE.russlandMork} />
                </>
            )}
            {beat === 3 && (
                <Tekst
                    pos={skjerm([26.6, 70.75])}
                    tekst="et stykke unna grensen"
                    storrelse={30}
                    farge="#14532d"
                />
            )}
            {beat === 4 && (
                <Tekst
                    pos={skjerm([26.6, 70.75])}
                    tekst="Russland skal ikke tro at et angrep er på vei"
                    storrelse={30}
                    farge="#14532d"
                />
            )}
            {beat === 5 && (
                <>
                    <Tekst
                        pos={skjerm([12, 66.5])}
                        tekst="NATO"
                        farge={FARGE.norgeMork}
                        storrelse={40}
                    />
                    <Tekst
                        pos={skjerm([40, 64])}
                        tekst="Russland"
                        farge={FARGE.russlandMork}
                        storrelse={40}
                    />
                    <Tekst
                        pos={skjerm([27, 61])}
                        tekst="Friis: Norge bør jobbe for lite spenning"
                        storrelse={36}
                        farge="#14532d"
                    />
                </>
            )}
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Panelet med rettighetene og reglene på Svalbard                     */
/* ------------------------------------------------------------------ */

function Rad({ Ikon, tekst, nei = false }: { Ikon: LucideIcon; tekst: string; nei?: boolean }) {
    return (
        <div className="flex items-center gap-3">
            <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${nei ? 'bg-slate-200' : 'bg-blue-100'}`}
            >
                <Ikon size={30} className={nei ? 'text-slate-600' : 'text-blue-700'} />
            </div>
            <span className="text-2xl font-bold text-slate-900">{tekst}</span>
            {nei && <X size={34} strokeWidth={4} className="text-red-600" />}
        </div>
    );
}

function Panel({ children }: { children: ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="px-5 py-4 rounded-2xl bg-white/95 shadow-xl flex flex-col gap-3"
        >
            {children}
        </motion.div>
    );
}

function SvalbardPanel({ beat }: { beat: number }) {
    return (
        <div className="absolute right-[3%] bottom-[8%] pointer-events-none">
            <AnimatePresence mode="wait">
                {(beat === 2 || beat === 5) && (
                    <Panel key="rett">
                        <Rad Ikon={Fish} tekst="fiske" />
                        <Rad Ikon={Crosshair} tekst="jakte" />
                        <Rad Ikon={House} tekst="bo" />
                        <Rad Ikon={Pickaxe} tekst="drive næring" />
                    </Panel>
                )}
                {beat === 3 && (
                    <Panel key="gruve">
                        <Rad Ikon={Pickaxe} tekst="gruver" />
                    </Panel>
                )}
                {beat === 4 && (
                    <Panel key="nei">
                        <Rad Ikon={Anchor} tekst="marinebase eller festning" nei />
                        <Rad Ikon={Swords} tekst="brukt til krig" nei />
                    </Panel>
                )}
            </AnimatePresence>
        </div>
    );
}
