import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Kort, Rein, Tittel, Vis } from './felles2d';
import { GRONN, ROD } from './farger';

/**
 * Kart over Fosen til Fosen-filmen. Beat 0 viser Sør-Norge med Fosen ringet inn i Trøndelag,
 * så zoomer kartet inn på halvøya (to lag som tones over i hverandre, ikke en transform) og
 * merker de to reindriftsgruppene. Artikkelen sier ikke hvor grensen mellom dem går, så de får
 * bare et navn og en rein, ingen områder.
 */

type LngLat = [number, number];

const HAV = '#cfe3ef';
const KANT = '#b9ad92';
const NORGE = '578';

/** Det vide utsnittet (Sør-Norge). Det fine kartet lastes for dette, og brukes i begge lag. */
const VIDT: Utsnitt = [
    [3, 57.6],
    [21, 66.6],
];
const NAERT: Utsnitt = [
    [8.0, 63.3],
    [12.2, 64.7],
];

const FOSEN: LngLat = [10.05, 63.98];
const TRONDELAG: LngLat = [11.6, 63.3];
const NORD: LngLat = [10.65, 64.33];
const SOR: LngLat = [9.85, 63.72];

function lagProj(u: Utsnitt) {
    return geoMercator().fitExtent(
        [
            [40, 40],
            [1560, 880],
        ],
        { type: 'MultiPoint', coordinates: u } as never
    );
}

export function FosenKart({ beat }: VisualProps) {
    const { geographies } = useFilmVerden(VIDT);
    const vid = useMemo(() => lagProj(VIDT), []);
    const naer = useMemo(() => lagProj(NAERT), []);
    const stiVid = useMemo(() => geoPath(vid), [vid]);
    const stiNaer = useMemo(() => geoPath(naer), [naer]);
    const zoom = beat >= 1;

    const tittel = [
        'Fosen, en halvøy i Trøndelag',
        'To sørsamiske familiegrupper',
        'Sijte og siida',
    ][Math.min(beat, 2)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <motion.g animate={{ opacity: zoom ? 0 : 1 }} transition={{ duration: 0.9 }}>
                    <Land geographies={geographies} sti={stiVid} />
                </motion.g>
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: zoom ? 1 : 0 }}
                    transition={{ duration: 0.9 }}
                >
                    <Land geographies={geographies} sti={stiNaer} />
                </motion.g>

                <AnimatePresence>{!zoom && <Oversikt key="vid" proj={vid} />}</AnimatePresence>
                {zoom && <Naert beat={beat} proj={naer} />}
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

function Oversikt({ proj }: { proj: GeoProjection }) {
    const [fx, fy] = proj(FOSEN) as [number, number];
    const [tx, ty] = proj(TRONDELAG) as [number, number];
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <text
                x={tx}
                y={ty}
                textAnchor="start"
                fontSize={40}
                fontWeight={800}
                fill="#78716c"
                stroke="#ffffff"
                strokeWidth={8}
                paintOrder="stroke"
            >
                Trøndelag
            </text>
            <circle cx={fx} cy={fy} r={34} fill="none" stroke={ROD} strokeWidth={6}>
                <animate attributeName="r" from="70" to="34" dur="1.2s" fill="freeze" />
            </circle>
            <text
                x={fx - 52}
                y={fy + 14}
                textAnchor="end"
                fontSize={48}
                fontWeight={900}
                fill={ROD}
                stroke="#ffffff"
                strokeWidth={9}
                paintOrder="stroke"
            >
                Fosen
            </text>
        </motion.g>
    );
}

function Naert({ beat, proj }: { beat: number; proj: GeoProjection }) {
    const [nx, ny] = proj(NORD) as [number, number];
    const [sx, sy] = proj(SOR) as [number, number];
    const [fx, fy] = proj(FOSEN) as [number, number];
    return (
        <>
            <Vis nar={beat === 1} forsinkelse={0.6}>
                <text
                    x={fx}
                    y={fy + 16}
                    textAnchor="middle"
                    fontSize={64}
                    fontWeight={900}
                    fill="#a8a29e"
                    opacity={0.7}
                >
                    FOSEN
                </text>
            </Vis>
            <Vis nar forsinkelse={0.9}>
                <Rein x={nx - 40} y={ny + 10} skala={0.8} />
                <text
                    x={nx + 40}
                    y={ny - 10}
                    fontSize={44}
                    fontWeight={900}
                    fill={GRONN}
                    stroke="#ffffff"
                    strokeWidth={9}
                    paintOrder="stroke"
                >
                    Nord-Fosen siida
                </text>
            </Vis>
            <Vis nar forsinkelse={1.4}>
                <Rein x={sx + 40} y={sy + 10} skala={0.8} speil />
                <text
                    x={sx - 40}
                    y={sy + 70}
                    textAnchor="end"
                    fontSize={44}
                    fontWeight={900}
                    fill={GRONN}
                    stroke="#ffffff"
                    strokeWidth={9}
                    paintOrder="stroke"
                >
                    Sør-Fosen sijte
                </text>
            </Vis>
            <Vis nar={beat >= 2} forsinkelse={0.4}>
                <Kort
                    x={900}
                    y={600}
                    linjer={[
                        'Sijte / siida: reineiere som',
                        'bruker de samme beitene sammen',
                        'Sijte: sørsamisk',
                        'Siida: nordsamisk',
                    ]}
                    farge={GRONN}
                    fs={30}
                />
            </Vis>
        </>
    );
}
