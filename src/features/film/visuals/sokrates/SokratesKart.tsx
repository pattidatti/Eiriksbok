import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { B, H, BLEKK, ROD } from './felles2d';
import { Etikett, Figur, Overskrift, Vis } from './SokratesDeler';

/**
 * Kartet over Hellas i rettssak-kapitlet: Aten er byen som anklager Sokrates. Bare byen er
 * merket (et punkt), ikke dagens Hellas som stat, for Aten var en bystat. Ingen andre byer
 * eller fronter: artikkelen sier bare at Aten tapte peloponneskrigen, ikke hvor den sto.
 */

type LngLat = [number, number];

const UTSNITT: [LngLat, LngLat] = [
    [17, 34.6],
    [31, 42.2],
];
const ATEN: LngLat = [23.73, 37.98];
const HAV = '#bcd8e8';

const TITLER = [
    'Atens ledere: en farlig provokatør',
    'Han lærte de unge å spørre',
    'Aten tapte krigen',
    '399 før Kristus: anklaget',
];

export function SokratesKart({ beat }: VisualProps<Record<string, never>>) {
    const { geographies } = useFilmVerden(UTSNITT);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: UTSNITT } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const [ax, ay] = proj(ATEN) as [number, number];
    const tapt = beat >= 2;
    const tittel = TITLER[Math.min(beat, 3)];

    return (
        <div className="absolute inset-0" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <rect x={0} y={0} width={B} height={H} fill={HAV} />
                <g>
                    {geographies.map((g, i) => (
                        <path
                            key={i}
                            d={sti(g as never) ?? ''}
                            fill="#e9dcb8"
                            stroke="#a8946a"
                            strokeWidth={1.5}
                        />
                    ))}
                </g>

                {/* Aten: punktet alene, ikke landet rundt */}
                <motion.circle
                    cx={ax}
                    cy={ay}
                    r={70}
                    initial={false}
                    animate={{ opacity: tapt ? 0.45 : 0.25 }}
                    fill={tapt ? '#7f1d1d' : '#f59e0b'}
                />
                <circle
                    cx={ax}
                    cy={ay}
                    r={18}
                    fill={tapt ? '#7f1d1d' : ROD}
                    stroke="#fff"
                    strokeWidth={5}
                />
                <text
                    x={ax + 34}
                    y={ay + 14}
                    fontSize={44}
                    fontWeight={900}
                    fill={BLEKK}
                    stroke="#fff"
                    strokeWidth={8}
                    paintOrder="stroke"
                >
                    Aten
                </text>

                <Vis vis={beat === 0}>
                    <Etikett
                        x={ax - 20}
                        y={ay - 190}
                        tekst="Atens ledere: Sokrates skaper uro"
                        farge={ROD}
                        str={36}
                    />
                </Vis>
                <Vis vis={beat === 1}>
                    {[-150, -60, 30].map((dx, i) => (
                        <motion.g
                            key={dx}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 + i * 0.3 }}
                        >
                            <Figur x={ax + dx} y={ay + 230} farge="#3f6f6a" skala={0.55} />
                            <text
                                x={ax + dx}
                                y={ay + 82}
                                textAnchor="middle"
                                fontSize={48}
                                fontWeight={900}
                                fill="#1d4ed8"
                            >
                                ?
                            </text>
                        </motion.g>
                    ))}
                    <Etikett
                        x={ax - 20}
                        y={ay - 190}
                        tekst="Lederne: truer ordenen i samfunnet"
                        str={36}
                        farge={ROD}
                        forsinkelse={0.8}
                    />
                </Vis>
                <Vis vis={beat === 2}>
                    <Etikett
                        x={ax - 20}
                        y={ay - 250}
                        tekst="Nederlag i peloponneskrigen"
                        farge={BLEKK}
                        str={36}
                    />
                    <Etikett
                        x={ax - 20}
                        y={ay - 160}
                        tekst="Aten vil ha noen å skylde på"
                        str={34}
                        farge={ROD}
                        forsinkelse={0.7}
                    />
                </Vis>
                <Vis vis={beat >= 3}>
                    <Etikett
                        x={ax - 20}
                        y={ay - 250}
                        tekst="Anklage: ført ungdommen på villspor"
                        str={34}
                        farge={ROD}
                    />
                    <Etikett
                        x={ax - 20}
                        y={ay - 160}
                        tekst="Anklage: fornektet gudene"
                        str={34}
                        farge={ROD}
                        forsinkelse={0.6}
                    />
                </Vis>
            </svg>
            <Flate>
                <Overskrift tekst={tittel} />
            </Flate>
        </div>
    );
}
