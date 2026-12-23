import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoArea, geoConicConformal, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import type { VisualProps } from '../../types';
import { rammePunkter, type LngLat } from '../../kart/grenser';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { BANKEN, ISEN, MIDTEN, NORDOVER, NORSKEKYST, RENNA, STORST } from './kystlinjer';
import { SvgKort, Vis } from './felles';

/**
 * Nordsjøen i fire moduser:
 * - storst: landet stiger fram mellom England og Danmark
 * - krymper: landet blir mindre, til Doggerbanken også er borte
 * - bolge: spor etter bølgen fra Storegga
 * - veien: folk på vei mot Norge langs land
 */

type Modus = 'storst' | 'krymper' | 'bolge' | 'veien';

const UTSNITT: Record<Modus, Utsnitt> = {
    storst: [
        [-11, 50.4],
        [19, 60.6],
    ],
    krymper: [
        [-9, 51],
        [17, 60.4],
    ],
    bolge: [
        [-24, 56.5],
        [38, 71.8],
    ],
    veien: [
        [-8, 52.4],
        [19, 61.8],
    ],
};

const TITTEL: Record<Modus, string[]> = {
    storst: [
        'Nordsjøen i dag',
        'Mye vann er bundet i is',
        'Tørt land',
        'På det største: som Storbritannia i dag',
        'Norskerenna',
    ],
    krymper: ['Bit for bit', 'De høyeste delene', 'Doggerbanken', 'Folkene levde videre'],
    bolge: ['Spor langs Norge', 'Spor i vest', 'Så høyt ligger sporene'],
    veien: ['Trolig gjennom Doggerland', 'Tett på land', 'Veien langs land er borte'],
};

const LAND = '#efe4c8';
const GRONN = '#7fa650';

/** Myk, lukket kystlinje gjennom punktene. */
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
                    fill={LAND}
                    stroke="#b7a67f"
                    strokeWidth={1.5}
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
    farge = '#4a3b20',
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
            strokeWidth={7}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

/** Land som toner inn og ut. */
function Flekk({ d, vis, blass = false }: { d: string; vis: boolean; blass?: boolean }) {
    return (
        <motion.path
            d={d}
            fill={GRONN}
            stroke="#e9d9a0"
            strokeWidth={6}
            initial={{ opacity: 0 }}
            animate={{ opacity: vis ? (blass ? 0.45 : 1) : 0 }}
            transition={{ duration: 1.8 }}
        />
    );
}

