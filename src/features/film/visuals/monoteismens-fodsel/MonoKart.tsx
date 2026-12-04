import { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Kartet over landene rundt det gamle Israel.
 * - `funn`: Asherah langs østkysten av Middelhavet, og de to funnene (Kuntillet Ajrud og
 *   Khirbet el-Qom) med samme innskrift.
 * - `egypt`: Akhenaten, den nye hovedstaden Akhetaten og solskiven Aten med hender.
 * - `babylon`: fangenskapet i Babylon, og troen som ble tvunget ned ovenfra (Egypt) mot
 *   troen som slo røtter nedenfra (Juda).
 *
 * Kysten mot øst er tegnet som en uskarp sky, ikke som en grense (guiden §2).
 */

type Modus = 'funn' | 'egypt' | 'babylon';
type LngLat = [number, number];

const HAV = '#bcd6ea';
const LAND = '#efe3c6';
const KANT = '#c2ad86';
const EGYPT_ID = '818';

const UTSNITT: Record<Modus, Utsnitt> = {
    funn: [
        [29.5, 28.6],
        [39.5, 34.2],
    ],
    egypt: [
        [23, 21.5],
        [42, 33.5],
    ],
    babylon: [
        [26, 25],
        [50, 37.5],
    ],
};

const STED = {
    kuntillet: [34.41, 30.19] as LngLat,
    qom: [34.97, 31.55] as LngLat,
    jerusalem: [35.22, 31.78] as LngLat,
    samaria: [35.19, 32.28] as LngLat,
    akhetaten: [30.9, 27.65] as LngLat,
    babylon: [44.42, 32.54] as LngLat,
};

/** Østkysten av Middelhavet, for skyen der Asherah ble dyrket (omtrentlig). */
const KYST: LngLat[] = [
    [34.3, 31.3],
    [34.8, 32.3],
    [35.0, 33.0],
    [35.5, 33.9],
    [35.9, 34.9],
    [36.0, 36.0],
];

const OVERSKRIFT: Record<Modus, string[]> = {
    funn: [
        'Asherah: en mor- og fruktbarhetsgudinne',
        'Dyrket langs østkysten av Middelhavet',
        'Funn 1: krukka fra Kuntillet Ajrud',
        'Funn 2: et gravområde ved Khirbet el-Qom',
        'To steder, samme budskap',
        'Stadig flere forskere: kanskje Yahwehs kone?',
    ],
    egypt: [
        'En kandidat: Egypt',
        'Faraoen Akhenaten',
        'Aten: den eneste tillatte guden',
        'Aten: en solskive med hender',
        'Verdens første monoteist?',
    ],
    babylon: [
        '586 før vår tidsregning: fangenskapet i Babylon',
        'Langt hjemmefra: tenke nytt om Gud',
        'Akhenatens enegud: tvunget ned ovenfra',
        'Troen på Yahweh: bygd nedenfra',
    ],
};

function idFor(g: unknown) {
    return String((g as { id?: string | number }).id ?? '').padStart(3, '0');
}

/** Solskiven Aten: stråler som ender i små hender. */
function Aten({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    const straler = [-60, -40, -20, 0, 20, 40, 60];
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            {straler.map((v) => {
                const r = (v * Math.PI) / 180;
                const x1 = Math.sin(r) * 70;
                const y1 = Math.cos(r) * 70;
                const x2 = Math.sin(r) * 190;
                const y2 = Math.cos(r) * 190;
                return (
                    <g key={v}>
                        <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke="#d97706"
                            strokeWidth={7}
                            strokeLinecap="round"
                        />
                        <ellipse cx={x2} cy={y2 + 8} rx={13} ry={16} fill="#d97706" />
                    </g>
                );
            })}
            <circle r={78} fill="#f59e0b" stroke="#b45309" strokeWidth={8} />
            <circle r={50} fill="#fbbf24" opacity={0.7} />
        </g>
    );
}

/** Asherah-symbolet: et stilisert hellig tre. */
function Tre({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-7} y={-10} width={14} height={70} rx={5} fill="#7c5a36" />
            {[0, 1, 2].map((i) => (
                <g key={i}>
                    <path
                        d={`M 0 ${-i * 26} Q -46 ${-14 - i * 26} -56 ${-44 - i * 26}`}
                        stroke={FARGE.asherah}
                        strokeWidth={9}
                        fill="none"
                        strokeLinecap="round"
                    />
                    <path
                        d={`M 0 ${-i * 26} Q 46 ${-14 - i * 26} 56 ${-44 - i * 26}`}
                        stroke={FARGE.asherah}
                        strokeWidth={9}
                        fill="none"
                        strokeLinecap="round"
                    />
                </g>
            ))}
            <circle cy={-82} r={14} fill={FARGE.asherah} />
        </g>
    );
}

