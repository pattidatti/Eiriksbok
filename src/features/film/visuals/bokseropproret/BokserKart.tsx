import { memo, useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoCentroid, geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';

/**
 * Kart til bokseropprøret.
 * - «riket»: Qing-Kina, Mandsjuria, opiumskrigene og havnene, nederlaget mot Japan i 1895.
 * - «krav»: stormaktenes krav (skisse), frykten for å bli delt opp, og Afrika som ble delt.
 * - «spredning»: Shandong 1899, bevegelsen vokser, styrken fra Tianjin som må snu, Beijing.
 * - «munthe»: Bergen og Kina, så Tianjin og portene i Beijing.
 */

type Modus = 'riket' | 'krav' | 'spredning' | 'munthe';
type LngLat = [number, number];
type Utsnitt = [LngLat, LngLat];
type Proj = (ll: LngLat) => [number, number];

const B = 1600;
const H = 900;

const KINA = '156';
const JAPAN = '392';

const BEIJING: LngLat = [116.4, 39.9];
const TIANJIN: LngLat = [117.2, 39.13];
const BERGEN: LngLat = [5.3, 60.4];
const SHANDONG: LngLat = [118.3, 36.4];

const VID: Utsnitt = [
    [92, 16],
    [148, 54],
];
const NORD: Utsnitt = [
    [106, 31],
    [130, 44.5],
];
const NAER: Utsnitt = [
    [114.3, 38.3],
    [119.6, 41],
];
const EURASIA: Utsnitt = [
    [-8, 18],
    [142, 70],
];

function lagProj(u: Utsnitt): GeoProjection {
    return geoMercator().fitExtent(
        [
            [60, 60],
            [B - 60, H - 60],
        ],
        { type: 'MultiPoint', coordinates: u } as never
    );
}

/** Hvilket utsnitt kartet står på, per modus og beat. */
function utsnittFor(modus: Modus, beat: number): Utsnitt {
    if (modus === 'spredning') return beat >= 2 && beat <= 4 ? NAER : NORD;
    if (modus === 'munthe') return beat >= 2 ? NAER : EURASIA;
    return VID;
}

const OVERSKRIFT: Record<Modus, string[]> = {
    riket: [
        'Kina under Qing-dynastiet',
        'Keiserfamilien kom fra Mandsjuria',
        'Opiumskrigene: havnene må åpnes',
        '1895: Kina taper krigen mot Japan',
    ],
    krav: [
        'Stormaktene kommer for alvor',
        'Kravene: havner, jernbaner, egne områder',
        'Frykten: blir Kina delt opp?',
        'Afrika ble delt opp i de samme årene',
    ],
    spredning: [
        '1899: uroen begynner i Shandong',
        'Våren 1900: bevegelsen vokser raskt',
        'Juni 1900: en styrke fra Tianjin',
        'Styrken kommer ikke fram og må snu',
        'Utsendingene i Beijing omringes',
        'Verst i nordøst',
    ],
    munthe: [
        'Johan Munthe, født i Bergen i 1864',
        'Han bodde det meste av livet i Kina',
        '1900: frivillig i den internasjonale styrken',
        'Blant de første gjennom portene i Beijing',
        'Etterpå: medaljer og rådgiver',
    ],
};

export function BokserKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'riket';
    const { geographies } = useFilmVerden();
    const lister = OVERSKRIFT[modus];
    const tekst = lister[Math.min(beat, lister.length - 1)];

    // To lag når kartet zoomer inn: det vide og det nære tones over i hverandre.
    const lag: Utsnitt[] =
        modus === 'spredning' ? [NORD, NAER] : modus === 'munthe' ? [EURASIA, NAER] : [VID];
    const aktiv = utsnittFor(modus, beat);

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#cfe0ea' }}>
            {lag.map((u) => (
                <Lag key={u.join()} utsnitt={u} synlig={u === aktiv} geographies={geographies}>
                    {(p, sti) => (
                        <Innhold
                            modus={modus}
                            beat={beat}
                            p={p}
                            sti={sti}
                            geographies={geographies}
                            nær={u === NAER}
                        />
                    )}
                </Lag>
            ))}
            <div className="absolute inset-x-0 top-[6%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tekst}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-3 rounded-2xl shadow-xl text-2xl md:text-4xl font-black whitespace-nowrap"
                        style={{ background: 'rgba(255,255,255,0.95)', color: '#0f172a' }}
                    >
                        {tekst}
                    </motion.div>
                </AnimatePresence>
            </div>
            {aktiv === NAER && (
                <Oversiktskart
                    utsnitt={NAER}
                    omrade={VID}
                    etikett="Nord-Kina"
                    plassering="nede-venstre"
                    stor
                />
            )}
            {(modus === 'riket' || modus === 'krav') && (
                <div
                    className="absolute left-[2.5%] bottom-[4%] px-3 py-1 rounded-lg text-lg font-semibold"
                    style={{ background: 'rgba(255,255,255,0.85)', color: '#475569' }}
                >
                    Dagens grenser, omtrentlig
                </div>
            )}
        </div>
    );
}

