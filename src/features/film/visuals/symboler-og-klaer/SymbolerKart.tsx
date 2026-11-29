import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';
import { Halvmane, Hexagram, Kors2D, Svastika } from './Glyfer';

/**
 * Kart over hvor tegnene har vært før de fikk den meningen de har i dag. Stedene er merket
 * uten piler: artikkelen sier hvor tegnene fantes, ikke hvordan de flyttet seg.
 *
 * «halvmane»: Mesopotamia, greske og romerske mynter, persiske konger, arabisk kultur og
 * tyrkerne, og til slutt det osmanske flagget i 1844.
 * «stjerne»: pynt og magi fra Egypt til Kina, mezuzaen, og Basel 1897 og Israel 1948.
 * «svastika»: lykketegnet i India og Tibet, Elam og Oseberg, og Tyskland.
 */

type Modus = 'halvmane' | 'stjerne' | 'svastika';
type LL = [number, number];

const B = 1600;
const H = 900;

const RAMME: Record<Modus, Utsnitt> = {
    halvmane: [
        [-10, 20],
        [65, 50],
    ],
    stjerne: [
        [-10, 2],
        [125, 55],
    ],
    svastika: [
        [-12, 8],
        [100, 66],
    ],
};

/** Land som fargelegges (ISO-nummer, samme som verdenskartet). */
const ISRAEL = 376;
const INDIA = 356;
const TYSKLAND = 276;

interface Sted {
    ll: LL;
    navn: string;
    /** Hvor navnet står i forhold til punktet. */
    side: 'h' | 'v' | 'o' | 'u';
    fraBeat: number;
    /** Siste beat navnet vises. Etter det står bare et dempet punkt igjen. */
    tilBeat?: number;
    farge: string;
    glyf?: 'halvmane' | 'stjerne' | 'svastika' | 'svastika-mot';
}

const STEDER: Record<Modus, Sted[]> = {
    halvmane: [
        {
            ll: [44.4, 33.3],
            navn: 'Mesopotamia',
            side: 'u',
            fraBeat: 1,
            tilBeat: 1,
            farge: '#92400e',
            glyf: 'halvmane',
        },
        {
            ll: [22.5, 38.2],
            navn: 'Greske mynter',
            side: 'u',
            fraBeat: 1,
            tilBeat: 1,
            farge: '#92400e',
            glyf: 'halvmane',
        },
        {
            ll: [12.5, 41.9],
            navn: 'Romerske mynter',
            side: 'o',
            fraBeat: 1,
            tilBeat: 1,
            farge: '#92400e',
            glyf: 'halvmane',
        },
        {
            ll: [53, 31],
            navn: 'Persiske konger',
            side: 'u',
            fraBeat: 2,
            tilBeat: 2,
            farge: '#7c2d12',
            glyf: 'halvmane',
        },
        {
            ll: [44, 23],
            navn: 'Arabisk kultur',
            side: 'u',
            fraBeat: 3,
            tilBeat: 3,
            farge: FARGE.islam,
            glyf: 'halvmane',
        },
        {
            ll: [33, 39.3],
            navn: 'Tyrkerne',
            side: 'o',
            fraBeat: 3,
            tilBeat: 3,
            farge: FARGE.islam,
            glyf: 'halvmane',
        },
    ],
    stjerne: [
        {
            ll: [31, 26.5],
            navn: 'Egypt',
            side: 'u',
            fraBeat: 1,
            tilBeat: 1,
            farge: '#92400e',
            glyf: 'stjerne',
        },
        {
            ll: [53, 32.5],
            navn: 'Iran',
            side: 'o',
            fraBeat: 1,
            tilBeat: 1,
            farge: '#92400e',
            glyf: 'stjerne',
        },
        {
            ll: [78, 22],
            navn: 'India',
            side: 'u',
            fraBeat: 1,
            tilBeat: 1,
            farge: '#92400e',
            glyf: 'stjerne',
        },
        {
            ll: [104, 34],
            navn: 'Kina',
            side: 'o',
            fraBeat: 1,
            tilBeat: 1,
            farge: '#92400e',
            glyf: 'stjerne',
        },
        {
            ll: [7.6, 47.6],
            navn: 'Basel 1897',
            side: 'o',
            fraBeat: 4,
            farge: FARGE.jodisk,
            glyf: 'stjerne',
        },
    ],
    svastika: [
        {
            ll: [78, 22],
            navn: 'India: et lykketegn',
            side: 'u',
            fraBeat: 0,
            farge: FARGE.hindu,
            glyf: 'svastika',
        },
        {
            ll: [88, 31.5],
            navn: 'Bon i Tibet',
            side: 'o',
            fraBeat: 2,
            tilBeat: 2,
            farge: '#7c2d12',
            glyf: 'svastika-mot',
        },
        {
            ll: [48.5, 31.8],
            navn: 'Elam: kobberalderen',
            side: 'u',
            fraBeat: 3,
            tilBeat: 3,
            farge: '#57534e',
        },
        {
            ll: [10.4, 59.3],
            navn: 'Oseberg: jernalderen',
            side: 'o',
            fraBeat: 3,
            tilBeat: 3,
            farge: '#57534e',
        },
    ],
};

