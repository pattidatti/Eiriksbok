import { memo } from 'react';
import { motion } from 'framer-motion';
import type { GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import type { VisualProps } from '../../types';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { LngLat } from '../../kart/grenser';
import { Overskrift } from '../../stil/Plakat';
import { Navn, Skilt } from './felles';
import { FARGE } from './felles3d';
import { FYRSTEDOMMENE, OSMANSK, OSTERRIKE, RUSSLAND, SARDINIA } from './grenser1853';
import { useKartutsnitt, type Ramme } from './kartZoom';

/**
 * Europa rundt 1853. «gnisten»: fra krangelen om kirkene til krigen. «freden»: Sevastopol
 * faller, freden i Paris, og vennskapet som tok slutt. Grensene er omtrentlige.
 */

type Modus = 'gnisten' | 'freden';

const GRUNN: Ramme = [[-26, 24], [62, 70]];
const LEVANTEN: Ramme = [[20, 30.2], [49, 44.5]];
const EUROPA: Ramme = [[-20, 29.6], [54, 59.6]];
const SVARTEHAVET: Ramme = [[17, 39.5], [45, 50]];
const MIDTEN: Ramme = [[-2, 38], [42, 56]];
const NORD: Ramme = [[-18, 46.5], [50, 69.5]];

const RAMMER: Record<Modus, Ramme[]> = {
    gnisten: [LEVANTEN, EUROPA, EUROPA, SVARTEHAVET, SVARTEHAVET, EUROPA],
    freden: [SVARTEHAVET, EUROPA, MIDTEN, MIDTEN, NORD],
};

const OVERSKRIFT: Record<Modus, string[]> = {
    gnisten: [
        'Gnisten: to kirker',
        'Hvem skal bestemme der?',
        'Frankrike presser sultanen',
        'Tsaren sender soldater',
        'Sinop, november 1853',
        'Tre land til går med',
    ],
    freden: [
        'September 1855: Sevastopol faller',
        'Mars 1856: fred i Paris',
        'Et vennskap tar slutt',
        'Østerrike står alene',
        '1855: et løfte i nord',
    ],
};

const HELLIG: LngLat = [35.2, 31.75];
const PARIS: LngLat = [2.35, 48.86];
const ISTANBUL: LngLat = [28.97, 41.02];
const SINOP: LngLat = [35.15, 42.03];
const SEVASTOPOL: LngLat = [33.52, 44.6];

const Landene = memo(function Landene({ geographies, sti }: { geographies: GeoFeature[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill="#efe6cf"
                    stroke="#efe6cf"
                    strokeWidth={0.6}
                    vectorEffect="non-scaling-stroke"
                />
            ))}
        </>
    );
});

function Pil({ fra, til, farge, bue = 0.2 }: { fra: [number, number]; til: [number, number]; farge: string; bue?: number }) {
    const mx = (fra[0] + til[0]) / 2 - (til[1] - fra[1]) * bue;
    const my = (fra[1] + til[1]) / 2 + (til[0] - fra[0]) * bue;
    const v = Math.atan2(til[1] - my, til[0] - mx);
    const s = [til[0] - Math.cos(v) * 30, til[1] - Math.sin(v) * 30];
    return (
        <g>
            <motion.path
                d={`M ${fra[0]} ${fra[1]} Q ${mx} ${my} ${s[0]} ${s[1]}`}
                fill="none"
                stroke={farge}
                strokeWidth={12}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, delay: 1 }}
            />
            <motion.polygon
                points="0,-22 36,0 0,22"
                fill={farge}
                transform={`translate(${s[0]} ${s[1]}) rotate(${(v * 180) / Math.PI})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2 }}
            />
        </g>
    );
}

function Punkt({ p, farge = '#0f172a', r = 14 }: { p: [number, number]; farge?: string; r?: number }) {
    return <circle cx={p[0]} cy={p[1]} r={r} fill={farge} stroke="#fff" strokeWidth={5} />;
}

/** Et lite krigsskip sett fra siden. */
function Skip({ x, y, farge, snu = false }: { x: number; y: number; farge: string; snu?: boolean }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${snu ? -1 : 1} 1)`}>
            <path d="M-42 6 L46 6 L34 28 L-32 28 Z" fill={farge} stroke="#fff" strokeWidth={3} />
            {[-22, 4, 28].map((m) => (
                <path key={m} d={`M${m} 4 V-46 L${m + 20} -12 Z`} fill="#fffdf6" stroke={farge} strokeWidth={3} />
            ))}
        </g>
    );
}

