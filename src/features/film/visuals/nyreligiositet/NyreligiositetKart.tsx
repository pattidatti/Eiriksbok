import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoProjection } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Kort, NyOverskrift, Vis } from './felles';

/**
 * Kartene (SVG 1600x900).
 * «1875»: Teosofisk samfunn grunnlegges i USA. Blavatsky, alternativet og protesten.
 * «1893»: religionskongressen i Chicago, Vivekananda fra India, og lærerne som kom etter.
 * «norge»: Norge i dag: Holistisk forbund, Sjamanistisk forbund og hvor små de er.
 */

type Modus = '1875' | '1893' | 'norge';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const HAV = '#cfe3f1';
const LAND = '#e7e0d2';
const KANT = '#a8a29e';
const USA = '840';
const INDIA = '356';
const NORGE = '578';

const CHICAGO: LngLat = [-87.6, 41.9];
const INDIA_PKT: LngLat = [78, 22];
const LONDON: LngLat = [-0.1, 51.5];
const NEW_YORK: LngLat = [-74, 40.7];

const NORGE_UTSNITT: Utsnitt = [
    [-2, 56.5],
    [34, 71.8],
];

const OVERSKRIFT: Record<Modus, string[]> = {
    '1875': [
        '1875: Teosofisk samfunn',
        'Helena Blavatsky',
        'Et alternativ',
        'En protest',
    ],
    '1893': [
        'Chicago, 1893',
        'Swami Vivekananda',
        'Chicago, 1893',
        'Lærere fra India',
    ],
    norge: [
        'Norge i dag',
        'Holistisk forbund',
        'Sjamanistisk forbund',
        'Sjamanistisk forbund',
        'Sjamanistisk forbund',
        'Små organisasjoner',
    ],
};

function lagProjeksjon(modus: Modus): GeoProjection {
    if (modus === 'norge') {
        return geoMercator().fitExtent(
            [
                [40, 150],
                [930, 880],
            ],
            {
                type: 'MultiPoint',
                coordinates: [
                    [4.5, 57.9],
                    [31.2, 71.2],
                ],
            } as never
        );
    }
    const hjorner: LngLat[] =
        modus === '1875'
            ? [
                  [-126, 14],
                  [42, 14],
                  [42, 63],
                  [-126, 63],
              ]
            : [
                  [-126, 2],
                  [100, 2],
                  [100, 63],
                  [-126, 63],
              ];
    return geoNaturalEarth1().fitExtent(
        [
            [20, 120],
            [B - 20, H - 10],
        ],
        { type: 'MultiPoint', coordinates: hjorner } as never
    );
}

function bue(a: [number, number], b: [number, number], hoyde: number) {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2 - hoyde;
    return `M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`;
}

/** Runebomma: oval tromme med sol, rein og pinnefolk. Ingen kors. */
function Runebomme({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <ellipse cx={0} cy={0} rx={120} ry={90} fill="#f5deb3" stroke="#7c2d12" strokeWidth={8} />
            <circle cx={0} cy={0} r={26} fill="none" stroke="#b91c1c" strokeWidth={6} />
            {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return (
                    <line
                        key={i}
                        x1={Math.cos(a) * 32}
                        y1={Math.sin(a) * 32}
                        x2={Math.cos(a) * 44}
                        y2={Math.sin(a) * 44}
                        stroke="#b91c1c"
                        strokeWidth={6}
                        strokeLinecap="round"
                    />
                );
            })}
            {/* rein */}
            <g transform="translate(-70 -18)" stroke="#b91c1c" strokeWidth={5} fill="none" strokeLinecap="round">
                <line x1={-14} y1={0} x2={14} y2={0} />
                <line x1={-12} y1={0} x2={-14} y2={16} />
                <line x1={12} y1={0} x2={14} y2={16} />
                <line x1={14} y1={0} x2={20} y2={-10} />
                <path d="M 20 -10 l -6 -10 M 20 -10 l 6 -10" />
            </g>
            {/* pinnefolk */}
            <g transform="translate(66 18)" stroke="#b91c1c" strokeWidth={5} fill="none" strokeLinecap="round">
                <circle cx={0} cy={-22} r={6} fill="#b91c1c" />
                <line x1={0} y1={-16} x2={0} y2={6} />
                <path d="M 0 6 l -8 14 M 0 6 l 8 14 M 0 -10 l -10 8 M 0 -10 l 10 8" />
            </g>
            <path d="M -40 55 q 20 -14 40 0 t 40 0" stroke="#b91c1c" strokeWidth={5} fill="none" />
        </g>
    );
}

