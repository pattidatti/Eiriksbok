import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Kort, Kryss, Krone, Tekst } from './figurer';

/**
 * Kart over Agder, Telemark og Danmark. «korn»: kornmonopolet, bare korn fra Danmark til
 * Sør-Norge og Østlandet. «kobenhavn»: de to reisene til kronprinsen sommeren 1786.
 * «spredning»: opprøret sprer seg fra Agder til Telemark, og København setter ned en
 * kommisjon. «befri»: arrestasjonen i Lillesand og bøndene som ville befri ham.
 */

const B = 1600;
const H = 900;
type LngLat = [number, number];
type Modus = 'korn' | 'kobenhavn' | 'spredning' | 'befri';

const LILLESAND: LngLat = [8.38, 58.25];
const KOBENHAVN: LngLat = [12.57, 55.68];
const NEDENES: LngLat = [8.62, 58.52];
const RABYGGE: LngLat = [7.55, 59.05];
const TELEMARK: LngLat = [8.6, 59.55];
const AGDER: LngLat = [7.9, 58.6];

/** Kornet fra Danmark: over Skagerrak til kysten. */
const KORNRUTE: LngLat[] = [
    [10.3, 57.1],
    [10.0, 57.9],
    [9.6, 58.55],
];
/** Lillesand til København: langs kysten, over Skagerrak og ned Kattegat. */
const REISE_A: LngLat[] = [
    LILLESAND,
    [8.8, 57.95],
    [10.5, 57.95],
    [11.2, 57.3],
    [12.0, 56.7],
    [12.55, 56.15],
    [12.6, 55.72],
];
const REISE_B: LngLat[] = [
    LILLESAND,
    [9.0, 58.1],
    [10.6, 58.1],
    [11.45, 57.45],
    [12.25, 56.8],
    [12.7, 56.15],
    [12.65, 55.74],
];

interface Utsnitt {
    sv: LngLat;
    no: LngLat;
}
const KORN: Utsnitt = { sv: [3.5, 54.2], no: [17.5, 62.0] };
const REISE: Utsnitt = { sv: [5.4, 54.8], no: [15.2, 60.4] };
const NAER: Utsnitt = { sv: [6.1, 57.75], no: [11.1, 60.1] };

function utsnittFor(modus: Modus, beat: number): Utsnitt {
    if (modus === 'korn') return KORN;
    if (modus === 'kobenhavn') return REISE;
    if (modus === 'spredning') return beat === 0 ? NAER : REISE;
    return NAER;
}

interface Vindu {
    x: number;
    y: number;
    w: number;
}

const OVERSKRIFTER: Record<Modus, string[]> = {
    korn: [
        'Det tredje problemet: kornet',
        'Fra 1735: bare korn fra Danmark',
        'Kornmonopolet',
        'Ingen grense for prisen',
        'Når avlingene slo feil',
    ],
    kobenhavn: [
        'Kongen er syk: kronprinsen styrer',
        'Sommeren 1786: to reiser',
        'Møter med kronprinsen',
        'Kronprinsen vil ha bevis',
        'Lofthus reiser hjem',
    ],
    spredning: [
        'Fra Agder til Telemark',
        'København blir redde',
        'Desember 1786',
        'Det så ut som en seier',
    ],
    befri: [
        'Kommisjonen: Lofthus må fjernes',
        'Arrestert med list',
        'Bønder vil befri ham',
        'Soldatene slo opprøret ned',
    ],
};

