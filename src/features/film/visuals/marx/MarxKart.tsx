import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { B, BLAA, GULL, H, ROD } from './felles2d';

/**
 * Kart over Europa. «liv»: Trier, Berlin, Paris, Brussel og London (1849). «manifest»: London
 * 1848 og revolusjonene over hele Europa (en uskarp sky, ingen land er nevnt). «engels»:
 * Storbritannia med London og Manchester, og de tre bindene av Kapitalen.
 */

type Modus = 'liv' | 'manifest' | 'engels';
type LngLat = [number, number];

const LAND = '#f5efe0';
const HAV = '#cfe3ef';

const TRIER: LngLat = [6.64, 49.75];
const BERLIN: LngLat = [13.4, 52.52];
const PARIS: LngLat = [2.35, 48.86];
const BRUSSEL: LngLat = [4.35, 50.85];
const LONDON: LngLat = [-0.13, 51.51];
const MANCHESTER: LngLat = [-2.24, 53.48];

const UTSNITT: Record<Modus, Utsnitt> = {
    liv: [
        [-6, 46.5],
        [17, 55.5],
    ],
    manifest: [
        [-11, 36],
        [34, 61],
    ],
    engels: [
        [-9, 50],
        [3, 56.6],
    ],
};

interface Kort {
    tekst: string;
    farge?: string;
}

const KORT: Record<Modus, Kort[][]> = {
    liv: [
        [{ tekst: 'Trier, 1818' }, { tekst: 'Karl Marx blir født i Preussen', farge: BLAA }],
        [{ tekst: 'Berlin' }, { tekst: 'Studerer jus, så filosofi', farge: BLAA }],
        [
            { tekst: 'På flukt' },
            { tekst: 'Journalist og redaktør', farge: BLAA },
            { tekst: 'Må flykte: først Paris, så Brussel', farge: ROD },
        ],
        [
            { tekst: 'London, fra 1849' },
            { tekst: 'Studerer og skriver resten av livet', farge: BLAA },
        ],
        [
            { tekst: 'London' },
            { tekst: '1867: Kapitalen kommer ut', farge: GULL },
            { tekst: '1883: Marx dør', farge: '#334155' },
        ],
    ],
    manifest: [
        [
            { tekst: 'London, 21. februar 1848' },
            { tekst: 'Et lite skrift på tysk', farge: ROD },
            { tekst: 'Uten navn på', farge: ROD },
        ],
        [{ tekst: 'Samme år, 1848' }, { tekst: 'Revolusjoner over hele Europa', farge: ROD }],
        [
            { tekst: 'Bak skriftet' },
            { tekst: 'Karl Marx og Friedrich Engels', farge: BLAA },
            { tekst: 'Bygde delvis på forarbeid Engels hadde gjort', farge: BLAA },
        ],
        [
            { tekst: 'Det kommunistiske manifest' },
            {
                tekst: 'Kort, men ett av de mest leste politiske skriftene i verdenshistorien',
                farge: ROD,
            },
        ],
    ],
    engels: [
        [
            { tekst: 'London' },
            { tekst: 'Marx lever i fattigdom store deler av tida', farge: ROD },
            { tekst: 'Avhengig av hjelp fra familie og venner', farge: ROD },
        ],
        [
            { tekst: 'Friedrich Engels' },
            { tekst: 'Støtter Marx med penger og som venn, helt til 1883', farge: BLAA },
        ],
        [
            { tekst: 'Manchester, 1842 til 1844' },
            { tekst: 'Engels arbeider i farens tekstilfirma', farge: GULL },
        ],
        [
            { tekst: 'Kapitalen' },
            { tekst: 'Bind to og tre: gitt ut av Engels etter at Marx døde', farge: GULL },
        ],
    ],
};