export function MonoKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'funn';
    const utsnitt = UTSNITT[modus];
    const { geographies } = useFilmVerden(utsnitt);
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [10, 100],
                    [B - 10, H - 10],
                ],
                rammePunkter(utsnitt[0], utsnitt[1]) as never
            ),
        [utsnitt]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = useCallback((ll: LngLat) => projeksjon(ll) as [number, number], [projeksjon]);
    const linje = (pts: LngLat[]) =>
        pts
            .map((ll, i) => `${i ? 'L' : 'M'} ${p(ll)[0].toFixed(1)} ${p(ll)[1].toFixed(1)}`)
            .join(' ');

    const tekster = OVERSKRIFT[modus];
    const egyptLyser = (modus === 'egypt' && beat <= 2) || (modus === 'babylon' && beat === 2);

    const ku = p(STED.kuntillet);
    const qo = p(STED.qom);
    const je = p(STED.jerusalem);
    const sa = p(STED.samaria);
    const ak = p(STED.akhetaten);
    const ba = p(STED.babylon);

    // Buen fra Jerusalem til Babylon (ingen bestemt rute, bare fra og til).
    const bue = `M ${je[0]} ${je[1]} Q ${(je[0] + ba[0]) / 2} ${Math.min(je[1], ba[1]) - 260} ${ba[0] - 30} ${ba[1] - 10}`;

    return (
        <Flate bakgrunn={HAV}>
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                <defs>
                    <filter id="mono-sky" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation={30} />
                    </filter>
                    <marker
                        id="mono-pil"
                        viewBox="0 0 10 10"
                        refX="5"
                        refY="5"
                        markerWidth="4"
                        markerHeight="4"
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill={FARGE.rod} />
                    </marker>
                </defs>
                {geographies.map((g, i) => (
                    <motion.path
                        key={i}
                        d={sti(g as never) ?? ''}
                        initial={false}
                        animate={{
                            fill: egyptLyser && idFor(g) === EGYPT_ID ? '#f6d995' : LAND,
                        }}
                        transition={{ duration: 0.9 }}
                        stroke={KANT}
                        strokeWidth={1.5}
                    />
                ))}

                {modus === 'funn' && (
                    <>
                        <Vis synlig={beat >= 1}>
                            <path
                                d={linje(KYST)}
                                stroke={FARGE.asherah}
                                strokeWidth={150}
                                fill="none"
                                strokeLinecap="round"
                                opacity={beat === 1 ? 0.45 : 0.2}
                                filter="url(#mono-sky)"
                            />
                        </Vis>
                        <Vis synlig={beat <= 1}>
                            <Tre x={1120} y={420} s={2.2} />
                        </Vis>
                        <Vis synlig={beat >= 2}>
                            <circle cx={ku[0]} cy={ku[1]} r={18} fill={FARGE.rod} stroke="#fff" strokeWidth={6} />
                            <Tekst x={ku[0] - 32} y={ku[1] + 12} anker="end" storrelse={38}>
                                Kuntillet Ajrud
                            </Tekst>
                            <Tekst x={ku[0] - 32} y={ku[1] + 54} anker="end" storrelse={30} farge={FARGE.gra}>
                                krukka, ca. 800 fvt.
                            </Tekst>
                        </Vis>
                        <Vis synlig={beat >= 3}>
                            <circle cx={qo[0]} cy={qo[1]} r={18} fill={FARGE.rod} stroke="#fff" strokeWidth={6} />
                            <Tekst x={qo[0] - 32} y={qo[1] + 12} anker="end" storrelse={38}>
                                Khirbet el-Qom
                            </Tekst>
                            <Tekst x={qo[0] - 32} y={qo[1] + 54} anker="end" storrelse={30} farge={FARGE.gra}>
                                gravområde
                            </Tekst>
                        </Vis>
                        <Vis synlig={beat >= 4}>
                            <path
                                d={`M ${ku[0]} ${ku[1]} Q ${ku[0] + 260} ${(ku[1] + qo[1]) / 2} ${qo[0]} ${qo[1]}`}
                                stroke={FARGE.rod}
                                strokeWidth={7}
                                strokeDasharray="4 16"
                                strokeLinecap="round"
                                fill="none"
                            />
                        </Vis>
                        <Vis synlig={beat >= 5}>
                            <circle cx={je[0]} cy={je[1]} r={14} fill={FARGE.blekk} stroke="#fff" strokeWidth={5} />
                            <Tekst x={je[0] + 26} y={je[1] + 12} anker="start" storrelse={34}>
                                Jerusalem
                            </Tekst>
                            <circle cx={sa[0]} cy={sa[1]} r={14} fill={FARGE.blekk} stroke="#fff" strokeWidth={5} />
                            <Tekst x={sa[0] + 26} y={sa[1] + 12} anker="start" storrelse={34}>
                                Samaria
                            </Tekst>
                        </Vis>
                    </>
                )}

                {modus === 'egypt' && (
                    <>
                        <Tekst
                            x={p([29.5, 25.2])[0]}
                            y={p([29.5, 25.2])[1]}
                            storrelse={52}
                            farge="#92400e"
                            synlig={beat <= 2}
                        >
                            Egypt
                        </Tekst>
                        <Vis synlig={beat >= 2}>
                            <circle cx={ak[0]} cy={ak[1]} r={18} fill={FARGE.gull} stroke="#fff" strokeWidth={6} />
                            <Tekst x={ak[0] - 34} y={ak[1] + 12} anker="end" storrelse={38}>
                                Akhetaten
                            </Tekst>
                            <Tekst x={ak[0] - 34} y={ak[1] + 54} anker="end" storrelse={30} farge={FARGE.gra}>
                                ny hovedstad for Aten
                            </Tekst>
                        </Vis>
                        <Vis synlig={beat >= 3}>
                            <rect x={980} y={170} width={560} height={480} rx={30} fill="#fffbeb" opacity={0.96} />
                            <Aten x={1260} y={330} s={1} />
                            <Tekst x={1260} y={610} storrelse={34} farge="#92400e">
                                Solskive, stråler, små hender
                            </Tekst>
                        </Vis>
                    </>
                )}

                {modus === 'babylon' && (
                    <>
                        <motion.path
                            d={bue}
                            stroke={FARGE.rod}
                            strokeWidth={9}
                            fill="none"
                            strokeLinecap="round"
                            markerEnd="url(#mono-pil)"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1, opacity: beat >= 2 ? 0.3 : 1 }}
                            transition={{ duration: 2 }}
                        />
                        <circle cx={je[0]} cy={je[1]} r={16} fill={FARGE.blekk} stroke="#fff" strokeWidth={5} />
                        <Tekst x={je[0] - 26} y={je[1] + 12} anker="end" storrelse={36}>
                            Jerusalem
                        </Tekst>
                        <circle cx={ba[0]} cy={ba[1]} r={16} fill={FARGE.blekk} stroke="#fff" strokeWidth={5} />
                        <Tekst x={ba[0] + 26} y={ba[1] + 50} anker="start" storrelse={36}>
                            Babylon
                        </Tekst>
                        <Tekst
                            x={p([29.5, 26.6])[0]}
                            y={p([29.5, 26.6])[1]}
                            storrelse={44}
                            farge="#92400e"
                            synlig={beat >= 2}
                        >
                            Egypt
                        </Tekst>
                        {/* Ovenfra: en pil som presser ned på Egypt, og blir borte */}
                        <Vis synlig={beat >= 2}>
                            <motion.g
                                initial={{ opacity: 1 }}
                                animate={{ opacity: beat >= 3 ? 0.3 : 1 }}
                                transition={{ duration: 0.8 }}
                            >
                                <path
                                    d={`M ${p([29.5, 26])[0]} ${p([29.5, 26])[1] - 330} L ${p([29.5, 26])[0]} ${p([29.5, 26])[1] - 90}`}
                                    stroke="#b45309"
                                    strokeWidth={22}
                                    strokeLinecap="round"
                                />
                                <path
                                    d={`M ${p([29.5, 26])[0] - 50} ${p([29.5, 26])[1] - 140} L ${p([29.5, 26])[0]} ${p([29.5, 26])[1] - 70} L ${p([29.5, 26])[0] + 50} ${p([29.5, 26])[1] - 140} Z`}
                                    fill="#b45309"
                                />
                            </motion.g>
                        </Vis>
                        {/* Nedenfra: røtter under Juda som vokser ned i bakken */}
                        <Vis synlig={beat >= 3}>
                            {[-70, -35, 0, 35, 70].map((dx, i) => (
                                <motion.path
                                    key={dx}
                                    d={`M ${je[0]} ${je[1] + 20} C ${je[0] + dx * 0.4} ${je[1] + 80} ${je[0] + dx} ${je[1] + 110} ${je[0] + dx * 1.5} ${je[1] + 190}`}
                                    stroke={FARGE.gronn}
                                    strokeWidth={9}
                                    fill="none"
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 1.6, delay: i * 0.15 }}
                                />
                            ))}
                            <path
                                d={`M ${je[0]} ${je[1] + 20} L ${je[0]} ${je[1] - 70}`}
                                stroke={FARGE.gronn}
                                strokeWidth={12}
                                strokeLinecap="round"
                            />
                            <circle cx={je[0]} cy={je[1] - 95} r={34} fill={FARGE.gronn} />
                        </Vis>
                    </>
                )}
            </svg>

            {modus === 'funn' && (
                <>
                    <Kort synlig={beat === 0} venstre={600} topp={360} bredde={330} farge={FARGE.asherah}>
                        Asherah: mor- og fruktbarhetsgudinne
                    </Kort>
                    <Kort synlig={beat === 1} venstre={40} topp={150} bredde={330} farge={FARGE.asherah}>
                        Dyrket i flere tusen år
                    </Kort>
                    <Kort synlig={beat === 4} venstre={560} topp={330} bredde={400} farge={FARGE.rod}>
                        Begge steder: «Yahweh og hans Asherah»
                    </Kort>
                    <Kort synlig={beat >= 5} venstre={560} topp={400} bredde={400} farge={FARGE.asherah}>
                        Stadig flere forskere: kanskje Yahwehs kone i kongetiden
                    </Kort>
                </>
            )}
            {modus === 'egypt' && (
                <>
                    <Kort synlig={beat >= 1 && beat <= 2} venstre={620} topp={130} bredde={340} farge="#92400e">
                        Akhenaten styrte ca. 1352 til 1336 fvt.
                    </Kort>
                    <Kort synlig={beat === 2} venstre={620} topp={250} bredde={340} farge="#92400e">
                        Solskiven Aten: den eneste tillatte guden
                    </Kort>
                    <Kort synlig={beat >= 4} venstre={40} topp={130} bredde={360} farge="#92400e">
                        Noen: verdens første monoteist
                    </Kort>
                    <Kort synlig={beat >= 4} venstre={40} topp={420} bredde={360} farge={FARGE.blaa}>
                        Forskere: han lånte også trekk fra andre egyptiske guder
                    </Kort>
                </>
            )}
            {modus === 'babylon' && (
                <>
                    <Kort synlig={beat === 1} venstre={560} topp={400} bredde={360} farge={FARGE.rod}>
                        Krisen formet troen
                    </Kort>
                    <Kort synlig={beat >= 2} venstre={30} topp={120} bredde={300} farge="#b45309">
                        Akhenaten: ovenfra, overlevde ikke ham
                    </Kort>
                    <Kort synlig={beat >= 3} venstre={560} topp={430} bredde={360} farge={FARGE.gronn}>
                        Yahweh-troen: nedenfra, dype røtter
                    </Kort>
                </>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
