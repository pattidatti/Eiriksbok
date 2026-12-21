import { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Kartet over Nilen fra Middelhavet til Khartoum.
 * - `piye`: hæren som går nordover, mot pilene sørover fra før.
 * - `nubia`: hvor Nubia ligger, den grønne stripa, strømmen og vinden, gullet.
 * - `dynasti`: Kusj river seg løs, Piye tar Nedre Egypt, det 25. dynastiet.
 * - `assyria`: assyrerne angriper, Kusj drives tilbake, hovedstaden flyttes til Meroë.
 *
 * Nilen er tegnet for hånd med noen få punkter (omtrentlig).
 */

type Modus = 'piye' | 'nubia' | 'dynasti' | 'assyria';
type LngLat = [number, number];

const HAV = '#bcd6ea';
const LAND = '#efe3c6';
const KANT = '#c2ad86';
const KUSJ = '#b45309';
const EGYPT = '#1d4ed8';
const EGYPT_ID = '818';
const SUDAN_ID = '729';

const UTSNITT: Record<Modus, Utsnitt> = {
    piye: [
        [22, 13.5],
        [44, 34.5],
    ],
    nubia: [
        [23, 13.5],
        [43, 33.5],
    ],
    dynasti: [
        [22, 13.5],
        [44, 34.5],
    ],
    assyria: [
        [18, 14],
        [50, 38],
    ],
};

/** Nilen fra Khartoum (sør) til Kairo (nord). Omtrentlig. */
const NILEN: LngLat[] = [
    [32.53, 15.6],
    [32.7, 16.1],
    [33.43, 16.69],
    [33.75, 16.94],
    [33.98, 17.7],
    [33.8, 18.4],
    [33.32, 19.55],
    [32.6, 19.0],
    [32.2, 18.75],
    [31.85, 18.53],
    [31.2, 18.4],
    [30.7, 18.8],
    [30.48, 19.17],
    [30.4, 19.6],
    [30.55, 20.4],
    [30.4, 20.9],
    [31.35, 21.8],
    [31.9, 22.4],
    [32.6, 23.2],
    [32.9, 24.09],
    [32.95, 24.47],
    [32.87, 24.98],
    [32.55, 25.29],
    [32.64, 25.69],
    [32.72, 26.16],
    [32.24, 26.05],
    [31.69, 26.56],
    [31.18, 27.18],
    [30.75, 28.1],
    [31.1, 29.07],
    [31.24, 30.04],
];
const ROSETTA: LngLat[] = [
    [31.24, 30.04],
    [30.9, 30.6],
    [30.42, 31.4],
];
const DAMIETTA: LngLat[] = [
    [31.24, 30.04],
    [31.4, 30.8],
    [31.81, 31.42],
];
/** Indeks i NILEN: Napata, Aswan og Kairo. */
const I_NAPATA = 9;
const I_ASWAN = 19;

const NAPATA: LngLat = [31.85, 18.53];
const MEROE: LngLat = [33.75, 16.94];
const KHARTOUM: LngLat = [32.53, 15.6];
const ASSYRIA: LngLat = [43.2, 36.3];
const DELTA: LngLat = [31.0, 30.7];

const GULL: LngLat[] = [
    [34.3, 22.4],
    [35.2, 21.4],
    [34.6, 20.4],
];

const OVERSKRIFT: Record<Modus, string[]> = {
    piye: [
        'Rundt 727 fvt: en hær går nordover',
        'Før: Egypts hærer gikk sørover',
        'Hæren kommer fra Napata',
        'Kong Piye: på vei for å ta Egypt',
    ],
    nubia: [
        'Nubia: langs Nilen, sør for Egypt',
        'Ørken, og en grønn stripe langs elva',
        'Strømmen går nordover, vinden sørover',
        'En vei som går begge veier',
        'Kusj lå nærmest gullet',
        'Varer og handel sørfra',
    ],
    dynasti: [
        'Ca. 750 fvt: Kusj river seg løs',
        'Piye erobrer Nedre Egypt',
        'Ifølge World History Encyclopedia: kongene beholder tronen',
        'Det 25. dynastiet: konger fra Kusj styrer Egypt',
        'Ca. 722-655 fvt: fra Middelhavet til dagens Sudan',
        'De svarte faraoene: makten har snudd',
    ],
    assyria: [
        'Assyria: en militærmakt med jernvåpen',
        'Assyrerne angriper Egypt flere ganger',
        '671 fvt: Asarhaddon slår Taharqa',
        'Kusj drives tilbake til Nubia',
        'Men riket Kusj lever videre',
        'Ny hovedstad: Meroë',
    ],
};

function idFor(g: unknown) {
    return String((g as { id?: string | number }).id ?? '').padStart(3, '0');
}

/** Liten båt. Med seil når den seiler sørover mot strømmen. */
function Bat({ x, y, seil }: { x: number; y: number; seil: boolean }) {
    return (
        <g transform={`translate(${x} ${y}) scale(1.8)`}>
            <path
                d="M -26 0 Q 0 16 26 0 L 18 -6 L -18 -6 Z"
                fill="#7c4a1e"
                stroke="#fff"
                strokeWidth={3}
            />
            {seil && (
                <>
                    <line x1={0} y1={-6} x2={0} y2={-46} stroke="#5b3a1a" strokeWidth={4} />
                    <path
                        d="M 2 -44 L 24 -12 L 2 -12 Z"
                        fill="#fff7e6"
                        stroke="#5b3a1a"
                        strokeWidth={2}
                    />
                </>
            )}
        </g>
    );
}

/** Enkel krone (lokal konge). */
function Krone({ x, y }: { x: number; y: number }) {
    return (
        <path
            transform={`translate(${x} ${y})`}
            d="M -36 20 L -36 -16 L -18 4 L 0 -28 L 18 4 L 36 -16 L 36 20 Z"
            fill="#eab308"
            stroke="#fff"
            strokeWidth={3}
        />
    );
}

export function KusjKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'piye';
    const utsnitt = UTSNITT[modus];
    const { geographies } = useFilmVerden(utsnitt);
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [20, 120],
                    [B - 20, H - 10],
                ],
                rammePunkter(utsnitt[0], utsnitt[1]) as never
            ),
        [utsnitt]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = useCallback((ll: LngLat) => projeksjon(ll) as [number, number], [projeksjon]);
    const linje = useCallback(
        (pts: LngLat[]) =>
            pts
                .map((ll, i) => `${i ? 'L' : 'M'} ${p(ll)[0].toFixed(1)} ${p(ll)[1].toFixed(1)}`)
                .join(' '),
        [p]
    );
    /** Nilen fra Napata til Kairo, forskjøvet litt til siden, så pila ikke dekker elva. */
    const nordover = useMemo(() => {
        const pts = NILEN.slice(I_NAPATA).map((ll) => [ll[0] + 0.55, ll[1]] as LngLat);
        return linje(pts);
    }, [linje]);
    const sorover = useMemo(() => {
        const pts = NILEN.slice(I_NAPATA + 6)
            .map((ll) => [ll[0] - 0.6, ll[1]] as LngLat)
            .reverse();
        return linje(pts);
    }, [linje]);

    const tekster = OVERSKRIFT[modus];
    const tekst = tekster[Math.min(beat, tekster.length - 1)];

    // Fargen på Egypt og Sudan per modus og beat.
    const fargeFor = (id: string) => {
        if (modus === 'piye' && beat >= 3 && id === EGYPT_ID) return '#c7d2fe';
        if (modus === 'nubia' && id === SUDAN_ID) return '#f3d9b1';
        return LAND;
    };

    // Kusj-feltet langs Nilen: hvor langt nord det strekker seg.
    let kusjFra = -1;
    let kusjTil = -1;
    if (modus === 'dynasti') {
        kusjFra = 3;
        kusjTil = beat >= 3 ? NILEN.length - 1 : I_NAPATA + 4;
    } else if (modus === 'assyria') {
        kusjFra = 0;
        kusjTil = beat >= 3 ? I_ASWAN : NILEN.length - 1;
    }
    const kusjFelt =
        kusjFra >= 0
            ? linje(
                  NILEN.slice(kusjFra, kusjTil + 1).concat(
                      kusjTil === NILEN.length - 1 ? [DELTA] : []
                  )
              )
            : null;

    const nilBredde = modus === 'assyria' ? 6 : 8;

    return (
        <Flate bakgrunn={HAV}>
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                <defs>
                    <filter id="kusj-sky" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation={22} />
                    </filter>
                    <marker
                        id="kusj-pil"
                        viewBox="0 0 10 10"
                        refX={5}
                        refY={5}
                        markerWidth={4}
                        markerHeight={4}
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill={KUSJ} />
                    </marker>
                    <marker
                        id="kusj-pil-egypt"
                        viewBox="0 0 10 10"
                        refX={5}
                        refY={5}
                        markerWidth={4}
                        markerHeight={4}
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill={EGYPT} />
                    </marker>
                    <marker
                        id="kusj-pil-ass"
                        viewBox="0 0 10 10"
                        refX={5}
                        refY={5}
                        markerWidth={4}
                        markerHeight={4}
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
                    </marker>
                </defs>
                {geographies.map((g, i) => (
                    <motion.path
                        key={i}
                        d={sti(g as never) ?? ''}
                        initial={false}
                        animate={{ fill: fargeFor(idFor(g)) }}
                        transition={{ duration: 0.9 }}
                        stroke={KANT}
                        strokeWidth={1.5}
                    />
                ))}

                {/* Nubia som uskarp sky (ingen skarp grense) */}
                <Vis synlig={modus === 'nubia'}>
                    <path
                        d={linje(NILEN.slice(0, I_ASWAN + 1))}
                        stroke={KUSJ}
                        strokeWidth={110}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                        opacity={0.28}
                        filter="url(#kusj-sky)"
                    />
                </Vis>
                {/* Den grønne stripa */}
                <Vis synlig={modus === 'nubia' && beat >= 1}>
                    <path
                        d={linje(NILEN)}
                        stroke="#4d7c0f"
                        strokeWidth={34}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                        opacity={0.55}
                    />
                </Vis>
                {/* Kusj-feltet (dynasti og assyria) */}
                {kusjFelt && (
                    <motion.path
                        key={`${modus}-${kusjTil}`}
                        d={kusjFelt}
                        stroke={KUSJ}
                        strokeWidth={modus === 'assyria' ? 46 : 60}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.4 }}
                        transition={{ duration: 0.9 }}
                    />
                )}

                {[NILEN, ROSETTA, DAMIETTA].map((elv, i) => (
                    <path
                        key={i}
                        d={linje(elv)}
                        fill="none"
                        stroke={FARGE.nil}
                        strokeWidth={nilBredde}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                ))}

                {modus === 'piye' && (
                    <PiyeLag beat={beat} p={p} nordover={nordover} sorover={sorover} />
                )}
                {modus === 'nubia' && <NubiaLag beat={beat} p={p} />}
                {modus === 'dynasti' && <DynastiLag beat={beat} p={p} nordover={nordover} />}
                {modus === 'assyria' && <AssyriaLag beat={beat} p={p} linje={linje} />}
            </svg>
            {modus === 'nubia' && (
                <Kort synlig={beat >= 5} venstre={650} topp={150} bredde={300} farge={KUSJ}>
                    Elfenbein, ibenholt og husdyr
                </Kort>
            )}
            {modus === 'dynasti' && (
                <Kort synlig={beat === 2} venstre={600} topp={150} bredde={360} farge={KUSJ}>
                    Ifølge World History Encyclopedia: lokale konger beholder tronen, under Piye
                </Kort>
            )}
            {modus === 'assyria' && (
                <>
                    <Kort synlig={beat === 1} venstre={620} topp={380} bredde={330} farge="#475569">
                        Angrep i 671, 667 og 664‑663 fvt
                    </Kort>
                    <Kort synlig={beat === 2} venstre={40} topp={150} bredde={300} farge="#475569">
                        Asarhaddon (Assyria) slår Taharqa (Kusj)
                    </Kort>
                    <Kort synlig={beat === 4} venstre={40} topp={360} bredde={290} farge={KUSJ}>
                        Kusj varer nesten 700 år til
                    </Kort>
                </>
            )}
            <Overskrift tekst={tekst} />
        </Flate>
    );
}

