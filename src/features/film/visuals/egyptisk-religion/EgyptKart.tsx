import { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Kartet over Egypt og Nilen.
 * - `riket`: Egypt, Nilen tegnes opp, og hovedtemplene i Heliopolis, Theben og på Philae.
 * - `slutt`: et videre kart. Kristendommen i romertiden, Philae stenges i 550, Iset i
 *   Romerriket og zoroastrismen i Persia. Ingen piler: artikkelen sier ikke hvilken vei
 *   noe gikk.
 *
 * Nilen er tegnet for hånd med noen få punkter (omtrentlig).
 */

type Modus = 'riket' | 'slutt';
type LngLat = [number, number];

const HAV = '#bcd6ea';
const LAND = '#efe3c6';
const KANT = '#c2ad86';
const EGYPT_ID = '818';

const UTSNITT: Record<Modus, Utsnitt> = {
    riket: [
        [20, 21.5],
        [42, 32.8],
    ],
    slutt: [
        [3, 20],
        [63, 48],
    ],
};

const NILEN: LngLat[] = [
    [32.9, 21.6],
    [32.9, 24.09],
    [32.95, 24.47],
    [32.87, 24.98],
    [32.55, 25.29],
    [32.64, 25.69],
    [32.72, 26.16],
    [32.24, 26.05],
    [31.69, 26.56],
    [31.18, 27.18],
    [30.75, 28.1],
    [31.1, 29.07],
    [31.24, 30.04],
];
const ROSETTA: LngLat[] = [
    [31.24, 30.04],
    [30.9, 30.6],
    [30.42, 31.4],
];
const DAMIETTA: LngLat[] = [
    [31.24, 30.04],
    [31.4, 30.8],
    [31.81, 31.42],
];

const STEDER: Record<string, { ll: LngLat; dx: number; dy: number; anker: 'start' | 'end' }> = {
    Heliopolis: { ll: [31.31, 30.13], dx: 34, dy: -14, anker: 'start' },
    Theben: { ll: [32.64, 25.7], dx: 34, dy: 12, anker: 'start' },
    Philae: { ll: [32.885, 24.025], dx: 34, dy: 30, anker: 'start' },
    Roma: { ll: [12.5, 41.9], dx: 0, dy: -36, anker: 'start' },
    Persia: { ll: [52.9, 29.9], dx: 0, dy: -36, anker: 'start' },
};

const OVERSKRIFT: Record<Modus, string[]> = {
    riket: [
        'Egypt: de første kongeslektene, ca. 2900 fvt.',
        'Religionen vokste fram langs Nilen',
        'Heliopolis: solguden Ra',
        'Theben: guden Amon',
        'Philae: gudinnen Iset',
    ],
    slutt: [
        'Romertiden: kristendommen presser religionen ut',
        'År 550: det siste store tempelet stenges',
        'Iset ble dyrket i Romerriket',
        'Lignende tanker om dommen',
    ],
};

function idFor(g: unknown) {
    return String((g as { id?: string | number }).id ?? '').padStart(3, '0');
}

export function EgyptKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'riket';
    const utsnitt = UTSNITT[modus];
    const { geographies } = useFilmVerden(modus === 'riket' ? utsnitt : undefined);
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [20, 110],
                    [B - 20, H - 10],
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

    const riket = modus === 'riket';
    const nilSynlig = !riket || beat >= 1;
    const egyptFarge = riket && beat === 0 ? '#f6d995' : LAND;
    const tekster = OVERSKRIFT[modus];

    const sted = (navn: string, synlig: boolean, farge: string = FARGE.blekk) => {
        const s = STEDER[navn];
        const q = p(s.ll);
        return (
            <Vis key={navn} synlig={synlig}>
                <circle
                    cx={q[0]}
                    cy={q[1]}
                    r={riket ? 15 : 13}
                    fill={farge}
                    stroke="#fff"
                    strokeWidth={5}
                />
                <Tekst
                    x={q[0] + s.dx}
                    y={q[1] + s.dy}
                    storrelse={riket ? 42 : 36}
                    anker={s.anker}
                    farge={farge}
                >
                    {navn}
                </Tekst>
            </Vis>
        );
    };

    return (
        <Flate bakgrunn={HAV}>
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                <defs>
                    <filter id="egypt-sky" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation={riket ? 30 : 12} />
                    </filter>
                </defs>
                {geographies.map((g, i) => (
                    <motion.path
                        key={i}
                        d={sti(g as never) ?? ''}
                        initial={false}
                        animate={{ fill: idFor(g) === EGYPT_ID ? egyptFarge : LAND }}
                        transition={{ duration: 0.9 }}
                        stroke={KANT}
                        strokeWidth={1.5}
                    />
                ))}
                {/* Det grønne beltet langs Nilen: uskarpt, ingen skarp grense */}
                <Vis synlig={riket && beat >= 1}>
                    <path
                        d={linje(NILEN)}
                        stroke="#65a30d"
                        strokeWidth={60}
                        fill="none"
                        opacity={0.35}
                        filter="url(#egypt-sky)"
                    />
                </Vis>
                {nilSynlig &&
                    [NILEN, ROSETTA, DAMIETTA].map((elv, i) => (
                        <motion.path
                            key={i}
                            d={linje(elv)}
                            fill="none"
                            stroke={FARGE.nil}
                            strokeWidth={riket ? 9 : 4}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: riket ? 0 : 1 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.8, delay: i === 0 ? 0 : 1.6 }}
                        />
                    ))}
                {riket && (
                    <>
                        <Tekst
                            x={p([30.2, 26.5])[0]}
                            y={p([30.2, 26.5])[1]}
                            storrelse={40}
                            farge={FARGE.nil}
                            anker="end"
                            synlig={beat >= 1}
                        >
                            Nilen
                        </Tekst>
                        <Tekst
                            x={p([27, 24])[0]}
                            y={p([27, 24])[1]}
                            storrelse={54}
                            farge="#92400e"
                            synlig={beat === 0}
                        >
                            Egypt
                        </Tekst>
                        {sted('Heliopolis', beat >= 2, beat === 2 ? '#b45309' : FARGE.blekk)}
                        {sted('Theben', beat >= 3, beat === 3 ? '#b45309' : FARGE.blekk)}
                        {sted('Philae', beat >= 4, beat === 4 ? '#b45309' : FARGE.blekk)}
                    </>
                )}
                {!riket && (
                    <>
                        <Tekst
                            x={p([29.5, 26.5])[0]}
                            y={p([29.5, 26.5])[1]}
                            storrelse={40}
                            farge="#92400e"
                            anker="end"
                        >
                            Egypt
                        </Tekst>
                        {sted('Philae', beat >= 1, beat === 1 ? FARGE.rod : FARGE.blekk)}
                        {sted('Roma', beat >= 2, beat === 2 ? '#b45309' : FARGE.blekk)}
                        {sted('Persia', beat >= 3, beat === 3 ? '#b45309' : FARGE.blekk)}
                    </>
                )}
            </svg>
            {!riket && (
                <>
                    <Kort synlig={beat === 0} venstre={560} topp={330} bredde={280} farge="#1d4ed8">
                        Langsomt, ikke brått
                    </Kort>
                    <Kort
                        synlig={beat === 1}
                        venstre={560}
                        topp={400}
                        bredde={280}
                        farge={FARGE.rod}
                    >
                        Tempelet for Iset på Philae stenges i 550
                    </Kort>
                    <Kort synlig={beat === 2} venstre={60} topp={360} bredde={300} farge="#b45309">
                        Iset ble dyrket i Romerriket i flere hundre år
                    </Kort>
                    <Kort synlig={beat === 3} venstre={600} topp={130} bredde={360} farge="#b45309">
                        Zoroastrismen i Persia: en lignende dom. Kristendommen: læren om frelse
                    </Kort>
                </>
            )}
            {riket && (
                <Kort synlig={beat >= 2} venstre={40} topp={150} bredde={300} farge="#b45309">
                    {beat === 2 && 'Ra: solguden, hovedtempel i Heliopolis'}
                    {beat === 3 && 'Amon: hovedtempel i Theben'}
                    {beat >= 4 && 'Iset: tempel på øya Philae'}
                </Kort>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
