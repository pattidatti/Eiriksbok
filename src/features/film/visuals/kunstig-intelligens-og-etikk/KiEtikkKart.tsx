import { memo, useMemo } from 'react';
import { geoConicConformal, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { rammePunkter } from '../../kart/grenser';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Overskrift, Vis } from './felles';
import { FONT } from './verktoy';

/**
 * KI-forordningen: EU-landene i 2024 på kartet, og trappa som deler KI inn etter hvor farlig
 * bruken er (forbudt, høy risiko, merking). Til slutt Norge, som følger de samme reglene.
 */

const B = 1600;
const H = 900;
const UTSNITT: Utsnitt = [
    [-12, 34],
    [34, 71],
];

const NORGE = 578;
/** EU-landene i 2024 (ISO 3166-1 numerisk). */
const EU = new Set([
    40, 56, 100, 191, 196, 203, 208, 233, 246, 250, 276, 300, 348, 372, 380, 428, 440, 442, 470,
    528, 616, 620, 642, 703, 705, 724, 752,
]);

const Land = memo(function Land({
    geographies,
    sti,
    visNorge,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    visNorge: boolean;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = Number(g.id);
                const fill = EU.has(id) ? '#3b82f6' : id === NORGE && visNorge ? '#f59e0b' : '#ece6d8';
                return <path key={i} d={sti(g as never) ?? ''} fill={fill} stroke="#ffffff" strokeWidth={1.2} />;
            })}
        </>
    );
});

const TRINN = [
    { tittel: 'Forbudt', linjer: ['Å manipulere folk', 'til skadelige valg'], farge: '#dc2626', lys: '#fee2e2' },
    { tittel: 'Høy risiko: strenge krav', linjer: ['Helse, selvkjørende biler', 'og ansettelser'], farge: '#ea580c', lys: '#ffedd5' },
    { tittel: 'Skal merkes', linjer: ['Innhold som er', 'laget av KI'], farge: '#2563eb', lys: '#dbeafe' },
];

export function KiEtikkKart({ beat }: VisualProps) {
    const { geographies } = useFilmVerden(UTSNITT);
    const proj = useMemo(
        () =>
            geoConicConformal()
                .rotate([-10, 0])
                .parallels([40, 65])
                .fitExtent(
                    [
                        [20, 140],
                        [1000, 890],
                    ],
                    rammePunkter([-11, 35], [32, 70]) as never
                ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const visNorge = beat >= 4;
    const [nx, ny] = proj([9, 61.5]) as [number, number];
    const [ex, ey] = proj([10, 49]) as [number, number];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#cfe3f0' }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                <Land geographies={geographies} sti={sti} visNorge={visNorge} />
                <g>
                    <rect x={ex - 190} y={ey - 36} width={380} height={72} rx={20} fill="#1e3a8a" />
                    <text x={ex} y={ey + 12} textAnchor="middle" fontSize={34} fontWeight={800} fill="#ffffff" style={FONT}>
                        EU-landene, 2024
                    </text>
                </g>
                <Vis vis={visNorge}>
                    <g>
                        <rect x={nx - 440} y={ny - 36} width={410} height={72} rx={20} fill="#ffffff" stroke="#f59e0b" strokeWidth={4} />
                        <text x={nx - 235} y={ny + 12} textAnchor="middle" fontSize={32} fontWeight={800} fill="#92400e" style={FONT}>
                            Norge: samme regler
                        </text>
                    </g>
                </Vis>

                {/* Trappa: hvor farlig er bruken? */}
                <rect x={1040} y={150} width={530} height={720} rx={28} fill="#ffffff" opacity={0.95} />
                <text x={1305} y={210} textAnchor="middle" fontSize={34} fontWeight={800} fill="#334155" style={FONT}>
                    Etter hvor farlig bruken er
                </text>
                {TRINN.map((t, i) => {
                    const y = 250 + i * 200;
                    const tent = beat >= i + 1;
                    return (
                        <g key={t.tittel} opacity={tent ? 1 : 0.25}>
                            <rect x={1065} y={y} width={480} height={175} rx={20} fill={tent ? t.lys : '#f1f5f9'} stroke={tent ? t.farge : '#cbd5e1'} strokeWidth={5} />
                            <text x={1305} y={y + 52} textAnchor="middle" fontSize={34} fontWeight={900} fill={t.farge} style={FONT}>
                                {t.tittel}
                            </text>
                            {t.linjer.map((l, j) => (
                                <text key={l} x={1305} y={y + 102 + j * 40} textAnchor="middle" fontSize={30} fontWeight={700} fill="#1e293b" style={FONT}>
                                    {l}
                                </text>
                            ))}
                        </g>
                    );
                })}
                <Overskrift
                    tekst={['KI-forordningen, EU 2024', 'Noe er helt forbudt', 'Høy risiko: strenge krav', 'KI-innhold skal merkes', 'Norge følger de samme reglene'][Math.min(beat, 4)]}
                />
            </svg>
        </div>
    );
}
