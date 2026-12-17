import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Kort, Overskrift, Tekst, Vis } from './figurer';

/**
 * Kart til Thrane-filmen. «europa»: opprøret i Paris i februar 1848 og Thrane i Drammen, til
 * slutt de to første foreningene (Drammen og Christiania). «norge»: Thrane reiser på
 * Østlandet, foreningene sprer seg til Vestlandet og Trøndelag, og de 30 000 medlemmene mot
 * velgerne i 1850. «amerika»: bevegelsen er nesten borte, Thrane reiser til USA og dør i
 * Eau Claire i Wisconsin.
 */

const B = 1600;
const H = 900;
type LngLat = [number, number];
type Modus = 'europa' | 'norge' | 'amerika';

const PARIS: LngLat = [2.35, 48.86];
const DRAMMEN: LngLat = [10.2, 59.74];
const CHRISTIANIA: LngLat = [10.75, 59.91];
const EAU_CLAIRE: LngLat = [-91.5, 44.81];
const NORGE_PKT: LngLat = [10.0, 61.0];

const EUROPA: Utsnitt = [
    [-12, 40],
    [32, 64],
];
const OSLOFJORD: Utsnitt = [
    [8.4, 59.25],
    [12.2, 60.4],
];
const NORGE: Utsnitt = [
    [-4, 57.6],
    [19, 65.2],
];
const ATLANTEN: Utsnitt = [
    [-112, 28],
    [32, 66],
];

const OVERSKRIFTER: Record<Modus, string[]> = {
    europa: [
        'Våren 1848',
        'Februar 1848: opprør i Paris',
        'Thrane i Drammen',
        'Thrane skriver',
        'De første foreningene',
    ],
    norge: [
        'Thrane reiser rundt',
        'Egne foreninger',
        'Østlandet, Vestlandet, Trøndelag',
        'Medlemmer mot velgere',
        'De fleste: ingen stemme',
    ],
    amerika: ['Bevegelsen: nesten borte', 'Til USA', 'Aviser i USA', 'Eau Claire, Wisconsin'],
};

function utsnittFor(modus: Modus, beat: number): Utsnitt {
    if (modus === 'europa') return beat === 4 ? OSLOFJORD : EUROPA;
    if (modus === 'norge') return NORGE;
    return beat === 0 ? NORGE : ATLANTEN;
}

/** Foreninger som prikker: Østlandet først, så Vestlandet og Trøndelag. */
const OST: LngLat[] = [
    [10.2, 59.74],
    [10.75, 59.91],
    [11.1, 60.2],
    [10.6, 60.8],
    [11.5, 60.9],
    [9.8, 60.3],
    [9.4, 59.4],
    [10.3, 59.27],
    [11.3, 59.3],
    [9.9, 61.4],
    [11.1, 61.3],
    [8.9, 60.5],
];
const VEST: LngLat[] = [
    [5.33, 60.39],
    [6.1, 61.2],
    [5.8, 59.4],
    [6.7, 60.6],
    [5.9, 62.2],
];
const TRONDELAG: LngLat[] = [
    [10.4, 63.43],
    [11.3, 63.8],
    [9.9, 63.1],
    [11.0, 63.1],
    [11.6, 64.1],
];
/** Thranes møtereiser på Østlandet: en løkke, uten stedsnavn. */
const REISE: LngLat[] = [
    [10.2, 59.74],
    [9.4, 59.4],
    [9.6, 60.2],
    [10.2, 60.8],
    [11.2, 61.1],
    [11.6, 60.4],
    [11.3, 59.5],
    [10.75, 59.91],
];

const Land = memo(function Land({
    geographies,
    sti,
    fremhev,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    fremhev: string[];
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String(g.id);
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={fremhev.includes(id) ? '#f1e3c2' : '#e4dfd0'}
                        stroke="#a8a08a"
                        strokeWidth={1.2}
                    />
                );
            })}
        </>
    );
});

function lagProj(u: Utsnitt): GeoProjection {
    return geoMercator().fitExtent(
        [
            [0, 0],
            [B, H],
        ],
        { type: 'MultiPoint', coordinates: [u[0], u[1]] } as never
    );
}

function Punkt({
    p,
    farge = '#0f172a',
    r = 13,
}: {
    p: [number, number];
    farge?: string;
    r?: number;
}) {
    return <circle cx={p[0]} cy={p[1]} r={r} fill={farge} stroke="#fff" strokeWidth={4} />;
}

