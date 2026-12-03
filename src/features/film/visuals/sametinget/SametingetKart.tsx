import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Kort, Tittel } from './felles2d';
import { BLA, GRAA, GRONN, ROD } from './farger';

/**
 * Kart over Nord-Norge til sametinget-filmen.
 *
 * «historie»: fornorskingen, Alta-elva, sameloven og Sametinget i Karasjok. Årstallene står som
 * en rekke kort nederst, ikke på en tidsakse.
 * «sprak»: forvaltningsområdet for samisk språk. Artikkelen sier hvilke fylker kommunene ligger
 * i, ikke hvilke kommuner det er (bortsett fra de fire med sterkest rettigheter). Derfor merkes
 * bare fylkene, og bare de fire kommunene får en prikk.
 */

type Modus = 'historie' | 'sprak';
type LngLat = [number, number];

const KANT = '#b9ad92';
const HAV = '#cfe3ef';
const NORGE = '578';

const UTSNITT: Utsnitt = [
    [1, 62.4],
    [35, 71.3],
];

interface Sted {
    navn: string;
    ll: LngLat;
    /** Forskyvning for teksten i px. */
    dx: number;
    dy: number;
    anker: 'start' | 'middle' | 'end';
}

const ALTA: Sted = { navn: 'Alta-elva', ll: [23.3, 69.85], dx: -26, dy: -14, anker: 'end' };
const KARASJOK: Sted = { navn: 'Karasjok', ll: [25.51, 69.47], dx: 24, dy: 50, anker: 'start' };

const FIRE: Sted[] = [
    { navn: 'Kautokeino', ll: [23.04, 69.01], dx: -26, dy: 12, anker: 'end' },
    { navn: 'Karasjok', ll: [25.51, 69.47], dx: 22, dy: 52, anker: 'start' },
    { navn: 'Tana', ll: [28.17, 70.2], dx: -24, dy: -20, anker: 'end' },
    { navn: 'Nesseby', ll: [28.85, 70.15], dx: 24, dy: 44, anker: 'start' },
];

const FYLKER: { navn: string; ll: LngLat; fra: number }[] = [
    { navn: 'Finnmark', ll: [25.2, 70.15], fra: 2 },
    { navn: 'Troms', ll: [19.6, 69.25], fra: 2 },
    { navn: 'Nordland', ll: [15.2, 67.1], fra: 3 },
    { navn: 'Trøndelag', ll: [12.2, 64.0], fra: 3 },
];

const AARSTALL = [
    { tekst: 'Rundt 1980: Alta-striden', fra: 1 },
    { tekst: '1987: sameloven', fra: 2 },
    { tekst: '1989: Sametinget åpner', fra: 3 },
];

export function SametingetKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'historie';
    const { geographies } = useFilmVerden(UTSNITT);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [40, 60],
                    [1560, 900],
                ],
                { type: 'MultiPoint', coordinates: UTSNITT } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    const titler =
        modus === 'historie'
            ? [
                  'Fornorsking',
                  'Striden om Alta-elva',
                  'Sameloven, 12. juni 1987',
                  'Kong Olav åpner Sametinget, 1989',
                  'Sametinget i dag: Karasjok',
              ]
            : [
                  'Tre samiske språk',
                  'Forvaltningsområdet for samisk språk',
                  'Starten i 1992',
                  'I dag: 14 kommuner',
                  'Sterkest rettigheter',
              ];
    const tittel = titler[Math.min(beat, titler.length - 1)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <Land geographies={geographies} sti={sti} />
                {modus === 'historie' ? (
                    <Historie beat={beat} p={p} />
                ) : (
                    <Sprak beat={beat} p={p} />
                )}
                <Tittel tekst={tittel} />
            </svg>
        </div>
    );
}

const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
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

function Prikk({
    sted,
    p,
    farge,
    stor = false,
}: {
    sted: Sted;
    p: (ll: LngLat) => [number, number];
    farge: string;
    stor?: boolean;
}) {
    const [x, y] = p(sted.ll);
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
        >
            <circle
                cx={x}
                cy={y}
                r={stor ? 16 : 12}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={4}
            />
            <text
                x={x + sted.dx}
                y={y + sted.dy}
                textAnchor={sted.anker}
                fontSize={stor ? 44 : 38}
                fontWeight={900}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={8}
                paintOrder="stroke"
            >
                {sted.navn}
            </text>
        </motion.g>
    );
}

