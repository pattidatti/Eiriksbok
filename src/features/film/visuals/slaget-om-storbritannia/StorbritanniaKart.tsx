import { memo, useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoCircle, geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Teller } from '../shared';

/**
 * Kartene i Slaget om Storbritannia:
 * - europa: våren 1940, Tyskland angriper i vest, Dunkerque, Frankrike gir opp.
 * - kjeden: radarstasjonene langs sør- og østkysten, rekkevidden og filterrommet.
 * - angrep: Ørneangrepet mot Sør-England, og angrepet fra Sola mot Nord-England.
 * - skiftet: Berlin, London og Blitzen, og pausen for RAF.
 * Kartet står til venstre, forklaringene til høyre.
 */

type Modus = 'europa' | 'kjeden' | 'angrep' | 'skiftet';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const KARTBREDDE = 1060;

const TYSK = '#475569';
const OKKUPERT = '#94a3b8';
const BRIT = '#1d4ed8';
const BRIT_LAND = '#bfd0f2';
const ROD = '#b91c1c';
const GRONN = '#15803d';
const LAND = '#f5efe0';
const KANT = '#b9ad92';
const HAV = '#cfe3f1';

const ID = {
    storbritannia: '826',
    frankrike: '250',
    tyskland: '276',
    nederland: '528',
    belgia: '056',
    luxembourg: '442',
    norge: '578',
    danmark: '208',
};
const VEST = [ID.nederland, ID.belgia, ID.luxembourg];

interface Ramme {
    sv: LngLat;
    no: LngLat;
}
const RAMMER = {
    europa: { sv: [-11, 42.5], no: [22, 60] },
    kjeden: { sv: [-7, 48.3], no: [5.5, 56.6] },
    sor: { sv: [-6, 48.6], no: [4.6, 54.2] },
    nordsjo: { sv: [-7, 50.2], no: [13, 61.2] },
    skiftet: { sv: [-6.5, 49.2], no: [15.5, 56.4] },
} satisfies Record<string, { sv: number[]; no: number[] }>;

function rammeFor(modus: Modus, beat: number): keyof typeof RAMMER {
    if (modus === 'angrep') return beat >= 3 ? 'nordsjo' : 'sor';
    return modus;
}

/** Området det fine kartet lastes for: hele kartet modusen bruker. */
const LAST: Record<Modus, Utsnitt> = {
    europa: [
        [-11, 42.5],
        [22, 60],
    ],
    kjeden: [
        [-7, 48.3],
        [5.5, 56.6],
    ],
    angrep: [
        [-7, 48.6],
        [13, 61.2],
    ],
    skiftet: [
        [-6.5, 49.2],
        [15.5, 56.4],
    ],
};

const STED = {
    dunkerque: [2.38, 51.03] as LngLat,
    dover: [1.31, 51.13] as LngLat,
    bentley: [-0.34, 51.63] as LngLat,
    london: [-0.12, 51.5] as LngLat,
    berlin: [13.4, 52.52] as LngLat,
    sola: [5.64, 58.88] as LngLat,
    nordEngland: [-1.6, 54.9] as LngLat,
};

/** Radarstasjoner langs sør- og østkysten (omtrentlige plasser, uten navn). */
const RADAR: LngLat[] = [
    [-3.7, 50.22],
    [-2.03, 50.6],
    [-1.25, 50.6],
    [-0.5, 50.83],
    [0.33, 50.82],
    [0.8, 50.95],
    [1.3, 51.15],
    [1.05, 51.33],
    [0.75, 51.6],
    [1.42, 52.0],
    [1.6, 52.33],
    [1.3, 52.62],
    [1.15, 52.92],
    [0.3, 53.2],
    [-0.15, 53.4],
    [-0.4, 54.15],
    [-0.9, 54.48],
    [-1.4, 55.0],
];

interface Kort {
    tekst: string;
    farge?: string;
    liten?: string;
}
interface Tall {
    verdi: number;
    etikett: string;
    prefiks?: string;
    tone?: 'rod' | 'gronn';
}