function NorgeLag({ beat }: { beat: number }) {
    const PX = 1260;
    return (
        <>
            <rect x={960} y={0} width={640} height={H} fill="#f8fafc" opacity={0.94} />
            <Vis nar={beat === 0}>
                <Kort x={PX} y={200} linjer={['Det meste skjer', 'utenfor faste trossamfunn']} str={42} farge="#ede9fe" kant="#7c3aed" />
            </Vis>
            <Vis nar={beat >= 1 && beat <= 2}>
                <Kort x={PX} y={190} linjer={['2002: Holistisk forbund', 'holistisk = helhetlig']} str={34} farge="#fef3c7" kant="#b45309" />
            </Vis>
            <Vis nar={beat >= 2 && beat <= 4}>
                <Kort
                    x={PX}
                    y={beat >= 3 ? 190 : 380}
                    linjer={['2012: Sjamanistisk forbund', 'ca. 460 medlemmer i 2024']}
                    str={34}
                    farge="#dcfce7"
                    kant="#15803d"
                />
            </Vis>
            <Vis nar={beat === 3}>
                <text x={PX} y={420} textAnchor="middle" fontSize={36} fontWeight={700} fill="#475569">
                    Forbundet holder egne:
                </text>
                {['vielser', 'navnefester', 'konfirmasjoner', 'begravelser'].map((t, i) => (
                    <motion.g
                        key={t}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.35 }}
                    >
                        <Kort x={PX} y={450 + i * 100} linjer={[t]} str={40} farge="#ffffff" kant="#15803d" />
                    </motion.g>
                ))}
            </Vis>
            <Vis nar={beat === 4}>
                <Runebomme x={PX} y={470} />
                <text x={PX} y={600} textAnchor="middle" fontSize={30} fontWeight={700} fill="#7c2d12">
                    runebomma, den samiske trommen
                </text>
                <Kort x={PX} y={640} linjer={['Forbundet: naturen', 'er levende, opptatt', 'av Moder Jord']} str={36} farge="#dcfce7" kant="#15803d" />
            </Vis>
            <Vis nar={beat >= 5}>
                <Kort x={PX} y={190} linjer={['ca. 460', 'medlemmer i Sjamanistisk', 'forbund (2024)']} str={54} farge="#dcfce7" kant="#15803d" />
                <Kort x={PX} y={470} linjer={['Til sammenligning', 'SSB: over 775 000 i alle', 'tros- og livssynssamfunn', 'utenfor Den norske kirke']} str={44} farge="#e2e8f0" kant="#64748b" />
            </Vis>
        </>
    );
}