function Lag({
    utsnitt,
    synlig,
    geographies,
    children,
}: {
    utsnitt: Utsnitt;
    synlig: boolean;
    geographies: GeoFeature[];
    children: (p: Proj, sti: GeoPath) => ReactNode;
}) {
    const proj = useMemo(() => lagProj(utsnitt), [utsnitt]);
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p: Proj = (ll) => proj(ll) as [number, number];
    return (
        <motion.svg
            viewBox={`0 0 ${B} ${H}`}
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="xMidYMid slice"
            initial={false}
            animate={{ opacity: synlig ? 1 : 0 }}
            transition={{ duration: 1.1 }}
            style={{ willChange: 'opacity' }}
        >
            <Land geographies={geographies} sti={sti} />
            {synlig && children(p, sti)}
        </motion.svg>
    );
}

/** Landene endrer seg aldri, så de tegnes bare én gang per lag. */
const Land = memo(function Land({ geographies, sti }: { geographies: GeoFeature[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill="#efe9dc"
                    stroke="#a8a08a"
                    strokeWidth={1.5}
                />
            ))}
        </>
    );
});

function Innhold({
    modus,
    beat,
    p,
    sti,
    geographies,
    nær,
}: {
    modus: Modus;
    beat: number;
    p: Proj;
    sti: GeoPath;
    geographies: GeoFeature[];
    nær: boolean;
}) {
    const kina = geographies.find((g) => String(g.id) === KINA);
    const japan = geographies.find((g) => String(g.id) === JAPAN);
    const kinaFyll = (synlig: boolean, farge = '#f0b878') =>
        kina && (
            <motion.path
                d={sti(kina as never) ?? ''}
                fill={farge}
                stroke="#92400e"
                strokeWidth={2.5}
                initial={{ opacity: 0 }}
                animate={{ opacity: synlig ? 1 : 0 }}
                transition={{ duration: 1 }}
            />
        );

    if (modus === 'riket') {
        return (
            <>
                {kinaFyll(true)}
                <Etikett ll={[103, 33]} p={p} tekst="KINA" stor />
                <Sky
                    ll={[126, 46]}
                    p={p}
                    rx={150}
                    ry={110}
                    farge="#a16207"
                    synlig={beat >= 1}
                    id="mandsjuria"
                />
                <Etikett
                    ll={[127.5, 47]}
                    p={p}
                    tekst="Mandsjuria"
                    synlig={beat >= 1}
                    farge="#713f12"
                />
                {beat === 2 && (
                    <>
                        {[
                            [123.5, 29.5],
                            [116.5, 21.2],
                            [121.5, 24.2],
                            [124.5, 33.5],
                        ].map((ll, i) => (
                            <Skip key={i} ll={ll as LngLat} p={p} forsinkelse={i * 0.25} />
                        ))}
                        <Kort
                            x={1110}
                            y={520}
                            b={430}
                            linjer={[
                                'To opiumskriger',
                                'mot Storbritannia:',
                                'havnene åpnes for handel',
                            ]}
                        />
                    </>
                )}
                {japan && (
                    <motion.path
                        d={sti(japan as never) ?? ''}
                        fill="#dc2626"
                        stroke="#7f1d1d"
                        strokeWidth={2}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: beat >= 3 ? 0.85 : 0 }}
                        transition={{ duration: 1 }}
                    />
                )}
                <Etikett
                    ll={[139.5, 41.5]}
                    p={p}
                    tekst="Japan"
                    synlig={beat >= 3}
                    farge="#7f1d1d"
                />
            </>
        );
    }

    if (modus === 'krav') {
        const kyst: LngLat[] = [
            [121.5, 31.2],
            [113.3, 23.1],
            [120.3, 36.1],
            [121.6, 38.9],
            [119.3, 26.1],
        ];
        const inn: LngLat[] = [
            [114.3, 30.6],
            [112.9, 28.2],
            [116.4, 39.9],
            [123.4, 41.8],
            [117, 32],
        ];
        return (
            <>
                {kinaFyll(true)}
                <defs>
                    <pattern
                        id="bokser-skravur"
                        width="18"
                        height="18"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                    >
                        <rect width="18" height="18" fill="#fde68a" />
                        <line x1="0" y1="0" x2="0" y2="18" stroke="#b45309" strokeWidth="7" />
                    </pattern>
                </defs>
                {/* Stormaktene: nåler ute på havet */}
                {['#1d4ed8', '#334155', '#15803d', '#7c3aed', '#be123c'].map((f, i) => {
                    const [x, y] = p([126 + (i % 2) * 4, 22 + i * 4.2]);
                    return (
                        <motion.g
                            key={f}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: beat <= 1 ? 1 : 0.35 }}
                            transition={{ delay: i * 0.15 }}
                        >
                            <line
                                x1={x}
                                y1={y}
                                x2={x}
                                y2={y - 44}
                                stroke="#0f172a"
                                strokeWidth={3}
                            />
                            <rect x={x} y={y - 44} width={34} height={22} fill={f} />
                        </motion.g>
                    );
                })}
                <Etikett ll={[132, 18.6]} p={p} tekst="Stormaktene" />
                {beat >= 1 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        {kyst.map((ll, i) => {
                            const [x, y] = p(ll);
                            const [ix, iy] = p(inn[i]);
                            return (
                                <g key={i}>
                                    <circle
                                        cx={(x + ix) / 2}
                                        cy={(y + iy) / 2}
                                        r={34}
                                        fill="url(#bokser-skravur)"
                                        stroke="#b45309"
                                        strokeWidth={3}
                                    />
                                    <line
                                        x1={x}
                                        y1={y}
                                        x2={ix}
                                        y2={iy}
                                        stroke="#44403c"
                                        strokeWidth={6}
                                        strokeDasharray="14 8"
                                    />
                                    <Anker x={x} y={y} />
                                </g>
                            );
                        })}
                        {beat < 3 && (
                            <Kort
                                x={1110}
                                y={500}
                                b={430}
                                linjer={[
                                    'Egne havnebyer',
                                    'Egne jernbaner',
                                    'Egne områder der',
                                    'kinesisk lov ikke gjaldt',
                                ]}
                            />
                        )}
                        <text
                            x={B - 80}
                            y={H - 50}
                            textAnchor="end"
                            fontSize={28}
                            fontWeight={700}
                            fill="#475569"
                            stroke="#fff"
                            strokeWidth={6}
                            paintOrder="stroke"
                        >
                            Skisse: ikke de ekte havnene og banene
                        </text>
                    </motion.g>
                )}
                {beat >= 2 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: beat >= 3 ? 0.4 : 1 }}
                        transition={{ duration: 1 }}
                    >
                        {[
                            [
                                [100, 44],
                                [121, 28],
                            ],
                            [
                                [88, 35],
                                [118, 41],
                            ],
                            [
                                [104, 22],
                                [112, 47],
                            ],
                        ].map(([a, b], i) => {
                            const [x1, y1] = p(a as LngLat);
                            const [x2, y2] = p(b as LngLat);
                            return (
                                <line
                                    key={i}
                                    x1={x1}
                                    y1={y1}
                                    x2={x2}
                                    y2={y2}
                                    stroke="#b91c1c"
                                    strokeWidth={8}
                                    strokeDasharray="22 14"
                                />
                            );
                        })}
                        <text
                            {...xy(p([106, 36]))}
                            textAnchor="middle"
                            fontSize={120}
                            fontWeight={900}
                            fill="#b91c1c"
                            stroke="#fff"
                            strokeWidth={8}
                            paintOrder="stroke"
                        >
                            ?
                        </text>
                    </motion.g>
                )}
                {beat >= 3 && <Afrika geographies={geographies} />}
            </>
        );
    }

    if (modus === 'spredning') {
        if (nær) {
            const [tx, ty] = p(TIANJIN);
            const [bx, by] = p(BEIJING);
            const halv = [tx + (bx - tx) * 0.55, ty + (by - ty) * 0.55];
            return (
                <>
                    {kinaFyll(true, '#f6dcc0')}
                    <defs>
                        <marker
                            id="bokser-pil"
                            viewBox="0 0 10 10"
                            refX="6"
                            refY="5"
                            markerWidth="4"
                            markerHeight="4"
                            orient="auto-start-reverse"
                        >
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#1d4ed8" />
                        </marker>
                    </defs>
                    <Sted ll={TIANJIN} p={p} navn="Tianjin" under />
                    <Sted ll={BEIJING} p={p} navn="Beijing" />
                    {beat === 2 && (
                        <motion.path
                            d={`M ${tx - 10} ${ty - 10} L ${halv[0]} ${halv[1]}`}
                            stroke="#1d4ed8"
                            strokeWidth={14}
                            fill="none"
                            strokeLinecap="round"
                            markerEnd="url(#bokser-pil)"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 2 }}
                        />
                    )}
                    {beat === 3 && (
                        <>
                            <motion.path
                                d={`M ${halv[0] + 30} ${halv[1] + 10} L ${tx + 20} ${ty}`}
                                stroke="#1d4ed8"
                                strokeWidth={14}
                                fill="none"
                                strokeLinecap="round"
                                markerEnd="url(#bokser-pil)"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 2 }}
                            />
                            <Kryss x={halv[0] - 40} y={halv[1] - 40} />
                        </>
                    )}
                    {beat >= 4 && (
                        <>
                            <circle
                                cx={bx}
                                cy={by}
                                r={70}
                                fill="none"
                                stroke="#b91c1c"
                                strokeWidth={10}
                                strokeDasharray="6 10"
                            />
                            <Kort
                                x={bx + 140}
                                y={by - 10}
                                b={520}
                                linjer={[
                                    'Den tyske utsendingen drept',
                                    'Bokserne omringer kvartalet',
                                ]}
                            />
                        </>
                    )}
                </>
            );
        }
        return (
            <>
                {kinaFyll(true, '#f6dcc0')}
                <Sky
                    ll={beat >= 5 ? [114.5, 37.2] : SHANDONG}
                    p={p}
                    rx={beat >= 5 ? 430 : beat >= 1 ? 230 : 130}
                    ry={beat >= 5 ? 300 : beat >= 1 ? 160 : 80}
                    farge="#dc2626"
                    synlig
                    id="spredt"
                />
                {beat >= 5 && (
                    <Sky
                        ll={[123.2, 42.2]}
                        p={p}
                        rx={200}
                        ry={120}
                        farge="#7f1d1d"
                        synlig
                        id="nordost"
                    />
                )}
                <Etikett ll={[118.6, 35.2]} p={p} tekst="Shandong" farge="#7f1d1d" />
                {beat === 0 && (
                    <Kort
                        x={1080}
                        y={600}
                        b={440}
                        linjer={['1899: en britisk misjonær', 'drept i Shandong']}
                    />
                )}
                {beat >= 5 && (
                    <Kort
                        x={1080}
                        y={600}
                        b={420}
                        linjer={['Store deler av Kina.', 'De verste massakrene:', 'i nordøst']}
                    />
                )}
                <Sted ll={BEIJING} p={p} navn="Beijing" />
            </>
        );
    }

    // munthe
    if (!nær) {
        return (
            <>
                {kinaFyll(beat >= 1)}
                <Sted ll={BERGEN} p={p} navn="Bergen" />
                <Etikett ll={[104, 33]} p={p} tekst="KINA" stor synlig={beat >= 1} />
                <Kort x={260} y={620} b={420} linjer={['Johan Munthe', 'født i Bergen i 1864']} />
            </>
        );
    }
    const [bx, by] = p(BEIJING);
    return (
        <>
            {kinaFyll(true, '#f6dcc0')}
            <Sted ll={TIANJIN} p={p} navn="Tianjin" under />
            <Sted ll={BEIJING} p={p} navn="Beijing" />
            {beat === 2 && (
                <Kort
                    x={p(TIANJIN)[0] + 90}
                    y={p(TIANJIN)[1] + 40}
                    b={440}
                    linjer={['Munthe melder seg', 'frivillig her']}
                />
            )}
            {beat >= 3 && <Port x={bx} y={by + 130} />}
            {beat === 3 && (
                <Kort
                    x={bx + 120}
                    y={by + 10}
                    b={560}
                    linjer={[
                        'Munthe og den russiske',
                        'generalen Vasiljevskij:',
                        'blant de første gjennom',
                    ]}
                />
            )}
            {beat >= 4 && (
                <Kort
                    x={bx + 120}
                    y={by + 10}
                    b={600}
                    linjer={[
                        'Flere medaljer',
                        'Rådgiver for Kinas',
                        'første president',
                        'Døde i Beijing i 1935',
                    ]}
                />
            )}
            {beat >= 4 &&
                [0, 1, 2].map((i) => (
                    <g key={i} transform={`translate(${bx + 540 + i * 46} ${by + 66})`}>
                        <path d="M -10 -22 L 0 0 L 10 -22 Z" fill="#1d4ed8" />
                        <circle
                            cx={0}
                            cy={10}
                            r={16}
                            fill="#facc15"
                            stroke="#a16207"
                            strokeWidth={3}
                        />
                    </g>
                ))}
        </>
    );
}

