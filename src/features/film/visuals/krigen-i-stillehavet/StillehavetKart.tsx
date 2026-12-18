import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { animate, AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';

/**
 * Kartet over Stillehavet: hvorfor Japan angrep (olje og imperiet), riket Japan fikk i
 * 1942, øyhoppingen forbi Rabaul og veien opp til Marianene, der B-29-flyene nådde Japan.
 * Kartet er sentrert på datolinja, så Hawaii og Japan står på samme flate.
 */

type Modus = 'olje' | 'rike' | 'hopping' | 'fram';
type LngLat = [number, number];
type Pt = [number, number];

const B = 1600;
const H = 900;

const TOKYO: LngLat = [139.7, 35.7];
const JAPAN_MIDT: LngLat = [137.5, 36.8];
const PEARL: LngLat = [-157.95, 21.35];
const MANILA: LngLat = [121.0, 14.6];
const HONGKONG: LngLat = [114.2, 22.3];
const MALAYA: LngLat = [102.0, 4.2];
const RABAUL: LngLat = [152.2, -4.2];
const GUADALCANAL: LngLat = [160.0, -9.6];
const BOUGAINVILLE: LngLat = [155.5, -6.2];
const TARAWA: LngLat = [173.0, 1.4];
const KWAJALEIN: LngLat = [167.7, 9.2];
const SAIPAN: LngLat = [145.75, 15.2];
const BORNEO: LngLat = [114.0, 1.0];

/** Det Japan hadde før 1941, utenom Korea og Taiwan (Mandsjuria og kysten av Kina). Omtrentlig. */
const MANDSJURIA: LngLat[] = [
    [119.5, 41.0],
    [122.0, 40.3],
    [124.4, 40.0],
    [126.0, 41.6],
    [129.5, 42.5],
    [131.0, 43.0],
    [133.5, 45.5],
    [134.8, 48.3],
    [131.0, 47.8],
    [127.5, 49.8],
    [125.0, 53.0],
    [120.5, 52.5],
    [116.0, 49.5],
    [117.0, 46.5],
    [119.8, 45.0],
    [118.5, 42.8],
];
const KINAKYST: LngLat[] = [
    [118.5, 39.5],
    [117.5, 38.5],
    [119.0, 37.0],
    [120.5, 36.5],
    [119.5, 34.5],
    [121.5, 31.5],
    [121.5, 28.5],
    [119.5, 25.5],
    [116.5, 23.0],
    [113.5, 22.4],
    [112.5, 24.5],
    [113.5, 28.0],
    [114.5, 31.0],
    [113.5, 34.5],
    [114.5, 37.5],
    [116.0, 40.0],
];

/** Japans rike sommeren 1942, omtrentlig (Burma, Kina-kysten, Kurilene, Wake, Gilbert, Salomonøyene, Ny-Guinea, Java, Sumatra). */
const RIKE_1942: LngLat[] = [
    [93.0, 26.0],
    [98.0, 27.5],
    [105.0, 23.5],
    [110.0, 28.5],
    [113.5, 34.5],
    [116.0, 40.5],
    [118.0, 45.5],
    [116.5, 49.5],
    [121.0, 53.0],
    [127.5, 50.5],
    [134.8, 48.5],
    [141.5, 48.0],
    [149.0, 46.5],
    [156.5, 50.5],
    [158.0, 46.0],
    [166.6, 19.3],
    [174.5, 3.0],
    [173.0, -1.5],
    [162.0, -11.0],
    [154.0, -11.5],
    [147.5, -8.0],
    [141.0, -9.5],
    [131.0, -9.5],
    [125.0, -10.5],
    [114.0, -9.0],
    [105.0, -7.5],
    [97.5, 1.0],
    [95.0, 6.0],
    [97.5, 12.0],
    [92.0, 20.0],
];

/** Øyer i den sørvestlige delen av Stillehavet, til skissen av øyhoppingen. `sterk` = sterkt forsvart. */
const OYER: { ll: LngLat; sterk?: boolean }[] = [
    { ll: [147.2, -6.3] },
    { ll: RABAUL, sterk: true },
    { ll: [146.9, -2.1] },
    { ll: BOUGAINVILLE },
    { ll: [157.3, -8.2] },
    { ll: GUADALCANAL },
    { ll: [167.0, -15.4] },
    { ll: TARAWA },
    { ll: [171.2, 7.1], sterk: true },
    { ll: KWAJALEIN },
    { ll: [134.5, 7.4] },
    { ll: SAIPAN },
    { ll: [144.8, 13.4] },
    { ll: [166.6, 19.3] },
];

interface Utsikt {
    /** Midtpunkt i lengde/bredde. */
    se: LngLat;
    /** Zoom i forhold til hele kartet. */
    k: number;
}

const HELE: Utsikt = { se: [175, 14], k: 1 };

function utsiktFor(modus: Modus, beat: number): Utsikt {
    if (modus === 'hopping') {
        if (beat === 0) return { se: [-170, 20], k: 1.15 };
        if (beat === 1) return HELE;
        if (beat === 2) return { se: [152, -5], k: 2.6 };
        return { se: [151.5, -3.6], k: 3.6 };
    }
    if (modus === 'fram') {
        if (beat <= 1) return { se: [157, -6], k: 2.0 };
        if (beat === 2) return { se: [153, 14], k: 1.4 };
        return { se: [146, 23], k: 1.6 };
    }
    if (modus === 'olje') {
        if (beat <= 1) return { se: [132, 30], k: 1.7 };
        if (beat === 2) return { se: [128, 36], k: 1.6 };
        return HELE;
    }
    // rike
    if (beat === 1) return { se: [121, 23], k: 1.4 };
    return HELE;
}

export function StillehavetKart({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'olje';
    const { geographies } = useFilmVerden();

    const proj = useMemo<GeoProjection>(
        () =>
            geoMercator()
                .rotate([-175, 0])
                .fitExtent(
                    [
                        [60, 120],
                        [B - 60, H - 40],
                    ],
                    {
                        type: 'MultiPoint',
                        coordinates: [
                            [95, -25],
                            [95, 50],
                            [175, -25],
                            [175, 50],
                            [-150, -25],
                            [-150, 50],
                        ],
                    } as never
                ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);

    // Utsikten glir mot målet for beaten. Første bilde står rett på plass.
    const mal = utsiktFor(modus, beat);
    const malPt = proj(mal.se) as Pt;
    const [u, setU] = useState({ x: malPt[0], y: malPt[1], k: mal.k });
    const naa = useRef(u);
    useEffect(() => {
        const fra = naa.current;
        if (!playing) return;
        const c = animate(0, 1, {
            duration: 2.2,
            ease: 'easeInOut',
            onUpdate: (t) => {
                const ny = {
                    x: fra.x + (malPt[0] - fra.x) * t,
                    y: fra.y + (malPt[1] - fra.y) * t,
                    k: fra.k + (mal.k - fra.k) * t,
                };
                naa.current = ny;
                setU(ny);
            },
        });
        return () => c.stop();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [modus, beat, playing]);

    const S = (ll: LngLat): Pt => {
        const p = proj(ll) as Pt;
        return [B / 2 + (p[0] - u.x) * u.k, H / 2 + 40 + (p[1] - u.y) * u.k];
    };
    const kartTransform = `translate(${B / 2 - u.x * u.k} ${H / 2 + 40 - u.y * u.k}) scale(${u.k})`;

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#cfe3f1' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <g transform={kartTransform}>
                    <Land geographies={geographies} sti={sti} k={u.k} modus={modus} beat={beat} />
                </g>
                {modus === 'olje' && <Olje beat={beat} S={S} />}
                {modus === 'rike' && <Rike beat={beat} S={S} />}
                {modus === 'hopping' && <Hopping beat={beat} S={S} k={u.k} />}
                {modus === 'fram' && <Fram beat={beat} S={S} />}
                <Skilt tekst="Kartet er omtrentlig" x={B - 30} y={H - 26} anker="end" liten />
            </svg>
            <Overskrift tekst={overskrift(modus, beat)} />
        </div>
    );
}

function overskrift(modus: Modus, beat: number) {
    if (modus === 'olje')
        return (
            [
                'Japan',
                'Lite olje og råvarer',
                'Japans imperium i Asia',
                'Embargo',
                'Råvarer i sør, USAs flåte i veien',
                'Planen i Tokyo',
            ][beat] ?? 'Planen i Tokyo'
        );
    if (modus === 'rike')
        return (
            [
                'Etter Pearl Harbor',
                'Et halvt år med seire',
                'Nær Australia',
                'Et enormt rike',
                'Alt måtte fraktes med skip',
            ][beat] ?? 'Alt måtte fraktes med skip'
        );
    if (modus === 'hopping')
        return (
            [
                'Fly måtte lande',
                'Flyplasser trenger øyer',
                'Sterkt forsvarte øyer',
                'Øyhopping',
                'Rabaul: avskåret',
            ][beat] ?? 'Rabaul: avskåret'
        );
    return (
        [
            'Guadalcanal, fra august 1942',
            'Forbindelsen holdt',
            'Veien mot Japan',
            'Marianene, sommeren 1944',
            'Nå kunne byene bombes',
        ][beat] ?? 'Nå kunne byene bombes'
    );
}

/* ------------------------------------------------------------------ grunnkartet */

const JAPAN = '392';
const KOREA = ['408', '410'];
const TAIWAN = '158';
const FILIPPINENE = '608';
const AUSTRALIA = '036';

const Land = memo(function Land({
    geographies,
    sti,
    k,
    modus,
    beat,
}: {
    geographies: unknown[];
    sti: GeoPath;
    k: number;
    modus: Modus;
    beat: number;
}) {
    const fyll = (id: string) => {
        if (id === JAPAN) return '#b91c1c';
        const imperium = (modus === 'olje' && beat >= 2) || modus === 'rike';
        if (imperium && (KOREA.includes(id) || id === TAIWAN)) return '#f0a8a0';
        if (modus === 'rike' && beat >= 1 && id === FILIPPINENE) return '#f0a8a0';
        if (modus === 'rike' && beat >= 2 && id === AUSTRALIA) return '#fcd9a6';
        if (modus === 'fram' && beat <= 1 && id === AUSTRALIA) return '#fcd9a6';
        return '#f5efe0';
    };
    return (
        <>
            {geographies.map((g, i) => {
                const id = String((g as { id?: string | number }).id ?? '');
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={fyll(id)}
                        stroke="#a8997a"
                        strokeWidth={1.2 / k}
                    />
                );
            })}
        </>
    );
});

/* ------------------------------------------------------------------ hjelpere */

function Skilt({
    tekst,
    x,
    y,
    farge = '#0f172a',
    anker = 'middle',
    liten = false,
    storrelse,
}: {
    tekst: string;
    x: number;
    y: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    liten?: boolean;
    storrelse?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={storrelse ?? (liten ? 26 : 38)}
            fontWeight={liten ? 700 : 900}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={liten ? 5 : 8}
            paintOrder="stroke"
            strokeLinejoin="round"
        >
            {tekst}
        </text>
    );
}

function Inn({ children, vis }: { children: React.ReactNode; vis: boolean }) {
    return (
        <AnimatePresence>
            {vis && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    {children}
                </motion.g>
            )}
        </AnimatePresence>
    );
}

function Punkt({ p, farge = '#0f172a', r = 10 }: { p: Pt; farge?: string; r?: number }) {
    return <circle cx={p[0]} cy={p[1]} r={r} fill={farge} stroke="#ffffff" strokeWidth={4} />;
}

function polygon(S: (ll: LngLat) => Pt, ringer: LngLat[]) {
    return ringer.map((ll, i) => `${i ? 'L' : 'M'} ${S(ll).join(' ')}`).join(' ') + ' Z';
}

/** En bue mellom to punkter på skjermen. `boy` > 0 bøyer mot venstre i fartsretningen. */
function bue(a: Pt, b: Pt, boy = 0.2) {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    return `M ${a[0]} ${a[1]} Q ${mx + dy * boy} ${my - dx * boy} ${b[0]} ${b[1]}`;
}

function Pil({
    d,
    farge,
    bred = 7,
    stiplet = false,
}: {
    d: string;
    farge: string;
    bred?: number;
    stiplet?: boolean;
}) {
    return (
        <motion.path
            d={d}
            fill="none"
            stroke={farge}
            strokeWidth={bred}
            strokeLinecap="round"
            strokeDasharray={stiplet ? '4 16' : undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
        />
    );
}

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <div className="absolute inset-x-0 flex justify-center" style={{ top: '4%' }}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="px-6 py-2 rounded-2xl shadow-xl font-black text-slate-900"
                    style={{ background: 'rgba(255,255,255,0.95)', fontSize: '2.1rem' }}
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/** Et lite oljefat. */
function Fat({ p, tomt }: { p: Pt; tomt: boolean }) {
    return (
        <g transform={`translate(${p[0]} ${p[1]})`}>
            <rect
                x={-26}
                y={-36}
                width={52}
                height={72}
                rx={8}
                fill="#334155"
                stroke="#ffffff"
                strokeWidth={4}
            />
            {!tomt && <rect x={-22} y={-10} width={44} height={42} rx={4} fill="#0f172a" />}
            <line x1={-26} y1={-12} x2={26} y2={-12} stroke="#94a3b8" strokeWidth={3} />
            <line x1={-26} y1={12} x2={26} y2={12} stroke="#94a3b8" strokeWidth={3} />
        </g>
    );
}

/** Et lite skip sett ovenfra. */
function Skip({
    p,
    farge,
    vinkel = 0,
    s = 1,
}: {
    p: Pt;
    farge: string;
    vinkel?: number;
    s?: number;
}) {
    return (
        <g transform={`translate(${p[0]} ${p[1]}) rotate(${vinkel}) scale(${s})`}>
            <path
                d="M -30 -8 L 18 -8 L 32 0 L 18 8 L -30 8 Z"
                fill={farge}
                stroke="#ffffff"
                strokeWidth={3}
            />
        </g>
    );
}

/** Et fly sett ovenfra. */
function Fly({
    p,
    farge,
    vinkel = 0,
    s = 1,
}: {
    p: Pt;
    farge: string;
    vinkel?: number;
    s?: number;
}) {
    return (
        <g transform={`translate(${p[0]} ${p[1]}) rotate(${vinkel}) scale(${s})`}>
            <path
                d="M 26 0 L 10 -4 L 2 -26 L -6 -26 L -2 -4 L -18 -4 L -24 -12 L -28 -12 L -26 0 L -28 12 L -24 12 L -18 4 L -2 4 L -6 26 L 2 26 L 10 4 Z"
                fill={farge}
                stroke="#ffffff"
                strokeWidth={2.5}
            />
        </g>
    );
}

function vinkelMellom(a: Pt, b: Pt) {
    return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
}

/* ------------------------------------------------------------------ modusene */

type SFn = (ll: LngLat) => Pt;

function Olje({ beat, S }: { beat: number; S: SFn }) {
    const japan = S(JAPAN_MIDT);
    const pearl = S(PEARL);
    // Oljen fra USA kommer fra østkanten av kartet.
    const fraUsa: Pt = [B - 40, S([-150, 30])[1]];
    const oljeVei = bue(fraUsa, S([143, 34]), -0.12);
    const midtOlje: Pt = [
        (fraUsa[0] + S([143, 34])[0]) / 2,
        (fraUsa[1] + S([143, 34])[1]) / 2 - 60,
    ];
    return (
        <>
            <Inn vis={beat <= 2}>
                <Skilt tekst="Japan" x={japan[0] + 70} y={japan[1] + 90} farge="#991b1b" />
            </Inn>
            <Inn vis={beat === 1}>
                <Fat p={[japan[0] + 150, japan[1] - 40]} tomt />
                <Skilt
                    tekst="Lite olje"
                    x={japan[0] + 150}
                    y={japan[1] + 40}
                    liten
                    storrelse={34}
                />
            </Inn>
            <Inn vis={beat === 2}>
                <path
                    d={polygon(S, MANDSJURIA)}
                    fill="#f0a8a0"
                    fillOpacity={0.75}
                    stroke="#b91c1c"
                    strokeWidth={3}
                    strokeDasharray="10 8"
                />
                <path
                    d={polygon(S, KINAKYST)}
                    fill="#f0a8a0"
                    fillOpacity={0.75}
                    stroke="#b91c1c"
                    strokeWidth={3}
                    strokeDasharray="10 8"
                />
                <Skilt
                    tekst="Japans imperium"
                    x={S([110, 46])[0]}
                    y={S([110, 46])[1]}
                    farge="#991b1b"
                />
            </Inn>
            <Inn vis={beat >= 3}>
                <Skilt
                    tekst="Japan"
                    x={japan[0] + 20}
                    y={japan[1] - 40}
                    farge="#991b1b"
                    liten
                    storrelse={30}
                />
            </Inn>
            <Inn vis={beat === 3}>
                <Pil d={oljeVei} farge="#0f172a" bred={8} stiplet />
                <g
                    transform={`translate(${midtOlje[0]} ${midtOlje[1]})`}
                    stroke="#dc2626"
                    strokeWidth={12}
                    strokeLinecap="round"
                >
                    <line x1={-30} y1={-30} x2={30} y2={30} />
                    <line x1={30} y1={-30} x2={-30} y2={30} />
                </g>
                <Skilt
                    tekst="Ingen olje fra USA"
                    x={midtOlje[0]}
                    y={midtOlje[1] + 80}
                    farge="#b91c1c"
                />
            </Inn>
            <Inn vis={beat >= 4}>
                <ellipse
                    cx={S(BORNEO)[0]}
                    cy={S(BORNEO)[1]}
                    rx={150}
                    ry={95}
                    fill="#fde68a"
                    fillOpacity={0.55}
                    stroke="#ca8a04"
                    strokeWidth={4}
                    strokeDasharray="10 8"
                />
                <Skilt
                    tekst="Råvarer i Sørøst-Asia"
                    x={S(BORNEO)[0]}
                    y={S(BORNEO)[1] + 150}
                    farge="#854d0e"
                />
                <Skip p={[pearl[0] - 20, pearl[1] - 12]} farge="#1d4ed8" />
                <Skip p={[pearl[0] + 14, pearl[1] + 14]} farge="#1d4ed8" />
                <Skilt tekst="USAs flåte" x={pearl[0] - 20} y={pearl[1] + 70} farge="#1d4ed8" />
                <Skilt tekst="Pearl Harbor, Hawaii" x={pearl[0] - 20} y={pearl[1] + 106} liten />
            </Inn>
            <Inn vis={beat >= 5}>
                <Pil
                    d={bue(S([145, 33]), [pearl[0] - 50, pearl[1] - 30], -0.18)}
                    farge="#b91c1c"
                    bred={8}
                />
                <Fly
                    p={[pearl[0] - 70, pearl[1] - 46]}
                    farge="#b91c1c"
                    vinkel={vinkelMellom(S([145, 33]), pearl) + 20}
                    s={1.3}
                />
                <Skilt
                    tekst="Ett slag mot flåten"
                    x={(S([145, 33])[0] + pearl[0]) / 2}
                    y={Math.min(S([145, 33])[1], pearl[1]) - 120}
                    farge="#b91c1c"
                />
            </Inn>
        </>
    );
}

function Rike({ beat, S }: { beat: number; S: SFn }) {
    const pearl = S(PEARL);
    const japan = S(JAPAN_MIDT);
    const steder: { ll: LngLat; navn: string; dx: number; dy: number }[] = [
        { ll: MANILA, navn: 'Filippinene', dx: 110, dy: 0 },
        { ll: HONGKONG, navn: 'Hongkong', dx: -10, dy: -40 },
        { ll: MALAYA, navn: 'Malayahalvøya', dx: -20, dy: 60 },
    ];
    const forsyning: LngLat[] = [
        RABAUL,
        TARAWA,
        SAIPAN,
        [166.6, 19.3],
        [134.5, 7.4],
        [110, 2],
        [151.8, 7.4],
    ];
    return (
        <>
            <Inn vis={beat >= 2}>
                <path
                    d={polygon(S, RIKE_1942)}
                    fill="#ef4444"
                    fillOpacity={beat === 3 ? 0.3 : 0.18}
                    stroke="#b91c1c"
                    strokeWidth={4}
                    strokeDasharray="14 10"
                />
            </Inn>
            <Inn vis={beat === 0}>
                <path d={polygon(S, MANDSJURIA)} fill="#f0a8a0" stroke="#b91c1c" strokeWidth={2} />
                <path d={polygon(S, KINAKYST)} fill="#f0a8a0" stroke="#b91c1c" strokeWidth={2} />
                <g
                    transform={`translate(${pearl[0]} ${pearl[1]})`}
                    stroke="#b91c1c"
                    strokeWidth={9}
                    strokeLinecap="round"
                >
                    <line x1={-16} y1={-16} x2={16} y2={16} />
                    <line x1={16} y1={-16} x2={-16} y2={16} />
                </g>
                <Skilt tekst="Pearl Harbor" x={pearl[0] - 20} y={pearl[1] + 64} />
                <Skilt
                    tekst="Japans rike i 1941"
                    x={S([118, 44])[0]}
                    y={S([118, 44])[1]}
                    farge="#991b1b"
                />
            </Inn>
            <Inn vis={beat >= 1 && beat <= 2}>
                {steder.map((s) => {
                    const p = S(s.ll);
                    return (
                        <g key={s.navn}>
                            <Punkt p={p} farge="#b91c1c" r={12} />
                            <Skilt
                                tekst={s.navn}
                                x={p[0] + s.dx}
                                y={p[1] + s.dy}
                                liten={beat === 2}
                                storrelse={beat === 2 ? 28 : 40}
                            />
                        </g>
                    );
                })}
            </Inn>
            <Inn vis={beat === 2}>
                <Skilt
                    tekst="Australia følte seg truet"
                    x={S([134, -22])[0]}
                    y={S([134, -22])[1]}
                    farge="#9a3412"
                />
            </Inn>
            <Inn vis={beat === 3}>
                <Skilt
                    tekst="Japans rike, 1942"
                    x={S([150, 25])[0]}
                    y={S([150, 25])[1]}
                    farge="#991b1b"
                    storrelse={46}
                />
            </Inn>
            <Inn vis={beat >= 4}>
                {forsyning.map((ll, i) => {
                    const a = S([136, 33]);
                    const b = S(ll);
                    return (
                        <g key={i}>
                            <Pil d={bue(a, b, 0.08)} farge="#7f1d1d" bred={5} stiplet />
                            <Skip
                                p={[a[0] + (b[0] - a[0]) * 0.62, a[1] + (b[1] - a[1]) * 0.62]}
                                farge="#7f1d1d"
                                vinkel={vinkelMellom(a, b)}
                                s={0.85}
                            />
                            <Punkt p={b} farge="#7f1d1d" r={9} />
                        </g>
                    );
                })}
                <Skilt
                    tekst="Soldater, mat, ammunisjon"
                    x={S([-178, 28])[0]}
                    y={S([-178, 28])[1]}
                    farge="#7f1d1d"
                />
            </Inn>
            <Skilt
                tekst="Japan"
                x={japan[0] + 60}
                y={japan[1] - 50}
                farge="#991b1b"
                liten
                storrelse={30}
            />
        </>
    );
}

function Hopping({ beat, S, k }: { beat: number; S: SFn; k: number }) {
    const pearl = S(PEARL);
    const r = 210 * k;
    return (
        <>
            <Inn vis={beat === 0}>
                <circle
                    cx={pearl[0]}
                    cy={pearl[1]}
                    r={r}
                    fill="#2563eb"
                    fillOpacity={0.12}
                    stroke="#1d4ed8"
                    strokeWidth={4}
                    strokeDasharray="12 10"
                />
                <Punkt p={pearl} farge="#1d4ed8" r={13} />
                <Skilt tekst="Flyplass" x={pearl[0]} y={pearl[1] + 54} farge="#1d4ed8" />
                <Skilt
                    tekst="Så langt rekker flyene"
                    x={pearl[0]}
                    y={pearl[1] - r - 22}
                    farge="#1d4ed8"
                />
                <Skilt tekst="Skisse" x={pearl[0]} y={pearl[1] + r + 46} liten />
            </Inn>
            <Inn vis={beat >= 1}>
                {OYER.map((o, i) => {
                    const p = S(o.ll);
                    const sterkVist = beat >= 2 && o.sterk;
                    return (
                        <g key={i}>
                            {sterkVist && (
                                <circle
                                    cx={p[0]}
                                    cy={p[1]}
                                    r={30}
                                    fill="#dc2626"
                                    fillOpacity={0.2}
                                    stroke="#b91c1c"
                                    strokeWidth={5}
                                />
                            )}
                            <Punkt
                                p={p}
                                farge={sterkVist ? '#b91c1c' : '#15803d'}
                                r={sterkVist ? 13 : 10}
                            />
                        </g>
                    );
                })}
            </Inn>
            <Inn vis={beat === 1}>
                <Skilt
                    tekst="Øyer = flyplasser"
                    x={S([160, 30])[0]}
                    y={S([160, 30])[1]}
                    farge="#15803d"
                />
            </Inn>
            <Inn vis={beat === 2}>
                <Skilt tekst="Rabaul" x={S(RABAUL)[0] - 60} y={S(RABAUL)[1] + 70} farge="#991b1b" />
                <g>
                    <rect
                        x={B - 520}
                        y={H - 210}
                        width={470}
                        height={130}
                        rx={18}
                        fill="#ffffff"
                        opacity={0.95}
                    />
                    <circle cx={B - 480} cy={H - 172} r={13} fill="#b91c1c" />
                    <text x={B - 450} y={H - 160} fontSize={34} fontWeight={800} fill="#0f172a">
                        sterkt forsvart
                    </text>
                    <circle cx={B - 480} cy={H - 118} r={10} fill="#15803d" />
                    <text x={B - 450} y={H - 106} fontSize={34} fontWeight={800} fill="#0f172a">
                        svakere forsvar
                    </text>
                </g>
            </Inn>
            <Inn vis={beat >= 3}>
                {(
                    [
                        [GUADALCANAL, [157.3, -8.2], 0.3],
                        [[157.3, -8.2], BOUGAINVILLE, 0.3],
                        [BOUGAINVILLE, [146.9, -2.1], -0.42],
                        [[147.2, -6.3], [146.9, -2.1], 0.3],
                    ] as [LngLat, LngLat, number][]
                ).map(([a, b, boy], i) => (
                    <Pil key={i} d={bue(S(a), S(b), boy)} farge="#1d4ed8" bred={7} />
                ))}
                <Skilt
                    tekst="Rabaul: hoppet over"
                    x={S([154.6, -3.4])[0]}
                    y={S([154.6, -3.4])[1]}
                    anker="start"
                    farge="#b91c1c"
                />
                <Skilt
                    tekst="Skisse av øyhopping"
                    x={S([151.5, -8.6])[0]}
                    y={S([151.5, -8.6])[1]}
                    liten
                />
            </Inn>
            <Inn vis={beat >= 4}>
                <circle
                    cx={S(RABAUL)[0]}
                    cy={S(RABAUL)[1]}
                    r={62}
                    fill="none"
                    stroke="#1d4ed8"
                    strokeWidth={6}
                    strokeDasharray="18 12"
                />
            </Inn>
        </>
    );
}

function Fram({ beat, S }: { beat: number; S: SFn }) {
    const g = S(GUADALCANAL);
    const rute: { ll: LngLat; navn: string; dx: number; dy: number }[] = [
        { ll: BOUGAINVILLE, navn: 'Salomonøyene', dx: -150, dy: 10 },
        { ll: TARAWA, navn: 'Gilbertøyene', dx: 40, dy: 50 },
        { ll: KWAJALEIN, navn: 'Marshalløyene', dx: 60, dy: -30 },
        { ll: SAIPAN, navn: 'Marianene', dx: -150, dy: 10 },
    ];
    const tokyo = S(TOKYO);
    const saipan = S(SAIPAN);
    const ruteD = [GUADALCANAL, BOUGAINVILLE, TARAWA, KWAJALEIN, SAIPAN]
        .map((ll, i) => `${i ? 'L' : 'M'} ${S(ll).join(' ')}`)
        .join(' ');
    return (
        <>
            <Inn vis={beat <= 1}>
                <Punkt p={g} farge="#1d4ed8" r={14} />
                <Skilt tekst="Guadalcanal" x={g[0]} y={g[1] + 60} farge="#1d4ed8" />
            </Inn>
            <Inn vis={beat === 0}>
                <Skilt tekst="Et halvt år med kamper" x={g[0]} y={g[1] - 50} />
            </Inn>
            <Inn vis={beat === 1}>
                <Pil d={bue(S([180, 18]), S([151, -28]), 0.12)} farge="#1d4ed8" bred={7} stiplet />
                <Skilt
                    tekst="Australia"
                    x={S([140, -24])[0]}
                    y={S([140, -24])[1]}
                    farge="#9a3412"
                />
                <Skilt
                    tekst="Forbindelsen til Australia"
                    x={S([172, 2])[0]}
                    y={S([172, 2])[1]}
                    farge="#1d4ed8"
                    liten
                    storrelse={32}
                />
                <Skilt
                    tekst="Japans forsøk ble stoppet her"
                    x={g[0] - 20}
                    y={g[1] - 50}
                    farge="#b91c1c"
                />
            </Inn>
            <Inn vis={beat >= 2}>
                <Pil d={ruteD} farge="#1d4ed8" bred={8} />
                {rute.map((r, i) => {
                    const p = S(r.ll);
                    return (
                        <g key={r.navn}>
                            <Punkt p={p} farge="#1d4ed8" r={12} />
                            {beat === 2 && (
                                <Skilt
                                    tekst={r.navn}
                                    x={p[0] + r.dx}
                                    y={p[1] + r.dy}
                                    liten
                                    storrelse={i === 3 ? 34 : 32}
                                />
                            )}
                        </g>
                    );
                })}
            </Inn>
            <Inn vis={beat >= 3}>
                <Skilt
                    tekst="Marianene"
                    x={saipan[0] - 40}
                    y={saipan[1] + 64}
                    anker="end"
                    farge="#1d4ed8"
                />
                <Pil
                    d={bue(saipan, [tokyo[0] + 10, tokyo[1] + 20], -0.12)}
                    farge="#0f172a"
                    bred={6}
                    stiplet
                />
                <Skilt
                    tekst="B-29 når Japan"
                    x={(saipan[0] + tokyo[0]) / 2 + 150}
                    y={(saipan[1] + tokyo[1]) / 2 + 10}
                />
                <Skilt tekst="Japan" x={tokyo[0] - 140} y={tokyo[1] - 30} farge="#991b1b" />
            </Inn>
            <Inn vis={beat >= 4}>
                {[0.55, 0.75, 0.95].map((t, i) => {
                    const p: Pt = [
                        saipan[0] + (tokyo[0] - saipan[0]) * t + (i - 1) * 40,
                        saipan[1] + (tokyo[1] - saipan[1]) * t,
                    ];
                    return (
                        <Fly
                            key={i}
                            p={p}
                            farge="#334155"
                            vinkel={vinkelMellom(saipan, tokyo)}
                            s={1.4}
                        />
                    );
                })}
            </Inn>
        </>
    );
}
