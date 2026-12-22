import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { rammePunkter, type LngLat } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { SvgKort } from './Kort';

/**
 * Finnmark på kartet:
 * - nei: Alta og Kautokeino sier nei, underskriftene, og staten i Oslo
 * - grunnen: hvem som eide grunnen i Finnmark før og etter finnmarksloven i 2005
 */

type Modus = 'nei' | 'grunnen';

const B = 1600;
const H = 900;
const NORGE_ID = '578';
const ALTA: LngLat = [23.27, 69.97];
const KAUTOKEINO: LngLat = [23.04, 69.01];
const OSLO: LngLat = [10.75, 59.91];
const ELVA: LngLat[] = [
    [23.04, 69.01],
    [23.28, 69.18],
    [23.55, 69.4],
    [23.78, 69.58],
    [23.7, 69.76],
    [23.42, 69.9],
    [23.27, 69.97],
];
/** Finnmark, omtrentlig. Går langt ut over landegrensa og klippes etter Norge. */
const FINNMARK: LngLat[] = [
    [21.3, 72],
    [21.3, 70.6],
    [21.75, 70.15],
    [22.05, 69.75],
    [22.0, 69.4],
    [21.95, 69.0],
    [21.95, 68.3],
    [32, 68.3],
    [32, 72],
];
const BLA = '#3f6fb5';
const GRONN = '#2f8f6b';

type Utsnitt = 'finnmark' | 'norge';

const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
    return (
        <g>
            {geographies.map((g, i) => {
                const norge = String((g as { id?: unknown }).id) === NORGE_ID;
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={norge ? '#f1e3c2' : '#dcd8cf'}
                        stroke="#a3977d"
                        strokeWidth={2}
                    />
                );
            })}
        </g>
    );
});

function useKart(utsnitt: Utsnitt) {
    const fin = utsnitt === 'finnmark';
    const { geographies } = useFilmVerden(
        fin
            ? [
                  [15, 67],
                  [36, 72],
              ]
            : [
                  [0, 57],
                  [33, 72],
              ]
    );
    const projeksjon = useMemo(
        () =>
            fin
                ? geoMercator().fitExtent(
                      [
                          [40, 60],
                          [1560, 880],
                      ],
                      rammePunkter([18.6, 68.45], [32.6, 71.25]) as never
                  )
                : geoMercator().fitExtent(
                      [
                          [200, 20],
                          [1500, 880],
                      ],
                      rammePunkter([2, 57.6], [32, 71.6]) as never
                  ),
        [fin]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];
    return { geographies, sti, p };
}

function Punkt({ xy, farge }: { xy: [number, number]; farge: string }) {
    return <circle cx={xy[0]} cy={xy[1]} r={14} fill={farge} stroke="#ffffff" strokeWidth={5} />;
}

function Stedsnavn({
    x,
    y,
    tekst,
    fs = 46,
    anker = 'start',
}: {
    x: number;
    y: number;
    tekst: string;
    fs?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text
            x={x}
            y={y}
            fontSize={fs}
            fontWeight={800}
            fill="#1e293b"
            stroke="#ffffff"
            strokeWidth={8}
            paintOrder="stroke"
            textAnchor={anker}
            fontFamily="Inter, sans-serif"
        >
            {tekst}
        </text>
    );
}

function Lerret({ children }: { children: React.ReactNode }) {
    return (
        <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                {children}
            </svg>
        </motion.div>
    );
}

export function SamerettKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'nei';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#a9cbe0' }}>
            <AnimatePresence>
                {modus === 'grunnen' ? (
                    <Grunnen key="grunnen" beat={beat} />
                ) : beat <= 1 ? (
                    <Nei key="nei" beat={beat} />
                ) : (
                    <Oslo key="oslo" />
                )}
            </AnimatePresence>
        </div>
    );
}

