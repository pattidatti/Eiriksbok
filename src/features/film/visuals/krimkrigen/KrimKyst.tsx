import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator } from 'd3-geo';
import type { VisualProps } from '../../types';
import type { LngLat } from '../../kart/grenser';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { Overskrift } from '../../stil/Plakat';
import { Navn, Skilt } from './felles';
import { KRIM_VEST } from './grenser1853';

/** Vestkysten av Krim: landgangen, Alma, den lange omveien og beleiringen fra sør. */

const OVERSKRIFT = [
    'Målet: Sevastopol',
    'Seier ved elva Alma',
    'Tre uker på omveien',
    'Russerne gjør seg klare',
    'Beleiringen begynner',
];

const LANDGANG: LngLat = [33.56, 45.06];
const ALMA: LngLat = [33.64, 44.83];
const BYEN: LngLat = [33.525, 44.6];
const RUTE1: LngLat[] = [LANDGANG, [33.63, 44.95], ALMA];
const RUTE2: LngLat[] = [ALMA, [33.7, 44.73], [33.76, 44.63], [33.72, 44.54], [33.63, 44.52]];
const ELV: LngLat[] = [[33.55, 44.84], [33.7, 44.83], [33.85, 44.8], [34.05, 44.79], [34.25, 44.74]];
const BLA = '#1e3a8a';

/** Myk linje gjennom punktene. */
function myk(p: [number, number][]) {
    let d = `M ${p[0][0]} ${p[0][1]}`;
    for (let i = 1; i < p.length - 1; i++) {
        const mx = (p[i][0] + p[i + 1][0]) / 2;
        const my = (p[i][1] + p[i + 1][1]) / 2;
        d += ` Q ${p[i][0]} ${p[i][1]} ${mx} ${my}`;
    }
    const s = p[p.length - 1];
    return `${d} L ${s[0]} ${s[1]}`;
}

