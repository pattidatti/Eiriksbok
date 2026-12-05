import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Kort, Tittel } from './felles2d';

/**
 * Kart til filmen om Sannhets- og forsoningskommisjonen.
 *
 * «verden»: sannhetskommisjoner er vanlige i mange land (Colombia og Liberia er eksemplene i
 * artikkelen), men sjeldne i Norge.
 * «nord»: hvor samisk ble snakket før og nå. Artikkelen gir ingen grenser, bare «langs kysten
 * i nord» og «indre Finnmark», så områdene er uskarpe skyer og merket omtrentlig.
 */

type Modus = 'verden' | 'nord';
type LngLat = [number, number];

const HAV = '#cfe3ef';
const KANT = '#b9ad92';
const NORGE = '578';
const COLOMBIA = '170';
const LIBERIA = '430';
const ROD = '#b91c1c';
const ORANSJE = '#c2410c';
const BLA = '#1d4ed8';
const GRAA = '#475569';

const NORD: Utsnitt = [
    [12, 66.4],
    [31.6, 71.3],
];

export function ForsoningKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'verden';
    return modus === 'verden' ? <Verden beat={beat} /> : <Nord beat={beat} />;
}

/* -------------------------------- Verden -------------------------------- */

const VERDEN_TITLER = [
    'Kommisjon: granske og skrive rapport',
    'Sannhetskommisjon: hva skjedde?',
    'Vanlige i mange land',
    'I Norge: sjeldne',
];

function Verden({ beat }: { beat: number }) {
    const { geographies } = useFilmVerden();
    const sti = useMemo(() => {
        const proj = geoNaturalEarth1().fitExtent(
            [
                [30, 150],
                [1570, 890],
            ],
            { type: 'Sphere' } as never
        );
        return { sti: geoPath(proj), proj };
    }, []);
    const p = (ll: LngLat) => sti.proj(ll) as [number, number];
    const fargeFor = (id: string) => {
        if (beat === 2 && (id === COLOMBIA || id === LIBERIA)) return ORANSJE;
        if (beat >= 3 && id === NORGE) return ROD;
        return '#e9e2d0';
    };
    const tittel = VERDEN_TITLER[Math.min(beat, VERDEN_TITLER.length - 1)];
    const [cx, cy] = p([-74, 4]);
    const [lx, ly] = p([-9.4, 6.4]);
    const [nx, ny] = p([10, 62]);

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <VerdenLand geographies={geographies} sti={sti.sti} farge={fargeFor} />
                <AnimatePresence>
                    {beat === 0 && (
                        <motion.g
                            key="k0"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Kort
                                x={60}
                                y={620}
                                linjer={[
                                    'En gruppe som gransker',
                                    'en sak grundig og',
                                    'skriver en rapport',
                                ]}
                                farge={GRAA}
                                fs={38}
                            />
                        </motion.g>
                    )}
                    {beat === 1 && (
                        <motion.g
                            key="k1"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Kort
                                x={60}
                                y={560}
                                linjer={[
                                    'Finner ut hva som skjedde da',
                                    'en stat eller en gruppe',
                                    'gjorde urett mot mennesker',
                                    'Mål: alle kan enes om',
                                    'hva som faktisk skjedde',
                                ]}
                                farge={BLA}
                                fs={36}
                            />
                        </motion.g>
                    )}
                </AnimatePresence>
                {beat === 2 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        <Merke
                            x={cx}
                            y={cy}
                            tekst="Colombia"
                            farge={ORANSJE}
                            dx={-30}
                            dy={10}
                            anker="end"
                        />
                        <Merke
                            x={lx}
                            y={ly}
                            tekst="Liberia"
                            farge={ORANSJE}
                            dx={-30}
                            dy={10}
                            anker="end"
                        />
                        <Kort
                            x={60}
                            y={680}
                            linjer={['Etter borgerkrigene i', 'Colombia og Liberia']}
                            farge={ORANSJE}
                            fs={36}
                        />
                    </motion.g>
                )}
                {beat >= 3 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        <Merke
                            x={nx}
                            y={ny}
                            tekst="Norge, juni 2018"
                            farge={ROD}
                            dx={-34}
                            dy={-6}
                            anker="end"
                        />
                        <Kort
                            x={60}
                            y={680}
                            linjer={['I Norge er de sjeldne.', 'Derfor et stort skritt']}
                            farge={ROD}
                            fs={36}
                        />
                    </motion.g>
                )}
                <Tittel tekst={tittel} />
            </svg>
        </div>
    );
}

const VerdenLand = memo(function VerdenLand({
    geographies,
    sti,
    farge,
}: {
    geographies: unknown[];
    sti: GeoPath;
    farge: (id: string) => string;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String((g as { id?: unknown }).id ?? '');
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={farge(id)}
                        stroke={KANT}
                        strokeWidth={0.8}
                        style={{ transition: 'fill 0.6s' }}
                    />
                );
            })}
        </>
    );
});

