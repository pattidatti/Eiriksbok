import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { FARGE } from './farger';

/**
 * Kart over Europa og Afrika: Norge mot Sør-Afrika. Norge lyser først (små
 * inntektsforskjeller, nr. 6 hos OECD i 2017), så Sør-Afrika (noen få veldig rike,
 * svært mange veldig fattige). Kortene står på hver side av kartet.
 */

const B = 1600;
const H = 900;
const HAV = '#d6e6f0';
const LAND = '#efe9dc';
const NORGE = '578';
const SOR_AFRIKA = '710';

function idFor(g: unknown) {
    return String((g as { id?: string | number }).id ?? '').padStart(3, '0');
}

interface Linje {
    tekst: string;
    fra: number;
    tittel?: boolean;
}

const NORGE_LINJER: Linje[] = [
    { tekst: 'Norge', fra: 0, tittel: true },
    { tekst: 'Små inntektsforskjeller', fra: 0 },
    { tekst: 'OECD 2017: nr. 6 blant landene', fra: 1 },
    { tekst: 'med minst forskjeller', fra: 1 },
    { tekst: 'Få med svært lave inntekter', fra: 2 },
    { tekst: 'Få med veldig høye inntekter', fra: 2 },
];

const SA_LINJER: Linje[] = [
    { tekst: 'Sør-Afrika', fra: 3, tittel: true },
    { tekst: 'Noen få veldig rike', fra: 3 },
    { tekst: 'Svært mange veldig fattige', fra: 3 },
];

function Kort({
    x,
    y,
    linjer,
    beat,
    farge,
}: {
    x: number;
    y: number;
    linjer: Linje[];
    beat: number;
    farge: string;
}) {
    const synlige = linjer.filter((l) => l.fra <= beat);
    if (synlige.length === 0) return null;
    const h = 40 + synlige.length * 50;
    return (
        <g>
            <rect
                x={x}
                y={y}
                width={520}
                height={h}
                rx={24}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={6}
            />
            {synlige.map((l, i) => (
                <motion.text
                    key={l.tekst}
                    x={x + 28}
                    y={y + 62 + i * 50}
                    fontSize={l.tittel ? 42 : 31}
                    fontWeight={l.tittel ? 900 : 700}
                    fill={l.tittel ? farge : FARGE.blekk}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                >
                    {l.tekst}
                </motion.text>
            ))}
        </g>
    );
}

export function KlasseKart({ beat }: VisualProps) {
    const { geographies } = useFilmVerden();
    const projeksjon = useMemo(
        () =>
            geoNaturalEarth1()
                .rotate([-12, 0])
                .fitExtent(
                    [
                        [580, 30],
                        [1030, 880],
                    ],
                    rammePunkter([-18, -36], [42, 72]) as never
                ),
        []
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const land = useMemo(
        () =>
            (geographies ?? []).map((g) => ({
                id: idFor(g),
                d: sti(g as never) ?? '',
                midt: sti.centroid(g as never),
            })),
        [geographies, sti]
    );
    const norge = land.find((l) => l.id === NORGE);
    const sa = land.find((l) => l.id === SOR_AFRIKA);
    const fyll = (id: string) =>
        id === NORGE ? '#0d9488' : id === SOR_AFRIKA && beat >= 3 ? '#ea580c' : LAND;
    return (
        <div className="absolute inset-0" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <clipPath id="klasse-kart-klipp">
                        <rect x={560} y={0} width={490} height={H} />
                    </clipPath>
                </defs>
                <g clipPath="url(#klasse-kart-klipp)">
                    {land.map((l, i) => (
                        <path
                            key={i}
                            d={l.d}
                            fill={fyll(l.id)}
                            stroke="#ffffff"
                            strokeWidth={1.2}
                        />
                    ))}
                </g>
                {norge && (
                    <line
                        x1={570}
                        y1={180}
                        x2={norge.midt[0] - 6}
                        y2={norge.midt[1] + 10}
                        stroke="#0d9488"
                        strokeWidth={5}
                    />
                )}
                {sa && beat >= 3 && (
                    <line
                        x1={1050}
                        y1={640}
                        x2={sa.midt[0] + 10}
                        y2={sa.midt[1]}
                        stroke="#ea580c"
                        strokeWidth={5}
                    />
                )}
                {norge && beat >= 1 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                    >
                        <circle
                            cx={norge.midt[0] + 90}
                            cy={norge.midt[1] + 30}
                            r={44}
                            fill="#ca8a04"
                            stroke="#ffffff"
                            strokeWidth={6}
                        />
                        <text
                            x={norge.midt[0] + 90}
                            y={norge.midt[1] + 46}
                            textAnchor="middle"
                            fontSize={46}
                            fontWeight={900}
                            fill="#ffffff"
                        >
                            6
                        </text>
                    </motion.g>
                )}
                <Kort x={40} y={120} linjer={NORGE_LINJER} beat={beat} farge="#0d9488" />
                <Kort x={1060} y={560} linjer={SA_LINJER} beat={beat} farge="#ea580c" />
            </svg>
        </div>
    );
}