const KORT: Record<Modus, Kort[][]> = {
    europa: [
        [{ tekst: '10. mai 1940' }, { tekst: 'Tyskland angriper i vest', farge: TYSK, liten: 'Frankrike, Nederland, Belgia og Luxembourg' }],
        [{ tekst: 'Noen få dager' }, { tekst: 'Tyskerne bryter gjennom', farge: TYSK }],
        [{ tekst: 'Dunkerque' }, { tekst: 'Soldater reddet over havet', farge: BRIT, liten: 'Nesten alle våpnene ble liggende igjen' }],
        [{ tekst: '25. juni 1940' }, { tekst: 'Frankrike gir opp', farge: TYSK }],
        [{ tekst: 'Storbritannia står alene', farge: BRIT }, { tekst: 'Mange tyske ledere trodde: britene vil be om fred', farge: TYSK }],
        [{ tekst: 'Winston Churchill' }, { tekst: 'Statsminister i Storbritannia', farge: BRIT }, { tekst: 'Tale 4. juni 1940:', farge: BRIT, liten: '«Vi overgir oss aldri»' }],
    ],
    kjeden: [
        [{ tekst: 'Chain Home' }, { tekst: 'Radarstasjoner langs sør- og østkysten', farge: GRONN }],
        [{ tekst: 'Rekkevidde' }, { tekst: 'Opptil ca. 320 km ut', farge: GRONN, liten: 'Flyene ses lenge før de når kysten' }],
        [{ tekst: 'Andre ledd: filterrommet' }, { tekst: 'Bentley Priory, hovedkvarteret', farge: BRIT, liten: 'Meldinger fra mange stasjoner samtidig' }],
        [{ tekst: 'Ett samlet bilde' }, { tekst: 'Hvor flyene er', farge: TYSK }, { tekst: 'Og hvor de er på vei', farge: TYSK }],
    ],
    angrep: [
        [{ tekst: '13. august 1940' }, { tekst: 'Adlerangriff', farge: TYSK, liten: 'betyr Ørneangrepet' }],
        [{ tekst: 'Målet: knuse RAF' }, { tekst: 'Bombe flyplasser, flyfabrikker og radarstasjoner', farge: TYSK }],
        [{ tekst: 'De tyngste ukene' }, { tekst: 'Slutten av august og starten av september: de tyngste for britene', farge: TYSK, liten: 'Nesten hver dag: bombefly mot flyplassene' }],
        [{ tekst: '15. august 1940' }, { tekst: 'Fra Sola, mot Nord-England', farge: TYSK }],
        [{ tekst: 'Britisk radar ser dem' }, { tekst: 'Jagerfly sendt rett mot dem', farge: BRIT }],
        [{ tekst: 'Fra Norge og Danmark den dagen' }, { tekst: 'Etterpå: flyene der nesten ikke brukt mer i slaget', farge: TYSK }],
    ],
    skiftet: [
        [{ tekst: 'Britiske fly bomber Berlin', farge: BRIT }, { tekst: 'Hitler: bomb London og andre byer', farge: TYSK }],
        [{ tekst: '7. september 1940' }, { tekst: 'Stort angrep mot London', farge: ROD, liten: 'Starten på Blitzen' }],
        [{ tekst: 'Blitzen' }, { tekst: 'Bombingen av britiske byer, til mai 1941', farge: ROD }],
        [{ tekst: 'En pause for RAF', farge: GRONN }, { tekst: 'Tid til å reparere basene', farge: GRONN }],
    ],
};

const TALL: Partial<Record<Modus, (Tall[] | undefined)[]>> = {
    europa: [undefined, undefined, [{ verdi: 338000, etikett: 'britiske og franske soldater reddet', prefiks: 'ca. ' }]],
    angrep: [
        undefined,
        undefined,
        undefined,
        [
            { verdi: 63, etikett: 'bombefly' },
            { verdi: 21, etikett: 'jagerfly' },
        ],
        undefined,
        [
            { verdi: 154, etikett: 'fly deltok' },
            { verdi: 20, etikett: 'gikk tapt', tone: 'rod' },
        ],
    ],
    skiftet: [
        undefined,
        undefined,
        [
            { verdi: 43381, etikett: 'sivile drept', tone: 'rod' },
            { verdi: 50856, etikett: 'hardt skadet' },
        ],
    ],
};

