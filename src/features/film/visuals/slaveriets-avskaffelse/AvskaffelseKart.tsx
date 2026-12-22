import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent } from 'framer-motion';
import { geoNaturalEarth1, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';

/**
 * Kart over Atlanteren for slaveriets avskaffelse. Fire moduser:
 * - overfarten: rutene fra Vest-Afrika, skipet over havet, landene som var med
 * - oppror: Haiti og Jamaica, og nyheten som når London
 * - land: landene som avskaffet slaveriet, ett etter ett
 * - etter: 1800-tallet, Cuba, Øst-Afrika og friheten som var lite verdt
 * Kartet glir mellom utsnittene. Kortene tegnes i skjermkoordinater, så de har fast størrelse.
 */

type Modus = 'overfarten' | 'oppror' | 'land' | 'etter';
type LngLat = [number, number];

const B = 1600;
const H = 900;

const HAV = '#cfe3f1';
const LAND = '#efe6d2';
const KANT = '#b6a888';

const VEST_AFRIKA: LngLat = [-2, 7.5];
const KARIBIA: LngLat = [-72, 18.5];
const BRASIL_KYST: LngLat = [-38, -9];
const NORD_AMERIKA: LngLat = [-77, 35];
const HAITI: LngLat = [-72.6, 19];
const JAMAICA: LngLat = [-77.3, 18.1];
const LONDON: LngLat = [-0.1, 51.5];
const CUBA: LngLat = [-79.5, 21.7];
const OST_AFRIKA: LngLat = [39.5, -5.5];

interface Kamera {
    lon: number;
    lat: number;
    k: number;
}

function kameraFor(modus: Modus, beat: number): Kamera {
    if (modus === 'overfarten') {
        if (beat >= 3) return { lon: -12, lat: 44, k: 2.3 };
        return { lon: -35, lat: 16, k: 1.25 };
    }
    if (modus === 'oppror') {
        if (beat === 0) return { lon: -38, lat: 32, k: 1.3 };
        if (beat <= 3) return { lon: -75, lat: 19, k: 5.2 };
        return { lon: -38, lat: 34, k: 1.45 };
    }
    if (modus === 'land') {
        if (beat <= 1) return { lon: -8, lat: 47, k: 2.6 };
        return { lon: -40, lat: 22, k: 1.3 };
    }
    if (beat === 4) return { lon: 18, lat: 2, k: 1.5 };
    if (beat === 3) return { lon: -70, lat: 20, k: 2.6 };
    return { lon: -30, lat: 15, k: 1.2 };
}

interface Farge {
    id: string;
    farge: string;
    /** Klipp bort deler av landet: «sor72» (Svalbard), «europa» (Fransk Guyana). */
    klipp?: 'sor72' | 'europa';
}

const MED = '#d97706';
const ROD = '#b91c1c';
const FRI = '#0f766e';

function fargerFor(modus: Modus, beat: number): Farge[] {
    if (modus === 'overfarten') {
        if (beat < 3) return [];
        const med: Farge[] = [
            { id: '620', farge: ROD },
            { id: '724', farge: MED },
            { id: '250', farge: MED, klipp: 'europa' },
            { id: '528', farge: MED },
            { id: '208', farge: MED },
            { id: '578', farge: MED, klipp: 'sor72' },
            { id: '752', farge: MED },
        ];
        if (beat >= 4) med.push({ id: '826', farge: '#7f1d1d' });
        return med;
    }
    if (modus === 'oppror') {
        const f: Farge[] = [];
        if (beat >= 1) f.push({ id: '332', farge: ROD });
        if (beat >= 2) f.push({ id: '388', farge: MED });
        if (beat >= 4) f.push({ id: '826', farge: '#475569' });
        return f;
    }
    if (modus === 'land') {
        if (beat >= 2) {
            const g: Farge[] = [{ id: '840', farge: FRI }];
            if (beat >= 3) g.push({ id: '076', farge: FRI });
            return g;
        }
        const f: Farge[] = [
            { id: '208', farge: FRI },
            { id: '250', farge: FRI, klipp: 'europa' },
        ];
        if (beat >= 1) f.push({ id: '528', farge: FRI });
        return f;
    }
    if (beat === 3) return [{ id: '192', farge: ROD }];
    return [];
}

export function AvskaffelseKart({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'overfarten';
    const { geographies } = useFilmVerden();

    const projeksjon = useMemo(
        () =>
            geoNaturalEarth1().fitExtent(
                [
                    [40, 40],
                    [B - 40, H - 40],
                ],
                rammePunkter([-100, -38], [55, 64]) as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];

    // Kamera: senter (i projiserte koordinater) og zoom, animert mellom beats.
    const mal = kameraFor(modus, beat);
    const malP = p([mal.lon, mal.lat]);
    const mx = useMotionValue(malP[0]);
    const my = useMotionValue(malP[1]);
    const mk = useMotionValue(mal.k);
    const [kam, setKam] = useState({ x: malP[0], y: malP[1], k: mal.k });
    useMotionValueEvent(mx, 'change', (x) => setKam((k) => ({ ...k, x })));
    useMotionValueEvent(my, 'change', (y) => setKam((k) => ({ ...k, y })));
    useMotionValueEvent(mk, 'change', (kk) => setKam((k) => ({ ...k, k: kk })));
    const forste = useRef(true);
    useEffect(() => {
        if (forste.current) {
            forste.current = false;
            return;
        }
        const d = playing ? 2.2 : 0;
        const a = animate(mx, malP[0], { duration: d, ease: 'easeInOut' });
        const b = animate(my, malP[1], { duration: d, ease: 'easeInOut' });
        const c = animate(mk, mal.k, { duration: d, ease: 'easeInOut' });
        return () => {
            a.stop();
            b.stop();
            c.stop();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [modus, beat]);

    // Skipet over havet (overfarten beat 2+, etter beat 2+): kjører én gang og blir stående.
    const skipT = useMotionValue(0);
    const [st, setSt] = useState(0);
    useMotionValueEvent(skipT, 'change', setSt);
    const skipAktiv = (modus === 'overfarten' && beat >= 2) || (modus === 'etter' && beat === 2);
    useEffect(() => {
        if (!skipAktiv) {
            skipT.set(0);
            return;
        }
        const a = animate(skipT, 0.62, { duration: 4, ease: 'easeOut' });
        return () => a.stop();
    }, [skipAktiv, skipT]);

    const kartTransform = `translate(${B / 2 - kam.x * kam.k} ${H / 2 - kam.y * kam.k}) scale(${kam.k})`;
    const skjerm = (ll: LngLat): [number, number] => {
        const q = p(ll);
        return [B / 2 + (q[0] - kam.x) * kam.k, H / 2 + (q[1] - kam.y) * kam.k];
    };

    const farger = useMemo(() => fargerFor(modus, beat), [modus, beat]);
    const svalbardY = p([15, 72.2])[1];
    const europaX = p([-12, 45])[0];

    /** Bue mellom to punkter i skjermen, bøyd mot `bøy` (positiv = nordover). */
    const bue = (fra: LngLat, til: LngLat, boy: number) => {
        const a = skjerm(fra);
        const b = skjerm(til);
        const mxp = (a[0] + b[0]) / 2;
        const myp = (a[1] + b[1]) / 2 - boy * kam.k;
        return {
            d: `M ${a[0]} ${a[1]} Q ${mxp} ${myp} ${b[0]} ${b[1]}`,
            a,
            b,
            c: [mxp, myp] as const,
        };
    };
    const punktPaBue = (
        r: { a: [number, number]; b: [number, number]; c: readonly [number, number] },
        t: number
    ): [number, number] => {
        const u = 1 - t;
        return [
            u * u * r.a[0] + 2 * u * t * r.c[0] + t * t * r.b[0],
            u * u * r.a[1] + 2 * u * t * r.c[1] + t * t * r.b[1],
        ];
    };

    const ruteKaribia = bue(VEST_AFRIKA, KARIBIA, 40);
    const ruteBrasil = bue(VEST_AFRIKA, BRASIL_KYST, 14);
    const ruteNord = bue(VEST_AFRIKA, NORD_AMERIKA, 70);
    const visRuter =
        (modus === 'overfarten' && beat >= 1 && beat <= 2) ||
        (modus === 'etter' && beat >= 1 && beat <= 2);
    const tykk = modus === 'etter' ? 1.6 : 1;

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <clipPath id="avsk-sor72" clipPathUnits="userSpaceOnUse">
                        <rect x={-5000} y={svalbardY} width={12000} height={8000} />
                    </clipPath>
                    <clipPath id="avsk-europa" clipPathUnits="userSpaceOnUse">
                        <rect x={europaX} y={-5000} width={12000} height={12000} />
                    </clipPath>
                </defs>
                <g transform={kartTransform}>
                    <Land geographies={geographies} sti={sti} />
                    <Farget geographies={geographies} sti={sti} farger={farger} />
                </g>

                {/* Vest-Afrika som et mykt felt */}
                {((modus === 'overfarten' && beat < 3) || (modus === 'etter' && beat < 3)) && (
                    <Merke ll={VEST_AFRIKA} skjerm={skjerm} tekst="Vest-Afrika" dy={80} dx={90} />
                )}

                {visRuter && (
                    <g>
                        {[ruteKaribia, ruteBrasil, ruteNord].map((r, i) => (
                            <motion.path
                                key={`${modus}-${i}`}
                                d={r.d}
                                fill="none"
                                stroke="#7f1d1d"
                                strokeWidth={(i === 0 ? 9 : 6) * tykk}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{
                                    duration: 2.2,
                                    delay: 0.3 + i * 0.4,
                                    ease: 'easeInOut',
                                }}
                                opacity={0.85}
                            />
                        ))}
                        {skipAktiv && <Skip pos={punktPaBue(ruteKaribia, st)} />}
                    </g>
                )}

                {modus === 'overfarten' && <OverfartenKort beat={beat} skjerm={skjerm} />}
                {modus === 'oppror' && <OpprorKort beat={beat} skjerm={skjerm} />}
                {modus === 'land' && <LandKort beat={beat} skjerm={skjerm} />}
                {modus === 'etter' && <EtterKort beat={beat} skjerm={skjerm} />}
            </svg>
        </div>
    );
}

type Skjerm = (ll: LngLat) => [number, number];

function OverfartenKort({ beat, skjerm }: { beat: number; skjerm: Skjerm }) {
    return (
        <>
            {beat === 0 && <Kort x={800} y={760} linjer={['Hva skulle avskaffes?']} />}
            {beat === 1 && (
                <Kort
                    x={560}
                    y={760}
                    linjer={[
                        'Minst 12,5 millioner mennesker',
                        'fraktet over Atlanteren, 1450-1850',
                    ]}
                />
            )}
            {beat === 2 && <Kort x={1060} y={790} linjer={['Overfarten:', 'to til tre måneder']} />}
            {beat >= 2 && beat < 3 && (
                <>
                    <Merke ll={KARIBIA} skjerm={skjerm} tekst="Karibia" dy={-30} />
                    <Merke ll={[-52, -8]} skjerm={skjerm} tekst="Brasil" dy={0} />
                </>
            )}
            {beat >= 3 && (
                <>
                    <Merke
                        ll={[-8.2, 39.6]}
                        skjerm={skjerm}
                        tekst="Portugal"
                        dy={0}
                        dx={-120}
                        farge="#991b1b"
                    />
                    <Kort
                        x={480}
                        y={beat === 3 ? 260 : 660}
                        linjer={
                            beat === 3
                                ? [
                                      'Portugal startet, på 1400-tallet',
                                      'Også med: Spania, Frankrike,',
                                      'Nederland, Danmark-Norge, Sverige',
                                  ]
                                : ['Storbritannia på 1700-tallet:', 'ca. 40 % av all frakten']
                        }
                    />
                </>
            )}
            {beat === 4 && (
                <Merke
                    ll={[-2, 53]}
                    skjerm={skjerm}
                    tekst="Storbritannia"
                    dy={0}
                    dx={-170}
                    farge="#7f1d1d"
                />
            )}
        </>
    );
}

function OpprorKort({ beat, skjerm }: { beat: number; skjerm: Skjerm }) {
    const j = skjerm(JAMAICA);
    const l = skjerm(LONDON);
    return (
        <>
            {beat === 0 && (
                <>
                    <Kort x={1150} y={250} linjer={['Europa ombestemte seg?']} demp />
                    <Kort x={520} y={640} linjer={['Det første presset:', 'de slavebundne selv']} />
                </>
            )}
            {beat >= 1 && beat <= 3 && (
                <>
                    <Merke ll={HAITI} skjerm={skjerm} tekst="Haiti" dy={-70} />
                    <Kort x={1180} y={230} linjer={['Haiti, 1791:', 'opprør og egen stat']} />
                </>
            )}
            {beat >= 2 && beat <= 3 && (
                <>
                    <Merke ll={JAMAICA} skjerm={skjerm} tekst="Jamaica" dy={90} />
                    <Kort
                        x={480}
                        y={720}
                        linjer={
                            beat === 2
                                ? ['Jamaica, første juledag 1831:', 'streik for bedre forhold']
                                : ['Leder: Samuel Sharpe', 'titusener brente plantasjer']
                        }
                    />
                </>
            )}
            {beat === 3 && <Flammer x={j[0]} y={j[1]} />}
            {beat >= 4 && (
                <>
                    <circle cx={j[0]} cy={j[1]} r={9} fill="#b45309" />
                    <Merke ll={JAMAICA} skjerm={skjerm} tekst="Jamaica" dy={44} />
                    <motion.path
                        d={`M ${j[0]} ${j[1]} Q ${(j[0] + l[0]) / 2} ${Math.min(j[1], l[1]) - 160} ${l[0] - 6} ${l[1] + 4}`}
                        fill="none"
                        stroke="#0f172a"
                        strokeWidth={5}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 2.4, ease: 'easeInOut' }}
                    />
                    <circle cx={l[0]} cy={l[1]} r={10} fill="#0f172a" />
                    <Merke ll={LONDON} skjerm={skjerm} tekst="London" dy={-50} dx={60} />
                    <Kort
                        x={640}
                        y={250}
                        linjer={
                            beat === 4
                                ? ['Nyheten når London']
                                : ['Britannica: opprøret var med på', 'å presse fram loven i 1833']
                        }
                    />
                </>
            )}
        </>
    );
}

function LandKort({ beat, skjerm }: { beat: number; skjerm: Skjerm }) {
    if (beat <= 1) {
        return (
            <>
                <Leder fra={[330, 300]} til={skjerm([9.5, 56])} />
                <Kort x={330} y={300} linjer={['Danmark: 1848', 'i koloniene']} gronn />
                <Leder fra={[330, 600]} til={skjerm([2.5, 46.5])} />
                <Kort x={330} y={600} linjer={['Frankrike: 1848', 'i koloniene']} gronn />
                {beat === 1 && (
                    <>
                        <Leder fra={[1300, 220]} til={skjerm([5.5, 52.2])} />
                        <Kort x={1300} y={220} linjer={['Nederland: 1863', 'i koloniene']} gronn />
                    </>
                )}
            </>
        );
    }
    return (
        <>
            <Leder fra={[300, 640]} til={skjerm([-98, 39])} />
            <Kort
                x={300}
                y={640}
                linjer={['USA: 1865', 'etter en borgerkrig,', 'ca. 600 000 døde']}
                gronn
            />
            {beat === 3 && (
                <>
                    <Leder fra={[960, 790]} til={skjerm([-50, -10])} />
                    <Kort x={960} y={790} linjer={['Brasil: 1888', 'sist av de store']} gronn />
                </>
            )}
        </>
    );
}

function EtterKort({ beat, skjerm }: { beat: number; skjerm: Skjerm }) {
    return (
        <>
            {beat === 0 && (
                <Kort x={800} y={760} linjer={['1800-tallet:', 'århundret med forbudene']} gronn />
            )}
            {beat === 1 && (
                <Kort
                    x={760}
                    y={760}
                    linjer={['1800-tallet: ca. 4 millioner', 'fraktet over Atlanteren']}
                />
            )}
            {beat === 2 && (
                <Kort x={760} y={760} linjer={['Forbudene gjaldt noen land,', 'ikke alle']} />
            )}
            {beat === 3 && (
                <>
                    <Merke ll={CUBA} skjerm={skjerm} tekst="Cuba" dy={-60} />
                    <Kort
                        x={1150}
                        y={720}
                        linjer={[
                            'Cuba, midt på 1800-tallet:',
                            'ca. 370 000 slavebundne',
                            'verdens ledende sukkerprodusent',
                        ]}
                    />
                </>
            )}
            {beat === 4 && (
                <>
                    <Prikk ll={OST_AFRIKA} skjerm={skjerm} />
                    <Merke ll={OST_AFRIKA} skjerm={skjerm} tekst="Øst-Afrika" dy={-30} dx={130} />
                    <Kort
                        x={470}
                        y={720}
                        linjer={[
                            'Øst-Afrika: kraftig vekst etter 1838',
                            'ca. 1,5 millioner solgt på 1800-tallet',
                        ]}
                    />
                </>
            )}
            {beat === 5 && (
                <Kort
                    x={800}
                    y={450}
                    linjer={[
                        'Fri på papiret, men mange måtte:',
                        'arbeide for de samme folkene',
                        'på jord de ikke eide',
                        'for lønn de ikke kunne forhandle om',
                    ]}
                    stor
                />
            )}
        </>
    );
}

/** Landene endrer seg aldri, så de tegnes bare én gang. */
const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={LAND}
                    stroke={KANT}
                    strokeWidth={0.8}
                    vectorEffect="non-scaling-stroke"
                />
            ))}
        </>
    );
});

