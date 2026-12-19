import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';

/**
 * Kartene i Stalingrad-filmen: det tyske angrepet mot oljen (Fall Blau), flankene med de
 * rumenske armeene, knipetangen i operasjon Uranus som lukker ringen ved Kalatsj, og
 * unnsetningen som stopper før den når fram. Elvene Don og Volga er tegnet for hånd
 * (omtrentlig), for verdenskartet har bare landegrenser.
 */

type Modus = 'blau' | 'flanker' | 'uranus' | 'unnsetning';
type LngLat = [number, number];

const B = 1600;
const H = 900;

const LAND = '#efe6d2';
const KANT = '#c9bc9c';
const HAV = '#cfe3f1';
const ELV = '#3b82c4';
const TYSK = '#475569';
const SOVJET = '#dc2626';
const RUMENSK = '#d97706';

const VID: { sv: LngLat; no: LngLat } = { sv: [24, 37.4], no: [61, 52.3] };
const NAER: { sv: LngLat; no: LngLat } = { sv: [39.4, 46.8], no: [49.4, 50.5] };
const NAER_LAST: Utsnitt = [
    [39.4, 46.8],
    [49.4, 50.5],
];

const STALINGRAD: LngLat = [44.52, 48.71];
const KALATSJ: LngLat = [43.53, 48.69];
const BAKU: LngLat = [49.87, 40.41];

const VOLGA: LngLat[] = [
    [50.1, 53.2],
    [48.5, 53.15],
    [47.4, 52.05],
    [46.03, 51.53],
    [45.4, 50.08],
    [44.83, 49.05],
    [44.52, 48.71],
    [44.77, 48.47],
    [46.1, 48.06],
    [47.25, 47.25],
    [48.03, 46.35],
    [48.6, 45.85],
];
const DON: LngLat[] = [
    [39.2, 51.65],
    [39.5, 50.98],
    [40.1, 50.45],
    [40.55, 49.93],
    [41.72, 49.63],
    [42.73, 49.58],
    [43.06, 49.32],
    [43.4, 49.0],
    [43.53, 48.69],
    [43.2, 48.2],
    [42.1, 47.65],
    [41.0, 47.55],
    [39.72, 47.22],
    [39.25, 47.1],
];

/** Fall Blau: stammen, grenen mot oljen og grenen mot Stalingrad (skisse, ikke frontlinjer). */
const STAMME: LngLat[] = [
    [36.6, 50.1],
    [38.4, 49.3],
    [40.0, 48.5],
];
const MOT_OLJEN: LngLat[] = [
    [40.0, 48.5],
    [41.2, 46.4],
    [44.0, 44.2],
    [47.4, 42.0],
    [49.3, 40.75],
];
const MOT_BYEN: LngLat[] = [
    [40.0, 48.5],
    [42.4, 48.95],
    [44.15, 48.74],
];

/** Den tyske «pila» inn mot byen, og flankene på hver side av den. */
const TYSK_KILE: LngLat[] = [
    [41.6, 48.93],
    [43.2, 48.9],
    [44.2, 48.88],
    [44.5, 48.72],
    [44.25, 48.55],
    [43.2, 48.52],
    [41.6, 48.5],
];
const FLANKE_NORD: LngLat[] = [
    [41.2, 49.72],
    [42.2, 49.66],
    [42.95, 49.45],
    [43.35, 49.15],
];
const FLANKE_SOR: LngLat[] = [
    [44.25, 48.28],
    [43.8, 47.95],
    [43.3, 47.6],
    [42.6, 47.35],
];

/** Knipetangen i operasjon Uranus. */
const URANUS_NORD: LngLat[] = [
    [42.2, 50.05],
    [42.7, 49.55],
    [43.2, 49.1],
    [43.48, 48.75],
];
const URANUS_SOR: LngLat[] = [
    [45.0, 48.0],
    [44.4, 48.2],
    [43.95, 48.45],
    [43.6, 48.65],
];

