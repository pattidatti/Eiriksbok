import { useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoAzimuthalEqualArea, geoContains, geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { frø } from './felles3d';

/**
 * Kart i to moduser (flate 1600x900).
 * «england»: der den industrielle revolusjonen startet, og et kort med kullhauger for hele
 * verden: én haug i 1850, ti i 1900.
 * «norge»: kull bare på Svalbard (gruver 1916-2025), og fossene på fastlandet.
 */

type Modus = 'england' | 'norge';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const NORGE = '578';

const UTSNITT: Record<Modus, Utsnitt> = {
    england: [
        [-40, 44],
        [22, 63],
    ],
    norge: [
        [-6, 56],
        [40, 81],
    ],
};

const ENGLAND: LngLat = [-1.5, 52.6];
const SVALBARD: LngLat = [17, 78.6];

function Tekst({
    x,
    y,
    children,
    str = 40,
    farge = '#0f172a',
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={str / 5}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

/** En kullhaug: en svart haug med noen klumper. */
function Haug({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M -42 0 Q -30 -40 0 -46 Q 30 -40 42 0 Z" fill="#111827" />
            <circle cx={-14} cy={-30} r={7} fill="#374151" />
            <circle cx={12} cy={-24} r={6} fill="#374151" />
        </g>
    );
}

function Kullkort({ beat }: { beat: number }) {
    const ti = beat >= 2;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <rect x={50} y={250} width={640} height={560} rx={28} fill="#ffffff" opacity={0.97} />
            <text x={370} y={315} textAnchor="middle" fontSize={40} fontWeight={800} fill="#0f172a">
                Kull brukt i hele verden
            </text>
            <text x={110} y={400} fontSize={38} fontWeight={800} fill="#0f172a">
                1850
            </text>
            <Haug x={290} y={410} />
            <text x={360} y={400} fontSize={32} fontWeight={700} fill="#475569">
                ca. 570 TWh i 1850
            </text>
            {ti && (
                <g>
                    <text x={110} y={520} fontSize={38} fontWeight={800} fill="#0f172a">
                        1900
                    </text>
                    {Array.from({ length: 10 }, (_, i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 + i * 0.12 }}
                        >
                            <Haug
                                x={150 + (i % 5) * 100}
                                y={620 + Math.floor(i / 5) * 80}
                                s={0.9}
                            />
                        </motion.g>
                    ))}
                    <text
                        x={370}
                        y={780}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={700}
                        fill="#475569"
                    >
                        nesten 5700 TWh i 1900
                    </text>
                </g>
            )}
        </motion.g>
    );
}