const Farget = memo(function Farget({
    geographies,
    sti,
    farger,
}: {
    geographies: unknown[];
    sti: GeoPath;
    farger: Farge[];
}) {
    return (
        <>
            {farger.map((f) => {
                const g = (geographies as { id?: string | number }[]).find(
                    (x) => String(x.id) === f.id
                );
                if (!g) return null;
                return (
                    <motion.path
                        key={f.id}
                        d={sti(g as never) ?? ''}
                        fill={f.farge}
                        stroke="#ffffff"
                        strokeWidth={1}
                        vectorEffect="non-scaling-stroke"
                        clipPath={f.klipp ? `url(#avsk-${f.klipp})` : undefined}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.9 }}
                        transition={{ duration: 0.8 }}
                    />
                );
            })}
        </>
    );
});

function Merke({
    ll,
    skjerm,
    tekst,
    dy,
    dx = 0,
    farge = '#0f172a',
}: {
    ll: LngLat;
    skjerm: Skjerm;
    tekst: string;
    dy: number;
    dx?: number;
    farge?: string;
}) {
    const [x, y] = skjerm(ll);
    return (
        <motion.text
            x={x + dx}
            y={y + dy}
            textAnchor="middle"
            fontSize={40}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={7}
            paintOrder="stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            {tekst}
        </motion.text>
    );
}