/** Ringen rundt 6. armé (omtrentlig). */
const RING: LngLat[] = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    return [44.02 + Math.cos(a) * 0.62, 48.7 + Math.sin(a) * 0.28] as LngLat;
});

/** Unnsetningen 12. desember: fra sørvest mot ringen, og tilbake. */
const UNNSETNING: LngLat[] = [
    [42.2, 47.15],
    [42.9, 47.6],
    [43.5, 47.98],
];
const TILBAKE: LngLat[] = [
    [43.35, 47.86],
    [42.75, 47.45],
    [42.15, 47.08],
];

const OVERSKRIFT: Record<Modus, string[]> = {
    blau: [
        'Sommeren 1942: et stort tysk angrep',
        'Fall Blau: «operasjon blå»',
        'Målet: oljen ved Baku',
        'Først: sikre området rundt byen',
        '23. juli: Hitler deler styrkene i to',
    ],
    flanker: [
        'Den sovjetiske planen',
        'Inne i byen: de beste tyske soldatene',
        'Nord og sør: rumenske armeer',
        'Svakere utstyr på flankene',
    ],
    uranus: [
        '19. november 1942: operasjon Uranus',
        'Over Don: mot den rumenske 3. armé',
        'Dagen etter: angrep sør for byen',
        '23. november: de møtes ved Kalatsj',
        'Ringen er lukket',
    ],
    unnsetning: [
        '12. desember: en tysk styrke vil inn',
        'Nærmere enn 50 km, men ikke lenger',
        'Nytt sovjetisk angrep: tyskerne snur',
        'Ingen hjelp på vei',
    ],
};

export function StalingradKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'blau';
    const vid = modus === 'blau';
    const { geographies } = useFilmVerden(vid ? undefined : NAER_LAST);

    const projeksjon = useMemo(() => {
        const r = vid ? VID : NAER;
        return geoMercator().fitExtent(
            [
                [0, 0],
                [B, H],
            ],
            rammePunkter(r.sv, r.no) as never
        );
    }, [vid]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const tekst = OVERSKRIFT[modus][Math.min(beat, OVERSKRIFT[modus].length - 1)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <Land geographies={geographies} sti={sti} />
                <Elv punkter={VOLGA} p={projeksjon} bred={vid ? 5 : 9} />
                <Elv punkter={DON} p={projeksjon} bred={vid ? 4 : 7} />
                {modus === 'blau' && <Blau beat={beat} p={projeksjon} />}
                {modus === 'flanker' && <Flanker beat={beat} p={projeksjon} />}
                {modus === 'uranus' && <Uranus beat={beat} p={projeksjon} />}
                {modus === 'unnsetning' && <Unnsetning beat={beat} p={projeksjon} />}
            </svg>
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-x-0 top-[4%] flex justify-center pointer-events-none"
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl shadow-xl text-2xl md:text-3xl font-black text-slate-900"
                        style={{ background: 'rgba(255,255,255,0.95)' }}
                    >
                        {tekst}
                    </div>
                </motion.div>
            </AnimatePresence>
            <div
                className="absolute left-[2%] bottom-[3%] px-3 py-1 rounded-lg text-base font-semibold"
                style={{ background: 'rgba(255,255,255,0.85)', color: '#475569' }}
            >
                {vid
                    ? 'Dagens grenser. Pilene er en skisse'
                    : 'Omtrentlig. Elvene er tegnet forenklet'}
            </div>
            {!vid && (
                <Oversiktskart
                    utsnitt={NAER_LAST}
                    omrade={[
                        [22, 38],
                        [62, 58],
                    ]}
                    plassering="nede-hoyre"
                    etikett="Sør-Russland"
                />
            )}
        </div>
    );
}

/** Landene endrer seg aldri i en scene, så de tegnes bare én gang. */
const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={LAND}
                    stroke={KANT}
                    strokeWidth={1.2}
                />
            ))}
        </>
    );
});

