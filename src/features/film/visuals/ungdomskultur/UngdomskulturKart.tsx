import { useMemo } from 'react';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoProjection } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Figur, Kort, Overskrift, Vis } from './felles';

/**
 * Kartene i ungdomskulturfilmen (SVG 1600x900). Tre moduser:
 * - stiler: Nord-Europa. England med teddy boys, mods, skinheads og punkere,
 *   så Norge, Sverige og Finland med rånerne.
 * - birmingham: Storbritannia. Forskerne i Birmingham og kritikken de fikk.
 * - glokal: verden. En gamer i Bodø med spillere fra hele verden, og dialekten i friminuttet.
 */

type Modus = 'stiler' | 'birmingham' | 'glokal';

const B = 1600;
const H = 900;
const HAV = '#cfe3f1';
const LAND = '#efe9dc';
const ROD = '#dc2626';
const BLA = '#1d4ed8';
const LILLA = '#7c3aed';

const STORBRITANNIA = '826';
const NORDEN = ['578', '752', '246'];

const UTSNITT: Record<Modus, Utsnitt | undefined> = {
    stiler: [
        [-14, 47],
        [34, 71],
    ],
    birmingham: [
        [-9, 49.6],
        [3, 59],
    ],
    glokal: undefined,
};

function idFor(g: unknown) {
    return String((g as { id?: string | number }).id ?? '').padStart(3, '0');
}

function lagProjeksjon(modus: Modus): GeoProjection {
    if (modus === 'glokal') {
        return geoNaturalEarth1().fitExtent(
            [
                [40, 180],
                [1560, 980],
            ],
            { type: 'Sphere' } as never
        );
    }
    if (modus === 'birmingham') {
        return geoMercator().fitExtent(
            [
                [500, 130],
                [1100, 880],
            ],
            rammePunkter([-9, 49.6], [3, 59]) as never
        );
    }
    return geoMercator().fitExtent(
        [
            [380, 120],
            [1220, 880],
        ],
        rammePunkter([-14, 47], [34, 71]) as never
    );
}

const BIRMINGHAM: [number, number] = [-1.89, 52.48];
const BODO: [number, number] = [14.4, 67.28];
/** Tenkte medspillere rundt i verden. Ingen steder er nevnt i artikkelen, de viser bare «hele verden». */
const SPILLERE: [number, number][] = [
    [-74, 41],
    [-47, -15],
    [28, -26],
    [77, 23],
    [139, 36],
    [151, -34],
    [-118, 34],
];

function Prikk({ x, y, farge }: { x: number; y: number; farge: string }) {
    return <circle cx={x} cy={y} r={14} fill={farge} stroke="#ffffff" strokeWidth={5} />;
}

const OVERSKRIFT: Record<Modus, string[]> = {
    stiler: ['Subkulturer: noen eksempler', 'England', 'Senere', 'Norge, Sverige og Finland'],
    birmingham: [
        'Birmingham, 1960- og 1970-tallet',
        'Forskerne: stilen er protest',
        'Kritikk, blant annet: jentene',
        'Kritikk, blant annet: klasse',
    ],
    glokal: ['Nye ord', 'Glokal = global + lokal', 'Bodø og hele verden', 'Friminuttet i Bodø'],
};