type P = (ll: LngLat) => [number, number];

function Sted({
    p,
    ll,
    navn,
    dx = 26,
    dy = 12,
    anker = 'start',
    farge = FARGE.blekk,
    storrelse = 40,
    r = 13,
}: {
    p: P;
    ll: LngLat;
    navn: string;
    dx?: number;
    dy?: number;
    anker?: 'start' | 'end' | 'middle';
    farge?: string;
    storrelse?: number;
    r?: number;
}) {
    const q = p(ll);
    return (
        <g>
            <circle cx={q[0]} cy={q[1]} r={r} fill={farge} stroke="#fff" strokeWidth={5} />
            <Tekst x={q[0] + dx} y={q[1] + dy} storrelse={storrelse} anker={anker} farge={farge}>
                {navn}
            </Tekst>
        </g>
    );
}

function PiyeLag({
    beat,
    p,
    nordover,
    sorover,
}: {
    beat: number;
    p: P;
    nordover: string;
    sorover: string;
}) {
    const egypt = p([27.5, 27]);
    return (
        <>
            <Tekst x={egypt[0]} y={egypt[1]} storrelse={56} farge={EGYPT}>
                Egypt
            </Tekst>
            {/* Hæren nordover */}
            <motion.path
                d={nordover}
                fill="none"
                stroke={KUSJ}
                strokeWidth={14}
                strokeLinecap="round"
                strokeLinejoin="round"
                markerEnd="url(#kusj-pil)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1, opacity: beat === 1 ? 0.2 : 1 }}
                transition={{
                    pathLength: { duration: 3, ease: 'easeInOut' },
                    opacity: { duration: 0.6 },
                }}
            />
            {/* Før: Egypts hærer sørover */}
            <Vis synlig={beat >= 1} dempet={beat >= 2}>
                <motion.path
                    d={sorover}
                    fill="none"
                    stroke={EGYPT}
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    markerEnd="url(#kusj-pil-egypt)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2.2 }}
                />
            </Vis>
            {beat === 1 && (
                <Tekst
                    x={p([29.4, 21.0])[0]}
                    y={p([29.4, 21.0])[1]}
                    storrelse={38}
                    anker="end"
                    farge={EGYPT}
                >
                    Gull, tre, fanger
                </Tekst>
            )}
            <Vis synlig={beat >= 2}>
                <Sted p={p} ll={NAPATA} navn="Napata" dx={-26} anker="end" farge={KUSJ} />
                <Tekst x={p([36.5, 17.2])[0]} y={p([36.5, 17.2])[1]} storrelse={40} farge="#57534e">
                    Sudan i dag
                </Tekst>
            </Vis>
            {beat >= 3 && (
                <Tekst
                    x={p([35.0, 26.5])[0]}
                    y={p([35.0, 26.5])[1]}
                    storrelse={40}
                    anker="start"
                    farge={KUSJ}
                >
                    Piye: mål Egypt
                </Tekst>
            )}
        </>
    );
}