function glatt(pts: [number, number][]) {
    if (pts.length < 2) return '';
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2;
        d += ` Q ${pts[i][0]} ${pts[i][1]} ${mx} ${my}`;
    }
    const s = pts[pts.length - 1];
    d += ` L ${s[0]} ${s[1]}`;
    return d;
}

const proj = (p: GeoProjection, ll: LngLat) => p(ll) as [number, number];

function Elv({ punkter, p, bred }: { punkter: LngLat[]; p: GeoProjection; bred: number }) {
    const d = glatt(punkter.map((ll) => proj(p, ll)));
    return (
        <path
            d={d}
            fill="none"
            stroke={ELV}
            strokeWidth={bred}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    );
}

/** En pil som tegnes opp, med pilhode som kommer når streken er ferdig. */
function Pil({
    punkter,
    p,
    farge,
    bred,
    stiplet = false,
    forsinkelse = 0,
    varighet = 1.6,
}: {
    punkter: LngLat[];
    p: GeoProjection;
    farge: string;
    bred: number;
    stiplet?: boolean;
    forsinkelse?: number;
    varighet?: number;
}) {
    const pts = punkter.map((ll) => proj(p, ll));
    const d = glatt(pts);
    const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
    const v = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const L = bred * 2.6;
    const W = bred * 1.9;
    const hode = [
        [b[0] + Math.cos(v) * L * 0.6, b[1] + Math.sin(v) * L * 0.6],
        [
            b[0] - Math.cos(v) * L * 0.4 + Math.cos(v + Math.PI / 2) * W,
            b[1] - Math.sin(v) * L * 0.4 + Math.sin(v + Math.PI / 2) * W,
        ],
        [
            b[0] - Math.cos(v) * L * 0.4 - Math.cos(v + Math.PI / 2) * W,
            b[1] - Math.sin(v) * L * 0.4 - Math.sin(v + Math.PI / 2) * W,
        ],
    ]
        .map((q) => q.join(','))
        .join(' ');
    return (
        <g>
            {stiplet ? (
                <motion.path
                    d={d}
                    fill="none"
                    stroke={farge}
                    strokeWidth={bred}
                    strokeDasharray={`${bred * 1.6} ${bred * 1.1}`}
                    strokeLinecap="butt"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: forsinkelse, duration: varighet * 0.6 }}
                />
            ) : (
                <motion.path
                    d={d}
                    fill="none"
                    stroke={farge}
                    strokeWidth={bred}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: forsinkelse, duration: varighet, ease: 'easeInOut' }}
                />
            )}
            <motion.polygon
                points={hode}
                fill={farge}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: forsinkelse + varighet * 0.85, duration: 0.3 }}
            />
        </g>
    );
}

function Tekst({
    x,
    y,
    tekst,
    farge = '#0f172a',
    str = 40,
    anker = 'middle',
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    str?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <motion.text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={7}
            paintOrder="stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {tekst}
        </motion.text>
    );
}

function By({
    p,
    ll,
    navn,
    dx = 0,
    dy = -24,
    str = 40,
    anker = 'middle',
    farge = '#0f172a',
}: {
    p: GeoProjection;
    ll: LngLat;
    navn: string;
    dx?: number;
    dy?: number;
    str?: number;
    anker?: 'start' | 'middle' | 'end';
    farge?: string;
}) {
    const [x, y] = proj(p, ll);
    return (
        <g>
            <circle cx={x} cy={y} r={str * 0.3} fill="#0f172a" stroke="#ffffff" strokeWidth={3} />
            <Tekst x={x + dx} y={y + dy} tekst={navn} str={str} anker={anker} farge={farge} />
        </g>
    );
}