export function ThraneKart({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'europa';
    const utsnitt = utsnittFor(modus, beat);
    const naer = utsnitt === OSLOFJORD || utsnitt === NORGE;
    const { geographies } = useFilmVerden(naer ? utsnitt : undefined);
    const proj = useMemo(() => lagProj(utsnitt), [utsnitt]);
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const linje = (pts: LngLat[]) => `M ${pts.map((ll) => p(ll).join(' ')).join(' L ')}`;
    const norge = geographies.find((g) => String(g.id) === '578');
    const norgeSti = norge ? (sti(norge as never) ?? '') : '';

    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    const nokkel = `${modus}-${utsnitt === OSLOFJORD ? 'o' : utsnitt === NORGE ? 'n' : utsnitt === EUROPA ? 'e' : 'a'}`;
    const fremhev = modus === 'amerika' && beat >= 1 ? ['578', '840'] : ['578'];

    // Uskarpe skyer for foreningene i hver landsdel.
    const sky = (ll: LngLat, rx: number, ry: number, farge: string, vis: boolean, key: string) => {
        if (!vis) return null;
        const [x, y] = p(ll);
        return (
            <motion.ellipse
                key={key}
                cx={x}
                cy={y}
                rx={rx}
                ry={ry}
                fill={farge}
                fillOpacity={modus === 'amerika' ? 0.18 : 0.5}
                filter="url(#thrane-uskarp)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
            />
        );
    };
    const visRegioner = (modus === 'norge' && beat >= 2) || (modus === 'amerika' && beat === 0);

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#cfe3f1' }}>
            <motion.svg
                key={nokkel}
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: playing ? 0.8 : 0 }}
            >
                <defs>
                    <filter id="thrane-uskarp" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation={18} />
                    </filter>
                    <clipPath id="thrane-norge">
                        <path d={norgeSti} />
                    </clipPath>
                </defs>
                <Land geographies={geographies} sti={sti} fremhev={fremhev} />

                {/* ---------- EUROPA ---------- */}
                {modus === 'europa' && beat <= 3 && (
                    <>
                        <Vis nar={beat === 0}>
                            <Kort
                                x={420}
                                y={560}
                                linjer={['1848: noe setter', 'fart i hele Europa']}
                                kant="#b45309"
                            />
                        </Vis>
                        <Vis nar={beat >= 1}>
                            <g>
                                <circle
                                    cx={p(PARIS)[0]}
                                    cy={p(PARIS)[1]}
                                    r={40}
                                    fill="none"
                                    stroke="#dc2626"
                                    strokeWidth={6}
                                >
                                    <animate
                                        attributeName="r"
                                        values="22;60;22"
                                        dur="1.8s"
                                        repeatCount="indefinite"
                                    />
                                </circle>
                                <Punkt p={p(PARIS)} farge="#dc2626" r={15} />
                                <Tekst
                                    x={p(PARIS)[0] - 30}
                                    y={p(PARIS)[1] + 60}
                                    anker="end"
                                    str={40}
                                    farge="#991b1b"
                                >
                                    Paris
                                </Tekst>
                            </g>
                        </Vis>
                        <Vis nar={beat === 1}>
                            <Kort
                                x={300}
                                y={190}
                                linjer={['Opprør i flere land:', 'stemmerett og', 'bedre kår']}
                                kant="#dc2626"
                            />
                        </Vis>
                        <Vis nar={beat >= 2}>
                            <Punkt p={p(DRAMMEN)} farge="#1e3a8a" r={14} />
                            <Tekst
                                x={p(DRAMMEN)[0] + 26}
                                y={p(DRAMMEN)[1] + 12}
                                anker="start"
                                str={40}
                                farge="#1e3a8a"
                            >
                                Drammen
                            </Tekst>
                        </Vis>
                        <Vis nar={beat === 2}>
                            <Kort
                                x={420}
                                y={250}
                                linjer={['Marcus Thrane:', 'redaktør for', 'Drammens Adresse']}
                                kant="#1e3a8a"
                            />
                        </Vis>
                        <Vis nar={beat === 3}>
                            <g transform="translate(420 230)">
                                <rect
                                    x={-210}
                                    y={0}
                                    width={420}
                                    height={300}
                                    rx={10}
                                    fill="#fffdf5"
                                    stroke="#78716c"
                                    strokeWidth={4}
                                />
                                <text
                                    x={0}
                                    y={58}
                                    textAnchor="middle"
                                    fontSize={36}
                                    fontWeight={800}
                                    fill="#0f172a"
                                >
                                    Drammens Adresse
                                </text>
                                <line
                                    x1={-180}
                                    y1={80}
                                    x2={180}
                                    y2={80}
                                    stroke="#0f172a"
                                    strokeWidth={3}
                                />
                                <text
                                    x={0}
                                    y={150}
                                    textAnchor="middle"
                                    fontSize={34}
                                    fontWeight={800}
                                    fill="#1e3a8a"
                                >
                                    Stemmerett for alle
                                </text>
                                <text
                                    x={0}
                                    y={210}
                                    textAnchor="middle"
                                    fontSize={30}
                                    fontWeight={700}
                                    fill="#334155"
                                >
                                    Bedre forhold for
                                </text>
                                <text
                                    x={0}
                                    y={252}
                                    textAnchor="middle"
                                    fontSize={30}
                                    fontWeight={700}
                                    fill="#334155"
                                >
                                    vanlige folk
                                </text>
                            </g>
                        </Vis>
                    </>
                )}
                {modus === 'europa' && beat === 4 && (
                    <>
                        <Punkt p={p(DRAMMEN)} farge="#1e3a8a" r={18} />
                        <Punkt p={p(CHRISTIANIA)} farge="#b45309" r={18} />
                        <Tekst x={p(DRAMMEN)[0]} y={p(DRAMMEN)[1] + 70} str={44} farge="#1e3a8a">
                            Drammen
                        </Tekst>
                        <Tekst
                            x={p(CHRISTIANIA)[0] + 30}
                            y={p(CHRISTIANIA)[1] - 34}
                            anker="start"
                            str={44}
                            farge="#92400e"
                        >
                            Christiania
                        </Tekst>
                        <Kort
                            x={p(DRAMMEN)[0] - 60}
                            y={p(DRAMMEN)[1] + 110}
                            linjer={['Desember 1848:', 'første arbeiderforening']}
                            kant="#1e3a8a"
                        />
                        <Kort
                            x={p(CHRISTIANIA)[0] + 270}
                            y={p(CHRISTIANIA)[1] - 260}
                            linjer={['Mars 1849:', 'forening i Christiania']}
                            kant="#b45309"
                            forsinkelse={playing ? 1.2 : 0}
                        />
                    </>
                )}

                {/* ---------- NORGE ---------- */}
                <g clipPath="url(#thrane-norge)">
                    {sky([10.6, 60.5], 150, 150, '#dc2626', visRegioner, 'ost')}
                    {sky([6.4, 60.9], 90, 150, '#dc2626', visRegioner, 'vest')}
                    {sky([10.9, 63.5], 110, 90, '#dc2626', visRegioner, 'tr')}
                </g>
                {modus === 'norge' && beat === 0 && (
                    <>
                        <motion.path
                            d={linje(REISE)}
                            fill="none"
                            stroke="#b45309"
                            strokeWidth={7}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: playing ? 3 : 0 }}
                        />
                        <Kort
                            x={330}
                            y={330}
                            linjer={['Thrane reiser', 'og holder møter']}
                            kant="#b45309"
                        />
                    </>
                )}
                {modus === 'norge' &&
                    beat >= 1 &&
                    beat <= 2 &&
                    [...OST, ...(beat >= 2 ? [...VEST, ...TRONDELAG] : [])].map((ll, i) => (
                        <motion.circle
                            key={`f${i}`}
                            cx={p(ll)[0]}
                            cy={p(ll)[1]}
                            r={10}
                            fill="#991b1b"
                            stroke="#fff"
                            strokeWidth={3}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: playing ? (i % 12) * 0.12 : 0 }}
                        />
                    ))}
                {modus === 'norge' && beat === 1 && (
                    <Kort
                        x={330}
                        y={330}
                        linjer={['Egne foreninger,', 'egne ledere']}
                        kant="#991b1b"
                    />
                )}
                {modus === 'norge' && beat === 2 && (
                    <>
                        <Tekst
                            x={p([11.6, 60.0])[0]}
                            y={p([11.6, 60.0])[1]}
                            anker="start"
                            str={40}
                            farge="#7f1d1d"
                        >
                            Østlandet
                        </Tekst>
                        <Tekst
                            x={p([4.7, 61.4])[0]}
                            y={p([4.7, 61.4])[1]}
                            anker="end"
                            str={40}
                            farge="#7f1d1d"
                        >
                            Vestlandet
                        </Tekst>
                        <Tekst
                            x={p([12.2, 63.9])[0]}
                            y={p([12.2, 63.9])[1]}
                            anker="start"
                            str={40}
                            farge="#7f1d1d"
                        >
                            Trøndelag
                        </Tekst>
                    </>
                )}
                {modus === 'norge' && beat >= 3 && <Stolper beat={beat} playing={playing} />}

                {/* ---------- AMERIKA ---------- */}
                {modus === 'amerika' && beat === 0 && (
                    <Kort
                        x={330}
                        y={330}
                        linjer={['Da Thrane slapp ut:', 'bevegelsen nesten borte']}
                        kant="#475569"
                    />
                )}
                {modus === 'amerika' && beat >= 1 && (
                    <>
                        <Punkt p={p(NORGE_PKT)} farge="#1e3a8a" r={14} />
                        <Tekst
                            x={p(NORGE_PKT)[0]}
                            y={p(NORGE_PKT)[1] - 40}
                            str={40}
                            farge="#1e3a8a"
                        >
                            Norge
                        </Tekst>
                        <Punkt p={p(EAU_CLAIRE)} farge="#b45309" r={14} />
                        <Tekst
                            x={p(EAU_CLAIRE)[0]}
                            y={p(EAU_CLAIRE)[1] - 40}
                            str={40}
                            farge="#92400e"
                        >
                            Wisconsin, USA
                        </Tekst>
                    </>
                )}
                {modus === 'amerika' && beat === 1 && (
                    <>
                        <Kort
                            x={p(NORGE_PKT)[0] - 40}
                            y={p(NORGE_PKT)[1] + 60}
                            linjer={['1862: Josephine dør', 'Året etter: til USA']}
                            kant="#1e3a8a"
                        />
                        <Kort
                            x={780}
                            y={560}
                            linjer={['Mange tusen andre', 'nordmenn reiste også']}
                            kant="#475569"
                            forsinkelse={playing ? 1.5 : 0}
                        />
                    </>
                )}
                {modus === 'amerika' && beat === 2 && (
                    <Kort
                        x={p(EAU_CLAIRE)[0] + 60}
                        y={p(EAU_CLAIRE)[1] + 60}
                        linjer={['Thrane skriver', 'politiske aviser']}
                        kant="#b45309"
                    />
                )}
                {modus === 'amerika' && beat === 3 && (
                    <Kort
                        x={p(EAU_CLAIRE)[0] + 60}
                        y={p(EAU_CLAIRE)[1] + 60}
                        linjer={['Eau Claire:', 'Thrane dør i 1890']}
                        kant="#b45309"
                    />
                )}
            </motion.svg>
            <Overskrift tekst={overskrift} />
            <Oversiktskart
                utsnitt={OSLOFJORD}
                omrade={[
                    [-2, 54],
                    [26, 66],
                ]}
                plassering="nede-venstre"
                synlig={modus === 'europa' && beat === 4}
                etikett="Norge"
            />
        </div>
    );
}

