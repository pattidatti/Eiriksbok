import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Overskrift } from './felles';

/**
 * Kart. «start»: Frankrike, Saint-Denis like utenfor Paris i 1140, de tre grepene, og stilen
 * som sprer seg over Europa fram til ca. 1500 (en uskarp sky, for artikkelen gir ingen grenser).
 * «nidaros»: Norge, Trondheim, Stiklestad i 1030, pilegrimene, og kirka som reiser seg.
 */

const B = 1600;
const H = 900;
type LngLat = [number, number];
type Modus = 'start' | 'nidaros';

const PARIS: LngLat = [2.35, 48.86];
const SAINT_DENIS: LngLat = [2.36, 48.94];
const TRONDHEIM: LngLat = [10.395, 63.43];
const STIKLESTAD: LngLat = [11.56, 63.8];

interface Vindu {
    x: number;
    y: number;
    w: number;
}

const OVERSKRIFT: Record<Modus, string[]> = {
    start: [
        'Frankrike, rundt 1140',
        'Saint-Denis, like utenfor Paris',
        'Tre nye byggegrep',
        'Stilen sprer seg over Europa',
    ],
    nidaros: [
        'Nidarosdomen i Trondheim',
        'Stiklestad, 1030',
        'Pilegrimer til graven',
        'En stor kirke for pilegrimene',
    ],
};

function utsnittFor(modus: Modus, beat: number): [LngLat, LngLat] {
    if (modus === 'start') {
        if (beat === 0)
            return [
                [-6, 41.5],
                [10, 51.5],
            ];
        if (beat <= 2)
            return [
                [-2.5, 47.3],
                [6.5, 51.2],
            ];
        return [
            [-11, 36],
            [30, 64],
        ];
    }
    if (beat === 0)
        return [
            [2, 57.5],
            [22, 66.5],
        ];
    return [
        [8.6, 62.8],
        [13.2, 64.4],
    ];
}