function Prikk({ ll, skjerm }: { ll: LngLat; skjerm: Skjerm }) {
    const [x, y] = skjerm(ll);
    return <circle cx={x} cy={y} r={14} fill={ROD} stroke="#ffffff" strokeWidth={4} />;
}

function Leder({ fra, til }: { fra: [number, number]; til: [number, number] }) {
    return (
        <g>
            <line
                x1={fra[0]}
                y1={fra[1]}
                x2={til[0]}
                y2={til[1]}
                stroke="#0f172a"
                strokeWidth={3}
                opacity={0.7}
            />
            <circle cx={til[0]} cy={til[1]} r={8} fill="#0f172a" />
        </g>
    );
}

function Kort({
    x,
    y,
    linjer,
    gronn = false,
    demp = false,
    stor = false,
}: {
    x: number;
    y: number;
    linjer: string[];
    gronn?: boolean;
    demp?: boolean;
    stor?: boolean;
}) {
    const fs = stor ? 44 : 36;
    const lengst = Math.max(...linjer.map((l) => l.length));
    const b = lengst * fs * 0.6 + 64;
    const lh = fs * 1.25;
    const h = linjer.length * lh + 40;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: demp ? 0.75 : 1 }}
            transition={{ duration: 0.5 }}
        >
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={22}
                fill="#ffffff"
                stroke={gronn ? FRI : '#0f172a'}
                strokeWidth={4}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y - h / 2 + 20 + lh * (i + 0.78)}
                    textAnchor="middle"
                    fontSize={fs}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? '#0f172a' : '#334155'}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