export function LofthusKart({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'korn';
    const { geographies } = useFilmVerden([
        [2, 53],
        [18, 63],
    ]);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                {
                    type: 'MultiPoint',
                    coordinates: [
                        [2, 53],
                        [18, 63],
                    ],
                } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    const vinduFor = (u: Utsnitt): Vindu => {
        const a = p(u.sv);
        const b = p(u.no);
        const w = Math.max(Math.abs(b[0] - a[0]), (Math.abs(b[1] - a[1]) * B) / H);
        return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, w };
    };
    const utsnittNaa = utsnittFor(modus, beat);
    const mål = vinduFor(utsnittNaa);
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
    const skjermXY = (ll: LngLat): [number, number] => {
        const [x, y] = p(ll);
        return [B / 2 + (x - vindu.x) * kk, H / 2 + (y - vindu.y) * kk];
    };
    const skjerm = (ll: LngLat) => {
        const [x, y] = skjermXY(ll);
        return `translate(${x} ${y})`;
    };
    const linje = (pts: LngLat[]) => `M ${pts.map((ll) => skjermXY(ll).join(' ')).join(' L ')}`;

    const norge = useMemo(() => geographies.find((g) => String(g.id) === '578'), [geographies]);
    const norgeSti = norge ? (sti(norge as never) ?? '') : '';
    const blob = (ll: LngLat, rx: number, ry: number) => {
        const [x, y] = p(ll);
        return { cx: x, cy: y, rx, ry };
    };

    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    const naer = utsnittNaa === NAER;

    // Områdene som lyser i denne beaten.
    const agder = modus === 'spredning' || (modus === 'befri' && beat <= 1);
    const telemark = modus === 'spredning';
    const sorNorge = modus === 'korn' && beat >= 1;

    return (
        <div className="absolute inset-0 bg-[#cfe3f1] overflow-hidden">
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <filter id="lofthus-uskarp" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation={10} />
                    </filter>
                    <clipPath id="lofthus-norge">
                        <path d={norgeSti} />
                    </clipPath>
                </defs>
                <g transform={kartTransform}>
                    <Land
                        geographies={geographies}
                        sti={sti}
                        danmarkGull={modus === 'korn' && beat === 2}
                    />
                    <g clipPath="url(#lofthus-norge)">
                        {sorNorge && (
                            <motion.ellipse
                                {...blob([9.6, 59.6], 150, 120)}
                                fill={beat === 4 ? '#b45309' : '#f59e0b'}
                                fillOpacity={0.55}
                                filter="url(#lofthus-uskarp)"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                            />
                        )}
                        {agder && (
                            <motion.ellipse
                                {...blob(AGDER, 52, 40)}
                                fill={modus === 'befri' ? '#a8a29e' : '#dc2626'}
                                fillOpacity={0.5}
                                filter="url(#lofthus-uskarp)"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                            />
                        )}
                        {telemark && (
                            <motion.ellipse
                                {...blob(TELEMARK, 48, 40)}
                                fill="#dc2626"
                                fillOpacity={0.5}
                                filter="url(#lofthus-uskarp)"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: playing && beat === 0 ? 2 : 0, duration: 1 }}
                            />
                        )}
                    </g>
                </g>

                {/* Landnavn */}
                {modus === 'korn' && (
                    <>
                        <g transform={skjerm([14.2, 60.6])}>
                            <Tekst x={0} y={0} farge="#44403c">
                                SVERIGE
                            </Tekst>
                        </g>
                        <g transform={skjerm([9.0, 56.2])}>
                            <Tekst x={0} y={0} farge={beat === 2 ? '#a16207' : '#44403c'}>
                                DANMARK
                            </Tekst>
                        </g>
                    </>
                )}

                {/* Korn */}
                {modus === 'korn' &&
                    (
                        [
                            [9.3, 55.8],
                            [10.4, 55.3],
                            [11.9, 55.5],
                        ] as LngLat[]
                    ).map((ll, i) => (
                        <g key={`dk${i}`} transform={skjerm(ll)}>
                            <Aks farge="#ca8a04" />
                        </g>
                    ))}
                {modus === 'korn' &&
                    beat >= 1 &&
                    (
                        [
                            [9.0, 59.1],
                            [10.4, 59.9],
                            [11.2, 60.6],
                        ] as LngLat[]
                    ).map((ll, i) => (
                        <g key={`no${i}`} transform={skjerm(ll)}>
                            <Aks farge={beat === 4 ? '#78350f' : '#ca8a04'} visnet={beat === 4} />
                        </g>
                    ))}
                {modus === 'korn' && beat >= 1 && (
                    <>
                        <Pil
                            d={linje(KORNRUTE)}
                            farge="#0d9488"
                            til={skjermXY(KORNRUTE[2])}
                            fra={skjermXY(KORNRUTE[1])}
                            playing={playing}
                        />
                        <Pil
                            d={linje([
                                [3.9, 57.9],
                                [5.4, 58.0],
                            ])}
                            farge="#94a3b8"
                            til={skjermXY([5.4, 58.0])}
                            fra={skjermXY([3.9, 57.9])}
                            playing={playing}
                        />
                        <Pil
                            d={linje([
                                [17.2, 55.2],
                                [15.8, 55.5],
                            ])}
                            farge="#94a3b8"
                            til={skjermXY([15.8, 55.5])}
                            fra={skjermXY([17.2, 55.2])}
                            playing={playing}
                        />
                        <Kryss x={skjermXY([5.75, 58.0])[0]} y={skjermXY([5.75, 58.0])[1]} r={28} />
                        <Kryss
                            x={skjermXY([15.45, 55.55])[0]}
                            y={skjermXY([15.45, 55.55])[1]}
                            r={28}
                        />
                        {beat <= 2 && (
                            <>
                                {beat === 1 && (
                                    <Kort
                                        x={skjermXY([4.6, 56.7])[0]}
                                        y={skjermXY([4.6, 56.7])[1]}
                                        linjer={['Andre land:', 'forbudt']}
                                        kant="#dc2626"
                                        str={38}
                                    />
                                )}
                                <g transform={skjerm([11.4, 58.0])}>
                                    <Tekst x={0} y={0} str={32} farge="#0f766e" anker="start">
                                        bare fra Danmark
                                    </Tekst>
                                </g>
                                {beat === 1 && (
                                    <g transform={skjerm([9.7, 59.35])}>
                                        <Tekst x={0} y={0} str={30} farge="#92400e">
                                            Sør-Norge og Østlandet
                                        </Tekst>
                                    </g>
                                )}
                            </>
                        )}
                    </>
                )}
                {modus === 'korn' && beat === 2 && (
                    <Kort
                        x={skjermXY([16.4, 59.6])[0]}
                        y={skjermXY([16.4, 59.6])[1]}
                        linjer={['Skulle sikre danske', 'godseiere høye priser']}
                        kant="#a16207"
                        str={36}
                    />
                )}
                {modus === 'korn' && beat === 3 && <Prisstolpe playing={playing} />}
                {modus === 'korn' && beat === 4 && (
                    <Kort
                        x={300}
                        y={560}
                        linjer={['Dårlig avling:', 'bøndene og', 'arbeidsfolkene', 'merket det']}
                        kant="#78350f"
                        str={38}
                    />
                )}

                {/* Reisene til København */}
                {modus === 'kobenhavn' && beat >= 1 && (
                    <>
                        <motion.path
                            d={linje(REISE_A)}
                            fill="none"
                            stroke="#1e3a8a"
                            strokeWidth={7}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: beat === 1 ? 0 : 1 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: playing ? 2.2 : 0 }}
                        />
                        <motion.path
                            d={linje(REISE_B)}
                            fill="none"
                            stroke="#7c3aed"
                            strokeWidth={7}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: beat === 1 ? 0 : 1 }}
                            animate={{ pathLength: 1 }}
                            transition={{
                                duration: playing ? 2.2 : 0,
                                delay: playing && beat === 1 ? 1.6 : 0,
                            }}
                        />
                    </>
                )}
                {modus === 'kobenhavn' && beat === 2 && (
                    <>
                        <g transform={skjerm([10.0, 57.55])}>
                            <Tekst x={0} y={0} str={36} farge="#1e3a8a">
                                juni
                            </Tekst>
                        </g>
                        <g transform={skjerm([10.3, 58.45])}>
                            <Tekst x={0} y={0} str={36} farge="#7c3aed">
                                juli
                            </Tekst>
                        </g>
                    </>
                )}
                {modus === 'kobenhavn' && beat === 3 && (
                    <Kort
                        x={skjermXY([15.6, 58.4])[0]}
                        y={skjermXY([15.6, 58.4])[1]}
                        linjer={[
                            'Kronprinsen vil ha bevis:',
                            'mange bønder,',
                            'eller bare Lofthus?',
                        ]}
                        kant="#1e3a8a"
                        str={38}
                    />
                )}
                {modus === 'kobenhavn' && beat === 4 && (
                    <>
                        <Pil
                            d={linje([...REISE_A].reverse().slice(0, -1))}
                            farge="#dc2626"
                            til={skjermXY(REISE_A[1])}
                            fra={skjermXY(REISE_A[2])}
                            playing={playing}
                        />
                        <Kort
                            x={skjermXY([7.2, 56.9])[0]}
                            y={skjermXY([7.2, 56.9])[1]}
                            linjer={['Lofthus tolker det:', 'samle støtte']}
                            kant="#dc2626"
                            str={38}
                        />
                    </>
                )}

                {/* København */}
                {(modus === 'kobenhavn' || (modus === 'spredning' && beat >= 1)) && (
                    <g transform={skjerm(KOBENHAVN)}>
                        {modus === 'spredning' && beat === 1 && (
                            <circle r={40} fill="none" stroke="#dc2626" strokeWidth={6}>
                                <animate
                                    attributeName="r"
                                    values="24;58;24"
                                    dur="1.6s"
                                    repeatCount="indefinite"
                                />
                            </circle>
                        )}
                        <circle r={14} fill="#1e3a8a" stroke="#fff" strokeWidth={4} />
                        {modus === 'kobenhavn' && beat === 0 && <Krone x={0} y={-30} s={0.7} />}
                        <Tekst x={24} y={48} anker="start">
                            København
                        </Tekst>
                    </g>
                )}
                {modus === 'kobenhavn' && beat === 0 && (
                    <Kort
                        x={skjermXY([14.4, 57.6])[0]}
                        y={skjermXY([14.4, 57.6])[1]}
                        linjer={['Kong Christian 7.: syk', 'Kronprins Frederik', 'har makta']}
                        kant="#1e3a8a"
                        str={38}
                    />
                )}
                {modus === 'spredning' && beat === 2 && (
                    <Kort
                        x={skjermXY([14.6, 57.6])[0]}
                        y={skjermXY([14.6, 57.6])[1]}
                        linjer={['Lofthuskommisjonen', 'skal granske klagene']}
                        kant="#1e3a8a"
                        str={38}
                    />
                )}
                {modus === 'spredning' && beat === 3 && (
                    <Kort
                        x={skjermXY([8.2, 56.9])[0]}
                        y={skjermXY([8.2, 56.9])[1]}
                        linjer={['Ordren om å arrestere', 'Lofthus: trukket tilbake']}
                        kant="#0d9488"
                        str={38}
                    />
                )}

                {/* Agder og Telemark */}
                {modus === 'spredning' && beat === 0 && (
                    <>
                        <g transform={skjerm([7.35, 58.4])}>
                            <Tekst x={0} y={0} str={40} farge="#991b1b">
                                Agder
                            </Tekst>
                        </g>
                        <motion.g
                            transform={skjerm([9.45, 59.55])}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: playing ? 2 : 0 }}
                        >
                            <Tekst x={0} y={0} str={40} farge="#991b1b" anker="start">
                                Telemark
                            </Tekst>
                        </motion.g>
                    </>
                )}

                {/* Lillesand */}
                {(modus === 'kobenhavn' ||
                    modus === 'befri' ||
                    (modus === 'spredning' && beat === 0)) && (
                    <g transform={skjerm(LILLESAND)}>
                        <circle r={12} fill="#0f172a" stroke="#fff" strokeWidth={4} />
                        <Tekst x={-20} y={46} anker="end" str={34}>
                            Lillesand
                        </Tekst>
                    </g>
                )}
                {modus === 'befri' && beat === 0 && (
                    <Kort
                        x={skjermXY([7.3, 59.5])[0]}
                        y={skjermXY([7.3, 59.5])[1]}
                        linjer={['Kommisjonen:', 'Lofthus er en', 'opprørsmaker']}
                        kant="#b91c1c"
                        str={38}
                    />
                )}
                {modus === 'befri' && beat === 1 && (
                    <Kort
                        x={skjermXY([7.3, 59.5])[0]}
                        y={skjermXY([7.3, 59.5])[1]}
                        linjer={['Mars 1787:', 'arrestert i Lillesand']}
                        kant="#334155"
                        str={38}
                    />
                )}
                {modus === 'befri' &&
                    beat >= 2 &&
                    (
                        [
                            [NEDENES, 'Nedenes', 'start'],
                            [RABYGGE, 'Råbyggelaget', 'end'],
                            [TELEMARK, 'Telemark', 'start'],
                        ] as [LngLat, string, 'start' | 'end'][]
                    ).map(([ll, navn, anker], i) => (
                        <motion.g
                            key={navn}
                            transform={skjerm(ll)}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: playing && beat === 2 ? i * 0.6 : 0 }}
                        >
                            <circle
                                r={20}
                                fill={beat === 3 ? '#94a3b8' : '#dc2626'}
                                stroke="#fff"
                                strokeWidth={5}
                            />
                            <Tekst
                                x={anker === 'start' ? 30 : -30}
                                y={12}
                                anker={anker}
                                str={38}
                                farge={beat === 3 ? '#64748b' : '#991b1b'}
                            >
                                {navn}
                            </Tekst>
                        </motion.g>
                    ))}
            </svg>
            <AnimatePresence mode="wait">
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none"
                >
                    <div className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl whitespace-nowrap">
                        {overskrift}
                    </div>
                </motion.div>
            </AnimatePresence>
            <Oversiktskart
                utsnitt={[utsnittNaa.sv, utsnittNaa.no]}
                omrade={[
                    [-2, 53],
                    [24, 66],
                ]}
                plassering="nede-hoyre"
                synlig={naer}
                etikett="Norden"
            />
        </div>
    );
}