export function UngdomskulturKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'stiler';
    const utsnitt = UTSNITT[modus];
    const { geographies } = useFilmVerden(utsnitt);
    const projeksjon = useMemo(() => lagProjeksjon(modus), [modus]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const land = useMemo(
        () =>
            (geographies ?? []).map((g) => ({
                id: idFor(g),
                d: sti(g as never) ?? '',
            })),
        [geographies, sti]
    );

    const fyll = (id: string) => {
        if (modus === 'stiler') {
            if (id === STORBRITANNIA && beat >= 1) return ROD;
            if (NORDEN.includes(id) && beat >= 3) return BLA;
        }
        if (modus === 'birmingham' && id === STORBRITANNIA) return '#e7d3b8';
        return LAND;
    };

    const p = (ll: [number, number]) => projeksjon(ll) ?? [0, 0];
    const liste = OVERSKRIFT[modus];

    return (
        <div className="absolute inset-0" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <clipPath id="ungdom-kart-klipp">
                        <rect x={0} y={0} width={B} height={H} />
                    </clipPath>
                </defs>
                {modus === 'glokal' && (
                    <path d={sti({ type: 'Sphere' } as never) ?? ''} fill={HAV} stroke="#94a3b8" />
                )}
                <g clipPath="url(#ungdom-kart-klipp)">
                    {land.map((l, i) => (
                        <path
                            key={i}
                            d={l.d}
                            fill={fyll(l.id)}
                            stroke="#ffffff"
                            strokeWidth={1.2}
                            style={{ transition: 'fill 0.8s' }}
                        />
                    ))}
                </g>

                {modus === 'stiler' && (
                    <>
                        <Vis nar={beat >= 1}>
                            <Kort
                                x={260}
                                y={430}
                                linjer={['England:', 'teddy boys', 'mods', 'skinheads', 'punkere']}
                                kant={ROD}
                                storrelse={34}
                            />
                        </Vis>
                        <Vis nar={beat >= 2}>
                            <Kort
                                x={260}
                                y={760}
                                linjer={['Senere:', 'goth, emo og hiphop']}
                                kant={LILLA}
                                storrelse={32}
                            />
                        </Vis>
                        <Vis nar={beat >= 3}>
                            <Kort
                                x={1370}
                                y={300}
                                linjer={[
                                    'Norge, Sverige',
                                    'og Finland:',
                                    'rånere, en',
                                    'subkultur',
                                    'rundt biler',
                                ]}
                                kant={BLA}
                                storrelse={32}
                            />
                        </Vis>
                    </>
                )}

                {modus === 'birmingham' && (
                    <>
                        {(() => {
                            const [x, y] = p(BIRMINGHAM);
                            return (
                                <g>
                                    <Prikk x={x} y={y} farge={ROD} />
                                    <text
                                        x={x - 26}
                                        y={y + 12}
                                        textAnchor="end"
                                        fontSize={38}
                                        fontWeight={900}
                                        fill="#0f172a"
                                        stroke="#ffffff"
                                        strokeWidth={7}
                                        paintOrder="stroke"
                                    >
                                        Birmingham
                                    </text>
                                </g>
                            );
                        })()}
                        <Kort
                            x={1340}
                            y={250}
                            linjer={['Forskere studerer', 'ungdom fra', 'arbeiderklassen']}
                            kant={ROD}
                            storrelse={32}
                        />
                        <Vis nar={beat >= 1}>
                            <Kort
                                x={1340}
                                y={470}
                                linjer={[
                                    'Forskerne mente:',
                                    'stilen er en',
                                    'protest mot samfunnet',
                                ]}
                                kant="#0f172a"
                                storrelse={30}
                            />
                        </Vis>
                        <Vis nar={beat >= 2}>
                            <g>
                                {[0, 1, 2, 3, 4].map((i) => (
                                    <g key={i} opacity={i === 1 || i === 3 ? 0.15 : 1}>
                                        <Figur
                                            x={170 + i * 70}
                                            y={330}
                                            h={110}
                                            farge={i === 1 || i === 3 ? LILLA : '#475569'}
                                        />
                                    </g>
                                ))}
                                <Kort
                                    x={310}
                                    y={440}
                                    linjer={['Kritikk: jentene', 'nesten usynlige']}
                                    kant={LILLA}
                                    storrelse={30}
                                />
                            </g>
                        </Vis>
                        <Vis nar={beat >= 3}>
                            <Kort
                                x={1340}
                                y={700}
                                linjer={[
                                    'Kritikk: for mye vekt',
                                    'på hvilken klasse',
                                    'de kom fra',
                                ]}
                                kant={LILLA}
                                storrelse={30}
                            />
                        </Vis>
                    </>
                )}

                {modus === 'glokal' &&
                    (() => {
                        const [bx, by] = p(BODO);
                        return (
                            <g>
                                <Vis nar={beat >= 2}>
                                    {SPILLERE.map((s, i) => {
                                        const [x, y] = p(s);
                                        return (
                                            <g key={i}>
                                                <path
                                                    d={
                                                        sti({
                                                            type: 'LineString',
                                                            coordinates: [BODO, s],
                                                        } as never) ?? ''
                                                    }
                                                    fill="none"
                                                    stroke={LILLA}
                                                    strokeWidth={4}
                                                    opacity={0.8}
                                                />
                                                <Prikk x={x} y={y} farge={LILLA} />
                                            </g>
                                        );
                                    })}
                                </Vis>
                                <Vis nar={beat >= 1}>
                                    <Prikk x={bx} y={by} farge={ROD} />
                                    <text
                                        x={bx - 24}
                                        y={by + 10}
                                        textAnchor="end"
                                        fontSize={36}
                                        fontWeight={900}
                                        fill="#0f172a"
                                        stroke="#ffffff"
                                        strokeWidth={7}
                                        paintOrder="stroke"
                                    >
                                        Bodø
                                    </text>
                                </Vis>
                                {beat === 0 && (
                                    <g>
                                        {['Livsstil', 'Stamme', 'Scene'].map((o, i) => (
                                            <Vis key={o} nar forsinkelse={0.3 + i * 0.4}>
                                                <Kort
                                                    x={400 + i * 400}
                                                    y={780}
                                                    linjer={[o]}
                                                    kant={LILLA}
                                                    storrelse={44}
                                                />
                                            </Vis>
                                        ))}
                                    </g>
                                )}
                                <Vis nar={beat === 1}>
                                    <Kort
                                        x={800}
                                        y={780}
                                        linjer={['Global (hele verden) + lokal (der du bor)']}
                                        kant={LILLA}
                                        storrelse={38}
                                    />
                                </Vis>
                                <Vis nar={beat === 2}>
                                    <Kort
                                        x={800}
                                        y={800}
                                        linjer={['Et nettsamfunn med spillere fra hele verden']}
                                        kant={LILLA}
                                        storrelse={36}
                                    />
                                </Vis>
                                <Vis nar={beat >= 3}>
                                    <Kort
                                        x={1160}
                                        y={300}
                                        linjer={['I friminuttet:', 'spillet på egen dialekt']}
                                        kant={ROD}
                                        storrelse={34}
                                    />
                                    <Kort
                                        x={800}
                                        y={800}
                                        linjer={[
                                            'Ideen fra hele verden, gjort til sin egen der de bor',
                                        ]}
                                        kant={LILLA}
                                        storrelse={32}
                                    />
                                </Vis>
                            </g>
                        );
                    })()}
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
            {modus === 'birmingham' && utsnitt && (
                <Oversiktskart utsnitt={utsnitt} plassering="nede-venstre" etikett="Europa" />
            )}
        </div>
    );
}