const TEKST: Record<Modus, string[]> = {
    halvmane: [
        'Halvmånen: islams tegn fra starten?',
        'Halvmånen er eldre enn islam',
        'Persiske konger, og jomfru Maria',
        'Middelalderen: arabisk kultur og tyrkerne',
        '1844: i det osmanske flagget',
    ],
    stjerne: [
        'Davidsstjernen: jødisk fra starten?',
        'Pynt og magi: Egypt, Iran, India og Kina',
        '900-tallet: et lykketegn på mezuzaen',
        '1800-tallet: et typisk jødisk tegn',
        '1897: nasjonalt merke. 1948: i flagget',
    ],
    svastika: [
        'Svastikaen: det vanskeligste tegnet',
        'Hinduisme og buddhisme: et lykketegn',
        'Bon i Tibet: bare mot klokka',
        'Dukket opp i flere kulturer',
        '1920: Hitler tar figuren som partimerke',
        'Samme figur, to historier',
    ],
};

function Navn({
    x,
    y,
    children,
    farge = '#0f172a',
    anker = 'middle',
    str = 36,
}: {
    x: number;
    y: number;
    children: ReactNode;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    str?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={900}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={str / 4.5}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

function Glyf({ type, farge }: { type: NonNullable<Sted['glyf']>; farge: string }) {
    if (type === 'halvmane') return <Halvmane r={20} farge={farge} />;
    if (type === 'stjerne') return <Hexagram r={22} farge={farge} />;
    return <Svastika s={18} farge={farge} speil={type === 'svastika'} />;
}

function Punkt({ sted, p, beat }: { sted: Sted; p: (ll: LL) => [number, number]; beat: number }) {
    const [x, y] = p(sted.ll);
    const aktiv = sted.tilBeat === undefined || beat <= sted.tilBeat;
    const [nx, ny, anker] =
        sted.side === 'h'
            ? [x + 44, y + 12, 'start' as const]
            : sted.side === 'v'
              ? [x - 44, y + 12, 'end' as const]
              : sted.side === 'o'
                ? [x, y - 46, 'middle' as const]
                : [x, y + 72, 'middle' as const];
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: aktiv ? 1 : 0.35 }}
            transition={{ duration: 0.6 }}
        >
            <circle
                cx={x}
                cy={y}
                r={aktiv ? 32 : 14}
                fill="#ffffff"
                stroke={sted.farge}
                strokeWidth={5}
            />
            {aktiv && sted.glyf && (
                <g transform={`translate(${x} ${y})`}>
                    <Glyf type={sted.glyf} farge={sted.farge} />
                </g>
            )}
            {aktiv && (
                <Navn x={nx} y={ny} anker={anker} farge={sted.farge}>
                    {sted.navn}
                </Navn>
            )}
        </motion.g>
    );
}

/** Det osmanske flagget fra 1844: rødt med hvit halvmåne og stjerne. */
function OsmanskFlagg({ x, y }: { x: number; y: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
            <line x1={x} y1={y} x2={x} y2={y - 190} stroke="#44403c" strokeWidth={8} />
            <g transform={`translate(${x} ${y - 190})`}>
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.9, delay: 0.3 }}
                >
                    <rect
                        x={0}
                        y={0}
                        width={210}
                        height={140}
                        fill="#dc2626"
                        stroke="#ffffff"
                        strokeWidth={4}
                    />
                    <g transform="translate(92 70)">
                        <Halvmane r={40} farge="#ffffff" />
                    </g>
                    <path
                        d="M 150 52 L 155 66 L 170 66 L 158 75 L 163 90 L 150 81 L 137 90 L 142 75 L 130 66 L 145 66 Z"
                        fill="#ffffff"
                    />
                </motion.g>
            </g>
            <Navn x={x + 105} y={y + 50} farge="#b91c1c">
                Det osmanske flagget
            </Navn>
        </motion.g>
    );
}