function Historie({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    return (
        <>
            {beat === 0 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    <Kort
                        x={70}
                        y={170}
                        linjer={[
                            'Staten presset samene',
                            'til å slutte med språket',
                            'og kulturen sin',
                        ]}
                        farge={ROD}
                        fs={38}
                    />
                </motion.g>
            )}
            {beat >= 1 && beat <= 3 && <Prikk sted={ALTA} p={p} farge={ROD} stor={beat === 1} />}
            {beat >= 4 && <Prikk sted={KARASJOK} p={p} farge={ROD} stor />}
            {beat >= 4 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    <Kort
                        x={70}
                        y={170}
                        linjer={['Kárášjohka på samisk,', 'i Finnmark']}
                        farge={ROD}
                        fs={38}
                    />
                </motion.g>
            )}
            {beat >= 1 && beat <= 3 && (
                <g>
                    {AARSTALL.filter((a) => beat >= a.fra).map((a, i) => (
                        <motion.g
                            key={a.tekst}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            <Kort
                                x={[30, 575, 1100][i]}
                                y={770}
                                linjer={[a.tekst]}
                                farge={a.fra === beat ? ROD : GRAA}
                                fs={30}
                            />
                        </motion.g>
                    ))}
                </g>
            )}
        </>
    );
}

function Sprak({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    return (
        <>
            {beat === 0 &&
                ['nordsamisk', 'lulesamisk', 'sørsamisk'].map((t, i) => (
                    <motion.g
                        key={t}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + i * 0.5 }}
                    >
                        <Kort x={70} y={180 + i * 120} linjer={[t]} farge={GRONN} fs={44} />
                    </motion.g>
                ))}
            {beat === 1 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    <Kort
                        x={70}
                        y={180}
                        linjer={[
                            'I noen kommuner:',
                            'samisk og norsk har',
                            'like stor plass når du',
                            'har med kommunen å gjøre',
                        ]}
                        farge={GRONN}
                        fs={36}
                    />
                </motion.g>
            )}
            {beat >= 2 &&
                beat <= 3 &&
                FYLKER.filter((f) => beat >= f.fra).map((f) => {
                    const [x, y] = p(f.ll);
                    return (
                        <motion.g
                            key={f.navn}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                        >
                            <circle cx={x} cy={y} r={44} fill={GRONN} opacity={0.18}>
                                <animate
                                    attributeName="r"
                                    from="20"
                                    to="44"
                                    dur="1.2s"
                                    fill="freeze"
                                />
                            </circle>
                            <text
                                x={x}
                                y={y + 12}
                                textAnchor="middle"
                                fontSize={38}
                                fontWeight={900}
                                fill={GRONN}
                                stroke="#ffffff"
                                strokeWidth={8}
                                paintOrder="stroke"
                            >
                                {f.navn}
                            </text>
                        </motion.g>
                    );
                })}
            {beat === 2 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    <Kort
                        x={70}
                        y={180}
                        linjer={['1992:', '5 kommuner i Finnmark', '1 kommune i Troms']}
                        farge={GRONN}
                        fs={38}
                    />
                </motion.g>
            )}
            {beat === 3 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    <Kort
                        x={70}
                        y={180}
                        linjer={['I dag: 14 kommuner', 'i fire fylker']}
                        farge={GRONN}
                        fs={40}
                    />
                </motion.g>
            )}
            {beat >= 4 && (
                <>
                    {FIRE.map((s) => (
                        <Prikk key={s.navn} sted={s} p={p} farge={BLA} />
                    ))}
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                    >
                        <Kort
                            x={70}
                            y={180}
                            linjer={[
                                '2023: kommunene delt',
                                'i tre grupper.',
                                'Sterkest rettigheter der',
                                'samisk står sterkest',
                            ]}
                            farge={BLA}
                            fs={36}
                        />
                    </motion.g>
                </>
            )}
        </>
    );
}