export function MarxKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'liv';
    const { geographies } = useFilmVerden(modus === 'engels' ? UTSNITT.engels : undefined);

    const projeksjon = useMemo(() => {
        const [[v, s], [o, n]] = UTSNITT[modus];
        return geoMercator().fitExtent(
            [
                [30, 30],
                [1010, 870],
            ],
            {
                type: 'MultiPoint',
                coordinates: [
                    [v, s],
                    [o, n],
                ],
            } as never
        );
    }, [modus]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];
    const liste = KORT[modus];
    const kort = liste[Math.min(beat, liste.length - 1)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <filter id="marx-sky" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="40" />
                    </filter>
                </defs>
                <Land geographies={geographies} sti={sti} />

                {modus === 'liv' && <Liv beat={beat} p={p} />}
                {modus === 'manifest' && <Manifest beat={beat} p={p} />}
                {modus === 'engels' && <Engels beat={beat} p={p} />}
            </svg>

            <div className="absolute right-[3%] top-0 bottom-0 w-[33%] flex flex-col justify-center gap-4">
                <AnimatePresence mode="popLayout">
                    {kort.map((k, i) => (
                        <motion.div
                            key={`${modus}-${beat}-${k.tekst}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{
                                delay: i * 0.4,
                                type: 'spring',
                                stiffness: 160,
                                damping: 20,
                            }}
                            className={
                                i === 0
                                    ? 'px-5 py-3 rounded-2xl bg-slate-900 text-white font-black text-2xl md:text-3xl shadow-xl'
                                    : 'px-5 py-3 rounded-2xl bg-white/95 text-slate-900 font-bold text-xl md:text-2xl shadow-xl border-l-[10px]'
                            }
                            style={k.farge ? { borderColor: k.farge } : undefined}
                        >
                            {k.tekst}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}

type P = (ll: LngLat) => [number, number];

function Liv({ beat, p }: { beat: number; p: P }) {
    const linje = (a: LngLat, b: LngLat) => {
        const [x1, y1] = p(a);
        const [x2, y2] = p(b);
        return (
            <motion.line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={ROD}
                strokeWidth={6}
                strokeDasharray="14 12"
                strokeLinecap="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ duration: 0.8 }}
            />
        );
    };
    return (
        <>
            {beat >= 2 && linje(PARIS, BRUSSEL)}
            {beat >= 3 && linje(BRUSSEL, LONDON)}
            <By pos={p(TRIER)} tekst="Trier" farge={BLAA} dempet={beat >= 1} under />
            {beat >= 1 && <By pos={p(BERLIN)} tekst="Berlin" farge={BLAA} dempet={beat >= 2} />}
            {beat >= 2 && <By pos={p(PARIS)} tekst="Paris" farge={ROD} dempet={beat >= 3} under />}
            {beat >= 2 && <By pos={p(BRUSSEL)} tekst="Brussel" farge={ROD} dempet={beat >= 3} />}
            {beat >= 3 && <By pos={p(LONDON)} tekst="London" farge={BLAA} puls={beat === 3} />}
            {beat >= 4 && <Bok pos={[p(LONDON)[0] - 70, p(LONDON)[1] + 40]} tekst="1867" />}
        </>
    );
}

function Manifest({ beat, p }: { beat: number; p: P }) {
    const [lx, ly] = p(LONDON);
    const midt = p([14, 48.5]);
    return (
        <>
            {beat >= 1 && (
                <motion.ellipse
                    cx={midt[0]}
                    cy={midt[1]}
                    rx={330}
                    ry={210}
                    fill="#ef4444"
                    filter="url(#marx-sky)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: beat === 1 ? 0.55 : 0.25 }}
                    transition={{ duration: 1 }}
                />
            )}
            <By pos={[lx, ly]} tekst="London" farge={ROD} puls={beat === 0} />
            <motion.g initial={false} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
                <Hefte x={lx - 40} y={ly + 40} stor={beat >= 3} navn={beat >= 3} />
            </motion.g>
            {beat === 2 && (
                <>
                    <Person x={lx + 80} y={ly + 130} farge={BLAA} tekst="Marx" />
                    <Person x={lx + 210} y={ly + 130} farge="#0f766e" tekst="Engels" />
                </>
            )}
        </>
    );
}

function Engels({ beat, p }: { beat: number; p: P }) {
    const [lx, ly] = p(LONDON);
    const [mx, my] = p(MANCHESTER);
    return (
        <>
            <By pos={[lx, ly]} tekst="London" farge={BLAA} />
            {beat === 0 && <Person x={lx + 20} y={ly + 140} farge={BLAA} tekst="Marx" />}
            {beat === 1 && (
                <>
                    <Person x={lx - 20} y={ly + 140} farge={BLAA} tekst="Marx" />
                    <Person x={lx + 110} y={ly + 140} farge="#0f766e" tekst="Engels" />
                </>
            )}
            {beat >= 2 && <By pos={[mx, my]} tekst="Manchester" farge={GULL} puls={beat === 2} />}
            {beat === 2 && <Fabrikk x={mx - 40} y={my + 30} />}
            {beat >= 3 && (
                <g>
                    {[0, 1, 2].map((i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.5 }}
                        >
                            <Bok
                                pos={[lx - 420 + i * 140, ly + 10]}
                                tekst={i === 0 ? 'Bind 1' : `Bind ${i + 1}`}
                                farge={i === 0 ? GULL : '#0f766e'}
                            />
                        </motion.g>
                    ))}
                </g>
            )}
        </>
    );
}

const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={LAND}
                    stroke="#b9ad92"
                    strokeWidth={1.5}
                />
            ))}
        </>
    );
});

function By({
    pos,
    tekst,
    farge,
    puls = false,
    dempet = false,
    under = false,
}: {
    pos: [number, number];
    tekst: string;
    farge: string;
    puls?: boolean;
    dempet?: boolean;
    under?: boolean;
}) {
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: dempet ? 0.55 : 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}
            style={{ transformOrigin: `${pos[0]}px ${pos[1]}px` }}
        >
            {puls && (
                <circle cx={pos[0]} cy={pos[1]} r={20} fill="none" stroke={farge} strokeWidth={5}>
                    <animate attributeName="r" values="20;60" dur="2s" repeatCount="indefinite" />
                    <animate
                        attributeName="opacity"
                        values="0.9;0"
                        dur="2s"
                        repeatCount="indefinite"
                    />
                </circle>
            )}
            <circle cx={pos[0]} cy={pos[1]} r={15} fill={farge} stroke="#ffffff" strokeWidth={4} />
            <text
                x={pos[0]}
                y={under ? pos[1] + 58 : pos[1] - 30}
                textAnchor="middle"
                fontSize={38}
                fontWeight={900}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={8}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </motion.g>
    );
}

function Bok({
    pos,
    tekst,
    farge = GULL,
}: {
    pos: [number, number];
    tekst: string;
    farge?: string;
}) {
    return (
        <g>
            <rect
                x={pos[0] - 36}
                y={pos[1]}
                width={72}
                height={96}
                rx={6}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={4}
            />
            <rect x={pos[0] - 26} y={pos[1] + 14} width={52} height={10} rx={3} fill="#fde68a" />
            <text
                x={pos[0]}
                y={pos[1] + 140}
                textAnchor="middle"
                fontSize={32}
                fontWeight={900}
                fill="#1e293b"
                stroke="#ffffff"
                strokeWidth={7}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </g>
    );
}

/** Et lite hefte. Når det blir stort, står tittelen på det. */
function Hefte({ x, y, stor, navn }: { x: number; y: number; stor: boolean; navn: boolean }) {
    const s = stor ? 2.2 : 1;
    const b = 70 * s;
    const h = 92 * s;
    return (
        <motion.g initial={false} animate={{ opacity: 1 }}>
            <rect
                x={x - b / 2}
                y={y}
                width={b}
                height={h}
                rx={6}
                fill="#fffbeb"
                stroke={ROD}
                strokeWidth={5}
            />
            {[0, 1, 2, 3].map((n) => (
                <line
                    key={n}
                    x1={x - b / 2 + 12}
                    x2={x + b / 2 - 12}
                    y1={y + h * 0.45 + n * h * 0.12}
                    y2={y + h * 0.45 + n * h * 0.12}
                    stroke="#94a3b8"
                    strokeWidth={4}
                />
            ))}
            {navn && (
                <text
                    x={x}
                    y={y + h * 0.3}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={900}
                    fill={ROD}
                >
                    Manifest
                </text>
            )}
        </motion.g>
    );
}

function Person({ x, y, farge, tekst }: { x: number; y: number; farge: string; tekst: string }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <circle cx={x} cy={y - 62} r={17} fill="#e8c39e" stroke="#1e293b" strokeWidth={3} />
            <rect x={x - 19} y={y - 44} width={38} height={48} rx={14} fill={farge} />
            <text
                x={x}
                y={y + 40}
                textAnchor="middle"
                fontSize={30}
                fontWeight={900}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={7}
                paintOrder="stroke"
            >
                {tekst}
            </text>
        </motion.g>
    );
}

function Fabrikk({ x, y }: { x: number; y: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <rect
                x={x - 60}
                y={y}
                width={120}
                height={60}
                fill="#8a3b26"
                stroke="#ffffff"
                strokeWidth={3}
            />
            <rect x={x + 30} y={y - 50} width={18} height={50} fill="#6b2a1a" />
            <path
                d={`M ${x - 60} ${y} l 30 -24 l 0 24 l 30 -24 l 0 24 l 30 -24 l 0 24`}
                fill="#8a3b26"
            />
        </motion.g>
    );
}