/** Israels flagg fra 1948: hvitt med to blå striper og stjernen. */
function IsraelFlagg({ x, y }: { x: number; y: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
        >
            <line x1={x} y1={y} x2={x} y2={y - 170} stroke="#44403c" strokeWidth={7} />
            <g transform={`translate(${x} ${y - 170})`}>
                <rect
                    x={0}
                    y={0}
                    width={180}
                    height={128}
                    fill="#ffffff"
                    stroke="#94a3b8"
                    strokeWidth={3}
                />
                <rect x={0} y={14} width={180} height={16} fill={FARGE.jodisk} />
                <rect x={0} y={98} width={180} height={16} fill={FARGE.jodisk} />
                <g transform="translate(90 64)">
                    <Hexagram r={28} farge={FARGE.jodisk} />
                </g>
            </g>
            <Navn x={x + 90} y={y + 50} farge={FARGE.jodisk}>
                Israel 1948
            </Navn>
        </motion.g>
    );
}

function Kort({ children, plass }: { children: ReactNode; plass: CSSProperties }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute px-6 py-4 rounded-2xl bg-white/95 shadow-xl"
            style={plass}
        >
            {children}
        </motion.div>
    );
}

function Sporsmal({ glyf, tekst, farge }: { glyf: ReactNode; tekst: string; farge: string }) {
    return (
        <div className="flex items-center gap-6">
            <svg viewBox="-60 -60 120 120" style={{ width: 120, height: 120 }}>
                {glyf}
            </svg>
            <div>
                <div className="text-3xl font-black" style={{ color: farge }}>
                    {tekst}
                </div>
                <div className="text-3xl font-black text-red-600 mt-1">Nei.</div>
            </div>
        </div>
    );
}

function Kortene({ modus, beat }: { modus: Modus; beat: number }) {
    return (
        <AnimatePresence>
            {modus === 'halvmane' && beat === 0 && (
                <Kort key="h0" plass={{ left: '30%', top: '58%' }}>
                    <Sporsmal
                        glyf={<Halvmane r={50} farge={FARGE.islam} />}
                        tekst="Islams tegn helt fra starten?"
                        farge={FARGE.islam}
                    />
                </Kort>
            )}
            {modus === 'halvmane' && beat === 2 && (
                <Kort key="h2" plass={{ left: '3%', bottom: '6%' }}>
                    <div className="text-2xl font-bold text-slate-500">Kristen middelalder</div>
                    <div className="text-3xl font-black" style={{ color: FARGE.kristen }}>
                        Halvmånen knyttes til jomfru Maria
                    </div>
                </Kort>
            )}
            {modus === 'stjerne' && beat === 0 && (
                <Kort key="s0" plass={{ left: '30%', top: '58%' }}>
                    <Sporsmal
                        glyf={<Hexagram r={52} farge={FARGE.jodisk} />}
                        tekst="Jødisk helt fra starten?"
                        farge={FARGE.jodisk}
                    />
                </Kort>
            )}
            {modus === 'stjerne' && beat === 2 && (
                <Kort key="s2" plass={{ right: '4%', bottom: '6%' }}>
                    <div className="flex items-center gap-5">
                        <svg viewBox="0 0 120 200" style={{ width: 84, height: 140 }}>
                            {/* Dørkarmen med mezuzaen på skrå */}
                            <rect x={10} y={6} width={100} height={194} fill="#a16207" />
                            <rect x={26} y={20} width={84} height={180} fill="#fef3c7" />
                            <g transform="translate(92 80) rotate(-25)">
                                <rect
                                    x={-8}
                                    y={-30}
                                    width={16}
                                    height={60}
                                    rx={5}
                                    fill="#64748b"
                                    stroke="#0f172a"
                                    strokeWidth={2}
                                />
                                <g transform="translate(0 -12)">
                                    <Hexagram r={6} farge="#fde68a" />
                                </g>
                            </g>
                        </svg>
                        <div>
                            <div className="text-2xl font-bold text-slate-500">
                                900-tallet: lykketegn på
                            </div>
                            <div className="text-3xl font-black" style={{ color: FARGE.jodisk }}>
                                mezuzaen
                            </div>
                            <div className="text-2xl font-bold text-slate-700">
                                en kapsel med tekst på dørkarmen
                            </div>
                        </div>
                    </div>
                </Kort>
            )}
            {modus === 'stjerne' && beat === 3 && (
                <Kort key="s3" plass={{ right: '4%', bottom: '6%' }}>
                    <div className="flex items-center gap-5">
                        <svg viewBox="-130 -60 260 120" style={{ width: 200, height: 92 }}>
                            <g transform="translate(-60 0)">
                                <Hexagram r={50} farge={FARGE.jodisk} />
                            </g>
                            <g transform="translate(65 0)">
                                <Kors2D h={100} farge="#94a3b8" />
                            </g>
                        </svg>
                        <div>
                            <div className="text-2xl font-bold text-slate-500">1800-tallet</div>
                            <div className="text-3xl font-black" style={{ color: FARGE.jodisk }}>
                                Et eget tegn, ved siden av korset
                            </div>
                        </div>
                    </div>
                </Kort>
            )}
            {modus === 'svastika' && beat === 1 && (
                <Kort key="v1" plass={{ left: '3%', bottom: '6%' }}>
                    <div className="flex items-center gap-5">
                        <svg viewBox="-130 -60 260 120" style={{ width: 200, height: 92 }}>
                            <g transform="translate(-62 0)">
                                <Svastika s={44} farge={FARGE.hindu} speil prikker />
                            </g>
                            <g transform="translate(62 0)">
                                <Svastika s={44} farge={FARGE.hindu} prikker />
                            </g>
                        </svg>
                        <div className="text-3xl font-black" style={{ color: FARGE.hindu }}>
                            Armene kan peke
                            <br />
                            begge veier
                        </div>
                    </div>
                </Kort>
            )}
            {modus === 'svastika' && beat === 4 && (
                <Kort key="v4" plass={{ left: '3%', bottom: '6%' }}>
                    <div className="text-2xl font-bold text-slate-500">1920, Tyskland</div>
                    <div className="text-3xl font-black text-slate-900">Hitler gjør figuren</div>
                    <div className="text-3xl font-black text-slate-900">
                        til merke for partiet sitt
                    </div>
                </Kort>
            )}
            {modus === 'svastika' && beat === 5 && (
                <Kort key="v5" plass={{ left: '3%', bottom: '6%' }}>
                    <div className="text-3xl font-black text-red-700">
                        Forbudt i Tyskland siden 1945
                    </div>
                    <div className="text-3xl font-black mt-1" style={{ color: FARGE.hindu }}>
                        Et lykketegn i India
                    </div>
                </Kort>
            )}
        </AnimatePresence>
    );
}