export function KrimKyst({ beat, playing }: VisualProps) {
    const pkt = useMemo(() => {
        const proj = geoMercator().fitExtent(
            [
                [0, 130],
                [1600, 880],
            ],
            { type: 'MultiPoint', coordinates: [[32.75, 44.4], [34.6, 45.13]] } as never
        );
        return (ll: LngLat) => proj(ll) as [number, number];
    }, []);
    const by = pkt(BYEN);
    const alma = pkt(ALMA);
    const land = pkt(LANDGANG);
    const slutt = pkt(RUTE2[RUTE2.length - 1]);
    const ferdig = (fra: number) => (beat > fra ? 0 : playing ? 2.4 : 0);

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#8fb9cf' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <linearGradient id="krimkyst-land" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="#e9dcb8" />
                        <stop offset="1" stopColor="#c9bd8c" />
                    </linearGradient>
                </defs>
                <path
                    d={`M ${KRIM_VEST.map((ll) => pkt(ll).join(' ')).join(' L ')} Z`}
                    fill="url(#krimkyst-land)"
                    stroke="#fffdf6"
                    strokeWidth={7}
                    strokeLinejoin="round"
                />
                {/* Fjellene i sør */}
                {([[33.85, 44.47], [34, 44.52], [34.15, 44.6], [34.3, 44.68], [34.02, 44.62]] as LngLat[]).map((ll, i) => {
                    const [x, y] = pkt(ll);
                    return <path key={i} d={`M ${x - 46} ${y + 24} L ${x} ${y - 38} L ${x + 46} ${y + 24} Z`} fill="#a89a6c" />;
                })}
                <path d={myk(ELV.map(pkt))} fill="none" stroke="#3b82b6" strokeWidth={9} strokeLinecap="round" />
                {beat > 0 && <Navn x={pkt([34.02, 44.79])[0]} y={pkt([34.02, 44.79])[1] - 26} tekst="Alma" farge="#1d4e70" />}

                {/* Skipene ved landgangen */}
                {beat === 0 &&
                    [0, 1, 2].map((i) => (
                        <g key={i} transform={`translate(${land[0] - 130 - (i % 2) * 90} ${land[1] - 30 + i * 62})`}>
                            <path d="M-38 6 L42 6 L30 26 L-28 26 Z" fill={BLA} stroke="#fff" strokeWidth={3} />
                            <path d="M-6 4 V-40 L22 -6 Z" fill="#fffdf6" stroke={BLA} strokeWidth={3} />
                        </g>
                    ))}
                {beat === 0 && (
                    <Skilt x={land[0] + 330} y={land[1] + 40} linjer={['Over 50 000 soldater', 'går i land']} farge={BLA} />
                )}

                {beat >= 1 && (
                    <motion.path
                        d={myk(RUTE1.map(pkt))}
                        fill="none"
                        stroke={BLA}
                        strokeWidth={15}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: ferdig(1) }}
                    />
                )}
                {beat === 1 && (
                    <>
                        <circle cx={alma[0]} cy={alma[1]} r={24} fill={BLA} stroke="#fff" strokeWidth={6} />
                        <Skilt x={alma[0] + 330} y={alma[1] + 125} linjer={['Britene og franskmennene', 'vinner slaget']} farge={BLA} />
                        <Skilt x={by[0] - 330} y={by[1] + 120} linjer={['Nesten uten', 'forsvar']} farge="#3f6212" />
                    </>
                )}
                {beat >= 2 && (
                    <>
                        <motion.path
                            d={myk(RUTE2.map(pkt))}
                            fill="none"
                            stroke={BLA}
                            strokeWidth={15}
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: ferdig(2) }}
                        />
                        <circle cx={slutt[0]} cy={slutt[1]} r={22} fill={BLA} stroke="#fff" strokeWidth={6} />
                    </>
                )}
                {beat === 2 && <Skilt x={pkt([34.02, 44.64])[0]} y={pkt([34.02, 44.64])[1]} linjer={['Tre uker']} farge={BLA} str={46} />}

                {/* Forsvaret rundt byen */}
                {beat >= 3 &&
                    [-70, -30, 10, 50, 90].map((v, i) => {
                        const a = ((v + 60) * Math.PI) / 180;
                        return (
                            <motion.rect
                                key={v}
                                x={by[0] + Math.cos(a) * 62 - 13}
                                y={by[1] + 8 + Math.sin(a) * 50 - 13}
                                width={26}
                                height={26}
                                rx={4}
                                fill="#3f6212"
                                stroke="#fff"
                                strokeWidth={4}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: beat === 3 && playing ? 0.3 + i * 0.3 : 0 }}
                            />
                        );
                    })}
                {beat === 3 && <Skilt x={by[0] - 330} y={by[1] + 120} linjer={['Nå er russerne', 'klare']} farge="#3f6212" />}
                {beat === 4 && (
                    <>
                        <motion.path
                            d={`M ${by[0] - 90} ${by[1] + 62} Q ${by[0] - 10} ${by[1] + 118} ${by[0] + 78} ${by[1] + 84} T ${by[0] + 132} ${by[1] - 6}`}
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth={16}
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: playing ? 2 : 0 }}
                        />
                        <Skilt x={pkt([34.17, 44.58])[0]} y={pkt([34.17, 44.58])[1]} linjer={['Beleiring:', 'hæren stenger byen inne']} farge={BLA} />
                    </>
                )}

                {/* Byen */}
                <circle cx={by[0]} cy={by[1]} r={beat === 0 ? 26 : 20} fill="#3f6212" stroke="#fff" strokeWidth={6} />
                <Navn x={by[0] - 40} y={by[1] + 14} tekst="Sevastopol" farge="#26400a" str={48} anker="end" />
            </svg>
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
            <Oversiktskart
                plassering="nede-hoyre"
                stor
                synlig={beat === 0}
                etikett="Krim i Svartehavet"
                utsnitt={[
                    [32.4, 44.3],
                    [36.6, 46.2],
                ]}
                omrade={[
                    [22, 37],
                    [46, 51],
                ]}
            />
        </div>
    );
}