function xy([x, y]: [number, number]) {
    return { x, y };
}

function Etikett({
    ll,
    p,
    tekst,
    stor,
    farge = '#0f172a',
    synlig = true,
}: {
    ll: LngLat;
    p: Proj;
    tekst: string;
    stor?: boolean;
    farge?: string;
    synlig?: boolean;
}) {
    const [x, y] = p(ll);
    return (
        <motion.text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={stor ? 60 : 40}
            fontWeight={900}
            letterSpacing={stor ? 8 : 0}
            fill={farge}
            stroke="#fff"
            strokeWidth={8}
            paintOrder="stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: synlig ? 1 : 0 }}
            transition={{ duration: 0.8 }}
        >
            {tekst}
        </motion.text>
    );
}

/** Uskarp sky for et område uten skarpe grenser. */
function Sky({
    ll,
    p,
    rx,
    ry,
    farge,
    synlig,
    id,
}: {
    ll: LngLat;
    p: Proj;
    rx: number;
    ry: number;
    farge: string;
    synlig: boolean;
    id: string;
}) {
    const [x, y] = p(ll);
    return (
        <g>
            <defs>
                <filter id={`bokser-uskarp-${id}`} x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation={28} />
                </filter>
            </defs>
            <motion.ellipse
                cx={x}
                cy={y}
                fill={farge}
                filter={`url(#bokser-uskarp-${id})`}
                initial={{ opacity: 0, rx: 0, ry: 0 }}
                animate={{ opacity: synlig ? 0.5 : 0, rx, ry }}
                transition={{ duration: 1.6 }}
            />
        </g>
    );
}

