import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { KRIM_FIN } from '../../kart/grenser';
import { Overskrift } from '../../stil/Plakat';
import { Navn, Skilt } from './felles';
import { useKartutsnitt } from './kartZoom';

/** Krim etter krigen: hvem halvøya har hørt til, på et kart med en tidslinje under. */

const UTSNITT: Utsnitt = [
    [27.5, 43.4],
    [42.5, 49],
];
const OVERSKRIFT = ['Hvem bodde på Krim?', '1954: flyttet til Ukraina', '2014: tatt med makt'];
const AR = ['Slutten av 1700-tallet', '1954', '2014'];
const UKRAINA = '#eab308';
const RUSSISK = '#6b8e23';

export function KrimHalvoya({ beat, playing }: VisualProps) {
    const { geographies } = useFilmVerden(UTSNITT);
    const { sti, skjerm } = useKartutsnitt(UTSNITT, UTSNITT, playing);
    const krim = skjerm([34.4, 45.25]);
    const etter1954 = beat >= 1;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#b7cfd8' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <pattern id="krimhalvoya-strek" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                        <rect width="26" height="26" fill={UKRAINA} />
                        <rect width="10" height="26" fill="#b91c1c" />
                    </pattern>
                </defs>
                {geographies.map((g, i) => {
                    const id = Number(g.id);
                    const farge = !etter1954 ? '#e6dcc4' : id === 804 ? UKRAINA : id === 643 ? RUSSISK : '#e6dcc4';
                    return (
                        <path
                            key={i}
                            d={sti(g as never) ?? ''}
                            fill={farge}
                            stroke={etter1954 ? '#fffdf6' : '#e6dcc4'}
                            strokeWidth={etter1954 ? 3 : 1}
                        />
                    );
                })}
                <motion.path
                    d={sti(KRIM_FIN as never) ?? ''}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                    key={beat}
                    fill={beat === 0 ? '#0e7490' : beat === 1 ? UKRAINA : 'url(#krimhalvoya-strek)'}
                    stroke="#0f172a"
                    strokeWidth={6}
                />
                {beat === 0 && (
                    <Skilt x={krim[0] - 420} y={krim[1] + 70} linjer={['Mer enn 80 prosent', 'var krimtatarer']} farge="#155e75" />
                )}
                {etter1954 && (
                    <>
                        <Navn x={skjerm([32, 48.2])[0]} y={skjerm([32, 48])[1]} tekst="Ukraina" farge="#713f12" str={52} />
                        <Navn x={skjerm([40.2, 47.2])[0]} y={skjerm([40.2, 47.2])[1]} tekst="Russland" farge="#26400a" str={52} />
                    </>
                )}
                {beat === 1 && (
                    <g>
                        {/* Halvøya flyttes fra den russiske til den ukrainske delen */}
                        <motion.path
                            d={sti(KRIM_FIN as never) ?? ''}
                            fill={RUSSISK}
                            initial={{ opacity: 1 }}
                            animate={{ opacity: 0 }}
                            transition={{ duration: playing ? 1.2 : 0, delay: playing ? 1 : 0 }}
                        />
                        <path
                            d={`M ${krim[0] + 480} ${krim[1] - 10} Q ${krim[0] + 330} ${krim[1] - 190} ${krim[0] + 130} ${krim[1] - 72}`}
                            fill="none"
                            stroke="#0f172a"
                            strokeWidth={12}
                            strokeLinecap="round"
                        />
                        <path d={`M ${krim[0] + 92} ${krim[1] - 40} l 26 -56 l 34 42 Z`} fill="#0f172a" />
                    </g>
                )}
                {beat === 1 && (
                    <Skilt x={krim[0] - 400} y={krim[1] + 50} linjer={['Fra den russiske', 'til den ukrainske', 'sovjetdelen']} farge="#713f12" />
                )}
                {beat === 2 && (
                    <Skilt
                        x={krim[0] - 430}
                        y={krim[1] + 70}
                        linjer={['Tatt av Russland', 'Regnes som ukrainsk']}
                        farge="#b91c1c"
                    />
                )}
                <Navn x={krim[0]} y={krim[1] + 14} tekst="Krim" str={48} />

                {/* Tidslinje */}
                <rect x={0} y={770} width={1600} height={130} fill="#1f2937" />
                <path d="M 200 812 H 1400" stroke="#94a3b8" strokeWidth={6} />
                {AR.map((a, i) => {
                    const x = 280 + i * 520;
                    return (
                        <g key={a} opacity={beat >= i ? 1 : 0.45}>
                            <circle cx={x} cy={812} r={beat === i ? 20 : 13} fill={beat === i ? '#facc15' : '#e2e8f0'} />
                            <text x={x} y={872} textAnchor="middle" fontSize={36} fontWeight={700} fill="#f8fafc">
                                {a}
                            </text>
                        </g>
                    );
                })}
            </svg>
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
        </div>
    );
}