export function DoggerlandKart({ beat, props }: VisualProps<{ modus: Modus }>) {
    const { modus } = props;
    const { geographies } = useFilmVerden(UTSNITT[modus]);
    const { p, sti } = useMemo(() => {
        const pr = geoConicConformal()
            .parallels([51, 66])
            .rotate([-(UTSNITT[modus][0][0] + UTSNITT[modus][1][0]) / 2, 0])
            .fitExtent(
                [
                    [0, 90],
                    [1600, 890],
                ],
                rammePunkter(...UTSNITT[modus]) as never
            );
        return { p: pr, sti: geoPath(pr) };
    }, [modus]);
    const former = useMemo(
        () => ({
            storst: myk(p, STORST),
            midten: myk(p, MIDTEN),
            banken: myk(p, BANKEN),
            renna: linje(p, RENNA),
            kyst: linje(p, NORSKEKYST),
        }),
        [p]
    );
    /** Bare selve øya Storbritannia, uten Nord-Irland. */
    const gb = useMemo(() => {
        const uk = geographies.find((g) => String((g as { id?: unknown }).id) === '826') as
            | { geometry: { type: string; coordinates: unknown[] } }
            | undefined;
        if (!uk) return '';
        const deler =
            uk.geometry.type === 'MultiPolygon'
                ? uk.geometry.coordinates
                : [uk.geometry.coordinates];
        const storst = deler
            .map((c) => ({ type: 'Polygon', coordinates: c }))
            .sort((a, b) => geoArea(b as never) - geoArea(a as never))[0];
        return sti(storst as never) ?? '';
    }, [geographies, sti]);

    const stort =
        modus === 'storst'
            ? beat >= 2
            : modus === 'veien'
              ? beat < 2
              : modus === 'krymper' && beat === 0;
    const xy = (q: LngLat) => p(q) as [number, number];

    return (
        <div className="absolute inset-0" style={{ background: '#7fb2cc' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full"
            >
                {(modus === 'storst' || modus === 'veien') && (
                    <motion.path
                        d={former.renna}
                        fill="none"
                        stroke="#1f4e79"
                        strokeWidth={40}
                        strokeLinecap="round"
                        initial={{ opacity: 0 }}
                        animate={{
                            opacity:
                                (modus === 'storst' && beat === 4) ||
                                (modus === 'veien' && beat === 1)
                                    ? 0.85
                                    : 0,
                        }}
                        transition={{ duration: 1 }}
                    />
                )}
                {modus !== 'bolge' && (
                    <>
                        {modus === 'krymper' && (
                            <motion.path
                                d={former.storst}
                                fill="none"
                                stroke="#fffdf7"
                                strokeWidth={4}
                                strokeDasharray="14 12"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: beat === 1 || beat === 3 ? 0.8 : 0 }}
                                transition={{ duration: 1 }}
                            />
                        )}
                        <Flekk d={former.banken} vis={modus === 'krymper' && beat === 1} />
                        <Flekk d={former.midten} vis={modus === 'krymper' && beat === 0} />
                        {modus === 'krymper' && beat === 0 ? (
                            <motion.path
                                d={former.storst}
                                fill={GRONN}
                                stroke="#e9d9a0"
                                strokeWidth={6}
                                initial={{ opacity: 1 }}
                                animate={{ opacity: 0 }}
                                transition={{ duration: 2.6, delay: 1.6 }}
                            />
                        ) : (
                            <Flekk
                                d={former.storst}
                                vis={stort || (modus === 'storst' && beat === 1)}
                                blass={!stort}
                            />
                        )}
                    </>
                )}
                {modus === 'bolge' && <Bolger midt={xy([3.6, 64.4])} />}
                {modus === 'veien' && beat === 2 && (
                    <path
                        d={former.storst}
                        fill="none"
                        stroke="#fffdf7"
                        strokeWidth={4}
                        strokeDasharray="14 12"
                        opacity={0.5}
                    />
                )}
                <Land geographies={geographies} sti={sti} />

                {modus === 'storst' && (
                    <>
                        <Vis vis={beat === 1}>
                            <path
                                d={myk(p, ISEN)}
                                fill="#f4fafd"
                                stroke="#7fb0d0"
                                strokeWidth={9}
                            />
                            {/* Sprekker i isen, så den ikke leses som en sky */}
                            {[0.82, 0.62, 0.42].map((s) => (
                                <path
                                    key={s}
                                    d={myk(p, ISEN)}
                                    fill="none"
                                    stroke="#a9cbe0"
                                    strokeWidth={4 / s}
                                    transform={`translate(${xy([14, 63]).join(' ')}) scale(${s}) translate(${xy(
                                        [14, 63]
                                    )
                                        .map((n) => -n)
                                        .join(' ')})`}
                                />
                            ))}
                            <SvgKort
                                x={1240}
                                y={215}
                                b={330}
                                linjer={['Vann bundet', 'i is']}
                                farge="#1f4e79"
                            />
                            <Havsnitt />
                        </Vis>
                        <Vis vis={beat === 3}>
                            <path d={gb} fill="#d98e2b" stroke="#8a5310" strokeWidth={4} />
                            <Sammenlign
                                gb={gb}
                                doggerland={former.storst}
                                land={geographies}
                                sti={sti}
                            />
                        </Vis>
                        <Vis vis={beat === 0 || beat === 2 || beat === 4}>
                            <Navn p={p} sted={[-1.5, 52.4]} tekst="England" />
                            <Navn p={p} sted={[9.4, 56]} tekst="Danmark" />
                        </Vis>
                        <Vis vis={beat === 2}>
                            <Navn p={p} sted={[6.4, 51.9]} tekst="Nederland" str={34} />
                            <Navn p={p} sted={[11.6, 53.2]} tekst="Nord-Tyskland" str={34} />
                        </Vis>
                        <Vis vis={beat === 3}>
                            <Navn p={p} sted={[-1.9, 52.7]} tekst="Storbritannia" str={34} />
                        </Vis>
                        <Vis vis={beat >= 2}>
                            <Navn
                                p={p}
                                sted={[4, 54.4]}
                                tekst="Doggerland"
                                str={48}
                                farge="#2f4a16"
                            />
                        </Vis>
                        <Vis vis={beat === 0}>
                            <Navn
                                p={p}
                                sted={[3.2, 55.6]}
                                tekst="Nordsjøen"
                                str={48}
                                farge="#1f4e79"
                            />
                        </Vis>
                        <Vis vis={beat === 4}>
                            <Navn p={p} sted={[8.6, 60.2]} tekst="Norge" />
                            <SvgKort
                                x={500}
                                y={250}
                                b={390}
                                linjer={['Norskerenna:', 'dyp renne i havet']}
                                farge="#1f4e79"
                            />
                            <path
                                d={`M 695 262 L ${xy([4.2, 58.95]).join(' ')}`}
                                stroke="#1f4e79"
                                strokeWidth={6}
                            />
                        </Vis>
                    </>
                )}

                {modus === 'krymper' && (
                    <>
                        <Vis vis={beat <= 1}>
                            <Navn p={p} sted={[-1.6, 52.3]} tekst="England" />
                            <Navn p={p} sted={[9.4, 56]} tekst="Danmark" />
                        </Vis>
                        <Vis vis={beat === 0}>
                            <Navn
                                p={p}
                                sted={[4.2, 54.3]}
                                tekst="Doggerland"
                                str={48}
                                farge="#2f4a16"
                            />
                        </Vis>
                        <Vis vis={beat === 1}>
                            <Navn
                                p={p}
                                sted={[2.9, 55.85]}
                                tekst="Doggerbanken"
                                str={40}
                                farge="#2f4a16"
                            />
                        </Vis>
                        <Vis vis={beat === 2}>
                            <motion.path
                                d={former.banken}
                                fill={GRONN}
                                stroke="#e9d9a0"
                                strokeWidth={6}
                                initial={{ opacity: 1 }}
                                animate={{ opacity: 0 }}
                                transition={{ duration: 2.4, delay: 1 }}
                            />
                            <path
                                d={former.banken}
                                fill="none"
                                stroke="#7f1d1d"
                                strokeWidth={7}
                                strokeDasharray="16 10"
                            />
                            <SvgKort
                                x={xy([3, 56.9])[0]}
                                y={xy([3, 56.9])[1]}
                                b={430}
                                linjer={['Oversvømt for rundt', '7 800 år siden']}
                                farge="#7f1d1d"
                            />
                        </Vis>
                        <Vis vis={beat === 3}>
                            {(
                                [
                                    ['England', [-0.6, 53.9]],
                                    ['Danmark', [8.9, 55.9]],
                                    ['Nederland', [5.3, 52.2]],
                                    ['Norge', [7.4, 57.75]],
                                ] as [string, LngLat][]
                            ).map(([navn, sted], i) => {
                                const [x, y] = xy(sted);
                                return (
                                    <motion.g
                                        key={navn}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.3 + i * 0.45 }}
                                    >
                                        <path
                                            d={`M ${x - 34} ${y - 42} L ${x} ${y - 104} L ${x + 34} ${y - 42} Z`}
                                            fill="#a77b4d"
                                            stroke="#4a2f1b"
                                            strokeWidth={5}
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d={`M ${x - 10} ${y - 44} L ${x} ${y - 72} L ${x + 10} ${y - 44} Z`}
                                            fill="#2e2016"
                                        />
                                        <Navn p={p} sted={sted} tekst={navn} />
                                    </motion.g>
                                );
                            })}
                        </Vis>
                    </>
                )}

                {modus === 'bolge' && (
                    <>
                        <circle
                            cx={xy([3.6, 64.4])[0]}
                            cy={xy([3.6, 64.4])[1]}
                            r={16}
                            fill="#7f1d1d"
                            stroke="#fff"
                            strokeWidth={4}
                        />
                        <Navn p={p} sted={[-0.6, 65.2]} tekst="Raset" farge="#7f1d1d" />
                        <motion.path
                            d={former.kyst}
                            fill="none"
                            stroke="#c2410c"
                            strokeWidth={16}
                            strokeLinecap="round"
                            initial={{ pathLength: beat === 0 ? 0 : 1 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 2.4 }}
                        />
                        <Navn p={p} sted={[9.4, 59.5]} tekst="Bømlo" />
                        <Navn p={p} sted={[30.5, 71.6]} tekst="Nordkapp" />
                        <Vis vis={beat >= 1}>
                            {(
                                [
                                    ['Færøyene', [-7, 62], [-12.6, 62.1]],
                                    ['Shetland', [-1.3, 60.4], [-6.2, 60.35]],
                                    ['Skottland', [-2.4, 57.3], [-10.6, 57.6]],
                                ] as [string, LngLat, LngLat][]
                            ).map(([navn, sted, tekst]) => (
                                <g key={navn}>
                                    <circle
                                        cx={xy(sted)[0]}
                                        cy={xy(sted)[1]}
                                        r={17}
                                        fill="#c2410c"
                                        stroke="#fff"
                                        strokeWidth={4}
                                    />
                                    <Navn p={p} sted={tekst} tekst={navn} />
                                </g>
                            ))}
                        </Vis>
                        {beat === 2 && <Hoyder />}
                    </>
                )}

                {modus === 'veien' && (
                    <>
                        <Navn p={p} sted={[9, 60.4]} tekst="Norge" />
                        <Navn p={p} sted={[10.3, 55.9]} tekst="Danmark" />
                        <Navn p={p} sted={[-1.8, 53.4]} tekst="England" />
                        <Vis vis={beat <= 1}>
                            <Navn
                                p={p}
                                sted={[beat === 0 ? 2.5 : 3.6, beat === 0 ? 54.5 : 54]}
                                tekst="Doggerland"
                                str={48}
                                farge="#2f4a16"
                            />
                        </Vis>
                        <Vis vis={beat === 0}>
                            <motion.path
                                d={linje(p, NORDOVER)}
                                fill="none"
                                stroke="#7c2d12"
                                strokeWidth={14}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 3 }}
                            />
                            <motion.path
                                d="M -30 16 L 0 -40 L 30 16 Z"
                                transform={`translate(${xy([10.7, 58.75]).join(' ')}) rotate(4) scale(0.8)`}
                                fill="#7c2d12"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 2.8 }}
                            />
                            <SvgKort
                                x={xy([2.4, 58.5])[0]}
                                y={xy([2.4, 58.5])[1]}
                                b={430}
                                linjer={['Trolig vei nordover', '(tenkt rute)']}
                                str={36}
                                farge="#7c2d12"
                            />
                        </Vis>
                        <Vis vis={beat === 1}>
                            <SvgKort
                                x={400}
                                y={260}
                                b={460}
                                linjer={['Norskerenna:', 'dypt vann de unngikk']}
                                farge="#1f4e79"
                            />
                            <path
                                d={`M 632 262 L ${xy([4.1, 59.4]).join(' ')}`}
                                stroke="#1f4e79"
                                strokeWidth={6}
                            />
                            <Rute
                                d={linje(p, [
                                    [0.6, 55.7],
                                    [2.4, 56.25],
                                    [4.4, 56.4],
                                    [6.4, 56.4],
                                    [7.8, 57.05],
                                    [9.2, 57.75],
                                    [10.5, 57.95],
                                    [10.7, 58.75],
                                ])}
                            />
                            <Bat x={xy([3.6, 56.4])[0]} y={xy([3.6, 56.4])[1]} />
                        </Vis>
                        <Vis vis={beat === 2}>
                            <SvgKort
                                x={xy([3.6, 55])[0]}
                                y={xy([3.6, 55])[1]}
                                b={440}
                                linjer={['Nå er det bare hav']}
                                farge="#1f4e79"
                            />
                            <Rute
                                d={linje(p, [
                                    [6.2, 55.75],
                                    [5.8, 56.4],
                                    [6.2, 57.1],
                                    [6.9, 57.65],
                                ])}
                            />
                            <path
                                d="M -26 14 L 0 -36 L 26 14 Z"
                                transform={`translate(${xy([6.95, 57.7]).join(' ')}) rotate(32)`}
                                fill="#7c2d12"
                            />
                            <Bat x={xy([5.9, 56.45])[0]} y={xy([5.9, 56.45])[1]} />
                            <SvgKort
                                x={xy([1.6, 57.5])[0]}
                                y={xy([1.6, 57.5])[1]}
                                b={330}
                                linjer={['Sjøvei til Norge', '(tenkt rute)']}
                                str={34}
                                farge="#7c2d12"
                            />
                        </Vis>
                    </>
                )}

                <text
                    x={800}
                    y={74}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={700}
                    fontFamily='Georgia, "Times New Roman", serif'
                    fill="#12324a"
                    stroke="#fffdf7"
                    strokeWidth={9}
                    paintOrder="stroke"
                >
                    {TITTEL[modus][beat]}
                </text>
                {modus !== 'bolge' && (modus !== 'storst' || beat >= 2) && (
                    <text
                        x={1570}
                        y={872}
                        textAnchor="end"
                        fontSize={28}
                        fontWeight={700}
                        fill="#12324a"
                        stroke="#fffdf7"
                        strokeWidth={6}
                        paintOrder="stroke"
                    >
                        Kystlinjene er omtrentlige
                    </text>
                )}
            </svg>
        </div>
    );
}