function NubiaLag({ beat, p }: { beat: number; p: P }) {
    const nubia = p([37.3, 17.0]);
    const egypt = p([27.5, 27.5]);
    const sudan = p([27.5, 16.4]);
    const strom = { fra: p([35.3, 20.5]), til: p([35.3, 27.5]) };
    const vind = { fra: p([28.3, 27.2]), til: p([28.3, 21.2]) };
    // Båtene: én flyter nordover, én seiler sørover. Stopper midt i bevegelsen.
    const nordBat = { fra: p([32.9, 22.6]), til: p([32.7, 26.0]) };
    const sorBat = { fra: p([31.2, 29.2]), til: p([31.0, 25.6]) };
    return (
        <>
            <Tekst x={nubia[0]} y={nubia[1]} storrelse={60} farge={KUSJ}>
                Nubia
            </Tekst>
            <Tekst x={egypt[0]} y={egypt[1]} storrelse={48} farge="#57534e">
                Egypt
            </Tekst>
            <Tekst x={sudan[0]} y={sudan[1]} storrelse={44} farge="#57534e">
                Sudan i dag
            </Tekst>
            {beat >= 1 && beat <= 3 && (
                <Tekst x={p([37.5, 23.6])[0]} y={p([37.5, 23.6])[1]} storrelse={38} farge="#a16207">
                    Ørken
                </Tekst>
            )}
            <Vis synlig={beat >= 2 && beat <= 3}>
                <line
                    x1={strom.fra[0]}
                    y1={strom.fra[1]}
                    x2={strom.til[0]}
                    y2={strom.til[1]}
                    stroke={FARGE.nil}
                    strokeWidth={12}
                    markerEnd="url(#kusj-pil-egypt)"
                />
                <Tekst
                    x={strom.til[0] + 30}
                    y={strom.til[1] + 12}
                    storrelse={36}
                    anker="start"
                    farge={FARGE.nil}
                >
                    Strømmen
                </Tekst>
                <line
                    x1={vind.fra[0]}
                    y1={vind.fra[1]}
                    x2={vind.til[0]}
                    y2={vind.til[1]}
                    stroke="#475569"
                    strokeWidth={12}
                    markerEnd="url(#kusj-pil-ass)"
                />
                <Tekst
                    x={vind.til[0] - 30}
                    y={vind.til[1] + 12}
                    storrelse={36}
                    anker="end"
                    farge="#475569"
                >
                    Vinden
                </Tekst>
            </Vis>
            {beat === 3 && (
                <>
                    <motion.g
                        initial={{ x: nordBat.fra[0], y: nordBat.fra[1] }}
                        animate={{ x: nordBat.til[0], y: nordBat.til[1] }}
                        transition={{ duration: 3, ease: 'easeOut' }}
                    >
                        <Bat x={0} y={0} seil={false} />
                    </motion.g>
                    <motion.g
                        initial={{ x: sorBat.fra[0], y: sorBat.fra[1] }}
                        animate={{ x: sorBat.til[0], y: sorBat.til[1] }}
                        transition={{ duration: 3, ease: 'easeOut' }}
                    >
                        <Bat x={0} y={0} seil />
                    </motion.g>
                </>
            )}
            <Vis synlig={beat >= 4}>
                {GULL.map((ll, i) => {
                    const q = p(ll);
                    return (
                        <circle
                            key={i}
                            cx={q[0]}
                            cy={q[1]}
                            r={16}
                            fill="#eab308"
                            stroke="#fff"
                            strokeWidth={5}
                        />
                    );
                })}
                <Tekst
                    x={p(GULL[0])[0] + 30}
                    y={p(GULL[0])[1] - 22}
                    storrelse={40}
                    anker="start"
                    farge="#a16207"
                >
                    Gullgruver
                </Tekst>
            </Vis>
            <Vis synlig={beat >= 5}>
                <line
                    x1={p([33.4, 14.3])[0]}
                    y1={p([33.4, 14.3])[1]}
                    x2={p([33.4, 16.6])[0]}
                    y2={p([33.4, 16.6])[1]}
                    stroke={KUSJ}
                    strokeWidth={12}
                    markerEnd="url(#kusj-pil)"
                />
                <Tekst
                    x={p([33.9, 14.9])[0]}
                    y={p([33.9, 14.9])[1]}
                    storrelse={36}
                    anker="start"
                    farge={KUSJ}
                >
                    Handel sørfra
                </Tekst>
            </Vis>
        </>
    );
}

