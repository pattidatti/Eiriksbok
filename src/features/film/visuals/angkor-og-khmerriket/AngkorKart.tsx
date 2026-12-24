import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import type { VisualProps } from '../../types';
import { rammePunkter, type LngLat } from '../../kart/grenser';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { SvgKort, Vis } from './felles';

/**
 * Kart over Sørøst-Asia i tre moduser:
 * - start: Funan, Jayavarman 2 og hovedstaden ved Tonlé Sap
 * - stort: riket på sitt største, og angrepet i 1177
 * - fallet: riket svekkes, angrepene fra vest og flyttingen til Lovek
 */

type Modus = 'start' | 'stort' | 'fallet';

const UTSNITT: Record<Modus, Utsnitt> = {
    start: [
        [99.2, 8.6],
        [111.2, 15.4],
    ],
    stort: [
        [90.5, 6.5],
        [115.5, 20.6],
    ],
    fallet: [
        [97.6, 9.2],
        [109.8, 16.2],
    ],
};

const TITTEL: Record<Modus, string[]> = {
    start: ['Riket Funan', 'År 802', 'Hovedstaden Angkor', 'Fisk og vann på samme sted'],
    stort: ['Khmerriket på 1100-tallet', '1177: Angkor blir plyndret'],
    fallet: ['Fra rundt 1220', 'Angrep fra vest', '1430 og 1431', 'Hovedstaden flyttes sørover'],
};

const ANGKOR: LngLat = [103.86, 13.45];
/** Omtrent hvor pila sørover ender. Artikkelens stedsnavn er utelatt. */
const SOR: LngLat = [104.75, 11.87];
const SJOEN: LngLat[] = [
    [103.58, 13.2],
    [103.8, 13.27],
    [104.02, 13.12],
    [104.28, 12.88],
    [104.5, 12.62],
    [104.62, 12.42],
    [104.42, 12.38],
    [104.18, 12.58],
    [103.92, 12.76],
    [103.68, 12.98],
];
const MEKONG: LngLat[] = [
    [104.7, 17.2],
    [104.8, 16.4],
    [105.5, 15.4],
    [105.85, 14.4],
    [105.95, 13.5],
    [106, 12.6],
    [105.5, 12.1],
    [104.95, 11.6],
    [105.3, 10.9],
    [105.9, 10.3],
    [106.6, 9.9],
];
const UTLOP: LngLat[] = [
    [104.6, 12.4],
    [104.75, 12],
    [104.95, 11.6],
];
const ELVER: LngLat[][] = [
    [
        [103.95, 13.95],
        [103.95, 13.6],
        [103.86, 13.24],
    ],
    [
        [104.5, 13.9],
        [104.4, 13.5],
        [104.15, 13.08],
    ],
    [
        [103.35, 14.0],
        [103.4, 13.6],
        [103.62, 13.18],
    ],
];
/** Omtrentlig utstrekning på 1100-tallet. Tegnes som en uskarp sky, ikke som en grense. */
const RIKET: LngLat[] = [
    [97.6, 14.8],
    [97.4, 17.2],
    [101.8, 18.2],
    [104.6, 17.6],
    [106.6, 15.4],
    [107.4, 13],
    [107, 10.6],
    [105.2, 9.2],
    [102.8, 10.8],
    [100.2, 12.2],
    [99, 13],
];
const KJERNE: LngLat[] = [
    [102.6, 14.4],
    [104.6, 14.7],
    [106.3, 14],
    [106.6, 12.4],
    [105.6, 10.6],
    [104, 10.9],
    [102.8, 12.2],
];