export function EnergiKart({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'england';
    const utsnitt = UTSNITT[modus];
    const { geographies } = useFilmVerden(utsnitt);

    const proj = useMemo(() => {
        if (modus === 'england') {
            return geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: [utsnitt[0], utsnitt[1]] } as never
            );
        }
        return geoAzimuthalEqualArea()
            .rotate([-16, -68])
            .fitExtent(
                [
                    [560, 30],
                    [1360, 880],
                ],
                rammePunkter([4, 57.5], [31, 80.5]) as never
            );
    }, [modus, utsnitt]);
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    const norge = geographies.find((g) => String(g.id) === NORGE);
    const fosser = useMemo(() => {
        if (!norge) return [] as LngLat[];
        const ut: LngLat[] = [];
        for (let i = 0; ut.length < 26 && i < 600; i++) {
            const ll: LngLat = [5 + frø(i) * 9, 59 + frø(i + 300) * 5.5];
            if (!geoContains(norge as never, ll)) continue;
            ut.push(ll);
        }
        return ut;
    }, [norge]);

    const eng = p(ENGLAND);
    const sval = p(SVALBARD);

    return (
        <div className="absolute inset-0" style={{ background: '#cfe3f1' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid slice"
                className="w-full h-full"
            >
                <g style={{ willChange: 'transform' }}>
                    {geographies.map((g, i) => {
                        const erNorge = String(g.id) === NORGE;
                        return (
                            <path
                                key={`${g.id}-${i}`}
                                d={sti(g as never) ?? ''}
                                fill={modus === 'norge' && erNorge ? '#d9a35b' : '#e7dfcf'}
                                stroke="#9c9282"
                                strokeWidth={1.2}
                            />
                        );
                    })}
                </g>

                {modus === 'england' && (
                    <g>
                        <circle cx={eng[0]} cy={eng[1]} r={70} fill="#dc2626" opacity={0.25} />
                        <circle cx={eng[0]} cy={eng[1]} r={14} fill="#dc2626" />
                        <Tekst x={eng[0] + 30} y={eng[1] - 92} anker="start" str={44}>
                            England
                        </Tekst>
                        {beat === 0 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                            >
                                <rect
                                    x={140}
                                    y={360}
                                    width={560}
                                    height={170}
                                    rx={24}
                                    fill="#ffffff"
                                    opacity={0.97}
                                />
                                <text
                                    x={420}
                                    y={430}
                                    textAnchor="middle"
                                    fontSize={40}
                                    fontWeight={800}
                                    fill="#0f172a"
                                >
                                    Industriell revolusjon
                                </text>
                                <text
                                    x={420}
                                    y={495}
                                    textAnchor="middle"
                                    fontSize={40}
                                    fontWeight={800}
                                    fill="#b91c1c"
                                >
                                    1760 til 1840
                                </text>
                            </motion.g>
                        )}
                        {beat >= 1 && <Kullkort beat={beat} />}
                    </g>
                )}

                {modus === 'norge' && (
                    <g>
                        <circle cx={sval[0]} cy={sval[1]} r={60} fill="#111827" opacity={0.18} />
                        <Tekst x={sval[0] - 90} y={sval[1] + 10} anker="end" str={42}>
                            Svalbard
                        </Tekst>
                        <AnimatePresence>
                            {beat <= 1 && (
                                <motion.g
                                    key="kull"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <Haug x={sval[0] + 6} y={sval[1] + 22} s={0.9} />
                                    <rect
                                        x={90}
                                        y={180}
                                        width={520}
                                        height={beat === 1 ? 200 : 120}
                                        rx={24}
                                        fill="#ffffff"
                                        opacity={0.97}
                                    />
                                    <text
                                        x={350}
                                        y={255}
                                        textAnchor="middle"
                                        fontSize={40}
                                        fontWeight={800}
                                        fill="#0f172a"
                                    >
                                        Kull i Norge: bare her
                                    </text>
                                    {beat === 1 && (
                                        <text
                                            x={350}
                                            y={335}
                                            textAnchor="middle"
                                            fontSize={40}
                                            fontWeight={800}
                                            fill="#b91c1c"
                                        >
                                            Gruver 1916 til 2025
                                        </text>
                                    )}
                                </motion.g>
                            )}
                            {beat >= 2 && (
                                <motion.g
                                    key="fosser"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    {fosser.map((ll, i) => {
                                        const [x, y] = p(ll);
                                        return (
                                            <motion.path
                                                key={i}
                                                d={`M ${x} ${y - 16} Q ${x + 11} ${y} ${x} ${y + 6} Q ${x - 11} ${y} ${x} ${y - 16} Z`}
                                                fill="#1d4ed8"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: 0.1 + i * 0.05 }}
                                            />
                                        );
                                    })}
                                    <rect
                                        x={90}
                                        y={560}
                                        width={520}
                                        height={190}
                                        rx={24}
                                        fill="#ffffff"
                                        opacity={0.97}
                                    />
                                    <text
                                        x={350}
                                        y={635}
                                        textAnchor="middle"
                                        fontSize={40}
                                        fontWeight={800}
                                        fill="#1d4ed8"
                                    >
                                        Mange fosser
                                    </text>
                                    <text
                                        x={350}
                                        y={700}
                                        textAnchor="middle"
                                        fontSize={34}
                                        fontWeight={700}
                                        fill="#334155"
                                    >
                                        ga landet egen industri
                                    </text>
                                </motion.g>
                            )}
                        </AnimatePresence>
                    </g>
                )}
            </svg>
        </div>
    );
}
