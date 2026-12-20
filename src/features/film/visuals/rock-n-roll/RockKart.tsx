import { memo, useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';
import { RockKort, RockOverskrift } from './RockOverskrift';

/**
 * Kartene i rock'n'roll-filmen.
 *
 * «nord»: svarte musikere flytter fra landsbygda i sørstatene til industribyer lenger nord,
 * musikken blir høyere, og de store bandene krymper til fire.
 * «country»: sanger og danser fra Storbritannia og Irland over havet, og instrumentene som
 * kom til i USA.
 * «norge»: filmen «Rock Around the Clock» kommer til Oslo (september 1956) og Kristiansand
 * (nyttårsaften 1956).
 */

type Modus = 'nord' | 'country' | 'norge';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const USA = '840';
const STORBRITANNIA = '826';
const IRLAND = '372';
const NORGE = '578';

const NORGE_UTSNITT: Utsnitt = [
    [2, 56.5],
    [16.5, 61.8],
];

const RAMME: Record<Modus, { punkter: LngLat[]; boks: [[number, number], [number, number]] }> = {
    nord: {
        punkter: [
            [-124, 25],
            [-67, 49.5],
        ],
        boks: [
            [120, 150],
            [1480, 860],
        ],
    },
    country: {
        punkter: [
            [-98, 24],
            [8, 60],
        ],
        boks: [
            [100, 150],
            [1500, 860],
        ],
    },
    norge: {
        punkter: [
            [4.3, 57.6],
            [14.6, 60.7],
        ],
        boks: [
            [40, 130],
            [1560, 880],
        ],
    },
};

/** Sørstatene, grovt tegnet. Vises som en uskarp sky klippet etter USA (ingen skarpe grenser). */
const SOR: LngLat[] = [
    [-95.5, 29.4],
    [-95, 36.6],
    [-90, 37],
    [-84, 36.8],
    [-77.5, 37.2],
    [-75.8, 35.4],
    [-80.6, 31.6],
    [-80.2, 25.3],
    [-82.8, 28.6],
    [-85.5, 29.8],
    [-89.5, 29.6],
];

/** Flytting nordover: fra landsbygda i sør til store industribyer lenger nord (navnløse). */
const FLYTTING: [LngLat, LngLat][] = [
    [
        [-90.5, 33],
        [-88, 41.4],
    ],
    [
        [-85, 33.2],
        [-83.2, 41.6],
    ],
    [
        [-80.5, 34.2],
        [-75.6, 40.2],
    ],
];

const OSLO: LngLat = [10.75, 59.91];
const KRISTIANSAND: LngLat = [7.99, 58.15];

const OVERSKRIFTER: Record<Modus, string[]> = {
    nord: ['Fra sørstatene mot nord', 'Høyere og hardere', 'Store band ble dyre', 'Et vanlig rockeband'],
    country: ['Kanal 2: country', 'Over havet', 'Nye instrumenter', 'Musikken mange hvite vokste opp med'],
    norge: ['1956: en film fra USA', 'Bråk i flere land', 'Oslo, september 1956', 'Torggata i Oslo', 'Kristiansand, nyttårsaften 1956'],
};

const Land = memo(function Land({
    geographies,
    sti,
    farge,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    farge: (id: string) => string | undefined;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const f = farge(String(g.id));
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={f ?? '#ece6d6'}
                        stroke={f ? '#78716c' : '#a8a08a'}
                        strokeWidth={f ? 2.5 : 1.5}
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
    dx = 0,
    dy = -26,
    anker = 'middle',
    farge = '#0f172a',
    storrelse = 40,
}: {
    x: number;
    y: number;
    tekst: string;
    dx?: number;
    dy?: number;
    anker?: 'start' | 'middle' | 'end';
    farge?: string;
    storrelse?: number;
}) {
    return (
        <text
            x={x + dx}
            y={y + dy}
            textAnchor={anker}
            fontSize={storrelse}
            fontWeight={900}
            fill={farge}
            stroke="#fff"
            strokeWidth={9}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

function Punkt({ x, y, farge = '#0f172a' }: { x: number; y: number; farge?: string }) {
    return <circle cx={x} cy={y} r={13} fill={farge} stroke="#fff" strokeWidth={5} />;
}

function Flamme({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M 0 -34 C 14 -18 18 -6 12 6 C 6 14 -6 14 -12 6 C -18 -6 -8 -16 0 -34 Z" fill="#f97316" />
            <path d="M 0 -18 C 7 -10 8 -2 4 4 C 1 7 -3 7 -5 4 C -8 -2 -4 -8 0 -18 Z" fill="#fde047" />
        </g>
    );
}

/** Et DOM-kort på en fast plass i bildet (prosent av 16:9-flaten). */
function Plass({ left, top, children, k }: { left: string; top: string; children: ReactNode; k: string }) {
    return (
        <motion.div
            key={k}
            className="absolute"
            style={{ left, top }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
        >
            {children}
        </motion.div>
    );
}

function Brikker({ ord, farge }: { ord: string[]; farge: string }) {
    return (
        <div className="flex gap-3">
            {ord.map((o, i) => (
                <motion.div
                    key={o}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.35 }}
                    className="px-4 py-2 rounded-xl shadow-lg font-display font-black text-2xl"
                    style={{ background: farge, color: '#ffffff' }}
                >
                    {o}
                </motion.div>
            ))}
        </div>
    );
}

export function RockKart({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'nord';
    const { geographies } = useFilmVerden(modus === 'norge' ? NORGE_UTSNITT : undefined);
    const proj = useMemo(() => {
        const r = RAMME[modus];
        return geoMercator().fitExtent(r.boks, { type: 'MultiPoint', coordinates: r.punkter } as never);
    }, [modus]);
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const dur = (s: number) => (playing ? s : 0);

    const usa = useMemo(() => geographies.find((g) => String(g.id) === USA), [geographies]);
    const usaSti = usa ? (sti(usa as never) ?? '') : '';

    const farge = useMemo(() => {
        return (id: string) => {
            if (modus === 'nord' && id === USA) return '#f6ead0';
            if (modus === 'country') {
                if (id === USA) return '#f6ead0';
                if ((id === STORBRITANNIA || id === IRLAND) && beat >= 1) return '#5eead4';
            }
            if (modus === 'norge' && id === NORGE) return '#f6ead0';
            return undefined;
        };
    }, [modus, beat]);

    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    const linje = (pts: LngLat[]) => `M ${pts.map((ll) => p(ll).join(' ')).join(' L ')}`;

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bcd4e4' }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                <defs>
                    <marker id="rock-pil" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto">
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill={modus === 'country' ? FARGE.country : FARGE.rnb} />
                    </marker>
                    <clipPath id="rock-usa">
                        <path d={usaSti} />
                    </clipPath>
                    <filter id="rock-sky" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation={22} />
                    </filter>
                </defs>
                <Land geographies={geographies} sti={sti} farge={farge} />

                {modus === 'nord' && (
                    <>
                        <g clipPath="url(#rock-usa)">
                            <path d={`${linje(SOR)} Z`} fill={FARGE.rnb} opacity={0.45} filter="url(#rock-sky)" />
                        </g>
                        <Merke x={p([-88, 31.6])[0]} y={p([-88, 31.6])[1]} tekst="Sørstatene: landsbygda" dy={14} />
                        {FLYTTING.map(([a, b], i) => (
                            <motion.path
                                key={i}
                                d={linje([a, b])}
                                fill="none"
                                stroke={FARGE.rnb}
                                strokeWidth={11}
                                strokeLinecap="round"
                                markerEnd="url(#rock-pil)"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: dur(1.4), delay: dur(0.4 + i * 0.4) }}
                            />
                        ))}
                        <Merke x={p([-82, 43.8])[0]} y={p([-82, 43.8])[1]} tekst="Industribyer lenger nord" dy={-18} />
                        {/* Lyden blir høyere: ringer rundt byene. */}
                        {beat === 1 &&
                            FLYTTING.map(([, b], i) =>
                                [1, 2].map((k) => (
                                    <motion.circle
                                        key={`lyd${i}-${k}`}
                                        cx={p(b)[0]}
                                        cy={p(b)[1]}
                                        r={22 + k * 20}
                                        fill="none"
                                        stroke={FARGE.rnb}
                                        strokeWidth={6}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 0.9 }}
                                        transition={{ delay: 0.3 + k * 0.4 + i * 0.2 }}
                                    />
                                ))
                            )}
                    </>
                )}

                {modus === 'country' && (
                    <>
                        <Merke x={p([-97, 37.5])[0]} y={p([-97, 37.5])[1]} tekst="USA" dy={0} storrelse={46} />
                        <Merke x={p([0, 48.6])[0]} y={p([0, 48.6])[1]} tekst="Europa" dy={0} farge="#475569" />
                        {beat >= 1 && (
                            <>
                                <Merke x={p([-4, 57.4])[0]} y={p([-4, 57.4])[1]} tekst="Storbritannia og Irland" dy={0} anker="end" dx={90} />
                                <motion.path
                                    d={`M ${p([-10, 52.5]).join(' ')} Q ${p([-40, 54]).join(' ')} ${p([-72, 40.8]).join(' ')}`}
                                    fill="none"
                                    stroke={FARGE.country}
                                    strokeWidth={12}
                                    strokeLinecap="round"
                                    markerEnd="url(#rock-pil)"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: dur(2), delay: dur(0.4) }}
                                />
                                <Merke x={p([-38, 46])[0]} y={p([-38, 46])[1]} tekst="sanger og danser" dy={0} farge={FARGE.country} />
                            </>
                        )}
                    </>
                )}

                {modus === 'norge' && (
                    <>
                        {beat >= 2 && (
                            <>
                                <Punkt x={p(OSLO)[0]} y={p(OSLO)[1]} farge={FARGE.fare} />
                                <Merke x={p(OSLO)[0]} y={p(OSLO)[1]} tekst="Oslo" dx={-26} dy={14} anker="end" storrelse={44} />
                            </>
                        )}
                        {beat === 3 && (
                            <>
                                {[
                                    [-34, -20],
                                    [30, -26],
                                    [4, 36],
                                ].map(([dx, dy], i) => (
                                    <motion.g
                                        key={i}
                                        initial={{ opacity: 0, scale: 0.3 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: dur(0.5 + i * 0.4) }}
                                        style={{ transformOrigin: `${p(OSLO)[0] + dx}px ${p(OSLO)[1] + dy}px` }}
                                    >
                                        <Flamme x={p(OSLO)[0] + dx} y={p(OSLO)[1] + dy} s={1.1} />
                                    </motion.g>
                                ))}
                            </>
                        )}
                        {beat >= 4 && (
                            <>
                                <Punkt x={p(KRISTIANSAND)[0]} y={p(KRISTIANSAND)[1]} farge={FARGE.fare} />
                                <Merke
                                    x={p(KRISTIANSAND)[0]}
                                    y={p(KRISTIANSAND)[1]}
                                    tekst="Kristiansand"
                                    dx={-26}
                                    dy={14}
                                    anker="end"
                                    storrelse={44}
                                />
                            </>
                        )}
                    </>
                )}
            </svg>

            <AnimatePresence>
                {modus === 'nord' && beat === 1 && (
                    <Plass k="trangt" left="3%" top="17%">
                        <RockKort tittel="Trange, bråkete steder" tekst="høyere og hardere musikk" farge={FARGE.rnb} />
                    </Plass>
                )}
                {modus === 'nord' && beat >= 2 && (
                    <Plass k="band" left="3%" top="17%">
                        <div className="px-5 py-3 rounded-2xl shadow-xl" style={{ background: '#fff', border: `4px solid ${FARGE.rnb}` }}>
                            <div className="font-display font-black text-2xl mb-2" style={{ color: FARGE.rnb }}>
                                {beat === 2 ? 'Mange musikere: dyrt' : 'Igjen: et vanlig rockeband'}
                            </div>
                            {beat === 2 ? (
                                <div
                                    className="rounded-xl flex items-center justify-center font-black text-xl"
                                    style={{ height: 46, width: 360, background: '#cbd5e1', color: '#334155' }}
                                >
                                    stort band
                                </div>
                            ) : (
                                <Brikker ord={['elgitar', 'bass', 'trommer', 'sang']} farge={FARGE.rnb} />
                            )}
                        </div>
                    </Plass>
                )}
                {modus === 'country' && beat === 0 && (
                    <Plass k="folk" left="3%" top="74%">
                        <RockKort tittel="Country: folkemusikken i USA" tekst="røttene: mest i Europa" farge={FARGE.country} />
                    </Plass>
                )}
                {modus === 'country' && beat === 2 && (
                    <Plass k="instr" left="3%" top="76%">
                        <Brikker ord={['fele', 'banjo', 'mandolin', 'gitar']} farge={FARGE.country} />
                    </Plass>
                )}
                {modus === 'country' && beat === 3 && (
                    <Plass k="hvite" left="3%" top="74%">
                        <RockKort tittel="Mange hvite amerikanere" tekst="vokste opp med country" farge={FARGE.country} />
                    </Plass>
                )}
                {modus === 'norge' && beat <= 1 && (
                    <Plass k={`film${beat}`} left="27%" top="72%">
                        {beat === 0 ? (
                            <RockKort tittel="«Rock Around the Clock»" tekst="amerikansk film på kino, 1956" farge={FARGE.rock} />
                        ) : (
                            <RockKort tittel="Bråk etter visningene" tekst="i flere land i Europa, før Oslo" farge={FARGE.fare} />
                        )}
                    </Plass>
                )}
                {modus === 'norge' && beat === 2 && (
                    <Plass k="sept" left="70%" top="34%">
                        <RockKort tittel="September 1956" tekst="mange ventet bråk" farge={FARGE.fare} />
                    </Plass>
                )}
                {modus === 'norge' && beat === 3 && (
                    <Plass k="torg" left="70%" top="30%">
                        <div className="px-5 py-3 rounded-2xl shadow-xl" style={{ background: '#fff', border: `4px solid ${FARGE.fare}` }}>
                            <div className="font-display font-black text-3xl" style={{ color: FARGE.fare }}>
                                Torggata
                            </div>
                            {['søppelkasser i brann', 'biler veltet', 'politi til hest'].map((t, i) => (
                                <motion.div
                                    key={t}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.6 + i * 0.5 }}
                                    className="text-2xl font-bold"
                                    style={{ color: '#334155' }}
                                >
                                    {t}
                                </motion.div>
                            ))}
                        </div>
                    </Plass>
                )}
                {modus === 'norge' && beat >= 4 && (
                    <Plass k="krs" left="44%" top="74%">
                        <RockKort tittel="Nyttårsaften 1956" tekst="bråk, en politibil veltet" farge={FARGE.fare} />
                    </Plass>
                )}
            </AnimatePresence>
            {modus === 'norge' && (
                <Oversiktskart
                    utsnitt={[
                        [4.3, 57.6],
                        [14.6, 60.7],
                    ]}
                    omrade={[
                        [-12, 36],
                        [34, 68],
                    ]}
                    plassering="nede-hoyre"
                    synlig={beat <= 1}
                    etikett="Europa"
                />
            )}
            <RockOverskrift tekst={overskrift} />
        </div>
    );
}