/** To stolper: thranittene mot alle som stemte i 1850. En skisse: bare 30 000 er et tall. */
function Stolper({ beat, playing }: { beat: number; playing: boolean }) {
    const x = 90;
    const y = 520;
    const full = 620;
    return (
        <g>
            <rect
                x={x - 30}
                y={y - 60}
                width={full + 300}
                height={340}
                rx={20}
                fill="#ffffff"
                stroke="#991b1b"
                strokeWidth={5}
            />
            <text x={x} y={y - 8} fontSize={34} fontWeight={800} fill="#0f172a">
                Thranittene: ca. 30 000
            </text>
            <motion.rect
                x={x}
                y={y + 10}
                height={56}
                rx={8}
                fill={beat === 4 ? '#94a3b8' : '#991b1b'}
                initial={{ width: 0 }}
                animate={{ width: full * 0.93 }}
                transition={{ duration: playing ? 1.2 : 0 }}
            />
            {beat === 4 && (
                <text x={x + 20} y={y + 50} fontSize={30} fontWeight={800} fill="#ffffff">
                    de fleste: uten stemme
                </text>
            )}
            <text x={x} y={y + 120} fontSize={34} fontWeight={800} fill="#0f172a">
                Alle som stemte i 1850: litt flere
            </text>
            <motion.rect
                x={x}
                y={y + 138}
                height={56}
                rx={8}
                fill="#1e3a8a"
                initial={{ width: 0 }}
                animate={{ width: full }}
                transition={{ duration: playing ? 1.2 : 0, delay: playing ? 0.6 : 0 }}
            />
            <text x={x} y={y + 252} fontSize={26} fontWeight={600} fill="#475569">
                Skisse: lengdene er ikke målt
            </text>
        </g>
    );
}