function Omrade({
    punkter,
    p,
    farge,
    opacity,
    stiplet = false,
}: {
    punkter: LngLat[];
    p: GeoProjection;
    farge: string;
    opacity: number;
    stiplet?: boolean;
}) {
    // Tegnet som vanlig SVG-polygon av projiserte punkter, så vindingen ikke betyr noe.
    const d = punkter.map((ll, i) => `${i ? 'L' : 'M'} ${proj(p, ll).join(' ')}`).join(' ') + ' Z';
    return (
        <motion.path
            d={d}
            fill={farge}
            fillOpacity={opacity}
            stroke={farge}
            strokeWidth={stiplet ? 5 : 3}
            strokeDasharray={stiplet ? '14 10' : undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
        />
    );
}

/* ---------------- Fall Blau ---------------- */

function Blau({ beat, p }: { beat: number; p: GeoProjection }) {
    const [bx, by] = proj(p, BAKU);
    const [sx, sy] = proj(p, STALINGRAD);
    return (
        <g>
            <Tekst {...xy(p, [44.3, 41.9])} tekst="Kaukasus" str={34} farge="#78716c" />
            <Tekst {...xy(p, [33.6, 43.4])} tekst="Svartehavet" str={32} farge="#3b6a92" />
            <Tekst {...xy(p, [51.2, 43.9])} tekst="Kaspihavet" str={32} farge="#3b6a92" />
            <Pil punkter={STAMME} p={p} farge={TYSK} bred={22} varighet={1.8} />
            {beat >= 1 && (
                <Tekst {...xy(p, [35.6, 48.95])} tekst="Fall Blau" str={42} farge={TYSK} />
            )}
            {beat >= 2 && <Pil punkter={MOT_OLJEN} p={p} farge={TYSK} bred={18} stiplet />}
            {beat >= 2 && (
                <g>
                    <motion.circle
                        cx={bx}
                        cy={by}
                        r={34}
                        fill="none"
                        stroke="#b45309"
                        strokeWidth={6}
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{ opacity: [0, 1, 0.5, 1], scale: 1 }}
                        transition={{ duration: 1.6 }}
                        style={{ transformOrigin: `${bx}px ${by}px` }}
                    />
                    <Boretarn x={bx} y={by} />
                    <Tekst
                        x={bx - 50}
                        y={by + 16}
                        tekst="Baku: olje"
                        str={40}
                        anker="end"
                        farge="#92400e"
                    />
                </g>
            )}
            <g opacity={beat === 1 || beat === 2 ? 0.45 : 1}>
                <By
                    p={p}
                    ll={STALINGRAD}
                    navn="Stalingrad"
                    dx={22}
                    dy={14}
                    anker="start"
                    str={beat >= 3 ? 44 : 38}
                />
            </g>
            {beat === 3 && (
                <motion.circle
                    cx={sx}
                    cy={sy}
                    r={60}
                    fill="none"
                    stroke={TYSK}
                    strokeWidth={6}
                    strokeDasharray="14 10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                />
            )}
            {beat === 3 && (
                <Tekst x={sx + 22} y={sy + 106} tekst="Volga" str={36} anker="start" farge={ELV} />
            )}
            {beat >= 4 && <Pil punkter={MOT_BYEN} p={p} farge={TYSK} bred={18} />}
            {beat >= 4 && (
                <g>
                    <Tekst
                        {...xy(p, [40.8, 49.85])}
                        tekst="Én del mot byen"
                        str={36}
                        farge={TYSK}
                    />
                    <Tekst
                        {...xy(p, [38.7, 45.9])}
                        tekst="Én del mot oljen"
                        str={36}
                        farge={TYSK}
                        anker="middle"
                    />
                </g>
            )}
        </g>
    );
}

function xy(p: GeoProjection, ll: LngLat) {
    const [x, y] = proj(p, ll);
    return { x, y };
}

/** Et lite oljetårn: firkantet tårn av streker. */
function Boretarn({ x, y }: { x: number; y: number }) {
    return (
        <g stroke="#0f172a" strokeWidth={4} strokeLinecap="round" fill="none">
            <line x1={x - 14} y1={y + 18} x2={x} y2={y - 26} />
            <line x1={x + 14} y1={y + 18} x2={x} y2={y - 26} />
            <line x1={x - 9} y1={y + 3} x2={x + 9} y2={y + 3} />
            <line x1={x - 18} y1={y + 18} x2={x + 18} y2={y + 18} />
        </g>
    );
}