function DynastiLag({ beat, p, nordover }: { beat: number; p: P; nordover: string }) {
    const delta = p([30.2, 31.6]);
    return (
        <>
            <Sted p={p} ll={NAPATA} navn="Napata" dx={-26} anker="end" farge={KUSJ} />
            <Tekst x={p([36.3, 18.2])[0]} y={p([36.3, 18.2])[1]} storrelse={52} farge={KUSJ}>
                Kusj
            </Tekst>
            {beat >= 1 && (
                <motion.path
                    d={nordover}
                    fill="none"
                    stroke={KUSJ}
                    strokeWidth={beat >= 5 ? 20 : 12}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    markerEnd="url(#kusj-pil)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2.4 }}
                />
            )}
            <Vis synlig={beat >= 1}>
                <ellipse
                    cx={delta[0] + 10}
                    cy={delta[1] + 40}
                    rx={70}
                    ry={46}
                    fill={KUSJ}
                    opacity={0.25}
                />
                <Tekst x={delta[0] - 90} y={delta[1] + 46} storrelse={36} anker="end" farge={EGYPT}>
                    Nedre Egypt
                </Tekst>
            </Vis>
            {beat === 2 && (
                <>
                    <Krone x={delta[0] - 30} y={delta[1] + 64} />
                    <Krone x={delta[0] + 20} y={delta[1] + 30} />
                    <Krone x={delta[0] + 60} y={delta[1] + 72} />
                </>
            )}
            {beat >= 4 && (
                <>
                    <Tekst
                        x={p([28.0, 33.2])[0]}
                        y={p([28.0, 33.2])[1]}
                        storrelse={36}
                        farge="#1e3a8a"
                    >
                        Middelhavet
                    </Tekst>
                    <Tekst
                        x={p([26.5, 22.8])[0]}
                        y={p([26.5, 22.8])[1]}
                        storrelse={40}
                        farge={KUSJ}
                    >
                        Ca. 722-655 fvt
                    </Tekst>
                </>
            )}
        </>
    );
}