function lagProjeksjon(r: Ramme) {
    return geoMercator().fitExtent(
        [
            [30, 40],
            [KARTBREDDE - 20, H - 40],
        ],
        rammePunkter(r.sv, r.no) as never
    );
}

export function StorbritanniaKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'europa';
    const rammeNavn = rammeFor(modus, beat);
    const { geographies } = useFilmVerden(LAST[modus]);
    const projeksjon = useMemo(() => lagProjeksjon(RAMMER[rammeNavn] as Ramme), [rammeNavn]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const kort = KORT[modus][Math.min(beat, KORT[modus].length - 1)] ?? [];
    const tall = TALL[modus]?.[beat];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <AnimatePresence mode="wait">
                <motion.svg
                    key={rammeNavn}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    viewBox={`0 0 ${B} ${H}`}
                    className="absolute inset-0 w-full h-full"
                    preserveAspectRatio="xMidYMid slice"
                >
                    <defs>
                        <marker id="sob-pil-tysk" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 Z" fill={TYSK} />
                        </marker>
                        <marker id="sob-pil-brit" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 Z" fill={BRIT} />
                        </marker>
                        <marker id="sob-pil-rod" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 Z" fill={ROD} />
                        </marker>
                    </defs>
                    {modus === 'kjeden' && beat >= 1 && <Rekkevidde sti={sti} dempet={beat >= 2} />}
                    <Land geographies={geographies} sti={sti} modus={modus} beat={beat} />
                    <Innhold modus={modus} beat={beat} proj={projeksjon} />
                </motion.svg>
            </AnimatePresence>

            {(modus === 'europa' || modus === 'skiftet') && (
                <div
                    className="absolute rounded-lg px-3 py-1 text-base font-bold"
                    style={{ left: '2%', bottom: '3%', background: '#ffffffd9', color: '#475569' }}
                >
                    Dagens grenser, omtrentlig
                </div>
            )}

            <div className="absolute right-[3%] top-0 bottom-0 w-[32%] flex flex-col justify-center gap-4">
                <AnimatePresence mode="popLayout">
                    {kort.map((k, i) => (
                        <motion.div
                            key={`${modus}-${beat}-${k.tekst}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ delay: i * 0.4, type: 'spring', stiffness: 160, damping: 20 }}
                            className={
                                i === 0 && !k.farge
                                    ? 'px-5 py-3 rounded-2xl bg-slate-900 text-white font-black text-3xl shadow-xl'
                                    : 'px-5 py-3 rounded-2xl bg-white text-slate-900 font-bold text-2xl shadow-xl border-l-[10px]'
                            }
                            style={k.farge ? { borderColor: k.farge } : undefined}
                        >
                            {k.tekst}
                            {k.liten && (
                                <span className="block text-lg font-semibold mt-1" style={{ color: '#475569' }}>
                                    {k.liten}
                                </span>
                            )}
                        </motion.div>
                    ))}
                    {tall && (
                        <motion.div
                            key={`tall-${modus}-${beat}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-wrap gap-3"
                        >
                            {tall.map((t, i) => (
                                <Teller
                                    key={t.etikett}
                                    verdi={t.verdi}
                                    etikett={t.etikett}
                                    prefiks={t.prefiks}
                                    tone={t.tone}
                                    forsinkelse={0.8 + i * 0.6}
                                />
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

/** Landene, fargelagt etter modus og beat. */
const Land = memo(function Land({
    geographies,
    sti,
    modus,
    beat,
}: {
    geographies: unknown[];
    sti: GeoPath;
    modus: Modus;
    beat: number;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String((g as { id?: unknown }).id);
                let fyll = LAND;
                if (id === ID.storbritannia) {
                    fyll = modus === 'europa' && beat < 4 ? LAND : BRIT_LAND;
                } else if (modus === 'europa') {
                    if (id === ID.tyskland) fyll = TYSK;
                    else if (VEST.includes(id) && beat >= 1) fyll = OKKUPERT;
                    else if (id === ID.frankrike && beat >= 3) fyll = OKKUPERT;
                } else if (modus === 'angrep' && beat >= 3) {
                    if (id === ID.norge || (id === ID.danmark && beat >= 5)) fyll = OKKUPERT;
                    if (id === ID.tyskland) fyll = TYSK;
                } else if (modus === 'skiftet' && id === ID.tyskland) {
                    fyll = TYSK;
                }
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={fyll}
                        stroke={KANT}
                        strokeWidth={1.5}
                        style={{ transition: 'fill 1s' }}
                    />
                );
            })}
        </>
    );
});

/** Rekkevidden til radarstasjonene (ca. 320 km), tegnet under landene så den bare synes over havet. */
function Rekkevidde({ sti, dempet }: { sti: GeoPath; dempet: boolean }) {
    const sirkler = useMemo(
        () => RADAR.map((ll) => sti(geoCircle().center(ll).radius(2.88)() as never) ?? ''),
        [sti]
    );
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: dempet ? 0.3 : 0.5 }} transition={{ duration: 0.7 }}>
            {sirkler.map((d, i) => (
                <path key={i} d={d} fill={GRONN} />
            ))}
        </motion.g>
    );
}

function Vis({ nar, children, forsinkelse = 0 }: { nar: boolean; children: ReactNode; forsinkelse?: number }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: forsinkelse }}>
            {children}
        </motion.g>
    );
}