const Land = memo(function Land({
    geographies,
    sti,
    danmarkGull,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    danmarkGull: boolean;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String(g.id);
                const fyll =
                    id === '578'
                        ? '#f3ead6'
                        : id === '208'
                          ? danmarkGull
                              ? '#fcd34d'
                              : '#ead9b8'
                          : '#e4dfd0';
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={fyll}
                        stroke="#a8a08a"
                        strokeWidth={1.2}
                        vectorEffect="non-scaling-stroke"
                    />
                );
            })}
        </>
    );
});

/** Et kornaks. Visnet: brunt og bøyd. */
function Aks({ farge, visnet = false }: { farge: string; visnet?: boolean }) {
    return (
        <g transform={visnet ? 'rotate(35)' : undefined}>
            <line x1={0} y1={18} x2={0} y2={-26} stroke={farge} strokeWidth={4} />
            {[-18, -6, 6].map((y) => (
                <g key={y}>
                    <ellipse
                        cx={-7}
                        cy={y}
                        rx={5}
                        ry={9}
                        fill={farge}
                        transform={`rotate(-25 ${-7} ${y})`}
                    />
                    <ellipse
                        cx={7}
                        cy={y}
                        rx={5}
                        ry={9}
                        fill={farge}
                        transform={`rotate(25 ${7} ${y})`}
                    />
                </g>
            ))}
            <ellipse cx={0} cy={-28} rx={5} ry={9} fill={farge} />
        </g>
    );
}

