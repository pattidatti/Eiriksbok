import { memo, useMemo } from 'react';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Flate, Kort, Overskrift, Vis } from './felles';
import { FONT, KONGE, STORTING } from './maal';

/**
 * Unionen med Sverige i årene før 1884: to land, én konge. Norge og Sverige fargelegges,
 * kronen legges over begge, og til slutt får Norge sitt eget kort: egen regjering, eget
 * Storting, egne lover. Christiania er bare et punkt.
 */

type LngLat = [number, number];

const UTSNITT: Utsnitt = [
    [-2, 54],
    [36, 71.5],
];
const NORGE = '578';
const SVERIGE = '752';
const CHRISTIANIA: LngLat = [10.75, 59.91];

const Land = memo(function Land({
    geographies,
    sti,
    union,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    union: boolean;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String(g.id);
                const fyll =
                    id === NORGE ? '#f0a38a' : id === SVERIGE && union ? '#e7cf7d' : '#efe7d4';
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={fyll}
                        stroke="#8a826c"
                        strokeWidth={1.6}
                    />
                );
            })}
        </>
    );
});

function Krone({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path
                d="M -60 20 L -60 -30 L -30 0 L 0 -44 L 30 0 L 60 -30 L 60 20 Z"
                fill="#facc15"
                stroke="#a16207"
                strokeWidth={5}
            />
            <circle cx={0} cy={-44} r={8} fill={KONGE} />
        </g>
    );
}

export function RiksrettenKart({ beat }: VisualProps) {
    const { geographies } = useFilmVerden(UTSNITT);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [300, 120],
                    [1300, 890],
                ],
                {
                    type: 'MultiPoint',
                    coordinates: [
                        [4.5, 57.6],
                        [31.5, 71.2],
                    ],
                } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const [cx, cy] = p(CHRISTIANIA);
    const [nx, ny] = p([9, 62]);
    const [sx, sy] = p([15.5, 62.5]);

    const overskrift = [
        'Norge i union med Sverige',
        'Felles konge og utenrikspolitikk',
        'Kongen: Oscar 2.',
        'Norge styrer seg selv innenlands',
    ][Math.min(beat, 3)];

    return (
        <Flate bakgrunn="#bcd4e4">
            <Land geographies={geographies} sti={sti} union />

            {/* Landnavn */}
            <Vis vis={beat <= 2}>
                <text
                    x={nx - 20}
                    y={ny}
                    textAnchor="middle"
                    fontSize={42}
                    fontWeight={800}
                    fill="#7c2d12"
                    style={FONT}
                >
                    NORGE
                </text>
            </Vis>
            <text
                x={sx + 10}
                y={sy}
                textAnchor="middle"
                fontSize={42}
                fontWeight={800}
                fill="#713f12"
                style={FONT}
            >
                SVERIGE
            </text>

            {/* Kronen over begge land */}
            <Vis vis={beat >= 1}>
                <Krone x={(nx + sx) / 2} y={Math.min(ny, sy) - 150} s={1.1} />
                <Kort
                    x={1290}
                    y={700}
                    linjer={['Felles for begge:', 'kongen', 'politikken mot andre land']}
                    str={34}
                    kant={KONGE}
                />
            </Vis>
            <Vis vis={beat >= 2}>
                <Kort
                    x={(nx + sx) / 2}
                    y={Math.min(ny, sy) - 240}
                    linjer={['Kong Oscar 2.']}
                    str={38}
                    farge={KONGE}
                    kant={KONGE}
                    tekstFarge="#ffffff"
                />
            </Vis>

            {/* Norges eget */}
            <Vis vis={beat >= 3}>
                <circle cx={cx} cy={cy} r={13} fill="#0f172a" stroke="#ffffff" strokeWidth={4} />
                <text
                    x={cx + 22}
                    y={cy + 46}
                    fontSize={36}
                    fontWeight={800}
                    fill="#0f172a"
                    style={FONT}
                >
                    Christiania
                </text>
                <Kort
                    x={260}
                    y={560}
                    linjer={['Bare Norge:', 'egen regjering', 'eget Storting', 'egne lover']}
                    str={36}
                    kant={STORTING}
                />
            </Vis>

            <Overskrift tekst={overskrift} />
        </Flate>
    );
}