function Pil({
    d,
    farge,
    bredde = 10,
    forsinkelse = 0,
    markor,
}: {
    d: string;
    farge: string;
    bredde?: number;
    forsinkelse?: number;
    markor: 'tysk' | 'brit' | 'rod';
}) {
    return (
        <motion.path
            d={d}
            fill="none"
            stroke={farge}
            strokeWidth={bredde}
            strokeLinecap="round"
            markerEnd={`url(#sob-pil-${markor})`}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.3, delay: forsinkelse, ease: 'easeInOut' }}
        />
    );
}

function Navn({ x, y, tekst, farge = '#57534e', stor = 40 }: { x: number; y: number; tekst: string; farge?: string; stor?: number }) {
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={stor}
            fontWeight={900}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={7}
            paintOrder="stroke"
            letterSpacing={2}
        >
            {tekst}
        </text>
    );
}

function Punkt({ x, y, tekst, farge, venstre, r = 12 }: { x: number; y: number; tekst: string; farge: string; venstre?: boolean; r?: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={r} fill={farge} stroke="#ffffff" strokeWidth={4} />
            <text
                x={venstre ? x - r - 12 : x + r + 12}
                y={y + 13}
                textAnchor={venstre ? 'end' : 'start'}
                fontSize={38}
                fontWeight={900}
                fill="#1f2937"
                stroke="#ffffff"
                strokeWidth={7}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </g>
    );
}