export function KatedralKart({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'start';
    const { geographies } = useFilmVerden(
        modus === 'start'
            ? [
                  [-12, 35],
                  [32, 66],
              ]
            : [
                  [2, 57],
                  [22, 67],
              ]
    );

    // Ett fast grunnkart. Utsnittet flyttes ved å skalere hele kartet.
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                (modus === 'start'
                    ? rammePunkter([-12, 35], [32, 66])
                    : rammePunkter([2, 57], [22, 67])) as never
            ),
        [modus]
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    const [sv, no] = utsnittFor(modus, beat);
    const a = p(sv);
    const b = p(no);
    const mål: Vindu = {
        x: (a[0] + b[0]) / 2,
        y: (a[1] + b[1]) / 2,
        w: Math.max(Math.abs(b[0] - a[0]), (Math.abs(b[1] - a[1]) * B) / H),
    };
    const [vindu, setVindu] = useState<Vindu>(mål);
    const naa = useRef(vindu);
    useEffect(() => {
        const fra = naa.current;
        if (fra.x === mål.x && fra.y === mål.y && fra.w === mål.w) return;
        const c = animate(0, 1, {
            duration: playing ? 2.4 : 0.01,
            ease: 'easeInOut',
            onUpdate: (k) => {
                const w = Math.exp(Math.log(fra.w) + (Math.log(mål.w) - Math.log(fra.w)) * k);
                const ny = { x: fra.x + (mål.x - fra.x) * k, y: fra.y + (mål.y - fra.y) * k, w };
                naa.current = ny;
                setVindu(ny);
            },
        });
        return () => c.stop();
    }, [mål.x, mål.y, mål.w, playing]);

    const kk = B / vindu.w;
    const kartTransform = `translate(${B / 2} ${H / 2}) scale(${kk}) translate(${-vindu.x} ${-vindu.y})`;
    const skjerm = (ll: LngLat): [number, number] => {
        const [x, y] = p(ll);
        return [B / 2 + (x - vindu.x) * kk, H / 2 + (y - vindu.y) * kk];
    };

    const fremhev = modus === 'start' ? '250' : '578';
    const linjer = OVERSKRIFT[modus];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bcd4e4' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <filter id="katedral-sky" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation={60} />
                    </filter>
                    <clipPath id="katedral-land">
                        <LandSti geographies={geographies} sti={sti} />
                    </clipPath>
                </defs>
                <g transform={kartTransform} style={{ willChange: 'transform' }}>
                    <Land geographies={geographies} sti={sti} fremhev={fremhev} />
                    {modus === 'start' && beat >= 3 && (
                        <g clipPath="url(#katedral-land)">
                            <motion.ellipse
                                cx={p([9, 50])[0]}
                                cy={p([9, 50])[1]}
                                rx={520}
                                ry={400}
                                fill="#b45309"
                                filter="url(#katedral-sky)"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.4 }}
                                transition={{ duration: 2.4, delay: 0.8 }}
                            />
                        </g>
                    )}
                </g>

                {/* Steder */}
                {modus === 'start' && beat >= 1 && beat <= 2 && (
                    <>
                        <Sted
                            xy={skjerm(PARIS)}
                            tekst="Paris"
                            r={10}
                            farge="#334155"
                            dx={-20}
                            anker="end"
                            dy={40}
                        />
                        <Kirke xy={skjerm(SAINT_DENIS)} />
                        <Etikett
                            xy={skjerm(SAINT_DENIS)}
                            tekst="Saint-Denis"
                            dx={56}
                            dy={-50}
                            anker="start"
                            farge="#78350f"
                        />
                    </>
                )}
                {modus === 'start' && (beat === 0 || beat >= 3) && (
                    <Sted
                        xy={skjerm(PARIS)}
                        tekst={beat >= 3 ? 'Saint-Denis, rundt 1140' : 'Paris'}
                        r={12}
                        farge="#78350f"
                        dx={22}
                        anker="start"
                        dy={-18}
                    />
                )}
                {modus === 'start' && beat >= 3 && (
                    <Etikett
                        xy={skjerm([19, 53.5])}
                        tekst="Europa, fram til ca. 1500"
                        anker="middle"
                        farge="#78350f"
                        dy={0}
                    />
                )}

                {modus === 'nidaros' && (
                    <>
                        {beat >= 3 ? (
                            <Kirke xy={skjerm(TRONDHEIM)} stor />
                        ) : (
                            <Sted xy={skjerm(TRONDHEIM)} r={14} farge="#78350f" />
                        )}
                        <Etikett
                            xy={skjerm(TRONDHEIM)}
                            tekst={beat >= 3 ? 'Nidarosdomen' : 'Trondheim'}
                            dx={beat >= 3 ? -80 : -26}
                            dy={beat >= 3 ? 70 : 12}
                            anker="end"
                            farge="#78350f"
                        />
                    </>
                )}
                {modus === 'nidaros' && beat >= 1 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.6 }}
                    >
                        <Sted xy={skjerm(STIKLESTAD)} r={14} farge="#b91c1c" />
                        <Etikett
                            xy={skjerm(STIKLESTAD)}
                            tekst="Stiklestad: Olav faller, 1030"
                            dx={-28}
                            dy={-26}
                            anker="end"
                            farge="#b91c1c"
                        />
                    </motion.g>
                )}
                {modus === 'nidaros' && beat === 2 && <Pilegrimer xy={skjerm(TRONDHEIM)} />}
            </svg>

            <AnimatePresence>
                {modus === 'start' && beat === 2 && (
                    <motion.div
                        key="grep"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: 0.4 }}
                        className="absolute inset-x-0 bottom-[7%] flex justify-center"
                    >
                        <div className="flex gap-4">
                            {['Spissbue', 'Ribbehvelv', 'Strebebue'].map((t, i) => (
                                <motion.div
                                    key={t}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.6 + i * 0.6 }}
                                    className="px-6 py-3 rounded-2xl shadow-xl text-3xl font-black text-white"
                                    style={{ background: '#78350f' }}
                                >
                                    {i + 1}. {t}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <Overskrift tekst={linjer[Math.min(beat, linjer.length - 1)]} />
        </div>
    );
}