function myk(p: GeoProjection, pkt: LngLat[]) {
    const s = pkt.map((q) => p(q) as [number, number]);
    const midt = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m0 = midt(s[s.length - 1], s[0]);
    return `M ${m0.join(' ')} ${s.map((q, i) => `Q ${q.join(' ')} ${midt(q, s[(i + 1) % s.length]).join(' ')}`).join(' ')} Z`;
}
function linje(p: GeoProjection, pkt: LngLat[]) {
    const s = pkt.map((q) => p(q) as [number, number]);
    let d = `M ${s[0].join(' ')}`;
    for (let i = 1; i < s.length - 1; i++)
        d += ` Q ${s[i].join(' ')} ${(s[i][0] + s[i + 1][0]) / 2} ${(s[i][1] + s[i + 1][1]) / 2}`;
    return `${d} L ${s[s.length - 1].join(' ')}`;
}

const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill="#efe4c8"
                    stroke="#bfae88"
                    strokeWidth={2}
                />
            ))}
        </>
    );
});

function Navn({
    p,
    sted,
    tekst,
    str = 38,
    farge = '#5b4a2c',
}: {
    p: GeoProjection;
    sted: LngLat;
    tekst: string;
    str?: number;
    farge?: string;
}) {
    const [x, y] = p(sted) as [number, number];
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#fffdf7"
            strokeWidth={8}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

function Punkt({ xy, farge = '#b91c1c' }: { xy: [number, number]; farge?: string }) {
    return <circle cx={xy[0]} cy={xy[1]} r={17} fill={farge} stroke="#fff" strokeWidth={6} />;
}

export function AngkorKart({ beat, props }: VisualProps<{ modus: Modus }>) {
    const { modus } = props;
    const { geographies } = useFilmVerden(UTSNITT[modus]);
    const { p, sti } = useMemo(() => {
        const pr = geoMercator().fitExtent(
            [
                [0, 0],
                [1600, 900],
            ],
            rammePunkter(...UTSNITT[modus]) as never
        );
        return { p: pr, sti: geoPath(pr) };
    }, [modus]);
    const xy = (q: LngLat) => p(q) as [number, number];
    const former = useMemo(
        () => ({
            sjo: myk(p, SJOEN),
            mekong: linje(p, MEKONG),
            utlop: linje(p, UTLOP),
            elver: ELVER.map((e) => linje(p, e)),
            riket: myk(p, RIKET),
            kjerne: myk(p, KJERNE),
        }),
        [p]
    );
    const [ax, ay] = xy(ANGKOR);
    const [lx, ly] = xy(SOR);
    const start = modus === 'start';
    const stort = modus === 'stort';
    const fall = modus === 'fallet';
    const visAngkor = !start || beat >= 2;
    const [fx, fy] = xy([105.6, 10.15]);

    return (
        <div className="absolute inset-0" style={{ background: '#86b6cd' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <filter id="angkor-uskarp" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation={stort ? 16 : 24} />
                    </filter>
                    <clipPath id="angkor-land">
                        {geographies.map((g, i) => (
                            <path key={i} d={sti(g as never) ?? ''} />
                        ))}
                    </clipPath>
                    <marker
                        id="angkor-pil"
                        viewBox="0 0 10 10"
                        refX={7}
                        refY={5}
                        markerWidth={3.6}
                        markerHeight={3.6}
                        orient="auto"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#b91c1c" />
                    </marker>
                </defs>
                <Land geographies={geographies} sti={sti} />
                <g clipPath="url(#angkor-land)">
                    <motion.path
                        d={stort ? former.riket : former.kjerne}
                        fill="#d97706"
                        filter="url(#angkor-uskarp)"
                        initial={{ opacity: 0 }}
                        animate={{
                            // I «fallet» er utstrekningen ukjent, så den tegnes ikke.
                            opacity: start ? (beat >= 1 ? 0.6 : 0) : stort ? 0.68 : 0,
                        }}
                        transition={{ duration: 1.6 }}
                    />
                </g>
                <path d={former.mekong} fill="none" stroke="#3f8fb5" strokeWidth={stort ? 6 : 9} />
                <path d={former.utlop} fill="none" stroke="#3f8fb5" strokeWidth={stort ? 5 : 8} />
                <path d={former.sjo} fill="#3f8fb5" />
                {start && beat === 3 && (
                    <>
                        {former.elver.map((d, i) => (
                            <motion.path
                                key={i}
                                d={d}
                                fill="none"
                                stroke="#1d6f99"
                                strokeWidth={9}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1.6, delay: i * 0.3 }}
                            />
                        ))}
                    </>
                )}

                {start && (
                    <>
                        <Vis vis={beat === 0}>
                            <ellipse
                                cx={fx}
                                cy={fy}
                                rx={150}
                                ry={105}
                                fill="#0d9488"
                                opacity={0.55}
                                filter="url(#angkor-uskarp)"
                            />
                            {[
                                [-110, 30, 20, -60],
                                [-90, 62, 60, 4],
                                [-30, -78, 96, 42],
                            ].map(([a, b, c, d]) => (
                                <motion.line
                                    key={a}
                                    x1={fx + a}
                                    y1={fy + b}
                                    x2={fx + c}
                                    y2={fy + d}
                                    stroke="#0f5e57"
                                    strokeWidth={7}
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 1.6, delay: 0.8 }}
                                />
                            ))}
                            <SvgKort
                                x={fx + 400}
                                y={fy + 20}
                                b={440}
                                linjer={['Funan', 'fra ca. år 50 til 500']}
                                farge="#0f5e57"
                            />
                        </Vis>
                        {beat < 2 && (
                            <Navn p={p} sted={[107.35, 12.75]} tekst="Mekong" farge="#155e75" />
                        )}
                        <Vis vis={beat === 1}>
                            <SvgKort
                                x={fx + 370}
                                y={fy + 20}
                                b={480}
                                linjer={['Jayavarman 2', 'konge over det hele']}
                                farge="#92400e"
                            />
                        </Vis>
                        <Vis vis={beat >= 2}>
                            <Navn p={p} sted={[105.08, 12.98]} tekst="Tonlé" farge="#155e75" />
                            <Navn p={p} sted={[105.08, 12.64]} tekst="Sap" farge="#155e75" />
                        </Vis>
                        <Vis vis={beat === 3}>
                            <Navn
                                p={p}
                                sted={[101.7, 14.15]}
                                tekst="Elver fra fjellene"
                                farge="#155e75"
                            />
                            {[
                                [103.86, 12.98],
                                [104.2, 12.74],
                                [104.42, 12.52],
                            ].map((q, i) => {
                                const [x, y] = xy(q as LngLat);
                                return (
                                    <g key={i} fill="#fef3c7">
                                        <ellipse cx={x} cy={y} rx={17} ry={8} />
                                        <path d={`M ${x + 13} ${y} l 14 -9 l 0 18 z`} />
                                    </g>
                                );
                            })}
                        </Vis>
                    </>
                )}

                {stort && (
                    <>
                        <Navn p={p} sted={[100.6, 15.7]} tekst="Thailand" />
                        <Navn p={p} sted={[103.9, 17.75]} tekst="Laos" />
                        <Navn p={p} sted={[96, 18.4]} tekst="Myanmar" />
                        <Navn p={p} sted={[108.3, beat === 0 ? 12.6 : 10.9]} tekst="Vietnam" />
                        <Vis vis={beat === 1}>
                            <circle
                                cx={ax}
                                cy={ay}
                                r={34}
                                fill="none"
                                stroke="#5b21b6"
                                strokeWidth={9}
                            />
                            <path
                                d={`M ${xy([108.1, 14.4]).join(' ')} Q ${xy([106.2, 14.9]).join(' ')} ${ax + 52} ${ay - 12}`}
                                fill="none"
                                stroke="#b91c1c"
                                strokeWidth={12}
                                markerEnd="url(#angkor-pil)"
                            />
                            <ellipse
                                cx={xy([108.6, 14.2])[0]}
                                cy={xy([108.6, 14.2])[1]}
                                rx={48}
                                ry={125}
                                fill="#7c3aed"
                                opacity={0.7}
                                filter="url(#angkor-uskarp)"
                                clipPath="url(#angkor-land)"
                            />
                            <SvgKort
                                x={xy([112, 14.2])[0]}
                                y={xy([112, 14.2])[1]}
                                b={330}
                                linjer={['Champa']}
                                farge="#5b21b6"
                            />
                        </Vis>
                    </>
                )}

                {fall && (
                    <>
                        <Vis vis={beat === 0}>
                            <SvgKort
                                x={420}
                                y={250}
                                b={620}
                                linjer={['Færre store templer', 'Makten svekker seg']}
                                farge="#92400e"
                            />
                        </Vis>
                        <Vis vis={beat === 1 || beat === 2}>
                            {(beat === 1 ? [-120, 0, 120] : [0]).map((dy) => (
                                <motion.path
                                    key={dy}
                                    d={`M ${ax - 520} ${ay + dy * 1.6 - 20} Q ${ax - 300} ${ay + dy * 1.2 - 50} ${ax - 60} ${ay + dy * 0.3 - 6}`}
                                    fill="none"
                                    stroke="#b91c1c"
                                    strokeWidth={14}
                                    markerEnd="url(#angkor-pil)"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.8, delay: 0.3 }}
                                />
                            ))}
                            <SvgKort
                                x={250}
                                y={ay - 10}
                                b={290}
                                linjer={['Thaihærer']}
                                farge="#991b1b"
                            />
                        </Vis>
                        <Vis vis={beat === 2}>
                            <SvgKort
                                x={ax + 330}
                                y={ay + 150}
                                b={420}
                                linjer={['Erobret og', 'plyndret']}
                                farge="#991b1b"
                            />
                        </Vis>
                        <Vis vis={beat === 3}>
                            <path
                                d={`M ${ax + 10} ${ay + 30} Q ${ax + 190} ${ay + 40} ${lx + 14} ${ly - 34}`}
                                fill="none"
                                stroke="#b91c1c"
                                strokeWidth={12}
                                markerEnd="url(#angkor-pil)"
                            />
                            <Punkt xy={[lx, ly]} farge="#b45309" />
                            <SvgKort
                                x={lx - 235}
                                y={ly + 40}
                                b={360}
                                linjer={['Ny hovedstad']}
                                farge="#92400e"
                            />
                            <Navn p={p} sted={[106.85, 12.9]} tekst="Mekong" farge="#155e75" />
                        </Vis>
                    </>
                )}

                {visAngkor && (
                    <>
                        <Punkt xy={[ax, ay]} />
                        <text
                            x={fall ? ax + 32 : ax - 32}
                            y={ay + 14}
                            textAnchor={fall ? 'start' : 'end'}
                            fontSize={stort ? 40 : 50}
                            fontWeight={800}
                            fill="#991b1b"
                            stroke="#fffdf7"
                            strokeWidth={9}
                            paintOrder="stroke"
                        >
                            Angkor
                        </text>
                    </>
                )}
                <text
                    x={800}
                    y={92}
                    textAnchor="middle"
                    fontSize={58}
                    fontWeight={700}
                    fontFamily='Georgia, "Times New Roman", serif'
                    fill="#3b2716"
                    stroke="#fffdf7"
                    strokeWidth={12}
                    paintOrder="stroke"
                >
                    {TITTEL[modus][beat]}
                </text>
                <text
                    x={1570}
                    y={876}
                    textAnchor="end"
                    fontSize={26}
                    fontWeight={600}
                    fill="#1e3a4a"
                >
                    {stort ? 'Omtrentlig område. Dagens grenser.' : 'Dagens grenser'}
                </text>
            </svg>
            {start && (
                <Oversiktskart
                    utsnitt={UTSNITT.start}
                    omrade={[
                        [60, -12],
                        [150, 50],
                    ]}
                    etikett="Asia"
                    stor
                />
            )}
        </div>
    );
}