function Innhold({ modus, beat, proj }: { modus: Modus; beat: number; proj: GeoProjection }) {
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const linje = (pts: LngLat[]) => 'M ' + pts.map((ll) => p(ll).join(' ')).join(' L ');
    const kurve = (a: LngLat, c: LngLat, b: LngLat) => {
        const [ax, ay] = p(a);
        const [cx, cy] = p(c);
        const [bx, by] = p(b);
        return `M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`;
    };

    if (modus === 'europa') {
        const [tx, ty] = p([11.9, 51.6]);
        const [fx, fy] = p([2.4, 46.8]);
        const [bx, by] = p([-2.0, 53.0]);
        return (
            <>
                <Navn x={tx} y={ty} tekst="TYSKLAND" farge="#1f2937" stor={30} />
                <Navn x={fx} y={fy} tekst="FRANKRIKE" farge={beat >= 3 ? '#334155' : '#57534e'} />
                <Navn x={bx} y={by} tekst="STORBRITANNIA" farge={beat >= 4 ? BRIT : '#57534e'} stor={34} />
                {beat <= 1 && (
                    <>
                        <Pil d={kurve([7.0, 51.6], [5.8, 52.3], [4.9, 52.2])} farge={TYSK} markor="tysk" />
                        <Pil d={kurve([7.0, 50.8], [5.6, 50.9], [4.4, 50.7])} farge={TYSK} markor="tysk" forsinkelse={0.2} />
                        <Pil d={kurve([7.2, 49.9], [5.0, 49.3], [3.0, 49.4])} farge={TYSK} markor="tysk" forsinkelse={0.4} />
                    </>
                )}
                {beat === 1 && <Pil d={kurve([4.0, 49.6], [2.6, 50.4], [1.9, 50.7])} farge={TYSK} markor="tysk" bredde={14} />}
                <Vis nar={beat === 2}>
                    <Pil d={kurve(STED.dunkerque, [1.9, 51.5], [1.35, 51.25])} farge={BRIT} markor="brit" bredde={12} />
                    <Punkt x={p(STED.dunkerque)[0]} y={p(STED.dunkerque)[1]} tekst="Dunkerque" farge={BRIT} />
                </Vis>
            </>
        );
    }

    if (modus === 'kjeden') {
        const [lx, ly] = p(STED.bentley);
        const [ex, ey] = p([-2.3, 52.6]);
        const [fx, fy] = p([2.6, 48.9]);
        return (
            <>
                <Navn x={ex} y={ey} tekst="ENGLAND" />
                <Navn x={fx} y={fy} tekst="FRANKRIKE" />
                <Vis nar={beat >= 2}>
                    {RADAR.map((ll, i) => (
                        <motion.path
                            key={i}
                            d={linje([ll, STED.bentley])}
                            stroke={GRONN}
                            strokeWidth={4}
                            fill="none"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.2, delay: i * 0.05 }}
                        />
                    ))}
                </Vis>
                {RADAR.map((ll, i) => {
                    const [x, y] = p(ll);
                    return (
                        <motion.circle
                            key={i}
                            cx={x}
                            cy={y}
                            r={11}
                            fill={GRONN}
                            stroke="#ffffff"
                            strokeWidth={4}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 + i * 0.07 }}
                        />
                    );
                })}
                <Vis nar={beat >= 2}>
                    <rect x={lx - 20} y={ly - 20} width={40} height={40} rx={6} fill={BRIT} stroke="#ffffff" strokeWidth={4} />
                    <text x={lx - 34} y={ly + 14} textAnchor="end" fontSize={38} fontWeight={900} fill="#1f2937" stroke="#ffffff" strokeWidth={7} paintOrder="stroke">
                        Bentley Priory
                    </text>
                </Vis>
                <Vis nar={beat >= 3}>
                    <Pil d={kurve([3.2, 50.0], [2.2, 50.2], [1.0, 50.65])} farge={TYSK} markor="tysk" bredde={12} />
                    <circle cx={p([3.2, 50.0])[0]} cy={p([3.2, 50.0])[1]} r={14} fill={TYSK} />
                </Vis>
            </>
        );
    }

    if (modus === 'angrep') {
        if (beat <= 2) {
            const [ex, ey] = p([-2.0, 52.4]);
            const [fx, fy] = p([1.6, 49.25]);
            const [sx, sy] = p([0.0, 51.1]);
            return (
                <>
                    <Navn x={ex} y={ey} tekst="ENGLAND" />
                    <Navn x={fx} y={fy} tekst="FRANKRIKE" />
                    <Vis nar={beat >= 1}>
                        <ellipse cx={sx} cy={sy} rx={210} ry={120} fill={ROD} opacity={0.18} />
                        <text x={sx - 40} y={sy - 140} textAnchor="middle" fontSize={34} fontWeight={900} fill={ROD} stroke="#ffffff" strokeWidth={7} paintOrder="stroke">
                            Sør-England
                        </text>
                    </Vis>
                    <Pil d={kurve([1.9, 50.2], [1.4, 50.8], [0.6, 51.15])} farge={TYSK} markor="tysk" />
                    <Pil d={kurve([0.4, 49.6], [0.0, 50.3], [-0.3, 50.95])} farge={TYSK} markor="tysk" forsinkelse={0.3} />
                    <Vis nar={beat >= 2}>
                        <Pil d={kurve([2.7, 50.7], [1.8, 51.3], [0.9, 51.45])} farge={TYSK} markor="tysk" />
                        <Pil d={kurve([-0.9, 49.6], [-1.1, 50.3], [-1.0, 50.9])} farge={TYSK} markor="tysk" forsinkelse={0.3} />
                        <Pil d={kurve([1.2, 49.9], [0.8, 50.5], [0.2, 51.0])} farge={TYSK} markor="tysk" forsinkelse={0.6} />
                    </Vis>
                </>
            );
        }
        const [nx, ny] = p([9.0, 60.4]);
        const [dx, dy] = p([9.2, 56.1]);
        const [ex, ey] = p([-2.6, 52.6]);
        return (
            <>
                <Navn x={nx} y={ny} tekst="NORGE" farge="#334155" />
                <text x={nx} y={ny + 44} textAnchor="middle" fontSize={30} fontWeight={800} fill="#334155" stroke="#ffffff" strokeWidth={6} paintOrder="stroke">
                    okkupert
                </text>
                <Navn x={ex} y={ey} tekst="ENGLAND" />
                {beat >= 5 && <Navn x={dx} y={dy} tekst="DANMARK" farge="#334155" stor={32} />}
                <Punkt x={p(STED.sola)[0]} y={p(STED.sola)[1]} tekst="Sola" farge={TYSK} venstre />
                <Pil d={kurve(STED.sola, [2.6, 58.0], [-0.9, 55.1])} farge={TYSK} markor="tysk" bredde={12} />
                <Vis nar={beat >= 3}>
                    <text x={p([-1.0, 55.7])[0]} y={p([-1.0, 55.7])[1]} textAnchor="end" fontSize={34} fontWeight={900} fill="#1f2937" stroke="#ffffff" strokeWidth={7} paintOrder="stroke">
                        Nord-England
                    </text>
                </Vis>
                <Vis nar={beat >= 4}>
                    {RADAR.slice(13).map((ll, i) => (
                        <circle key={i} cx={p(ll)[0]} cy={p(ll)[1]} r={10} fill={GRONN} stroke="#ffffff" strokeWidth={3} />
                    ))}
                    <Pil d={kurve([-2.2, 54.2], [-1.2, 54.4], [-0.4, 55.2])} farge={BRIT} markor="brit" bredde={10} forsinkelse={0.5} />
                </Vis>
            </>
        );
    }

    // skiftet
    const [lx, ly] = p(STED.london);
    const [bx, by] = p(STED.berlin);
    const [ex, ey] = p([-2.2, 52.9]);
    const [tx, ty] = p([10.0, 51.0]);
    return (
        <>
            <Navn x={ex} y={ey} tekst="ENGLAND" />
            <Navn x={tx} y={ty} tekst="TYSKLAND" farge="#ffffff" />
            <Punkt x={bx} y={by} tekst="Berlin" farge={TYSK} venstre />
            {beat === 0 && <Pil d={kurve([0.8, 52.2], [7, 54.2], [12.8, 52.7])} farge={BRIT} markor="brit" bredde={10} />}
            <Vis nar={beat >= 1 && beat <= 2}>
                <Pil d={kurve([7.0, 50.8], [3.0, 50.6], [0.4, 51.4])} farge={ROD} markor="rod" bredde={12} />
            </Vis>
            <Punkt x={lx} y={ly} tekst="London" farge={beat >= 1 ? ROD : BRIT} venstre r={beat >= 1 ? 18 : 12} />
            <Vis nar={beat >= 1 && beat <= 2}>
                <circle cx={lx} cy={ly} r={46} fill="none" stroke={ROD} strokeWidth={6} opacity={0.6} />
            </Vis>
            <Vis nar={beat >= 3}>
                {[
                    [0.3, 51.25],
                    [-0.6, 51.1],
                    [0.9, 51.15],
                    [-0.2, 50.95],
                ].map((ll, i) => (
                    <g key={i} transform={`translate(${p(ll as LngLat)[0]} ${p(ll as LngLat)[1]})`}>
                        <rect x={-22} y={-8} width={44} height={16} rx={4} fill={GRONN} stroke="#ffffff" strokeWidth={3} />
                    </g>
                ))}
                <text x={p([0.2, 50.6])[0]} y={p([0.2, 50.6])[1] + 30} textAnchor="middle" fontSize={32} fontWeight={900} fill={GRONN} stroke="#ffffff" strokeWidth={7} paintOrder="stroke">
                    flyplassene får pause
                </text>
            </Vis>
        </>
    );
}