function Sted({ ll, p, navn, under }: { ll: LngLat; p: Proj; navn: string; under?: boolean }) {
    const [x, y] = p(ll);
    return (
        <g>
            <circle cx={x} cy={y} r={14} fill="#0f172a" stroke="#fff" strokeWidth={4} />
            <text
                x={x}
                y={under ? y + 58 : y - 30}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill="#0f172a"
                stroke="#fff"
                strokeWidth={8}
                paintOrder="stroke"
            >
                {navn}
            </text>
        </g>
    );
}

function Kort({ x, y, b, linjer }: { x: number; y: number; b: number; linjer: string[] }) {
    const h = 34 + linjer.length * 48;
    // Bredden følger den lengste linja (fet skrift ca. 0,62 x skriftstørrelsen per tegn).
    b = Math.max(b, ...linjer.map((l, i) => l.length * 36 * (i === 0 ? 0.64 : 0.6) + 56));
    // Kortet holdes inne i bildet.
    x = Math.min(x, B - 40 - b);
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
        >
            <rect x={x} y={y} width={b} height={h} rx={20} fill="#ffffff" opacity={0.96} />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x + 26}
                    y={y + 58 + i * 48}
                    fontSize={36}
                    fontWeight={i === 0 ? 900 : 700}
                    fill={i === 0 ? '#0f172a' : '#334155'}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