export function KrimKart({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'gnisten';
    const { geographies } = useFilmVerden();
    const rammer = RAMMER[modus];
    const { sti, kk, transform, skjerm, omriss } = useKartutsnitt(
        GRUNN,
        rammer[Math.min(beat, rammer.length - 1)],
        playing
    );
    const gnist = modus === 'gnisten';
    const fred = modus === 'freden';
    const allierte = (gnist && beat === 5) || (fred && beat === 1);
    const russland = !gnist || beat >= 1;
    const osterrike = fred && (beat === 2 || beat === 3);

    const land = (id: string) => geographies.find((g) => Number(g.id) === Number(id));
    const felt = (id: string, farge: string) => {
        const g = land(id);
        return g ? <path d={sti(g as never) ?? ''} fill={farge} fillOpacity={0.7} /> : null;
    };
    const s = (ll: LngLat) => skjerm(ll);
    const kant = 3 / kk;

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#a9cbe0' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <clipPath id="krimkart-land">
                        {geographies.map((g, i) => (
                            <path key={i} d={sti(g as never) ?? ''} />
                        ))}
                    </clipPath>
                </defs>
                <g transform={transform}>
                    <Landene geographies={geographies} sti={sti} />
                    <g clipPath="url(#krimkart-land)">
                        <path d={omriss(OSMANSK)} fill={FARGE.osmansk} fillOpacity={0.55} stroke="#7c3a06" strokeWidth={kant} />
                        {russland && (
                            <path d={omriss(RUSSLAND)} fill={FARGE.russland} fillOpacity={0.6} stroke="#26400a" strokeWidth={kant} />
                        )}
                        {osterrike && (
                            <path d={omriss(OSTERRIKE)} fill={FARGE.osterrike} fillOpacity={0.55} stroke="#4c1d95" strokeWidth={kant} />
                        )}
                        <path
                            d={omriss(FYRSTEDOMMENE)}
                            fill={gnist && (beat === 3 || beat === 4) ? '#7da33a' : '#d9b98a'}
                            stroke="#7c3a06"
                            strokeWidth={kant}
                        />
                        {allierte && SARDINIA.map((d, i) => <path key={i} d={omriss(d)} fill="#0f766e" fillOpacity={0.8} />)}
                    </g>
                    {(allierte || (gnist && (beat === 1 || beat === 2)) || (fred && beat === 4)) && felt('250', FARGE.fransk)}
                    {allierte && SARDINIA.map((d, i) => (
                        <g key={`o${i}`} clipPath="url(#krimkart-land)">
                            <path d={omriss(d)} fill="#0f766e" />
                        </g>
                    ))}
                    {(allierte || (fred && beat === 4)) && felt('826', FARGE.britisk)}
                    {(allierte || (fred && beat === 4)) && felt('372', FARGE.britisk)}
                    {fred && beat === 4 && felt('578', '#ca8a04')}
                    {fred && beat === 4 && felt('752', '#ca8a04')}
                </g>

                {gnist && beat === 0 && (
                    <>
                        <Navn x={s([33.5, 38.8])[0]} y={s([33.5, 38.8])[1]} tekst="Det osmanske riket" farge="#7c3a06" str={52} />
                        <path
                            d={`M ${s(HELLIG)[0] - 200} ${s(HELLIG)[1] - 150} L ${s(HELLIG)[0]} ${s(HELLIG)[1]} L ${s(HELLIG)[0] - 200} ${s(HELLIG)[1] + 12}`}
                            stroke="#7c3a06"
                            strokeWidth={6}
                            fill="none"
                        />
                        <Punkt p={s(HELLIG)} farge="#7c3a06" r={18} />
                        <Skilt x={s(HELLIG)[0] - 270} y={s(HELLIG)[1] - 150} linjer={['Jerusalem', 'gravkirken']} farge="#7c3a06" />
                        <Skilt x={s(HELLIG)[0] - 270} y={s(HELLIG)[1] + 12} linjer={['Betlehem', 'fødselskirken']} farge="#7c3a06" />
                    </>
                )}
                {gnist && (beat === 1 || beat === 2) && (
                    <>
                        {beat === 1 && (
                            <Navn x={s([32.5, 38.4])[0]} y={s([32.5, 38.4])[1]} tekst="Det osmanske riket" farge="#7c3a06" str={38} />
                        )}
                        <Punkt p={s(HELLIG)} farge="#7c3a06" />
                    </>
                )}
                {gnist && beat === 1 && (
                    <>
                        <Skilt x={s([2, 46.5])[0]} y={s([2, 46.5])[1]} linjer={['Frankrike', 'støtter katolikkene']} farge={FARGE.fransk} />
                        <Skilt x={s([36, 53])[0]} y={s([36, 53])[1]} linjer={['Russland', 'støtter de ortodokse']} farge={FARGE.russland} />
                        <Navn x={s(HELLIG)[0] - 30} y={s(HELLIG)[1] + 14} tekst="De to kirkene" farge="#7c3a06" anker="end" />
                    </>
                )}
                {gnist && beat === 2 && (
                    <>
                        <Pil fra={s([6, 47])} til={s(ISTANBUL)} farge={FARGE.fransk} bue={-0.15} />
                        <Skilt x={330} y={s([-3, 49.5])[1]} linjer={['Frankrike vil gi', 'katolikkene mer makt']} farge={FARGE.fransk} />
                        <Skilt x={s([38, 53])[0]} y={s([38, 53])[1]} linjer={['Tsar Nikolaj 1.', 'blir rasende']} farge={FARGE.russland} />
                        <Punkt p={s(ISTANBUL)} farge="#7c3a06" />
                        <Skilt x={s([35, 37.6])[0]} y={s([35, 37.6])[1]} linjer={['Sultanen', 'i Det osmanske riket']} farge="#7c3a06" />
                    </>
                )}
                {gnist && beat === 3 && (
                    <>
                        <Pil fra={s([33, 48])} til={s([26.6, 45])} farge="#26400a" bue={0.15} />
                        <Navn x={s([39.5, 47.7])[0]} y={s([39.5, 47.7])[1]} tekst="Russland" farge="#26400a" str={52} />
                        <Navn x={s([32.5, 40.2])[0]} y={s([32.5, 40.2])[1]} tekst="Det osmanske riket" farge="#7c3a06" str={48} />
                        <Skilt x={300} y={s([20.6, 47])[1]} linjer={['Russiske soldater inn', 'i dagens Romania', 'og Moldova']} farge="#26400a" />
                        <Skilt x={s([35.8, 43.4])[0]} y={s([35.8, 43.4])[1]} linjer={['Tsarens krav:', 'å beskytte de ortodokse']} farge="#26400a" />
                    </>
                )}
                {gnist && beat === 4 && (
                    <>
                        <Navn x={s([39.5, 47.7])[0]} y={s([39.5, 47.7])[1]} tekst="Russland" farge="#26400a" str={52} />
                        <Navn x={s([31.5, 40])[0]} y={s([31.5, 40])[1]} tekst="Det osmanske riket" farge="#7c3a06" str={48} />
                        <Skip x={s([33.2, 43.25])[0]} y={s([33.2, 43.25])[1]} farge={FARGE.russland} />
                        <Skip x={s([31.3, 43.25])[0]} y={s([31.3, 43.25])[1]} farge={FARGE.russland} />
                        {/* Den osmanske flåten ligger knust utenfor byen */}
                        {[0, 1].map((i) => (
                            <g
                                key={i}
                                transform={`translate(${s(SINOP)[0] - 25 + i * 100} ${s(SINOP)[1] - 48 - i * 8}) rotate(${i ? 30 : -34}) scale(0.8)`}
                            >
                                <Skip x={0} y={0} farge="#7c3a06" />
                            </g>
                        ))}
                        <Punkt p={s(SINOP)} farge="#7c3a06" />
                        <Skilt x={s([40.6, 44.5])[0]} y={s([40.6, 44.5])[1]} linjer={['Sinop', 'osmansk flåte knust']} farge="#7c3a06" />
                    </>
                )}
                {gnist && beat === 5 && (
                    <>
                        <Skilt x={s([-8, 54.5])[0]} y={s([-8, 54.5])[1]} linjer={['Storbritannia', 'mars 1854']} farge={FARGE.britisk} />
                        <Skilt x={s([-3, 46.6])[0]} y={s([-3, 46.6])[1]} linjer={['Frankrike', 'mars 1854']} farge={FARGE.fransk} />
                        <Skilt x={s([4, 39])[0]} y={s([4, 39])[1]} linjer={['Sardinia', '1855']} farge="#0f766e" />
                        <Navn x={s([32.5, 38.4])[0]} y={s([32.5, 38.4])[1]} tekst="Det osmanske riket" farge="#7c3a06" str={38} />
                        <Navn x={s([38, 53])[0]} y={s([38, 53])[1]} tekst="Russland" farge="#26400a" str={56} />
                    </>
                )}

                {fred && beat === 0 && (
                    <>
                        <motion.circle
                            cx={s(SEVASTOPOL)[0]}
                            cy={s(SEVASTOPOL)[1]}
                            r={44}
                            fill="none"
                            stroke="#b91c1c"
                            strokeWidth={8}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        />
                        <Punkt p={s(SEVASTOPOL)} farge="#b91c1c" />
                        <Skilt x={s([39.4, 43.2])[0]} y={s([39.4, 43.2])[1]} linjer={['Sevastopol', 'har falt']} farge="#b91c1c" />
                        <Navn x={s([39.5, 47.7])[0]} y={s([39.5, 47.7])[1]} tekst="Russland" farge="#26400a" str={52} />
                        <Skilt
                            x={s([22, 43])[0]}
                            y={s([22, 43])[1]}
                            linjer={['Hundretusener', 'av soldater er døde']}
                        />
                    </>
                )}
                {fred && beat === 1 && (
                    <>
                        <Punkt p={s(PARIS)} farge="#0f172a" />
                        <Skilt x={s(PARIS)[0] - 280} y={s(PARIS)[1] + 50} linjer={['Paris', 'fredsavtale']} />
                        <Navn x={s([42, 54])[0]} y={s([42, 54])[1]} tekst="Russland" farge="#26400a" str={56} />
                        <Skip x={s([34.6, 43.2])[0]} y={s([34.6, 43.2])[1]} farge={FARGE.russland} />
                        <path
                            d={`M ${s([34.6, 43.2])[0] - 50} ${s([34.6, 43.2])[1] - 50} l 100 90 m 0 -90 l -100 90`}
                            stroke="#dc2626"
                            strokeWidth={12}
                            strokeLinecap="round"
                            fill="none"
                        />
                        <Skilt x={s([36, 37.5])[0]} y={s([36, 37.5])[1]} linjer={['Svartehavet:', 'ingen russisk krigsflåte']} farge="#b91c1c" />
                    </>
                )}
                {fred && (beat === 2 || beat === 3) && (
                    <>
                        <Navn x={s([33.5, 52])[0]} y={s([33.5, 52])[1]} tekst="Russland" farge="#26400a" str={56} />
                        <Navn x={s([18.4, 47.3])[0]} y={s([18.4, 47.3])[1]} tekst="Østerrike" farge="#4c1d95" str={50} />
                    </>
                )}
                {fred && beat === 2 && (
                    <>
                        <Brudd a={s([19.5, 48.4])} b={s([29.5, 50.6])} />
                        <Skilt x={s([32, 47.7])[0]} y={s([32, 47.7])[1]} linjer={['Vennskapet', 'er over']} farge="#b45309" />
                    </>
                )}
                {fred && beat === 3 && (
                    <>
                        <defs>
                            <filter id="krimkart-uskarp" x="-40%" y="-40%" width="180%" height="180%">
                                <feGaussianBlur stdDeviation="22" />
                            </filter>
                        </defs>
                        <ellipse cx={s([10, 51.6])[0]} cy={s([10, 51.6])[1]} rx={190} ry={95} fill="#facc15" opacity={0.6} filter="url(#krimkart-uskarp)" />
                        <ellipse cx={s([12.4, 42.6])[0]} cy={s([12.4, 42.6])[1]} rx={150} ry={95} fill="#facc15" opacity={0.6} filter="url(#krimkart-uskarp)" />
                        <Navn x={s([9.4, 51.4])[0]} y={s([9.4, 51.4])[1]} tekst="Tyskland samles" />
                        <Navn x={s([11.4, 42.4])[0]} y={s([11.4, 42.4])[1]} tekst="Italia samles" />
                    </>
                )}
                {fred && beat === 4 && (
                    <>
                        <Skilt x={s([14, 64.2])[0]} y={s([14, 64.2])[1]} linjer={['Sverige-Norge lover:', 'aldri land til Russland']} farge="#854d0e" />
                        <Navn x={s([40, 59])[0]} y={s([40, 59])[1]} tekst="Russland" farge="#26400a" str={56} />
                        <Skilt x={s([-2, 50.7])[0]} y={s([-2, 50.7])[1]} linjer={['Storbritannia og Frankrike', 'lover å beskytte grensene']} farge="#0f172a" />
                    </>
                )}
                <text x={1580} y={884} textAnchor="end" fontSize={28} fontWeight={600} fill="#1e293b" stroke="#fffdf6" strokeWidth={6} paintOrder="stroke">
                    Omtrentlige grenser
                </text>
            </svg>
            <Overskrift tekst={OVERSKRIFT[modus][beat] ?? ''} />
        </div>
    );
}

/** Båndet mellom to land som ryker. */
function Brudd({ a, b }: { a: [number, number]; b: [number, number] }) {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const d = [(b[0] - a[0]) * 0.1, (b[1] - a[1]) * 0.1];
    return (
        <g strokeLinecap="round" fill="none">
            {[
                [a, [m[0] - d[0], m[1] - d[1] + 14]],
                [b, [m[0] + d[0], m[1] + d[1] - 14]],
            ].map(([p, q], i) => (
                <g key={i}>
                    <path d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`} stroke="#fffdf6" strokeWidth={26} />
                    <path d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`} stroke="#b45309" strokeWidth={14} />
                </g>
            ))}
            <motion.path
                d={`M ${m[0] - 14} ${m[1] - 52} l 26 34 l -26 24 l 26 40`}
                stroke="#dc2626"
                strokeWidth={10}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            />
        </g>
    );
}
