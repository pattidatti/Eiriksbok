import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { rammePunkter, type LngLat } from '../../kart/grenser';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { GLYFER } from './glyfer';
import { PURPUR } from './felles';

/**
 * Kart til Føniker-filmen. Landene er dagens, og stripen til fønikerne er omtrentlig.
 * - land: kyststripen, fjellene, bredden og bystatene
 * - kolonier: havnene mot vest, Kartago og Gadir
 * - alfabet: skriften fra Tyros til grekerne, etruskerne og romerne
 */

type Modus = 'land' | 'kolonier' | 'alfabet';

const UTSNITT: Record<Modus, Utsnitt> = {
    land: [
        [32.6, 32.55],
        [38.4, 35.15],
    ],
    kolonier: [
        [-20, 29.5],
        [39, 46.5],
    ],
    alfabet: [
        [0, 30.5],
        [40, 45],
    ],
};

/** Kysten fra nord til sør, og stripen med dyrkbar jord innenfor. Bredest i nord. */
const KYST: LngLat[] = [
    [35.86, 34.95],
    [35.9, 34.66],
    [35.75, 34.42],
    [35.6, 34.15],
    [35.4, 33.88],
    [35.3, 33.56],
    [35.13, 33.27],
    [35.02, 32.9],
];
const BREDDE = [0.3, 0.54, 0.34, 0.24, 0.24, 0.26, 0.26, 0.3];
const STRIPE: LngLat[] = [
    ...KYST.map(([x, y]): LngLat => [x - 0.35, y]),
    ...KYST.map(([x, y], i): LngLat => [x + BREDDE[i] + 0.04, y]).reverse(),
];
const FJELL: LngLat[] = [
    [36.45, 34.25],
    [36.2, 34.02],
    [36.02, 33.78],
    [35.86, 33.52],
    [35.72, 33.25],
    [36.6, 34.0],
    [36.35, 33.74],
];
const BYER: [string, LngLat][] = [
    ['Byblos', [35.65, 34.12]],
    ['Beirut', [35.5, 33.89]],
    ['Sidon', [35.37, 33.56]],
    ['Tyros', [35.2, 33.27]],
];

const TYROS: LngLat = [35.2, 33.27];
const KARTAGO: LngLat = [10.32, 36.85];
const GADIR: LngLat = [-6.29, 36.53];
const RUTE: LngLat[] = [
    TYROS,
    [33.4, 34.2],
    [29, 34.6],
    [24, 34.4],
    [19, 35.4],
    [14.9, 35.5],
    [12, 36.7],
    [10.8, 37.5],
    [8.4, 38.1],
    [3, 37.6],
    [-2, 36.4],
    [-5.4, 35.97],
    [-6.6, 36.2],
    GADIR,
];
const KOLONIER: { navn: string; ll: LngLat; dx: number; dy: number }[] = [
    { navn: 'Kypros', ll: [33.5, 34.95], dx: -10, dy: -52 },
    { navn: 'Malta', ll: [14.4, 35.9], dx: 30, dy: 48 },
    { navn: 'Sicilia', ll: [12.6, 37.95], dx: 82, dy: -48 },
    { navn: 'Sardinia', ll: [8.95, 39.1], dx: -60, dy: -78 },
    { navn: 'Spania', ll: [-4.4, 36.72], dx: 40, dy: -80 },
];

const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill="#ecdfc0"
                    stroke="#b9a67c"
                    strokeWidth={1.4}
                />
            ))}
        </>
    );
});

