import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Figur, Kort, Overskrift } from './felles';
import { FONT } from './stil';

/**
 * Kartene i filmen om utilitarisme.
 * «london»: Benthams testament og auto-ikonet ved University College London.
 * «verden»: Singer og tjernet, avstanden som ikke spiller noen rolle, og effektiv altruisme.
 */

type Modus = 'london' | 'verden';
type LngLat = [number, number];

const B = 1600;
const H = 900;

const BRITANNIA: Utsnitt = [
    [-30, 49.6],
    [6, 56.4],
];
const LONDON: LngLat = [-0.13, 51.52];
const NORGE: LngLat = [10.5, 60.5];

const Land = memo(function Land({
    geographies,
    sti,
    hjem,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    hjem: string;
}) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={String(g.id) === hjem ? '#f3d9a4' : '#e4dfd2'}
                    stroke="#a8a08a"
                    strokeWidth={1.2}
                />
            ))}
        </>
    );
});

function Nal({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <circle cx={x} cy={y} r={30} fill={farge} opacity={0.25} />
            <circle cx={x} cy={y} r={15} fill={farge} stroke="#ffffff" strokeWidth={5} />
        </motion.g>
    );
}

/** Glassmonteret med auto-ikonet: en sittende figur i egne klær med voks-hode. */
function Monter({ x, y }: { x: number; y: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
            <rect x={x - 150} y={y - 330} width={300} height={360} rx={10} fill="#5b3a1e" />
            <rect x={x - 130} y={y - 310} width={260} height={320} fill="#e0f2fe" opacity={0.9} />
            {/* Stolen */}
            <rect x={x - 70} y={y - 120} width={120} height={20} fill="#7c4a24" />
            <rect x={x - 70} y={y - 220} width={18} height={120} fill="#7c4a24" />
            <rect x={x - 66} y={y - 100} width={12} height={100} fill="#7c4a24" />
            <rect x={x + 36} y={y - 100} width={12} height={100} fill="#7c4a24" />
            {/* Figuren i jakke og hatt */}
            <path d={`M ${x - 50} ${y - 120} L ${x - 40} ${y - 210} Q ${x} ${y - 230} ${x + 30} ${y - 210} L ${x + 40} ${y - 120} Z`} fill="#1f2937" />
            <rect x={x - 10} y={y - 125} width={70} height={22} rx={8} fill="#374151" />
            <rect x={x + 40} y={y - 125} width={20} height={110} rx={8} fill="#374151" />
            <circle cx={x - 5} cy={y - 245} r={30} fill="#f1d8b8" stroke="#b08968" strokeWidth={3} />
            <rect x={x - 38} y={y - 290} width={66} height={22} rx={6} fill="#111827" />
            <rect x={x - 48} y={y - 272} width={86} height={8} rx={4} fill="#111827" />
            {/* Stokken */}
            <line x1={x + 80} y1={y - 140} x2={x + 90} y2={y} stroke="#78350f" strokeWidth={6} />
        </motion.g>
    );
}

function London({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [lx, ly] = p(LONDON);
    const overskrift = ['Benthams testament', 'Kroppen etter døden', 'Auto-ikonet i London', 'Til nytte, også etter døden'][
        Math.min(beat, 3)
    ];
    return (
        <>
            <Nal x={lx} y={ly} farge="#b45309" />
            <Kort x={lx + 10} y={ly + 70} tekst="London" str={34} farge="#fff7ed" kant="#f59e0b" tekstFarge="#7c2d12" />
            {beat === 0 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <rect x={220} y={300} width={320} height={400} rx={10} fill="#fffbeb" stroke="#a16207" strokeWidth={4} />
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                        <rect key={i} x={260} y={380 + i * 40} width={i === 6 ? 140 : 240} height={10} rx={4} fill="#d6c7a1" />
                    ))}
                    <text x={380} y={355} textAnchor="middle" fontSize={40} fontWeight={800} fill="#78350f" style={FONT}>
                        Testamentet
                    </text>
                    <Kort x={380} y={770} tekst="Hva skjer med kroppen min?" str={34} />
                </motion.g>
            )}
            {beat === 1 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Figur x={380} y={640} farge="#0f766e" skala={1.6} />
                    <Kort x={380} y={710} tekst="Kirurgen Thomas Southwood Smith" str={30} farge="#0f766e" kant="#0f766e" tekstFarge="#fff" />
                    <Kort x={380} y={800} tekst="Vennen dissekerte kroppen" str={30} />
                </motion.g>
            )}
            {beat >= 2 && (
                <>
                    <Monter x={380} y={640} />
                    <Kort x={380} y={710} tekst="Skjelettet i egne klær, hode av voks" str={28} />
                    <Kort x={lx - 250} y={ly - 80} tekst="University College London" str={30} farge="#1e3a8a" kant="#1e3a8a" tekstFarge="#fff" />
                </>
            )}
            {beat >= 3 && <Kort x={380} y={800} tekst="Til nytte for vitenskapen" str={32} farge="#15803d" kant="#15803d" tekstFarge="#fff" />}
            <Overskrift tekst={overskrift} />
        </>
    );
}