export function NyreligiositetKart({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? '1875';
    const { geographies } = useFilmVerden(modus === 'norge' ? NORGE_UTSNITT : undefined);
    const proj = useMemo(() => lagProjeksjon(modus), [modus]);
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const liste = OVERSKRIFT[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];

    const fyll = (land: GeoFeature) => {
        const id = String(land.id ?? '');
        if (modus === '1875' && id === USA) return '#c4b5fd';
        if (modus === '1893' && id === INDIA && beat >= 1) return '#fdba74';
        if (modus === '1893' && id === USA) return '#ddd6fe';
        if (modus === 'norge' && id === NORGE) return '#fcd9a8';
        return LAND;
    };

    const chi = p(CHICAGO);
    const ind = p(INDIA_PKT);
    const lon = p(LONDON);
    const ny = p(NEW_YORK);
    const atl = p([-42, 41]);
    const usa = p([-99, 39]);

    return (
        <div className="absolute inset-0" style={{ background: HAV }}>
            <svg viewBox={`0 0 ${B} ${H}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
                <g style={{ willChange: 'transform' }}>
                    {geographies.map((land, i) => (
                        <path
                            key={`${land.id ?? 'x'}-${i}`}
                            d={sti(land as never) ?? ''}
                            fill={fyll(land)}
                            stroke={KANT}
                            strokeWidth={1.2}
                        />
                    ))}
                </g>

                {modus === '1875' && (
                    <>
                        <Kort x={usa[0]} y={usa[1] - 50} linjer={['USA, 1875', 'Teosofisk samfunn']} str={40} farge="#ffffff" kant="#6d28d9" />
                        <Vis nar={beat >= 1}>
                            <Kort
                                x={atl[0] + 60}
                                y={atl[1] - 170}
                                linjer={['Helena Blavatsky', 'en av lederne, ofte', 'kalt «mor» til bevegelsen']}
                                str={38}
                                farge="#ede9fe"
                                kant="#6d28d9"
                            />
                        </Vis>
                        <Vis nar={beat === 2}>
                            <Kort x={atl[0] - 20} y={atl[1] + 50} linjer={['De nye bevegelsene:', 'et alternativ', 'til kristendommen']} str={40} farge="#fef3c7" kant="#b45309" />
                        </Vis>
                        <Vis nar={beat >= 3}>
                            <Kort
                                x={atl[0] - 20}
                                y={atl[1] + 50}
                                linjer={['En protest mot tanken:', 'bare det naturvitenskapen', 'kan måle, er virkelig']}
                                str={40}
                                farge="#fee2e2"
                                kant="#b91c1c"
                            />
                        </Vis>
                    </>
                )}

                {modus === '1893' && (
                    <>
                        <circle cx={chi[0]} cy={chi[1]} r={16} fill="#b91c1c" stroke="#fff" strokeWidth={4} />
                        <text x={chi[0] - 24} y={chi[1] + 10} textAnchor="end" fontSize={38} fontWeight={800} fill="#1e293b">
                            Chicago
                        </text>
                        <Kort x={atl[0] - 40} y={atl[1] + 20} linjer={['1893:', 'stor religionskongress']} str={40} farge="#ffffff" kant="#b91c1c" />
                        <Vis nar={beat >= 1}>
                            <motion.path
                                d={bue(ind, chi, 330)}
                                fill="none"
                                stroke="#c2410c"
                                strokeWidth={7}
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1.6 }}
                            />
                            <circle cx={ind[0]} cy={ind[1]} r={14} fill="#c2410c" />
                            <Kort x={ind[0] - 60} y={ind[1] + 70} linjer={['Swami Vivekananda', 'en indisk munk']} str={38} farge="#ffedd5" kant="#c2410c" />
                        </Vis>
                        <Vis nar={beat >= 2}>
                            {[0, 1, 2].map((i) => (
                                <circle key={i} cx={chi[0]} cy={chi[1]} r={40 + i * 26} fill="none" stroke="#b91c1c" strokeWidth={4} opacity={0.6 - i * 0.15} />
                            ))}
                            <Kort x={atl[0] - 40} y={atl[1] + 140} linjer={['Talen hans', 'gjorde sterkt inntrykk']} str={40} farge="#fee2e2" kant="#b91c1c" />
                        </Vis>
                        <Vis nar={beat >= 3}>
                            {[lon, ny].map((m, i) => (
                                <motion.path
                                    key={i}
                                    d={bue(ind, m, 200 + i * 80)}
                                    fill="none"
                                    stroke="#c2410c"
                                    strokeWidth={5}
                                    strokeOpacity={0.7}
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 1.4, delay: i * 0.3 }}
                                />
                            ))}
                            <Kort
                                x={atl[0] - 40}
                                y={atl[1] + 260}
                                linjer={['Senere: flere lærere', 'fra India til Vesten,', 'med ideer fra hinduismen']}
                                str={40}
                                farge="#ffedd5"
                                kant="#c2410c"
                            />
                        </Vis>
                    </>
                )}

                {modus === 'norge' && <NorgeLag beat={beat} />}
            </svg>
            <NyOverskrift tekst={overskrift} />
        </div>
    );
}