/* ---------------- Flankene ---------------- */

function Byen({ p, str = 44 }: { p: GeoProjection; str?: number }) {
    return <By p={p} ll={STALINGRAD} navn="Stalingrad" dx={24} dy={-22} anker="start" str={str} />;
}

function Flanke({
    punkter,
    p,
    svak,
    brutt,
}: {
    punkter: LngLat[];
    p: GeoProjection;
    svak: boolean;
    brutt?: boolean;
}) {
    const d = glatt(punkter.map((ll) => proj(p, ll)));
    return (
        <motion.path
            d={d}
            fill="none"
            stroke={RUMENSK}
            strokeLinecap="round"
            initial={{ opacity: 0 }}
            animate={{ opacity: brutt ? 0.35 : 1, strokeWidth: svak ? 10 : 22 }}
            strokeDasharray={svak ? '18 14' : undefined}
            transition={{ duration: 0.8 }}
        />
    );
}

function Flanker({ beat, p }: { beat: number; p: GeoProjection }) {
    const [kx, ky] = proj(p, [41.5, 48.72]);
    return (
        <g>
            {beat >= 1 && <Omrade punkter={TYSK_KILE} p={p} farge={TYSK} opacity={0.75} />}
            {beat >= 1 && (
                <Tekst x={kx + 4} y={ky + 14} tekst="6. armé" str={42} farge={TYSK} anker="end" />
            )}
            {beat >= 2 && <Flanke punkter={FLANKE_NORD} p={p} svak={beat >= 3} />}
            {beat >= 2 && <Flanke punkter={FLANKE_SOR} p={p} svak={beat >= 3} />}
            {beat >= 2 && (
                <g>
                    <Tekst
                        {...xy(p, [41.0, 49.42])}
                        tekst="Rumenske soldater"
                        str={38}
                        farge="#92400e"
                        anker="start"
                    />
                    <Tekst
                        {...xy(p, [43.9, 47.62])}
                        tekst="Rumenske soldater"
                        str={40}
                        farge="#92400e"
                        anker="start"
                    />
                </g>
            )}
            {beat >= 3 && (
                <g>
                    <Tekst
                        {...xy(p, [41.0, 49.29])}
                        tekst="dårligere utstyr"
                        str={34}
                        farge="#92400e"
                        anker="start"
                    />
                    <Tekst
                        {...xy(p, [43.9, 47.48])}
                        tekst="dårligere utstyr"
                        str={34}
                        farge="#92400e"
                        anker="start"
                    />
                </g>
            )}
            <Byen p={p} />
            {beat === 0 && (
                <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <rect
                        x={40}
                        y={590}
                        width={500}
                        height={190}
                        rx={22}
                        fill="#ffffff"
                        opacity={0.96}
                    />
                    <text x={70} y={644} fontSize={34} fontWeight={800} fill={SOVJET}>
                        Sovjetiske generaler
                    </text>
                    <text x={70} y={694} fontSize={36} fontWeight={700} fill="#0f172a">
                        Zjukov
                    </text>
                    <text x={70} y={740} fontSize={36} fontWeight={700} fill="#0f172a">
                        Vasilevskij og Voronov
                    </text>
                </motion.g>
            )}
        </g>
    );
}

/* ---------------- Uranus ---------------- */