/** Storbritannia og Doggerland ved siden av hverandre, i samme målestokk som kartet. */
function Sammenlign({
    gb,
    doggerland,
    land,
    sti,
}: {
    gb: string;
    doggerland: string;
    land: unknown[];
    sti: GeoPath;
}) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
        >
            <defs>
                {/* Bare den delen som er hav i dag, som på kartet */}
                <mask
                    id="dogger-bare-havet"
                    maskUnits="userSpaceOnUse"
                    x={0}
                    y={0}
                    width={1600}
                    height={900}
                >
                    <rect width={1600} height={900} fill="#fff" />
                    {land.map((g, i) => (
                        <path key={i} d={sti(g as never) ?? ''} fill="#000" />
                    ))}
                </mask>
            </defs>
            <rect
                x={1000}
                y={125}
                width={570}
                height={520}
                rx={22}
                fill="#eaf4fa"
                stroke="#12324a"
                strokeWidth={5}
            />
            <g transform="translate(820 -10) scale(0.62)">
                <path d={gb} fill="#d98e2b" stroke="#8a5310" strokeWidth={5} />
            </g>
            <g transform="translate(900 -20) scale(0.62)">
                <path
                    d={doggerland}
                    fill={GRONN}
                    stroke="#3f6212"
                    strokeWidth={5}
                    mask="url(#dogger-bare-havet)"
                />
            </g>
            <text
                x={1285}
                y={618}
                textAnchor="middle"
                fontSize={36}
                fontWeight={800}
                fill="#12324a"
            >
                Omtrent samme størrelse
            </text>
        </motion.g>
    );
}