function Skip({ ll, p, forsinkelse }: { ll: LngLat; p: Proj; forsinkelse: number }) {
    const [x, y] = p(ll);
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.6 }}
        >
            <path
                d={`M ${x - 30} ${y} L ${x + 30} ${y} L ${x + 20} ${y + 14} L ${x - 20} ${y + 14} Z`}
                fill="#334155"
            />
            <line x1={x} y1={y} x2={x} y2={y - 34} stroke="#334155" strokeWidth={3} />
            <path
                d={`M ${x + 2} ${y - 32} L ${x + 22} ${y - 6} L ${x + 2} ${y - 6} Z`}
                fill="#f8fafc"
                stroke="#334155"
                strokeWidth={2}
            />
        </motion.g>
    );
}

function Anker({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={22} fill="#1e3a8a" stroke="#fff" strokeWidth={4} />
            <path
                d={`M ${x} ${y - 12} L ${x} ${y + 12} M ${x - 9} ${y - 4} L ${x + 9} ${y - 4} M ${x - 11} ${y + 4} Q ${x} ${y + 16} ${x + 11} ${y + 4}`}
                stroke="#fff"
                strokeWidth={3.5}
                fill="none"
                strokeLinecap="round"
            />
        </g>
    );
}

function Kryss({ x, y }: { x: number; y: number }) {
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
        >
            <path
                d={`M ${x - 30} ${y - 30} L ${x + 30} ${y + 30} M ${x + 30} ${y - 30} L ${x - 30} ${y + 30}`}
                stroke="#b91c1c"
                strokeWidth={14}
                strokeLinecap="round"
            />
        </motion.g>
    );
}