function Uranus({ beat, p }: { beat: number; p: GeoProjection }) {
    const [kx, ky] = proj(p, KALATSJ);
    return (
        <g>
            {beat < 4 && (
                <g opacity={beat === 3 ? 0.45 : 1}>
                    <Omrade punkter={TYSK_KILE} p={p} farge={TYSK} opacity={0.75} />
                </g>
            )}
            <Flanke punkter={FLANKE_NORD} p={p} svak brutt={beat >= 1} />
            <Flanke punkter={FLANKE_SOR} p={p} svak brutt={beat >= 2} />
            {beat <= 1 && (
                <Tekst
                    {...xy(p, [39.75, 49.42])}
                    tekst="Rumenske 3. armé"
                    str={38}
                    farge="#92400e"
                    anker="start"
                />
            )}
            {beat >= 4 && <Omrade punkter={RING} p={p} farge={TYSK} opacity={0.7} />}
            {beat >= 4 && <Omrade punkter={RING} p={p} farge={SOVJET} opacity={0} stiplet />}
            {beat >= 1 && (
                <Pil
                    punkter={URANUS_NORD}
                    p={p}
                    farge={SOVJET}
                    bred={20}
                    varighet={beat === 1 ? 2.2 : 0.01}
                />
            )}
            {beat >= 2 && (
                <Pil
                    punkter={URANUS_SOR}
                    p={p}
                    farge={SOVJET}
                    bred={20}
                    varighet={beat === 2 ? 2.2 : 0.01}
                />
            )}
            {beat === 1 && <Tekst {...xy(p, [42.0, 49.15])} tekst="Don" str={38} farge={ELV} />}
            {beat >= 3 && (
                <g>
                    <motion.circle
                        cx={kx}
                        cy={ky}
                        r={30}
                        fill="#fde047"
                        stroke={SOVJET}
                        strokeWidth={6}
                        initial={{ scale: 0 }}
                        animate={{ scale: [0, 1.4, 1] }}
                        transition={{ duration: 0.9 }}
                        style={{ transformOrigin: `${kx}px ${ky}px` }}
                    />
                    <Tekst x={kx} y={ky + 84} tekst="Kalatsj" str={42} />
                </g>
            )}
            {beat >= 4 && (
                <Tekst
                    {...xy(p, [44.7, 49.08])}
                    tekst="ca. 250 000 soldater fanget"
                    str={40}
                    farge="#0f172a"
                />
            )}
            <Byen p={p} />
        </g>
    );
}

/* ---------------- Unnsetningen ---------------- */

function Unnsetning({ beat, p }: { beat: number; p: GeoProjection }) {
    const tupp = proj(p, UNNSETNING[UNNSETNING.length - 1]);
    const ringSor = proj(p, [43.85, 48.43]);
    return (
        <g>
            <Omrade punkter={RING} p={p} farge={TYSK} opacity={beat >= 3 ? 0.5 : 0.7} />
            <Omrade punkter={RING} p={p} farge={SOVJET} opacity={0} stiplet />
            {beat <= 1 && (
                <Pil
                    punkter={UNNSETNING}
                    p={p}
                    farge={TYSK}
                    bred={20}
                    varighet={beat === 0 ? 2.4 : 0.01}
                />
            )}
            {beat === 1 && (
                <g>
                    <motion.line
                        x1={tupp[0] + 26}
                        y1={tupp[1] - 20}
                        x2={ringSor[0]}
                        y2={ringSor[1] + 6}
                        stroke="#0f172a"
                        strokeWidth={4}
                        strokeDasharray="8 8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    />
                    <Tekst
                        x={tupp[0] + 60}
                        y={(tupp[1] + ringSor[1]) / 2 + 22}
                        tekst="under 50 km"
                        str={40}
                        anker="start"
                    />
                </g>
            )}
            {beat === 2 && (
                <g opacity={0.9}>
                    <Pil punkter={TILBAKE} p={p} farge={TYSK} bred={16} varighet={1.6} />
                    <Tekst
                        {...xy(p, [42.9, 47.25])}
                        tekst="Tyskerne snur"
                        str={40}
                        farge={TYSK}
                        anker="start"
                    />
                </g>
            )}
            {beat >= 3 && (
                <Tekst {...xy(p, [44.0, 48.15])} tekst="6. armé: alene i ringen" str={40} />
            )}
            <Byen p={p} />
        </g>
    );
}