function landFarge(modus: Modus, beat: number, id: number) {
    if (modus === 'stjerne' && beat >= 4 && id === ISRAEL) return '#bfdbfe';
    if (modus === 'svastika') {
        if (id === INDIA && beat !== 4) return '#fbcfe8';
        if (id === TYSKLAND && beat >= 4) return beat === 4 ? '#94a3b8' : '#fca5a5';
    }
    return '#f5f0e6';
}

export function SymbolerKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'halvmane';
    const { geographies } = useFilmVerden();
    const ramme = RAMME[modus];
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [40, 150],
                    [B - 40, H - 20],
                ],
                { type: 'MultiPoint', coordinates: [ramme[0], ramme[1]] } as never
            ),
        [ramme]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LL) => projeksjon(ll) as [number, number];
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    const steder = STEDER[modus].filter((s) => beat >= s.fraBeat);
    const [ix, iy] = p([28.98, 41.01]);
    const [jx, jy] = p([35.0, 31.6]);
    const [tx, ty] = p([10.4, 51.2]);
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bfdbfe' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {geographies.map((g, i) => (
                    <path
                        key={`${g.id ?? 'x'}-${i}`}
                        d={sti(g as never) ?? undefined}
                        fill={landFarge(modus, beat, Number(g.id))}
                        stroke="#a8a29e"
                        strokeWidth={1}
                    />
                ))}
                {steder.map((s) => (
                    <Punkt key={s.navn} sted={s} p={p} beat={beat} />
                ))}
                {modus === 'halvmane' && beat >= 4 && <OsmanskFlagg x={ix} y={iy} />}
                {modus === 'stjerne' && beat >= 4 && <IsraelFlagg x={jx} y={jy} />}
                {modus === 'svastika' && beat >= 4 && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <Navn x={tx} y={ty} farge={beat === 4 ? '#334155' : '#b91c1c'}>
                            Tyskland
                        </Navn>
                    </motion.g>
                )}
            </svg>
            <Kortene modus={modus} beat={beat} />
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