/** Bymurport: et lite tårn med åpning, der styrken brøt gjennom. */
function Port({ x, y }: { x: number; y: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
            <rect
                x={x - 46}
                y={y - 70}
                width={92}
                height={50}
                fill="#a33a2c"
                stroke="#fff"
                strokeWidth={3}
            />
            <rect x={x - 54} y={y - 80} width={108} height={14} fill="#3f3a36" />
            <rect x={x - 16} y={y - 48} width={32} height={28} rx={14} fill="#fde68a" />
        </motion.g>
    );
}

/** Innfelt Afrika med landegrensene: kontinentet som ble delt opp i de samme årene. */
function Afrika({ geographies }: { geographies: GeoFeature[] }) {
    const land = useMemo(
        () =>
            geographies.filter((g) => {
                const [lon, lat] = geoCentroid(g as never);
                return lon > -20 && lon < 52 && lat < 37 && lat > -36 && !(lon > 34 && lat > 12);
            }),
        [geographies]
    );
    const boks = { x: 1150, y: 300, b: 400, h: 520 };
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [boks.x + 20, boks.y + 70],
                    [boks.x + boks.b - 20, boks.y + boks.h - 20],
                ],
                {
                    type: 'MultiPoint',
                    coordinates: [
                        [-18, -35],
                        [52, 37],
                    ],
                } as never
            ),
        [boks.x, boks.y, boks.b, boks.h]
    );
    const sti = geoPath(proj);
    const farger = ['#fca5a5', '#93c5fd', '#86efac', '#fcd34d', '#c4b5fd', '#fdba74'];
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }}>
            <rect
                x={boks.x}
                y={boks.y}
                width={boks.b}
                height={boks.h}
                rx={22}
                fill="#ffffff"
                stroke="#475569"
                strokeWidth={3}
            />
            {land.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={farger[i % farger.length]}
                    stroke="#1f2937"
                    strokeWidth={1.2}
                />
            ))}
            <text
                x={boks.x + boks.b / 2}
                y={boks.y + 50}
                textAnchor="middle"
                fontSize={38}
                fontWeight={900}
                fill="#0f172a"
            >
                Afrika: delt opp
            </text>
        </motion.g>
    );
}