/** Tenkt rute for en båt, prikket. */
function Rute({ d }: { d: string }) {
    return (
        <path
            d={d}
            fill="none"
            stroke="#7c2d12"
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray="2 17"
        />
    );
}

/** Stokkebåt med to padlere, sett fra siden. */
function Bat({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(0.75)`}>
            {[-20, 20].map((dx) => (
                <g key={dx}>
                    <path
                        d={`M ${dx - 11} 2 L ${dx} -30 L ${dx + 11} 2 Z`}
                        fill="#a9743f"
                        stroke="#3b2716"
                        strokeWidth={3}
                    />
                    <circle
                        cx={dx}
                        cy={-36}
                        r={9}
                        fill="#e0b08a"
                        stroke="#3b2716"
                        strokeWidth={3}
                    />
                    <path
                        d={`M ${dx + 6} -16 L ${dx + 24} 20`}
                        stroke="#3b2716"
                        strokeWidth={5}
                        strokeLinecap="round"
                    />
                </g>
            ))}
            <path
                d="M -62 -4 Q 0 8 62 -4 Q 46 20 0 20 Q -46 20 -62 -4 Z"
                fill="#7a4f2c"
                stroke="#3b2716"
                strokeWidth={4}
            />
        </g>
    );
}

/** Lite snitt som viser at havnivået faller, midt i Nordsjøen på kartet. */
function Havsnitt() {
    return (
        <g transform="translate(24 130) scale(0.82)">
            <rect
                width={470}
                height={330}
                rx={18}
                fill="#eaf4fa"
                stroke="#1f4e79"
                strokeWidth={6}
            />
            <motion.rect
                x={6}
                width={458}
                fill="#2f86a3"
                initial={{ y: 110, height: 150 }}
                animate={{ y: 205, height: 55 }}
                transition={{ duration: 3, delay: 0.6 }}
            />
            <path
                d="M 6 90 L 110 105 L 220 185 L 340 235 L 464 250 V 262 H 6 Z"
                fill="#a5814f"
                stroke="#6b5230"
                strokeWidth={5}
            />
            <line
                x1={150}
                x2={458}
                y1={110}
                y2={110}
                stroke="#1f4e79"
                strokeWidth={4}
                strokeDasharray="12 9"
            />
            <path
                d="M 390 122 V 186 M 368 164 L 390 190 L 412 164"
                fill="none"
                stroke="#c2410c"
                strokeWidth={10}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <text x={296} y={92} textAnchor="middle" fontSize={32} fontWeight={700} fill="#1f4e79">
                havet før
            </text>
            <text x={235} y={308} textAnchor="middle" fontSize={38} fontWeight={800} fill="#c2410c">
                Havet synker
            </text>
        </g>
    );
}

/** Ringer som brer seg ut fra raset én gang, og blir stående. */
function Bolger({ midt }: { midt: [number, number] }) {
    return (
        <g transform={`translate(${midt[0]} ${midt[1]})`}>
            {[1, 2, 3, 4].map((i) => (
                <motion.circle
                    key={i}
                    r={i * 70}
                    fill="none"
                    stroke="#fffdf7"
                    strokeWidth={9 - i}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 0.85 - i * 0.12 }}
                    transition={{ duration: 0.7 + i * 0.6, ease: 'easeOut' }}
                />
            ))}
        </g>
    );
}

/** Laveste og høyeste spor i en strandskråning, i samme målestokk som mennesket: 3 og 20 meter. */
function Hoyder() {
    const bunn = 800;
    const m = 21;
    /** Skråningen stiger jevnt fra vannkanten. */
    const x = (h: number) => 1135 + h * 18;
    return (
        <g>
            <rect
                x={1000}
                y={270}
                width={560}
                height={590}
                rx={22}
                fill="#fffdf7"
                stroke="#12324a"
                strokeWidth={5}
            />
            <path
                d={`M 1022 838 L ${x(0)} ${bunn} L ${x(21)} ${bunn - 21 * m} L 1538 ${bunn - 21.6 * m} V 840 H 1022 Z`}
                fill="#a5814f"
            />
            <path d={`M 1003 ${bunn} H ${x(0)} L 1022 838 H 1003 Z`} fill="#5fa3c0" />
            {[
                { h: 3, t: '3 meter' },
                { h: 20, t: '20 meter' },
            ].map(({ h, t }, i) => (
                <motion.g
                    key={t}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.7, delay: 0.3 + i * 0.8 }}
                >
                    <path
                        d={`M 1040 ${bunn - h * m} H ${x(h) - 26}`}
                        stroke="#c2410c"
                        strokeWidth={5}
                        strokeDasharray="12 9"
                    />
                    <path
                        d={`M ${x(h - 0.8)} ${bunn - (h - 0.8) * m} L ${x(h + 0.8)} ${bunn - (h + 0.8) * m}`}
                        stroke="#ffd98a"
                        strokeWidth={20}
                        strokeLinecap="round"
                    />
                    <text
                        x={1030}
                        y={bunn - h * m - 18}
                        fontSize={42}
                        fontWeight={800}
                        fill="#7c2d12"
                    >
                        {t}
                    </text>
                </motion.g>
            ))}
            {/* Et menneske på 1,7 meter */}
            <g transform={`translate(${x(8)} ${bunn - 8 * m})`}>
                <circle cy={-31} r={6} fill="#e0b08a" stroke="#3b2716" strokeWidth={2} />
                <path d="M -7 0 L -5 -24 H 5 L 7 0 Z" fill="#3b2716" />
            </g>
            <text
                x={1530}
                y={bunn + 28}
                textAnchor="end"
                fontSize={30}
                fontWeight={700}
                fill="#fffdf7"
            >
                målt fra havet den gangen
            </text>
        </g>
    );
}