function Nei({ beat }: { beat: number }) {
    const { geographies, sti, p } = useKart('finnmark');
    const a = p(ALTA);
    const k = p(KAUTOKEINO);
    const elv = 'M ' + ELVA.map((ll) => p(ll).join(' ')).join(' L ');
    return (
        <Lerret>
            <Land geographies={geographies} sti={sti} />
            <motion.path
                d={elv}
                fill="none"
                stroke="#1f78b4"
                strokeWidth={13}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, ease: 'easeInOut' }}
            />
            <Punkt xy={a} farge="#1e293b" />
            <Punkt xy={k} farge="#1e293b" />
            <Stedsnavn x={a[0] - 26} y={a[1] - 14} tekst="Alta" anker="end" />
            <Stedsnavn x={k[0] - 26} y={k[1] + 40} tekst="Kautokeino" anker="end" />
            <Stedsnavn
                x={p([23.4, 69.45])[0] - 10}
                y={p([23.4, 69.45])[1]}
                tekst="Elva"
                fs={42}
                anker="end"
            />
            {beat === 0 && (
                <Stedsnavn
                    x={p([25.3, 69.42])[0]}
                    y={p([25.3, 69.42])[1]}
                    tekst="Finnmark"
                    fs={52}
                    anker="middle"
                />
            )}
            {beat === 0 && (
                <>
                    <SvgKort
                        x={a[0] + 200}
                        y={a[1] - 60}
                        linjer={['Kommunen: nei']}
                        kant="#c62828"
                        forsinkelse={1}
                    />
                    <SvgKort
                        x={k[0] + 250}
                        y={k[1] + 10}
                        linjer={['Kommunen: nei']}
                        kant="#c62828"
                        forsinkelse={1.6}
                    />
                </>
            )}
            {beat === 1 && <Underskrifter />}
        </Lerret>
    );
}

/** Et ark som fylles med underskrifter. Linjene er bare tegning, ikke et antall. */
function Underskrifter() {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <rect
                x={985}
                y={210}
                width={500}
                height={620}
                rx={10}
                fill="#e9e3d3"
                transform="rotate(4 1235 520)"
            />
            <rect
                x={975}
                y={200}
                width={500}
                height={620}
                rx={10}
                fill="#fffdf6"
                stroke="#c9bfa5"
                strokeWidth={3}
            />
            {Array.from({ length: 9 }, (_, i) => {
                const y = 268 + i * 38;
                const l = 130 + ((i * 53) % 70);
                return (
                    <g key={i}>
                        <line
                            x1={1020}
                            y1={y + 10}
                            x2={1430}
                            y2={y + 10}
                            stroke="#d8d1bf"
                            strokeWidth={2}
                        />
                        {[0, 1].map((s) => (
                            <motion.path
                                key={s}
                                d={`M ${1035 + s * 215} ${y} q 14 -26 26 -2 t 28 -4 t 26 2 t ${l - 90} -3`}
                                fill="none"
                                stroke={s ? '#27407a' : '#22304d'}
                                strokeWidth={4}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ delay: 0.3 + i * 0.22 + s * 0.1, duration: 0.5 }}
                            />
                        ))}
                    </g>
                );
            })}
            <text
                x={1225}
                y={712}
                textAnchor="middle"
                fontSize={84}
                fontWeight={900}
                fill="#0f172a"
                fontFamily="Inter, sans-serif"
            >
                ca. 15 000
            </text>
            <text
                x={1225}
                y={770}
                textAnchor="middle"
                fontSize={40}
                fontWeight={700}
                fill="#334155"
                fontFamily="Inter, sans-serif"
            >
                underskrifter i 1978
            </text>
        </motion.g>
    );
}

function Oslo() {
    const { geographies, sti, p } = useKart('norge');
    const a = p(ALTA);
    const o = p(OSLO);
    return (
        <Lerret>
            <Land geographies={geographies} sti={sti} />
            <Punkt xy={a} farge="#1f78b4" />
            <Punkt xy={o} farge="#c62828" />
            <Stedsnavn x={a[0] + 26} y={a[1] - 26} tekst="Alta" />
            <Stedsnavn x={o[0] + 28} y={o[1] + 16} tekst="Oslo" />
            <SvgKort
                x={o[0] + 440}
                y={o[1] - 70}
                linjer={['Staten: vil fortsatt bygge']}
                kant="#c62828"
                fs={44}
                forsinkelse={0.7}
            />
        </Lerret>
    );
}

