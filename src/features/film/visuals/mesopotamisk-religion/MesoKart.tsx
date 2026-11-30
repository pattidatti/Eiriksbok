import { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kile, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Kartet over Mesopotamia: Eufrat og Tigris, dagens Irak og byene Ur, Babylon og Ninive.
 * - `elvene`: elvene tegnes opp, byene kommer, og en tidsstripe med sumererne og
 *   babylonerne og assyrerne.
 * - `ninive`: Gilgamesj-eposet på tolv tavler, biblioteket i Ninive og tavle elleve.
 *
 * Elvene er tegnet for hånd med noen få punkter (omtrentlig).
 */

type Modus = 'elvene' | 'ninive';
type LngLat = [number, number];

const HAV = '#bcd6ea';
const LAND = '#efe3c6';
const KANT = '#c2ad86';
const ELV = '#2f74b5';
const IRAK_ID = '368';

const UTSNITT: Utsnitt = [
    [33, 28.5],
    [55, 39],
];

const EUFRAT: LngLat[] = [
    [38.8, 38.8],
    [38.3, 37.7],
    [38.1, 36.9],
    [38.5, 36.0],
    [39.0, 35.9],
    [40.1, 35.3],
    [40.9, 34.5],
    [41.4, 34.4],
    [42.4, 34.1],
    [43.3, 33.4],
    [44.1, 32.8],
    [44.4, 32.5],
    [45.0, 32.0],
    [45.6, 31.4],
    [46.3, 31.0],
    [47.0, 30.95],
    [47.4, 31.0],
];
const TIGRIS: LngLat[] = [
    [40.2, 38.4],
    [41.2, 37.7],
    [42.4, 37.2],
    [43.1, 36.4],
    [43.3, 35.6],
    [43.6, 34.9],
    [44.2, 34.0],
    [44.4, 33.3],
    [45.0, 32.9],
    [45.8, 32.5],
    [46.4, 31.9],
    [47.2, 31.3],
    [47.4, 31.0],
    [47.9, 30.5],
    [48.5, 29.95],
];

const BYER: { navn: string; ll: LngLat; dx: number; dy: number; anker: 'start' | 'end' }[] = [
    { navn: 'Ninive', ll: [43.15, 36.36], dx: -28, dy: 12, anker: 'end' },
    { navn: 'Babylon', ll: [44.42, 32.54], dx: -28, dy: 12, anker: 'end' },
    { navn: 'Ur', ll: [46.1, 30.96], dx: -28, dy: 30, anker: 'end' },
];

const OVERSKRIFT: Record<Modus, string[]> = {
    elvene: [
        'Mesopotamia: landet mellom to elver',
        'Eufrat og Tigris, i dagens Irak',
        'Her kom de første byene og skriften',
        'Først sumererne, fra ca. 2900 før vår tid',
        'Så babylonerne og assyrerne',
    ],
    ninive: [
        'Gilgamesj-eposet: et langt dikt',
        'Fyldigste versjon: ca. 3000 linjer, tolv tavler',
        'Funnet i Ninive, i kong Assurbanipals bibliotek',
        'Tavle elleve: flommen',
    ],
};

function idFor(g: unknown) {
    return String((g as { id?: string | number }).id ?? '').padStart(3, '0');
}

export function MesoKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'elvene';
    const { geographies } = useFilmVerden(UTSNITT);
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [20, 110],
                    [B - 20, H - 10],
                ],
                rammePunkter(UTSNITT[0], UTSNITT[1]) as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = useCallback((ll: LngLat) => projeksjon(ll) as [number, number], [projeksjon]);
    const linje = (pts: LngLat[]) =>
        pts
            .map((ll, i) => `${i ? 'L' : 'M'} ${p(ll)[0].toFixed(1)} ${p(ll)[1].toFixed(1)}`)
            .join(' ');

    const elverSynlig = modus === 'ninive' || beat >= 1;
    const elvNavn = modus === 'elvene' ? beat >= 1 : beat >= 2;
    const byerSynlig = modus === 'elvene' ? beat >= 2 : beat >= 2;
    const irak = modus === 'elvene' && beat === 1;
    const ninive = p([43.15, 36.36]);
    const tekster = OVERSKRIFT[modus];
    const kartDempet = modus === 'ninive' && beat <= 1;

    return (
        <Flate bakgrunn={HAV}>
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                <defs>
                    <filter id="meso-sky" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation={40} />
                    </filter>
                </defs>
                <motion.g
                    initial={false}
                    animate={{ opacity: kartDempet ? 0.35 : 1 }}
                    transition={{ duration: 0.8 }}
                >
                    {geographies.map((g, i) => (
                        <motion.path
                            key={i}
                            d={sti(g as never) ?? ''}
                            initial={false}
                            animate={{ fill: irak && idFor(g) === IRAK_ID ? '#f6d995' : LAND }}
                            transition={{ duration: 0.9 }}
                            stroke={KANT}
                            strokeWidth={1.5}
                        />
                    ))}
                    {/* Det grønne beltet langs elvene: uskarpt, ingen skarp grense */}
                    <Vis synlig={modus === 'elvene' && beat === 0}>
                        <path
                            d={linje(EUFRAT)}
                            stroke="#65a30d"
                            strokeWidth={90}
                            fill="none"
                            opacity={0.35}
                            filter="url(#meso-sky)"
                        />
                        <path
                            d={linje(TIGRIS)}
                            stroke="#65a30d"
                            strokeWidth={90}
                            fill="none"
                            opacity={0.35}
                            filter="url(#meso-sky)"
                        />
                    </Vis>
                    {elverSynlig && (
                        <>
                            {[EUFRAT, TIGRIS].map((elv, i) => (
                                <motion.path
                                    key={i}
                                    d={linje(elv)}
                                    fill="none"
                                    stroke={ELV}
                                    strokeWidth={9}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    initial={{ pathLength: modus === 'elvene' ? 0 : 1 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 1.8, delay: i * 0.4 }}
                                />
                            ))}
                        </>
                    )}
                    <Tekst
                        x={p([39.3, 35.2])[0]}
                        y={p([39.3, 35.2])[1]}
                        storrelse={40}
                        farge={ELV}
                        synlig={elvNavn}
                    >
                        Eufrat
                    </Tekst>
                    <Tekst
                        x={p([45.6, 34.6])[0]}
                        y={p([45.6, 34.6])[1]}
                        storrelse={40}
                        farge={ELV}
                        synlig={elvNavn}
                    >
                        Tigris
                    </Tekst>
                    <Tekst
                        x={p([42.6, 31.4])[0]}
                        y={p([42.6, 31.4])[1]}
                        storrelse={44}
                        farge="#92400e"
                        synlig={irak}
                    >
                        Dagens Irak
                    </Tekst>
                    {BYER.map((by) => {
                        const q = p(by.ll);
                        const visBy = byerSynlig && (modus === 'elvene' || by.navn === 'Ninive');
                        return (
                            <Vis key={by.navn} synlig={visBy}>
                                <circle
                                    cx={q[0]}
                                    cy={q[1]}
                                    r={15}
                                    fill={FARGE.blekk}
                                    stroke="#fff"
                                    strokeWidth={5}
                                />
                                <Tekst
                                    x={q[0] + by.dx}
                                    y={q[1] + by.dy}
                                    storrelse={40}
                                    anker={by.anker}
                                >
                                    {by.navn}
                                </Tekst>
                            </Vis>
                        );
                    })}
                    {/* Biblioteket i Ninive: hyller med tavler */}
                    <Vis synlig={modus === 'ninive' && beat >= 2}>
                        <rect
                            x={ninive[0] + 40}
                            y={ninive[1] - 70}
                            width={170}
                            height={120}
                            rx={12}
                            fill="#fff"
                            stroke={FARGE.leireMork}
                            strokeWidth={5}
                        />
                        {[0, 1, 2].map((r) =>
                            [0, 1, 2, 3, 4].map((k) => (
                                <rect
                                    key={`${r}-${k}`}
                                    x={ninive[0] + 58 + k * 29}
                                    y={ninive[1] - 56 + r * 36}
                                    width={22}
                                    height={28}
                                    rx={4}
                                    fill={FARGE.leire}
                                />
                            ))
                        )}
                    </Vis>
                </motion.g>

                {/* Kileskrift ved byene: skriften ble funnet opp her */}
                <Vis synlig={modus === 'elvene' && beat === 2}>
                    <rect
                        x={1080}
                        y={560}
                        width={260}
                        height={150}
                        rx={24}
                        fill={FARGE.leire}
                        stroke={FARGE.leireMork}
                        strokeWidth={5}
                    />
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                        <Kile
                            key={i}
                            x={1120 + (i % 4) * 60}
                            y={605 + Math.floor(i / 4) * 55}
                            s={1.6}
                            vinkel={i % 3 === 0 ? 90 : 0}
                        />
                    ))}
                </Vis>

                {/* Tidsstripe: sumererne, så babylonerne og assyrerne */}
                <Vis synlig={modus === 'elvene' && beat >= 3}>
                    <rect
                        x={60}
                        y={760}
                        width={1480}
                        height={120}
                        rx={24}
                        fill="#ffffff"
                        opacity={0.95}
                    />
                    <defs>
                        <linearGradient id="meso-overgang" x1="0" x2="1">
                            <stop offset="0" stopColor="#d97706" />
                            <stop offset="0.42" stopColor="#d97706" />
                            <stop offset="0.58" stopColor={FARGE.blaa} />
                            <stop offset="1" stopColor={FARGE.blaa} />
                        </linearGradient>
                    </defs>
                    <motion.rect
                        x={100}
                        y={830}
                        height={26}
                        rx={13}
                        fill={beat >= 4 ? 'url(#meso-overgang)' : '#d97706'}
                        initial={{ width: 0 }}
                        animate={{ width: beat >= 4 ? 1400 : 600 }}
                        transition={{ duration: 1.4 }}
                    />
                    <text x={100} y={810} fontSize={32} fontWeight={900} fill="#b45309">
                        Sumererne, fra ca. 2900 før vår tid
                    </text>
                    <Tekst
                        x={1500}
                        y={810}
                        storrelse={32}
                        anker="end"
                        farge={FARGE.blaa}
                        synlig={beat >= 4}
                    >
                        Babylonere og assyrere
                    </Tekst>
                </Vis>

                {/* Tolv tavler, tavle elleve lyser */}
                <Vis synlig={modus === 'ninive' && beat >= 1}>
                    <rect
                        x={70}
                        y={680}
                        width={1460}
                        height={200}
                        rx={24}
                        fill="#ffffff"
                        opacity={0.95}
                    />
                    {Array.from({ length: 12 }, (_, i) => {
                        const x = 110 + i * 118;
                        const elleve = i === 10 && beat >= 3;
                        return (
                            <motion.g
                                key={i}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: beat >= 3 && !elleve ? 0.35 : 1 }}
                                transition={{ delay: beat === 1 ? i * 0.18 : 0, duration: 0.5 }}
                            >
                                <rect
                                    x={x}
                                    y={700}
                                    width={92}
                                    height={120}
                                    rx={12}
                                    fill={FARGE.leire}
                                    stroke={elleve ? '#dc2626' : FARGE.leireMork}
                                    strokeWidth={elleve ? 9 : 4}
                                />
                                {[0, 1, 2, 3].map((k) => (
                                    <rect
                                        key={k}
                                        x={x + 14}
                                        y={716 + k * 18}
                                        width={64}
                                        height={6}
                                        rx={3}
                                        fill={FARGE.leireMork}
                                        opacity={0.7}
                                    />
                                ))}
                                <text
                                    x={x + 46}
                                    y={862}
                                    textAnchor="middle"
                                    fontSize={30}
                                    fontWeight={900}
                                    fill={elleve ? '#dc2626' : FARGE.blekk}
                                >
                                    {i + 1}
                                </text>
                            </motion.g>
                        );
                    })}
                </Vis>
            </svg>
            {modus === 'ninive' && (
                <Kort
                    synlig={beat === 0}
                    venstre={300}
                    topp={200}
                    bredde={400}
                    farge={FARGE.leireMork}
                    storrelse={26}
                >
                    Et epos: et langt dikt som forteller en sammenhengende historie
                </Kort>
            )}
            {modus === 'ninive' && (
                <Kort synlig={beat >= 3} venstre={620} topp={300} bredde={330} farge="#dc2626">
                    Denne tavla leste George Smith i 1872
                </Kort>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