function AssyriaLag({ beat, p, linje }: { beat: number; p: P; linje: (pts: LngLat[]) => string }) {
    const ass = p(ASSYRIA);
    const angrep: { bue: LngLat[]; ar: string }[] = [
        {
            bue: [
                [42, 35.4],
                [37, 33.5],
                [32.6, 30.6],
            ],
            ar: '671',
        },
        {
            bue: [
                [41.6, 34.6],
                [36.5, 31.6],
                [32.2, 29.6],
            ],
            ar: '667',
        },
        {
            bue: [
                [41.2, 33.8],
                [37.5, 28.5],
                [33.2, 25.5],
            ],
            ar: '664-663',
        },
    ];
    return (
        <>
            <ellipse cx={ass[0]} cy={ass[1]} rx={120} ry={70} fill="#475569" opacity={0.3} />
            <Tekst x={ass[0]} y={ass[1] + 14} storrelse={46} farge="#334155">
                Assyria
            </Tekst>
            {beat === 0 && (
                <Tekst x={ass[0]} y={ass[1] + 120} storrelse={34} farge="#334155">
                    jernvåpen
                </Tekst>
            )}
            <Tekst x={p([27, 27])[0]} y={p([27, 27])[1]} storrelse={44} farge={EGYPT}>
                Egypt
            </Tekst>
            <Tekst x={p([36.8, 19.4])[0]} y={p([36.8, 19.4])[1]} storrelse={44} farge={KUSJ}>
                Kusj
            </Tekst>
            <Vis synlig={beat >= 1 && beat <= 3} dempet={beat === 3}>
                {angrep.map((a) => (
                    <g key={a.ar}>
                        <path
                            d={linje(a.bue)}
                            fill="none"
                            stroke="#475569"
                            strokeWidth={8}
                            strokeLinecap="round"
                            markerEnd="url(#kusj-pil-ass)"
                        />
                    </g>
                ))}
            </Vis>
            <Vis synlig={beat >= 5}>
                <Sted
                    p={p}
                    ll={NAPATA}
                    navn="Napata"
                    dx={-24}
                    anker="end"
                    farge={KUSJ}
                    storrelse={34}
                    r={10}
                />
                <path
                    d={linje([
                        [32.2, 18.2],
                        [33.2, 17.4],
                    ])}
                    stroke={KUSJ}
                    strokeWidth={7}
                    fill="none"
                    markerEnd="url(#kusj-pil)"
                />
                <Sted
                    p={p}
                    ll={MEROE}
                    navn="Meroë"
                    dx={26}
                    anker="start"
                    farge={KUSJ}
                    storrelse={40}
                    r={12}
                />
                <Sted
                    p={p}
                    ll={KHARTOUM}
                    navn="Khartoum (i dag), ca. 200 km unna"
                    dx={24}
                    dy={30}
                    anker="start"
                    farge="#57534e"
                    storrelse={34}
                    r={8}
                />
            </Vis>
        </>
    );
}