function Pil({
    d,
    farge,
    fra,
    til,
    playing,
}: {
    d: string;
    farge: string;
    fra: [number, number];
    til: [number, number];
    playing: boolean;
}) {
    const vinkel = (Math.atan2(til[1] - fra[1], til[0] - fra[0]) * 180) / Math.PI;
    return (
        <g>
            <motion.path
                d={d}
                fill="none"
                stroke={farge}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: playing ? 1.6 : 0 }}
            />
            <polygon
                points="-6,-16 24,0 -6,16"
                fill={farge}
                transform={`translate(${til[0]} ${til[1]}) rotate(${vinkel})`}
            />
        </g>
    );
}

/** Kornprisen: en stolpe som vokser ut av rammen. Ingen tall, bare at taket mangler. */
function Prisstolpe({ playing }: { playing: boolean }) {
    return (
        <g transform="translate(230 0)">
            <rect
                x={-90}
                y={250}
                width={180}
                height={560}
                rx={16}
                fill="#ffffff"
                fillOpacity={0.9}
                stroke="#92400e"
                strokeWidth={4}
            />
            <motion.rect
                x={-40}
                width={80}
                fill="#b45309"
                initial={{ y: 760, height: 0 }}
                animate={{ y: 300, height: 460 }}
                transition={{ duration: playing ? 3 : 0, ease: 'easeIn' }}
            />
            <polygon points="-34,300 34,300 0,262" fill="#b45309" />
            <text x={0} y={790} textAnchor="middle" fontSize={32} fontWeight={800} fill="#0f172a">
                Kornpris
            </text>
            <Tekst x={130} y={290} anker="start" str={34} farge="#92400e">
                ingen grense
            </Tekst>
        </g>
    );
}