function Verden({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [nx, ny] = p(NORGE);
    const overskrift = [
        'Peter Singer og tjernet',
        'Singer: Avstanden spiller ingen rolle',
        'Singer: Gi mesteparten av pengene',
        'Effektiv altruisme',
    ][Math.min(beat, 3)];
    // Kortet om organisasjonene står i Atlanterhavet, uten å peke på et bestemt land.
    const [kx, ky] = p([-5, -48]);
    return (
        <>
            <Nal x={nx} y={ny} farge="#2563eb" />
            <Kort x={nx - 95} y={ny + 5} tekst="Du" str={34} farge="#2563eb" kant="#2563eb" tekstFarge="#fff" />
            {beat === 0 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <ellipse cx={nx + 40} cy={ny + 50} rx={22} ry={11} fill="#3d7fb0" stroke="#7a5a35" strokeWidth={6} />
                    <Kort x={nx + 60} y={ny + 105} tekst="Barnet i tjernet" str={30} />
                </motion.g>
            )}
            {beat >= 1 && (
                <g>
                    {[0, 1, 2].map((i) => (
                        <circle key={i} cx={nx} cy={ny} r={60} fill="none" stroke="#2563eb" strokeWidth={5} strokeDasharray="14 10" opacity={0.7}>
                            <animate attributeName="r" values="60;900" dur="4s" begin={`${i * 1.3}s`} repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.8;0" dur="4s" begin={`${i * 1.3}s`} repeatCount="indefinite" />
                        </circle>
                    ))}
                </g>
            )}
            {beat === 1 && <Kort x={800} y={830} tekst="Singer: Et barn i et annet land teller like mye" str={36} />}
            {beat >= 2 && (
                <>
                    <Kort x={kx} y={ky} tekst="Organisasjoner mot fattigdom" str={26} farge="#15803d" kant="#15803d" tekstFarge="#fff" />
                    {[0, 1, 2, 3, 4].map((i) => (
                        <motion.circle
                            key={i}
                            r={14}
                            fill="#eab308"
                            stroke="#a16207"
                            strokeWidth={3}
                            cx={0}
                            cy={0}
                            initial={{ x: nx, y: ny, opacity: 0 }}
                            animate={{ x: [nx, kx], y: [ny, ky - 40], opacity: [1, 1, 0] }}
                            transition={{ duration: 2.4, delay: i * 0.5, repeat: Infinity, repeatDelay: 0.6 }}
                        />
                    ))}
                </>
            )}
            {beat === 2 && <Kort x={800} y={830} tekst="Singer: Det kan hindre at mennesker dør" str={34} />}
            {beat >= 3 && (
                <Kort x={800} y={830} tekst="Idé: Bruk overskuddet der det gjør mest nytte" str={34} farge="#1e3a8a" kant="#1e3a8a" tekstFarge="#fff" />
            )}
            <Overskrift tekst={overskrift} />
        </>
    );
}

export function UtilitarismeKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'london';
    const utsnitt = modus === 'london' ? BRITANNIA : undefined;
    const { geographies } = useFilmVerden(utsnitt);
    const proj = useMemo<GeoProjection>(() => {
        if (modus === 'london')
            return geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: BRITANNIA } as never
            );
        return geoNaturalEarth1().fitExtent(
            [
                [20, 60],
                [B - 20, H - 20],
            ],
            { type: 'Sphere' } as never
        );
    }, [modus]);
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    return (
        <div className="absolute inset-0 bg-[#bcd4e4] overflow-hidden">
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                <g style={{ willChange: 'transform' }}>
                    <Land geographies={geographies} sti={sti} hjem={modus === 'london' ? '826' : '578'} />
                </g>
                {modus === 'london' ? <London beat={beat} p={p} /> : <Verden beat={beat} p={p} />}
            </svg>
            {modus === 'london' && (
                <Oversiktskart
                    utsnitt={BRITANNIA}
                    omrade={[
                        [-30, 34],
                        [35, 66],
                    ]}
                    plassering="oppe-venstre"
                    etikett="Storbritannia"
                />
            )}
        </div>
    );
}