function Skip({ pos }: { pos: [number, number] }) {
    return (
        <g transform={`translate(${pos[0]} ${pos[1]})`}>
            <path
                d="M -34 0 L 34 0 L 24 14 L -24 14 Z"
                fill="#3f2a1d"
                stroke="#ffffff"
                strokeWidth={3}
            />
            <line x1={0} y1={0} x2={0} y2={-42} stroke="#3f2a1d" strokeWidth={4} />
            <path d="M 3 -38 L 28 -8 L 3 -8 Z" fill="#f8fafc" stroke="#3f2a1d" strokeWidth={2} />
            <path d="M -3 -34 L -24 -8 L -3 -8 Z" fill="#f8fafc" stroke="#3f2a1d" strokeWidth={2} />
        </g>
    );
}

/** Flammer over plantasjene på Jamaica. Ingen mennesker, bare ild. */
function Flammer({ x, y }: { x: number; y: number }) {
    const plass: [number, number][] = [
        [-70, 6],
        [-20, -10],
        [30, 4],
        [75, -6],
    ];
    return (
        <g>
            {plass.map(([dx, dy], i) => (
                <motion.g
                    key={i}
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.35, duration: 0.6 }}
                    style={{ transformOrigin: `${x + dx}px ${y + dy}px` }}
                >
                    <path
                        d={`M ${x + dx} ${y + dy - 46} C ${x + dx + 22} ${y + dy - 20} ${x + dx + 18} ${y + dy} ${x + dx} ${y + dy} C ${x + dx - 18} ${y + dy} ${x + dx - 22} ${y + dy - 20} ${x + dx} ${y + dy - 46} Z`}
                        fill="#ea580c"
                        stroke="#ffffff"
                        strokeWidth={3}
                    />
                    <path
                        d={`M ${x + dx} ${y + dy - 26} C ${x + dx + 10} ${y + dy - 12} ${x + dx + 8} ${y + dy - 2} ${x + dx} ${y + dy - 2} C ${x + dx - 8} ${y + dy - 2} ${x + dx - 10} ${y + dy - 12} ${x + dx} ${y + dy - 26} Z`}
                        fill="#fde047"
                    />
                </motion.g>
            ))}
        </g>
    );
}