const LandSti = memo(function LandSti({
    geographies,
    sti,
}: {
    geographies: unknown[];
    sti: GeoPath;
}) {
    return (
        <>
            {geographies.map((g, i) => (
                <path key={i} d={sti(g as never) ?? ''} />
            ))}
        </>
    );
});

const Land = memo(function Land({
    geographies,
    sti,
    fremhev,
}: {
    geographies: unknown[];
    sti: GeoPath;
    fremhev: string;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String((g as { id?: unknown }).id);
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={id === fremhev ? '#e9d8a6' : '#ece6d6'}
                        stroke="#8a7f6a"
                        strokeWidth={1.2}
                        vectorEffect="non-scaling-stroke"
                    />
                );
            })}
        </>
    );
});

function Etikett({
    xy,
    tekst,
    dx = 0,
    dy = 0,
    anker = 'start',
    farge = '#0f172a',
}: {
    xy: [number, number];
    tekst: string;
    dx?: number;
    dy?: number;
    anker?: 'start' | 'middle' | 'end';
    farge?: string;
}) {
    return (
        <text
            x={xy[0] + dx}
            y={xy[1] + dy}
            textAnchor={anker}
            fontSize={44}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={9}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

function Sted({
    xy,
    tekst,
    r,
    farge,
    dx = 0,
    dy = 0,
    anker = 'start',
}: {
    xy: [number, number];
    tekst?: string;
    r: number;
    farge: string;
    dx?: number;
    dy?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <g>
            <circle cx={xy[0]} cy={xy[1]} r={r} fill={farge} stroke="#ffffff" strokeWidth={4} />
            {tekst && <Etikett xy={xy} tekst={tekst} dx={dx} dy={dy} anker={anker} farge={farge} />}
        </g>
    );
}

/** Lite kirkesymbol: skip med saltak og et spisst tårn. Uten kors, bare form. */
function Kirke({ xy, stor = false }: { xy: [number, number]; stor?: boolean }) {
    const s = stor ? 1.7 : 1;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
        >
            <g transform={`translate(${xy[0]} ${xy[1]}) scale(${s})`}>
                <rect
                    x={-34}
                    y={-30}
                    width={60}
                    height={30}
                    fill="#78350f"
                    stroke="#ffffff"
                    strokeWidth={3}
                />
                <path
                    d="M -38 -30 L -4 -52 L 30 -30 Z"
                    fill="#451a03"
                    stroke="#ffffff"
                    strokeWidth={3}
                />
                <rect
                    x={22}
                    y={-56}
                    width={20}
                    height={56}
                    fill="#78350f"
                    stroke="#ffffff"
                    strokeWidth={3}
                />
                <path
                    d="M 20 -56 L 32 -88 L 44 -56 Z"
                    fill="#451a03"
                    stroke="#ffffff"
                    strokeWidth={3}
                />
            </g>
        </motion.g>
    );
}

/** Små figurer som samles rundt Trondheim (ingen ruter: artikkelen sier ikke hvor de kom fra). */
function Pilegrimer({ xy }: { xy: [number, number] }) {
    return (
        <g>
            {Array.from({ length: 16 }, (_, i) => {
                // Bare på østsiden, så navnet til venstre for byen synes.
                const a = -1.2 + (i / 15) * 2.9;
                const r = 90 + (i % 3) * 40;
                const x = xy[0] + Math.cos(a) * r;
                const y = xy[1] + Math.sin(a) * r * 0.7;
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0, x: Math.cos(a) * 80, y: Math.sin(a) * 60 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        transition={{ duration: 1.6, delay: 0.3 + (i % 8) * 0.15 }}
                    >
                        <circle cx={x} cy={y - 22} r={9} fill="#1e3a8a" />
                        <path
                            d={`M ${x - 11} ${y + 10} L ${x} ${y - 12} L ${x + 11} ${y + 10} Z`}
                            fill="#1e3a8a"
                        />
                    </motion.g>
                );
            })}
            <Etikett xy={xy} tekst="pilegrimer" dx={190} dy={-120} anker="start" farge="#1e3a8a" />
        </g>
    );
}
