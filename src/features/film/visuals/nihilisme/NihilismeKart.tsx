import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Flate, Kort, Overskrift, Vis } from './felles';
import { FONT } from './maal';

/**
 * Europa på 1800-tallet: romanen fra 1862, de radikale bevegelsene i Russland, kirkene som
 * står for at moralen kommer fra Gud, og vitenskapen som vokser mens kirkene blekner. Byene er
 * bare plasser for symbolene, ikke steder artikkelen nevner.
 */

type LngLat = [number, number];

const SV: LngLat = [-11, 35];
const NO: LngLat = [60, 66];
const RUSSLAND = '643';

const STEDER: LngLat[] = [
    [2.3, 48.9],
    [13.4, 52.5],
    [12.5, 41.9],
    [-3.7, 40.4],
    [-1.5, 52.6],
    [16.4, 48.2],
    [16, 60.2],
    [21, 52.2],
    [37.6, 55.8],
    [30.3, 59.9],
];

const Land = memo(function Land({ geographies, sti, russland }: { geographies: GeoFeature[]; sti: GeoPath; russland: boolean }) {
    return (
        <>
            {geographies.map((g, i) => {
                const ru = String(g.id) === RUSSLAND;
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={ru && russland ? '#fca5a5' : '#efe7d4'}
                        stroke="#a8a08a"
                        strokeWidth={1.5}
                    />
                );
            })}
        </>
    );
});

function Kirke({ x, y, falmet }: { x: number; y: number; falmet: boolean }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: falmet ? 0.22 : 1 }} transition={{ duration: 1.2 }}>
            <g transform={`translate(${x} ${y})`}>
                <rect x={-18} y={-30} width={36} height={30} fill="#7c2d12" />
                <path d="M -24 -30 L 0 -56 L 24 -30 Z" fill="#9a3412" />
                <rect x={-3} y={-82} width={6} height={28} fill="#7c2d12" />
                <rect x={-11} y={-74} width={22} height={6} fill="#7c2d12" />
            </g>
        </motion.g>
    );
}

function Kolbe({ x, y, forsinkelse }: { x: number; y: number; forsinkelse: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: forsinkelse }}>
            <g transform={`translate(${x + 34} ${y})`}>
                <path d="M -8 -56 L -8 -34 L -24 -4 Q -26 2 -20 2 L 20 2 Q 26 2 24 -4 L 8 -34 L 8 -56 Z" fill="#dbeafe" stroke="#1d4ed8" strokeWidth={4} />
                <path d="M -18 -12 L 18 -12 L 22 -2 L -22 -2 Z" fill="#3b82f6" />
            </g>
        </motion.g>
    );
}

export function NihilismeKart({ beat }: VisualProps) {
    const { geographies } = useFilmVerden();
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [40, 140],
                    [1560, 880],
                ],
                { type: 'MultiPoint', coordinates: [SV, NO] } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const [rx, ry] = p([46, 57]);

    const overskrift = ['Europa på 1800-tallet', 'Ordet slår gjennom: 1862', 'Radikale bevegelser i Russland', 'Mange mente: moralen kom fra Gud', 'Vitenskapen vokser'][Math.min(beat, 4)];

    return (
        <Flate bakgrunn="#bcd4e4">
            <Land geographies={geographies} sti={sti} russland={beat >= 2} />

            {beat >= 3 &&
                STEDER.map((s, i) => {
                    const [x, y] = p(s);
                    return <Kirke key={i} x={x} y={y} falmet={beat >= 4} />;
                })}
            {beat >= 4 &&
                STEDER.map((s, i) => {
                    const [x, y] = p(s);
                    return <Kolbe key={i} x={x} y={y} forsinkelse={i * 0.15} />;
                })}

            {/* Romanen */}
            <Vis vis={beat >= 1 && beat <= 2}>
                <g transform="translate(260 520)">
                    <rect x={-150} y={-110} width={300} height={220} rx={12} fill="#7f1d1d" />
                    <rect x={-136} y={-96} width={272} height={192} rx={8} fill="none" stroke="#fcd34d" strokeWidth={3} />
                    <text x={0} y={-30} textAnchor="middle" fontSize={36} fontWeight={800} fill="#fef3c7" style={FONT}>
                        Fedre og
                    </text>
                    <text x={0} y={16} textAnchor="middle" fontSize={36} fontWeight={800} fill="#fef3c7" style={FONT}>
                        sønner
                    </text>
                    <text x={0} y={70} textAnchor="middle" fontSize={28} fontWeight={700} fill="#fcd34d" style={FONT}>
                        Turgenev, 1862
                    </text>
                </g>
            </Vis>
            <Vis vis={beat >= 2 && beat <= 2}>
                <Kort x={rx} y={ry} tekst="Russland" str={36} farge="#ffffff" kant="#dc2626" tekstFarge="#7f1d1d" />
            </Vis>
            <Vis vis={beat === 3}>
                <Kort x={420} y={830} tekst="Det Gud bestemte, var sant for alle" str={30} farge="#fff7ed" kant="#9a3412" tekstFarge="#7c2d12" />
            </Vis>
            <Vis vis={beat >= 4}>
                <Kort x={300} y={280} tekst="Hva skjer med moralen?" str={36} farge="#0f172a" kant="#0f172a" tekstFarge="#ffffff" />
            </Vis>

            <Overskrift tekst={overskrift} />
        </Flate>
    );
}