function Merke({
    x,
    y,
    tekst,
    farge,
    dx,
    dy,
    anker,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    dx: number;
    dy: number;
    anker: 'start' | 'middle' | 'end';
}) {
    return (
        <g>
            <circle cx={x} cy={y} r={13} fill={farge} stroke="#ffffff" strokeWidth={4} />
            <text
                x={x + dx}
                y={y + dy}
                textAnchor={anker}
                fontSize={42}
                fontWeight={900}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={8}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </g>
    );
}

/* --------------------------------- Nord --------------------------------- */

/** Punkter langs kysten fra Nordland til Øst-Finnmark. Bare en skisse av «kysten i nord». */
const KYST: LngLat[] = [
    [14.6, 68.0],
    [16.2, 68.7],
    [17.8, 69.3],
    [19.2, 69.8],
    [20.8, 70.1],
    [22.6, 70.5],
    [24.4, 70.85],
    [26.2, 70.9],
    [27.9, 70.75],
    [29.4, 70.35],
    [30.4, 69.9],
];
const INDRE: LngLat[] = [
    [23.2, 69.05],
    [24.4, 69.25],
    [25.5, 69.45],
];

const NORD_TITLER = [
    'Før: samisk langs kysten i nord',
    'I dag: flertallets språk bare i indre Finnmark',
    'Mange samer kan ikke språket',
    'Kvensk: enda vanskeligere',
];

function Nord({ beat }: { beat: number }) {
    const { geographies } = useFilmVerden(NORD);
    const { sti, proj } = useMemo(() => {
        const pr = geoMercator().fitExtent(
            [
                [40, 150],
                [1560, 890],
            ],
            { type: 'MultiPoint', coordinates: NORD } as never
        );
        return { sti: geoPath(pr), proj: pr };
    }, []);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const norge = geographies.find((g) => String((g as { id?: unknown }).id ?? '') === NORGE);
    const tittel = NORD_TITLER[Math.min(beat, NORD_TITLER.length - 1)];
    const [ix, iy] = p([24.3, 69.25]);

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <filter id="forsoning-sky" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation={22} />
                    </filter>
                    {norge && (
                        <clipPath id="forsoning-norge">
                            <path d={sti(norge as never) ?? ''} />
                        </clipPath>
                    )}
                </defs>
                <NordLand geographies={geographies} sti={sti} />
                <g clipPath="url(#forsoning-norge)">
                    <motion.g
                        animate={{ opacity: beat === 0 ? 0.8 : 0 }}
                        transition={{ duration: 1 }}
                        filter="url(#forsoning-sky)"
                    >
                        {KYST.map((ll, i) => {
                            const [x, y] = p(ll);
                            return <circle key={i} cx={x} cy={y} r={70} fill={ROD} />;
                        })}
                    </motion.g>
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: beat >= 1 ? 0.85 : 0 }}
                        transition={{ duration: 1, delay: beat === 1 ? 0.6 : 0 }}
                        filter="url(#forsoning-sky)"
                    >
                        {INDRE.map((ll, i) => {
                            const [x, y] = p(ll);
                            return <circle key={i} cx={x} cy={y} r={78} fill={ROD} />;
                        })}
                    </motion.g>
                </g>
                {beat >= 1 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                    >
                        <text
                            x={ix}
                            y={iy + 10}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={900}
                            fill="#ffffff"
                            stroke={ROD}
                            strokeWidth={8}
                            paintOrder="stroke"
                        >
                            Indre Finnmark
                        </text>
                    </motion.g>
                )}
                <AnimatePresence mode="wait">
                    {beat === 0 && (
                        <motion.g
                            key="n0"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <Kort
                                x={60}
                                y={640}
                                linjer={['Før fornorskingen:', 'mange snakket samisk']}
                                farge={ROD}
                                fs={36}
                            />
                        </motion.g>
                    )}
                    {beat === 2 && (
                        <motion.g
                            key="n2"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <Kort
                                x={60}
                                y={640}
                                linjer={['Mange samer i dag:', 'kan ikke samisk']}
                                farge={GRAA}
                                fs={36}
                            />
                        </motion.g>
                    )}
                    {beat >= 3 && (
                        <motion.g
                            key="n3"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <Kort
                                x={60}
                                y={640}
                                linjer={['Kvensk: enda vanskeligere', 'å få språket tilbake']}
                                farge={BLA}
                                fs={36}
                            />
                        </motion.g>
                    )}
                </AnimatePresence>
                <text x={1560} y={880} textAnchor="end" fontSize={26} fontWeight={700} fill={GRAA}>
                    Områdene er omtrentlige
                </text>
                <Tittel tekst={tittel} />
            </svg>
        </div>
    );
}

const NordLand = memo(function NordLand({
    geographies,
    sti,
}: {
    geographies: unknown[];
    sti: GeoPath;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String((g as { id?: unknown }).id ?? '');
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={id === NORGE ? '#fbf3df' : '#e4ddcc'}
                        stroke={KANT}
                        strokeWidth={1.5}
                    />
                );
            })}
        </>
    );
});