const BRUK = [
    { navn: 'Reindrift', ll: [23.9, 69.35] as LngLat },
    { navn: 'Fiske', ll: [27.7, 70.1] as LngLat },
    { navn: 'Jakt', ll: [25.5, 69.95] as LngLat },
];

const IKKE_ALT: [LngLat, number, number][] = [
    [[22.6, 69.2], 26, 20],
    [[25.3, 70.25], 30, 18],
    [[24.2, 68.95], 24, 18],
    [[28.6, 70.45], 34, 20],
    [[29.6, 69.55], 18, 22],
];

function Grunnen({ beat }: { beat: number }) {
    const { geographies, sti, p } = useKart('finnmark');
    const norge = geographies.find((g) => String((g as { id?: unknown }).id) === NORGE_ID);
    const pts = FINNMARK.map((ll) => p(ll).join(',')).join(' ');
    const midt = p([24.0, 69.5]);
    return (
        <Lerret>
            <defs>
                <clipPath id="samerett-norge">
                    {norge && <path d={sti(norge as never) ?? ''} />}
                </clipPath>
            </defs>
            <Land geographies={geographies} sti={sti} />
            <g clipPath="url(#samerett-norge)">
                <motion.polygon
                    points={pts}
                    initial={false}
                    animate={{
                        fill: beat === 0 ? '#f6cf72' : beat <= 2 ? BLA : GRONN,
                        opacity: beat === 2 ? 0.45 : 0.85,
                    }}
                    transition={{ duration: 1.2 }}
                />
                {/* «Det meste», ikke alt: noen felt står åpne. Plassene er bare en skisse. */}
                {(beat === 1 || beat >= 3) &&
                    IKKE_ALT.map(([ll, rx, ry]) => (
                        <ellipse
                            key={ll[0]}
                            cx={p(ll)[0]}
                            cy={p(ll)[1]}
                            rx={rx}
                            ry={ry}
                            fill="#f1e3c2"
                        />
                    ))}
            </g>
            {(beat === 1 || beat === 3) && (
                <Stedsnavn x={60} y={840} tekst="Skisse: ikke nøyaktige felt" fs={36} />
            )}
            {beat === 0 && (
                <>
                    <motion.text
                        x={midt[0]}
                        y={midt[1] + 70}
                        textAnchor="middle"
                        fontSize={240}
                        fontWeight={900}
                        fill="#1e293b"
                        fontFamily="Inter, sans-serif"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        ?
                    </motion.text>
                    <SvgKort
                        x={1130}
                        y={740}
                        linjer={['Hvem eier grunnen?']}
                        kant="#d99a1b"
                        fs={48}
                    />
                </>
            )}
            {beat === 1 && (
                <SvgKort
                    x={1150}
                    y={740}
                    linjer={['Staten regnet det meste', 'som sitt i hundre år']}
                    kant={BLA}
                    fs={46}
                />
            )}
            {beat === 2 && (
                <>
                    {BRUK.map((b, i) => (
                        <Bruk key={b.navn} navn={b.navn} xy={p(b.ll)} i={i} />
                    ))}
                    <SvgKort
                        x={1150}
                        y={740}
                        linjer={[
                            'Samerettsutvalget:',
                            'Folk har brukt områdene',
                            'lenger enn noen kan huske',
                        ]}
                        kant="#c62828"
                        fs={42}
                    />
                </>
            )}
            {beat === 3 && (
                <>
                    <SvgKort
                        x={1150}
                        y={740}
                        linjer={[
                            'Finnmarksloven, 2005',
                            'Det aller meste av grunnen',
                            'til Finnmarkseiendommen (FeFo)',
                        ]}
                        kant={GRONN}
                        fs={42}
                    />
                    {beat === 3 && (
                        <Stedsnavn
                            x={midt[0]}
                            y={midt[1] + 20}
                            tekst="FeFo"
                            fs={110}
                            anker="middle"
                        />
                    )}
                </>
            )}
            {beat >= 4 && <Styret />}
        </Lerret>
    );
}