function Navn({
    x,
    y,
    tekst,
    storrelse = 42,
    farge = '#1f2937',
    anker = 'middle',
}: {
    x: number;
    y: number;
    tekst: string;
    storrelse?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <motion.text
            x={x}
            y={y}
            textAnchor={anker}
            dominantBaseline="middle"
            fontSize={storrelse}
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

function Prikk({
    xy,
    r = 14,
    farge = PURPUR,
}: {
    xy: [number, number];
    r?: number;
    farge?: string;
}) {
    return (
        <motion.circle
            cx={xy[0]}
            cy={xy[1]}
            r={r}
            fill={farge}
            stroke="#fff"
            strokeWidth={5}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        />
    );
}

/** Myk kurve gjennom punktene (Catmull-Rom til Bézier). */
function kurve(q: [number, number][]) {
    let d = `M${q[0][0]} ${q[0][1]}`;
    for (let i = 0; i < q.length - 1; i++) {
        const a = q[Math.max(0, i - 1)];
        const b = q[i];
        const c = q[i + 1];
        const e = q[Math.min(q.length - 1, i + 2)];
        d += ` C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
    }
    return d;
}

type Pt = (ll: LngLat) => [number, number];

function KartLand({
    beat,
    pt,
    geographies,
    sti,
}: {
    beat: number;
    pt: Pt;
    geographies: unknown[];
    sti: GeoPath;
}) {
    const poly = `M${STRIPE.map((ll) => pt(ll).join(' ')).join('L')}Z`;
    const v = pt([35.98, 34.62]);
    const o = pt([36.52, 34.62]);
    return (
        <>
            <clipPath id="fon-land">
                {geographies.map((g, i) => (
                    <path key={i} d={sti(g as never) ?? ''} />
                ))}
            </clipPath>
            <motion.path
                d={poly}
                clipPath="url(#fon-land)"
                fill={beat === 2 ? '#5f8f3e' : PURPUR}
                initial={{ opacity: 0 }}
                animate={{ opacity: beat === 2 ? 0.85 : 0.62 }}
                transition={{ duration: 1.2 }}
            />
            {beat >= 1 &&
                FJELL.map((ll, i) => {
                    const [x, y] = pt(ll);
                    return (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: beat >= 3 ? 0.55 : 1, y: 0 }}
                            transition={{ delay: beat === 1 ? 0.2 + i * 0.12 : 0, duration: 0.5 }}
                        >
                            <path
                                d={`M${x - 62} ${y + 40} L${x - 6} ${y - 50} Q${x} ${y - 58} ${x + 6} ${y - 50} L${x + 62} ${y + 40} Z`}
                                fill="#8a7355"
                            />
                            <path
                                d={`M${x - 20} ${y - 26} L${x - 6} ${y - 50} Q${x} ${y - 58} ${x + 6} ${y - 50} L${x + 20} ${y - 26} L${x + 6} ${y - 34} L${x - 6} ${y - 22} Z`}
                                fill="#f8fafc"
                            />
                        </motion.g>
                    );
                })}
            {beat === 1 && (
                <Navn
                    x={pt([36.95, 33.78])[0]}
                    y={pt([36.95, 33.78])[1]}
                    tekst="Fjell"
                    storrelse={54}
                    anker="start"
                />
            )}
            {(beat === 0 || beat === 1) && (
                <Navn x={560} y={330} tekst="Middelhavet" storrelse={54} farge="#1d4e6e" />
            )}
            {beat === 0 && (
                <>
                    {(
                        [
                            ['Libanon', [36.15, 34.05]],
                            ['Syria', [37.5, 34.5]],
                            ['Israel', [35.3, 32.7]],
                        ] as [string, LngLat][]
                    ).map(([navn, ll]) => (
                        <Navn
                            key={navn}
                            x={pt(ll)[0]}
                            y={pt(ll)[1]}
                            tekst={navn}
                            storrelse={38}
                            farge="#475569"
                        />
                    ))}
                    <path
                        d={`M${pt([36.3, 33.42]).join(' ')} L${pt([35.42, 33.42]).join(' ')}`}
                        stroke={PURPUR}
                        strokeWidth={7}
                    />
                    <Navn
                        x={pt([36.38, 33.42])[0]}
                        y={pt([36.38, 33.42])[1]}
                        tekst="Fønikia"
                        storrelse={64}
                        farge={PURPUR}
                        anker="start"
                    />
                </>
            )}
            {beat === 2 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                >
                    <path
                        d={`M${v[0]} ${v[1] - 26} V${v[1] + 26} M${v[0]} ${v[1]} H${o[0]} M${o[0]} ${o[1] - 26} V${o[1] + 26}`}
                        stroke="#111827"
                        strokeWidth={8}
                        fill="none"
                    />
                    <Navn
                        x={v[0] - 30}
                        y={v[1] - 26}
                        tekst="ca. 50 km"
                        storrelse={54}
                        anker="end"
                    />
                    <Navn
                        x={v[0] - 30}
                        y={v[1] + 32}
                        tekst="på det bredeste"
                        storrelse={46}
                        anker="end"
                    />
                </motion.g>
            )}
            {beat >= 3 &&
                BYER.map(([navn, ll]) => {
                    const xy = pt(ll);
                    const lys = beat === 3 || navn === 'Tyros' || navn === 'Sidon';
                    return (
                        <g key={navn} opacity={lys ? 1 : 0.35}>
                            <Prikk xy={xy} r={lys ? 17 : 12} farge="#c2410c" />
                            <Navn
                                x={xy[0] - 34}
                                y={xy[1]}
                                tekst={beat >= 4 && lys ? `Folk fra ${navn}` : navn}
                                storrelse={50}
                                anker="end"
                            />
                        </g>
                    );
                })}
        </>
    );
}

function KartKolonier({ beat, pt }: { beat: number; pt: Pt }) {
    const q = RUTE.map(pt);
    // Ruta tegnes helt ut til Gadir først når stemmen er der.
    const til = [2, 11, 8, 8, RUTE.length][Math.min(beat, 4)];
    const k = pt(KARTAGO);
    const g = pt(GADIR);
    const t = pt(TYROS);
    return (
        <>
            {beat >= 1 && (
                <motion.path
                    key={til}
                    d={kurve(beat === 1 ? [...q.slice(0, til), pt([-4.4, 36.6])] : q.slice(0, til))}
                    fill="none"
                    stroke={PURPUR}
                    strokeWidth={8}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2.4 }}
                    opacity={0.8}
                />
            )}
            <Prikk xy={t} r={18} farge="#c2410c" />
            <Navn x={t[0] - 6} y={t[1] + 48} tekst="Tyros" anker="middle" />
            {beat >= 1 &&
                KOLONIER.map(({ navn, ll, dx, dy }) => {
                    const xy = pt(ll);
                    return (
                        <g key={navn} opacity={beat === 1 ? 1 : 0.45}>
                            <Prikk xy={xy} />
                            {beat === 1 && <Navn x={xy[0] + dx} y={xy[1] + dy} tekst={navn} />}
                        </g>
                    );
                })}
            {beat >= 2 && (
                <>
                    {beat === 3 && (
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1.2 }}
                        >
                            <circle cx={k[0]} cy={k[1]} r={150} fill={PURPUR} opacity={0.2} />
                            <circle cx={k[0]} cy={k[1]} r={86} fill={PURPUR} opacity={0.3} />
                        </motion.g>
                    )}
                    <Prikk xy={k} r={beat === 3 ? 34 : 24} farge="#c2410c" />
                    <Navn
                        x={beat === 2 ? k[0] + 40 : k[0]}
                        y={k[1] + 78}
                        anker={beat === 2 ? 'end' : 'middle'}
                        tekst={beat === 2 ? 'Kartago, ca. 814 fvt' : 'Kartago'}
                        storrelse={54}
                    />
                </>
            )}
            {beat >= 4 && (
                <>
                    <Prikk xy={g} r={24} farge="#c2410c" />
                    <Navn
                        x={g[0] + 20}
                        y={g[1] + 72}
                        tekst="Gadir (Cádiz)"
                        storrelse={50}
                        anker="middle"
                    />
                    <Navn
                        x={18}
                        y={pt([-15, 38.6])[1]}
                        tekst="Atlanterhavet"
                        storrelse={36}
                        farge="#1d4e6e"
                        anker="start"
                    />
                </>
            )}
            {beat === 0 && (
                <motion.g
                    initial={{ x: 0 }}
                    animate={{ x: -150, y: -18 }}
                    transition={{ duration: 3 }}
                >
                    <path
                        d={`M${t[0] - 130} ${t[1] - 6} l84 0 q-10 28 -42 28 q-32 0 -42 -28 Z`}
                        fill="#7a4526"
                        stroke="#fff"
                        strokeWidth={4}
                    />
                    <path
                        d={`M${t[0] - 90} ${t[1] - 12} l0 -62 q-44 22 -34 62 Z`}
                        fill="#fdf6e3"
                        stroke={PURPUR}
                        strokeWidth={5}
                    />
                </motion.g>
            )}
        </>
    );
}

const STOPP: {
    navn: string;
    tid: string;
    ll: LngLat;
    beat: number;
    rute: LngLat[];
    kort: [number, number];
}[] = [
    {
        navn: 'Grekerne',
        tid: 'tidlig på 900-tallet fvt',
        ll: [23.7, 38.0],
        beat: 1,
        rute: [TYROS, [32.2, 34.0], [29, 35], [26.4, 36.4], [24.3, 37.5]],
        kort: [225, -170],
    },
    {
        navn: 'Etruskerne',
        tid: 'i Italia',
        ll: [11.3, 42.9],
        beat: 2,
        rute: [
            [23.2, 37.7],
            [21.3, 36.3],
            [17.8, 37],
            [15.9, 37.7],
            [14.6, 39.2],
            [11.6, 41.7],
            [11.0, 42.5],
        ],
        kort: [-196, 10],
    },
    {
        navn: 'Romerne',
        tid: 'rundt 600 fvt',
        ll: [12.5, 41.9],
        beat: 3,
        rute: [
            [11.4, 42.8],
            [12.4, 42.0],
        ],
        kort: [205, -14],
    },
];

function KartAlfabet({ beat, pt }: { beat: number; pt: Pt }) {
    const t = pt(TYROS);
    return (
        <>
            {STOPP.filter((s) => s.beat <= beat).map((s) => (
                <motion.path
                    key={s.navn}
                    d={kurve(s.rute.map(pt))}
                    fill="none"
                    stroke={PURPUR}
                    strokeWidth={10}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.8 }}
                />
            ))}
            <Prikk xy={t} r={18} farge="#c2410c" />
            <Kort x={t[0] - 60} y={t[1] + 105} navn="Tyros" />
            {beat === 0 && (
                <motion.g
                    initial={{ x: t[0] - 60, y: t[1] }}
                    animate={{ x: pt([28.6, 33.9])[0], y: pt([28.6, 33.9])[1] }}
                    transition={{ duration: 3 }}
                >
                    <path
                        d="M-52 0 l104 0 q-12 34 -52 34 q-40 0 -52 -34 Z"
                        fill="#7a4526"
                        stroke="#fff"
                        strokeWidth={4}
                    />
                    <path
                        d="M0 -8 l0 -76 q-54 26 -42 76 Z"
                        fill="#fdf6e3"
                        stroke={PURPUR}
                        strokeWidth={5}
                    />
                </motion.g>
            )}
            {beat === 0 &&
                [0, 1, 2, 3].map((i) => {
                    const m: LngLat[] = [
                        [33, 35.2],
                        [29.6, 30.9],
                        [24.8, 35.2],
                        [37.2, 33.4],
                    ];
                    const xy = pt(m[i]);
                    return (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0, x: t[0] - xy[0], y: t[1] - xy[1] }}
                            animate={{ opacity: 1, x: 0, y: 0 }}
                            transition={{ delay: 0.5 + i * 0.4, duration: 1.6 }}
                        >
                            <rect
                                x={xy[0] - 40}
                                y={xy[1] - 40}
                                width={80}
                                height={80}
                                rx={12}
                                fill="#f0dfbd"
                                stroke="#8d6a41"
                                strokeWidth={5}
                            />
                            <path
                                transform={`translate(${xy[0] - 28} ${xy[1] - 28}) scale(0.56)`}
                                d={GLYFER[[0, 1, 11, 20][i]]}
                                fill="none"
                                stroke="#3b2417"
                                strokeWidth={11}
                                strokeLinecap="round"
                            />
                        </motion.g>
                    );
                })}
            {STOPP.filter((s) => s.beat <= beat).map((s) => {
                const xy = pt(s.ll);
                return (
                    <g key={s.navn}>
                        <Prikk xy={xy} r={18} farge="#c2410c" />
                        <Kort
                            x={xy[0] + s.kort[0]}
                            y={xy[1] + s.kort[1]}
                            navn={s.navn}
                            tid={s.tid}
                        />
                    </g>
                );
            })}
        </>
    );
}

function Kort({ x, y, navn, tid }: { x: number; y: number; navn: string; tid?: string }) {
    const b = Math.max(navn.length * 27, (tid?.length ?? 0) * 21) + 44;
    const h = tid ? 116 : 70;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
        >
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={16}
                fill="#fffdf6"
                stroke={PURPUR}
                strokeWidth={4}
            />
            <text
                x={x}
                y={tid ? y - 8 : y + 15}
                textAnchor="middle"
                fontSize={44}
                fontWeight={800}
                fill={PURPUR}
            >
                {navn}
            </text>
            {tid && (
                <text
                    x={x}
                    y={y + 38}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={600}
                    fill="#334155"
                >
                    {tid}
                </text>
            )}
        </motion.g>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    land: [
        'En smal stripe ved havet',
        'Fjell bak, hav foran',
        'For lite jord',
        'Byer som styrte seg selv',
        'Folk fra Tyros, folk fra Sidon',
    ],
    kolonier: [
        'Fra rundt 1000 fvt',
        'Kolonier langt hjemmefra',
        'Kartago',
        'Større enn moderbyen',
        'Lengst vest: Gadir',
    ],
    alfabet: [
        'Skriften følger skipene',
        'Grekerne låner tegnene',
        'Videre til Italia',
        'Romerne: latin',
    ],
};

export function FonikerneKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'land';
    const u = UTSNITT[modus];
    const { geographies } = useFilmVerden(modus === 'land' ? u : undefined);
    const { p, sti } = useMemo(() => {
        const proj = geoMercator()
            .fitExtent(
                [
                    [0, 60],
                    [1600, 900],
                ],
                rammePunkter(u[0], u[1]) as never
            )
            .clipExtent([
                [-20, -20],
                [1620, 920],
            ]);
        return { p: proj, sti: geoPath(proj) };
    }, [u]);
    const pt: Pt = (ll) => p(ll) as [number, number];
    const titler = OVERSKRIFT[modus];
    return (
        <div className="absolute inset-0" style={{ background: '#8fbfd6' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full"
            >
                <Land geographies={geographies} sti={sti} />
                {modus === 'land' && (
                    <KartLand beat={beat} pt={pt} geographies={geographies} sti={sti} />
                )}
                {modus === 'kolonier' && <KartKolonier beat={beat} pt={pt} />}
                {modus === 'alfabet' && <KartAlfabet beat={beat} pt={pt} />}
            </svg>
            {modus === 'land' && (
                <Oversiktskart
                    utsnitt={u}
                    omrade={[
                        [-11, 28],
                        [44, 48],
                    ]}
                    plassering="nede-venstre"
                    stor
                    synlig={beat <= 1}
                    etikett="Rundt Middelhavet"
                />
            )}
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
        </div>
    );
}