/** Én måte områdene er brukt på, tegnet som et lite ikon i en sirkel. */
function Bruk({ navn, xy, i }: { navn: string; xy: [number, number]; i: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.6, duration: 0.6 }}
        >
            <circle cx={xy[0]} cy={xy[1]} r={62} fill="#fffaf0" stroke="#c62828" strokeWidth={6} />
            <g
                transform={`translate(${xy[0]} ${xy[1]})`}
                stroke="#4a3520"
                strokeWidth={7}
                fill="none"
                strokeLinecap="round"
            >
                {navn === 'Reindrift' && (
                    <>
                        <path d="M -8 30 C -30 10 -40 -10 -34 -40 M -30 -12 L -46 -24 M -36 -28 L -20 -42" />
                        <path d="M 8 30 C 30 10 40 -10 34 -40 M 30 -12 L 46 -24 M 36 -28 L 20 -42" />
                        <ellipse cx={0} cy={34} rx={12} ry={16} fill="#8b6a4a" stroke="none" />
                    </>
                )}
                {navn === 'Fiske' && (
                    <>
                        <path
                            d="M -40 0 C -20 -26 14 -26 28 0 C 14 26 -20 26 -40 0 Z"
                            fill="#7fb0cc"
                        />
                        <path d="M 28 0 L 46 -18 L 46 18 Z" fill="#7fb0cc" />
                        <circle cx={-22} cy={-4} r={3} fill="#1e293b" />
                    </>
                )}
                {navn === 'Jakt' && (
                    <>
                        <path d="M -18 -42 C 26 -26 26 26 -18 42" />
                        <path d="M -18 -42 L -18 42" strokeWidth={3} />
                        <path d="M -40 0 L 40 0 M 28 -11 L 42 0 L 28 11" strokeWidth={5} />
                    </>
                )}
            </g>
            <text
                x={xy[0]}
                y={xy[1] + 112}
                textAnchor="middle"
                fontSize={42}
                fontWeight={800}
                fill="#1e293b"
                stroke="#ffffff"
                strokeWidth={8}
                paintOrder="stroke"
                fontFamily="Inter, sans-serif"
            >
                {navn}
            </text>
        </motion.g>
    );
}

function Styret() {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <g transform="translate(200 0)">
                <rect
                    x={400}
                    y={520}
                    width={960}
                    height={330}
                    rx={24}
                    fill="#ffffff"
                    stroke={GRONN}
                    strokeWidth={5}
                />
                <text
                    x={880}
                    y={580}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={800}
                    fill="#0f172a"
                    fontFamily="Inter, sans-serif"
                >
                    Styret i FeFo: seks fra Finnmark
                </text>
                {Array.from({ length: 6 }, (_, i) => {
                    const x = 520 + i * 130 + (i > 2 ? 70 : 0);
                    const farge = i < 3 ? BLA : '#c62828';
                    return (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 + i * 0.25 }}
                        >
                            <circle cx={x} cy={644} r={25} fill={farge} />
                            <path
                                d={`M ${x - 40} 742 C ${x - 40} 668 ${x + 40} 668 ${x + 40} 742 Z`}
                                fill={farge}
                            />
                        </motion.g>
                    );
                })}
                <text
                    x={650}
                    y={806}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={700}
                    fill="#27497c"
                    fontFamily="Inter, sans-serif"
                >
                    Fylkestinget: 3
                </text>
                <text
                    x={1110}
                    y={806}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={700}
                    fill="#a31f1f"
                    fontFamily="Inter, sans-serif"
                >
                    Sametinget: 3
                </text>
            </g>
        </motion.g>
    );
}
